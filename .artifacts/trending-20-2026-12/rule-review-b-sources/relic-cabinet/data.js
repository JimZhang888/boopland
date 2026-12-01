(function (root, factory) {
  const data = factory();
  if (typeof module === 'object' && module.exports) module.exports = data;
  else root.RelicData = data;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const marks = ['wave', 'leaf', 'spiral', 'star', 'eye'];
  const glows = ['amber', 'blue', 'green', 'none'];
  const tones = ['bell', 'hum', 'tick', 'silence'];
  const tools = ['lens', 'scale', 'lamp', 'fork'];
  const property = { lens: 'mark', scale: 'mass', lamp: 'glow', fork: 'tone' };
  const items = Array.from({ length: 30 }, (_, id) => {
    const family = Math.floor(id / 5), v = id % 5;
    return { id, family, mark: marks[([0, 0, 1, 1, 3][v] + family) % 5],
      mass: [40, 90, 40, 160, 90][v], glow: glows[([0, 1, 2, 0, 3][v] + family) % 4],
      tone: tones[([0, 1, 2, 0, 3][v] + family) % 4] };
  });
  const targets = [0, 5, 10, 15, 20, 25, 1, 6, 11, 16, 21, 26, 2, 7, 12, 17, 22, 27, 3, 8, 13, 18, 23, 28];
  // Constraints, rather than an answer field, decide which handovers are legal.
  const cases = targets.map((id, index) => {
    const item = items[id];
    const keys = index % 3 === 0 ? ['mark', 'mass'] : index % 3 === 1 ? ['mass', 'glow'] : ['mark', 'glow'];
    const requirements = keys.map(key => ({ key, op: 'eq', value: item[key] }));
    if (index >= 4) {
      // At least one archived observation must be interpreted in each later case.
      const candidates = targets.slice(0, index).map((other, ref) => ({ other: items[other], ref }));
      let replaced = false;
      for (const req of requirements) {
        const source = candidates.slice().reverse().find(x => x.other[req.key] === item[req.key]);
        if (source) { delete req.value; req.ref = source.ref; replaced = true; break; }
      }
      if (!replaced) {
        const ref = index - 1;
        requirements.push({ key: 'mass', op: item.mass === items[targets[ref]].mass ? 'eq' : item.mass > items[targets[ref]].mass ? 'gt' : 'lt', ref });
      }
    }
    if (index >= 12) requirements.push({ key: 'tone', op: 'eq', value: item.tone });
    return { id: index, day: Math.floor(index / 4) + 1, family: item.family, requirements,
      tools: index >= 12 ? tools.slice() : tools.slice(0, 3) };
  });
  function deepFreeze(x) { Object.values(x).forEach(v => { if (v && typeof v === 'object') deepFreeze(v); }); return Object.freeze(x); }
  return deepFreeze({ marks, glows, tones, tools, property, items, cases });
});
