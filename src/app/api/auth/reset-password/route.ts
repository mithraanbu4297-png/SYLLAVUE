import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { dbStore } from '@/lib/db-store';
import { hashPassword } from '@/lib/auth';
import { sendMail } from '@/lib/mailer';
import { passwordChangedEmail } from '@/lib/email-templates';
import { getAppBaseUrl } from '@/lib/app-url';

export async function POST(req: NextRequest) {
  const { token, password } = await req.json().catch(() => ({}));

  if (!token || typeof token !== 'string') {
    return NextResponse.json({ error: 'Reset token is required.' }, { status: 400 });
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    return NextResponse.json({ error: 'Password must be at least 6 characters long.' }, { status: 400 });
  }

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const user = await dbStore.findUserByResetToken(tokenHash);
  if (!user) {
    return NextResponse.json({ error: 'This reset link is invalid or has expired.' }, { status: 400 });
  }

  const userId = user._id || user.id;
  const passwordHash = await hashPassword(password);
  await dbStore.updateUser(userId, { passwordHash } as any);
  await dbStore.clearResetToken(userId);

  await sendMail({
    to: user.email,
    ...passwordChangedEmail({
      name: user.name,
      changedAt: new Date(),
      appUrl: getAppBaseUrl(req),
      wasReset: true,
    }),
  });

  return NextResponse.json({ success: true, message: 'Password updated. You can sign in now.' });
}
