import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';

// Unit tests for src/ai/job-match-provider.js (US-11). The real HTTP call is
// callOpenAiCompatible(), shared with and already covered by ai-provider.test.js (US-10);
// this file only covers what's specific to job matching: the mock reply and model id.
const { getJobMatchReply, currentJobMatchModelId, ProviderUnavailableError, MOCK_REPLY } = await import('../src/ai/job-match-provider.js');
const { parseJobMatches } = await import('../src/ai/job-match-schema.js');

const prompt = { system: 'sys', user: 'usr', schema: { type: 'object' } };
const realFetch = globalThis.fetch;
const savedEnv = { ...process.env };

beforeEach(() => {
  delete process.env.AI_PROVIDER;
  delete process.env.AI_MODEL;
  delete process.env.AI_BASE_URL;
  process.env.AI_API_KEY = 'test-key';
  globalThis.fetch = async () => { throw new Error('fetch should not have been called'); };
});

afterEach(() => {
  globalThis.fetch = realFetch;
  process.env = { ...savedEnv };
});

test('AI_PROVIDER=mock returns the fixed reply without calling out', async () => {
  process.env.AI_PROVIDER = 'mock';
  assert.equal(await getJobMatchReply(prompt), MOCK_REPLY);
  assert.equal(currentJobMatchModelId(), 'mock');
});

test('the mock reply is valid for some candidate set (jobs 1 and 3)', () => {
  const { ok } = parseJobMatches(MOCK_REPLY, new Set([1, 3]));
  assert.equal(ok, true);
});

test('no key and no AI_PROVIDER=mock is ProviderUnavailableError', async () => {
  delete process.env.AI_API_KEY;
  await assert.rejects(() => getJobMatchReply(prompt), ProviderUnavailableError);
});

test('with a real key, the shared HTTP call is used', async () => {
  globalThis.fetch = async () => new Response(JSON.stringify({ choices: [{ message: { content: '{"matches":[]}' } }] }), { status: 200 });
  assert.equal(await getJobMatchReply(prompt), '{"matches":[]}');
  assert.equal(currentJobMatchModelId(), 'openai/gpt-oss-120b');
});
