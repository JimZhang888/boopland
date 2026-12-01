'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../../..');
const marker = '<!-- Board-game cover illustration; native SVG, December 2026. -->';
const ink = '#596052', paper = '#fffdf1', red = '#ab7362', blue = '#718b91';
const allowed = new Set(['klondike', 'freecell', 'mahjong-solitaire', 'xiangqi', 'chess', 'checkers', 'backgammon', 'mancala']);
const line = (d, stroke = ink, width = 1.3, extra = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
const shape = (d, fill, width = 1.5, stroke = ink, extra = '') => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
const ellipse = (x,y,rx,ry,fill,stroke=ink,sw=1.2,extra='') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`;
const rect = (x,y,w,h,fill,rx=4,stroke=ink,sw=1.3,extra='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`;
const text = (x,y,s,size,color=ink,extra='') => `<text x="${x}" y="${y}" font-family="Georgia, 'KaiTi', 'STKaiti', serif" font-size="${size}" fill="${color}" stroke="none" ${extra}>${s}</text>`;
const group = (transform, body, attrs='') => `<g transform="${transform}" ${attrs}>${body}</g>`;
const commonDefs = `<defs>
  <pattern id="paper" width="41" height="37" patternUnits="userSpaceOnUse"><path d="m5 8 5-.5m16 19 8 .3M1 31l3-.4m28-26 2 .4" fill="none" stroke="#837d68" stroke-width=".6" opacity=".09"/><circle cx="18" cy="16" r=".65" fill="#8b8872" opacity=".09"/><circle cx="37" cy="29" r=".55" fill="#8b8872" opacity=".08"/></pattern>
  <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(33)"><path d="M0 0v7" fill="none" stroke="#607565" stroke-width=".8" opacity=".28"/></pattern>
  <pattern id="cross" width="12" height="12" patternUnits="userSpaceOnUse"><path d="m0 0 12 12m0 0-12 12m12-12L0 12" fill="none" stroke="#798d7e" stroke-width=".65" opacity=".42"/></pattern>
  <pattern id="wood" width="127" height="28" patternUnits="userSpaceOnUse"><path d="M-4 7q34-5 69-1t66 0M3 21q20 2 47-1t75 1M12 12q17-2 31-1m36 7q14-3 28-2" fill="none" stroke="#9c8464" stroke-width=".8" opacity=".33"/><path d="M58 10q12-5 23 0-10 5-23 0Z" fill="none" stroke="#9c8464" stroke-width=".7" opacity=".23"/></pattern>
  <g id="spade"><path d="M0-11C-3-7-11-3-10 3q1 8 9 4l-2 7h6L1 7q8 4 9-4C11-3 3-7 0-11Z" fill="currentColor"/></g>
  <g id="heart"><path d="M0 11C-4 7-11 2-10-4c1-8 10-8 10-1 0-7 9-7 10 1C11 2 4 7 0 11Z" fill="currentColor"/></g>
  <g id="diamond"><path d="m0-12 8 12-8 12-8-12Z" fill="currentColor"/></g>
  <g id="club"><path d="M-2 5c-12 7-15-9-5-9-5-12 19-12 14 0 10 0 7 16-5 9l2 8h-8Z" fill="currentColor"/></g>
</defs>`;
function base(name, bg, contents) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="660" height="400" viewBox="0 0 660 400" role="img" aria-labelledby="cover-title cover-description" fill="none" stroke-linecap="round" stroke-linejoin="round">
${marker}
<title id="cover-title">${name}</title><desc id="cover-description">Layered pencil and coloured-paper illustration of the game's physical pieces and board.</desc>
${commonDefs}
<rect width="660" height="400" fill="${bg}"/><rect width="660" height="400" fill="url(#paper)"/>
<g id="scene">${contents}</g>
</svg>\n`;
}
function write(slug, svg) {
  if (!allowed.has(slug)) throw new Error('Unexpected write target');
  const file = path.join(root, 'games', slug, 'cover.svg');
  if (fs.existsSync(file) && !fs.readFileSync(file, 'utf8').includes(marker)) throw new Error('Existing cover belongs to another editor: ' + file);
  fs.writeFileSync(file, svg);
  console.log(slug, Buffer.byteLength(svg));
}
function suit(name,x,y,scale=1,color=ink,angle=0) { return `<use href="#${name}" transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})" color="${color}"/>`; }
function card(x,y,w,h,rank,suitName,angle=0,back=false) {
  const colour = ['heart','diamond'].includes(suitName) ? red : '#4f675c';
  let b = rect(3,4,w,h,'#526652',5,'none',0,'opacity=".12"') + rect(0,0,w,h,back?'#bbcdb9':paper,5,'#697562',1.15);
  b += rect(3,3,w-6,h-6,'none',3,'#a9ad98',.6) + line(`M5 ${h-4}q${w/2} 1 ${w-9}-.3M${w-2} 7v${h-15}`,'#7a826d',.55,'opacity=".45"');
  if (back) {
    b += rect(6,6,w-12,h-12,'url(#cross)',2,'#7d9279',.9);
    b += shape(`M${w/2} ${h*.28} ${w*.72} ${h/2} ${w/2} ${h*.72} ${w*.28} ${h/2}Z`,'#dce5ce',.8,'#7b8d71');
    b += suit('spade',w/2,h/2,.46,'#7b8f70');
    b += line(`M10 11h${w-20}M10 ${h-11}h${w-20}`,'#eff0d9',.8);
  } else {
    b += text(6,16,rank,13,colour) + suit(suitName,10,25,.27,colour);
    b += group(`translate(${w} ${h}) rotate(180)`,text(6,16,rank,13,colour) + suit(suitName,10,25,.27,colour));
    if (['J','Q','K'].includes(String(rank))) {
      const cx=w/2, cy=h/2;
      b += rect(16,20,w-32,h-40,'#e8e7d6',2,'#b8bea7',.6);
      b += shape(`M${cx-9} ${cy-9}q-1-15 9-15t9 15l-4 8h-10Z`,'#dec5a2',.8,'#7c7c61');
      b += shape(`m${cx-11} ${cy-19} -1-10 7 5 5-9 5 9 7-5-1 10Z`,'#c4ac70',.8,'#8a825f');
      b += shape(`M${cx-12} ${cy+3}q12-11 24 0l5 20h-34Z`,suitName==='heart'?'#b98a74':'#9bae96',.8,'#748069');
      b += line(`M${cx-1} ${cy+2}v20m-8-16 15 14M${cx-4} ${cy-12}h.4m8 0h.4m-6 6q3 2 5 0`,'#786b55',.8);
      b += suit(suitName,cx,cy+13,.29,colour);
    } else {
      const n=rank==='A'?1:Number(rank), xs=[w*.35,w*.65], y0=29, y1=h-29;
      if(n===1) b += suit(suitName,w/2,h/2,.95,colour);
      else if(n===2 || n===3) { b += suit(suitName,w/2,y0,.49,colour)+suit(suitName,w/2,y1,.49,colour,180); if(n===3)b+=suit(suitName,w/2,h/2,.49,colour); }
      else {
        const pairs = Math.min(4,Math.floor(n/2)), ys=Array.from({length:pairs},(_,i)=>y0+(y1-y0)*i/(pairs-1));
        for(let j=0;j<ys.length;j++) for(const px of xs) b += suit(suitName,px,ys[j],.39,colour,j>=ys.length/2?180:0);
        if(n%2)b+=suit(suitName,w/2,h/2,.37,colour);
        if(n===10)b+=suit(suitName,w/2,y0+(y1-y0)*.2,.36,colour)+suit(suitName,w/2,y0+(y1-y0)*.8,.36,colour,180);
      }
    }
  }
  return group(`translate(${x} ${y}) rotate(${angle} ${w/2} ${h/2})`,b);
}
function pencil(x,y,angle,len=110) {
  return group(`translate(${x} ${y}) rotate(${angle})`,shape(`M0 0h${len}l16 5-16 5H0Z`,'#d0b77f',1,'#8c8166')+shape(`m${len} 0 16 5-16 5Z`,'#e8d8b6',.7,'#8c8166')+shape(`m${len+10} 3 6 2-6 2Z`,'#62685c',0)+line(`M3 3h${len-4}M3 8h${len-4}`,'#a58e60',.8)+rect(-9,0,10,10,'#b7c4ba',2,'#7d8e7e',.8));
}
function klondike() {
  let b = ellipse(331,349,272,17,'#7b8970','none',0,'opacity=".09"');
  let t = shape('M43 31 611 35 615 347 45 351Z','#cbd8be',1.5,'#8d9b7d');
  t+=shape('m50 40 555 3 1 295-552 3Z','none',.8,'#e9edda');
  t+=line('M51 45q277-3 548 4M54 343q275-5 547 0','#9ca98b',1,'stroke-dasharray="4 4"');
  t+=card(64,54,59,84,'A','spade',-3,true)+card(61,50,59,84,'A','spade',-1,true);
  t+=card(139,53,59,84,'3','heart',4)+card(151,54,59,84,'5','club',7);
  ['spade','heart','club','diamond'].forEach((s,i)=>{t+=card(333+i*66,51,53,84,'A',s,i%2?1:-1);});
  const ranks=['K','Q','9','8','6','4','2'], suits=['heart','spade','heart','club','heart','spade','diamond'];
  for(let c=0;c<7;c++) {
    for(let r=0;r<c;r++)t+=card(63+c*75,154+r*13,59,88,'A','spade',0,true);
    t+=card(63+c*75,154+c*13,59,88,ranks[c],suits[c],c===0?-2:0);
  }
  b+=group('rotate(-2 330 196)',t);
  b+=pencil(77,370,-2,119);
  b+=line('M465 365q66-3 126-8m-93 14 72-5','#9ea88d',1.2);
  b+=line('m34 81-8 16m11-12-6 16m591 192 7 18m-2-22 6 11','#b0b8a0',1.1);
  write('klondike',base('Solitaire cards on a stitched paper mat','#e7eadc',b));
}
function freecell() {
  let b = shape('m49 41 566 6-1 311-562 2Z','#89988f',0,'none','opacity=".10"');
  let t = shape('M44 35 606 38 608 345 49 348Z','#f0eedc',1.3,'#9ca28e');
  t += line('M54 340q282-4 544-2M600 44l2 290','#b5baa6',.8);
  for(let i=0;i<4;i++) {
    t+=rect(62+i*65,54,53,77,'#e2e9dd',5,'#99aa9c',1.1,'stroke-dasharray="4 4"');
    t+=ellipse(88.5+i*65,92,11,14,'none','#b1bead',.8);
    t+=line(`m${80+i*65} 92 6 5 11-12`,'#b1bead',.8);
  }
  ['spade','heart','club','diamond'].forEach((s,i)=>t+=card(340+i*63,54,52,77,'A',s,i%2?.7:-.7));
  t+=line('M322 51v82','#c3c8b7',1.1);
  const ranks=[['8','3','K'],['J','5','9','7'],['6','9','5'],['Q','4','2','J'],['4','10','6'],['7','2','Q','9'],['10','6','3'],['5','8','4','K']];
  const suits=['club','heart','diamond','spade'];
  for(let c=0;c<8;c++)for(let r=0;r<ranks[c].length;r++)t+=card(62+c*65,153+r*27,53,81,ranks[c][r],suits[(c+r)%4],(c===7&&r===3)?2:0);
  t+=card(128,55,53,77,'Q','spade',-6);
  t+=line('M153 143q-27-10-29-30m-4 9 4-9 9 4','#92a38c',1.2,'stroke-dasharray="4 5"');
  b+=group('rotate(2 330 195)',t);
  b+=pencil(473,365,-4,110);
  b+=line('M63 370h97m-89-6 39-2m84 10 23-1','#a7b5ac',1.1);
  b+=group('translate(35 315) rotate(-9)',rect(0,0,39,18,'#b9c5b7',3,'#8a9a88',.9)+line('M5 5h28m-27 7h30','#dfe5d3',1));
  write('freecell',base('Eight card columns and four free cells','#e1e8e3',b));
}
function mahjongMark(kind, n, w=56,h=44) {
  let b=''; const colors=['#6e8a7b','#a87664','#718b99'];
  if(kind===0) {
    const pts = n===1?[[w/2,h/2]]:n===2?[[w*.3,h*.34],[w*.7,h*.66]]:n===3?[[w*.28,h*.27],[w*.5,h*.5],[w*.72,h*.73]]:[[w*.29,h*.28],[w*.71,h*.28],[w*.29,h*.72],[w*.71,h*.72]];
    for(const [i,p] of pts.entries())b+=ellipse(p[0],p[1],n===1?10:5.2,n===1?10:5.2,'none',colors[i%3],1.8)+ellipse(p[0],p[1],n===1?4:1.5,n===1?4:1.5,colors[i%3],'none',0);
  } else if(kind===1) {
    for(let i=0;i<n+1;i++){const x=w*(i+1)/(n+2);b+=line(`M${x} 10v24`,'#688b6b',3);b+=line(`m${x-2} 15h4m-4 12h4`,'#e1e6c9',1.5);}
  } else if(kind===2) {
    b+=text(w/2,h*.68,n%2?'中':'萬',26,n%2?'#ae705d':'#747f6a','text-anchor="middle"');
  } else {
    b+=shape(`M${w*.5} 8q-15 5-13 17l13 8 13-8q2-12-13-17Z`,'none',1.6,'#7c9586');
    b+=line(`M${w*.5} 12v16m-9-9 17 5m-12-11 2 17`,'#829b85',1.2);
  }
  return b;
}
function mahjongIso(x,y,kind,n) {
  let b=shape('M-16 37 40 45 40 55-16 47Z','#9caf96',1.1,'#6f7d69')+shape('M40 45 56 8 56 18 40 55Z','#8f9e80',1.1,'#6f7d69');
  b+=shape('M0 0 56 8 40 45-16 37Z','#faf7e7',1.1,'#7d8875');
  b+=line('M1 3 52 10 38 41-12 35','#d8d9c2',.8);
  b+=group('matrix(1 .143 -.4 .84 0 0)',mahjongMark(kind,n));
  b+=line('m-12 42 47 7m11-8 5-13','#c7d1b7',.8);
  return group(`translate(${x} ${y})`,b);
}
function mahjongFace(x,y,kind,n,angle=0){let b=rect(3,7,55,73,'#9cac94',5,'#76856e',1.2)+rect(0,0,55,70,paper,5,'#7d8975',1.3)+rect(4,4,47,61,'none',3,'#d1d4bd',.8);b+=group('translate(0 7) scale(.98 1.22)',mahjongMark(kind,n));return group(`translate(${x} ${y}) rotate(${angle} 27 35)`,b);}
function mahjong() {
  let b=ellipse(321,313,253,26,'#768b7a','none',0,'opacity=".10"');
  b+=shape('M66 94 442 40 587 273 191 347Z','#c3d1bf',1.2,'#9bac93');
  b+=line('M75 98 437 47 576 270 192 336Z','#edf0dc',1,'stroke-dasharray="4 5"');
  // Three interlocking tiers, painted from the back toward the viewer.
  for(let r=0;r<5;r++)for(let c=0;c<6;c++){
    if((r===0||r===4)&&(c===0||c===5))continue;
    b+=mahjongIso(176+c*58-r*18,76+c*8+r*36,(c+r)%4,1+(c*2+r)%4);
  }
  for(let r=1;r<4;r++)for(let c=1;c<5;c++)b+=mahjongIso(176+c*58-r*18,62+c*8+r*36,(c+2*r)%4,1+(c+r)%4);
  for(let r=1;r<3;r++)for(let c=2;c<4;c++)b+=mahjongIso(176+c*58-r*18,48+c*8+r*36,(c+r+1)%4,1+(c+r)%4);
  b+=mahjongFace(457,279,0,3,-9)+mahjongFace(522,270,0,3,8);
  b+=line('M454 364q61 7 127-8m-111 14 55-1','#9eae98',1.2);
  b+=line('M89 130q-24 28-23 61m-4-10 4 10 8-9','#a1b297',1.3);
  b+=group('translate(70 297) rotate(-18)',shape('M0 0q13-11 27 0-13 6-27 0Z','#9bb29a',.9,'#779477')+line('M-8 4q21-7 42-2','#819780',1.2));
  write('mahjong-solitaire',base('Layered ivory mahjong tiles and a matching pair','#e5e8da',b));
}
function xqPiece(x,y,label,r,black=false) {
  const c=black?'#55685e':'#aa6d58';
  let b=ellipse(x+1,y+5,r,r*.92,'#b29b78','#8e8065',1.1)+ellipse(x,y,r,r*.92,'#e9d9b6','#8e8065',1.2);
  b+=ellipse(x,y-1,r-3,(r-3)*.92,'none',c,.9)+ellipse(x-1,y-1,r-5,(r-5)*.92,'none','#e8dfc5',.6);
  b+=text(x,y+r*.34,label,r*1.2,c,'text-anchor="middle" font-weight="600"');
  b+=line(`m${x-r*.6} ${y+r*.77} ${r*.5} ${r*.08}m${r*.1} 0 ${r*.35}-.5`,'#988664',.7);
  return b;
}
function xiangqi() {
  let b=ellipse(293,350,224,15,'#8f8e73','none',0,'opacity=".10"');
  let t=shape('M81 40 476 42 477 341 81 343Z','#bba780',1.5,'#8f866b')+shape('M78 35 471 37 470 334 79 335Z','#e5d6b3',1.5,'#9b8d70');
  t+=shape('M78 35 471 37 470 334 79 335Z','url(#wood)',0,'none');
  t+=shape('m92 49 364 2v269l-363 1Z','none',1.5,'#9a8d6c');
  const x0=108,y0=60,dx=42,dy=29;
  for(let r=0;r<10;r++)t+=line(`M${x0} ${y0+r*dy}h${dx*8}`,'#8c876c',1);
  for(let c=0;c<9;c++)t+=line(`M${x0+c*dx} ${y0}v${dy*4}m0 ${dy}v${dy*4}`,'#8c876c',1);
  t+=line(`M${x0} ${y0+dy*4}v${dy}M${x0+8*dx} ${y0+dy*4}v${dy}`,'#8c876c',1);
  t+=line('M234 60 318 118M318 60 234 118M234 263 318 321M318 263 234 321','#8c876c',1);
  t+=line('M123 189q50-6 89 0m87 2q69 6 122-2M141 194q36-4 54-1m129 3q47 3 70-2','#a9b8a2',1.8);
  for(const [c,r] of [[1,2],[7,2],[0,3],[2,3],[4,3],[6,3],[8,3],[1,7],[7,7],[0,6],[2,6],[4,6],[6,6],[8,6]]) {
    const x=x0+c*dx,y=y0+r*dy;
    if(c>0)t+=line(`m${x-4} ${y-9}v5h-5m0 8h5v5`,'#8d876b',.9);
    if(c<8)t+=line(`m${x+4} ${y-9}v5h5m0 8h-5v5`,'#8d876b',.9);
  }
  const pieces=[[0,0,'車',1],[2,0,'象',1],[4,0,'將',1],[5,1,'士',1],[7,2,'炮',1],[1,3,'馬',1],[0,3,'卒',1],[4,3,'卒',1],[8,3,'卒',1],[2,5,'兵',0],[6,5,'兵',0],[1,7,'炮',0],[7,7,'馬',0],[0,9,'車',0],[3,9,'仕',0],[4,9,'帥',0],[6,9,'相',0],[8,9,'車',0]];
  for(const [c,r,label,dark]of pieces)t+=xqPiece(x0+c*dx,y0+r*dy,label,16,!!dark);
  b+=group('rotate(-3 279 189)',t);
  b+=ellipse(550,116,43,14,'#8b9988','none',0,'opacity=".12"');
  b+=shape('M516 84q-4 42 34 46 37-4 34-46Z','#c8d6ca',1.4,'#819385');
  b+=ellipse(550,83,35,16,'#e1e7d6','#8c9d8c',1.3)+ellipse(550,84,28,11,'#b4c2a0','#9aa98b',.8);
  b+=line('m533 109 24 5m-17-9 23 4M585 86q27-2 15 22-7 7-19 4','#8fa08e',1.4);
  b+=line('M544 57q-10-10 1-19m12 18q-7-8 1-15','#b4bfb0',1.3);
  b+=xqPiece(536,266,'馬',31,false)+xqPiece(584,308,'車',28,true);
  b+=line('m496 333 22-2m35 18 48-1m-56-15 15 1','#b6b69d',1.1);
  write('xiangqi',base('Chinese chess board with river and carved pieces','#ece9d9',b));
}
function boardPoint(c,r,a=[110,145],u=[38,-8],v=[20,23]) { return [a[0]+c*u[0]+r*v[0],a[1]+c*u[1]+r*v[1]]; }
const poly = points => points.map((p,i)=>(i?'L':'M')+p.join(' ')).join(' ')+'Z';
function chessPiece(type,x,y,scale=1,dark=false) {
  const fill=dark?'#728685':'#eee6cd', edge=dark?'#4f6867':'#8e8b70', shade=dark?'#516b6c':'#c5bea3', light=dark?'#a6b8ae':'#fff9e7';
  let b=ellipse(0,3,28,8,'#5d735e','none',0,'opacity=".13"');
  if(type==='knight') {
    b+=shape('M-22-10q-1-24 8-41l-5-8-16-2 1-13 14-15 9-21 9 10 13-5 1 15q21 22 17 46L23-10Z',fill,1.7,edge);
    b+=shape('M8-91q19 29 8 61l-3 19h10l7-35q4-25-17-46Z',shade,0,'none');
    b+=line('m-18-70 9-2m-21 9 9 1M-5-98l-1 9M8-88q14 24 7 42M-10-50q-8 13-6 26',edge,1.3);
    b+=ellipse(-9,-82,2.1,2.1,edge,'none',0);
    b+=line('m11-76 7-3m-3 11 7-2m-5 11 6-1m-6 12 5-1',light,1.1);
  } else if(type==='king') {
    b+=shape('M-22-11q15-29 11-49l-8-10h38l-8 10q-4 20 11 49Z',fill,1.6,edge);
    b+=shape('M3-61q-1 30 12 50h7Q7-41 11-60Z',shade,0,'none');
    b+=shape('m-19-72-5-21 13 7 11-11 11 11 13-7-5 21Z',fill,1.6,edge);
    b+=rect(-3,-121,6,25,fill,1,edge,1.2)+rect(-10,-115,20,6,fill,1,edge,1.2);
    b+=ellipse(0,-68,21,5,fill,edge,1.2);
    b+=line('M-8-56q-1 22-7 33M-18-87l3 10m14-14v14m16-10-3 10',light,1.1);
  } else if(type==='rook') {
    b+=shape('M-21-11-13-58-23-65v-26h12v10h8v-10H8v10h8v-10h12v26l-13 7 8 47Z',fill,1.5,edge);
    b+=shape('m9-58 6 0 8 47H10Z',shade,0,'none');
    b+=line('M-20-69h43M-11-54h23m-25 6 3 26',edge,1.2);
  } else if(type==='bishop') {
    b+=shape('M-20-10q14-29 10-46l-10-8Q-24-82 0-105q24 23 20 41l-10 8q-4 17 10 46Z',fill,1.4,edge);
    b+=line('m10-89-15 19M-15-56h30M-6-50q0 21-6 29',edge,1.4);
  } else {
    b+=shape('M-18-10q15-24 9-42h18q-6 18 9 42Z',fill,1.5,edge);
    b+=ellipse(0,-64,17,17,fill,edge,1.5)+ellipse(0,-46,15,4,fill,edge,1.1);
    b+=line('M-7-72q-8 8-2 15M-6-36l-5 15',light,1.2);
  }
  b+=shape('m-23-15 46 0 6 11-58 0Z',fill,1.5,edge)+ellipse(0,-3,29,6,fill,edge,1.4)+line('M-23-8q23 5 46 0',light,1.1);
  return group(`translate(${x} ${y}) scale(${scale})`,b);
}
function chess() {
  const a=[106,146],u=[39,-8.4],v=[18.2,23.2], p=(c,r)=>boardPoint(c,r,a,u,v);
  let b=ellipse(350,344,238,14,'#7f8d7c','none',0,'opacity=".12"');
  const corners=[p(-.3,-.3),p(8.3,-.3),p(8.3,8.3),p(-.3,8.3)];
  b+=shape(poly(corners.map(([x,y])=>[x,y+13])),'#9d9273',1.6,'#7b7c66');
  b+=shape(poly(corners),'#c7bb99',1.6,'#7b7c66');
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const q=poly([p(c,r),p(c+1,r),p(c+1,r+1),p(c,r+1)]),dark=(c+r)%2;
    b+=shape(q,dark?'#a4b299':'#e9e4cd',.7,'#a1a48a');
    if(dark)b+=shape(q,'url(#hatch)',0,'none');
  }
  b+=line(poly([p(0,0),p(8,0),p(8,8),p(0,8)]),'#7e876d',1.3);
  b+=line(`M${p(-.2,8.3).join(' ')} ${p(8.3,8.3).join(' ')}`,'#d8cfb3',1.1);
  const pieces=[['pawn',6,1,.53,true],['king',4.5,2.4,.94,true],['bishop',1,3.5,.68,true],['pawn',6.5,4.2,.65,false],['knight',2.8,5.5,1.02,false],['rook',5.6,7,.77,false]];
  pieces.sort((a,b)=>p(a[1],a[2])[1]-p(b[1],b[2])[1]);
  for(const [t,c,r,s,d]of pieces){const [x,y]=p(c,r);b+=chessPiece(t,x,y,s,d);}
  b+=chessPiece('pawn',92,307,.65,true);
  b+=line('m70 323 44 1m-34 7 56-1M491 63l28 8m-21-1 21 5','#a8b2a1',1.2);
  b+=group('translate(75 62) rotate(-9)',rect(0,0,78,41,'#e6dfc7',3,'#a6a68c',1)+line('M9 9h36m-36 8h58m-58 8h31m-31 8h49','#b7b69c',1)+line('m61 25 5 4 7-12','#8f9f87',1.2));
  write('chess',base('A carved knight and king on a folding chessboard','#e5e8dc',b));
}
function checker(x,y,r,dark=false,crown=false,stack=1) {
  const fill=dark?'#748d8d':'#bd8b70',edge=dark?'#536d70':'#966d58',hi=dark?'#aabbb4':'#dfb99a';
  let b=ellipse(x+2,y+stack*4+2,r+2,r*.55,'#7c896e','none',0,'opacity=".12"');
  for(let i=0;i<stack;i++){
    const sy=y-i*5;
    b+=ellipse(x,sy+4,r,r*.57,edge,edge,1)+ellipse(x,sy,r,r*.57,fill,edge,1.15)+ellipse(x,sy,r-3,(r-3)*.57,'none',hi,.8);
    b+=line(`m${x-r*.7} ${sy+4} ${r*.4} 2m${r*.1} 0 ${r*.7} 0`,hi,.7);
  }
  if(crown)b+=shape(`M${x-r*.42} ${y-(stack-1)*5+2}l-${r*.1}-${r*.4} ${r*.3} ${r*.16} ${r*.22}-${r*.3} ${r*.22} ${r*.3} ${r*.3}-${r*.16}-${r*.1} ${r*.4}Z`,'none',1.2,hi);
  return b;
}
function checkers() {
  const a=[119,71],u=[44.2,3.4],v=[8.1,28],p=(c,r)=>boardPoint(c,r,a,u,v);
  let b=ellipse(337,349,240,17,'#9c987c','none',0,'opacity=".12"');
  const q=[p(-.3,-.35),p(8.35,-.35),p(8.35,8.35),p(-.3,8.35)];
  b+=shape(poly(q.map(([x,y])=>[x,y+12])),'#b09d79',1.4,'#8f866b')+shape(poly(q),'#cfbe98',1.5,'#8f866b');
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const cell=poly([p(c,r),p(c+1,r),p(c+1,r+1),p(c,r+1)]);
    b+=shape(cell,(c+r)%2?'#a9b9a5':'#ece6cb',.6,'#aab09a');
    if((c+r)%2)b+=shape(cell,'url(#hatch)',0,'none');
  }
  b+=line(poly([p(0,0),p(8,0),p(8,8),p(0,8)]),'#839278',1.3);
  const pieces=[[1,0,1],[3,0,1],[5,0,1],[7,0,1],[0,1,1],[4,1,1],[6,1,1],[3,2,1],[5,2,1],[2,3,1],[5,4,0],[0,5,0],[6,5,0],[1,6,0],[3,6,0],[5,6,0],[2,7,0],[4,7,0],[6,7,0]];
  for(const [c,r,dark]of pieces){const [x,y]=p(c+.5,r+.5);b+=checker(x,y,16,!!dark,false,1);}
  const k=p(7.5,4.5);b+=checker(k[0],k[1],16,false,true,2);
  b+=checker(83,297,26,true,true,4)+checker(123,332,23,false,false,2);
  b+=checker(579,217,27,false,true,2);
  b+=line('M553 264q29-6 38-28m-10 5 10-5 0 10','#aaab8c',1.2,'stroke-dasharray="4 5"');
  b+=line('M63 327q16 7 28 6m465 24 35-3m-29 9 15-1','#adaf95',1.2);
  write('checkers',base('Crowned draughts pieces on a paper and wood board','#ece5d6',b));
}
function die(x,y,n,angle=0,colour='#f5edda',size=29) {
  let b=shape(`M0 3 ${size} 3 ${size+5} 10 ${size+5} ${size+6} 5 ${size+7} 0 ${size}Z`,'#b8b79b',1.1,'#8a8b75')+rect(0,0,size,size,colour,5,'#92947d',1.1);
  const dots={1:[[.5,.5]],2:[[.27,.27],[.73,.73]],3:[[.27,.27],[.5,.5],[.73,.73]],4:[[.27,.27],[.73,.27],[.27,.73],[.73,.73]],5:[[.27,.27],[.73,.27],[.5,.5],[.27,.73],[.73,.73]],6:[[.27,.25],[.73,.25],[.27,.5],[.73,.5],[.27,.75],[.73,.75]]};
  for(const [dx,dy]of dots[n])b+=ellipse(dx*size,dy*size,2.2,2.2,'#64796b','none',0);
  b+=line(`M4 ${size-4}h${size-8}`,'#e5dec6',.7);
  return group(`translate(${x} ${y}) rotate(${angle} ${size/2} ${size/2})`,b);
}
function backgammon() {
  let b=ellipse(328,351,276,17,'#929a7e','none',0,'opacity=".12"');
  let t=shape('M61 59 593 59 594 344 61 344Z','#b8a27d',1.6,'#8e8168')+rect(59,48,533,283,'#d8c5a0',7,'#94856a',1.6);
  t+=rect(59,48,533,283,'url(#wood)',7,'none',0);
  t+=rect(77,65,241,248,'#e9ddbf',2,'#ae9a78',1.4)+rect(335,65,240,248,'#e9ddbf',2,'#ae9a78',1.4);
  for(const off of [87,345])for(let j=0;j<6;j++){
    const x=off+j*36, colour=j%2?'#a5b59d':'#bb896e';
    t+=shape(`M${x} 77h28l-14 106Z`,colour,.85,'#a09373')+shape(`M${x} 302h28l-14-106Z`,j%2?'#bb896e':'#a5b59d',.85,'#a09373');
    t+=line(`M${x+5} 83l9 76m-8 135 8-77`,'#e0d5b4',.75,'opacity=".55"');
  }
  t+=rect(320,52,13,276,'#bdab86',2,'#9e8f70',.9)+line('M326 61v259','#e0cfad',1);
  // Recognisable opposing stacks, with thirty counters across the board.
  const stacks=[[101,91,2,0,1],[281,91,5,1,1],[359,91,3,1,1],[539,91,5,0,1],[101,288,5,1,-1],[281,288,3,0,-1],[359,288,5,0,-1],[539,288,2,1,-1]];
  for(const [x,y,n,dark,dir]of stacks)for(let i=0;i<n;i++)t+=checker(x,y+dir*i*21,13.8,!!dark,false,1);
  t+=die(214,184,5,-10)+die(384,176,3,12);
  t+=rect(319,69,16,14,'#c6c9b0',2,'#8d967e',.9)+rect(319,292,16,14,'#c6c9b0',2,'#8d967e',.9);
  t+=line('M324 73v6m6-6v6m-6 217v6m6-6v6','#8e967c',.8);
  t+=shape('m174 330 33 0 0 13-33 0Z','#c5c6ac',.9,'#8f957b')+shape('m444 330 33 0 0 13-33 0Z','#c5c6ac',.9,'#8f957b');
  t+=line('m185 334 11 0m259 0h11','#8f957b',1.1);
  b+=group('rotate(-3 330 196)',t);
  b+=group('translate(586 326) rotate(8)',shape('M0 0 26-6 40 6 13 12Z','#f5e9cb',1.2,'#969479')+shape('M0 0 13 12v28L0 28Z','#d2c6a8',1.1,'#969479')+shape('M13 12 40 6v28l-27 6Z','#e5dabc',1.1,'#969479')+text(25,31,'2',18,'#7c866e','text-anchor="middle"'));
  b+=line('M76 369h68m-49-6 23 1','#aeb599',1.1);
  write('backgammon',base('An open backgammon case with counters and dice','#e8e8d7',b));
}
function seed(x,y,kind=0,angle=0,scale=1) {
  const cs=[['#b58a6b','#947155'],['#829d98','#627e79'],['#d2bc82','#aa9463'],['#a4b392','#7d926e'],['#b7a0a0','#927b7f']];const[c,edge]=cs[kind%cs.length];
  return group(`translate(${x} ${y}) rotate(${angle}) scale(${scale})`,ellipse(1,2,5.2,4.2,'#8b8469','none',0,'opacity=".13"')+shape('M-5-1q0-5 5-5 6 1 5 6Q3 6-2 5q-4-2-3-6Z',c,.8,edge)+line('M-2-3q3-1 4 1','#ece2c3',.7,'opacity=".7"'));
}
function mancala() {
  let b=ellipse(334,322,276,27,'#91886c','none',0,'opacity=".11"');
  let t=rect(49,105,560,218,'#aa8b62',82,'#8b765a',1.6)+rect(48,92,560,218,'#cfb58a',82,'#947e5f',1.5);
  t+=rect(48,92,560,218,'url(#wood)',82,'none',0)+rect(57,101,542,200,'none',73,'#ead7ad',1.4);
  t+=line('M117 103q190-8 416 0M121 299q212 8 412-1M65 244q1 25 22 37m474 0q20-12 25-36','#ab8d64',1.1);
  for(const [x,y,rx,ry]of [[94,201,25,67],[562,201,25,67]]){
    t+=ellipse(x,y,rx,ry,'#aa906c','#907957',1.2)+ellipse(x+1,y+4,rx-4,ry-7,'#b7a17b','#c4b187',1)+line(`M${x-15} ${y-45}q-12 35-4 67`,'#826e51',1.3,'opacity=".6"');
  }
  for(let r=0;r<2;r++)for(let c=0;c<6;c++){
    const x=163+c*65,y=157+r*87;
    t+=ellipse(x,y,26,30,'#a88d64','#917958',1.2)+ellipse(x+1,y+4,22,24,'#bfa77d','#ceb88c',1);
    t+=line(`M${x-17} ${y-17}q-7 9-5 22`,'#8b7351',1.3,'opacity=".6"');
    const count=[4,5,3,6,2,5,3,4,7,2,5,4][r*6+c];
    const coords=[[-9,-6],[8,-6],[-7,9],[9,9],[1,-17],[-13,18],[13,20]];
    for(let n=0;n<count;n++){const [dx,dy]=coords[n];t+=seed(x+dx,y+dy,(n+c+r)%5,n*43+c*13,.9);}
  }
  const storeCoords=[[-8,-40],[7,-32],[-9,-23],[8,-14],[-7,-6],[8,4],[-10,13],[4,20],[-6,32],[8,41],[-1,49]];
  for(const x of [94,562])for(let i=0;i<storeCoords.length;i++){const[dx,dy]=storeCoords[i];t+=seed(x+dx,201+dy,(i+Math.round(x))%5,i*37,1.02);}
  b+=group('rotate(-8 330 201)',t);
  b+=group('translate(516 43) rotate(8)',shape('M9 18q-19 22-9 47 15 14 49 2 12-26-8-49Z','#c8c2a3',1.4,'#91957c')+shape('M8 13q16-9 32 0l-3 14-26 1Z','#ddd7bb',1,'#92947a')+ellipse(24,15,15,6,'#9e9e7d','#8b9075',1)+line('M5 41q11 3 17-1m14 3 9 7M16 29l-8 25m24-27 7 32M10 24q19 6 34-2m-30-1-11 9m35-6 14 10','#989a7d',1.1)+seed(19,13,2,-23,.8)+seed(30,14,1,15,.8));
  b+=seed(485,348,1,36,1.4)+seed(510,355,0,-11,1.25)+seed(538,340,2,20,1.3)+seed(554,359,3,-28,1.15);
  b+=line('M76 340q21-15 50-9m-33 7q-11-15-20-11 1 10 20 11m16-4q-6-20-17-15 0 11 17 15m3-4q16-14 22-7-4 9-22 7','#9eac8c',1.2);
  b+=line('m460 371 70-1m-47-5 20 1','#b1ac8f',1.1);
  write('mancala',base('A carved twelve-pit mancala board filled with seeds','#ece5d3',b));
}
klondike(); freecell(); mahjong(); xiangqi(); chess(); checkers(); backgammon(); mancala();
