export const PRIORITIES = ['High', 'Medium', 'Low'];

const HIGH_KEYWORDS = [
  'urgent',
  'mandatory',
  'compulsory',
  'immediately',
  'final deadline',
  'late submission not accepted',
  'late submissions not accepted',
  'late submissions will not be accepted',
  'late submission will not be accepted',
  'no late submission',
  'no late submissions',
  'critical',
  'asap',
  'strictly before',
  'strictly by',
  'non-negotiable',
  'must attend',
  'failing which',
  'disqualification',
];

const MEDIUM_KEYWORDS = [
  'important',
  'required',
  'recommended',
  'please complete',
  'please submit',
  'please register',
  'please upload',
  'please confirm',
  'please attend',
  'please fill',
  'please prepare',
  'must complete',
  'must submit',
  'should submit',
  'should complete',
  'need to submit',
  'need to complete',
];

const LOW_KEYWORDS = [
  'optional',
  'if interested',
  'whenever possible',
  'for your reference',
  'at your convenience',
  'not mandatory',
  'no obligation',
  'voluntary',
];

// Based strictly on wording/urgency, never on deadline proximity.
export function detectPriority(text, contextText = '') {
  const primary = (text || '').toLowerCase();
  const context = (contextText || '').toLowerCase();

  if (HIGH_KEYWORDS.some((kw) => primary.includes(kw))) return 'High';
  if (LOW_KEYWORDS.some((kw) => primary.includes(kw))) return 'Low';
  if (HIGH_KEYWORDS.some((kw) => context.includes(kw))) return 'High';
  if (MEDIUM_KEYWORDS.some((kw) => primary.includes(kw))) return 'Medium';
  if (LOW_KEYWORDS.some((kw) => context.includes(kw))) return 'Low';
  if (MEDIUM_KEYWORDS.some((kw) => context.includes(kw))) return 'Medium';

  return 'Medium';
}
