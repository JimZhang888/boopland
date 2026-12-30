(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PaperBlast = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const W = 960, H = 600, DT = 1 / 120, R = 13, G = 1000;
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const rect = (x, y, w, h, id, kind = 'solid') => ({ x, y, w, h, id, kind });
  const TYPES = Object.freeze({
    pop: { radius: 148, power: 780, unlock: 0 },
    gust: { radius: 205, power: 700, unlock: 6 },
    echo: { radius: 184, power: 810, unlock: 12 }
  });
  function makeRoom(i, data) {
    const ground = [], gaps = data.gaps || [];
    let edge = 0;
    for (const [a, b] of gaps) { if (a > edge) ground.push(rect(edge, 520, a - edge, 80, 'ground' + edge)); edge = b; }
    if (edge < W) ground.push(rect(edge, 520, W - edge, 80, 'ground' + edge));
    const platforms = data.p.map((p, j) => rect(p[0] - p[2] / 2, p[1], p[2], 22, 'p' + j));
    const seals = data.p.filter((p) => p[3] !== false).map((p, j) => ({ x: p[0], y: p[1] - 29, id: 's' + j }));
    const last = data.p[data.p.length - 1];
    const barriers = (data.b || []).map((b, j) => rect(b[0], b[1], b[2], b[3], 'b' + j, b[4]));
    const walls = (data.w || []).map((b, j) => rect(b[0], b[1], b[2], b[3], 'w' + j));
    const switches = (data.sw || []).map((s, j) => ({ x: s[0], y: s[1], type: s[2], id: 'switch' + j }));
    const pods = (data.pods || []).map((p, j) => ({ x: p[0], y: p[1], id: 'pod' + j }));
    const cp = data.cp === undefined ? 1 : data.cp;
    return { id: i, chapter: Math.floor(i / 6), ground, platforms, walls, barriers, switches, pods, seals,
      stamp: { x: last[0] + (i % 2 ? -45 : 45), y: Math.max(54, last[1] - 170), id: 'stamp' },
      checkpoint: { x: data.p[cp][0], y: data.p[cp][1] - R },
      hint: data.hint || 'steps', route: data.route, gaps };
  }
  // Every room is authored. Coordinates are world pixels; no procedural obstacles.
  const ROOMS = [
    { p: [[250,400,150],[465,280,140],[690,385,150]], hint:'pop', route:[['walk',100],['pop',250,400],['pop',465,280],['pop',690,385]] },
    { p: [[230,390,120],[440,245,120],[665,350,130]], w:[[500,380,28,140]], hint:'height', route:[['walk',90],['pop',230,390],['pop',440,245],['pop',665,350]] },
    { p: [[290,370,140],[510,255,120],[710,370,130]], b:[[180,335,26,185,'soft']], hint:'paper', route:[['walk',125],['pop',290,370],['pop',510,255],['pop',710,370]] },
    { p: [[220,380,120],[420,250,130],[650,370,130]], w:[[330,355,36,165]], b:[[710,390,24,130,'soft']], hint:'cover', route:[['walk',80],['pop',220,380],['pop',420,250],['pop',650,370],['pop',780,520]] },
    { p: [[220,390,110],[405,240,105],[595,150,105],[775,340,110]], cp:2, hint:'stairs', route:[['walk',80],['pop',220,390],['pop',405,240],['pop',595,150],['pop',775,340]] },
    { p: [[260,375,130],[460,250,120],[675,365,125]], gaps:[[330,590]], b:[[600,390,25,130,'soft']], hint:'ledge', route:[['walk',100],['pop',260,375],['pop',460,250],['pop',675,365]] },
    { p: [[240,400,150],[690,400,180]], sw:[[360,370,'gust']], gaps:[[335,600]], hint:'gust', cp:0, route:[['walk',90],['pop',240,400],['gust',690,400]] },
    { p: [[225,390,140],[710,420,165]], sw:[[350,360,'gust']], gaps:[[300,650]], hint:'wide', cp:0, route:[['walk',80],['pop',225,390],['gust',710,420]] },
    { p: [[220,400,130],[420,250,130],[760,380,140]], sw:[[535,220,'gust']], w:[[590,440,30,80]], hint:'glide', route:[['walk',75],['pop',220,400],['pop',420,250],['gust',760,380]] },
    { p: [[240,390,140],[450,260,140],[690,390,140]], sw:[[130,365,'gust']], hint:'reverse', route:[['walk',90],['pop',240,390],['gustLeft',240,390],['pop',450,260],['pop',690,390]] },
    { p: [[230,390,130],[435,265,135],[760,390,135]], sw:[[550,235,'gust']], b:[[150,350,22,170,'soft']], gaps:[[535,685]], hint:'mix', route:[['walk',100],['pop',230,390],['pop',435,265],['gust',760,390]] },
    { p: [[215,395,140],[680,395,170]], sw:[[335,365,'gust'],[810,365,'gust']], gaps:[[310,610]], hint:'twofans', cp:0, route:[['walk',75],['pop',215,395],['gust',680,395],['gust',830,520]] },
    { p: [[275,380,150],[480,250,130],[700,375,140]], b:[[170,330,26,190,'hard']], hint:'echo', route:[['walk',115],['echo',275,380],['pop',480,250],['pop',700,375]] },
    { p: [[235,395,140],[440,260,130],[680,380,140]], b:[[575,340,28,180,'hard']], hint:'thick', route:[['walk',85],['pop',235,395],['pop',440,260],['echo',680,380]] },
    { p: [[240,385,150],[455,255,130],[700,385,145]], sw:[[825,225,'echo']], pods:[[560,225],[690,225]], hint:'relay', route:[['walk',90],['pop',240,385],['pop',455,255],['echo',700,385]] },
    { p: [[225,400,125],[405,255,130],[590,145,125],[770,340,125]], b:[[470,145,23,180,'hard']], cp:2, hint:'well', route:[['walk',80],['pop',225,400],['pop',405,255],['echo',590,145],['pop',770,340]] },
    { p: [[245,385,135],[455,250,125],[675,370,135]], w:[[330,355,35,165]], sw:[[775,340,'echo']], hint:'quiet', route:[['walk',90],['pop',245,385],['pop',455,250],['pop',675,370],['echo',675,370]] },
    { p: [[230,390,140],[430,250,130],[765,385,140]], sw:[[550,220,'gust'],[850,200,'echo']], pods:[[540,195],[690,195]], hint:'loop', route:[['walk',80],['pop',230,390],['pop',430,250],['echo',430,250],['gust',765,385]] },
    { p: [[220,395,120],[405,255,110],[590,145,110],[780,350,120]], sw:[[700,115,'echo']], cp:2, hint:'canopy', route:[['walk',75],['pop',220,395],['pop',405,255],['pop',590,145],['echo',780,350]] },
    { p: [[230,390,130],[445,260,135],[695,380,145]], sw:[[110,360,'gust']], b:[[580,335,25,185,'hard']], hint:'arch', route:[['walk',80],['pop',230,390],['gustLeft',230,390],['pop',445,260],['echo',695,380]] },
    { p: [[210,390,140],[670,400,150],[795,260,100]], sw:[[330,360,'gust'],[800,205,'echo']], gaps:[[300,610]], hint:'dock', cp:0, route:[['walk',70],['pop',210,390],['gust',670,400],['pop',795,260],['echo',795,260]] },
    { p: [[210,400,110],[390,260,105],[570,135,105],[760,290,115]], b:[[285,300,24,220,'soft']], sw:[[685,105,'echo']], cp:2, hint:'bloom', route:[['walk',70],['pop',210,400],['pop',390,260],['pop',570,135],['echo',760,290]] },
    { p: [[235,395,140],[445,255,135],[780,375,140]], b:[[150,340,25,180,'hard']], sw:[[565,225,'gust'],[845,195,'echo']], pods:[[550,195],[700,195]], hint:'finalfold', route:[['walk',95],['echo',235,395],['pop',445,255],['echo',445,255],['gust',780,375]] },
    { p: [[225,400,130],[420,265,125],[615,140,130],[795,330,120]], sw:[[100,370,'gust'],[840,105,'echo']], pods:[[725,105]], b:[[505,180,24,180,'hard']], cp:2, hint:'lighthouse', route:[['walk',75],['pop',225,400],['gustLeft',225,400],['pop',420,265],['echo',615,140],['echo',795,330]] }
  ].map((d,i) => makeRoom(i,d));
  function blankRoom() { return { seals: [], broken: [], switches: [], pods: [], stamp: false, cleared: false }; }
  function player(x = 70, y = 520 - R) { return { x, y, vx: 0, vy: 0, facing: 1, grounded: false }; }
  function create(seed = 190024) {
    return { version: 1, seed: seed >>> 0, room: 0, visited: [0], rooms: ROOMS.map(blankRoom),
      player: player(), checkpoint: { room: 0, x: 70, y: 507 }, type: 'pop', bomb: null,
      cooldown: 0, frames: 0, deaths: 0, blasts: 0, won: false, events: [], effects: [], active: true };
  }
  function unlocked(s) { return Math.max(...s.visited) >= 12 ? ['pop','gust','echo'] : Math.max(...s.visited) >= 6 ? ['pop','gust'] : ['pop']; }
  function solids(s) {
    const r = ROOMS[s.room], progress = s.rooms[s.room];
    const all = [...r.ground, ...r.platforms, ...r.walls, ...r.barriers.filter(b => !progress.broken.includes(b.id))];
    if (!ready(s)) all.push(rect(866, 430, 22, 90, 'gate', 'gate'));
    return all;
  }
  function ready(s) { const r=ROOMS[s.room], p=s.rooms[s.room]; return (!r.expert||p.stamp) && r.seals.every(x=>p.seals.includes(x.id)) && r.switches.every(x=>p.switches.includes(x.id)); }
  function rayRect(ax, ay, bx, by, b) {
    let t0 = 0, t1 = 1;
    for (const [origin,delta,lo,hi] of [[ax,bx-ax,b.x+.2,b.x+b.w-.2],[ay,by-ay,b.y+.2,b.y+b.h-.2]]) {
      if (Math.abs(delta) < 1e-9) { if (origin < lo || origin > hi) return false; }
      else { let a=(lo-origin)/delta, c=(hi-origin)/delta; if(a>c)[a,c]=[c,a]; t0=Math.max(t0,a);t1=Math.min(t1,c);if(t0>t1)return false; }
    }
    return t1 > .001 && t0 < .999;
  }
  function visible(ax,ay,bx,by,obstacles,ignore) { return !obstacles.some(b => b.id !== ignore && rayRect(ax,ay,bx,by,b)); }
  function affected(source,x,y,range) {
    const dx=x-source.x, dy=y-source.y;
    if (Math.hypot(dx,dy)>range) return false;
    return source.type !== 'gust' || (dx * source.facing >= -3 && Math.abs(dy) <= Math.max(36, dx * source.facing * .72));
  }
  function canAim(s,b=s.bomb) {
    const p=s.player;
    return !!b && b.type==='pop' && p.grounded && Math.abs(p.x-b.x)<=7 && Math.abs(b.y-p.y-7)<.1;
  }
  function aim(s,angle) {
    if(!canAim(s)||!Number.isFinite(angle))return false;
    s.bomb.angle=clamp(angle,-.38,.38);
    return true;
  }
  // Fly a private, unsteered copy. Reuse collisions including walls torn by this blast.
  function trajectory(s) {
    if(!canAim(s)||!Number.isFinite(s.bomb.angle))return [];
    const prog=s.rooms[s.room], rooms=s.rooms.slice();
    rooms[s.room]={...prog,seals:[...prog.seals],broken:[...prog.broken],switches:[...prog.switches]};
    const sim={...s,player:{...s.player},rooms,events:[],effects:[],visited:s.visited.slice()};
    const arc=[];
    for(let i=0;i<240;i++){
      step(sim,{blast:i===0});
      if(sim.room!==s.room||sim.deaths!==s.deaths)break;
      const {x,y,grounded}=sim.player;
      if(i%8===0||grounded)arc.push({x,y,grounded});
      if(grounded||sim.won)break;
    }
    return arc;
  }
  function explode(s, source) {
    const spec=TYPES[source.type]; if(!spec)return;
    const room=ROOMS[s.room], prog=s.rooms[s.room], obstacles=solids(s);
    const queue=[{...source,relay:false}], seen=new Set();
    // All rays in one wave use the pre-wave collision snapshot. A torn wall
    // shields its far side until the next explosion, even if removed now.
    while(queue.length) {
      const wave=queue.shift(), radius=wave.relay?162:spec.radius;
      s.effects.push({x:wave.x,y:wave.y,type:wave.type,facing:wave.facing,age:0,relay:wave.relay});
      const canHit=(x,y,ignore)=>affected(wave,x,y,radius)&&visible(wave.x,wave.y,x,y,obstacles,ignore);
      if(!wave.relay && canHit(s.player.x,s.player.y)) {
        const p=s.player, dx=p.x-wave.x, dy=p.y-wave.y, dist=Math.hypot(dx,dy);
        if(source.type==='gust'){p.vx=700*source.facing;p.vy=-430;}
        else if(canAim(s,source)&&Number.isFinite(source.angle)) {
          const force=spec.power*(1-.08*dist/radius), angle=clamp(source.angle,-.38,.38);
          p.vx=clamp(p.vx+Math.sin(angle)*force,-830,830);
          p.vy=clamp(p.vy-Math.cos(angle)*force,-900,900);
        }
        else {const strength=spec.power*(.92+.08*(1-dist/radius));const d=Math.max(1,dist);p.vx=clamp(p.vx+dx/d*strength,-830,830);p.vy=clamp(p.vy+(dist<1?-strength:dy/d*strength),-900,900);}
        p.grounded=false;
      }
      for(const b of room.barriers) {
        if(prog.broken.includes(b.id) || source.type==='gust' || b.kind==='hard'&&source.type!=='echo')continue;
        const x=clamp(wave.x,b.x,b.x+b.w), y=clamp(wave.y,b.y,b.y+b.h);
        if(canHit(x,y,b.id)){prog.broken.push(b.id);s.events.push('tear');}
      }
      for(const bell of room.switches) if(!prog.switches.includes(bell.id)&&bell.type===source.type&&canHit(bell.x,bell.y)) {prog.switches.push(bell.id);s.events.push('switch');}
      if(source.type==='echo') for(const pod of room.pods) if(!seen.has(pod.id)&&canHit(pod.x,pod.y)) {
        seen.add(pod.id);if(!prog.pods.includes(pod.id))prog.pods.push(pod.id);
        queue.push({...pod,type:'echo',facing:1,relay:true});
      }
    }
    s.blasts++;s.events.push('blast');
  }
  function canPlace(s) {
    return s.player.grounded || (ROOMS[s.room].expert && !s.player.airUsed);
  }
  function place(s) {
    if(!canPlace(s)||s.bomb||s.cooldown>0)return false;
    const p=s.player, type=s.type;
    const x=p.x-(type==='gust'?27*p.facing:0), y=p.y+R-6;
    if(solids(s).some(b=>x>b.x&&x<b.x+b.w&&y>b.y&&y<b.y+b.h))return false;
    if(!p.grounded)p.airUsed=true;
    s.bomb={x,y,type,facing:p.facing};s.cooldown=.18;s.events.push('place');return true;
  }
  function detonate(s) { if(!s.bomb)return false;const b=s.bomb;s.bomb=null;explode(s,b);return true; }
  function respawn(s, manual=false) {
    const cp=s.checkpoint;s.room=cp.room;s.player=player(cp.x,cp.y);s.bomb=null;s.cooldown=0;s.effects=[];
    if(!manual)s.deaths++;s.events.push(manual?'reset':'fall');
  }
  function resetRoom(s) { respawn(s,true); }
  function enter(s,id,fromMap=false,back=false) {
    if(!Number.isInteger(id)||id<0||id>=ROOMS.length)return false;
    if(fromMap&&!s.visited.includes(id))return false;
    if(!fromMap&&id!==s.room+1&&id!==s.room-1)return false;
    if(!fromMap&&id>s.room&&!ready(s))return false;
    if(!s.visited.includes(id))s.visited.push(id);
    if(fromMap)s.won=false;
    s.room=id;s.player=player(back?815:70);s.checkpoint={room:id,x:70,y:507};s.bomb=null;s.effects=[];s.cooldown=0;
    if(!unlocked(s).includes(s.type))s.type='pop';s.events.push('room');return true;
  }
  function overlap(p,b) { return p.x+R>b.x+.001&&p.x-R<b.x+b.w-.001&&p.y+R>b.y+.001&&p.y-R<b.y+b.h-.001; }
  function move(s,dt) {
    const p=s.player, obs=solids(s);
    // Substeps keep the fastest allowed blast below half a player radius.
    const n=Math.max(1,Math.ceil(Math.max(Math.abs(p.vx),Math.abs(p.vy))*dt/(R*.45)));
    for(let i=0;i<n;i++) {
      const dx=p.vx*dt/n;p.x+=dx;
      for(const b of obs)if(overlap(p,b)){if(dx>0)p.x=b.x-R;else if(dx<0)p.x=b.x+b.w+R;p.vx=0;}
      p.x=clamp(p.x,R,W-R);
      const dy=p.vy*dt/n;p.y+=dy;p.grounded=false;
      for(const b of obs)if(overlap(p,b)){if(dy>=0){p.y=b.y-R;p.grounded=true;}else p.y=b.y+b.h+R;p.vy=0;}
      if(p.y<R){p.y=R;if(p.vy<0)p.vy=0;}
    }
  }
  function step(s,input={},dt=DT) {
    if(!s.active||s.won)return s;
    if(dt!==DT)throw new RangeError('Use the fixed 1/120 second time step.');
    s.events=[];s.frames++;s.cooldown=Math.max(0,s.cooldown-dt);
    s.effects=s.effects.filter(e=>(e.age+=dt)<.6);
    if(input.reset){resetRoom(s);return s;}
    if(input.type&&unlocked(s).includes(input.type))s.type=input.type;
    const p=s.player, direction=clamp(Number(input.move)||0,-1,1);
    if(direction){p.facing=direction>0?1:-1;const accel=p.grounded?1600:650;if(Math.abs(p.vx)<190)p.vx=clamp(p.vx+direction*accel*dt,-190,190);else if(Math.sign(p.vx)!==Math.sign(direction))p.vx=clamp(p.vx+direction*accel*dt,-700,700);}
    else if(p.grounded)p.vx*=Math.exp(-16*dt);
    else p.vx*=Math.exp(-.14*dt);
    if(input.place)place(s);
    if(input.blast)detonate(s);
    p.vy=clamp(p.vy+G*dt,-900,900);move(s,dt);
    if(s.bomb?.angle!==undefined&&!canAim(s))delete s.bomb.angle;
    if(p.grounded && p.airUsed)p.airUsed=false;
    if(p.y>H+60){respawn(s);return s;}
    const room=ROOMS[s.room], prog=s.rooms[s.room];
    for(const seal of room.seals)if(!prog.seals.includes(seal.id)&&Math.hypot(p.x-seal.x,p.y-seal.y)<R+16){prog.seals.push(seal.id);s.events.push('seal');}
    if(!prog.stamp&&Math.hypot(p.x-room.stamp.x,p.y-room.stamp.y)<R+16){prog.stamp=true;s.events.push('stamp');}
    if(p.grounded&&Math.abs(p.x-room.checkpoint.x)<52&&Math.abs(p.y-room.checkpoint.y)<3&&(s.checkpoint.x!==room.checkpoint.x)){
      s.checkpoint={room:s.room,...room.checkpoint};s.events.push('checkpoint');
    }
    if(ready(s)&&p.x>911&&p.y>440){
      prog.cleared=true;
      if(s.room===ROOMS.length-1){s.won=true;s.events.push('win');}
      else enter(s,s.room+1);
    } else if(input.back&&s.room>0&&p.x<110&&p.y>440)enter(s,s.room-1,false,true);
    return s;
  }
  function stats(s) { return {seals:s.rooms.reduce((n,r)=>n+r.seals.length,0),total:ROOMS.reduce((n,r)=>n+r.seals.length,0),stamps:s.rooms.filter(r=>r.stamp).length,cleared:s.rooms.filter(r=>r.cleared).length}; }
  function save(s) { return JSON.stringify({v:1,seed:s.seed,room:s.room,visited:s.visited,rooms:s.rooms,checkpoint:s.checkpoint,type:s.type,frames:s.frames,deaths:s.deaths,blasts:s.blasts,won:s.won}); }
  function load(raw) {
    try {
      if(typeof raw!=='string'||raw.length>60000)throw Error();
      const d=JSON.parse(raw), n=ROOMS.length, integer=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;
      if(d.v!==1||!integer(d.seed,4294967295)||!integer(d.room,n-1)||!Array.isArray(d.visited)||!d.visited.length||d.visited.length>n||!d.visited.every(v=>integer(v,n-1))||new Set(d.visited).size!==d.visited.length||!d.visited.includes(0)||!d.visited.includes(d.room))throw Error();
      if(!Array.isArray(d.rooms)||d.rooms.length!==n)throw Error();
      const s=create(d.seed), keys=['seals','broken','switches','pods'];
      for(let i=0;i<n;i++) {
        const r=d.rooms[i], def=ROOMS[i];if(!r||typeof r.stamp!=='boolean'||typeof r.cleared!=='boolean')throw Error();
        for(const key of keys){const list=key==='broken'?def.barriers:def[key];if(!Array.isArray(r[key])||r[key].length>list.length||new Set(r[key]).size!==r[key].length||!r[key].every(id=>list.some(x=>x.id===id)))throw Error();}
        if(r.cleared&&((def.expert&&!r.stamp)||!def.seals.every(x=>r.seals.includes(x.id))||!def.switches.every(x=>r.switches.includes(x.id))))throw Error();
        if(!d.visited.includes(i)&&(r.stamp||r.cleared||keys.some(k=>r[k].length)))throw Error();
        s.rooms[i]={seals:[...r.seals],broken:[...r.broken],switches:[...r.switches],pods:[...r.pods],stamp:r.stamp,cleared:r.cleared};
      }
      const high=Math.max(...d.visited);if(d.visited.length!==high+1||s.rooms.slice(0,high).some(r=>!r.cleared))throw Error();
      const cp=d.checkpoint,r=ROOMS[d.room];
      if(!cp||cp.room!==d.room||!((cp.x===70&&cp.y===507)||(cp.x===r.checkpoint.x&&cp.y===r.checkpoint.y)))throw Error();
      if(![d.frames,d.deaths,d.blasts].every(v=>integer(v,1e9))||typeof d.won!=='boolean'||d.won&&(d.room!==n-1||s.rooms.some(r=>!r.cleared)))throw Error();
      Object.assign(s,{room:d.room,visited:[...d.visited],checkpoint:{...cp},frames:d.frames,deaths:d.deaths,blasts:d.blasts,won:d.won});
      s.type=unlocked(s).includes(d.type)?d.type:'pop';s.player=player(cp.x,cp.y);return {state:s,recovered:false};
    }catch{return {state:create(),recovered:true};}
  }
  function seeded(seed) { let x=seed>>>0||1;return()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;}; }
  return {W,H,R,G,DT,TYPES,ROOMS,create,step,solids,ready,unlocked,canAim,aim,trajectory,canPlace,place,detonate,explode,respawn,resetRoom,enter,stats,save,load,rayRect,visible,affected,seeded};
});
