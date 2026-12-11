'use strict';
// Package approved artwork in the existing, self-contained lobby cover.
const fs = require('node:fs');
const path = require('node:path');

const source = process.argv[2];
if (!source) throw new Error('Usage: node author-cover.cjs <landscape-artwork.webp>');
const image = fs.readFileSync(source);
if (image.toString('ascii', 0, 4) !== 'RIFF' || image.toString('ascii', 8, 12) !== 'WEBP') {
  throw new Error('Expected WebP artwork');
}
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <image width="1200" height="800" href="data:image/webp;base64,${image.toString('base64')}"/>
</svg>\n`;
fs.writeFileSync(path.join(__dirname, 'cover.svg'), svg);
