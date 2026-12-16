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
  const portrait = g=>4*g.style.hair+g.style.hat;
  // Visitors bring the tools of their trade in the same hand as the satchel.
  const tools={
    woodworker:'<path d="m29 294 8-21 37 9-3 16-30 2Z" fill="#af8053"/><path d="m33 285 21-13 18 12-14 10Z" fill="#c79464"/><path d="M44 279l15 11m-9-14 15 11M36 293l30-6" stroke="#805c44"/>',
    baker:'<path d="M34 298q-2-39 9-36t6 31q5-30 18-26t-6 31Z" fill="#e8b86d"/><path d="m37 271 6 4m-8 3 7 5m16-10 5 4m-8 1 6 5" stroke="#985a37" stroke-width="2"/>',
    gardener:'<path d="M51 300q3-24-19-30 0 20 19 20 3-24 17-27 3 17-13 24 17-8 19-4-2 12-20 10" fill="#7d965a"/><path d="m37 279 12 10m9-10 5-6" stroke="#f6edb3"/>',
    lamplighter:'<path d="M42 292v-17q9-8 19 0v17Z" fill="#ecd892"/><path d="M40 277h23l-10-9ZM46 292l-1-14m12 13v-14" fill="#7d6442"/><circle cx="52" cy="285" r="4" fill="#fff4ae" stroke="none"/>',
    scribe:'<path d="M36 292l-3-20 28-5 7 24Z" fill="#7a938d"/><path d="M48 293q8-22 28-36-3 21-21 25Z" fill="#fff6df"/><path d="m50 289 19-24m-7 7 1-5m-3 8 7-1"/>',
    weaver:'<path d="M33 290q0-26 25-19 15 4 11 23Z" fill="#cf826b"/><path d="M36 289q3-16 24-15m-22 18q5-13 24-14m-19 13q5-8 20-10m-7-11 12 17" stroke="#fff2bf"/><path d="M50 288l-15-24m16 22 18-28" stroke-width="2"/>'
  };
  function person(g){
    const coat = ['#618f86','#d79a56','#7690ac','#c6765d','#98a35e'][g.style.coat];
    const face = portrait(g);
    const traces = {
      mud:'<path d="m94 317 9-4 9 3 8-1 4 6-7 4-17-1-8 2Z" fill="#998b70"/><path d="m150 320 7-5 14 4 4 5-13 4-14-3Z" fill="#998b70"/>',
      chalk:'<path d="m96 319 21 1m-15 4 9-2m42-3 19 3m-11 3 8-2" stroke="#f7f3da" stroke-width="4"/>',
      pollen:'<g fill="#ddbd6f" stroke="none"><circle cx="100" cy="321" r="3"/><circle cx="110" cy="317" r="3"/><circle cx="119" cy="323" r="3"/><circle cx="154" cy="321" r="3"/><circle cx="164" cy="318" r="3"/><circle cx="170" cy="325" r="3"/></g>',
      thread:'<path d="M97 320q9-7 15 2t9-3m28 3q8-8 17 1l7-4" stroke="#dad1cb" stroke-width="2.3"/>'
    };
    return `<svg xmlns="http://www.w3.org/2000/svg" class="door" viewBox="0 0 270 370" fill="none" stroke="#4f402f" stroke-linecap="round" stroke-linejoin="round">
      <defs>
        <clipPath id="porch"><path d="M24 344V37Q130 6 246 37v307Z"/></clipPath>
        <pattern id="linen" width="145" height="145" patternUnits="userSpaceOnUse">
          <image href="parchment.webp" width="145" height="145"/>
        </pattern>
        <radialGradient id="warm"><stop stop-color="#ffdb78" stop-opacity=".84"/><stop offset="1" stop-color="#ffe3a2" stop-opacity="0"/></radialGradient>
        <pattern id="rain" width="34" height="39" patternUnits="userSpaceOnUse"><path d="m11 2-3 9m19 14-4 12" stroke="#d9e5df" stroke-width="1" opacity=".6"/></pattern><pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path d="M0 0v5" stroke="#69786a" opacity=".13"/></pattern></defs>
      <g clip-path="url(#porch)">
        <rect width="270" height="348" fill="#718889"/>
        <rect width="270" height="348" fill="url(#linen)" opacity=".16"/>
        <path d="M20 310Q130 304 250 309V350H20Z" fill="#b4ab91"/>
        <path class="rain" d="M24 -12h223v355H24Z" fill="url(#rain)" opacity=".55"/>
      </g>
      <path d="m16 347 237-1 8 12H10Z" fill="#bf824c" stroke-width="1.6"/><path d="m23 350 223 1m-197 4 153-1" stroke="#a9997f"/><path d="M16 344V31Q133-3 254 31v315M23 340V36Q130 8 246 37v303" stroke="#714c37" stroke-width="3"/>
      <path d="M218 37v37" stroke="#675132" stroke-width="3"/>
      <circle class="glow" cx="218" cy="99" r="64" fill="url(#warm)" stroke="none"/>
      <image href="glow.webp" x="198" y="66" width="40" height="64"/>
      <ellipse cx="133" cy="336" rx="69" ry="7" fill="#718a8224" stroke="none"/>
      <path d="m104 260-1 54 19 6 10-52m9-2 4 51 19-1-4-58" fill="#475f63" stroke-width="1.7"/>
      <path d="M102 310q-4 8-14 10-6 7 5 9h31l-1-15Zm43 3-1 16h34q9-7-8-12l-6-6Z" fill="#68432c" stroke-width="1.8"/>
      ${traces[g.trace]}
      <path d="M99 158q-24 7-30 30l-11 57 19 7 18-51-8 77q44 14 91-1l-10-79 16 50 20-9-15-53q-7-24-31-29Z" fill="${coat}" stroke-width="1.9"/>
      <path d="M99 158q-24 7-30 30l-11 57 19 7 18-51-8 77q44 14 91-1l-10-79 16 50 20-9-15-53q-7-24-31-29Z" fill="url(#linen)" opacity=".36" style="mix-blend-mode:multiply"/>
      <path d="M96 177q-21 12-23 42l-7 22 8 3 13-41Zm72 23 10 65q-9 5-17 7l3-26Zm-57-28q6 23 18 31l-1 66 4 4 3-78Z" fill="#596c5e" opacity=".2" stroke="none"/>
      <path d="m92 187-8 64m86-63 7 69m-45-95-1 116m-26-42 18 1m19 0 19-1m-62 28 16 2m29-1 16-1" stroke-width="1"/>
      <path d="m64 241 12 4m1-25 5-8m-8 3 5-8m106 25 13-4m-14 3 3-7m-37 45 12-2m-46 3 10 1" stroke="#5f6c5f" opacity=".6" stroke-width="1"/>
      <path d="M99 163q28 15 61-2l-17 39-12-21-14 17Z" fill="#d2c5a3"/>
      <g fill="#edc17e"><circle cx="136" cy="208" r="2.3"/><circle cx="136" cy="231" r="2.3"/><circle cx="136" cy="255" r="2.3"/></g>
      <path d="M98 238l3 14 19 2 2-15m20 0 3 15 18-2 2-15M92 272q42 11 80-1" stroke-dasharray="2 3" opacity=".62"/>
      <path d="m87 251 87 3 3 20q-45 12-89 1Z" fill="url(#hatch)" stroke="none"/>
      <path d="M114 143v20q17 11 31-2v-18Z" fill="#d7bf9f"/>
      <image class="head" href="guest${face}.webp" x="76" y="56" width="108" height="105" preserveAspectRatio="xMidYMax meet"/>
      <path d="m60 245-4 9q-1 9 9 9l10-13m111-9 4 11q8 6 13-4l-5-10" fill="#dfc5a8"/>
      <path d="M57 262q-4-14-14-3l-7 31m0-1-10 39h50l-19-42Z" fill="#b8aa8d" stroke-width="1.5"/><path d="m35 294 27 0m-18 5-6 23m15-23 10 24m-38 8h50" stroke="#8e8872"/>
      ${tools[g.role]}
      <path d="M26 288q21 5 46 0l6 37q-18 7-55 0Z" fill="#b99062" stroke-width="1.6"/>
      <path d="M28 292q23 5 42-1l3 30q-19 5-45 0Z" fill="url(#hatch)" stroke-dasharray="3 2"/>
      <path d="M46 292v10q4 6 8 0v-9" fill="#775333"/><circle cx="50" cy="301" r="1.5" fill="#efd28c"/>
      <g class="hand">
      <path d="m173 226 33-10 14 40-34 10Z" fill="#f5eedb" stroke-width="1.3"/><path d="m182 231 15-5m-13 11 19-6m-15 12 10-3" stroke="#b5bba8"/>
      <path d="M210 228q-9-3-11 3t8 4q-1 12 9 12l-2-7 3-3Z" fill="#f2cdac"/>
      <path d="m188 261 7 4 26-8m-18-19 8 9" stroke="#a39577" opacity=".56" stroke-width=".8"/>
      ${g.lead?'<path d="M174 226l20 10 12-19m-21 47 5-29" stroke="#a88762"/><circle cx="194" cy="236" r="5" fill="#b45235"/><path d="M192 234l4 4m-4 0 4-4" stroke="#f5d497"/>':''}
      </g>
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
        <path d="M25 31Q90 23 129 45Q175 22 233 29l7 136q-57-3-108 14-60-20-107-10Z" fill="#f9dfaa"/>
        <path d="M26 26Q91 20 129 40Q175 16 231 25l7 136q-57-3-108 14-60-20-107-10Z" fill="#fff2d3" stroke-width="1.6"/>
        <path d="M26 26Q91 20 129 40Q175 16 231 25l7 136q-57-3-108 14-60-20-107-10Z" fill="url(#linen)" stroke="none" opacity=".43"/>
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
  // Ten folios, laid out like the two rows of the keeper's folding chart.
  // The drawing is revealed by the player's decisions, one sheet at a time.
  function chart(reports) {
    let folds='';
    for(let i=0;i<10;i++) {
      const entry=reports[i], x=10+(i%5)*98, y=9+Math.floor(i/5)*74;
      folds+='<g transform="translate('+x+' '+y+')">';
      if(!entry?.page){
        folds+='<path d="M1 0h97v74H0Z" stroke="none" fill="'+(entry?'#e1d0b2':'#ecdfc5')+'"/>';
        if(entry)folds+='<path d="M36 25l26 26m-25 0 22-28" stroke="#b97153" stroke-width="2.3"/>';
        else folds+='<text x="49" y="44" font-family="Georgia" font-size="22" text-anchor="middle" stroke="none" fill="#8c795e">'+(i+1)+'</text>';
      }
      folds+='<path d="M0 0h98v74H0Z" stroke="#956f53" opacity=".6" stroke-dasharray="2 4"/></g>';
    }
    return `<svg viewBox="0 0 510 167" class="chart" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="#715743" stroke-width="1.4" aria-hidden="true">
      <path d="M6 7Q230 10 503 6L505 161 7 159Z" fill="#d1ab73" opacity=".5"/>
      <path d="M8 6L501 5 503 158 7 159Z" fill="#f9ecc8"/>
      <path d="M9 48Q64 7 120 58T237 52C302-5 346 40 307 71S279 146 344 109 422 36 499 96L500 126Q448 78 397 106C289 179 229 147 260 86Q277 57 248 77 178 131 100 80 59 50 10 79" fill="#a7c7b8" stroke="#588779" stroke-width="1.8"/>
      <path d="M14 55Q63 17 119 66T234 64M266 93Q235 157 339 127M356 120q77-68 140-14M120 88q45 22 76 11M239 51q50-40 80-14" stroke="#fffde9" stroke-width="2.3"/>
      <path d="M50 62Q93 104 133 123T243 112M214 45Q178 12 144 27M345 43q32 0 50 21" stroke="#9e714c" stroke-dasharray="3 4" stroke-width="2"/>
      <g transform="translate(149 65) rotate(9)">
        <path d="M-27 3Q0 8 29 0L17 14Q-6 18-20 12Z" fill="#a56943"/>
        <path d="M0 4V-31M-22-2 0-29-2-2Z" fill="#fff9df"/>
        <path d="M3-25L21-4 4-4Z" fill="#cc7955"/><path d="M-17 21h33m-18 4h11" stroke="#fff"/>
      </g>
      <g transform="translate(420 51)"><path d="M-18-7h32v28h-32Z" fill="#fff6d9"/>
       <path d="M-25-6-5-26 20-7Z" fill="#c57759"/><path d="M-4 21V5H5V21M-14 1h6v7h-6Zm24 0h3v6h-3" fill="#efbf63"/>
       <path d="m-29 21 66 1m-28 4h16m-55-9 8 4m-7-10 6 9"/>
      </g>
      <path d="m36 121 12-25 11 24-24 1m13-3v15m14-5 10-19 11 19Zm9-4v13M348 60l12-27 13 27Zm13-3v16" fill="#95ac75"/>
      <path d="M383 137h47M390 141h33m36-98 18-17-6 22-20 15Z" fill="#bf8361"/>
      <circle cx="464" cy="44" r="16" stroke="#a5805f"/>
      <path d="m464 21v46m-23-23h46M25 27l8-6 2 10 5-4M216 136l7-9 9 9" opacity=".65"/>
      ${folds}
    </svg>`;
  }
  root.NightGuestbookArt = {seal,bed,person,portrait,chart};
})(window);
