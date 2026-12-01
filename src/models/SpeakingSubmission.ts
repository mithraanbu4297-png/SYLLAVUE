import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISpeakingSubmission extends Document {
  userId: string;
  mode: 'newbie' | 'student' | 'professional';
  prompt: string;
  audioUrl?: string;
  audioPublicId?: string;
  transcript: string;
  score: number;
  fluencyScore: number;
  grammarScore: number;
  vocabularyScore: number;
  evaluation: {
    pronunciationNotes: string[];
    grammarFeedback: string;
    clarityAssessment: string;
    betterWaysToSay: string[];
    encouragement: string;
  };
  createdAt: Date;
}

const SpeakingSubmissionSchema = new Schema<ISpeakingSubmission>(
  {
    userId: { type: String, required: true, index: true },
    mode: { type: String, required: true },
    prompt: { type: String, required: true },
    audioUrl: { type: String },
    audioPublicId: { type: String, default: '' },
    transcript: { type: String, required: true },
    score: { type: Number, required: true },
    fluencyScore: { type: Number, default: 80 },
    grammarScore: { type: Number, default: 80 },
    vocabularyScore: { type: Number, default: 80 },
    evaluation: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

export const SpeakingSubmission: Model<ISpeakingSubmission> =
  mongoose.models.SpeakingSubmission ||
  mongoose.model<ISpeakingSubmission>('SpeakingSubmission', SpeakingSubmissionSchema);
