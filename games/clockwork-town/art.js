/* Live clockwork drawings over illustrated town settings. */
(function (root) {
  'use strict';
  const P=typeof module==='object'&&module.exports?require('./paper-surface.js'):root.ClockworkPaper;
  const Y=typeof module==='object'&&module.exports?require('./yard-art.js'):root.ClockworkYard;
  const C=typeof module==='object'&&module.exports?require('./chapter-art.js'):root.ClockworkChapters;
  const J=typeof module==='object'&&module.exports?require('./journey.js'):root.ClockworkJourney;
  const JA=typeof module==='object'&&module.exports?require('./journey-art.js'):root.ClockworkJourneyArt;
  const ink = '#75502b';
  // Eight broad teeth keep the silhouette legible on the drain and in the pocket.
  function gear(x,y,r,fill='#f2b345',spinning=false) {
    const teeth=Array.from({length:8},(_,i)=>[-.39,-.19,-.14,.14,.19].map((a,j)=>{
      const angle=i*Math.PI/4+a, radius=r*(j===2||j===3?1:.76);
      return [(Math.cos(angle)*radius).toFixed(1),(Math.sin(angle)*radius).toFixed(1)].join(' ');
    }).join(' ')).join(' ');
    return `<g transform="translate(${x} ${y})"><g ${spinning?'class="gear-spin"':''} stroke="${ink}" stroke-width="2.2" stroke-linejoin="round">
      <path fill-rule="evenodd" d="M${teeth}Z M${-r*.29} 0a${r*.29} ${r*.29} 0 1 0 ${r*.58} 0a${r*.29} ${r*.29} 0 1 0 ${-r*.58} 0Z" fill="${fill}"/>
      <path d="M${-r*.54} 0q0 ${-r*.54} ${r*.54} ${-r*.54}" stroke="#ffdc83" fill="none" stroke-width="2"/>
    </g></g>`;
  }
  const leaf = (x,y,scale=1) => `<g transform="translate(${x} ${y}) scale(${scale})" stroke="#879773" stroke-width="1.6" fill="#c7d1ad"><path d="M0 0q-9-39 8-75" fill="none"/><path d="M2-31q-26-2-24-22Q0-56 2-31M5-48q24 0 25-23Q7-72 5-48" fill="#a5b780"/><path d="m-15-47 17 16M24-65 5-48" fill="none"/></g>`;
  const defs = `<defs>
    <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(22)"><path d="M0 0v8" stroke="#7f856c" stroke-width=".6" opacity=".18"/></pattern>
    <pattern id="bricks" width="100" height="52" patternUnits="userSpaceOnUse"><path d="M0 0h100M0 26h100M24 0v26M74 26v26" fill="none" stroke="#a5aa91" stroke-width=".8" opacity=".25"/></pattern>
    <pattern id="paperDots" width="38" height="37" patternUnits="userSpaceOnUse"><circle cx="4" cy="7" r=".7" fill="#7a8062" opacity=".13"/><path d="m21 23 2 1M31 5h2" stroke="#989c81" stroke-width=".7" opacity=".15"/></pattern>
    <linearGradient id="wash" x2="0" y2="1"><stop stop-color="#e8eddf"/><stop offset="1" stop-color="#faf6e8"/></linearGradient>
    <radialGradient id="lampGlow"><stop stop-color="#eee0a5" stop-opacity=".65"/><stop offset="1" stop-color="#eee0a5" stop-opacity="0"/></radialGradient>
    <filter id="pencilShadow" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="1" dy="3" stdDeviation="2" flood-color="#657155" flood-opacity=".12"/></filter>
  </defs>`;
  // One drawing for every room. At phone scale the face is only about 30px wide.
  function robot(x=410, tall=false, prefix='yard-', carrying='') {
    const lift=tall?42:0;
    const legs=[-1,1].map(side=>`
      <g transform="scale(${side} 1)">
        <path d="M16 ${-39-lift} 21 1" stroke-width="9"/>
        <path d="M16 ${-39-lift} 21 1" stroke="#d3b388" stroke-width="5"/>
        <circle cx="19" cy="-17" r="5.5" fill="#bb9369"/><circle cx="19" cy="-17" r="1.8" fill="#785233" stroke="none"/>
        <path d="M12 9Q11-4 21-4 35-4 36 9Q26 12 12 9Z" fill="#626e66"/>
        <path d="M13 7q10 2 22 0" fill="none" stroke="#424f49"/>
      </g>`).join('');
    return `<g class="scene-robot" style="transform:translate(${x}px, 478px)" stroke-linecap="round" stroke-linejoin="round">
      <g transform="scale(1.12)" stroke="#674528" stroke-width="2">
      <ellipse cx="-5" cy="10" rx="47" ry="5" fill="#925932" opacity=".19" stroke="none" filter="url(#${prefix}ground-soft)"/>
      ${legs}
      <g class="robot-upper" style="transform:translateY(-${lift}px)"><g class="robot-body">
        <path d="M-22-63 -40-48 -50-32M21-61 41-81 58-94" fill="none" stroke-width="9"/>
        <path d="M-22-63 -40-48 -50-32M21-61 41-81 58-94" fill="none" stroke-width="5" stroke="#d4b689"/>
        <g fill="#b89770"><circle cx="-40" cy="-48" r="5"/><circle cx="41" cy="-81" r="5"/></g>
        <path d="M-40-48h.1M41-81h.1" stroke-width="3"/>
        <path d="M-57-19a10 10 0 1 1 13-2l-4-4a4 4 0 1 0-6 1ZM72-91a10 10 0 1 1 0-12l-5 3a4.3 4.3 0 1 0 0 6Z" fill="#e6b970"/>
        <path d="M-22-69Q1-75 22-70L26-37Q20-30-21-33Q-27-34-26-40Z" fill="#9ca580"/>
        <rect x="-8" y="-56" width="26" height="13" rx="3" fill="#ffdf9e" stroke-width="1.6" transform="rotate(-5)"/>
        <path d="M-9-49h.1M10-51h.1" stroke-width="2.7"/>
        <g stroke="#245951">
          <path d="M-19-75Q-35-82-59-66l6 1-4 6 7-2-1 7q16-13 32-12Z" fill="#3c9c91"/>
          <path d="M-34-79Q-21-86 25-85L32-71C28-59-26-55-32-66Z" fill="#359083"/>
          <path d="M-26-69q18 7 47-2" fill="none" stroke="#7ac7af" stroke-width="2"/>
        </g>
        <g transform="rotate(-8 0 -100)">
          <path d="M-5-124v-9h10v9" fill="#d18c37"/>
          <path fill-rule="evenodd" d="M-1-143q-12-15-22-3c-9 13 7 25 20 14h6c14 10 28-3 19-15q-10-10-21 4ZM-9-140a5 5 0 1 0-10 0 5 5 0 1 0 10 0Zm28 0a5 5 0 1 0-10 0 5 5 0 1 0 10 0Z" fill="#f1b544"/>
          <ellipse cx="40" cy="-99" rx="6" ry="9" fill="#c19862"/>
          <path d="M-41-108Q-40-124-24-126Q2-129 26-126Q40-125 41-110L42-86Q41-73 28-72Q1-69-26-71Q-40-72-42-87Z" fill="#f7bb4f"/>
          <path d="M-35-107Q-33-119-22-120L21-122" fill="none" stroke="#ffe498" stroke-width="3"/>
          <ellipse cx="-40" cy="-94" rx="7" ry="10" fill="#cda471"/>
          <path d="M-41-95v2" stroke-width="3"/>
          <path d="M-26-101Q-26-113-12-114L24-115Q36-114 36-102L35-89Q34-80 24-79L-15-78Q-26-79-26-90Z" fill="#ffedc7" stroke="#a46929" stroke-width="1.65"/>
          <g stroke="none" fill="#432b18"><ellipse cx="-9" cy="-97" rx="3.2" ry="4.6"/><ellipse cx="21" cy="-98" rx="3.2" ry="4.6"/>
            <path d="M-20-90l7 1m37-2 6-1" stroke="#f5b27a" stroke-width="4"/></g>
          <path d="M2-92q4 5 9-1" fill="none" stroke="#4d301d" stroke-width="2.5"/>
        </g>
        ${carrying}
      </g></g></g></g>`;
  }
  const magnet=`<path d="M11 52V29a21 21 0 0 1 42 0v23H39V29a7 7 0 0 0-14 0v23Z" fill="#e55233" stroke="#82331f" stroke-width="2.5"/>
    <path d="M11 39h14v14H11ZM39 39h14v14H39Z" fill="#fff0cd" stroke="#794929" stroke-width="2"/>
    <path d="M16 32q-1-16 14-20" fill="none" stroke="#ffaf78" stroke-width="2.3"/>`;
  const iconParts = {
    cord:`<path d="M21 12h22v40H21Z" fill="#d89b46" stroke="#805230" stroke-width="3"/>
      <path d="M18 19l28 3-28 4 28 4-28 4 28 4-28 4 27 1q14 0 11 12" fill="none" stroke="#926032" stroke-width="6"/>
      <path d="M18 19l28 3-28 4 28 4-28 4 28 4-28 4 27 1q14 0 11 12" fill="none" stroke="#ffdf94" stroke-width="3"/>
      <rect x="14" y="7" width="36" height="9" rx="4" fill="#e9b05d" stroke="#714521" stroke-width="2.5"/>
      <rect x="14" y="47" width="36" height="9" rx="4" fill="#e9b05d" stroke="#714521" stroke-width="2.5"/>`,
    magnet,
    hook:`<path d="M12 8q20-8 20 16" fill="none" stroke="#88592b" stroke-width="3"/>
      <g transform="translate(5 13) scale(.84)">${magnet}</g><path d="M29 20h6" stroke="#d9a65c" stroke-width="5"/>`,
    gear:gear(32,32,23),
    oil:'<path d="m17 29 23-4 7 25-32 3Z" fill="#75a78a" stroke="#697760"/><path d="M21 28v-7l12-2v7M43 32l15-13-8 21" fill="#f6ce83" stroke="#697760"/><path d="M15 34Q3 23 9 46l7-3" fill="none" stroke="#697760"/><path d="m23 36 13-2M25 42l11-2" stroke="#eef0dd" stroke-width="2"/>',
    lens:'<circle cx="32" cy="32" r="23" fill="#f4bc5d" stroke="#825332" stroke-width="3"/><circle cx="32" cy="32" r="18" fill="#c0e4d8" stroke="#a9bcb1"/><path d="m20 31 12-12M24 40l18-18" stroke="#fffef3" stroke-width="4"/>'
  };
  Object.assign(iconParts, {
    arm:'<path d="M15 46V29h28V14" fill="none" stroke="#7d9384" stroke-width="9"/><path d="M15 46V29h28V14" fill="none" stroke="#cddbd0" stroke-width="4"/><circle cx="15" cy="47" r="7" fill="#a4b49b" stroke="#74826c"/>',
    grip:'<rect x="22" y="10" width="20" height="43" rx="8" fill="#e2a758" stroke="#887d61"/><path d="M28 17v28m8-28v28" stroke="#e9d7b5"/>',
    crank:'<path d="M13 48V30h29V15" fill="none" stroke="#819586" stroke-width="8"/><rect x="35" y="7" width="14" height="23" rx="5" fill="#e2a758" stroke="#887d61"/><circle cx="13" cy="48" r="7" fill="#b5c5a5" stroke="#78886d"/>',
    bridgeKey:'<circle cx="21" cy="20" r="12" fill="#ffc654" stroke="#916336" stroke-width="3"/><circle cx="21" cy="20" r="5" fill="#fff0ce" stroke="#875127"/><path d="m30 29 23 23m-8-8-6 6m0-12-6 6" stroke="#b98232" stroke-width="6"/>',
    mainspring:'<path d="M53 31c0-29-45-30-45 0s41 30 41 2-34-25-34-1 27 23 27 1-20-16-20-1 13 14 13 0" stroke="#996536" stroke-width="4" fill="none"/><path d="M53 31v20h-9" fill="none" stroke="#996536" stroke-width="3"/>'
  });
  function icon(id) { if(id?.startsWith('part_'))id=J.get(id.slice(5))?.icon;return P.svg(iconParts[id]||'','0 0 64 64'); }
  function placed(id,x,y,size=64) { return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 64 64" stroke-width="1.5">${iconParts[id]}</svg>`; }
  const symbols = [
    '<path d="M15 47q-9-28 34-33 0 37-34 33ZM15 47l25-24"/>',
    '<path d="M16 42h32l-5-8V24a11 11 0 0 0-22 0v10ZM26 49q6 8 12 0M32 9v4"/>',
    '<path d="m32 9 7 15 17 2-12 12 3 17-15-8-15 8 3-17L8 26l17-2Z"/>',
    '<path d="M42 11a23 23 0 1 0 12 33A24 24 0 0 1 42 11Z"/>'
  ];
  const symbol = index => P.svg((symbols[index]||'').replace('<path ','<path fill="#d6dec5" stroke="#7d9370" '),'0 0 64 64');
  const spots = {
    yard:[['cord',217,437,88,85],['magnet',165,281,80,80],['drain',554,510,205,90],['mural',452,214,145,96],['gate',804,312,244,340]],
    workshop:[['oil',283,174,80,82],['generator',214,360,140,170],['pipes',496,289,170,176],['drawer',724,432,112,95],['stairs',861,332,105,190]],
    tower:[['beacon',664,341,126,156],['chart',239,317,140,108],['town',420,291,175,110]],
    greenhouse:[['arm',175,326,85,75],['grip',295,222,75,80],['pump',475,350,186,242],['planter',726,423,174,116],['gardenExit',878,361,78,237]],
    bridge:[['cabinet',170,355,117,185],['balance',396,279,208,171],['bridgeLever',521,439,76,85],['toolbox',847,432,83,75],['bridgeExit',904,338,76,120]],
    station:[['timetable',190,323,103,118],['clockDrive',329,388,124,172],['signal',488,347,115,143],['mailcar',752,395,252,173]]
  };
  function scene(s, x) {
    if(s.room==='yard')return Y.scene(s,x,{defs,gear,robot,placed});
    if(J.get(s.room))return JA.scene(s,x,{defs,gear,robot,placed});
    return C.scene(s,x,{defs,gear,robot,placed});
  }
  Object.assign(spots,JA.spots);
  function pickup() {
    const prefix='pickup-';
    return `<svg viewBox="-75 294 184 215" aria-hidden="true">${P.defs(prefix)}
      ${P.cut(robot(0,false,prefix,Y.magnetLine(placed,gear,true)),prefix)}</svg>`;
  }
  function sketch() { return P.decorate(`<svg viewBox="0 0 220 170" fill="none" stroke="${ink}"><path d="M24 147q84 11 172-4" stroke="#bdc5ad"/>${gear(91,98,39,'#d9d2ad')}${gear(145,69,26,'#cad4b9')}<path d="m41 41 5-12m10 17 8-3m92 74 12 5" stroke="#acb69b"/>${leaf(177,146,.6)}</svg>`); }
  function drainSketch() {
    return P.decorate(`<svg class="drain-sketch" viewBox="0 0 440 230" aria-hidden="true"><g stroke-linecap="round" stroke-linejoin="round"><path d="M67 62v115q150 66 306-1V62" fill="#f7dfac" stroke="#9ba98a" stroke-width="2"/><path d="M91 83v79q136 49 258 0V83" fill="#9abb97" stroke="#a2b294"/><path d="M95 183q131 39 248-1" fill="none" stroke="#98b3a5" stroke-width="3"/><ellipse cx="220" cy="61" rx="153" ry="31" fill="#f0d29a" stroke="#8c9c7a" stroke-width="2"/><ellipse cx="220" cy="61" rx="130" ry="20" fill="#366754"/><path d="M104 53h231M91 65h259M117 77h209" stroke="#9cbb88" stroke-width="8"/>${gear(228,155,38)}<path d="M275 128l10-8M281 143l13 1M174 157l-12 3" stroke="#a3b48f" stroke-width="2"/></g></svg>`);
  }
  const api={scene,spots,icon,pickup,sketch,gear,robot,drainSketch,symbol};
  if(typeof module==='object'&&module.exports) module.exports=api; else root.ClockworkArt=api;
})(typeof window!=='undefined'?window:globalThis);
