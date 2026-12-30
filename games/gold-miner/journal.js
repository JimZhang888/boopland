// Only primitive progress goes into the journal. Ore geometry, prices and
// motion are always rebuilt from the level definition, never trusted to disk.
(function (root) {
  'use strict';
  if (typeof module === 'undefined' && !root.GoldMiner) return;
  const { Game, ROUTE, ORES, pouch, position, LIMIT, REST } = typeof module !== 'undefined' ? require('./engine.js') : root.GoldMiner;
  const key = 'boopland-gold-miner-journal-1';
  const inRange = (n, max, min = 0) => Number.isFinite(n) && n >= min && n <= max;
  const integer = (n, max, min) => Number.isInteger(n) && inRange(n, max, min);
  const validPouch = p => p && integer(p.total, 200000) && integer(p.wallet, p.total) &&
    integer(p.bombs, 9) && integer(p.power, 3) && typeof p.extraTime === 'boolean' && ['', 'time','lens','power'].includes(p.tool);
  function snapshot(game) {
    return {
      ...pouch(game), level:game.level, seed:game.seed, phase:game.phase, reason:game.reason,
      remaining:game.remaining, elapsed:game.elapsed, checkpoint:game.checkpoint,
      shots:game.shots, hook:{ ...game.hook, cargo:game.hook.cargo?.id ?? -1 }
    };
  }
  function restore(data, mode) {
    if (!validPouch(data) || !validPouch(data.checkpoint) || !integer(data.seed, 0xffffffff) ||
        !integer(data.level, mode === 'classic' ? 5 : 23) || !['playing','lost','shop'].includes(data.phase) ||
        !['','time','empty'].includes(data.reason) || !inRange(data.elapsed, 130) || !inRange(data.remaining, 130)) return null;
    const { level, seed, checkpoint, hook:h, shots, phase, elapsed, remaining, reason } = data;
    const game = new Game(seed, mode, level);
    if (![game.config.seconds, game.config.seconds + 10].includes(checkpoint.seconds) ||
        !h || !['swing','extend','retract'].includes(h.mode) || !inRange(h.angle,LIMIT,-LIMIT) ||
        ![-1,1].includes(h.direction) || !inRange(h.length,730,REST) || !integer(h.cargo,game.items.length-1,-1) ||
        ![-1,0,1].includes(h.boost) || !Array.isArray(shots) || shots.length > 180 ||
        (h.mode !== 'swing' && !shots.length) || (h.mode === 'swing' && h.length !== REST) ||
        (h.cargo !== -1 && (h.mode !== 'retract' || !inRange(h.span,700,1) || h.length - REST > h.span + .001 ||
          shots.at(-1)?.id !== h.cargo || shots.at(-1)?.drop || shots.at(-1)?.value))) return null;
    let score = 0, seconds = checkpoint.seconds, prev = null, spent = 0;
    for (const s of shots) {
      if (!s || !inRange(s.at, elapsed, prev?.at || 0) || !inRange(s.angle,LIMIT,-LIMIT) ||
          (s.span !== undefined && !inRange(s.span,700,1)) || !integer(s.id,game.items.length - 1,-1) || !integer(s.value,700) || ![-1,0,1].includes(s.boost) ||
          (s.duration !== undefined && !inRange(s.duration,elapsed + .001))) return null;
      if (s.slip!==undefined && (s.slip!==true || mode==='classic' || s.boost)) return null;
      if (s.skipped!==undefined && (!s.slip || !integer(s.skipped,game.items.length-1) ||
          game.items[s.skipped].taken || s.skipped===s.id || !inRange(s.passAt,elapsed,s.at))) return null;
      if (s.slip && s.id!==-1 && s.skipped===undefined) return null;
      const item = game.items[s.id];
      const bonus = item?.kind === 'violet' && prev?.value && game.items[prev.id].kind === 'violet' ? 300 : 0;
      if (item?.taken || (s.value && (s.drop || s.value !== item?.value + bonus || s.bonus !== bonus))) return null;
      if (item) item.taken = true;
      if (s.drop) spent++;
      if (s.value && item.kind === 'amber') seconds += 4;
      score += s.value; prev = s;
    }
    if (Math.abs(seconds - elapsed - remaining) > .01 || score + checkpoint.total !== data.total ||
        spent > checkpoint.bombs || data.wallet > checkpoint.wallet + score ||
        (phase === 'shop') !== (score >= game.target) || (phase === 'shop' && level === game.levels.length - 1) ||
        (phase === 'playing' && (!remaining || (!game.items.some(i => !i.taken) && h.cargo === -1))) ||
        (phase !== 'shop' && (data.wallet !== checkpoint.wallet + score || data.bombs !== checkpoint.bombs - spent ||
          data.power !== checkpoint.power || data.tool !== checkpoint.tool))) return null;
    for (const item of game.items) if (item.motion) Object.assign(item, position(item, elapsed));
    return Object.assign(game, pouch(data), { phase, reason, elapsed, remaining, score, shots, checkpoint:{ ...pouch(checkpoint), seconds:checkpoint.seconds },
      hook:{ ...h, cargo:game.items[h.cargo] || null }, paused:phase === 'playing' });
  }
  function journal(raw) {
    const data = { classic:null, route:null, stars:ROUTE.map(() => 0), album:{}, best:0 };
    try {
      const source = JSON.parse(raw);
      if (!source || typeof source !== 'object') return data;
      for (const kind of Object.keys(ORES)) {
        const n = source.album?.[kind];
        if (integer(n, 999999, 1)) data.album[kind] = n;
      }
      if (integer(source.best, 200000)) data.best = source.best;
      data.stars = data.stars.map((_, i) => integer(source.stars?.[i], 3) ? source.stars[i] : 0);
      for (const mode of ['route','classic']) {
        const game = restore(source[mode], mode);
        if (game) data[mode] = snapshot(game);
      }
    } catch { /* Fresh page on unreadable storage. */ }
    return data;
  }
  const api = { key, journal, snapshot, restore };
  if (typeof module !== 'undefined') module.exports = api;
  else root.MinerJournal = api;
})(typeof window !== 'undefined' ? window : globalThis);
