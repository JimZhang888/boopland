/* Fixed step, 120 ticks/s. All distances are in units of the illustrated ring.
   Positive lean and stride are always relative to the wrestler's facing. */
(() => {
  'use strict';
  const HZ = 120, LIMIT = 301, PALMS = 208;
  const clamp = (n,a,b) => Math.max(a,Math.min(n,b));
  const ease = t => t*(2-t);
  // Beats after regaining balance, jitter, early tap rate, reaction to a stumble.
  const tour = [
    [[39,63,49,64], 13, .23, 36],
    [[20,28,72], 12, .17, 34],
    [[51,18,54,18], 12, .14, 31],
    [[21,18,21,35], 9, .12, 30],
    [[14,46,14,22], 9, .13, 26],
    [[36,15,28,15], 7, .08, 23],
    [[11,13,38,11], 6, .09, 20],
    [[11,24,8,21,10], 5, .045, 17]
  ];
  const fighter = side => ({
    side, dir:side ? -1 : 1, x: side ? 191 : -191, pose:'stand',
    age:0, life:0, air:0, stride:0, from:0, distance:0, last:-100,
    hits:0, clean:0, misses:0, steps:0
  });
  // The same seed plus the same input stream always gives the same bout.
  function create(stage,duo,seed=Math.floor(Math.random()*4294967296)) {
    const g = {stage, duo, seed, tick:0, result:null, freeze:0,
      f:[fighter(0),fighter(1)], events:[], beat:0, plan:0};
    g.plan = 23 + Math.round(random(g)*26) + (7-stage)*4;
    return g;
  }
  function random(g){
    g.seed = (Math.imul(g.seed,1664525)+1013904223)>>>0;
    return g.seed/4294967296;
  }
  function event(g, kind, i, extra) {
    g.events.push({kind,i,x:g.f[i].x,...extra});
  }
  function pose(f,name,life,move,air=0){
    f.pose=name; f.age=0; f.life=life; f.air=air;
    f.distance=move*f.dir; f.from=f.x;
  }
  const ready = f => f.pose === 'stand';
  const attacking = f => f.pose==='hop' && f.age<=f.air-5;
  const parrying = f => f.pose==='parry' && f.age<29;
  const exposed = f => !ready(f) && !attacking(f) && !parrying(f);
  // A planted stance blocks indefinitely. Committing to a parry trades
  // that safety for a brief reversal and a punishable recovery on a miss.
  function parry(g,i){
    const f=g.f[i];
    if(!ready(f) || g.tick-f.last<11)return;
    f.last=g.tick;
    pose(f,'parry',70,0);
    event(g,'tap',i);
    if(i===1&&!g.duo)schedule(g);
  }
  function schedule(g){
    const [beats,spread,error] = tour[g.stage], b=g.f[1];
    const delay=beats[g.beat++ % beats.length] + Math.round((2*random(g)-1)*spread);
    const mistake = b.pose!=='slip' && random(g) < error;
    g.plan = g.tick+b.life+(mistake ? -14 : Math.max(3,delay));
  }
  function tap(g,i){
    const f=g.f[i];
    if(g.result!==null || g.freeze || g.tick-f.last<11) return false;
    f.last=g.tick;
    if(ready(f)){
      f.steps++;
      // A vibrating lid and the travel left after a collision change the landing.
      const wave=Math.sin((g.tick+f.x*f.dir)*.054);
      const air=41+Math.round(wave*4);
      f.stride=87+wave*8;
      pose(f,'hop',air+29+Math.round(wave*6),f.stride,air);
      event(g,'tap',i);
    } else {
      // One missed beat makes the paper pivot onto the back tab. More taps
      // keep it there but cannot retrigger a full slide on every frame.
      if(f.pose==='slip' && f.age<39) return false;
      f.misses++;
      const drift=f.pose==='hurt'? Math.abs(f.from+f.distance-f.x) : 0;
      pose(f,'slip',68,-18-drift,13);
      event(g,'slip',i);
    }
    if(i===1 && !g.duo) schedule(g);
    return true;
  }
  function cpu(g){
    const [a,b] = g.f, react=tour[g.stage][3];
    // The CPU sees only the poses on the table. Its short crouch telegraphs
    // the next beat. Later rivals can also wait for a long jump to crest.
    if(ready(b) && g.stage>=2 && exposed(a) && a.age===1)
      g.plan=Math.min(g.plan,g.tick+react);
    if(ready(b) && g.stage>=4 && g.tick>95 && a.pose==='hop' && a.age===5 &&
       b.x-a.x > PALMS+59 && (g.stage===5 || g.stage===7 || g.beat%2))
      g.plan=g.tick+react-6;
    if(ready(b) && g.stage>=4 && attacking(a) && a.age===5 &&
       b.x-a.x<PALMS+64 && b.x-a.x>PALMS+22 && random(g)<.15+(g.stage-4)*.06){
      parry(g,1);
    } else if(g.tick>=g.plan) tap(g,1);
  }
  function move(g,f) {
    if(ready(f)){f.age++;return;}
    f.age++;
    const phase=f.pose==='hop' ? clamp((f.age-4)/(f.air-4),0,1) : Math.min(f.age/Math.min(f.life,34),1);
    f.x=f.from+f.distance*ease(phase);
    if(f.age===f.air) event(g,'land',f.side);
    if(f.age>=f.life){
      pose(f,'stand',0,0);
      event(g,'ready',f.side);
    }
  }
  function bounce(g){
    for(const f of g.f){
      const offset = f.age-g.f[1-f.side].age;
      f.rebound = 48+Math.round(10*random(g))+Math.round(.55*offset);
    }
    for(const f of g.f) pose(f,'recoil',f.rebound,-31,23);
    if(!g.duo) schedule(g);
    event(g,'clash',0,{x:(g.f[0].x+g.f[1].x)*.5});
    g.freeze=6;
  }
  function shove(g,i,counter){
    const w=g.f[i], d=g.f[1-i];
    const strong=counter || exposed(d);
    const force = (strong ? d.pose==='slip'?106:88 : 39) * clamp(1+(g.tick-900)/1120,1,2.5);
    const lag=Math.round(random(g)*12);
    w.hits++;
    if(strong) w.clean++;
    const point=(w.x+d.x)*.5;
    // Blocking loses ground, but puts the planted defender back on both
    // feet before the attacker. A clean hit reverses this advantage.
    pose(w,'drive',strong?65+lag:75+lag,force-(strong?29:24),27);
    pose(d,'hurt',strong?74+lag:41+lag,-force,strong?32:14);
    if(!g.duo) schedule(g);
    event(g,strong?'smash':'block',i,{x:point,counter});
    g.freeze=strong?8:4;
  }
  function collision(g){
    const [a,b]=g.f;
    const left=attacking(a) && a.age>=6, right=attacking(b) && b.age>=6;
    if(!left && !right) return;
    const reach=f=>attacking(f) ? Math.min(1,f.age/10)*18 : 0;
    if(b.x-a.x>PALMS+reach(a)+reach(b)) return;
    if(left && parrying(b)) return shove(g,1,true);
    if(right && parrying(a)) return shove(g,0,true);
    if(attacking(a) && attacking(b)){
      // Fresh lift beats the descending hand. Similar steps rebound evenly.
      if(Math.abs(a.age-b.age)<=12) bounce(g);
      else shove(g,a.age<b.age ? 0 : 1,true);
    } else shove(g,left ? 0 : 1,false);
  }
  function step(g,mask=0){
    if(g.result!==null) return;
    if(g.freeze>0){g.freeze--;return;}
    g.tick++;
    if(mask&4) parry(g,0);
    else if(mask&1) tap(g,0);
    if(g.duo){
      if(mask&8) parry(g,1);
      else if(mask&2) tap(g,1);
    }
    else cpu(g);
    for(const f of g.f) move(g,f);
    collision(g);
    const left=g.f[0].x<=-LIMIT, right=g.f[1].x>=LIMIT;
    if(left||right){
      g.result=left&&right?2:left?1:0;
      event(g,'out',left?0:1);
    }
  }
  globalThis.PaperDuel = {create,step,ready,attacking,parrying,exposed,HZ,LIMIT,PALMS,total:tour.length};
})();
