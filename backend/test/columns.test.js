import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assembleColumnText } from '../src/ai/columns.js';

// Synthetic text items, shaped like what PDF.js's getTextContent() plus a viewport
// conversion give extract-text.js: { str, x, y, width }, y increasing downward. Mirrors
// test/fixtures/resumes/04-badly-formatted-two-column.txt's layout (#204): a left column
// (contact, skills, education) and a right column (experience) of unequal length, plus a
// full-width header and footer.
function twoColumnPage() {
  const row = (y, left, right) => [
    { str: left, x: 50, y, width: left.length * 6 },
    ...(right ? [{ str: right, x: 320, y, width: right.length * 6 }] : []),
  ];
  return [
    ...row(40, 'PRIYA NATARAJAN'),
    ...row(60, 'CONTACT', 'PROFESSIONAL EXPERIENCE'),
    ...row(80, 'priya.n@example.com', 'Rivermoss Coffee Roasters | 2023 - Present'),
    ...row(100, 'SKILLS', 'Planned 3 seasonal campaigns'),
    ...row(120, 'Canva', 'Managed a $40K annual ad budget'),
    ...row(140, 'Google Analytics 4'),
    ...row(160, 'EDUCATION'),
    ...row(180, 'BBA, Marketing'),
    ...row(200, 'Page 1 of 1'),
  ].flat();
}

test('keeps a two-column page in column order: left column fully, then right column', () => {
  const text = assembleColumnText(twoColumnPage());
  const lines = text.split('\n');
  assert.deepEqual(lines, [
    'PRIYA NATARAJAN',
    'CONTACT',
    'priya.n@example.com',
    'SKILLS',
    'Canva',
    'Google Analytics 4',
    'EDUCATION',
    'BBA, Marketing',
    'Page 1 of 1',
    'PROFESSIONAL EXPERIENCE',
    'Rivermoss Coffee Roasters | 2023 - Present',
    'Planned 3 seasonal campaigns',
    'Managed a $40K annual ad budget',
  ]);
  const contact = lines.indexOf('CONTACT');
  const experience = lines.indexOf('PROFESSIONAL EXPERIENCE');
  // The whole bug this fixes: a heading from one column sitting next to a bullet from the
  // other on the same output line.
  assert.ok(contact < experience, 'the left column is not interrupted by right-column lines');
});

test('leaves a single-column page in its original reading order', () => {
  const items = [
    { str: 'Alex Tremblay', x: 72, y: 40, width: 80 },
    { str: 'Backend developer', x: 72, y: 60, width: 100 },
    { str: 'EXPERIENCE', x: 72, y: 90, width: 60 },
    { str: 'Built things.', x: 72, y: 110, width: 70 },
  ];
  assert.equal(assembleColumnText(items), 'Alex Tremblay\nBackend developer\nEXPERIENCE\nBuilt things.');
});

test('does not treat an ordinary wide word gap as a column gutter', () => {
  // One line with a big gap (e.g. a justified "Name .......... Date" row) but nothing else
  // on the page suggests two columns: too little evidence either way.
  const items = [
    { str: 'Name', x: 50, y: 40, width: 30 },
    { str: '2024', x: 400, y: 40, width: 30 },
    { str: 'A single short resume.', x: 50, y: 60, width: 150 },
  ];
  assert.equal(assembleColumnText(items), 'Name 2024\nA single short resume.');
});

test('a word that straddles the chosen split is kept, not dropped', () => {
  // Five clean two-column rows make x~200 the clear split, even though row 3's one item
  // spans right across it (a sub-heading set wider than the rest of that row, say).
  const items = [50, 60, 80, 100, 120]
    .flatMap((y, i) => [
      { str: `Left${i}`, x: 50, y, width: 50 },
      { str: `Right${i}`, x: 300, y, width: 60 },
    ])
    .concat({ str: 'Spanning', x: 150, y: 70, width: 100 });
  const text = assembleColumnText(items);
  assert.match(text, /Spanning/, 'the straddling word is not silently dropped');
  const totalChars = items.reduce((n, it) => n + it.str.length, 0);
  assert.equal(text.replace(/\s/g, '').length, totalChars, 'no characters were lost');
});
