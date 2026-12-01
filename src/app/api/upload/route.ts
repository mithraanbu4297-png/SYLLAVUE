import { NextRequest, NextResponse } from 'next/server';
import { getSessionUser } from '@/lib/auth';
import {
  CloudinaryError,
  destroyAsset,
  isCloudinaryConfigured,
  isUploadKind,
  publicIdBelongsToUser,
  uploadBuffer,
} from '@/lib/cloudinary';

export const runtime = 'nodejs';

export async function GET() {
  return NextResponse.json({
    configured: isCloudinaryConfigured(),
    message: isCloudinaryConfigured()
      ? 'Cloudinary is configured.'
      : 'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.',
  });
}

export async function POST(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const form = await req.formData();
    const file = form.get('file');
    const rawKind = String(form.get('kind') || 'media');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No file provided. Send multipart field "file".' }, { status: 400 });
    }
    if (!isUploadKind(rawKind)) {
      return NextResponse.json({ error: `Invalid upload kind: ${rawKind}` }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const upload = await uploadBuffer({
      buffer,
      mimeType: file.type || 'application/octet-stream',
      kind: rawKind,
      userId: session.userId,
      tags: [rawKind, session.role],
    });

    return NextResponse.json({ success: true, upload });
  } catch (error: any) {
    if (error instanceof CloudinaryError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error('Upload error:', error);
    return NextResponse.json({ error: 'Upload failed.' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { publicId, resourceType } = await req.json();
    if (!publicId || typeof publicId !== 'string') {
      return NextResponse.json({ error: 'publicId is required.' }, { status: 400 });
    }
    if (!publicIdBelongsToUser(publicId, session.userId)) {
      return NextResponse.json({ error: 'You can only delete your own uploads.' }, { status: 403 });
    }

    const removed = await destroyAsset(publicId, resourceType || 'image');
    return NextResponse.json({ success: removed });
  } catch (error: any) {
    if (error instanceof CloudinaryError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    console.error('Upload delete error:', error);
    return NextResponse.json({ error: 'Delete failed.' }, { status: 500 });
  }
}
