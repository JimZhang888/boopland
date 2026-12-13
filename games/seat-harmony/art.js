(function (root) {
  'use strict';
  const side = 144;

  function portrait(i, noisy = false, scented = false, faceLeft = false) {
    const x = (i % 4) * side, y = Math.floor(i / 4) * side;
    return `<svg class="guest-portrait" viewBox="0 0 ${side} ${side}" aria-hidden="true" focusable="false">
      <g transform="${faceLeft ? 'translate(144 0) scale(-1 1)' : ''}">
      <svg width="${side}" height="${side}" viewBox="${x} ${y} ${side} ${side}" overflow="hidden">
        <image href="./assets/guest-portraits.webp" width="${4 * side}" height="${2 * side}"/>
      </svg></g>
      <g fill="none" stroke="#5c6d55" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" transform="scale(2)">
        ${noisy ? '<circle cx="63" cy="51" r="8" fill="#fbf3d9"/><path d="M62 53v-7l5 2m-5 5q-5-2-5 1 2 3 5-1Z" fill="#708064"/>' : ''}
        ${scented ? '<path d="M54 54q0-8 8-8t8 8-8 8-8-8Z" fill="#fbf3d9"/><path d="m59 59 6-10m-5 7-2-4m4 3 5-1"/><circle cx="65" cy="49" r="2" fill="#c88e7e" stroke="#9d6c5d"/>' : ''}
      </g>
    </svg>`;
  }

  const icons = {
    back: '<path d="M10 5 3 12l7 7M4 12q9-.5 17 0"/>',
    close: '<path d="m5 5 14 14M19 5 5 19"/>',
    journey: '<path fill="#e9ecd8" d="m2 5 7-2 6 2 7-2-.5 16-6.5 2-6-2-7 2z"/><path d="m9 3-.4 16M15 5v16"/><path stroke="#a56e45" stroke-dasharray="1 3" d="M5 15q4-9 8-4t6-4"/>',
    help: '<path d="M22 12c0 13-20 13.6-20 .2C2-1 21.8-1.4 22 12Z"/><path d="M9 9a3 3 0 1 1 5 2.4q-2 1.2-2 2.7M12 17v.3"/>',
    undo: '<path d="M8 4 2 10l6 5.5M3 10h12c8 0 8 10 0 10h-4"/>',
    restart: '<path d="M20.5 10A8.6 8.6 0 1 0 19 17M21 4v6l-6-1"/>',
    hint: '<path fill="#fbe0a2" stroke="#fff6db" d="M9 15.5C9 13 5 12.5 5 8a7 6.5 0 0 1 14 0c0 4.5-4 5-4 7.5Z"/><path d="M9 18.5h6m-5 3h4"/><path stroke="#a17743" d="m9.5 9 2.5 2 2.5-2M12 11v4"/>',
    heart: '<path fill="#df8c72" stroke="#9a5d4b" d="M12 21C9 18 1.8 14 2 8q1-9 10-2 8-7 10 1c1 6-6 11-10 14Z"/><path stroke="#ffdbb9" d="M5.5 9q0-2 2-2"/>',
    steps: '<g fill="#a2ad80" stroke="#667253" transform="rotate(18 12 12)"><path d="M5 15C-1 4 10 2 10 10l-.2 5Zm.2 3H10q-2 7-4.8 0ZM14 11C10 0 22-3 20 6l-1.4 5Zm0 3h4.3q-3 7-4.3 0Z"/></g>',
    window: '<g stroke="#396966" stroke-width="1.8"><path fill="#addddf" d="M4 20V8Q4 2 10 2h4q6 0 6 6v12Z"/><path fill="#fffdf2" d="M2 20h20v2H2z"/><path stroke="#fffdf2" stroke-width="2.2" d="m8 10 4-4m0 7 4-4"/></g>',
    aisle: '<g stroke="#8e5b32" stroke-width="2.2"><path fill="#f6ce8d" d="M2.5 21 7 3h10l4.5 18"/><path stroke-dasharray="3 4" d="M12 5v16"/></g>',
    scene0: '<path fill="#b4caa3" d="M3.5 18V8C3 4 5 3 12 3s9 1 9 5v10q-8 3-17.5 0Z"/><path fill="#fffbeb" d="M6 7h12v5H6z"/><path d="M12 7v5M8 19l-2 3m10-3 2 3M7 15.5h1m8 0h1M9 1h6"/>',
    scene1: '<path fill="#f7c6a5" d="M3 9h14q0 10-7 10T3 9Z"/><path d="M17 10q10-2 1 5h-2M2 20q8 2 17 0M8 6Q6 4 9 2m4 4q-2-2 0-4"/>',
    scene2: '<path fill="#add9da" d="m2 12 10-3 10 3-4 7H6Z"/><path d="M6 10V5h12v5m-8-5V2h4v3m-2 5v6M2 21q3-2 5 0t5 0 5 0 5 0"/>',
    scene3: '<path fill="#ffda8f" d="M14 2C6 12 13 17 22 15 14 29-1 19 4 8 6 4 10 2 14 2Z"/><path d="M19 3v6m-3-3h6"/>'
  };
  function icon(key) {
    return '<svg class="icon icon-' + key + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[key] + '</svg>';
  }

  function position(level, seat) {
    if (level.scene === 2) return { x: 20 + seat.x * 30, y: (seat.y + .5) * 100 / 3 };
    const step = level.scene === 3 ? 24 : 19;
    return { x: 50 + (seat.x - (level.scene === 3 ? 1.5 : 2)) * step, y: 22 + seat.y * 56 };
  }

  // Each strip of the painted atlas has a narrow bleed at its upper and lower edges.
  function table(letter) {
    return '<div class="table"><svg viewBox="0 0 240 32" preserveAspectRatio="none">' +
      '<path fill="#e6c393" stroke="#97704d" d="M3 5Q120 0 237 5l-1 21q-76 6-232 1Z"/>' +
      '<path fill="#f5dab0" stroke="#b7895e" d="M3 5Q120 0 237 5l-1 17q-76 6-232 1Z"/>' +
      '<path fill="none" stroke="#cb9f69" opacity=".7" stroke-linecap="round" d="M11 11q15 2 37 0t28 1M61 17l26-1m67-6 27 1m-19 5q21 2 32-1t26 0M21 18l18-1"/>' +
      '</svg><span>' + letter + '</span></div>';
  }

  function scenery(scene) {
    const middle = scene === 2
      ? '<svg class="buoy" viewBox="0 0 60 60"><circle cx="30" cy="30" r="26" fill="none" stroke="#9a815e" stroke-width="2"/><g fill="none" stroke-width="12" transform="rotate(23 30 30)"><circle cx="30" cy="30" r="17" stroke="#fff8e0"/><circle cx="30" cy="30" r="17" stroke="#d78058" stroke-dasharray="13.35 13.35"/></g></svg>'
      : table('A') + table('B');
    return '<div class="floor">' + middle + '</div>';
  }

  root.SeatHarmonyArt = { portrait, position, scenery, icon };
})(typeof globalThis !== 'undefined' ? globalThis : this);
