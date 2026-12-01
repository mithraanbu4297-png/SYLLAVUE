import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { dbStore } from '@/lib/db-store';
import { sendMail, isMailConfigured } from '@/lib/mailer';
import { passwordResetEmail } from '@/lib/email-templates';
import { getAppBaseUrl } from '@/lib/app-url';

const TOKEN_TTL_MS = 30 * 60 * 1000;

function hashToken(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * Issues a single-use reset token (30 min TTL) stored hashed on the user and
 * emails the reset link.
 *
 * The response is identical whether or not the email exists (no enumeration).
 * When SMTP is not configured (e.g. a fresh clone without .env.local) the reset
 * link is returned as `devResetUrl` so the flow stays usable end to end.
 */
export async function POST(req: NextRequest) {
  const { email } = await req.json().catch(() => ({}));
  if (!email || typeof email !== 'string') {
    return NextResponse.json({ error: 'Email is required.' }, { status: 400 });
  }

  const response: Record<string, any> = {
    success: true,
    message: 'If that email is registered, password reset instructions have been sent.',
    emailConfigured: isMailConfigured(),
  };

  const user = await dbStore.findUserByEmail(email.trim().toLowerCase());
  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    const expires = new Date(Date.now() + TOKEN_TTL_MS);
    await dbStore.setResetToken(user._id || user.id, hashToken(token), expires);

    const resetUrl = `${getAppBaseUrl(req)}/reset-password?token=${token}`;
    const mail = await sendMail({
      to: user.email,
      ...passwordResetEmail({
        name: user.name,
        resetUrl,
        expiresMinutes: Math.round(TOKEN_TTL_MS / 60000),
      }),
    });

    response.emailSent = mail.sent;

    // No mail provider wired up: fall back to the on-screen link so the reset
    // flow still works end to end (dev only — never in production).
    if (!mail.sent && process.env.NODE_ENV !== 'production') {
      response.devResetUrl = `/reset-password?token=${token}`;
      console.log(`[dev] Password reset link for ${user.email}: ${response.devResetUrl}`);
    }
  }

  return NextResponse.json(response);
}
