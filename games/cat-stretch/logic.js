/* Lines are read left to right, top to bottom. A slash starts the next row.
   R,D,L,U = a cat, a..f = two choices, > v < ^ = an embroidered turn.
   A colon introduces a seam, e.g. :213 = after row 2, openings in columns 1 and 3 (zero-based). */
globalThis.Stretch = (() => {
  'use strict';
  const dx = [1,0,-1,0], dy = [0,1,0,-1], arrows = '>v<^';
  const kinds = { R:[0], D:[1], L:[2], U:[3], a:[0,2], b:[1,3], c:[0,1], d:[1,2], e:[2,3], f:[0,3] };
  function parse(code) {
    const [grid, split] = code.split(':'), seam = Number(split?.[0] || 0);
    const cells = grid.replaceAll('/', ''), w = grid.indexOf('/'), h = cells.length/w;
    const bridges = Array.from(split?.slice(1) || '', Number);
    const cats = [], pillows = [], turns = {}, rays = [];
    let start = 0;
    Array.from(cells).forEach((s,p) => {
      if (s === '#') pillows.push(p);
      else if (kinds[s]) cats.push({p, dirs:kinds[s]});
      else if (arrows.includes(s)) turns[p] = arrows.indexOf(s);
      if (s === '#' || kinds[s]) start |= 1 << p;
    });
    const full = 2 ** cells.length - 1, all = (1 << cats.length)-1;
    function step(p,d) {
      const x = p%w + dx[d], y = Math.floor(p/w) + dy[d];
      if (x < 0 || x >= w || y < 0 || y >= h) return -1;
      if (seam && (y < seam) !== (p < seam*w) && !bridges.includes(x)) return -1;
      return y*w + x;
    }
    // Trace once on the empty quilt. Later moves can only shorten a ray.
    cats.forEach(({p,dirs}, i) => dirs.forEach(d => {
      const line = rays[i*4+d] = [];
      let seen = start, q = p, dir = d;
      while ((q = step(q,dir)) !== -1 && !(seen & (1<<q))) {
        seen |= 1<<q;
        line.push(q);
        dir = turns[q] ?? dir;
      }
    }));
    function move(mask,k) {
      for (const p of rays[k]) {
        if (mask & (1<<p)) break;
        mask |= 1<<p;
      }
      return mask;
    }
    function options(mask, used) {
      const list = [];
      for (let i=0;i<cats.length;i++) {
        if (used & (1<<i)) continue;
        for (const d of cats[i].dirs) {
          const k=i*4+d, next=move(mask,k);
          if (next!==mask) list.push({k, mask:next, used:used|(1<<i)});
        }
      }
      return list;
    }
    function inspect(seq) {
      let mask=start, used=0;
      const paths = [], legal=[];
      for (const k of seq) {
        if (!Number.isInteger(k) || k<0 || !rays[k] || used & (1<<(k>>2))) break;
        const next=move(mask,k);
        if (next===mask) break;
        paths[k>>2] = rays[k].filter(p => ((next ^ mask) & (1<<p)));
        mask=next;
        used |= 1<<(k>>2);
        legal.push(k);
      }
      const moves = options(mask,used);
      const blocked = cats.findIndex((cat,i) => !(used & (1<<i)) && !moves.some(m => (m.k>>2)===i));
      const missed = full ^ moves.reduce((a,m) => a|m.mask,mask);
      return {mask,used,paths,seq:legal,moves,blocked,missed,won:used===all && mask===full};
    }
    // Exact search, including all alternative arrows. Both the used cats and
    // occupied squares matter. Two orders with the same pair share an answer.
    const cache=new Map();
    function solve(mask=start,used=0) {
      if (used===all) return mask===full ? [] : null;
      const id=mask*(all+1)+used;
      if (cache.has(id)) return cache.get(id);
      const moves=options(mask,used);
      let result=null;
      if (moves.reduce((a,m)=>a|m.used,used)===all && moves.reduce((a,m)=>a|m.mask,mask)===full) {
        for (const m of moves) {
          const tail=solve(m.mask,m.used);
          if (tail) { result=[m.k,...tail]; break; }
        }
      }
      cache.set(id,result);
      return result;
    }
    function insert(state,before,k) {
      const at=state.seq.findIndex(move=>(move>>2)===before);
      if(at<0)return null;
      const seq=state.seq.slice();
      seq.splice(at,0,k);
      const next=inspect(seq);
      return next.seq.length===seq.length?next:null;
    }
    // Older saves only recorded the final stretch order. A newer undo order
    // is usable only if removing its suffix always leaves a legal quilt.
    function restoreOrder(state,order) {
      const seq=state.seq;
      if(!Array.isArray(order)||order.length!==seq.length||
         new Set(order).size!==seq.length||!order.every(k=>seq.includes(k)))return seq.slice();
      let prior=seq;
      for(let i=order.length-1;i>0;i--){
        prior=prior.filter(k=>k!==order[i]);
        if(inspect(prior).seq.length!==i)return seq.slice();
      }
      return order.slice();
    }
    return {insert,restoreOrder,w,h,bridges,seam,cats,pillows,turns,start,all,full,rays,step,move,options,inspect,solve};
  }
  return {parse,kinds,dx,dy,arrows};
})();
