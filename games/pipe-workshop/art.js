(function () {
  'use strict';
  // Geometry stays aligned with the engine's N/E/S/W ports at every size.
  const ports = [[50, 0], [100, 50], [50, 100], [0, 50]];
  function pipePath(mask) {
    const sides = ports.map((p, i) => mask & (1 << i) ? i : -1).filter(i => i >= 0);
    if (sides.length === 2 && (sides[0] + 2) % 4 !== sides[1]) {
      const [a, b] = sides.map(i => ports[i]);
      const near = p => p.map(v => 50 + (v - 50) * .3);
      const [c, d] = [near(a), near(b)];
      return `M${a}L${c}Q50 50 ${d}L${b}`;
    }
    return sides.map(i => `M50 50L${ports[i]}`).join('');
  }
  const handwheel = `<g class="source-valve">
    <circle cx="51" cy="52.5" r="22" fill="#60422633" stroke="none"/>
    <circle class="valve-mount" cx="50" cy="50" r="17"/>
    <path class="valve-spokes" d="M50 50l-1-16m1 16 15-6m-15 6 10 13m-10-13-9 14m9-14-15-5"/>
    <path class="valve-rim" d="M50 31c10-.4 19 8 19 19s-8 19-19 19-19-8-19-19 8-18 19-19Z"/>
    <path class="valve-paint" d="M50 31c10-.4 19 8 19 19s-8 19-19 19-19-8-19-19 8-18 19-19Z"/>
    <path class="valve-etch" d="M33 42q4-9 14-12m4 0 3 .4m5 34q5-3 6-8M34 57l1 2"/>
    <path d="M31 54a20 20 0 0 0 26 15m-11-18-6-2m12-3 6-2" fill="none" stroke="#873a286b" stroke-width="1.6"/>
    <path class="valve-hub" d="m45 47 5-3 5 3v6l-5 3-5-3Z"/>
    <path class="valve-slot" d="m48 52 4-4"/>
  </g>`;
  const gauge = `<g class="end-gauge">
      <circle cx="51" cy="53" r="20.3" fill="#69492d35" stroke="none"/>
    <circle class="gauge-case" cx="50" cy="51" r="19.5"/>
    <circle class="gauge-bezel" cx="50" cy="49.5" r="19"/>
    <path d="M33 47q2-11 13-14m3-.4 4 .1" fill="none" stroke="#fff2b8" stroke-width="1.6" stroke-linecap="round"/>
    <circle class="gauge-face" cx="50" cy="50" r="15.2"/>
    <path d="M36 51a14 14 0 0 1 26-8Q43 32 36 51" fill="#98673638" stroke="none"/>
    <path class="gauge-scale" d="M39 54a11.7 11.7 0 1 1 22 0M38.5 50h3m-2-5 2.4 1m1.1-5 1.4 2M50 38v4m7-1-1.4 2m5 2-2.4 1m3.3 4h-3"/>
    <path class="gauge-band" d="M56.5 40.5q4.5 3 5 9"/>
    <path class="gauge-needle" d="M41 54 53 48.6"/>
    <circle class="gauge-pin" cx="50" cy="50" r="2.6"/>
    <path d="M47 59h6" stroke="#ac936e" stroke-width="1.3" stroke-linecap="round"/>
  </g>`;
  function tile(mask, source, terminal, lock, errors) {
    const path = pipePath(mask);
    const collars = ports.map((_, i) => mask & (1 << i)
      ? `<g transform="rotate(${i * 90} 50 50)"><path class="pipe-collar" d="m38 9 3-2 18 .3 3 2v7l-3 2H41l-3-2Z"/><path d="M39 10h22M42 10.5v5" stroke="#fff3bf" opacity=".68" stroke-width="2.2"/><path d="M40 16h20m-2-5v5" stroke="#72462d" opacity=".32" stroke-width="2.5"/><path class="collar-etch" d="m42 9 .3 7M58 9v7m-14-6.5 11 .2m-12 10 14 .2"/></g>` : '').join('');
    const center = source ? handwheel : terminal ? gauge
      : (mask === 5 || mask === 10) ? ''
      : '<path class="joint-etch" d="m46 46 2-2m3 2 2-2"/>';
    const badge = lock ? '<g class="lock-marker"><rect class="lock-paper" x="75" y="4" width="21" height="23" rx="4"/><path class="lock-badge" d="M80 13V9a5 5 0 0 1 10 0v4m-11 0h12v10h-12z"/><path class="lock-key" d="M85 17v3"/></g>' : '';
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><g class="pipe-assembly"><path class="pipe-shadow" d="${path}"/><path class="pipe-outline" d="${path}"/><path class="pipe-body" d="${path}"/><path class="pipe-wash" d="${path}"/><path class="pipe-core" d="${path}"/><path class="pipe-grain" d="${path}"/><path class="water-trace" d="${path}"/>${collars}${center}</g>${badge}${errors}</svg>`;
  }
  window.PipeWorkshopArt = { tile };
})();
