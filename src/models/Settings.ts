import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IPlatformSettings extends Document {
  key: string;
  coursePassThreshold: number;
  finalExamPassThreshold: number;
  updatedBy?: string;
  updatedAt: Date;
}

const PlatformSettingsSchema = new Schema<IPlatformSettings>(
  {
    key: { type: String, required: true, unique: true, default: 'platform', index: true },
    coursePassThreshold: { type: Number, default: 70, min: 0, max: 100 },
    finalExamPassThreshold: { type: Number, default: 75, min: 0, max: 100 },
    updatedBy: { type: String, default: '' },
  },
  { timestamps: true }
);

export const PlatformSettings: Model<IPlatformSettings> =
  mongoose.models.PlatformSettings ||
  mongoose.model<IPlatformSettings>('PlatformSettings', PlatformSettingsSchema);
