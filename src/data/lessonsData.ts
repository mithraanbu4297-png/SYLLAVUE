export interface StageLearnData {
  videoUrl?: string;
  audioUrl?: string;
  textExplanation: string;
  examples: Array<{ english: string; explanation: string; nativeTranslation?: Record<string, string> }>;
  vocabulary: Array<{ word: string; phonetic: string; meaning: string; nativeMeanings?: Record<string, string> }>;
}

export interface StageUnderstandData {
  coreConcept: string;
  realLifeScenarios: Array<{ context: string; dialogue: string; explanation: string }>;
  quickChecks: Array<{ question: string; options: string[]; correctIndex: number; explanation: string }>;
}

export interface StagePracticeData {
  mcqs: Array<{ question: string; options: string[]; correctIndex: number; hint?: string }>;
  fillInBlanks: Array<{ sentenceWithBlank: string; answer: string; options: string[] }>;
  matchingPairs: Array<{ left: string; right: string }>;
  sentenceFormation: Array<{ jumbledWords: string[]; correctSentence: string }>;
}

export interface StageApplyData {
  taskType: 'speaking' | 'writing' | 'listening' | 'reading' | 'real_life';
  instructions: string;
  prompt: string;
  sampleResponse: string;
  hints: string[];
}

export interface StageAiFeedbackData {
  rubric: string[];
  guidingQuestions: string[];
}

export interface StageTestData {
  passingScorePercentage: number;
  questions: Array<{
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    skill: 'Speaking' | 'Listening' | 'Reading' | 'Writing' | 'Grammar' | 'Vocabulary';
  }>;
}

export interface LessonContent {
  lessonId: string;
  courseId: string;
  orderIndex: number;
  title: string;
  description: string;
  mode: 'newbie' | 'student' | 'professional';
  learnStage: StageLearnData;
  understandStage: StageUnderstandData;
  practiceStage: StagePracticeData;
  applyStage: StageApplyData;
  aiFeedbackStage: StageAiFeedbackData;
  testStage: StageTestData;
}

export const SAMPLE_LESSONS: Record<string, LessonContent> = {
  // NEWBIE LESSON: Alphabet & Phonics
  'newbie-c01-l01': {
    lessonId: 'newbie-c01-l01',
    courseId: 'newbie-c01',
    orderIndex: 1,
    title: 'Lesson 1: The Magic of Letters A to M',
    description: 'Learn letter shapes, sounds, uppercase (capital), and lowercase (small) from A to M.',
    mode: 'newbie',
    learnStage: {
      textExplanation:
        'The English alphabet has 26 letters. Every letter has two shapes: Uppercase (Capital) like "A" and Lowercase (Small) like "a". Let us learn the first 13 letters!',
      examples: [
        {
          english: 'A is for Apple (A - a)',
          explanation: 'Uppercase "A" has three straight lines like a tent. Lowercase "a" has a round belly and a tail.',
          nativeTranslation: { tamil: 'A என்பது ஆப்பிள்', hindi: 'A से सेब' },
        },
        {
          english: 'B is for Ball (B - b)',
          explanation: 'Uppercase "B" has a straight back and two curved loops.',
          nativeTranslation: { tamil: 'B என்பது பந்து', hindi: 'B से गेंद' },
        },
        {
          english: 'C is for Cat (C - c)',
          explanation: 'Uppercase "C" and lowercase "c" look like a half circle.',
          nativeTranslation: { tamil: 'C என்பது பூனை', hindi: 'C से बिल्ली' },
        },
      ],
      vocabulary: [
        { word: 'Apple', phonetic: '/ˈæp.əl/', meaning: 'A round fruit with red or green skin', nativeMeanings: { tamil: 'ஆப்பிள்', hindi: 'सेब' } },
        { word: 'Ball', phonetic: '/bɔːl/', meaning: 'A spherical object used in games', nativeMeanings: { tamil: 'பந்து', hindi: 'गेंद' } },
        { word: 'Cat', phonetic: '/kæt/', meaning: 'A small furry pet animal', nativeMeanings: { tamil: 'பூனை', hindi: 'बिल्ली' } },
      ],
    },
    understandStage: {
      coreConcept:
        'We use UPPERCASE letters at the start of a sentence or for names of people and places. We use lowercase letters for the rest of the words.',
      realLifeScenarios: [
        {
          context: 'Writing your name',
          dialogue: '"Ravi" starts with capital R, followed by small a, v, i.',
          explanation: 'Names always start with an uppercase letter.',
        },
      ],
      quickChecks: [
        {
          question: 'Which of the following is an UPPERCASE letter?',
          options: ['b', 'd', 'G', 'm'],
          correctIndex: 2,
          explanation: '"G" is in uppercase (capital), while b, d, and m are lowercase.',
        },
      ],
    },
    practiceStage: {
      mcqs: [
        {
          question: 'Which small letter matches the capital letter "E"?',
          options: ['c', 'e', 'f', 'a'],
          correctIndex: 1,
          hint: 'Look for the circular loop with a middle horizontal line.',
        },
        {
          question: 'What is the first letter of the English Alphabet?',
          options: ['B', 'Z', 'A', 'M'],
          correctIndex: 2,
          hint: 'It is the very first letter.',
        },
      ],
      fillInBlanks: [
        {
          sentenceWithBlank: 'A, B, C, ___, E',
          answer: 'D',
          options: ['D', 'F', 'G', 'H'],
        },
      ],
      matchingPairs: [
        { left: 'Capital A', right: 'Small a' },
        { left: 'Capital B', right: 'Small b' },
        { left: 'Capital M', right: 'Small m' },
      ],
      sentenceFormation: [
        {
          jumbledWords: ['is', 'This', 'apple', 'an'],
          correctSentence: 'This is an apple',
        },
      ],
    },
    applyStage: {
      taskType: 'writing',
      instructions: 'Write the first 5 letters of the alphabet in both Capital and Small formats: "A a, B b, C c, D d, E e".',
      prompt: 'Type or write: A a, B b, C c, D d, E e',
      sampleResponse: 'A a, B b, C c, D d, E e',
      hints: ['Remember to put a space between each pair.', 'Capital letter first, then space, then small letter.'],
    },
    aiFeedbackStage: {
      rubric: ['Letter accuracy', 'Pairing capital and small forms', 'Spacing and punctuation'],
      guidingQuestions: ['Did you write all five letters?', 'Are uppercase and lowercase correctly distinguished?'],
    },
    testStage: {
      passingScorePercentage: 70,
      questions: [
        {
          id: 'q1',
          question: 'Which letter comes immediately after "H"?',
          options: ['G', 'I', 'J', 'K'],
          correctIndex: 1,
          explanation: 'In the alphabet: F, G, H, I, J.',
          skill: 'Reading',
        },
        {
          id: 'q2',
          question: 'Identify the word that starts with letter "C":',
          options: ['Dog', 'Apple', 'Cat', 'Ball'],
          correctIndex: 2,
          explanation: '"Cat" begins with letter C.',
          skill: 'Vocabulary',
        },
        {
          id: 'q3',
          question: 'Which letter is lowercase?',
          options: ['M', 'K', 'd', 'B'],
          correctIndex: 2,
          explanation: '"d" is lowercase.',
          skill: 'Writing',
        },
      ],
    },
  },

  // STUDENT LESSON: Group Discussion Skills
  'student-c12-l01': {
    lessonId: 'student-c12-l01',
    courseId: 'student-c12',
    orderIndex: 1,
    title: 'Lesson 1: Initiating and Entering a Group Discussion',
    description: 'Master the high-impact art of initiating a GD and politely entering ongoing debates.',
    mode: 'student',
    learnStage: {
      textExplanation:
        'Initiating a Group Discussion (GD) demonstrates leadership, confidence, and clarity. However, initiating without proper context or facts can backfire. You must frame the topic, define key boundaries, and invite fellow candidates.',
      examples: [
        {
          english: '"Good morning friends, today we have gathered to discuss whether AI will eliminate jobs or create new opportunities..."',
          explanation: 'Clear greeting, objective statement, and framing both sides of the argument.',
        },
        {
          english: '"I would like to add a crucial dimension to what Priya just mentioned regarding remote work productivity..."',
          explanation: 'Seamless transition acknowledging the previous speaker before introducing a fresh point.',
        },
      ],
      vocabulary: [
        { word: 'Initiation', phonetic: '/ɪˌnɪʃ.iˈeɪ.ʃən/', meaning: 'The action of beginning or introducing something' },
        { word: 'Consensus', phonetic: '/kənˈsen.səs/', meaning: 'A general agreement among members of a group' },
        { word: 'Interjection', phonetic: '/ˌɪn.təˈdʒek.ʃən/', meaning: 'Politely entering a conversation' },
      ],
    },
    understandStage: {
      coreConcept:
        'Never interrupt aggressively. Use bridges: "Pardon me, may I add to that?", "I see your perspective, however...", "Building upon that point..."',
      realLifeScenarios: [
        {
          context: 'Campus Placement Round with 8 candidates',
          dialogue: 'Candidate 1: "I believe technology is harmful." Candidate 2: "I agree with your concern, but let us also consider healthcare innovations."',
          explanation: 'Candidate 2 shows constructive agreement while widening the scope.',
        },
      ],
      quickChecks: [
        {
          question: 'What is the best way to enter an ongoing discussion?',
          options: [
            'Shout louder than the other candidate',
            'Wait for a momentary pause and say "May I add a quick point here?"',
            'Bang the table to get attention',
            'Stay silent throughout',
          ],
          correctIndex: 1,
          explanation: 'Polite assertion during a micro-pause shows respect and composure.',
        },
      ],
    },
    practiceStage: {
      mcqs: [
        {
          question: 'Which phrase is most effective for polite disagreement in a GD?',
          options: [
            '"You are completely wrong."',
            '"I respect your viewpoint, but I would like to offer an alternative angle."',
            '"That makes no sense."',
            '"Let me talk instead of you."',
          ],
          correctIndex: 1,
          hint: 'Respect the person while questioning the logic.',
        },
      ],
      fillInBlanks: [
        {
          sentenceWithBlank: 'I would like to ___ upon what Rahul just stated.',
          answer: 'build',
          options: ['build', 'destroy', 'disregard', 'break'],
        },
      ],
      matchingPairs: [
        { left: 'Initiating GD', right: 'Define scope & invite peers' },
        { left: 'Polite Disagreement', right: '"I beg to differ slightly"' },
        { left: 'Summarizing GD', right: 'Synthesize opposing viewpoints' },
      ],
      sentenceFormation: [
        {
          jumbledWords: ['May', 'add', 'a', 'perspective', 'different', 'I', '?'],
          correctSentence: 'May I add a different perspective ?',
        },
      ],
    },
    applyStage: {
      taskType: 'speaking',
      instructions: 'Record or draft a 45-second initiation for the GD topic: "Should College Attendance be Mandatory?"',
      prompt: 'Draft an opening statement introducing both sides of mandatory attendance and inviting opinions.',
      sampleResponse:
        'Good morning everyone. Today we are discussing whether college attendance should remain mandatory. On one hand, mandatory attendance ensures disciplined learning; on the other hand, autonomous learning allows students to pursue self-directed skill building. I invite everyone to share their views.',
      hints: ['Greet the group', 'Define the core debate', 'Invite peers politely'],
    },
    aiFeedbackStage: {
      rubric: ['Tone & Politeness', 'Structural Balance', 'Grammatical Precision'],
      guidingQuestions: ['Did you avoid taking a rigid one-sided stance too early?', 'Is your language welcoming?'],
    },
    testStage: {
      passingScorePercentage: 75,
      questions: [
        {
          id: 'gd-q1',
          question: 'What should you do if two participants are shouting at each other during a GD?',
          options: [
            'Join the louder person',
            'Remain silent until the end',
            'Calmly interject: "Friends, let us maintain decorum so everyone can contribute."',
            'Complain to the moderator immediately',
          ],
          correctIndex: 2,
          explanation: 'De-escalating friction showcases natural leadership qualities.',
          skill: 'Speaking',
        },
        {
          id: 'gd-q2',
          question: 'What is the goal of summarizing a Group Discussion?',
          options: [
            'Declare your own opinion as the winner',
            'Capture the consensus and highlight key divergent views fairly',
            'Repeat the entire transcript verbatim',
            'Exclude points you disagreed with',
          ],
          correctIndex: 1,
          explanation: 'A summary is a balanced synthesis of the entire team’s dialogue.',
          skill: 'Listening',
        },
      ],
    },
  },

  // PROFESSIONAL LESSON: Email Writing & Diplomatic Negotiation
  'pro-c11-l01': {
    lessonId: 'pro-c11-l01',
    courseId: 'pro-c11',
    orderIndex: 1,
    title: 'Lesson 1: High-Impact Executive Subject Lines & Diplomacy',
    description: 'Craft emails that command attention, avoid passive-aggressive traps, and motivate quick action.',
    mode: 'professional',
    learnStage: {
      textExplanation:
        'In corporate environments, busy executives receive 120+ emails daily. Your subject line must communicate urgency, action needed, and project identifier. Avoid vague titles like "Quick question" or "Update". Instead, use [Action Required], [Decision Needed], or [FYI].',
      examples: [
        {
          english: 'Subject: [Decision Needed] Q3 Client Onboarding Timeline by 3 PM Today',
          explanation: 'Clear tag, specific context, and hard deadline.',
        },
        {
          english: '"Thank you for following up. We are reviewing the deliverables against the agreed SLA..."',
          explanation: 'Professional, assertive, and constructive.',
        },
      ],
      vocabulary: [
        { word: 'Deliverable', phonetic: '/dɪˈlɪv.ər.ə.bəl/', meaning: 'A tangible product or service to be provided' },
        { word: 'Bandwidth', phonetic: '/ˈbænd.wɪtθ/', meaning: 'The capacity or time needed to handle work' },
        { word: 'Escalation', phonetic: '/ˌes.kəˈleɪ.ʃən/', meaning: 'Raising an issue to higher management' },
      ],
    },
    understandStage: {
      coreConcept:
        'Never write while angry. Reframe apologies into gratitude: instead of "Sorry for the delay", write "Thank you for your patience". Instead of "You forgot the attachment", write "Could you please re-share the attachment?"',
      realLifeScenarios: [
        {
          context: 'Pushing back on an unrealistic client deadline',
          dialogue: '"To ensure we deliver the highest quality standards, we recommend releasing Phase 1 on Friday, followed by Phase 2 on Tuesday."',
          explanation: 'Focuses on quality and structured trade-offs rather than flat refusal.',
        },
      ],
      quickChecks: [
        {
          question: 'Which is the best alternative to "Sorry for being late"?',
          options: [
            '"I had too much traffic."',
            '"Thank you for your patience; let us dive straight into the agenda."',
            '"It was not my fault."',
            '"Whatever, I am here now."',
          ],
          correctIndex: 1,
          explanation: 'Gratitude frames you as appreciative and respects their time.',
        },
      ],
    },
    practiceStage: {
      mcqs: [
        {
          question: 'Which subject line has the highest professional efficacy?',
          options: [
            '"Hey check this out"',
            '"Important"',
            '"[Action Required] Sign-off on Security Audit by Nov 25"',
            '"Meeting updates"',
          ],
          correctIndex: 2,
          hint: 'Look for the action tag, project context, and due date.',
        },
      ],
      fillInBlanks: [
        {
          sentenceWithBlank: 'Please let me know if you have the ___ to take on this sprint.',
          answer: 'bandwidth',
          options: ['bandwidth', 'headphone', 'loudspeaker', 'volume'],
        },
      ],
      matchingPairs: [
        { left: 'Sorry for delay', right: 'Thank you for your patience' },
        { left: 'Do this now', right: 'Could you prioritize this request?' },
        { left: 'I don’t know', right: 'I will verify and update you by EOD' },
      ],
      sentenceFormation: [
        {
          jumbledWords: ['review', 'Could', 'attached', 'you', 'the', 'proposal', '?'],
          correctSentence: 'Could you review the attached proposal ?',
        },
      ],
    },
    applyStage: {
      taskType: 'writing',
      instructions: 'Write a 3-paragraph diplomatic email notifying a project sponsor that a feature is delayed by 2 days due to QA testing.',
      prompt: 'Draft an email explaining the 2-day shift with positive framing prioritizing client security/quality.',
      sampleResponse:
        'Dear Mr. Sharma,\n\nI hope this email finds you well.\n\nTo ensure our platform meets rigorous enterprise security standards, our QA team is conducting an additional 48-hour validation cycle. Consequently, our deployment is now scheduled for Thursday morning at 9:00 AM.\n\nThank you for your continuous support as we prioritize high reliability for your users.\n\nWarm regards,\nAlex',
      hints: ['Acknowledge schedule change early', 'State the positive reason (quality/security)', 'Provide exact revised timeline'],
    },
    aiFeedbackStage: {
      rubric: ['Professional tone', 'Clarity of timeline', 'Confidence without defensive blaming'],
      guidingQuestions: ['Did you highlight customer value rather than internal struggle?'],
    },
    testStage: {
      passingScorePercentage: 75,
      questions: [
        {
          id: 'email-q1',
          question: 'What does "EOD" stand for in business communication?',
          options: ['End of Discussion', 'End of Day', 'Every Other Day', 'Early On Deadline'],
          correctIndex: 1,
          explanation: 'EOD commonly means End of Day (usually 5:00 PM or 6:00 PM).',
          skill: 'Vocabulary',
        },
        {
          id: 'email-q2',
          question: 'When is it appropriate to use "BCC" (Blind Carbon Copy)?',
          options: [
            'To secretly spy on coworkers',
            'When emailing large groups to protect recipient privacy',
            'On every single email you write',
            'Never',
          ],
          correctIndex: 1,
          explanation: 'BCC keeps individual email addresses private when sending to large distributions.',
          skill: 'Writing',
        },
      ],
    },
  },
};

/**
 * Helper to dynamically generate a complete 6-stage lesson for any of the 50 courses
 */
export function getLessonContent(courseId: string, lessonId: string): LessonContent {
  if (SAMPLE_LESSONS[lessonId]) {
    return SAMPLE_LESSONS[lessonId];
  }

  const isNewbie = courseId.startsWith('newbie');
  const isStudent = courseId.startsWith('student');
  const mode = isNewbie ? 'newbie' : isStudent ? 'student' : 'professional';

  return {
    lessonId,
    courseId,
    orderIndex: 1,
    title: `Comprehensive Mastery - ${courseId.toUpperCase()}`,
    description: `Structured 6-Stage learning module covering essential communication and practical application.`,
    mode,
    learnStage: {
      textExplanation: `Welcome to this focused learning module! In this lesson, we break down essential concepts with clarity, practical examples, and guided explanations.`,
      examples: [
        {
          english: isNewbie
            ? 'Hello, I want to learn English step by step.'
            : isStudent
            ? 'Effective communication is the cornerstone of academic and professional advancement.'
            : 'Strategic alignment across cross-functional stakeholders drives operational excellence.',
          explanation: 'Observe how the sentence is framed with clarity and correct punctuation.',
        },
      ],
      vocabulary: [
        {
          word: isNewbie ? 'Learn' : isStudent ? 'Persuasive' : 'Synergy',
          phonetic: isNewbie ? '/lɜːn/' : isStudent ? '/pəˈsweɪ.sɪv/' : '/ˈsɪn.ə.dʒi/',
          meaning: isNewbie
            ? 'To gain knowledge or skill'
            : isStudent
            ? 'Good at convincing someone to do or believe something'
            : 'Combined power of working together',
        },
      ],
    },
    understandStage: {
      coreConcept:
        'Always practice the 4 core pillars: Speak with rhythm, listen actively, read every day, and write down your thoughts.',
      realLifeScenarios: [
        {
          context: 'Real-world application',
          dialogue: '"Could you please clarify this concept?" - "Certainly, here is an everyday example..."',
          explanation: 'Polite questioning unlocks deeper comprehension.',
        },
      ],
      quickChecks: [
        {
          question: 'What is the most effective way to retain new vocabulary?',
          options: [
            'Only memorize it once',
            'Use it in a written and spoken sentence within 24 hours',
            'Ignore it completely',
            'Translate every single word literally',
          ],
          correctIndex: 1,
          explanation: 'Immediate contextual usage embeds vocabulary into long-term memory.',
        },
      ],
    },
    practiceStage: {
      mcqs: [
        {
          question: 'Choose the most grammatically correct sentence:',
          options: [
            'She go to the library yesterday.',
            'She went to the library yesterday.',
            'She will went to the library yesterday.',
            'She going library yesterday.',
          ],
          correctIndex: 1,
          hint: 'Past tense of "go" is "went".',
        },
      ],
      fillInBlanks: [
        {
          sentenceWithBlank: 'Consistency is the ___ to mastering English fluency.',
          answer: 'key',
          options: ['key', 'door', 'lock', 'wall'],
        },
      ],
      matchingPairs: [
        { left: 'Speaking', right: 'Vocal projection and clarity' },
        { left: 'Listening', right: 'Auditory focus and context' },
        { left: 'Writing', right: 'Structural syntax and punctuation' },
      ],
      sentenceFormation: [
        {
          jumbledWords: ['practice', 'makes', 'Daily', 'progress'],
          correctSentence: 'Daily practice makes progress',
        },
      ],
    },
    applyStage: {
      taskType: 'writing',
      instructions: 'Formulate 2-3 original sentences reflecting what you learned in this module.',
      prompt: 'Write your thoughts on how regular communication practice helps your goals.',
      sampleResponse:
        'Daily practice allows me to express my thoughts without hesitation. I can communicate more clearly with peers and feel confident in English.',
      hints: ['Use simple, accurate sentences.', 'Pay attention to capitalization and periods.'],
    },
    aiFeedbackStage: {
      rubric: ['Grammatical correctness', 'Clarity of thought', 'Appropriate vocabulary'],
      guidingQuestions: ['Did you review your spelling before submitting?'],
    },
    testStage: {
      passingScorePercentage: 70,
      questions: [
        {
          id: 'tq1',
          question: 'Which of the following is an active communication skill?',
          options: ['Speaking', 'Sleeping', 'Ignoring', 'Guessing'],
          correctIndex: 0,
          explanation: 'Speaking actively produces verbal communication.',
          skill: 'Speaking',
        },
        {
          id: 'tq2',
          question: 'When writing a formal sentence, what must always be capitalized?',
          options: [
            'The first letter of the sentence and proper nouns',
            'Every single word',
            'Only verbs',
            'No letters',
          ],
          correctIndex: 0,
          explanation: 'Standard English rules require capitalizing sentence beginnings and proper nouns.',
          skill: 'Writing',
        },
      ],
    },
  };
}
