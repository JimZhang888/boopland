/* At home the string on the engine reads from cab to tail.
   Sidings read from switch to buffer. A reversal never flips the string.
   +k = couple a prefix; -k = leave a suffix behind. */
(function(root) {
  'use strict';
  const initial = level => ['', ...level.start];
  const done = (level, state) => !state[0] && level.goal.every((goal,i) => !goal || state[i+1] === goal);
  function move(l, s, track, n) {
    if (!Number.isInteger(track) || track < 0 || track >= l.caps.length || !Number.isInteger(n) || !n) return;
    const train = s[0], rail = s[track+1], next = s.slice();
    if (n > 0) {
      if (train.length+n > l.limit || n > rail.length) return;
      next[0] = train + rail.slice(0,n);
      next[track+1] = rail.slice(n);
    } else {
      if (-n > train.length || rail.length-n > l.caps[track]) return;
      const add = train.slice(n);
      if (l.ban?.[track] && add.includes(l.ban[track])) return;
      next[0] = train.slice(0,n);
      next[track+1] = add + rail;
    }
    return next;
  }
  function choices(l,s,track) {
    const list = [];
    for (const sign of [-1,1]) {
      for (let k=1; k<=l.limit; k++) {
        if (!move(l,s,track,sign*k)) break;
        list.push(sign*k);
      }
    }
    return list;
  }
  // Each legal move can be undone with its opposite. BFS counts full trips,
  // giving equal cost to coupling one wagon and coupling a whole group.
  function solve(l, s=initial(l)) {
    const q=[{s}], seen=new Set([s.join('|')]);
    for (let head=0; head<q.length; head++) {
      const cur=q[head];
      if (done(l,cur.s)) {
        const path=[];
        for(let p=cur; p.from; p=p.from) path.push(p.step);
        return path.reverse();
      }
      for(let i=0; i<l.caps.length; i++) {
        for (const sign of [-1,1]) {
          for (let k=l.limit; k>=1; k--) {
            const n=k*sign, next=move(l,cur.s,i,n);
            if (!next) continue;
            const key=next.join('|');
            if (!seen.has(key)) {
              seen.add(key);
              q.push({s:next,from:cur,step:[i,n]});
            }
          }
        }
      }
    }
    return null;
  }
  function shuttle(l,s,from,n,to){
    if(from===to||n<=0)return;
    const load=move(l,s,from,n);
    if(!load)return;
    // Pick where to split the new group. Leave earlier wagons on the train.
    const drops=choices(l,load,to).filter(k=>k<0&&-k<=n);
    return drops.length?{from,n,to,load,drops,drop:drops.at(-1)}:undefined;
  }
  function random(seed) {
    return n => {
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      return Math.floor((seed/4294967296)*n);
    };
  }
  function daily(day) {
    const r=random(day);
    const shuffle = input => {
      const list=Array.from(input);
      return list.slice().map(()=>list.splice(r(list.length),1)[0]);
    };
    const types=shuffle("abcd");
    const order=shuffle(types.join('')+types[r(4)]).join('');
    const ends=shuffle([0,1,2,3]);
    const l={limit:2+r(2),caps:[2,2,2,2],goal:['','','',''],ban:['','','','']};
    l.caps[ends[0]]=3;
    l.goal[ends[0]]=order.slice(0,3);
    l.goal[ends[1]]=order.slice(3);
    l.caps[ends[2]]+=r(2);
    l.ban[ends[2]]=types[r(4)];
    l.ban[ends[3]]=types[r(4)];
    // Scramble from a solved position and leave the engine empty at home.
    let s=['',...l.goal], prev='', best=0;
    for(let j=0;j<100;j++) {
      const options=[];
      for(let i=0; i<4; i++) for(const n of choices(l,s,i)) options.push(move(l,s,i,n));
      const fresh=options.filter(x=>x.join('|')!==prev);
      prev=s.join('|');
      s=fresh.length ? fresh[r(fresh.length)] : options[r(options.length)];
      if (!s[0] && !done(l,s) && j>=10 && (best<7 || j>=80)) {
        const dist=solve(l,s).length;
        if (dist>best) {
          best=dist;
          l.start=s.slice(1);
          if (dist>=10) break;
        }
      }
    }
    if (!best) {
      // The second destination always accepts at least one permissible car
      // elsewhere or one of three cars can leave the first destination.
      const i=ends[0], j=ends[2];
      l.ban[j]='';
      l.start=l.goal.slice();
      l.start[j]=l.start[i][0];
      l.start[i]=l.start[i].slice(1);
      best=2;
    }
    l.par=best;
    return l;
  }
  const api={initial,done,move,choices,shuttle,solve,daily,random};
  if (typeof module!=='undefined') module.exports=api;
  else root.Rail=api;
})(globalThis);
