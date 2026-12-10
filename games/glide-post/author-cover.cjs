'use strict';
// Rebuild the static lobby illustration from the same art as the game.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const scope={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'art.js'),'utf8'),scope);
const A=scope.window.GlidePostArt;
const bunny=(i,x,y,size)=>A.courier(i).replace('<svg ',`<svg x="${x}" y="${y}" width="${size}" height="${size}" `);
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="660" height="400" viewBox="0 0 660 400">
<defs><filter id="paper"><feTurbulence baseFrequency=".72" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter></defs>
<style>.ear-pink{fill:none;stroke:#e2b4a6;stroke-width:3;opacity:.75}.mailbox-check{display:none}</style>
<rect width="660" height="400" fill="#e6ead8"/>
<path d="M25 28Q180 18 333 28L633 24L638 371Q460 379 313 370L24 375Z" fill="#fff9eb" stroke="#b6bea3" stroke-width="1.2"/>
<path d="M37 41L623 38L625 360L37 363Z" fill="none" stroke="#cbd0b7" stroke-dasharray="2 5"/>
<path d="M39 253Q140 223 266 255Q430 209 623 240V358H39Z" fill="#edf0df"/>
<path d="M39 301Q222 272 344 297Q488 272 623 293V358H39Z" fill="#e2e8d2"/>
<g fill="#fffdf4" stroke="#d6d7c1" stroke-width="1.1"><path d="M93 109Q74 110 81 98Q86 90 96 95Q96 74 113 74Q131 74 133 91Q150 88 153 100Q157 113 142 112Z"/><path d="M369 88Q349 87 355 76Q360 68 371 73Q372 54 389 57Q403 59 403 73Q417 68 421 81Q423 92 409 91Z"/></g>
<g stroke="#d1c296" fill="none" stroke-linecap="round"><circle cx="272" cy="78" r="20" fill="#f1e5bc" stroke-width="1"/><path d="M272 49V43M272 107V113M243 78H237M301 78H307M251 57L247 53M293 100L297 104M293 57L297 53M250 99L246 103"/><path d="M266 78Q272 84 278 78"/></g>
<path d="M109 316H551V142" fill="none" stroke="#99ad84" stroke-width="2" stroke-dasharray="4 7" stroke-linecap="round"/>
<path d="M546 150L551 141L556 150" fill="none" stroke="#99ad84" stroke-width="2" stroke-linecap="round"/>
<g transform="translate(510 65) scale(.95)">${A.mailbox(0,0,0)}</g>
<g transform="translate(50 241) scale(.85)">${A.planter(0,0,0)}</g>
<g transform="translate(552 265) scale(.75)">${A.planter(0,0,2)}</g>
${bunny(0,109,142,153)}${bunny(1,255,162,148)}${bunny(2,398,139,156)}
${A.flower(198,335,'#deb5a7',1.4)}${A.flower(441,338,'#e5d39b',1.3)}
<g stroke="#a7b18f" stroke-width="1.3" fill="none" stroke-linecap="round"><path d="M173 110q7-8 14 0q7-8 14 0M464 96q6-7 12 0q6-7 12 0M330 133v10m-5-5h10M124 337l-2-7m2 7l5-5M516 336l-2-8m2 8l6-5"/></g>
<g transform="translate(594 59) rotate(10)" stroke="#9ba68a" fill="none"><rect x="-17" y="-15" width="34" height="32" rx="2" stroke-dasharray="2 2"/><path d="M-10-7H10V7H-10ZM-10-7L0 0L10-7M-49-4Q-33-10-24-4M-49 3Q-33-3-24 3" stroke-width="1.1"/></g>
<path d="M73 17L154 14L157 38L76 42Z" fill="#c9d4ae" fill-opacity=".72"/><path d="M503 357L579 352L584 377L507 382Z" fill="#ddc8a9" fill-opacity=".7"/>
<rect width="660" height="400" filter="url(#paper)" opacity=".045"/>
</svg>`;
fs.writeFileSync(path.join(__dirname,'cover.svg'),svg.replace(/[ \t]+$/gm,'')+'\n');
console.log('Updated Glide Post cover from shared character artwork.');
