// Shared by resume-feedback.js (US-10) and job-matches.js (US-11): both routes scope a
// resume to its owner the same way, and both need the file to still exist on disk before
// calling an AI provider over it. Factored out after SonarQube flagged the duplicate block
// between the two route files (new code duplication).
import { existsSync } from 'node:fs';
import { HttpError } from './errors.js';

// Returns a function that looks up the :id resume, scoped to req.user, 404ing if it isn't
// theirs.
export function ownResumeOf(db) {
  return (req) => {
    const row = db.prepare('SELECT * FROM resumes WHERE id = ? AND user_id = ?').get(req.params.id, req.user.id);
    if (!row) throw new HttpError(404, 'Resume not found');
    return row;
  };
}

// Same answer as GET /resumes/:id/file when the record exists but its file doesn't.
export function requireResumeFile(resume) {
  if (!existsSync(resume.file_path)) throw new HttpError(404, 'Resume file not found');
}
