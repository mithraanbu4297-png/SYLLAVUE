import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser, signToken, AUTH_COOKIE_NAME } from '@/lib/auth';
import { dbStore } from '@/lib/db-store';

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { languageId } = await req.json();
  if (!languageId) {
    return NextResponse.json({ error: 'Please select a language.' }, { status: 400 });
  }

  const updatedUser = await dbStore.updateUser(session.userId, { knownLanguage: languageId } as any);

  // Update JWT cookie with new known language
  const token = signToken({
    userId: session.userId,
    email: session.email,
    name: session.name,
    role: session.role,
    selectedMode: session.selectedMode,
    knownLanguage: languageId,
  });

  const response = NextResponse.json({ success: true, knownLanguage: languageId });
  response.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60,
  });

  return response;
}
