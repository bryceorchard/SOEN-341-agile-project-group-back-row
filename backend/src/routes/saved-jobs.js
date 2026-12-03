import { Router } from 'express';
import { HttpError } from '../errors.js';
import { requireAuth, requireRole } from '../middleware.js';

const toApi = (row) => ({
  jobId: row.job_id,
  savedAt: row.saved_at,
  job: {
    id: row.job_id,
    title: row.title,
    description: row.description,
    location: row.location,
    category: row.category,
    deadline: row.deadline,
    status: row.status,
    archivedAt: row.archived_at,
  },
});

export default function savedJobRoutes(db) {
  const r = Router();
  r.use(requireAuth, requireRole('job_seeker'));

  // The caller's saved postings, most recently saved first, with the job's current details
  // joined live - a saved posting that has since closed or been archived still shows up (so
  // the job seeker can see what happened to it), it just isn't a live recommendation.
  r.get('/', (req, res) => {
    const rows = db
      .prepare(
        `SELECT s.job_id, s.saved_at, j.title, j.description, j.location, j.category, j.deadline, j.status, j.archived_at
         FROM saved_jobs s
         JOIN jobs j ON j.id = s.job_id
         WHERE s.user_id = ?
         ORDER BY s.saved_at DESC, s.id DESC`
      )
      .all(req.user.id);
    res.json({ savedJobs: rows.map(toApi) });
  });

  // Idempotent: saving an already-saved posting just confirms it's saved.
  r.post('/:jobId', (req, res) => {
    const job = db.prepare('SELECT id FROM jobs WHERE id = ?').get(req.params.jobId);
    if (!job) throw new HttpError(404, 'Job not found');

    db.prepare('INSERT INTO saved_jobs (user_id, job_id) VALUES (?, ?) ON CONFLICT(user_id, job_id) DO NOTHING').run(req.user.id, job.id);
    res.status(201).json({ saved: true });
  });

  // Idempotent: unsaving a posting that isn't saved (or doesn't exist) is still a success.
  r.delete('/:jobId', (req, res) => {
    db.prepare('DELETE FROM saved_jobs WHERE user_id = ? AND job_id = ?').run(req.user.id, req.params.jobId);
    res.status(204).end();
  });

  return r;
}
