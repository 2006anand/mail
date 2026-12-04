// Offline RFC 2822 (.eml) and plain-text (.txt) email parser.
// Extracts headers and readable body text locally without executing HTML.

export function htmlToPlainText(html) {
  if (!html || typeof html !== 'string') return '';

  const withoutBlocks = html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<head[\s\S]*?<\/head>/gi, ' ')
    .replace(/<\s*br\s*\/?>/gi, '\n')
    .replace(/<\/\s*(?:p|div|li|tr|h[1-6]|blockquote)\s*>/gi, '\n')
    .replace(/<\s*li[^>]*>/gi, '- ');

  const withoutInline = withoutBlocks.replace(
    /<\/?(?:strong|b|em|i|u|s|span|a|font|small|sub|sup|code)\b[^>]*>/gi,
    ''
  );

  return withoutInline
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n[ \t]+/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function decodeQuotedPrintable(input) {
  if (!input) return '';
  return input
    .replace(/=\r?\n/g, '')
    .replace(/=([0-9A-Fa-f]{2})/g, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16))
    );
}

function decodeBase64Text(input) {
  if (!input) return '';
  try {
    const cleaned = input.replace(/\s+/g, '');
    const binary = atob(cleaned);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  } catch {
    return input;
  }
}

function parseHeadersBlock(headerText) {
  const unfolded = headerText.replace(/\r?\n[ \t]+/g, ' ');
  const headers = {};
  for (const line of unfolded.split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim().toLowerCase();
    const val = line.slice(idx + 1).trim();
    if (!headers[key]) headers[key] = val;
  }
  return headers;
}

function decodePartBody(body, encoding = '') {
  const enc = encoding.trim().toLowerCase();
  if (enc === 'base64') return decodeBase64Text(body);
  if (enc === 'quoted-printable') return decodeQuotedPrintable(body);
  return body;
}

function extractMimeText(rawBody, contentType = '', encoding = '') {
  const boundaryMatch = /boundary=["']?([^"';\s]+)["']?/i.exec(contentType);
  if (!boundaryMatch) {
    const decoded = decodePartBody(rawBody, encoding);
    if (/text\/html/i.test(contentType)) {
      return htmlToPlainText(decoded);
    }
    return decoded.trim();
  }

  const boundary = boundaryMatch[1];
  const segments = rawBody.split(new RegExp(`--${boundary.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?:--)?`));
  const plainParts = [];
  const htmlParts = [];

  for (const seg of segments) {
    const trimmedSeg = seg.trim();
    if (!trimmedSeg) continue;
    const splitMatch = /\r?\n\r?\n/.exec(trimmedSeg);
    if (!splitMatch) continue;

    const partHeaderText = trimmedSeg.slice(0, splitMatch.index);
    const partBody = trimmedSeg.slice(splitMatch.index + splitMatch[0].length);
    const partHeaders = parseHeadersBlock(partHeaderText);
    const partType = partHeaders['content-type'] || 'text/plain';
    const partEnc = partHeaders['content-transfer-encoding'] || '';

    if (/^multipart\//i.test(partType)) {
      const nested = extractMimeText(partBody, partType, partEnc);
      if (nested) plainParts.push(nested);
    } else if (/text\/plain/i.test(partType)) {
      plainParts.push(decodePartBody(partBody, partEnc).trim());
    } else if (/text\/html/i.test(partType)) {
      htmlParts.push(htmlToPlainText(decodePartBody(partBody, partEnc)));
    }
  }

  const plain = plainParts.filter(Boolean).join('\n\n').trim();
  const html = htmlParts.filter(Boolean).join('\n\n').trim();
  if (plain.length >= 30) return plain;
  return html.length > plain.length ? html : plain || html;
}

export function parseEmlFile(rawText, fileName = 'Imported Email') {
  if (!rawText || typeof rawText !== 'string') {
    return null;
  }

  const normalized = rawText.replace(/\r\n?/g, '\n');
  const headerSplit = /\n\n/.exec(normalized);

  // If no RFC 2822 headers are present (e.g. a plain .txt email), treat whole content as body
  if (!headerSplit || !/^(?:from|to|subject|date|mime-version)\s*:/im.test(normalized.slice(0, headerSplit.index))) {
    return {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: fileName.replace(/\.(eml|txt)$/i, ''),
      subject: fileName.replace(/\.(eml|txt)$/i, ''),
      sender: 'Imported File',
      dateLabel: 'Imported',
      tag: 'Imported',
      isUnread: true,
      body: normalized.trim(),
    };
  }

  const headerText = normalized.slice(0, headerSplit.index);
  const rawBody = normalized.slice(headerSplit.index + 2);
  const headers = parseHeadersBlock(headerText);

  const subject = headers.subject || fileName.replace(/\.(eml|txt)$/i, '');
  const sender = headers.from || 'Unknown Sender';
  const dateLabel = headers.date ? headers.date.slice(0, 16) : 'Imported';
  const body = extractMimeText(
    rawBody,
    headers['content-type'] || 'text/plain',
    headers['content-transfer-encoding'] || ''
  );

  return {
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    label: subject,
    subject,
    sender,
    dateLabel,
    tag: 'Imported',
    isUnread: true,
    body: body || rawBody.trim(),
  };
}
