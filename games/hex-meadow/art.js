/* Map coordinates and the painted miniatures are shared by play, previews and exports. */
(function (root) {
  'use strict';
  const atlas = typeof module !== 'undefined' && module.exports ? require('./assets/landmarks.js') : hexMeadowAtlas;
  const R = 58, Y = .79;
  const vertices = Array.from({ length: 6 }, (_, i) => [Math.cos(i * Math.PI / 3) * R, Math.sin(i * Math.PI / 3) * R * Y]);
  const point = p => p.map(n => n.toFixed(2)).join(',');
  const hex = vertices.map(point).join(' ');
  const colors = { m: '#dfe1ba', f: '#a7bc94', v: '#e7c7a5', w: '#9cc8c9' };
  const position = (q, r) => [R * 1.5 * q, Math.sqrt(3) * R * Y * (r + q / 2)];
  const midpoints = vertices.map(([x, y], i) => {
    const next = vertices[(i + 1) % 6];
    return [(x + next[0]) / 2, (y + next[1]) / 2];
  });

  // The view boxes are in the original illustration's 1536 × 1024 coordinate system.
  const crops = {
    cottage: [30, 36, 471, 446], wood: [536, 17, 456, 466], flock: [1034, 138, 470, 300],
    mill: [64, 527, 398, 466], barn: [520, 570, 468, 408], boat: [1040, 565, 464, 418]
  };
  const symbols = Object.entries(crops).map(([name, box]) =>
    `<symbol id="hm-${name}" viewBox="${box.join(' ')}"><use href="#hm-atlas"/></symbol>`
  ).join('');
  const defs = `<image id="hm-atlas" width="1536" height="1024" href="${atlas}"/>${symbols}
    <pattern id="terrain-grain" width="19" height="13" patternUnits="userSpaceOnUse">
      <path d="m1 4 3-1m4 6 3-1m3-5 2-.6" stroke="#826f49" stroke-width=".5" opacity=".18"/>
      <path d="m5 10 3-1m7 2 2-.5" stroke="#fff8df" stroke-width=".8" opacity=".6"/>
    </pattern>`;

  // Anchor at ground level so roofs, sails and treetops can rise above their tile.
  function landmark(name, x, y, width, flip = false) {
    const [, , w, h] = crops[name], height = width * h / w;
    return `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)"><use href="#hm-${name}" x="${-width / 2}" y="${-height}" width="${width}" height="${height}"/></g>`;
  }

  function terrainPatches(edges) {
    const start = edges.findIndex((edge, i) => edge !== edges[(i + 5) % 6]);
    if (start < 0) return edges[0] === 'm' ? '' : `<polygon points="${hex}" fill="${colors[edges[0]]}"/>`;
    let patches = '';
    for (let i = start; i < start + 6;) {
      const edge = edges[i % 6], rim = [vertices[i % 6]];
      while (i < start + 6 && edges[i % 6] === edge) {
        i++;
        rim.push(vertices[i % 6]);
      }
      if (edge !== 'f' && edge !== 'v') continue;
      // A continuous painted field follows adjacent like edges. Only its inland
      // contour is curved; its outer edge always reaches the exact hex vertices.
      const first = rim[0], last = rim[rim.length - 1];
      const count = rim.length - 1, middle = (i - count / 2) * Math.PI / 3;
      const inset = (3 - count) * 12 + 4;
      const dx = Math.cos(middle) * inset, dy = Math.sin(middle) * inset * Y;
      const control = ([x, y], weight) => point([x * weight + dx * (1 - weight), y * weight + dy * (1 - weight)]);
      const inland = `C${control(last, .36)} ${control(first, .53)} ${point(first)}`;
      patches += `<path d="M${rim.map(point).join('L')}${inland}Z" fill="${colors[edge]}"/>
        <path d="M${point(last)}${inland}" fill="none" stroke="${edge === 'f' ? '#8fa57e' : '#c7a585'}" stroke-width=".65"/>`;
    }
    return patches;
  }

  function ground(edges, seed) {
    let surface = `<polygon points="${hex}" transform="translate(1.3 6.5)" fill="#817651" opacity=".13"/>
      <path d="M-58 0-29 39.68H29L58 0v4.4L29 44.2h-58L-58 4.4Z" fill="#cebb94" stroke="#a0926d" stroke-width=".85"/>
      <path d="m-29 40 .2 3.4m57.8-3.4-.2 3.4" stroke="#998969"/>
      <polygon points="${hex}" fill="${colors.m}"/>` + terrainPatches(edges);
    edges.forEach((edge, i) => {
      if (edge !== 'f' && edge !== 'v') return;
      const middle = midpoints[i];
      if (edge === 'v') {
        const track = `M${point(middle)}Q${(middle[0] * .54 + 4).toFixed(2)} ${(middle[1] * .5 + 3).toFixed(2)} 0 4`;
        surface += `<path d="${track}" fill="none" stroke="#cfaf89" stroke-width="5.4"/><path d="${track}" fill="none" stroke="#f6e4bb" stroke-width="4"/>`;
      } else {
        surface += `<g transform="translate(${point(middle.map(n => n * .78))})" fill="#718a68" opacity=".7"><path d="M-4 0q-1-3-4-4 1 4 4 4m1 0q0-4 3-5 0 3-3 5m7 2q1-3 4-3-1 3-4 3"/></g>`;
      }
    });
    surface += `<polygon points="${hex}" fill="url(#terrain-grain)"/>`;
    for (let i = 0; i < 7; i++) {
      const x = ((seed * (i + 3) + i * 19) % 72) - 36;
      const y = ((seed * (i + 8) + i * 11) % 52) - 26;
      surface += `<path d="m${x} ${y} -2-2m3 2 1-3m2 3 1-1" fill="none" stroke="#8c986b" stroke-width=".72" stroke-linecap="round"/>`;
    }
    return surface;
  }

  function river(edges, seed) {
    const [a, b] = midpoints.filter((_, i) => edges[i] === 'w');
    const path = `M${point(a)} C${point(a.map(n => n * .21))} ${point(b.map(n => n * .21))} ${point(b)}`;
    // Find a bank for the reeds, and put the boat at the midpoint of the cubic.
    const cx = (a[0] + b[0]) * .20375, cy = (a[1] + b[1]) * .20375;
    const side = cx >= 0 ? -1 : 1;
    let scene = `<path d="${path}" fill="none" stroke="#c0b998" stroke-width="23"/>
      <path d="${path}" fill="none" stroke="#f2dfb7" stroke-width="21.5"/>
      <path d="${path}" fill="none" stroke="#80a9a7" stroke-width="17.8"/>
      <path d="${path}" fill="none" stroke="${colors.w}" stroke-width="15"/>
      <path class="water-glint" d="${path}" fill="none" stroke="#e6f0df" stroke-width="1" stroke-dasharray="5 11"/>
      <g transform="translate(${side * 26} 7)" fill="none" stroke="#8b986e" stroke-linecap="round">
        <path d="M-3 3q1-5-1-9M0 3l2-10m1 11 3-5m-7 4-4-4"/><path d="m-4-7-.7-3M2-7l1-3" stroke="#a6875f" stroke-width="2.1"/>
      </g>`;
    if (seed % 3 === 0) {
      const angle = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
      scene += `<g transform="translate(${cx} ${cy}) rotate(${angle})" stroke="#8c745a" stroke-linecap="round">
        <path d="M-5-14 5-14 5 14-5 14Z" fill="#d9b58a" stroke-width="1"/>
        <path d="M-5-9H5M-5-4H5M-5 1H5M-5 6H5M-5 11H5" stroke-width=".7"/>
        <path d="M-6-16V13M6-16V13" fill="none" stroke-width="1.6"/>
      </g>`;
    } else {
      scene += landmark('boat', cx, cy + 5, 31, side > 0);
    }
    return scene;
  }

  function farmland(seed) {
    const plot = '<path d="m-31 5 32-15 24 14-34 17Z" fill="#dbc68a" stroke="#b6a574" stroke-width=".8"/><path d="m-25 6 22-10m-16 13L3-2m-16 14L9 1m-16 14L15 4" fill="none" stroke="#f1df9d" stroke-width="2"/>';
    if (seed % 4 < 2) return plot + landmark('mill', 1, 15, 47, seed % 2 === 0);
    return plot + landmark('flock', 3, 18, 58, seed % 2 === 0);
  }

  function art(tile) {
    const seed = Math.abs(tile.variant || 0);
    let scene = ground(tile.edges, seed);
    if (tile.type === 'river') scene += river(tile.edges, seed);
    if (tile.type === 'meadow') scene += farmland(seed);
    if (tile.type === 'forest') scene += landmark('wood', seed % 2 ? -3 : 3, 18, seed % 2 ? 54 : 59, seed % 2 === 0);
    if (tile.type === 'village') scene += landmark(seed % 2 ? 'barn' : 'cottage', 0, 15, 51, seed % 4 === 1);
    // The edge ink is drawn last so all six join lines stay legible.
    return scene + `<polygon points="${hex}" fill="none" stroke="#8e9479" stroke-width=".85" stroke-linejoin="round"/>`;
  }

  function preview(tile) {
    return `<svg viewBox="-64 -57 128 109" aria-hidden="true">${art(tile)}</svg>`;
  }
  function chapterArt(level) {
    const landmarks = [
      landmark('flock', 63, 65, 80),
      landmark('cottage', 55, 65, 57) + landmark('flock', 90, 67, 35),
      landmark('barn', 76, 65, 56) + landmark('mill', 39, 65, 43),
      landmark('wood', 37, 60, 48) + landmark('cottage', 76, 65, 57),
      landmark('wood', 34, 56, 45) + landmark('mill', 78, 58, 45) + landmark('flock', 55, 69, 43)
    ];
    return `<svg viewBox="0 0 126 76"><ellipse cx="63" cy="65" rx="45" ry="3" fill="#cbbf93" opacity=".38"/>${landmarks[level]}</svg>`;
  }

  function postcard(cells, title, subtitle) {
    const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&apos;'}[c]));
    const points = cells.map(c => position(c.q, c.r)), xs = points.map(p => p[0]), ys = points.map(p => p[1]);
    const left = Math.min(...xs) - 65, right = Math.max(...xs) + 65, top = Math.min(...ys) - 74, bottom = Math.max(...ys) + 55;
    const scale = Math.min(1020 / (right-left), 610 / (bottom-top), 2.2);
    const landscape = [...cells].sort((a,b) => position(a.q,a.r)[1] - position(b.q,b.r)[1])
      .map(cell => `<g transform="translate(${position(cell.q,cell.r).join(' ')})">${art(cell)}</g>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900"><defs>${defs}</defs><rect width="1200" height="900" fill="#efe9d9"/><rect x="26" y="26" width="1148" height="848" rx="8" fill="#fff7e8" stroke="#c8bfa5"/><rect x="40" y="40" width="1120" height="820" fill="url(#terrain-grain)" opacity=".4"/><path d="M65 118H1135M65 780H1135" stroke="#d6cbb1"/><g font-family="KaiTi,STKaiti,Georgia,serif" fill="#4c6048" text-anchor="middle"><text x="600" y="88" font-size="34">${escape(title)}</text><text x="600" y="822" font-size="20">${escape(subtitle)}</text></g><g transform="translate(${600-(left+right)/2*scale} ${448-(top+bottom)/2*scale}) scale(${scale})">${landscape}</g><text x="600" y="852" text-anchor="middle" font-family="Georgia,serif" letter-spacing="4" font-size="10" fill="#7e816c">BOOPLAND · HEX MEADOW</text></svg>`;
  }
  const api = { R, Y, vertices, hex, colors, position, art, defs, landmark, preview, chapterArt, postcard };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HexArt = api;
})(typeof window !== 'undefined' ? window : globalThis);
