// US-23 Blind Resume Mode (#199, #202). A recruiter turns it on per posting with one of two
// presets; while it is on, every applicant of that posting who has never reached Interview or
// Offered is "masked": identifiers are hidden or redacted in every recruiter-facing response.
// All redaction is best effort and deterministic (no AI): it can miss an identifier written in
// an unusual way, and it can redact a harmless word that looks like one.

export const BLIND_MODES = ['off', 'standard', 'strict'];

// Reaching one of these reveals the applicant for good: moving them back to Under Review later
// doesn't hide them again, since the recruiter has already seen who they are.
export const REVEAL_STATUSES = ['Interview', 'Offered'];

export const REDACTED = '[REDACTED]';

// SQL for "this applicant has been revealed", for a query that aliases applications as `a`.
// Uses the status history (#134) so a past Interview still counts after a later change.
export const REVEALED_SQL = `(a.status IN ('Interview', 'Offered') OR EXISTS (
  SELECT 1 FROM application_status_history h
  WHERE h.application_id = a.id AND h.status IN ('Interview', 'Offered')))`;

// jobs.blind_mode is NULL when the mode is off; the API always says 'off' instead of null.
export const blindModeOf = (job) => job.blind_mode ?? 'off';

// `blindMode` as returned by blindModeOf(); `revealed` from REVEALED_SQL.
export const isMasked = (blindMode, revealed) => blindMode !== 'off' && !revealed;

export const candidateLabel = (applicationId) => `Candidate #${applicationId}`;

// Lines naming a school are hidden in Strict (prestige bias). Lower-case substrings, English and
// French, without accents where the accented and plain spellings both occur ("ecole", "cegep").
const INSTITUTION_KEYWORDS = [
  'universit', // university, université
  'college',
  'collège',
  'cegep',
  'cégep',
  'institut', // institute, institut, institution
  'polytechn',
  'school',
  'école',
  'ecole',
  'academy',
  'académie',
];

// A 4-digit year from 1900 to 2099. Strict hides every year, not only graduation years: work
// dates also give away a candidate's age, and the two can't be told apart reliably.
const YEAR = /\b(?:19|20)\d{2}\b/g;

// North American numbers like 514-555-0142, (514) 555-0142, +1 514 555 0142 (same pattern as
// the US-10 prompt cleaner in ai/prompt.js).
const PHONE = /(?:\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}\b/g;

// Sites people link from a resume. A token containing one of these is a profile link.
const PROFILE_HOSTS = ['linkedin.', 'github.', 'gitlab.', 'behance.', 'dribbble.', 'twitter.', 'x.com/', 'instagram.', 'facebook.', 'medium.com', 'stackoverflow.', 'bitbucket.'];

// A bare domain such as alex.dev or alex-tremblay.ca, optionally with a path. Only common
// personal-site endings, so "Node.js", "ASP.NET" or "Socket.io" aren't mistaken for links.
const BARE_DOMAIN = /^[\w-]+(?:\.[\w-]+)*\.(?:com|ca|org|dev|me)(?:\/\S*)?$/i;

// Characters that often stick to a token without being part of it: "(alex@x.com)," etc.
// Trimmed with a loop rather than a regex anchored at both ends, which could backtrack on a
// long run of punctuation.
const LEADING = new Set(['(', '"', "'", '[', '<']);
const TRAILING = new Set([')', '"', "'", ']', '>', '.', ',', ';', ':', '!', '?']);
function splitEdges(token) {
  let start = 0;
  let end = token.length;
  while (start < end && LEADING.has(token[start])) start++;
  while (end > start && TRAILING.has(token[end - 1])) end--;
  return { before: token.slice(0, start), core: token.slice(start, end), after: token.slice(end) };
}

// An email address, a web link or a profile link.
function isContactLink(core) {
  const lower = core.toLowerCase();
  if (lower.includes('@') && lower.indexOf('.', lower.indexOf('@')) !== -1) return true; // email
  if (lower.startsWith('http://') || lower.startsWith('https://') || lower.startsWith('www.')) return true;
  if (PROFILE_HOSTS.some((host) => lower.includes(host))) return true;
  return BARE_DOMAIN.test(core);
}

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Replaces each of `words` where it appears as a whole word (letters on neither side),
// ignoring case. Unicode-aware, so "Zoë" or "Côté" are matched as whole names.
function redactWords(text, words) {
  let out = text;
  for (const word of words) {
    const pattern = new RegExp(`(^|[^\\p{L}\\p{N}])${escapeRegExp(word)}(?=$|[^\\p{L}\\p{N}])`, 'giu');
    out = out.replace(pattern, (_match, before) => `${before}${REDACTED}`);
  }
  return out;
}

// The candidate's own identifiers from their profile: the full name, each part of it, the
// email and the phone number, longest first so "Alex Tremblay" goes before "Alex".
function identifierWords({ fullName, email, phone } = {}) {
  const words = new Set();
  const name = (fullName ?? '').trim();
  if (name) {
    words.add(name);
    for (const part of name.split(/[\s-]+/)) if (part.replace(/\.$/, '').length >= 2) words.add(part.replace(/\.$/, ''));
  }
  if (email?.trim()) words.add(email.trim());
  if (phone?.trim()) words.add(phone.trim());
  return [...words].sort((a, b) => b.length - a.length);
}

// A resume usually starts with the person's name. If the first non-empty line is short and has
// no digits or punctuation beyond what names use, it's treated as the name line.
function looksLikeNameLine(line) {
  const trimmed = line.trim();
  if (!trimmed || trimmed === REDACTED) return false;
  if (/[\d@/:|·•,]/.test(trimmed)) return false;
  return trimmed.split(/\s+/).length <= 4;
}

// Redacts candidate identifiers from free text (resume text, headline, bio).
// `preset` is 'standard' or 'strict'; `identifiers` come from the candidate's profile and
// account. `firstLineIsName` is for resume text only.
export function redactText(text, { preset = 'standard', identifiers = {}, firstLineIsName = false } = {}) {
  if (text === null || text === undefined) return text;
  let lines = String(text).replace(/\r\n?/g, '\n').split('\n');

  if (preset === 'strict') {
    lines = lines.map((line) => {
      const lower = line.toLowerCase();
      return INSTITUTION_KEYWORDS.some((k) => lower.includes(k)) ? REDACTED : line;
    });
  }

  if (firstLineIsName) {
    const first = lines.findIndex((line) => line.trim() !== '');
    if (first !== -1 && looksLikeNameLine(lines[first])) lines[first] = REDACTED;
  }

  let out = lines
    .map((line) =>
      line.replace(/\S+/g, (token) => {
        const { before, core, after } = splitEdges(token);
        return isContactLink(core) ? `${before}${REDACTED}${after}` : token;
      })
    )
    .join('\n');
  out = out.replace(PHONE, REDACTED);
  out = redactWords(out, identifierWords(identifiers));
  if (preset === 'strict') out = out.replace(YEAR, REDACTED);
  return out;
}

// Masks a candidate profile for the recruiter's review panel. Headline and bio stay visible
// but go through redactText(); location is hidden in Strict.
export function maskCandidate(candidate, { applicationId, preset }) {
  const identifiers = { fullName: candidate.fullName, email: candidate.email, phone: candidate.phone };
  return {
    email: null,
    fullName: candidateLabel(applicationId),
    headline: redactText(candidate.headline, { preset, identifiers }),
    location: preset === 'strict' ? null : candidate.location,
    phone: null,
    bio: redactText(candidate.bio, { preset, identifiers }),
  };
}
