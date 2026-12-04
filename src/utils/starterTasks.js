import { toLocalDateString } from './dateExtractor.js';
import { createTaskRecord } from './storage.js';

function offsetLocalDate(daysFromToday) {
  const dt = new Date();
  dt.setDate(dt.getDate() + daysFromToday);
  return toLocalDateString(dt);
}

/**
 * Generate starter tasks covering all 6 categories (1-2 tasks each)
 * with dynamic local deadlines and structured Key Points.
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
    createTaskRecord({
      id: 'starter-placement-aptitude',
      title: 'Complete TechCorp Campus Placement Assessment',
      description: 'Finish the online aptitude and coding round before the window closes.',
      keyPoints: [
        { label: 'Requirement', text: 'Complete the 60-minute online aptitude assessment on the placement portal.' },
        { label: 'Important', text: 'Late submissions will not be accepted.' },
      ],
      category: 'Placements',
      priority: 'High',
      deadline: offsetLocalDate(1),
      status: 'Pending',
      sourceSubject: 'TechCorp Recruitment Drive — Online Assessment',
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
      id: 'starter-club-meeting',
      title: 'Attend Robotics Club Volunteer Meeting',
      description: 'Coordination sync for the upcoming annual tech fest volunteer teams.',
      keyPoints: [
        { label: 'Requirement', text: 'Attend the volunteer coordination meeting at Innovation Lab.' },
        { label: 'Note', text: 'Role preferences will be finalized during the session.' },
      ],
      category: 'Clubs',
      priority: 'Medium',
      deadline: offsetLocalDate(4),
      status: 'Pending',
      sourceSubject: 'Robotics & Innovation Club — Volunteer Sync',
      createdAt: nowIso,
      updatedAt: nowIso,
    }),
    createTaskRecord({
      id: 'starter-id-renewal',
      title: 'Confirm Student Campus ID Card Renewal',
      description: 'Verify your photo and hostel details at the student affairs desk.',
      keyPoints: [
        { label: 'Requirement', text: 'Confirm your updated student details at the Admin Desk.' },
      ],
      category: 'Others',
      priority: 'Low',
      deadline: offsetLocalDate(6),
      status: 'Pending',
      sourceSubject: 'Student Affairs — Annual ID Card Verification',
      createdAt: nowIso,
      updatedAt: nowIso,
    }),
  ].filter(Boolean);
}
