/* States contain only geometry. Equal neighbours can never split, so their
   connected components are exactly the rigid bodies, even after a restore. */
(() => {
  'use strict';
  function create(rows, ice=false) {
    const w = rows[0].length, h = rows.length, start = rows.join('');
    const colors = [...new Set(start.match(/[abc]/g))].sort();
    const near = Array.from(start, (_, i) => [
      i < w ? -1 : i-w, i%w === w-1 ? -1 : i+1,
      i+w >= start.length ? -1 : i+w, i%w ? i-1 : -1
    ]);
    function groups(state) {
      const seen = new Uint8Array(state.length), parts = [];
      for (let i=0; i<state.length; ++i) {
        const color = state[i];
        if (seen[i] || color === '.' || color === '#') continue;
        const part = [i];
        seen[i] = 1;
        for (const pos of part) {
          for (const j of near[pos]) {
            if (!seen[j] && state[j] === color) {
              seen[j] = 1;
              part.push(j);
            }
          }
        }
        parts.push(part);
      }
      return parts;
    }
    function shift(state, dir, parts, trace) {
      // Propagate from fixed obstacles until no more bodies have to stop.
      // A cell vacated in the same tick is available, including in cycles.
      const blocked = new Uint8Array(state.length);
      let changed;
      do {
        changed = false;
        for (const part of parts) {
          if (blocked[part[0]]) continue;
          for (const i of part) {
            const j = near[i][dir];
            if (j < 0 || state[j] === '#' || blocked[j]) {
              for (const p of part) blocked[p] = 1;
              changed = true;
              break;
            }
          }
        }
      } while (changed);
      const next = state.split('');
      for (const part of parts) if (!blocked[part[0]]) {
        for (const i of part) next[i] = '.';
      }
      for (const part of parts) for (const i of part) {
        const j = blocked[i] ? i : near[i][dir];
        next[j] = state[i];
        if (trace) trace[i] = j;
      }
      return next.join('');
    }

    // On ice the freshly joined groups keep moving together. Compose cell
    // identities through every tick for previews, undo and replays.
    function step(state,dir,parts=groups(state),trace) {
      if(!ice)return shift(state,dir,parts,trace);
      let at=state;
      for(let i=0;i<Math.max(w,h);i++){
        const moved=trace?[]:null;
        const next=shift(at,dir,parts,moved);
        if(trace){
          if(!i)moved.forEach((p,k)=>trace[k]=p);
          else trace.forEach((p,k)=>trace[k]=moved[p]);
        }
        if(next===at)break;
        at=next;
        parts=groups(at);
      }
      return at;
    }

    // One small graph per puzzle. Reverse breadth-first search from all wins
    // gives exact hints anywhere, even after wandering off the shortest route.
    function* analyze() {
      const graph = new Map(), queue = [];
      let processed = 0;
      function add(state) {
        const node = { state, distance: Infinity, dir: -1, prev: [] };
        graph.set(state, node);
        return node;
      }
      add(start);
      for (const node of graph.values()) {
        if (++processed % 256 === 0) yield;
        const parts = groups(node.state);
        if (parts.length === colors.length) {
          node.distance = 0;
          queue.push(node);
        } else {
          for (let d=0; d<4; ++d) {
            const target = step(node.state, d, parts);
            if (target === node.state) continue;
            const to = graph.get(target) || add(target);
            to.prev.push({from:node, d});
          }
        }
      }
      for (const node of queue) {
        if (++processed % 1024 === 0) yield;
        for (const {from,d} of node.prev) if (from.distance === Infinity) {
          from.distance = node.distance + 1;
          from.dir = d;
          queue.push(from);
        }
      }
      for (const node of graph.values()) delete node.prev;
      return graph;
    }
    return {w, h, ice, start, colors, near, groups, step, analyze};
  }
  globalThis.Cling = { create };
})();
