import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ICertificate extends Document {
  certificateId: string; // e.g. SYL-NEWBIE-2026-9843
  userId: string;
  learnerName: string;
  mode: 'newbie' | 'student' | 'professional';
  certificateTitle: string;
  score: number;
  grade: 'Distinction' | 'Merit' | 'Pass';
  issueDate: Date;
  verificationCode: string;
  verificationUrl: string;
  skillsCertified: string[];
}

const CertificateSchema = new Schema<ICertificate>(
  {
    certificateId: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, index: true },
    learnerName: { type: String, required: true },
    mode: { type: String, required: true },
    certificateTitle: { type: String, required: true },
    score: { type: Number, required: true },
    grade: { type: String, enum: ['Distinction', 'Merit', 'Pass'], default: 'Pass' },
    issueDate: { type: Date, default: Date.now },
    verificationCode: { type: String, required: true, unique: true },
    verificationUrl: { type: String, required: true },
    skillsCertified: { type: [String], default: ['Speaking', 'Listening', 'Reading', 'Writing'] },
  },
  { timestamps: true }
);

export const Certificate: Model<ICertificate> =
  mongoose.models.Certificate || mongoose.model<ICertificate>('Certificate', CertificateSchema);
