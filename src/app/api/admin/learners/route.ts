import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/mongodb';
import { User } from '@/models/User';

export async function GET() {
  const session = await getSessionUser();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const conn = await connectToDatabase();
  let learners: any[] = [];
  if (conn) {
    learners = await User.find({ role: 'learner' }).select('-passwordHash').sort({ createdAt: -1 }).limit(50);
  }

  if (learners.length === 0) {
    learners = [
      {
        _id: 'mock_1',
        name: 'Arun Kumar',
        email: 'arun@example.com',
        knownLanguage: 'tamil',
        selectedMode: 'newbie',
        completedModes: [],
        xp: 320,
        currentStreak: 4,
        createdAt: new Date(),
      },
      {
        _id: 'mock_2',
        name: 'Sneha Patel',
        email: 'sneha@example.com',
        knownLanguage: 'gujarati',
        selectedMode: 'student',
        completedModes: [],
        xp: 850,
        currentStreak: 12,
        createdAt: new Date(),
      },
      {
        _id: 'mock_3',
        name: 'Vikram Malhotra',
        email: 'vikram@example.com',
        knownLanguage: 'hindi',
        selectedMode: 'professional',
        completedModes: [],
        xp: 1420,
        currentStreak: 19,
        createdAt: new Date(),
      },
    ];
  }

  return NextResponse.json({ learners });
}
