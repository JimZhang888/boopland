/* Each row is a piece of track. 0 is the engine, consecutive digits end at
   the flag. * passenger, @ station, # rock, = crossing, arrows force exit. */
(function (root) {
  'use strict';
  const arrows = '^>v<';
  const cell = String.fromCharCode;
  const at = (s, i = 0) => s.charCodeAt(i);

  function read(plan) {
    const [par, spare, ...rows] = plan;
    const w = rows[0].length, h = rows.length, layout = rows.join('');
    const exits = [], riders = [], train = [];
    let count = 0;
    for (let i = 0; i < layout.length; i++) {
      const tile = layout[i], forced = arrows.indexOf(tile);
      if (/\d/.test(tile)) train[+tile] = cell(i);
      riders[i] = tile === '*' ? 1 << count++ : 0;
      exits[i] = [i-w, i+1, i+w, i-1].map((n, d) =>
        (forced < 0 || d === forced) && layout[n] && layout[n] !== '#' &&
        Math.abs(n % w - i % w) <= 1 ? n : -1);
    }
    return {par, limit:par+spare, w, h, layout, riders, count, exits,
      depot:layout.indexOf('@'), start:{body:train.join(''), left:(1<<count)-1}};
  }

  function won(b, s) {
    return !s.left && at(s.body) === b.depot;
  }

  function step(b, s, dir) {
    const to = b.exits[at(s.body)][dir];
    if (to < 0 || to == null || s.body.includes(cell(to)) ||
        (s.left && b.layout[to] === '=')) return null;
    const bit = b.riders[to] & s.left;
    // Boarding leaves all old cars in place. The old tail is the new head.
    const body = bit ? s.body.split('').reverse().join('') + cell(to)
                     : cell(to) + s.body.slice(0,-1);
    return {body, left:s.left ^ bit};
  }

  // Unit-cost search. Heading is determined by the ordered body, not by the
  // last key. Two visits with the same engine square need not be equivalent.
  function route(b, start, limit = Infinity) {
    if (won(b,start)) return '';
    const queue = [start], paths = [''];
    const seen = new Set([start.body + cell(start.left)]);
    for (let i = 0; i < queue.length; i++) {
      const s = queue[i], path = paths[i];
      if (path.length >= limit) break;
      for (let d = 0; d < 4; d++) {
        const next = step(b,s,d);
        if (!next) continue;
        if (won(b,next)) return path + d;
        const key = next.body + cell(next.left);
        if (seen.has(key)) continue;
        seen.add(key);
        queue.push(next);
        paths.push(path + d);
      }
    }
    return null;
  }

  root.SwitchRail = {read,step,route,at,won,arrows};
})(globalThis);