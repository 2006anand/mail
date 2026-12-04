import { describe, it, expect } from 'vitest';
import { extractTasksFromEmail } from './taskExtractor.js';
import { extractDatesFromText } from './dateExtractor.js';
import { detectPriority } from './priorityDetector.js';
import { detectCategory } from './categoryDetector.js';
import { SAMPLE_EMAILS, getRotatingInboxEmails } from './sampleEmails.js';

const REF_DATE = new Date(2026, 11, 1, 10, 0, 0); // Dec 1, 2026

describe('MailTask Extraction Engine', () => {
  it('Scenario 1: extracts one task and one deadline from Sample 1', () => {
    const sample = SAMPLE_EMAILS[0];
    const result = extractTasksFromEmail({
      subject: sample.subject,
      sender: sample.sender,
      body: sample.body,
      referenceDate: REF_DATE,
    });

    expect(result.tasks.length).toBe(1);
    expect(result.tasks[0].title).toBe('Submit DBMS Assignment');
    expect(result.tasks[0].deadline).toBe('2026-12-05');
    expect(result.tasks[0].category).toBe('Academics');
    expect(result.tasks[0].priority).toBe('High');
    expect(Array.isArray(result.tasks[0].keyPoints)).toBe(true);
    expect(result.tasks[0].keyPoints.length).toBeGreaterThanOrEqual(2);
  });

  it('Scenario 2: extracts multiple tasks with distinct deadlines and contexts', () => {
    const body = `Dear Students,

Please submit your DBMS assignment by 5 December 2026.

Register for the upcoming hackathon before 8 December 2026.

The project review meeting will be conducted on 10 December 2026. All teams must attend.`;

    const result = extractTasksFromEmail({ body, referenceDate: REF_DATE });

    expect(result.tasks.length).toBe(3);

    expect(result.tasks[0].title).toBe('Submit DBMS Assignment');
    expect(result.tasks[0].category).toBe('Academics');
    expect(result.tasks[0].deadline).toBe('2026-12-05');

    expect(result.tasks[1].title).toBe('Register for Upcoming Hackathon');
    expect(result.tasks[1].category).toBe('Events');
    expect(result.tasks[1].deadline).toBe('2026-12-08');

    expect(result.tasks[2].title).toBe('Attend Project Review Meeting');
    expect(result.tasks[2].category).toBe('Academics');
    expect(result.tasks[2].deadline).toBe('2026-12-10');
  });

  it('extracts compound actions into separate tasks', () => {
    const body =
      'All students must complete the DBMS assignment and upload it before the deadline.';
    const result = extractTasksFromEmail({ body, referenceDate: REF_DATE });

    expect(result.tasks.length).toBe(2);
    expect(result.tasks[0].title).toBe('Complete DBMS Assignment');
    expect(result.tasks[1].title).toBe('Upload DBMS Assignment');
    expect(result.tasks[0].deadline).toBeNull();
  });

  it('Scenario 3: handles emails without a deadline without inventing one', () => {
    const body = 'Please prepare your project presentation slides and revise chapter 4.';
    const result = extractTasksFromEmail({ body, referenceDate: REF_DATE });

    expect(result.tasks.length).toBe(2);
    expect(result.tasks[0].deadline).toBeNull();
    expect(result.tasks[1].deadline).toBeNull();
  });

  it('Scenario 4: detects High, Medium, and Low priority keywords accurately', () => {
    expect(detectPriority('Urgent: Submit lab report immediately.')).toBe('High');
    expect(detectPriority('Mandatory: Late submission not accepted.')).toBe('High');
    expect(detectPriority('Please complete the survey form.')).toBe('Medium');
    expect(detectPriority('Optional: Attend if interested.')).toBe('Low');
    expect(detectPriority('Download notes for your reference.')).toBe('Low');
  });

  it('Scenario 5: returns zero tasks for purely informational emails', () => {
    const body = `Hello Everyone,

The central library will remain closed on Sunday due to maintenance work.
Normal timings will resume from Monday morning.

Regards,
Admin Office`;

    const result = extractTasksFromEmail({ body, referenceDate: REF_DATE });
    expect(result.tasks.length).toBe(0);
  });

  it('Scenario 6: detects multiple categories accurately', () => {
    expect(detectCategory('Submit DBMS assignment before Monday')).toBe('Academics');
    expect(detectCategory('Attend campus placement interview drive')).toBe('Placements');
    expect(detectCategory('Apply for Summer Internship and upload resume')).toBe('Internships');
    expect(detectCategory('Register for annual coding hackathon workshop')).toBe('Events');
    expect(detectCategory('Attend robotics club volunteer meeting')).toBe('Clubs');
    expect(detectCategory('Collect your updated ID card from office')).toBe('Others');
  });

  it('extracts Sample 2 (Internship) and Sample 3 (Workshop) accurately', () => {
    const internship = extractTasksFromEmail({
      subject: SAMPLE_EMAILS[1].subject,
      body: SAMPLE_EMAILS[1].body,
      referenceDate: REF_DATE,
    });
    expect(internship.tasks.length).toBe(1);
    expect(internship.tasks[0].category).toBe('Internships');
    expect(internship.tasks[0].deadline).toBe('2026-12-12');

    const workshop = extractTasksFromEmail({
      subject: SAMPLE_EMAILS[2].subject,
      body: SAMPLE_EMAILS[2].body,
      referenceDate: REF_DATE,
    });
    expect(workshop.tasks.length).toBe(1);
    expect(workshop.tasks[0].category).toBe('Events');
    // Must pick registration deadline (10 Dec), NOT workshop date (15 Dec)
    expect(workshop.tasks[0].deadline).toBe('2026-12-10');
  });

  it('Scenario 12 & Date formats: supports natural language, DD/MM/YYYY, publication date filtering, and invalid date warnings', () => {
    expect(
      extractDatesFromText('Submit by 5 December 2026', REF_DATE).bestDeadline
    ).toBe('2026-12-05');
    expect(
      extractDatesFromText('Submit by December 5, 2026', REF_DATE).bestDeadline
    ).toBe('2026-12-05');
    expect(
      extractDatesFromText('Submit by 05/12/2026', REF_DATE).bestDeadline
    ).toBe('2026-12-05');
    expect(
      extractDatesFromText('Submit tomorrow', REF_DATE).bestDeadline
    ).toBe('2026-12-02');
    expect(
      extractDatesFromText('Submit in 3 days', REF_DATE).bestDeadline
    ).toBe('2026-12-04');

    // Distinguish publication date from submission deadline
    const pubAndDue = extractDatesFromText(
      'Published on 1 December 2026. Submit your assignment by 9 December 2026.',
      REF_DATE
    );
    expect(pubAndDue.bestDeadline).toBe('2026-12-09');

    // Invalid date formats trigger warning instead of crashing
    const invalid1 = extractDatesFromText('Submit by 32/13/2026', REF_DATE);
    expect(invalid1.bestDeadline).toBeNull();
    expect(invalid1.warning).toBeTruthy();

    const invalid2 = extractDatesFromText('Submit by February 30, 2026', REF_DATE);
    expect(invalid2.bestDeadline).toBeNull();
    expect(invalid2.warning).toBeTruthy();

    const vague = extractDatesFromText('Submit assignment, deadline: TBD', REF_DATE);
    expect(vague.bestDeadline).toBeNull();
    expect(vague.warning).toBeTruthy();
  });

  it('uses subject fallback for elliptical Gmail actions, strips URLs and quoted replies', () => {
    const result = extractTasksFromEmail({
      subject: 'Reminder: DBMS Assignment Submission',
      body: `Please submit before 5 December 2026 at https://classroom.google.com/abc.

On Mon, Nov 30, 2026 at 9:00 AM Admin wrote:
> Please register for an older event by 1 December 2026.`,
      referenceDate: REF_DATE,
    });

    expect(result.tasks.length).toBe(1);
    expect(result.tasks[0].title).toBe('Submit DBMS Assignment Submission');
    expect(result.tasks[0].deadline).toBe('2026-12-05');
    expect(result.tasks[0].title).not.toContain('https://');
  });

  it('handles "Last date to <verb> is <date>" announcements cleanly', () => {
    const result = extractTasksFromEmail({
      subject: 'Summer Internship 2027',
      body: 'Last date to apply is 15 December 2026.',
      referenceDate: REF_DATE,
    });

    expect(result.tasks.length).toBe(1);
    expect(result.tasks[0].title).toBe('Apply Summer Internship 2027');
    expect(result.tasks[0].deadline).toBe('2026-12-15');
  });

  it('rotates 5 distinct inbox emails across opens', () => {
    const batch1 = getRotatingInboxEmails(5);
    const batch2 = getRotatingInboxEmails(5);

    expect(batch1.length).toBe(5);
    expect(batch2.length).toBe(5);

    const ids1 = batch1.map((m) => m.id);
    const ids2 = batch2.map((m) => m.id);
    expect(new Set(ids1).size).toBe(5);
    expect(new Set(ids2).size).toBe(5);
    expect(ids1).not.toEqual(ids2);
  });
});
