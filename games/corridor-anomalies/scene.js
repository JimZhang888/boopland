(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CorridorScene = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  'use strict';
  const ink = '#566054';
  const path = (d, fill = 'none', extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const rect = (x,y,w,h,fill,extra='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${fill}" ${extra}/>`;
  const circle = (x,y,r,fill,extra='') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
  const group = (x,y,inner,extra='') => `<g transform="translate(${x} ${y})" ${extra}>${inner}</g>`;
  function leaf(x,y,angle=0,color='#9caf8c') {
    return `<g transform="translate(${x} ${y}) rotate(${angle})">${path('M0 0Q-23-24 0-40Q23-22 0 0',color)}${path('M0 0V-31','none','stroke-width="1"')}</g>`;
  }
  function pot(x,y,w=40) {
    return group(x,y,path(`M${-w/2} 0h${w}l-6 35h${-w+12}Z`,'#c9a78b')+rect(-w/2-3,-5,w+6,9,'#ddbea0')+path(`M${-w/2+8} 9l3 19m7-17 2 17`,'none','stroke="#a8836d" stroke-width="1"'));
  }
  function fish(x,y,scale=1,bone=false) {
    let s=bone ? path('M-37 0H31M-26-13l10 13-10 13m15-18 8 5-8 13m15-26 7 13-7 13m17-26 8 13-8 13','none','stroke-width="4"')+path('M28 0l17-17v34Z','#e3ddd0')+circle(-32,-2,12,'#eee9da')+circle(-35,-5,2,ink) : path('M-43 0Q-8-35 26 0Q-6 32-43 0M26 0l22-21v42Z','#c8a276')+circle(-27,-5,3,ink)+path('M-8-13q-10 12 0 26m8-12 12 1','none','stroke-width="1.4"');
    return `<g transform="translate(${x} ${y}) scale(${scale})">${s}</g>`;
  }
  function clock(x,y,left) {
    return group(x,y,circle(0,0,39,'#d0bd97')+circle(0,0,33,'#faf6e8')+Array.from({length:12},(_,i)=>`<path d="M0-27v4" transform="rotate(${i*30})"/>`).join('')+path(`M0-22V0H${left?-21:21}`,'none','stroke-width="4"')+circle(0,0,3,ink));
  }
  function post(s) {
    let out=clock(254,96,s.clockLeft);
    out+=group(54,190,rect(0,0,130,131,'#c7d2c3')+Array.from({length:s.missingSlot?5:6},(_,i)=>{
      const x=10+(i%2)*61,y=12+Math.floor(i/2)*41;
      return rect(x,y,49,31,'#e9e4d1')+path(`M${x+7} ${y+12}h35`,'none','stroke-width="4"')+circle(x+24,y+24,2,'#a9b69e');
    }).join('')+path('M-4 136h138M5 4h116','none','stroke-width="1"'));
    const bird=path('M-52 0Q-30-7-18-20L2-11Q24-35 54-36Q38-6 9 4L2 24-10 7-38 17-23 0Z','#708979')+circle(1,-8,2,'#f8f2de')+path('M-11-8q20-7 33-15','none','stroke="#b7c6af"');
    out+=group(738,141,rect(-87,-62,174,124,'#d8c5a7')+rect(-78,-53,156,106,'#eae9d9')+`<g transform="rotate(${s.invertedBird?180:0})">${bird}</g>`+path('M-69 39q46-7 136-2','none','stroke="#b3bca7"'));
    out+=group(240,392,path('M-57 14q54-21 110 0l-16 9h-79Z','#cbc7b6','stroke="none"')+`<g transform="translate(0 ${s.floatingParcel?-43:0})">`+path('M-46-50 5-66 52-48 1-30Z','#e0caa5')+path('M-46-50 1-30v47l-47-17Z','#cfb087')+path('M1-30 51-48v48L1 17Z','#b99b78')+path('M-27-56 19-39v50m-65-42 47 17 50-17','none','stroke="#786c53"')+rect(-23,-24,15,13,'#f3e6c6','transform="skewY(18)"')+'</g>');
    out+=group(765,366,path('M-36 40q41-11 71 2l-6 9h-57Z','#c6c6b6','stroke="none"')+path('M-28-1h56l-6 45h-44Z','#b1c0b3')+path('M-18 8v26m15-26v30m14-30v30','none','stroke-width="1"')+path('M0 9v-86q0-15 13-12q10 5 2 15','none','stroke-width="5"')+path('M-32-35Q-30-83 0-93Q27-81 32-35Q16-43 0-35Q-17-43-32-35Z',s.stripedUmbrella?'#b78070':'#95ad9c')+(s.stripedUmbrella?path('M-28-48h56m-51-14h46m-35-14h25','none','stroke="#f7e7ca" stroke-width="6"'):path('M0-90v53m0-52q-20 21-20 50m20-50q20 21 20 50','none','stroke-width="1"')));
    out+=group(113,376,rect(-34,-41,68,76,'#95ac99')+rect(-29,-37,58,12,'#7d9582')+path('M-34 4h68m-28 12h-12','none','stroke-width="3"')+(s.openBox?path('M-31-20h62V1h-62Z','#525d51')+path('M-31 1l-21 23h64L31 1Z','#aabca6'):path('M-21-17h42','none','stroke-width="6"'))+path('M-20 36v23m40-23v23','none','stroke-width="5"'));
    if(s.ceilingTracks) out+=group(442,61,[-34,0,34].map((x,i)=>`<g transform="translate(${x} ${i%2?10:-4}) rotate(-24)">${path('M-6-12q14-4 13 12l-2 12H-7Z','#727b6a')}${circle(-1,17,6,'#727b6a')}</g>`).join(''));
    out+=path('M475 250v22','none','stroke-width="5"');
    if(s.doubleHandle) out+=path('M423 250v22','none','stroke-width="5"');
    out+=group(603,248,rect(-18,-28,36,52,'#e7d9b8')+path('M-10-15h20m-20 9h20m-20 9h12','none','stroke="#9aa18d"'));
    return out;
  }
  function glass(s) {
    let out=group(449,213,rect(-41,-46,82,105,'#adc5bb')+path('M-40 8q27-25 42 0l18-12 20 28v34h-80Z','#8ea891')+ (s.nightWindow?path('M15-36Q-5-19 17-9Q-17-6-13-27Q-8-39 15-36Z','#f8e9b1')+circle(27,-25,2,'#f8e9b1'):circle(0,-23,16,'#e0c17f'))+path('M0-46V59m-40-2h80','none','stroke-width="4"'));
    out+=group(127,290,path('M0 41V-35','none','stroke-width="4"')+leaf(0,9,-60)+leaf(1,28,60)+Array.from({length:10},(_,i)=>`<ellipse cx="0" cy="-53" rx="13" ry="26" fill="#d6bd72" transform="rotate(${i*36} 0 -22)"/>`).join('')+circle(0,-22,24,'#a18b61')+(s.eyeFlower?path('M-20-22q20-22 40 0q-20 22-40 0Z','#f9f4de')+circle(0,-22,9,'#5e766a'):Array.from({length:9},(_,i)=>circle((i%3-1)*10,-32+Math.floor(i/3)*10,2,'#6e654d')).join('')))+pot(127,333,64);
    out+=group(252,122,path('M-6-35q-31 43-3 85q26 38-9 70','none','stroke-width="5" stroke="#8c9470"')+(s.dryVine?path('M-10-7l-20-7m20 33 24-9m-21 27-24-7m31 28 23-4m-21 28-24-5','none','stroke-width="3" stroke="#a9906e"'):leaf(-12,-7,-75)+leaf(-8,18,70)+leaf(-11,47,-80)+leaf(1,70,65)+leaf(-2,98,-70)));
    const hanging=pot(0,10,65)+path('M-26 4-9-50m35 54L9-50M-9-50h18','none','stroke="#9b9578"')+leaf(0,6,-45)+leaf(0,6,35)+leaf(0,9,85);
    out+=group(707,97,path('M0-88v31','none','stroke-width="2"')+`<g transform="rotate(${s.invertedPot?180:0} 0 0)">${hanging}</g>`);
    const watering=group(770,403,path('M-35-25q-25-10-25 15q0 16 24 14','none','stroke-width="7"')+path('M-33-29h57l-3 57h-50Z','#9bb9b7')+path('M21-18 52-42l10 8-38 45Z','#9bb9b7')+path('M51-43l17 3-6 11-14-7Z','#becdc1')+path('M-34-32h59v9h-59Z','#b8ccbe')+(s.doubleSpout?path('M-32-19-63-43l-10 9 40 46Z','#9bb9b7')+path('M-63-44l-17 3 6 11 14-7Z','#becdc1'):'')+path('M-21-16v32m8-33v33','none','stroke="#c9d8c6"'));
    out+=group(450,431,path('M-84-3Q-58-42 6-32Q81-42 93-2Q61 36-6 26Q-77 36-84-3Z','#a7c4ba')+path('M-65 0q22-8 39-3m18 15h43m9-22h24','none','stroke="#dbe5d4"')+path('M-37-15q-24-11-31 4q10 18 31 4l-14-5Z','#8caa81')+(s.pondFish?fish(30,-3,.62):''));
    out+=group(237,363,(s.mushroomCactus?path('M-12 1v-40h24V1Z','#e8ddbf')+path('M-37-39q9-52 39-45q31 4 35 45Z','#b48978')+circle(-18,-49,5,'#eee5cd')+circle(14,-65,6,'#eee5cd'):path('M-14 1v-60q1-27 23-19q11 4 10 19V1M-14-24q-25 5-28-14v-22q5-14 16-4v23h12M19-36h15v-22q8-13 17 0v29q-2 14-32 11','#8da98d')+path('M-3-67V-7m10-58V-7','none','stroke="#d0d8b9"')))+pot(237,367,60);
    out+=group(646,343,path('M-66 36q63-12 138 3l-19 9h-109Z','#c6ccb9','stroke="none"')+`<g transform="translate(0 ${s.floatingBench?-43:0})">`+path('M-57-7 38-24 75-1-23 18Z','#c9b996')+path('M-57-7v10l34 22 98-18V-1M-45 13v33m33-22v32m73-44v24','none','stroke-width="5"')+path('M-39-4 41-17m-26 6 36 21','none','stroke="#9c9074"')+'</g>');
    out+=path('M18 82Q123 120 194 55m583 172q49 0 110 49','none','stroke="#a7b59a" stroke-width="3"');
    return out+watering;
  }
  function tide(s) {
    let out=group(150,250,rect(-89,-65,180,135,'#c2cfbf')+rect(-80,-56,162,112,'#b5ced0')+path('M-77 41q31-15 57-2q48-16 99 0v15h-158Z','#d6c7a4')+path('M-63 44q17-32-4-53m13 49q27-34 7-56M53 43q-20-26 0-42','none','stroke="#829e8d" stroke-width="4"')+fish(0,-7,1,s.boneFish)+circle(63,-35,6,'none','stroke="#eaf0dd"')+circle(53,-46,3,'none','stroke="#eaf0dd"')+path('M-77-57h157m-157 6h157','none','stroke-width="4"')+path('M-80 70v26m162-26v26','none','stroke-width="5"'));
    if(s.strayBubbles) out+=group(239,339,circle(0,0,15,'#cee0d9')+circle(23,27,11,'#cee0d9')+circle(5,49,7,'#cee0d9')+path('M-7-5q5-5 9-2m16 28 4-2','none','stroke="#fbf4dd" stroke-width="3"'));
    out+=group(266,150,rect(-37,-52,74,111,'#e3d2b1')+`<g transform="rotate(${s.invertedAnchor?180:0})">`+circle(0,-33,8,'none','stroke-width="5"')+path('M0-24v66m-24-48h48m-49 27q0 25 25 23q25 0 25-23m-32 29 7-7 7 7M-25 14l-7 15m57-15 7 15','none','stroke="#72898b" stroke-width="6"')+'</g>');
    out+=group(723,166,circle(0,0,72,'#c8b78d')+circle(0,0,60,'#c1d6d0')+Array.from({length:8},(_,i)=>circle(Math.cos(i*Math.PI/4)*66,Math.sin(i*Math.PI/4)*66,2.5,'#756f5d')).join('')+`<g transform="rotate(${s.invertedWave?180:0})">`+circle(20,-28,13,'#e8ce92')+path('M-56 7q17-15 32-1t31 0t31 0t19 0q-8 53-58 52q-48 1-55-51Z','#8caeb7')+path('M-45 22q17-12 32 0t31 0t27 0m-69 17q12-7 23 0t26 0','none','stroke="#d0e0d7" stroke-width="2"')+'</g>');
    out+=group(439,125,circle(0,0,32,'#e9dfc5')+path('M0-26v52M-26 0h52M-18-18l36 36M-18 18l36-36','none','stroke="#a7af99"')+`<g transform="rotate(${s.southCompass?180:0})">`+path('M0-23 9 7 0 0-9 7Z','#a66f60')+path('M0 15 6-5 0 0-6-5Z','#8fa5a1')+'</g>'+circle(0,0,3,ink));
    out+=group(730,376,path('M-50 25q41-11 98 2l-12 9h-67Z','#c6c8b6','stroke="none"')+`<g transform="scale(${s.giantShell?1.8:1})">`+path('M-34 17Q-61-22-35-33Q-22-49-8-39Q4-53 19-38Q49-42 47-19Q64 2 27 22L2 29Z','#dec2a7')+path('M2 24-31-25M2 24-7-34M2 24 19-33M2 24 40-16M2 24-33 3','none','stroke="#b1967d" stroke-width="1.5"')+'</g>');
    out+=group(596,352,path('M-38-1q-31-39 5-47q39-9 48 29q12 36-19 44q-40 10-50-14q-9-19 11-23q20-5 31 13q15 27 42 21','none','stroke="#b2a17f" stroke-width="10"')+path('M-38-1q-31-39 5-47q39-9 48 29q12 36-19 44q-40 10-50-14','none','stroke="#7d7964" stroke-width="1.4" stroke-dasharray="3 7"')+(s.snakeRope?path('M18 16q14-10 32 3l13 8-15 14q-27 3-28-15Z','#9da880')+circle(44,24,3,ink)+path('M60 29h15l7-5m-7 5 7 5','none','stroke="#a4695b" stroke-width="2.5"') : path('M30 23l12-7m-12 7 14 2m-14-2 8 7','none','stroke="#b2a17f" stroke-width="3"')));
    if(s.floorPuddle)out+=path('M348 426q18-22 72-13q39-18 88 4q61 7 27 31q-48 20-104 2q-100 8-83-24Z','#a7c4c6')+path('M373 430h49m47 9h38','none','stroke="#edf1dc" stroke-width="3"');
    out+=group(346,250,rect(-17,-22,34,43,'#e5d6b5')+path('M-8 6q8-28 16 0m-16 0h16','none','stroke="#919f93"'));
    return out;
  }
  function paper(s) {
    let out=group(161,282, path('M-85 35 15 18 91 38-12 63Z','#cfb591')+path('M-82 39v42m74-22v40m95-57v40','none','stroke-width="6"')+(s.paperSnail?path('M-49 1h78l14-24 13 6-7 30-41 9h-50Z','#c4b69b')+circle(-7,-14,28,'#d4bd9b')+path('M-5-12q-20-17-20 4q3 18 23 6q16-16-6-28M47-18l-2-19m8 17 10-17','none','stroke-width="2"')+circle(44,-37,3,ink)+circle(63,-37,3,ink):path('M-58-25 6 3-15-47 32-20 53-42 42-7 11 21-36 8Z','#d0b6a4')+path('M6 3 32-20 11 21M6 3-36 8','none','stroke-width="1.5"')));
    out+=group(260,271,rect(-23,24,46,64,'#cec6ae')+path('M-15 31v47m11-47v47m11-47v47m11-47v47','none','stroke="#a99e83" stroke-width="1"')+rect(-29,82,58,8,'#bdb69e')+rect(-27,13,54,13,'#c7bfa9')+path('M-16 12v-12q-19-16-16-40q3-30 30-29q27 1 30 25q2 29-17 43v13Z','#e4dcc7')+path('M-29-35q17-17 55-10M-3-38l-4 21h10m-16 12h22','none','stroke="#aa9e84"')+(s.watchingBust?path('M-23-32q8-10 16 0q-8 10-16 0m19-20q8-10 16 0q-8 10-16 0m9 20q8-10 16 0q-8 10-16 0','#fdf4d9')+circle(-15,-32,3,ink)+circle(4,-52,3,ink)+circle(13,-32,3,ink):''));
    out+=group(739,163,`<g transform="rotate(${s.tiltedArt?23:0})">`+rect(-77,-62,154,126,'#c7a98e')+rect(-65,-50,130,102,'#e5e0c7')+path('M-57 43-21-7 8 15 30-25 58 42Z','#9ba88e')+circle(-27,-25,15,'#d1b477')+path('M-72-56h141m-138 112h138','none','stroke="#e4c9a2"')+'</g>');
    out+=group(443,76,path('M0-70v36','none','stroke-width="2"')+(s.starLantern?path('M0-43 14-15 46-13 24 9 30 40 0 25-30 40-24 9-46-13-14-15Z','#ddc38d')+path('M0-43V25M-46-13 30 40M46-13-30 40','none','stroke="#b19c71"'):path('M-13-38Q-48-26-40 10Q-33 40-11 41H11Q41 26 40-6Q37-31 13-38Z','#e2cda2')+path('M-13-36q-22 34 0 73m26-73q22 34 0 73m-48-57h70m-75 18h80m-75 18h70','none','stroke="#b5a07a"'))+rect(-13,41,26,7,'#a49b7e')+path('M0 48v19','none','stroke-width="3"'));
    out+=group(372,368,path('M-70-13 40-29 87 17-24 32Z','#d4d0b4')+path('M-60-9 38-22m-77 43 111-14','none','stroke="#a6ad95" stroke-width="1"')+`<g transform="scale(${s.giantScissors?1.65:1}) rotate(-15)">`+path('M-6 1 44-22 16 8 5 10M-5-6 35 28 5 17-2 8Z','#abb7b1')+circle(-17,-9,12,'none','stroke="#a17f6a" stroke-width="6"')+circle(-18,15,12,'none','stroke="#a17f6a" stroke-width="6"')+circle(-2,3,3,ink)+'</g>');
    out+=group(704,370,rect(-29,-27,58,54,'#c6a391')+path('M-28-20h56m-56 7h56m-56 7h56m-56 7h56m-56 7h56m-56 7h56','none','stroke="#a07b6c" stroke-width="2"')+rect(-36,-34,72,10,'#b9a984')+rect(-36,25,72,10,'#b9a984')+(s.risingThread?path('M26-12q51-20 31-74q-20-64 24-91','none','stroke="#a17869" stroke-width="4"'):path('M26-12q51 13 34 46q-11 19 15 25','none','stroke="#a17869" stroke-width="3"')));
    out+=group(591,375,path('M-38 35q35-11 75 0l-10 8h-52Z','#c8c6b6','stroke="none"')+`<g transform="translate(0 ${s.floatingStool?-48:0})">`+path('M-29-15h58l8 12q-35 21-74 0Z','#b0bc9f')+path('M-25 3l-7 35m57-35 7 35M0 9v33','none','stroke-width="6"')+path('M-30 25h60','none','stroke-width="3"')+'</g>');
    if(s.inkSpill) out+=path('M407 425q11-21 35-9q13-27 32-2q31-12 35 9q37 13 9 25q-10 28-46 9q-43 19-49-5q-41-5-16-27Z','#657b7e')+circle(535,456,7,'#657b7e')+circle(399,457,4,'#657b7e');
    out+=group(62,132,path('M0 0h92v58H0Z','#e3d3b4')+path('M12 12h69m-69 9h69m-69 9h45m-45 9h59','none','stroke="#a1a78d"'));
    return out;
  }
  function render(s, opts={}) {
    const p=opts.prefix||'corridor';
    const palettes=[['#eae8d7','#d7dfd0','#eae0c9'],['#e7ead8','#d0dccb','#e3dfc7'],['#e5e8e2','#cbd9d7','#e4decc'],['#eae0d1','#ded2c2','#e8d9c3']];
    const [wall,side,floor]=palettes[s.chapter];
    let out=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${opts.viewBox||'0 0 900 540'}" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" preserveAspectRatio="xMidYMid meet">`;
    out+=`<defs><pattern id="${p}-grain" width="39" height="31" patternUnits="userSpaceOnUse"><path d="M3 7h2m14 11h1m8-13h2m-20 23h2m25-8h1" stroke="#847d65" stroke-width=".8" opacity=".18"/></pattern><pattern id="${p}-hatch" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 9 9 0" stroke="#7b8875" stroke-width=".8" opacity=".15"/></pattern></defs>`;
    out+=rect(0,0,900,540,'#f4efdf','stroke="none"');
    out+=path('M0 0H900L584 134H316Z','#eae8d8')+path('M0 0 316 134V332L0 540Z',side)+path('M900 0 584 134V332L900 540Z',wall)+rect(316,134,268,198,wall)+path('M0 540 316 332H584L900 540Z',floor);
    out+=path('M0 27 308 149V328L0 519M900 26 593 147V329L900 520M320 138h260v191H320Z','none','stroke="#7b8674" stroke-width=".8" opacity=".5"');
    out+=path('M0 394 316 291M900 395 584 291M316 291H584','none','stroke="#9fab95" stroke-width="3"');
    out+=path('M230 540 382 332M670 540 518 332M450 540V332M119 462H781M217 398H683M279 359H621','none','stroke="#aaa58c" stroke-width="1.1"');
    out+=path('M222 540 381 334M682 540 520 335M119 466Q421 463 781 465M218 401Q427 398 686 401M274 361q166-2 350 0','none','stroke="#f8efd7" stroke-width="1.4" opacity=".7"');
    out+=path('M20 530 316 337H584L881 530M28 533 319 340','none','stroke="#959c87" stroke-width="1.1"');
    if(s.chapter===0){
      out+=path('M11 355 302 262M596 263 886 354','none','stroke="#b0baa3" stroke-width="1"');
      out+=path('M340 329V174q0-29 29-29h163q30 0 30 29v155','none','stroke="#aab59d" stroke-width="3"');
      out+=group(339,218,rect(-8,-19,18,28,'#f2e7ca')+path('M-5-12h11m-11 5h8','none','stroke="#ada68a" stroke-width="1"'));
    }
    if(s.chapter===1){
      out+=path('M20 70 207 150V311L20 378Z','#bed2c3','opacity=".6" stroke="#8fa594"')+path('M615 151 878 43V383L615 308Z','#bed2c3','opacity=".55" stroke="#8fa594"');
      out+=path('M20 295q59-85 112-51q28-32 75-30v97L20 378ZM615 263q46-76 92-35q65-77 171-32v187L615 308Z','#a7bea7','opacity=".5" stroke="none"');
      out+=path('M93 102V351m65-221v197M20 219l187 19M685 122v206m90-243v269M615 230l263-24M170 0 354 134M730 0 546 134','none','stroke="#7f9a87" stroke-width="3"');
      out+=path('M37 98 79 154m-42-38 42 56M787 112l55-65m-40 80 40-47','none','stroke="#eef0d6" stroke-width="3" opacity=".65"');
    }
    if(s.chapter===2){
      out+=path('M0 396 316 292H584L900 396V437L584 312H316L0 437Z','#b1c4bb','stroke="#94aaa0"');
      out+=path('M24 397v28m45-43v27m47-42v25m46-40v24m46-39v23m46-38v22m48-38v22M603 301v19m46-3v20m46-3v23m46-2v25m46-2v26m46-2v28m46-2v28','none','stroke="#8fa79d" stroke-width="1"');
      out+=path('M389 332V196q0-48 61-49q61 0 61 49v136','none','stroke="#aaa37f" stroke-width="6"');
      out+=path('M21 503h80m-48-6h36m685-19h52m-19 7h37m-458-91h42m-35-4h21','none','stroke="#a7aa93" stroke-width="1"');
    }
    if(s.chapter===3){
      out+=path('M0 57 316 158H584L900 57V72L584 171H316L0 72Z','#c5b59b','stroke="#9c957d" stroke-width="1.5"');
      out+=path('M92 0 351 134h15L124 0ZM808 0 549 134h-15L776 0Z','#c5b59b','stroke="#9c957d" stroke-width="1.5"');
      out+=group(838,298,path('M-24-45h40v63h-40Z','#ede2c6','transform="rotate(6)"')+path('M-17-9 0-26 11-6-4 5Z','none','stroke="#8d9a83" stroke-width="1"')+rect(-13,-51,21,9,'#c1c4a6','stroke="none" opacity=".8"'));
      out+=path('M591 218h39m-37-6v12m8-12v6m8-6v9m8-9v6m8-6v12','none','stroke="#a09578" stroke-width="1.2"');
    }
    out+=rect(397,169,104,163,'#b7bba2')+path('M406 330V179h86v151Z','#d4d5bd')+rect(417,187,64,48,'#c0cebd')+path('M409 242h79m-76 79h73M447 188v46','none','stroke="#9fa88e"');
    out+=path('M400 326v-151h98m-87 107q2 12 0 29m4-46q2 12 0 29m67-30l-1 28m4-45q-2 16-1 26M422 190h53m-51 5h17','none','stroke="#8b947b" stroke-width=".9" opacity=".54"');
    out+=path('M351 128 305 89h290l-46 39Z','#e0d8bb')+path('M365 113 347 98h206l-17 15Z','#f7efce')+path('M365 118h170','none','stroke="#aca98b" stroke-width="1"');
    out+=path('M10 15 308 141v185L10 518Z',`url(#${p}-hatch)`,'stroke="none" opacity=".5"');
    out+=[post,glass,tide,paper][s.chapter](s);
    out+=path('M22 492l22-11m-9 18 15-7m809-32 18 12m-24-6 16 12M335 152h16m192 172h22M60 53l19 7m743-10 16-7','none','stroke="#969b85" stroke-width="1" opacity=".7"');
    out+=rect(0,0,900,540,`url(#${p}-grain)`,'stroke="none" pointer-events="none"');
    if(opts.highlight)out+=circle(opts.highlight[0],opts.highlight[1],64,'none','stroke="#a65d45" stroke-width="4" stroke-dasharray="9 6" pointer-events="none"');
    return out+'</svg>';
  }
  return Object.freeze({render});
});
