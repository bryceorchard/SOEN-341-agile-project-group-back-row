import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_MATCHES, JOB_MATCH_JSON_SCHEMA, parseJobMatches } from '../src/ai/job-match-schema.js';

const ids = (...list) => new Set(list);

test('a valid reply is parsed and sorted highest score first', () => {
  const reply = JSON.stringify({
    matches: [
      { jobId: 2, score: 40, reason: 'Some overlap in required skills.' },
      { jobId: 1, score: 90, reason: 'Strong match on title, seniority and location.' },
    ],
  });
  const { ok, matches } = parseJobMatches(reply, ids(1, 2));
  assert.equal(ok, true);
  assert.deepEqual(matches.map((m) => m.jobId), [1, 2]);
});

test('tolerates a ```json fence', () => {
  const reply = '```json\n{"matches": []}\n```';
  assert.deepEqual(parseJobMatches(reply, ids(1)), { ok: true, matches: [] });
});

test('an empty matches list is valid (no reasonable fit)', () => {
  assert.deepEqual(parseJobMatches(JSON.stringify({ matches: [] }), ids(1, 2)), { ok: true, matches: [] });
});

test('rejects a jobId that was not offered as a candidate', () => {
  const reply = JSON.stringify({ matches: [{ jobId: 99, score: 80, reason: 'Looks relevant.' }] });
  const { ok, errors } = parseJobMatches(reply, ids(1, 2));
  assert.equal(ok, false);
  assert.ok(errors.some((e) => /jobId: 99 was not one of the candidate jobs/.test(e)));
});

test('rejects malformed, empty, non-JSON and over-the-cap replies', () => {
  assert.equal(parseJobMatches('', ids(1)).ok, false);
  assert.equal(parseJobMatches('not json', ids(1)).ok, false);
  assert.equal(parseJobMatches(JSON.stringify({ matches: 'nope' }), ids(1)).ok, false);
  assert.equal(parseJobMatches(JSON.stringify([1, 2]), ids(1)).ok, false);

  const notObjects = parseJobMatches(JSON.stringify({ matches: ['not an object', 42, null] }), ids(1));
  assert.equal(notObjects.ok, false);
  assert.ok(notObjects.errors.some((e) => /matches\[0\]: expected an object/.test(e)));

  const tooMany = Array.from({ length: MAX_MATCHES + 1 }, (_, i) => ({ jobId: 1, score: 50, reason: `reason ${i}` }));
  const overCap = parseJobMatches(JSON.stringify({ matches: tooMany }), ids(1));
  assert.equal(overCap.ok, false);
  assert.ok(overCap.errors.some((e) => /more than 5 items/.test(e)));
});

test('rejects an out-of-range score and an empty or over-long reason', () => {
  const base = { jobId: 1, score: 50, reason: 'A fine reason.' };
  for (const [patch, expected] of [
    [{ score: 101 }, /score: expected an integer from 0 to 100/],
    [{ score: -1 }, /score: expected an integer from 0 to 100/],
    [{ score: 50.5 }, /score: expected an integer from 0 to 100/],
    [{ reason: '  ' }, /reason: must not be empty/],
    [{ reason: 'x'.repeat(301) }, /reason: longer than 300 characters/],
  ]) {
    const { ok, errors } = parseJobMatches(JSON.stringify({ matches: [{ ...base, ...patch }] }), ids(1));
    assert.equal(ok, false);
    assert.ok(errors.some((e) => expected.test(e)), `expected ${expected} in ${JSON.stringify(errors)}`);
  }
});

test('the JSON Schema sent to the provider matches what the local validator enforces', () => {
  assert.equal(JOB_MATCH_JSON_SCHEMA.properties.matches.maxItems, MAX_MATCHES);
  assert.equal(JOB_MATCH_JSON_SCHEMA.additionalProperties, false);
});
