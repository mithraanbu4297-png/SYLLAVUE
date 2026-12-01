/**
 * Generates the SYLLAVUE favicon assets (PNG + multi-resolution ICO) with no dependencies.
 *
 * Brand source: tailwind.config.ts (navy-900 #0b192c, brand-blue #2563eb, brand-purple #7c3aed),
 * same diagonal gradient used by the navbar logo tile (`bg-gradient-to-tr from-navy-900
 * via-brand-blue to-brand-purple`). The mark is a geometric "S" drawn as a single stroked path.
 *
 * Usage: node scripts/generate-favicon.mjs
 * Writes: src/app/favicon.ico, src/app/icon.png, src/app/apple-icon.png
 * (src/app/icon.svg is the hand-authored vector source of the same artwork.)
 */
import zlib from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const APP_DIR = path.join(ROOT, 'src', 'app');

/* ------------------------------------------------------------------ brand ---- */
const NAVY = [0x0b, 0x19, 0x2c];
const BLUE = [0x25, 0x63, 0xeb];
const PURPLE = [0x7c, 0x3a, 0xed];

/** Linear bottom-left -> top-right ramp: navy-900 -> brand-blue -> brand-purple. */
function brandColor(t) {
  const a = Math.min(Math.max(t, 0), 1);
  if (a < 0.5) return mix(NAVY, BLUE, a / 0.5);
  return mix(BLUE, PURPLE, (a - 0.5) / 0.5);
}

function mix(c1, c2, t) {
  return [
    c1[0] + (c2[0] - c1[0]) * t,
    c1[1] + (c2[1] - c1[1]) * t,
    c1[2] + (c2[2] - c1[2]) * t,
  ];
}

/* ------------------------------------------------------------------- art ---- */
// Design space is 512x512. Each entry after the first point is one cubic segment:
// [c1x, c1y, c2x, c2y, x, y]
const S_START = [344, 174];
const S_CURVES = [
  [344, 128, 306, 110, 256, 110], // up and over the top
  [200, 110, 160, 140, 160, 186], // down the left shoulder
  [160, 228, 196, 246, 256, 256], // through the spine
  [316, 266, 352, 284, 352, 326], // out to the right shoulder
  [352, 372, 312, 402, 256, 402], // around the bottom
  [206, 402, 168, 384, 168, 338], // up to the lower terminal
];

const STROKE_RATIO = 56 / 512; // stroke width relative to the square
const RADIUS_RATIO = 112 / 512; // corner radius relative to the square

/** Optical tuning so the S stays legible at 16-32px. */
function optics(size) {
  if (size >= 128) return { scale: 1, stroke: 0.1094 };
  if (size >= 48) return { scale: 1.06, stroke: 0.126 };
  if (size >= 32) return { scale: 1.12, stroke: 0.152 };
  return { scale: 1.22, stroke: 0.2 };
}

function cubicAt(p0, c1, c2, p3, t) {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return [
    a * p0[0] + b * c1[0] + c * c2[0] + d * p3[0],
    a * p0[1] + b * c1[1] + c * c2[1] + d * p3[1],
  ];
}

/** Flattens the stroke centre-line into points scaled into `size` pixels. */
function outline(size, scale) {
  const k = (size / 512) * scale;
  const toScreen = ([x, y]) => [
    (x - 256) * k + size / 2,
    (y - 256) * k + size / 2,
  ];
  const pts = [toScreen(S_START)];
  let prev = S_START;
  for (const [c1x, c1y, c2x, c2y, x, y] of S_CURVES) {
    const c1 = [c1x, c1y];
    const c2 = [c2x, c2y];
    const end = [x, y];
    for (let i = 1; i <= 64; i++) {
      pts.push(toScreen(cubicAt(prev, c1, c2, end, i / 64)));
    }
    prev = end;
  }
  return pts;
}

function segmentDistance(px, py, ax, ay, bx, by) {
  const vx = bx - ax;
  const vy = by - ay;
  const wx = px - ax;
  const wy = py - ay;
  const len2 = vx * vx + vy * vy;
  let t = len2 > 0 ? (wx * vx + wy * vy) / len2 : 0;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  const dx = px - (ax + vx * t);
  const dy = py - (ay + vy * t);
  return Math.sqrt(dx * dx + dy * dy);
}

/** Renders one square icon as straight-alpha RGBA. */
function render(size) {
  const { scale, stroke } = optics(size);
  const pts = outline(size, scale);
  const half = (stroke * size) / 2;
  const radius = RADIUS_RATIO * size;

  // Signed distance to the S centre-line, accumulated only inside each segment's band.
  const dist = new Float32Array(size * size).fill(1e9);
  const reach = half + 1.5;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - reach));
    const x1 = Math.min(size - 1, Math.ceil(Math.max(ax, bx) + reach));
    const y0 = Math.max(0, Math.floor(Math.min(ay, by) - reach));
    const y1 = Math.min(size - 1, Math.ceil(Math.max(ay, by) + reach));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const px = x + 0.5;
        const py = y + 0.5;
        const d = segmentDistance(px, py, ax, ay, bx, by);
        const idx = y * size + x;
        if (d < dist[idx]) dist[idx] = d;
      }
    }
  }

  const out = Buffer.alloc(size * size * 4);
  const cx = size / 2;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const px = x + 0.5;
      const py = y + 0.5;

      // Rounded-square coverage (anti-aliased signed distance field).
      const qx = Math.abs(px - cx) - (cx - radius);
      const qy = Math.abs(py - cx) - (cx - radius);
      const outer =
        Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - radius;
      const bgAlpha = clamp(0.5 - outer, 0, 1);

      const t = (px / size + (1 - py / size)) / 2;
      const bg = brandColor(t);

      const sCov = clamp(half + 0.5 - dist[y * size + x], 0, 1);
      const idx = (y * size + x) * 4;

      out[idx] = Math.round(bg[0] + (255 - bg[0]) * sCov);
      out[idx + 1] = Math.round(bg[1] + (255 - bg[1]) * sCov);
      out[idx + 2] = Math.round(bg[2] + (255 - bg[2]) * sCov);
      out[idx + 3] = Math.round(255 * bgAlpha);
    }
  }
  return out;
}

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

/* ------------------------------------------------------------------- PNG ---- */
const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodePNG(size, rgba) {
  const stride = size * 4;
  const raw = Buffer.alloc((stride + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (stride + 1)] = 0; // filter: none
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

/* ------------------------------------------------------------------- ICO ---- */
function encodeICO(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2); // icon
  header.writeUInt16LE(images.length, 4);

  const dir = Buffer.alloc(16 * images.length);
  let offset = header.length + dir.length;
  images.forEach(({ size, png }, i) => {
    const at = i * 16;
    dir[at] = size >= 256 ? 0 : size;
    dir[at + 1] = size >= 256 ? 0 : size;
    dir[at + 2] = 0; // palette
    dir[at + 3] = 0;
    dir.writeUInt16LE(1, at + 4); // colour planes
    dir.writeUInt16LE(32, at + 6); // bits per pixel
    dir.writeUInt32LE(png.length, at + 8);
    dir.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });

  return Buffer.concat([header, dir, ...images.map((i) => i.png)]);
}

/* ------------------------------------------------------------------ main ---- */
const files = [
  { name: 'icon.png', size: 512 },
  { name: 'apple-icon.png', size: 180 },
];

for (const { name, size } of files) {
  const png = encodePNG(size, render(size));
  fs.writeFileSync(path.join(APP_DIR, name), png);
  console.log(`wrote src/app/${name} (${size}x${size}, ${png.length} bytes)`);
}

const ico = encodeICO([16, 32, 48, 64].map((size) => ({ size, png: encodePNG(size, render(size)) })));
fs.writeFileSync(path.join(APP_DIR, 'favicon.ico'), ico);
console.log(`wrote src/app/favicon.ico (16/32/48/64, ${ico.length} bytes)`);
