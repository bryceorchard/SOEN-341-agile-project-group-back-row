-- CareerConnect schema (SQLite). Sprint 1 tables are live; later-sprint tables are
-- defined here so relationships are settled, but are created by later migrations.

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT    NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT    NOT NULL,
  role          TEXT    NOT NULL DEFAULT 'job_seeker'
                        CHECK (role IN ('job_seeker', 'recruiter')),
  created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS profiles (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  full_name   TEXT,
  headline    TEXT,
  location    TEXT,
  phone       TEXT,
  bio         TEXT,
  updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- Resume files live on disk; the DB stores only the path and metadata.
CREATE TABLE IF NOT EXISTS resumes (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id           INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_path         TEXT    NOT NULL,
  original_filename TEXT    NOT NULL,
  file_type         TEXT    NOT NULL,
  uploaded_at       TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_resumes_user_id ON resumes(user_id);

-- One row per resume (#139): POST /resumes/:id/feedback replaces it rather than
-- accumulating history. `feedback` is the normalized JSON object from parseFeedback().
CREATE TABLE IF NOT EXISTS resume_feedback (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  resume_id      INTEGER NOT NULL UNIQUE REFERENCES resumes(id) ON DELETE CASCADE,
  feedback       TEXT    NOT NULL,
  model          TEXT    NOT NULL,
  prompt_version TEXT    NOT NULL,
  created_at     TEXT    NOT NULL DEFAULT (datetime('now'))
);

-- One row per resume (US-11): POST /resumes/:id/job-matches replaces it rather than
-- accumulating history. `matches` is the JSON array from parseJobMatches() -
-- [{ jobId, score, reason }], most relevant first; job details are joined live on read so a
-- posting that has since closed or been archived is never shown as a recommendation.
CREATE TABLE IF NOT EXISTS job_matches (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  resume_id      INTEGER NOT NULL UNIQUE REFERENCES resumes(id) ON DELETE CASCADE,
  matches        TEXT    NOT NULL,
  model          TEXT    NOT NULL,
  prompt_version TEXT    NOT NULL,
  created_at     TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS jobs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  recruiter_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title         TEXT    NOT NULL,
  description   TEXT    NOT NULL,
  location      TEXT,
  category      TEXT,
  deadline      TEXT,
  status        TEXT    NOT NULL DEFAULT 'open'
                        CHECK (status IN ('open', 'closed')),
  -- Archiving is independent of open/closed: an archived posting is retired from the
  -- recruiter's active list regardless of status, and is hidden from search like a closed one.
  archived_at   TEXT,
  -- US-23 Blind Resume Mode (#202): NULL when off, otherwise the preset. Applies to every
  -- applicant of the posting who hasn't reached Interview (see src/blind-mode.js).
  blind_mode    TEXT    CHECK (blind_mode IN ('standard', 'strict')),
  created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_jobs_recruiter_id ON jobs(recruiter_id);

-- A job seeker's saved/favourited postings (US-04). One row per (user, job); the UNIQUE
-- constraint makes saving an already-saved posting a no-op instead of an error.
CREATE TABLE IF NOT EXISTS saved_jobs (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_id    INTEGER NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  saved_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, job_id)
);

CREATE INDEX IF NOT EXISTS idx_saved_jobs_user_id ON saved_jobs(user_id);

-- Sprint 2 status set; later sprints can extend with Under Review -> interview scheduling etc.
CREATE TABLE IF NOT EXISTS applications (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  job_id      INTEGER NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  resume_id   INTEGER REFERENCES resumes(id) ON DELETE SET NULL,
  status      TEXT    NOT NULL DEFAULT 'Applied'
                      CHECK (status IN ('Applied', 'Under Review', 'Interview', 'Offered', 'Rejected')),
  applied_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  updated_at  TEXT    NOT NULL DEFAULT (datetime('now')),
  UNIQUE (user_id, job_id)
);

CREATE INDEX IF NOT EXISTS idx_applications_user_id ON applications(user_id);
CREATE INDEX IF NOT EXISTS idx_applications_job_id ON applications(job_id);

-- Every status an application has had (#134). A row is written on apply and on each real
-- status change (see recordStatus() in src/routes/applications.js). changed_by is NULL for
-- rows backfilled by migrate.js, where who made the change isn't known.
CREATE TABLE IF NOT EXISTS application_status_history (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  application_id INTEGER NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  status         TEXT    NOT NULL
                         CHECK (status IN ('Applied', 'Under Review', 'Interview', 'Offered', 'Rejected')),
  changed_at     TEXT    NOT NULL DEFAULT (datetime('now')),
  changed_by     INTEGER REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_status_history_application_id ON application_status_history(application_id);

-- In-app notifications. job_id/application_id are kept for building links; both are
-- nullable since a future notification type (e.g. a general announcement) might need neither.
CREATE TABLE IF NOT EXISTS notifications (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id        INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type           TEXT    NOT NULL
                         CHECK (type IN ('status_update', 'interview_invite', 'new_application', 'deadline_reminder')),
  title          TEXT    NOT NULL,
  message        TEXT    NOT NULL,
  link           TEXT,
  job_id         INTEGER REFERENCES jobs(id) ON DELETE CASCADE,
  application_id INTEGER REFERENCES applications(id) ON DELETE CASCADE,
  read_at        TEXT,
  created_at     TEXT    NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
