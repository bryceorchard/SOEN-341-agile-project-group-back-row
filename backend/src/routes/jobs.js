import { Router } from 'express';
import { existsSync } from 'node:fs';
import { HttpError } from '../errors.js';
import { requireAuth, requireRole } from '../middleware.js';
import { extractResumeText } from '../ai/extract-text.js';
import { MIN_RESUME_LETTERS } from '../ai/prompt.js';
import {
  BLIND_MODES,
  REVEALED_SQL,
  blindModeOf,
  candidateLabel,
  isMasked,
  maskCandidate,
  redactText,
} from '../blind-mode.js';

const JOB_STATUSES = ['open', 'closed'];
// About five pages of resume text; the preview is for reading, not for the whole file.
const MAX_PREVIEW_CHARS = 20000;
const APPLICATION_STATUSES = ['Applied', 'Under Review', 'Interview', 'Offered', 'Rejected'];

const toApi = (j) => ({
  id: j.id,
  recruiterId: j.recruiter_id,
  title: j.title,
  description: j.description,
  location: j.location,
  category: j.category,
  deadline: j.deadline,
  status: j.status,
  archivedAt: j.archived_at,
  blindMode: blindModeOf(j),
  createdAt: j.created_at,
});

// Optional text fields: null/undefined stay null, strings are trimmed (blank becomes null),
// anything else is rejected so it can't reach SQLite as an unbindable value.
function optionalText(value, field) {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'string') throw new HttpError(400, `${field} must be a string`);
  return value.trim() || null;
}

// Optional ISO date query param (YYYY-MM-DD). Missing/blank → null; anything else that isn't a real
// calendar date (e.g. 2026-02-30 or "yesterday") is a 400 instead of a silently wrong filter.
function optionalDate(value, field) {
  if (value === undefined || value === '') return null;
  const parsed = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00Z`) : null;
  // Month 13 makes an Invalid Date; Feb 30 rolls over to Mar 2, so it no longer matches the input.
  const ok = parsed !== null && !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  if (!ok) throw new HttpError(400, `${field} must be a date in YYYY-MM-DD format`);
  return value;
}

// Extracted resume text, tidied for display: Unix line breaks, no control characters or
// trailing spaces, at most one blank line in a row.
function tidyText(raw) {
  return String(raw ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/\p{Cc}/gu, (c) => (c === '\n' ? c : c === '\t' ? ' ' : ''))
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// Cuts text to `max` characters, at the last line break if there is one near the end.
function truncate(text, max) {
  if (text.length <= max) return { text, truncated: false };
  const cut = text.slice(0, max);
  const lastBreak = cut.lastIndexOf('\n');
  return { text: lastBreak > max * 0.8 ? cut.slice(0, lastBreak) : cut, truncated: true };
}

function validateJobBody(body) {
  const { title, description, location, category, deadline } = body ?? {};
  if (typeof title !== 'string' || !title.trim()) throw new HttpError(400, 'Title is required');
  if (typeof description !== 'string' || !description.trim()) throw new HttpError(400, 'Description is required');
  return {
    title: title.trim(),
    description: description.trim(),
    location: optionalText(location, 'location'),
    category: optionalText(category, 'category'),
    deadline: optionalText(deadline, 'deadline'),
  };
}

export default function jobRoutes(db) {
  const r = Router();

  // Public: job seekers browse without an account. Closed and archived postings never show up here.
  // Filters are all optional and AND together.
  r.get('/', (req, res) => {
    const { keyword, location, category } = req.query;
    const clauses = ["status = 'open'", 'archived_at IS NULL'];
    const params = {};

    if (typeof keyword === 'string' && keyword.trim()) {
      clauses.push('(title LIKE @keyword OR description LIKE @keyword)');
      params.keyword = `%${keyword.trim()}%`;
    }
    if (typeof location === 'string' && location.trim()) {
      clauses.push('location LIKE @location');
      params.location = `%${location.trim()}%`;
    }
    if (typeof category === 'string' && category.trim()) {
      clauses.push('category = @category');
      params.category = category.trim();
    }

    const rows = db.prepare(`SELECT * FROM jobs WHERE ${clauses.join(' AND ')} ORDER BY created_at DESC`).all(params);
    res.json({ jobs: rows.map(toApi) });
  });

  // Distinct categories for the search UI's dropdown, from open postings only so every
  // option returns results in GET /jobs. Must be registered before '/:id'.
  r.get('/categories', (_req, res) => {
    const rows = db
      .prepare(
        "SELECT DISTINCT category FROM jobs WHERE status = 'open' AND archived_at IS NULL AND category IS NOT NULL AND category != '' ORDER BY category"
      )
      .all();
    res.json({ categories: rows.map((r) => r.category) });
  });

  // Recruiter only: their own postings (any status), with how many applications each has
  // and a breakdown of those applications by status. ?view=active (default) excludes
  // archived postings; ?view=archived shows only archived ones.
  // Registered before '/:id' so 'mine' isn't parsed as a job id.
  r.get('/mine', requireAuth, requireRole('recruiter'), (req, res) => {
    const view = req.query.view ?? 'active';
    if (!['active', 'archived'].includes(view)) {
      throw new HttpError(400, "view must be 'active' or 'archived'");
    }
    const archivedClause = view === 'archived' ? 'j.archived_at IS NOT NULL' : 'j.archived_at IS NULL';

    const rows = db
      .prepare(
        `SELECT j.*, COUNT(a.id) AS application_count
         FROM jobs j
         LEFT JOIN applications a ON a.job_id = j.id
         WHERE j.recruiter_id = ? AND ${archivedClause}
         GROUP BY j.id
         ORDER BY j.created_at DESC`
      )
      .all(req.user.id);

    const statusCounts = new Map();
    for (const { job_id, status, count } of db
      .prepare(
        `SELECT a.job_id AS job_id, a.status AS status, COUNT(*) AS count
         FROM applications a
         JOIN jobs j ON j.id = a.job_id
         WHERE j.recruiter_id = ?
         GROUP BY a.job_id, a.status`
      )
      .all(req.user.id)) {
      if (!statusCounts.has(job_id)) statusCounts.set(job_id, {});
      statusCounts.get(job_id)[status] = count;
    }

    res.json({
      jobs: rows.map((j) => {
        const counts = statusCounts.get(j.id) ?? {};
        return {
          ...toApi(j),
          applicationCount: j.application_count,
          statusCounts: Object.fromEntries(APPLICATION_STATUSES.map((s) => [s, counts[s] ?? 0])),
        };
      }),
    });
  });

  r.get('/:id', (req, res) => {
    const job = db.prepare('SELECT * FROM jobs WHERE id = ?').get(req.params.id);
    if (!job) throw new HttpError(404, 'Job not found');
    res.json({ job: toApi(job) });
  });

  // Owning recruiter only: who applied to this posting. Optional filters, all combined (AND):
  // ?status=, ?from= and ?to= (YYYY-MM-DD, inclusive, on the day the application was submitted).
  r.get('/:id/applications', requireAuth, requireRole('recruiter'), (req, res) => {
    const job = db.prepare('SELECT * FROM jobs WHERE id = ? AND recruiter_id = ?').get(req.params.id, req.user.id);
    if (!job) throw new HttpError(404, 'Job not found');

    const { status } = req.query;
    if (status !== undefined && !APPLICATION_STATUSES.includes(status)) {
      throw new HttpError(400, `status must be one of: ${APPLICATION_STATUSES.join(', ')}`);
    }
    const from = optionalDate(req.query.from, 'from');
    const to = optionalDate(req.query.to, 'to');
    if (from && to && from > to) throw new HttpError(400, 'from must be on or before to');

    const clauses = ['a.job_id = @jobId'];
    const params = { jobId: job.id };
    if (status !== undefined) {
      clauses.push('a.status = @status');
      params.status = status;
    }
    // applied_at is 'YYYY-MM-DD HH:MM:SS'; comparing its date part makes both ends inclusive.
    if (from) {
      clauses.push('date(a.applied_at) >= @from');
      params.from = from;
    }
    if (to) {
      clauses.push('date(a.applied_at) <= @to');
      params.to = to;
    }

    const rows = db
      .prepare(
        `SELECT a.id, a.status, a.applied_at, a.resume_id,
                u.email AS applicant_email, p.full_name AS applicant_name, p.headline AS applicant_headline,
                p.phone AS applicant_phone, res.original_filename AS resume_filename,
                ${REVEALED_SQL} AS revealed
         FROM applications a
         JOIN users u ON u.id = a.user_id
         LEFT JOIN profiles p ON p.user_id = a.user_id
         LEFT JOIN resumes res ON res.id = a.resume_id
         WHERE ${clauses.join(' AND ')}
         ORDER BY a.applied_at DESC`
      )
      .all(params);

    // US-23: masked applicants keep their resume id (so the UI knows there is one) but lose the
    // filename, which often contains the candidate's name.
    const mode = blindModeOf(job);
    res.json({
      applications: rows.map((a) => {
        const masked = isMasked(mode, a.revealed);
        const identifiers = { fullName: a.applicant_name, email: a.applicant_email, phone: a.applicant_phone };
        return {
          id: a.id,
          applicantEmail: masked ? null : a.applicant_email,
          applicantName: masked ? candidateLabel(a.id) : a.applicant_name,
          applicantHeadline: masked ? redactText(a.applicant_headline, { preset: mode, identifiers }) : a.applicant_headline,
          resumeId: a.resume_id,
          resumeFilename: masked ? null : a.resume_filename,
          status: a.status,
          appliedAt: a.applied_at,
          masked,
        };
      }),
    });
  });

  // Owning recruiter only: everything needed to review one candidate. Their full profile, the resume
  // they applied with, and their other applications to this recruiter's postings (never anyone else's).
  // Another recruiter gets 404 (same as a missing posting, so nothing leaks); a job seeker gets 403.
  r.get('/:id/applications/:applicationId', requireAuth, requireRole('recruiter'), (req, res) => {
    const job = db.prepare('SELECT * FROM jobs WHERE id = ? AND recruiter_id = ?').get(req.params.id, req.user.id);
    if (!job) throw new HttpError(404, 'Job not found');

    const application = db
      .prepare(
        `SELECT a.*, r.original_filename AS resume_filename, ${REVEALED_SQL} AS revealed
         FROM applications a
         LEFT JOIN resumes r ON r.id = a.resume_id
         WHERE a.id = ? AND a.job_id = ?`
      )
      .get(req.params.applicationId, job.id);
    if (!application) throw new HttpError(404, 'Application not found');
    const mode = blindModeOf(job);
    const masked = isMasked(mode, application.revealed);

    const candidate = db
      .prepare(
        `SELECT u.email, p.full_name, p.headline, p.location, p.phone, p.bio
         FROM users u LEFT JOIN profiles p ON p.user_id = u.id
         WHERE u.id = ?`
      )
      .get(application.user_id);

    const others = db
      .prepare(
        `SELECT a.id, a.job_id, a.status, a.applied_at, j.title AS job_title, j.status AS job_status
         FROM applications a
         JOIN jobs j ON j.id = a.job_id
         WHERE a.user_id = ? AND j.recruiter_id = ? AND a.id != ?
         ORDER BY a.applied_at DESC, a.id DESC`
      )
      .all(application.user_id, req.user.id, application.id);

    const profile = {
      email: candidate.email,
      fullName: candidate.full_name ?? null,
      headline: candidate.headline ?? null,
      location: candidate.location ?? null,
      phone: candidate.phone ?? null,
      bio: candidate.bio ?? null,
    };

    // US-23: while masked, identifiers are hidden or redacted, and the candidate's other
    // applications are left out, since they would link this candidate to their name elsewhere.
    res.json({
      application: {
        id: application.id,
        jobId: application.job_id,
        status: application.status,
        appliedAt: application.applied_at,
        updatedAt: application.updated_at,
        resumeId: application.resume_id,
        resumeFilename: masked ? null : (application.resume_filename ?? null),
      },
      candidate: masked ? maskCandidate(profile, { applicationId: application.id, preset: mode }) : profile,
      blind: { mode, masked },
      otherApplications: (masked ? [] : others).map((o) => ({
        id: o.id,
        jobId: o.job_id,
        jobTitle: o.job_title,
        jobStatus: o.job_status,
        status: o.status,
        appliedAt: o.applied_at,
      })),
    });
  });

  // US-23: the text of the resume an applicant submitted, for reading in the review panel. While
  // the applicant is masked it is redacted (the file itself is blocked by GET /resumes/:id/file).
  // hasText is false when the file has no extractable text, e.g. a scanned, image-only PDF.
  r.get('/:id/applications/:applicationId/resume-preview', requireAuth, requireRole('recruiter'), async (req, res) => {
    const job = db.prepare('SELECT * FROM jobs WHERE id = ? AND recruiter_id = ?').get(req.params.id, req.user.id);
    if (!job) throw new HttpError(404, 'Job not found');

    const application = db
      .prepare(
        `SELECT a.id, a.user_id, r.file_path, r.file_type, ${REVEALED_SQL} AS revealed
         FROM applications a
         LEFT JOIN resumes r ON r.id = a.resume_id
         WHERE a.id = ? AND a.job_id = ?`
      )
      .get(req.params.applicationId, job.id);
    if (!application) throw new HttpError(404, 'Application not found');
    if (!application.file_path) throw new HttpError(404, 'No resume attached to this application');
    if (!existsSync(application.file_path)) throw new HttpError(404, 'Resume file not found');

    const mode = blindModeOf(job);
    const masked = isMasked(mode, application.revealed);

    // Cut well past the limit first, so an identifier straddling the final cut is still redacted.
    let text = tidyText(await extractResumeText(application.file_path, application.file_type)).slice(0, MAX_PREVIEW_CHARS + 1000);
    const hasText = (text.match(/\p{L}/gu) ?? []).length >= MIN_RESUME_LETTERS;
    if (masked && hasText) {
      const person = db
        .prepare('SELECT u.email, p.full_name, p.phone FROM users u LEFT JOIN profiles p ON p.user_id = u.id WHERE u.id = ?')
        .get(application.user_id);
      text = redactText(text, {
        preset: mode,
        identifiers: { fullName: person.full_name, email: person.email, phone: person.phone },
        firstLineIsName: true,
      });
    }
    const preview = hasText ? truncate(text, MAX_PREVIEW_CHARS) : { text: '', truncated: false };

    res.json({ preview: { text: preview.text, hasText, redacted: masked, truncated: preview.truncated } });
  });

  // US-23: owning recruiter only. Turns Blind Resume Mode on with a preset, switches preset, or
  // turns it off. Takes effect on the next request; nothing is stored per applicant.
  r.patch('/:id/blind-mode', requireAuth, requireRole('recruiter'), (req, res) => {
    const { mode } = req.body ?? {};
    if (!BLIND_MODES.includes(mode)) throw new HttpError(400, `mode must be one of: ${BLIND_MODES.join(', ')}`);

    const job = db.prepare('SELECT * FROM jobs WHERE id = ? AND recruiter_id = ?').get(req.params.id, req.user.id);
    if (!job) throw new HttpError(404, 'Job not found');

    db.prepare("UPDATE jobs SET blind_mode = ?, updated_at = datetime('now') WHERE id = ?").run(mode === 'off' ? null : mode, job.id);
    res.json({ job: toApi(db.prepare('SELECT * FROM jobs WHERE id = ?').get(job.id)) });
  });

  r.post('/', requireAuth, requireRole('recruiter'), (req, res) => {
    const { title, description, location, category, deadline } = validateJobBody(req.body);
    const { lastInsertRowid } = db
      .prepare('INSERT INTO jobs (recruiter_id, title, description, location, category, deadline) VALUES (?, ?, ?, ?, ?, ?)')
      .run(req.user.id, title, description, location, category, deadline);
    res.status(201).json({ job: toApi(db.prepare('SELECT * FROM jobs WHERE id = ?').get(lastInsertRowid)) });
  });

  // Owning recruiter only: edit a posting with the same validation as create.
  r.put('/:id', requireAuth, requireRole('recruiter'), (req, res) => {
    const job = db.prepare('SELECT * FROM jobs WHERE id = ? AND recruiter_id = ?').get(req.params.id, req.user.id);
    if (!job) throw new HttpError(404, 'Job not found');

    const { title, description, location, category, deadline } = validateJobBody(req.body);
    db.prepare(
      "UPDATE jobs SET title = ?, description = ?, location = ?, category = ?, deadline = ?, updated_at = datetime('now') WHERE id = ?"
    ).run(title, description, location, category, deadline, job.id);
    res.json({ job: toApi(db.prepare('SELECT * FROM jobs WHERE id = ?').get(job.id)) });
  });

  // Owning recruiter only: close or reopen a posting.
  r.patch('/:id/status', requireAuth, requireRole('recruiter'), (req, res) => {
    const { status } = req.body ?? {};
    if (!JOB_STATUSES.includes(status)) throw new HttpError(400, `status must be one of: ${JOB_STATUSES.join(', ')}`);

    const job = db.prepare('SELECT * FROM jobs WHERE id = ? AND recruiter_id = ?').get(req.params.id, req.user.id);
    if (!job) throw new HttpError(404, 'Job not found');

    db.prepare("UPDATE jobs SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, job.id);
    res.json({ job: toApi(db.prepare('SELECT * FROM jobs WHERE id = ?').get(job.id)) });
  });

  // Owning recruiter only: archive/unarchive, independent of open/closed status.
  r.patch('/:id/archive', requireAuth, requireRole('recruiter'), (req, res) => {
    const job = db.prepare('SELECT * FROM jobs WHERE id = ? AND recruiter_id = ?').get(req.params.id, req.user.id);
    if (!job) throw new HttpError(404, 'Job not found');

    db.prepare("UPDATE jobs SET archived_at = datetime('now'), updated_at = datetime('now') WHERE id = ?").run(job.id);
    res.json({ job: toApi(db.prepare('SELECT * FROM jobs WHERE id = ?').get(job.id)) });
  });

  r.patch('/:id/unarchive', requireAuth, requireRole('recruiter'), (req, res) => {
    const job = db.prepare('SELECT * FROM jobs WHERE id = ? AND recruiter_id = ?').get(req.params.id, req.user.id);
    if (!job) throw new HttpError(404, 'Job not found');

    db.prepare("UPDATE jobs SET archived_at = NULL, updated_at = datetime('now') WHERE id = ?").run(job.id);
    res.json({ job: toApi(db.prepare('SELECT * FROM jobs WHERE id = ?').get(job.id)) });
  });

  return r;
}
