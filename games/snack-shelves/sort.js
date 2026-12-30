// Each string is a shelf, front row first. A digit seals it for that many packs.
const Sort = (() => {
  function start(layout) {
    const shelves = layout.split(' ').map(s => {
      const lock = parseInt(s, 10) || 0;
      return { lock, rows: s.slice(lock ? 1 : 0).split('/') };
    });
    const total = layout.replace(/[^A-Z]/g, '').length / 3;
    return { shelves, total, packed: 0 };
  }

  const at = (state, pos) => {
    const shelf = state.shelves[Math.floor(pos / 3)];
    return shelf && shelf.lock <= state.packed ? shelf.rows[0][pos % 3] : undefined;
  };
  function move(state, from, to) {
    const a = Math.floor(from / 3), b = Math.floor(to / 3);
    const item = at(state, from);
    if (a === b || !item || item === '.' || at(state, to) !== '.') return;
    const shelves = state.shelves.slice();
    let packed = state.packed;
    function replace(i, x, value) {
      const {lock, rows} = shelves[i];
      let row = rows[0].slice(0, x) + value + rows[0].slice(x + 1);
      if (value !== '.' && row === value.repeat(3)) {
        packed++;
        row = '...';
      }
      const reveal = rows.length > 1 && /^\.+$/.test(row);
      shelves[i] = {lock, rows: reveal ? rows.slice(1) : [row, ...rows.slice(1)]};
    }
    replace(a, from % 3, '.');
    replace(b, to % 3, item);
    return { shelves, total: state.total, packed };
  }

  // Trade on a full shelf only when it closes the set immediately.
  // Settle both fronts before checking locks; the second pack can open a seal.
  function exchange(state,from,to){
    if(!Number.isSafeInteger(from)||!Number.isSafeInteger(to))return;
    const a=Math.floor(from/3),b=Math.floor(to/3);
    const send=at(state,from),take=at(state,to);
    if(a===b||!send||!take||send==='.'||take==='.'||send===take)return;
    const dest=state.shelves[b].rows[0];
    if(dest.replace(take,'')!==send.repeat(2))return;
    const shelves=state.shelves.slice();
    let packed=state.packed;
    for(const [i,pos,item] of [[a,from,take],[b,to,send]]){
      const {lock,rows}=shelves[i];
      const front=[...rows[0]];front[pos%3]=item;
      const complete=front.join('')===item.repeat(3);
      if(complete)packed++;
      shelves[i]={lock,rows:complete?rows.length>1?rows.slice(1):['...']:[front.join(''),...rows.slice(1)]};
    }
    return {shelves,total:state.total,packed};
  }
  function options(state) {
    let spaces = 0;
    const counts = {}, dest = [], src = [];
    state.shelves.forEach(({rows, lock}, i) => {
      if (lock > state.packed) return;
      const row = rows[0], hole = row.indexOf('.');
      const goods = row.replaceAll('.', '');
      spaces += row.length - goods.length;
      if (hole >= 0) dest.push({row, to: 3*i + hole, i, goods, back: rows[1]});
      for (const c of goods) counts[c] = (counts[c] || 0) + 1;
      for (const c of new Set(goods)) {
        src.push({c, from: 3*i + row.indexOf(c), i, goods, back: rows[1]});
      }
    });
    const choices = [];
    for (const a of src) {
      for (const b of dest) {
        if (a.i === b.i) continue;
        const match = b.goods.split(a.c).length - 1;
        const pack = match === 2;
        const reveal = a.back && a.goods.length === 1;
        if (!pack && !reveal && a.goods === a.c && !b.goods && b.row.length === 3) continue;
        const spare = spaces + (pack ? 3 : 0) - (reveal ? a.back.replaceAll('.', '').length : 0);
        if (!spare && !pack) continue;
        const rest = a.goods.replace(a.c, '');
        let priority = pack ? 1000 : match ? (counts[a.c] === 3 ? 145 : 65) : 0;
        if (reveal) {
          priority += 35 - Math.max(0,2 - spare)*32;
          for (const c of a.back) if (counts[c] === 2) priority += 17;
        }
        if (rest.includes(a.c)) priority -= 95;
        if (rest.length === 2 && rest[0] === rest[1]) priority += counts[rest[0]] === 3 ? 120 : 28;
        if (a.back) priority += 12;
        if (!match && b.back) priority -= 15;
        if (b.goods.length && !match) priority -= 22;
        if (b.row.length === 1) priority -= 5;
        if (counts[a.c] === 3 && !match) priority -= 14;
        choices.push({from:a.from, to:b.to, priority});
      }
    }
    return choices.sort((a,b) => b.priority - a.priority);
  }

  // Equivalent slot orders and interchangeable cabinets share a visited key.
  function key(state) {
    return state.shelves.map(({rows,lock}) =>
      Math.max(0, lock-state.packed) + [...rows[0]].sort().join('') + rows.slice(1).join('/')
    ).sort().join('|');
  }
  function solve(initial, limit = 2000) {
    const path = [], seen = new Set();
    function search(state, idle) {
      if (state.packed === state.total) return true;
      if (idle > 9 || path.length > state.total*5 || seen.size >= limit) return false;
      const k = key(state);
      if (seen.has(k)) return false;
      seen.add(k);
      for (const {from,to} of options(state)) {
        const next = move(state,from,to);
        path.push([from,to]);
        if (search(next, next.packed > state.packed ? 0 : idle + 1)) return true;
        path.pop();
        if (seen.size >= limit) break;
      }
      return false;
    }
    return search(initial, 0) ? path : null;
  }
  function recovery(state){
    const n=state.shelves.length*3;
    for(let from=0;from<n;from++)for(let to=0;to<n;to++){
      const next=exchange(state,from,to);
      if(!next)continue;
      const path=solve(next,400);
      if(path)return [[from,to],...path];
    }
    return null;
  }
  return {start, at, move, exchange, solve, recovery};
})();
if (typeof module !== 'undefined') module.exports = Sort;
