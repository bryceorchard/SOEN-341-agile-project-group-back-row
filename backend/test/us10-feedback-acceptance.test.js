import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import request from 'supertest';

// Acceptance tests for US-10 (#147): AT-1 (structured feedback) and AT-2 (saved feedback is shown
// without a new AI request), backend side, with the mock provider. AT-3 and AT-4 are in
// us10-acceptance.test.js; the frontend side of all five is in us10-acceptance.spec.ts.

const tmp = mkdtempSync(join(tmpdir(), 'cc-us10fb-'));
process.env.UPLOAD_DIR = join(tmp, 'uploads');
delete process.env.AI_API_KEY;
process.env.AI_PROVIDER = 'mock'; // deterministic mock, never the real AI service

const { default: Database } = await import('better-sqlite3');
const { migrate } = await import('../db/migrate.js');
const { createApp } = await import('../src/app.js');
const { default: authRoutes } = await import('../src/routes/auth.js');
const { default: resumeRoutes } = await import('../src/routes/resumes.js');
const { default: resumeFeedbackRoutes } = await import('../src/routes/resume-feedback.js');
const { notFound, errorHandler } = await import('../src/middleware.js');
const { MOCK_REPLY } = await import('../src/ai/provider.js');
const { SECTIONS, PRIORITIES } = await import('../src/ai/feedback-schema.js');
const { resetRateLimitForTests } = await import('../src/ai/rate-limit.js');

const FIXTURES = fileURLToPath(new URL('./fixtures/resumes-real/', import.meta.url));
const samplePdf = readFileSync(join(FIXTURES, 'sample.pdf'));

function freshDb() {
  resetRateLimitForTests();
  const db = new Database(':memory:');
  db.pragma('foreign_keys = ON');
  migrate(db);
  return db;
}

async function loginAndUpload(api, email) {
  await api.post('/auth/signup').send({ email, password: 'Password123!', role: 'job_seeker' }).expect(201);
  const token = (await api.post('/auth/login').send({ email, password: 'Password123!' }).expect(200)).body.token;
  const auth = { Authorization: `Bearer ${token}` };
  const up = await api.post('/resumes').set(auth)
    .attach('resume', samplePdf, { filename: 'sample.pdf', contentType: 'application/pdf' }).expect(201);
  return { auth, resumeId: up.body.resume.id };
}

after(() => rmSync(tmp, { recursive: true, force: true }));

test('US-10 AT-1: requesting feedback on an uploaded resume returns a summary, strengths, prioritized improvements by section, and the generation date', async () => {
  const db = freshDb();
  const api = request(createApp(db));
  const { auth, resumeId } = await loginAndUpload(api, 'us10-at1@test.com');

  const fb = (await api.post(`/resumes/${resumeId}/feedback`).set(auth).expect(201)).body.feedback;

  assert.equal(fb.resumeId, resumeId);
  assert.ok(typeof fb.summary === 'string' && fb.summary.length > 0, 'a summary');

  assert.ok(fb.strengths.length > 0, 'at least one strength');
  for (const s of fb.strengths) assert.ok(s.point && s.evidence, 'each strength has a point and the evidence for it');

  assert.ok(fb.improvements.length > 0, 'at least one improvement');
  for (const imp of fb.improvements) {
    assert.ok(SECTIONS.includes(imp.section), `section "${imp.section}" is one of the resume sections`);
    assert.ok(PRIORITIES.includes(imp.priority), `priority "${imp.priority}" is high, medium or low`);
    assert.ok(imp.issue && imp.suggestion, 'each improvement says what is wrong and what to do');
  }
  assert.ok(new Set(fb.improvements.map((i) => i.section)).size > 1, 'improvements cover more than one section');

  assert.match(fb.createdAt, /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/, 'the generation date and time');
  db.close();
});

test('US-10 AT-2: viewing the resume later shows the saved feedback without a new request to the AI service', async () => {
  const db = freshDb();
  let extractCalls = 0;
  let aiCalls = 0;
  const app = express();
  app.use(express.json());
  app.use('/auth', authRoutes(db));
  app.use('/resumes', resumeRoutes(db));
  app.use('/resumes', resumeFeedbackRoutes(db, {
    extractText: async () => { extractCalls++; return 'Experienced backend developer. Built REST APIs in Node.js and PostgreSQL.'; },
    getFeedbackReply: async () => { aiCalls++; return MOCK_REPLY; },
  }));
  app.use(notFound);
  app.use(errorHandler);
  const api = request(app);
  const { auth, resumeId } = await loginAndUpload(api, 'us10-at2@test.com');

  const generated = (await api.post(`/resumes/${resumeId}/feedback`).set(auth).expect(201)).body.feedback;
  assert.equal(aiCalls, 1);

  // Coming back later, several times: the same saved feedback each time, and the AI service is never called again.
  for (let visit = 0; visit < 3; visit++) {
    const saved = (await api.get(`/resumes/${resumeId}/feedback`).set(auth).expect(200)).body.feedback;
    assert.deepEqual(saved, generated);
  }
  assert.equal(aiCalls, 1, 'no new AI request');
  assert.equal(extractCalls, 1, 'the resume text is not even re-read');
  db.close();
});
