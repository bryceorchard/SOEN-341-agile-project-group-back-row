import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// The demo seed (db/seed.js), run against a temporary database and upload folder. The Sprint 4
// demo of US-23 (#202) depends on its two applicants with resumes on job 1.

const tmp = mkdtempSync(join(tmpdir(), 'cc-seed-'));
process.env.DB_PATH = join(tmp, 'seed.db');
process.env.UPLOAD_DIR = join(tmp, 'uploads');

const { default: Database } = await import('better-sqlite3');
await import('../db/seed.js'); // prints its one-line summary

after(() => rmSync(tmp, { recursive: true, force: true }));

const job1Applicants = (db) =>
  db
    .prepare(
      `SELECT u.email, p.full_name, a.status, r.original_filename, r.file_path
       FROM applications a JOIN users u ON u.id = a.user_id
       LEFT JOIN profiles p ON p.user_id = u.id
       LEFT JOIN resumes r ON r.id = a.resume_id
       WHERE a.job_id = 1 ORDER BY u.email`
    )
    .all();

test('the seed gives job 1 three applicants, two with resume files on disk, and Blind Resume Mode off', () => {
  const db = new Database(process.env.DB_PATH, { readonly: true });
  const rows = job1Applicants(db);
  assert.deepEqual(
    rows.map((r) => [r.email, r.full_name, r.status, r.original_filename]),
    [
      ['alex.tremblay@example.com', 'Alex Tremblay', 'Applied', 'Alex_Tremblay_Resume.docx'],
      ['blake.gagnon@example.com', 'Blake Gagnon', 'Under Review', 'Blake_Gagnon_scan.pdf'],
      ['seeker@example.com', 'Sam Seeker', 'Applied', null],
    ]
  );
  for (const r of rows.filter((row) => row.file_path)) assert.ok(existsSync(r.file_path), `${r.original_filename} is on disk`);
  assert.equal(db.prepare('SELECT blind_mode FROM jobs WHERE id = 1').get().blind_mode, null);
  // Blake was moved to Under Review, so has two history rows.
  const blakeHistory = db
    .prepare(
      `SELECT h.status FROM application_status_history h JOIN applications a ON a.id = h.application_id
       JOIN users u ON u.id = a.user_id WHERE u.email = 'blake.gagnon@example.com' ORDER BY h.id`
    )
    .all()
    .map((h) => h.status);
  assert.deepEqual(blakeHistory, ['Applied', 'Under Review']);
  db.close();
});

test('running the seed again adds nothing', () => {
  const seed = fileURLToPath(new URL('../db/seed.js', import.meta.url));
  execFileSync(process.execPath, [seed], { env: process.env, stdio: 'ignore' });

  const db = new Database(process.env.DB_PATH, { readonly: true });
  assert.equal(job1Applicants(db).length, 3);
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM resumes').get().n, 2);
  db.close();
});
