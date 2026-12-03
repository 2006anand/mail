export const CATEGORIES = [
  'Academics',
  'Placements',
  'Internships',
  'Events',
  'Clubs',
  'Others',
];

const CATEGORY_RULES = [
  {
    category: 'Internships',
    keywords: [
      { term: 'internship', weight: 4 },
      { term: 'internships', weight: 4 },
      { term: 'intern ', weight: 3 },
      { term: 'summer intern', weight: 4 },
      { term: 'winter intern', weight: 4 },
      { term: 'stipend', weight: 4 },
      { term: 'recruiter', weight: 2 },
      { term: 'resume', weight: 2 },
      { term: 'cv ', weight: 2 },
      { term: 'application', weight: 1 },
    ],
  },
  {
    category: 'Placements',
    keywords: [
      { term: 'placement', weight: 4 },
      { term: 'placements', weight: 4 },
      { term: 'campus drive', weight: 4 },
      { term: 'recruitment drive', weight: 4 },
      { term: 'interview', weight: 3 },
      { term: 'interviews', weight: 3 },
      { term: 'recruitment', weight: 3 },
      { term: 'company', weight: 2 },
      { term: 'job', weight: 2 },
      { term: 'ctc', weight: 3 },
      { term: 'offer letter', weight: 3 },
      { term: 'shortlisted', weight: 2 },
    ],
  },
  {
    category: 'Academics',
    keywords: [
      { term: 'assignment', weight: 4 },
      { term: 'assignments', weight: 4 },
      { term: 'examination', weight: 4 },
      { term: 'exam', weight: 3 },
      { term: 'midterm', weight: 4 },
      { term: 'endterm', weight: 4 },
      { term: 'practical', weight: 3 },
      { term: 'lab', weight: 3 },
      { term: 'quiz', weight: 4 },
      { term: 'viva', weight: 4 },
      { term: 'project submission', weight: 4 },
      { term: 'project review', weight: 4 },
      { term: 'academic', weight: 3 },
      { term: 'syllabus', weight: 3 },
      { term: 'coursework', weight: 3 },
      { term: 'homework', weight: 3 },
      { term: 'thesis', weight: 3 },
      { term: 'dissertation', weight: 3 },
      { term: 'semester', weight: 2 },
      { term: 'dbms', weight: 2 },
      { term: 'lecture', weight: 2 },
      { term: 'professor', weight: 2 },
      { term: 'faculty', weight: 2 },
    ],
  },
  {
    category: 'Events',
    keywords: [
      { term: 'workshop', weight: 4 },
      { term: 'hackathon', weight: 4 },
      { term: 'webinar', weight: 4 },
      { term: 'conference', weight: 4 },
      { term: 'competition', weight: 3 },
      { term: 'seminar', weight: 3 },
      { term: 'symposium', weight: 3 },
      { term: 'tech fest', weight: 3 },
      { term: 'registration', weight: 1 },
      { term: 'register', weight: 1 },
    ],
  },
  {
    category: 'Clubs',
    keywords: [
      { term: 'club', weight: 4 },
      { term: 'society', weight: 3 },
      { term: 'chapter', weight: 3 },
      { term: 'volunteer', weight: 3 },
      { term: 'volunteers', weight: 3 },
      { term: 'event coordination', weight: 4 },
      { term: 'coordinator', weight: 2 },
      { term: 'meeting', weight: 2 },
      { term: 'recruitment', weight: 2 },
      { term: 'audition', weight: 3 },
      { term: 'committee', weight: 2 },
    ],
  },
];

export function detectCategory(text, contextText = '') {
  const primary = ` ${(text || '').toLowerCase()} `;
  const context = ` ${(contextText || '').toLowerCase()} `;

  let bestCategory = 'Others';
  let bestScore = 0;

  for (const rule of CATEGORY_RULES) {
    let score = 0;
    for (const { term, weight } of rule.keywords) {
      if (primary.includes(term)) {
        score += weight * 2;
      } else if (context.includes(term)) {
        score += weight * 0.5;
      }
    }

    if (score > bestScore && score >= 2) {
      bestScore = score;
      bestCategory = rule.category;
    }
  }

  return bestCategory;
}
