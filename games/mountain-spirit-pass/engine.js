(function(root){
'use strict';
const maps=root.SpiritMaps, dt=1/30;
const beasts={
  // health, speed, armor, breach, bounty, stamina drain
  f:[83,53,0,1,6,8], r:[64,93,0,1,6,6], s:[258,32,.55,2,11,17],
  w:[91,59,0,1,8,0], m:[163,42,.1,2,10,9], b:[285,44,.28,3,12,26],
  h:[180,45,.15,2,12,11], k:[2220,33,.38,10,75,38]
};
const prices=[80,70,65,95], costs=[[85,127],[70,100],[75,115],[95,140]];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function stats(t){
  const b=t.branch, l=t.level-1, max=l===2;
  switch(t.type){
    case 0: return {range:185+(b===2?l*25:0),delay:b===1?(max?.36:.48):.72,dmg:[24,b===2?56:26,b===2?98:34][l]};
    case 1: return {range:175+l*12,cap:b===1?3+l:3,guard:[158,b===1?265:210,b===1?416:280][l],delay:.82,dmg:b===2?l*18+6:6+l*3};
    case 2: return {range:144+l*10,delay:b===2?.56:.89,dmg:[34,b===2?55:44,b===2?93:67][l],area:b===1?67+l*14:44};
    case 3: return {range:167+12*l,delay:1.44,dmg:[32,b===1?60:39,b===1?99:59][l],area:60+l*9,slow:b===2?(max?.38:.5):.75};
  }
}
function schedule(map,n){
  const list=[];
  map.waves[n].forEach((wave,lane)=>[...wave].forEach((key,i)=>{
    if(key!=='.')list.push({key,lane,time:.12+i*(1.09-map.id*.032)+lane*.24});
  }));
  return list.sort((a,b)=>a.time-b.time);
}
class Battle {
  constructor(id=0,hard=false,saved){
    this.map=maps[id];
    this.events=[];
    this.s=saved||{id,hard,hp:10,gold:this.map.gold,wave:0,elapsed:0,phase:'ready',
      towers:this.map.pads.map(()=>null),enemies:[],kills:0,queue:[],uid:0,
      hero:{...this.map.near({x:507,y:287}),cool:0,cd:0},storm:0,fog:0,time:0};
    if(id===0&&!saved)this.construct(0,0,true);
  }
  emit(kind,p,attrs={}){
    this.events.push({kind,x:p.x,y:p.y,...attrs});
  }
  construct(i,type,gift=false){
    const s=this.s, p=this.map.pads[i],price=gift?0:prices[type];
    if(!p||s.towers[i]||s.gold<price||price===undefined)return false;
    const t={...p,type,branch:0,level:1,cost:price,cd:0};
    if(type===1)Object.assign(t,{rally:this.map.near(p),guard:stats(t).guard,rest:0});
    s.towers[i]=t;s.gold-=price;
    this.emit('build',p);return true;
  }
  upgrade(i,choice){
    const s=this.s,t=s.towers[i];
    if(!t||t.level===3||![1,2].includes(choice))return false;
    const amount=costs[t.type][t.level-1];
    if(s.gold<amount)return false;
    t.cost+=amount;s.gold-=amount;
    t.level++;t.branch||=choice;
    if(t.priority==='crowd'&&t.type===2&&t.branch===2)t.priority='weak';
    if(t.type===1){t.guard=stats(t).guard;t.rest=0;}
    this.emit('build',t);return true;
  }
  sell(i){
    const t=this.s.towers[i];
    if(!t)return false;
    this.s.gold+=Math.floor(t.cost*.75);
    this.s.towers[i]=null;this.emit('coin',t);return true;
  }
  rally(i,p){
    const t=this.s.towers[i],r=this.map.near(p);
    if(t?.type!==1||r.dist>65||dist(t,r)>stats(t).range)return false;
    t.rally=r;this.emit('flag',r);return true;
  }
  move(p){
    const s=this.s,h=s.hero,r=this.map.near(p);
    if(h.cool>0||r.dist>78)return false;
    this.emit('leap',h,{to:r});
    Object.assign(h,r,{cd:0});
    if(s.phase==='active'){
      h.cool=8;
      this.area(r,95,58+s.id*6,1.35);
    }
    this.emit('wind',h);return true;
  }
  cast(p){
    const s=this.s;
    if(s.phase!=='active'||s.storm>0)return false;
    s.storm=19;s.fog=0;
    this.area(p,116,112+s.id*8,1.5);
    this.emit('bolt',p);return true;
  }
  area(p,range,damage,stun){
    for(const e of this.s.enemies)if(dist(e,p)<=range){
      this.hurt(e,damage);
      e.stun=Math.max(e.stun,stun*(e.key==='k'?.42:1));
    }
  }
  launch(){
    const s=this.s;
    if(s.phase!=='ready')return false;
    s.phase='active';s.elapsed=0;
    s.queue=schedule(this.map,s.wave++);return true;
  }
  spawn({key,lane}){
    const s=this.s,[hp,speed,armor,loss,reward,drain]=beasts[key];
    const scale=(.79+s.id*.101+(s.wave-1)*.077)*(s.hard?1.22:1);
    const max=Math.round(hp*scale);
    const e={key,lane,id:++s.uid,d:0,hp:max,max,armor,loss,reward,drain,
      speed:speed*(s.hard?1.085:1),slow:0,factor:1,stun:0,bound:false,flash:0,
      age:0,ability:key==='k'?2:1.7,turn:0,warn:0,...this.map.paths[lane].at(0)};
    s.enemies.push(e);
    this.emit('spawn',e);
  }
  hurt(e,dmg,physical=false){
    if(e.hp<=0)return;
    e.hp-=dmg*(physical?1-e.armor:1);e.flash=.105;
    if(e.hp<=0){
      this.s.gold+=e.reward;this.s.kills++;
      this.emit('coin',e,{value:e.reward});
    }
  }
  ability(e){
    const s=this.s;
    if(e.key==='k'){
      const fraction=e.d/this.map.paths[e.lane].length;
      if(e.turn<2&&!e.warn&&fraction>=[.285,.615][e.turn]){
        e.warn=1.55;
        const lane=(e.lane+1)%this.map.paths.length;
        e.jump={lane,d:this.map.paths[lane].length*fraction,...this.map.paths[lane].at(this.map.paths[lane].length*fraction)};
        this.emit('warn',e.jump);
      }
      if(e.warn>0){
        e.warn-=dt;
        if(e.warn<=0){
          this.emit('warp',e,{to:e.jump});Object.assign(e,e.jump);
          e.turn++;e.warn=0;e.jump=null;
        }
      }
    }
    if(e.ability>0)return;
    if(e.key==='m'){
      e.ability=2.35;
      s.enemies.forEach(a=>{
        if(a.hp>0&&dist(a,e)<119&&a!==e&&a.hp<a.max){
          a.hp=Math.min(a.max,a.hp+Math.min(48,a.max*.21));this.emit('heal',a);
        }
      });
    }
    if(e.key==='h'||e.key==='k'){
      s.fog=Math.max(s.fog,e.key==='k'?5.5:3.8);
      e.ability=e.key==='k'?8:11;this.emit('fog',e);
    }
  }
  march(e){
    const s=this.s;
    e.bound=false;e.stack=0;e.age+=dt;e.ability-=dt;
    e.stun=Math.max(0,e.stun-dt);e.slow=Math.max(0,e.slow-dt);e.flash=Math.max(0,e.flash-dt);
    if(!e.stun)this.ability(e);
    if(e.key!=='w'){
      for(const t of s.towers){
        if(t?.type!==1||t.rest>0||dist(t.rally,e)>33)continue;
        const a=stats(t);
        if(t.caught>=a.cap)continue;
        e.stack=t.caught++;e.bound=true;
        if(!e.stun)t.guard-=dt*e.drain*(s.hard?1.16:1);
        if(t.cd<=0){
          this.hurt(e,a.dmg);t.cd=a.delay;
          this.emit('clang',e);
        }
        if(t.guard<=0){t.guard=0;t.rest=t.branch===1?3:5;this.emit('break',t.rally);}
        break;
      }
    }
    if(e.hp<=0||e.stun||e.bound||e.warn)return;
    const path=this.map.paths[e.lane];
    e.d+=dt*e.speed*(e.slow?e.factor:1)*(e.key==='b'&&e.age%4<1.2?1.85:1);
    Object.assign(e,path.at(e.d));
    if(e.d>=path.length){
      s.hp=Math.max(0,s.hp-e.loss);e.hp=0;
      this.emit('loss',e,{value:e.loss});
    }
  }
  priorities(t){
    return ['smart','front',t.type===0?'air':t.type===2&&t.branch===2?'weak':'crowd'];
  }
  retarget(i){
    const t=this.s.towers[i];
    if(!t||t.type===1||!['ready','active'].includes(this.s.phase))return false;
    const modes=this.priorities(t);
    t.priority=modes[(modes.indexOf(t.priority||'smart')+1)%modes.length];
    return true;
  }
  target(t){
    const s=this.s,a=stats(t),bow=t.type===0,blade=t.type===2,pierce=bow&&t.branch===2;
    const reach=a.range*(bow&&s.fog>0&&!pierce?.66:1);
    let pick=null,rank=-Infinity,priority=-Infinity;
    for(const e of s.enemies){
      if(e.hp<=0||dist(t,e)>reach||blade&&e.key==='w')continue;
      let proximity=e.d-this.map.paths[e.lane].length,tier=0;
      if(t.priority==='air'&&bow){
        tier=Number(e.key==='w');
      }else if(t.priority==='crowd'&&a.area){
        for(const other of s.enemies)if(other.hp>0&&(!blade||other.key!=='w')&&dist(other,e)<=a.area)tier++;
      }else if(t.priority==='weak'&&blade)tier=-e.hp;
      else if(t.priority!=='front')proximity+=(bow&&e.key==='s'?1800:0)+(bow&&e.bound?600:0);
      if(tier>priority||(tier===priority&&proximity>rank)){
        priority=tier;rank=proximity;pick=e;
      }
    }
    return pick;
  }
  attack(t){
    if(t.cd>0)return;
    const pick=this.target(t);
    if(!pick)return;
    const s=this.s,a=stats(t),bow=t.type===0,blade=t.type===2,pierce=bow&&t.branch===2;
    t.cd=a.delay;t.facing=pick.x<t.x?-1:1;
    const to={x:pick.x,y:pick.y};
    if(bow){
      this.hurt(pick,a.dmg*(pick.bound?1.75:1),!pierce&&!pick.bound);
      this.emit(pierce?'spear':'arrow',t,{to,boost:pick.bound});
    }else if(blade){
      const duel=t.branch===2;
      this.hurt(pick,a.dmg*(duel&&pick.hp<pick.max*.45?1.6:1),!duel);
      if(!duel)for(const e of s.enemies)if(e!==pick&&e.key!=='w'&&dist(pick,e)<=a.area)this.hurt(e,a.dmg*.85,true);
      this.emit('slash',t,{to,size:a.area});
    }else{
      for(const e of s.enemies)if(dist(pick,e)<=a.area){
        this.hurt(e,a.dmg);
        e.slow=t.branch===2?1.85:.9;e.factor=e.key==='k'?Math.max(.68,a.slow):a.slow;
      }
      this.emit(t.branch===1?'fire':'frost',t,{to,size:a.area});
    }
  }
  step(){
    const s=this.s;
    if(s.phase!=='active')return;
    s.elapsed+=dt;s.time+=dt;
    const h=s.hero;
    for(const [o,key] of [[s,'storm'],[s,'fog'],[h,'cool'],[h,'cd']])o[key]=Math.max(0,o[key]-dt);
    while(s.queue.length&&s.queue[0].time<=s.elapsed)this.spawn(s.queue.shift());
    for(const t of s.towers)if(t){
      t.cd-=dt;
      if(t.type===1){
        if(t.rest>0){
          t.rest=Math.max(0,t.rest-dt);
          if(!t.rest)t.guard=stats(t).guard;
        }else if(!t.caught)t.guard=Math.min(stats(t).guard,t.guard+dt*10);
        t.caught=0;
      }
    }
    for(const e of s.enemies)this.march(e);
    if(!h.cd){
      const target=s.enemies.find(e=>e.hp>0&&e.key!=='w'&&dist(e,h)<85);
      if(target){
        h.cd=.82;h.facing=target.x<h.x?-1:1;
        this.emit('windCut',h,{to:{x:target.x,y:target.y}});
        for(const e of s.enemies)if(dist(e,h)<85&&e.key!=='w')this.hurt(e,22+s.id*2.3);
      }
    }
    for(const t of s.towers)if(t&&t.type!==1)this.attack(t);
    s.enemies=s.enemies.filter(e=>e.hp>0);
    if(s.hp<=0)s.phase='lost';
    else if(!s.queue.length&&!s.enemies.length){
      if(s.wave===this.map.waves.length)s.phase='won';
      else{
        s.phase='ready';s.gold+=48;s.fog=0;h.cool=0;s.storm=Math.max(0,s.storm-6);
        for(const t of s.towers)if(t){
          t.cd=0;
          if(t.type===1){t.guard=stats(t).guard;t.rest=0;}
        }
      }
    }
  }
}
root.SpiritPass={Battle,dt,maps,stats,dist,beasts,prices,costs,schedule};
})(globalThis);

