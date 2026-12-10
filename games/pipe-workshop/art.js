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
  function tile(mask, source, terminal, lock, errors) {
    const path = pipePath(mask);
    const collars = ports.map((_, i) => mask & (1 << i)
      ? `<g transform="rotate(${i * 90} 50 50)"><path class="pipe-collar" d="M39.5 9.5h21v7h-21z"/><path class="collar-etch" d="M42 11v4m16-4v4M42 7h16"/></g>` : '').join('');
    const center = source
      ? '<g class="source-valve"><circle class="source-halo" cx="50" cy="50" r="23"/><circle class="source" cx="50" cy="50" r="15"/><circle class="valve-ring" cx="50" cy="50" r="11"/><path class="valve-spokes" d="M50 39v22M39 50h22"/><circle class="source-core" cx="50" cy="50" r="4"/><path class="valve-etch" d="M38 42a15 15 0 0 1 18-6"/></g>'
      : terminal ? '<circle class="terminal-rim" cx="50" cy="50" r="11.5"/><circle class="terminal" cx="50" cy="50" r="7.5"/><path class="terminal-glint" d="M46 48q1-3 4-3"/>'
      : (mask === 5 || mask === 10) ? ''
      : '<path class="joint-etch" d="m46 46 2-2m3 2 2-2"/>';
    const badge = lock ? '<g class="lock-marker"><rect class="lock-paper" x="75" y="4" width="21" height="23" rx="4"/><path class="lock-badge" d="M80 13V9a5 5 0 0 1 10 0v4m-11 0h12v10h-12z"/><path class="lock-key" d="M85 17v3"/></g>' : '';
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><g class="pipe-assembly"><path class="pipe-shadow" d="${path}"/><path class="pipe-outline" d="${path}"/><path class="pipe-body" d="${path}"/><path class="pipe-core" d="${path}"/><path class="pipe-grain" d="${path}"/><path class="water-trace" d="${path}"/>${collars}${center}</g>${badge}${errors}</svg>`;
  }
  window.PipeWorkshopArt = { tile };
})();
