/**
 * Client-side helper for POST /api/upload.
 * Keep in sync with UPLOAD_RULES in src/lib/cloudinary.ts.
 */

export type ClientUploadKind = 'avatar' | 'handwriting' | 'speaking-audio' | 'certificate' | 'media';

export interface UploadedAsset {
  url: string;
  publicId: string;
  resourceType: string;
  format?: string;
  bytes: number;
  width?: number;
  height?: number;
  duration?: number;
}

export async function uploadFile(file: Blob, kind: ClientUploadKind, filename = 'upload'): Promise<UploadedAsset> {
  const form = new FormData();
  form.append('file', file, filename);
  form.append('kind', kind);

  const res = await fetch('/api/upload', { method: 'POST', body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Upload failed (${res.status}).`);
  }
  return data.upload as UploadedAsset;
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',');
  const mime = /data:([^;]+)/.exec(header)?.[1] || 'image/png';
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export async function deleteUpload(publicId: string, resourceType = 'image'): Promise<boolean> {
  const res = await fetch('/api/upload', {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ publicId, resourceType }),
  });
  return res.ok;
}
