/* Shared by play, hints, route replays and the offline course validator. */
(function (root) {
  "use strict";
  const step = 146, gap = 33, target = 24, glow = 22, ringRadius = 22;
  const clamp = (n, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
  const distance = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const mix = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  const bound = p => [clamp(p[0], 26, 454), clamp(p[1], 42, 398)];
  function nearest(q, a, b) {
    const x = b[0] - a[0], y = b[1] - a[1];
    return distance(q, mix(a, b, clamp(((q[0]-a[0])*x + (q[1]-a[1])*y) / (x*x + y*y || 1))));
  }
  // First entry of a segment into a circle. A fast move can cross a puppet
  // entirely between pointer events, so testing just the endpoints is unsafe.
  function contact(a, b, p, r) {
    const x = a[0]-p[0], y = a[1]-p[1], u = b[0]-a[0], v = b[1]-a[1];
    const c = x*x + y*y - r*r;
    if (c <= 0) return 0;
    const h = u*u + v*v, g = x*u + y*v, disc = g*g - h*c;
    if (!h || g >= 0 || disc < 0) return Infinity;
    const f = -(g + Math.sqrt(disc))/h;
    return f <= 1 ? f : Infinity;
  }
  const patrol = (p, d) => {
    if (!p[3] && !p[4]) return p;
    const f = 1 - Math.abs((d % (step * 4)) / step - 2);
    return [p[0] + p[3] * f, p[1] + p[4] * f];
  };
  function liveLight(level, n, i) {
    return !level.flip || (n - 1) % 2 === i;
  }
  function begin(level) {
    const p = [...level.route[0], 0];
    return { level, hero: p, path: [p], swords: [p], d: 0, count: 1, crash: -1 };
  }
  function advance(s, to) {
    if (s.crash >= 0) return;
    const a = s.hero, b = bound(to), initial = s.d, len = distance(a, b);
    if (len < 1e-6) return;
    const total = initial + len;
    let d = initial;
    while (d < total) {
      // Patrol motion is affine up to each turn. Solve the sweep in its frame.
      const next = Math.min((Math.floor(d/(2*step)) + 1)*2*step, total);
      const from = mix(a, b, (d - initial) / len);
      const end = mix(a, b, (next - initial) / len);
      let t = Infinity;
      s.level.posts.forEach((o,i) => {
        const p = patrol(o, d), q = patrol(o, next);
        const u = contact(from, [end[0]+p[0]-q[0], end[1]+p[1]-q[1]], p, gap);
        if (u < t) { t = u; s.crash = i; }
      });
      if (isFinite(t)) { d += (next - d) * t; break; }
      d = next;
    }
    while (s.count * step <= d) {
      const along = s.count++ * step;
      s.swords.push([...mix(a, b, (along - initial) / len), along]);
      if (s.swords.length > 4) s.swords.shift();
    }
    s.d = d;
    s.hero = [...mix(a, b, (d - initial) / len), d];
    s.path.push(s.hero);
  }
  function forecast(s) {
    const posts = s.level.posts.map(o => patrol(o, s.d));
    const hits = posts.map(() => []), burns = s.level.lamps.map(() => []);
    const rings=s.level.rings, denied=new Set();
    const rays = s.swords.map((p, i) => {
      const list = [];
      posts.forEach((o,j) => {
        const t = contact(p, s.hero, o, target);
        if (!isFinite(t)) return;
        // The same blade must pass through the matching ring before its
        // first contact with the shield. Another blade cannot prime it.
        const gate=rings?.find(r=>r[2]===j);
        if(gate){
          const through=contact(p,s.hero,gate,ringRadius);
          if(through>=t){denied.add(j);return}
          hits[j].push({i,t,through});
        }else hits[j].push({i,t});
        list.push(j);
      });
      const burning = [];
      s.level.lamps.forEach((o,j) => {
        if (!liveLight(s.level, s.count, j)) return;
        const t = contact(p, s.hero, o, glow);
        if (isFinite(t)) { burning.push(j); burns[j].push({ i, t }); }
      });
      return { list, burning };
    });
    const caught = hits.filter((h,i) => h.length >= (s.level.posts[i][2] || 1)).length;
    const pierce = Math.max(...rays.map(r => r.list.length));
    const reason = s.crash >= 0 ? 'bump' : burns.some(h=>h.length) ? 'lit'
      : rings?.some(r=>denied.has(r[2])&&!hits[r[2]].length) ? 'shield'
      : caught !== posts.length ? (hits.some((h,i) => h.length === 1 && s.level.posts[i][2] === 2) ? 'armor' : 'miss')
      : pierce < (s.level.chain || 1) ? 'chain' : '';
    return { posts, hits, burns, rays, caught, pierce, reason };
  }
  function trace(level, route = level.route, limit = Infinity) {
    const s = begin(level);
    for (let i = 1; i < route.length && s.crash < 0 && s.d < limit; i++) {
      const p = route[i], d = distance(s.hero, p);
      advance(s, s.d + d > limit ? mix(s.hero, p, (limit - s.d)/d) : p);
    }
    return s;
  }
  // Recorded points carry cumulative distance in p[2]. A replay only needs to
  // look up the hero and the last four drops, never re-run the whole gesture.
  function indexAt(path,d) {
    let low=0, high=path.length;
    while(high-low>1) {
      const mid=(high+low)>>>1;
      if(path[mid][2]<=d) low=mid;
      else high=mid;
    }
    return low;
  }
  function pointAt(path,d,i=indexAt(path,d)) {
    const p=path[i], next=path[i+1];
    if(!next || d===p[2]) return p;
    return [...mix(p,next,(d-p[2])/(next[2]-p[2])),d];
  }
  function cursor(record,at) {
    const {path,level}=record;
    const d=clamp(at,0,record.d), cut=indexAt(path,d);
    const count=1+Math.floor(d/step),swords=[];
    for(let i=Math.max(0,count-4);i<count;i++) swords.push(pointAt(path,i*step));
    return {level,path,cut,d,count,swords,hero:pointAt(path,d,cut),crash:d===record.d?record.crash:-1};
  }
  function editable(record,at) {
    const s=cursor(record,at);
    s.path=s.path.slice(0,s.cut+1);
    if(s.path[s.cut]!==s.hero)s.path.push(s.hero);
    delete s.cut;
    return s;
  }
  function trail(s) {
    const last=s.cut??(s.path.length-1);
    if(last===s.path.length-1 && last<=840 && s.d<=step*7) return s.path;
    const first=indexAt(s.path,Math.max(0,s.d-step*7)), out=[];
    const stride=Math.max(1,Math.ceil((last-first)/840));
    for(let i=first;i<last;i+=stride)out.push(s.path[i]);
    out.push(s.hero);
    return out;
  }
  // Report openings that actually existed on the attempted route. An aimable
  // position is never inferred by interpolating a hit count or a colour.
  // On very long runs reserve half the rail for the last five drops.
  // Long detours stay reviewable without rushing the decisive return.
  const tail=step*5;
  const railLength=total=>Math.min(total,tail*2);
  function railAt(d,total) {
    if(total<=tail*2) return d;
    return d<total-tail ? d*tail/(total-tail) : d-total+tail*2;
  }
  function distanceAt(pos,total) {
    if(total<=tail*2) return Math.min(total,pos);
    return pos<tail ? pos*(total-tail)/tail : total+(pos-tail*2);
  }
  function windows(record) {
    const spans=[];
    let active;
    for(let pos=0;pos<=railLength(record.d);pos++) {
      const d=distanceAt(pos,record.d);
      if(forecast(cursor(record,d)).reason) active=null;
      else if(active) active[1]=d;
      else {active=[d,d];spans.push(active);}
    }
    return spans;
  }
  // Keep raw v1 records for ordinary gestures. For long recordings keep the
  // original clock, exact final drops and endpoint. Straight runs coalesce
  // even if a high-rate digitizer produced thousands of redundant points.
  function pack(record,max=640) {
    const {path,swords,d}=record;
    const score=Math.ceil(d-1e-6);
    if(path.length<=max && record.cut===undefined)
      return {d:score,path:path.map(p=>[p[0],p[1]])};
    const selected=[path[0]];
    let origin=path[0], xmin=-Infinity, ymin=-Infinity, xmax=Infinity, ymax=Infinity;
    for(let i=1;i<path.length;i++) {
      const p=path[i],dt=p[2]-origin[2],u=(p[0]-origin[0])/dt,v=(p[1]-origin[1])/dt;
      if(u<xmin||u>xmax||v<ymin||v>ymax) {
        origin=path[i-1];selected.push(origin);
        xmin=ymin=-Infinity;xmax=ymax=Infinity;
        if(selected.length>max-6) break;
        i--;continue;
      }
      const tol=.33/dt;
      xmin=Math.max(xmin,u-tol);xmax=Math.min(xmax,u+tol);
      ymin=Math.max(ymin,v-tol);ymax=Math.min(ymax,v+tol);
    }
    if(selected.length>max-6) {
      selected.length=1;
      for(let i=1;i<=max-7;i++) selected.push(pointAt(path,d*i/(max-6)));
    }
    selected.push(...swords,record.hero);
    selected.sort((a,b)=>a[2]-b[2]);
    return {d:score,clock:1,path:selected.filter((p,i)=>!i||p[2]!==selected[i-1][2])};
  }
  function unpack(level,record) {
    const path=record?.path;
    if(!Array.isArray(path)||path.length<2 || path.some(p=>
      !Array.isArray(p)||!Number.isFinite(p[0])||!Number.isFinite(p[1])||
      distance(p,bound(p))>1e-6)||distance(path[0],level.route[0])>1e-6)return null;
    let s;
    if(record.clock===1) {
      // Sampling can shorten the chord between points, never lengthen it.
      if(path[0][2]!==0 || path.some((p,i)=>!Number.isFinite(p[2]) ||
        (i&&(p[2]<=path[i-1][2]||distance(p,path[i-1])>p[2]-path[i-1][2]+1e-5))))return null;
      const d=path.at(-1)[2];
      if(d>1e10)return null;
      s=cursor({level,path,d,crash:-1},d);
    } else s=trace(level,path);
    return !forecast(s).reason && Math.ceil(s.d-1e-6)===record.d?s:null;
  }
  const api = { step, gap, target, glow, ringRadius, clamp, distance, mix, nearest, bound, contact,
    patrol, liveLight, begin, advance, forecast, trace, cursor, editable, trail, windows, pack, unpack,
    railLength,railAt,distanceAt };
  if (typeof module === 'object') module.exports = api;
  else root.GatherEngine = api;
})(globalThis);
