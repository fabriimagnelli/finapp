import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const t = Buffer.from(type, 'ascii');
  const body = Buffer.concat([t, data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([len, body, crc]);
}

function encodePng(width, height, rgba) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const rowStart = y * (width * 4 + 1);
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', idat),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);
}

function drawFinzIcon(size) {
  const buf = Buffer.alloc(size * size * 4);
  const bg = [14, 77, 52, 255]; // #0E4D34
  const gold = [233, 182, 42, 255]; // #E9B62A
  const cream = [246, 239, 210, 255]; // #F6EFD2
  const crimson = [200, 50, 43, 255]; // #C8322B

  const setPx = (x, y, c) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const i = (y * size + x) * 4;
    buf[i] = c[0];
    buf[i + 1] = c[1];
    buf[i + 2] = c[2];
    buf[i + 3] = c[3];
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      setPx(x, y, bg);
    }
  }

  // Marco filete de oro interno
  const pad = Math.round(size * 0.1);
  const thick = Math.max(3, Math.round(size * 0.032));
  for (let y = pad; y < size - pad; y++) {
    for (let x = pad; x < size - pad; x++) {
      const onEdge =
        x < pad + thick ||
        x >= size - pad - thick ||
        y < pad + thick ||
        y >= size - pad - thick;
      if (onEdge) setPx(x, y, gold);
    }
  }

  // Letra "F" geométrica fileteada en marfil + sombra punzó
  const rect = (rx, ry, rw, rh, col) => {
    const x0 = Math.round(rx * size);
    const y0 = Math.round(ry * size);
    const x1 = Math.round((rx + rw) * size);
    const y1 = Math.round((ry + rh) * size);
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) setPx(x, y, col);
    }
  };

  // Sombra desplazada fileteada
  rect(0.32, 0.27, 0.13, 0.50, crimson);
  rect(0.32, 0.27, 0.40, 0.11, crimson);
  rect(0.32, 0.48, 0.31, 0.10, crimson);

  // Frente marfil
  rect(0.29, 0.24, 0.13, 0.50, cream);
  rect(0.29, 0.24, 0.40, 0.11, cream);
  rect(0.29, 0.45, 0.31, 0.10, cream);

  // Detalle barra oro inferior (horizonte de cuotas)
  rect(0.56, 0.65, 0.05, 0.09, gold);
  rect(0.63, 0.61, 0.05, 0.13, gold);
  rect(0.70, 0.56, 0.05, 0.18, gold);

  return encodePng(size, size, buf);
}

const outDir = path.resolve(process.cwd(), 'public', 'icons');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'icon-192.png'), drawFinzIcon(192));
fs.writeFileSync(path.join(outDir, 'icon-512.png'), drawFinzIcon(512));
fs.writeFileSync(path.join(outDir, 'apple-touch-icon.png'), drawFinzIcon(180));
console.log('Generated PNG icons in', outDir);
