/* Original vector pieces, also used to lay out the lobby illustration. */
(function(root) {
  'use strict';
  const outline='stroke="#805535" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"';
  const scarf=['#d76947','#39857e'],accent=['#ffe6a6','#c3ebdb'];
  function bunny(i,joy=false) {
    const fur=i?'#eab77b':'#fffae7', shade=i?'#c88851':'#e8cfa7', pink=i?'#e6916a':'#f5ad95',ink=i?'#614638':'#5c4331';
    return `<g ${outline}>
    <path fill="${fur}" d="M23 66q-7-6-10-1Q6 63 6 71q-6 7 1 11 2 6 8 4 9 0 11-9Z"/>
    <path fill="${shade}" d="M28 64Q13 72 20 85T46 92L60 93 73 82 64 61Z"/>
    <path fill="${fur}" d="M29 57Q14 73 25 84T62 89Q76 84 68 64L59 56Z"/>
    <path fill="${shade}" stroke="none" d="M27 66Q34 85 56 80L68 70 66 62Z" opacity=".57"/>
    <path fill="${fur}" d="M35 84Q26 91 34 95L49 95Q55 90 46 86M61 84Q54 96 66 95L78 95Q83 89 71 85"/>
    <path fill="none" stroke="#b6805e" stroke-width="1.4" d="M42 95l-1-4m5 4-1-4m25 4v-4m5 4v-4"/>
    <path fill="${scarf[i]}" d="M30 55Q15 64 4 54L7 63 3 68Q14 74 32 65L42 72Q57 79 73 67L71 57Z"/>
    <path fill="none" stroke="${accent[i]}" stroke-width="2.3" d="M12 59l-1 9m5-8-1 9M37 65Q56 75 72 63"/>
    <path fill="${fur}" d="M41 36C22 23 24 1 34 2Q46 1 49 28L55 29Q67-2 78 6C88 15 71 31 67 35Q80 39 82 48C87 61 77 68 56 69Q23 70 23 52Q23 40 36 35Z"/>
    <path fill="${pink}" stroke="none" d="M40 31Q25 9 34 8Q39 7 44 29ZM60 29Q74 5 77 13Q78 19 65 32Z"/>
    <path fill="${shade}" stroke="none" opacity=".65" d="M29 41Q20 56 40 62Q70 72 81 54Q80 69 52 68Q18 68 25 47Z"/>
    <path fill="none" stroke="${shade}" stroke-width="2" d="m40 37 5-3m1 3 5-4m13 2 5 3"/>
    <g fill="${pink}" opacity=".82" stroke="none"><ellipse cx="36" cy="55" rx="6" ry="4"/><ellipse cx="76" cy="54" rx="5" ry="3.8"/></g>
    ${joy?`<path d="M39 49q4-9 9-1m16 0q4-8 9 0" stroke="${ink}" fill="none" stroke-width="3.1"/>`:`<g stroke="none" fill="${ink}"><ellipse cx="45" cy="47" rx="3.8" ry="5.25"/><ellipse cx="70" cy="46" rx="3.65" ry="5.1"/><circle fill="#fff" cx="46" cy="45" r="1.4"/><circle fill="#fff" cx="71" cy="44" r="1.4"/></g>`}
    <path fill="${ink}" stroke="none" d="M55 51Q59 49 62 51Q62 54 59 55Q56 54 55 51"/>
    <path d="M53 56Q57 59 59 54Q61 58 64 55M28 51l-11-3m13 7-12 2m62-8 9-4m-7 8 9 1" stroke="${ink}" stroke-width="1.45" fill="none"/>
    <path fill="${fur}" d="M41 75C40 86 53 87 53 79L52 76M62 76Q60 85 69 83Q75 82 74 72"/>
    <path fill="none" d="M23 78l3 3m-1-6 4 4m-1-6 4 3M9 77l3 3" stroke="${shade}" stroke-width="1.5"/>
    </g>`;
  }
  function cottage(i) {
    return `<g ${outline}>
      <path fill="#c09a69" d="M65 35V13H76L77 42Z"/><rect x="63" y="12" width="16" height="5" rx="2" fill="#9b7355"/>
      <path d="M19 42 51 19 83 43 84 87Q51 91 17 87Z" fill="#f5d8a3"/>
      <path d="M19 53 51 27 82 52 82 61 51 39 18 62Z" fill="#d2aa79" stroke="none"/>
      <path d="M10 43Q14 34 44 12Q50 7 56 12L91 42Q98 51 84 53L51 26 17 53Q5 55 10 43Z" fill="${scarf[i]}"/>
      <path d="M15 44 47 17Q51 15 54 17L86 43" fill="none" stroke="${accent[i]}" opacity=".72"/>
      <path d="M34 89V65A17 17 0 0 1 68 65V89Z" fill="#795339"/>
      <path d="M37 87V66Q37 51 52 51Q66 53 65 67V87Z" fill="#543d31"/>
      <path d="M50 46C32 35 47 28 50 36C55 28 68 35 50 46Z" fill="${scarf[i]}" stroke="none"/>
      <path d="M25 88Q51 85 76 88L79 93H22Z" fill="${accent[i]}"/>
      <path d="m21 72 6-4m-5 10 7-5m45 6 5-4m-4-11 5-3" stroke="#c59864" stroke-width="1.6"/>
    </g>`;
  }
  const pieces={
    '#':`<g stroke="#687367" stroke-linejoin="round" stroke-width="2.2"><path d="M7 74Q8 61 20 48L37 31Q59 23 69 36L86 52 92 76Q82 89 46 89T7 74Z" fill="#abab99"/><path d="M9 69 20 47 38 32 55 30 68 36 54 56 41 67 38 81Z" fill="#cbcbba"/><path d="M22 48 37 31 55 30 65 34 49 44Z" fill="#e0ddc9" stroke="none"/><path d="M53 84 68 74 84 53 92 75Q83 89 53 87Z" fill="#898f81" stroke="none"/><path d="M17 52Q24 38 35 34T58 29M63 61l4-7m-1 10 6-8m-3 11 5-6M25 58l4-5m-2 10 6-8" fill="none" stroke-width="1.45"/><path d="M22 43Q15 27 27 27Q25 17 39 19Q47 9 56 20Q65 19 66 32L47 31 28 39Z" fill="#96a469"/><path d="M26 31Q39 22 56 24" fill="none" stroke="#cfd399" stroke-width="4"/></g>`,
    I:`<g stroke="#729fab" stroke-linejoin="round" stroke-width="2.2"><path fill="#abdbe5" d="M6 16Q12 5 31 6L83 7Q96 12 93 35L92 82Q88 96 64 94L17 93Q5 90 6 74Z"/><path d="M12 38 40 10 64 10 11 65ZM31 91 90 33 89 49 49 91Z" fill="#d5f2f5" stroke="none"/><path d="M23 50H77M35 27 65 74M35 74 65 27M26 44 33 50 26 56M74 44 67 50 74 56" stroke="#fff" stroke-width="4" fill="none"/></g>`,
    P:`<g stroke="#84628f" stroke-width="3"><ellipse cx="50" cy="67" rx="38" ry="20" fill="#c4aed8"/><ellipse cx="50" cy="65" rx="27" ry="13" fill="#805c91"/><path fill="none" stroke="#fff3d7" stroke-width="4" d="M51 65q-6 5-10-1q-1-7 13-5t10 11Q59 78 42 75"/><path fill="#e0d3ed" d="M48 9Q51 29 65 31Q52 35 48 50Q42 33 31 32Q44 26 48 9ZM75 10 80 18 88 22 80 26 75 34 71 26 63 22 71 18Z"/></g>`,
    S:`<g ${outline}><ellipse fill="#ca985f" cx="50" cy="68" rx="39" ry="19"/><ellipse fill="#ffcf66" cx="50" cy="59" rx="38" ry="19"/><path fill="#765329" d="M44 63a13 13 0 1 1 12 0l3 9H41Z"/></g>`,
    M:`<g stroke="#455e87" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"><path d="M50 7 88 50 50 93 12 50Z" fill="#809fca"/><path d="M52 14 21 52 43 79 70 36Z" fill="#a8c9df" stroke="none"/><path d="M35 48h30L55 38M65 55H35L45 65" stroke="white" stroke-width="5" fill="none"/></g>`,
    G:`<g ${outline}><path fill="#cb945b" d="M14 26 26 12 36 26V85H14ZM64 26 75 12 86 26V85H64ZM39 26 50 12 61 26V85H39Z"/><rect x="7" y="37" width="86" height="21" rx="4" fill="#e3ac69"/><path d="M40 45V33a10 10 0 1 1 20 0V45" fill="none" stroke-width="6"/><rect x="32" y="41" width="36" height="30" rx="6" fill="#ffcf66"/><path fill="#765329" d="M47 57a6 6 0 1 1 6 0l2 7H45Z"/></g>`,
    O:`<g ${outline} opacity=".72"><path d="M8 73h84v9H8Z" fill="#e1b77c"/><path fill="none" stroke="#43816b" stroke-width="5" d="M35 46 47 59 69 36"/></g>`,
    '.':'<path d="m27 63 38-40 18 18-37 40H28L15 67l12-4Z" fill="#e9ab97" stroke="#835c41" stroke-width="3"/><path d="M33 56 50 74" stroke="#835c41" stroke-width="3"/>'
  };
  function part(t,i=0,joy=false){return t==='B'?bunny(i,joy):t==='H'?cottage(i):pieces[t]}
  const api={part};
  if(typeof module!=='undefined') module.exports=api;
  else root.LakeArt=api;
})(globalThis);

