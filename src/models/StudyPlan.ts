import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IStudyPlan extends Document {
  userId: string;
  dailyGoalMinutes: number;
  preferredTime: string; // 'morning' | 'afternoon' | 'evening' | 'night'
  targetDaysPerWeek: number;
  activeReminders: boolean;
  completedTasksToday: string[];
  weeklyTargetDate: Date;
}

const StudyPlanSchema = new Schema<IStudyPlan>(
  {
    userId: { type: String, required: true, unique: true, index: true },
    dailyGoalMinutes: { type: Number, default: 30 },
    preferredTime: { type: String, default: 'morning' },
    targetDaysPerWeek: { type: Number, default: 5 },
    activeReminders: { type: Boolean, default: true },
    completedTasksToday: { type: [String], default: [] },
    weeklyTargetDate: { type: Date, default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
  },
  { timestamps: true }
);

export const StudyPlan: Model<IStudyPlan> =
  mongoose.models.StudyPlan || mongoose.model<IStudyPlan>('StudyPlan', StudyPlanSchema);
