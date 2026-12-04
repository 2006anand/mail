import { parseEmailStructure } from './emailParser.js';
import { extractDatesFromText } from './dateExtractor.js';
import { detectPriority } from './priorityDetector.js';
import { detectCategory } from './categoryDetector.js';

const ACTION_VERBS = [
  'submit',
  'complete',
  'register',
  'apply',
  'attend',
  'upload',
  'prepare',
  'participate',
  'pay',
  'confirm',
  'respond',
  'revise',
  'bring',
  'fill',
  'download',
  'present',
  'schedule',
];

const VERB_PATTERN = ACTION_VERBS.join('|');
const ACTION_VERB_RE = new RegExp(`\\b(${VERB_PATTERN})(?:s|ed|ing)?\\b`, 'i');

// Informational / passive announcement sentences that should NOT become tasks
const INFORMATIONAL_RE =
  /^(?:we\s+are\s+(?:organizing|hosting|conducting|pleased|happy|announcing|glad)|this\s+is\s+to\s+inform|please\s+note\s+that|note\s+that|shortlisted\s+candidates\s+will\s+be|late\s+submissions?\s+will\s+not\s+be\s+accepted|applications?\s+for\s+.+?\s+(?:are|is)\s+(?:now\s+)?open|the\s+library\s+will|classes\s+will\s+remain|results\s+will\s+be\s+(?:announced|declared)|for\s+more\s+(?:details|information)|thank\s+you\s+for)/i;

// Non-actionable follow-up modifiers (reinforce previous task rather than creating a new task)
const MODIFIER_ONLY_RE =
  /^(?:please\s+ensure\s+that\s+your\s+work\s+is\s+complete|late\s+submissions?\s+(?:will\s+)?not\s+(?:be\s+)?accepted|please\s+register\s+early|please\s+apply\s+early|no\s+extensions?\s+will\s+be\s+granted|please\s+keep\s+this\s+in\s+mind)\.?$/i;

const DEADLINE_TAIL_RE =
  /(?:^|\s+)(?:by|before|on\s+or\s+before|due(?:\s+(?:on|by))?|until|till|no\s+later\s+than|latest\s+by|is\s+on|on)\s+(?:\d{1,2}(?:st|nd|rd|th)?\s+[a-z]+(?:,?\s+\d{4})?|[a-z]+\s+\d{1,2}(?:st|nd|rd|th)?(?:,?\s+\d{4})?|\d{1,4}[\/\-]\d{1,2}[\/\-]\d{1,4}|today|tomorrow|tonight|next\s+\w+|this\s+\w+|in\s+\d+\s+(?:day|days|week|weeks)|the\s+deadline).*$/i;

const URL_RE = /https?:\/\/\S+/gi;

const TRAILING_PUNCT_RE = /[.!?,;:\s]+$/;

const SMALL_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'for', 'of', 'to', 'in', 'on', 'at', 'by', 'with', 'from',
]);

function toTitleCase(str) {
  if (!str) return '';
  const words = str.trim().split(/\s+/);
  return words
    .map((word, index) => {
      // Keep uppercase acronyms like DBMS, OS, AI, ML, SQL, UI, API, ACM
      if (/^[A-Z0-9]{2,}$/.test(word)) return word;
      const lower = word.toLowerCase();
      if (index > 0 && index < words.length - 1 && SMALL_WORDS.has(lower)) {
        return lower;
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(' ');
}

// Pull out the subject noun phrase from an announcement sentence
// (e.g. "The project review meeting will be conducted on 10 Dec" -> "project review meeting").
function extractContextSubject(sentence) {
  if (!sentence) return '';
  const cleaned = sentence.replace(DEADLINE_TAIL_RE, '').replace(TRAILING_PUNCT_RE, '').trim();

  const patterns = [
    /^we\s+are\s+(?:organizing|hosting|conducting|arranging)\s+(?:an?\s+|the\s+)?(.+)$/i,
    /^(?:the|an?)\s+(.+?)\s+(?:will\s+be|is\s+being|is\s+scheduled|is\s+going\s+to\s+be)\b/i,
    /^applications?\s+for\s+(?:the\s+)?(.+?)\s+(?:are|is)\b/i,
  ];

  for (const re of patterns) {
    const m = re.exec(cleaned);
    if (m && m[1]) {
      return m[1].replace(TRAILING_PUNCT_RE, '').trim();
    }
  }
  return '';
}

function cleanSubjectAsFallback(subject) {
  if (!subject) return '';
  return subject
    .replace(/^(?:(?:re|fwd|fw)\s*:\s*)+/i, '')
    .replace(/^\[[^\]]+\]\s*/g, '')
    .replace(/\b(?:final\s+reminder|reminder|urgent|important|update|notice)\b\s*[:\-—]?\s*/gi, '')
    .replace(/\s*[-—|:]\s*(?:due|deadline|last\s+date|final\s+reminder|applications?\s+open).*$/i, '')
    .replace(DEADLINE_TAIL_RE, '')
    .replace(TRAILING_PUNCT_RE, '')
    .trim();
}

/**
 * Clean up an extracted object phrase for a task title.
 */
function cleanObjectPhrase(phrase) {
  if (!phrase) return '';
  let out = phrase
    .trim()
    .replace(URL_RE, '')
    .replace(DEADLINE_TAIL_RE, '')
    .replace(/\b(?:is|are)\s+(?:\d{1,2}(?:st|nd|rd|th)?\s+[a-z]+|[a-z]+\s+\d{1,2}|\d{1,4}[\/\-]\d{1,2}[\/\-]\d{1,4}|today|tomorrow)\b.*$/i, '')
    .replace(/\b(?:using|via|through|at)\s+(?:the\s+)?(?:link|form|portal)\s+(?:below|above|here|attached)?\b/gi, '')
    .replace(/\b(?:early|immediately|urgently|asap|promptly|at\s+the\s+earliest)\b/gi, '')
    .replace(/^(?:for|to|about|regarding|at|via|through)\s+/i, '')
    .replace(/^(?:your|their|the|our|his|her|all|any|this|that)\s+/i, '')
    .replace(/\s+(?:at|on|by|in|via|through|for|to)\s*[.!?]*$/i, '')
    .replace(/\s+/g, ' ')
    .replace(TRAILING_PUNCT_RE, '')
    .trim();

  // Cap overly long titles cleanly at ~8 words if needed
  const words = out.split(/\s+/).filter(Boolean);
  if (words.length > 9) {
    out = words.slice(0, 9).join(' ');
  }
  return out;
}

/**
 * Split compound action clauses like:
 * "complete the DBMS assignment and upload it before the deadline"
 * into [{ verb: 'complete', object: 'DBMS assignment' }, { verb: 'upload', object: 'DBMS assignment' }]
 */
function extractActionClauses(sentence, contextSubject) {
  const results = [];

  // Strip leading actor/modal framing: "All students must...", "Last date to...", "Please..."
  const stripped = sentence
    .replace(/^(?:the\s+)?(?:last\s+date|deadline)\s+(?:to|for)\s+/i, '')
    .replace(
      /^(?:all\s+(?:students|participants|candidates|teams|members)|students|participants|candidates|teams|interested\s+(?:students|participants|candidates)|everyone|you)\s+(?:are\s+(?:required|requested|instructed|advised|encouraged)\s+to|must|should|have\s+to|need\s+to|will\s+need\s+to|can)\s+/i,
      ''
    )
    .replace(/^please\s+(?:ensure\s+(?:that\s+)?you\s+)?/i, '')
    .replace(/^make\s+sure\s+(?:to|you)\s+/i, '')
    .trim();

  // Check for compound "<verb1> <obj1> and <verb2> <obj2|it>"
  const compoundRe = new RegExp(
    `^(${VERB_PATTERN})\\b(.+?)\\s+and\\s+(${VERB_PATTERN})\\b(.*)$`,
    'i'
  );
  const compoundMatch = compoundRe.exec(stripped);

  if (compoundMatch) {
    const verb1 = compoundMatch[1].toLowerCase();
    const obj1 = cleanObjectPhrase(compoundMatch[2]);
    const verb2 = compoundMatch[3].toLowerCase();
    let obj2Raw = compoundMatch[4].trim();

    // If second clause uses anaphoric pronoun ("it", "the same", "them"), reuse obj1
    const isAnaphoric = /^(?:it|them|the\s+same|this|that)(?:\b|$)/i.test(
      obj2Raw.replace(DEADLINE_TAIL_RE, '').trim()
    );
    const obj2 = isAnaphoric ? obj1 : cleanObjectPhrase(obj2Raw) || obj1;

    if (obj1 || contextSubject) {
      results.push({ verb: verb1, object: obj1 || contextSubject });
    }
    if (obj2 || contextSubject) {
      results.push({ verb: verb2, object: obj2 || contextSubject });
    }
    return results;
  }

  // Single action extraction: find the main action verb and everything after it
  const singleRe = new RegExp(`\\b(${VERB_PATTERN})\\b(.*)$`, 'i');
  const singleMatch = singleRe.exec(stripped);
  if (!singleMatch) return [];

  const verb = singleMatch[1].toLowerCase();
  const tail = singleMatch[2] || '';

  // Handle "complete their registration" -> "Complete Registration" or combine with contextSubject
  let obj = cleanObjectPhrase(tail);

  // Guard against passive informational statements like "will be submitted by..." or "is completed"
  if (/^(?:is|are|was|were|be|been)\s+$/i.test(stripped.slice(0, singleMatch.index))) {
    return [];
  }

  if (
    (!obj || /^(?:it|them|this|that|there|here|early)$/i.test(obj)) &&
    contextSubject
  ) {
    obj = contextSubject;
  } else if (
    obj &&
    /^registration$/i.test(obj) &&
    contextSubject &&
    !obj.toLowerCase().includes(contextSubject.toLowerCase())
  ) {
    obj = `${contextSubject} registration`;
  }

  // If verb is "register" and object starts with "for ", cleanObjectPhrase already removed "for "
  if (!obj) return [];

  results.push({ verb, object: obj });
  return results;
}

function buildTaskTitle(verb, object) {
  const v = verb.charAt(0).toUpperCase() + verb.slice(1).toLowerCase();
  const objTitle = toTitleCase(object);
  if (!objTitle) return '';
  if (v.toLowerCase() === 'register' && !objTitle.toLowerCase().startsWith('for ')) {
    return `${v} for ${objTitle}`;
  }
  return `${v} ${objTitle}`;
}

function buildKeyPoints({ sentence, modifierContext, sourceSubject }) {
  const points = [];
  const mainPoint = sentence.trim();
  if (mainPoint) {
    points.push({ label: 'Requirement', text: mainPoint });
  }
  if (modifierContext && modifierContext.trim()) {
    points.push({ label: 'Important', text: modifierContext.trim() });
  }
  if (sourceSubject && sourceSubject.trim()) {
    points.push({ label: 'Email', text: sourceSubject.trim() });
  }
  return points;
}

export function extractTasksFromEmail({
  subject = '',
  sender = '',
  body = '',
  referenceDate = new Date(),
}) {
  if (!body || typeof body !== 'string' || !body.trim()) {
    return {
      tasks: [],
      warnings: [],
      detectedSubject: subject.trim(),
      detectedSender: sender.trim(),
    };
  }

  const { paragraphs, headerSubject, headerSender } = parseEmailStructure(body);
  const effectiveSubject = subject.trim() || headerSubject;
  const effectiveSender = sender.trim() || headerSender;
  const subjectFallbackTopic = cleanSubjectAsFallback(effectiveSubject);
  const subjectDates = effectiveSubject
    ? extractDatesFromText(effectiveSubject, referenceDate)
    : { bestDeadline: null };

  const warnings = [];
  const extracted = [];

  for (let pIdx = 0; pIdx < paragraphs.length; pIdx += 1) {
    const para = paragraphs[pIdx];
    const sentences = para.sentences;
    const paraDateInfo = extractDatesFromText(para.text, referenceDate);
    if (paraDateInfo.warning && !warnings.includes(paraDateInfo.warning)) {
      warnings.push(paraDateInfo.warning);
    }

    // Track context from previous paragraph if current paragraph is a short follow-up
    const prevPara = pIdx > 0 ? paragraphs[pIdx - 1] : null;
    let rollingSubject =
      (prevPara ? extractContextSubject(prevPara.text) : '') || subjectFallbackTopic;
    let rollingEventDate = null;

    for (let sIdx = 0; sIdx < sentences.length; sIdx += 1) {
      const sentence = sentences[sIdx];
      const nextSentence = sIdx + 1 < sentences.length ? sentences[sIdx + 1] : '';

      const sentenceSubject = extractContextSubject(sentence);
      const sentenceDates = extractDatesFromText(sentence, referenceDate);

      if (sentenceDates.warning && !warnings.includes(sentenceDates.warning)) {
        warnings.push(sentenceDates.warning);
      }

      // Skip follow-up modifiers (e.g. "Late submissions will not be accepted.", "Please register early.")
      if (MODIFIER_ONLY_RE.test(sentence.trim())) {
        // If the previous extracted task exists and this modifier has high priority signals, upgrade it!
        if (extracted.length > 0) {
          const prevTask = extracted[extracted.length - 1];
          const modPriority = detectPriority(sentence);
          if (modPriority === 'High') {
            prevTask.priority = 'High';
          }
          if (!prevTask.description.includes(sentence)) {
            prevTask.description = `${prevTask.description} ${sentence}`.trim();
          }
          if (
            prevTask.keyPoints &&
            !prevTask.keyPoints.some((kp) => kp.text === sentence)
          ) {
            prevTask.keyPoints.push({
              label: modPriority === 'High' ? 'Important' : 'Note',
              text: sentence,
            });
          }
        }
        continue;
      }

      // Skip purely informational announcements (e.g. "We are organizing...", "Shortlisted candidates will be contacted...")
      if (INFORMATIONAL_RE.test(sentence.trim())) {
        if (sentenceSubject) rollingSubject = sentenceSubject;
        if (sentenceDates.bestDeadline) rollingEventDate = sentenceDates.bestDeadline;
        if (
          extracted.length > 0 &&
          /shortlisted|interview|venue|room|link|portal/i.test(sentence)
        ) {
          const prevTask = extracted[extracted.length - 1];
          if (
            prevTask.keyPoints &&
            !prevTask.keyPoints.some((kp) => kp.text === sentence)
          ) {
            prevTask.keyPoints.push({ label: 'Info', text: sentence });
          }
        }
        continue;
      }

      // Check if sentence contains an actionable verb
      if (!ACTION_VERB_RE.test(sentence)) {
        if (sentenceSubject) rollingSubject = sentenceSubject;
        if (sentenceDates.bestDeadline) rollingEventDate = sentenceDates.bestDeadline;
        continue;
      }

      // Avoid treating passive past/future announcements ("was submitted", "will be conducted") as student tasks
      if (
        /\b(?:will\s+be|was|were|has\s+been|have\s+been)\s+(?:conducted|held|organized|submitted|completed|uploaded|announced|declared|sent)\b/i.test(
          sentence
        ) &&
        !/\bmust\b|\brequired\b|\bplease\b/i.test(sentence)
      ) {
        if (sentenceSubject) rollingSubject = sentenceSubject;
        if (sentenceDates.bestDeadline) rollingEventDate = sentenceDates.bestDeadline;
        continue;
      }

      const clauses = extractActionClauses(sentence, rollingSubject);
      if (clauses.length === 0) {
        continue;
      }

      // Determine deadline for this sentence:
      // 1. Sentence's own deadline (preferring deadline cue)
      // 2. Paragraph's deadline (if sentence has no date and next sentence isn't a separate task)
      // 3. Rolling event date ONLY if the verb is attend/participate/present (inheriting event date like "The project review meeting will be conducted on 10 Dec. All teams must attend.")
      let taskDeadline = sentenceDates.bestDeadline;
      if (!taskDeadline && paraDateInfo.bestDeadline && sentences.length <= 2) {
        taskDeadline = paraDateInfo.bestDeadline;
      }
      if (
        !taskDeadline &&
        rollingEventDate &&
        clauses.some((c) => ['attend', 'participate', 'present'].includes(c.verb))
      ) {
        taskDeadline = rollingEventDate;
      }
      if (!taskDeadline && subjectDates.bestDeadline) {
        taskDeadline = subjectDates.bestDeadline;
      }

      // Build context for priority & category detection (include next modifier sentence like "Late submissions will not be accepted.")
      const modifierContext =
        nextSentence && MODIFIER_ONLY_RE.test(nextSentence.trim())
          ? nextSentence
          : '';
      const priorityContext = `${modifierContext} ${para.text}`.trim();
      const categoryContext = `${effectiveSubject} ${para.text}`.trim();

      const priority = detectPriority(
        `${sentence} ${modifierContext}`,
        priorityContext
      );

      for (const clause of clauses) {
        const title = buildTaskTitle(clause.verb, clause.object);
        if (!title) continue;

        // Deduplicate identical titles within the same extraction
        const normalizedTitle = title.toLowerCase();
        if (extracted.some((t) => t.title.toLowerCase() === normalizedTitle)) {
          continue;
        }

        const category = detectCategory(
          `${title} ${sentence}`,
          categoryContext
        );

        extracted.push({
          tempId: `draft-${Date.now()}-${extracted.length + 1}-${Math.random()
            .toString(36)
            .slice(2, 6)}`,
          title,
          description: sentence,
          keyPoints: buildKeyPoints({
            sentence,
            modifierContext,
            sourceSubject: effectiveSubject,
          }),
          deadline: taskDeadline || null,
          priority,
          category,
          status: 'Pending',
          sourceSubject: effectiveSubject,
          dateWarning: sentenceDates.warning || null,
        });
      }
    }
  }

  return {
    tasks: extracted,
    warnings,
    detectedSubject: effectiveSubject,
    detectedSender: effectiveSender,
  };
}
