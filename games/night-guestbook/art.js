(function(root){
  'use strict';
  const seals = {
    reed:'<path d="M16 34 19 9m7 25-3-25m-3 11-9-6m14 12 8-8"/><path d="m18 13-2-8 4-1 1 8m2 4-1-8 4-1 1 9" fill="currentColor"/>',
    pine:'<path d="m22 5-9 12h5L10 27h9l-1 9h7v-9h9l-9-10h5Z"/>',
    leaf:'<path d="M11 31C4 13 24 5 34 8c0 17-10 29-23 23Z"/><path d="m10 35 17-20m-10 13-2-10m4 7 10-3"/>',
    bell:'<path d="M13 27c5-5 1-14 8-16 8-2 7 10 11 16Z"/><path d="M10 29h25m-16 3q4 7 7 0m-4-22V6"/>'
  };
  function seal(kind){
    const motif = kind === 'leaf' ? 'sprout' : kind === 'pine' ? 'pine' : null;
    const mark = motif ? '<image href="' + motif + '.webp" x="9" y="8" width="26" height="28"/>' : seals[kind] || seals.reed;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"><circle cx="22" cy="22" r="20" stroke-dasharray="2 2"/><circle cx="22" cy="22" r="17.5" opacity=".45"/>${mark}</svg>`;}
  function bed(occupied){return `<svg viewBox="0 0 46 28" fill="none" stroke="#66725f" stroke-linecap="round"><path d="M3 23V9m40 14V10M4 19h39M9 12h32v7H9Z" fill="${occupied?'#aab99c':'#eeeadd'}"/><path d="M5 11h12v7H5z" fill="#fffdf1"/><path d="m20 13 18 1m-17 3 16-1" stroke-width=".7"/></svg>`;}
  function person(g){
    const coat = ['#618f86','#d79a56','#7690ac','#c6765d','#98a35e'][g.style.coat];
    const hats = [
      '<path d="M99 112q-2-43 33-45 35 1 35 42l-16 5-38-1Z" fill="#e8b861"/><path d="m92 110 83-2-8 8-66 4Z" fill="#ad9877"/><path d="m109 82 13-5m25 4 9 11"/>',
      '<path d="M100 107q-6-40 33-44 34 0 33 45l-15-6-38 5Z" fill="#4e7c73"/><path d="M98 106q29-14 68-4l1 12-67 4Z" fill="#a1b4a6"/><path d="M109 76 103 96m18-23-3 26m15-27v25m12-20 4 20" stroke-width="1"/>',
      '<path d="M101 108q-10-42 24-48 36 0 41 48l-17 5-27-6Z" fill="#9b9c88"/><path d="m96 108 82-1q-20 13-80 10Z" fill="#b5b297"/>',
      '<path d="M100 111q-4-37 19-42 28-12 43 25l1 18-19-14-22 5Z" fill="#746f62"/><path d="m110 89 13-7m11 0 12 7" stroke="#b5ad94"/>'
    ];
    const traces = {
      mud:'<path d="m94 317 9-4 9 3 8-1 4 6-7 4-17-1-8 2Z" fill="#998b70"/><path d="m150 320 7-5 14 4 4 5-13 4-14-3Z" fill="#998b70"/>',
      chalk:'<path d="m96 319 21 1m-15 4 9-2m42-3 19 3m-11 3 8-2" stroke="#f7f3da" stroke-width="4"/>',
      pollen:'<g fill="#ddbd6f" stroke="none"><circle cx="100" cy="321" r="3"/><circle cx="110" cy="317" r="3"/><circle cx="119" cy="323" r="3"/><circle cx="154" cy="321" r="3"/><circle cx="164" cy="318" r="3"/><circle cx="170" cy="325" r="3"/></g>',
      thread:'<path d="M97 320q9-7 15 2t9-3m28 3q8-8 17 1l7-4" stroke="#dad1cb" stroke-width="2.3"/>'
    };
    return `<svg xmlns="http://www.w3.org/2000/svg" class="door" viewBox="0 0 270 370" fill="none" stroke="#4f402f" stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <linearGradient id="dusk" x2=".2" y2="1"><stop stop-color="#627e87"/><stop offset=".68" stop-color="#b5c5b7"/><stop offset="1" stop-color="#f3ddae"/></linearGradient>
        <radialGradient id="warm"><stop stop-color="#ffdb78" stop-opacity=".84"/><stop offset="1" stop-color="#ffe3a2" stop-opacity="0"/></radialGradient>
        <pattern id="rain" width="34" height="39" patternUnits="userSpaceOnUse"><path d="m11 2-3 9m19 14-4 12" stroke="#d9e5df" stroke-width="1" opacity=".6"/></pattern><pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path d="M0 0v5" stroke="#69786a" opacity=".13"/></pattern></defs>
      <path d="M24 344V37Q130 6 246 37v307Z" fill="url(#dusk)" stroke-width="2"/><path d="M34 335V46Q133 21 237 46v290Z" fill="url(#rain)"/>
      <path d="M25 212Q79 147 133 182T245 155V264H25" fill="#849d96" stroke="none"/>
      <path d="M26 252q32-42 88-25t130-36v71H26Z" fill="#627e76" stroke="none"/>
      <image href="pine.webp" x="28" y="141" width="69" height="119" opacity=".8"/>
      <image href="pine.webp" x="186" y="177" width="56" height="86" opacity=".8"/>
      <path d="M29 260q67-29 107-17 60-25 105-5v96H29Z" fill="#799681" stroke="#648573"/><path d="m27 272 46-7m99-4 57-8m-170 49 49-6m62-4 53-8" stroke="#91a99f"/>
      <path d="m16 347 237-1 8 12H10Z" fill="#bf824c" stroke-width="1.6"/><path d="m23 350 223 1m-197 4 153-1" stroke="#a9997f"/><path d="M16 344V31Q133-3 254 31v315M23 340V36Q130 8 246 37v303" stroke="#714c37" stroke-width="3"/>
      <path d="M218 37v37" stroke="#675132" stroke-width="3"/>
      <circle cx="218" cy="99" r="64" fill="url(#warm)" stroke="none"/>
      <image href="glow.webp" x="198" y="66" width="40" height="64"/>
      <ellipse cx="133" cy="336" rx="69" ry="7" fill="#718a8224" stroke="none"/>
      <path d="m104 260-1 54 19 6 10-52m9-2 4 51 19-1-4-58" fill="#475f63" stroke-width="1.7"/>
      <path d="M102 310q-4 8-14 10-6 7 5 9h31l-1-15Zm43 3-1 16h34q9-7-8-12l-6-6Z" fill="#68432c" stroke-width="1.8"/>
      ${traces[g.trace]}
      <path d="M99 158q-24 7-30 30l-11 57 19 7 18-51-8 77q44 14 91-1l-10-79 16 50 20-9-15-53q-7-24-31-29Z" fill="${coat}" stroke-width="1.9"/>
      <path d="M96 177q-21 12-23 42l-7 22 8 3 13-41Zm72 23 10 65q-9 5-17 7l3-26Zm-57-28q6 23 18 31l-1 66 4 4 3-78Z" fill="#596c5e" opacity=".2" stroke="none"/>
      <path d="m92 187-8 64m86-63 7 69m-45-95-1 116m-26-42 18 1m19 0 19-1m-62 28 16 2m29-1 16-1" stroke-width="1"/>
      <path d="m64 241 12 4m1-25 5-8m-8 3 5-8m106 25 13-4m-14 3 3-7m-37 45 12-2m-46 3 10 1" stroke="#5f6c5f" opacity=".6" stroke-width="1"/>
      <path d="M99 163q28 15 61-2l-17 39-12-21-14 17Z" fill="#d2c5a3"/>
      <g fill="#edc17e"><circle cx="136" cy="208" r="2.3"/><circle cx="136" cy="231" r="2.3"/><circle cx="136" cy="255" r="2.3"/></g>
      <path d="M98 238l3 14 19 2 2-15m20 0 3 15 18-2 2-15M92 272q42 11 80-1" stroke-dasharray="2 3" opacity=".62"/>
      <path d="m87 251 87 3 3 20q-45 12-89 1Z" fill="url(#hatch)" stroke="none"/>
      <path d="M114 143v20q17 11 31-2v-18Z" fill="#d7bf9f"/>
      <path d="M101 107q-7 46 28 50 35 0 33-48l-22-17-30 3Z" fill="#f5d6b3" stroke-width="1.7"/>
      <path d="M100 113q-7-4-5 7t8 8m59-14q6-4 5 5t-6 9" fill="#edc9a5"/>
      <path d="M100 121Q91 79 129 82t34 40l-6-8-4 6-5-13-9 6 3-11q-14 16-28 14l4-7-12 9-2 7Z" fill="#76543c"/>
      <path d="M108 136h9m28 0h8" stroke="#de8e77" stroke-width="6" opacity=".53"/>
      <path d="M106 139q3 6 10 4m29 0q9 3 12-5" stroke="#b98f7d" opacity=".75" stroke-width="1.6"/>
      <path d="m113 120q3-3 8-2m21 0 6 2m-18 10-2 8 5 0m-10 8q9 4 16-1" stroke-width="1.4"/>
      <ellipse cx="117" cy="127" rx="2.2" ry="3.2" fill="#524b42" stroke="none"/>
      <ellipse cx="147" cy="127" rx="2.2" ry="3.2" fill="#524b42" stroke="none"/>
      ${g.style.hair===1?'<path d="M100 116q-7 13 3 31m58-32q9 12 1 26" stroke="#746f62" stroke-width="5"/>':''}
      ${g.style.hair===2?'<path d="M109 138q21 26 42 0l-6 16-19 7-14-11Z" fill="#98927f"/>':''}
      ${hats[g.style.hat]}
      <path d="m60 245-4 9q-1 9 9 9l10-13m111-9 4 11q8 6 13-4l-5-10" fill="#dfc5a8"/>
      <path d="M57 262q-4-14-14-3l-7 31m0-1-10 39h50l-19-42Z" fill="#b8aa8d" stroke-width="1.5"/><path d="m35 294 27 0m-18 5-6 23m15-23 10 24m-38 8h50" stroke="#8e8872"/>
      <path d="m173 226 33-10 14 40-34 10Z" fill="#f5eedb" stroke-width="1.3"/><path d="m182 231 15-5m-13 11 19-6m-15 12 10-3" stroke="#b5bba8"/>
      <path d="M210 228q-9-3-11 3t8 4q-1 12 9 12l-2-7 3-3Z" fill="#f2cdac"/>
      <path d="m188 261 7 4 26-8m-18-19 8 9" stroke="#a39577" opacity=".56" stroke-width=".8"/>
      <path d="M42 43v287m194-282v282" stroke="#e7eadb" opacity=".5"/>
    </svg>` + ledger(g);
  }

  // Keep the ledger and the ticket tied to the two visible entries in the dossier.
  function ledger(g) {
    const stamp = kind => seal(kind).replace('<svg ', '<svg width="64" height="64" ');
    return `<svg class="ledger" viewBox="0 0 290 214" stroke="#845633" stroke-linejoin="round" stroke-linecap="round" fill="none">
      <g transform="rotate(-6 140 110)">
        <path d="M14 42Q78 32 129 52Q190 28 248 45l6 140q-62-7-123 11-53-18-120-8Z" fill="#725034" opacity=".19" stroke="none"/>
        <path d="M12 35Q78 25 129 45Q190 21 248 37l6 139q-62-7-123 11-53-18-120-8Z" fill="#ae6b3c" stroke-width="2.4"/>
        <path d="M22 36Q93 28 129 47Q180 24 235 33l6 135q-65-5-111 13-58-18-109-9Z" fill="#edc487"/>
        <path d="M26 26Q91 20 129 40Q175 16 231 25l7 136q-57-3-108 14-60-20-107-10Z" fill="#fff2d3" stroke-width="1.6"/>
        <path d="M130 40q-6 62 0 134m-5-129q-8 62-1 118M37 43q44-4 78 7m-78 81q34-4 73 6m-71 4q34-4 61 5" opacity=".47"/>
        <path d="M126 173l-2 30 7-7 6 7-3-31Z" fill="#b85636"/>
        <g transform="translate(42 59)" color="#648051">${stamp(g.expected.seal)}</g>
      </g>
      <g transform="rotate(12 206 97)">
        <rect x="162" y="24" width="100" height="154" rx="6" fill="#895632" opacity=".16"/>
        <rect x="158" y="19" width="100" height="154" rx="5" fill="#fffae7" stroke-width="1.7"/>
        <path d="M169 34h74m-74 8h56m-55 80h71m-72 8h55" opacity=".48"/>
        <g transform="translate(176 50)" color="#a85d38">${stamp(g.seal)}</g>
        <text x="209" y="156" fill="#724c34" stroke="none" text-anchor="middle" font-size="23" font-family="Georgia,serif" letter-spacing="3">${g.ticket}</text>
      </g>
    </svg>`;
  }
  root.NightGuestbookArt = {seal,bed,person};
})(window);
