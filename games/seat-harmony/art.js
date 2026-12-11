(function(root){
  'use strict';
  const colors=['#adbd9b','#b69a8c','#a7b9c5','#d3b47d','#afa0b9','#94b4ac','#c4b696','#b0bb86'];
  const skins=['#ead1b0','#d4ad8a','#efd9bd','#b98e70','#d6b294','#f0d8b7','#d9ba9c','#e9c7a5'];
  function portrait(i, noisy=false, scented=false){
    const hair=[
      '<path d="M19 24q-1-19 17-18 16-1 16 17l-8-7-4 5-8-5-8 9" fill="#77634e"/><path d="m20 20-6 5 4 8"/>',
      '<path d="M18 20Q28 3 46 12l7 10-2 5-10-9-18 10-5-2" fill="#5f6252"/><path d="M17 17q20-11 38 3l-1 5-38-3z" fill="#b19876"/>',
      '<path d="M18 28Q10 6 32 7q26-6 24 27l-8-10-2-10-8 9-10-5-7 13z" fill="#796b5f"/><circle cx="53" cy="19" r="6" fill="#796b5f"/>',
      '<path d="M18 24Q17 8 30 10l5-5 8 6q12 0 10 15l-10-8-7 6-8-6z" fill="#4b534b"/><path d="m22 30 8 0m8 0h8m-16 0h8"/><rect x="20" y="26" width="12" height="9" rx="3" fill="none"/><rect x="36" y="26" width="12" height="9" rx="3" fill="none"/>',
      '<path d="M17 30Q12 8 35 7q25 2 20 28l-7-6-1-10-11-3-14 12v12l-7-3z" fill="#8e7158"/><path d="M19 20q16-11 30-2" stroke="#baa48d" stroke-width="3"/>',
      '<path d="M16 22Q22 8 36 7q19 1 20 17l-12-5-10 1-10 7" fill="#b1a18b"/><path d="M16 19q17-13 40 2l-2-9Q33-3 19 10z" fill="#839f8c"/>',
      '<path d="M19 26Q14 10 29 7q22-4 25 17l-10-2-3-8-6 9-7-5-8 12" fill="#66645a"/><path d="m24 30 6 0m10 0 6 0" stroke-width="2"/>',
      '<path d="M17 28Q13 11 30 10q23-9 27 16l-9-4-9-7-7 8-10-2-1 14z" fill="#8d7762"/><path d="m46 12 8-6 2 9-10-3" fill="#ba936d"/>'
    ][i%8];
    const strands=[
      'M23 19q4-8 14-9m-8 9q6-6 13-6m1 0 6 6',
      'M22 15q13-7 25-1m-19-1 10 1',
      'M21 25q-3-10 7-14m2 8q6-8 15-8m0 2 5 6',
      'm22 20 9-7m2 5 5-8m5 2 5 6',
      'M20 30q-1-14 16-19m3 1q10 2 13 12',
      'M22 15q11-6 24 0m-16 7 5-4',
      'M23 20q3-9 13-10m0 1 7 5m2-3 5 7',
      'M21 24q5-10 13-11m2 2 6-3m0 2 7 5'
    ][i%8];
    const face=`<path d="${strands}" fill="none" stroke="#d9c2a6" stroke-width="1.1" opacity=".7"/><path d="m24 26 5-1m11 0 5 1" fill="none" stroke-width=".85"/><path d="m26 30 .1 .2m17-.2 .1 .2" stroke-width="2.9"/><path d="m34 31-1 6h3m-5 5q5 3 9-1" fill="none"/><path d="m21 38 5 1m17-1 5-1" stroke="#bb8d7a" opacity=".65"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 78" aria-hidden="true"><g stroke="#56604f" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="36" cy="72" rx="28" ry="3" fill="#66705a" opacity=".12" stroke="none"/><path d="M12 69q2-23 22-23 24-2 27 23l-21 5-27-3z" fill="${colors[i%8]}"/><path d="m28 48 7 8 9-8m-9 8v16m-16-12 0 10m35-10 1 9" fill="none"/><path d="m17 66 5 1m28 0 7-2m-30-13 4 5m9-1 5-5" opacity=".58" fill="none" stroke-width=".85"/><path d="m29 43 0 8 7 4 6-5v-8" fill="${skins[i%8]}"/><ellipse cx="35" cy="29" rx="18" ry="20" fill="${skins[i%8]}"/><path d="M19 28q-6-3-4 5l5 3m32-9q6-3 4 5l-5 3" fill="${skins[i%8]}"/>${hair}${face}${i===0?'<path d="m23 59 18-2 6 14-19 1z" fill="#f1e8ca"/><path d="m28 61 10-1m-8 5 10-1"/>':''}${scented?'<path d="m51 70 7-19m-6 15-4-9m7 6 8-5" stroke="#5b7e57"/><g fill="#d1a097"><circle cx="57" cy="49" r="4"/><circle cx="48" cy="55" r="4"/><circle cx="63" cy="56" r="4"/></g>':''}${noisy?'<path d="m61 35 0-12 8 2v9" fill="none"/><ellipse cx="59" cy="35" rx="3" ry="2" fill="#6b7d66"/><ellipse cx="67" cy="34" rx="3" ry="2" fill="#6b7d66"/>':''}</g></svg>`;
  }
  function position(level, seat){
    if(level.scene===2) return {x:22+seat.x*28,y:20+seat.y*30};
    if(level.scene===3) return {x:16+seat.x*22.6,y:29+seat.y*43};
    return {x:14+seat.x*18,y:29+seat.y*43};
  }
  function scenery(scene){
    const base=`<defs><pattern id="floor" width="14" height="78" patternUnits="userSpaceOnUse"><path d="M0 78V0m7 8v19m2 19-1 18m4-32v11M1 78h13" fill="none" stroke="#87785d" stroke-width=".55" opacity=".4"/></pattern><pattern id="grain" width="51" height="17" patternUnits="userSpaceOnUse"><path d="m3 5 17 1m15 7h10" stroke="#887d64" stroke-width=".6" opacity=".3"/></pattern></defs>`;
    const frames=[
      `<path d="M16 18Q247 5 483 18L480 282Q252 295 18 280Z" fill="#e7e9d6" stroke="#7f8c72" stroke-width="2"/><path d="M30 26h440v247H30Z" fill="url(#floor)"/><path d="M217 25q23-4 48 0v247h-48Z" fill="#f2eddb" stroke="#b5af98" stroke-dasharray="5 5"/><g fill="#c5dadd" stroke="#77979a" stroke-width="1.5"><path d="M5 39h18v76H5zM5 176h18v77H5zM479 39h17v76h-17zM479 176h17v77h-17z"/></g><path d="m9 47 9-2m-9 138 9-2m467-130 6-5m-6 139 6-6" stroke="#f8fbf7" stroke-width="3"/><path d="M48 149h147m91 0h162" stroke="#afb898" stroke-width="2"/><g fill="#8e9a7f"><circle cx="241" cy="40" r="6"/><circle cx="241" cy="258" r="6"/></g>`,
      `<rect x="9" y="11" width="481" height="278" rx="19" fill="#e8e8d9" stroke="#97a184" stroke-width="2"/><rect x="18" y="19" width="464" height="262" fill="url(#floor)"/><path d="M217 15h50v269h-50" fill="#ede7cf" stroke="#beb49a" stroke-dasharray="3 6"/><path d="M36 133q90-15 168 0l-3 37-163 1zM280 132q86-12 166 0l-2 39-164-1z" fill="#c4b48e" stroke="#8e8165" stroke-width="1.5"/><path d="M41 139h158m87 0h154" stroke="#eee5c8"/><g fill="#faf7e7" stroke="#9c947b"><ellipse cx="108" cy="151" rx="12" ry="7"/><ellipse cx="347" cy="151" rx="12" ry="7"/><path d="m132 146 13-1-2 14-10-1zM372 146h12l-2 13-9-1z"/></g><g stroke="#729079" fill="#c1d2c4"><path d="m1 38 24-3-2 74-20 3zM478 37l20 2-1 74-21-3zM1 179l23-2-2 78H2zM479 179h19v77l-21-1z"/></g><g stroke="#778d69" fill="#b8c39b"><path d="m25 6 8 14-14-4 6-10m440-2-8 16 16-4z"/><circle cx="242" cy="152" r="12"/><path d="m237 150 4-8 5 6-5 12"/></g>`,
      `<path d="M11 20Q248-20 488 20l-7 244Q246 318 19 264Z" fill="#d7e3df" stroke="#7c9490" stroke-width="2"/><path d="M39 25q201-29 422 0v236q-225 44-422 0z" fill="#e8dfc4" stroke="#a6a184"/><path d="M39 25q201-29 422 0v236q-225 44-422 0z" fill="url(#grain)"/><path d="M217 108h65v80h-65z" fill="#f4f0df" stroke="#ada88f" stroke-dasharray="4 5"/><g fill="#afc8ce" stroke="#71969a"><path d="M17 39h14v38H17zm0 91h14v38H17zm0 85h14v36H17zM469 39h14v38h-14zm0 91h14v38h-14zm0 85h14v36h-14z"/></g><g stroke="#8ba9a8" fill="none"><path d="m1 80 13-2m-13 8 13-2m472 10 14-2M1 205l13-2m472-13 14-2"/></g><path d="M61 97q181 9 379 0" stroke="#a89c7e" stroke-dasharray="4 5"/><circle cx="249" cy="149" r="22" fill="#b3c4bd" stroke="#839c8c"/><path d="m249 129 0 40m-19-20h39m-32-15 25 29m0-29-25 29" stroke="#7e9385"/>`,
      `<path d="M12 18q241-18 475 0l-3 268H13Z" fill="#e3e5db" stroke="#8b9582" stroke-width="2"/><path d="M20 25h461v253H20z" fill="url(#floor)"/><path d="M17 40V20h468v20" fill="none" stroke="#a5aa9c" stroke-width="4"/><path d="M33 20q215 75 438 0" fill="none" stroke="#8c8d71"/><g fill="#dec58e" stroke="#9e8b63"><path d="m86 34 1 17 8 1-1-16zm104 18v18h8V53zm105 0v17h8V52zm105-17 1 17 8-1-1-18z"/></g><path d="M30 132q105-12 205 0l-3 35H32zM263 132q105-13 208 0l-2 34H265z" fill="#cebc97" stroke="#a49473"/><path d="M37 141h189m44 0h192" stroke="#f4e4bd"/><g fill="#fbf8e7" stroke="#a49473"><ellipse cx="133" cy="151" rx="15" ry="7"/><ellipse cx="368" cy="151" rx="15" ry="7"/><path d="m174 145h9l-1 13h-7zm228 0h9l-1 13h-7z"/></g><g stroke="#759488" fill="#c2d1c5"><path d="M2 65h19v52H2zm0 139h19v52H2zM480 65h19v52h-19zm0 139h19v52h-19z"/></g>`
    ];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 300" preserveAspectRatio="none">${base}<g stroke-linecap="round" stroke-linejoin="round">${frames[scene]}<g fill="#5c6a53" font-family="Georgia,serif" font-size="12"><text x="${scene===2?70:50}" y="${scene===2?14:154}">A</text><text x="${scene===2?65:443}" y="${scene===2?286:154}">B</text></g></g></svg>`;
  }
  root.SeatHarmonyArt={portrait,position,scenery,colors};
})(typeof globalThis !== 'undefined' ? globalThis : this);
