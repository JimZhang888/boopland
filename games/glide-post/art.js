(function () {
  'use strict';

  const marks = ['A', 'B', 'C'];
  const tones = ['#854d3c', '#3f6772', '#805f29'];
  const washes = ['#f8d9c7', '#d7e9e7', '#f9e6b6'];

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
      <circle r="11" fill="${solid ? ink : '#fff9e9'}" stroke="${solid ? '#fff9e9' : ink}" stroke-width="1.4"/>
      <text x="0" y="6" text-anchor="middle" fill="${solid ? '#fff9e9' : ink}" font-family="Georgia,serif" font-size="17" font-weight="bold">${marks[i]}</text>
    </g>`;
  }

  function courier(i, marked = true) {
    return `<svg viewBox="0 0 80 80" aria-hidden="true" focusable="false">
      ${marked ? '<circle class="selection" cx="40" cy="40" r="37"/>' : ''}
      <ellipse cx="40" cy="72" rx="19" ry="3" fill="#655a42" opacity=".13"/>
      <g class="bunny-body">${sprite(0, i, 2, 1, 75)}</g>
      ${marked ? badge(i, 65, 65, true) : ''}
    </svg>`;
  }

  function mailbox(i) {
    return `<g class="mailbox" data-mailbox="${i}">
      <circle class="mailbox-mat" cx="40" cy="40" r="35" fill="${washes[i]}" stroke="${tones[i]}" stroke-opacity=".7"/>
      <circle cx="40" cy="40" r="31.8" fill="none" stroke="${tones[i]}" stroke-opacity=".55" stroke-dasharray="3 2"/>
      <g class="postbox">
        <ellipse cx="42" cy="67" rx="17" ry="3" fill="${tones[i]}" opacity=".14"/>
        ${sprite(1, i, 7, 6, 66)}
      </g>
      ${badge(i, 14, 14, false)}
    </g>`;
  }

  function planter(i) {
    return `<g transform="translate(0 1)">
      <path d="M8 62q-3-6 8-7 0-6 14-5 13-4 23 1 12-2 14 6 11 3 2 9-2 5-17 5-14 6-29 0-20-2-15-9Z" fill="#cbd4a1" stroke="#a4ad7a" stroke-width=".7"/>
      <path d="M13 62l-2-3m6 3 1-5m44 4 3-3m-6 9 2-2M21 68l-3-1" stroke="#86905e" fill="none" stroke-linecap="round"/>
      <ellipse cx="40" cy="65" rx="20" ry="4" fill="#736540" opacity=".24"/>
      ${sprite(2, i % 3, 5, 0, 70)}
    </g>`;
  }

  // Small variations in the corners and the glaze keep the paving still on redraw.
  function stone(p) {
    const a = 5 + p % 5, b = 6 + (p * 3) % 4;
    const detail = [
      'M9 57l5-1m-3 4 7-1M57 9h3',
      'M60 65l7-1m-3 4 5-1M22 12l5-.5',
      '', 'M10 17l7-1m-5 4 2-.5', '', ''
    ][p % 6];
    return `<path d="M${a} .6 Q42 0 73 .7 Q79 .8 79.4 ${b} L79 72 Q79 79 72 79.4 L${b} 79 Q.5 79 .6 72 Q0 43 .6 ${a} Q.6 1 ${a} .6Z"
        fill="var(--tile-${p % 3})" stroke="#95876c" stroke-opacity=".38" stroke-width=".65"/>
      <path d="M2 59Q1 73 9 74.5T70 75Q78 75 79 66L79 72Q79 79 72 79L9 78.9Q1 79 1 72Z" fill="#a48a61" opacity=".15"/>
      <path d="M2.6 27L2.8 9Q3 3 9 2.8L${48 + p % 22} 2.6" fill="none" stroke="#fffdf4" stroke-width="2.4" opacity=".88"/>
      ${detail ? `<path d="${detail}" stroke="#b19870" stroke-width="1" opacity=".38"/>` : ''}`;
  }

  function map(level) {
    const { n } = level;
    function place(position, drawing) {
      return `<g transform="translate(${position % n * 80} ${Math.floor(position / n) * 80})">${drawing}</g>`;
    }
    const stones = [], shoots = [];
    for (let p = 0; p < n * n; p++) {
      const row = Math.floor(p / n), col = p % n;
      const seed = (p * 37 + row * 17 + col * col * 7) % 97;
      stones.push(place(p, stone(seed)));
      if (row && col && (p * 7 + row * row + col) % 5 === 0) {
        shoots.push(place(p, `<g transform="rotate(${seed % 65 - 30})" stroke="#899360" stroke-width=".7">
          <path d="M0 1Q-8 2-9-5Q-3-6 0 1Q1-7 6-8Q8-2 0 1Z" fill="#bdc68a"/>
          <path d="M-1 2q2 4 6 2" fill="none"/>
        </g>`));
      }
    }
    return `<g stroke-linecap="round">${stones.join('')}${shoots.join('')}</g>
      <g id="route"></g>` + level.goals.map((p, i) => place(p, mailbox(i))).join('') +
      level.walls.map((p, i) => place(p, planter(i))).join('');
  }

  window.GlidePostArt = { courier, map, marks };
})();
