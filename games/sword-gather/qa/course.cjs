// Offline authoring jig. Fix a route and motif, fit props with clearance,
// then reject layouts that require pixel-perfect reproduction of the guide.
const fs = require('node:fs'), path = require('node:path');
const E = require('../engine.js');
const { trace, forecast, distance, nearest, mix, patrol, step } = E;
let seed = 1267052;
function rnd() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 0x100000000;
}
const pick = l => l[Math.floor(rnd()*l.length)];
const range = (a, b) => Math.round(a+rnd()*(b-a));
const empty = { lamps: [], posts: [] };
const bends = [
  [[49,334],[55,142],[288,80],[425,239]],
  [[136,67],[365,69],[423,246],[239,347]],
  [[69,76],[52,254],[161,362],[402,267]],
  [[56,279],[122,93],[312,69],[411,145],[389,319]],
  [[358,360],[157,351],[49,193],[77,74],[364,90]],
  [[71,312],[242,353],[391,304],[430,116],[191,73]],
  [[236,235],[84,329],[61,117],[265,68],[410,328]],
  [[323,278],[392,111],[204,57],[51,214],[156,352]],
  [[66,145],[221,62],[406,122],[406,291],[170,329]],
  [[64,291],[383,343],[425,170],[289,66],[106,166]],
  [[74,101],[318,63],[425,199],[332,342],[112,365],[54,243]],
  [[56,264],[61,61],[228,62],[396,90],[435,350],[232,356]],
  [[415,366],[405,172],[297,89],[70,163],[157,333]],
  [[360,75],[241,56],[68,172],[133,334],[311,370],[405,273]],
  [[68,210],[196,89],[416,122],[285,304],[69,359]],
  [[67,150],[272,135],[325,346],[113,334],[53,63]],
];
const opening = {
  route: [[57,310],[79,150],[181,92],[310,94],[411,152]],
  posts: [[183,254],[295,204]], lamps: [],
  foil: [[57,310],[411,152]]
};
const pilot = {
  route: [[57,310],[62,119],[225,72],[422,75],[411,152]],
  posts: [[158,172],[248,128]], lamps: [[189,251]],
  foil: [[57,310],[62,119],[225,72],[411,152]]
};
// posts, lamps, armored, moving, pierce, alternate lights
const lesson = [
  opening, [2], [3], [2,0,0,0,2], [3], [3,0,0,0,2], [4], [4,0,0,0,3],
  pilot, [2,1], [3,1], [3,1,0,0,2], [3,2], [4,1], [4,2], [4,2,0,0,2],
  [1,0,1], [2,0,1], [2,1,1], [3,0,1,0,2], [3,1,1], [3,2,1], [4,1,1], [4,2,1,0,2],
  [2,0,0,1], [3,0,0,1], [3,1,0,2], [3,1,0,1,2], [3,1,1,1], [4,1,0,2], [4,2,1,1], [4,1,1,2,2],
  [2,2,0,0,0,1], [3,2,0,0,0,1], [3,2,0,0,2,1], [3,2,1,0,0,1],
  [3,2,0,1,0,1], [4,2,0,2,0,1], [4,2,1,1,0,1], [4,2,1,1,2,1],
  [4,1,0,0,3], [4,1,1,1], [5,1,0,1,2], [4,2,1,2,0,1],
  [5,2,0,2,2], [4,2,1,1,3,1], [5,2,1,2,2], [5,2,1,2,3,1]
];
const bonus = [10, 12, 13, 15, 18, 19, 20, 22, 23, 25, 26, 27, 28, 29, 31, 33, 34, 35, 36, 37, 38, 39, 41, 42, 43, 44, 45, 46, 47, 26, 21, 15];
const inside = p => p[0] > 46 && p[0] < 434 && p[1] > 61 && p[1] < 377;
function fit([n, l=0, shell=0, movers=0, chain=0, flip=0], i, attempt) {
  const xf = attempt%2, yf = Math.floor(attempt/2)%2;
  const route = bends[attempt < 8 ? i % bends.length : range(0, bends.length - 1)].map(([x,y])=>
    E.bound([(xf ? 480-x : x)+range(-18,18), (yf ? 440-y : y)+range(-15,15)]));
  const s = trace({ ...empty, route });
  const blades = s.swords;
  if (chain === 3 && distance(blades[0],s.hero) < 310) return;
  if (s.d % step < 26 || s.d % step > 122) return;
  const posts = [], lamps = [], hero = s.hero;
  const options = [];
  for (let k = 0; k < blades.length; k++) {
    const p = blades[k], total = distance(p,hero);
    for (let a = 69; a <= total-56; a += 7) {
      const [x,y] = mix(hero,p,a/total);
      for (let w = -12; w <= 12; w+=6) {
        const o = [Math.round(x + (p[1]-hero[1])*w/total), Math.round(y - (p[0]-hero[0])*w/total)];
        if (!inside(o) || distance(o,hero) < 67 || distance(o, route[0]) < 62) continue;
        if (route.some((p,i)=>i && nearest(o,route[i-1],p) < 48)) continue;
        const catches = blades.filter(v => nearest(o,v,hero) < 15);
        options.push({ o, k, armor: catches.length > 1 });
      }
    }
  }
  if (!options.length) return;
  let chosen = [], rays = [];
  if (shell) {
    const twin = options.filter(p=>p.armor);
    if (!twin.length) return;
    const brace = pick(twin);
    chosen.push(brace.o); rays.push(brace.k);
  }
  if (chain) {
    const k = shell ? rays[0] : 0;
    const line = options.filter(p=>p.k===k);
    let budget = chain - shell;
    while (budget--) {
      const free = line.filter(p=>chosen.every(q=>distance(p.o,q)>72));
      if (!free.length) return;
      const r = budget >= 1 ? pick(free.slice(0,7)) : pick(free.slice(-9));
      chosen.push(r.o); rays.push(r.k);
    }
  }
  while (chosen.length < n) {
    const free = options.filter(p=>chosen.every(q=>distance(p.o,q)>78));
    if (!free.length) return;
    const fresh = free.filter(p=>!rays.includes(p.k));
    const r = pick(fresh.length ? fresh : free);
    chosen.push(r.o); rays.push(r.k);
  }
  if (n>chain && n>1 && new Set(rays).size < 2) return;
  const edge = (p,t) => E.patrol(p,t);
  const times = [0, step, step*2, step*3, s.d];
  let moving = movers;
  for (let k=0; k<chosen.length; k++) {
    const p = chosen[k], life = k < shell ? 2 : 1;
    let m = life===2 ? [...p,2] : p;
    for (let a=0; moving && k>=shell && a<14; a++) {
      const v = range(21,38)*(rnd()<.5 ? -1 : 1);
      const b = [p[0],p[1],life,a%2 ? v:0,a%2 ? 0:v];
      const loc = edge(b,s.d);
      b[0]+= Math.round(p[0]-loc[0]); b[1]+=Math.round(p[1]-loc[1]);
      if (times.some(t=>!inside(edge(b,t)) || distance(edge(b,t),route[0]) < 60 || distance(edge(b,t),hero) < 62)) continue;
      if (times.some(t=>posts.some(x=>distance(edge(x,t),edge(b,t)) < 72)
        || chosen.slice(k+1).some(x=>distance(x,edge(b,t)) < 72))) continue;
      const test = trace({ route,lamps, posts:[b] });
      if (test.crash >= 0) continue;
      m=b; moving--; break;
    }
    posts.push(m);
  }
  if (moving) return;
  const protect = (s.count-1)%2;
  for (let k=0;k<l;k++) {
    const sleeping = flip && k !== protect;
    for (let a=0; a<120; a++) {
      let b;
      if (sleeping) b = mix(pick(blades.slice(0,2)),hero,rnd()*.7+.14).map(Math.round);
      else b = [range(80,400),range(84,353)];
      if (!inside(b) || [route[0], hero,...lamps].some(x=>distance(b,x)<76)) continue;
      if (times.some(t=>posts.some(x=>distance(b,edge(x,t))<70))) continue;
      const clearance = Math.min(...blades.map(p=>nearest(b,p,hero)));
      if (!sleeping && (clearance < 38 || (a < 90 && clearance>87))) continue;
      if (!sleeping && route.some((p,i)=>i && nearest(b,route[i-1],p)<35)) continue;
      lamps.push(b); break;
    }
    if (lamps.length <= k) return;
  }
  const level = { route,posts,lamps,...(chain ? {chain}:{}),...(flip ? {flip}: {}) };
  if (forecast(trace(level)).reason) return;
  for (let j=0;j<12;j++) {
    const alt = route.map((p,i)=>i?p.map(v=>v+range(-6,6)):p);
    if (forecast(trace(level,alt)).reason) return;
  }
  return level;
}
function addRings(l,count){
  const s=trace(l),f=forecast(s),rings=[];
  // Place each hoop between a sword and the protected puppet. Keep clear
  // of the entire patrol, all lamps, the start, and every final blade.
  const used=new Set();
  for(let j=0;j<l.posts.length&&rings.length<count;j++){
    if(l.posts[j][2]===2)continue;
    for(const hit of f.hits[j]){
      const p=s.swords[hit.i],total=distance(p,s.hero);
      if(used.has(hit.i)||hit.t*total<105)continue;
      for(const frac of [.45,.6,.35,.7,.25]){
        const ring=mix(p,s.hero,hit.t*frac).map(Math.round);
        if(!inside(ring)||[...s.swords,s.hero,...rings,...l.lamps,l.route[0]].some(q=>distance(ring,q)<58))continue;
        if(l.posts.some(q=>nearest(ring,patrol(q,0),patrol(q,2*step))<67))continue;
        rings.push([...ring,j]);used.add(hit.i);break;
      }
      if(rings.at(-1)?.[2]===j)break;
    }
  }
  if(rings.length!==count)return;
  l.rings=rings;
  if(forecast(trace(l)).reason)return;
  for(let k=0;k<20;k++){
    const route=l.route.map((p,i)=>i?p.map(v=>v+range(-5,5)):p);
    if(forecast(trace(l,route)).reason)return;
  }
  return l;
}
const out = [],gated=process.argv.includes('--rings');
const ringLessons=[
  [1],[2],[2],[3],[2,1],[3,0,0,0,2],[3,1],[3,1,0,0,2],
  [2],[3],[3,1],[3,0,0,1],[3,1,0,1],[4,1],[3,2],[4,1,0,0,2],
  [3,0,1],[3,1,1],[4,1,1],[3,1,0,2],[4,1,0,1],[3,2,0,1,0,1],[3,1,1,1],[4,1,0,1,2]
];
if(gated)seed=9343177;
const specs=gated?ringLessons:[...lesson,...bonus.map(k=>lesson[k])];
specs.forEach((spec,i)=>{
  let course = spec.route && spec;
  let j = 0;
  while (!course && j < 50000){
    course=fit(spec,i,j++);
    if(course&&gated)course=addRings(course,i<8?1:2);
  }
  if (!course) throw Error('No layout for '+i);
  const s = trace(course), f = forecast(s);
  if (f.reason) throw Error('Guide failed '+i);
  course.par = Math.ceil((s.d * 1.08+15)/10)*10;
  out.push(course);
  console.log(i+1, 'attempts',j, 'par',course.par, 'pierce', f.pierce);
});
if(gated)fs.writeFileSync(path.join(__dirname,'../rings.js'), '// Offline board design · qa/course.cjs --rings\nwindow.GatherRings = [\n  '+out.map(s=>JSON.stringify(s)).join(',\n  ')+'\n];\n');
else fs.writeFileSync(path.join(__dirname,'../levels.js'), '// First 48 story boards, then 32 challenge boards. See qa/course.cjs.\nwindow.GatherLevels = [\n  '+out.map(s=>JSON.stringify(s)).join(',\n  ')+'\n];\n');
