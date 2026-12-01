import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser, signToken, AUTH_COOKIE_NAME } from '@/lib/auth';
import { dbStore } from '@/lib/db-store';
import { LearningMode } from '@/lib/mode-rules';

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { mode } = await req.json();
  if (!mode || !['newbie', 'student', 'professional'].includes(mode)) {
    return NextResponse.json({ error: 'Invalid learning mode.' }, { status: 400 });
  }

  const targetMode = mode as LearningMode;
  const user = await dbStore.findUserById(session.userId);
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  // If user hasn't selected a mode yet, they can choose ANY of the three:
  // - Newbie: starts Newbie, Student and Professional locked.
  // - Student: starts Student, Newbie and Professional locked.
  // - Professional: directly starts Professional.
  if (!user.selectedMode) {
    const updatedUser = await dbStore.updateUser(session.userId, {
      selectedMode: targetMode,
      unlockedModes: [targetMode],
    } as any);

    const token = signToken({
      userId: session.userId,
      email: session.email,
      name: session.name,
      role: session.role,
      selectedMode: targetMode,
      knownLanguage: session.knownLanguage,
    });

    const response = NextResponse.json({ success: true, selectedMode: targetMode });
    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });
    return response;
  }

  // If user is attempting to change / switch mode, verify strict unlock business rules!
  const accessCheck = await dbStore.checkUserCanAccessMode(session.userId, targetMode);
  if (!accessCheck.allowed) {
    return NextResponse.json(
      {
        error: accessCheck.reason || 'Mode is locked.',
        nextStep: accessCheck.nextStep,
      },
      { status: 403 }
    );
  }

  // Mode is authorized: update selected mode
  const updatedUser = await dbStore.updateUser(session.userId, {
    selectedMode: targetMode,
  } as any);

  const token = signToken({
    userId: session.userId,
    email: session.email,
    name: session.name,
    role: session.role,
    selectedMode: targetMode,
    knownLanguage: session.knownLanguage,
  });

  const response = NextResponse.json({ success: true, selectedMode: targetMode });
  response.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60,
  });
  return response;
}
