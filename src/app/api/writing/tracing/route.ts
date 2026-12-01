import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { dbStore } from '@/lib/db-store';

/**
 * Saves a handwriting/canvas tracing attempt. The image itself is uploaded
 * first through POST /api/upload (kind=handwriting), then referenced here.
 */
export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { target, imageUrl, imagePublicId } = await req.json().catch(() => ({}));
  if (!target || typeof target !== 'string') {
    return NextResponse.json({ error: 'target is required.' }, { status: 400 });
  }
  if (imageUrl && (!imageUrl.startsWith('https://res.cloudinary.com/') || !imagePublicId)) {
    return NextResponse.json(
      { error: 'imageUrl must be a Cloudinary URL and imagePublicId is required.' },
      { status: 400 }
    );
  }

  const user = await dbStore.findUserById(session.userId);
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  const submission = await dbStore.saveWritingSubmission({
    userId: session.userId,
    mode: (user.selectedMode || 'newbie') as any,
    promptTitle: `Canvas tracing: ${target}`,
    taskType: 'alphabet_tracing',
    userText: target,
    score: 100,
    imageUrl: imageUrl || '',
    imagePublicId: imagePublicId || '',
    evaluation: {
      spellingErrors: [],
      grammarErrors: [],
      vocabularySuggestions: [],
      sentenceStructure: 'Handwriting practice',
      improvedVersion: '',
      overallFeedback: `Saved handwriting practice for "${target}".`,
    } as any,
  });

  const fresh = await dbStore.findUserById(session.userId);
  if (fresh) {
    await dbStore.updateUser(session.userId, { xp: (fresh.xp || 0) + 15 } as any);
  }

  return NextResponse.json({ success: true, submission });
}
