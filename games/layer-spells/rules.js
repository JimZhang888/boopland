// Separate layers drain from the top. Mixing changes both strength and targeting.
const rules = (() => {
  const start = ([layers, crew, pipettes, par, turns, wind, ember = false, right = null]) => ({
    layers,
    right,
    crew: crew.map(([hp, fire], i) => [hp, fire, i]),
    pipettes,
    par,
    turns,
    wind,
    ember,
    wet: false,
    steps: 0,
    end: 0,
  });
  const moves = (s) =>
    s.end
      ? []
      : s.right !== null
        ? [...(s.layers ? [0] : []), ...(s.layers && s.right ? [1] : []), ...(s.right ? [2] : [])]
        : [0, ...(s.layers.length > 1 ? [1, ...(s.pipettes ? [2] : [])] : [])];
  function spell(s, m) {
    if (s.right !== null)
      return m === 2 ? s.right[0] : m === 0 ? s.layers[0] : [s.layers[0], s.right[0]].sort().join('');
    return m === 2
      ? s.layers.at(-1)
      : s.layers
          .slice(0, 1 + m)
          .split('')
          .sort()
          .join('');
  }
  function apply(s, m) {
    let { wet, pipettes, turns, wind } = s,
      act = spell(s, m);
    let layers = m === 2 ? s.layers.slice(0, -1) : s.layers.slice(1 + m);
    let right = s.right;
    if (right !== null) {
      layers = m === 2 ? s.layers : s.layers.slice(1);
      if (m !== 0) right = right.slice(1);
    }
    let steps = s.steps + 1;
    let rain = act === '01',
      clear = act === '0' || rain || act === '00' || act === '02';
    let crew = s.crew
      .map(([hp, shield, id], i) => {
        if (clear) shield = 0;
        const damage = {
          0: 0,
          1: wet || i === 0 ? 3 : 0,
          2: i === 0 ? 5 : 0,
          '01': 1,
          '02': 2,
          12: i < 2 ? 4 : 0,
          '00': 1,
          11: wet ? 5 : i < 2 ? 3 : 0,
          22: i === 0 ? 10 : 0,
        }[act];
        return [hp - (shield ? 0 : damage), shield, id];
      })
      .filter((v) => v[0] > 0);
    if (crew.length > 1 && wind) crew.push(crew.shift());
    // In the ember trials the front enemy reignites every second turn unless doused that turn.
    if (s.ember && steps % 2 === 0 && !clear && crew.length) crew[0] = [crew[0][0], 1, crew[0][2]];
    let end = !crew.length ? 1 : (!layers && !right) || steps >= turns ? -1 : 0;
    return {
      ...s,
      crew,
      layers,
      right,
      pipettes: pipettes - Number(m === 2 && right === null),
      wet: act === '0' || act === '00',
      steps,
      end,
      act,
    };
  }
  // Compare the same two layers. A split consumes a real turn per spell:
  // wind, puddles, empty bottles and ember shields all resolve between pours.
  function recipes(s) {
    if (!moves(s).includes(1)) return [];
    const orders = s.right === null ? [[1], [0, 0]] : [[1], [0, 2], [2, 0]];
    if (s.right === null && s.layers.length === 2 && s.pipettes) orders.push([2, 0]);
    return orders.map((order) => {
      const movesUsed = [], frames = [];
      let at = s;
      for (const move of order) {
        if (!moves(at).includes(move)) break;
        at = apply(at, move);
        movesUsed.push(move);
        frames.push(at);
      }
      return { moves: movesUsed, frames, result: at };
    });
  }
  function solve(s) {
    if (s.end) return s.end === 1 ? [] : null;
    let best = null;
    for (let m of moves(s)) {
      let a = solve(apply(s, m));
      if (a && (!best || a.length + 1 < best.length)) best = [m, ...a];
    }
    return best;
  }
  const quality = (s) => {
    const solution = solve(s);
    return solution ? -s.steps - solution.length : -99;
  };
  return {
    start,
    moves,
    apply,
    spell,
    recipes,
    solve,
    quality,
    hint: (s) => solve(s)?.[0],
    stars: (s) => Math.max(1, 3 + s.par - s.steps),
  };
})();

