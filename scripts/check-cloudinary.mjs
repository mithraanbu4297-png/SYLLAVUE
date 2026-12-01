/**
 * Cloudinary connectivity self-test.
 *
 * Verifies the env credentials by signing a real upload of a 1x1 PNG and then
 * destroying it again, so nothing is left in the account.
 *
 * Run with: npm run cloud:check
 */

import crypto from 'crypto';

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || '';
const API_KEY = process.env.CLOUDINARY_API_KEY || '';
const API_SECRET = process.env.CLOUDINARY_API_SECRET || '';

const FOLDER = 'syllavue/healthcheck';
const PNG_1X1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

function signParams(params) {
  const toSign = Object.keys(params)
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join('&');
  return crypto.createHash('sha1').update(toSign + API_SECRET).digest('hex');
}

function mask(value) {
  if (!value) return '(missing)';
  return `${value.slice(0, 4)}${'*'.repeat(Math.max(0, value.length - 4))}`;
}

async function main() {
  console.log('Cloudinary configuration');
  console.log(`  cloud name : ${CLOUD_NAME || '(missing)'}`);
  console.log(`  api key    : ${mask(API_KEY)}`);
  console.log(`  api secret : ${API_SECRET ? '(set)' : '(missing)'}`);

  if (!CLOUD_NAME || !API_KEY || !API_SECRET) {
    console.error('\nMissing credentials. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and');
    console.error('CLOUDINARY_API_SECRET in .env.local, then re-run `npm run cloud:check`.');
    process.exit(1);
  }

  console.log('\n1. Uploading a 1x1 test image...');
  const timestamp = Math.floor(Date.now() / 1000);
  const signed = { timestamp, folder: FOLDER };

  const form = new FormData();
  form.append('file', `data:image/png;base64,${PNG_1X1.toString('base64')}`);
  form.append('api_key', API_KEY);
  form.append('timestamp', String(timestamp));
  form.append('folder', FOLDER);
  form.append('signature', signParams(signed));

  const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`, {
    method: 'POST',
    body: form,
  });
  const upload = await uploadRes.json().catch(() => ({}));

  if (!uploadRes.ok) {
    console.error(`   Upload failed (${uploadRes.status}): ${upload?.error?.message || 'unknown error'}`);
    process.exit(1);
  }
  console.log(`   OK  ${upload.secure_url}`);
  console.log(`       public_id: ${upload.public_id}`);

  console.log('\n2. Deleting the test image...');
  const destroyTimestamp = Math.floor(Date.now() / 1000);
  const destroyForm = new FormData();
  destroyForm.append('public_id', upload.public_id);
  destroyForm.append('api_key', API_KEY);
  destroyForm.append('timestamp', String(destroyTimestamp));
  destroyForm.append(
    'signature',
    signParams({ public_id: upload.public_id, timestamp: destroyTimestamp })
  );

  const destroyRes = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${upload.resource_type || 'image'}/destroy`,
    { method: 'POST', body: destroyForm }
  );
  const destroy = await destroyRes.json().catch(() => ({}));

  if (!destroyRes.ok || (destroy.result !== 'ok' && destroy.result !== 'not found')) {
    console.error(`   Delete failed: ${destroy?.error?.message || destroy.result || destroyRes.status}`);
    process.exit(1);
  }
  console.log(`   OK  result=${destroy.result}`);

  console.log('\nCloudinary is configured and reachable.');
  process.exit(0);
}

main().catch((err) => {
  console.error('Cloudinary check failed:', err?.message || err);
  process.exit(1);
});
