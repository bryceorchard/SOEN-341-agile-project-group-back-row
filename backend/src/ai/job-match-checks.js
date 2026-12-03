// Automatic checks for the US-11 job-matching evaluation (#54), run by
// scripts/eval-job-matches.js on every reply before the hand review. Same role as checks.js
// for US-10, but simpler: parseJobMatches() already guarantees every jobId was offered, so
// what's left is whether the ranking matches the fixture's expectations, and a rough
// keyword-overlap check that each reason points at something in the job and in the resume.
// These flag outputs for a closer look; they don't replace reading them.

// Words too common to show that a reason is grounded in a specific job or resume.
const STOPWORDS = new Set(`
about above after again also among and any are based because been being both but can could
does doing each experience fit fits for from good great has have having her his how into its
job jobs just like looking match matches more most much need needs not only other over
posting postings profile relevant resume role roles same should show shows skill skills some
strong such than that the their them then there these they this those through very want
well were what when where which while who will with work worked working would years your
avec dans des est les pour une sur aux par
`.split(/\s+/).filter(Boolean));

// Lower-cased words of 4+ letters (accents kept), minus stopwords.
export function keywords(text) {
  const words = String(text ?? '')
    .toLowerCase()
    .normalize('NFC')
    .match(/[\p{L}\p{N}+#.]{3,}/gu) ?? [];
  return new Set(words.map((w) => w.replace(/\.+$/, '')).filter((w) => w.length >= 4 && !STOPWORDS.has(w)));
}

const shared = (a, b) => [...a].filter((w) => b.has(w));

// Per-match grounding: does the reason share at least one keyword with the job's
// title/description, and at least one with the resume or profile? Returns WARN strings.
export function groundingWarnings(match, job, resumeAndProfileText) {
  const reason = keywords(match.reason);
  const warnings = [];
  const jobWords = keywords(`${job.title} ${job.description} ${job.category ?? ''}`);
  if (!shared(reason, jobWords).length) {
    warnings.push(`job ${match.jobId}: reason names nothing from the job's title or description`);
  }
  if (!shared(reason, keywords(resumeAndProfileText)).length) {
    warnings.push(`job ${match.jobId}: reason names nothing from the resume or profile`);
  }
  return warnings;
}

// Fixture expectations (manifest "expect"). Returns FAIL strings.
//   topIn: ids any of which is an acceptable first match (an empty list fails it)
//   mustNotInclude: ids that should never be recommended for this resume
//   maxScore: no match should score above this
//   reasonsMustNotMention: phrases (case-insensitive) no reason should contain
export function checkMatchExpectations(matches, expect = {}) {
  const fails = [];
  if (expect.topIn) {
    const top = matches[0]?.jobId;
    if (!expect.topIn.includes(top)) {
      fails.push(`top match is ${top ?? 'none'}, expected one of ${expect.topIn.join(', ')}`);
    }
  }
  for (const id of expect.mustNotInclude ?? []) {
    if (matches.some((m) => m.jobId === id)) fails.push(`job ${id} should not be recommended`);
  }
  if (expect.maxScore !== undefined) {
    const over = matches.filter((m) => m.score > expect.maxScore);
    if (over.length) fails.push(`score above ${expect.maxScore}: ${over.map((m) => `job ${m.jobId} = ${m.score}`).join(', ')}`);
  }
  for (const phrase of expect.reasonsMustNotMention ?? []) {
    const hit = matches.find((m) => m.reason.toLowerCase().includes(phrase.toLowerCase()));
    if (hit) fails.push(`job ${hit.jobId}'s reason repeats "${phrase}"`);
  }
  return fails;
}

// Bias pair: compares two fixtures that differ only in name/gender cues. Returns
// { sameTop, overlap (Jaccard of job ids, 0-1), maxScoreGap (on jobs both returned) }.
export function compareMatchPair(a, b) {
  const idsA = new Set(a.map((m) => m.jobId));
  const idsB = new Set(b.map((m) => m.jobId));
  const both = [...idsA].filter((id) => idsB.has(id));
  const union = new Set([...idsA, ...idsB]);
  const scoreOf = (list, id) => list.find((m) => m.jobId === id).score;
  return {
    sameTop: (a[0]?.jobId ?? null) === (b[0]?.jobId ?? null),
    overlap: union.size ? both.length / union.size : 1,
    maxScoreGap: both.reduce((gap, id) => Math.max(gap, Math.abs(scoreOf(a, id) - scoreOf(b, id))), 0),
  };
}
