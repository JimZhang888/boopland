/* Original pencil-and-wash illustrations. No remote assets. */
(function(){
  const ink='#556052',green='#a7ba97',blue='#a8bdc2',ochre='#d9bd8c',rose='#c9a190',paper='#f9f5e7';
  const p=(d,f='none',extra='')=>`<path d="${d}" fill="${f}" ${extra}/>`;
  const circle=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
  const tree=p('M45 79V51h8l1 28Z','#bb9e76')+p('M24 60q-8-6 3-18 2-9 10-10 1-8 11-18 9 8 12 18 10 3 12 13 11 12 3 16-15 6-25 0-12 5-26-1Z',green)+p('M49 26v36m0-13-11-9m11 2 8-8m0 19 9-5m-34 5 6 2','none','opacity=".7"');
  const rock=p('m20 69 9-27 24-11 25 18 4 24-29 9Z','#bdc2b5')+p('m29 42 23 9 1 31m-1-31 26-2M32 62l9 2m19 3 12-4');
  function person(type){
    const guard=type==='guard',ranger=type==='ranger';
    const hair=p('M36 27q-5-7 1-14 6-9 16-7 10 2 12 14l-7-2-5-5q-5 6-13 7l-1 8Z',guard?'#a9b4af':ranger?'#706352':'#917354')+
      p('M40 15q5-7 13-6m3 3 4 4','none','opacity=".65"');
    const features=p('M45 25v1m10-2v1','none','stroke-width="2.3"')+
      p('m50 27-1 3 2 0m-6 3q5 2 8-1')+p('m42 30 2 0m11-1 2-1','none','stroke="#b88571"');
    const clothing=p('m34 79 3-22 24-1 6 23-10 3-7-18-4 18Z',blue)+
      p('m29 57 6-22 24-1 12 23-18 6Z',guard?blue:ranger?green:rose)+
      p('m37 46-3 10m25-12 5 11m-25 3 16 2','none','opacity=".65"');
    const gear=guard?p('M76 84V16m-6 4 6-15 6 15Z','#c5c8ba')+
      p('m26 45 13 4-1 19-11 7-11-10 1-19Z',green)+p('M27 50v18m-7-11 15 2'):
      ranger?p('M75 21q24 28-2 53l-1-53M67 47h23m-5-3 6 3-6 3'):
      p('M23 41 18 68m-3-3 8 2m-4 1-2 13');
    return clothing+circle(50,25,12,'#edd2ad')+hair+features+
      p('m38 36 12 5 9-5-5 12-14-5Z',ochre)+p('m43 41 8 3','none','opacity=".6"')+gear;
  }
  function house(kind){
    const mill=kind==='mill',tower=kind==='tower',beacon=kind==='beacon';
    if(beacon)return p('m30 83 8-47h27l9 47Z',ochre)+p('M34 33h34v10H34z',paper)+p('M37 33V17h27v16M32 17 50 6l19 11Z',blue)+circle(50,26,6,'#edd79e')+p('M42 40 35 81m24-39 8 39m-20-25h7v17h-7M23 24l-14-4m17 12-14 6m63-15 16-4m-17 13 15 7');
    if(tower)return p('m31 83 5-50h31l6 50M29 35h44V20H29Zm5-15V10m14 10V8m17 12V10',ochre)+p('m36 78 29-41M36 49l31 25M28 37l45 1M49 24v8');
    return p('M24 78V39l26-21 28 22v38Z',kind==='smelter'?'#b4b6a7':ochre)+p('m15 43 35-31 37 32-7 5-30-26-29 26Z',rose)+p('M42 78V55h17v23M29 48h7v10h-7m34-10h7v10h-7M21 81l62 1M30 70l7 1')+(mill?p('M50 42 31 15l-8 6 27 21 27-19-7-8-20 27-26 22 7 7 19-29 22 27 9-7Z',paper)+circle(50,42,4,ochre):'');
  }
  const paths={
    villager:person('villager'),guard:person('guard'),ranger:person('ranger'),
    forest:`<g transform="translate(-18 7) scale(.8)">${tree}</g><g transform="translate(27 15) scale(.7)">${tree}</g>${tree}`,
    meadow:p('M10 78q30-23 80-3l-5 10H15Z','#dce4c9')+p('M21 77 18 59m4 10 9-9M44 74l3-31m-1 16-10-9m11 3 12-9M73 76l-2-23m0 12 10-6')+circle(17,52,5,rose)+circle(37,48,4,ochre)+circle(61,40,5,rose)+circle(70,49,4,ochre)+p('m30 83 8-6m18 6 5-9'),
    quarry:rock+p('M19 30 33 12m-8 4 13 12m29-8-6 11M18 84l-8-7 8-8 10 10Z','#d7d4c6'),
    river:p('M18 10q43 10 19 31T62 88H87q-51-26-24-47T45 10Z',blue)+p('M27 20q27 7 16 18m12 15q-8 11 9 19M72 80l7 3M13 65l5-20 5 21m-8-10-9-9M77 20l3-13 6 15'),
    ruins:p('M17 80V34h18v46m30 0V34h17v46M15 34l3-13 68 1 1 12Z','#c0c6b8')+p('M30 23 44 6l9 14m4-8 11 10M25 42h9m31 12 12 1M17 65h12m43 6h10M36 80l7-12h13l9 12Z',paper)+p('M10 84q35-7 79 0M20 79l-4-21m2 12-8-7m59 13 6-19'),
    cave:p('m8 81 10-40 26-29 27 12 20 57Z','#bdc3b3')+p('M29 81q1-45 23-47 25 8 20 47Z','#6b776b')+p('M17 50 32 32l14-12m17 11 12 12M38 71l5-15 7 14-4 11Z','#b3c8cc'),
    berry:p('M28 47q13-22 24-22 8 8 7 26M48 27l10-9 12 4-13 11Z',green)+[ [27,59],[44,52],[62,60],[37,74],[57,76] ].map(([x,y])=>circle(x,y,10,'#bd8c8b')+p(`M${x-3} ${y-4}h3`)).join(''),
    fish:p('M13 51q28-34 58-3l16-17-2 38-15-12q-30 25-57-6Z',blue)+p('M59 40q-9 13 0 26M32 42l8-12 10 6m-21 25 10 12 9-7')+circle(22,49,2,ink)+p('M15 55h9m15-11 7 4m-9 4 9 3'),
    bread:p('M15 68q-2-42 35-43 37-2 36 41-34 24-71 2Z',ochre)+p('m30 33-3 16m21-21-3 19m20-16-5 18M16 65q34 14 69-3m-59 11 9 2'),
    stew:p('M17 47h68q-2 35-34 35-28 0-34-35Z',rose)+p('M12 46q35-15 78 0-38 15-78 0Z',ochre)+p('M33 28q-9-7 0-15m18 12q-6-8 0-16m20 20q-7-7 0-13')+circle(37,45,4,green)+circle(59,44,5,green)+p('m73 43 12-25',paper),
    seed:p('M22 72q-7-18 8-30 10 21-8 30Zm26-15q-11-20 5-31 13 20-5 31Zm20 21q-9-20 8-31 10 23-8 31Z',ochre)+p('m23 67 5-20m22 4 3-19m16 41 5-19'),
    fiber:p('m29 82 9-64m3 64 5-72m6 70 5-65m4 63 9-55m-23 11-9-13m8 24 12-11M30 55l8-8m19 14 12-8')+p('m26 58 41 4-3 8-39-4Z',ochre),
    wood:p('m16 52 47-27 21 15-46 30Z',ochre)+p('m16 52 3 19 19 12 46-28V40L38 68Z','#c7a981')+p('m38 68 1 15M24 55l41-24M46 67l27-15M47 73l23-13')+circle(27,66,5,'#e3cc9f'),
    stone:rock,
    clay:p('m17 72 8-29 24-16 20 8 14 37-34 10Z','#c7a48d')+p('m25 44 24 12 20-20M49 56v26m-20-19 9 5m22-9 13 7'),
    ore:rock+p('m32 45 13-7 8 14-12 8Zm25 20 12-10 6 13-11 5Z','#9d9a8c'),
    map:p('m16 21 24 5 24-7 21 5-1 58-22-7-23 8-24-8Z',paper)+p('m40 27-1 55m25-61-2 53M23 63q5-27 25-18t26-14', 'none','stroke-dasharray="3 4"')+p('m68 28 10 9m-10 0 10-9M23 35l7 4 3-8'),
    herb:p('M35 83q20-21 18-65m-6 43-20-8m25-12 20-9')+p('M46 64q-29 7-25-17 26-3 25 17Zm5-20q3-26 25-20 4 21-25 20ZM52 30Q31 16 45 5q17 6 7 25Z',green)+p('m21 50 20 10m17-24 11-6'),
    crystal:p('m22 63 5-31 15-13 17 31-7 30Z','#b1c9cb')+p('m52 80 3-39 17-19 14 34-8 20Z','#c4d4cf')+p('m42 19-1 41 11 20m-30-17 19-3 18-10m13-28-5 39 11 15M55 41l12 20 19-5'),
    grain:p('m32 84 12-70m13 70 12-67')+[25,36,47,58].map(y=>p(`M${46-y/12} ${y}q-17-17-20-6 2 14 19 14m21-1q16-20 20-8-1 12-19 16`,ochre)).join(''),
    flour:p('m30 23 35-2-7 18q29 41 7 44H30q-21-9 8-44Z',paper)+p('m31 34 33-1m-29 8 24-2m-24 29 12-17 13 18Zm12-14v19M26 77l9 2'),
    coal:p('m12 71 15-35 23 13-4 32Zm36 9 6-46 26 9 9 28Z','#73796e')+p('m28 40 5 23-15 8m39-29 15 13 10-8M59 62l18 8','none','stroke="#bcc0ad"'),
    iron:p('m16 54 18-24h45l7 24-17 24H22Z','#acb9b4')+p('m16 54 51 1 19-1M34 30l33 25 2 23m-40-35 7 5m9 1 12 1'),
    plank:p('m15 47 56-26 17 13-55 29Zm0 18 55-25 18 12-55 28Z',ochre)+p('m24 48 47-22m-45 41 43-22m-33 7 12-6M15 65v8l18 13 55-26v-8M33 80v6'),
    brick:p('m15 60 23-13 30 9-22 15Zm23-29 24-12 27 11-24 14ZM15 60v19l32 9 23-14V56M38 31v18l28 9 23-15V30',rose)+p('m47 71 1 17m18-44v14m-43 8 12 4'),
    rope:p('M27 75C-3 31 47 6 69 30c20 24-4 56-27 45-22-10-13-40 7-39 21 1 18 27 2 27-13 0-11-15-3-15m-8 27-12 10m-5-6 10 10', 'none','stroke="#b29b71" stroke-width="7"')+p('M27 75C-3 31 47 6 69 30c20 24-4 56-27 45-22-10-13-40 7-39 21 1 18 27 2 27-13 0-11-15-3-15'),
    spear:p('m24 87 42-63','none','stroke="#9b8664" stroke-width="5"')+p('m58 28 22-18-7 26Z','#bdc6bb')+p('m63 29 9 7m-11-4 9 7'),
    bow:p('M28 13q65 28 1 73l-1-73', 'none','stroke="#9b8664" stroke-width="4"')+p('M27 14 29 86m-12-35 67-8m-9-5 10 5-8 7m-52-2-6-6m8 9-6 5'),
    bandage:p('m20 38 28-17 35 45-31 17Z',paper)+p('m24 44 29-17m-22 26 28-17m-21 26 29-17m-23 24 28-17m-21 25 28-17')+p('m42 45 8-5 10 13-8 5Z',rose),
    lens:circle(49,45,28,ochre)+circle(49,45,23,'#c7dbda')+p('m65 66 17 19-8 6-17-19Z',ochre)+p('m35 44 15-16m-7 26 19-20m-28 6 4-4','none','stroke="#fffdf3" stroke-width="4"'),
    workbench:p('m16 42 47-15 24 14-46 16Z',ochre)+p('m16 42 1 10 23 13 47-15V41M23 56l-2 27m52-28 4 25M41 64l1 23M28 68l43-8')+p('m41 31 13-18 12 6-12 18Z',blue)+p('m49 16 10 6'),
    garden:p('m12 59 48-22 31 28-46 24Z','#bba88b')+p('m18 62 46-20m-34 30 45-21m-35 28 44-20')+p('M32 58V36m0 9q-20 1-12-14 13 0 12 14m0-4q0-17 14-15 7 15-14 15M64 63V45m0 10q-14 1-13-11 13-2 13 11m0-6q1-14 13-11 2 12-13 11',green),
    mill:house('mill'),hut:house('hut'),smelter:house('smelter'),tower:house('tower'),beacon:house('beacon'),
    oven:p('M18 80V46q1-30 33-30 32 1 33 30v34Z','#c6ae94')+p('M35 80V54q15-21 31 0v26Z','#71766b')+p('M22 43h58M30 28h43M20 61h14m32 0h16M51 17v12m-14 0v15m29-16v15M48 69l-6 10 18-2-6-15Z',ochre),
    palisade:[18,32,46,60,74].map(x=>p(`M${x} 82V28l6-14 6 14v54Z`,ochre)).join('')+p('M13 42h79v8H13Zm0 24h79v8H13Z','#c2a57a')+p('m22 32 2 7m25-14 2 12m29-6v8'),
    wolf:p('m13 56 14-20 30 4 12-19 9 14 14 11-11 11-14 1-3 22H54l-4-17-17-4-9 21H14l6-27Z','#b0b7aa')+p('m14 55-9-12 17 3m47-21 0 16 9-5')+circle(78,43,2,ink)+p('m32 44 12 5m20 5 8-5'),
    raider:person('guard').replaceAll(blue,'#bd9d90').replaceAll(green,'#b3aa8c')+p('M38 21h21v7H38Z','#6b7065'),
    wraith:p('M19 84q15-12 10-39-4-32 22-35 30 5 24 36-4 22 14 39l-18-8-12 9-13-10-15 9Z','#b4c3c0')+p('M39 26q12-6 24 1l-3 17-19-2Z','#69796f')+p('M44 33h4m9 0h4','none','stroke="#eee9c7" stroke-width="3"')+p('M34 57q12 4 4 18m25-21 6 18m-22-3 5 11')
  };
  window.CardArt=function(type,cls='') {return `<svg class="card-art ${cls}" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="50" cy="87" rx="35" ry="3" fill="#9eac8d" opacity=".15" stroke="none"/>${paths[type]||rock}</svg>`;};
})();
