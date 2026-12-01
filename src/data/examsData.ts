export interface ExamQuestion {
  id: string;
  section: 'Speaking' | 'Listening' | 'Reading' | 'Writing' | 'Grammar' | 'Vocabulary';
  type: 'mcq' | 'writing' | 'audio_comprehension' | 'speaking_prompt';
  prompt: string;
  options?: string[];
  correctAnswer?: string | number;
  audioUrl?: string;
  readingPassage?: string;
  points: number;
}

export interface ExamDefinition {
  examId: string;
  mode: 'newbie' | 'student' | 'professional';
  type: 'course_test' | 'practical' | 'final_exam';
  title: string;
  description: string;
  passingScore: number;
  durationMinutes: number;
  totalQuestions: number;
  questions: ExamQuestion[];
}

export const EXAMS_CATALOG: Record<string, ExamDefinition> = {
  // ================= 1. ENGLISH NEWBIE FINAL EXAMINATION =================
  'newbie-final-exam': {
    examId: 'newbie-final-exam',
    mode: 'newbie',
    type: 'final_exam',
    title: 'English Newbie Final Certification Examination',
    description:
      'Official SYLLAVUE comprehensive certification exam covering all 4 core skills: Reading, Writing (mandatory), Listening, and Speaking, alongside foundational grammar and vocabulary.',
    passingScore: 75,
    durationMinutes: 45,
    totalQuestions: 10,
    questions: [
      // Section 1: Alphabet & Phonics (Reading)
      {
        id: 'nfe-q1',
        section: 'Reading',
        type: 'mcq',
        prompt: 'Identify the capital letter that matches the lowercase "m":',
        options: ['W', 'N', 'M', 'H'],
        correctAnswer: 2,
        points: 10,
      },
      // Section 2: Vocabulary
      {
        id: 'nfe-q2',
        section: 'Vocabulary',
        type: 'mcq',
        prompt: 'Which word belongs to the "Fruits" family?',
        options: ['Chair', 'Banana', 'Tiger', 'School'],
        correctAnswer: 1,
        points: 10,
      },
      // Section 3: Word Reading
      {
        id: 'nfe-q3',
        section: 'Reading',
        type: 'mcq',
        prompt: 'Read this CVC word: "C - A - T". What does it say?',
        options: ['Bat', 'Cat', 'Cup', 'Cut'],
        correctAnswer: 1,
        points: 10,
      },
      // Section 4: Basic Grammar
      {
        id: 'nfe-q4',
        section: 'Grammar',
        type: 'mcq',
        prompt: 'Choose the correct word to complete the sentence: "I ___ a student."',
        options: ['is', 'are', 'am', 'be'],
        correctAnswer: 2,
        points: 10,
      },
      // Section 5: Sentence Formation
      {
        id: 'nfe-q5',
        section: 'Grammar',
        type: 'mcq',
        prompt: 'Which sentence is written correctly with capital letter and period?',
        options: [
          'this is my book',
          'This is my book.',
          'this Is My book.',
          'This is My Book',
        ],
        correctAnswer: 1,
        points: 10,
      },
      // Section 6: Everyday Polite Expressions
      {
        id: 'nfe-q6',
        section: 'Listening',
        type: 'mcq',
        prompt: 'When someone gives you a gift, what polite phrase should you say?',
        options: ['"Sorry"', '"Thank you"', '"Goodbye"', '"Excuse me"'],
        correctAnswer: 1,
        points: 10,
      },
      // Section 7: Reading Comprehension
      {
        id: 'nfe-q7',
        section: 'Reading',
        type: 'mcq',
        readingPassage: 'Sam has a red bicycle. Every evening, he rides his bicycle in the park with his friend Leo.',
        prompt: 'Where does Sam ride his red bicycle?',
        options: ['At school', 'In the park', 'Inside his house', 'At the market'],
        correctAnswer: 1,
        points: 10,
      },
      // Section 8: MANDATORY WRITING ASSESSMENT (Sentence Writing)
      {
        id: 'nfe-q8',
        section: 'Writing',
        type: 'writing',
        prompt:
          'Mandatory Writing Assessment: Write 3 simple complete sentences introducing yourself (Your name, your city, and one thing you like). Example: "My name is Priya. I live in Chennai. I like reading books."',
        points: 15,
      },
      // Section 9: MANDATORY WRITING ASSESSMENT (Spelling & Picture-to-word)
      {
        id: 'nfe-q9',
        section: 'Writing',
        type: 'writing',
        prompt:
          'Spelling Test: Type the correct English spellings for: (1) An animal that barks (d _ _), (2) A hot drink (t _ _), (3) Opposite of cold (h _ t). Write them separated by commas.',
        points: 10,
      },
      // Section 10: Speaking Submission / Self-Intro Prompt
      {
        id: 'nfe-q10',
        section: 'Speaking',
        type: 'speaking_prompt',
        prompt:
          'Speaking Assessment: Speak or transcribe a 30-second English greeting and self-introduction aloud. Say: "Hello everyone, my name is [Name]. I am proud to complete English Newbie mode on SYLLAVUE!"',
        points: 15,
      },
    ],
  },

  // ================= 2. STUDENT FINAL EXAMINATION =================
  'student-final-exam': {
    examId: 'student-final-exam',
    mode: 'student',
    type: 'final_exam',
    title: 'Student English Communication & Placement Certification Examination',
    description:
      'Rigorous examination assessing academic writing, grammar mastery, listening comprehension, group discussion skills, and campus interview readiness.',
    passingScore: 75,
    durationMinutes: 60,
    totalQuestions: 10,
    questions: [
      {
        id: 'sfe-q1',
        section: 'Grammar',
        type: 'mcq',
        prompt: 'Identify the sentence in the correct passive voice: "The committee approved the new campus policy."',
        options: [
          'The new campus policy was approved by the committee.',
          'The committee was approving the new policy.',
          'The new policy has been approved committee.',
          'The committee approved by the policy.',
        ],
        correctAnswer: 0,
        points: 10,
      },
      {
        id: 'sfe-q2',
        section: 'Vocabulary',
        type: 'mcq',
        prompt: 'Choose the synonym for "METICULOUS" as used in project execution:',
        options: ['Careless', 'Diligent and precise', 'Extremely hasty', 'Uncertain'],
        correctAnswer: 1,
        points: 10,
      },
      {
        id: 'sfe-q3',
        section: 'Reading',
        type: 'mcq',
        readingPassage:
          'Artificial Intelligence in academic research enables rapid data synthesis and hypothesis testing. However, academic integrity demands transparent attribution, avoiding algorithmic bias, and verifying primary source citations rather than relying blindly on automated summaries.',
        prompt: 'According to the passage, what is an essential responsibility when using AI in research?',
        options: [
          'Trusting summaries without question',
          'Replacing all primary sources with chatbots',
          'Transparent attribution and independent source verification',
          'Banning internet usage in colleges',
        ],
        correctAnswer: 2,
        points: 10,
      },
      {
        id: 'sfe-q4',
        section: 'Speaking',
        type: 'mcq',
        prompt: 'In a campus Group Discussion (GD), what is the most diplomatic way to disagree with a loud peer?',
        options: [
          '"You have no idea what you are saying."',
          '"I acknowledge your point, but let us also examine the financial feasibility."',
          'Stay completely silent until time expires.',
          'Interrupt repeatedly until they sit down.',
        ],
        correctAnswer: 1,
        points: 10,
      },
      {
        id: 'sfe-q5',
        section: 'Listening',
        type: 'mcq',
        prompt: 'When an HR interviewer asks: "Where do you see yourself in three years?", what is the best strategy?',
        options: [
          '"I want your job."',
          '"I haven\'t thought about the future yet."',
          'Align your personal skill growth with the company\'s technical roadmap and responsibilities.',
          '"Traveling around the world without working."',
        ],
        correctAnswer: 2,
        points: 10,
      },
      {
        id: 'sfe-q6',
        section: 'Grammar',
        type: 'mcq',
        prompt: 'Select the correct sentence with proper subject-verb agreement:',
        options: [
          'Either the professor or the students is going to present.',
          'Neither the syllabus nor the exam guidelines were updated.',
          'Each of the team members have submitted the report.',
          'The group of researchers are arriving now.',
        ],
        correctAnswer: 1,
        points: 10,
      },
      {
        id: 'sfe-q7',
        section: 'Writing',
        type: 'writing',
        prompt:
          'Essay / Paragraph Writing (Mandatory): Write a structured 120-word paragraph answering: "Why is Effective Communication as Crucial as Technical Knowledge in Campus Placements?" Include a topic sentence, 2 concrete examples, and a concluding thought.',
        points: 20,
      },
      {
        id: 'sfe-q8',
        section: 'Writing',
        type: 'writing',
        prompt:
          'Professional Email Writing: Draft a polite 3-paragraph email to your college Placement Officer requesting a re-scheduling of a mock technical interview due to a semester exam overlap.',
        points: 10,
      },
      {
        id: 'sfe-q9',
        section: 'Speaking',
        type: 'speaking_prompt',
        prompt:
          'Placement Interview Simulation (Mandatory): Deliver a 60-second answer to the interview prompt: "Tell me about yourself, your major technical project, and why our company should hire you."',
        points: 15,
      },
      {
        id: 'sfe-q10',
        section: 'Speaking',
        type: 'speaking_prompt',
        prompt:
          'Presentation Pitch: Present a 45-second persuasive elevator pitch for an innovative campus initiative or app idea.',
        points: 15,
      },
    ],
  },

  // ================= 3. PROFESSIONAL FINAL EXAMINATION =================
  'pro-final-exam': {
    examId: 'pro-final-exam',
    mode: 'professional',
    type: 'final_exam',
    title: 'Professional English Communication & Leadership Certification Examination',
    description:
      'Executive-level evaluation measuring corporate correspondence, strategic negotiations, crisis communication, meeting facilitation, and boardroom presentation fluency.',
    passingScore: 75,
    durationMinutes: 60,
    totalQuestions: 10,
    questions: [
      {
        id: 'pfe-q1',
        section: 'Grammar',
        type: 'mcq',
        prompt: 'Which sentence best demonstrates executive diplomatic softening?',
        options: [
          'Your team failed to deliver on time.',
          'We noted a delay in milestone delivery; let us align on revised sprint bandwidth.',
          'Fix this right now or we cancel the contract.',
          'Nobody told me this was late.',
        ],
        correctAnswer: 1,
        points: 10,
      },
      {
        id: 'pfe-q2',
        section: 'Vocabulary',
        type: 'mcq',
        prompt: 'In contract negotiations, what does the term "BATNA" signify?',
        options: [
          'Basic Agreement To Not Arbitrate',
          'Best Alternative To a Negotiated Agreement',
          'Business Audit Tax Nominal Allocation',
          'Board Approved Transfer of Net Assets',
        ],
        correctAnswer: 1,
        points: 10,
      },
      {
        id: 'pfe-q3',
        section: 'Reading',
        type: 'mcq',
        readingPassage:
          'Cross-border corporate mergers frequently encounter friction not due to technical incompatibility, but due to asymmetric communication hierarchies. Low-context cultures expect explicit, written directives, whereas high-context organizations rely heavily on implicit relational cues and consensus building.',
        prompt: 'According to the analysis, what primarily causes friction in cross-border mergers?',
        options: [
          'Differences in accounting software',
          'Asymmetric cultural and communication hierarchies',
          'Lack of office buildings',
          'Different time zones only',
        ],
        correctAnswer: 1,
        points: 10,
      },
      {
        id: 'pfe-q4',
        section: 'Speaking',
        type: 'mcq',
        prompt: 'When chairing an executive meeting where two vice-presidents are talking over each other, what is the best facilitation response?',
        options: [
          'Mute both without warning',
          '"Colleagues, let us hear David\'s point on unit economics first, and then Sarah will address regulatory compliance."',
          'Leave the room',
          'Take one person\'s side emotionally',
        ],
        correctAnswer: 1,
        points: 10,
      },
      {
        id: 'pfe-q5',
        section: 'Listening',
        type: 'mcq',
        prompt: 'When a prospective enterprise client says: "Your proposal is intriguing, but we are currently re-evaluating our budget allocations", what is the subtext?',
        options: [
          'They will sign tomorrow morning.',
          'There is financial hesitation or lack of urgent prioritization; you need to demonstrate immediate ROI.',
          'They have unlimited funds.',
          'They want you to cease all communication.',
        ],
        correctAnswer: 1,
        points: 10,
      },
      {
        id: 'pfe-q6',
        section: 'Writing',
        type: 'mcq',
        prompt: 'Which email closing exhibits the most authoritative yet collaborative executive tone?',
        options: [
          'Thx bye,',
          'I look forward to our strategic alignment and driving this initiative forward.',
          'Respond ASAP or else.',
          'Hope you are ok,',
        ],
        correctAnswer: 1,
        points: 10,
      },
      {
        id: 'pfe-q7',
        section: 'Writing',
        type: 'writing',
        prompt:
          'Executive Crisis Memo (Mandatory): Write a 140-word executive communication to internal department heads addressing a 12-hour cloud infrastructure outage. Frame the root cause constructively, outline immediate remediation, and reassure stakeholders of data integrity and SLAs.',
        points: 20,
      },
      {
        id: 'pfe-q8',
        section: 'Writing',
        type: 'writing',
        prompt:
          'Client Scope Renegotiation: Draft a diplomatic email to a key client explaining why an added scope request requires an addendum and an additional $15,000 budget, without appearing uncooperative.',
        points: 10,
      },
      {
        id: 'pfe-q9',
        section: 'Speaking',
        type: 'speaking_prompt',
        prompt:
          'Executive Town Hall Address: Deliver or transcribe a 60-second speech rallying your global team behind a strategic pivot towards AI-driven customer experiences.',
        points: 15,
      },
      {
        id: 'pfe-q10',
        section: 'Speaking',
        type: 'speaking_prompt',
        prompt:
          'High-Stakes Client Negotiation: Deliver a 45-second counter-offer articulating value, maintaining relationship warmth, and protecting profit margins.',
        points: 15,
      },
    ],
  },
};

export function getExamById(examId: string): ExamDefinition | null {
  return EXAMS_CATALOG[examId] || null;
}
