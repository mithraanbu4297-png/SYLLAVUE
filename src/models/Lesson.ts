import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ILesson extends Document {
  lessonId: string;
  courseId: string;
  orderIndex: number;
  title: string;
  description: string;
  mode: 'newbie' | 'student' | 'professional';
  
  // Stage 1: LEARN
  learnStage: {
    videoUrl?: string;
    audioUrl?: string;
    textExplanation: string;
    examples: Array<{ english: string; explanation: string; nativeTranslation?: Record<string, string> }>;
    vocabulary: Array<{ word: string; phonetic: string; meaning: string; nativeMeanings?: Record<string, string> }>;
  };

  // Stage 2: UNDERSTAND
  understandStage: {
    coreConcept: string;
    realLifeScenarios: Array<{ context: string; dialogue: string; explanation: string }>;
    quickChecks: Array<{ question: string; options: string[]; correctIndex: number; explanation: string }>;
  };

  // Stage 3: PRACTICE
  practiceStage: {
    mcqs: Array<{ question: string; options: string[]; correctIndex: number; hint?: string }>;
    fillInBlanks: Array<{ sentenceWithBlank: string; answer: string; options: string[] }>;
    matchingPairs: Array<{ left: string; right: string }>;
    sentenceFormation: Array<{ jumbledWords: string[]; correctSentence: string }>;
  };

  // Stage 4: APPLY
  applyStage: {
    taskType: 'speaking' | 'writing' | 'listening' | 'reading' | 'real_life';
    instructions: string;
    prompt: string;
    sampleResponse: string;
    hints: string[];
  };

  // Stage 5: AI FEEDBACK
  aiFeedbackStage: {
    rubric: string[];
    guidingQuestions: string[];
  };

  // Stage 6: COURSE TEST
  testStage: {
    passingScorePercentage: number;
    questions: Array<{
      id: string;
      question: string;
      options: string[];
      correctIndex: number;
      explanation: string;
      skill: 'Speaking' | 'Listening' | 'Reading' | 'Writing' | 'Grammar' | 'Vocabulary';
    }>;
  };
}

const LessonSchema = new Schema<ILesson>(
  {
    lessonId: { type: String, required: true, unique: true, index: true },
    courseId: { type: String, required: true, index: true },
    orderIndex: { type: Number, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    mode: { type: String, required: true },
    learnStage: { type: Schema.Types.Mixed, required: true },
    understandStage: { type: Schema.Types.Mixed, required: true },
    practiceStage: { type: Schema.Types.Mixed, required: true },
    applyStage: { type: Schema.Types.Mixed, required: true },
    aiFeedbackStage: { type: Schema.Types.Mixed, required: true },
    testStage: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

export const Lesson: Model<ILesson> = mongoose.models.Lesson || mongoose.model<ILesson>('Lesson', LessonSchema);
