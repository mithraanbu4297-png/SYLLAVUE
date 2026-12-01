import { NextRequest, NextResponse } from 'next/server';
import { dbStore } from '@/lib/db-store';
import { hashPassword, signToken, AUTH_COOKIE_NAME } from '@/lib/auth';
import { sendMail } from '@/lib/mailer';
import { welcomeEmail } from '@/lib/email-templates';
import { getAppBaseUrl } from '@/lib/app-url';

export async function POST(req: NextRequest) {
  try {
    const { name, email, password, confirmPassword, agreeToTerms } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Please provide all required fields.' }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters long.' }, { status: 400 });
    }

    if (confirmPassword && password !== confirmPassword) {
      return NextResponse.json({ error: 'Passwords do not match.' }, { status: 400 });
    }

    if (!agreeToTerms) {
      return NextResponse.json({ error: 'You must agree to the Terms and Conditions.' }, { status: 400 });
    }

    const existingUser = await dbStore.findUserByEmail(email);
    if (existingUser) {
      return NextResponse.json({ error: 'An account with this email already exists.' }, { status: 409 });
    }

    const passwordHash = await hashPassword(password);
    const user = await dbStore.createUser({
      name,
      email,
      passwordHash,
      role: 'learner',
      knownLanguage: 'tamil',
    });

    const token = signToken({
      userId: user._id || user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      selectedMode: user.selectedMode,
      knownLanguage: user.knownLanguage,
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        knownLanguage: user.knownLanguage,
        selectedMode: user.selectedMode,
      },
    });

    response.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });

    // Welcome email is best-effort: sendMail never throws, so a mail outage can
    // never block account creation.
    await sendMail({
      to: user.email,
      ...welcomeEmail({ name: user.name, appUrl: getAppBaseUrl(req) }),
    });

    return response;
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: 'An unexpected error occurred during registration.' }, { status: 500 });
  }
}
