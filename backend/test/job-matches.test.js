import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import express from 'express';
import request from 'supertest';

// Route-level tests for US-11 AI job-matching suggestions, using the same injectable-DI
// pattern as resume-feedback.js/ai-resume-hardening.test.js (US-10), so every path -
// success, no-open-jobs, a hallucinated jobId, a provider outage - is exercised
// deterministically with no real file parsing and no network call.

const tmp = mkdtempSync(join(tmpdir(), 'cc-job-match-'));
process.env.UPLOAD_DIR = join(tmp, 'uploads');
delete process.env.AI_API_KEY;
process.env.AI_PROVIDER = 'mock';

const { default: Database } = await import('better-sqlite3');
const { migrate } = await import('../db/migrate.js');
const { default: authRoutes } = await import('../src/routes/auth.js');
const { default: resumeRoutes } = await import('../src/routes/resumes.js');
const { default: jobMatchRoutes } = await import('../src/routes/job-matches.js');
const { notFound, errorHandler } = await import('../src/middleware.js');
const { resetRateLimitForTests } = await import('../src/ai/rate-limit.js');
const { ProviderUnavailableError } = await import('../src/ai/job-match-provider.js');

function buildDiApp(db, overrides) {
  const app = express();
  app.use(express.json());
  app.use('/auth', authRoutes(db));
  app.use('/resumes', resumeRoutes(db));
  app.use('/resumes', jobMatchRoutes(db, overrides));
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

// A job needs an owning recruiter; this recruiter never logs in, so a placeholder hash is fine.
function seedOpenJob(db, overrides = {}) {
  const { lastInsertRowid: recruiterId } = db
    .prepare("INSERT INTO users (email, password_hash, role) VALUES (?, 'x', 'recruiter')")
    .run(`recruiter-${Date.now()}-${Math.random()}@test.com`);
  const job = { title: 'Junior Developer', description: 'Build features on a small team.', location: 'Montreal, QC', category: 'Engineering', ...overrides };
  const { lastInsertRowid: jobId } = db
    .prepare('INSERT INTO jobs (recruiter_id, title, description, location, category) VALUES (?, ?, ?, ?, ?)')
    .run(recruiterId, job.title, job.description, job.location, job.category);
  return jobId;
}

async function uploadResume(api, token) {
  const up = await api.post('/resumes').set('Authorization', `Bearer ${token}`)
    .attach('resume', Buffer.from('%PDF-1.4 fixture content'), { filename: 'resume.pdf', contentType: 'application/pdf' }).expect(201);
  return up.body.resume.id;
}

test('job-match routes require auth', async () => {
  const db = freshDb();
  const api = request(buildDiApp(db, {}));
  await api.post('/resumes/1/job-matches').expect(401);
  await api.get('/resumes/1/job-matches').expect(401);
  db.close();
});

test('GET before any match has been generated returns null', async () => {
  const db = freshDb();
  const api = request(buildDiApp(db, {}));
  const token = await login(api, 'jm-none@test.com');
  const resumeId = await uploadResume(api, token);
  const res = await api.get(`/resumes/${resumeId}/job-matches`).set('Authorization', `Bearer ${token}`).expect(200);
  assert.equal(res.body.jobMatches, null);
  db.close();
});

test('no open job postings is a 422 and nothing is saved', async () => {
  const db = freshDb();
  const api = request(buildDiApp(db, { extractText: async () => 'resume text with enough letters to pass the minimum check' }));
  const token = await login(api, 'jm-empty@test.com');
  const resumeId = await uploadResume(api, token);
  await api.post(`/resumes/${resumeId}/job-matches`).set('Authorization', `Bearer ${token}`).expect(422);
  db.close();
});

test('a valid reply is stored and returned with live job details joined in', async () => {
  const db = freshDb();
  const jobId = seedOpenJob(db, { title: 'Junior Developer', location: 'Montreal, QC', category: 'Engineering' });
  const api = request(buildDiApp(db, {
    extractText: async () => 'resume text with enough letters to pass the minimum check',
    getJobMatchReply: async () => JSON.stringify({ matches: [{ jobId, score: 88, reason: 'Strong skills and location match.' }] }),
  }));
  const token = await login(api, 'jm-valid@test.com');
  const resumeId = await uploadResume(api, token);

  const res = await api.post(`/resumes/${resumeId}/job-matches`).set('Authorization', `Bearer ${token}`).expect(201);
  assert.equal(res.body.jobMatches.resumeId, resumeId);
  assert.equal(res.body.jobMatches.matches.length, 1);
  assert.deepEqual(res.body.jobMatches.matches[0], { jobId, score: 88, reason: 'Strong skills and location match.', title: 'Junior Developer', location: 'Montreal, QC', category: 'Engineering' });

  const get = await api.get(`/resumes/${resumeId}/job-matches`).set('Authorization', `Bearer ${token}`).expect(200);
  assert.deepEqual(get.body.jobMatches, res.body.jobMatches);
  db.close();
});

test('a jobId outside the candidate set is rejected as an unexpected reply (502), not shown', async () => {
  const db = freshDb();
  seedOpenJob(db);
  const api = request(buildDiApp(db, {
    extractText: async () => 'resume text with enough letters to pass the minimum check',
    getJobMatchReply: async () => JSON.stringify({ matches: [{ jobId: 999999, score: 80, reason: 'Looks relevant.' }] }),
  }));
  const token = await login(api, 'jm-hallucinated@test.com');
  const resumeId = await uploadResume(api, token);

  await api.post(`/resumes/${resumeId}/job-matches`).set('Authorization', `Bearer ${token}`).expect(502);
  const get = await api.get(`/resumes/${resumeId}/job-matches`).set('Authorization', `Bearer ${token}`).expect(200);
  assert.equal(get.body.jobMatches, null);
  db.close();
});

test('a provider outage is 503 and nothing is saved', async () => {
  const db = freshDb();
  seedOpenJob(db);
  const api = request(buildDiApp(db, {
    extractText: async () => 'resume text with enough letters to pass the minimum check',
    getJobMatchReply: async () => { throw new ProviderUnavailableError('boom'); },
  }));
  const token = await login(api, 'jm-outage@test.com');
  const resumeId = await uploadResume(api, token);

  await api.post(`/resumes/${resumeId}/job-matches`).set('Authorization', `Bearer ${token}`).expect(503);
  const get = await api.get(`/resumes/${resumeId}/job-matches`).set('Authorization', `Bearer ${token}`).expect(200);
  assert.equal(get.body.jobMatches, null);
  db.close();
});

test('a resume with no readable text is a 422 and nothing is saved', async () => {
  const db = freshDb();
  seedOpenJob(db);
  const api = request(buildDiApp(db, { extractText: async () => '   ' }));
  const token = await login(api, 'jm-emptytext@test.com');
  const resumeId = await uploadResume(api, token);

  await api.post(`/resumes/${resumeId}/job-matches`).set('Authorization', `Bearer ${token}`).expect(422);
  db.close();
});

test('a second POST replaces the stored matches rather than adding a row', async () => {
  const db = freshDb();
  const jobId = seedOpenJob(db);
  let reply = JSON.stringify({ matches: [{ jobId, score: 50, reason: 'First reason.' }] });
  const api = request(buildDiApp(db, {
    extractText: async () => 'resume text with enough letters to pass the minimum check',
    getJobMatchReply: async () => reply,
  }));
  const token = await login(api, 'jm-replace@test.com');
  const resumeId = await uploadResume(api, token);

  const first = await api.post(`/resumes/${resumeId}/job-matches`).set('Authorization', `Bearer ${token}`).expect(201);
  assert.equal(first.body.jobMatches.matches[0].reason, 'First reason.');

  reply = JSON.stringify({ matches: [{ jobId, score: 90, reason: 'Second, regenerated reason.' }] });
  const second = await api.post(`/resumes/${resumeId}/job-matches`).set('Authorization', `Bearer ${token}`).expect(201);
  assert.equal(second.body.jobMatches.matches[0].reason, 'Second, regenerated reason.');

  const count = db.prepare('SELECT COUNT(*) AS n FROM job_matches WHERE resume_id = ?').get(resumeId).n;
  assert.equal(count, 1);
  db.close();
});

test('a job that closes after the match was stored no longer shows up on GET', async () => {
  const db = freshDb();
  const jobId = seedOpenJob(db);
  const api = request(buildDiApp(db, {
    extractText: async () => 'resume text with enough letters to pass the minimum check',
    getJobMatchReply: async () => JSON.stringify({ matches: [{ jobId, score: 70, reason: 'Good fit at the time.' }] }),
  }));
  const token = await login(api, 'jm-closed@test.com');
  const resumeId = await uploadResume(api, token);
  await api.post(`/resumes/${resumeId}/job-matches`).set('Authorization', `Bearer ${token}`).expect(201);

  db.prepare("UPDATE jobs SET status = 'closed' WHERE id = ?").run(jobId);

  const get = await api.get(`/resumes/${resumeId}/job-matches`).set('Authorization', `Bearer ${token}`).expect(200);
  assert.deepEqual(get.body.jobMatches.matches, []);
  db.close();
});

test("another user gets 404 on someone else's resume, and a missing resume is 404", async () => {
  const db = freshDb();
  seedOpenJob(db);
  const api = request(buildDiApp(db, {}));
  const owner = await login(api, 'jm-owner@test.com');
  const other = await login(api, 'jm-other@test.com');
  const resumeId = await uploadResume(api, owner);

  await api.post(`/resumes/${resumeId}/job-matches`).set('Authorization', `Bearer ${other}`).expect(404);
  await api.get(`/resumes/${resumeId}/job-matches`).set('Authorization', `Bearer ${other}`).expect(404);
  await api.post('/resumes/999999/job-matches').set('Authorization', `Bearer ${owner}`).expect(404);
  db.close();
});

test('replacing the resume file deletes its stored job matches, which described the old file', async () => {
  const db = freshDb();
  const jobId = seedOpenJob(db);
  const api = request(buildDiApp(db, {
    extractText: async () => 'resume text with enough letters to pass the minimum check',
    getJobMatchReply: async () => JSON.stringify({ matches: [{ jobId, score: 70, reason: 'Good fit.' }] }),
  }));
  const token = await login(api, 'jm-fileswap@test.com');
  const resumeId = await uploadResume(api, token);
  await api.post(`/resumes/${resumeId}/job-matches`).set('Authorization', `Bearer ${token}`).expect(201);

  await api.put(`/resumes/${resumeId}`).set('Authorization', `Bearer ${token}`)
    .attach('resume', Buffer.from('%PDF-1.4 a different file'), { filename: 'new.pdf', contentType: 'application/pdf' }).expect(200);

  const get = await api.get(`/resumes/${resumeId}/job-matches`).set('Authorization', `Bearer ${token}`).expect(200);
  assert.equal(get.body.jobMatches, null);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM job_matches WHERE resume_id = ?').get(resumeId).n, 0);
  db.close();
});

test('a user is limited to a few match requests per minute', async () => {
  const db = freshDb();
  const api = request(buildDiApp(db, {}));
  const token = await login(api, 'jm-ratelimit@test.com');
  const resumeId = await uploadResume(api, token);

  // No jobs are seeded, so every request 422s on "no open postings" - but the rate limit is
  // checked first, so the 6th request is still 429 regardless of what happens after it.
  for (let i = 0; i < 5; i++) {
    await api.post(`/resumes/${resumeId}/job-matches`).set('Authorization', `Bearer ${token}`).expect(422);
  }
  await api.post(`/resumes/${resumeId}/job-matches`).set('Authorization', `Bearer ${token}`).expect(429);
  db.close();
});

after(() => rmSync(tmp, { recursive: true, force: true }));
