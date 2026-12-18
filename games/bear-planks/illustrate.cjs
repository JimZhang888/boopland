// Rebuild the standalone lobby illustration with node and sharp.
const I=require('./ink.js'), sharp=require('sharp');
const fs=require('node:fs');
const bear=I.bear(true).replace('rotate(-7) scale(.72)','rotate(13) scale(.72)').replace(I.beam(86,'wood'),I.beam(189,'wood'));
const scene=bear.replace('M20-34Q23-45 33-40Q38-34 30-30T20-34','M20-27Q23-38 33-33Q38-27 30-23T20-27').replace('M28-31','M28-24');
const svg=`<svg width="640" height="425" viewBox="0 0 640 425" xmlns="http://www.w3.org/2000/svg">
${I.defs}
<defs>
  <filter id="wobble" x="-4%" y="-5%" width="108%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".33" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" xChannelSelector="R" yChannelSelector="G" scale="3.1"/></filter>
</defs>
<rect width="640" height="425" fill="#fdf2dd"/>
<g transform="translate(20 20) scale(.94)" filter="url(#wobble)" stroke-linecap="round">
<path d="M44 312Q53 286 136 288L303 295Q448 279 545 292Q594 306 552 325Q483 343 349 334L106 339Q20 334 44 312Z" fill="#bbdcd6" opacity=".9"/>
<path d="M44 317Q98 328 113 317M263 311q19 9 35 2t38 0t36-1M284 328q22 6 50-1M517 322q28-8 65 0" stroke="#83b6b1" fill="none" stroke-width="2.3"/>
<path d="M269 306q17 6 31-1M335 322l27-2M63 328h41" stroke="#fff8da" stroke-width="4" fill="none"/>
<g transform="translate(186 273) scale(2.18)">${I.stump()}</g>
<g transform="translate(451 273) scale(2.15)">${I.stump()}</g>
<g transform="translate(466 267) scale(1.85)">${I.flag}</g>
<g transform="translate(185 266) scale(2.18)">${scene}</g>
<g stroke="#cd793e" stroke-width="3" fill="none">
<path d="M406 244l11-21M417 250l17-10M406 276l18 4"/>
</g></g>
<rect width="640" height="425" opacity=".085" filter="url(#grain)" style="mix-blend-mode:multiply"/>
</svg>`;
fs.writeFileSync('cover.svg',svg);
sharp(Buffer.from(svg),{density:180}).resize(640).webp({quality:91}).toFile('cover.webp');

