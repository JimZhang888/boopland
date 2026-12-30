/* Positions are row-major. The order of the two ends never changes.
   A turn includes its automatic butter slide, even for undo and shortest paths. */
(function (root) {
  'use strict';
  function board(rows, alternate = false) {
    const w = rows[0].length, h = rows.length, tiles = rows.join('');
    const cells = chars => Array.from(tiles, (c, i) => chars.includes(c) ? i : -1).filter(i => i >= 0);
    const fruit = cells('*U!'), frost = cells('~'), home = cells('o'), slides = cells('^>v<');
    const start = {ends:[tiles.indexOf('R'), tiles.indexOf('G')], last:-1, back:-1, picked:0, holes:0};
    return {rows, w, h, tiles, alternate, fruit, frost, home, slides, start, all:(1 << fruit.length)-1};
  }
  const delivered = (l, s) => s.ends.every(i => l.home.includes(i));
  const won = (l,s) => s.picked === l.all && delivered(l,s);
  const code = s => (((((s.ends[0]*64+s.ends[1])*3+s.last+1)*5+s.back+1)*256+s.picked)*256+s.holes);
  const at = (l,i) => [i%l.w, Math.floor(i/l.w)];
  const index = (l,x,y) => x>=0 && x<l.w && y>=0 && y<l.h ? y*l.w+x : -1;
  const bit = (list,i) => { const n = list.indexOf(i); return n<0 ? 0 : 1<<n; };
  const hollow = (l,s,i) => !!(s.holes & bit(l.frost,i));
  const fruitAt = (l,s,i) => !!(bit(l.fruit,i) & ~s.picked);

  function turn(l,s,k) {
    const j=k>>1, dir=k%2 ? 1 : -1;
    const fixed=s.ends[j], moving=s.ends[1-j], [x,y]=at(l,fixed), [a,b]=at(l,moving);
    const tx=x-(b-y)*dir, ty=y+(a-x)*dir;
    const landing=index(l,tx,ty), corner=index(l,tx+a-x,ty+b-y);
    const t={k, j, dir, landing, corner, aim:[tx,ty], fixed, moving};
    const stop=(error, hit)=>Object.assign(t,{error,hit});
    if (s.last===j) return stop('switchAnt',fixed);
    if (s.back!==-1 && s.back!==k) return stop('reverse',s.ends[1-(s.back>>1)]);
    if (landing<0) return stop('edge',-1);
    if ('#U'.includes(l.tiles[corner])) return stop('corner',corner);
    if (l.tiles[landing]==='!') return stop('hedge',landing);
    if (l.tiles[landing]==='#') return stop('rock',landing);
    if (hollow(l,s,landing)) return stop('hole',landing);

    const mid=s.ends.slice();
    mid[1-j]=landing;
    const ends=mid.slice();
    let holes=s.holes | bit(l.frost,moving);
    const slide='^>v<'.indexOf(l.tiles[landing]);
    if (slide>=0) {
      const dx=[0,1,0,-1][slide], dy=[-1,0,1,0][slide];
      t.slide={dx,dy,mid};
      // Test both destinations before committing either end.
      for (let n=0;n<2;n++) {
        const [u,v]=at(l,mid[n]);
        const target=index(l,u+dx,v+dy);
        if (target<0 || '#U!'.includes(l.tiles[target]) || (holes & bit(l.frost,target)))
          return stop('jam',target<0 ? mid[n] : target);
        ends[n]=target;
      }
      if (!ends.includes(fixed)) holes |= bit(l.frost,fixed);
    }
    t.state={ends,last:l.alternate?j:-1,back:l.tiles[landing]==='U'?k^1:-1,
      picked:s.picked|(l.tiles[corner]==='!'?bit(l.fruit,corner):0)|bit(l.fruit,landing)|bit(l.fruit,ends[0])|bit(l.fruit,ends[1]),holes};
    return t;
  }
  function solve(l, from=l.start) {
    if (won(l,from)) return [];
    const seen=new Set([code(from)]), queue=[{s:from,prev:-1}];
    for (let i=0;i<queue.length;i++) {
      const node=queue[i];
      for (let k=0;k<4;k++) {
        const s=turn(l,node.s,k).state;
        if (!s) continue;
        const key=code(s);
        if (seen.has(key)) continue;
        if (won(l,s)) {
          const path=[k];
          for (let a=node;a.prev!==-1;a=queue[a.prev]) path.push(a.k);
          return path.reverse();
        }
        seen.add(key); queue.push({s,k,prev:i});
      }
    }
    return null;
  }

  // Explain a shortest continuation by testing all other first turns.
  function hint(l,s,path) {
    if (!path?.length) return {key:'trapped'};
    const k=path[0], move=turn(l,s,k), n=move.state;
    let key='equal', cost=Infinity, choices=0;
    for (let i=0;i<4;i++) {
      if(i===k) continue;
      const next=turn(l,s,i).state;
      if (!next) continue;
      choices++;
      const rest=solve(l,next);
      if (rest) cost=Math.min(cost,1+rest.length-path.length);
    }
    if (path.length===1) key='finish';
    else if (s.back!==-1) key='reverse';
    else if (n.picked!==s.picked) key='pick';
    else if (move.slide) key='ride';
    else if (n.holes!==s.holes) key='break';
    else if (!choices) key='only';
    else if (cost===Infinity) key='dead';
    else if (cost>0) key='shorter';
    return {key,k,cost,left:path.length};
  }
  root.CookieEngine={board,delivered,won,at,index,hollow,fruitAt,turn,solve,hint,code};
})(typeof module==='object'?module.exports:window);
