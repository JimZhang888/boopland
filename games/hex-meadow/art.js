/* Map coordinates and the painted miniatures are shared by play, previews and exports. */
(function (root) {
  'use strict';
  const atlas = typeof module !== 'undefined' && module.exports ? require('./assets/landmarks.js') : hexMeadowAtlas;
  const R = 58, Y = .79;
  const vertices = Array.from({ length: 6 }, (_, i) => [Math.cos(i * Math.PI / 3) * R, Math.sin(i * Math.PI / 3) * R * Y]);
  const point = p => p.map(n => n.toFixed(2)).join(',');
  const hex = vertices.map(point).join(' ');
  const colors = { m: '#f0efc6', f: '#b6cf8d', v: '#f5c498', w: '#8bcbdb' };
  const position = (q, r) => [R * 1.5 * q, Math.sqrt(3) * R * Y * (r + q / 2)];
  const midpoints = vertices.map(([x, y], i) => {
    const next = vertices[(i + 1) % 6];
    return [(x + next[0]) / 2, (y + next[1]) / 2];
  });

  // The view boxes are in the original illustration's 1536 × 1024 coordinate system.
  const crops = {
    cottage: [92, 104, 380, 346], wood: [581, 94, 374, 366], flock: [1059, 138, 381, 292],
    mill: [120, 568, 313, 370], barn: [558, 600, 399, 325], boat: [1076, 578, 345, 360]
  };
  const symbols = Object.entries(crops).map(([name, box]) =>
    `<symbol id="hm-${name}" viewBox="${box.join(' ')}"><use href="#hm-atlas"/></symbol>`
  ).join('');
  const defs = `<image id="hm-atlas" width="1536" height="1024" href="${atlas}"/>${symbols}
    <g id="hm-wheat" stroke="#995e2c" stroke-width="2.5" stroke-linejoin="round" fill="#fac451">
      <rect x="-1.8" y="6" width="3.6" height="16" rx="1.8"/>
      <ellipse cy="-15" rx="5.5" ry="8"/>
      <path d="M0-9C-12-22-14-2 0 1C14-2 12-22 0-9Z"/>
      <path d="M0 0C-13-12-14 11 0 10C14 11 13-12 0 0Z"/>
    </g>
    <pattern id="terrain-grain" width="19" height="13" patternUnits="userSpaceOnUse">
      <path d="m1 4 3-1m4 6 3-1m3-5 2-.6" stroke="#826f49" stroke-width=".5" opacity=".18"/>
      <path d="m5 10 3-1m7 2 2-.5" stroke="#fff8df" stroke-width=".8" opacity=".6"/>
    </pattern>`;

  // Place each upright icon by its baseline, preserving the atlas proportions.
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

  function ground(edges) {
    // Keep the rim free of decorations so each matching edge reads at tray size.
    let surface = `<polygon points="${hex}" transform="translate(0 3)" fill="#d6b78c" stroke="#a28360" stroke-width="1.4"/>
      <polygon points="${hex}" fill="${colors.m}"/>` + terrainPatches(edges);
    edges.forEach((edge, i) => {
      if (edge !== 'v') return;
      surface += `<path d="M${point(midpoints[i])}L0 0" fill="none" stroke="#fff1ce" stroke-width="5"/>`;
    });
    return surface;
  }

  function river(edges, seed) {
    const [a, b] = midpoints.filter((_, i) => edges[i] === 'w');
    const path = `M${point(a)} C${point(a.map(n => n * .21))} ${point(b.map(n => n * .21))} ${point(b)}`;
    const cx = (a[0] + b[0]) * .20375, cy = (a[1] + b[1]) * .20375;
    const stream = `<path d="${path}" fill="none" stroke="#689fa6" stroke-width="23"/>
      <path class="river-water" d="${path}" fill="none" stroke="${colors.w}" stroke-width="20"/>
      <path class="water-glint" d="${path}" fill="none" stroke="#effaf4" stroke-width="1.6" stroke-dasharray="6 14"/>`;
    if (seed % 3 === 0) {
      const angle = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
      return stream + `<g class="river-detail" transform="translate(${cx} ${cy}) rotate(${angle})" stroke="#916644" stroke-linejoin="round">
        <rect x="-7" y="-15" width="14" height="30" rx="2" fill="#f6c487" stroke-width="2"/>
        <path d="M-6-5H6M-6 5H6" stroke-width="1.5"/>
      </g>`;
    }
    // Keep the sail inside the tile even when a bend faces north.
    return stream + `<g class="river-detail">${landmark('boat', cx, Math.max(0, cy + 8), 34, cx < 0)}</g>`;
  }

  function farmland(seed) {
    if (seed % 4 === 0) return `<use href="#hm-wheat" transform="translate(-21 6) rotate(-24) scale(.83)"/>
      <use href="#hm-wheat" transform="translate(0 -5)"/>
      <use href="#hm-wheat" transform="translate(21 6) rotate(24) scale(.83)"/>`;
    if (seed % 4 === 1) return landmark('mill', 0, 28, 49);
    return landmark('flock', 0, 23, 63, seed % 2 === 0);
  }

  function art(tile) {
    const seed = Math.abs(tile.variant || 0), flip = seed % 2 === 0;
    let scene = ground(tile.edges);
    if (tile.type === 'river') scene += river(tile.edges, seed);
    if (tile.type === 'meadow') scene += farmland(seed);
    if (tile.type === 'forest') scene += landmark('wood', 0, 27, 57, flip);
    if (tile.type === 'village') scene += landmark(flip ? 'cottage' : 'barn', 0, 25, 59, seed % 4 === 1);
    return scene + `<polygon points="${hex}" fill="none" stroke="#96734f" stroke-width="1.8" stroke-linejoin="round"/>`;
  }

  function preview(tile) {
    return `<svg viewBox="-63 -49 126 101" aria-hidden="true">${art(tile)}</svg>`;
  }
  function chapterArt(level) {
    const landmarks = [
      landmark('flock', 63, 65, 74),
      landmark('cottage', 55, 65, 57) + landmark('flock', 90, 67, 35),
      landmark('barn', 76, 65, 56) + landmark('mill', 39, 65, 43),
      landmark('wood', 37, 60, 48) + landmark('cottage', 76, 65, 57),
      landmark('wood', 28, 61, 43) + landmark('mill', 89, 62, 46) + landmark('flock', 53, 70, 40)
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
