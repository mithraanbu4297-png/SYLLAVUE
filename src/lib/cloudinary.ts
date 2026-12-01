/**
 * SYLLAVUE Cloudinary service.
 *
 * Uses the Cloudinary REST API directly (signed uploads / destroys) so no extra
 * SDK dependency is needed. Credentials come only from env:
 * CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET.
 */

import crypto from 'crypto';

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || '';
const API_KEY = process.env.CLOUDINARY_API_KEY || '';
const API_SECRET = process.env.CLOUDINARY_API_SECRET || '';

export const UPLOAD_ROOT = 'syllavue';

export type UploadKind = 'avatar' | 'handwriting' | 'speaking-audio' | 'certificate' | 'media';

export interface UploadRule {
  resourceType: 'image' | 'video' | 'raw';
  folder: string;
  maxBytes: number;
  mimeTypes: string[];
}

export const UPLOAD_RULES: Record<UploadKind, UploadRule> = {
  avatar: {
    resourceType: 'image',
    folder: `${UPLOAD_ROOT}/avatars`,
    maxBytes: 2 * 1024 * 1024,
    mimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
  },
  handwriting: {
    resourceType: 'image',
    folder: `${UPLOAD_ROOT}/handwriting`,
    maxBytes: 4 * 1024 * 1024,
    mimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
  },
  'speaking-audio': {
    resourceType: 'video',
    folder: `${UPLOAD_ROOT}/speaking`,
    maxBytes: 8 * 1024 * 1024,
    mimeTypes: ['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/wav', 'audio/x-m4a'],
  },
  certificate: {
    resourceType: 'image',
    folder: `${UPLOAD_ROOT}/certificates`,
    maxBytes: 4 * 1024 * 1024,
    mimeTypes: ['image/png', 'image/jpeg', 'image/webp'],
  },
  media: {
    resourceType: 'image',
    folder: `${UPLOAD_ROOT}/media`,
    maxBytes: 5 * 1024 * 1024,
    mimeTypes: ['image/png', 'image/jpeg', 'image/webp', 'image/gif'],
  },
};

export class CloudinaryError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.name = 'CloudinaryError';
    this.status = status;
  }
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(CLOUD_NAME && API_KEY && API_SECRET);
}

export function isUploadKind(value: string): value is UploadKind {
  return Object.prototype.hasOwnProperty.call(UPLOAD_RULES, value);
}

/** Cloudinary signature: sorted params joined with `&`, then API secret, SHA-1. */
function signParams(params: Record<string, string | number>): string {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');
  return crypto.createHash('sha1').update(toSign + API_SECRET).digest('hex');
}

function assertConfigured() {
  if (!isCloudinaryConfigured()) {
    throw new CloudinaryError(
      'Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.',
      503
    );
  }
}

export interface UploadResult {
  url: string;
  publicId: string;
  resourceType: string;
  format?: string;
  bytes: number;
  width?: number;
  height?: number;
  duration?: number;
}

/**
 * Validate the file against the kind's rules and upload it to
 * `syllavue/<kind>/<userId>/<timestamp>-<random>`.
 */
export async function uploadBuffer(input: {
  buffer: Buffer;
  mimeType: string;
  kind: UploadKind;
  userId: string;
  tags?: string[];
}): Promise<UploadResult> {
  assertConfigured();

  const rule = UPLOAD_RULES[input.kind];
  if (!rule) throw new CloudinaryError(`Unknown upload kind: ${input.kind}`);

  const mimeType = (input.mimeType || '').toLowerCase().split(';')[0].trim();
  if (!rule.mimeTypes.includes(mimeType)) {
    throw new CloudinaryError(
      `Unsupported file type for ${input.kind}. Allowed: ${rule.mimeTypes.join(', ')}.`
    );
  }
  if (input.buffer.length === 0) throw new CloudinaryError('The uploaded file is empty.');
  if (input.buffer.length > rule.maxBytes) {
    throw new CloudinaryError(
      `File is too large. Max ${Math.round(rule.maxBytes / (1024 * 1024))} MB for ${input.kind}.`
    );
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = `${rule.folder}/${input.userId}`;

  const signed: Record<string, string | number> = { timestamp, folder };
  if (input.tags?.length) signed.tags = input.tags.join(',');

  const form = new FormData();
  form.append('file', `data:${mimeType};base64,${input.buffer.toString('base64')}`);
  form.append('api_key', API_KEY);
  form.append('timestamp', String(timestamp));
  form.append('folder', folder);
  if (signed.tags) form.append('tags', String(signed.tags));
  form.append('signature', signParams(signed));

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${rule.resourceType}/upload`,
    { method: 'POST', body: form }
  );

  const data: any = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new CloudinaryError(data?.error?.message || `Cloudinary upload failed (${res.status}).`, 502);
  }

  return {
    url: data.secure_url || data.url,
    publicId: data.public_id,
    resourceType: data.resource_type || rule.resourceType,
    format: data.format,
    bytes: data.bytes ?? input.buffer.length,
    width: data.width,
    height: data.height,
    duration: data.duration,
  };
}

/** Delete an asset. Only assets inside the user's own folders are allowed. */
export async function destroyAsset(publicId: string, resourceType: string = 'image'): Promise<boolean> {
  assertConfigured();
  if (!publicId) throw new CloudinaryError('publicId is required.');

  const timestamp = Math.floor(Date.now() / 1000);
  const signed = { public_id: publicId, timestamp };
  const form = new FormData();
  form.append('public_id', publicId);
  form.append('api_key', API_KEY);
  form.append('timestamp', String(timestamp));
  form.append('signature', signParams(signed));

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${resourceType}/destroy`,
    { method: 'POST', body: form }
  );
  const data: any = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new CloudinaryError(data?.error?.message || `Cloudinary delete failed (${res.status}).`, 502);
  }
  return data.result === 'ok' || data.result === 'not found';
}

/** Owners are encoded in the folder path, e.g. syllavue/avatars/<userId>/... */
export function publicIdBelongsToUser(publicId: string, userId: string): boolean {
  return publicId.includes(`/${userId}/`) || publicId.includes(`/${userId}`);
}

/** Small status payload used by the admin settings panel. */
export function getCloudinaryStatus() {
  return {
    configured: isCloudinaryConfigured(),
    cloudName: CLOUD_NAME || null,
    uploadPreset: process.env.CLOUDINARY_UPLOAD_PRESET || null,
    kinds: Object.fromEntries(
      Object.entries(UPLOAD_RULES).map(([kind, rule]) => [
        kind,
        { folder: rule.folder, resourceType: rule.resourceType, maxMB: Math.round(rule.maxBytes / (1024 * 1024)) },
      ])
    ),
  };
}
