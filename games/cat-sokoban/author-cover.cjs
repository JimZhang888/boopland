'use strict';
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const scope = { window: {} }; vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'art.js'), 'utf8'), scope);
const defs = scope.window.CatSokobanArt;
const use = (name, x, y, size = 64) => `<use href="#${name}-art" x="${x}" y="${y}" width="${size}" height="${size}"/>`;
const cover = `<svg xmlns="http://www.w3.org/2000/svg" width="660" height="400" viewBox="0 0 660 400">
${defs}<defs><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="linear" slope=".045"/></feComponentTransfer><feBlend in="SourceGraphic" mode="multiply"/></filter></defs>
<g filter="url(#grain)"><path fill="#eeeede" d="M0 0h660v400H0z"/>
<path d="M24 29l363-8 9 350-367 6z" fill="#faf8ed" stroke="#c1c8af"/>
<path d="M157 18l86-3 1 20-86 2z" fill="#dcd4b1" opacity=".8"/>
<g transform="translate(49 51) scale(.71)">
<rect width="448" height="416" rx="10" fill="#cbd6be" stroke="#95a080"/>
<path d="M45 58h357v310H45z" fill="url(#floor)" stroke="#acb99a" stroke-width="3"/>
<use href="#window-art" x="154" y="-5" width="140" height="70"/>
${use('books',186,64)}${use('wall',186,256)}${use('tunnel',186,320)}${use('gate',186,128)}${use('plant',186,192)}
${use('goal',64,77)}${use('goal',308,77)}${use('crate',308,141)}${use('bell',122,256)}${use('crate',64,256)}${use('cat',64,184)}
${use('plant',-7,350)}${use('books',389,354,53)}
</g>
<path d="M425 57l177 7-5 101-174-8z" fill="#faf8ed" stroke="#ccd0ba" stroke-dasharray="3 4"/>
<g color="#899f73">${use('paw',438,68,43)}${use('paw',487,68,43)}${use('paw',536,68,43)}</g>
<path d="M446 128h129m-117 10h100" stroke="#c5c9b2" fill="none"/>
<ellipse cx="523" cy="347" rx="104" ry="14" fill="#adb697" opacity=".18"/>
${use('crate',532,257,102)}${use('cat',406,174,179)}${use('plant',582,192,62)}
<path d="M420 166q-18-24-27-7t27 31q29-24 16-36t-16 12" fill="#d8b09c" stroke="#a58f78" stroke-width="1.3"/>
<path d="M579 195l8-10m2 24 12-3" stroke="#a8b38c" stroke-linecap="round" stroke-width="2"/>
</g></svg>`;
fs.writeFileSync(path.join(__dirname, 'cover.svg'), cover);
