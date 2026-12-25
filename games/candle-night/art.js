/* All the pieces are drawn in the same 100-unit sketchbook square.
   Separate moving parts let the flame, feet and wax scale independently. */
(() => {
  'use strict';
  const svg = (drawing, view = '0 0 100 100') =>
    `<svg aria-hidden="true" viewBox="${view}" fill="none" stroke="#634735" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${drawing}</svg>`;
  const ramp = (id, colors, radial = false) => {
    const tag = radial ? 'radialGradient' : 'linearGradient';
    return `<${tag} id="${id}">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</${tag}>`;
  };
  const defs = `<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>
    ${ramp('ivory',['#f2c78b','#ffedb7','#fff5d1','#ffedaf','#e6ac6a'])}
    ${ramp('hem',['#b73d29','#e55e3c','#ff8050','#d0482a'])}
    ${ramp('boot',['#80472f','#b26c40','#d89558'])}
    ${ramp('honey',['#df9043','#ffc45e','#ffdc85','#ffcb63','#dc8937'])}
    ${ramp('bronze',['#94592e','#ffca72','#b87837'])}
    ${ramp('enamel',['#30544e','#5c8476','#82a497','#426962','#244847'])}
    ${ramp('oak',['#925938','#c88e5d','#f1b97e','#b5784b'])}
    ${ramp('glass',['#385666','#81a7b3','#4d6976'])}
    ${ramp('goldGlass',['#fffbd7','#ffdf69','#ff963e'],true)}
    ${ramp('flame',['#ff9a2b','#ffb03d','#ff6e2e','#d8452a'])}
    <radialGradient id="aura"><stop stop-color="#fff4a9" stop-opacity=".99"/><stop offset=".5" stop-color="#ffc651" stop-opacity=".58"/><stop offset="1" stop-color="#ffaf33" stop-opacity="0"/></radialGradient>
    <radialGradient id="pencil"><stop stop-color="#795137" stop-opacity=".5"/><stop offset="1" stop-color="#866447" stop-opacity="0"/></radialGradient>
    <pattern id="hatch" width="3" height="2" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path d="M0 0V2" stroke="#92502e" stroke-width=".6" opacity=".55"/></pattern>
    </defs></svg>`;
  const shadow = (y=89,rx=36) => `<ellipse cx="51" cy="${y}" rx="${rx}" ry="6" stroke="none" fill="url(#pencil)"/>`;
  const spark = (x,y,k=1,color='#ffbc42') =>
    `<path transform="translate(${x} ${y}) scale(${k})" d="M-1-8Q0-1-6 0Q-.8 1 0 8Q.8 1 6 0Q1-1-1-8Z" fill="${color}" stroke="none"/>`;
  const fire = `<g class="fire">
    <circle cx="50" cy="-13" r="30" fill="url(#aura)" stroke="none"/>
    <path fill="url(#flame)" stroke="#b94728" stroke-width="1.6" d="M49-5C37-6 39-16 46-23Q49-26 47-31C53-29 57-23 56-19L59-22C64-15 60-4 49-5Z"/>
    <path fill="#fff4a1" stroke="none" d="M49-6C41-9 50-14 50-21C55-18 59-5 49-6Z"/>
    <path stroke="#ffe7a1" stroke-width="1.2" d="M44-15L46-18M51-27L53-24"/>
    <path d="M50 1Q52-5 49-9" stroke-width="2.2"/></g>`;
  function candle(h, pose='idle') {
    const base = Math.min(27, 3.8*h), y = 54-base;
    const side = pose==='stride' || pose==='reach';
    const dead = !h, joy = pose==='joy';
    const marks = Array.from({length:Math.max(0,h-1)}, (_,i) => {
      const ny=29+base/h*(i+1);
      return `<path d="M30 ${ny}q${i%2?5:8} 1.5 ${i%2?9:13} 1.6" stroke="#a46c38" stroke-width="${h>9?1:1.65}"/>`;
    }).join('');
    const arm = side||joy ? 'M65 60Q75 65 82 55Q83 50 88 51Q94 53 91 59Q85 72 66 72Z' :
      'M66 26Q74 24 79 30Q83 38 75 37L65 34Z';
    return `<g class="candle">
      ${shadow(92)}
      <g fill="url(#boot)" stroke-width="2">
      <path d="${side?'M42 77Q30 75 24 81Q20 78 16 80Q9 88 18 93Q32 94 43 85Z':'M35 79L34 84C23 84 23 94 34 94Q44 95 45 91L44 76Z'}"/>
      <path d="${side?'M54 81Q54 91 66 91C76 92 86 84 77 79Q74 77 70 80L65 76Z':'M54 77L55 90Q57 95 71 93C78 91 75 85 66 84L65 78Z'}"/>
      <path stroke-width="1.3" stroke="#ffd38a" d="${side?'M16 86L19 83M72 83L75 82':'M30 89L34 87M67 87L71 89'}"/>
      </g>
      <path fill="url(#ivory)" transform="translate(0 ${side||joy?0:y})" d="${arm}"/>
      <path fill="url(#hem)" stroke="#94402d" d="M34 ${y+22}C20 ${y+20} 16 ${y+10} 5 ${y+16}L10 ${y+20}L6 ${y+26}Q20 ${y+25} 31 ${y+31}Z"/>
      <path stroke="#ffbe80" stroke-width="1" d="M10 ${y+16}l3 8M13 ${y+16}l3 8"/>
      <g transform="translate(0 ${y})">
      <path fill="url(#ivory)" d="M28 0Q48-8 71 1L72 ${base+24}Q72 ${base+32} 52 ${base+32}Q27 ${base+32} 27 ${base+25}Z"/>
      <path fill="url(#hatch)" stroke="none" d="M28 1L33 3L32 ${base+24}Q32 ${base+31} 49 ${base+32}Q27 ${base+32} 28 ${base+24}Z"/>
      <path d="M69 7L69 ${base+22}" stroke="#ffe5a1" stroke-width="2"/>
      ${marks}
      <path fill="#fff6d8" stroke="#ac7143" stroke-width="1.4" d="M26 2Q27-4 50-4Q70-4 73 1L73 10Q70 15 68 8L68 5Q66 2 63 4Q58 7 49 5Q40 2 39 7Q35 11 34 6L34 12C34 19 26 19 26 13Z"/>
      <path fill="#efbf71" stroke="none" d="M33 0Q43-5 63-1Q71 2 56 2Q41 3 33 0Z"/>
      <path d="M29 6L29 12M39-1L45-2" stroke="#fff" stroke-width="2.4"/>
      ${dead?`<path d="M50 0L49-7M49-11C38-15 62-18 47-26" stroke="#77655e" opacity=".65"/>`:fire}
      <g transform="translate(${side?4:0} 0)">
      <g fill="#f49b73" opacity=".66" stroke="none"><ellipse cx="39" cy="18" rx="5" ry="2.8"/><ellipse cx="63" cy="18" rx="4" ry="2.6"/></g>
      ${joy||dead?`<path d="${dead?'M39 12L46 16L39 17M64 12L58 16L64 17M49 20Q52 17 55 20':'M40 15Q42 10 46 14M58 14Q60 10 64 15M48 17Q52 24 56 17Z'}" stroke-width="2.2"/>`:
      `<g stroke="none" fill="#50352b" class="eyes"><ellipse cx="43" cy="14" rx="2.7" ry="3.5"/><ellipse cx="60.5" cy="14" rx="2.55" ry="3.4"/><path d="M44 12.4h.1M61 12.3h.1" stroke="white" stroke-width="1.5"/></g>
      <path d="${h<=2?'M49 19Q52 15 55 19':'M49 17Q52 21 55 17'}" stroke-width="1.65"/>`}
      </g>
      <path fill="url(#hem)" stroke="#923e2a" d="M26 21Q44 26 71 21Q77 21 73 28Q58 34 27 29Q21 25 26 21Z"/>
      <path stroke="#ffb270" stroke-width="1.3" d="M36 25Q49 28 65 25"/>
      <path fill="#e6643c" d="M26 21Q37 18 34 28Q31 35 23 29Q20 23 26 21Z"/>
      <path fill="url(#ivory)" d="${side||joy?'M32 34Q29 30 20 33C10 37 8 49 19 46L28 43':'M30 29Q21 26 17 33Q14 40 23 39L30 36'}"/>
      </g></g>`;
  }
  function lantern(lit=false) {
    return `${shadow(90,33)}
      ${lit?'<circle stroke="none" fill="url(#aura)" r="56" cx="50" cy="40"/>':''}
      <path fill="url(#enamel)" d="M45 56H55L56 78Q68 81 69 87L70 91Q50 95 30 91Q29 82 43 79Z"/>
      <path fill="url(#bronze)" d="M42 73Q50 71 58 73L57 79Q49 81 42 79Z"/>
      <path d="M33 87Q50 90 67 87M48 69V61" stroke="#bdd0aa" stroke-width="1.4"/>
      <path fill="url(#${lit?'goldGlass':'glass'})" d="M24 28L76 27L68 62Q48 67 32 62Z"/>
      <path fill="url(#enamel)" d="M24 28H30L36 60L64 60L70 28L76 27L69 60Q73 65 66 66Q47 68 31 65L30 61Z"/>
      <path stroke="#30494a" stroke-width="1.7" d="M36 28L40 60M64 29L60 60"/>
      <path d="M27 34L31 50M73 32L70 45M37 63H52" stroke="#9cbca8" stroke-width="1.3"/>
      <path d="M34 34L36 44M42 34L46 34" stroke="#d6edf2" stroke-width="2"/>
      ${lit?'<g transform="translate(0 61) scale(1)">'+fire+'</g>':
        '<path fill="#233f49" d="M45 59L46 55L54 55L56 59ZM50 54V49"/><path d="M46 52H54" stroke="#d99355"/>'}
      <path fill="url(#bronze)" d="M47 16C35 3 63 3 53 16Z"/>
      <path fill="url(#enamel)" d="M43 14L56 14Q60 21 76 24L79 29Q50 33 21 29L24 24Q39 21 43 14Z"/>
      <path stroke="#34524d" d="M33 27L44 18M56 17L68 27M23 25Q48 29 77 25"/>
      <path stroke="#bfceb0" stroke-width="1.6" d="M44 18L35 24M48 18L46 24"/>
      <path fill="url(#bronze)" d="M43 12Q49 10 57 12V16Q49 18 43 16Z"/>
      ${lit?spark(17,40,1)+spark(85,24,.7)+spark(80,55,.8):''}`;
  }
  const wax = `${shadow(80)}
    ${[24,12,0].map((y,i)=>`<g transform="translate(0 ${y})">
    <path fill="url(#honey)" stroke="#a76232" d="M24 32Q50 16 76 32L76 47C75 60 26 61 24 47Z"/>
    <path fill="url(#hatch)" stroke="none" d="M25 37L31 40L32 53L25 49Z"/>
    <path d="M34 45L34 51M38 47L38 51" stroke-width="2.2" stroke="#ffe8a1"/>
    </g>`).join('')}
    <path fill="#ffe496" stroke="#b76f34" d="M24 33C26 19 71 19 76 32L76 43Q75 49 70 45L69 40Q67 38 64 42Q57 46 57 40Q48 38 44 43L43 49C43 56 35 54 36 49L35 41Q34 39 28 39Q24 39 24 33Z"/>
    <path d="M29 32Q36 26 52 27M39 44V48" stroke="#fff6c4" stroke-width="2.4"/>
    <path d="M37 32Q52 39 65 31Q54 24 43 30" stroke="#ebb153" stroke-width="1.5"/>${spark(75,20,1.15,'#e19331')}${spark(20,34,.75,'#da9337')}`;
  const gate = `${shadow(88,45)}
    ${[13,68].map(x=>`<g transform="translate(${x} 0)">
      <path fill="url(#oak)" d="M3 27H19L18 83L1 84Z"/>
      <path d="M7 40L5 66M12 46L12 54M15 38L14 61" stroke="#965a38" stroke-width="1.2"/>
      <path fill="url(#enamel)" d="M1 69L19 68L21 86Q10 88 0 86Z"/>
      <path d="M3 72L17 71M4 83H17" stroke="#c1c99e" stroke-width="1.3"/>
      <circle cx="10" cy="77" r="2.4" fill="#d3a968"/>
    </g>`).join('')}
    <path fill="url(#oak)" d="M8 17Q51 14 92 18L91 34Q52 36 9 34Z"/>
    <path d="M12 21L35 20M66 28L87 29M14 31H27" stroke="#905838" stroke-width="1.3"/>
    <path fill="url(#enamel)" d="M17 15H26L27 36L16 35ZM73 15L83 16L84 36H73Z"/>
    <path fill="#ffce70" d="M38 14Q50 11 62 14L62 30L50 42L38 31Z"/>
    <path d="M50 19V32M43 26L50 33L57 26" stroke-width="3"/>
    <path d="M20 21H22M77 21H79" stroke="#ffd187" stroke-width="3"/>`;
  const star = `<path fill="#ffcb5f" stroke="#ab6935" stroke-width="4" d="M45 12Q50 3 55 13L66 35L89 38Q99 39 92 47L74 63L78 86Q79 96 69 91L49 80L29 90Q20 95 22 85L25 62L8 45Q3 38 12 37L35 34Z"/><path stroke="#fff1a6" stroke-width="4" d="M18 43L40 40L49 20"/>`;
  const moon = `<path fill="#fbc871" stroke="#855538" stroke-width="3.2" d="M63 10C3 3-6 82 49 89Q80 93 93 57C49 82 26 25 63 10Z"/><path stroke="#ffe4a2" stroke-width="4" d="M37 21Q19 31 19 51"/>${spark(73,33,2.6,'#cf7540')}${spark(52,45,1.15,'#e3973c')}`;
  const icons = {
    pennant:'<path d="M5 22L4 3" stroke="#684428"/><path d="M4 4Q9 1 14 4Q17 6 21 4L18 9L21 14Q16 16 12 14Q8 12 5 14Z" fill="#d96440" stroke="#943e25" stroke-width="1.4"/><path d="M8 6L8 10" stroke="#ffd692"/>',
    rewind:'<path fill="#f4c16c" d="M21 4L11 12L21 20ZM11 4L2 12L11 20Z"/>',
    undo:'<path d="M10 4L3 10L10 16M4 10Q14 8 18 11Q22 14 20 20"/>',
    hint:'<path fill="#ffdb85" d="M8 16C8 13 5 12 5 8A7 7 0 0 1 19 8C19 12 16 13 16 16Z"/><path d="M9 19H15M11 22H13M12 15V11L10 9M12 11L14 9"/>',
    restart:'<path d="M4 3V10H11M4 9A9 9 0 1 1 5 18"/>',
    help:'<circle cx="12" cy="12" r="10"/><path d="M9 9A3.1 3.1 0 1 1 14 11.2Q12 12 12 14M12 17v.25"/>',
    back:'<path d="M10 5L3 12L10 19M4 12L22 12"/>',
    grid:'<path d="M3 3L10 3V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z"/>',
    close:'<path d="M5 5L19 19M19 5L5 19"/>',
    left:'<path d="M15 5L8 12L15 19"/>',
    right:'<path d="M9 5L16 12L9 19"/>',
    foot:'<path d="M10 12L4 13C1 3 9 1 10 7ZM5 16L11 15L11 18Q8 22 5 18ZM14 9L20 10C23 0 15-2 14 4ZM19 13L13 12V15Q16 19 19 15Z" transform="translate(0 2)" fill="currentColor" stroke-width="1"/>',
    check:'<path d="M4 13L10 18L21 5" stroke-width="3"/>',
    down:'<path d="M6 10L12 16L18 10"/>'
  };
  const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round">${icons[name]}</svg>`;
  window.CandleArt = { svg, defs, star, moon, wax, gate, lantern, candle, icon, spark, shadow, fire };
})();

