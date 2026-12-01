import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IExam extends Document {
  examId: string;
  mode: 'newbie' | 'student' | 'professional';
  type: 'course_test' | 'practical' | 'final_exam';
  courseId?: string;
  title: string;
  description: string;
  passingScore: number;
  durationMinutes: number;
  questions: Array<{
    id: string;
    section: 'Speaking' | 'Listening' | 'Reading' | 'Writing' | 'Grammar' | 'Vocabulary';
    type: 'mcq' | 'writing' | 'audio_comprehension' | 'speaking_prompt';
    prompt: string;
    options?: string[];
    correctAnswer?: string | number;
    audioUrl?: string;
    readingPassage?: string;
    points: number;
  }>;
  isActive: boolean;
}

const ExamSchema = new Schema<IExam>(
  {
    examId: { type: String, required: true, unique: true, index: true },
    mode: { type: String, required: true, index: true },
    type: { type: String, enum: ['course_test', 'practical', 'final_exam'], required: true },
    courseId: { type: String },
    title: { type: String, required: true },
    description: { type: String, required: true },
    passingScore: { type: Number, default: 75 },
    durationMinutes: { type: Number, default: 45 },
    questions: { type: Schema.Types.Mixed, default: [] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Exam: Model<IExam> = mongoose.models.Exam || mongoose.model<IExam>('Exam', ExamSchema);
