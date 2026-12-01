import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { dbStore } from '@/lib/db-store';

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { courseId, mode, stage, score } = await req.json();

  if (!courseId || !mode || !stage) {
    return NextResponse.json({ error: 'Missing required parameters.' }, { status: 400 });
  }

  const validStages = ['learn', 'understand', 'practice', 'apply', 'aiFeedback', 'test'];
  if (!validStages.includes(stage)) {
    return NextResponse.json({ error: 'Invalid course stage.' }, { status: 400 });
  }

  // Save stage progress (uses the admin-configured course pass threshold)
  const settings = await dbStore.getSettings();
  const updatedProgress = await dbStore.saveCourseProgress(
    session.userId,
    courseId,
    mode,
    stage,
    score,
    settings.coursePassThreshold
  );

  // Award XP for stage completion
  const user = await dbStore.findUserById(session.userId);
  if (user) {
    const xpGained = stage === 'test' ? 50 : 20;
    await dbStore.updateUser(session.userId, {
      xp: (user.xp || 0) + xpGained,
    } as any);
  }

  return NextResponse.json({
    success: true,
    progress: updatedProgress,
    isCompleted: updatedProgress.completed,
  });
}
