import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { buildTestPdf } from './helpers/pdf-builder.js';

const { extractResumeText } = await import('../src/ai/extract-text.js');

const FIXTURES = fileURLToPath(new URL('./fixtures/resumes-real/', import.meta.url));
const tmp = mkdtempSync(join(tmpdir(), 'cc-extract-test-'));

function writeTmp(name, buffer) {
  const p = join(tmp, name);
  writeFileSync(p, buffer);
  return p;
}

test('extracts real text from a PDF', async () => {
  const text = await extractResumeText(join(FIXTURES, 'sample.pdf'), 'application/pdf');
  assert.match(text, /Hello Resume Extraction Test/);
});

test('extracts real text from a DOCX', async () => {
  const text = await extractResumeText(join(FIXTURES, 'sample.docx'), 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  assert.match(text, /ALEX TREMBLAY/);
});

test('extracts real text from a legacy DOC', async () => {
  const text = await extractResumeText(join(FIXTURES, 'sample.doc'), 'application/msword');
  assert.match(text, /ALEX TREMBLAY/);
});

test('an unsupported mime type throws', async () => {
  const path = writeTmp('x.txt', Buffer.from('hello'));
  await assert.rejects(() => extractResumeText(path, 'text/plain'));
});

test('a corrupt PDF returns empty text instead of throwing', async () => {
  const path = writeTmp('bad.pdf', Buffer.from('%PDF-1.4 not actually a pdf'));
  const text = await extractResumeText(path, 'application/pdf');
  assert.equal(text, '');
});

test('a corrupt DOCX returns empty text instead of throwing', async () => {
  const path = writeTmp('bad.docx', Buffer.from('not a zip file'));
  const text = await extractResumeText(path, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  assert.equal(text, '');
});

test('a corrupt DOC returns empty text instead of throwing', async () => {
  const path = writeTmp('bad.doc', Buffer.from('not a real doc'));
  const text = await extractResumeText(path, 'application/msword');
  assert.equal(text, '');
});

// A real two-column PDF (#204), built by hand rather than checked in as a binary fixture:
// a left column (CONTACT, SKILLS) and a right column (EXPERIENCE) of unequal length, like
// test/fixtures/resumes/04-badly-formatted-two-column.txt, so this exercises the real
// pdf.js text-position path (extract-text.js), not just columns.js's own logic.
test('keeps a two-column PDF resume readable instead of interleaving the columns by line', async () => {
  const pdf = buildTestPdf([
    { x: 72, y: 740, text: 'PRIYA NATARAJAN' },
    { x: 72, y: 700, text: 'CONTACT' },
    { x: 320, y: 700, text: 'PROFESSIONAL EXPERIENCE' },
    { x: 72, y: 680, text: 'priya.n@example.com' },
    { x: 320, y: 680, text: 'Rivermoss Coffee Roasters, 2023 - Present' },
    { x: 72, y: 640, text: 'SKILLS' },
    { x: 320, y: 640, text: 'Planned 3 seasonal campaigns' },
    { x: 72, y: 620, text: 'Canva, Mailchimp' },
    { x: 320, y: 620, text: 'Managed a $40K annual ad budget' },
    { x: 320, y: 600, text: 'Coordinated 12 in-store events' },
  ]);
  const path = writeTmp('two-column.pdf', pdf);
  const text = await extractResumeText(path, 'application/pdf');

  const lines = text.split('\n').map((l) => l.trim());
  const contact = lines.indexOf('CONTACT');
  const skills = lines.indexOf('SKILLS');
  const experience = lines.indexOf('PROFESSIONAL EXPERIENCE');
  assert.ok(contact !== -1 && skills !== -1 && experience !== -1, text);
  // The bug this fixes: without column handling, "CONTACT" and "PROFESSIONAL EXPERIENCE"
  // land on the same output line, and the right column's bullets interrupt the left
  // column's own sections.
  assert.ok(contact < skills, 'left column stays in its own order');
  assert.doesNotMatch(lines[contact], /EXPERIENCE/);
  assert.ok(!lines.slice(contact, skills + 1).some((l) => l.includes('campaign') || l.includes('budget')));
});

test.after(() => rmSync(tmp, { recursive: true, force: true }));
