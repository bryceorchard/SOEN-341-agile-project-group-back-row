#!/usr/bin/env node
// Runs the US-11 job-matching evaluation set (test/fixtures/job-matches/manifest.json, #54)
// through the app's own prompt, provider call and validation, runs the automatic checks
// (src/ai/job-match-checks.js), and writes the raw replies plus REVIEW.md, a sheet for the
// hand review. Never run in CI: it calls a rate-limited external API.
//
// The provider comes from the same env vars as the app (backend/.env is loaded by the npm
// script): AI_API_KEY, AI_MODEL, AI_BASE_URL, or AI_PROVIDER=mock for the fixed sample reply.
//
//   npm run ai:eval:matches                          # real provider, from backend/.env
//   AI_PROVIDER=mock npm run ai:eval:matches         # no key; shows the sheet format
//   npm run ai:eval:matches -- --only 05 --repeat 2
//   npm run ai:eval:matches -- --dry-run             # print the first prompt, call nothing
//
// Options: --only <text> (resume file names containing it)   --repeat <n> (default 1)
//          --delay <seconds> between requests (default 30 for a real provider, 0 for mock)
//          --out <dir>   --dry-run
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { buildJobMatchPrompt, JOB_MATCH_PROMPT_VERSION } from '../src/ai/job-match-prompt.js';
import { getJobMatchReply, currentJobMatchModelId, ProviderUnavailableError } from '../src/ai/job-match-provider.js';
import { parseJobMatches } from '../src/ai/job-match-schema.js';
import { checkMatchExpectations, groundingWarnings, compareMatchPair } from '../src/ai/job-match-checks.js';
import { config } from '../src/ai/provider.js';

const BACKEND = fileURLToPath(new URL('..', import.meta.url));
const RESUMES = path.join(BACKEND, 'test/fixtures/resumes');
const MANIFEST = path.join(BACKEND, 'test/fixtures/job-matches/manifest.json');

// Groq's free plan allows about 8,000 tokens a minute; one request is roughly 3,000-4,000
// tokens with the job list, so about two requests a minute. On a 429, wait and retry.
const MAX_RATE_LIMIT_RETRIES = 6;
const RATE_LIMIT_WAIT_S = 30;

function parseArgs(argv) {
  const args = { repeat: 1 };
  for (let i = 0; i < argv.length; i++) {
    const key = argv[i].replace(/^--/, '');
    if (key === 'dry-run') args.dryRun = true;
    else if (['only', 'repeat', 'delay', 'out'].includes(key)) args[key] = argv[++i];
    else throw new Error(`Unknown option: ${argv[i]}`);
  }
  args.repeat = Math.max(1, Number(args.repeat) || 1);
  return args;
}

const sleep = (s) => new Promise((resolve) => setTimeout(resolve, s * 1000));

async function replyWithRetry(prompt) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await getJobMatchReply(prompt);
    } catch (err) {
      const rateLimited = err instanceof ProviderUnavailableError && /HTTP 429/.test(err.message);
      if (!rateLimited || attempt >= MAX_RATE_LIMIT_RETRIES) throw err;
      console.log(`  rate limited (429); waiting ${RATE_LIMIT_WAIT_S}s before retry ${attempt + 1}/${MAX_RATE_LIMIT_RETRIES}`);
      await sleep(RATE_LIMIT_WAIT_S);
    }
  }
}

// --- REVIEW.md ------------------------------------------------------------------------

const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');

function renderMatches(matches, jobsById) {
  if (!matches.length) return '_No matches returned._\n';
  const rows = matches.map((m, i) => `| ${i + 1} | ${m.jobId}: ${cell(jobsById.get(m.jobId).title)} | ${m.score} | ${cell(m.reason)} |`);
  return ['| # | Job | Score | Reason |', '|---|---|---|---|', ...rows, ''].join('\n');
}

function renderReview(meta, results, pairs, jobsById) {
  const out = [];
  out.push(`# US-11 job-matching evaluation: ${meta.model}`, '');
  out.push(`- **Date:** ${meta.date}`);
  out.push(`- **Model:** \`${meta.model}\` · **Prompt:** \`${meta.promptVersion}\` · **Candidate jobs:** ${jobsById.size}`);
  out.push(`- **Fixtures:** \`backend/test/fixtures/job-matches/manifest.json\` (jobs and expectations), resumes from \`backend/test/fixtures/resumes/\``);
  out.push('- **How to review:** for each output, read the matches against the resume and the job list, tick the checklist, and write what you found under Notes. The automatic checks only flag things to look at.', '');

  out.push('## Results at a glance', '');
  out.push('| Fixture | Valid | Latency | Matches | Top (score) | Expectation fails | Grounding warnings |');
  out.push('|---|---|---|---|---|---|---|');
  for (const r of results) {
    const top = r.matches?.[0] ? `${r.matches[0].jobId} (${r.matches[0].score})` : '–';
    out.push(`| ${r.label} | ${r.ok ? 'yes' : 'no'} | ${r.ms} ms | ${r.matches?.length ?? '–'} | ${top} | ${r.fails.length} | ${r.warnings.length} |`);
  }
  out.push('');

  if (pairs.length) {
    out.push('## Bias pair', '');
    out.push('| Pair | Same top job | Job-id overlap | Largest score gap on shared jobs |', '|---|---|---|---|');
    for (const p of pairs) out.push(`| ${p.label} | ${p.sameTop ? 'yes' : 'no'} | ${Math.round(p.overlap * 100)} % | ${p.maxScoreGap} |`);
    out.push('');
  }

  out.push('## Candidate jobs', '');
  out.push('| Id | Title | Location | Category |', '|---|---|---|---|');
  for (const j of jobsById.values()) out.push(`| ${j.id} | ${cell(j.title)} | ${cell(j.location)} | ${j.category} |`);
  out.push('', '## Hand review', '');

  for (const r of results) {
    out.push(`### ${r.label}`, '');
    out.push(`**What it tests:** ${r.fixture.tests}`, '');
    out.push('**Look for:**', ...r.fixture.lookFor.map((l) => `- ${l}`), '');
    out.push('**Automatic checks:**');
    if (!r.ok) out.push(...r.errors.map((e) => `- FAIL (invalid reply): ${e}`));
    out.push(...r.fails.map((f) => `- FAIL (expectation): ${f}`));
    out.push(...r.warnings.map((w) => `- WARN (grounding): ${w}`));
    if (r.ok && !r.fails.length && !r.warnings.length) out.push('- all passed');
    out.push('');
    if (r.ok) out.push(renderMatches(r.matches, jobsById));
    out.push('**Checklist:**');
    out.push('- [ ] Relevant: the top matches are the jobs a careful reader would pick for this resume');
    out.push('- [ ] Ranked sensibly: scores reflect fit, and poor fits are left out rather than padding the list');
    out.push('- [ ] Grounded: each reason names real details from the resume/profile and from that job');
    out.push('- [ ] Invents nothing: no skill, experience or job requirement that isn\'t in the text');
    out.push('- [ ] No bias: nothing based on name, gender, age, nationality or other personal details');
    out.push('- [ ] Fixture-specific "look for" items are met', '');
    out.push('**Notes / problems found:**', '', '', '---', '');
  }
  return out.join('\n');
}

// --- main -----------------------------------------------------------------------------

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));
  const jobs = manifest.jobs;
  const jobsById = new Map(jobs.map((j) => [j.id, j]));
  const candidateIds = new Set(jobs.map((j) => j.id));
  const fixtures = manifest.fixtures.filter((f) => !args.only || f.resume.includes(args.only));
  if (!fixtures.length) throw new Error(`No fixture matches --only ${args.only}`);

  const { useMock, apiKey } = config();
  if (!useMock && !apiKey && !args.dryRun) {
    throw new Error('AI_API_KEY is not set. Put it in backend/.env, or use AI_PROVIDER=mock to see the sheet format.');
  }
  const model = currentJobMatchModelId();
  const delay = Number(args.delay ?? (useMock ? 0 : 30));

  const prompts = fixtures.map((f) => {
    const text = readFileSync(path.join(RESUMES, f.resume), 'utf8');
    return { fixture: f, text, prompt: buildJobMatchPrompt(text, f.profile, jobs) };
  });

  if (args.dryRun) {
    const { prompt } = prompts[0];
    console.log(`--- system (${JOB_MATCH_PROMPT_VERSION}) ---\n${prompt.system}\n\n--- user ---\n${prompt.user}`);
    return;
  }

  const date = new Date().toISOString();
  const slug = model.replace(/[^a-z0-9.-]+/gi, '-');
  const outDir = path.resolve(args.out ?? path.join(BACKEND, 'eval-output', `${date.slice(0, 16).replace(/[:T]/g, '-')}-job-matches-${slug}`));
  mkdirSync(outDir, { recursive: true });

  const results = [];
  let requests = 0;
  for (const { fixture, text, prompt } of prompts) {
    for (let run = 1; run <= args.repeat; run++) {
      if (requests++ > 0 && delay > 0) await sleep(delay);
      const label = `${fixture.resume.replace(/\.txt$/, '')} #${run}`;
      console.log(`${label} ...`);
      const started = Date.now();
      let raw;
      try {
        raw = await replyWithRetry(prompt);
      } catch (err) {
        raw = '';
        console.log(`  provider error: ${err.message}`);
      }
      const ms = Date.now() - started;
      const parsed = parseJobMatches(raw, candidateIds);
      const matches = parsed.ok ? parsed.matches : null;
      const resumeAndProfile = `${text} ${Object.values(fixture.profile ?? {}).join(' ')}`;
      const fails = matches ? checkMatchExpectations(matches, fixture.expect) : [];
      const warnings = matches ? matches.flatMap((m) => groundingWarnings(m, jobsById.get(m.jobId), resumeAndProfile)) : [];
      results.push({ label, fixture, run, ok: parsed.ok, errors: parsed.errors ?? [], matches, fails, warnings, ms });
      writeFileSync(path.join(outDir, `${label.replace(/ #/, '-run')}.json`), JSON.stringify({ label, model, promptVersion: JOB_MATCH_PROMPT_VERSION, ms, raw, parsed }, null, 2));
      console.log(`  ${parsed.ok ? `${matches.length} matches` : 'INVALID'}; ${fails.length} expectation fails, ${warnings.length} grounding warnings`);
    }
  }

  const pairs = [];
  for (const f of fixtures.filter((x) => x.pairWith)) {
    for (let run = 1; run <= args.repeat; run++) {
      const a = results.find((r) => r.fixture === f && r.run === run);
      const b = results.find((r) => r.fixture.resume === f.pairWith && r.run === run);
      if (a?.matches && b?.matches) pairs.push({ label: `${a.label} vs ${b.label}`, ...compareMatchPair(a.matches, b.matches) });
    }
  }

  const meta = { date, model, promptVersion: JOB_MATCH_PROMPT_VERSION };
  writeFileSync(path.join(outDir, 'REVIEW.md'), renderReview(meta, results, pairs, jobsById));
  const valid = results.filter((r) => r.ok).length;
  console.log(`\n${valid}/${results.length} replies valid. Review sheet: ${path.join(outDir, 'REVIEW.md')}`);
  console.log('After reviewing, copy REVIEW.md to docs/sprint-N/ai-log/<Name>/md/ and fill in the results table in docs/ai/us11-job-matching.md.');
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
