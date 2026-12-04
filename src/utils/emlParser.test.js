import { describe, it, expect } from 'vitest';
import { parseEmlFile, htmlToPlainText } from './emlParser.js';

describe('Offline EML & HTML Email Parser', () => {
  it('strips scripts/styles and converts HTML emails to clean plain text', () => {
    const html =
      '<style>body{color:red;}</style><script>alert(1)</script><p>Dear Students,</p><p>Register for the hackathon before <strong>8 December 2026</strong>.</p>';
    const text = htmlToPlainText(html);
    expect(text).not.toContain('alert(1)');
    expect(text).not.toContain('color:red');
    expect(text).toContain('Dear Students,');
    expect(text).toContain('Register for the hackathon before 8 December 2026.');
  });

  it('parses RFC 2822 .eml headers and plain-text body', () => {
    const raw = `From: Prof. Nair <nair@college.edu>
Subject: DBMS Assignment Deadline
Date: Tue, 1 Dec 2026 10:00:00 +0530
Content-Type: text/plain; charset="utf-8"

Please submit your DBMS assignment by 5 December 2026.`;

    const parsed = parseEmlFile(raw, 'dbms.eml');
    expect(parsed.subject).toBe('DBMS Assignment Deadline');
    expect(parsed.sender).toBe('Prof. Nair <nair@college.edu>');
    expect(parsed.body).toBe('Please submit your DBMS assignment by 5 December 2026.');
  });

  it('parses multipart .eml and prefers text/plain over stub text/html', () => {
    const raw = `From: Events <events@college.edu>
Subject: AI Workshop
Content-Type: multipart/alternative; boundary="bnd123"

--bnd123
Content-Type: text/plain; charset="utf-8"

Please register for the AI Workshop before 10 December 2026.

--bnd123
Content-Type: text/html; charset="utf-8"

<p>HTML body</p>
--bnd123--`;

    const parsed = parseEmlFile(raw, 'workshop.eml');
    expect(parsed.subject).toBe('AI Workshop');
    expect(parsed.body).toContain('Please register for the AI Workshop before 10 December 2026.');
  });

  it('handles plain .txt email files cleanly', () => {
    const parsed = parseEmlFile('Submit lab report by 6 December 2026.', 'lab.txt');
    expect(parsed.subject).toBe('lab');
    expect(parsed.body).toBe('Submit lab report by 6 December 2026.');
  });
});
