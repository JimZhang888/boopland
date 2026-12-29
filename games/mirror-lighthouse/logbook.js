// The original ten charts had no persistent puzzle state. Keep their indices
// and leave the shared history and language keys entirely to i18n.js.
const LightLog = (() => {
  const key = 'boopland:mirror-lighthouse:1';
  const {maps,trace,daily,shortest,remaining} = MirrorOptics;
  const today = () => {
    const d = new Date();
    return [d.getFullYear(), String(d.getMonth()+1).padStart(2,'0'), String(d.getDate()).padStart(2,'0')].join('-');
  };
  const validId = id => Number.isInteger(id) && id >= 0 && id < maps.length;
  const fresh = () => ({turns:'', assisted:false, best:'', clean:'', routes:[]});
  let current = 0, last = 0, date = today(), tide = daily(date), writable = true;
  const slots = maps.map(fresh);
  function replay(map, turns, win) {
    if (typeof turns !== 'string' || !turns.length || turns.length > 16384 || /[^0-9]/.test(turns)) return '';
    let mask = map.start;
    for (let i = 0; i < turns.length; i++) {
      if (+turns[i] >= map.optics.length || trace(map,mask).complete) return '';
      mask ^= 1 << Number(turns[i]);
    }
    return win && !trace(map,mask).complete ? '' : turns;
  }
  function restore(map, data) {
    if (!data || typeof data.assisted !== 'boolean') return fresh();
    const turns = replay(map,data.turns,false);
    const clean = replay(map,data.clean,true);
    const best = replay(map,data.best,true);
    // Different orders of identical turns count as the same route.
    const routes = [];
    if (clean && clean.length === remaining(map,map.start)) {
      const valid = shortest(map);
      const candidates = Array.isArray(data.routes) ? data.routes.slice(0,valid.length) : [];
      candidates.push([...clean].reduce((m,c)=>m ^ (1 << Number(c)),map.start));
      for (const mask of candidates) if (valid.includes(mask) && !routes.includes(mask)) routes.push(mask);
    }
    return {turns, routes, assisted:data.assisted, best:clean && (!best || clean.length < best.length) ? clean : best, clean};
  }
  slots[maps.length] = fresh();
  try {
    const raw = (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key);
    const data = raw?.length < 3000000 ? JSON.parse(raw) : null;
    if (Array.isArray(data?.slots)) {
      maps.forEach((map,i) => { slots[i] = restore(map,data.slots[i]); });
      last = validId(data.last) ? data.last : 0;
      current = validId(data.current) ? data.current : last;
      if (date === data.date) {
        slots[maps.length] = restore(tide,data.slots[maps.length]);
        if (data.current === maps.length) current = maps.length;
      }
    }
  } catch (error) { writable = error instanceof SyntaxError; }
  function latestDaily() {
    try {
      const data=JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key));
      return data?.date===today() && Array.isArray(data.slots) ? data : null;
    } catch { return null; }
  }
  function updateDay() {
    date=today();
    tide=daily(date);
    slots[maps.length]=restore(tide,latestDaily()?.slots[maps.length]);
  }
  function save() {
    if(date!==today()){
      if(current!==maps.length)updateDay();
      else if(latestDaily())return;
    }
    try {
      (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(key, JSON.stringify({current,last,slots,date}));
      writable = true;
    } catch { writable = false; }
  }
  function select(i) {
    if (i === maps.length && date !== today()) updateDay();
    if (validId(i)) last = i;
    current = i;
    save();
  }
  function record(win) {
    const s = slots[current];
    if (win) {
      if (!s.best || s.turns.length < s.best.length) s.best = s.turns;
      if (!s.assisted && (!s.clean || s.turns.length < s.clean.length)) s.clean = s.turns;
    }
    save();
  }
  return {today, select, record, slots, get current(){return current;}, get last(){return last;},
    get date(){return date;}, get tide(){return tide;}, get writable(){return writable;}};
})();
