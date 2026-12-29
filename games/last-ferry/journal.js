'use strict';

const FerryJournal = (() => {
  const P = FerryPuzzles;
  const legacy = 'boopland-last-ferry-best-v1';
  const key = 'boopland-last-ferry-book-v2';
  const today = () => {
    const d = new Date();
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  };
  let available = true;
  function read(k) {
    try {
      const v=JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(k));
      return v && typeof v==='object' && !Array.isArray(v) ? v : {};
    } catch(e) {
      if (!(e instanceof SyntaxError)) available=false;
      return {};
    }
  }

  const classic = read(legacy);
  const saved = read(key);
  const pages = new Map(), loadedDay=today();
  const dateKey = id => typeof id === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(id);
  const valid = id => Number.isInteger(id) && !!P.levels[id] || dateKey(id);
  let current = valid(saved.current) && (!dateKey(saved.current) || saved.current===today()) ? saved.current : 0;

  function page(id) {
    if (pages.has(id)) return pages.get(id);
    const l = dateKey(id) ? P.daily(id) : P.levels[id];
    const route = P.shortest(l);
    const par = route.length;
    const minimum = P.replay(l,route).spent;
    const raw = (dateKey(id) ? read(key) : saved).pages?.[id] || {};
    const p = {id,l,par,minimum,best:0,oil:0,helped:raw.helped===true};
    const old = id<6 && classic[id];
    // Classic crossings are reversible, so any odd length >= par is possible.
    if (Number.isSafeInteger(old) && old>=par && old%2===1) p.best=old;
    function decode(moves) {
      if (!Array.isArray(moves) || moves.length>10000) return null;
      return P.replay(l,moves);
    }
    const best = decode(raw.best);
    if (best?.east===l.all && (!p.best || best.turn<=p.best)) {
      p.best=best.turn;
      p.oil=best.spent;
      p.moves=raw.best;
    }
    const active = decode(raw.moves);
    if (active && active.east!==l.all) {
      if (Number.isInteger(raw.selected) && raw.selected>=0 && (raw.selected & P.dock(l,active))===raw.selected) {
        active.selected=raw.selected;
      }
      active.assisted=raw.assisted===true;
      p.s=active;
    } else p.s=P.newGame();
    pages.set(id,p);
    return p;
  }

  function save(id) {
    current=id;
    const data = {current,pages:{}}, records={};
    for (const [k,p] of pages) {
      if (dateKey(k) && k!==today() && k!==id) continue;
      if (k<6 && p.best) records[k]=p.best;
      const active=p.s.east!==p.l.all;
      data.pages[k]={
        moves:active ? p.s.history.map(h=>h.selected) : [],
        assisted:active && !!p.s.assisted, selected:active ? p.s.selected : 0,
        helped:p.helped, best:p.moves
      };
    }
    try {
      const day=today();
      if(day!==loadedDay && !data.pages[day]){
        const peer=read(key);
        if(peer.pages?.[day]){
          data.pages[day]=peer.pages[day];
          if(dateKey(id) && peer.current===day)data.current=day;
        }
      }
      (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(key,JSON.stringify(data));
      if (Object.keys(records).length) (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(legacy,JSON.stringify(records));
      available=true;
    } catch { available=false; }
  }

  function finish(p) {
    const s=p.s;
    if (s.assisted) p.helped=true;
    else if (!p.best || p.best>s.turn || (p.best===s.turn && (!p.moves || s.spent<p.oil))) {
      p.best=s.turn;
      p.moves=s.history.map(h=>h.selected);
      p.oil=s.spent;
    }
  }

  const main = P.levels.map((_,i)=>page(i));
  if (saved.pages?.[today()]) page(today());
  return {today,page,main,save,finish,get current(){return current;},get available(){return available;}};
})();
