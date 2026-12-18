const {part}=require('./ink.js');
const fs=require('fs');
const rows=[0,1].map(i=>{
  const col=i?'#779e98':'#a98f62',wash=i?'#b9d7d0':'#f7d89c',marker=i?'#49857b':'#bc6842';
  const floor=i?392:198;
  return `<g transform="translate(0 ${floor})">
    <path d="M79 -16 Q75 -27 109 -28 L503 -28 Q536 -29 545 -19 L562 7 Q568 17 530 18 L89 17 Q54 16 65 1Z" fill="${wash}" opacity=".45"/>
    <path d="M79 -18 Q83 -32 119 -31L506 -29 Q536 -28 543 -17L560 5 Q565 15 536 15L83 14 Q58 14 66 3Z M247 -26Q252 0 241 14 M372 -26L382 14" fill="none" stroke="${col}" stroke-width="2" opacity=".52"/>
    <path d="M94 -3Q99 -18 170 -12T225 -2Q217 6 148 8T94 -3Z" fill="#a6773e" opacity=".18"/>
    <ellipse cx="459" cy="-8" rx="76" ry="13" fill="${col}" opacity=".24"/>
    <g transform="translate(377 -154) scale(1.55)">${part('H',i)}</g>
    <g fill="none" stroke="${marker}" stroke-width="4.2">
      <path d="M260 -68 Q301 -${i?49:86} 352 -69" stroke-dasharray="8 12"/>
      <path d="${i?'M333 -74 352 -70 339 -54':'M338 -86 353 -69 332 -62'}"/>
    </g>
    <g transform="translate(${i?103:93} ${i?-158:-160}) rotate(${i?6:-6} 78 87) scale(1.56)">${part('B',i)}</g>
    <path d="M70 -65Q84 -74 97 -73M85 -48Q93 -54 101 -54M86 -84L102 -87" fill="none" stroke="${col}" stroke-width="2.5"/>
    <path d="M286 -5l-5 4m15-6-8 7m17-6-6 6 M531 1l-8 6m16-4-6 5" fill="none" stroke="${col}" stroke-width="1.75" opacity=".75"/>
  </g>`;
});
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="440" viewBox="0 0 640 440">
<defs>
  <filter id="fibers"><feTurbulence type="fractalNoise" baseFrequency=".63" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
  <filter id="wash" x="-3%" y="-3%" width="106%" height="106%"><feTurbulence type="fractalNoise" baseFrequency=".36" numOctaves="2" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="2.5" xChannelSelector="R" yChannelSelector="G"/></filter>
</defs>
<rect width="640" height="440" fill="#fef4e1"/>
<g filter="url(#wash)" stroke-linecap="round" stroke-linejoin="round">
${rows[0]}
<path d="M69 224q25-11 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0" fill="none" stroke="#7caaa3" stroke-width="3"/>
<path d="M231 236q18-7 36 0t36 0m68 0q15-8 30 0t30 0m69 1q14-8 28 0" fill="none" stroke="#8fbab4" stroke-width="2.5"/>
${rows[1]}
</g>
<rect width="640" height="440" opacity=".09" filter="url(#fibers)" style="mix-blend-mode:multiply"/>
</svg>`;
fs.writeFileSync('cover.svg',svg.replaceAll('stroke-width="2.25"','stroke-width="1.85"'));
