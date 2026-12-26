(() => {
  'use strict';
  const svg=(body,box='0 0 24 24')=>`<svg viewBox="${box}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const marks={
    back:'M10 5 3 12l7 7M4 12q8-1 17 0',
    prev:'M15 5 8 12l7 7', next:'M9 5l7 7-7 7', down:'M5 9l7 7 7-7',
    close:'M5 5l14 14M19 5 5 19', pause:'M8 5v14M16 5v14',
    help:'M9 9c.4-5 9-3 5.5 1-1 1-2.6 1-2.6 4M12 17h.1M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0',
    sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
    mute:'M3 9h4l5-5v16l-5-5H3zM16 10l5 5M16 15l5-5',
    undo:'M8 4 2 10l6 5M3 10q8-2 13 0c7 2 5 11-3 10',
    hint:'M8 16c0-3-3-3-3-8C5 0 19 0 19 8c0 5-3 5-3 8zM9 19h6M11 22h2M10 9l2 2 2-2M12 11v4',
    retry:'M4 4v6h6M4 10a8.5 8.5 0 1 1 .2 5',
    review:'M20 5H5q-2 0-2 3v10q0 2 3 2h12q3 0 3-3V7q0-2-1-2ZM10 9l5 3.5L10 16Z',
    map:'M2 6 9 3l6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6 3V6',
    check:'M4 12l6 6L20 6', flag:'M5 22V3c5-3 9 3 15 0l-2 5 2 5c-6 3-10-3-15 0',
    star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
    swap:'M3 8h17l-4-5M21 16H4l4 5',
    gift:'M3 9h18v4H3zM5 13v8h14v-8M12 21V9c0-10-11-6-5-2l5 2c0-9 10-7 6-3z',
    sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
    crown:'M2 6l5 4 5-7 5 7 5-4-3 11H5zM6 20h12'
  };
  const icon=id=>svg(`<path d="${marks[id]}"/>`);
  function glyph(c,side=0,to) {
    let lines='';
    for (const [dx,dy] of GiftRules.cards[c]) {
      if (to!=null && dx!==to) continue;
      const x=26+dx*(Math.abs(dx)===2?10:16), y=dy===0?22:6;
      const y0=dy===0?22:36;
      const angle=Math.atan2(y-y0,x-26)*180/Math.PI;
      lines+=`<path d="M26 ${y0} L${x} ${y}"/><path d="M-8 -7 0 0-8 7" transform="translate(${x},${y}) rotate(${angle})"/>`;
      if (dy===2) lines+=`<circle cx="${(x+26)/2}" cy="21" r="3.6" fill="#fff5d9" stroke-width="2.5"/>`;
      if (Math.abs(dx)===2) lines+=`<path d="M${26+dx*5-3} 18l6 6"/>`;
    }
    return svg(`<g stroke-width="4.2" transform="${side?'translate(0 42) scale(1 -1)':''}">${lines}<circle cx="26" cy="${c===3?22:36}" r="4.5" fill="currentColor" stroke="none"/></g>`,'0 0 52 42');
  }
  function tile(i,kind) {
    const a=10+i*37%4,b=2+i*13%3;
    const base=`M${a} 3Q53 ${b} 88 3Q97 3 97 13L96 86Q96 96 86 96Q53 97 13 96Q3 96 3 86L3 ${a}Q3 3 ${a} 3Z`;
    let detail=`<path d="M9 20Q8 10 15 9L32 8" stroke="#fffdf0" opacity=".84"/><path d="M74 91l4-4m3 4 6-6" stroke="#997349" opacity=".22" stroke-width="1"/>`;
    if(kind==='water'||kind==='bridge'){
      detail=`<g stroke-width="2"><path stroke="#f5ffff" d="M13 35q7 6 15 0q6-4 12-1M44 69q6-4 12 0t14 0 14 0M75 23l7-1"/><path stroke="#609391" opacity=".65" d="M24 50q7-5 13 0t12 0M51 43q5 4 11 0t14 0M25 81l11-1"/></g>`;
    }
    if(kind==='bridge'){
      detail+=`<g stroke="#94704b" fill="#edc689" stroke-width="1.7" transform="rotate(-5 50 50)">
      <path d="M25 4v92M74 4v92" stroke-width="6"/>
      ${[11,37,63].map((y,j)=>`<g transform="translate(11 ${y}) rotate(${j===1?4:-1} 38 12)"><path d="M2 1Q30 -1 76 1L77 23Q42 25 1 23Z"/>
      <path d="M23 17q19 2 34-1M35 7q3 4 14 1" stroke="#c89862" stroke-width="1.3"/>
      <path d="M13 11h1m49 0h1" stroke-width="4"/></g>`).join('')}</g>`;
    }
    if(kind==='north'||kind==='south'){
      detail+=`<g transform="translate(39 ${kind==='north'?11:66})" stroke="currentColor" stroke-width="2.4" opacity=".66"><path fill="currentColor" d="M3 4q5-3 15 1l-3 4 3 4q-7-4-15-1Z"/><path d="M3 2v17"/></g>`;
    }
    return svg(`<path d="${base}" stroke="none" fill="#825a37" opacity=".17" transform="translate(-.6 2.7)"/><path class="surface" d="${base}"/>${detail}`,'0 0 100 100');
  }
  function arrow(m,n,cls) {
    let x=m.from%n+.5,y=Math.floor(m.from/n)+.5,dx=m.to%n+.5-x,dy=Math.floor(m.to/n)+.5-y;
    const len=Math.hypot(dx,dy)*100;
    const tip=len-34;
    return `<g class="${cls}" transform="translate(${x*100} ${y*100}) rotate(${Math.atan2(dy,dx)*180/Math.PI})" stroke="currentColor" stroke-linecap="round" fill="none">
      <path d="M14 0 Q${len*.4} -10 ${tip} 0" stroke-width="4" stroke-dasharray="4 9"/>
      <path d="M${tip-10} -11l12 11-14 6" stroke-width="5" stroke-linejoin="round"/></g>`;
  }
  const paw=svg('<g fill="currentColor" stroke="none"><ellipse cx="6" cy="10" rx="2.5" ry="3"/><ellipse cx="11.5" cy="6" rx="2.6" ry="3.5"/><ellipse cx="17.5" cy="9" rx="2.6" ry="3.4"/><path d="M6 17q6-12 12 0c3 7-3 3-6 3s-9 4-6-3"/></g>');
  for (const el of document.querySelectorAll('[data-icon]')) el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon));
  window.Art={icon,glyph,tile,arrow,paw};
})();
