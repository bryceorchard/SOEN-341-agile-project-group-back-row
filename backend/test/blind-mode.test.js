import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REDACTED, redactText, maskCandidate, isMasked, blindModeOf, candidateLabel } from '../src/blind-mode.js';

// Unit tests for the US-23 redaction rules (#202). The API-level acceptance tests are in
// us23-acceptance.test.js.

const ALEX = { fullName: 'Alex Tremblay', email: 'alex.tremblay@example.com', phone: '514-555-0142' };

test('Standard redacts emails, phone numbers and profile links', () => {
  const out = redactText('Reach me at (jane.doe@mail.com), +1 (514) 555-0199 or linkedin.com/in/jane-doe.');
  assert.ok(!out.includes('jane.doe@mail.com'));
  assert.ok(!out.includes('555-0199'));
  assert.ok(!out.includes('linkedin'));
  assert.equal(out, `Reach me at (${REDACTED}), ${REDACTED} or ${REDACTED}.`);
});

test('Standard redacts http(s), www and personal-site links but not technology names', () => {
  const out = redactText('See https://example.org/x, www.portfolio.net and alex.dev. Built with Node.js, ASP.NET and Socket.io.');
  assert.equal(out, `See ${REDACTED}, ${REDACTED} and ${REDACTED}. Built with Node.js, ASP.NET and Socket.io.`);
});

test("Standard redacts the candidate's name, each part of it and their profile phone, ignoring case", () => {
  const out = redactText('ALEX TREMBLAY. Alex led the team; Tremblay wrote docs. Call 06 12 34 56 78.', {
    identifiers: { ...ALEX, phone: '06 12 34 56 78' },
  });
  assert.equal(out, `${REDACTED}. ${REDACTED} led the team; ${REDACTED} wrote docs. Call ${REDACTED}.`);
});

test('names are matched as whole words only, including accented and hyphenated names', () => {
  const out = redactText('Zoë Côté-Roy and Zoey; Alexander is not Alex.', {
    identifiers: { fullName: 'Zoë Côté-Roy' },
  });
  assert.equal(out, `${REDACTED} and Zoey; Alexander is not Alex.`);
});

test('the first line of a resume is hidden when it looks like a name line', () => {
  const resume = '\n  Jordan Q. Smith\nMontréal, QC · 514-555-0101\nSUMMARY';
  assert.equal(redactText(resume, { firstLineIsName: true }), `\n${REDACTED}\nMontréal, QC · ${REDACTED}\nSUMMARY`);
  // A first line with digits or separators is a contact line, not a name, so only its contact details go.
  assert.equal(redactText('514-555-0101 · Montréal', { firstLineIsName: true }), `${REDACTED} · Montréal`);
});

test('Standard keeps schools and years; Strict hides lines naming a school and every 4-digit year', () => {
  const resume = [
    'Backend Developer Intern, Maplecrest, Jan 2026 – Apr 2026',
    'BEng, Computer Engineering — Lachine Institute of Technology, Expected 2027',
    'DEC — Cégep du Vieux-Port',
    'École Polytechnique de Montréal',
    'Concordia University',
    'Dean’s list 2024, 2025 · 40,000+ users · 1.8 s to 350 ms',
  ].join('\n');

  assert.equal(redactText(resume, { preset: 'standard' }), resume);
  assert.equal(
    redactText(resume, { preset: 'strict' }),
    [
      `Backend Developer Intern, Maplecrest, Jan ${REDACTED} – Apr ${REDACTED}`,
      REDACTED,
      REDACTED,
      REDACTED,
      REDACTED,
      `Dean’s list ${REDACTED}, ${REDACTED} · 40,000+ users · 1.8 s to 350 ms`,
    ].join('\n')
  );
});

test('null and empty text pass through unchanged', () => {
  assert.equal(redactText(null), null);
  assert.equal(redactText(undefined), undefined);
  assert.equal(redactText(''), '');
});

test('a long run of punctuation or whitespace is handled in linear time', () => {
  const started = Date.now();
  redactText(`${'.'.repeat(50000)}a ${' '.repeat(50000)}x ${'('.repeat(50000)}`, { preset: 'strict', identifiers: ALEX, firstLineIsName: true });
  assert.ok(Date.now() - started < 1000, 'finished in under a second');
});

test('maskCandidate hides the name, email and phone, and the location only in Strict', () => {
  const candidate = { ...ALEX, headline: 'Backend dev · github.com/alex', location: 'Montréal, QC', bio: 'Alex Tremblay, Concordia University 2027.' };

  const standard = maskCandidate(candidate, { applicationId: 12, preset: 'standard' });
  assert.deepEqual(standard, {
    email: null,
    fullName: 'Candidate #12',
    headline: `Backend dev · ${REDACTED}`,
    location: 'Montréal, QC',
    phone: null,
    bio: `${REDACTED}, Concordia University 2027.`,
  });

  const strict = maskCandidate(candidate, { applicationId: 12, preset: 'strict' });
  assert.equal(strict.location, null);
  assert.equal(strict.bio, REDACTED, 'the bio line names a university, so Strict hides it');
});

test('isMasked, blindModeOf and candidateLabel', () => {
  assert.equal(blindModeOf({ blind_mode: null }), 'off');
  assert.equal(blindModeOf({ blind_mode: 'strict' }), 'strict');
  assert.equal(isMasked('off', 0), false);
  assert.equal(isMasked('standard', 0), true);
  assert.equal(isMasked('strict', 1), false, 'revealed applicants are never masked');
  assert.equal(candidateLabel(7), 'Candidate #7');
});
