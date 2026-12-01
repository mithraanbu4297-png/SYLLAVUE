import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { User } from '@/models/User';
import { Course } from '@/models/Course';
import { Exam } from '@/models/Exam';
import { Vocabulary } from '@/models/Vocabulary';
import { COURSES_CATALOG } from '@/data/coursesData';
import { VOCABULARY_LIST } from '@/data/vocabularyData';
import { EXAMS_CATALOG } from '@/data/examsData';
import { hashPassword } from '@/lib/auth';

export async function POST() {
  try {
    const conn = await connectToDatabase();
    if (!conn) {
      return NextResponse.json(
        {
          success: false,
          error: 'Could not connect to MongoDB. Please check network connection and MONGODB_URI.',
        },
        { status: 503 }
      );
    }

    // 1. Seed Administrator
    const adminEmail = 'admin@syllavue.com';
    const passwordHash = await hashPassword('AdminPassword2026!');
    await User.findOneAndUpdate(
      { email: adminEmail },
      {
        $set: {
          name: 'SYLLAVUE Administrator',
          email: adminEmail,
          passwordHash,
          role: 'admin',
          knownLanguage: 'english',
          selectedMode: 'professional',
          unlockedModes: ['newbie', 'student', 'professional'],
          completedModes: ['newbie', 'student', 'professional'],
          xp: 2500,
          currentStreak: 15,
          badges: ['welcome_learner', 'first_sentence', 'speaking_champion', 'certified_graduate'],
        },
      },
      { upsert: true, new: true }
    );

    // 2. Seed 50 Courses
    for (const c of COURSES_CATALOG) {
      await Course.findOneAndUpdate(
        { courseId: c.courseId },
        {
          $set: {
            courseId: c.courseId,
            mode: c.mode,
            orderIndex: c.orderIndex,
            title: c.title,
            tagline: c.tagline,
            description: c.description,
            iconName: c.iconName,
            category: c.category,
            difficulty: c.difficulty,
            durationHours: c.durationHours,
            lessonsCount: c.lessonsCount,
            topics: c.topics,
            skillsTaught: c.skillsTaught,
            isPublished: true,
          },
        },
        { upsert: true, new: true }
      );
    }

    // 3. Seed Vocabulary
    for (const v of VOCABULARY_LIST) {
      await Vocabulary.findOneAndUpdate(
        { wordId: v.id },
        {
          $set: {
            wordId: v.id,
            word: v.word,
            phonetic: v.phonetic,
            partOfSpeech: v.partOfSpeech,
            mode: v.mode,
            definition: v.definition,
            exampleSentence: v.exampleSentence,
            nativeTranslations: v.nativeTranslations,
            synonyms: v.synonyms,
            antonyms: v.antonyms,
            quizQuestion: v.quiz,
          },
        },
        { upsert: true, new: true }
      );
    }

    // 4. Seed Exams
    for (const [examId, examData] of Object.entries(EXAMS_CATALOG)) {
      await Exam.findOneAndUpdate(
        { examId },
        {
          $set: {
            examId,
            mode: examData.mode,
            type: examData.type,
            title: examData.title,
            description: examData.description,
            passingScore: examData.passingScore,
            durationMinutes: examData.durationMinutes,
            questions: examData.questions,
            isActive: true,
          },
        },
        { upsert: true, new: true }
      );
    }

    // 5. Gather counts from MongoDB
    const usersCount = await User.countDocuments();
    const coursesCount = await Course.countDocuments();
    const vocabCount = await Vocabulary.countDocuments();
    const examsCount = await Exam.countDocuments();

    return NextResponse.json({
      success: true,
      message: 'MongoDB successfully populated with all SYLLAVUE collections and records!',
      database: conn.connection.db?.databaseName || 'unknown',
      stats: {
        users: usersCount,
        courses: coursesCount,
        vocabulary: vocabCount,
        exams: examsCount,
      },
      mongoUriConfigured: true,
    });
  } catch (error: any) {
    console.error('MongoDB seed error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Seeding failed',
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return POST();
}
