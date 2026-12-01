import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IVocabulary extends Document {
  wordId: string;
  word: string;
  phonetic: string;
  partOfSpeech: string;
  mode: 'newbie' | 'student' | 'professional';
  definition: string;
  exampleSentence: string;
  nativeTranslations: Record<string, string>;
  synonyms: string[];
  antonyms: string[];
  quizQuestion: {
    question: string;
    options: string[];
    correctIndex: number;
  };
}

const VocabularySchema = new Schema<IVocabulary>(
  {
    wordId: { type: String, required: true, unique: true, index: true },
    word: { type: String, required: true, index: true },
    phonetic: { type: String, default: '' },
    partOfSpeech: { type: String, default: 'noun' },
    mode: { type: String, required: true, index: true },
    definition: { type: String, required: true },
    exampleSentence: { type: String, required: true },
    nativeTranslations: { type: Schema.Types.Mixed, default: {} },
    synonyms: { type: [String], default: [] },
    antonyms: { type: [String], default: [] },
    quizQuestion: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

export const Vocabulary: Model<IVocabulary> =
  mongoose.models.Vocabulary || mongoose.model<IVocabulary>('Vocabulary', VocabularySchema);
