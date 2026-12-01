import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICourse extends Document {
  courseId: string;
  mode: 'newbie' | 'student' | 'professional';
  orderIndex: number;
  title: string;
  tagline: string;
  description: string;
  iconName: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  durationHours: number;
  lessonsCount: number;
  topics: string[];
  skillsTaught: Array<'Speaking' | 'Listening' | 'Reading' | 'Writing' | 'Grammar' | 'Vocabulary'>;
  isPublished: boolean;
}

const CourseSchema = new Schema<ICourse>(
  {
    courseId: { type: String, required: true, unique: true, index: true },
    mode: { type: String, required: true, enum: ['newbie', 'student', 'professional'], index: true },
    orderIndex: { type: Number, required: true },
    title: { type: String, required: true },
    tagline: { type: String, required: true },
    description: { type: String, required: true },
    iconName: { type: String, default: 'BookOpen' },
    category: { type: String, required: true },
    difficulty: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced'], default: 'Beginner' },
    durationHours: { type: Number, default: 2 },
    lessonsCount: { type: Number, default: 3 },
    topics: { type: [String], default: [] },
    skillsTaught: { type: [String], default: ['Speaking', 'Listening', 'Reading', 'Writing'] },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Course: Model<ICourse> = mongoose.models.Course || mongoose.model<ICourse>('Course', CourseSchema);
