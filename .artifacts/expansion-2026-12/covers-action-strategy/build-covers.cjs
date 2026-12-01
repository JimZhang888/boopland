const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../..');
const covers={};
const defs=`<defs>
 <pattern id="grain" width="19" height="17" patternUnits="userSpaceOnUse"><path d="m3 4 1.4-.6m9 8 2-.7M6 15h1" stroke="#777560" stroke-width=".6" opacity=".2"/></pattern>
 <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><path d="m-1 7 8-8" stroke="#66725f" stroke-width=".8" opacity=".35"/></pattern>
 <pattern id="blue-hatch" width="7" height="7" patternUnits="userSpaceOnUse"><path d="m0 7 7-7" stroke="#637b80" stroke-width="1" opacity=".4"/></pattern>
 <pattern id="wood" width="65" height="11" patternUnits="userSpaceOnUse"><path d="M0 9q15-3 31 0t34-1M6 4h16m27 0h10" stroke="#937b5f" stroke-width=".8" opacity=".36"/></pattern>
</defs>`;
function svg(title,desc,bg,body){return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 400" width="660" height="400" role="img" aria-labelledby="title desc" fill="none" stroke-linecap="round" stroke-linejoin="round">
<title id="title">${title}</title><desc id="desc">${desc}</desc>
${defs}<path d="M0 0h660v400H0z" fill="${bg}"/>
${body}
<path d="M0 0h660v400H0z" fill="url(#grain)"/>
</svg>\n`;}
const star=(x,y,s=1,fill='#e5c987')=>`<path d="m0-13 4 9 10 1-8 7 2 10-8-5-9 5 2-10-8-7 11-1Z" transform="translate(${x} ${y}) scale(${s})" fill="${fill}" stroke="#8b805e" stroke-width="1.4"/>`;
function pencil(x,y,length,angle=-8){return `<g transform="translate(${x} ${y}) rotate(${angle})" stroke="#64705b" stroke-width="1.8"><path d="M0-10h${length-27}l27 10-27 10H0Z" fill="#acb99a"/><path d="M8-4h${length-38}m-${length-38} 8h${length-38}" stroke="#dbe1cb"/><path d="M${length-27}-10v20l27-10Z" fill="#decbae"/><path d="m${length-9}-3 9 3-9 3Z" fill="#535b4e"/><path d="M0-10h17v20H0Z" fill="#b8907e"/><path d="M17-10h9v20h-9Z" fill="#c7c9b5"/><path d="M20-8v16M23-8v16" stroke-width=".7"/></g>`;}
function pine(x,y,s=1,color='#a9bba0'){return `<g transform="translate(${x} ${y}) scale(${s})" stroke="#6b7c63" stroke-width="1.4"><path d="M0-45-13-23h7L-20-3h15v12h9V-3h16L6-23h7Z" fill="${color}"/><path d="M0-35V5m0-16-10 5m10-15 7 3"/></g>`;}

// A ricochet scene on a bound sketchbook, with an actual pencil paddle.
let bricks='';const shades=['#bccdb0','#d9c698','#aec5c8','#cbb3a2'];
for(let row=0;row<4;row++)for(let col=0;col<7;col++){
 if((row===2&&col===4)||(row===3&&[2,4,5].includes(col)))continue;
 const x=126+col*56,y=65+row*33,c=shades[(row+Math.floor(col/3))%shades.length];
 bricks+=`<g stroke="#6f7866" stroke-width="1.5"><path d="M${x} ${y+1}l49-1 1 25-50 1Z" fill="${c}"/><path d="m${x+4} ${y+5} 39-1m-37 18h22" stroke="#fffef7" opacity=".55"/><path d="m${x+8} ${y+20} 8-6m-3 7 8-7" stroke-width=".8" opacity=".45"/>${row===3&&col===3?`<path d="m${x+21} ${y} -5 9 11 3-7 14"/>`:''}</g>`;
}
covers['brick-breaker']=svg('Pencil Breaker','A pencil paddle sends a bouncing ball into a wall of pastel bricks on a spiral sketchbook. Broken pieces and a falling bonus mark the action.','#e9e9dc',`
<path d="M48 54q268-16 533 0l12 307-534 12Z" fill="#747e6620"/>
<g transform="rotate(-3 330 200)"><path d="M58 34h522l-2 321-519 5Z" fill="#fbf6e6" stroke="#a4ab95" stroke-width="2"/><path d="M85 42v309m4-305v301" stroke="#d3b7a5" stroke-width="1.2"/>
<g stroke="#c8ccb9" stroke-width="1">${Array.from({length:9},(_,i)=>`<path d="M96 ${67+i*32}h465"/>`).join('')}</g>
<g stroke="#7b8571" stroke-width="2">${Array.from({length:7},(_,i)=>`<path d="M61 ${62+i*44}q-24-12-24 5t24 6"/><circle cx="66" cy="${65+i*44}" r="4" fill="#c5cbb8"/>`).join('')}</g>
${bricks}
<path d="m182 281 81-75 88 69 68-107" stroke="#77856a" stroke-width="2" stroke-dasharray="5 8"/><path d="m407 175 12-7 2 15" stroke="#77856a" stroke-width="2"/>
<path d="m358 150 8-8 8 7-7 7Zm18 16 5-11 8 3-3 12Zm-35-15 7 2-4 9-7-1Z" fill="#d9c698" stroke="#8b866b" stroke-width="1.3"/>
<g stroke="#8f927c" stroke-width="1.3"><path d="m362 128 2-10m-22 23-10-3m54 6 10-5m-21 37 5 8"/></g>
<ellipse cx="350" cy="282" rx="18" ry="5" fill="#6e78591b"/><circle cx="350" cy="267" r="13" fill="#fffdf4" stroke="#5e6b54" stroke-width="2.4"/><path d="m344 261 4-3" stroke="#acb79b" stroke-width="2"/>
${pencil(215,320,244,-1)}
<path d="M151 320h40m-10-8 12 8-12 8m311-8h39m-28-8-12 8 12 8" stroke="#8b957c" stroke-width="1.8"/>
</g>
<g transform="translate(550 230) rotate(10)" stroke="#68775f" stroke-width="1.8"><path d="M-24-24h48v48h-48Z" fill="#d5dfc8"/><path d="M-14 0h28m-20-6-8 6 8 6m12-12 8 6-8 6"/><path d="m-12-31 2-11m13 11 3-13" stroke="#a7af96"/></g>
<path d="m98 372 74-3m333-9 48-2" stroke="#a9ad95" stroke-width="1.2"/>`);

// The maze is a wide tabletop labyrinth; the bean and doodles occupy its lanes.
const mazePaths=['M80 104V60h205v35h95V60h200v84','M80 190v148h205v-39h94v39h201V226','M80 147h70v-43h80','M124 237v58h90v-42h59','M271 104v65H187v34h86','M320 60v85h62','M423 104h105v57h52','M321 203v49h60v43h51','M477 210h-56v-48h-56','M472 252h57v43h51','M124 190h24','M333 337v-38','M80 190h43'];
const walls=`<g stroke="#7c8b72" stroke-width="21">${mazePaths.map(d=>`<path d="${d}"/>`).join('')}</g><g stroke="#ccd7bc" stroke-width="17">${mazePaths.map(d=>`<path d="${d}"/>`).join('')}</g><g stroke="#a2b194" stroke-width="1" opacity=".7">${mazePaths.map(d=>`<path d="${d}"/>`).join('')}</g>`;
const beanDot=(x,y)=>`<ellipse cx="${x}" cy="${y}" rx="4" ry="5.2" transform="rotate(25 ${x} ${y})" fill="#c2b17b" stroke="#8e8b68" stroke-width=".8"/>`;
covers['maze-muncher']=svg('Bean Maze','A little golden bean follows a trail through a pencil labyrinth while patterned paper doodles wait around its corners.','#edf0e3',`
<path d="M53 46 600 43l9 320-551 8Z" fill="#6b785b18"/><path d="M49 38 596 35l4 322-548 6Z" fill="#faf7e9" stroke="#b8c0a8" stroke-width="1.8"/>
<g stroke="#d4d9c6" stroke-width=".8" opacity=".6">${Array.from({length:8},(_,i)=>`<path d="M65 ${66+i*39}h516"/>`).join('')}</g>
${walls}
${[[180,222],[213,222],[247,222],[361,188],[391,188],[389,224],[391,262],[447,282],[474,282],[506,206],[539,204],[544,242],[192,137],[223,137],[108,273],[108,307]].map(([x,y])=>beanDot(x,y)).join('')}
<g transform="translate(308 211) rotate(-16)"><ellipse cx="3" cy="35" rx="39" ry="8" fill="#64724d18"/><path d="M-4-36c-29-7-47 20-34 48 9 21 41 30 61 14 15-13 17-34 2-42-12-7-11-17-29-20Z" fill="#dfc88e" stroke="#687355" stroke-width="2.8"/><path d="M-9-25c20 5-13 30 8 43" stroke="#a29161" stroke-width="2.3"/><path d="M-24-21q-10 8-11 18m24 28 12 3" stroke="#f5e7c6" stroke-width="3"/><circle cx="21" cy="-5" r="3" fill="#4b5644"/><path d="m-50 3-15-1m19 14-12 4" stroke="#9ba889" stroke-width="1.5"/></g>
<g transform="translate(484 121) rotate(7)" stroke="#77645e" stroke-width="1.7"><path d="M-23-22 20-25l8 47-12-5-11 8-11-7-14 4Z" fill="#d8b4a2"/><path d="m0-13 10 15-20 1Z"/><path d="m-13 12 4-2m13 0 4 1"/></g>
<g transform="translate(182 299) rotate(-5)" stroke="#61777b" stroke-width="1.7"><path d="M-21-21 20-21l3 44-11-7-12 8-10-6-12 4Z" fill="#b9ccca"/><path d="m-13-9 26-1m-24 8h22m-22 8 20 1"/><circle cx="-6" cy="-15" r="1.3" fill="#526565"/><circle cx="7" cy="-15" r="1.3" fill="#526565"/></g>
${star(550,305,1.3)}${star(111,113,.85)}
<path d="m570 33 12-14q9-9 17 0t-1 16l-20 19q-6 6-11 0t1-11l17-16" stroke="#8d9a80" stroke-width="2"/>
<path d="M31 287q-6 28 4 51m585-203 5 42" stroke="#b5bea5" stroke-width="1.5"/>`);

// Paper spacecraft and split rocks against a quiet astronomical chart.
const rock=(x,y,s=1,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})" stroke="#6f746b" stroke-width="2"><path d="m-45-26 24-23 27 6 26-8 27 29-4 31-17 25-30 4-31-14-16-24Z" fill="#c9cbbc"/><path d="m-45-26 24-23 27 6 26-8 27 29-4 31-17 25-30 4-31-14-16-24Z" fill="url(#hatch)"/><path d="m-32-22 16-13 15 5m29-5 13 14M-34 2l9 14 17 3m27 14 17-10" stroke="#f2f0df" stroke-width="2"/><path d="m-8-17 13-4 10 8-2 14-15 3-10-9Zm-23 34 10 2 4 9m39-5 8-13 9 3" stroke-width="1.4"/></g>`;
covers['asteroid-patrol']=svg('Stardust Patrol','A folded paper spacecraft banks between craggy asteroids, leaving pencil thrust trails across a pale star chart.','#e8ede7',`
<circle cx="333" cy="205" r="151" stroke="#bdc9c1" stroke-width="1.1" stroke-dasharray="3 9"/><ellipse cx="335" cy="205" rx="274" ry="109" transform="rotate(-19 335 205)" stroke="#c4ccc0" stroke-width="1.2"/><path d="M42 205h576M333 24v352" stroke="#d2d7c8" stroke-width="1" stroke-dasharray="3 8"/>
<g stroke="#98aa9a" stroke-width="1.3"><path d="m71 57 8 2m-4-5-1 8m149 5v12m-6-6h12m361 231v14m-7-7h14m-173 39 7-1m-3-4-1 8m-328-38 5-1m-3-3v7m408-271 8-1m-4-3v8"/><circle cx="424" cy="47" r="3"/><circle cx="96" cy="201" r="2"/><circle cx="571" cy="257" r="3"/></g>
${rock(152,113,1.12,-14)}${rock(506,306,1.0,10)}${rock(487,67,.52,15)}
<path d="M167 346q62-56 99-87m-75 72 56-67m-34 58 41-49" stroke="#a8b7ab" stroke-width="2"/>
<path d="m247 253-49 60 70-37-9-5Z" fill="#ddc99a" stroke="#aa9d77" stroke-width="1.3"/><path d="m253 255-31 32 38-16" fill="#eddec0"/>
<g stroke="#50685f" stroke-width="2.6"><path d="M386 106 351 264l-53-23-62-7Z" fill="#b8cbc0"/><path d="m386 106-88 135-28 38 8-64Z" fill="#f5efd9"/><path d="m386 106-108 109-42 19 62 7Z" fill="#d9e0c6"/><path d="m298 241 88-135-35 158Z" fill="#8ba89c"/><path d="m316 214 31-56-12 67Z" fill="#809d9c" stroke-width="1.6"/><path d="m323 207 14-28" stroke="#dbe8dc" stroke-width="2"/><path d="m285 249-8 18m49-26 12 6" stroke-width="3"/></g>
<path d="m393 108 15-20m9-13 14-17" stroke="#b3a171" stroke-width="3"/><path d="m436 51 3-13m9 18 12-5m-31-7-7-5" stroke="#b3a171" stroke-width="1.6"/>
<g transform="translate(535 175) rotate(12)" stroke="#6c7974" stroke-width="1.8"><ellipse cy="17" rx="44" ry="9" fill="#66746713"/><path d="M-22 0q1-30 23-27 19 1 22 27Z" fill="#c0d2cc"/><path d="M-46 0q44-20 91 0-44 26-91 0Z" fill="#b7bea4"/><path d="M-37 1q34 11 72 0"/><path d="m-10-22-5 10" stroke="#eef1df" stroke-width="3"/><g fill="#e4d3a4"><circle cx="-23" cy="1" r="3"/><circle cy="6" r="3"/><circle cx="23" cy="1" r="3"/></g></g>
<g fill="#c7cabc" stroke="#788172" stroke-width="1.4"><path d="m401 303 13-4 9 12-11 8-11-6Z"/><path d="m454 246 9-8 8 10-7 9Z"/><path d="m567 101 8-3 8 6-4 8-9 1Z"/></g>
<path d="m56 351 38-1m-30 5 15-1m445-315 54 1" stroke="#acb8a7" stroke-width="1"/>`);

// Four ledges and three ladders tell the platforming rules in one cutaway ruin.
let ledges='';for(const [x,y,w]of [[66,92,180],[306,92,290],[66,183,278],[409,183,187],[66,279,240],[380,279,216],[66,357,530]]){
 ledges+=`<path d="M${x} ${y}h${w}v17l-${w} 2Z" fill="#c5c6b0" stroke="#7d856f" stroke-width="1.8"/><path d="M${x+3} ${y+12}h${w-7}" stroke="#98a18b" stroke-width="1"/>${Array.from({length:Math.floor(w/35)},(_,i)=>`<path d="M${x+18+i*35} ${y+2}v14" stroke="#9ca58e" stroke-width="1"/>`).join('')}`;
}
function ladder(x,y,h){return `<g stroke="#9b8a65" stroke-width="4"><path d="M${x-12} ${y}v${h}m24-${h}v${h}"/>${Array.from({length:Math.floor(h/14)},(_,i)=>`<path d="M${x-12} ${y+10+i*14}h24" stroke-width="2.6"/>`).join('')}</g>`;}
const gem=(x,y)=>`<g transform="translate(${x} ${y})" stroke="#998558" stroke-width="1.5"><path d="m0-15 13 14-13 16-12-16Z" fill="#dfc58d"/><path d="m0-15 3 14-3 16M-12-1H13" stroke="#b19e70"/><path d="m-5-4 4-6" stroke="#f9ebc5" stroke-width="2"/></g>`;
covers['ladder-rescue']=svg('Ladder and Loot','A green-capped explorer climbs a tall ladder in a four-storey paper ruin, gathering golden diamonds while a guard patrols a broken ledge.','#e9ebdf',`
<path d="M62 49 600 43l9 329-548 3Z" fill="#a9b39c" opacity=".2"/><path d="M70 52h517v304H70Z" fill="#f3efdf" stroke="#bbc3ae" stroke-width="1.5"/>
<g fill="#dde1cf" stroke="#bcc5ad" stroke-width="1.3"><path d="M87 173v-42q0-30 30-30t30 30v42Z"/><path d="M444 262v-47q0-28 28-28t28 28v47Z"/><path d="M103 343v-38q0-25 25-25t25 25v38Z"/></g>
<g stroke="#c4c8b4" stroke-width="1.3"><path d="M155 63h46m-22 0v26m292-31h56m-28 0v28M90 204h53m-17 0v20m91 84h60m-20 0v28m282-105h40m-23 0v28"/></g>
${ledges}${ladder(161,92,91)}${ladder(278,182,97)}${ladder(520,279,78)}${ladder(365,45,48)}
<path d="M308 175h101m-94-4h86" stroke="#7c8370" stroke-width="3"/>
<g transform="translate(277 225)" stroke="#53664d" stroke-width="2.2"><path d="m-2 20-12 20m17-19 7 13-13 8"/><path d="m-9 1-14-9 9-15m16 28 14-10 6 1"/><path d="M-11-6q15-9 25 5l-4 26-22-4Z" fill="#91a986"/><path d="m-11 8 21 3m-17 9 5 3" stroke="#d0dcb9"/><circle cx="-1" cy="-18" r="11" fill="#dccaad"/><path d="M-16-23q3-17 22-10l5 12-30 1Z" fill="#6f8b64"/><path d="M-18-21h34" stroke-width="2.7"/><path d="m15 16 16 6-4 12m4-12 9-3" stroke="#948769" stroke-width="2.7"/></g>
<g transform="translate(462 256)" stroke="#746d72" stroke-width="2"><path d="m-7 11-13 10m25-11 13 10"/><path d="M-13-10q14-13 27 0l-2 25-23-2Z" fill="#aaa6b0"/><circle cy="-24" r="10" fill="#d2c5b2"/><path d="m-15-29 5-11h19l8 12Z" fill="#8c8797"/><path d="m-15 0-9 8m37-9 8-2"/></g>
${[[102,74],[214,162],[382,148],[550,163],[112,259],[420,337],[566,337]].map(([x,y])=>gem(x,y)).join('')}
<path d="M321 284q20 16 44 0m-39 8 4 7m24-8-5 9" stroke="#b49e78" stroke-width="1.5"/>
<path d="m323 275 7-7 8 4-4 9Zm28 0 9-3 4 7-7 5Z" fill="#c7c7b0" stroke="#8b957c" stroke-width="1"/>
<g stroke="#849975" stroke-width="1.7"><path d="M566 45q-19 20-8 43t-14 42m25-72 14-5m-29 44-13 0"/><path d="m567 58 9-12 9 2-9 10m-23 38-13-7-3 8 16 4m-6 23-14-7-4 6 17 5" fill="#b8c9a4"/></g>
<path d="M344 43h43v49h-43Z" fill="#d6dfbf" stroke="#84936b" stroke-width="1.7"/>${star(366,66,.9)}
<path d="m64 380 102-1m353-1 85-1" stroke="#b3b8a4" stroke-width="1.2"/>`);

// A pencil is actively enclosing a garden area, not merely resting on a grid.
let inkGrid='';for(let x=101;x<=510;x+=22)inkGrid+=`<path d="M${x} 70v260"/>`;for(let y=70;y<=330;y+=22)inkGrid+=`<path d="M101 ${y}h418"/>`;
function flower(x,y,color='#d8bc95'){return `<g transform="translate(${x} ${y})" stroke="#849576" stroke-width="1.2"><path d="M0 0v17m0-4-8-5m8 1 7-7"/><path d="M0-8q-10-5-9 4-7 7 2 8 5 9 10 1 9 0 7-7-1-8-10-6Z" fill="${color}"/><circle r="2.5" fill="#9ca16f"/></g>`;}
covers['ink-territory']=svg('Little Land Painter','A giant green pencil draws a new boundary on a gridded sketchbook. Flowers grow in claimed green patches while two ink blots roam the blank area.','#e8ebdf',`
<path d="m56 42 476-4 8 314-479 13Z" fill="#6e765b1c"/><path d="m48 34 475-4 9 315-480 12Z" fill="#fbf7e9" stroke="#aeb79b" stroke-width="1.7"/><path d="M77 44v301m4-300v298" stroke="#c6b4a0" stroke-width="1"/>
<path d="M101 70h418v260H101Z" fill="#f6f2e4" stroke="#7e9473" stroke-width="5"/>
<path d="M103 328V179h66v65h131v84Zm263-257h151v66h-64v44h-87Z" fill="#c0d2ac" stroke="#90a77c" stroke-width="1.5"/>
<path d="M103 328V179h66v65h131v84Zm263-257h151v66h-64v44h-87Z" fill="url(#hatch)" opacity=".65"/>
<g stroke="#cdd2bb" stroke-width=".65" opacity=".7">${inkGrid}</g>
${flower(128,211)}${flower(135,300,'#b7c7c4')}${flower(211,280)}${flower(270,306,'#d4b3a4')}${flower(394,104)}${flower(430,151,'#c2cbb2')}
<path d="M169 245h130v-88h65" stroke="#697d5f" stroke-width="3" stroke-dasharray="6 5"/><path d="M171 248h131v-88h62" stroke="#a9b899" stroke-width="1"/>
<g transform="translate(374 238)" stroke="#69756b" stroke-width="1.6"><path d="M-23-9q-11-15 4-17 6-14 15-5 14-10 18 3 16-1 12 12 13 8 0 15-1 15-15 10-11 12-18 0-16 1-16-12Z" fill="#89968b"/><circle cx="-4" cy="-6" r="2.4" fill="#f2f2de"/><circle cx="8" cy="-4" r="2.4" fill="#f2f2de"/><path d="m-38 8-7 1m35 26-2 6m42-46 5-3"/></g>
<g transform="translate(252 125) scale(.65)" stroke="#68777b" stroke-width="2"><path d="M-23-9q-11-15 4-17 6-14 15-5 14-10 18 3 16-1 12 12 13 8 0 15-1 15-15 10-11 12-18 0-16 1-16-12Z" fill="#a5b9b8"/><circle cx="-4" cy="-6" r="2.8" fill="#f7f4e6"/><circle cx="9" cy="-3" r="2.8" fill="#f7f4e6"/></g>
${pencil(485,44,166,137)}
<g transform="translate(576 295) rotate(5)" stroke="#64746a" stroke-width="1.7"><ellipse cy="45" rx="33" ry="7" fill="#6d7b5c18"/><path d="M-20 0h40l5 36q-23 10-49 0Z" fill="#b6c6bd"/><ellipse rx="20" ry="7" fill="#6c8077"/><ellipse cy="-4" rx="22" ry="8" fill="#a9b8a9"/><path d="m-22 12 45 1m-41 6 3 14m30-14 2 11"/><path d="M-8 9h16v17H-8Z" fill="#e2e7d5"/><path d="M0 12q-10 13 0 12 9 0 0-12Z" fill="#7e9186" stroke="none"/></g>
<path d="m548 355 17 3m27-3 7 2m-31-6 3 1" stroke="#a3afa0" stroke-width="2"/><path d="m66 368 94-3" stroke="#bec5ad" stroke-width="1.2"/>`);

// A fruit-bubble canopy and a wooden launcher share the orchard clearing.
function bubble(x,y,r,color,type=0){return `<g transform="translate(${x} ${y})" stroke="#78836b" stroke-width="1.5"><circle cx="2" cy="3" r="${r}" fill="#75815b12" stroke="none"/><circle r="${r}" fill="${color}"/><path d="M${-r*.55} ${-r*.35}q2-${r*.28} ${r*.36}-${r*.29}" stroke="#fffbed" stroke-width="3" opacity=".8"/>${type===0?'<path d="M-1-7q5-10 12-7-1 9-12 7Z" fill="#8ea581"/><path d="M0-8v9m-7-1q7 5 14-1"/>':type===1?'<path d="m0-10 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="#e8dfbd"/>':type===2?'<path d="M0-9C-5-9-4-3-8 1C-16 12 15 13 9 2C5-3 5-9 0-9Z" fill="#c4b77c"/><path d="m0-9 2-6m0 2q4-5 9-1-5 5-9 1Z" fill="#a8b48a"/>':'<circle cy="1" r="6" fill="#d1b190"/><path d="m-2-9 6-3"/>'}</g>`;}
let bubbles='';const fruitColors=['#c0d1ac','#dfbdab','#e5d39f','#b6cbca'];
const canopy=[[207,86,0],[254,86,1],[301,86,2],[348,86,2],[395,86,0],[442,86,3],[184,127,0],[231,127,1],[278,127,1],[325,127,2],[372,127,0],[419,127,3],[466,127,3],[207,168,1],[254,168,1],[301,168,2],[395,168,0],[442,168,3],[231,209,0],[278,209,2],[419,209,0]];
for(const [x,y,c]of canopy)bubbles+=bubble(x,y,23,fruitColors[c],c);
covers['bubble-orchard']=svg('Bubble Orchard','Pastel fruit bubbles hang in a honeycomb canopy above a wooden launcher. A dotted shot climbs through a quiet orchard clearing toward a matching cluster.','#e9eddd',`
<path d="M0 260q108-72 218-27 123-40 245 3 98-49 197 0v164H0Z" fill="#d8dfc7"/><path d="M0 317q135-32 260-10 166-16 400-25v118H0Z" fill="#ccd5ba"/><path d="M108 400q30-66 167-90 53-9 111-1 109 15 174 91Z" fill="#e7dfc5"/>
<g stroke="#7d886b" stroke-width="2"><path d="M86 329q20-89 0-174-14-66 19-120h22q-25 70-6 112 17 49 9 98l-8 84Z" fill="#b9ad88"/><path d="M111 141q39-53 86-70l9 13q-51 27-80 80M106 107 60 72l-5 13 48 47" fill="#b9ad88"/><path d="m101 199 8 85m-11-119 12-32m1-66 6-14" stroke="#93896c" stroke-width="1.2"/><path d="M553 331q-17-101 7-178 18-57-8-109h-17q20 63-5 111-17 44-12 89l9 87Z" fill="#b8ad89"/><path d="m540 126-54-36-4 13 49 44" fill="#b8ad89"/><path d="m538 226-3 73m7-117 4-20" stroke-width="1.2"/></g>
<g fill="#b3c5a2" stroke="#8a9e7e" stroke-width="1.3"><path d="M54 66q-9-34 26-36 18-22 42-5 38-12 49 22 31 23 6 44-17 23-49 12-39 12-54-10-28-2-20-27Z"/><path d="M502 52q1-30 32-24 24-17 46 1 41-2 37 34 25 20 3 42-25 14-44 1-28 18-46-2-34-1-28-27Z"/></g>
<g stroke="#879f75" stroke-width="1.1"><path d="m72 55 25-5m34 11 24-9m-62 26 22 5m416-25 30-13m-13 34 25 5"/></g>
<path d="M169 61q151-18 311 1" stroke="#879c76" stroke-width="3"/>
${bubbles}
<path d="M330 319 371 245 348 208" stroke="#829775" stroke-width="2.2" stroke-dasharray="4 9"/><path d="m341 211 7-12 9 7" stroke="#829775" stroke-width="1.7"/>
${bubble(362,264,21,fruitColors[0],0)}
<g transform="translate(330 338)" stroke="#7c775d" stroke-width="2"><ellipse cy="28" rx="67" ry="9" fill="#7b87621a"/><path d="m-48 2 5 22q41 12 85-1l6-21Z" fill="#b7a785"/><path d="m-43 11 86-1m-73-6 3 23m23-23v26m22-27-2 24" stroke-width="1"/><path d="M-29 0q-5-36 29-44Q33-33 30 0Z" fill="#c0cbaa"/><path d="M-29 0q30 11 59 0" fill="#d4cbb0"/><path d="M-10-24 5-43l17 10-14 21Z" fill="#adbc97"/>${bubble(0,-15,19,fruitColors[2],2)}<path d="m-53 18-13-4m120 3 11-6" stroke="#a3a98c" stroke-width="1.5"/></g>
<g transform="translate(137 317) rotate(-7)" stroke="#958566" stroke-width="1.7"><path d="M-32 0h64l-6 34h-53Z" fill="#cbb38c"/><path d="m-29 9 58 0m-55 11h52m-43-19 4 32m16-33v34m18-33-4 31" stroke-width="1"/><path d="M-22 0q3-34 22-34T22 0" stroke-width="3"/>${bubble(-13,-2,13,fruitColors[1],1)}${bubble(13,-3,13,fruitColors[0],0)}</g>
<g fill="#a7b993" stroke="#859b75" stroke-width="1.2"><path d="m477 322 8-12 8 11m-11 6 13-11 10 11m-446 8 8-15 7 13"/></g>`);

// A lantern-lit arch and its explorer anchor a small dungeon threshold scene.
let archStones='';for(let side=0;side<2;side++)for(let i=0;i<4;i++){const x=side?410:213,y=162+i*37;archStones+=`<path d="m${x} ${y} 39-2 1 33-40 1Z" fill="${i%2?'#c0c6b3':'#cbd0bf'}" stroke="#788572" stroke-width="1.6"/><path d="m${x+6} ${y+25} 9-8m-3 10 8-8" stroke="#a4af95" stroke-width="1"/>`;}
covers['dungeon-expedition']=svg('Paper City Dungeon','A hooded traveller carries a warm lantern toward an old stone arch. Stairs disappear behind it while a chest, potion and folded crown hint at treasures below.','#e5eadf',`
<path d="M101 353q185-34 453-5l50 25-502 4Z" fill="#b7c0a6" opacity=".5"/><path d="M155 348V145q-3-111 175-115 154 3 164 114v204Z" fill="#d6dccb" stroke="#b4beaa" stroke-width="1.6"/>
<path d="M247 304V156q0-80 82-81 82 1 82 81v149Z" fill="#829685" stroke="#657a67" stroke-width="2"/><path d="M268 291V159q0-60 61-62 62 0 62 62v132Z" fill="#657c6f"/>
<path d="M271 289h116v17H271Zm15-30h87v15h-87Zm12-26h63v13h-63Zm10-23h43v12h-43Z" fill="#a9b7a0" stroke="#657967" stroke-width="1.3"/><path d="m318 194 9-13 12 13" stroke="#d9c797" stroke-width="2"/>
${archStones}
<g stroke="#788572" stroke-width="1.8"><path d="M211 161q-1-36 17-63l33 19q-11 20-10 45Z" fill="#bec7b3"/><path d="m229 96 30-29 23 31-20 20Z" fill="#d0d6c5"/><path d="m259 65 43-18 10 38-29 12Z" fill="#c2ccb8"/><path d="m302 46 45-1-4 38-31 2Z" fill="#d4d8c7"/><path d="m348 46 38 16-18 34-24-12Z" fill="#c2cbb7"/><path d="m387 63 31 29-29 27-20-23Z" fill="#d3d8c6"/><path d="m420 95 19 31 9 36-39-1-4-24-15-17Z" fill="#bec7b3"/>
<path d="M225 157q0-101 102-101 104 0 108 102" stroke="#eef0de" stroke-width="1.1"/><path d="m267 73 8 15m40-35 3 22m78 1-13 15m45 40-20 6" stroke-width="1"/></g>
<g stroke="#aeb9a1" stroke-width="1.4"><path d="M169 164h36m-25-1v40m-23 1h48m-19 0v31m268-64h27m-14 0v31m-14 2h35m-19 1v34m-334 33h40m265-7h39"/></g>
<path d="m206 316 78-2 7 17-90 2Zm91 17 90-1 20 20-116 1Zm111-17 65 4 10 20-69-5Z" fill="#c6ccba" stroke="#99a68e" stroke-width="1.4"/>
<circle cx="280" cy="257" r="44" fill="#ead6a8" opacity=".24"/>
<g transform="translate(214 288)" stroke="#586b51" stroke-width="2.2"><ellipse cy="55" rx="39" ry="7" fill="#6b79551a"/><path d="m-12 30-8 24h14l9-23m10-1 4 23h15L19 27" fill="#8b8c70"/><path d="M-24-9q20-28 41-11l14 57q-31 12-62-4Z" fill="#879f77"/><path d="m-13-11-5 37m24-31 10 33m-43-4 11 3" stroke="#c1cfaa" stroke-width="1.4"/><path d="M-20-15q-1-27 20-32 28 5 27 32l-16 10-19-5Z" fill="#6e8a65"/><path d="M5-32q17 4 17 17L7-8-1-17Z" fill="#dac7a8"/><path d="M20 4 48-6l9 6" stroke-width="6"/><path d="m-27 0-18 18" stroke-width="5"/><path d="M-43 16-30 2l12 9-13 18Z" fill="#bda784" stroke-width="1.6"/></g>
<g transform="translate(277 278)" stroke="#887852" stroke-width="1.7"><path d="M-12-24q0-20 12-20t12 20"/><path d="m-17-24 34 1 4 35-40-1Z" fill="#e4cb87"/><path d="M-20-25h39l-6-9h-22Z" fill="#9e9e79"/><path d="M-11-20v27m23-27v27m-12-8q-11-11 0-20 12 13 0 20Z" fill="#f4e6b7"/><path d="M-19 11h41" stroke-width="3"/></g>
<g transform="translate(478 304) rotate(4)" stroke="#7e765d" stroke-width="2"><path d="M-36-15h73v39h-73Z" fill="#b6a17a"/><path d="M-36-15q1-31 37-31 36 1 36 31Z" fill="#c3b28d"/><path d="M-36-15h73v39h-73Z" fill="url(#wood)"/><path d="m-25-47 5 72m44-71-4 70M-37-14h75"/><path d="M-6-17H7v17H-6Z" fill="#d7c99a"/><circle cy="-10" r="2" fill="#756f54"/></g>
<g transform="translate(553 331) rotate(12)" stroke="#6c8173" stroke-width="1.6"><path d="M-7-29H7v12q18 17 9 28-17 9-33-1-6-13 10-27Z" fill="#b2c9b8"/><path d="M-7-33H8v8H-7Z" fill="#c7b68f"/><path d="M-10-5q10 5 22 0M-7-13l-5 9" stroke="#e8eed7" stroke-width="2"/></g>
<path d="M183 56q-28 38-7 73m-7-44-18-2m23 26 17-10" stroke="#839b76" stroke-width="2"/><g fill="#abc19a" stroke="#839b76"><path d="m169 85-18-12-5 9 23 7m7 22 15-18 6 8-20 15m-6-44 11-19 7 5-18 22"/></g>
<path d="m95 344 18-9 24 8m430 18 17-2" stroke="#9ead91" stroke-width="1.3"/>`);

// The wagon is the foreground subject, with six-city route planning behind it.
function wheel(x,y,r){const d=(r-7)*.7;return `<g transform="translate(${x} ${y})" stroke="#6f7057" stroke-width="2.5"><circle r="${r}" fill="#9e9678"/><circle r="${r-7}" fill="#d6c6a5"/><path d="M0-${r-7}V${r-7}M-${r-7} 0H${r-7}M-${d}-${d} ${d} ${d}M${d}-${d}-${d} ${d}" stroke-width="1.8"/><circle r="7" fill="#9a8b6b"/><path d="M-${r-8} -7q4-${r-13} ${r-10}-${r-12}" stroke="#e5d7b9" stroke-width="1.2"/></g>`;}
function town(x,y,s=1){return `<g transform="translate(${x} ${y}) scale(${s})" stroke="#8d947b" stroke-width="1.2"><path d="M-17 12v-22l12-9 12 9V12Zm24 0V-4l12-8 13 8v16Z" fill="#e3d6b4"/><path d="m-20-10 15-13 15 13m-2 5 11-11 16 11" stroke="#a59370" stroke-width="2"/><path d="M-8 12V1h6v11m18 0V2h6v10" fill="#aabb9f"/></g>`;}
covers['caravan-trader']=svg('Caravan Trader','A canvas-covered wagon loaded with crates and grain sacks travels a winding road. A folded six-city map, mountains and a compass suggest the route ahead.','#e9eadc',`
<g transform="rotate(-6 326 181)"><path d="m70 40 156 10 141-14 190 15 24 254-194-14-143 15-172-20Z" fill="#f2ecd7" stroke="#b4b89e" stroke-width="1.5"/><path d="m226 50 18 256m123-270 20 255" stroke="#cfc8ad" stroke-width="1.2"/>
<path d="M84 196q94-25 138-91 70-11 141 26 63-17 100-55l81 72" stroke="#bdad83" stroke-width="2" stroke-dasharray="5 7"/>
<path d="M163 54q18 68 0 110t21 112" stroke="#bdd0c7" stroke-width="14"/><path d="M163 54q18 68 0 110t21 112" stroke="#d0ddd0" stroke-width="9"/>
${town(91,193,.75)}${town(220,94,.9)}${town(360,124,.7)}${town(461,71,.8)}${town(538,148,.8)}${town(388,267,.8)}
<g fill="#c4ceb4" stroke="#94a386" stroke-width="1"><path d="m272 76 20-31 22 31Zm22 0 20-25 21 25Zm137 119 18-25 23 25Z"/><path d="m291 45 4 11 7-3m147 117 3 8 5-2" fill="none"/></g>
<g transform="translate(521 249)" stroke="#9b9876" stroke-width="1.3"><circle r="24"/><path d="M0-31V31M-31 0H31M-16-16 16 16M16-16-16 16"/><path d="m0-22 6 22-6 22-6-22Z" fill="#c2bb94"/></g></g>
<path d="M0 337q170-38 324-6 150-38 336-5v74H0Z" fill="#cbd3b9"/><path d="M44 400q73-67 235-67 177-1 282 67Z" fill="#dfd3b4"/><path d="M65 376q185-44 366-14m-288 19q122-22 204-16" stroke="#beb18e" stroke-width="1.5"/>
<ellipse cx="328" cy="337" rx="179" ry="15" fill="#76826322"/>
<g stroke="#6e7259" stroke-width="2.3"><path d="m177 239 236-5 11 70-239 9Z" fill="#b7a17b"/><path d="m179 240 235-5 11 69-239 10Z" fill="url(#wood)"/><path d="m191 265 223-6m-221 28 226-6m-200-40 7 67m152-70 5 68" stroke-width="1.3"/>
<path d="M185 238q-9-112 55-134 62-22 128 5 46 18 45 125Z" fill="#eee4c7"/><path d="M185 238q-9-112 55-134 62-22 128 5 46 18 45 125Z" fill="url(#hatch)" opacity=".25"/>
<path d="M235 106q-45 54-28 132m82-143q-33 59-18 141m77-135q-12 65-3 133" stroke="#b8b796" stroke-width="2"/><path d="m204 224 139-5m-133 10 125-4" stroke="#c8bea0" stroke-width="1"/>
<path d="M351 235q-9-91 17-126 46 18 45 125Z" fill="#c4c5a5"/><path d="M369 225q-3-65 11-79 18 19 19 78Z" fill="#8b9b80"/><path d="m369 225 10-81 20 80" stroke="#dce1c5" stroke-width="1.5"/>
<path d="m413 273 81 17m-78-6 75 18" stroke-width="5"/></g>
${wheel(225,307,35)}${wheel(390,303,36)}
<g transform="translate(174 263) rotate(-4)" stroke="#827659" stroke-width="1.7"><path d="M-39-16h62v45h-62Z" fill="#c8ad80"/><path d="M-39-16h62v45h-62Z" fill="url(#wood)"/><path d="M-29-14 12 27m-42 0 45-40M-15-16v45"/><path d="M-26-16q-8-20 10-35 19-8 33 4l-3 31Z" fill="#d7c9a8"/><path d="m-19-40 27 0m-25 5 22 0"/></g>
<g transform="translate(422 224)" stroke="#64725b" stroke-width="2"><path d="m-5 8 20 25 15 1m-22-24 4 29 13 6" stroke-width="5"/><path d="M-18-23q14-17 27-1l5 36-28 1Z" fill="#8fa785"/><circle cy="-35" r="11" fill="#dbc7a7"/><path d="M-17-39q3-17 18-13l14 13-35 2Z" fill="#8b9c76"/><path d="m8-16 20 9 11-1" stroke-width="5"/><path d="M36-9q26 11 39 36" stroke="#948363" stroke-width="1.3"/></g>
<g transform="translate(523 267)" stroke="#7b765e" stroke-width="2"><path d="m-32 10-5 46 10 0 11-32 22 2 12 29h10L23 11 9-9-32-7Z" fill="#c0b18d"/><path d="m8-8 4-33 13-11 18 20-14 16-1 30Z" fill="#c0b18d"/><path d="m17-47-1-15 10 11m7 8 12 9-3 6-14-1" fill="#c5b995"/><path d="m12-43-3 22m17 4-3 23" stroke="#8c8060" stroke-width="4"/><path d="m-31-3-14 13-4 24" stroke-width="3"/><circle cx="31" cy="-35" r="2.2" fill="#5b624c"/><path d="M-24-5 0 27m-34-9 56 4M13-29l23 7" stroke="#8a8e6d" stroke-width="3"/></g>
<g stroke="#9aa98c" stroke-width="1.4"><path d="m100 348 3-11 4 9 5-12m466 19 5-10 2 9 5-7"/></g>`);

// A tactile operations map with distinct units, terrain and a bridge crossing.
let mapGrid='';for(let x=104;x<=554;x+=50)mapGrid+=`<path d="M${x} 57v280"/>`;for(let y=57;y<=337;y+=40)mapGrid+=`<path d="M104 ${y}h450"/>`;
function tank(x,y,s=1,color='#95ad8d'){return `<g transform="translate(${x} ${y}) scale(${s})" stroke="#5f7359" stroke-width="2"><ellipse cy="26" rx="33" ry="7" fill="#62745522" stroke="none"/><path d="M-30 5h60l4 17-5 6h-57l-6-6Z" fill="#7f9278"/><path d="M-25 9h50v13h-50Z" fill="#a8b69b"/><path d="M-23-10h42l8 18-56 1Z" fill="${color}"/><path d="M-12-24h25l8 16-37 1Z" fill="#b4c6a5"/><path d="M4-19 30-37" stroke-width="7"/><path d="M4-19 30-37" stroke="#b1bfa2" stroke-width="3"/><path d="m-18 11v10m12-10v10m12-10v10m12-10v10" stroke-width="1.2"/></g>`;}
function infantry(x,y,s=1,color='#92ab83'){return `<g transform="translate(${x} ${y}) scale(${s})" stroke="#5f7357" stroke-width="1.8"><ellipse cy="29" rx="19" ry="6" fill="#bec9aa"/><path d="m-6 14-5 14m16-14 5 14" stroke-width="4"/><path d="M-12-9q12-11 24 0l-2 23h-21Z" fill="${color}"/><circle cy="-18" r="9" fill="#d8c9a7"/><path d="M-12-19q-1-15 12-15 14 2 12 15Z" fill="${color}"/><path d="M-15-18h30m-27 17-8 11m31-12 7 9M-13 7l30-24" stroke-width="2.5"/></g>`;}
covers['siege-tactics']=svg('Gridfield Tactics','Infantry, a small tank and a field gun stand on a folded terrain map. A river, bridge, forests, hills and two flags make the tactical route visible.','#e7eade',`
<path d="m64 49 522 5 8 308-527-7Z" fill="#6e7a5d22"/>
<g transform="rotate(-4 330 200)"><path d="M82 39h489v314H82Z" fill="#e9e6cf" stroke="#a1ac92" stroke-width="2"/><path d="M98 51h461v292H98Z" fill="#dce2c6" stroke="#bbc5a7"/>
<path d="M345 51q-46 46-23 91 29 55-1 89-29 34-12 111" stroke="#99b6b0" stroke-width="40"/><path d="M345 51q-46 46-23 91 29 55-1 89-29 34-12 111" stroke="#bfd1c6" stroke-width="34"/>
<g fill="#c7d4b5"><path d="M105 58h147v79H105Zm297 161h151v119H402ZM104 258h100v80H104Z"/></g>
<g stroke="#bac5a7" stroke-width=".9">${mapGrid}</g>
<g transform="translate(329 190) rotate(-8)" stroke="#8c8565" stroke-width="1.5"><path d="M-41-17h81v35h-81Z" fill="#d9c9a2"/><path d="M-40-21h80m-80 42h80" stroke-width="3"/>${Array.from({length:7},(_,i)=>`<path d="M${-33+i*11}-16v32"/>`).join('')}</g>
${pine(137,107,.72)}${pine(177,92,.8)}${pine(209,117,.8)}${pine(455,286,.7)}${pine(493,309,.9)}${pine(531,268,.75)}
<g fill="#c7c6a7" stroke="#919b7c" stroke-width="1.6"><path d="m375 99 24-35 24 35Zm25 4 26-37 29 37ZM137 225l25-38 28 38Z"/><path d="m399 64-4 19 7-7 8 13m16-23 2 20 5-8m-271 109 1 17 6-9" fill="none" stroke-width="1.1"/></g>
<path d="M189 291h54l14-14h39l30-39h47" stroke="#b79d68" stroke-width="3" stroke-dasharray="7 6"/><path d="m360 231 14 6-12 10" stroke="#b79d68" stroke-width="2.4"/>
<circle cx="243" cy="239" r="43" stroke="#7d9770" stroke-width="1.5" stroke-dasharray="4 6"/>
${tank(243,231,1.03)}${infantry(169,289,.95)}${infantry(274,132,.8)}
<g transform="translate(429 163) rotate(6)" stroke="#776d61" stroke-width="2"><path d="M-19 8 12-15l8 7-32 24Z" fill="#a8a28a"/><path d="M0-7 30-35" stroke-width="10"/><path d="M0-7 30-35" stroke="#c2baa0" stroke-width="6"/><circle cx="-12" cy="16" r="13" fill="#9c9680"/><circle cx="-12" cy="16" r="7" fill="#ddd1af"/><path d="m0 12 25 20m-6-16 12 9" stroke-width="4"/></g>
<g transform="translate(499 101)" stroke="#8f7466" stroke-width="1.7"><path d="M-24 8h48v27h-48Z" fill="#cbb29a"/><path d="m-29 9 29-24L29 9Z" fill="#b58d78"/><path d="M-7 35V16H7v19" fill="#a3aa8b"/><path d="M0-15v-30m0 0 28 7-28 8Z" fill="#c49d86"/></g>
<g transform="translate(130 165)" stroke="#748464" stroke-width="1.5"><circle cy="18" r="17" fill="#c6d3b5"/><path d="M0 18v-45m0 0 27 7-27 9Z" fill="#9db18b"/></g>
<path d="m559 316-28 26h28Z" fill="#d4cfaf" stroke="#b2b298"/>
</g>
${pencil(422,370,177,-11)}
<g transform="translate(63 310) rotate(8)" stroke="#8d9c7f" stroke-width="1.2"><circle r="26" fill="#eee9d3"/><circle r="20"/><path d="M0-21V21M-21 0H21"/><path d="M0-17 5 0 0 17-5 0Z" fill="#b4b995"/></g>`);

// A full board and two sets of loose wooden polyominoes, seen on a desk.
let boardGrid='';for(let n=0;n<=14;n++)boardGrid+=`<path d="M${n*20} 0v280M0 ${n*20}h280"/>`;
const greenPieces=[[[4,4],[4,5],[4,6],[5,6],[6,6]],[[3,3],[2,3],[2,2],[1,2],[1,1]],[[7,7],[7,8],[6,8],[6,9],[5,9]],[[0,3],[0,4],[0,5],[1,5]]];
const bluePieces=[[[9,9],[10,9],[11,9],[12,9],[12,10]],[[8,8],[8,7],[9,7],[9,6],[9,5]],[[13,11],[13,12],[12,12],[11,12]],[[8,4],[7,4],[7,3],[7,2]]];
function polyCells(cells,color,blue=false,unit=20){return `<g stroke="#748168" stroke-width="1.1">${cells.map(([x,y])=>`<rect x="${x*unit+1}" y="${y*unit+2}" width="${unit-2}" height="${unit-2}" rx="2" fill="#887d5d" opacity=".25"/><rect x="${x*unit+1}" y="${y*unit}" width="${unit-2}" height="${unit-2}" rx="2" fill="${color}"/>${blue?`<rect x="${x*unit+1}" y="${y*unit}" width="${unit-2}" height="${unit-2}" rx="2" fill="url(#blue-hatch)"/>`:''}<path d="m${x*unit+4} ${y*unit+3} ${unit-9} 0" stroke="#f3f0d8" opacity=".65"/>`).join('')}</g>`;}
covers['corner-polyomino']=svg('Corner Polyomino','Green and blue wooden polyominoes meet at their corners on a fourteen-square board. Unplayed pieces, a pencil and a small score notebook lie on the surrounding desk.','#e9e9dd',`
<g stroke="#c9cbb8" stroke-width="1"><path d="M0 98q143-9 254 2t406-6M0 327q168 9 310-1t350 5M23 348q73-3 109 0m391-304 81-2"/></g>
<g transform="translate(202 44) rotate(7 145 145)"><path d="M-15-13h310v310l-16 12h-297Z" fill="#aaa383" stroke="#8e9478" stroke-width="1.6"/><path d="M-17-17h310v310H-17Z" fill="#d7c8a6" stroke="#8c9479" stroke-width="2"/><path d="M-17-17h310v310H-17Z" fill="url(#wood)"/><path d="M-7-7h294v294H-7Z" fill="#f1edda" stroke="#a7af94" stroke-width="1.5"/><g stroke="#c5cbb3" stroke-width=".85">${boardGrid}</g>
${greenPieces.map(p=>polyCells(p,'#a3b994')).join('')}${bluePieces.map(p=>polyCells(p,'#b3c6c3',true)).join('')}
<g stroke="#b49d69" stroke-width="1.6"><circle cx="140" cy="140" r="5"/><circle cx="180" cy="180" r="5"/><path d="m138 142 4-4m36 44 4-4"/></g>
<g stroke="#a5ae94" stroke-width="1"><path d="M-11 14v70m296 114v76m-256 27h42"/></g></g>
<g transform="translate(52 90) rotate(-13)"><path d="m0 5 72 1 4 68-75 3Z" fill="#7d8a6220"/>${polyCells([[0,0],[1,0],[2,0],[1,1],[1,2]],'#9bb58b',false,27)}</g>
<g transform="translate(76 236) rotate(11)">${polyCells([[0,0],[0,1],[0,2],[1,2],[2,2]],'#b7c9c4',true,29)}</g>
<g transform="translate(506 253) rotate(-9)">${polyCells([[0,0],[1,0],[0,1],[1,1],[1,2]],'#a5b894',false,26)}</g>
<g transform="translate(539 69) rotate(10)" stroke="#a1a58a" stroke-width="1.3"><path d="M-8 0h73v109H-8Z" fill="#7d87621b" transform="translate(4 5)"/><path d="M-8 0h73v109H-8Z" fill="#f6f0d8"/><path d="M0 21h57M0 42h57M0 63h57M0 84h57" stroke="#c3c8ae"/><path d="M27 12v86" stroke="#b3baa0"/><path d="m8 30 3-5 7 3m21 4 10 1m-41 18 10 1m21-4 3 7 7-6m-42 21 10 0m22-1 11 0" stroke="#7a8c6e" stroke-width="2"/><path d="M6-7v17m17-18v18m18-18v18m16-18v18" stroke="#929c83" stroke-width="2"/></g>
${pencil(240,371,208,-4)}
<path d="m154 182 18 4-12 15m-6-18q-23 8-17 24" stroke="#a0ac8b" stroke-width="1.7" stroke-dasharray="4 5"/>
<path d="m540 358 43-1m-32 7 23-1m-513 6 62-1" stroke="#afb59d" stroke-width="1.2"/>`);

for(const [slug,source]of Object.entries(covers))fs.writeFileSync(path.join(root,'games',slug,'cover.svg'),source);
console.log(JSON.stringify(Object.fromEntries(Object.entries(covers).map(([slug,source])=>[slug,Buffer.byteLength(source)])),null,2));
