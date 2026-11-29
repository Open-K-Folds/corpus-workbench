'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const {tmpdir} = require('node:os');
const path = require('node:path');
const test = require('node:test');
const {Resvg} = require('@resvg/resvg-js');
const {generateIcon} = require('../icon.cjs');

test('the Windows window and every executable icon size use the browser tab artwork', async t => {
  const output = await fs.mkdtemp(path.join(tmpdir(), 'workbench-icon-'));
  t.after(() => fs.rm(output, {recursive: true, force: true}));
  await generateIcon(output);

  const ui = path.resolve(__dirname, '../../ui');
  const html = await fs.readFile(path.join(ui, 'index.html'), 'utf8');
  const href = html.match(/<link\b[^>]*\brel="icon"[^>]*\bhref="([^"?]+)/)?.[1];
  assert.ok(href?.startsWith('/'), 'Expected a bundled browser icon');
  const artwork = await fs.readFile(path.join(ui, href));
  const ico = await fs.readFile(path.join(output, 'icon.ico'));
  const sizes = [16, 24, 32, 48, 64, 128, 256];
  assert.equal(ico.readUInt16LE(2), 1);
  assert.equal(ico.readUInt16LE(4), sizes.length);
  for (const [index, size] of sizes.entries()) {
    const entry = 6 + 16 * index;
    assert.equal(ico[entry] || 256, size);
    assert.equal(ico[entry + 1] || 256, size);
    const offset = ico.readUInt32LE(entry + 12);
    const length = ico.readUInt32LE(entry + 8);
    const image = ico.subarray(offset, offset + length);
    const expected = new Resvg(artwork, {fitTo: {mode: 'width', value: size}, font: {loadSystemFonts: false}});
    assert.deepEqual(image, expected.render().asPng(), `Executable icon at ${size}px`);
    if (size === 256) assert.deepEqual(await fs.readFile(path.join(output, 'icon.png')), image);
  }
});
