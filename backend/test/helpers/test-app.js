// A migrated in-memory database wired into the real app, with a tmp upload dir to clean
// up after. Reused across route-level tests that exercise the app via createApp() rather
// than the AI DI pattern (ai-resume-hardening.test.js/job-matches.test.js use
// helpers/db-auth.js instead, since they need injectable AI dependencies). Factored out
// after SonarQube flagged the duplicate setup block between jobs-applications.test.js and
// saved-jobs.test.js.
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';

export async function createTestApp(tmpPrefix) {
  const tmp = mkdtempSync(join(tmpdir(), tmpPrefix));
  process.env.UPLOAD_DIR = join(tmp, 'uploads');
  const { default: Database } = await import('better-sqlite3');
  const { migrate } = await import('../../db/migrate.js');
  const { createApp } = await import('../../src/app.js');
  const db = new Database(':memory:');
  db.pragma('foreign_keys = ON');
  migrate(db);
  return { api: request(createApp(db)), tmp };
}
