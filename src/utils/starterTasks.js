import { toLocalDateString } from './dateExtractor.js';
import { createTaskRecord } from './storage.js';

function offsetLocalDate(daysFromToday) {
  const dt = new Date();
  dt.setDate(dt.getDate() + daysFromToday);
  return toLocalDateString(dt);
}

/**
 * Generate 5 realistic starter student tasks with relative deadlines and Key Points
 * so All Tasks always starts populated on fresh load.
 */
export function createStarterTasks() {
  const nowIso = new Date().toISOString();

  return [
    createTaskRecord({
      id: 'starter-os-lab',
      title: 'Submit Operating Systems Lab Report',
      description: 'Upload the process scheduling lab report PDF to the course portal before the deadline.',
      keyPoints: [
        { label: 'Requirement', text: 'Upload the process scheduling lab report PDF to the course portal.' },
        { label: 'Important', text: 'Late submissions will not be accepted.' },
      ],
      category: 'Academics',
      priority: 'High',
      deadline: offsetLocalDate(2),
      status: 'Pending',
      sourceSubject: 'CS304 Operating Systems — Lab 4 Submission',
      createdAt: nowIso,
      updatedAt: nowIso,
    }),
    createTaskRecord({
      id: 'starter-internship-resume',
      title: 'Prepare Resume for Summer Internship Drive',
      description: 'Update your one-page resume with recent projects and verify GPA details.',
      keyPoints: [
        { label: 'Requirement', text: 'Update your one-page resume with recent academic and personal projects.' },
        { label: 'Info', text: 'Shortlisted profiles will be forwarded to recruiters.' },
      ],
      category: 'Internships',
      priority: 'High',
      deadline: offsetLocalDate(0),
      status: 'Pending',
      sourceSubject: 'Training & Placement — Summer Internship Checklist',
      createdAt: nowIso,
      updatedAt: nowIso,
    }),
    createTaskRecord({
      id: 'starter-placement-talk',
      title: 'Attend Campus Placement Briefing Session',
      description: 'Pre-placement briefing covering eligibility criteria and interview rounds.',
      keyPoints: [
        { label: 'Requirement', text: 'Attend the briefing session in Auditorium B at 4:00 PM.' },
        { label: 'Note', text: 'Bring your college ID card.' },
      ],
      category: 'Placements',
      priority: 'Medium',
      deadline: offsetLocalDate(3),
      status: 'Pending',
      sourceSubject: 'Campus Placement Cell — Briefing Schedule',
      createdAt: nowIso,
      updatedAt: nowIso,
    }),
    createTaskRecord({
      id: 'starter-hackathon-reg',
      title: 'Register for Annual Coding Hackathon',
      description: 'Form a team of 2–4 students and submit your team registration.',
      keyPoints: [
        { label: 'Requirement', text: 'Submit team details (2–4 members) via the student events portal.' },
        { label: 'Info', text: 'Problem statements will be released on the event morning.' },
      ],
      category: 'Events',
      priority: 'Medium',
      deadline: offsetLocalDate(5),
      status: 'Pending',
      sourceSubject: 'ACM Student Chapter — HackNight 2026',
      createdAt: nowIso,
      updatedAt: nowIso,
    }),
    createTaskRecord({
      id: 'starter-calendar-download',
      title: 'Download Revised Semester Academic Calendar',
      description: 'Save the updated examination and holiday schedule for reference.',
      keyPoints: [
        { label: 'Details', text: 'Download the revised semester examination schedule PDF.' },
      ],
      category: 'Academics',
      priority: 'Low',
      deadline: offsetLocalDate(0),
      status: 'Completed',
      completedAt: nowIso,
      sourceSubject: 'Academic Office — Revised Semester Calendar',
      createdAt: nowIso,
      updatedAt: nowIso,
    }),
  ].filter(Boolean);
}
