// Original pen drawings. Body and face parts stay independent for gaze, ear and eating poses.
window.DinnerInk = (() => {
  'use strict';
  const palettes = [
    // base, shade, coat marks, pencil, scarf, dark scarf
    ['#ffcd79','#e98b36','#d8792b','#84512f','#8da687','#4e775c'],
    ['#bdceb0','#829e83','#668369','#4c6252','#e98265','#a04632'],
    ['#bdd7e5','#7fa8bf','#5d849f','#465971','#f8be5d','#b07538'],
    ['#f2dfca','#d7ac8a','#a3785e','#735348','#86baba','#416f70'],
    ['#f3bfa6','#ce8662','#ae6554','#774f43','#7eacac','#427874'],
    ['#aaa9c3','#837c9c','#68627f','#514966','#ffae77','#a05a47'],
    ['#f7e9c3','#dbb679','#b18349','#836247','#dd7755','#925045'],
    ['#9eaaa8','#677c80','#44585a','#424c4d','#f7ca6e','#b27a39'],
    ['#e4c7cd','#c59397','#ad797f','#754c53','#8fb696','#4c7961'],
    ['#d2baa2','#ae8667','#895938','#66422d','#c0c775','#797e40'],
    ['#e3e2da','#b9b8ae','#858a85','#575952','#e68f86','#a25c52']
  ];
  const svg = (content, cls='', view='0 0 120 120') => `<svg class="${cls}" viewBox="${view}" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`;
  const defs = `<defs>
    <radialGradient id="shade"><stop stop-color="#855438" stop-opacity=".37"/><stop offset=".7" stop-color="#96643c" stop-opacity=".18"/><stop offset="1" stop-color="#a57746" stop-opacity="0"/></radialGradient>
    <radialGradient id="rose"><stop stop-color="#ff817a" stop-opacity=".7"/><stop offset="1" stop-color="#ef816b" stop-opacity="0"/></radialGradient>
    <linearGradient id="cream" x2=".2" y2="1"><stop stop-color="#fffef6"/><stop offset=".72" stop-color="#fff6dc"/><stop offset="1" stop-color="#efd6b6"/></linearGradient>
    <linearGradient id="metal" x2=".92" y2=".16"><stop stop-color="#928d71"/><stop offset=".19" stop-color="#ebe4c3"/><stop offset=".35" stop-color="#fffbdd"/><stop offset=".8" stop-color="#cfc9aa"/><stop offset="1" stop-color="#aba889"/></linearGradient>
    <linearGradient id="tomato" x2=".98" y2=".09"><stop stop-color="#bd513c"/><stop offset=".21" stop-color="#ef7e5b"/><stop offset=".42" stop-color="#fa8964"/><stop offset=".75" stop-color="#e96a4a"/><stop offset="1" stop-color="#c35739"/></linearGradient>
    ${palettes.map(([c,s],i)=>`<radialGradient id="coat${i}" cx=".4" cy=".28" r=".74"><stop stop-color="${c}"/><stop offset=".58" stop-color="${c}"/><stop offset="1" stop-color="${s}"/></radialGradient>`).join('')}
  </defs>`;
  const fish = `<path d="M2 12 C6 5 15 3 22 10 L28 6 Q27 12 29 18 L22 15 Q13 24 2 12Z" fill="currentColor" stroke="currentColor" stroke-width="1.5"/>
    <path d="M10 7q4 5 0 10M16 10l2 2-2 2" stroke="#fff6dc" stroke-width="1.45"/><circle cx="7" cy="11.5" r="1.55" fill="#fff6dc" stroke="none"/>`;
  const icons = {
    back:'<path d="M27 16Q13 15 4 16 M13 7 4 16l9 9"/>',
    sound:'<path d="M4 12h5l8-7-.3 22L9 20H4Q3 16 4 12Z" fill="#ebd7a9"/><path d="M22 11q5 5 0 10m4-14q8 9 0 18"/>',
    mute:'<path d="M4 12h5l8-7-.3 22L9 20H4Q3 16 4 12Z" fill="#eedec1"/><path d="m22 13 7 7m0-7-7 7"/>',
    help:'<path d="M9 11C9 3 23 3 23 11c0 5-7 5-7 9" stroke-width="3"/><circle cx="16" cy="26" r="1.05" fill="currentColor"/>',
    menu:'<path d="M4 5 13 4 13 13 4 13ZM19 4 28 4 28 13 19 13ZM4 19 13 19 13 28 4 28ZM19 19 28 19 28 28 19 28Z" fill="#dbdfbe"/>',
    undo:'<path d="M5 13c19-9 29 12 9 13M11 4l-6 9 10 3"/>',
    reset:'<path d="M24 9a11 11 0 1 0 2 11M25 3l-.3 7.5-8-.4"/>',
    tip:'<path d="M12 22C12 18 6 17 7 11C8 1 24 2 25 11c.5 6-5 8-5 11Z" fill="#ffce6d"/><path d="m12 25 8-.3m-6 4h4M3 5l-2-2m28 3 2-2M15 21l-1-8 2 2 3-2-2 8"/>',
    close:'<path d="m7 7 18 18M25 7 7 25"/>',
    next:'<path d="m12 6 10 10-10 10"/>',
    prev:'<path d="M20 6 10 16l10 10"/>',
    ok:'<path d="m5 16 7 7L27 8" stroke-width="3.5"/>',
    fish:`<g transform="translate(0 4)">${fish}</g>`,
    heart:'<path d="M16 28C-12 11 10-3 16 10c7-14 27 1 0 18Z" fill="#ee8870" stroke="#9c5945"/>'
  };
  function icon(name) { return svg(`<g stroke="currentColor" stroke-width="2.35">${icons[name]}</g>`,'icon','0 0 32 32'); }

  function cat(id, asleep=false) {
    const [base,shade,mark,ink,tie,edge] = palettes[id], coat = `url(#coat${id})`;
    const ear = flip => `<g transform="${flip?'translate(112 0) scale(-1 1)':''}">
      <g class="ear ${flip?'right':'left'}">
        <path d="M18 45C16 38 13 13 19 9Q24 6 44 23L34 36" fill="${coat}"/>
        <path d="M21 36Q18 16 21 15Q24 13 36 25Z" fill="#ed9581" stroke="#b3725e" stroke-width="1.45"/>
        <path d="M22 33 22 21 31 26" fill="#ffbfaa" stroke="none"/>
        <path d="m23 35-3-5 5 2-1-4 5 2" stroke="${ink}" fill="${base}" stroke-width="1" />
      </g></g>`;
    const eye = flip => `<g transform="${flip?'translate(112 0) scale(-1 1)':''}">
      <g class="pupil">
        <ellipse cx="39" cy="49" rx="6.3" ry="7.7" fill="#48332b" stroke="#553328" stroke-width="1"/>
        <path d="M35 52q4 5 8 0" stroke="#ac7650" stroke-width="1.9"/>
        <circle cx="${flip?41:37}" cy="46" r="2.6" fill="#fffef3" stroke="none"/>
        <circle cx="${flip?37:41}" cy="51" r="1.15" fill="#fff9d6" stroke="none"/>
      </g>
      <path class="happy" d="M32 51q6-9 13-1" stroke-width="3.5"/>
      <path class="shut" d="M31 49q7 8 14 1" stroke-width="3.25"/>
      <path class="oops" d="m34 44 10 6-11 4" stroke-width="3.2"/>
    </g>`;
    const paw = `<path d="M0-6Q11-6 11 2Q10 9-1 8Q-12 8-11 1Q-9-6 0-6" fill="url(#cream)" stroke-width="1.8"/><path d="M-5 7q-1-4 1-5M1 7q-1-3 1-5" stroke-width="1.3"/>`;
    const whiskers = flip => `<g transform="${flip?'translate(112 0) scale(-1 1)':''}">
      <ellipse cx="29" cy="59" rx="15" ry="8.8" fill="url(#rose)" stroke="none"/>
      <path d="m26 58-2 3m7-3-2 3m7-3-1 2" stroke="#c56a59" stroke-width="1.3"/>
      <path d="M23 56q-9-4-18-3m17 7Q10 60 4 64m20 0q-8 2-13 7" stroke-width="1.65"/>
    </g>`;
    const head = `<g class="head">
      ${ear(false)}${ear(true)}
      <path d="M18 40Q24 21 48 19l-2-4 8 3q4-5 10-5l-3 5Q85 18 94 39L94 47H18" fill="${base}" stroke="none"/>
      <path d="M35 24Q40 20 48 19l-2-4 8 3q4-5 10-5l-3 5Q69 18 77 22" stroke-width="2.2"/>
      <path d="M20 35Q8 50 15 56l-4 2 6 4-3 2Q22 79 56 79Q89 79 98 64l-3-1 6-5-4-1Q102 47 92 35" fill="${coat}"/>
      <path d="M20 38Q28 27 41 27L31 35Z" stroke="none" fill="#fff" opacity=".13"/>
      <path d="M15 57Q20 69 40 60C46 56 49 50 56 50S68 57 72 59Q90 68 98 57Q94 77 56 78Q21 77 15 57" fill="url(#cream)" stroke="none"/>
      <g fill="${mark}" stroke="none" opacity=".84">
        ${id%3===1?
          '<path d="M43 22Q52 19 66 20L72 31Q65 31 56 27L47 32ZM82 28Q97 36 95 53L84 49Q75 39 82 28"/>':
          '<path d="M38 24 45 22Q50 36 48 36Q44 37 38 24M52 21 60 20Q59 37 55 36Q52 36 52 21M67 21 74 23Q68 37 64 35Z"/>'}
        <path d="M16 45 18 40Q27 42 27 45Q25 47 16 45M14 53 14 49Q23 48 25 51Z M96 45 94 40Q85 42 85 45Q87 47 96 45M98 53 98 49Q89 48 87 51Z"/>
      </g>
      <path d="M38 26q-6 2-10 7m18-8-2 2m31 0 3 2" stroke="#fff8d9" opacity=".68" stroke-width="1.7"/>
      ${whiskers(false)}${whiskers(true)}
      <g class="face">
        ${eye(false)}${eye(true)}
        <path class="tongue" d="M51 62Q55 76 61 62Z" fill="#e97975" stroke-width="1.45"/>
        <path d="M56 59v2m-7 1q3 5 7-1 4 6 8 0" stroke="#663f30" stroke-width="2.15"/>
        <path d="M52 56q4-3 8 0-3 7-8 0" fill="#b96955" stroke="#844837" stroke-width="1.3"/>
      </g></g>`;
    const awakeBody = `
      <g class="tail">
        <path d="M70 100Q104 106 99 81C94 61 108 63 110 69Q124 112 72 109" fill="${coat}"/>
        <path d="M99 80 112 77l1 6-13 3m-2 8 12 4-3 5-12-5" fill="${mark}" stroke="none"/>
        <path d="M101 72q1-4 4-3" stroke="#fff6d5" stroke-width="2"/>
      </g>
      <path d="M34 69Q16 81 21 100Q24 109 41 107L76 108Q93 107 91 94Q91 79 78 69" fill="${coat}"/>
      <path d="M23 87q11 1 14 8l-15-2m68-6q-9 1-12 7l12-2" fill="${mark}" stroke="none"/>
      <path d="M40 77Q34 93 38 104Q52 111 75 105Q79 96 73 78" fill="url(#cream)" stroke-width="1.65"/>
      <path d="M57 95v10" stroke-width="1.45"/>
      <path d="M31 70Q52 79 83 70Q79 80 56 87Q36 81 31 70Z" fill="${tie}" stroke="${edge}" stroke-width="1.8"/>
      <circle cx="56" cy="84" r="5.6" fill="#f5bb54" stroke="#9a683b" stroke-width="1.6"/>
      <path d="M55 82l-1 1m3 3v2" stroke-width="1.6" stroke="#fff8d8"/>
      <g transform="translate(44 104)">${paw}</g><g transform="translate(69 104)">${paw}</g>${head}`;
    const sleepyBody = `<path d="M38 66Q67 41 92 59Q111 71 106 92Q101 108 71 107L29 104Z" fill="${coat}"/>
      <path d="M72 55q9 6 7 16l-14-15m19 0q5 5 5 13l-10-13" stroke="none" fill="${mark}"/>
      <path d="M19 96Q49 106 84 92Q78 107 34 108Z" fill="${tie}"/>
      <g transform="translate(11 34) scale(.76 .84)">${head}</g>
      <g transform="translate(37 99)">${paw}</g><g transform="translate(60 100)">${paw}</g>
      <path d="M101 76Q107 92 76 94C63 95 67 109 79 109Q116 109 110 80Q108 74 101 72" fill="${coat}"/>
      <path d="M82 94 88 93Q92 102 88 107l-5 1Q85 101 82 94M95 90l5-4q7 5 6 11l-4 5q-1-7-7-12" fill="${mark}" stroke="none"/>
      <path d="m74 98 4-1" stroke="#fff5da"/>`;
    return svg(`<ellipse cx="59" cy="108" rx="57" ry="10" fill="url(#shade)"/>
      <g stroke="${ink}" stroke-width="2.2">${asleep?sleepyBody:awakeBody}</g>
      ${asleep?'<path class="zzz" d="m72 39 11-1-10 11 12-1m4-24 16-2-13 17 16-2" stroke="#597477" stroke-width="3.7"/>':''}`,
      'cat '+(asleep?'asleep':'awake'));
  }

  function tin() {
    return svg(`<ellipse cx="60" cy="98" rx="53" ry="10" fill="url(#shade)"/>
      <g stroke-width="2" stroke="#81523b">
        <path d="M18 40L19 84C18 104 101 103 101 84L102 40Z" fill="url(#tomato)"/>
        <path d="M19 77C31 91 89 92 101 77V82C91 96 27 96 19 82Z" fill="#ffda95" stroke="none"/>
        <path d="M20 55Q60 73 101 55M24 62v11m4-8v7m66-11v14" stroke="#fff2c0" opacity=".65" stroke-width="1.6"/>
        <path d="M17 82C28 99 92 99 103 82V87C94 104 25 103 17 87Z" fill="url(#metal)" stroke-width="1.85"/>
        <path d="M60 54C90 53 92 89 60 89C28 89 29 55 60 54Z" fill="#fff4cc" stroke="#b45535" stroke-width="1.6"/>
        <g transform="translate(41 57) scale(1.24 1.15)" color="#42766c">${fish}</g>
        <ellipse cx="60" cy="40" rx="43" ry="15.5" fill="url(#metal)"/>
        <g class="meal">
          <ellipse cx="60" cy="40" rx="38" ry="11" fill="#984c2f"/>
          <path d="M24 43Q21 34 32 35Q30 25 44 27Q52 15 65 24Q80 22 83 31Q96 30 96 43Q60 59 24 43Z" fill="#ec9960"/>
          <path d="M31 37q2-7 10-4m4-5 9 4 6-5m6 7q6-6 14 0m-46 8 10 3 7-5m9 5q2-8 8-4m12 3 7-6" stroke-width="3" stroke="#ffd897"/>
        </g>
        <g class="lid">
          <ellipse cx="60" cy="39" rx="43.5" ry="15.5" fill="url(#metal)" stroke="#776247"/>
          <ellipse cx="60" cy="39" rx="37" ry="11" stroke="#a39273" stroke-width="1.8"/>
          <path d="M31 41Q53 52 87 41M36 30l9-2" stroke-width="2" stroke="#fffbe6"/>
          <path d="M64 34Q78 35 69 41Q47 48 42 42C37 35 54 33 64 34Z M52 36C43 37 44 42 50 42Q61 42 58 37Q57 36 52 36Z" fill-rule="evenodd" fill="#faf7dd" stroke="#796445" stroke-width="1.8"/>
          <circle cx="66" cy="38" r="1.35" fill="#826846" stroke="none"/>
        </g>
      </g>`,'can');
  }
  return {svg, defs, icon, fish, cat, tin};
})();
