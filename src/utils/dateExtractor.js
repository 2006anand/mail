import * as chrono from 'chrono-node';

// Use local calendar dates (YYYY-MM-DD) everywhere to avoid UTC midnight day-shift bugs.
export function toLocalDateString(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDateString(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dt = new Date(year, month - 1, day, 0, 0, 0, 0);
  if (
    dt.getFullYear() !== year ||
    dt.getMonth() !== month - 1 ||
    dt.getDate() !== day
  ) {
    return null;
  }
  return dt;
}

const PUBLICATION_PREFIX_RE =
  /(?:sent(?:\s+on)?|date|dated|published(?:\s+on)?|posted(?:\s+on)?|issued(?:\s+on)?|received(?:\s+on)?|forwarded(?:\s+on)?)\s*:?\s*$/i;

const DEADLINE_PREFIX_RE =
  /(?:by|before|on\s+or\s+before|due(?:\s+(?:on|by))?|deadline(?:\s+(?:is|on|:))?|last\s+date(?:\s+(?:is|on|:))?|until|till|no\s+later\s+than|latest\s+by|within)\s*$/i;

const INVALID_NUMERIC_DATE_RE =
  /\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})\b/g;

const INVALID_ISO_DATE_RE = /\b(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})\b/g;

const INVALID_NAMED_DATE_RE =
  /\b(\d{1,2})\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)(?:\s+(\d{4}))?\b|\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?\b/gi;

const VAGUE_DEADLINE_RE =
  /(?:deadline|due(?:\s+(?:date|by|on))?|submit(?:\s+\w+){0,3}\s+(?:by|before)|last\s+date)\s*(?:is|:)?\s*(tbd|tba|to\s+be\s+(?:announced|decided|confirmed)|soon|later|unknown|n\/a)\b/i;

const MONTH_INDEX = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, sept: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
};

function isValidCalendarDate(year, monthOneBased, day) {
  if (monthOneBased < 1 || monthOneBased > 12 || day < 1 || day > 31) return false;
  const d = new Date(year, monthOneBased - 1, day);
  return (
    d.getFullYear() === year &&
    d.getMonth() === monthOneBased - 1 &&
    d.getDate() === day
  );
}

/**
 * Inspect text for obviously malformed or ambiguous date mentions that cannot be parsed reliably.
 * @param {string} text
 * @returns {string | null} Warning message if unreliable date detected.
 */
export function detectDateWarning(text) {
  if (!text) return null;

  // Check ISO-like invalid dates (e.g. 2026-15-40 or 2026-02-30)
  for (const m of text.matchAll(INVALID_ISO_DATE_RE)) {
    const year = Number(m[1]);
    const month = Number(m[2]);
    const day = Number(m[3]);
    if (!isValidCalendarDate(year, month, day)) {
      return `Date "${m[0]}" could not be interpreted reliably. Please set the deadline manually.`;
    }
  }

  // Check DD/MM/YYYY or MM/DD/YYYY invalid numeric dates (e.g. 32/13/2026 or 30/02/2026)
  for (const m of text.matchAll(INVALID_NUMERIC_DATE_RE)) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    let year = Number(m[3]);
    if (year < 100) year += 2000;
    const validAsDMY = isValidCalendarDate(year, b, a);
    const validAsMDY = isValidCalendarDate(year, a, b);
    if (!validAsDMY && !validAsMDY) {
      return `Date "${m[0]}" appears invalid. Please verify or enter the deadline manually.`;
    }
  }

  // Check named month invalid day (e.g., "February 30, 2026" or "99 December 2026")
  for (const m of text.matchAll(INVALID_NAMED_DATE_RE)) {
    const day = Number(m[1] || m[5]);
    const monthName = (m[2] || m[4] || '').toLowerCase();
    const year = Number(m[3] || m[6] || new Date().getFullYear());
    const monthIdx = MONTH_INDEX[monthName];
    if (monthIdx !== undefined && !isValidCalendarDate(year, monthIdx + 1, day)) {
      return `Date "${m[0]}" is not a valid calendar date. Please set the deadline manually.`;
    }
  }

  const vagueMatch = VAGUE_DEADLINE_RE.exec(text);
  if (vagueMatch) {
    return `Deadline is listed as "${vagueMatch[1]}". Please set a specific date once confirmed.`;
  }

  return null;
}

export function extractDatesFromText(text, referenceDate = new Date()) {
  if (!text || typeof text !== 'string') {
    return { dates: [], bestDeadline: null, warning: null };
  }

  const warning = detectDateWarning(text);

  // Detect whether slash/dash numeric dates look like US MM/DD where second part > 12
  let hasUsSlashDate = false;
  for (const m of text.matchAll(INVALID_NUMERIC_DATE_RE)) {
    const first = Number(m[1]);
    const second = Number(m[2]);
    if (first <= 12 && second > 12 && second <= 31) {
      hasUsSlashDate = true;
      break;
    }
  }

  // Prefer GB parser (DD/MM/YYYY) unless an explicit US MM/DD (>12 day) date is present
  const parser = hasUsSlashDate ? chrono.en : chrono.en.GB;
  const parsed = parser.parse(text, referenceDate, { forwardDate: true });

  const dates = [];
  for (const result of parsed) {
    const parsedDate = result.start?.date();
    if (!parsedDate || Number.isNaN(parsedDate.getTime())) continue;

    // Guard against chrono silently wrapping invalid dates like "February 30" into March
    const raw = result.text || '';
    const dayComp = result.start.get('day');
    const monthComp = result.start.get('month');
    const yearComp = result.start.get('year');
    if (
      dayComp &&
      monthComp &&
      yearComp &&
      !isValidCalendarDate(yearComp, monthComp, dayComp)
    ) {
      continue;
    }

    const prefixSlice = text.slice(Math.max(0, result.index - 40), result.index);
    const isPublicationDate = PUBLICATION_PREFIX_RE.test(prefixSlice);
    const isDeadlineCue = !isPublicationDate && DEADLINE_PREFIX_RE.test(prefixSlice);

    // Filter out pure times without an explicit date unless they have "today/tomorrow" etc.
    const hasExplicitDateOrRelative =
      result.start.isCertain('day') ||
      result.start.isCertain('weekday') ||
      /\b(today|tomorrow|tonight|next|this|in\s+\d+\s+day|in\s+\d+\s+week)\b/i.test(raw);

    if (!hasExplicitDateOrRelative) continue;

    dates.push({
      date: toLocalDateString(parsedDate),
      rawText: raw,
      index: result.index,
      isDeadlineCue,
      isPublicationDate,
    });
  }

  // Pick best deadline: prefer explicit deadline cues, avoid publication dates
  const nonPublication = dates.filter((d) => !d.isPublicationDate);
  const deadlineCandidates = nonPublication.filter((d) => d.isDeadlineCue);
  const best =
    deadlineCandidates[0] ||
    nonPublication[0] ||
    null;

  return {
    dates,
    bestDeadline: best ? best.date : null,
    warning,
  };
}
