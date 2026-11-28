const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const publicDir = path.resolve(__dirname, '../public');

async function generate() {
  const iconSvg = fs.readFileSync(path.join(publicDir, 'icon.svg'));
  const maskableSvg = fs.readFileSync(path.join(publicDir, 'maskable-icon.svg'));

  await sharp(iconSvg, { density: 300 })
    .resize(192, 192)
    .png()
    .toFile(path.join(publicDir, 'pwa-192x192.png'));

  await sharp(iconSvg, { density: 300 })
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, 'pwa-512x512.png'));

  await sharp(maskableSvg, { density: 300 })
    .resize(512, 512)
    .png()
    .toFile(path.join(publicDir, 'maskable-icon-512x512.png'));

  await sharp(iconSvg, { density: 300 })
    .resize(180, 180)
    .png()
    .toFile(path.join(publicDir, 'apple-touch-icon.png'));

  // ICO from 16x16 to 256x256
  const sizes = [16, 32, 48, 64, 128, 256];
  const buffers = await Promise.all(
    sizes.map(async (s) => {
      const buf = await sharp(iconSvg, { density: 300 })
        .resize(s, s)
        .png()
        .toBuffer();
      return { size: s, buf };
    })
  );

  // Simple ICO header builder
  const icoPath = path.join(publicDir, 'favicon.ico');
  const iconDir = Buffer.alloc(6);
  iconDir.writeUInt16LE(0, 0); // reserved
  iconDir.writeUInt16LE(1, 2); // type: icon
  iconDir.writeUInt16LE(buffers.length, 4); // count

  let offset = 6 + buffers.length * 16;
  const entries = [];
  const images = [];

  for (const { size, buf } of buffers) {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0); // width
    entry.writeUInt8(size >= 256 ? 0 : size, 1); // height
    entry.writeUInt8(0, 2); // colors
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // color planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(buf.length, 8); // size
    entry.writeUInt32LE(offset, 12); // offset
    entries.push(entry);
    images.push(buf);
    offset += buf.length;
  }

  fs.writeFileSync(icoPath, Buffer.concat([iconDir, ...entries, ...images]));
  console.log('Icons generated in', publicDir);
}

generate().catch(err => {
  console.error(err);
  process.exit(1);
});
