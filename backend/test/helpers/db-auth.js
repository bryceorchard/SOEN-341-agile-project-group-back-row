// Shared DB/auth setup for route-level DI tests (ai-resume-hardening.test.js,
// job-matches.test.js): a fresh in-memory migrated database, and a signup+login helper
// that returns a bearer token. Factored out after SonarQube flagged the duplicate block
// between the two test files (new code duplication).
import Database from 'better-sqlite3';
import { migrate } from '../../db/migrate.js';
import { resetRateLimitForTests } from '../../src/ai/rate-limit.js';

export function freshDb() {
  resetRateLimitForTests();
  const db = new Database(':memory:');
  db.pragma('foreign_keys = ON');
  migrate(db);
  return db;
}

export const login = async (api, email) => {
  await api.post('/auth/signup').send({ email, password: 'Password123!', role: 'job_seeker' }).expect(201);
  return (await api.post('/auth/login').send({ email, password: 'Password123!' }).expect(200)).body.token;
};
