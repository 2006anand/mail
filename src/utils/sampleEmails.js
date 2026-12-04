const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function formatFutureDate(daysAhead) {
  const dt = new Date();
  dt.setDate(dt.getDate() + daysAhead);
  return `${dt.getDate()} ${MONTH_NAMES[dt.getMonth()]} ${dt.getFullYear()}`;
}

// Keep first 4 static samples intact for Paste Email dropdown and deterministic unit tests
export const SAMPLE_EMAILS = [
  {
    id: 'sample-academic',
    label: 'Academic Assignment',
    subject: 'DBMS Assignment Submission — Final Reminder',
    sender: 'Prof. Rajesh Nair, Dept. of CSE',
    dateLabel: 'Today, 9:40 AM',
    tag: 'Academics',
    isUnread: true,
    body: `Dear Students,

All students are required to submit their DBMS assignment by 5 December 2026. Late submissions will not be accepted.

Please ensure that your work is complete.`,
  },
  {
    id: 'sample-internship',
    label: 'Internship Opportunity',
    subject: 'Summer Internship Program 2027 — Applications Open',
    sender: 'Training & Placement Cell',
    dateLabel: 'Today, 11:15 AM',
    tag: 'Internships',
    isUnread: true,
    body: `Dear Students,

Applications for the Summer Internship Program are now open. Interested students should submit their resumes before 12 December 2026.

Shortlisted candidates will be contacted for interviews.`,
  },
  {
    id: 'sample-workshop',
    label: 'Workshop Registration',
    subject: 'Technical Workshop on Distributed Systems',
    sender: 'ACM Student Chapter',
    dateLabel: 'Yesterday',
    tag: 'Events',
    isUnread: false,
    body: `Hello Students,

We are organizing a technical workshop on 15 December 2026.

Interested participants must complete their registration before 10 December 2026.

Please register early.`,
  },
  {
    id: 'sample-multi',
    label: 'Multi-Task Announcement',
    subject: 'Weekly Academic & Hackathon Updates',
    sender: 'Department Coordinator',
    dateLabel: 'Yesterday',
    tag: 'Multi-Task',
    isUnread: true,
    body: `Dear Students,

Please submit your DBMS assignment by 5 December 2026.

Register for the upcoming hackathon before 8 December 2026.

The project review meeting will be conducted on 10 December 2026. All teams must attend.`,
  },
];

function buildInboxPool() {
  return [
    {
      id: 'inbox-dbms',
      subject: 'DBMS Assignment Submission — Final Reminder',
      sender: 'Prof. Rajesh Nair, Dept. of CSE',
      dateLabel: 'Today, 9:40 AM',
      tag: 'Academics',
      isUnread: true,
      body: `Dear Students,

All students are required to submit their DBMS assignment by ${formatFutureDate(2)}. Late submissions will not be accepted.

Please ensure that your work is complete.`,
    },
    {
      id: 'inbox-internship',
      subject: 'Summer Internship Program 2027 — Applications Open',
      sender: 'Training & Placement Cell',
      dateLabel: 'Today, 11:15 AM',
      tag: 'Internships',
      isUnread: true,
      body: `Dear Students,

Applications for the Summer Internship Program are now open. Interested students should submit their resumes before ${formatFutureDate(6)}.

Shortlisted candidates will be contacted for interviews.`,
    },
    {
      id: 'inbox-workshop',
      subject: 'Technical Workshop on Distributed Systems',
      sender: 'ACM Student Chapter',
      dateLabel: 'Today, 1:05 PM',
      tag: 'Events',
      isUnread: true,
      body: `Hello Students,

We are organizing a technical workshop on ${formatFutureDate(9)}.

Interested participants must complete their registration before ${formatFutureDate(4)}.

Please register early.`,
    },
    {
      id: 'inbox-multi',
      subject: 'Weekly Academic & Hackathon Updates',
      sender: 'Department Coordinator',
      dateLabel: 'Yesterday',
      tag: 'Academics',
      isUnread: true,
      body: `Dear Students,

Please submit your Computer Networks lab record by ${formatFutureDate(3)}.

Register for the upcoming campus hackathon before ${formatFutureDate(5)}.

The project review meeting will be conducted on ${formatFutureDate(7)}. All teams must attend.`,
    },
    {
      id: 'inbox-placement',
      subject: 'Campus Placement Drive — Aptitude & Resume Upload',
      sender: 'Career Development & Placement Office',
      dateLabel: 'Yesterday',
      tag: 'Placements',
      isUnread: true,
      body: `Dear Final Year Students,

Mandatory: Upload your updated resume and confirm your participation for the campus placement drive before ${formatFutureDate(4)}.

Please bring your college ID card for the interview round on ${formatFutureDate(8)}.`,
    },
    {
      id: 'inbox-club',
      subject: 'Robotics Club — Volunteer Coordination Meeting',
      sender: 'Robotics & Innovation Club',
      dateLabel: '2 days ago',
      tag: 'Clubs',
      isUnread: false,
      body: `Hi Members,

We will hold a volunteer coordination meeting for the annual tech fest. All club coordinators must attend the meeting on ${formatFutureDate(3)}.

Optional: Fill out the volunteer t-shirt form if interested before ${formatFutureDate(6)}.`,
    },
    {
      id: 'inbox-viva',
      subject: 'Software Engineering Practical & Viva Schedule',
      sender: 'Dept. Examination Cell',
      dateLabel: 'Today, 8:30 AM',
      tag: 'Academics',
      isUnread: true,
      body: `Dear Students,

All lab batches must complete the project documentation and prepare their presentation slides before ${formatFutureDate(4)}.

Mandatory: Bring your signed lab manual to the viva examination on ${formatFutureDate(6)}.`,
    },
    {
      id: 'inbox-bootcamp',
      subject: 'Cloud & DevOps Hands-On Bootcamp',
      sender: 'Developer Student Club',
      dateLabel: 'Today, 2:20 PM',
      tag: 'Events',
      isUnread: true,
      body: `Hello Everyone,

We are hosting a weekend Cloud & DevOps bootcamp on ${formatFutureDate(10)}.

Please register for the bootcamp and download the setup checklist before ${formatFutureDate(5)}.`,
    },
    {
      id: 'inbox-stipend-intern',
      subject: 'Frontend Engineering Internship — Stipend & Portfolio Round',
      sender: 'Campus Startup Hiring Desk',
      dateLabel: 'Yesterday',
      tag: 'Internships',
      isUnread: false,
      body: `Dear Candidates,

Interested students must apply with their GitHub portfolio and resume before ${formatFutureDate(5)}.

Shortlisted candidates will be contacted for technical interviews next week.`,
    },
    {
      id: 'inbox-dsa-contest',
      subject: 'Coding Club Weekly DSA Challenge',
      sender: 'Competitive Programming Society',
      dateLabel: '2 days ago',
      tag: 'Clubs',
      isUnread: false,
      body: `Hi Coders,

Please confirm your team registration for the coding club contest before ${formatFutureDate(2)}.

Optional: Revise graph traversal practice problems whenever possible.`,
    },
    {
      id: 'inbox-company-drive',
      subject: 'TechCorp Recruitment Drive — Online Assessment Link',
      sender: 'Placement Cell Notifications',
      dateLabel: 'Today, 4:10 PM',
      tag: 'Placements',
      isUnread: true,
      body: `Dear Eligible Students,

Urgent: Complete the TechCorp online aptitude assessment before ${formatFutureDate(1)}. Late submissions will not be accepted.

Please respond to the placement confirmation email by ${formatFutureDate(2)}.`,
    },
    {
      id: 'inbox-synopsis',
      subject: 'Final Year Capstone Synopsis Submission',
      sender: 'Project Review Committee',
      dateLabel: '3 days ago',
      tag: 'Academics',
      isUnread: false,
      body: `Dear Teams,

All project groups must submit their capstone synopsis PDF and schedule a mentor review slot before ${formatFutureDate(7)}.

Please ensure that all team member roll numbers are included.`,
    },
    {
      id: 'inbox-id-renewal',
      subject: 'Annual Student Campus ID Card Verification',
      sender: 'Student Affairs Desk',
      dateLabel: 'Today, 3:45 PM',
      tag: 'Others',
      isUnread: true,
      body: `Dear Students,

Please confirm your updated hostel address and bring your old ID card for annual renewal at the Student Affairs office before ${formatFutureDate(6)}.

Optional: Download the campus transit pass form if needed.`,
    },
  ];
}

const ROTATION_OFFSET_KEY = 'mailtask_inbox_offset_v1';
let memoryRotationOffset = 0;

/**
 * Return 5 distinct student emails that rotate every time the inbox opens or refreshes.
 */
export function getRotatingInboxEmails(count = 5) {
  const pool = buildInboxPool();
  const safeCount = Math.min(count, pool.length);

  let currentOffset = memoryRotationOffset;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const stored = Number(window.localStorage.getItem(ROTATION_OFFSET_KEY));
      if (Number.isFinite(stored) && stored >= 0) {
        currentOffset = stored;
      }
      const nextOffset = (currentOffset + safeCount) % pool.length;
      window.localStorage.setItem(ROTATION_OFFSET_KEY, String(nextOffset));
    }
  } catch {
    // Fallback to in-memory counter if storage is unavailable
  }
  memoryRotationOffset = (currentOffset + safeCount) % pool.length;

  const picked = [];
  for (let i = 0; i < safeCount; i += 1) {
    picked.push(pool[(currentOffset + i) % pool.length]);
  }
  return picked;
}
