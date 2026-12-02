import { Router } from 'express';
import { HttpError } from '../errors.js';
import { requireAuth } from '../middleware.js';
import { ownResumeOf, requireResumeFile } from '../resume-access.js';
import { extractResumeText } from '../ai/extract-text.js';
import { buildJobMatchPrompt, JOB_MATCH_PROMPT_VERSION } from '../ai/job-match-prompt.js';
import { parseJobMatches } from '../ai/job-match-schema.js';
import { getJobMatchReply as defaultGetJobMatchReply, currentJobMatchModelId, ProviderUnavailableError } from '../ai/job-match-provider.js';
import { allowRequest } from '../ai/rate-limit.js';

// Bounds the prompt regardless of how many postings exist; comfortably above what the
// platform has at any point in this course project.
const MAX_CANDIDATE_JOBS = 20;

// Provider errors can carry text from the AI reply. Strip line breaks and other control
// characters so one log call is always one log line (log injection), same as
// resume-feedback.js's forLog().
// eslint-disable-next-line no-control-regex -- matching control characters is the point
const forLog = (s) => String(s).replace(/[\u0000-\u001f\u007f]+/g, ' ');

function jobsById(db, ids) {
  if (!ids.length) return new Map();
  const placeholders = ids.map(() => '?').join(',');
  const rows = db
    .prepare(`SELECT id, title, location, category, status, archived_at FROM jobs WHERE id IN (${placeholders})`)
    .all(...ids);
  return new Map(rows.map((j) => [j.id, j]));
}

// Re-joins each stored match against the live jobs table and drops any job that has since
// closed, been archived, or (rarely) been deleted - a recommendation is never shown for a
// posting that is no longer actually open, even if it was open when the match was computed.
function toApi(row, jobs) {
  const matches = JSON.parse(row.matches);
  return {
    resumeId: row.resume_id,
    createdAt: row.created_at,
    model: row.model,
    promptVersion: row.prompt_version,
    matches: matches
      .map((m) => {
        const job = jobs.get(m.jobId);
        if (!job || job.status !== 'open' || job.archived_at) return null;
        return { jobId: m.jobId, score: m.score, reason: m.reason, title: job.title, location: job.location, category: job.category };
      })
      .filter(Boolean),
  };
}

// `extractText`/`getJobMatchReply` are injectable so tests can exercise every error path
// without a real file or network call, same pattern as resume-feedback.js (US-10).
export default function jobMatchRoutes(db, { extractText = extractResumeText, getJobMatchReply = defaultGetJobMatchReply } = {}) {
  const r = Router();
  r.use(requireAuth);

  const ownResume = ownResumeOf(db);

  r.post('/:id/job-matches', async (req, res) => {
    const resume = ownResume(req);
    requireResumeFile(resume);

    if (!allowRequest(req.user.id)) {
      throw new HttpError(429, 'Too many match requests. Please wait a minute and try again.');
    }

    const candidates = db
      .prepare("SELECT id, title, description, location, category FROM jobs WHERE status = 'open' AND archived_at IS NULL ORDER BY created_at DESC LIMIT ?")
      .all(MAX_CANDIDATE_JOBS);
    if (candidates.length === 0) {
      throw new HttpError(422, 'There are no open job postings to match against right now');
    }

    const profile = db.prepare('SELECT headline, location, bio FROM profiles WHERE user_id = ?').get(req.user.id) ?? null;

    const rawText = await extractText(resume.file_path, resume.file_type);
    const prompt = buildJobMatchPrompt(rawText, profile, candidates);
    if (prompt.resume.isEmpty) {
      throw new HttpError(422, "This resume doesn't contain any readable text");
    }

    let reply;
    try {
      reply = await getJobMatchReply(prompt);
    } catch (err) {
      if (err instanceof ProviderUnavailableError) {
        console.error('AI job matching provider unavailable:', forLog(err.message));
        throw new HttpError(503, 'The AI service is unavailable right now. Please try again later.');
      }
      throw err;
    }

    const candidateIds = new Set(candidates.map((c) => c.id));
    const parsed = parseJobMatches(reply, candidateIds);
    if (!parsed.ok) {
      console.error('AI job matching failed validation:', forLog(parsed.errors.join('; ')));
      throw new HttpError(502, 'The AI service returned an unexpected reply');
    }

    db.prepare(
      `INSERT INTO job_matches (resume_id, matches, model, prompt_version)
       VALUES (@resumeId, @matches, @model, @promptVersion)
       ON CONFLICT(resume_id) DO UPDATE SET
         matches = @matches, model = @model, prompt_version = @promptVersion, created_at = datetime('now')`
    ).run({
      resumeId: resume.id,
      matches: JSON.stringify(parsed.matches),
      model: currentJobMatchModelId(),
      promptVersion: JOB_MATCH_PROMPT_VERSION,
    });

    const row = db.prepare('SELECT * FROM job_matches WHERE resume_id = ?').get(resume.id);
    res.status(201).json({ jobMatches: toApi(row, jobsById(db, parsed.matches.map((m) => m.jobId))) });
  });

  r.get('/:id/job-matches', (req, res) => {
    const resume = ownResume(req);
    const row = db.prepare('SELECT * FROM job_matches WHERE resume_id = ?').get(resume.id);
    if (!row) return res.json({ jobMatches: null });
    const ids = JSON.parse(row.matches).map((m) => m.jobId);
    res.json({ jobMatches: toApi(row, jobsById(db, ids)) });
  });

  return r;
}
