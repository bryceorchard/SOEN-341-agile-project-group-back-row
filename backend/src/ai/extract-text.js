// Extracts raw text from an uploaded resume file so it can be cleaned by
// prepareResumeText() (prompt.js) and sent to the AI provider. One extractor per MIME type
// in config.js's ALLOWED_RESUME_TYPES; the routes layer never reads file formats itself.
import { readFile } from 'node:fs/promises';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import mammoth from 'mammoth';
import WordExtractor from 'word-extractor';
import { assembleColumnText } from './columns.js';

// Reads text ourselves with pdfjs-dist (pdf-parse's own dependency) rather than through
// pdf-parse's getText(), which only ever emits items in content-stream order: for many
// two-column templates that order interleaves the columns line by line (#204). Each
// page's items carry enough position to keep the columns apart (columns.js).
async function extractPdf(buffer) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(buffer), verbosity: 0 }).promise;
  try {
    const pages = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const viewport = page.getViewport({ scale: 1 });
      const { items } = await page.getTextContent();
      // A whitespace-only item is pdf.js marking a horizontal jump too big to be normal
      // word spacing (normal spaces are embedded inside a real run's own str); dropping it
      // here, rather than feeding it to assembleColumnText, is what exposes the actual
      // gap between the two runs on either side of it as a candidate column gutter.
      const positioned = items
        .filter((item) => 'str' in item && item.str.trim() !== '')
        .map((item) => {
          const [x, y] = viewport.convertToViewportPoint(item.transform[4], item.transform[5]);
          return { str: item.str, x, y, width: item.width };
        });
      pages.push(assembleColumnText(positioned));
      page.cleanup();
    }
    return pages.join('\n\n');
  } finally {
    await doc.destroy();
  }
}

async function extractDocx(buffer) {
  const { value } = await mammoth.extractRawText({ buffer });
  return value;
}

async function extractDoc(buffer) {
  const doc = await new WordExtractor().extract(buffer);
  return doc.getBody();
}

const EXTRACTORS = {
  'application/pdf': extractPdf,
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': extractDocx,
  'application/msword': extractDoc,
};

// Returns the extracted text, or '' if the file has none (e.g. a scanned, image-only PDF)
// or the text couldn't be read at all. Callers decide what to do with little or no text
// (prepareResumeText().isEmpty); this function never throws for a file it can open but
// can't get text from.
export async function extractResumeText(filePath, mimeType) {
  const extractor = EXTRACTORS[mimeType];
  if (!extractor) throw new Error(`Unsupported resume file type: ${mimeType}`);
  const buffer = await readFile(filePath);
  try {
    return (await extractor(buffer)) ?? '';
  } catch {
    return '';
  }
}
