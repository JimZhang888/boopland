(function () {
  'use strict';

  const marks = ['A', 'B', 'C'];
  const tones = ['#854d3c', '#3f6772', '#805f29'];
  const washes = ['#edc7b1', '#c5d9d6', '#efddb1'];

  // The transparent atlas contains couriers, mailboxes and planters in three rows.
  function sprite(row, column, x, y, size) {
    return `<svg x="${x}" y="${y}" width="${size}" height="${size}"
      viewBox="${column * 300} ${row * 300} 300 300" overflow="hidden">
      <image href="./tokens.webp" width="900" height="900"/>
    </svg>`;
  }

  function badge(i, x, y, solid) {
    const ink = tones[i];
    return `<g transform="translate(${x} ${y})">
      <rect x="-10" y="-10" width="20" height="20" rx="5" fill="${solid ? ink : '#fff9e9'}" stroke="${solid ? '#fff9e9' : ink}" stroke-width="1.3"/>
      <text x="0" y="6" text-anchor="middle" fill="${solid ? '#fff9e9' : ink}" font-family="Georgia,serif" font-size="17" font-weight="bold">${marks[i]}</text>
    </g>`;
  }

  function courier(i, marked = true) {
    return `<svg viewBox="0 0 80 80" aria-hidden="true" focusable="false">
      <ellipse cx="40" cy="72" rx="19" ry="3" fill="#655a42" opacity=".13"/>
      <g class="bunny-body">${sprite(0, i, 2, 1, 75)}</g>
      ${marked ? badge(i, 65, 65, true) : ''}
    </svg>`;
  }

  function mailbox(i) {
    return `<g class="mailbox" data-mailbox="${i}">
      <rect class="mailbox-mat" x="3.5" y="3.5" width="73" height="73" rx="7" fill="${washes[i]}" fill-opacity=".46" stroke="${tones[i]}" stroke-width="1" stroke-dasharray="4 3"/>
      <ellipse cx="42" cy="70" rx="17" ry="3" fill="${tones[i]}" opacity=".14"/>
      ${sprite(1, i, 8, 7, 65)}
      ${badge(i, 15, 16, false)}
    </g>`;
  }

  function planter(i) {
    return `<ellipse cx="40" cy="67" rx="20" ry="3.5" fill="#746b4e" opacity=".15"/>
      ${sprite(2, i % 3, 8, 6, 65)}`;
  }

  function map(level) {
    const n = level.n;
    const tiles = [];
    for (let row = 0; row < n; row++) {
      for (let col = 0; col < n; col++) {
        const variation = (row * 7 + col * 3) % 5;
        const seam = variation % 3;
        const paving = `<path d="M2 ${1 + seam} Q39 1 78 2 Q79 21 78.5 44 L78.5 78 Q50 79.5 2 78.5 Q.5 49 2 ${1 + seam}Z"
          fill="var(--tile-${variation % 3})" stroke="#bdb59c" stroke-opacity=".63" stroke-width=".9"/>`;
        const pencil = variation === 1 ? '<path d="M7 67l7-2m-6 5 4-1M62 7l7 1" fill="none" stroke="#afa189" stroke-width=".8" opacity=".55"/>' : '';
        tiles.push(`<g transform="translate(${col * 80} ${row * 80})">${paving}${pencil}</g>`);
      }
    }
    function place(position, drawing) {
      return `<g transform="translate(${position % n * 80} ${Math.floor(position / n) * 80})">${drawing}</g>`;
    }
    return `<rect width="${n * 80}" height="${n * 80}" fill="var(--joints)"/>` +
      tiles.join('') + level.goals.map((p, i) => place(p, mailbox(i))).join('') +
      level.walls.map((p, i) => place(p, planter(i))).join('');
  }

  window.GlidePostArt = { courier, map, marks };
})();
