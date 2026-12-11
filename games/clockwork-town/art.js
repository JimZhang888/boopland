/* Live clockwork drawings over illustrated town settings. */
(function (root) {
  'use strict';
  const P=typeof module==='object'&&module.exports?require('./paper-surface.js'):root.ClockworkPaper;
  const Y=typeof module==='object'&&module.exports?require('./yard-art.js'):root.ClockworkYard;
  const C=typeof module==='object'&&module.exports?require('./chapter-art.js'):root.ClockworkChapters;
  const J=typeof module==='object'&&module.exports?require('./journey.js'):root.ClockworkJourney;
  const JA=typeof module==='object'&&module.exports?require('./journey-art.js'):root.ClockworkJourneyArt;
  const ink = '#69705c';
  const gear = (x, y, r, fill = '#c7b58d', spinning = false) => `<g transform="translate(${x} ${y})"><g ${spinning ? 'class="gear-spin"' : ''}><path d="${Array.from({length:48},(_,i)=>{const a=i*Math.PI/24,rr=r*(i%4<2?1:.82);return `${i?'L':'M'}${(Math.cos(a)*rr).toFixed(2)} ${(Math.sin(a)*rr).toFixed(2)}`;}).join('')}Z" fill="${fill}" stroke="${ink}" stroke-width="1.6"/><circle r="${r*.56}" fill="#eee8d5" stroke="${ink}" stroke-width="1.4"/><circle r="${r*.18}" fill="#9caa8b" stroke="${ink}" stroke-width="1.3"/><path d="M${-r*.48} 0H${r*.48}M0 ${-r*.48}V${r*.48}" stroke="${ink}" stroke-width="1.3"/></g></g>`;
  const leaf = (x,y,scale=1) => `<g transform="translate(${x} ${y}) scale(${scale})" stroke="#879773" stroke-width="1.6" fill="#c7d1ad"><path d="M0 0q-9-39 8-75" fill="none"/><path d="M2-31q-26-2-24-22Q0-56 2-31M5-48q24 0 25-23Q7-72 5-48" fill="#a5b780"/><path d="m-15-47 17 16M24-65 5-48" fill="none"/></g>`;
  const defs = `<defs>
    <pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(22)"><path d="M0 0v8" stroke="#7f856c" stroke-width=".6" opacity=".18"/></pattern>
    <pattern id="bricks" width="100" height="52" patternUnits="userSpaceOnUse"><path d="M0 0h100M0 26h100M24 0v26M74 26v26" fill="none" stroke="#a5aa91" stroke-width=".8" opacity=".25"/></pattern>
    <pattern id="paperDots" width="38" height="37" patternUnits="userSpaceOnUse"><circle cx="4" cy="7" r=".7" fill="#7a8062" opacity=".13"/><path d="m21 23 2 1M31 5h2" stroke="#989c81" stroke-width=".7" opacity=".15"/></pattern>
    <linearGradient id="wash" x2="0" y2="1"><stop stop-color="#e8eddf"/><stop offset="1" stop-color="#faf6e8"/></linearGradient>
    <radialGradient id="lampGlow"><stop stop-color="#eee0a5" stop-opacity=".65"/><stop offset="1" stop-color="#eee0a5" stop-opacity="0"/></radialGradient>
    <filter id="pencilShadow" x="-30%" y="-30%" width="160%" height="180%"><feDropShadow dx="1" dy="3" stdDeviation="2" flood-color="#657155" flood-opacity=".12"/></filter>
  </defs>`;
  function robot(x=410, tall=false, prefix='yard-') {
    const lift=tall?42:0;
    return `<g class="scene-robot" style="transform:translate(${x}px, 478px)"><g transform="scale(1.12)" stroke-linecap="round" stroke-linejoin="round">
      <ellipse cx="1" cy="14" rx="42" ry="6" fill="#665643" opacity=".19" filter="url(#${prefix}ground-soft)"/>
      <g fill="none" stroke="#675f50" stroke-width="7"><path d="M-19-30  -22 4m40-34 4 34"/><path d="M-19-28-22 2m40-30 3 30" stroke="#c8ba90" stroke-width="3"/></g>
      <path d="M-25 1q11-2 14 10l-29 1q-3-8 15-11ZM18 1q9-3 15 3 11 3 9 8l-28-1Z" fill="#818a76" stroke="#615f50" stroke-width="1.6"/>
      ${tall?'<path d="M-18-29v-47m35 47v-47" stroke="#736f58" stroke-width="7"/><path d="M-19-33v-42m35 42v-42" stroke="#d6c9a4" stroke-width="2"/>':''}
      <g class="robot-upper" style="transform:translateY(-${lift}px)"><g class="robot-body" stroke="#665d4e" stroke-width="1.65">
        <path d="M-35-73q-12 5-16 27m84-27q12 1 17-13" fill="none" stroke-width="6"/>
        <path d="M-35-73q-12 5-16 27m84-27q12 1 17-13" fill="none" stroke="#cbb58b" stroke-width="3"/>
        <path d="m-51-49-6 5q-3 5 2 9l4-5 3 4q6-6 0-12ZM47-84q-7-10-2-15l4 6 6-6q5 5-2 14Z" fill="#d2ba91"/>
        <path d="M-26-70q24-7 50-1l4 35q-23 9-56-1Z" fill="#acb49c"/>
        <path d="M-15-54q12 3 25 0v13q-13 6-25 0Z" fill="#c9cbb1"/><path d="m-12-50 18 1" stroke="#93896b" stroke-dasharray="2 3"/>
        <g transform="rotate(-4 0 -89)">
          <path d="m-4-110 2-14m-9 4q-11-4-7-12t14 3l4 6 3-7q5-7 10-2t-3 11l-10 1Z" fill="#d6b174"/>
          <path d="M-37-107q2-8 12-9 24-3 50 0 10 1 12 11l2 29q0 9-11 11-25 4-56 0-9-1-10-10Z" fill="#c6ac68"/>
          <path d="M-30-98q2-8 12-9l36 1q11 0 12 10v10q0 7-11 8l-38-1q-12-1-12-9Z" fill="#fff3d6"/>
          <g fill="#514c40" stroke="none"><ellipse cx="-10" cy="-92" rx="2.9" ry="4.6"/><ellipse cx="14" cy="-92" rx="2.9" ry="4.6"/></g>
          <path d="M-16-101q4-3 8-2m17 0q5-3 9-1M0-83q4 4 9-1" fill="none"/>
          <path d="m-24-84 5 1m39-3 4-1" stroke="#dba586" stroke-width="3"/>
          <path d="M-30-72l3-1m51 0 3-1" stroke="#846b4d" stroke-width="2"/>
        </g>
        <path d="M-28-69q27 7 56-2l-1 9q-26 10-55 1Z" fill="#679b9c"/>
        <path d="M18-63q15 2 23 16l-9-1-4 6q-3-10-12-17Z" fill="#679b9c"/>
        <path d="M-23-64q17 4 32 1m16 7 8 7" stroke="#d2dfc7" stroke-width="1.2" stroke-dasharray="2 3" fill="none"/>
      </g></g></g></g>`;
  }
  const iconParts = {
    cord:'<path d="M22 13v38m20-38v38" stroke="#9b8b6b" stroke-width="7"/><path d="M19 14h26M19 49h26" stroke="#747c64" stroke-width="4"/><path d="M22 21h20M22 27h20M22 33h20M22 39h20M22 45h20M42 36q19 1 11 18" fill="none" stroke="#b7a47d" stroke-width="3"/>',
    magnet:'<path d="M17 12v24a15 15 0 0 0 30 0V12H36v24a4 4 0 0 1-8 0V12Z" fill="#bf8d78" stroke="#776d59"/><path d="M17 12h11v11H17zM36 12h11v11H36z" fill="#d9ddcb" stroke="#777b66"/>',
    hook:'<path d="M12 13q30-16 29 6T28 38" fill="none" stroke="#a28e68" stroke-width="2"/><path d="M23 33v13a10 10 0 0 0 20 0V33h-7v13a3 3 0 0 1-6 0V33Z" fill="#bd907c" stroke="#746e59"/><path d="M23 33h7v7h-7zM36 33h7v7h-7z" fill="#d4dcca"/>',
    gear:gear(32,32,23),
    oil:'<path d="m17 29 23-4 7 25-32 3Z" fill="#b2c2aa" stroke="#697760"/><path d="M21 28v-7l12-2v7M43 32l15-13-8 21" fill="#d7ddc6" stroke="#697760"/><path d="M15 34Q3 23 9 46l7-3" fill="none" stroke="#697760"/><path d="m23 36 13-2M25 42l11-2" stroke="#eef0dd" stroke-width="2"/>',
    lens:'<circle cx="32" cy="32" r="23" fill="#d8e4df" stroke="#8d957a" stroke-width="3"/><circle cx="32" cy="32" r="18" fill="#e9f0e7" stroke="#a9bcb1"/><path d="m20 31 12-12M24 40l18-18" stroke="#fffef3" stroke-width="4"/>'
  };
  Object.assign(iconParts, {
    arm:'<path d="M15 46V29h28V14" fill="none" stroke="#7d9384" stroke-width="9"/><path d="M15 46V29h28V14" fill="none" stroke="#cddbd0" stroke-width="4"/><circle cx="15" cy="47" r="7" fill="#a4b49b" stroke="#74826c"/>',
    grip:'<rect x="22" y="10" width="20" height="43" rx="8" fill="#cbb28c" stroke="#887d61"/><path d="M28 17v28m8-28v28" stroke="#e9d7b5"/>',
    crank:'<path d="M13 48V30h29V15" fill="none" stroke="#819586" stroke-width="8"/><rect x="35" y="7" width="14" height="23" rx="5" fill="#cbb28c" stroke="#887d61"/><circle cx="13" cy="48" r="7" fill="#b5c5a5" stroke="#78886d"/>',
    bridgeKey:'<circle cx="21" cy="20" r="12" fill="#e8d7a7" stroke="#94805a" stroke-width="3"/><circle cx="21" cy="20" r="5" stroke="#b09c70"/><path d="m30 29 23 23m-8-8-6 6m0-12-6 6" stroke="#b09a68" stroke-width="6"/>',
    mainspring:'<path d="M53 31c0-29-45-30-45 0s41 30 41 2-34-25-34-1 27 23 27 1-20-16-20-1 13 14 13 0" stroke="#9b8c6a" stroke-width="3" fill="none"/><path d="M53 31v20h-9" fill="none" stroke="#9b8c6a" stroke-width="3"/>'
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
    yard:[['cord',217,437,88,85],['magnet',165,281,80,80],['drain',554,510,205,90],['mural',452,272,145,96],['gate',804,312,244,340]],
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
  function sketch() { return P.decorate(`<svg viewBox="0 0 220 170" fill="none" stroke="${ink}"><path d="M24 147q84 11 172-4" stroke="#bdc5ad"/>${gear(91,98,39,'#d9d2ad')}${gear(145,69,26,'#cad4b9')}<path d="m41 41 5-12m10 17 8-3m92 74 12 5" stroke="#acb69b"/>${leaf(177,146,.6)}</svg>`); }
  function drainSketch() {
    return P.decorate(`<svg class="drain-sketch" viewBox="0 0 440 230" aria-hidden="true"><g stroke-linecap="round" stroke-linejoin="round"><path d="M67 62v115q150 66 306-1V62" fill="#e0e6d4" stroke="#9ba98a" stroke-width="2"/><path d="M91 83v79q136 49 258 0V83" fill="#c4d0b6" stroke="#a2b294"/><path d="M95 183q131 39 248-1" fill="none" stroke="#98b3a5" stroke-width="3"/><ellipse cx="220" cy="61" rx="153" ry="31" fill="#d2d9c1" stroke="#8c9c7a" stroke-width="2"/><ellipse cx="220" cy="61" rx="130" ry="20" fill="#9ead8d"/><path d="M104 53h231M91 65h259M117 77h209" stroke="#dce3cd" stroke-width="8"/>${gear(228,155,38,'#cfb77f')}<path d="M219 148h18M228 139v32" stroke="#687b66" stroke-width="3"/><path d="M275 128l10-8M281 143l13 1M174 157l-12 3" stroke="#a3b48f" stroke-width="2"/></g></svg>`);
  }
  const api={scene,spots,icon,sketch,gear,robot,drainSketch,symbol};
  if(typeof module==='object'&&module.exports) module.exports=api; else root.ClockworkArt=api;
})(typeof window!=='undefined'?window:globalThis);
