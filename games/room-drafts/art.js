/* Draw on a 100-unit square. The same door openings are used on the plan and drafts. */
window.ManorArt = (() => {
  'use strict';
  const E = window.ManorEngine;
  const vintage = new Set(['hall','food','bed','plant','key','coat','book','art','tea']);
  const washes = {
    '#dbe5bf': ['bed','plant','tree','bench','leaf','seeds','foyer'],
    '#d4e3e4': ['moon','water','pipe','bath','valve','stars','map'],
    '#f4d7c0': ['kitchen','art','loom','coat','music','tea']
  };
  const strokes = {
    back: 'M27 15.7Q17 15 5 16m10-10L4 16l11 10',
    help: 'M3 16C3 0 28-2 29 15S3 34 3 16ZM11 12c1-7 12-5 10 1-1 3-5 3-5 6m0 4v.6',
    restart: 'M6 12C10 1 27 5 27 16S12 31 6 22M5 5l.5 8 8-1',
    rotate: 'M26 12C22 1 5 5 5 16s15 15 21 6M27 5l-.5 8-8-1',
    arrow: 'M16 28Q15 18 16 4M6 14 16 4l10 10',
    check: 'M6 17l7 7Q20 14 27 8',
    cross: 'M7 7l18 18m0-18L7 25'
  };
  function glyph(name) {
    return `<svg aria-hidden="true" class="glyph" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="${strokes[name]}"/></svg>`;
  }
  function asset(type) {
    const kind = type === 'kitchen' ? type : E.BY_ID[type]?.art || type;
    return (vintage.has(kind) ? '' : 'art/') + kind + '.webp';
  }
  function picture(type) {
    return `<img class="item" src="${asset(type)}" alt="">`;
  }
  function furniture(type, size=56) {
    const offset = (100-size)/2;
    return `<image class="item" href="${asset(type)}" x="${offset}" y="${offset}" width="${size}" height="${size}"/>`;
  }
  const note = '<g transform="rotate(9 81 20)" stroke="#89562c" stroke-width="1.6"><path fill="#fff8ca" d="M72 9h19v17l-5 5H72Z"/><path fill="none" d="M86 31v-5h5m-15-10h11m-11 5h8"/></g>';
  const mechanism = '<g transform="translate(81 19)"><circle r="12" fill="#825133" stroke="#ffeca0" stroke-width="2"/><path d="M0-10 3-3 9 0 3 3 0 10-3 3-9 0-3-3Z" fill="#ffe397"/></g>';
  const pin = '<g transform="rotate(-19 21 34)"><path d="M21 33V14" stroke="#623d2a" stroke-width="3"/><circle cx="21" cy="14" r="13" fill="#b5422b" stroke="#fff7da" stroke-width="2"/><circle cx="20" cy="12" r="9" fill="#dc6042"/><path d="M14 12Q15 7 20 7" fill="none" stroke="#ffd0ab" stroke-width="3" stroke-linecap="round"/></g>';
  function roomSvg(type,mask,{active=false,number=null}={}) {
    const kind = type==='kitchen' ? type : E.BY_ID[type]?.art || type;
    const color = Object.keys(washes).find(k=>washes[k].includes(kind)) || '#f9e3bc';
    let walls = '';
    for(let d=0;d<4;d++) {
      const open = mask & (1<<d);
      walls += `<g transform="rotate(${d*90} 50 50)">
        <path d="${open?'M8 8Q18 7 33 8 M67 8Q79 7 92 8':'M8 8Q45 7 92 8'}" stroke="#966942" stroke-width="1.6"/>
        ${open?`<path d="M33 0h34v8Q58 23 33 24Z" fill="#fff4d7"/>
        <path d="M33 1V24M67 1v7" stroke="#81522a" stroke-width="2.5"/>
        <path d="M34 24Q56 24 67 8" stroke="#a96b37" stroke-width="1.5"/>
        <path d="M37 3Q51 4 63 3" stroke="#dc9c4b" stroke-width="4"/>`:''}
      </g>`;
    }
    const badge = E.NOTE_IDS.includes(type) ? note : E.CHAPTERS.some(c=>c.puzzle===type) ? mechanism : '';
    return `<rect x="3" y="6" width="96" height="94" rx="8" fill="#724b26" opacity=".21"/>
      <path class="tile-fill" d="M10 2Q52 1 91 2Q98 2 98 10L97 90Q97 97 91 97L9 98Q2 98 2 90L2 10Q2 2 10 2Z" fill="#fff2d6" stroke="${active?'#3e7058':'#bc925e'}" stroke-width="${active?4:1.5}"/>
      <rect x="8" y="8" width="84" height="84" fill="${color}"/>
      <path d="M11 90V11H90" fill="none" stroke="#966234" stroke-width="6" opacity=".12"/>
      <path d="M88 12V88H12" fill="none" stroke="#fffbed" stroke-width="6" opacity=".32"/>
      <path d="M10 5Q50 4 91 5M5 10L5 89" fill="none" stroke="#fffef3" stroke-width="2.5"/>
      ${furniture(type,59)}<g fill="none" stroke-linecap="round">${walls}</g>${badge}
      ${number? `<text x="11" y="88" font-size="14" font-family="Georgia,serif" fill="#705132">${number}</text>`:''}${active?pin:''}`;
  }
  function gate(ready) {
    return `<rect class="target" x="5" y="5" width="90" height="90" rx="7" fill="${ready?'#ffe3a0':'#fff8df'}" stroke="${ready?'#b07125':'#96784f'}" stroke-width="2" stroke-dasharray="5 4"/>
      ${furniture('exit',78)}
      <circle r="14" cx="81" cy="80" fill="${ready?'#52734b':'#826449'}" stroke="#fff8e5" stroke-width="2"/>
      ${ready?'<path d="m74 80 5 5 9-11" stroke="white" fill="none" stroke-width="3"/>':'<path d="M77 79v-4a4 4 0 0 1 8 0v4" fill="none" stroke="#fff4cf" stroke-width="2.5"/><rect x="74" y="78" width="14" height="10" rx="2" fill="#fff4cf"/>'}`;
  }
  function opening(adjacent) {
    const ink = adjacent?'#396750':'#787b62';
    return `<rect width="100" height="100" fill="transparent"/>
      <rect class="target" x="8" y="8" width="84" height="84" rx="9" stroke="${ink}" stroke-width="${adjacent?2.8:2}" stroke-dasharray="6 6" stroke-linecap="round" fill="${adjacent?'#e0ecd6':'#fff9e9'}"/>
      <path d="M33 50q18-1 34 0M50 33q-1 18 0 34" stroke="${ink}" stroke-width="5.5" stroke-linecap="round"/>`;
  }
  function plan() {
    return `<defs>
      <pattern id="grid" x="5" y="5" width="100" height="100" patternUnits="userSpaceOnUse">
        <path d="M0 0H100V100H0Z" stroke="#94a592" fill="none" stroke-width="1.25"/>
        <path d="M0 6V0H6M94 100H100V94M0 94V100H6M94 0H100V6" stroke="#657c67" fill="none" stroke-width="2.5"/>
      </pattern>
      <radialGradient id="paper"><stop stop-color="#fffdf2"/><stop offset="1" stop-color="#f9f3e3"/></radialGradient></defs>
      <rect x="5" y="5" width="700" height="700" fill="url(#paper)"/>
      <rect x="5" y="5" width="700" height="700" fill="url(#grid)" stroke="#798e76" stroke-width="1.8" opacity=".68"/>
      <g transform="translate(355 355)" opacity=".27" stroke="#84825b" fill="none">
        <circle r="78" stroke-width="1.5"/><circle r="72" stroke-dasharray="1.5 4.15" stroke-width="7"/><circle r="66"/>
        ${Array.from({length:8},(_,i)=>`<g transform="rotate(${i*45}) scale(${i%2?.62:1})"><path d="M0-94 13-13 0 0-13-13Z" fill="#fcf5dd"/><path d="M0-94 13-13 0 0Z" fill="${i?'#808862':'#b55c38'}"/></g>`).join('')}
        <circle r="11" fill="#fff9ea"/><circle r="5" fill="#ae8655"/>
      </g>
      ${[0,90,180,270].map(a=>`<g transform="rotate(${a} 355 355)" fill="none" stroke="#657961"><path d="M2 42V2H42M8 27V8H27" stroke-width="2"/><path d="M3 3L13 13M13 17V13H17"/></g>`).join('')}`;
  }
  return {glyph,picture,roomSvg,gate,opening,plan};
})();
