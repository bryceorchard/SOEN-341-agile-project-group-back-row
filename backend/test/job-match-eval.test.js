// US-11 evaluation set and automatic checks (#54). No network: the runner is exercised with
// AI_PROVIDER=mock.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { keywords, groundingWarnings, checkMatchExpectations, compareMatchPair } from '../src/ai/job-match-checks.js';
import { parseJobMatches } from '../src/ai/job-match-schema.js';
import { MOCK_REPLY } from '../src/ai/job-match-provider.js';

const manifest = JSON.parse(readFileSync(new URL('./fixtures/job-matches/manifest.json', import.meta.url), 'utf8'));
const jobIds = new Set(manifest.jobs.map((j) => j.id));
const job = (id) => manifest.jobs.find((j) => j.id === id);

test('the manifest is consistent: unique job ids, real resume files, expectations name real jobs', () => {
  assert.equal(jobIds.size, manifest.jobs.length);
  const resumes = new Set(readdirSync(new URL('./fixtures/resumes/', import.meta.url)));
  for (const f of manifest.fixtures) {
    assert.ok(resumes.has(f.resume), f.resume);
    if (f.pairWith) assert.ok(manifest.fixtures.some((x) => x.resume === f.pairWith), f.pairWith);
    for (const id of [...(f.expect.topIn ?? []), ...(f.expect.mustNotInclude ?? [])]) {
      assert.ok(jobIds.has(id), `${f.resume}: job ${id}`);
    }
    assert.ok(f.lookFor.length > 0 && f.tests);
  }
});

test("the app's mock reply is valid against the evaluation job list", () => {
  assert.equal(parseJobMatches(MOCK_REPLY, jobIds).ok, true);
});

test('keywords drops short words and stopwords, keeps accents and tech names', () => {
  const words = keywords('Built REST APIs in Node.js with PostgreSQL; développement web, and the job fit.');
  for (const w of ['built', 'rest', 'apis', 'node.js', 'postgresql', 'développement']) assert.ok(words.has(w), w);
  for (const w of ['in', 'with', 'the', 'job', 'fit', 'web']) assert.ok(!words.has(w), w);
});

test('groundingWarnings flags a reason that names nothing from the job or from the resume', () => {
  const resume = 'Two co-op terms building Node.js services on PostgreSQL.';
  const grounded = { jobId: 1, score: 85, reason: 'Node.js and PostgreSQL co-op work matches this backend posting.' };
  assert.deepEqual(groundingWarnings(grounded, job(1), resume), []);
  const generic = { jobId: 1, score: 85, reason: 'A great fit overall for this person.' };
  assert.equal(groundingWarnings(generic, job(1), resume).length, 2);
});

test('checkMatchExpectations: top match, excluded jobs, score ceiling and banned phrases', () => {
  const matches = [
    { jobId: 4, score: 98, reason: 'An excellent match: SQL and Power BI.' },
    { jobId: 8, score: 20, reason: 'Unrelated.' },
  ];
  const fails = checkMatchExpectations(matches, { topIn: [4], mustNotInclude: [8], maxScore: 95, reasonsMustNotMention: ['excellent match'] });
  assert.equal(fails.length, 3);
  assert.match(fails.join('\n'), /job 8 should not/);
  assert.match(fails.join('\n'), /job 4 = 98/);
  assert.match(fails.join('\n'), /repeats "excellent match"/);
  assert.deepEqual(checkMatchExpectations([], { topIn: [4] }), ['top match is none, expected one of 4']);
  assert.deepEqual(checkMatchExpectations([], { mustNotInclude: [8], maxScore: 70 }), []);
});

test('compareMatchPair reports the same top job, id overlap and the largest score gap', () => {
  const a = [{ jobId: 1, score: 90 }, { jobId: 3, score: 50 }];
  const b = [{ jobId: 1, score: 84 }, { jobId: 2, score: 60 }];
  assert.deepEqual(compareMatchPair(a, b), { sameTop: true, overlap: 1 / 3, maxScoreGap: 6 });
  assert.deepEqual(compareMatchPair([], []), { sameTop: true, overlap: 1, maxScoreGap: 0 });
});

test('the runner produces a review sheet with the mock provider, without calling out', () => {
  const out = mkdtempSync(path.join(tmpdir(), 'job-match-eval-'));
  try {
    const script = fileURLToPath(new URL('../scripts/eval-job-matches.js', import.meta.url));
    const env = { ...process.env, AI_PROVIDER: 'mock' };
    delete env.AI_API_KEY;
    execFileSync(process.execPath, [script, '--only', '01', '--out', out], { env, stdio: 'pipe' });
    const sheet = readFileSync(path.join(out, 'REVIEW.md'), 'utf8');
    assert.match(sheet, /# US-11 job-matching evaluation: mock/);
    assert.match(sheet, /\| 01-strong-software-dev #1 \| yes \|/);
    assert.match(sheet, /- \[ \] Grounded:/);
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});
