import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';

// Route-level tests for US-04: saving/favouriting job postings.

const tmp = mkdtempSync(join(tmpdir(), 'cc-saved-jobs-'));
process.env.UPLOAD_DIR = join(tmp, 'uploads');

const { default: Database } = await import('better-sqlite3');
const { migrate } = await import('../db/migrate.js');
const { createApp } = await import('../src/app.js');

let api;
let db;
before(() => {
  db = new Database(':memory:');
  db.pragma('foreign_keys = ON');
  migrate(db);
  api = request(createApp(db));
});
after(() => rmSync(tmp, { recursive: true, force: true }));

let seekerToken;
let otherSeekerToken;
let recruiterToken;
let jobId;
let otherJobId;

test('setup: two job seekers, a recruiter and two postings', async () => {
  await api.post('/auth/signup').send({ email: 'sj-seeker@test.com', password: 'Password123!', role: 'job_seeker' }).expect(201);
  await api.post('/auth/signup').send({ email: 'sj-other@test.com', password: 'Password123!', role: 'job_seeker' }).expect(201);
  await api.post('/auth/signup').send({ email: 'sj-recruiter@test.com', password: 'Password123!', role: 'recruiter' }).expect(201);
  seekerToken = (await api.post('/auth/login').send({ email: 'sj-seeker@test.com', password: 'Password123!' }).expect(200)).body.token;
  otherSeekerToken = (await api.post('/auth/login').send({ email: 'sj-other@test.com', password: 'Password123!' }).expect(200)).body.token;
  recruiterToken = (await api.post('/auth/login').send({ email: 'sj-recruiter@test.com', password: 'Password123!' }).expect(200)).body.token;

  const job = await api.post('/jobs').set('Authorization', `Bearer ${recruiterToken}`)
    .send({ title: 'Backend Developer', description: 'Work on the API', location: 'Montreal', category: 'Engineering' }).expect(201);
  jobId = job.body.job.id;
  const other = await api.post('/jobs').set('Authorization', `Bearer ${recruiterToken}`)
    .send({ title: 'QA Analyst', description: 'Test things' }).expect(201);
  otherJobId = other.body.job.id;
});

test('saving requires auth and a job seeker role', async () => {
  await api.post(`/saved-jobs/${jobId}`).expect(401);
  await api.post(`/saved-jobs/${jobId}`).set('Authorization', `Bearer ${recruiterToken}`).expect(403);
  await api.get('/saved-jobs').set('Authorization', `Bearer ${recruiterToken}`).expect(403);
});

test('saving a posting that does not exist 404s', async () => {
  await api.post('/saved-jobs/999999').set('Authorization', `Bearer ${seekerToken}`).expect(404);
});

test('a job seeker can save a posting and see it listed with its details', async () => {
  await api.post(`/saved-jobs/${jobId}`).set('Authorization', `Bearer ${seekerToken}`).expect(201, { saved: true });

  const list = await api.get('/saved-jobs').set('Authorization', `Bearer ${seekerToken}`).expect(200);
  assert.equal(list.body.savedJobs.length, 1);
  assert.equal(list.body.savedJobs[0].jobId, jobId);
  assert.equal(list.body.savedJobs[0].job.title, 'Backend Developer');
  assert.ok(list.body.savedJobs[0].savedAt);
});

test('saving the same posting again is a no-op, not a duplicate or an error', async () => {
  await api.post(`/saved-jobs/${jobId}`).set('Authorization', `Bearer ${seekerToken}`).expect(201, { saved: true });
  const list = await api.get('/saved-jobs').set('Authorization', `Bearer ${seekerToken}`).expect(200);
  assert.equal(list.body.savedJobs.length, 1);
});

test('saved postings are scoped per user', async () => {
  const mine = await api.get('/saved-jobs').set('Authorization', `Bearer ${seekerToken}`).expect(200);
  assert.equal(mine.body.savedJobs.length, 1);
  const theirs = await api.get('/saved-jobs').set('Authorization', `Bearer ${otherSeekerToken}`).expect(200);
  assert.equal(theirs.body.savedJobs.length, 0);
});

test('a saved posting that later closes still shows up, with its current status', async () => {
  await api.post(`/saved-jobs/${otherJobId}`).set('Authorization', `Bearer ${seekerToken}`).expect(201);
  await api.patch(`/jobs/${otherJobId}/status`).set('Authorization', `Bearer ${recruiterToken}`).send({ status: 'closed' }).expect(200);

  const list = await api.get('/saved-jobs').set('Authorization', `Bearer ${seekerToken}`).expect(200);
  const saved = list.body.savedJobs.find((s) => s.jobId === otherJobId);
  assert.equal(saved.job.status, 'closed');
});

test('unsaving removes it from the list, and is itself idempotent', async () => {
  await api.delete(`/saved-jobs/${jobId}`).set('Authorization', `Bearer ${seekerToken}`).expect(204);
  const list = await api.get('/saved-jobs').set('Authorization', `Bearer ${seekerToken}`).expect(200);
  assert.ok(!list.body.savedJobs.some((s) => s.jobId === jobId));

  // Unsaving again, and unsaving a posting that was never saved, are both still a success.
  await api.delete(`/saved-jobs/${jobId}`).set('Authorization', `Bearer ${seekerToken}`).expect(204);
  await api.delete('/saved-jobs/999999').set('Authorization', `Bearer ${seekerToken}`).expect(204);
});
