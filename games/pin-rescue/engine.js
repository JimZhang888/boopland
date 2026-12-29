/* Rooms are named by column and row. Uppercase destination = pull pin,
   ! = key gate. The arrows only constrain travel along a shelf. */
const Rescue = (() => {
  const below = p => p + 10;
  const point = s => 10 * (+s[1] - 1) + s.toLowerCase().charCodeAt(0) - 97;
  function compile([layout, paths, lesson, linked]) {
    const rooms = new Set(), edges = [], down = {}, side = {}, pins = [];
    const initial = {mask:0, star:false, key:false, end:'', liquid:[], stones:[]};
    const level = {rooms, edges, down, side, pins, initial, lesson, drains:[]};
    for (const word of layout.split(' ')) {
      const p = point(word.slice(1));
      rooms.add(p);
      switch(word[0]) {
        case 'P': initial.p = p; break;
        case 'S': level.star = p; break;
        case 'H': level.home = p; break;
        case 'K': level.key = p; break;
        case 'X': level.drains.push(p); break;
        default: initial.liquid.push({p, type:word[0]});
      }
    }
    const gates = new Set();
    for (const path of paths.split(' ')) {
      let a;
      for (const token of path.match(/!?[a-z]\d/gi)) {
        const b = point(token.slice(-2));
        rooms.add(b);
        if (a !== undefined) {
          const vertical = b === below(a), table = vertical ? down : side;
          const tag = Math.min(a,b)+'/'+Math.max(a,b);
          if ((!vertical && Math.abs(a-b)!==1) || table[a] || gates.has(tag)) throw Error(path);
          gates.add(tag);
          const e = {a,b,vertical,lock:token[0]==='!'};
          if (!e.lock && /[A-Z]/.test(token)) {
            e.id = pins.length;
            pins.push(e);
          }
          table[a] = e;
          edges.push(e);
        }
        a = b;
      }
    }
    if(linked){
      const [a,b]=linked;
      if(!pins[a]||!pins[b]||a===b)throw Error('Invalid pin link');
      pins[a].partner=b;
      pins[b].partner=a;
    }
    level.w = Math.max(...Array.from(rooms,p=>p%10))+1;
    level.h = Math.floor(Math.max(...rooms)/10)+1;
    return level;
  }

  const open = (state,e) => e && (!e.lock || state.key) && (e.id == null || state.mask & (1<<e.id));
  const copy = s => ({...s, liquid:s.liquid.map(l=>({...l})), stones:[...s.stones]});
  const liquidAt = (s,p) => s.liquid.find(l=>l.p===p);

  // Resolve one displacement at a time, so the renderer, replay and solver
  // share every landing, reaction and gate transition.
  function pull(lvl, start, pin, frames) {
    if (start.end || !lvl.pins[pin] || start.mask & 1<<pin) return start;
    const s = copy(start);
    s.mask |= 1<<pin;
    const partner=lvl.pins[pin].partner;
    if(partner!==undefined)s.mask|=1<<partner;
    function record(kind,from,to,type) {
      if (frames) frames.push({state:copy(s),kind,from,to,type});
    }
    function free(e) {return open(s,e) && !s.stones.includes(e.b)}
    function stop(reason) {
      s.end = reason;
      record(reason,s.p,s.p);
      return s;
    }
    const visited = new Set();
    for (;;) {
      const signature = JSON.stringify(s);
      if (visited.has(signature)) return stop("loop");
      visited.add(signature);
      let moved = false;
      for (const l of s.liquid) {
        const from = l.p;
        const e = [lvl.down[from],lvl.side[from]].find(e=>free(e) && liquidAt(s,e.b)?.type!==l.type);
        if (!e) continue;
        const to = e.b, other = liquidAt(s,to);
        l.p = to;
        record('flow',from,to,l.type);
        if (other) {
          s.liquid = s.liquid.filter(v=>v!==l && v!==other);
          s.stones.push(to);
          record('cool',to,to);
          if (s.p===to) return stop('stone');
        } else if (lvl.drains.includes(to) || (to===lvl.home && l.type==='W')) {
          s.liquid = s.liquid.filter(v=>v!==l);
          record('drain',to,to);
        } else if (l.type==='L') {
          if (to===s.p) return stop('hot');
          if (to===lvl.home) return stop('burn');
        }
        moved = true;
        break;
      }
      if (moved) continue;
      const from = s.p;
      if (from===lvl.star && !s.star) {s.star=true;record('star',from,from)}
      if (from===lvl.key && !s.key) {s.key=true;record('key',from,from);continue}
      if (from===lvl.home) return stop('win');
      if (lvl.drains.includes(from)) return stop('lost');
      const up = lvl.down[from-10], down = lvl.down[from], side = lvl.side[from];
      let to;
      if (liquidAt(s,from)) {
        if (!open(s,up) || s.stones.includes(from-10)) break;
        to = from-10;
      } else if (free(down) && liquidAt(s,down.b)?.type!=='W') {
        to = down.b;
      } else if (free(side)) {
        to = side.b;
      } else break;
      s.p = to;
      record(to<from-1?'rise':to>from+1?'fall':'walk',from,to);
      if (liquidAt(s,to)?.type==='L') return stop('hot');
    }
    return s;
  }

  // Breadth first search gives separate optima for home and the star.
  function solve(level,start,star=false) {
    const queue = [[start,[]]], seen = new Set();
    for (let i=0; i<queue.length; i++) {
      const [s,path] = queue[i];
      if (s.end==='win' && (!star || s.star)) return path;
      if (s.end) continue;
      const k = JSON.stringify(s);
      if (seen.has(k)) continue;
      seen.add(k);
      for (const pin of level.pins) {
        if (!(s.mask & 1<<pin.id)) queue.push([pull(level,s,pin.id),path.concat(pin.id)]);
      }
    }
    return null;
  }
  return {compile,pull,solve,open,liquidAt};
})();


