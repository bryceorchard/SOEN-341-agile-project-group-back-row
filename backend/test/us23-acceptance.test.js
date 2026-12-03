import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import request from 'supertest';

// Acceptance tests for US-23 Blind Resume Mode (#199, ATs in #213, backend task #202).
// Redaction rules themselves are unit-tested in blind-mode.test.js.

const tmp = mkdtempSync(join(tmpdir(), 'cc-us23-'));
process.env.UPLOAD_DIR = join(tmp, 'uploads');

const { default: Database } = await import('better-sqlite3');
const { migrate } = await import('../db/migrate.js');
const { createApp } = await import('../src/app.js');

const FIXTURES = fileURLToPath(new URL('./fixtures/resumes-real/', import.meta.url));
// A real resume for "Alex Tremblay": email, phone, a GitHub link, two schools and several years.
const SAMPLE_DOCX = readFileSync(join(FIXTURES, 'sample.docx'));
const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const ALEX_PROFILE = {
  fullName: 'Alex Tremblay',
  headline: 'Backend developer · github.com/alex-tremblay-dev',
  location: 'Montréal, QC',
  phone: '514-555-0142',
  bio: 'Co-op student. Write to alex.tremblay@example.com.',
};

let api;
let db;

before(() => {
  db = new Database(':memory:');
  db.pragma('foreign_keys = ON');
  migrate(db);
  api = request(createApp(db));
});

after(() => {
  db.close();
  rmSync(tmp, { recursive: true, force: true });
});

let accounts = 0;
async function signup(role, prefix = role) {
  const creds = { email: `${prefix}-${++accounts}@test.com`, password: 'Password123!', role };
  await api.post('/auth/signup').send(creds).expect(201);
  const token = (await api.post('/auth/login').send(creds).expect(200)).body.token;
  return { email: creds.email, auth: { Authorization: `Bearer ${token}` } };
}

async function newJob(recruiter, title = 'Backend Developer') {
  return (await api.post('/jobs').set(recruiter.auth).send({ title, description: 'Build APIs' }).expect(201)).body.job.id;
}

// A job seeker with a profile and (optionally) a resume, who applies to `jobId`.
async function applicant(jobId, { profile = ALEX_PROFILE, resume = { buffer: SAMPLE_DOCX, filename: 'Alex_Tremblay_CV.docx', contentType: DOCX } } = {}) {
  const seeker = await signup('job_seeker', 'seeker');
  await api.put('/profile').set(seeker.auth).send(profile).expect(200);
  let resumeId = null;
  if (resume) {
    resumeId = (
      await api.post('/resumes').set(seeker.auth)
        .attach('resume', resume.buffer, { filename: resume.filename, contentType: resume.contentType })
        .expect(201)
    ).body.resume.id;
  }
  const applicationId = (await api.post('/applications').set(seeker.auth).send({ jobId, resumeId }).expect(201)).body.application.id;
  return { ...seeker, resumeId, applicationId };
}

const setMode = (recruiter, jobId, mode) => api.patch(`/jobs/${jobId}/blind-mode`).set(recruiter.auth).send({ mode });
const list = async (recruiter, jobId) => (await api.get(`/jobs/${jobId}/applications`).set(recruiter.auth).expect(200)).body.applications;
const review = async (recruiter, jobId, applicationId) =>
  (await api.get(`/jobs/${jobId}/applications/${applicationId}`).set(recruiter.auth).expect(200)).body;
const preview = async (recruiter, jobId, applicationId) =>
  (await api.get(`/jobs/${jobId}/applications/${applicationId}/resume-preview`).set(recruiter.auth).expect(200)).body.preview;
const setStatus = (recruiter, applicationId, status) => api.patch(`/applications/${applicationId}`).set(recruiter.auth).send({ status }).expect(200);

test('US-23: Blind Resume Mode is off by default and can be set per posting by its recruiter', async () => {
  const recruiter = await signup('recruiter');
  const jobId = await newJob(recruiter);
  assert.equal((await api.get(`/jobs/${jobId}`).expect(200)).body.job.blindMode, 'off');

  for (const mode of ['standard', 'strict', 'off']) {
    const res = await setMode(recruiter, jobId, mode).expect(200);
    assert.equal(res.body.job.blindMode, mode);
    assert.equal((await api.get(`/jobs/${jobId}`).expect(200)).body.job.blindMode, mode);
  }
  await setMode(recruiter, jobId, 'invisible').expect(400);
  await setMode(recruiter, jobId, undefined).expect(400);
});

test('US-23 AT-1: Standard masks names, contact details and the resume file, and redacts the resume preview', async () => {
  const recruiter = await signup('recruiter');
  const jobId = await newJob(recruiter);
  const alex = await applicant(jobId);
  await setMode(recruiter, jobId, 'standard').expect(200);

  const [row] = await list(recruiter, jobId);
  assert.equal(row.masked, true);
  assert.equal(row.applicantName, `Candidate #${alex.applicationId}`);
  assert.equal(row.applicantEmail, null);
  assert.equal(row.resumeFilename, null, 'the filename contains the name');
  assert.equal(row.resumeId, alex.resumeId, 'the UI still knows a resume is attached');
  assert.equal(row.applicantHeadline, 'Backend developer · [REDACTED]');

  const body = await review(recruiter, jobId, alex.applicationId);
  assert.deepEqual(body.blind, { mode: 'standard', masked: true });
  assert.deepEqual(body.candidate, {
    email: null,
    fullName: `Candidate #${alex.applicationId}`,
    headline: 'Backend developer · [REDACTED]',
    location: 'Montréal, QC',
    phone: null,
    bio: 'Co-op student. Write to [REDACTED].',
  });
  assert.equal(body.application.resumeFilename, null);

  await api.get(`/resumes/${alex.resumeId}/file`).set(recruiter.auth).expect(403);

  const p = await preview(recruiter, jobId, alex.applicationId);
  assert.equal(p.hasText, true);
  assert.equal(p.redacted, true);
  for (const identifier of ['Alex', 'ALEX', 'Tremblay', 'TREMBLAY', 'alex.tremblay@example.com', '514-555-0142', 'github.com']) {
    assert.ok(!p.text.includes(identifier), `"${identifier}" is redacted`);
  }
  assert.ok(p.text.includes('[REDACTED]'));
  assert.ok(p.text.includes('Backend Developer Intern'), 'experience stays readable');
  assert.ok(p.text.includes('Lachine Institute of Technology'), 'Standard keeps schools');
  assert.ok(p.text.includes('2027'), 'Standard keeps years');
});

test('US-23 AT-2: Strict also hides the location, school lines and years', async () => {
  const recruiter = await signup('recruiter');
  const jobId = await newJob(recruiter);
  const alex = await applicant(jobId);
  await setMode(recruiter, jobId, 'strict').expect(200);

  const body = await review(recruiter, jobId, alex.applicationId);
  assert.deepEqual(body.blind, { mode: 'strict', masked: true });
  assert.equal(body.candidate.location, null);
  assert.equal(body.candidate.email, null);
  assert.equal(body.candidate.phone, null);

  const p = await preview(recruiter, jobId, alex.applicationId);
  for (const hidden of ['Alex', 'Tremblay', 'Lachine Institute', 'Cégep', '2027', '2026', '2024', 'github.com']) {
    assert.ok(!p.text.includes(hidden), `"${hidden}" is hidden in Strict`);
  }
  assert.ok(p.text.includes('Backend Developer Intern'));
  assert.ok(!p.text.includes('Computer Science and Mathematics'), 'the Cégep line is hidden as a whole');
});

test('US-23 AT-3: a resume with no extractable text says so, and the file stays locked', async () => {
  const recruiter = await signup('recruiter');
  const jobId = await newJob(recruiter);
  const scanned = await applicant(jobId, {
    resume: { buffer: Buffer.from('%PDF-1.4'), filename: 'scan.pdf', contentType: 'application/pdf' },
  });
  await setMode(recruiter, jobId, 'standard').expect(200);

  const p = await preview(recruiter, jobId, scanned.applicationId);
  assert.deepEqual(p, { text: '', hasText: false, redacted: true, truncated: false });
  await api.get(`/resumes/${scanned.resumeId}/file`).set(recruiter.auth).expect(403);
});

test('US-23 AT-4: moving one applicant to Interview reveals only them, and they stay revealed', async () => {
  const recruiter = await signup('recruiter');
  const jobId = await newJob(recruiter);
  const a = await applicant(jobId);
  const b = await applicant(jobId, { profile: { ...ALEX_PROFILE, fullName: 'Blake Gagnon', phone: '438-555-0177' } });
  await setMode(recruiter, jobId, 'standard').expect(200);

  await setStatus(recruiter, a.applicationId, 'Interview');

  const rows = Object.fromEntries((await list(recruiter, jobId)).map((r) => [r.id, r]));
  assert.equal(rows[a.applicationId].masked, false);
  assert.equal(rows[a.applicationId].applicantName, 'Alex Tremblay');
  assert.equal(rows[a.applicationId].applicantEmail, a.email);
  assert.equal(rows[a.applicationId].resumeFilename, 'Alex_Tremblay_CV.docx');
  assert.equal(rows[b.applicationId].masked, true);
  assert.equal(rows[b.applicationId].applicantName, `Candidate #${b.applicationId}`);

  const revealed = await review(recruiter, jobId, a.applicationId);
  assert.deepEqual(revealed.blind, { mode: 'standard', masked: false });
  assert.equal(revealed.candidate.fullName, 'Alex Tremblay');
  assert.equal(revealed.candidate.phone, '514-555-0142');
  await api.get(`/resumes/${a.resumeId}/file`).set(recruiter.auth).expect(200);
  await api.get(`/resumes/${b.resumeId}/file`).set(recruiter.auth).expect(403);
  const p = await preview(recruiter, jobId, a.applicationId);
  assert.equal(p.redacted, false);
  assert.ok(p.text.includes('ALEX TREMBLAY'));

  // Offered also reveals; moving someone back after Interview doesn't hide them again.
  await setStatus(recruiter, a.applicationId, 'Under Review');
  assert.equal((await review(recruiter, jobId, a.applicationId)).blind.masked, false);
  await setStatus(recruiter, b.applicationId, 'Offered');
  assert.equal((await review(recruiter, jobId, b.applicationId)).candidate.fullName, 'Blake Gagnon');
});

test('US-23 AT-5: turning Blind Resume Mode off restores every applicant at once', async () => {
  const recruiter = await signup('recruiter');
  const jobId = await newJob(recruiter);
  const a = await applicant(jobId);
  const b = await applicant(jobId, { profile: { ...ALEX_PROFILE, fullName: 'Blake Gagnon' } });
  await setMode(recruiter, jobId, 'strict').expect(200);
  assert.ok((await list(recruiter, jobId)).every((r) => r.masked));

  await setMode(recruiter, jobId, 'off').expect(200);

  const rows = await list(recruiter, jobId);
  assert.ok(rows.every((r) => !r.masked));
  assert.deepEqual(rows.map((r) => r.applicantName).sort(), ['Alex Tremblay', 'Blake Gagnon']);
  const body = await review(recruiter, jobId, b.applicationId);
  assert.deepEqual(body.blind, { mode: 'off', masked: false });
  assert.equal(body.candidate.location, 'Montréal, QC');
  await api.get(`/resumes/${a.resumeId}/file`).set(recruiter.auth).expect(200);
  await api.get(`/resumes/${b.resumeId}/file`).set(recruiter.auth).expect(200);
  assert.equal((await preview(recruiter, jobId, b.applicationId)).redacted, false);
});

test('US-23: a rejected applicant who never reached Interview stays masked', async () => {
  const recruiter = await signup('recruiter');
  const jobId = await newJob(recruiter);
  const a = await applicant(jobId);
  await setMode(recruiter, jobId, 'standard').expect(200);

  const res = await setStatus(recruiter, a.applicationId, 'Rejected');
  assert.equal(res.body.application.resumeFilename, null, 'the status response hides the filename too');
  assert.equal((await review(recruiter, jobId, a.applicationId)).blind.masked, true);
});

test("US-23: a masked candidate's other applications are hidden; the same resume opens from an unmasked posting", async () => {
  const recruiter = await signup('recruiter');
  const blindJob = await newJob(recruiter, 'Blind posting');
  const openJob = await newJob(recruiter, 'Regular posting');
  const a = await applicant(blindJob);
  await api.post('/applications').set(a.auth).send({ jobId: openJob, resumeId: a.resumeId }).expect(201);
  await setMode(recruiter, blindJob, 'standard').expect(200);

  assert.deepEqual((await review(recruiter, blindJob, a.applicationId)).otherApplications, []);
  // The recruiter already sees this candidate by name on the regular posting.
  await api.get(`/resumes/${a.resumeId}/file`).set(recruiter.auth).expect(200);
});

test("US-23: the recruiter's new-application notification doesn't name a blind posting's candidate", async () => {
  const recruiter = await signup('recruiter');
  const jobId = await newJob(recruiter, 'Data Analyst');
  await setMode(recruiter, jobId, 'standard').expect(200);
  const a = await applicant(jobId);

  const [latest] = (await api.get('/notifications').set(recruiter.auth).expect(200)).body.notifications;
  assert.equal(latest.message, `Candidate #${a.applicationId} applied to Data Analyst.`);
});

test('US-23: access control on the toggle and the preview', async () => {
  const owner = await signup('recruiter');
  const other = await signup('recruiter');
  const jobId = await newJob(owner);
  const a = await applicant(jobId);
  const noResume = await applicant(jobId, { resume: null });

  await setMode(other, jobId, 'standard').expect(404);
  await setMode(a, jobId, 'standard').expect(403);
  await setMode(owner, 999999, 'standard').expect(404);

  const previewUrl = `/jobs/${jobId}/applications/${a.applicationId}/resume-preview`;
  await api.get(previewUrl).set(other.auth).expect(404);
  await api.get(previewUrl).set(a.auth).expect(403);
  await api.get(previewUrl).expect(401);
  await api.get(`/jobs/${jobId}/applications/999999/resume-preview`).set(owner.auth).expect(404);
  const none = await api.get(`/jobs/${jobId}/applications/${noResume.applicationId}/resume-preview`).set(owner.auth).expect(404);
  assert.match(none.body.error, /No resume/);

  // The applicant can always open their own resume, blind or not.
  await setMode(owner, jobId, 'strict').expect(200);
  await api.get(`/resumes/${a.resumeId}/file`).set(a.auth).expect(200);
});

test('US-23: migrate adds jobs.blind_mode to a database from before US-23, and is idempotent', () => {
  const old = new Database(':memory:');
  migrate(old);
  old.exec('ALTER TABLE jobs DROP COLUMN blind_mode');
  migrate(old);
  migrate(old);
  const columns = old.prepare('PRAGMA table_info(jobs)').all().map((c) => c.name);
  assert.ok(columns.includes('blind_mode'));
  old.close();
});
