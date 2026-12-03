import { describe, it, expect } from 'vitest';
import {
  decodeBase64Url,
  htmlToPlainText,
  extractBodyFromGmailPayload,
  parseGmailMessage,
  isValidGoogleClientId,
} from './gmailClient.js';

function encodeBase64Url(str) {
  return Buffer.from(str, 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

describe('Gmail Client MIME & Payload Utilities', () => {
  it('validates Google OAuth Client ID format', () => {
    expect(
      isValidGoogleClientId('1234567890-abcdef.apps.googleusercontent.com')
    ).toBe(true);
    expect(isValidGoogleClientId('not-a-client-id')).toBe(false);
    expect(isValidGoogleClientId('')).toBe(false);
  });

  it('decodes UTF-8 Base64URL payloads cleanly', () => {
    const sample = 'Please submit your DBMS assignment by 5 December 2026 — thank you!';
    const encoded = encodeBase64Url(sample);
    expect(decodeBase64Url(encoded)).toBe(sample);
  });

  it('strips scripts/styles and converts HTML emails to clean plain text', () => {
    const html =
      '<style>body{color:red;}</style><script>alert(1)</script><p>Dear Students,</p><p>Register for the hackathon before <strong>8 December 2026</strong>.</p>';
    const text = htmlToPlainText(html);
    expect(text).not.toContain('alert(1)');
    expect(text).not.toContain('color:red');
    expect(text).toContain('Dear Students,');
    expect(text).toContain('Register for the hackathon before 8 December 2026.');
  });

  it('prefers text/plain over text/html in nested multipart Gmail payloads', () => {
    const payload = {
      mimeType: 'multipart/alternative',
      parts: [
        {
          mimeType: 'text/plain',
          body: { data: encodeBase64Url('Plain text: Submit lab report by 6 Dec 2026.') },
        },
        {
          mimeType: 'text/html',
          body: { data: encodeBase64Url('<p>HTML version</p>') },
        },
      ],
    };

    expect(extractBodyFromGmailPayload(payload)).toBe(
      'Plain text: Submit lab report by 6 Dec 2026.'
    );
  });

  it('parses full Gmail message metadata and body', () => {
    const parsed = parseGmailMessage({
      id: 'msg-1',
      threadId: 'thr-1',
      labelIds: ['INBOX', 'UNREAD'],
      internalDate: '1796120000000',
      snippet: 'Please submit your DBMS assignment...',
      payload: {
        mimeType: 'text/plain',
        headers: [
          { name: 'Subject', value: 'DBMS Assignment' },
          { name: 'From', value: 'Prof. Nair <nair@college.edu>' },
          { name: 'Date', value: 'Tue, 1 Dec 2026 10:00:00 +0530' },
        ],
        body: {
          data: encodeBase64Url('Please submit your DBMS assignment by 5 December 2026.'),
        },
      },
    });

    expect(parsed.subject).toBe('DBMS Assignment');
    expect(parsed.sender).toBe('Prof. Nair <nair@college.edu>');
    expect(parsed.isUnread).toBe(true);
    expect(parsed.body).toBe('Please submit your DBMS assignment by 5 December 2026.');
  });

  it('falls back to text/html when text/plain is only a short stub', () => {
    const payload = {
      mimeType: 'multipart/alternative',
      parts: [
        {
          mimeType: 'text/plain',
          body: { data: encodeBase64Url('View in browser') },
        },
        {
          mimeType: 'text/html',
          body: {
            data: encodeBase64Url(
              '<p>Dear Students,</p><p>Please register for the AI Workshop before 10 December 2026.</p>'
            ),
          },
        },
      ],
    };

    const body = extractBodyFromGmailPayload(payload);
    expect(body).toContain('Please register for the AI Workshop before 10 December 2026.');
  });
});
