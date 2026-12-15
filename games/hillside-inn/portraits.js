// Pencil miniatures. The same traveller carries their colours from the card to the window.
const InnArt = (() => {
  const cast = {
    sora:['fox','#d98d54','#52767b','scarf'],
    iris:['hare','#f0ded1','#b66c65','bud'],
    reed:['bear','#a37b54','#9e6144','cap'],
    robin:['bear','#e3b17d','#73927e','specs'],
    tao:['cat','#b6ad96','#c17f50','specs'],
    yuki:['fox','#f6f4ea','#728eaf','bud'],
    lina:['hare','#c99873','#7a8c57','scarf'],
    noa:['panda','#e4d8bd','#577b75','cap'],
    mio:['panda','#fbefd5','#ba685a','bud'],
    zhi:['bear','#cd9d78','#53786e','scarf'],
    lan:['cat','#e2a661','#67748a','cap'],
    yun:['hare','#f7f1e0','#bb8551','specs'],
    jo:['cat','#e6d8c7','#bf7455','bud'],
    kit:['fox','#c98968','#9b7649','cap']
  };
  const ears = {
    fox:'M13 29 Q4 9 9 6 Q15 6 26 18 L21 28Z',
    cat:'M12 30 Q7 9 11 10 Q16 9 27 20 L23 28Z',
    bear:'M13 29 C-2 18 14 4 22 14 L26 21Z',
    panda:'M13 29 C-2 18 14 4 22 14 L26 21Z',
    hare:'M17 26 C9 17 9 1 16 1 Q23 1 26 21Z'
  };
  const accessories={
    cap:'<path d="M14 21Q21 3 39 11Q47 14 50 21Z" fill="currentColor"/><path d="M33 10Q34 17 30 21M29 20Q19 18 8 23Q12 26 30 23L50 21" fill="#efc37c"/><path d="M27 11q0-7 6-4l1 3" fill="currentColor"/>',
    bud:'<g transform="translate(45 21) rotate(-18)"><path d="M1 1Q8 -7 13 -3Q12 3 3 3" fill="#9dac73"/><path d="M0-3C-2-11-12-4-6 0Q-10 8-2 6Q3 11 5 4C14 2 8-7 4-4Q1-10 0-3Z" fill="currentColor"/><circle r="2.4" fill="#f9db87"/></g>',
    specs:'<g fill="#fbe6a0" fill-opacity=".13" stroke-width="1.6"><circle cx="19.8" cy="34" r="7"/><circle cx="41.5" cy="34" r="7"/><path d="M27 34q4-2 7 0M12 33l-4-2m41 2 5-3"/></g>',
    scarf:'<path d="M44 53l10 9H43l-5-7" fill="currentColor"/><path d="M46 58l-2 3m5-2-2 3" stroke="#ffffdb"/>'
  };
  function portrait(id,happy=false) {
    const [kind,fur,cloth,extra]=cast[id];
    const panda=kind==='panda';
    const eye=happy?'<path d="M17 35q3-6 6 0" fill="none" stroke-width="2.3"/>':
      '<ellipse cx="20" cy="34" rx="1.9" ry="2.6" fill="#473426"/><circle cx="19.6" cy="33" r=".72" fill="white" stroke="none"/>';
    const ear='<path d="'+ears[kind]+'" fill="'+(panda?'#725c4d':fur)+'"/><path d="M14 21q-3-9 6-3l1 4" stroke="none" fill="#c17e6a" opacity=".65"/>';
    const cheek=(panda?'<path d="M13 36Q15 25 24 28T20 41Q13 43 13 36" fill="#8b7162" stroke="none"/>':'')+
      '<path d="M12 39q4-2 7 0" stroke="#db8467" stroke-width="4" opacity=".52"/>'+eye+
      '<path d="M11 31l3-2m5-2 3-1" stroke-width=".95" fill="none"/>';
    const both=side=>side+'<g transform="translate(62 0) scale(-1 1)">'+side+'</g>';
    return `<svg class="portrait" aria-hidden="true" viewBox="0 0 62 64" style="color:${cloth}" stroke="#604935" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">
      <path d="M10 60Q11 49 29 46Q49 45 53 60Q33 66 10 60Z" fill="currentColor"/>
      <path d="M17 50l2 10m25-11-2 11" stroke="#e2b67c" stroke-width="4"/>
      <path d="M13 46Q33 52 48 45L46 54Q28 59 14 54Z" fill="currentColor"/>
      ${both(ear)}
      <path d="M8 34Q7 18 26 17L25 14L33 17L36 15L37 17Q54 18 54 34L57 39L54 40L55 43Q48 52 31 52Q13 52 7 43L9 41L5 40Z" fill="${fur}"/>
      <path d="M9 39Q16 32 26 37Q32 40 36 37Q47 32 54 39Q53 50 30 51Q13 51 9 39" fill="#fff2d8" stroke="none"/>
      <path d="M23 21l-3 3m11-5-2 4m6-3-1 3m-20 22 5 2m23 0 5-3" fill="none" stroke="#876144" opacity=".52"/>
      ${both(cheek)}
      <path d="M28 38Q31 36 34 38Q31 43 28 38" fill="#543e31"/>
      <path d="M31 40v2q-3 4-5 0m5 0q3 4 5 0" fill="none"/>
      ${accessories[extra]}
      <path d="M21 54l4 1m2 0 5 .2m3 0 4-.5" stroke="#fff3ce" stroke-width="1" fill="none"/>
      ${happy?'<path d="M8 59Q3 55 5 48Q7 43 13 46L17 51Q20 57 15 60M8 48l1 2m2-3 1 2" fill="'+fur+'"/>':''}
    </svg>`;
  }
  const drawings={
    clear:'<circle cx="16" cy="16" r="8" fill="#f4c275"/><path d="M16 2v4m7 3 3-3m0 10h4m-7 7 3 3M16 26v4M6 26l3-3M2 16h4M6 6l3 3"/>',
    rain:'<path d="M7 20Q-1 16 5 10Q7 8 10 9C12-1 26 3 25 11Q34 15 27 20Z" fill="#b5c9ce"/><path d="M9 23l-3 5m11-5-4 7m11-7-3 5" stroke="#497188"/>',
    snow:'<g stroke="#5d8091"><path d="M16 2v28M4 9l24 14M4 23L28 9M12 5l4 4 4-4M12 27l4-4 4 4M5 14l5-2-1-5m14 18-1-5 5-2M9 25l1-5-5-2M23 7l-1 5 5 2"/></g>',
    fair:'<path d="M1 7q12 10 30-1"/><path d="M3 9l3 12 6-8m9 0 5 8 3-12" fill="#d98662"/><path d="M12 13l5 13 4-13Z" fill="#f4c77a"/>',
    lantern:'<path d="M16 1v29m-5-24h10m-10 17h10"/><path d="M10 7Q0 14 10 22H22Q32 14 22 7Z" fill="#da7657"/><path d="M13 8q-5 8 0 13m6-13q5 8 0 13M14 25v5m4-5v5" stroke="#fad690"/>',
    skylight:'<path d="M3 27L9 6h20l-7 21Z" fill="#a8cacc"/><path d="M18 7l-6 19M7 16h18" stroke="#fffae4"/>',
    felt:'<path d="M3 5h26M6 6Q8 15 13 17L12 28H4ZM26 6Q22 16 19 17L20 28h8Z" fill="#a6b587"/><path d="M5 19l7-2m8 0 7 2"/>',
    stove:'<path d="M14 2v10h5V2m-13 26V11h20v17Z" fill="#ac8971"/><path d="M11 23q-2-5 4-9-1 6 4 3l3 6Z" fill="#f6bc50"/>'
  };
  function badge(key) {
    return '<svg class="badge" aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="#71533e" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+drawings[key]+'</svg>';
  }
  return {portrait,badge};
})();
