// Pure-Node PNG icon generator for "Kingdom Counter" — no external deps.
// Draws a stack of literature (white rounded bars) on the app's purple
// background. Supersampled edges. Same PNG encoder as the Vent icons.
const zlib = require('zlib');
const fs = require('fs');

// ── PNG encoding (truecolor + alpha, 8-bit) ──
function crc32(buf) {
  let c, table = crc32.table || (crc32.table = (() => {
    const t = [];
    for (let n = 0; n < 256; n++) {
      c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })());
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;   // bit depth
  ihdr[9] = 6;   // color type RGBA
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride);
  }
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))]);
}

// ── colors ──
const BG = [0x6f, 0x63, 0xb0];   // app purple (full-bleed, maskable-safe)
const WHITE = [0xff, 0xff, 0xff];

// A stack of three literature bars (a little offset, to read as a pile).
// Each: centre x, centre y, half-width, half-height (all as fractions of S).
const BARS = [
  { cx: 0.50, cy: 0.36, hw: 0.235, hh: 0.058, a: 0.95 },
  { cx: 0.47, cy: 0.52, hw: 0.265, hh: 0.058, a: 1.00 },
  { cx: 0.53, cy: 0.68, hw: 0.225, hh: 0.058, a: 0.90 },
];

// Rounded-rect coverage (0..1) at pixel (px,py) via 3x3 supersampling.
function barCoverage(px, py, S, bar) {
  const cx = bar.cx * S, cy = bar.cy * S;
  const hw = bar.hw * S, hh = bar.hh * S;
  const r = Math.min(hh, hw) * 0.7;   // corner radius
  const ss = 3;
  let hits = 0;
  for (let sy = 0; sy < ss; sy++) {
    for (let sx = 0; sx < ss; sx++) {
      const x = px + (sx + 0.5) / ss;
      const y = py + (sy + 0.5) / ss;
      const dx = Math.abs(x - cx) - (hw - r);
      const dy = Math.abs(y - cy) - (hh - r);
      let inside;
      if (dx <= 0 || dy <= 0) inside = Math.abs(x - cx) <= hw && Math.abs(y - cy) <= hh;
      else inside = (dx * dx + dy * dy) <= r * r;
      if (inside) hits++;
    }
  }
  return hits / (ss * ss);
}

function blend(base, top, a) {
  return [
    Math.round(base[0] * (1 - a) + top[0] * a),
    Math.round(base[1] * (1 - a) + top[1] * a),
    Math.round(base[2] * (1 - a) + top[2] * a),
  ];
}

function makeIcon(S) {
  const rgba = Buffer.alloc(S * S * 4);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      let col = BG.slice();
      for (const bar of BARS) {
        const c = barCoverage(x, y, S, bar);
        if (c > 0) col = blend(col, WHITE, c * bar.a);
      }
      const i = (y * S + x) * 4;
      rgba[i] = col[0]; rgba[i + 1] = col[1]; rgba[i + 2] = col[2]; rgba[i + 3] = 255;
    }
  }
  return encodePNG(S, S, rgba);
}

const targets = [
  ['icon-192.png', 192],
  ['icon-512.png', 512],
  ['apple-touch-icon.png', 180],
];
for (const [name, size] of targets) {
  fs.writeFileSync(__dirname + '/' + name, makeIcon(size));
  console.log('wrote', name, size + 'x' + size);
}
