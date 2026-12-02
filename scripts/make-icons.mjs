// Generate PWA PNG icons (same design as public/favicon.svg): node scripts/make-icons.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { deflateSync } from 'node:zlib';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'icons');
mkdirSync(out, { recursive: true });

const BRAND = [0x7b, 0x33, 0x39];
const INK = [0xf5, 0xf0, 0xed];
const BG = [0x19, 0x17, 0x19];

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
};
function png(size, pixel) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = pixel(x + 0.5, y + 0.5);
      const o = y * (size * 4 + 1) + 1 + x * 4;
      raw[o] = r; raw[o + 1] = g; raw[o + 2] = b; raw[o + 3] = a;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// Shapes in a 32-unit design space (matches favicon.svg): rounded square + three bars.
const inRoundRect = (x, y, x0, y0, w, h, r) => {
  const cx = Math.min(Math.max(x, x0 + r), x0 + w - r);
  const cy = Math.min(Math.max(y, y0 + r), y0 + h - r);
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
};
const onBar = (x, y) => [[9, 11, 23], [9, 16, 23], [9, 21, 18]].some(([xa, yy, xb]) => {
  const cx = Math.min(Math.max(x, xa), xb);
  return (x - cx) ** 2 + (y - yy) ** 2 <= 1.3 ** 2;
});
const SS = 4; // supersampling for smooth edges
function render(size, { maskable }) {
  return png(size, (px, py) => {
    let brand = 0, ink = 0;
    for (let i = 0; i < SS; i++) for (let j = 0; j < SS; j++) {
      // maskable: full-bleed background, artwork inside the 80% safe zone
      const scale = maskable ? 32 / (size * 0.72) : 32 / size;
      const off = maskable ? (size - size * 0.72) / 2 : 0;
      const x = (px - 0.5 + (i + 0.5) / SS - off) * scale;
      const y = (py - 0.5 + (j + 0.5) / SS - off) * scale;
      if (onBar(x, y) && inRoundRect(x, y, 2, 2, 28, 28, 7)) ink++;
      else if (inRoundRect(x, y, 2, 2, 28, 28, 7)) brand++;
    }
    const n = SS * SS;
    const fa = (ink + brand) / n;
    const mix = (c) => Math.round((c * 1) | 0);
    if (maskable) {
      const t = ink / n, u = brand / n, v = 1 - t - u;
      return [0, 1, 2].map((k) => mix(INK[k] * t + BRAND[k] * u + BG[k] * v)).concat(255);
    }
    if (!fa) return [0, 0, 0, 0];
    const t = ink / (ink + brand);
    return [0, 1, 2].map((k) => mix(INK[k] * t + BRAND[k] * (1 - t))).concat(Math.round(fa * 255));
  });
}

writeFileSync(join(out, 'icon-192.png'), render(192, { maskable: false }));
writeFileSync(join(out, 'icon-512.png'), render(512, { maskable: false }));
writeFileSync(join(out, 'icon-maskable-512.png'), render(512, { maskable: true }));
console.log('✓ wrote public/icons/icon-192.png, icon-512.png, icon-maskable-512.png');
