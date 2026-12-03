// Keeps a PDF page's text columns apart instead of interleaving them by vertical
// position, which is what plain reading order does for many two-column resume templates
// (see test/fixtures/resumes/04-badly-formatted-two-column.txt for the symptom). Used by
// extract-text.js's PDF extractor; everything here works on plain {str, x, y, width}
// items so it can be unit-tested without a real PDF.
//
// Approach: group items into lines by y-position, look for a vertical gutter most lines
// either sit fully left of, fully right of, or don't have a line straddling (so splitting
// there never cuts a word in half). If one exists, each line is cut into its left-half and
// right-half items at that x; the left halves (in their original top-to-bottom order) are
// emitted in full, then the right halves. A line with content on only one side (e.g. a
// full-width header or footer) just contributes to that side, in its original place. A
// page with no such gutter is returned unchanged, in original reading order.

const LINE_GAP = 4.6; // matches pdf-parse's default lineThreshold
const MIN_GUTTER = 8; // pt; narrower than this is just inter-word/inter-cell spacing

function groupLines(items) {
  const sorted = [...items].sort((a, b) => a.y - b.y || a.x - b.x);
  const lines = [];
  for (const item of sorted) {
    const line = lines.at(-1);
    if (line && Math.abs(line.items[0].y - item.y) <= LINE_GAP) {
      line.items.push(item);
    } else {
      lines.push({ items: [item] });
    }
  }
  for (const line of lines) line.items.sort((a, b) => a.x - b.x);
  return lines;
}

// The x-coordinate that splits the page into two columns, or null if nothing supports
// reading it that way.
function findColumnSplit(lines) {
  if (lines.length < 4) return null;

  const candidates = new Set();
  for (const line of lines) {
    for (let i = 0; i + 1 < line.items.length; i++) {
      const gapStart = line.items[i].x + line.items[i].width;
      const gapEnd = line.items[i + 1].x;
      if (gapEnd - gapStart >= MIN_GUTTER) candidates.add((gapStart + gapEnd) / 2);
    }
  }

  let best = null;
  for (const split of candidates) {
    let left = 0;
    let right = 0;
    let crossing = 0;
    for (const line of lines) {
      if (line.items.some((it) => it.x < split && it.x + it.width > split)) crossing++;
      if (line.items.some((it) => it.x + it.width <= split)) left++;
      if (line.items.some((it) => it.x >= split)) right++;
    }
    // Both sides need real content, and almost no line may have a word the split cuts in half.
    if (left < 2 || right < 2) continue;
    if (crossing > 0.2 * lines.length) continue;
    const coverage = left + right;
    if (!best || coverage > best.coverage) best = { split, coverage };
  }
  return best ? best.split : null;
}

function lineText(items) {
  let out = '';
  let lastEnd;
  for (const item of items) {
    if (lastEnd !== undefined && item.x - lastEnd > MIN_GUTTER) out += ' ';
    out += item.str;
    lastEnd = item.x + item.width;
  }
  return out;
}

// `items`: this page's text items as { str, x, y, width } (y increasing downward, as in
// PDF.js viewport coordinates). Returns the page's text, left column before right column
// when the page reads as two columns, otherwise unchanged reading order.
export function assembleColumnText(items) {
  const lines = groupLines(items.filter((it) => it.str.trim() !== ''));
  const split = findColumnSplit(lines);
  if (split === null) return lines.map((line) => lineText(line.items)).join('\n');

  const left = [];
  const right = [];
  for (const line of lines) {
    const leftItems = [];
    const rightItems = [];
    for (const item of line.items) {
      if (item.x + item.width <= split) leftItems.push(item);
      else if (item.x >= split) rightItems.push(item);
      else ((item.x + item.width / 2 <= split) ? leftItems : rightItems).push(item);
    }
    if (leftItems.length) left.push(leftItems);
    if (rightItems.length) right.push(rightItems);
  }
  return [...left, ...right].map(lineText).join('\n');
}
