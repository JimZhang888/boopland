const fs = require('node:fs');
const path = require('node:path');
const E = require('../engine.js');
const A = require('../art.js');

// The opening seven tiles read as a single little village at lobby-card size.
const cells = Object.values(E.create(24680).board)
  .sort((a, b) => A.position(a.q, a.r)[1] - A.position(b.q, b.r)[1]);
const paintedMap = cells.map(cell =>
  `<g transform="translate(${A.position(cell.q, cell.r).join(' ')})">${A.art(cell)}</g>`
).join('');
const paper = fs.readFileSync(path.join(__dirname, '../assets/field-paper.webp')).toString('base64');
const cover = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" role="img" aria-labelledby="title">
  <title id="title">Hex Meadow</title><defs>${A.defs}</defs>
  <image href="data:image/webp;base64,${paper}" width="800" height="500" preserveAspectRatio="xMidYMid slice"/>
  <g transform="translate(402 250) scale(1.78)">${paintedMap}</g>
</svg>`;
fs.writeFileSync(path.join(__dirname, '../cover.svg'), cover);
console.log(`Cover generated with ${cells.length} playable tiles.`);
