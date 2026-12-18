const fs=require('node:fs'),art=require('./sketch');
function animal(i,x,y,scale,angle){
 const f=i?'#f6f3e7':'#f09f5d';
 return '<g transform="translate('+x+' '+y+') scale('+scale+') rotate('+angle+')"><g stroke="#654733" stroke-width="1.5" stroke-linejoin="round" fill="'+f+'">'+
 (i?'<circle cx="18" cy="51" r="8"/>':'<path d="M-9 47C-36 36-28 57-54 23Q-68 94-8 62Z"/><path d="M-54 23L-43 36L-47 35L-44 49L-52 44L-55 52Z" fill="#fff0cf" stroke="none"/>')+
 '<path d="M-16 16Q-35 70-2 63Q30 63 15 16Z"/><ellipse cy="44" rx="10" ry="15" fill="#fff2df" stroke="none"/>'+
 '<ellipse cx="-13" cy="61" rx="10" ry="5"/><ellipse cx="12" cy="60" rx="10" ry="5"/><path d="M-18 33Q-32 53-12 50M16 32Q25 50 9 48"/></g>'+art.face(i)+'</g>'
}
function row(i,x,y,angle){
 return '<g transform="translate('+x+' '+y+') rotate('+angle+')">'+Array.from({length:9},(_,j)=>'<g transform="translate('+(j*30)+' '+(j%2?9:-9)+') rotate('+(j%2?77:100)+') scale(1.36)" opacity=".7">'+art.stamp(i)+'</g>').join('')+'</g>';
}
const file=`<svg viewBox="0 0 640 432" width="640" height="432" xmlns="http://www.w3.org/2000/svg">
<defs>
 <radialGradient id="snow"><stop stop-color="#f3fcf8"/><stop offset=".78" stop-color="#dfebeb"/><stop offset="1" stop-color="#fcf2df"/></radialGradient>
 <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="3" stitchTiles="stitch"/></filter>
</defs>
<rect width="640" height="432" fill="#fcf2df"/>
<ellipse cx="324" cy="242" rx="289" ry="143" fill="url(#snow)"/>
<g fill="#879c9b" opacity=".26"><ellipse cx="176" cy="313" rx="87" ry="13"/><ellipse cx="458" cy="231" rx="59" ry="12"/></g>
${row(0,218,301,-29)}${row(1,418,215,161)}
${animal(0,170,176,2.05,-8)}${animal(1,472,138,1.52,8)}
<g stroke-linecap="round" stroke-linejoin="round">
 <path d="M354 286L423 344" stroke="#684536" stroke-width="30"/><path d="M354 284L423 342" stroke="#ce8047" stroke-width="22"/><path d="M362 283L415 328" stroke="#fbcc7d" stroke-width="5"/>
 <circle cx="321" cy="245" r="61" stroke="#533f34" stroke-width="14" fill="#f6fbf8"/>
 <circle cx="321" cy="245" r="61" stroke="#ac8751" stroke-width="8" fill="none"/>
 <g transform="translate(313 235) rotate(-45) scale(4.3)" opacity=".42">${art.stamp(1)}</g><g transform="translate(324 249) rotate(31) scale(4.4)">${art.stamp(0)}</g>
 <path d="M275 242q2-24 26-36M300 191q25-12 48 0" fill="none" stroke="#fff" stroke-width="6"/>
 <path d="M88 220l6-10m-4 17 12-9m384 78 14-4m-7 13 23-14M223 103l11-14m0 25 22-8" stroke="#aa8e52" stroke-width="3"/>
</g><rect width="640" height="432" filter="url(#paper)" opacity=".095"/>
</svg>`;
fs.writeFileSync(require('path').join(__dirname,'cover.svg'),file);
