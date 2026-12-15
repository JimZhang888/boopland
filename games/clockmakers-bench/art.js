/* Original vector drawings. The same tooth geometry is used on the bench and in the tray. */
(() => {
  'use strict';
  const tau = Math.PI * 2;
  const ink = '#494b3e';
  const colors = {
    drive: ['#c78938', '#ffe29b', '#715d43'],
    low: ['#98a174', '#d9dec3', '#687761'],
    high: ['#7faaa8', '#dae2d5', '#536d67'],
    hand: ['#d9904a', '#ead8ab', '#806a4a']
  };
  const fmt = n => +n.toFixed(3);
  function circle(r, fill, stroke = ink, w = 1, x = 0, y = 0) {
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  }
  function path(d, fill = 'none', stroke = ink, w = 1, extra = '') {
    return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" ${extra}/>`;
  }
  const polar = (r, a) => fmt(Math.cos(a) * r) + ' ' + fmt(Math.sin(a) * r);
  function ticks(start, end, count, heavyEvery, color, width) {
    let d = '';
    for (let i = 0; i < count; i++) {
      const a = tau * i / count - Math.PI / 2;
      d += 'M' + polar(i % heavyEvery === 0 ? start - 3 : start, a) + 'L' + polar(end, a);
    }
    return path(d, 'none', color, width);
  }

  // Rounded trapezoidal teeth straddle the pitch circle by one module.
  function wheel(teeth, unit, kind) {
    const [body, light, shade] = colors[kind];
    const r = teeth * unit / 2, root = r - unit * 1.07, tip = r + unit * .82;
    const pitch = tau / teeth;
    let outline = '';
    for (let t = 0; t < teeth; t++) {
      for (const [shift, rad] of [[-.5, root], [-.33,root], [-.17,tip],[.16,tip],[.32,root]]) {
        outline += (outline ? 'L' : 'M') + polar(rad, (t + shift) * pitch);
      }
    }
    const rim = r - unit * 1.8, hub = Math.max(3, r * .21);
    let holes = '';
    const spokes = teeth >= 24 ? 6 : 4;
    for (let i = 0; i < spokes; i++) {
      const a = tau * i / spokes, b = tau * (i + 1) / spokes;
      const outer = rim * .84, inner = hub * 1.4;
      holes += 'M' + polar(inner,a+.23) + 'L' + polar(outer,a+.13)
        + 'A' + outer + ' ' + outer + ' 0 0 1 ' + polar(outer,b-.16)
        + 'L' + polar(inner,b-.22) + 'A' + inner + ' ' + inner + ' 0 0 0 ' + polar(inner,a+.23) + 'Z';
    }
    const shape = outline + 'Z' + holes;
    // A narrow lower edge and a chased rim follow the tooth contour exactly.
    let rivets = '';
    for(let i=0;i<spokes;i++) {
      const a=tau*i/spokes, x=fmt(rim*.92*Math.cos(a)), y=fmt(rim*.92*Math.sin(a));
      rivets+=circle(unit*.27,light,shade,.55,x,y);
    }
    return '<g transform="translate(0 1.35)">' + path(shape,shade,ink,.75,'fill-rule="evenodd"')+'</g>'
      + path(shape, body, ink, Math.max(.6,unit*.28),'fill-rule="evenodd" stroke-linejoin="round"')
      + path(shape,'url(#patina)','none',0,'fill-rule="evenodd"')
      + path(shape, 'url(#micro)', 'none', 0, 'fill-rule="evenodd" opacity=".58"')
      + circle(rim, 'none', light, Math.max(.7, unit*.36))
      + circle(rim - unit*.67, 'none', shade,.65)
      + circle(hub*1.18,'#eed09c',shade,.8)
      + circle(hub*.88,shade,ink,.8)
      + circle(hub*.67,light,shade,.6)
      + ticks(hub*1.32, hub*1.46, teeth, 4, shade, .48)
      + rivets;
  }

  function screw(x,y,r=3.3,angle=-32) {
    return `<g transform="translate(${x} ${y}) rotate(${angle})">` + circle(r,'#b9b5a0','#555547',.9)
      + path('M'+(-r*.72)+' 0h'+(r*1.44),'none','#5d5a4d',1.15) + '</g>';
  }
  const defs = `<defs>
    <linearGradient id="patina" x1="0" y1="0" x2=".65" y2="1">
      <stop stop-color="#fff5b8" stop-opacity=".65"/><stop offset=".38" stop-color="#fff7c3" stop-opacity=".12"/>
      <stop offset=".72" stop-color="#7c421c" stop-opacity=".21"/><stop offset="1" stop-color="#71371b" stop-opacity=".38"/>
    </linearGradient>
    <radialGradient id="enamel" cx=".43" cy=".4" r=".62">
      <stop stop-color="#fff0ce"/><stop offset=".76" stop-color="#eed29b"/><stop offset="1" stop-color="#ba834b"/>
    </radialGradient>
    <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(25)"><path d="M0 0v5" stroke="#6b6956" stroke-width=".75" opacity=".55"/></pattern>
    <pattern id="micro" width="4.2" height="4.2" patternUnits="userSpaceOnUse"><path d="m0 3 1-1m2-1 .6-.4" stroke="#6c6957" stroke-width=".45" opacity=".44"/></pattern>
    <pattern id="knurl" width="3.5" height="4" patternUnits="userSpaceOnUse"><path d="M.7 0v4" stroke="#6a604d" stroke-width="1.3"/></pattern>
    </defs>`;

  function caseDrawing(chapter=0) {
    const shell=['#ce9042','#a37350','#89a38c','#849ba6','#c78752','#b18662'][chapter];
    const romans = ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
    const numerals = romans.map((v,i) => {
      return `<text x="0" y="-140" transform="rotate(${i*30})" text-anchor="middle" font-family="Georgia,serif" font-size="8.7" fill="#696452">${v}</text>`;
    }).join('');
    const crescent = 'M-102 61 Q-90 77 -65 76 Q-32 74 -23 86 Q-9 99 11 89 Q32 78 52 82 Q81 86 101 62 A120 120 0 0 1 -102 61Z';
    const scroll = 'M-78 87q18-6 24 1q8 10 18 6q8-4 2-8q-4-2-5 2m-25 1q12 9 23 9M78 87q-18-6-24 1q-8 10-18 6q-8-4-2-8q4-2 5 2m25 1q-12 9-23 9';
    let bezel = '';
    for (let i=0;i<150;i++) {
      const a=i*tau/150;
      bezel += 'M'+polar(157,a)+'L'+polar(160,a+.006);
    }
    return `<g transform="translate(255 216)" stroke-linecap="round" stroke-linejoin="round">`
      + `<ellipse cx="3" cy="5" rx="164" ry="164" fill="#4f5146" opacity=".10"/>`
      + path('M-8-159v-18h16v18','#a79878',ink,1.6)
      + path('M-19-182c-17-7-15-30-3-38c12-9 35-7 44 4c13 16 4 30-9 35l-2-5c14-7 17-19 7-29c-8-7-25-9-35-2c-12 9-10 24 1 30Z','#c7ba96',ink,1.4)
      + path('M-16-187q-12-9-6-21m17-13q18-3 25 9','none','#80785f',.8)
      + path('M-12-168q-4-5-3-13q1-6 15-8q14 1 15 8q1 8-3 13Z','#b6a17a',ink,1.4)
      + path('M-12-168q-4-5-3-13q1-6 15-8q14 1 15 8q1 8-3 13Z','url(#knurl)','none')
      + path('M-11-168h22m-23 3h24','none',ink,1.5)
      + circle(164,shell,ink,1.9) + circle(163,'url(#patina)','none') + circle(161.8,'none','#756b54',.8) + path(bezel,'none','#756f5c',.9)
      + circle(155.6,'#edbe71',ink,1.4) + circle(153.3,'#f3ead5','#847f6b',.85)
      + path('M-131-74q21-38 53-56m-48 54q18-31 40-46m166 248q36-21 53-57','none','#fff6de',1)
      + ticks(149.2,152,120,5,'#706c5d',.76) + numerals
      + circle(137.2,shell,'#777561',.8) + circle(134.6,'url(#enamel)',ink,1.25)
      + circle(131.9,'url(#micro)','#ad9f7e',.85)
      + path('M-122-35q13-58 62-79q26-11 47-8m72 13q45 25 58 54m-222 12q8-37 22-51','none','#a99f82',.9)
      + path('M-119-43q18-41 38-54l10 8q3 3 15-4l19-16q8-6 24-6q30-2 54 10l26 10q10 5 17 16l20 28q3-38-43-66q-58-37-123-11q-51 20-62 75Z','#c4bda0','#807d66',.85)
      + path('M-116-55q19-48 55-62m116 2q28 12 48 40','none','#e5ddc6',1.2)
      + path(crescent,'#b9b699','#78755c',1) + path(crescent,'url(#hatch)','none')
      + path(scroll,'none','#77755f',1) + path('M-82 93q30 28 69 30m26 0q45-4 67-29','none','#827b63',.8)
      + circle(7,'#ead29a','#7e7a66',.9,0,106) + circle(4.6,['#853e32','#346360','#93612b','#486583','#A13F3C','#426b52'][chapter],'#71412c',.7,0,106) + circle(1.4,'#fff1be','none',0,-1.4,104.5)
      + screw(-77,-91) + screw(79,-88,3.5,22) + screw(-87,78,3.2,25) + screw(88,79) + screw(0,-118,3,20)
      + '</g>';
  }

  // Fine outlines of a setting tool and a pair of tweezers beside the movement.
  function toolsDrawing() {
    return `<g class="bench-tools"><image href="./loupe.webp" x="12" y="66" width="75" height="74" transform="rotate(-15 50 103)"/>
    <g fill="none" stroke="#765236" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round" opacity=".9">
      <g transform="translate(433 235) rotate(19)">
        <path d="M-3-81q-5-7-9 0l2 48 4 70 4 35 2 4-1-46-1-66-1-45Zm-4 1 5 49 7 68 4 33 3 5-3-43-5-67-4-46q-1-4-5 1Z" fill="#d3d4c1"/>
        <path d="m-9-77 4 51m3-56 4 50m-12-42 5-3m-4 7 5-3m0-3 4-2m-3 6 4-3"/>
      </g>
      <g transform="translate(457 105) rotate(28)">
        <path d="M-3-27v-22l3-7 2 7v22Z" fill="#bfc4af"/><path d="M-4-27h8v9h-8Z" fill="#b9b8a3"/>
        <path d="M-5-19q5-3 10 0l1 39-2 12h-8l-3-12Z" fill="#b57449"/><path d="m-3-14 1 32m4-34v35m-8 2h11m-9 5h8"/>
      </g></g></g>`;
  }
  function mini(part,largest) {
    const unit = 39 / largest;
    return `<svg aria-hidden="true" viewBox="-23 -23 46 46">` + part.map((n,p)=>n ? wheel(n,unit,p?'high':'low') : '').join('')
      + screw(0,0,2.7) + '</svg>';
  }
  // Pip braces a loupe in both paws. The eyes, tail and brass rim react
  // independently to a blocked train and to the final test.
  const maker=`<svg viewBox="0 0 162 154" xmlns="http://www.w3.org/2000/svg">
    <g stroke="#694d38" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">
      <ellipse cx="85" cy="139" rx="62" ry="7" fill="#814a28" opacity=".15" stroke="none"/>
      <path class="tail" d="M53 132C19 145 4 122 13 111S31 115 23 119C28 111 18 109 16 117S32 139 51 125Z" fill="#eeb390"/>
      <path d="M73 73Q35 75 32 117Q30 135 52 136L93 135Q109 119 95 89Z" fill="#b48662"/>
      <path d="M50 81Q65 82 71 100L63 132Q52 138 33 130L30 121Q42 124 45 106L42 99Z" fill="#64837c"/>
      <path d="M34 126Q45 128 49 106M41 131L48 131M54 91Q68 110 54 124" stroke="#eadab2" stroke-width="1.1" fill="none" stroke-dasharray="2 3"/>
      <path d="M68 129Q74 139 88 136Q94 130 83 129M46 132Q44 140 53 140H68Q72 134 63 132" fill="#f5c799"/>
      <path d="M62 138L61 135M67 138L65 135" stroke-width="1.1"/>
      <g class="head">
        <path d="M72 45C69 22 85 9 101 18S111 52 98 59" fill="#bb8763"/>
        <path d="M77 40Q78 16 95 23T101 49" fill="#e9ac8c" stroke="#895640"/>
        <path d="M48 57Q51 30 79 32Q98 32 106 51Q110 65 126 67Q128 79 104 87Q88 100 62 93Q38 89 40 64Z" fill="#c48f60"/>
        <path d="M52 78Q65 78 74 70Q87 57 102 66Q112 72 126 69Q124 84 97 89Q68 104 52 78Z" fill="#ffe3b6" stroke="none"/>
        <path d="M57 62Q34 84 20 60C6 36 29 11 50 24Q66 33 57 51" fill="#c58d64"/>
        <path d="M49 55C35 68 20 50 28 36S58 34 49 55Z" fill="#f2ba96" stroke="#9c6348"/>
        <path d="M32 48Q30 39 37 38M52 30Q45 23 36 24M53 79L59 82M52 74L60 78M62 44L70 40M69 46L74 43M71 52L74 50" stroke="#f6cc97" fill="none" stroke-width="1.2"/>
        <path d="M65 34Q70 25 76 26L74 31Q83 25 85 29L81 33" fill="#d9a775"/>
        <path d="M119 67Q123 61 129 65Q133 69 124 73Q118 73 119 67" fill="#634137"/>
        <path d="M123 66L126 66" stroke="#efdabb"/>
        <ellipse cx="78" cy="73" rx="8" ry="4.6" fill="#de845f" opacity=".66" stroke="none"/>
        <path d="M103 76l13 4M104 73l11 1M102 79l9 5M78 61Q80 57 85 57" fill="none" stroke-width="1.1"/>
        <g class="eye"><ellipse cx="91" cy="58" rx="4.6" ry="6.5" fill="#483626"/><circle cx="92.8" cy="55.7" r="1.65" fill="white" stroke="none"/></g>
        <g class="smile" fill="none"><path d="M85 59Q91 50 96 58M88 81Q94 89 101 80" stroke-width="2.6"/></g>
        <path d="M46 86Q65 101 89 93L92 100Q64 109 43 92Z" fill="#b85437"/>
      </g>
      <g class="loupe">
        <path d="M122 96L99 131Q96 136 90 130L113 91Z" fill="#a0613f"/>
        <circle cx="130" cy="84" r="23" fill="#d8a352"/>
        <circle cx="130" cy="84" r="18.7" fill="#d3ebdf" fill-opacity=".52"/>
        <path d="M116 89Q111 78 125 71M118 91L119 93M134 63Q147 66 150 79M105 107L113 112" stroke="#fff5d2" fill="none" stroke-width="2.4"/>
        <path d="M63 106Q63 123 78 124L100 116L96 104L78 110" fill="#94a893"/>
        <path d="M91 107Q99 98 106 102L111 108Q112 116 99 117L95 116Z" fill="#ffdbaf"/>
        <path d="M105 104l4 5m-8-3 4 5" fill="none" stroke-width="1.2"/>
      </g>
      <path class="spark" d="M136 16L139 26L149 29L139 32L136 42L133 32L123 29L133 26Z" fill="#fff5b0"/>
      <path class="surprise" d="M136 29L134 45M133 52L133 53" fill="none" stroke="#a14e39" stroke-width="5"/>
    </g></svg>`;
  window.ClockArt = {maker,circle,path,wheel,screw,defs,caseDrawing,toolsDrawing,mini};
})();
