import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser, hashPassword, comparePassword } from '@/lib/auth';
import { dbStore } from '@/lib/db-store';
import { sendMail } from '@/lib/mailer';
import { passwordChangedEmail } from '@/lib/email-templates';
import { getAppBaseUrl } from '@/lib/app-url';

export async function PATCH(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { currentPassword, newPassword } = await req.json().catch(() => ({}));
  if (!currentPassword || !newPassword) {
    return NextResponse.json({ error: 'Current and new password are required.' }, { status: 400 });
  }
  if (String(newPassword).length < 6) {
    return NextResponse.json({ error: 'New password must be at least 6 characters long.' }, { status: 400 });
  }

  const user = await dbStore.findUserById(session.userId);
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  const valid = await comparePassword(currentPassword, user.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });
  }

  await dbStore.updateUser(session.userId, { passwordHash: await hashPassword(newPassword) } as any);

  await sendMail({
    to: user.email,
    ...passwordChangedEmail({
      name: user.name,
      changedAt: new Date(),
      appUrl: getAppBaseUrl(req),
    }),
  });

  return NextResponse.json({ success: true, message: 'Password changed.' });
}
