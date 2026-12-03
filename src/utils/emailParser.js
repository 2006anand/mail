/**
 * Email segmentation and pre-processing utilities.
 * Safely normalizes pasted plain text into paragraphs and sentences
 * without any HTML injection or external calls.
 */

const GREETING_LINE_RE =
  /^(?:dear\s+(?:all|students|participants|team|members|candidates|sir|madam|everyone|folks)|hello\s+(?:all|students|everyone|team)|hi\s+(?:all|students|everyone|team)|greetings(?:\s+of\s+the\s+day)?|good\s+(?:morning|afternoon|evening))[\s,!.:-]*$/i;

const SIGN_OFF_LINE_RE =
  /^(?:regards|best\s+regards|warm\s+regards|sincerely|thanks\s*(?:&|and)?\s*regards|thank\s+you|yours\s+(?:sincerely|truly|faithfully)|cheers|best\s+wishes)[\s,!.:-]*$/i;

const HEADER_LINE_RE =
  /^(?:from|to|cc|bcc|sent|date|subject|reply-to)\s*:\s*.+$/i;

const QUOTED_REPLY_START_RE = /^on\s+.+wrote:\s*$/i;
const FORWARDED_MARKER_RE = /^-{4,}\s*forwarded message\s*-{4,}$/i;

/**
 * Normalize line endings, strip unsafe control characters, and split into clean paragraphs.
 * @param {string} rawBody
 * @returns {{
 *   paragraphs: Array<{ text: string, sentences: string[] }>,
 *   headerSubject: string,
 *   headerSender: string
 * }}
 */
export function parseEmailStructure(rawBody) {
  if (!rawBody || typeof rawBody !== 'string') {
    return { paragraphs: [], headerSubject: '', headerSender: '' };
  }

  const normalized = rawBody
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();

  if (!normalized) {
    return { paragraphs: [], headerSubject: '', headerSender: '' };
  }

  const lines = normalized.split('\n');
  let headerSubject = '';
  let headerSender = '';
  const bodyLines = [];
  let inSignOff = false;

  for (let i = 0; i < lines.length; i += 1) {
    const trimmed = lines[i].trim();

    // Stop at quoted reply chains ("On Tue, Dec 1, ... wrote:") or ">" quoted blocks
    if (QUOTED_REPLY_START_RE.test(trimmed) || trimmed.startsWith('>')) {
      continue;
    }

    if (FORWARDED_MARKER_RE.test(trimmed)) {
      inSignOff = false;
      continue;
    }

    if (HEADER_LINE_RE.test(trimmed)) {
      const subMatch = /^subject\s*:\s*(.+)$/i.exec(trimmed);
      const fromMatch = /^from\s*:\s*(.+)$/i.exec(trimmed);
      if (subMatch && !headerSubject) headerSubject = subMatch[1].trim();
      if (fromMatch && !headerSender) headerSender = fromMatch[1].trim();
      continue;
    }

    if (SIGN_OFF_LINE_RE.test(trimmed)) {
      inSignOff = true;
      continue;
    }

    // Stop consuming trailing signature lines once sign-off is hit (unless an empty line restarts content)
    if (inSignOff) {
      if (trimmed === '') continue;
      // Only skip short signature lines; if a long actionable line appears after, don't drop it
      if (trimmed.length < 60 && !/\b(submit|register|apply|attend|complete|upload|deadline)\b/i.test(trimmed)) {
        continue;
      }
      inSignOff = false;
    }

    if (GREETING_LINE_RE.test(trimmed)) {
      continue;
    }

    bodyLines.push(lines[i]);
  }

  // Group into paragraphs separated by blank lines or bullet points
  const rawParagraphs = bodyLines
    .join('\n')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  const paragraphs = [];
  for (const para of rawParagraphs) {
    // Split bulleted / numbered lists inside a paragraph into separate segments
    const subLines = para
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const hasBullets = subLines.some((l) => /^([-*•]|\d+[.)])\s+/.test(l));

    if (hasBullets) {
      for (const line of subLines) {
        const cleanedLine = line.replace(/^([-*•]|\d+[.)])\s+/, '').trim();
        if (!cleanedLine) continue;
        paragraphs.push({
          text: cleanedLine,
          sentences: segmentSentences(cleanedLine),
        });
      }
    } else {
      const joined = subLines.join(' ').replace(/\s+/g, ' ').trim();
      paragraphs.push({
        text: joined,
        sentences: segmentSentences(joined),
      });
    }
  }

  return { paragraphs, headerSubject, headerSender };
}

/**
 * Segment a paragraph into sentences while preserving common abbreviations and date decimals.
 * @param {string} text
 * @returns {string[]}
 */
export function segmentSentences(text) {
  if (!text) return [];

  // Protect common abbreviations (e.g., Prof., Dr., Mr., Mrs., Ms., Dept., No., e.g., i.e., vs.)
  const protectedText = text
    .replace(/\b(Prof|Dr|Mr|Mrs|Ms|Dept|No|Fig|Sr|Jr|St|vs|etc|e\.g|i\.e)\./gi, '$1__DOT__')
    .replace(/(\d)\.(\d)/g, '$1__DOT__$2');

  const parts = protectedText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.replace(/__DOT__/g, '.').trim())
    .filter(Boolean);

  return parts;
}
