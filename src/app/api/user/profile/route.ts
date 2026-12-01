import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { dbStore } from '@/lib/db-store';
import { CloudinaryError, destroyAsset, publicIdBelongsToUser } from '@/lib/cloudinary';

function publicUser(user: any) {
  return {
    id: user._id || user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    knownLanguage: user.knownLanguage,
    selectedMode: user.selectedMode,
    avatar: user.avatar || '',
    avatarPublicId: user.avatarPublicId || '',
    xp: user.xp || 0,
    currentStreak: user.currentStreak || 1,
    badges: user.badges || [],
  };
}

export async function PATCH(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const updates: Record<string, any> = {};

  if (body.name !== undefined) {
    const name = String(body.name).trim();
    if (name.length < 2 || name.length > 80) {
      return NextResponse.json({ error: 'Name must be between 2 and 80 characters.' }, { status: 400 });
    }
    updates.name = name;
  }

  if (body.avatarUrl !== undefined) {
    const avatarUrl = String(body.avatarUrl || '');
    if (avatarUrl) {
      let parsed: URL;
      try {
        parsed = new URL(avatarUrl);
      } catch {
        return NextResponse.json({ error: 'avatarUrl must be a valid URL.' }, { status: 400 });
      }
      if (parsed.protocol !== 'https:' || parsed.hostname !== 'res.cloudinary.com') {
        return NextResponse.json(
          { error: 'avatarUrl must be an https URL on res.cloudinary.com. Upload via /api/upload first.' },
          { status: 400 }
        );
      }
      updates.avatar = avatarUrl;
      updates.avatarPublicId = typeof body.avatarPublicId === 'string' ? body.avatarPublicId : '';
    } else {
      updates.avatar = '';
      updates.avatarPublicId = '';
    }
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: 'Nothing to update. Provide name and/or avatarUrl.' }, { status: 400 });
  }

  const existing = await dbStore.findUserById(session.userId);
  if (!existing) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  // Remove the previous avatar asset when it is replaced or cleared.
  const oldPublicId = existing.avatarPublicId as string | undefined;
  if (oldPublicId && updates.avatarPublicId !== oldPublicId && publicIdBelongsToUser(oldPublicId, session.userId)) {
    try {
      await destroyAsset(oldPublicId, 'image');
    } catch (e) {
      if (!(e instanceof CloudinaryError)) console.warn('Old avatar cleanup failed:', e);
    }
  }

  const updated = await dbStore.updateUser(session.userId, updates as any);
  if (!updated) {
    return NextResponse.json({ error: 'Could not update profile.' }, { status: 500 });
  }

  return NextResponse.json({ success: true, user: publicUser(updated) });
}
