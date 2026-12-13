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
  function person(face = 0, set = 0) {
    // Card centers in the six 512-square portraits. Keep the fingers in front.
    const [x,y] = [[279,312],[259,319],[259,326],[273,319],[256,316],[270,316]][face];
    return `<g transform="translate(192 66) scale(.4)">
      <image href="customer${face}.webp" width="512" height="512"/>
      <g transform="translate(${x-18} ${y-23})">
        <rect width="36" height="42" rx="2" fill="${colors[set]}"/>
        <image href="fauna0.webp" x="1" y="6" width="34" height="36"/>
      </g>
    </g>`;
  }
  function scene(s) {
    const guest = s.phase === 'trade' ? s.queue[s.guest] : null;
    const stock = s.shelf.map((count, i) => {
      const packs = Array.from({length: Math.min(9,count)}, (_,j) => `
        <g transform="translate(${32+j*20} 0) rotate(${(j%3)-1})">
          <path d="M0 2l16-2 1 30-17 1Z" fill="${colors[i]}"/>
          <path d="M2 5h12M2 27h12M5 17l3-6 4 6-4 5Z" fill="#fff1cc" stroke-width=".8"/>
        </g>`).join('');
      return `<g transform="translate(0 ${101+39*i})">${packs}
        <path d="M23 31h204v6H23Z" fill="#c3905d"/><path d="M28 33h186" stroke="#ffdfa3"/>
      </g>`;
    }).join('');
    const visitor = guest ? person(guest.face, guest.set) : '<image href="seller.webp" x="197" y="59" width="195" height="212"/>';
    return `<svg viewBox="0 0 620 340" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">
      <rect width="620" height="340" fill="#f7ead1"/>
      <g stroke="#946c45" transform="translate(0 30) scale(.91 .88)" stroke-width="1.6">
        <path d="M12 269V80L235 77V270Z" fill="#e6b782"/>
        <path d="M25 90h197v172H25Z" fill="#f8e4bd"/>
        <path d="M15 86l214-2m-209 20v146M216 97l-1 150" stroke="#af774a" opacity=".52"/>
        ${stock}
      </g>
      ${visitor}
      <g stroke="#845835" stroke-width="1.8">
        <path d="M0 264Q265 261 620 264v77H0Z" fill="#dfac72"/>
        <path d="M0 263h620v29H0Z" fill="#f4cd95"/>
        <image href="counter.webp" y="265" width="620" height="75" preserveAspectRatio="xMidYMid slice" opacity=".63"/>
        <path d="M0 299h619M73 310l98 1m81-35 44 1m21 41q55 3 103-1m12-13h67M12 331q56-4 156-2" fill="none" opacity=".4"/>
        <path d="M177 259l49-4 46 20-52 8Z" fill="#fff5d9"/>
        <path d="M219 257l13 22m-42-16 17-1m-9 5 19-1m16-1 9 4" stroke-width="1"/>
      </g>
      <image href="register.webp" x="375" y="182" width="113" height="99"/>
      <image href="plant.webp" x="513" y="163" width="98" height="112"/>
    </svg>`;
  }
  const api = { card, scene, person, colors };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ShopArt = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
