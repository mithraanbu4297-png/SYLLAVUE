import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { dbStore } from '@/lib/db-store';

/**
 * Unified submission history for the signed-in learner.
 * GET /api/user/submissions?type=writing|speaking&limit=20
 */
export async function GET(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const type = req.nextUrl.searchParams.get('type') || 'all';
  const limit = Math.min(Math.max(Number(req.nextUrl.searchParams.get('limit')) || 20, 1), 100);

  const wantWriting = type === 'all' || type === 'writing';
  const wantSpeaking = type === 'all' || type === 'speaking';

  const [writing, speaking] = await Promise.all([
    wantWriting ? dbStore.getUserWritingSubmissions(session.userId) : Promise.resolve([]),
    wantSpeaking ? dbStore.getUserSpeakingSubmissions(session.userId) : Promise.resolve([]),
  ]);

  return NextResponse.json({
    writing: writing.slice(0, limit),
    speaking: speaking.slice(0, limit),
    totals: { writing: writing.length, speaking: speaking.length },
  });
}
