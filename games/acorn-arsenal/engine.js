/* Fixed-step simulation. A batch always has exactly one owner, from the
   splitter queue through the press and belt to the muzzle. */
(function(root) {
  'use strict';
  const fauna = {
    r:[1,6,1], a:[2,7,1], s:[4,7.8,2], f:[1,3.9,1],
    x:[1,5,1], h:[6,8,2], k:[16,12,4], q:[24,14,4]
  };
  // Stock, spawn beat, then one score per destination. A dot is a rest.
  // x crosses from an adjacent road. Simultaneous entries use staggered files.
  const levels = [
    [
      [8,1.65,'aaa','rr'],
      [10,1.4,'rrr.r','a.aa'],
      [12,1.35,'ar.ra','ra.ar']
    ],[
      [8,1.4,'ss','rrrr'],
      [10,1.25,'rra.r.r','s.s'],
      [12,1.45,'s.rrs','rrs.rr']
    ],[
      [10,.42,'ffffff','s..s'],
      [12,.43,'s..s..s','ffffff'],
      [16,.5,'ffff.ffs','s..rrrr..s']
    ],[
      [12,1.1,'rr.rr','ss','aa'],
      [16,.77,'ss.s','ff.ff.ff','r..a.r'],
      [18,.95,'ar.ra','s..sss','rrrr']
    ],[
      [14,1.25,'hh','rr.rr','s.s.s'],
      [16,.88,'f.ff.fff','h.h.h','aa'],
      [18,.84,'s.ss','ffff.ff','hh..h']
    ],[
      [16,1.12,'xx.x.x','s..s','a..a.s'],
      [18,.85,'r.x.s.x.r','h.h.h','xxx.xx.x'],
      [22,.428,'xx.xx.x.x','h...h..s','sf.f.xx.s'],
      [20,.75,'h.h..h','x.xx.x..s','s..xx..s']
    ],[
      [20,.9,'aaaa','ss..rr','ff.ff.ff'],
      [20,.92,'rr.h.h','s..s..s','ax.xa.x.x'],
      [20,.8,'ff.ff.s.ff','aa..xx.a','h.h'],
      [20,.93,'s..xx.s','k','fff...fff']
    ],[
      [18,.42,'ffff.ffff','ss..s','h...h'],
      [20,.43,'hh..hh','fff.fff','ff.ff.ff'],
      [24,.44,'xx.xxx.xxx','h.h..h','fff.ff.ff.f'],
      [24,.4,'s..s.s.s','ffff.ffff','hh...xx..h']
    ],[
      [16,.8,'rr.s.rr','h.h.h','s..s'],
      [22,.46,'h...hh','fff.fff.ff','a..s..s.a'],
      [24,.49,'s..fff.s.fff','s..s..s','hhhh'],
      [24,.4,'k','ff.xx.ff.xx','s...hh']
    ],[
      [18,.72,'ff.xx.ff','s..s.s','h...h.h'],
      [22,.38,'h.h.h.h','xx.x.xx..s.x','fff.fff'],
      [24,.43,'s..ss.s','ffff.ffff','hh..h.h'],
      [26,.39,'x.x.ff.s.s.ff','hh..h..h','s..f.f.fff.f']
    ],[
      [20,.68,'a.a.a.s','s..xx..s','hh..h'],
      [24,.4,'fff.fff.ff','h.h.h.h','xx..s..xx.s'],
      [26,.38,'h.h..h.h','ss..xx...ss','ffff.ffff'],
      [28,.52,'fffff.fffff','k..s','s..xx...ss']
    ],[
      [22,.7,'ss..s.s','fff.fff.ff','h..hh'],
      [28,.46,'fff.fff.ffff','h.h..h.h','xx..s.ss.xx'],
      [28,.39,'hs..h..sh','xxxx..xx..xx','ffff.ffff'],
      [28,.38,'ff.ff..s.ffff','ss..s.s','h..h.h.h'],
      [32,.37,'fff.xx..s.fff','q..........s....s....s','s..xx..ff..s']
    ]
  ];
  const mods = index => +(index>=2) + +(index>=4) + +(index>=7);
  const DT=1/60;
  // Later sieges have a second wagon. Stop at its arrival so speed never
  // penalizes a player for taking time to route the new stock.
  function shipment(level,wave){
    return level>=8&&(wave%2===1||level===11&&wave===4)?Math.min(8,4+(level-8)*2):0
  }
  function make(level=0, wave=0, life=4, gear) {
    const [stock, beat, ...lines] = levels[level][wave];
    let id=0;
    const lanes = lines.map((line,lane)=>({
      mod:gear?.[lane]||0, cool:0, ammo:[],
      bugs:[...line].flatMap((kind,i)=> {
        if(kind==='.')return [];
        const hp=fauna[kind][0], at=i*beat;
        const from=kind==='x' ? (lane===1 ? i%2*2 : 1) : lane;
        return [{kind,hp,id:id++,at,from,p:0}];
      })
    }));
    const reserve=shipment(level,wave);
    return {level,wave,life,entryLife:life,phase:'plan',time:0,stock:stock-reserve,lanes,
      reserve,drop:false,
      nextId:0,mode:0,auto:false,turn:0,queue:[],belt:[],clock:0,flash:0,
      freeze:0,used:false,shots:[],kills:0,total:id,fired:0,lost:-1};
  }
  const ended = s=>s.phase==='win'||s.phase==='loss'||s.phase==='clear';
  function tally(s,i) {
    const counts=[0,0],inbound=[0,0];
    for(const item of s.lanes[i].ammo)counts[item.type]++;
    for(const line of [s.queue,s.belt]) for(const item of line)if(item.lane===i)inbound[item.type]++;
    return {counts,inbound,all:counts.map((n,j)=>n+inbound[j])};
  }
  function order(s,lane,automatic=false) {
    if(!s.lanes[lane]||ended(s)||!s.stock||s.stock<1+s.mode)return false;
    if(!automatic)s.auto=false;
    const n=s.mode?1:Math.min(2,s.stock);
    s.stock-=n*(1+s.mode);
    s.turn=lane;
    const batch=++s.nextId;
    for(let j=0;j<n;j++)s.queue.push({batch,lane,type:s.mode});
    if(s.stock<=s.mode)s.auto=false;
    return true;
  }
  function recall(s,lane) {
    if(ended(s))return;
    s.auto=false;
    // Without a lane, rewind the most recently placed batch during planning.
    const lines=[s.queue,s.belt,...s.lanes.map(l=>l.ammo)];
    if(lane===undefined&&s.phase!=='plan')return;
    let last=-1;
    if(lane===undefined)for(const line of lines)for(const o of line)last=Math.max(last,o.batch);
    for(const line of lines)for(let j=line.length-1;j>=0;j--){
      const item=line[j];
      if(lane===undefined?item.batch===last:item.lane===lane){
        line.splice(j,1);
        s.stock+=1+item.type;
      }
    }
  }
  // Pass a single loaded shell straight across. Its batch and caliber
  // stay intact so recall, undo and the material ledger remain exact.
  function relay(s,from,lane,type) {
    if(ended(s)||from===lane||!s.lanes[from]||!s.lanes[lane])return false;
    const rack=s.lanes[from].ammo,index=rack.findIndex(o=>o.type===type);
    if(index<0)return false;
    const [item]=rack.splice(index,1);
    const delay=Math.abs(from-lane)===1?.4:.65;
    s.belt.push({...item,from,lane,t:1.2-delay,delay});
    return true;
  }
  function refit(s,i,mod) {
    if(s.phase!=='plan'||!s.lanes[i]||mod>mods(s.level)||mod<0)return;
    const old=s.lanes[i].mod, other=s.lanes.find(l=>l.mod===mod);
    if(other&&mod)other.mod=old;
    s.lanes[i].mod=mod;
  }
  function launch(s) {
    if(s.phase==='plan'){s.phase='fight';return true}
    return false;
  }
  function brake(s) {
    if(s.phase==='fight'&&!s.used&&s.level>=3){s.used=true;s.freeze=3;return true}
    return false;
  }
  function tick(s,emit=()=>{}) {
    if(ended(s))return;
    s.flash=Math.max(0,s.flash-DT);
    s.clock=Math.max(0,s.clock-DT);
    if(s.auto&&!s.queue.length&&!s.clock){
      if(!order(s,(s.turn+1)%s.lanes.length,true))s.auto=false;
    }
    if(s.queue.length&&!s.clock) {
      const item=s.queue.shift();
      s.clock=item.type?.51:.275;
      s.flash=s.clock;
      s.belt.push({...item,t:0});
      emit('press',item.lane);
    }
    for(let j=s.belt.length-1;j>=0;j--){
      const item=s.belt[j];
      item.t+=DT;
      if(item.t>=1.2){
        s.belt.splice(j,1);
        delete item.delay;
        delete item.from;
        s.lanes[item.lane].ammo.push(item);
        emit('load',item.lane,item.type);
      }
    }
    if(s.phase!=='fight')return;
    s.freeze=Math.max(0,s.freeze-DT);
    if(!s.freeze)s.time+=DT;
    if(s.reserve&&s.time+1e-6>=3){
      s.stock+=s.reserve;s.reserve=0;s.drop=true;
      emit('delivery')
    }
    for(const [i,l] of s.lanes.entries()) {
      l.cool=Math.max(0,l.cool-DT);
      for(const bug of l.bugs)if(bug.at<=s.time&&!s.freeze){
        const charge=(bug.kind==='q'||bug.kind==='k')&&bug.hp<=fauna[bug.kind][0]/2;
        bug.p+=DT/fauna[bug.kind][1]*(l.mod===3?.6:1)*(charge?2.3:1);
      }
      // Damage is reserved when a projectile leaves the barrel. A beetle
      // marked for the last hit cannot leak or draw another shot mid-flight.
      for(let j=l.bugs.length-1;j>=0;j--){
        const b=l.bugs[j];
        if(b.hp>0&&b.p>=1) {
          s.life=Math.max(0,s.life-fauna[b.kind][2]);
          l.bugs.splice(j,1);
          s.lost=i;
          emit('leak',i,b);
          if(!s.life){s.phase='loss';return}
        }
      }
      if(l.cool||!l.ammo.length)continue;
      let target=null;
      for(const b of l.bugs){
        if(b.hp<=0||b.p<(b.kind==='x'?.46:.2))continue;
        if(!target||b.p>target.p)target=b;
      }
      if(!target)continue;
      const ideal=+(target.hp>=2);
      let n=l.ammo.findIndex(o=>o.type===ideal);
      if(n===-1){
        // Conserve the other caliber if the preferred one is on its way.
        if(target.p<.83&&tally(s,i).inbound[ideal])continue;
        n=0;
      }
      const {type}=l.ammo.splice(n,1)[0];
      l.cool=l.mod===1?.48:1.08;
      target.hp-=type?(l.mod===2?6:4):1;
      s.shots.push({lane:i,id:target.id,type,t:0,duration:.08+(1-target.p)*.22});
      s.fired+=1+type;
      emit('shoot',i,type);
    }
    for(let j=s.shots.length-1;j>=0;j--){
      const shot=s.shots[j];
      shot.t+=DT;
      if(shot.t<shot.duration)continue;
      s.shots.splice(j,1);
      const {bugs}=s.lanes[shot.lane], idx=bugs.findIndex(b=>b.id===shot.id);
      if(idx<0)continue;
      const b=bugs[idx];
      emit('hit',shot.lane,b,shot.type);
      if(b.hp<=0){bugs.splice(idx,1);s.kills++}
    }
    if(s.lanes.every(l=>!l.bugs.length)){
      s.phase=s.wave+1===levels[s.level].length?'win':'clear';
      s.auto=false;
    }
  }
  function next(s){
    return make(s.level,s.wave+1,s.life,s.lanes.map(l=>l.mod));
  }
  function medals(s){return s.life===4?3:s.life>=2?2:1}
  root.Arsenal={make,order,recall,relay,refit,launch,tick,brake,tally,ended,levels,mods,fauna,shipment,next,medals,DT};
})(typeof window==='undefined'?module.exports:window);
