/* One tick is 20 ms. All orders, impacts and departures use the same clock. */
(function (root) {
  'use strict';
  const types = {
    s: { hp: 4, speed: 34, gap: 48, loss: 1 },
    f: { hp: 3, speed: 61, gap: 34, loss: 1 },
    a: { hp: 11, speed: 24, gap: 66, loss: 2 },
    m: { hp: 2, speed: 45, gap: 21, loss: 1 },
    k: { hp: 64, speed: 15, gap: 90, loss: 5 }
  };
  const engines = [
    { damage: 2, period: 19, depart: 50, extra: 24, range: 231 },
    { damage: 6, period: 39, depart: 89, extra: 42, range: 243 },
    { damage: 3, period: 25, depart: 61, extra: 28, range: 222 }
  ];
  // Route lengths, suggested engine and wagons, then packs (seconds / station, species, count).
  const nights = [
    [[318,318,318], [0,0,2],
      '0/1s2 4/3s2 8/2s3',
      '0/2s3 3/1s3 6/3s3 10/1s2'],
    [[320,260,320], [0,0,4],
      '0/3s3 3/2f2 6/1s3 8/3f3',
      '0/1f2 2/2s3 5/3f3 8/2f2 10/1s4'],
    [[290,320,300], [1,1,2],
      '0/2a2 3/3s4 6/1a2 10/2s3',
      '0/3a2 2/1s3 6/2a3 9/1a2 12/3s4'],
    [[320,320,265], [1,0,4],
      '0/1m6 3/2m6 6/3m6 9/1s4',
      '0/2s4 2/1m6 5/3m7 7/2f3 10/1m7',
      '0/3m7 2/2a3 5/1m6 8/3f3 11/2m8'],
    [[258,320,258], [0,0,3],
      '0/1f3 2.5/3f3 5/2s4 7/1f2 9/3s3',
      '0/3s4 2/1f3 4/2m6 6/3f3 8/1f3 11/2s4',
      '0/1m5 2/2f3 4/3f4 6/1f3 8/3s3 10/2m7'],
    [[320,298,320], [2,1,4],
      '0/2a2 1/1s3 4/3s3 8/2a2 11/1m6',
      '0/3a3 2/2m6 5/1a3 7/2s4 10/3a3 13/1f2',
      '0/2k1 2/1s3 5/3s3 10/1f3 14/3m5'],
    [[315,249,291], [2,0,2],
      '0/3s4 1/1a3 3.5/2f2 7/3f3 10/2m6',
      '0/2s4 1/1a3 3/3m7 5.5/2f3 8/1s3 10/3f3',
      '0/1a3 0/3a3 3/2m7 7/1f3 9/3s5 12/2f3'],
    [[280,310,275], [1,1,4],
      '0/3a3 1/2a3 4/1a3 6/3s4 9/2m7',
      '0/1a4 0/2s4 3/3a3 6/1f3 9/2a4 12/3a3',
      '0/2a4 1/1m7 4/3m7 6/2a3 8/1a3 10/3f3 14/2a3'],
    [[246,306,285], [0,0,4],
      '0/1f3 2.5/3m6 4.5/2f3 7/1s4 9/3f3',
      '0/2m7 2/1f3 4/3f3 6/1m6 9/2f4 11/3f3',
      '0/3k1 2/1f2 5/2f3 9/1f3 13/2m6 17/1f3'],
    [[278,278,278], [2,1,3],
      '0/1s4 0/3a3 3/2m6 6/1f3 9/3s4',
      '0/3m7 0/2a3 2/1a3 5/3f3 8/2s5 10/1m6',
      '0/1a3 0/2f3 0/3s4 5/2a3 7/1m7 9/3f3 12/2s5',
      '0/2k1 0/1a2 4/3m7 8/1f3 12/3a3 15/2m6'],
    [[244,318,244], [0,1,4],
      '0/3f3 2.5/1f3 4/2a3 7/3m5 10/1f3',
      '0/2a3 0/1m6 2/3f3 5/1f3 7/3m7 10/2f4',
      '0/3a3 1/1s4 3/2m7 6/3f3 8/1f3 10/2a4 13/3m6',
      '0/1k1 1/2a3 3/3m6 7/2f3 11/3s4 15/2f3'],
    [[300,262,300], [1,1,4],
      '0/2m6 1/3a3 3/1f3 6/2s4 9/1a3 11/3m6',
      '0/1a3 0/2f3 2/3s4 5/1m7 8/2f3 10/3a3 12/1s5',
      '0/3k1 0/1m6 4/2f3 9/1a3 13/2m7 17/1f3',
      '0/1k1 0/3k1 2/2m6 7/2f3 12/2a2 16/2m6']
  ].map(([roads, kit, ...lines]) => ({ roads, kit, waves: lines.map(line => {
    const packs = line.split(' ').map(word => {
      const [time, pack] = word.split('/');
      return { at: Number(time)*50, lane: Number(pack[0])-1, kind: pack[1], count: Number(pack.slice(2)) };
    });
    const list = packs.flatMap((p,g) => Array.from({length:p.count}, (_,i) =>
      ({ ...p, at:p.at+i*types[p.kind].gap, g }))).sort((a,b)=>a.at-b.at);
    return { packs, list };
  }) }));
  const clamp = (x,l,h) => Math.max(l, Math.min(x,h));
  const wave = s => nights[s.n].waves[s.w];
  const engine = s => engines[s.kit[0]];
  const has = (s,car) => s.kit[1]===car || s.kit[2]===car;
  const range = s => engine(s).range + (has(s,0)?72:0);
  const cycle = s => Math.round(engine(s).period/(1+.26*s.mods[1]));
  const power = s => engine(s).damage+s.mods[0];
  const transit = (s,lane) => Math.round((engine(s).depart+(Math.abs(s.lane-lane)===2?engine(s).extra:0)) * .77**s.mods[2]) + (s.repair?70:0);
  const fresh = n => prepare({n, w:0, kit:nights[n].kit.slice(), hp:5, mods:[0,0,0], lost:0, kills:0});
  function prepare(base) {
    const {n,w,hp,lost,kills} = base;
    const s = { n,w,hp,lost,kills, kit:base.kit.slice(), mods:base.mods.slice(), status:'ready',
      time:0, lane:0, move:null, focus:null, repair:false, used:false, cd:0, burst:3, units:[], bullets:[],
      cursor:0, traps:[false,false,false], brakes:[0,0,0], moves:0, cleared:0 };
    s.lane = wave(s).packs[0].lane;
    s.start = {hp,lost,kills};
    return s;
  }
  const retry = s => prepare({...s,...s.start});
  function improve(s,choice) {
    if (s.status!=='break' || ![0,1,2].includes(choice)) return s;
    const next = prepare({...s,w:s.w+1});
    next.mods[choice]++;
    return next;
  }
  const rating = s => s.status==='won' ? (s.lost===0?3:s.hp>=3?2:1) : 0;
  function candidates(s) {
    const lane=s.move?.to??s.lane;
    return s.units.filter(u=>u.lane===lane&&u.hp>0).sort((a,b)=>a.d-b.d);
  }
  function focus(s,id) {
    if(s.status!=='run')return false;
    const list=candidates(s);
    if(id===undefined) {
      const at=list.findIndex(u=>u.id===s.focus);
      id=list[at+1]?.id??null;
    } else if(!list.some(u=>u.id===id))return false;
    s.focus=s.focus===id?null:id;
    return true;
  }
  function order(s,lane) {
    if (s.move || ![0,1,2].includes(lane) || s.lane===lane) return false;
    if (s.status==='ready') { s.lane=lane; return true; }
    if (s.status!=='run') return false;
    s.focus=null;
    if (s.kit[0]===2) s.brakes[s.lane]=s.time+155;
    if (has(s,3)) s.traps[s.lane]=true;
    s.move={ to:lane, from:s.time, duration:transit(s,lane), repair:s.repair };
    s.moves++;
    return true;
  }
  function arm(s) {
    if (s.used || s.move || s.status!=='run' || s.hp>=5) return false;
    s.repair=!s.repair;
    return true;
  }
  function progress(s) {
    const m=s.move;
    if (!m) return 1;
    const dt=s.time-m.from;
    if (!m.repair) return dt/m.duration;
    const half=(m.duration-70)/2;
    return (Math.min(half,dt)+Math.max(0,dt-half-70))/(2*half);
  }
  function tick(s,fx=()=>{}) {
    if (s.status!=='run') return;
    const {list} = wave(s);
    const t=++s.time;
    while (list[s.cursor]?.at<=t) {
      const {kind,lane}=list[s.cursor];
      const hp=types[kind].hp;
      s.units.push({kind,lane,id:s.cursor++,hp,d:nights[s.n].roads[lane],ice:0,hit:0,born:t});
      fx('spawn',lane);
    }
    if (s.move) {
      const m=s.move, dt=t-m.from;
      if (m.repair && !s.used && dt>=m.duration/2) {
        s.used=true;
        s.hp=Math.min(5,s.hp+1);
        fx('repair',m.to);
      }
      if (dt>=m.duration) {
        s.lane=m.to;
        s.move=null;
        s.repair=false;
        s.burst=3;
        s.cd=0;
        fx('arrive',s.lane);
      }
    }
    function hit(u,damage) {
      if (u.hp<=0) return;
      u.hit=t;
      u.hp-=damage;
      if (u.hp<=0) {
        s.kills++; s.cleared++;
        fx('kill',u.lane,u);
      } else fx('hit',u.lane,u);
    }
    for (const u of s.units) {
      const speed=types[u.kind].speed*(u.kind==='k' && u.hp<=32?1.55:1);
      u.d-=speed/50*(t<u.ice?.58:1)*(t<s.brakes[u.lane]?.38:1);
      if (s.traps[u.lane] && u.d<=92) {
        s.traps[u.lane]=false;
        fx('trap',u.lane,u);
        for (const v of s.units) if (v.lane===u.lane && Math.abs(v.d-92)<78) hit(v,4);
      }
    }
    for (const b of s.bullets) {
      if (t<b.due) continue;
      const target=s.units.find(u=>u.id===b.id);
      if (!target) continue;
      const d=target.d;
      for (const u of s.units) {
        if (u.lane!==target.lane) continue;
        const delta=Math.abs(u.d-d);
        if (delta<64 && has(s,2)) u.ice=t+92;
        if (u!==target && (s.kit[0]!==1 || delta>48)) continue;
        const armored=u.kind==='a' || u.kind==='k';
        const bonus=armored && has(s,1)?1:u.kind==='a'?-1:0;
        hit(u, Math.max(1, (u===target?power(s):Math.floor(power(s)*.6))+bonus));
      }
    }
    s.bullets=s.bullets.filter(b=>t<b.due);
    s.units=s.units.filter(u=>{
      if (u.hp<=0) return false;
      if (u.d>0) return true;
      s.hp=Math.max(0,s.hp-types[u.kind].loss);
      s.lost++;
      s.cleared++;
      fx('leak',u.lane,u);
      return false;
    });
    if (s.focus!=null && !s.units.some(u=>u.id===s.focus)) s.focus=null;
    if (s.hp<=0) { s.status='lost'; fx('lost'); return; }
    if (s.cursor===list.length && !s.units.length && !s.move) {
      s.status=s.w===nights[s.n].waves.length-1?'won':'break';
      fx(s.status); return;
    }
    if (s.move || --s.cd>0) return;
    // A marked foe can be queued beyond range. Continue defending the
    // front until it enters range. In-flight shots keep their original IDs.
    const reach=range(s), near=candidates(s).filter(u=>u.d<=reach);
    const target=near.find(u=>u.id===s.focus) || near[0];
    if (target) {
      s.bullets.push({id:target.id,lane:s.lane,start:t,due:t+Math.ceil(target.d/42)+2});
      s.cd=has(s,4) && s.burst>0?Math.round(cycle(s)*.45):cycle(s);
      s.burst--;
      fx('shot',s.lane,target);
    }
  }
  const model={types,engines,nights,wave,engine,range,has,cycle,power,transit,clamp,fresh,retry,improve,rating,arm,order,candidates,focus,progress,tick};
  if (typeof module!=='undefined') module.exports=model;
  else root.NightRail=model;
})(globalThis);
