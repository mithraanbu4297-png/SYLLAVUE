import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { dbStore } from '@/lib/db-store';

function clampPercent(value: unknown): number | null {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || n > 100) return null;
  return Math.round(n);
}

export async function GET() {
  const session = await getSessionUser();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }
  return NextResponse.json({ settings: await dbStore.getSettings() });
}

export async function PATCH(req: NextRequest) {
  const session = await getSessionUser();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const updates: { coursePassThreshold?: number; finalExamPassThreshold?: number } = {};

  if (body.coursePassThreshold !== undefined) {
    const v = clampPercent(body.coursePassThreshold);
    if (v === null) return NextResponse.json({ error: 'coursePassThreshold must be 0-100.' }, { status: 400 });
    updates.coursePassThreshold = v;
  }
  if (body.finalExamPassThreshold !== undefined) {
    const v = clampPercent(body.finalExamPassThreshold);
    if (v === null) return NextResponse.json({ error: 'finalExamPassThreshold must be 0-100.' }, { status: 400 });
    updates.finalExamPassThreshold = v;
  }
  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: 'Nothing to update.' }, { status: 400 });
  }

  const settings = await dbStore.saveSettings(updates, session.email);
  return NextResponse.json({ success: true, settings });
}
