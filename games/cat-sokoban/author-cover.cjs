'use strict';
const fs = require('node:fs');
const path = require('node:path');

// Embed the illustration so the catalogue can display this SVG as an <img> offline.
const source = process.argv[2];
if (!source) throw new Error('Usage: node author-cover.cjs <illustration.webp>');
const image = fs.readFileSync(source);
if (image.toString('ascii', 8, 12) !== 'WEBP') throw new Error('Expected a WebP illustration');
const cover = `<svg xmlns="http://www.w3.org/2000/svg" width="660" height="400" viewBox="0 0 660 400">
  <image width="660" height="400" preserveAspectRatio="xMidYMid slice" href="data:image/webp;base64,${image.toString('base64')}"/>
</svg>
`;
fs.writeFileSync(path.join(__dirname, 'cover.svg'), cover);
