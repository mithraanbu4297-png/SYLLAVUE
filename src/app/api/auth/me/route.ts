import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { dbStore } from '@/lib/db-store';

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ user: null });
  }

  const user = await dbStore.findUserById(session.userId);
  if (!user) {
    return NextResponse.json({ user: null });
  }

  return NextResponse.json({
    user: {
      id: user._id || user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      knownLanguage: user.knownLanguage,
      selectedMode: user.selectedMode,
      completedModes: user.completedModes || [],
      unlockedModes: user.unlockedModes || [],
      xp: user.xp || 50,
      currentStreak: user.currentStreak || 1,
      badges: user.badges || [],
      avatar: user.avatar || '',
      avatarPublicId: user.avatarPublicId || '',
    },
  });
}
