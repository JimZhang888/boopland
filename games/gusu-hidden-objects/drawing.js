/* Coordinates are in the painted scroll's native pixels. Each cover, its
   revealed keepsake and the magnified hint share the same local origin. */
const GusuDrawing = (() => {
  'use strict';
  const W = 2012, H = 781;
  const spot = (action, x, y, rx = 23, ry = 22) => ({ action, x, y, rx, ry });
  const routes = {
    cat: [spot('bell', 856, 298, 29, 38), spot('curtain', 832, 442, 26, 29), spot('cat', 832, 451)],
    fan: [spot('umbrella', 350, 283, 53, 37), spot('fan', 350, 336)],
    pin: [spot('fronds', 266, 527, 41, 48), spot('pin', 266, 527)],
    cup: [spot('tray', 995, 277, 27, 22), spot('cup', 995, 278)],
    spool: [spot('cloth', 1320, 280, 33, 34), spot('spool', 1320, 305)],
    swallow: [spot('window', 1743, 220, 33, 32), spot('swallow', 1743, 220)],
    lotus: [spot('pads', 980, 474, 33, 22), spot('lotus', 980, 474)],
    letter: [spot('basket', 1836, 508, 32, 20), spot('letter', 1836, 510)]
  };
  const ids = Object.keys(routes);
  const spots = Object.fromEntries(Object.values(routes).flat().map(s => [s.action, s]));
  const at = (x, y, content, angle = 0) =>
    `<g transform="translate(${x} ${y}) rotate(${angle})">${content}</g>`;
  const shadow = (x, y, rx, ry) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#584127" opacity=".18"/>`;

  // Tight bounds in the original 1254-unit atlas, independent of export scale.
  const props = {
    boat: [3, 80, 310, 182], bell: [348, 7, 246, 303],
    parasol: [628, 54, 312, 220], bench: [950, 95, 300, 170],
    table: [8, 355, 300, 245], dome: [318, 352, 304, 226],
    cloth: [640, 340, 287, 263], rack: [942, 353, 311, 232],
    closed: [11, 639, 292, 281], open: [327, 639, 289, 281],
    cluster: [627, 672, 307, 208], pad: [944, 672, 306, 206],
    basket: [11, 978, 293, 248], lid: [322, 1013, 295, 162],
    fronds: [653, 942, 252, 311], curtain: [954, 964, 282, 268]
  };
  function sprite(name, x, y, w, h = w, angle = 0) {
    return at(x, y, `<use href="#art-${name}" x="${-w/2}" y="${-h/2}" width="${w}" height="${h}"/>`, angle);
  }
  function defs() {
    const symbol = (name, bounds, atlas) =>
      `<symbol id="art-${name}" viewBox="${bounds.join(' ')}" preserveAspectRatio="none" overflow="hidden"><use href="#${atlas}"/></symbol>`;
    return `<defs>
      <image id="props" href="props.webp?art=10fcafd5ce7e" width="1254" height="1254"/>
      <image id="keepsakes" href="keepsakes.webp?art=10fcafd5ce7e" width="640" height="320"/>
      ${Object.entries(props).map(([name, box]) => symbol(name, box, 'props')).join('')}
      ${ids.map((id, i) => symbol(id, [i%4*160, Math.floor(i/4)*160, 160, 160], 'keepsakes')).join('')}
      <clipPath id="steps"><path d="M1323 590 1356 546 1449 551 1449 555 1425 598Z"/></clipPath>
      <clipPath id="arch"><path d="M578 570 Q594 424 686 380 Q711 364 748 371 H1020 V570Z"/></clipPath>
    </defs>`;
  }
  const icon = id => `<svg class="mini" viewBox="-21 -21 42 42" aria-hidden="true">${sprite(id, 0, 0, 38)}</svg>`;
  function world() {
    return `<g id="scroll" stroke-linecap="round" stroke-linejoin="round">
      <image href="pingjiang.webp?art=10fcafd5ce7e" width="${W}" height="${H}"/>
      <svg x="1696" y="502" width="106" height="49" viewBox="1320 546 132 61" overflow="hidden" transform="rotate(-10 1749 526)">
        <image href="pingjiang.webp?art=10fcafd5ce7e" clip-path="url(#steps)" width="${W}" height="${H}"/>
      </svg>
      <g clip-path="url(#arch)"><g id="boat-layer"></g></g>
      <g id="dusk"></g><g id="object-layer"></g>
    </g>`;
  }

  const berth = [-177, 21];
  function boat(s) {
    const {x, y} = spots.curtain;
    const cat = s.found.has('cat');
    const position = s.bell ? '' : ` transform="translate(${berth})"`;
    const cabin = s.curtain ? sprite('cat', cat ? 18 : 0, cat ? 10 : 9, cat ? 43 : 39)
      : sprite('curtain', 0, -2, 44, 51, -3);
    return `<g class="boat"${position}>${at(x, y, `
      <ellipse cx="-32" cy="49" rx="72" ry="10" fill="#305749" opacity=".36"/>
      <path d="M-111 41q6 4 16 4m-7 6q16 5 37 4m24 6q26 1 44-4m7-4q14 0 28-7m-9 8 16-4"
        fill="none" stroke="#fff9da" stroke-width="1.8" opacity=".87"/>
      ${sprite('boat', -32, 6, 166, 94)}${cabin}
    `)}</g>`;
  }
  function landing(s) {
    const {x, y} = spots.bell;
    return at(x, y, shadow(-16, 31, 19, 5) + sprite('bell', -13, -4, 65, 81, s.bell ? -4 : 0));
  }
  function bench(s) {
    const {x, y} = spots.umbrella;
    return at(x, y, `
      ${shadow(0, 75, 40, 7)}${sprite('bench', 0, 62, 76, 39)}
      <path d="M-12 56L${s.umbrella ? '-47 -1' : '0 -4'}" stroke="#84502e" stroke-width="4"/>
      <path d="M-11 56L${s.umbrella ? '-46 -1' : '1 -4'}" stroke="#eeb467" stroke-width="1.3"/>
      ${sprite('parasol', s.umbrella ? -48 : 0, s.umbrella ? -7 : 0, 107, 73, s.umbrella ? -30 : -6)}
    `);
  }
  function willow(s) {
    const {x, y} = spots.fronds;
    return at(x, y, `
      ${shadow(-33, 93, 54, 9)}
      <image href="willow.webp?art=10fcafd5ce7e" x="-138" y="-115" width="212" height="212"/>
      ${sprite('fronds', s.fronds ? -35 : 0, -3, 83, 108, s.fronds ? 32 : 3)}
      ${s.found.has('pin') ? '<path d="M15-104q7-3 11 4 2-7 11-7m6-14q5-3 9 2 3-6 9-5" fill="none" stroke="#496254" stroke-width="2"/>' : ''}
    `);
  }
  function teahouse(s) {
    const {x, y} = spots.tray;
    const cups = sprite('cup', -8, 2, 25) + sprite('cup', 16, 2, 23);
    return at(x, y, shadow(-1, 40, 43, 8) + sprite('table', 0, 13, 83, 66) +
      sprite('dome', s.tray ? 53 : 0, s.tray ? 24 : -4, 47, 35) +
      (s.found.has('cup') ? cups : ''));
  }
  function dyer(s) {
    const {x, y} = spots.cloth;
    return at(x, y, `
      ${shadow(-9, 54, 72, 7)}${sprite('rack', -10, 3, 142, 106)}
      ${s.found.has('spool') ? '<path d="M-69 4q35 27 86 10" fill="none" stroke="#bd4b34" stroke-width="3"/>' : ''}
      ${sprite('cloth', s.cloth ? 36 : 0, -1, s.cloth ? 29 : 63, 67)}
    `);
  }
  function lattice(s) {
    const {x, y} = spots.window;
    return at(x, y, `<g transform="skewY(8)">${sprite(s.window ? 'open' : 'closed', 0, -4, 102, 99)}</g>` +
      (s.found.has('swallow') ? sprite('swallow', 60, -58, 44, 44, -18) : ''));
  }
  function pond(s) {
    const {x, y} = spots.pads;
    return at(x, y, `
      <path d="M-69 14q7 4 18 4m37 10q13 2 29-2m34-8q10 0 19-6"
        fill="none" stroke="#fff7dd" stroke-width="2"/>
      ${sprite('cluster', 0, 0, 129, 79)}
      ${sprite('pad', s.pads ? -44 : 0, s.pads ? -11 : 1, 60, 39, s.pads ? -27 : 5)}
      ${s.found.has('lotus') ? sprite('lotus', -31, 2, 31) + sprite('lotus', 37, -5, 29) : ''}
    `);
  }
  function wharf(s) {
    const {x, y} = spots.basket;
    return at(x, y, shadow(-2, 39, 39, 8) + sprite('basket', 0, 16, 68, 58) +
      sprite('lid', s.basket ? 46 : 0, s.basket ? 24 : -5, 60, 33, s.basket ? 21 : 0) +
      (s.found.has('letter') ? sprite('letter', -51, -50, 38, 38, -12) : ''));
  }
  function dynamic(s) {
    let art = landing(s) + bench(s) + willow(s) + teahouse(s) + dyer(s) + lattice(s) + pond(s) + wharf(s);
    for (const id of ids) {
      const [cover, item] = routes[id];
      if (id === 'cat' || !s[cover.action] || s.found.has(id)) continue;
      art += `<g class="revealed" id="find-${id}">${sprite(id, item.x, item.y, id === 'pin' ? 49 : 40)}</g>`;
    }
    return { vessel: boat(s), art };
  }
  return {W, H, berth, ids, routes, defs, world, dynamic, icon, sprite, at, shadow};
})();
