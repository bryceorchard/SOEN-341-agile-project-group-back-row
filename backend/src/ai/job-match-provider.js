// AI provider for US-11 job-matching suggestions. Reuses provider.js's env-driven config
// and HTTP call (shared with US-10 resume feedback) so the request/outage/timeout handling
// isn't duplicated; only the mock reply and the model-id-for-mock-mode are specific to this
// feature, since the two features' replies have different shapes.
//
// MOCK_REPLY's job ids (1 and 3) line up with db/seed.js's demo jobs, for a plausible result
// when running the app locally with AI_PROVIDER=mock. Automated tests don't depend on this:
// they inject their own getJobMatchReply (see test/job-matches.test.js), since a static
// fixture can't know which job ids exist in an arbitrary test database.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { config, callOpenAiCompatible, ProviderUnavailableError } from './provider.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const MOCK_REPLY = readFileSync(path.join(HERE, 'mock-job-matches.json'), 'utf8');
const MOCK_MODEL = 'mock';

export function currentJobMatchModelId() {
  const { useMock, model } = config();
  return useMock ? MOCK_MODEL : model;
}

// Returns the provider's raw text reply to buildJobMatchPrompt()'s output
// (job-match-prompt.js); the caller runs it through parseJobMatches() (job-match-schema.js).
// Throws ProviderUnavailableError on a network failure, timeout, non-2xx response, or when
// no provider is configured - the route maps that to 503.
export async function getJobMatchReply(prompt) {
  const cfg = config();
  if (cfg.useMock) return MOCK_REPLY;
  if (!cfg.apiKey) {
    throw new ProviderUnavailableError('AI_API_KEY is not set (use AI_PROVIDER=mock for the fixed sample reply)');
  }
  return callOpenAiCompatible(cfg, prompt);
}

export { ProviderUnavailableError };
