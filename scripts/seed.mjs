/**
 * SYLLAVUE Database Seeder Script
 * Connects to the MongoDB instance in MONGODB_URI and seeds:
 * - 50 Courses (15 Newbie, 15 Student, 20 Professional)
 * - Official Final Examinations & Quizzes
 * - Rich Multilingual Vocabulary
 * - Administrator and Demo User Accounts
 */

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Connection string comes from the environment only (Next.js loads .env.local
// for the app, but this script is plain Node, so export it or pass it inline):
//   MONGODB_URI=... npm run seed
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/syllavue';

// Schema Definitions for Direct Seeding
const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['learner', 'admin'], default: 'learner' },
    knownLanguage: { type: String, default: 'tamil' },
    selectedMode: { type: String, default: null },
    completedModes: { type: [String], default: [] },
    unlockedModes: { type: [String], default: [] },
    xp: { type: Number, default: 0 },
    currentStreak: { type: Number, default: 1 },
    badges: { type: [String], default: ['welcome_learner'] },
  },
  { timestamps: true }
);

const CourseSchema = new mongoose.Schema(
  {
    courseId: { type: String, required: true, unique: true, index: true },
    mode: { type: String, required: true, enum: ['newbie', 'student', 'professional'], index: true },
    orderIndex: { type: Number, required: true },
    title: { type: String, required: true },
    tagline: { type: String, required: true },
    description: { type: String, required: true },
    iconName: { type: String, default: 'BookOpen' },
    category: { type: String, required: true },
    difficulty: { type: String, default: 'Beginner' },
    durationHours: { type: Number, default: 2 },
    lessonsCount: { type: Number, default: 3 },
    topics: { type: [String], default: [] },
    skillsTaught: { type: [String], default: ['Speaking', 'Listening', 'Reading', 'Writing'] },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const ExamSchema = new mongoose.Schema(
  {
    examId: { type: String, required: true, unique: true, index: true },
    mode: { type: String, required: true, index: true },
    type: { type: String, enum: ['course_test', 'practical', 'final_exam'], required: true },
    courseId: { type: String },
    title: { type: String, required: true },
    description: { type: String, required: true },
    passingScore: { type: Number, default: 75 },
    durationMinutes: { type: Number, default: 45 },
    questions: { type: mongoose.Schema.Types.Mixed, default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const VocabularySchema = new mongoose.Schema(
  {
    wordId: { type: String, required: true, unique: true, index: true },
    word: { type: String, required: true, index: true },
    phonetic: { type: String, default: '' },
    partOfSpeech: { type: String, default: 'noun' },
    mode: { type: String, required: true, index: true },
    definition: { type: String, required: true },
    exampleSentence: { type: String, required: true },
    nativeTranslations: { type: mongoose.Schema.Types.Mixed, default: {} },
    synonyms: { type: [String], default: [] },
    antonyms: { type: [String], default: [] },
    quizQuestion: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model('User', UserSchema);
const Course = mongoose.models.Course || mongoose.model('Course', CourseSchema);
const Exam = mongoose.models.Exam || mongoose.model('Exam', ExamSchema);
const Vocabulary = mongoose.models.Vocabulary || mongoose.model('Vocabulary', VocabularySchema);

// 50 Courses Data
const COURSES = [
  // 15 Newbie
  { courseId: 'newbie-c01', mode: 'newbie', orderIndex: 1, title: 'Course 1: Alphabet Learning', tagline: 'Master A to Z letter shapes, sounds, uppercase and lowercase.', description: 'Start from zero! Learn all 26 letters with uppercase, lowercase, recognition, audio and handwriting.', iconName: 'Sparkles', category: 'Alphabet & Phonics', difficulty: 'Beginner', durationHours: 2, lessonsCount: 3, topics: ['A-Z Uppercase', 'a-z Lowercase', 'Letter Sounds', 'Alphabet Audio', 'Tracing'], skillsTaught: ['Reading', 'Writing', 'Listening', 'Speaking'] },
  { courseId: 'newbie-c02', mode: 'newbie', orderIndex: 2, title: 'Course 2: Phonics and Basic Sounds', tagline: 'Understand English vowels, consonants, and sound blending.', description: 'Vowels, consonants, letter sounds, sound combinations, pronunciation, listen and repeat.', iconName: 'Volume2', category: 'Alphabet & Phonics', difficulty: 'Beginner', durationHours: 2, lessonsCount: 3, topics: ['Vowel Sounds', 'Consonants', 'Letter Blends', 'Listen & Repeat'], skillsTaught: ['Listening', 'Speaking'] },
  { courseId: 'newbie-c03', mode: 'newbie', orderIndex: 3, title: 'Course 3: Basic Vocabulary', tagline: 'Essential everyday words: colours, family, food, numbers, and animals.', description: 'First 200 English words: numbers, colours, fruits, body parts, family, animals, objects.', iconName: 'Layers', category: 'Vocabulary Building', difficulty: 'Beginner', durationHours: 3, lessonsCount: 4, topics: ['Numbers & Colours', 'Family', 'Fruits & Veggies', 'Action Words'], skillsTaught: ['Vocabulary', 'Reading', 'Listening'] },
  { courseId: 'newbie-c04', mode: 'newbie', orderIndex: 4, title: 'Course 4: Word Reading', tagline: 'Read 2-letter, 3-letter, 4-letter words and sight words.', description: 'CVC words, sight words, and picture-based reading for early confidence.', iconName: 'BookOpen', category: 'Reading Foundation', difficulty: 'Beginner', durationHours: 2, lessonsCount: 3, topics: ['Two-Letter Words', 'CVC Words', 'Sight Words'], skillsTaught: ['Reading'] },
  { courseId: 'newbie-c05', mode: 'newbie', orderIndex: 5, title: 'Course 5: Basic Writing', tagline: 'Interactive letter tracing, handwriting practice, spelling, and dictation.', description: 'Alphabet writing, uppercase and lowercase, letter formation, handwriting, missing letters, word copying.', iconName: 'PenTool', category: 'Writing Mastery', difficulty: 'Beginner', durationHours: 3, lessonsCount: 4, topics: ['Letter Formation', 'Handwriting Practice', 'Missing Letters', 'Spelling'], skillsTaught: ['Writing', 'Vocabulary'] },
  { courseId: 'newbie-c06', mode: 'newbie', orderIndex: 6, title: 'Course 6: Basic Grammar', tagline: 'Nouns, pronouns, verbs, is/am/are, and this/that.', description: 'Nouns, pronouns, verbs, adjectives, A/An/The, Is/Am/Are, This/That, Has/Have.', iconName: 'FileText', category: 'Grammar Foundation', difficulty: 'Beginner', durationHours: 3, lessonsCount: 3, topics: ['Nouns & Pronouns', 'Is/Am/Are', 'This & That', 'Singular & Plural'], skillsTaught: ['Grammar', 'Writing'] },
  { courseId: 'newbie-c07', mode: 'newbie', orderIndex: 7, title: 'Course 7: Basic Sentence Formation', tagline: 'Build your first full English sentences: "I am", "I have", "I like".', description: 'I am, My name is, This is a, I have, I like, I want, I can, simple positive, negative, and questions.', iconName: 'CheckCircle2', category: 'Sentence Building', difficulty: 'Beginner', durationHours: 2, lessonsCount: 3, topics: ['I am / My name is', 'I have / I want', 'Positive & Negative Sentences'], skillsTaught: ['Writing', 'Speaking', 'Grammar'] },
  { courseId: 'newbie-c08', mode: 'newbie', orderIndex: 8, title: 'Course 8: Everyday English Expressions', tagline: 'Essential polite phrases: greetings, thanks, apologies, and requests.', description: 'Greetings, Thank you, Sorry, Excuse me, Please, Welcome, Goodbye, Asking for help.', iconName: 'Smile', category: 'Everyday Communication', difficulty: 'Beginner', durationHours: 2, lessonsCount: 3, topics: ['Greetings', 'Polite Expressions', 'Asking for Help'], skillsTaught: ['Speaking', 'Listening'] },
  { courseId: 'newbie-c09', mode: 'newbie', orderIndex: 9, title: 'Course 9: Listening for Beginners', tagline: 'Train your ears to understand spoken English with clear audio.', description: 'Alphabet audio, word audio, sound matching, sentence listening, slow conversations.', iconName: 'Headphones', category: 'Listening Skills', difficulty: 'Beginner', durationHours: 2, lessonsCount: 3, topics: ['Sound Matching', 'Slow Conversations', 'Listen and Repeat'], skillsTaught: ['Listening'] },
  { courseId: 'newbie-c10', mode: 'newbie', orderIndex: 10, title: 'Course 10: Basic Speaking', tagline: 'Speak about yourself, your family, your favourite things, and routines.', description: 'Self-introduction, family, age, favourite food, daily activities, simple Q&A.', iconName: 'Mic', category: 'Speaking Practice', difficulty: 'Beginner', durationHours: 3, lessonsCount: 3, topics: ['Self Introduction', 'Family', 'Daily Routine', 'Simple Q&A'], skillsTaught: ['Speaking'] },
  { courseId: 'newbie-c11', mode: 'newbie', orderIndex: 11, title: 'Course 11: Basic Reading Comprehension', tagline: 'Read short stories, picture paragraphs, and simple instructions.', description: 'Short paragraphs, picture stories, simple instructions, comprehension questions.', iconName: 'BookMarked', category: 'Reading Comprehension', difficulty: 'Beginner', durationHours: 2, lessonsCount: 3, topics: ['Short Stories', 'Picture Stories', 'Comprehension Questions'], skillsTaught: ['Reading', 'Vocabulary'] },
  { courseId: 'newbie-c12', mode: 'newbie', orderIndex: 12, title: 'Course 12: Basic Conversation Practice', tagline: 'Real-world dialogues: shopping, asking directions, and phone calls.', description: 'Meeting people, shopping, asking directions, basic phone conversations.', iconName: 'MessageSquare', category: 'Interactive Conversation', difficulty: 'Beginner', durationHours: 3, lessonsCount: 3, topics: ['Shopping', 'Directions', 'Phone Calls', 'Greetings'], skillsTaught: ['Speaking', 'Listening'] },
  { courseId: 'newbie-c13', mode: 'newbie', orderIndex: 13, title: 'Course 13: Native Language to English Support', tagline: 'Bridging your known language with English and weaning off translation.', description: 'Known-language meanings, word translations, sentence translations, common mistakes.', iconName: 'Languages', category: 'Language Transition', difficulty: 'Beginner', durationHours: 2, lessonsCount: 3, topics: ['Translation Meanings', 'Common Mistakes', 'Direct English Thinking'], skillsTaught: ['Grammar', 'Writing'] },
  { courseId: 'newbie-c14', mode: 'newbie', orderIndex: 14, title: 'Course 14: Games and Interactive Activities', tagline: 'Fun letter puzzles, spelling games, matching cards, and quizzes.', description: 'Letter matching, word matching, picture puzzles, missing letters, spelling games.', iconName: 'Gamepad2', category: 'Gamified Practice', difficulty: 'Beginner', durationHours: 2, lessonsCount: 3, topics: ['Letter Matching', 'Spelling Games', 'Picture Puzzles'], skillsTaught: ['Vocabulary', 'Reading'] },
  { courseId: 'newbie-c15', mode: 'newbie', orderIndex: 15, title: 'Course 15: Confidence Building', tagline: 'Overcome hesitation with 30-sec speeches and AI voice practice.', description: 'Speak 1 word, speak 1 sentence, 30-sec speech, 1-min speech, AI voice practice.', iconName: 'Trophy', category: 'Confidence & Fluency', difficulty: 'Beginner', durationHours: 3, lessonsCount: 3, topics: ['30-Second Speech', 'One-Minute Speech', 'AI Voice Challenges'], skillsTaught: ['Speaking'] },

  // 15 Student
  { courseId: 'student-c01', mode: 'student', orderIndex: 1, title: 'Course 1: English Foundation', tagline: 'Bridge basic to intermediate English with structured expressions.', description: 'Basic to intermediate English, sentence structure, common expressions.', iconName: 'Compass', category: 'Core Foundation', difficulty: 'Intermediate', durationHours: 3, lessonsCount: 3, topics: ['Intermediate Structure', 'Academic Expressions'], skillsTaught: ['Grammar', 'Writing'] },
  { courseId: 'student-c02', mode: 'student', orderIndex: 2, title: 'Course 2: Grammar Academy', tagline: 'Master all 12 tenses, active/passive voice, and reported speech.', description: 'Tenses, prepositions, modals, active and passive voice, direct and indirect speech.', iconName: 'GraduationCap', category: 'Advanced Grammar', difficulty: 'Intermediate', durationHours: 4, lessonsCount: 4, topics: ['12 Tenses Masterclass', 'Active & Passive Voice', 'Direct & Indirect Speech'], skillsTaught: ['Grammar', 'Writing'] },
  { courseId: 'student-c03', mode: 'student', orderIndex: 3, title: 'Course 3: Vocabulary Builder', tagline: 'Campus placement, academic, and competitive exam vocabulary.', description: 'Daily vocabulary, academic vocabulary, placement vocabulary, synonyms and antonyms.', iconName: 'Library', category: 'Vocabulary Building', difficulty: 'Intermediate', durationHours: 3, lessonsCount: 3, topics: ['Placement Vocabulary', 'Synonyms & Antonyms', 'Root Words'], skillsTaught: ['Vocabulary', 'Reading'] },
  { courseId: 'student-c04', mode: 'student', orderIndex: 4, title: 'Course 4: Sentence Formation', tagline: 'Form compound, complex, and error-free analytical sentences.', description: 'Complex sentences, sentence arrangement, question formation, sentence correction.', iconName: 'GitFork', category: 'Syntax & Structure', difficulty: 'Intermediate', durationHours: 3, lessonsCount: 3, topics: ['Complex Sentences', 'Error Spotting', 'Sentence Arrangement'], skillsTaught: ['Writing', 'Grammar'] },
  { courseId: 'student-c05', mode: 'student', orderIndex: 5, title: 'Course 5: Daily English Communication', tagline: 'Confident conversations with professors, peers, and campus staff.', description: 'Friends, family, teachers, everyday situations, classroom interactions.', iconName: 'Users', category: 'Social Communication', difficulty: 'Intermediate', durationHours: 3, lessonsCount: 3, topics: ['Peer Discussions', 'Classroom English', 'Campus Situations'], skillsTaught: ['Speaking', 'Listening'] },
  { courseId: 'student-c06', mode: 'student', orderIndex: 6, title: 'Course 6: Listening Skills', tagline: 'Decode lectures, webinars, podcasts, and global English accents.', description: 'Conversations, stories, news, different English accents, listening comprehension.', iconName: 'Headphones', category: 'Listening Skills', difficulty: 'Intermediate', durationHours: 3, lessonsCount: 3, topics: ['Accents', 'Lectures', 'Inference'], skillsTaught: ['Listening'] },
  { courseId: 'student-c07', mode: 'student', orderIndex: 7, title: 'Course 7: Reading Skills', tagline: 'Speed reading, critical comprehension, and editorial analysis.', description: 'Paragraphs, stories, articles, newspaper reading, comprehension speed.', iconName: 'Newspaper', category: 'Reading Skills', difficulty: 'Intermediate', durationHours: 3, lessonsCount: 3, topics: ['Editorials', 'Skimming & Scanning', 'Inference'], skillsTaught: ['Reading'] },
  { courseId: 'student-c08', mode: 'student', orderIndex: 8, title: 'Course 8: Writing Skills', tagline: 'Draft essays, formal academic letters, summaries, and reports.', description: 'Paragraphs, essays, letters, summaries, basic professional writing.', iconName: 'FileEdit', category: 'Writing Skills', difficulty: 'Intermediate', durationHours: 3, lessonsCount: 3, topics: ['Essay Structuring', 'Formal Letters', 'Summaries'], skillsTaught: ['Writing'] },
  { courseId: 'student-c09', mode: 'student', orderIndex: 9, title: 'Course 9: Speaking Practice', tagline: 'Storytelling, extempore speaking, and expressing balanced opinions.', description: 'Self-introduction, storytelling, topic speaking (JAM), opinion sharing.', iconName: 'Mic2', category: 'Public Speaking', difficulty: 'Intermediate', durationHours: 3, lessonsCount: 3, topics: ['JAM', 'Storytelling', 'Opinions'], skillsTaught: ['Speaking'] },
  { courseId: 'student-c10', mode: 'student', orderIndex: 10, title: 'Course 10: Pronunciation Training', tagline: 'Syllable stress, connected speech, intonation, and vocal clarity.', description: 'English sounds, word stress, sentence stress, intonation, speaking clarity.', iconName: 'Activity', category: 'Phonetics & Delivery', difficulty: 'Intermediate', durationHours: 2, lessonsCount: 3, topics: ['Word Stress', 'Sentence Stress', 'Intonation'], skillsTaught: ['Speaking'] },
  { courseId: 'student-c11', mode: 'student', orderIndex: 11, title: 'Course 11: College Communication', tagline: 'Ask doubts in class, present seminar slides, and debate ideas.', description: 'Classroom English, asking questions, asking doubts, seminar communication.', iconName: 'School', category: 'Academic Life', difficulty: 'Intermediate', durationHours: 3, lessonsCount: 3, topics: ['Asking Doubts', 'Seminars', 'Academic Discussions'], skillsTaught: ['Speaking', 'Listening'] },
  { courseId: 'student-c12', mode: 'student', orderIndex: 12, title: 'Course 12: Group Discussion', tagline: 'Ace campus GDs: initiate, agree, disagree politely, and conclude.', description: 'Starting a discussion, giving opinions, agreeing/disagreeing, supporting arguments.', iconName: 'MessagesSquare', category: 'Placement Skills', difficulty: 'Intermediate', durationHours: 3, lessonsCount: 3, topics: ['GD Initiation', 'Polite Disagreement', 'Concluding GDs'], skillsTaught: ['Speaking', 'Listening'] },
  { courseId: 'student-c13', mode: 'student', orderIndex: 13, title: 'Course 13: Presentation Skills', tagline: 'Structure slides, engage your audience, and handle tough Q&A.', description: 'Topic explanation, slide presentation, audience interaction, Q&A defense.', iconName: 'MonitorPlay', category: 'Presentation Skills', difficulty: 'Intermediate', durationHours: 3, lessonsCount: 3, topics: ['Slide Design', 'Audience Engagement', 'Q&A Handling'], skillsTaught: ['Speaking'] },
  { courseId: 'student-c14', mode: 'student', orderIndex: 14, title: 'Course 14: Resume and Interview', tagline: 'Action-verb resumes, STAR method answers, and HR interview mastery.', description: 'Resume vocabulary, self-intro, HR interview questions, technical interview, STAR method.', iconName: 'FileCheck2', category: 'Interview Preparation', difficulty: 'Intermediate', durationHours: 4, lessonsCount: 4, topics: ['Resume Verbs', 'HR Questions', 'STAR Framework'], skillsTaught: ['Writing', 'Speaking'] },
  { courseId: 'student-c15', mode: 'student', orderIndex: 15, title: 'Course 15: Campus Placement Communication', tagline: 'End-to-end recruitment communication: aptitude tests to final offers.', description: 'Placement preparation, company communication, interview rounds, professional behaviour.', iconName: 'Briefcase', category: 'Placement Skills', difficulty: 'Intermediate', durationHours: 4, lessonsCount: 4, topics: ['Placement Drives', 'Interview Rounds', 'Professional Behaviour'], skillsTaught: ['Speaking', 'Listening', 'Writing'] },

  // 20 Professional
  { courseId: 'pro-c01', mode: 'professional', orderIndex: 1, title: 'Course 1: Workplace English Foundation', tagline: 'Corporate communication standards, executive vocabulary, and clarity.', description: 'Executive register, corporate standards, eliminating slang, professional clarity.', iconName: 'Building', category: 'Corporate Foundation', difficulty: 'Advanced', durationHours: 3, lessonsCount: 3, topics: ['Executive Register', 'Professional Tone'], skillsTaught: ['Speaking', 'Writing'] },
  { courseId: 'pro-c02', mode: 'professional', orderIndex: 2, title: 'Course 2: Professional Grammar', tagline: 'Conditionals, subjunctive mood, and diplomatic corporate sentence structures.', description: 'Diplomatic softening, hypothetical conditionals, passive hedging, modals.', iconName: 'ShieldCheck', category: 'Executive Grammar', difficulty: 'Advanced', durationHours: 3, lessonsCount: 3, topics: ['Diplomatic Softening', 'Conditionals'], skillsTaught: ['Grammar', 'Writing'] },
  { courseId: 'pro-c03', mode: 'professional', orderIndex: 3, title: 'Course 3: Business Vocabulary', tagline: 'C-suite terminology, financial idioms, and corporate phrases.', description: 'Strategic business vocabulary: ROI, bandwidth, deliverables, synergy, milestones.', iconName: 'TrendingUp', category: 'Business English', difficulty: 'Advanced', durationHours: 3, lessonsCount: 3, topics: ['Corporate Terminology', 'Business Idioms'], skillsTaught: ['Vocabulary'] },
  { courseId: 'pro-c04', mode: 'professional', orderIndex: 4, title: 'Course 4: Professional Sentence Formation', tagline: 'Write and speak with executive brevity, precision, and persuasive weight.', description: 'Executive brevity, parallel structure, persuasive syntax, active verbs.', iconName: 'Sliders', category: 'Business Syntax', difficulty: 'Advanced', durationHours: 3, lessonsCount: 3, topics: ['Brevity', 'Persuasive Syntax'], skillsTaught: ['Writing', 'Speaking'] },
  { courseId: 'pro-c05', mode: 'professional', orderIndex: 5, title: 'Course 5: Office Communication', tagline: 'Master Slack, Teams, hallway chats, and cross-functional syncs.', description: 'Slack/Teams etiquette, watercooler conversations, async project updates.', iconName: 'MessageCircle', category: 'Office Dynamics', difficulty: 'Advanced', durationHours: 3, lessonsCount: 3, topics: ['Slack Etiquette', 'Async Updates'], skillsTaught: ['Speaking', 'Writing'] },
  { courseId: 'pro-c06', mode: 'professional', orderIndex: 6, title: 'Course 6: Listening and Comprehension', tagline: 'Active listening, reading between the lines, and international calls.', description: 'Active listening, reading between the lines, international conference calls.', iconName: 'Radio', category: 'Executive Listening', difficulty: 'Advanced', durationHours: 3, lessonsCount: 3, topics: ['Conference Calls', 'Subtext Analysis'], skillsTaught: ['Listening'] },
  { courseId: 'pro-c07', mode: 'professional', orderIndex: 7, title: 'Course 7: Professional Reading', tagline: 'Analyze market reports, contracts, executive summaries, and legal briefs.', description: 'Contracts, SLAs, market reports, regulatory briefings, executive summaries.', iconName: 'FileSpreadsheet', category: 'Professional Reading', difficulty: 'Advanced', durationHours: 3, lessonsCount: 3, topics: ['Contracts', 'Market Reports'], skillsTaught: ['Reading'] },
  { courseId: 'pro-c08', mode: 'professional', orderIndex: 8, title: 'Course 8: Business Writing', tagline: 'Draft executive memos, SOPs, whitepapers, and project proposals.', description: 'Executive memos, standard operating procedures (SOPs), proposals, progress dashboards.', iconName: 'FileText', category: 'Corporate Writing', difficulty: 'Advanced', durationHours: 3, lessonsCount: 3, topics: ['Proposals', 'SOPs', 'Executive Memos'], skillsTaught: ['Writing'] },
  { courseId: 'pro-c09', mode: 'professional', orderIndex: 9, title: 'Course 9: Professional Speaking', tagline: 'Command boardroom presence, tone modulation, and authoritative clarity.', description: 'Boardroom gravitas, vocal cadence, controlling pacing, authoritative clarity.', iconName: 'Volume1', category: 'Executive Speaking', difficulty: 'Advanced', durationHours: 3, lessonsCount: 3, topics: ['Boardroom Presence', 'Vocal Cadence'], skillsTaught: ['Speaking'] },
  { courseId: 'pro-c10', mode: 'professional', orderIndex: 10, title: 'Course 10: Pronunciation and Fluency', tagline: 'Neutral global English accent, smooth phrasing, and voice control.', description: 'Global accent neutrality, connected speech, sound transitions, vocal stamina.', iconName: 'Globe', category: 'Fluency Training', difficulty: 'Advanced', durationHours: 3, lessonsCount: 3, topics: ['Accent Neutrality', 'Connected Speech'], skillsTaught: ['Speaking'] },
  { courseId: 'pro-c11', mode: 'professional', orderIndex: 11, title: 'Course 11: Email Writing', tagline: 'High-impact subject lines, escalations, follow-ups, and diplomacy.', description: 'Compelling subject lines, diplomatic escalations, polite pushbacks, MoM notes.', iconName: 'Mail', category: 'Business Correspondence', difficulty: 'Advanced', durationHours: 3, lessonsCount: 3, topics: ['Subject Lines', 'Diplomatic Follow-ups'], skillsTaught: ['Writing'] },
  { courseId: 'pro-c12', mode: 'professional', orderIndex: 12, title: 'Course 12: Meeting Communication', tagline: 'Chairing meetings, agenda setting, interjections, and minutes (MoM).', description: 'Agenda setting, polite interruptions, redirecting tangents, recording MoM.', iconName: 'Users2', category: 'Meeting Mastery', difficulty: 'Advanced', durationHours: 3, lessonsCount: 3, topics: ['Chairing Meetings', 'Minutes of Meeting'], skillsTaught: ['Speaking', 'Listening'] },
  { courseId: 'pro-c13', mode: 'professional', orderIndex: 13, title: 'Course 13: Presentation and Public Speaking', tagline: 'Keynote delivery, storytelling with data, and handling hostile rooms.', description: 'Storytelling with data, keynote delivery, investor pitches, hostile Q&A handling.', iconName: 'Tv', category: 'Public Speaking', difficulty: 'Advanced', durationHours: 3, lessonsCount: 3, topics: ['Data Storytelling', 'Investor Pitching'], skillsTaught: ['Speaking'] },
  { courseId: 'pro-c14', mode: 'professional', orderIndex: 14, title: 'Course 14: Client Communication', tagline: 'Managing expectations, diffusing anger, and building client relationships.', description: 'Managing expectations, de-escalating unhappy clients, scope renegotiations, QBRs.', iconName: 'Handshake', category: 'Client Relationship', difficulty: 'Advanced', durationHours: 3, lessonsCount: 3, topics: ['Client De-escalation', 'Scope Management'], skillsTaught: ['Speaking', 'Writing'] },
  { courseId: 'pro-c15', mode: 'professional', orderIndex: 15, title: 'Course 15: Team Communication', tagline: 'Constructive feedback, delegation, one-on-ones, and motivating peers.', description: 'SBI feedback model, conducting 1-on-1s, delegation, team motivation.', iconName: 'HeartHandshake', category: 'Leadership & Team', difficulty: 'Advanced', durationHours: 3, lessonsCount: 3, topics: ['SBI Feedback', 'Delegation'], skillsTaught: ['Speaking', 'Listening'] },
  { courseId: 'pro-c16', mode: 'professional', orderIndex: 16, title: 'Course 16: Negotiation Skills', tagline: 'Win-win bargaining, trade-offs, handling objections, and closing deals.', description: 'BATNA articulation, anchoring offers, concession strategies, closing terms.', iconName: 'Scale', category: 'Negotiation', difficulty: 'Advanced', durationHours: 4, lessonsCount: 4, topics: ['BATNA Framework', 'Concessions', 'Closing Deals'], skillsTaught: ['Speaking'] },
  { courseId: 'pro-c17', mode: 'professional', orderIndex: 17, title: 'Course 17: Leadership Communication', tagline: 'Communicating vision, change management, and rallying organizations.', description: 'Vision casting, crisis management, restructuring communication, town halls.', iconName: 'Crown', category: 'Leadership & Strategy', difficulty: 'Advanced', durationHours: 4, lessonsCount: 4, topics: ['Vision Casting', 'Crisis Management'], skillsTaught: ['Speaking', 'Writing'] },
  { courseId: 'pro-c18', mode: 'professional', orderIndex: 18, title: 'Course 18: Interview and Career Growth', tagline: 'Executive interview techniques, salary negotiation, and personal branding.', description: 'Senior panel interviews, compensation & equity negotiation, executive LinkedIn branding.', iconName: 'Award', category: 'Career Growth', difficulty: 'Advanced', durationHours: 4, lessonsCount: 4, topics: ['Executive Interviews', 'Compensation Negotiation'], skillsTaught: ['Speaking', 'Writing'] },
  { courseId: 'pro-c19', mode: 'professional', orderIndex: 19, title: 'Course 19: Corporate Etiquette', tagline: 'Global business customs, dining etiquette, networking, and attire.', description: 'Global business customs, dining etiquette, networking conferences, cultural sensitivity.', iconName: 'Sparkle', category: 'Executive Presence', difficulty: 'Advanced', durationHours: 3, lessonsCount: 3, topics: ['Global Customs', 'Business Dinners', 'Networking'], skillsTaught: ['Speaking'] },
  { courseId: 'pro-c20', mode: 'professional', orderIndex: 20, title: 'Course 20: Personality and Confidence Development', tagline: 'Mastering imposter syndrome, authentic charisma, and lifelong fluency.', description: 'Overcoming imposter syndrome, authentic executive charisma, lifelong fluency habits.', iconName: 'Flame', category: 'Personal Mastery', difficulty: 'Advanced', durationHours: 4, lessonsCount: 4, topics: ['Imposter Syndrome', 'Executive Charisma', 'Lifelong Fluency'], skillsTaught: ['Speaking', 'Listening', 'Reading', 'Writing'] },
];

async function seed() {
  console.log('🔄 Connecting to MongoDB at:', MONGODB_URI.replace(/\/\/[^:@/]+:[^@/]+@/, '//****:****@'));

  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 15000,
      bufferCommands: false,
    });
    console.log('✅ Successfully connected to MongoDB!');

    // 1. Seed Administrator User
    console.log('📦 Seeding Administrator Account...');
    const adminEmail = 'admin@syllavue.com';
    const passwordHash = await bcrypt.hash('AdminPassword2026!', 10);

    await User.findOneAndUpdate(
      { email: adminEmail },
      {
        $set: {
          name: 'SYLLAVUE Administrator',
          email: adminEmail,
          passwordHash,
          role: 'admin',
          knownLanguage: 'english',
          selectedMode: 'professional',
          unlockedModes: ['newbie', 'student', 'professional'],
          completedModes: ['newbie', 'student', 'professional'],
          xp: 2500,
          currentStreak: 15,
          badges: ['welcome_learner', 'first_sentence', 'speaking_champion', 'certified_graduate'],
        },
      },
      { upsert: true, new: true }
    );
    console.log(`✅ Admin Account created: ${adminEmail} / AdminPassword2026!`);

    // 2. Seed 50 Courses
    console.log('📦 Seeding 50 Comprehensive Courses...');
    for (const c of COURSES) {
      await Course.findOneAndUpdate({ courseId: c.courseId }, { $set: c }, { upsert: true, new: true });
    }
    console.log(`✅ All ${COURSES.length} Courses successfully seeded in MongoDB!`);

    // 3. Seed Vocabulary List
    console.log('📦 Seeding Multilingual Vocabulary...');
    const vocabData = [
      {
        wordId: 'v-newbie-01',
        word: 'Greet',
        phonetic: '/ɡriːt/',
        partOfSpeech: 'verb',
        mode: 'newbie',
        definition: 'To welcome someone with friendly words or actions.',
        exampleSentence: 'I always greet my teacher with a warm smile.',
        nativeTranslations: {
          tamil: 'வாழ்த்துங்கள் / வரவேற்பு செய்',
          hindi: 'अभिवादन करना',
          telugu: 'స్వాగతం చెప్పండి',
          malayalam: 'അഭിവാദ്യം ചെയ്യുക',
          kannada: 'ಸ್ವಾಗತಿಸಿ',
          bengali: 'অভিবাদন জানানো',
          marathi: 'स्वागत करणे',
          gujarati: 'સ્વાગત કરવું',
          punjabi: 'ਸਵਾਗਤ ਕਰਨਾ',
          urdu: 'خوش آمدید کہنا',
        },
        synonyms: ['welcome', 'salute'],
        antonyms: ['ignore'],
        quizQuestion: {
          question: 'What does "Greet" mean?',
          options: ['To say hello and welcome someone', 'To run fast', 'To close a door', 'To sleep'],
          correctIndex: 0,
        },
      },
      {
        wordId: 'v-student-01',
        word: 'Articulate',
        phonetic: '/ɑːˈtɪk.jə.lət/',
        partOfSpeech: 'adjective',
        mode: 'student',
        definition: 'Able to express thoughts and ideas clearly and effectively.',
        exampleSentence: 'She gave an articulate response during the campus placement interview.',
        nativeTranslations: {
          tamil: 'தெளிவாக வெளிப்படுத்தும் திறன்',
          hindi: 'स्पष्ट रूप से व्यक्त करने वाला',
          telugu: 'స్పష్టంగా వ్యక్తీకరించు',
          malayalam: 'വ്യക്തമായി സംസാരിക്കുന്ന',
          kannada: 'ಸ್ಪಷ್ಟವಾಗಿ ಅಭಿವ್ಯಕ್ತಿಸುವ',
          bengali: 'স্পষ্টভাষী',
          marathi: 'स्पष्ट बोलणारा',
          gujarati: 'સ્પષ્ટ બોલનાર',
          punjabi: 'ਸਪੱਸ਼ਟ ਬੋਲਣ ਵਾਲਾ',
          urdu: 'واضح طور پر بیان کرنے والا',
        },
        synonyms: ['fluent', 'eloquent', 'lucid'],
        antonyms: ['inarticulate', 'hesitant'],
        quizQuestion: {
          question: 'An "articulate" speaker is one who:',
          options: ['Speaks too quietly', 'Expresses ideas clearly and fluently', 'Uses slang', 'Repeats words'],
          correctIndex: 1,
        },
      },
      {
        wordId: 'v-pro-01',
        word: 'Synergy',
        phonetic: '/ˈsɪn.ə.dʒi/',
        partOfSpeech: 'noun',
        mode: 'professional',
        definition: 'The interaction of multiple elements producing a greater combined effect.',
        exampleSentence: 'The synergy between product engineering and sales boosted client satisfaction.',
        nativeTranslations: {
          tamil: 'கூட்டு ஆற்றல் / ஒருங்கிணைந்த சக்தி',
          hindi: 'तालमेल / संयुक्त प्रभाव',
          telugu: 'సంయుక్త శక్తి',
          malayalam: 'സംയോജിത ശക്തി',
          kannada: 'ಸಂಯೋಜಿತ ಶಕ್ತಿ',
          bengali: 'যৌথ প্রভাব',
          marathi: 'समन्वय',
          gujarati: 'તાલમેલ',
          punjabi: 'ਤਾਲਮੇਲ',
          urdu: 'ہم آہنگی',
        },
        synonyms: ['harmony', 'collaboration', 'unity'],
        antonyms: ['discord', 'friction'],
        quizQuestion: {
          question: 'In corporate leadership, "synergy" refers to:',
          options: [
            'A team producing a greater combined result together',
            'Downsizing departments',
            'A single person doing all tasks',
            'Cancellation of meetings',
          ],
          correctIndex: 0,
        },
      },
    ];

    for (const v of vocabData) {
      await Vocabulary.findOneAndUpdate({ wordId: v.wordId }, { $set: v }, { upsert: true, new: true });
    }
    console.log('✅ Multilingual Vocabulary seeded.');

    // 4. Seed Official Final Exams
    console.log('📦 Seeding Final Certification Examinations...');
    const examData = [
      {
        examId: 'newbie-final-exam',
        mode: 'newbie',
        type: 'final_exam',
        title: 'English Newbie Final Certification Examination',
        description: 'Official SYLLAVUE comprehensive certification exam covering all 4 core skills: Reading, Writing (mandatory), Listening, and Speaking.',
        passingScore: 75,
        durationMinutes: 45,
        questions: [
          { id: 'nfe-q1', section: 'Reading', type: 'mcq', prompt: 'Identify the capital letter that matches the lowercase "m":', options: ['W', 'N', 'M', 'H'], correctAnswer: 2, points: 10 },
          { id: 'nfe-q2', section: 'Vocabulary', type: 'mcq', prompt: 'Which word belongs to the "Fruits" family?', options: ['Chair', 'Banana', 'Tiger', 'School'], correctAnswer: 1, points: 10 },
          { id: 'nfe-q3', section: 'Reading', type: 'mcq', prompt: 'Read this CVC word: "C - A - T". What does it say?', options: ['Bat', 'Cat', 'Cup', 'Cut'], correctAnswer: 1, points: 10 },
          { id: 'nfe-q4', section: 'Grammar', type: 'mcq', prompt: 'Choose the correct word: "I ___ a student."', options: ['is', 'are', 'am', 'be'], correctAnswer: 2, points: 10 },
          { id: 'nfe-q5', section: 'Grammar', type: 'mcq', prompt: 'Which sentence is written correctly with capital letter and period?', options: ['this is my book', 'This is my book.', 'this Is My book.', 'This is My Book'], correctAnswer: 1, points: 10 },
          { id: 'nfe-q6', section: 'Listening', type: 'mcq', prompt: 'When someone gives you a gift, what polite phrase should you say?', options: ['"Sorry"', '"Thank you"', '"Goodbye"', '"Excuse me"'], correctAnswer: 1, points: 10 },
          { id: 'nfe-q7', section: 'Reading', type: 'mcq', readingPassage: 'Sam has a red bicycle. Every evening, he rides his bicycle in the park with his friend Leo.', prompt: 'Where does Sam ride his red bicycle?', options: ['At school', 'In the park', 'Inside his house', 'At the market'], correctAnswer: 1, points: 10 },
          { id: 'nfe-q8', section: 'Writing', type: 'writing', prompt: 'Mandatory Writing Assessment: Write 3 simple complete sentences introducing yourself (Your name, your city, and one thing you like).', points: 15 },
          { id: 'nfe-q9', section: 'Writing', type: 'writing', prompt: 'Spelling Test: Type the correct English spellings for: (1) An animal that barks (d _ _), (2) A hot drink (t _ _), (3) Opposite of cold (h _ t).', points: 10 },
          { id: 'nfe-q10', section: 'Speaking', type: 'speaking_prompt', prompt: 'Speaking Assessment: Speak or transcribe a 30-second English greeting and self-introduction aloud.', points: 15 },
        ],
        isActive: true,
      },
      {
        examId: 'student-final-exam',
        mode: 'student',
        type: 'final_exam',
        title: 'Student English Communication & Placement Certification Examination',
        description: 'Rigorous examination assessing academic writing, grammar mastery, listening comprehension, group discussion skills, and campus interview readiness.',
        passingScore: 75,
        durationMinutes: 60,
        questions: [
          { id: 'sfe-q1', section: 'Grammar', type: 'mcq', prompt: 'Identify the sentence in the correct passive voice: "The committee approved the new campus policy."', options: ['The new campus policy was approved by the committee.', 'The committee was approving the new policy.', 'The new policy has been approved committee.', 'The committee approved by the policy.'], correctAnswer: 0, points: 10 },
          { id: 'sfe-q2', section: 'Vocabulary', type: 'mcq', prompt: 'Choose the synonym for "METICULOUS" as used in project execution:', options: ['Careless', 'Diligent and precise', 'Extremely hasty', 'Uncertain'], correctAnswer: 1, points: 10 },
          { id: 'sfe-q3', section: 'Reading', type: 'mcq', prompt: 'What is an essential responsibility when using AI in research?', options: ['Trusting summaries without question', 'Replacing primary sources with chatbots', 'Transparent attribution and independent source verification', 'Banning internet usage'], correctAnswer: 2, points: 10 },
          { id: 'sfe-q4', section: 'Speaking', type: 'mcq', prompt: 'In a campus Group Discussion (GD), what is the most diplomatic way to disagree with a loud peer?', options: ['"You have no idea what you are saying."', '"I acknowledge your point, but let us also examine the financial feasibility."', 'Stay completely silent', 'Interrupt repeatedly'], correctAnswer: 1, points: 10 },
          { id: 'sfe-q5', section: 'Writing', type: 'writing', prompt: 'Essay / Paragraph Writing (Mandatory): Write a structured 120-word paragraph answering: "Why is Effective Communication as Crucial as Technical Knowledge in Campus Placements?"', points: 20 },
        ],
        isActive: true,
      },
      {
        examId: 'pro-final-exam',
        mode: 'professional',
        type: 'final_exam',
        title: 'Professional English Communication & Leadership Certification Examination',
        description: 'Executive-level evaluation measuring corporate correspondence, strategic negotiations, crisis communication, meeting facilitation, and boardroom presentation fluency.',
        passingScore: 75,
        durationMinutes: 60,
        questions: [
          { id: 'pfe-q1', section: 'Grammar', type: 'mcq', prompt: 'Which sentence best demonstrates executive diplomatic softening?', options: ['Your team failed to deliver on time.', 'We noted a delay in milestone delivery; let us align on revised sprint bandwidth.', 'Fix this right now or we cancel.', 'Nobody told me this was late.'], correctAnswer: 1, points: 10 },
          { id: 'pfe-q2', section: 'Vocabulary', type: 'mcq', prompt: 'In contract negotiations, what does the term "BATNA" signify?', options: ['Basic Agreement To Not Arbitrate', 'Best Alternative To a Negotiated Agreement', 'Business Audit Tax Nominal Allocation', 'Board Approved Transfer of Net Assets'], correctAnswer: 1, points: 10 },
          { id: 'pfe-q3', section: 'Writing', type: 'writing', prompt: 'Executive Crisis Memo (Mandatory): Write a 140-word executive communication to internal department heads addressing a 12-hour cloud infrastructure outage.', points: 20 },
        ],
        isActive: true,
      },
    ];

    for (const ex of examData) {
      await Exam.findOneAndUpdate({ examId: ex.examId }, { $set: ex }, { upsert: true, new: true });
    }
    console.log('✅ Final Certification Examinations seeded.');

    // 5. Verification Check
    const userCount = await User.countDocuments();
    const courseCount = await Course.countDocuments();
    const examCount = await Exam.countDocuments();
    const vocabCount = await Vocabulary.countDocuments();

    console.log('\n=============================================');
    console.log('🎉 SYLLAVUE MONGODB SEEDING COMPLETE:');
    console.log(`- Database Name: syllavue`);
    console.log(`- Users in Database: ${userCount}`);
    console.log(`- Courses in Database: ${courseCount}`);
    console.log(`- Exams in Database: ${examCount}`);
    console.log(`- Vocabulary Words in Database: ${vocabCount}`);
    console.log('=============================================\n');
  } catch (error) {
    console.error('❌ MongoDB Seeding Error:', error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log('👋 Database connection closed.');
  }
}

seed();
