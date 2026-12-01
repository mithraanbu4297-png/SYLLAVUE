import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IExamAttempt extends Document {
  userId: string;
  examId: string;
  mode: 'newbie' | 'student' | 'professional';
  score: number;
  passed: boolean;
  skillBreakdown: {
    reading: number;
    writing: number;
    listening: number;
    speaking: number;
    grammar: number;
    vocabulary: number;
  };
  answers: Record<string, any>;
  writingFeedback?: string;
  speakingFeedback?: string;
  completedAt: Date;
}

const ExamAttemptSchema = new Schema<IExamAttempt>(
  {
    userId: { type: String, required: true, index: true },
    examId: { type: String, required: true, index: true },
    mode: { type: String, required: true },
    score: { type: Number, required: true },
    passed: { type: Boolean, required: true },
    skillBreakdown: {
      reading: { type: Number, default: 0 },
      writing: { type: Number, default: 0 },
      listening: { type: Number, default: 0 },
      speaking: { type: Number, default: 0 },
      grammar: { type: Number, default: 0 },
      vocabulary: { type: Number, default: 0 },
    },
    answers: { type: Schema.Types.Mixed, default: {} },
    writingFeedback: { type: String },
    speakingFeedback: { type: String },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const ExamAttempt: Model<IExamAttempt> =
  mongoose.models.ExamAttempt || mongoose.model<IExamAttempt>('ExamAttempt', ExamAttemptSchema);
