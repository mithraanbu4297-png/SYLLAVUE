import { NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import { getCloudinaryStatus } from '@/lib/cloudinary';

export async function GET() {
  const session = await getSessionUser();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  return NextResponse.json({ cloudinary: getCloudinaryStatus() });
}
