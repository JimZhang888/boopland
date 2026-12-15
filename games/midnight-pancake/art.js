(() => {
  'use strict';
  const paths = ['egg', 'crisp', 'lettuce', 'sausage', 'onion'].map(name =>
    '<image href="' + name + '.webp" x="2" y="2" width="44" height="44"/>');
  const ingredient = index => `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="#6c6755" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${paths[index]}</svg>`;
  function guest(index) {
    const colors = ['#a6b6a3', '#c9a494', '#a4b4c1', '#c4b383', '#b8a6bc', '#a6bcb5'];
    const hair = [
      '<path fill="#727363" d="M19 33c-6-28 38-35 43-7l-6 3-4-12c-8 12-15 5-22 13l-1 6Z"/>',
      '<path fill="#8b7662" d="M16 42c-7-40 45-48 49-8l-3 20-8-7 1-23c-9 4-13-3-19-6l-10 17 1 14Z"/>',
      '<path fill="#a2b2b6" d="M17 25C18 6 52 2 61 22l-2 8-43 2Z"/><path d="m17 26 44-3"/>',
      '<path fill="#aca99b" d="M17 31C8 14 23 9 30 14c3-14 22-13 23-1 15-2 18 16 7 21l-6-13-13 2-14-2-3 14Z"/>',
      '<path fill="#847468" d="M18 33C6 2 58-10 64 28l-10 3-5-14c-8 9-16 6-23 11l-3 9Z"/><path fill="#847468" d="M55 20c18-13 28 10 12 15Z"/>',
      '<path fill="#baad8c" d="m17 25 7-15 28-3 9 18Z"/><path fill="#baad8c" d="M11 27c12-8 43-9 55-1l-4 6-48 1Z"/>'
    ];
    const creases = [
      'M24 24q10-13 24-7m-21 9q9-7 15-7',
      'M19 34q2-15 15-19m-11 21q2-11 8-16m26 3q4 6 4 14',
      'M25 20q12-12 27-3m-24 5 8-2m4 2 12-1',
      'M19 23q3-8 11-8m2 3q2-8 10-8m6 4 5 2',
      'M22 23q12-14 26-9m12 8q7-2 8 4m-41-1 8-4',
      'm27 13 20-2m-23 7 29-2m-29 5 11-1'
    ];
    return `<svg viewBox="0 0 80 80" aria-hidden="true" fill="none" stroke="#626758" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <path fill="${colors[index]}" d="M10 79c1-23 16-25 29-25s31 1 32 25"/>
      <path fill="#ead9bb" d="M20 29C18 10 57 9 60 31l-2 12c-3 20-34 19-37 0Z"/>
      ${hair[index]}<path d="${creases[index]}" stroke="#e3d4b6" stroke-width=".9" opacity=".6"/>
      <path d="M21 35q-6-3-4 4t6 5m36-9q6-4 4 3t-5 5" fill="#f0cfa6"/>
      <path d="M22 44q8 10 19 10 10 0 16-11-2 14-17 14T22 44Z" fill="#cd967c" stroke="none" opacity=".4"/>
      <g class="eyes" fill="#4f4135"><ellipse cx="30" cy="38" rx="1.2" ry="2"/><ellipse cx="49" cy="38" rx="1.2" ry="2"/></g>
      <path class="smile" d="m35 47c3 3 6 3 10-1"/>
      <path class="worry" d="m35 49q4-5 9 0"/>
      <path class="delighted" d="m34 46q5 10 12 0Z" fill="#ad5a3b"/>
      <path d="m43 52 3-1m-13-9 1-1m12 1 2-1" stroke="#ad7654" opacity=".4"/>
      <path d="M13 79q1-17 15-20l9 20m28-1q-1-14-14-19l-8 20" fill="#ffffff" opacity=".23" stroke="none"/>
      <path d="M28 33q2-2 4-1m14 0q3-1 5 1m-12 6-1 3h2" stroke="#8b7962" stroke-width=".9"/>
      <path stroke="#c49481" stroke-width="3" opacity=".5" d="m24 43 5 1m22-1 5-1"/>
      <path d="m31 59 9 9 9-10m-8 10v11"/><path d="M20 73q3-7 7-8m27 0q6 3 8 9" stroke="#f1e5ca" stroke-width="1" stroke-dasharray="2 2"/>
      ${index === 2 ? '<path fill="#e5ad55" d="M13 25q1-19 24-19t27 18l-2 4q-16-7-47 2Z"/><path d="M24 21q1-7 6-9m3 8 5-10m5 9 2-7m11 9-3-7M21 29q3 22 15 26M58 30q-1 17-14 26"/><path d="M16 23q23-6 44-2" stroke="#ffedaf"/>' : ''}
      ${index === 5 ? '<path fill="#d99f62" d="m23 60 5-4q12 7 24 0l6 5q-16 15-35-1Z"/><path d="m26 61q13 9 28-1" stroke="#ffe0b2" stroke-dasharray="1 3"/>' : ''}
      ${index === 1 || index === 4 ? '<path d="m23 19 5 4 6-6" stroke="#c54f35" stroke-width="3"/><path d="M22 43v3m35-3v3" stroke="#fff0c6"/>' : ''}
      ${index === 3 ? '<path d="M24 33h13v10H24Zm20 0h13v10H44Zm-7 4h7"/>' : ''}
    </svg>`;
  }
  function pan() {
    return `<svg class="pan-art" viewBox="0 20 360 240" aria-hidden="true" fill="none" stroke="#676b5d" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <ellipse cx="180" cy="242" rx="125" ry="12" fill="#b9b7a0" opacity=".15" stroke="none"/>
      <path fill="#d1aa74" d="m58 184 14 51c54 16 157 16 213-1l18-49Z"/><path d="m72 233 3 8m205-7-3 9"/>
      <path class="flame" stroke="#bc9167" stroke-width="3" d="m133 224 3-9m16 12 2-9m17 11 1-9m18 9v-9m18 8-1-9m18 6-2-8"/>
      <image x="15" y="63" width="330" height="169" preserveAspectRatio="none" href="./skillet.webp" pointer-events="none"/>
      <g class="batter">
        <path class="pancake-base" fill="#f5ce88" d="M72 143c3-34 54-56 110-53 60-3 108 24 108 58 3 34-48 62-108 61-62 1-111-25-110-66Z"/>
        <path opacity=".35" d="M80 139c11-29 54-44 103-43 51-1 95 18 99 48M86 170c17 24 61 34 96 32"/>
        <g class="brown-spots" fill="#bc955c" stroke="none" opacity=".45"><ellipse cx="115" cy="132" rx="6" ry="3"/><ellipse cx="155" cy="112" rx="4" ry="2"/><ellipse cx="224" cy="126" rx="7" ry="4"/><ellipse cx="238" cy="171" rx="4" ry="3"/><ellipse cx="137" cy="179" rx="7" ry="3"/><ellipse cx="179" cy="165" rx="5" ry="3"/><ellipse cx="198" cy="193" rx="5" ry="2"/></g>
        <path d="M96 147q-2 9 5 16m3 4 5 3m7 6 5 2m132-55 7 5m2 4 2 4m-69 61 16-3" stroke="#af8a5c" stroke-width="1" opacity=".55"/>
        <path class="spread-swirl" d="M180 150c27 19 65-3 47-22-24-27-98-16-105 13-10 41 109 57 141 15" stroke="#c1a672" opacity=".65"/>
        <g fill="#9f5019" stroke="none" opacity=".34">${Array.from({length:49},(_,i)=>{
          const a=i*2.4,r=Math.sqrt(i+1)*.137;
          return '<ellipse cx="'+(180+104*r*Math.cos(a))+'" cy="'+(150+59*r*Math.sin(a))+'" rx="'+(1+i%5*.55)+'" ry="'+(1+i%4*.44)+'"/>';
        }).join('')}</g>
        <path d="M87 149Q99 91 199 99M121 194q88 33 150-29" opacity=".7" stroke="#ffe8a7" stroke-width="3"/>
        <g class="topping topping-0" transform="translate(101 106) scale(1.92 1.2)">${paths[0]}</g>
        <g class="topping topping-2" transform="translate(179 109) scale(1.7 1.12)">${paths[2]}</g>
        <g class="topping topping-1" transform="translate(161 143) rotate(-8) scale(1.6 1.03)">${paths[1]}</g>
        <g class="topping topping-3" transform="translate(130 140) rotate(-10) scale(1.5 .8)">${paths[3]}</g>
        <g class="topping topping-4" stroke="#637838" stroke-width="4.5">
        <g fill="#b3c963" stroke="#596d34" stroke-width="1.1">${[[102,146],[127,170],[215,118],[151,143],[201,184],[242,149],[136,115],[249,172],[174,178],[214,159]].map(([x,y])=>'<path d="M'+x+' '+y+'l7-3 2 6-6 3Z"/>').join('')}</g><path d="m120 145 4 3m39-19 4-3m53 28 4 3m-45 23 3-3m-36-13 4 2m76-31 4-3m-29 56 5-1"/></g>
      </g>
      <g class="turner" stroke="#634832" stroke-linejoin="round" stroke-width="1.7">
        <path d="M266 126q5-10 18-12l-5-7-41 7 16 29 16-6Z" fill="#815434" opacity=".28" stroke="none"/>
        <path d="M284 91l-29 16q-14-3-24 7l18 25q15-1 16-19l28-19Z" fill="#ded9bd"/>
        <path d="m243 114 10-4m-6 9 10-5m-6 10 9-5m-5 10 6-4" stroke="#97836b" stroke-width="3"/>
        <path d="M271 99l50-34q9-6 14 0t-3 13l-52 33Z" fill="#a95332"/>
        <path d="M277 100l43-29m-36 34 37-25" stroke="#f5c08c" stroke-width="1.4"/>
        <circle cx="328" cy="72" r="2.4" fill="#ffd994"/>
      </g>
      <g class="wrapped-art"><image href="wrap.webp" x="110" y="66" width="140" height="146"/></g>
      <g class="empty-art" stroke="#7a836c" opacity=".7"><path d="M170 139h20m-10-10v20"/><ellipse cx="180" cy="139" rx="29" ry="19" stroke-dasharray="3 5"/></g>
      <g class="steam" opacity=".6" stroke="#9ca28f"><path d="M142 83c-16-21 15-28 2-47m35 39c-13-21 16-25 4-47m35 57c-13-18 14-24 3-42"/></g>
      <g class="burn-marks" stroke="#58584b" stroke-width="3"><path d="m148 131 12 10m0-12-11 13m44-7 12 10m0-12-11 13m-34 23c8-10 18-9 28-2"/></g>
    </svg>`;
  }
  function tool(kind) {
    const drawing = {
      tea: `<ellipse cx="33" cy="40" rx="24" ry="5" fill="#d8bb8c"/>
        <path d="M49 19q16-4 8 9-3 5-11 4" stroke-width="3"/>
        <path d="M12 16q1 23 13 24h12q12-3 13-24" fill="#98b2a2"/>
        <ellipse cx="31" cy="16" rx="19" ry="5.7" fill="#fcf2df"/>
        <ellipse cx="31" cy="17" rx="15" ry="3.3" fill="#c48944"/>
        <path d="M21 18q7-3 14-2m-14 8q-1 10 7 12" stroke="#fff3ce" stroke-width="2"/>
        <path d="M26 12q4-3 1-6t2-5m6 10q4-3 1-6" stroke="#9e8065"/>
        <path d="M33 30q3-7 9-5-2 8-9 5t3 5" fill="#e7e6c6"/>`,
      heat: `<path d="M11 22l4 15q16 8 36 0l3-15" fill="#bb764b"/>
        <path d="M10 18Q0 16 4 24l7 2m42-8q12-4 8 4l-8 4" stroke-width="3"/>
        <ellipse cx="32" cy="20" rx="24" ry="12" fill="#58473a"/>
        <ellipse cx="32" cy="19" rx="20" ry="9" fill="#eab762"/>
        <path d="M16 20q1-7 17-7m-1 13q10 0 15-5" stroke="#fff0bf"/>
        <path d="M21 17l2 1m11 3h3m-11 1 1 1m12-7 2 1"/>
        <circle cx="32" cy="35" r="8" fill="#fdf3dd"/>
        <path d="m32 35 3-4m-8 3q4-8 10-3" stroke="#bb4c31" stroke-width="2"/>`,
      ladle: `<path d="M8 17l5 24 36 1 6-23" fill="#9ba880"/>
        <path d="m15 23 3 14m1-13 2 14m24-14-2 15" stroke="#627852"/>
        <path d="M10 18 7 8l41 1 6 10" fill="#bdc7a8"/>
        <path d="m7 9 1-4 41 1-1 4M6 17h50v6L6 22Z" fill="#f2dc9f"/>
        <path d="M13 16q5-11 13-1 1-8 9-4t12 5" fill="#db9a4d"/>
        <path d="M33 26q-8-1-8 6t9 6q6-2 4-8m-9-3 4-2-2-2m4 10 3-3 3 3" stroke="#fff2cb" stroke-width="2"/>`
    };
    return `<svg class="gear-art" viewBox="0 0 64 48" fill="none" stroke="#654c36" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${drawing[kind]}</svg>`;
  }
  window.PancakeArt = { ingredient, guest, pan, tool };
})();
