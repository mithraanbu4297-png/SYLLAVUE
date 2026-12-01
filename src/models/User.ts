import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: 'learner' | 'admin';
  knownLanguage: string;
  selectedMode: 'newbie' | 'student' | 'professional' | null;
  completedModes: Array<'newbie' | 'student' | 'professional'>;
  unlockedModes: Array<'newbie' | 'student' | 'professional'>;
  xp: number;
  currentStreak: number;
  lastActiveDate: Date;
  avatar?: string;
  avatarPublicId?: string;
  resetTokenHash?: string;
  resetTokenExpires?: Date;
  badges: string[];
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['learner', 'admin'], default: 'learner' },
    knownLanguage: { type: String, default: 'tamil' },
    selectedMode: { type: String, enum: ['newbie', 'student', 'professional', null], default: null },
    completedModes: { type: [String], default: [] },
    unlockedModes: { type: [String], default: [] },
    xp: { type: Number, default: 0 },
    currentStreak: { type: Number, default: 1 },
    lastActiveDate: { type: Date, default: Date.now },
    avatar: { type: String, default: '' },
    avatarPublicId: { type: String, default: '' },
    resetTokenHash: { type: String, default: '' },
    resetTokenExpires: { type: Date },
    badges: { type: [String], default: ['welcome_learner'] },
  },
  { timestamps: true }
);

export const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);
