/* Map coordinates and the painted miniatures are shared by play, previews and exports. */
(function (root) {
  'use strict';
  const atlas = typeof module !== 'undefined' && module.exports ? require('./assets/landmarks.js') : hexMeadowAtlas;
  const R = 58, Y = .79;
  const vertices = Array.from({ length: 6 }, (_, i) => [Math.cos(i * Math.PI / 3) * R, Math.sin(i * Math.PI / 3) * R * Y]);
  const point = p => p.map(n => n.toFixed(2)).join(',');
  const hex = vertices.map(point).join(' ');
  const colors = { m: '#f3e8b9', f: '#a9bf77', v: '#efb183', w: '#83c5ce' };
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
  // Full-size tiles use a shared set of drawings. At overview scale the original
  // atlas keeps the same silhouettes without the fine roof and foliage marks.
  const pine = (x, y, size, color) => `
    <g transform="translate(${x} ${y}) scale(${size})">
      <path d="M-3-16 -2 0Q0 2 3 0L2-17Z" fill="#ad7045"/>
      <path d="M-1-8V-2" stroke="#e3aa67" stroke-width="1"/>
      ${[0, 9, 17].map((dy, i) => `<g transform="translate(0 ${-dy}) scale(${1-i*.17})">
        <path d="M0-34Q-4-33-8-24Q-11-18-17-14Q-20-8-12-9Q-6-6-2-9Q4-5 9-9Q23-8 15-16Q8-23 4-31Q2-34 0-34Z" fill="${color}"/>
        <path d="M-16-12Q-6-10 0-15Q3-18 5-27L15-14Q16-10 8-11Q6-8-1-11Q-9-8-16-12" stroke="none" fill="#444c2c" opacity=".27"/>
        <path d="M-10-16l4-5m6 7 2-3" fill="none" stroke="#fff1a7" stroke-width="1.5" opacity=".8"/>
      </g>`).join('')}
    </g>`;
  const millBlade = `<path d="M-2 0L-6-26Q-5-30 5-28L3 0Z" fill="#fff2c6"/>
    <path d="M-1 0L-2-27M-4-21H4M-3-15H4M-3-9H3" fill="none" stroke-width="1" stroke="#bf8f57"/>`;
  const drawings = {
    wood: pine(2,-9,.88,'#758e48') + pine(-15,-3,.82,'#9fb356') + pine(12,0,.91,'#bfbe54'),
    cottage: `<path d="M-25-27L-10-42 24-30V-3Q15 1-24-1Z" fill="#ffebbc"/>
      <path d="M4-28H24V-2L5-1Z" stroke="none" fill="#e8ba81"/>
      <path d="M9-34V-49H17V-34M7-49V-52H19V-48Z" fill="#d98b61"/>
      <path d="M-29-25Q-32-27-27-32L-15-45Q-13-48-9-47L15-44Q19-44 21-40L30-27Q32-24 28-24L5-23Q1-23-2-29L-12-41Z" fill="#d57549"/>
      <path d="M-7-43L6-26M2-43L13-26M11-42L21-26M-2-37L19-36M3-31L24-30" opacity=".54" stroke="#ffce8c" stroke-width="1.2"/>
      <path d="M-18-1V-13C-18-21-6-21-6-13V-1Z" fill="#b78050"/>
      <path d="M-16-30H-8V-23H-16ZM9-19H19V-9H9Z" fill="#71887a"/>
      <path d="M14-19V-9M9-14H19M-12-30V-23" stroke="#ffeabc" stroke-width="1.4"/>
      <circle cx="-10" cy="-9" r="1.2" fill="#ffe9a4" stroke="none"/>
      <path d="M-28-2Q-32-10-26-8Q-23-13-21-7Q-17-6-19-2M17-2Q15-8 21-7Q22-13 26-8Q32-8 28-3" fill="#92a659"/>`,
    barn: `<path d="M-25-22L-12-39 23-32 26-7 12-1H-25Z" fill="#cd6345"/>
      <path d="M11-23L26-25V-7L11-1Z" fill="#aa5237"/>
      <path d="M-22-23V-5M6-22V-5M16-21V-7M21-22V-10" stroke="#f39f71"/>
      <path d="M-28-22L-20-37 -8-44 9-46 20-41 30-26 11-21 -3-39 -13-37Z" fill="#c26d43"/>
      <path d="M-26-22L-19-35 -8-41 3-36 11-22" stroke="#ffe6ad" stroke-width="4.5" fill="none"/>
      <path d="M-18-2V-20H2V-2ZM-18-20L2-2M-18-2L2-20M-8-20V-2" fill="#aa543b" stroke="#ffebbe" stroke-width="2.5"/>
      <path d="M-12-32H-4V-25H-12ZM-8-32V-25" fill="#623e30" stroke="#fff0c2"/>`,
    mill: `<path d="M-11-30L-17-2Q-4 2 17-2L11-30Z" fill="#ffedbf"/>
      <path d="M5-25L8-1 16-3 10-28" fill="#e6ba81" stroke="none"/>
      <path d="M-16-29Q-16-36 0-47Q14-38 16-29Q0-25-16-29Z" fill="#d27445"/>
      <path d="M-5 0V-10C-5-16 5-16 5-10V0Z" fill="#996037"/>
      <g transform="translate(0 -33) rotate(37)">
        ${[0,90,180,270].map(r => `<g transform="rotate(${r})">${millBlade}</g>`).join('')}
        <circle r="4.6" fill="#e7a244"/><circle r="1.2" fill="#935e30"/>
      </g>`,
    flock: `<path d="M-21-14L-20-2H-16L-14-11M-8-13L-6-2H-3L-2-10M6-13V-2H10L12-14" fill="#99613d"/>
      <path d="M-26-19C-38-25-26-33-22-31Q-19-42-9-39Q-4-46 5-41Q15-42 16-34C26-34 23-24 21-21Q27-9 14-10Q11-5 4-8Q-4-3-10-8Q-21-5-22-12Q-32-11-26-19Z" fill="#fff7de"/>
      <path d="M-24-18Q-24-12-19-14Q-15-8-10-12Q-5-6 3-12Q14-9 15-20L8-28Q-3-14-24-18" fill="#e2c394" opacity=".62" stroke="none"/>
      <path d="M-18-26q-1-5 4-4m2 10q2 3 6 1m2-12q2-4 5-2" fill="none" stroke="#cea572" stroke-width="1.4"/>
      <path d="M15-33C19-40 30-36 30-23C31-13 18-11 13-20Q7-15 4-21Q1-28 15-33Z" fill="#efbe8b"/>
      <path d="M12-31Q8-37 14-36Q16-41 20-38Q27-39 25-34Q22-29 12-31Z" fill="#fffae0"/>
      <circle cx="20" cy="-26" r="1.3"/><path d="M25-21q1 2 4 0" fill="none"/>`
  };
  const details = Object.entries(drawings).map(([name, art]) =>
    `<g id="hm-drawn-${name}" stroke="#765038" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round">${art}</g>`
  ).join('');
  const defs = `<image id="hm-atlas" width="1536" height="1024" href="${atlas}"/>${symbols}
    ${details}
    <linearGradient id="hm-wash" x2="20%" y2="100%">
      <stop stop-color="#fff8ce" stop-opacity=".4"/><stop offset=".62" stop-color="#fff9e2" stop-opacity="0"/>
      <stop offset="1" stop-color="#855229" stop-opacity=".17"/>
    </linearGradient>
    <radialGradient id="hm-shade"><stop stop-color="#80502b" stop-opacity=".42"/><stop offset="1" stop-color="#80502b" stop-opacity="0"/></radialGradient>
    <g id="hm-wheat" stroke="#995e2c" stroke-width="1.7" stroke-linejoin="round" fill="#efb849">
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
    const icon = `<use href="#hm-${name}" x="${-width / 2}" y="${-height}" width="${width}" height="${height}"/>`;
    const paint = drawings[name] && width >= 40
      ? `<use class="painted" href="#hm-drawn-${name}" transform="scale(${width / (name === 'mill' ? 48 : 60)})"/>
         <g class="miniature" display="none">${icon}</g>` : icon;
    return `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)">${paint}</g>`;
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
    return surface + `<polygon points="${hex}" fill="url(#hm-wash)"/>
      <polygon points="${hex}" transform="scale(.94)" fill="url(#terrain-grain)" stroke="#fff7d3" stroke-opacity=".72" stroke-width="1.6"/>`;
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
    else scene += `<ellipse cy="24" rx="38" ry="8" fill="url(#hm-shade)"/>
      <path d="M-37 13l-2-4m3 4 2-5M30 23l-1-4m3 4 2-3M-19 30l4-1" stroke="#8e8448" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>`;
    if (tile.type === 'meadow') scene += farmland(seed);
    if (tile.type === 'forest') scene += landmark('wood', 0, 27, 57, flip);
    if (tile.type === 'village') scene += landmark(flip ? 'cottage' : 'barn', 0, 25, 59, seed % 4 === 1);
    return scene + `<polygon points="${hex}" fill="none" stroke="#8c6d45" stroke-width="1.65" stroke-linejoin="round"/>`;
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
