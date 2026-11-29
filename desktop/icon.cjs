'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const {Resvg} = require('@resvg/resvg-js');

async function generateIcon(resources) {
  const artwork = await fs.readFile(path.join(__dirname, '../ui/src/assets/workbench-icon.svg'));
  const sizes = [16, 24, 32, 48, 64, 128, 256];
  const images = sizes.map(size =>
    new Resvg(artwork, {fitTo: {mode: 'width', value: size}, font: {loadSystemFonts: false}}).render().asPng());

  // Windows stores a 16-byte directory entry for each PNG. A zero dimension means 256.
  const directory = Buffer.alloc(6 + sizes.length * 16);
  directory.writeUInt16LE(1, 2);
  directory.writeUInt16LE(sizes.length, 4);
  let offset = directory.length;
  for (const [index, image] of images.entries()) {
    const entry = 6 + index * 16;
    directory[entry] = directory[entry + 1] = sizes[index] % 256;
    directory.writeUInt16LE(1, entry + 4);
    directory.writeUInt16LE(32, entry + 6);
    directory.writeUInt32LE(image.length, entry + 8);
    directory.writeUInt32LE(offset, entry + 12);
    offset += image.length;
  }

  await fs.mkdir(resources, {recursive: true});
  await fs.writeFile(path.join(resources, 'icon.ico'), Buffer.concat([directory, ...images]));
  await fs.writeFile(path.join(resources, 'icon.png'), images.at(-1));
}

module.exports = {generateIcon};
