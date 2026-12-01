import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICourseProgress extends Document {
  userId: string;
  courseId: string;
  mode: 'newbie' | 'student' | 'professional';
  completed: boolean;
  score: number;
  stagesCompleted: {
    learn: boolean;
    understand: boolean;
    practice: boolean;
    apply: boolean;
    aiFeedback: boolean;
    test: boolean;
  };
  lastAccessedLessonId?: string;
  completedAt?: Date;
  updatedAt: Date;
}

const CourseProgressSchema = new Schema<ICourseProgress>(
  {
    userId: { type: String, required: true, index: true },
    courseId: { type: String, required: true, index: true },
    mode: { type: String, required: true },
    completed: { type: Boolean, default: false },
    score: { type: Number, default: 0 },
    stagesCompleted: {
      learn: { type: Boolean, default: false },
      understand: { type: Boolean, default: false },
      practice: { type: Boolean, default: false },
      apply: { type: Boolean, default: false },
      aiFeedback: { type: Boolean, default: false },
      test: { type: Boolean, default: false },
    },
    lastAccessedLessonId: { type: String },
    completedAt: { type: Date },
  },
  { timestamps: true }
);

// Compound index to guarantee one record per user and course
CourseProgressSchema.index({ userId: 1, courseId: 1 }, { unique: true });

export const CourseProgress: Model<ICourseProgress> =
  mongoose.models.CourseProgress || mongoose.model<ICourseProgress>('CourseProgress', CourseProgressSchema);
