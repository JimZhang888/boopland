(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.CorridorScene = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  'use strict';
  const ink = '#695341';
  const path = (d, fill = 'none', extra = '') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const rect = (x,y,w,h,fill,extra='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${fill}" ${extra}/>`;
  const circle = (x,y,r,fill,extra='') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
  const group = (x,y,inner,extra='') => `<g transform="translate(${x} ${y})" ${extra}>${inner}</g>`;
  // Cast shadows stay put when an object lifts off the floor.
  function shade(x,y,r) {
    return `<ellipse cx="${x-4}" cy="${y}" rx="${r}" ry="7" fill="#cfb591" stroke="none"/>`;
  }
  function leaf(x,y,angle=0,color='#7caa6d') {
    return `<g transform="translate(${x} ${y}) rotate(${angle})">${path('M0 0Q-23-24 0-40Q23-22 0 0',color)}${path('M0 0V-31','none','stroke-width="1"')}</g>`;
  }
  function pot(x,y,w=40) {
    return group(x,y,path(`M${-w/2} 0h${w}l-6 35h${-w+12}Z`,'#c0834a')+rect(-w/2-3,-5,w+6,9,'#f0b479')+path(`M${-w/2+8} 9l3 19m7-17 2 17`,'none','stroke="#996141" stroke-width="1"'));
  }
  function fish(x,y,scale=1,bone=false) {
    let s=bone ? path('M-37 0H31M-26-13l10 13-10 13m15-18 8 5-8 13m15-26 7 13-7 13m17-26 8 13-8 13','none','stroke-width="4"')+path('M28 0l17-17v34Z','#eed5ad')+circle(-32,-2,12,'#faebca')+circle(-35,-5,2,ink) : path('M-43 0Q-8-35 26 0Q-6 32-43 0M26 0l22-21v42Z','#b7814d')+circle(-27,-5,3,ink)+path('M-8-13q-10 12 0 26m8-12 12 1','none','stroke-width="1.4"');
    if (!bone) s=watercolor('goldfish',82,-41,-41,s);
    return `<g transform="translate(${x} ${y}) scale(${scale})">${s}</g>`;
  }
  function clock(x,y,left) {
    const ticks=Array.from({length:12},(_,i)=>
      `<path d="M0-30v${i%3?4:7}" transform="rotate(${i*30})" stroke-width="${i%3?1.8:3}"/>`).join('');
    return group(x,y,
      path('M-7-36v-58h14v58M-11-88h22','#c89c61')+
      circle(-2,4,43,'#7e62422e','stroke="none"')+circle(0,0,43,'#dea85e')+
      path('M-40 0A40 40 0 0 1 18-36','none','stroke="#fff1c7" stroke-width="3"')+
      circle(0,0,36,'#fff9e8')+ticks+
      pencil('M0-23V0','#454e42',4.6)+pencil('M0 0H'+(left?-21:21),left?'#b65432':'#426650',6)+
      path(left?'M-26 0L-17-5V5Z':'M26 0L17-5V5Z',left?'#b65432':'#426650','stroke="none"')+circle(0,0,3.5,'#bd7545'));
  }

  // Stand-alone SVG exports retain the pencil outline without the page stylesheet.
  function watercolor(name,size,x,y,outline) {
    return '<g class="study">'+outline+'</g><image class="painting" visibility="hidden" href="./'+name+'.webp" x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'"/>';
  }
  function post(s) {
    const dial=clock(254,91,s.clockLeft);
    // Three and nine o'clock still read correctly in a reversed aisle.
    let out=s.layout&4?'<g transform="translate(508 0) scale(-1 1)">'+dial+'</g>':dial;
    const slots=Array.from({length:s.missingSlot?5:6},(_,i)=>{
      const x=10+(i%2)*61,y=12+Math.floor(i/2)*41;
      return group(x,y,rect(0,0,49,31,'#f8dfad')+
        path('M3 27V3h42','none','stroke="#ffefc6"')+
        path('M8 11h33','none','stroke-width="4"')+
        circle(24,23,3,'#c18a4c','stroke-width="1.3"')+
        path('M5 25l2-2m-1 5 4-4','none','stroke="#b99570" stroke-width="1"'));
    }).join('');
    out+=group(49,180,path('M1 5l-6 5v128h132l7-9Z','#9a9278','opacity=".45" stroke="none"')+
      rect(0,0,130,131,'#96b4a4')+path('M5 124V5h119','none','stroke="#d8e0c9"')+slots);

    // A swallow in flight. The whole silhouette, including the wing, turns together.
    const bird=path('M-48 4l10-5q7-12 20-8Q-8-28 29-41L16-23l7-1L7-6q17 2 46-10L34 1l18 12Q20 5 4 10q-5 13-32 25l11-19Q-32 16-38 6Z','#527b73')+
      path('M-37 4Q-30 8-13 5L4 9Q-22 22-37 4','#fff6db','stroke="none"')+
      path('M-13-4Q0-20 15-27M-4-5 12-18m-36 47 15-14','none','stroke="#a4c1ac" stroke-width="1.4"')+circle(-31,-2,2,'#fff5d0','stroke="none"');
    out+=group(738,145,rect(-90,-57,174,124,'#82613e33','stroke="none"')+
      rect(-87,-62,174,124,'#c99662')+rect(-78,-53,156,106,'#fbefcf')+
      path('M-85-60l7 7m154 0 10-9m-170 122 6-7m155 1 8 7M-72-57Q-28-59 17-57','none','stroke="#94704c" stroke-width="1"')+
      path('M-74 39q26-10 39 0t55-3q24-12 54 2v10H-74Z','#b2c8b4','stroke="none"')+
      `<g transform="rotate(${s.invertedBird?180:0})">${watercolor('swallow',106,-53,-53,bird)}</g>`);
    out+=group(240,392,path('M-65 10Q-21-5 52 1L10 25Q-17 29-65 10Z','#91765347','stroke="none"')+
      `<g class="${s.floatingParcel?'suspended':''}" transform="translate(0 ${s.floatingParcel?-43:0})">`+
      watercolor('parcel',107,-51,-75, path('M-46-50 5-66 52-48 1-30Z','#f5d193')+
      path('M-46-50 1-30v47l-47-17Z','#deb483')+path('M1-30 51-48v48L1 17Z','#c4986c')+
      path('M-27-56 19-37v48M-25 6v-47l52-17m-73 27 47 17 50-17','none','stroke="#826048" stroke-width="1.7"')+
      path('M0-47q-21-21-15-6l15 6q21-22 14-6L0-47l6 7m-6-7-11 5','none','stroke-width="1.5"')+
      path('M-21-25l17 7V-4l-17-7Z','#fff1d0','stroke-width="1"')+
      path('M36 1l7-8m-3 9 7-8m-76-34-13-5','none','stroke="#89613f" stroke-width="1"'))+'</g>');
    const fabric=s.stripedUmbrella?'#bf7965':'#789e91';
    out+=group(765,366,path('M-46 43q41-11 78 1q-27 15-78-1','#94744a45','stroke="none"')+
      path('M-28-1h56l-6 45h-44Z','#aac0ab')+
      path('M-18 8l3 28m11-28 1 30m16-30-3 28','none','stroke="#668074" stroke-width="1.6"')+
      rect(-31,-5,62,9,'#dbd9b4')+path('M0-5v-98','none','stroke-width="4"')+
      path('M-38-35Q-35-83 0-94Q34-81 38-35Q29-42 19-35Q11-41 0-35Q-10-40-19-35Q-30-42-38-35Z',fabric)+
      path('M0-92Q-35-79-37-37L-19-36Q-19-72 0-92','#4c564e44','stroke="none"')+
      path('M0-92v55m0-55q-20 21-19 56M0-92q20 21 19 56','none','stroke-width="1.2"')+
      (s.stripedUmbrella?path('M-32-48q34-11 64 0m-57-17q24-10 50 0m-39-14q12-6 28 0','none','stroke="#fff0ce" stroke-width="6"'):''));
    out+=shade(111,440,43)+group(111,377,path('M-21 34v29m42-29v29','none','stroke-width="6"')+
      path('M-34 33V-32Q-33-48 0-48Q34-48 34-32v65Z','#809c84')+
      path('M-34-29h68m-68 33h68M-25 28V9h50v19Z','none','stroke-width="1.5"')+
      path('M-10 12h20v12h-20Zm0 0 10 7 10-7','#f4e6bf','stroke-width="1"')+
      (s.openBox?path('M-31-24h62V1h-62Z','#474b40')+path('M-31 1l-21 23h64L31 1Z','#b2bea4'):path('M-21-15h42','none','stroke-width="7"')));
    if(s.ceilingTracks) out+=group(442,61,[-34,0,34].map((x,i)=>`<g transform="translate(${x} ${i%2?10:-4}) rotate(-24)">${path('M-6-12q14-4 13 12l-2 12H-7Z','#727b6a')}${circle(-1,17,6,'#727b6a')}</g>`).join(''));
    const handle=x=>group(x,261,rect(-5,-15,10,30,'#edc881','stroke-width="1.4"')+
      path('M0-10V9','none','stroke-width="5"'));
    out+=handle(475);
    if(s.doubleHandle) out+=handle(423);
    out+=group(603,248,rect(-18,-28,36,52,'#e7d9b8')+path('M-10-15h20m-20 9h20m-20 9h12','none','stroke="#9aa18d"'));
    return out;
  }
  function glass(s) {
    let out=group(449,213,rect(-41,-46,82,105,'#adc5bb')+path('M-40 8q27-25 42 0l18-12 20 28v34h-80Z','#8ea891')+ (s.nightWindow?path('M15-36Q-5-19 17-9Q-17-6-13-27Q-8-39 15-36Z','#ffe097')+circle(27,-25,2,'#ffe097'):circle(0,-23,16,'#e0c17f'))+path('M0-46V59m-40-2h80','none','stroke-width="4"'));
    out+=shade(127,401,45)+shade(237,403,35)+shade(770,432,46);
    out+=group(127,368,rect(-45,0,90,7,'#cca472')+path('M-34 8v25M32 8v25','none','stroke-width="5"'));
    out+=group(127,290,path('M0 41V-35','none','stroke-width="4"')+leaf(0,9,-60)+leaf(1,28,60)+Array.from({length:10},(_,i)=>`<ellipse cx="0" cy="-53" rx="13" ry="26" fill="#d6bd72" transform="rotate(${i*36} 0 -22)"/>`).join('')+circle(0,-22,24,'#a18b61')+(s.eyeFlower?path('M-20-22q20-22 40 0q-20 22-40 0Z','#f9f4de')+circle(0,-22,9,'#5e766a'):Array.from({length:9},(_,i)=>circle((i%3-1)*10,-32+Math.floor(i/3)*10,2,'#6e654d')).join('')))+pot(127,333,64);
    out+=group(252,122,path('M-6-35q-31 43-3 85q26 38-9 70','none','stroke-width="5" stroke="#8c9470"')+(s.dryVine?path('M-10-7l-20-7m20 33 24-9m-21 27-24-7m31 28 23-4m-21 28-24-5','none','stroke-width="3" stroke="#a9906e"'):leaf(-12,-7,-75)+leaf(-8,18,70)+leaf(-11,47,-80)+leaf(1,70,65)+leaf(-2,98,-70)));
    const hanging=pot(0,10,65)+path('M-26 4-9-50m35 54L9-50M-9-50h18','none','stroke="#9b9578"')+leaf(0,6,-45)+leaf(0,6,35)+leaf(0,9,85);
    out+=group(707,97,path('M0-88v38','none','stroke-width="2"')+`<g transform="rotate(${s.invertedPot?180:0} 0 0)">${hanging}</g>`);
    const watering=group(770,403,path('M-35-25q-25-10-25 15q0 16 24 14','none','stroke-width="7"')+path('M-33-29h57l-3 57h-50Z','#87aaa1')+path('M21-18 52-42l10 8-38 45Z','#87aaa1')+path('M51-43l17 3-6 11-14-7Z','#becdc1')+path('M-34-32h59v9h-59Z','#b8ccbe')+(s.doubleSpout?path('M-32-19-63-43l-10 9 40 46Z','#87aaa1')+path('M-63-44l-17 3 6 11 14-7Z','#becdc1'):'')+path('M-21-16v32m8-33v33','none','stroke="#c9d8c6"'));
    out+=group(450,431,path('M-84-3Q-58-42 6-32Q81-42 93-2Q61 36-6 26Q-77 36-84-3Z','#89bdb1')+path('M-65 0q22-8 39-3m18 15h43m9-22h24','none','stroke="#dbe5d4"')+path('M-37-15q-24-11-31 4q10 18 31 4l-14-5Z','#8caa81')+(s.pondFish?fish(30,-3,.62):''));
    out+=watercolor(s.mushroomCactus?"mushroom":"cactus",132,171,274,group(237,363,(s.mushroomCactus?path('M-12 1v-40h24V1Z','#e8ddbf')+path('M-37-39q9-52 39-45q31 4 35 45Z','#b48978')+circle(-18,-49,5,'#eee5cd')+circle(14,-65,6,'#eee5cd'):path('M-14 1v-60q1-27 23-19q11 4 10 19V1M-14-24q-25 5-28-14v-22q5-14 16-4v23h12M19-36h15v-22q8-13 17 0v29q-2 14-32 11','#8da98d')+path('M-3-67V-7m10-58V-7','none','stroke="#d0d8b9"')))+pot(237,367,60));
    out+=group(646,343,path('M-69 44q47-12 133-10l-65 26-49-3Z','#c6ccb9','stroke="none"')+`<g class="${s.floatingBench?'suspended':''}" transform="translate(0 ${s.floatingBench?-43:0})">`+watercolor('bench',147,-70,-59,path('M-57-7 38-24 75-1-23 18Z','#c9b996')+path('M-57-7v10l34 22 98-18V-1M-45 13v33m33-22v32m73-44v24','none','stroke-width="5"')+path('M-39-4 41-17m-26 6 36 21','none','stroke="#9c9074"'))+'</g>');
    out+=path('M18 82Q123 120 194 55m583 172q49 0 110 49','none','stroke="#a7b59a" stroke-width="3"');
    return out+watering;
  }
  function tide(s) {
    let out=shade(150,401,99)+shade(598,378,50)+group(150,250,rect(-89,-65,180,135,'#c2cfbf')+rect(-80,-56,162,112,'#9ccbd2')+path('M-77 41q31-15 57-2q48-16 99 0v15h-158Z','#d6c7a4')+path('M-63 44q17-32-4-53m13 49q27-34 7-56M53 43q-20-26 0-42','none','stroke="#829e8d" stroke-width="4"')+fish(0,-7,1,s.boneFish)+circle(63,-35,6,'none','stroke="#eaf0dd"')+circle(53,-46,3,'none','stroke="#eaf0dd"')+path('M-77-57h157m-157 6h157','none','stroke-width="4"')+path('M-80 70v80M82 70v80M-80 110H82','none','stroke-width="5"'));
    if(s.strayBubbles) out+=group(239,339,motion('drift',circle(0,0,15,'#cee0d9')+circle(23,27,11,'#cee0d9')+circle(5,49,7,'#cee0d9')+path('M-7-5q5-5 9-2m16 28 4-2','none','stroke="#fbf4dd" stroke-width="3"')));
    out+=group(266,150,rect(-37,-52,74,111,'#e3d2b1')+`<g transform="rotate(${s.invertedAnchor?180:0})">`+circle(0,-33,8,'none','stroke-width="5"')+path('M0-24v66m-24-48h48m-49 27q0 25 25 23q25 0 25-23m-32 29 7-7 7 7M-25 14l-7 15m57-15 7 15','none','stroke="#72898b" stroke-width="6"')+'</g>');
    out+=group(723,166,circle(0,0,72,'#c8b78d')+circle(0,0,60,'#c1d6d0')+Array.from({length:8},(_,i)=>circle(Math.cos(i*Math.PI/4)*66,Math.sin(i*Math.PI/4)*66,2.5,'#756f5d')).join('')+`<g transform="rotate(${s.invertedWave?180:0})">`+circle(20,-28,13,'#e8ce92')+path('M-56 7q17-15 32-1t31 0t31 0t19 0q-8 53-58 52q-48 1-55-51Z','#8caeb7')+path('M-45 22q17-12 32 0t31 0t27 0m-69 17q12-7 23 0t26 0','none','stroke="#d0e0d7" stroke-width="2"')+'</g>');
    out+=group(449,125,circle(0,0,32,'#e9dfc5')+path('M0-26v52M-26 0h52M-18-18l36 36M-18 18l36-36','none','stroke="#a7af99"')+`<g transform="rotate(${s.southCompass?180:0})">`+path('M0-23 9 7 0 0-9 7Z','#a66f60')+path('M0 15 6-5 0 0-6-5Z','#8fa5a1')+'</g>'+circle(0,0,3,ink));
    out+=group(730,376,path('M-50 25q41-11 98 2l-12 9h-67Z','#c6c8b6','stroke="none"')+`<g transform="scale(${s.giantShell?1.8:1})">`+watercolor('shell',107,-53,-59,path('M-34 17Q-61-22-35-33Q-22-49-8-39Q4-53 19-38Q49-42 47-19Q64 2 27 22L2 29Z','#dec2a7')+path('M2 24-31-25M2 24-7-34M2 24 19-33M2 24 40-16M2 24-33 3','none','stroke="#b1967d" stroke-width="1.5"'))+'</g>');
    out+=group(596,352,path('M-38-1q-31-39 5-47q39-9 48 29q12 36-19 44q-40 10-50-14q-9-19 11-23q20-5 31 13q15 27 42 21','none','stroke="#b2a17f" stroke-width="10"')+path('M-38-1q-31-39 5-47q39-9 48 29q12 36-19 44q-40 10-50-14','none','stroke="#7d7964" stroke-width="1.4" stroke-dasharray="3 7"')+(s.snakeRope?path('M18 16q14-10 32 3l13 8-15 14q-27 3-28-15Z','#9da880')+circle(44,24,3,ink)+path('M60 29h15l7-5m-7 5 7 5','none','stroke="#a4695b" stroke-width="2.5"') : path('M30 23l12-7m-12 7 14 2m-14-2 8 7','none','stroke="#b2a17f" stroke-width="3"')));
    if(s.floorPuddle)out+=path('M348 426q18-22 72-13q39-18 88 4q61 7 27 31q-48 20-104 2q-100 8-83-24Z','#a7c4c6')+path('M373 430h49m47 9h38','none','stroke="#edf1dc" stroke-width="3"');
    out+=group(346,250,rect(-17,-22,34,43,'#e5d6b5')+path('M-8 6q8-28 16 0m-16 0h16','none','stroke="#919f93"'));
    return out;
  }
  function paper(s) {
    let out=shade(155,419,88)+shade(260,365,34)+shade(704,406,40)+group(161,282, path('M-85 35 15 18 91 38-12 63Z','#cfb591')+path('M-82 39v81M-8 59v82M87 38v80','none','stroke-width="6"')+(s.paperSnail?path('M-49 1h78l14-24 13 6-7 30-41 9h-50Z','#c4b69b')+circle(-7,-14,28,'#d4bd9b')+path('M-5-12q-20-17-20 4q3 18 23 6q16-16-6-28M47-18l-2-19m8 17 10-17','none','stroke-width="2"')+circle(44,-37,3,ink)+circle(63,-37,3,ink):path('M-58-25 6 3-15-47 32-20 53-42 42-7 11 21-36 8Z','#d0b6a4')+path('M6 3 32-20 11 21M6 3-36 8','none','stroke-width="1.5"')));
    out+=group(260,271,rect(-23,24,46,64,'#cec6ae')+path('M-15 31v47m11-47v47m11-47v47m11-47v47','none','stroke="#a99e83" stroke-width="1"')+rect(-29,82,58,8,'#bdb69e')+rect(-27,13,54,13,'#c7bfa9')+path('M-16 12v-12q-19-16-16-40q3-30 30-29q27 1 30 25q2 29-17 43v13Z','#e4dcc7')+path('M-29-35q17-17 55-10M-3-38l-4 21h10m-16 12h22','none','stroke="#aa9e84"')+(s.watchingBust?path('M-23-32q8-10 16 0q-8 10-16 0m19-20q8-10 16 0q-8 10-16 0m9 20q8-10 16 0q-8 10-16 0','#fdf4d9')+circle(-15,-32,3,ink)+circle(4,-52,3,ink)+circle(13,-32,3,ink):''));
    out+=group(739,163,`<g transform="rotate(${s.tiltedArt?23:0})">`+rect(-77,-62,154,126,'#c7a98e')+rect(-65,-50,130,102,'#e5e0c7')+path('M-57 43-21-7 8 15 30-25 58 42Z','#9ba88e')+circle(-27,-25,15,'#d1b477')+path('M-72-56h141m-138 112h138','none','stroke="#e4c9a2"')+'</g>');
    out+=group(443,76,path('M0-70v36','none','stroke-width="2"')+(s.starLantern?path('M0-43 14-15 46-13 24 9 30 40 0 25-30 40-24 9-46-13-14-15Z','#ddc38d')+path('M0-43V25M-46-13 30 40M46-13-30 40','none','stroke="#b19c71"'):path('M-13-38Q-48-26-40 10Q-33 40-11 41H11Q41 26 40-6Q37-31 13-38Z','#e2cda2')+path('M-13-36q-22 34 0 73m26-73q22 34 0 73m-48-57h70m-75 18h80m-75 18h70','none','stroke="#b5a07a"'))+rect(-13,41,26,7,'#a49b7e')+path('M0 48v19','none','stroke-width="3"'));
    out+=group(372,368,path('M-70-13 40-29 87 17-24 32Z','#d4d0b4')+path('M-60-9 38-22m-77 43 111-14','none','stroke="#a6ad95" stroke-width="1"')+`<g transform="scale(${s.giantScissors?1.65:1}) rotate(-15)">`+path('M-6 1 44-22 16 8 5 10M-5-6 35 28 5 17-2 8Z','#abb7b1')+circle(-17,-9,12,'none','stroke="#a17f6a" stroke-width="6"')+circle(-18,15,12,'none','stroke="#a17f6a" stroke-width="6"')+circle(-2,3,3,ink)+'</g>');
    out+=group(704,370,rect(-29,-27,58,54,'#c6a391')+path('M-28-20h56m-56 7h56m-56 7h56m-56 7h56m-56 7h56m-56 7h56','none','stroke="#a07b6c" stroke-width="2"')+rect(-36,-34,72,10,'#b9a984')+rect(-36,25,72,10,'#b9a984')+(s.risingThread?path('M26-12q51-20 31-74q-20-64 24-91','none','stroke="#a17869" stroke-width="4"'):path('M26-12q51 13 34 46q-11 19 15 25','none','stroke="#a17869" stroke-width="3"')));
    out+=group(591,375,path('M-38 35q35-11 75 0l-10 8h-52Z','#c8c6b6','stroke="none"')+`<g class="${s.floatingStool?'suspended':''}" transform="translate(0 ${s.floatingStool?-48:0})">`+watercolor('stool',82,-41,-39,path('M-29-15h58l8 12q-35 21-74 0Z','#b0bc9f')+path('M-25 3l-7 35m57-35 7 35M0 9v33','none','stroke-width="6"')+path('M-30 25h60','none','stroke-width="3"'))+'</g>');
    if(s.inkSpill) out+=path('M407 425q11-21 35-9q13-27 32-2q31-12 35 9q37 13 9 25q-10 28-46 9q-43 19-49-5q-41-5-16-27Z','#657b7e')+circle(535,456,7,'#657b7e')+circle(399,457,4,'#657b7e');
    out+=group(62,132,path('M0 0h92v58H0Z','#e3d3b4')+path('M12 12h69m-69 9h69m-69 9h45m-45 9h59','none','stroke="#a1a78d"'));
    return out;
  }
  // The animated pose always has a distinct still silhouette as well.
  const pencil=(d,color='#926b49',width=1.25)=>path(d,'none','stroke="'+color+'" stroke-width="'+width+'"');
  const motion=(name,body)=>'<g class="'+name+'">'+body+'</g>';
  const turn=(angle,body)=>'<g transform="rotate('+angle+')">'+body+'</g>';
  const berry='#b85f4c', cream='#fff1cf', mint='#84aaa0', blue='#5e7882', ochre='#d7a252';
  function cat(awake){
    const tail=path('M13 21Q52 28 49 5Q48-2 42 3Q40 15 19 9Z','#d79555')+
      pencil('M32 10l3 9m2-12 6 8','#986341',3);
    const head=path('M-26-9Q-30-25-26-28L-12-19Q-3-22 7-18L19-28L20-8Q29 16-5 18Q-37 15-26-9Z','#e8aa64')+
      path('M-23-22l1 9 6-4M15-22l-6 6 7 3','#d4876b','stroke="none"')+
      path('M-9-8Q-6-16-2-8L5 1Q19 16-5 17Q-27 13-18 3Z',cream,'stroke="none"')+
      pencil('M-12-17l3 6m4-6 1 5m5-5-1 6','#996041',2.6)+
      (awake?[-16,7].map(x=>circle(x,-3,3.8,'#483d37')+circle(x+1,-4,1.3,cream,'stroke="none"')).join(''):
      pencil('M-21-2q4 6 9 0M2-2q5 6 10 0',ink,2.6))+
      path('M-7 2h6l-3 3Z',berry)+pencil('M-4 5q-3 5-7 1m7-1q2 5 6 1M13 4l16-3m-16 6 13 3M-23 4l-14-2m14 5-14 4',ink)+
      pencil('M10 2h5m-38 0h4','#d98070',2.8);
    return shade(0,28,48)+motion(awake?'wag':'',tail)+
      path('M-33 24Q-49 16-31-4Q-7-26 21-11Q42 2 30 25Q12 33-33 24Z','#dd9751')+
      pencil('M14-12l-2 10m9-7-2 10m9-4-3 9','#a96b42',4)+
      path('M-31 24Q-30 13-17 19Q-1 14 2 25Q-16 31-31 24Z',cream)+
      group(awake?-13:-17,awake?-13:7,motion('breathe',turn(awake?-6:8,head)))+
      (awake?circle(-13,8,4,'#f6ce69'):'');
  }
  function sign(reverse){
    return rect(-37,-21,74,42,'#ffedbd')+rect(-33,-17,66,34,'#ece1b2','stroke="#bda376"')+
      turn(reverse?180:0,path('M-24-6H5V-15L26 0 5 15V6H-24Z','#517d72'));
  }
  function wings(moth){
    const wing=path('M-3-3Q-45-48-39-8Q-35 4-21 2Q-48 25-20 22Q-9 20-3 8Z',moth?'#e7b155':'#81b3b8')+
      circle(-25,-8,6,cream)+circle(-17,12,3,cream);
    return motion('flutter',wing+'<g transform="scale(-1 1)">'+wing+'</g>')+
      path('M-4-8Q0-19 4-8L2 16H-2ZM0-8l-11-14M0-8l11-14',ink);
  }
  // Each room has two independent rearrangements, plus a reversed aisle.
  // Only move portable objects, keeping their heights and supporting surfaces.
  const plans=[
    [[552,204,249,217],[249,217,552,204],[624,395,264,475]],
    [[131,155,759,212],[759,212,131,155],[295,452,577,464]],
    [[132,94,593,214],[593,214,132,94],[297,445,598,464]],
    [[277,468,682,477],[682,477,277,468],[580,269,307,142]],
    [[653,307,789,307],[789,304,653,304],[386,437,579,437],[579,438,386,438]],
    [[302,94,130,96],[130,96,302,94],[341,413,536,440],[536,448,341,425]]
  ];
  function place(s,x,y){
    if(s.layout){
      const moves=plans[s.chapter];
      for(let i=0;i<moves.length;i++){
        const [a,b,c,d]=moves[i];
        if(x===a&&y===b&&(s.layout&(i<2?1:2)))return [c,d];
      }
    }
    return [x,y];
  }
  const prop=(s,x,y,body)=>group(...place(s,x,y),body);
  function anchor(s,region){
    const [x,y]=place(s,...region);
    return [(s.layout&4)?900-x:x,y];
  }
  function extras(s){
    if(s.period==null||s.chapter>3)return '';
    if(s.chapter===0){
      const letter=rect(-28,-17,56,34,cream)+path('M-27-16L0 5 27-16M-27 16l20-16m34 16L7 0')+circle(0,5,5,berry);
      return prop(s,552,204,s.letter?motion('hovering',turn(-15,letter+path('M-28-5q-26-25-21-10q2 19 21 21M28-6q23-27 19-9q-1 15-19 20',cream))):letter)+
        prop(s,624,395,cat(s.keeper))+prop(s,249,217,sign(s.sign))+
        group(446,456,path('M-89-26H89L115 27H-115Z',s.rug?mint:'#c88461')+
        pencil('M-84-20H84L103 21H-103Z',cream,3)+
        (s.rug?[-65,-34,0,34,65].map(x=>circle(x,0,9,cream)).join(''):pencil('M-80 1H80M-73-10H73M-87 12H87',cream,5)));
    }
    if(s.chapter===1){
      const bee=path('M-8-6Q-29-35-5-30Q6-29 3-8Q25-39 31-20Q29-7 9-6','#fffce4')+
        path('M-27 1Q-20-18 6-13Q34-4 16 11Q-14 20-27 1Z','#edbf59')+circle(12,-1,3,ink)+pencil('M-13-10v20M-3-12v23',ink,5);
      return prop(s,131,155,motion('hovering',s.insect?wings(false):bee))+
        prop(s,295,452,shade(0,18,42)+path('M-26-7Q-16-64 19-35Q27-28 27-7','none','stroke-width="4"')+
          (s.basket?[-20,0,20].map((x,i)=>circle(x,i===1?-26:-16,13,berry)+pencil('M'+x+' '+(i===1?-34:-24)+'l4-12',ink,3)).join(''):'')+
          path('M-39-11H39L29 16Q0 22-29 16Z','#dfb471')+pencil('M-30-5H31M-28 3H28M-24 10H25M-8-8v22M8-8v22'))+
        prop(s,759,212,turn(s.snail?180:0,path('M-36 14Q-16 5 10 8L20-6Q36-22 35-2L28 17Q-12 23-36 14Z','#c4b16e')+
          circle(-5,-5,22,'#d39465')+pencil('M-11-6Q-7-16 1-7Q7 7-9 7Q-26 2-15-17M22-10l-4-13m13 13 7-14',ink,2)+circle(18,-23,3,ink)+circle(38,-24,3,ink)))+
        group(553,243,pot(0,0,45)+leaf(0,-5,-52)+leaf(0,-5,45)+(s.sprout?circle(0,-36,17,berry)+circle(0,-36,7,cream):''));
    }
    if(s.chapter===2){
      return prop(s,132,94,motion('hovering',turn(s.jelly?180:0,path('M-40 2Q-39-40 0-39Q39-40 40 2Q30 13 18 2Q10 13 0 2Q-10 14-20 2Q-30 12-40 2Z','#e5b5a6')+
        pencil('M-24-17q10-14 24-13',cream,4)+pencil('M-26 8q-11 10 0 21t-3 16M-7 9q-8 14 0 30M12 9q-7 12 1 27M28 9q-8 11 0 27','#92645b',3)+circle(-11,-8,2,ink)+circle(11,-8,2,ink))))+
        prop(s,593,214,path('M-32 43H32L19-6H-19Z',cream)+path('M-25 22h50l-4-15h-42Z',berry)+rect(-18,-33,36,27,s.beacon?'#ffe080':blue)+
          path('M-26-33L0-52 26-33Z',berry)+(s.beacon?motion('shine',pencil('M-34-13l-22 10m19-20h-26m33-9-19-9M33-12l19 9m-15-19h23m-30-10 19-9',ochre,6)):'') )+
        prop(s,297,445,shade(0,17,40)+pencil('M-10 2l-19 6-6 8M10 2l19 6 6 8M-11-3h-27M11-3h27',berry,4)+
          path('M-25 0Q-23-22 0-17Q22-22 25 0Q11 22-12 12Z','#d87e55')+circle(-9,-16,5,cream)+circle(9,-16,5,cream)+circle(-8,-16,2,ink)+circle(10,-16,2,ink)+
          (s.crab?motion('flutter',path('M-21-4Q-57-8-42-34L-33-22-24-35Q-10-22-21-4M21-4Q57-8 42-34L33-22 24-35Q10-22 21-4','#d46c49')):''))+
        group(736,285,path('M-43 0H43L28 17H-26Z','#ba835e')+path('M0 0V-42','none','stroke-width="3"')+
          (s.boat?path('M-5-40L-36-5H-5ZM5-30L32-5H5Z',cream):''));
    }
    return group(220,113,turn(-14,path('M0-43 36-9 0 34-36-9Z','#e7ad64')+path('M0-43 36-9H0V34L-36-9H0Z',berry)+
      (s.kite?motion('wag',path('M0 34q-6 17 14 24t3 26')+path('M-4 47l28 20V48L-4 67Z',mint)):'')))+
      prop(s,277,468,cat(s.keeper))+
      prop(s,580,269,s.moth?motion('hovering',wings(true)):path('M-40-19 0-5 40-19V19L0 5-40 19Z',mint)+rect(-7,-10,14,20,cream))+
      prop(s,682,477,shade(0,19,55)+turn(s.roller?20:-20,rect(-59,-6,118,12,'#be9467')+rect(-37,-17,74,34,'#e0af70')+pencil('M-31-10H29',cream,3)));
  }
  function bakery(s){
    const flame=x=>group(x,4,path('M-14 7Q-24-6-7-23L-6-9Q4-11 5-36Q26-9 13 8Q1 20-14 7Z','#e48748')+path('M-6 9L1-10 8 9Z','#ffde79','stroke="none"'));
    const bun=path('M-51 8Q-56-24-20-26Q27-36 45-13Q54-4 49 12Q0 29-48 14Z','#d9944d')+
      path('M-47-1Q-40-26-14-23Q28-27 43-10L39-4Q-16-17-47 4Z','#efb665','stroke="none"')+
      pencil('M-25-20l-10 14m32-17-11 15m33-14L9-6',cream,5)+pencil('M-38 10q38 8 76-2')+
      pencil('M-23-1l2 2m10 2 3-1m17 1 1 2m16-9 2-2m-4 8 3-1m-65 2 2 2m29-21 1 2',cream,1.8);
    const pan=(x,y)=>group(x,y,path('M0-35L-24 5H24Z')+path('M-26 5H26Q0 39-26 5Z','#e2b564'));
    let out=group(137,259,shade(0,138,100)+rect(-40,-126,80,99,'#cc8260')+
      pencil('M-37-108h74m-74 20h74m-74 19h74M0-126v18m-25 0v19m40 1v21','#f2c293',3)+
      path('M-94 121V0Q-92-77 0-79Q94-74 94 3V121Z','#d59668')+
      path('M-84 22V2Q-81-65 0-66Q78-66 84 0V22Z','#efba81')+
      pencil('M-68-24l14 10m-2-32 14 17m10-26 9 17m22-22v18m29-14-6 18m31-9-11 19m24 3-13 14')+
      path('M-61 21V0Q-60-40 0-42Q60-41 61 0V21Z','#63504a')+
      (s.oven?motion('shine',flame(-33)+flame(0)+flame(33)):'')+
      rect(-91,22,182,12,'#956746')+rect(-70,45,140,61,'#af6e55')+
      rect(-58,54,116,43,'#766351')+pencil('M-51 60h101M-49 91h98','#d49d73')+
      [-63,63].map(x=>circle(x,49,2,cream)+circle(x,101,2,cream)).join('')+pencil('M-43 75h86','#d5ae6c',6)+
      pencil('M-80 119v17m157-17v17',ink,9));
    out+=group(136,91,s.steam?motion('drift',path('M-19 34Q-43 28-26 9Q-50-12-20-18Q-23-42 8-34Q35-34 26-10Q50 11 20 16Q21 37-19 34Z',cream)+pencil('M-23 5q8-10 15-2m8-19q14-7 17 7')):'');
    out+=group(260,175,[-21,0,21].map(a=>turn(a,pencil('M0 51V-51',ochre,4)+[-43,-26,-9].map(y=>group(0,y,path('M0 6q-20-4-11-19Q1-10 0 6Q15 3 12-12Q2-9 0 6Z','#ebbd62'))).join(''))).join('')+
      (s.wheat?path('M0 16Q-38-10-31 17Q-32 37 0 16Q32 36 31 13Q32-10 0 16L-20 49-1 36 18 49Z',berry)+circle(0,16,7,'#efb46f'):pencil('M-22 17h44',ink,5)));
    out+=group(724,171,rect(-80,35,160,11,'#be946b')+path('M-32 34H32L7 14V-32H-7V14Z',mint)+
      turn(s.balance?17:0,pencil('M-58-26H58',ink,5)+pan(-53,9)+pan(53,9))+circle(0,-25,8,ochre));
    out+=shade(728,415,136)+group(726,336,rect(-125,0,250,68,'#bd8d5f')+
      path('M-136 4l10-22h253l11 22v26q-10 9-24 0q-13 12-24 0q-12 11-25 0q-14 10-25 0q-12 10-25 0q-14 11-25 0q-13 12-26 0q-12 10-25 0q-11 10-25 0q-12 10-26 0q-10 9-24 0Z',cream)+
      pencil('M-127 9H131M-128 21H131',berry,3)+
      pencil('M-109 15H106',berry,1.2)+pencil('M-113 54q30-4 58-1m-46 5h31m96-14 71-2m-38 7 50-1','#936e48')+pencil('M-104 68V82M104 68V82',ink,9));
    out+=prop(s,653,307,shade(0,17,54)+(s.bread?turn(180,bun):bun));
    out+=prop(s,789,304,shade(0,20,54)+rect(-47,-32,94,49,'#e8b377')+rect(-47,-10,94,10,'#bf6358')+pencil('M-45 5H45M-40 12l3-2m8 2 3-2m7 2 3-2m7 2 3-2m8 2 3-2m7 2 3-2m7 2 3-2m7 2 3-2',cream,2)+
      path('M-49-20V-34Q0-48 49-34V-20Q33-1 25-20Q15-5 0-18Q-10-2-21-20Q-36-5-49-20Z',cream)+
      (s.cake?[-25,0,25].map(x=>circle(x,-47,11,berry)+pencil('M'+x+'-53l4-11','#667960',3)).join(''):''));
    out+=group(562,221,turn(s.whisk?180:0,rect(-8,-54,16,51,mint)+path('M-6-3C-65 73 65 73 6-3ZM0-3C-23 68 23 68 0-3Z','none','stroke-width="3"')));
    out+=group(449,55,path('M0-54v25')+motion(s.pretzel?'swing':'',turn(s.pretzel?90:0,
      [ink,'#de924a','#fbc57a'].map((c,i)=>pencil('M-31 25C52-11 29-49-16-23C-54 0-58 32 0 29C62 31 55-5 16-23C-29-49-52-11 31 25',c,[16,12,2][i])).join(''))));
    out+=prop(s,386,437,shade(0,35,46)+rect(-32,-28,64,61,s.jam?'#e0c48e':'#b45145')+
      rect(-37,-39,74,14,mint)+rect(-24,-12,48,30,cream)+(s.jam?path('M-13 0L-4-7 10-5 16 4 4 13-9 9Z',ochre):circle(0,3,10,berry))+pencil('M-27-19v28',cream,3));
    out+=prop(s,579,438,shade(0,35,51)+path('M-35 31Q-59 17-23-26L-31-49Q0-43 29-48L22-26Q57 12 38 31Z',cream)+
      pencil('M-21-26H21M-18-18l-11 18m58 23 6-10','#a7835e',3)+
      (s.flour?path('M-14 10Q-13-5 0-5Q21-1 14 13Q0 23-14 10Z',blue)+[-17,-6,6,17].map(x=>circle(x,-11+Math.abs(x)*.27,4,blue)).join(''):pencil('M-16 2H16M-16 10H16',berry,4)));
    return out+group(249,397,cat(s.keeper))+group(337,219,sign(s.sign));
  }
  function observatory(s){
    const star=(x,y,r)=>group(x,y,'<g transform="scale('+(r/20)+')">'+path('M0-21 6-7 21-6 10 4 14 19 0 11-14 19-10 4-21-6-6-7Z','#ffd47d')+'</g>');
    let out=group(157,258,shade(0,139,92)+pencil('M-4 6L-72 137M0 6L70 134M0 6V144',ink,9)+
      pencil('M-5 7L-73 135M1 6L70 132M1 6V141','#ba875e',5)+
      turn(s.scope?25:-25,rect(-99,-12,55,24,ochre)+rect(-111,-17,14,34,blue)+
        path('M-63-19L99-35V35L-63 19Z',blue)+rect(-70,-24,15,48,ochre)+rect(77,-39,25,78,ochre)+
        pencil('M-46-11L68-22','#bdcfca',5)+pencil('M-49-6l103-10M-64-21v38M84-33v65',cream)+
        pencil('M62-30v59M67-31v60M-30-21v42M-25-21v42','#cbaf77',2)+pencil('M-43 13L70 21',ink,3)+
        '<ellipse cx="103" cy="0" rx="10" ry="38" fill="#8fc1c4"/>'+pencil('M104-23v17',cream,4))+circle(0,22,13,ochre)+circle(0,22,5,cream));
    out+=prop(s,130,96,circle(0,0,51,blue)+circle(0,0,41,'#f9df9b')+
      (s.moon?circle(14,-6,33,blue):circle(-16,7,10,'#dab877')+circle(5,20,5,'#dab877')+circle(13,-15,13,'#dab877')));
    out+=prop(s,302,94,rect(-55,-38,110,76,blue)+turn(s.stars?180:0,pencil('M-41 17L-18-22 8 11 36-14',cream,2)+
      [[-41,17],[-18,-22],[8,11],[36,-14]].map(([x,y])=>star(x,y,9)).join('')));
    out+=group(450,56,path('M0-54v24')+motion('swing',circle(0,0,32,'#dfa464')+pencil('M-29-12H29M-30 2H30M-26 14H26','#fbd994',6)+
      (s.saturn?'':turn(-19,path('M-33-14Q-93 0-34 12Q38 25 63 0Q66-11 33-14V-7Q73 1 0 4Q-65 3-33-7Z',cream)))));
    out+=group(741,168,rect(-94,-74,188,148,'#bd9162')+rect(-84,-64,168,128,'#4e6879')+
      circle(0,0,57,'none','stroke="#93a8a1"')+circle(0,0,40,'none','stroke="#93a8a1"')+
      pencil('M-69 0H69M0-57V57M-40-40L40 40M40-40L-40 40','#8da9ae')+
      star(s.chart?39:-39,-17,22)+star(8,32,12)+star(-57,38,7)+star(60,-46,7));
    out+=group(673,346,shade(0,68,64)+path('M-40 66H40L10 54V26H-10V54Z',ochre)+
      turn(-21,circle(0,-6,62,'none','stroke-width="5"')+circle(0,-6,54,'#8eb5be')+
      turn(s.globe?180:0,path('M-41-33L-17-48 9-40 1-25 26-7 3-1 17 12-6 38-14 10-34 0-22-14Z','#d2d599')+
        path('M30 5L40 20 22 29Z',cream))+pencil('M-51-6H51M-44-30Q0-20 44-30M-44 20Q0 11 44 20M0-59Q-50-7 0 47Q45-7 0-59Z','#e7e2bb',1.45)));
    out+=group(568,223,motion('drift',turn(s.comet?180:0,path('M-24 11L36-43 22-18 43-22-19 32Z','#f9e1a6')+star(-19,17,24))));
    out+=prop(s,341,413,shade(0,35,63)+turn(-10,rect(-60,-24,120,60,berry)+
      (s.book?path('M-57-29Q-31-39 0-23Q26-39 57-29V28Q20 20 0 32Q-25 19-57 28Z',cream)+path('M0-23V30')+
        pencil('M-44-14H-12M-44-4H-12M-44 6H-19M14-14H45M14-4H45M14 6H40'):star(0,5,22))));
    out+=group(812,342,shade(0,57,35)+
      (s.quill?turn(16,path('M-3 22Q-35-31 7-81Q28-59 10-32L21-35Q17-7-3 22Z','#fff3d4')+path('M-2 31L5-62M0-20l-12-12M0-9l11-9')):'')+
      rect(-26,14,52,39,blue)+rect(-17,5,34,13,'#ad9366')+pencil('M-19 24v17',cream,4));
    out+=group(335,235,circle(0,0,38,'#caa567')+circle(0,0,31,blue)+
      (s.visitor?motion('breathe',path('M-26 8L-24-25-10-12Q0-17 10-12L22-22 25 6Q17 25-7 22Z',cream)+circle(-9,0,4,ink)+circle(9,0,4,ink)+path('M-4 9H4L0 13Z',berry)):star(0,0,16)));
    return out+prop(s,536,448,cat(s.keeper))+group(134,449,shade(0,27,48)+group(0,s.stone?-29:0,motion(s.stone?'hovering':'',
      path('M-42 7L-30-19 0-29 38-7 31 20-10 25Z','#a59b92')+path('M-42 7L-17-6 0-29 5 5 31 20M-10 25L5 5-17-6','#8d827c')+
      pencil('M13-11l15 8m-60-1 8-12',cream,2))));
  }
  function render(s, opts={}) {
    const p=opts.prefix||'corridor';
    const palettes=[['#fff5dd','#dae7ce','#efdab8'],['#eef1d1','#c8dcad','#ede2bb'],['#ddede7','#b1d3d2','#ecdebd'],['#f8e6d8','#e2c1a6','#f3dbaf'],['#ffe6be','#f3d0ad','#f1d397'],['#d0dbdf','#acc3ce','#eddbbd']];
    const [wall,side,floor]=palettes[s.chapter];
    let out=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${opts.viewBox||'0 0 900 540'}" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" preserveAspectRatio="xMidYMid meet">`;
    out+=`<defs><pattern id="${p}-grain" width="39" height="31" patternUnits="userSpaceOnUse"><path d="M3 7h2m14 11h1m8-13h2m-20 23h2m25-8h1" stroke="#847d65" stroke-width=".8" opacity=".18"/></pattern><pattern id="${p}-hatch" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 9 9 0" stroke="#7b8875" stroke-width=".8" opacity=".15"/></pattern></defs>`;
    const light=['#f6dcaf','#faebbd','#dce4ce','#f7d5a4','#f7cb88','#c7d5d1'][s.chapter];
    if(s.layout&4)out+='<g transform="translate(900 0) scale(-1 1)">';
    out+=rect(0,0,900,540,'#f4efdf','stroke="none"');
    out+=path('M0 0H900L584 134H316Z','#eae8d8')+path('M0 0 316 134V332L0 416Z',side)+path('M900 0 584 134V332L900 416Z',wall)+rect(316,134,268,198,wall)+path('M0 416 316 332H584L900 416V540H0Z',floor);
    out+=path('M0 27 308 149V328L0 397M900 26 593 147V329L900 397M320 138h260v191H320Z','none','stroke="#7b8674" stroke-width=".8" opacity=".5"');
    out+=path('M0 351 316 291H584L900 351','none','stroke="#9fab95" stroke-width="3"');
    // Cast light crosses the floor behind the clues, never over them.
    out+=path('M0 411 306 333H407L796 540H374Z',light,'stroke="none"');
    out+=path('M45 404 114 385 414 540H317ZM139 379 187 367 532 540H452Z','#fbebcc','stroke="none"');
    // Floorboards share a vanishing point with the foot of the walls.
    out+=path('M0 416 316 332H584L900 416V436L582 347H318L0 436Z','#98734820','stroke="none"');
    // End each seam at the drawing edge, including when the stage is wider than the SVG.
    for(const [x,y,end] of [[0,406,325],[0,458,367],[105,540,408],[450,540,450],[795,540,492],[898,458,533],[898,406,575]]){
      out+=path(`M${x} ${y}L${end} 332`,'none','stroke="#a58a6b" stroke-width="1.1" opacity=".66"');
      out+=path(`M${x+2} ${y}L${end+1} 332`,'none','stroke="#fff4d8" stroke-width="1.6"');
    }
    for(const [y,left] of [[350,248],[378,143],[440,0],[493,0]]) {
      out+=path(`M${left} ${y}Q446 ${y+1} ${900-left} ${y}`,'none','stroke="#ae936c" stroke-width="1.2" opacity=".65"');
      out+=path(`M${left} ${y+2}H${900-left}`,'none','stroke="#fff4dd" stroke-width="1.6"');
    }
    out+=path('M99 516q40-4 64-1m8 1h53m-49 6q31-2 51-1m-21-63h66m-32-5h16m302 18q43 3 72-2m-14 7h37m-14 31h122m-37 6h23M393 390l33 1m-7 4h21m18-19h33','none','stroke="#a88960" stroke-width="1.2" opacity=".44"');
    out+=path('M0 399 316 322H584L900 399V416L584 332H316L0 416Z','#d1bd98','stroke="#918266" stroke-width="1.4"');
    out+=path('M0 401 316 324H584L900 401','none','stroke="#fff3d8" stroke-width="2"');
    out+=path('M0 0H900L835 28 69 30Z','#aa9c7824','stroke="none"');
    out+=path('M0 9 316 139H584L900 9','none','stroke="#fff9e4" stroke-width="4"');
    if(s.chapter===0){
      out+=path('M11 310 302 262M596 263 886 310','none','stroke="#b0baa3" stroke-width="1"');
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
      out+=path('M0 351 316 292H584L900 351V386L584 312H316L0 386Z','#b1c4bb','stroke="#94aaa0"');
      out+=path('M24 348v31M70 339v29M116 331v27M162 323v25M208 315v23M254 306v20M300 297v17M600 297v17M646 306v20M692 315v23M738 323v25M784 331v27M830 339v29M876 348v31','none','stroke="#8fa79d" stroke-width="1"');
      out+=path('M389 332V196q0-48 61-49q61 0 61 49v136','none','stroke="#aaa37f" stroke-width="6"');
      out+=path('M21 503h80m-48-6h36m685-19h52m-19 7h37m-458-91h42m-35-4h21','none','stroke="#a7aa93" stroke-width="1"');
    }
    if(s.chapter===3){
      out+=path('M0 57 316 158H584L900 57V72L584 171H316L0 72Z','#c5b59b','stroke="#9c957d" stroke-width="1.5"');
      out+=path('M92 0 351 134h15L124 0ZM808 0 549 134h-15L776 0Z','#c5b59b','stroke="#9c957d" stroke-width="1.5"');
      out+=group(838,298,path('M-24-45h40v63h-40Z','#ede2c6','transform="rotate(6)"')+path('M-17-9 0-26 11-6-4 5Z','none','stroke="#8d9a83" stroke-width="1"')+rect(-13,-51,21,9,'#c1c4a6','stroke="none" opacity=".8"'));
      out+=path('M591 218h39m-37-6v12m8-12v6m8-6v9m8-9v6m8-6v12','none','stroke="#a09578" stroke-width="1.2"');
    }
    if(s.chapter===4) {
      out+=path('M0 80L310 181M590 181L900 80','none','stroke="#a46648" stroke-width="8"');
      for(let i=0;i<7;i++)out+=group(16+43*i,92+14*i,path('M0 0L38 12 13 41Z',i%2?cream:'#d78b6a'));
      out+=path('M350 328V210Q350 121 450 122Q550 121 550 210V328','none','stroke="#c3835c" stroke-width="8"');
    }
    if(s.chapter===5){
      out+=path('M0 0Q91 100 323 129L578 129Q830 91 900 0Z','#91a7af')+
        pencil('M112 0Q184 88 364 130M788 0Q716 88 536 130M0 391L302 317M900 391L598 317','#7d7366',5);
    }
    // Three light studies, behind props. No colour wash over the active clues.
    if(s.period!=null){
      const p=s.period;
      out+=rect(0,0,900,540,['#fff3c416','#ec89532d','#31416a55'][p],'stroke="none"')+
        path(['M0 420L235 357 545 540H202Z','M900 420L681 360 213 540H600Z','M318 540L415 332 480 332 568 540Z'][p],
          ['#fffce993','#ffdf90a6','#bbe8ff94'][p],'stroke="none"');
      for(const x of [35,865])out+=group(x,54,path('M0-54v28')+
        circle(0,0,29,['#fffad3','#fbac68','#52628a'][p])+
        (p===2?path('M10-19Q-11-2 12 16Q-8 24-17 6Q-22-16 10-19Z',cream):
        circle(0,0,p?13:19,p?'#feeda4':'#f5bd58')));
    }
    out+=rect(392,165,115,167,'#b59570')+rect(399,171,101,161,'#ead4a9')+
      path('M405 331V178L494 177 493 331Z',['#81af9b','#a6b87d','#85adb8','#d2a172','#b86d4d','#6f849c'][s.chapter])+
      path('M409 325V182H489M410 244h78','none','stroke="#e0e4c4" stroke-width="2"')+
      rect(416,187,66,49,'#d6e3d5')+
      path('M419 227l30-37h11l-31 43h-10Zm21 6 32-42h5l-31 42Z','#f7f6de','stroke="none"')+
      path('M448 187V235M419 311l1-30h59v30ZM412 321h74','none','stroke="#718876" stroke-width="1.5"')+
      path('M422 308v-24h54m-70-99v65m78 28v38','none','stroke="#dce1bf" stroke-width="1.8"');
    out+=path('M351 128 305 89h290l-46 39Z','#e0d8bb')+path('M365 113 347 98h206l-17 15Z','#f7efce')+path('M365 118h170','none','stroke="#aca98b" stroke-width="1"');
    out+=path('M10 15 308 141v180L10 395Z',`url(#${p}-hatch)`,'stroke="none" opacity=".5"');
    out+=[post,glass,tide,paper,bakery,observatory][s.chapter](s)+extras(s);
    out+=path('M22 492l22-11m-9 18 15-7m809-32 18 12m-24-6 16 12M335 152h16m192 172h22M60 53l19 7m743-10 16-7','none','stroke="#969b85" stroke-width="1" opacity=".7"');
    out+=rect(0,0,900,540,`url(#${p}-grain)`,'stroke="none" pointer-events="none"');
    if(s.layout&4)out+='</g>';
    for(const [x,y] of opts.highlights||(opts.highlight?[opts.highlight]:[]))out+=circle(x,y,60,'none','stroke="#a33022" stroke-width="4" stroke-dasharray="9 6" pointer-events="none"');
    return out+'</svg>';
  }
  return Object.freeze({render,anchor});
});
