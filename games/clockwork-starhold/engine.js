// Fixed simulation ticks. All timers, including the siege clock, are in ticks.
// Each entry is [opening cogs, threat tier, waves]. A beat lasts 0.5 s (0.6 in the last two sieges).
// Uppercase sends a pair down the vertical axis, lowercase across. A suffix
// selects a single gate instead. Boss bites and damage are deterministic.
(() => {
  'use strict';
  const levels = [
    [0,0,'M 6m 6M','m 5M 5m 4M','M 3M 5m 3m 5M 4m'],
    [0,0,'m 5F 4m 5F 3F','F 3m 4f 3M 3m 4F','m 2F 4M 3f 3m 4F 3f 3M'],
    [0,1,'S 6m 5s 5F 4M','s 4F 4m 4S 4f 3F','M 3S 4s 3f 4M 2m 3S 4s'],
    [2,1,'H 6f 4m 5h 6M','h 4M 4s 5H 5f 3m','M 4h 4M 4H 4s 4F 3f','H 3m 4S 3h 5F 4s 3M 3f'],
    [0,2,'M m 5H 4f 4F 2s 4m','H s 5F 3f 4h 4S 3m 3M','s S 3f 3F 4h 2m 4H 2M 4f','h 2h 3S 3f 4H 2H 3m 3F 3s'],
    [2,2,'T 6m 5t 5F 4S','h 3T 4M 3t 4s 4H 4f','S 3m 2t 4F 4T 4h 3m 3M','T 3f 3s 3H 3h 3t 4S 2m 3F'],
    [3,2,'s H 3M 3h 2f 4F 3S 2m','H 2H 2f 3t 4M 2m 3s 3h 2F','T 3t 3m 3F 2S 3h 3H 3s 3T','h H 3f 3M 2T 3s 3t 3m 2H 2S 3f'],
    [4,3,'H 3s 3m 3T 3f 4S 2h 4M','t 4H 3m 3h 3s 2F 3T 3f 3S','s S 3H 2m 4h 3F 2T 4t 3M 3f','B0 4s 4F 4m 4h 4S 3f 3M 4t'],
    [4,3,'t 4S 2H 3m 2f 3M 4T 2h','h 2h 2S 4T 2m 3F 2s 3t 2M','H s 3T 3m 3f 3H 2h 3t 3F 2m','T 2h 3s 2M 3t 2H 3f 2S 3H 2m','b3 3M 3s 3H 4F 3s 3M 4T 3f 3h'],
    [5,3,'f H 3M 2s 3T 2h 3F 3s 3M','S s 3t 2M 3h 3T 2m 2H 3s 2F','H 2H 2f 3S 2t 3M 2s 3T 3h 2F 2f','B2 3s 2m 4H 3t 3F 3m 3S 4h 3f','t T 3f 2H 2S 3m 2h 2s 3T 2t 3M 2f'],
    [8,4,'H s 3M 2t 4h 2F 3S 2m 3T','t 3S 2m 3H 2h 2f 3F 2T 3s 2h','H h 3T 3f 2m 3S 2t 3H 2s 2M 3h','T 2t 3h 2F 2S 3s 2H 2t 3m 2T 2f','b1 3S 3M 3t 3H 3f 3S 3T 3m 3H 3s 3f'],
    [8,4,'T 3m 2s 3H 2h 3F 2M 2t 3S 2f','H h 3M 2t 3T 2s 3H 2f 2S 3m 2h','B0 3m 3s 3H 3f 3t 3M 3s 3h 3T 3f','S s 2F 2h 2H 2t 3M 2s 2T 2f 2H 2m','b3 4H 3s 3M 4t 4F 3h 4B2 3f 3S 4m 4F 4s 3T']
  ];
  const rate = 60;
  const waves = levels.map(row => row.slice(2).map(line => {
    let time = 0;
    return line.split(' ').map(token => {
      const [,delay,letter,dir] = /^(\d*)([MmFfSsHhTtBb])(\d?)$/.exec(token);
      const kind = letter.toLowerCase(), axis = letter === kind ? 1 : 0;
      time += Number(delay) * (row[1]===4 ? 36 : 30);
      return {at:time, kind, axis, gates:dir ? [+dir] : [axis, axis+2]};
    });
  }));
  // hp by tier, seconds to impact, damage to city
  const foes = {
    m:[[5,7,10,12,14],6,1], f:[[4,5,7,8,9],3.45,1],
    h:[[15,20,28,34,40],8.3,2], s:[[3,4,6,7,8],5.2,1],
    t:[[0,0,16,19,23],7.1,2], b:[[0,0,0,138,158],17,5]
  };
  // damage by rank, interval
  const guns = [[[2,3,4],32], [[6,9,12],81], [[2,3,4],44]];
  function ring(i) {
    return {axis:i, type:i, rank:1, turn:0, jam:0, reload:[0,0,0,0]};
  }
  function create(level) {
    return {level, phase:'ready', wave:0, hp:5, lost:0, coins:levels[level][0],
      kills:0, turns:0, clock:0, next:0, serial:0, foes:[],
      rings:level<4 ? [ring(0)] : [ring(0),ring(1)], hold:0, used:false};
  }
  const plan = s => waves[s.level][s.wave];
  const price = r => [0,4,7,Infinity][r.rank];
  const duration = (s,i) => (i ? 30 : 57) - (s.rings[i].rank===3 ? 9 : 0);
  const windTicks=36;
  const rapid=(s,i)=>Math.ceil(duration(s,i)/3);
  const damage = (s,i) => {
    const r = s.rings[i];
    return guns[r.type][0][r.rank-1] + (i ? 0 : 1);
  };
  function command(s, action, i, choice) {
    const r = s.rings[i];
    if (action==='wind' && s.phase==='live' && r && !r.turn && !r.jam && !r.spring && !r.winding) {
      r.winding=windTicks;
    } else if (action==='turn' && r && !r.turn && !r.jam && !r.winding) {
      if (s.phase==='ready') r.axis ^= 1;
      else if (s.phase==='live') {
        r.quick=!!r.spring;
        r.turn=r.quick?rapid(s,i):duration(s,i);
        r.spring=false;
        s.turns++;
      }
      else return false;
    } else if (s.phase==='live' && action==='hold' && s.level>=2 && !s.used) {
      s.used=true; s.hold=138;
      s.rings.forEach(a => a.jam=0);
    } else if (s.phase==='ready') {
      if (action==='start') s.phase='live';
      else if (action==='repair' && s.hp<5 && s.coins>=3) {s.hp++; s.coins-=3;}
      else if (action==='gun' && r && [0,1,2].includes(choice)) r.type=choice;
      else if (action==='up' && r && s.coins>=price(r)) {s.coins-=price(r); r.rank++;}
      else return false;
    } else return false;
    return true;
  }
  function spawn(s, group) {
    const {kind,gates} = group;
    const hp=foes[kind][0][levels[s.level][1]];
    for (const gate of gates) {
      const count=kind==='s'?3:1;
      for(let k=0;k<count;k++) s.foes.push({
        id:++s.serial, kind, gate, hp, max:hp, pos:0, slow:0,
        side:count===1 ? 0 : k-1, mask:0, bite:kind==='b'?210:0, target:0
      });
    }
  }
  function hit(f, power, i, type) {
    f.mask |= 1<<i;
    if (type===2) f.slow=130;
    if (f.kind==='h') power=Math.max(1,power-1);
    if (f.kind==='t' && f.mask!==3) power=Math.min(power,1,f.hp-1);
    f.hp=Math.max(0,f.hp-power);
  }
  function fire(s,r,i,gate,emit) {
    const targets=s.foes.filter(f=>f.gate===gate && f.hp>0);
    if (!targets.length) return;
    targets.sort((a,b) => b.pos-a.pos || a.id-b.id);
    const power=damage(s,i);
    let primary=targets[0];
    // A covered twin shell is left to the opposite ring when possible.
    if(primary.kind==='t' && primary.mask===(1<<i)) {
      primary=targets.find(f=>f.kind!=='t'||f.mask!==(1<<i)) || primary;
    }
    hit(primary,power,i,r.type);
    emit('shot',primary,i);
    for(const f of targets) if(f!==primary && Math.abs(f.pos-primary.pos)<.34) {
      if (r.type===1) hit(f,Math.ceil(power*.75),i,1);
      if (r.type===2) { f.slow=130; hit(f,1,i,2); }
    }
    // Each barrel keeps its cooldown through a turn.
    r.reload[gate]=guns[r.type][1];
  }
  function tick(s, emit=()=>{}) {
    if (s.phase!=='live') return;
    const line=plan(s);
    const frozen=s.hold>0;
    if (frozen) s.hold--;
    else {
      while (s.next<line.length && s.clock>=line[s.next].at) spawn(s,line[s.next++]);
      s.clock++;
    }
    for(const f of s.foes) {
      if(frozen) continue;
      f.pos+=(f.slow>0 && f.kind!=='b' ? .46 : 1)/(rate*foes[f.kind][1]);
      if(f.slow>0) f.slow--;
      if(f.kind==='b' && --f.bite===0) {
        s.rings[f.target].jam=132;
        emit('bite',f,f.target);
        f.target ^= 1; f.bite=240;
      }
    }
    s.rings.forEach((r,i)=>{
      for(let j=0;j<4;j++) if(r.reload[j]) r.reload[j]--;
      if(r.jam>0) {r.jam--;return;}
      if(r.winding>0) {
        if(!--r.winding)r.spring=true;
        return;
      }
      if(r.turn>0 && --r.turn===0) {
        r.quick=false;
        r.axis ^= 1;
        // Shift unused barrel delays to the new axis.
        r.reload=[r.reload[3],...r.reload.slice(0,3)];
        emit('catch',null,i);
      }
      if(!r.turn) for(const g of [r.axis,r.axis+2]) if(!r.reload[g]) fire(s,r,i,g,emit);
    });
    s.foes=s.foes.filter(f=>{
      if(f.hp<=0) {s.kills++; emit('kill',f); return false;}
      if(f.pos<1) return true;
      s.hp=Math.max(0,s.hp-foes[f.kind][2]);
      s.lost+=foes[f.kind][2]; emit('leak',f);
      return false;
    });
    if(!s.hp) s.phase='lost';
    else if(!s.foes.length && s.next===line.length) {
      if(s.wave===waves[s.level].length-1) s.phase='won';
      else {
        s.wave++; s.phase='ready'; s.coins+=4;
        s.clock=0; s.next=0; s.used=false; s.hold=0;
        for(const r of s.rings) {
          if(r.turn) r.axis ^= 1;
          r.spring=r.quick=false;r.winding=0;
          r.turn=r.jam=0; r.reload.fill(0);
        }
      }
    }
    if(s.phase!=='live') emit(s.phase);
  }
  const stars=s=>s.phase!=='won'?0:s.lost===0?3:s.lost<=2?2:1;
  const api={rapid,windTicks,waves,foes,guns,rate,create,plan,price,duration,damage,command,tick,stars};
  if(typeof module!=='undefined' && module.exports) module.exports=api;
  else window.Starhold=api;
})();
