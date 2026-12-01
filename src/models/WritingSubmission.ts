import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IWritingSubmission extends Document {
  userId: string;
  mode: 'newbie' | 'student' | 'professional';
  promptTitle: string;
  taskType: 'alphabet_tracing' | 'word_copy' | 'missing_letters' | 'dictation' | 'sentence' | 'paragraph' | 'essay';
  userText: string;
  score: number;
  imageUrl?: string;
  imagePublicId?: string;
  evaluation: {
    spellingErrors: Array<{ original: string; corrected: string; explanation: string }>;
    grammarErrors: Array<{ mistake: string; correction: string; explanation: string }>;
    vocabularySuggestions: Array<{ original: string; suggested: string; reason: string }>;
    sentenceStructure: string;
    improvedVersion: string;
    overallFeedback: string;
  };
  createdAt: Date;
}

const WritingSubmissionSchema = new Schema<IWritingSubmission>(
  {
    userId: { type: String, required: true, index: true },
    mode: { type: String, required: true },
    promptTitle: { type: String, required: true },
    taskType: { type: String, required: true },
    userText: { type: String, required: true },
    score: { type: Number, required: true },
    imageUrl: { type: String, default: '' },
    imagePublicId: { type: String, default: '' },
    evaluation: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

export const WritingSubmission: Model<IWritingSubmission> =
  mongoose.models.WritingSubmission ||
  mongoose.model<IWritingSubmission>('WritingSubmission', WritingSubmissionSchema);
