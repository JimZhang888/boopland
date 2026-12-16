(function (root) {
  'use strict';
  const colors = ['#abc98e', '#8cc3ca', '#efc579', '#c0a6cf'];
  function card(id, hidden = false) {
    const set = Math.floor(id / 12), motif = id % 12, color = colors[set];
    const backgrounds = [
      '<path d="M0 99q18-21 45-6 22-22 55-5v37H0" fill="#cbd5b9"/><path d="M13 80V45m0 13Q-8 44 10 38m4 27q25-15 12-24M91 80V41m0 15Q72 38 81 31" fill="none" stroke="#99ad8d"/>',
      '<path d="M0 89q14-7 28 0t28 0 28 0 28 0v36H0" fill="#b8d0d1"/><path d="M2 102q15-6 28 0m19 6 21-2m6-10 19 1M14 47l13-10 13 10m-13-10V25" fill="none" stroke="#7f9fa9"/>',
      '<path d="M-4 38q3-12 16-8 5-23 22-9 19-6 21 17m17 44q0-14 14-12 14-20 27-1" fill="#fff8e8"/><path d="m7 106 88-7M10 113l78-8" stroke="#b4a27e"/><path d="m80 12 9 10-9 11-9-11Z" fill="#d3b387"/>',
      '<circle cx="76" cy="24" r="15" fill="#f3e4af"/><path d="M77 9q-12 15 10 27" fill="#c0a6cf" stroke="none"/><path d="m12 26 0 8m-4-4h8m38-18v7m-4-3h8m32 40v8m-4-4h8M0 104q24-15 48-2 26-16 52-4v30H0" stroke="#9e90ad" fill="#b6acc4"/>'
    ];
    const stars = [1,1,1,1,1,1,1,2,2,2,3,4][motif];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160" aria-hidden="true">
      <rect x="3" y="3" width="114" height="154" rx="8" fill="#fff9e5" stroke="#906942" stroke-width="1.5"/>
      <g transform="translate(10 10)">
        <rect width="100" height="120" rx="4" fill="${color}" stroke="#98865c"/>
        ${backgrounds[set]}
        <image href="fauna${motif}.webp" x="6" y="20" width="88" height="93" preserveAspectRatio="xMidYMax meet" opacity="${hidden ? .18 : 1}"/>
        <path d="M1 114Q22 103 49 111T99 109V120H1Z" fill="${color}"/>
        <path d="M6 112l-2-7 6 5 3-5m74 8 2-9 2 7 5-5" fill="none" stroke="#fff7ce" stroke-linecap="round"/>
        <path d="M2 15V2h12m72 0h12v13" stroke="#fff8d9" fill="none"/>
      </g>
      <path d="M16 140h40m-40 6h26" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
      <g fill="#dfa243" stroke="#a87838" stroke-width=".6">
        ${Array.from({length:stars},(_,i)=>`<path transform="translate(${100-i*10} 143)" d="M0-5 1-1 4 0 1 1 0 5-1 1-4 0-1-1Z"/>`).join('')}
      </g>
    </svg>`;
  }
  // The six portraits are scaled into a 400-unit square. Overlay the print inside the held card.
  function person(face = 0, set = 0, motif = 0) {
    const [x,y] = [[214,245],[201,245],[201,250],[207,248],[201,245],[211,246]][face];
    return `<g transform="translate(167 5) scale(.68)">
      <image href="customer${face}.webp" width="400" height="400"/>
      <g class="held" transform="translate(${x-14} ${y-16})">
        <path d="M0 0l28 1v31L0 31Z" fill="${colors[set]}" stroke="#aa805c"/>
        <image href="fauna${motif}.webp" x="1" y="2" width="26" height="28"/>
      </g>
    </g>`;
  }
  function seal(id) {
    return `<svg aria-hidden="true" width="100%" height="100%" viewBox="0 0 60 60" fill="none" stroke="#995335" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M30 3C64 4 65 55 31 57 0 58-9 7 30 3Z" fill="#f8e5bf"/><path d="M13 16C21 3 47 4 52 24M8 27Q7 48 28 52M35 52Q52 46 52 32" stroke-dasharray="3 3"/>${[
      '<path d="M19 26Q10 7 24 14L29 23 34 14Q45 7 40 27C54 53 6 53 19 26Z" fill="#fff8da"/><path d="M24 31v2m11-2v2m-8 4q2 3 5 0"/>',
      '<ellipse cx="30" cy="35" rx="14" ry="6" fill="#e5ac52"/><path d="M16 35v5c4 7 25 6 28-1v-4M29 30q-9-4-9-11 9 0 10 8 1-11 11-12-1 11-11 12v8" fill="#efcc80"/>',
      '<path d="M20 16l22 3-3 27-22-2Z" fill="#fff7d9"/><path d="m30 21 3 8 6 2-7 2-3 8-2-9-6-2 7-2Z" fill="#d2ae80"/>',
      '<path d="M14 23Q26 8 42 20l-6-1m6 1-2-6M46 37Q32 51 18 40l6 1m-6-1 2 6"/><path d="M30 36C8 20 29 19 30 27 35 17 47 25 30 36Z" fill="#d9947e"/>'
    ][id]}</svg>`;
  }
  function scene(s) {
    const guest = s.phase === 'trade' ? s.queue[s.guest] : null;
    const stock = s.shelf.map((count, i) => {
      const packs = Array.from({length: Math.min(9,count)}, (_,j) => `
        <g transform="translate(${32+j*20} 0) rotate(${(j%3)-1})">
          <path d="M0 2l16-2 1 30-17 1Z" fill="${colors[i]}"/>
          <path d="M2 5h12M2 27h12M5 17l3-6 4 6-4 5Z" fill="#fff1cc" stroke-width=".8"/>
          <path d="M3 8l1 15m9-10v9" stroke="#fff4da" opacity=".6"/>
        </g>`).join('');
      return `<g transform="translate(0 ${101+39*i})">${packs}
        <path d="M23 31h204v6H23Z" fill="#c3905d"/><path d="M28 33h186" stroke="#ffdfa3"/>
      </g>`;
    }).join('');
    const visitor = guest ? person(guest.face, guest.set) : '<image href="seller.webp" x="169" y="9" width="256" height="270"/>';
    const easel = s.showcase < 0 ? '<image href="plant.webp" x="508" y="158" width="101" height="120"/>' :
      `<g transform="translate(508 158) rotate(6 44 65)" stroke="#825538"><path d="M10 126L39 0h9l27 125m-32-49v47" stroke-width="6"/><svg viewBox="0 0 120 160" width="80" height="108" y="6" stroke="none">${card(s.showcase)}</svg><path d="M-3 112h89v6H-3Z" fill="#eabe83"/></g>`;
    return `<svg viewBox="0 0 620 340" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
      <g stroke="#986e49" transform="translate(-3 47) scale(.78 .8)" stroke-width="1.4">
        <path d="M12 269V80L235 77V270Z" fill="#e6b782"/>
        <path d="M25 90h197v172H25Z" fill="#f8e4bd"/>
        <path d="M15 86l214-2m-209 20v146M216 97l-1 150" stroke="#af774a" opacity=".52"/>
        ${stock}
      </g>
      <g class="visitor">${visitor}</g>
      <g stroke="#845835" stroke-width="1.5">
        <path d="M0 264Q265 261 620 264v77H0Z" fill="#dfac72"/>
        <path d="M0 263h620v29H0Z" fill="#f4cd95"/>
        <image href="counter.webp" y="265" width="620" height="75" preserveAspectRatio="xMidYMid slice" opacity=".64"/>
        <path d="M0 299h619M73 310l98 1m81-35 44 1m21 41q55 3 103-1m12-13h67M12 331q56-4 156-2" fill="none" opacity=".4"/>
        <path d="M152 268q32-7 52-1 19-10 56-8l25 41q-37-1-61 9-24-5-58 1Z" fill="#fff5d9"/>
        <path d="M205 267l19 41m-53-31 29-2m-25 11 29-2m18-12 29-5m-24 13 25-5m-20 14 14-3" stroke-width="1"/>
      </g>
      <image href="register.webp" x="384" y="178" width="113" height="116"/>
      ${easel}
      ${s.daily.plan ? `<svg x="46" y="270" width="62" height="62">${seal(s.daily.plan)}</svg>` : ''}
    </svg>`;
  }
  const api = { card, scene, person, colors, seal };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ShopArt = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
