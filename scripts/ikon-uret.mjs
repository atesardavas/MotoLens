/**
 * Uygulama ikonlarını logodan üretir: node scripts/ikon-uret.mjs
 * Çizim src/app/icon.svg ile aynıdır; çıktılar commit edilir.
 */
import { readFile } from "node:fs/promises";

import sharp from "sharp";

const PETROL = "#005161"; // --primary, açık tema

// Zemini dolu ikon: telefon köşeleri kırpar. Logo, güvenli alanın (yarıçap %40) içindedir.
const filled = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48">
  <path fill="${PETROL}" d="M0 0h48v48H0z"/>
  <g transform="translate(8 8)">
    <path fill="#fff" d="M16 1.5 28.6 8.75v14.5L16 30.5 3.4 23.25V8.75Z"/>
    <circle cx="16" cy="16" r="6.5" fill="none" stroke="${PETROL}" stroke-width="2.75"/>
    <path d="m20.6 20.6 5.2 5.2" stroke="${PETROL}" stroke-width="2.75"/>
  </g>
</svg>`;

const logo = await readFile("src/app/icon.svg");

for (const [source, size, target] of [
  [logo, 192, "public/icons/icon-192.png"],
  [logo, 512, "public/icons/icon-512.png"],
  [Buffer.from(filled), 512, "public/icons/icon-maskable-512.png"],
  [Buffer.from(filled), 180, "src/app/apple-icon.png"],
]) {
  await sharp(source, { density: 1200 })
    .resize(size, size)
    .png({ compressionLevel: 9, palette: true })
    .toFile(target);
}
