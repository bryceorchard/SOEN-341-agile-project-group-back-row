import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';

// Acceptance tests for US-21 (#144): job seeker application analytics and status history (backend side).
// The stats arithmetic and history recording are also covered in application-analytics.test.js.

const tmp = mkdtempSync(join(tmpdir(), 'cc-us21-'));
process.env.UPLOAD_DIR = join(tmp, 'uploads');

const { default: Database } = await import('better-sqlite3');
const { migrate } = await import('../db/migrate.js');
const { createApp } = await import('../src/app.js');

let api;
let db;
let recruiter;

async function login(email, role) {
  const creds = { email, password: 'Password123!', role };
  await api.post('/auth/signup').send(creds).expect(201);
  const token = (await api.post('/auth/login').send(creds).expect(200)).body.token;
  return { Authorization: `Bearer ${token}` };
}

const stats = async (auth) => (await api.get('/applications/stats').set(auth).expect(200)).body.stats;

async function newJob(title) {
  return (await api.post('/jobs').set(recruiter).send({ title, description: 'x' }).expect(201)).body.job.id;
}

async function apply(seeker, jobId) {
  return (await api.post('/applications').set(seeker).send({ jobId }).expect(201)).body.application.id;
}

const setStatus = (applicationId, status) =>
  api.patch(`/applications/${applicationId}`).set(recruiter).send({ status }).expect(200);

// Monday (UTC) of the week a date falls in, as YYYY-MM-DD, the same way the weekly chart buckets it.
function mondayOf(date) {
  const day = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  return new Date(day - ((date.getUTCDay() + 6) % 7) * 86400000).toISOString().slice(0, 10);
}

before(async () => {
  db = new Database(':memory:');
  db.pragma('foreign_keys = ON');
  migrate(db);
  api = request(createApp(db));
  recruiter = await login('us21-recruiter@test.com', 'recruiter');
});
after(() => rmSync(tmp, { recursive: true, force: true }));

test('US-21 AT-1: the dashboard breaks applications down by status, with counts and percentages that add up to the total', async () => {
  const seeker = await login('us21-seeker1@test.com', 'job_seeker');
  const ids = [];
  for (const title of ['A', 'B', 'C', 'D']) ids.push(await apply(seeker, await newJob(`US-21 ${title}`)));
  await setStatus(ids[1], 'Under Review');
  await setStatus(ids[2], 'Interview');
  await setStatus(ids[3], 'Rejected');

  const s = await stats(seeker);
  assert.equal(s.total, 4);
  assert.deepEqual(
    Object.fromEntries(s.byStatus.map((b) => [b.status, [b.count, b.percent]])),
    { Applied: [1, 25], 'Under Review': [1, 25], Interview: [1, 25], Offered: [0, 0], Rejected: [1, 25] }
  );
  assert.equal(s.byStatus.reduce((n, b) => n + b.count, 0), s.total);
  assert.equal(s.byStatus.reduce((n, b) => n + b.percent, 0), 100);
});

test('US-21 AT-2: activity metrics over several weeks: total, last 7 and 30 days, response rate, open postings and applications per week', async () => {
  const seeker = await login('us21-seeker2@test.com', 'job_seeker');
  const jobs = [];
  for (const title of ['E', 'F', 'G', 'H']) jobs.push(await newJob(`US-21 ${title}`));
  const ids = [];
  for (const jobId of jobs) ids.push(await apply(seeker, jobId));

  // Applied 2, 12, 20 and 45 days ago.
  const daysAgo = [2, 12, 20, 45];
  const setAppliedAt = db.prepare("UPDATE applications SET applied_at = datetime('now', ?) WHERE id = ?");
  ids.forEach((id, i) => setAppliedAt.run(`-${daysAgo[i]} days`, id));

  // One reply (moved to Under Review); one posting closed and one archived, so two are still open.
  await setStatus(ids[0], 'Under Review');
  await api.patch(`/jobs/${jobs[2]}/status`).set(recruiter).send({ status: 'closed' }).expect(200);
  await api.patch(`/jobs/${jobs[3]}/archive`).set(recruiter).expect(200);

  const s = await stats(seeker);
  assert.equal(s.total, 4);
  assert.equal(s.submittedLast7Days, 1);
  assert.equal(s.submittedLast30Days, 3);
  assert.equal(s.responded, 1);
  assert.equal(s.responseRate, 25);
  assert.deepEqual(s.postings, { open: 2, closed: 2 });

  // Chart data: 8 weeks, oldest first, each application counted in the week it was sent.
  assert.equal(s.perWeek.length, 8);
  const weeks = s.perWeek.map((w) => w.weekStart);
  assert.deepEqual(weeks, [...weeks].sort());
  const expected = {};
  for (const d of daysAgo) {
    const week = mondayOf(new Date(Date.now() - d * 86400000));
    expected[week] = (expected[week] ?? 0) + 1;
  }
  for (const w of s.perWeek) assert.equal(w.count, expected[w.weekStart] ?? 0, `week of ${w.weekStart}`);
});

test("US-21 AT-3: an application's history lists every status it has had, oldest first, each with its date", async () => {
  const seeker = await login('us21-seeker3@test.com', 'job_seeker');
  const id = await apply(seeker, await newJob('US-21 History'));
  for (const status of ['Under Review', 'Interview', 'Offered']) await setStatus(id, status);

  // Spread the changes over different days so the order is checked by date.
  const dates = ['2026-11-02 09:00:00', '2026-11-05 14:30:00', '2026-11-10 11:15:00', '2026-11-18 16:45:00'];
  const rows = db.prepare('SELECT id FROM application_status_history WHERE application_id = ? ORDER BY id').all(id);
  rows.forEach((row, i) => db.prepare('UPDATE application_status_history SET changed_at = ? WHERE id = ?').run(dates[i], row.id));

  const { history } = (await api.get(`/applications/${id}/history`).set(seeker).expect(200)).body;
  assert.deepEqual(
    history.map((h) => [h.status, h.changedAt]),
    [
      ['Applied', dates[0]],
      ['Under Review', dates[1]],
      ['Interview', dates[2]],
      ['Offered', dates[3]],
    ]
  );
});

test('US-21 AT-4: a job seeker with no applications gets zeros everywhere (no NaN), so the page can show its empty state', async () => {
  const seeker = await login('us21-seeker4@test.com', 'job_seeker');

  const s = await stats(seeker);
  assert.equal(s.total, 0);
  assert.ok(s.byStatus.every((b) => b.count === 0 && b.percent === 0));
  assert.equal(s.submittedLast7Days, 0);
  assert.equal(s.submittedLast30Days, 0);
  assert.equal(s.responseRate, 0);
  assert.ok(s.perWeek.every((w) => w.count === 0));
  assert.deepEqual(s.postings, { open: 0, closed: 0 });
});

test("US-21 AT-5: another user cannot see a job seeker's analytics or status history, and gets no application data back", async () => {
  const owner = await login('us21-owner@test.com', 'job_seeker');
  const other = await login('us21-other@test.com', 'job_seeker');
  const otherRecruiter = await login('us21-other-recruiter@test.com', 'recruiter');
  const id = await apply(owner, await newJob('US-21 Private'));
  await setStatus(id, 'Interview');

  // Analytics only ever cover the caller's own applications.
  assert.equal((await stats(owner)).total, 1);
  assert.equal((await stats(other)).total, 0);

  // Someone else's history: 404 with only an error, for another job seeker and for a recruiter who doesn't own the posting.
  for (const auth of [other, otherRecruiter]) {
    const res = await api.get(`/applications/${id}/history`).set(auth).expect(404);
    assert.deepEqual(Object.keys(res.body), ['error']);
  }

  // Logged out: refused outright.
  await api.get('/applications/stats').expect(401);
  await api.get(`/applications/${id}/history`).expect(401);
});
