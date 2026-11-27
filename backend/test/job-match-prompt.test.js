import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildJobMatchPrompt, JOB_MATCH_PROMPT_VERSION, JOB_MATCH_SYSTEM_PROMPT } from '../src/ai/job-match-prompt.js';
import { MAX_RESUME_CHARS } from '../src/ai/prompt.js';

const job = (overrides) => ({ id: 1, title: 'Junior Developer', description: 'Build features.', location: 'Montreal, QC', category: 'Engineering', ...overrides });

test('includes a <profile> block only with at least one non-empty field', () => {
  const withProfile = buildJobMatchPrompt('some resume text', { headline: 'Aspiring developer', location: 'Laval, QC', bio: 'Loves building things.' }, [job()]);
  assert.match(withProfile.user, /<profile>[\s\S]*Headline: Aspiring developer[\s\S]*Location: Laval, QC[\s\S]*Bio: Loves building things\.[\s\S]*<\/profile>/);

  for (const profile of [null, undefined, {}, { headline: '', location: null }]) {
    const prompt = buildJobMatchPrompt('some resume text', profile, [job()]);
    assert.doesNotMatch(prompt.user, /<profile>/);
  }
});

test('a truncated resume gets a note telling the model it was cut off', () => {
  const long = 'x'.repeat(MAX_RESUME_CHARS + 500);
  const prompt = buildJobMatchPrompt(long, null, [job()]);
  assert.equal(prompt.resume.truncated, true);
  assert.match(prompt.user, /cut off/);
});

test('a short resume is not flagged as truncated', () => {
  const prompt = buildJobMatchPrompt('short resume text', null, [job()]);
  assert.equal(prompt.resume.truncated, false);
  assert.doesNotMatch(prompt.user, /cut off/);
});

test('the jobs block includes each job id, title, location, category and description', () => {
  const jobs = [job({ id: 1, title: 'Junior Developer' }), job({ id: 2, title: 'QA Analyst', location: null, category: null })];
  const prompt = buildJobMatchPrompt('resume text', null, jobs);
  assert.match(prompt.user, /<job id="1">[\s\S]*Title: Junior Developer[\s\S]*Location: Montreal, QC[\s\S]*Category: Engineering[\s\S]*Description: Build features\.[\s\S]*<\/job>/);
  assert.match(prompt.user, /<job id="2">[\s\S]*Title: QA Analyst[\s\S]*Description: Build features\.[\s\S]*<\/job>/);
  assert.doesNotMatch(prompt.user.split('<job id="2">')[1], /Location:|Category:/);
});

test('a long job description is cut, not sent in full', () => {
  const prompt = buildJobMatchPrompt('resume text', null, [job({ description: 'x '.repeat(1000) })]);
  const match = /Description: (.+)/.exec(prompt.user);
  assert.ok(match[1].length <= 600);
});

test('version, system prompt and schema are present and consistent', () => {
  const prompt = buildJobMatchPrompt('resume text', null, [job()]);
  assert.equal(prompt.version, JOB_MATCH_PROMPT_VERSION);
  assert.equal(prompt.system, JOB_MATCH_SYSTEM_PROMPT);
  assert.equal(prompt.schema.type, 'object');
});
