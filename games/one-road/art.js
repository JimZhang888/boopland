// Original ink drawings. The checkpoint symbols are shared between the field and its key.
const RoadArt = (() => {
  'use strict';
  const strokes={
    back:'M19 12H4m7-7-7 7 7 7', next:'M4 12h16m-7-7 7 7-7 7',
    pause:'M8 5v14M16 5v14', down:'m6 9 6 6 6-6', close:'M6 6l12 12M6 18 18 6',
    daily:'M4 5Q12 4 20 5L21 20Q12 21 3 20ZM4 9h16M8 3v4m8-4v4m-8 8 3 2 5-5',
    map:'m3 5 6-2 6 3 6-2v15l-6 2-6-3-6 2ZM9 3v15M15 6v15',
    parcel:'m3 7 9-4 9 4v11l-9 4-9-4ZM3 7l9 4 9-4m-9 4v11m-5-17 10 4v5',
    undo:'M4 12Q4 5 12 5a7.5 7.5 0 1 1-4 14M3 6l1 6 6-1',
    reset:'M19 8A8 8 0 1 0 20 15M20 3l-.5 6-6-.5',
    play:'M6 4q1-1 2-.3L20 12 7 21Q5 21 6 4Z',
    hint:'M9 16C9 13 5 13 5 9a7 7 0 1 1 14 0c0 4-4 5-4 7ZM9 19h6m-4 3h2M12 16V9m-2 1 2 2 2-2',
    road:'M4 17v-4q0-2 2-2h10q2 0 2-2V7M4 17a2 2 0 1 1 0 4 2 2 0 0 1 0-4M18 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4',
    star:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
    help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M9 9a3 3 0 1 1 5 2q-2 1-2 3m0 3v.2'
  };
  const icon=name=>`<svg viewBox="0 0 24 24" class="icon ${name}" aria-hidden="true"><path d="${strokes[name]}"/></svg>`;
  const pup=`<svg viewBox="0 0 126 112">
    <defs>
      <linearGradient id="coat" x1="0" y1="0" x2=".2" y2="1"><stop stop-color="#ffe2ac"/><stop offset=".8" stop-color="#e5aa68"/><stop offset="1" stop-color="#cb884a"/></linearGradient>
      <linearGradient id="hat" x2=".4" y2="1"><stop stop-color="#ced7a1"/><stop offset="1" stop-color="#809c74"/></linearGradient>
    </defs>
    <ellipse cx="60" cy="102" rx="51" ry="6" fill="#92643b" opacity=".12"/>
    <g stroke="#72513a" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.65">
      <path class="tail" fill="url(#coat)" d="M38 91C6 105-1 73 10 63q-1 5 3 9C11 51 29 57 23 70q-1 9 11 5"/>
      <path fill="url(#coat)" d="M34 101Q26 82 44 67l32 5q12 5 12 29Z"/>
      <path fill="#fff0d2" d="M60 83q-3 8 1 17h16l2-18"/>
      <path fill="#b77949" d="M25 81l5-15q11-3 18 2l9 15-7 15H24Z"/>
      <path fill="#d9a167" d="M22 78q15-5 31-3l-4 17q-12 3-25 1Z"/>
      <path fill="#f4c161" d="M34 82l6-1 1 7h-6z"/>
      <path fill="#c65c3c" d="M44 70l42 1q2 13-14 21L55 81l-13 7 6-10-14-4Z"/>
      <path d="M54 78l18 10 8-6" fill="none" stroke="#ffe599" stroke-dasharray="2 4"/>
      <g class="head">
        <path fill="url(#coat)" d="M36 56Q26 18 63 17q34-7 41 27l3 10 4 3-5 2q1 18-30 20Q39 81 32 62l-5-6Z"/>
        <path fill="#b97140" d="M90 28q13-1 20 16c7 19-6 18-9 12l-6-16"/>
        <path fill="#fff1d8" stroke="none" d="M84 49q-8 4-11 9l-14 1q-8 15 12 18 34 3 34-16Q96 52 84 49"/>
        <path fill="#b97140" d="M45 26q-18-4-23 18C17 68 38 70 44 50l5-15"/>
        <path d="M25 46q3-11 8-13M27 51l1-4M55 47l-3 3m5-1-2 2" stroke="#916140" stroke-width="1" fill="none"/>
        <path fill="url(#hat)" d="M31 30Q32 10 54 9l3-3 6 1 2 2q19 1 23 14L60 34Z"/>
        <path d="M56 10q-10 4-10 18m14-18q10 4 12 16" stroke="#627554" stroke-width="1" stroke-dasharray="2 3" fill="none"/>
        <path fill="#657e59" d="M33 27q28 6 52-5 13-2 18 5Q84 40 59 35l-24-4Z"/>
        <path fill="#fbd37d" d="M55 17l10-1 1 7-11 1zm0 0 6 4 4-5"/>
        <g class="eyes" fill="#533b2c" stroke="none"><ellipse cx="67" cy="48" rx="3.3" ry="4.6"/><ellipse cx="95" cy="45" rx="2.9" ry="4.4"/><path d="M68 46h.1M96 43h.1" stroke="#fff" stroke-width="2"/></g>
        <path d="M63 40q3-3 6-2m22-2 4 1" fill="none"/>
        <path d="M58 56l7 1m33-5 4-1" stroke="#da7150" opacity=".5" stroke-width="5"/>
        <path fill="#624334" d="M78 55q4-4 11-1 2 3-4 6-6 1-7-5Z"/>
        <path d="M84 60v3q-5 5-10 0m10 0q5 4 9-1" fill="none"/>
        <path class="tongue" d="M80 65q7 0 10-1-3 14-10 1" fill="#e58578"/>
        <path d="M39 65l4 4m2-1 3 3m30 1h7" fill="none" stroke="#996442" stroke-width=".9"/>
      </g>
      <path d="M47 88l-1 9q-6 8 11 6l6-1q0-7-6-7l1-6m17-1-1 11q-2 5 14 3 4-3-3-9" fill="url(#coat)"/>
      <path d="M51 102v-3m5 3v-2m24 2v-3m4 2v-2" stroke-width="1.1"/>
    </g>
  </svg>`;
  const base={
    tree:'<image x="-35" y="-38" width="70" height="70" href="../../assets/paper-play/fir.webp"/>',
    rock:'<image x="-35" y="-38" width="70" height="70" href="../../assets/paper-play/stone.webp"/>',
    water:'<image x="-35" y="-38" width="70" height="70" href="../../assets/paper-play/pond.webp"/>',
    house:'<image href="./cottage.webp" x="-35" y="-35" width="70" height="70"/>',
    finish:'<image href="./flag.webp" x="-20" y="-39" width="57" height="66"/>',
    start:'<circle r="23" fill="#d7d997" stroke="#8b854f" stroke-width="2"/><circle r="13" fill="#81a161" stroke="#53673b" stroke-width="2"/><path d="M-16-8q4-9 14-10" stroke="#fff5c4" stroke-width="3" fill="none"/>'
  };
  const items={
    K:'<g transform="rotate(42)" fill="#f9ca64"><path d="M-4-6V24H9v-7H4v-4h7V7H4V-6Z"/><circle cy="-12" r="13"/><circle cy="-12" r="6" fill="#fff5cf"/><path d="M-9-15q3-7 10-6M-1 4v14" stroke="#fff5c4"/></g>',
    G:'<path d="M-26 22v-39l5-6 5 6v39zm42 0v-39l5-6 5 6v39Z" fill="#d5a16a"/><g class="gate"><path d="M-19-12h38V9h-38Z" fill="#f8ddac"/><path d="M-18-12 17 8m0-20L-17 9" fill="none"/><path d="M-6-4v-5a6 6 0 0 1 12 0v6" fill="none"/><rect x="-10" y="-4" width="20" height="15" rx="3" fill="#fac756"/><path d="M0 1v5" stroke-width="4"/></g>',
    P:'<path d="M-22-13 1-22 22-13v27L0 24l-22-10Z" fill="#eeb56b"/><path d="M-22-13 0-3l22-10L1-22Z" fill="#fff0bd"/><path d="M0-3v27M-12-17 10-8v27m1-37L-11-8v27" stroke="#b8593c" fill="none" stroke-width="4"/><path d="m-18 3 4 2m-4 3 4 2"/>',
    '-':'<path d="M-16-27q8 5 16 0t16 0v54q-8-5-16 0t-16 0Z" fill="#a4d3cd" stroke="#76a4a6"/><path d="M-27-14q26-6 54 0v28q-27-6-54 0Z" fill="#eeb776"/><path d="M-17-16v28M-6-17v28M6-17v28M17-16v28M-26-11q26-5 52 0M-26 10q26-6 52 0" fill="none"/><path d="m-11-9 1 8M12-8v12" stroke="#ffe7b2"/>',
    '>':'<path d="M-25-10H0v-10L26 0 0 20V10h-25Z" fill="#73a6ae" stroke="#456473"/><path d="M-19-5H3v-7L16-2" fill="none" stroke="#d7e9dd"/>'
  };
  function item(c) {
    const angle={'<':180,'^':-90,'v':90,'|':90}[c]||0;
    const drawing=items[c]||items[c==='|'?'-':'>'];
    return `<g stroke="#775438" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" transform="rotate(${angle})"><circle r="33" fill="#fff4d9" stroke="#dabe90" stroke-dasharray="4 4"/>${drawing}</g>`;
  }
  const badge=(c)=>`<svg viewBox="-37 -37 74 74" aria-hidden="true">${c==='N'?number(1,0,0,1.8):item(c)}</svg>`;
  function number(n,x=-23,y=-21,s=1) {
    return `<g transform="translate(${x} ${y}) scale(${s})"><circle r="16" fill="#536f80" stroke="#fff9ea" stroke-width="2"/><text text-anchor="middle" y="9" font-size="26" fill="white" font-weight="bold">${n}</text></g>`;
  }
  return {icon, pup, base, item, badge, number};
})();
