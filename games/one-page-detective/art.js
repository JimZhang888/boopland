(() => {
  'use strict';
  // Index pins sit beside the exhibits. Leaders point back to the original clues.
  const pins = {
    cafe: [[21,16],[85,23],[54,87],[61,17],[30,89],[7,50]],
    gallery: [[7,15],[92,16],[61,8],[40,89],[64,60],[7,80]],
    greenhouse: [[65,15],[41,51],[8,12],[73,91],[93,31],[19,83]]
  };
  function scene(name, points) {
    const leaders = points.map(([x,y],i) => {
      const [u,v] = pins[name][i];
      return `<path d="M${u*7.6} ${v*4.8} L${x*7.6} ${y*4.8}" stroke="#513c2c" stroke-width="2.4" stroke-dasharray="4 5"/><circle cx="${x*7.6}" cy="${y*4.8}" r="4" fill="#7c5339" stroke="#fff8e3"/>`;
    }).join('');
    return `<svg viewBox="0 0 760 480" aria-hidden="true">
      <image href="./${name}.webp" width="760" height="480"/>
      <g stroke-linecap="round">${leaders}</g>
    </svg>`;
  }
  // Each row belongs to a case. Witnesses can appear in any order.
  function portrait(id, caseIndex) {
    return `<svg class="portrait" viewBox="0 0 100 100" aria-hidden="true">
      <svg viewBox="${id*100} ${caseIndex*100} 100 100" overflow="hidden">
        <image href="./witnesses.webp" width="300" height="300"/>
      </svg>
    </svg>`;
  }
  window.DetectiveArt = {scene,portrait,pins};
})();

(() => {
  // Small still lifes for the six exhibits. Ink outlines and highlights sit
  // inside a 120×100 safe area so the whole object is also a touch target.
  const ink='#76563f';
  const strokes=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
  const gold='<path fill="#f2cd81" d="M34 32Q31 16 49 16L71 15Q88 17 84 32L76 28Q77 20 59 22Q42 21 42 31Z"/>';
  const drawings={
    wax:`<path fill="#b45c40" d="M61 12Q73 11 79 19Q99 23 96 41Q107 60 90 68Q83 93 60 85Q29 97 26 75Q9 54 24 41Q21 19 43 21Z"/>
    <circle cx="59" cy="50" r="29" fill="#d87755"/><circle cx="59" cy="50" r="24" stroke="#ffcf91"/>
    <path fill="#f6b87d" d="M44 64Q35 31 78 33Q79 63 44 64M40 69L69 40M52 57L52 43M58 52L69 51"/>`,
    star:`<path d="M60 23C92 -3 27 -6 60 23" /><path fill="#f4ca75" d="M59 13L74 38L104 40L83 61L89 88L59 76L30 88L36 58L15 39L46 36Z"/>
    <path d="M59 13L59 55L104 40M59 55L30 88M59 55L89 88M59 55L15 39" stroke="#af7641"/>
    <path fill="#fff4bb" stroke="none" d="M58 19L47 38L19 40L58 53ZM64 57L84 81L80 59Z"/>`,
    ticket:`<g transform="rotate(-15 62 50)"><path fill="#e5a180" d="M10 23L110 24L109 44Q98 50 110 58L110 76L9 75L9 58Q21 49 10 42Z"/>
    <path fill="#ffe5b9" d="M19 30L78 31L77 68L19 67Q34 49 19 30Z"/><path d="M85 26V74" stroke-dasharray="3 4"/>
    <path d="M34 39H67M35 44H59" stroke-width="3"/>${strokes(5,i=>`<circle cx="${35+8*i}" cy="57" r="2.3" fill="#8d5942"/>`)}
    <path d="M95 33V66M99 33V66" stroke-width="2.5"/></g>`,
    book:`<path d="M12 21Q37 15 59 26Q84 14 107 19L112 82Q84 79 58 86Q29 78 8 83Z" fill="#6d8978"/>
    <path d="M16 16Q44 14 59 23Q85 12 104 16L107 76Q77 73 59 82Q35 73 13 76Z" fill="#fff2ce"/>
    <path d="M59 23V81M54 24V78" stroke="#b99267"/><path d="M71 20L72 53L76 49L80 52V17Z" fill="#b96347"/>
    ${strokes(6,i=>`<path stroke="#b3936b" d="M22 ${29+i*7}l${i%3===0?19:27} 2M83 ${31+i*7}l15 -2"/>`)}`,
    flag:`<path fill="#d09755" d="M35 12L46 91L51 90L40 11Z"/><circle cx="37" cy="10" r="6" fill="#f2c776"/>
    <path fill="#cd7361" d="M40 17Q66 4 77 18Q88 25 108 18L95 40L106 59Q85 66 69 54Q60 49 46 58Z"/>
    <path stroke="#ffe2ac" d="M45 22Q62 11 77 24Q90 30 100 25M49 52Q60 42 72 51Q85 60 97 55"/>
    <path fill="#ffeca5" d="M52 31l9 -1 3 -8 5 9 9 1 -7 6 1 8 -8 -5 -8 5 2 -10Z"/>`,
    clock:`<circle cx="60" cy="13" r="10" stroke-width="4" stroke="#b17a3c"/><rect x="52" y="13" width="16" height="10" rx="2" fill="#daa351"/>
    <circle cx="60" cy="56" r="37" fill="#d59d55"/><circle cx="60" cy="55" r="32" fill="#fff2d0"/>
    ${strokes(12,i=>`<path d="M60 27v5" transform="rotate(${i*30} 60 55)"/>`)}
    <path d="M60 55L48 46M60 55L72 36" stroke-width="3"/><circle cx="60" cy="55" r="3" fill="#d27147"/>`,
    bell:gold+`<circle cx="59" cy="74" r="12" fill="#be8547"/><path fill="#e6ac5c" d="M18 75Q32 62 31 49C33 12 87 14 88 48Q88 61 102 74Q60 81 18 75Z"/>
    <path fill="#ffdb88" d="M18 71Q62 77 101 70L102 76Q58 82 16 76Z"/>
    <path stroke="#ffedba" stroke-width="5" d="M42 55Q42 37 55 33"/><path d="M77 38Q85 48 83 57M28 65Q65 70 91 65"/>`,
    wheel:`<circle cx="60" cy="50" r="42" fill="#886249"/><circle cx="60" cy="50" r="35" fill="#e7bd82"/><circle cx="60" cy="50" r="30" fill="#fff4dc"/>
    ${strokes(8,i=>`<path fill="#dda363" d="M57 50L58 19L63 20L62 50Z" transform="rotate(${i*45} 60 50)"/>`)}
    <circle cx="60" cy="50" r="10" fill="#bc8849"/><circle cx="60" cy="50" r="5" fill="#f4d994"/>`,
    lamp:gold+`<path fill="#608070" d="M29 33L43 25L47 17H72L79 26L92 34L89 40H31Z"/><path fill="#ffe8a3" d="M36 40Q27 72 39 76H83Q93 70 85 40Z"/>
    <path d="M51 74Q39 64 58 48C55 57 78 61 67 74Z" fill="#e48a40"/><path d="M40 41L78 74M82 41L41 74"/>
    <path fill="#6a8a79" d="M37 75H84L92 86L88 90H30L29 86Z"/><path d="M37 83H81M43 32H69" stroke="#cee1b0"/>`,
    scale:`<path d="M21 83L31 34H89L99 84L97 89L23 90Z" fill="#86a7a0"/><path d="M6 17Q58 21 114 17Q106 41 32 34Q15 33 6 17Z" fill="#ebbb80"/>
    <circle cx="60" cy="60" r="21" fill="#fdefc9"/>${strokes(7,i=>`<path d="M60 43v4" transform="rotate(${(i-3)*27} 60 60)"/>`)}
    <path d="M60 60L69 49" stroke="#ba5a3d" stroke-width="3"/><circle cx="60" cy="60" r="3" fill="#b96945"/>`
  };
  function sketch(icon,minutes=605) {
    if(!drawings[icon]) return `<img alt="" src="./${icon}.webp">`;
    const svg=icon==='clock'? drawings.clock.replace('<path d="M60 55L48 46M60 55L72 36" stroke-width="3"/>',
      `<path d="M60 55V40" transform="rotate(${minutes/2} 60 55)" stroke-width="3"/><path d="M60 55V33" transform="rotate(${minutes*6} 60 55)" stroke-width="2"/>`):drawings[icon];
    return `<svg aria-hidden="true" viewBox="0 0 120 100" style="stroke:${ink};stroke-width:1.8"><ellipse cx="58" cy="89" rx="42" ry="5" fill="#925829" opacity=".13" stroke="none"/>${svg}</svg>`;
  }
  DetectiveArt.sketch=sketch;
})();
