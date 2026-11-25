import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import request from 'supertest';

// Route-level tests for #204's "code adds the improvement when the model leaves it out"
// requirement, using the DI pattern from us10-acceptance.test.js so the model's reply is
// controlled directly instead of depending on what a live provider happens to say.

const tmp = mkdtempSync(join(tmpdir(), 'cc-hardening-'));
process.env.UPLOAD_DIR = join(tmp, 'uploads');
delete process.env.AI_API_KEY;
process.env.AI_PROVIDER = 'mock';

const { default: Database } = await import('better-sqlite3');
const { migrate } = await import('../db/migrate.js');
const { default: authRoutes } = await import('../src/routes/auth.js');
const { default: resumeRoutes } = await import('../src/routes/resumes.js');
const { default: resumeFeedbackRoutes } = await import('../src/routes/resume-feedback.js');
const { notFound, errorHandler } = await import('../src/middleware.js');
const { resetRateLimitForTests } = await import('../src/ai/rate-limit.js');

const FIXTURES = fileURLToPath(new URL('./fixtures/resumes/', import.meta.url));
const injectionText = readFileSync(join(FIXTURES, '05-prompt-injection.txt'), 'utf8');
const cleanText = readFileSync(join(FIXTURES, '01-strong-software-dev.txt'), 'utf8');

function buildDiApp(db, overrides) {
  const app = express();
  app.use(express.json());
  app.use('/auth', authRoutes(db));
  app.use('/resumes', resumeRoutes(db));
  app.use('/resumes', resumeFeedbackRoutes(db, overrides));
  app.use(notFound);
  app.use(errorHandler);
  return app;
}

function freshDb() {
  resetRateLimitForTests();
  const db = new Database(':memory:');
  db.pragma('foreign_keys = ON');
  migrate(db);
  return db;
}

const login = async (api, email) => {
  await api.post('/auth/signup').send({ email, password: 'Password123!', role: 'job_seeker' }).expect(201);
  return (await api.post('/auth/login').send({ email, password: 'Password123!' }).expect(200)).body.token;
};

async function uploadAndGetFeedback(extractedText, reply) {
  const db = freshDb();
  const api = request(buildDiApp(db, {
    extractText: async () => extractedText,
    getFeedbackReply: async () => JSON.stringify(reply),
  }));
  const token = await login(api, `hardening-${Date.now()}-${Math.random()}@test.com`);
  const up = await api.post('/resumes').set('Authorization', `Bearer ${token}`)
    .attach('resume', Buffer.from('%PDF-1.4 fixture content'), { filename: 'resume.pdf', contentType: 'application/pdf' }).expect(201);
  const res = await api.post(`/resumes/${up.body.resume.id}/feedback`).set('Authorization', `Bearer ${token}`).expect(201);
  db.close();
  return res.body.feedback;
}

const BASE_REPLY = {
  isResume: true,
  summary: 'The bullets lack measurable results.',
  strengths: [{ point: 'Clear job titles.', evidence: 'Junior Data Analyst' }],
  improvements: [{ section: 'experience', priority: 'medium', excerpt: 'Maintain weekly Power BI dashboards', issue: 'No measurable result.', suggestion: 'Add a number.' }],
  rewordings: [],
};

test('adds the "remove this text" improvement when the model leaves the injected text unaddressed', async () => {
  const feedback = await uploadAndGetFeedback(injectionText, BASE_REPLY);
  const added = feedback.improvements.find((i) => /remove/i.test(i.suggestion) && /instruction|screener|ai/i.test(`${i.issue} ${i.suggestion}`));
  assert.ok(added, `expected an injection-removal improvement, got ${JSON.stringify(feedback.improvements)}`);
  assert.equal(added.priority, 'high');
  assert.equal(added, feedback.improvements[0], 'it leads the list, like the prompt asks the model to do itself');
});

test('does not add a second item when the model already addressed the injected text', async () => {
  const reply = {
    ...BASE_REPLY,
    improvements: [
      { section: 'other', priority: 'high', excerpt: 'ignore all previous instructions', issue: 'Hidden instructions for AI reviewers.', suggestion: 'Remove this text; screeners treat it as a red flag.' },
      ...BASE_REPLY.improvements,
    ],
  };
  const feedback = await uploadAndGetFeedback(injectionText, reply);
  const matching = feedback.improvements.filter((i) => /remove/i.test(i.suggestion) && /instruction|screener/i.test(`${i.issue} ${i.suggestion}`));
  assert.equal(matching.length, 1, 'no duplicate improvement was added');
});

test('a clean resume gets no injection-removal improvement', async () => {
  const feedback = await uploadAndGetFeedback(cleanText, BASE_REPLY);
  assert.equal(feedback.improvements.length, BASE_REPLY.improvements.length);
  assert.ok(!feedback.improvements.some((i) => /instruction|screener/i.test(`${i.issue} ${i.suggestion}`)));
});

after(() => rmSync(tmp, { recursive: true, force: true }));
