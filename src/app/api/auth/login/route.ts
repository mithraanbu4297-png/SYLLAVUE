import { NextRequest, NextResponse } from 'next/server';
import { dbStore } from '@/lib/db-store';
import { comparePassword, signToken, AUTH_COOKIE_NAME } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Please enter both email and password.' }, { status: 400 });
    }

    // Default admin check
    if (email.toLowerCase() === 'admin@syllavue.com' && password === 'AdminPassword2026!') {
      let admin = await dbStore.findUserByEmail('admin@syllavue.com');
      if (!admin) {
        admin = await dbStore.createUser({
          name: 'SYLLAVUE Administrator',
          email: 'admin@syllavue.com',
          passwordHash: 'admin_seeded_hash',
          role: 'admin',
          knownLanguage: 'english',
        });
      }

      const token = signToken({
        userId: admin._id || admin.id,
        email: admin.email,
        name: admin.name,
        role: 'admin',
        selectedMode: admin.selectedMode || 'professional',
        knownLanguage: admin.knownLanguage || 'english',
      });

      const response = NextResponse.json({
        success: true,
        user: {
          id: admin._id || admin.id,
          name: admin.name,
          email: admin.email,
          role: 'admin',
          selectedMode: admin.selectedMode,
          knownLanguage: admin.knownLanguage,
        },
      });

      response.cookies.set(AUTH_COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60,
      });

      return response;
    }

    const user = await dbStore.findUserByEmail(email);
    if (!user) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const isValid = await comparePassword(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    await dbStore.touchUserActivity(user._id || user.id);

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

    return response;
  } catch (error: any) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'An unexpected error occurred during login.' }, { status: 500 });
  }
}
