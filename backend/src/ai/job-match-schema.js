// Response contract for US-11 AI job-matching suggestions. The provider is asked to reply
// with JSON matching JOB_MATCH_JSON_SCHEMA; parseJobMatches() validates every reply before
// the route (job-matches.js) stores or returns it.
//
// Unlike resume feedback's free-text grounding (checks.js matches a quote against the
// resume), a match's "grounding" here is simpler and checked as a hard rule, not a
// post-hoc flag: every jobId must be one of the candidate jobs actually offered in this
// request. A reply pointing at a job that wasn't offered - closed, archived, someone else's
// listing, or outright invented - is treated the same as a malformed reply (502), never
// silently shown to the job seeker.

export const MAX_MATCHES = 5;

export const JOB_MATCH_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['matches'],
  properties: {
    matches: {
      type: 'array',
      maxItems: MAX_MATCHES,
      description: 'The best-fitting open jobs for this job seeker, most relevant first. Empty if none fit reasonably well.',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['jobId', 'score', 'reason'],
        properties: {
          jobId: { type: 'integer', description: 'Must be one of the candidate jobs given in the <jobs> list.' },
          score: { type: 'integer', minimum: 0, maximum: 100, description: 'How well this job fits the resume and profile, not how desirable it is.' },
          reason: { type: 'string', maxLength: 300, description: 'Why, pointing at specific resume/profile and job-description details.' },
        },
      },
    },
  },
};

// Strips a ```json ... ``` (or plain ```) fence around the whole reply. Same result as
// .replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i, '$1'), which backtracks badly on a long
// reply that opens a fence but doesn't close it (javascript:S8786); same fix as
// feedback-schema.js's unfence() (#232).
function unfence(s) {
  const open = /^```(?:json)?/i.exec(s);
  if (!open || s.length < open[0].length + 3 || !s.endsWith('```')) return s;
  return s.slice(open[0].length, -3).trim();
}

// `candidateJobIds` is the Set of job ids actually offered in the prompt for this request.
// Returns { ok: true, matches } (sorted highest score first) or { ok: false, errors }.
export function parseJobMatches(raw, candidateJobIds) {
  if (typeof raw !== 'string' || raw.trim() === '') return { ok: false, errors: ['empty reply'] };
  let value;
  try {
    value = JSON.parse(unfence(raw.trim()));
  } catch (err) {
    return { ok: false, errors: [`not valid JSON: ${err.message}`] };
  }

  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return { ok: false, errors: ['(root): expected an object'] };
  }
  if (!Array.isArray(value.matches)) {
    return { ok: false, errors: ['matches: expected an array'] };
  }

  const errors = [];
  if (value.matches.length > MAX_MATCHES) errors.push(`matches: more than ${MAX_MATCHES} items`);
  value.matches.forEach((m, i) => {
    if (typeof m !== 'object' || m === null || Array.isArray(m)) {
      errors.push(`matches[${i}]: expected an object`);
      return;
    }
    if (!Number.isInteger(m.jobId)) errors.push(`matches[${i}].jobId: expected an integer`);
    else if (!candidateJobIds.has(m.jobId)) errors.push(`matches[${i}].jobId: ${m.jobId} was not one of the candidate jobs offered`);
    if (!Number.isInteger(m.score) || m.score < 0 || m.score > 100) errors.push(`matches[${i}].score: expected an integer from 0 to 100`);
    if (typeof m.reason !== 'string' || !m.reason.trim()) errors.push(`matches[${i}].reason: must not be empty`);
    else if (m.reason.length > 300) errors.push(`matches[${i}].reason: longer than 300 characters`);
  });
  if (errors.length) return { ok: false, errors };

  const matches = value.matches
    .map((m, i) => ({ item: { jobId: m.jobId, score: m.score, reason: m.reason.trim() }, i }))
    .sort((a, b) => b.item.score - a.item.score || a.i - b.i)
    .map(({ item }) => item);
  return { ok: true, matches };
}
