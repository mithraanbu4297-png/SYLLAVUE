import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { mailStatus, verifyMailConnection } from '@/lib/mailer';

/** GET /api/admin/email — SMTP configuration snapshot (secrets masked).
 *  Add ?verify=1 to run a live SMTP handshake instead of just reading env. */
export async function GET(req: NextRequest) {
  const session = await getSessionUser();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const status = mailStatus();
  if (req.nextUrl.searchParams.get('verify') === '1') {
    const check = await verifyMailConnection();
    return NextResponse.json({ email: { ...status, ...check } });
  }

  return NextResponse.json({ email: status });
}
