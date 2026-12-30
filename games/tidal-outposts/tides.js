/* A chart is two shore profiles, pairs of moorings and a written sailing order.
   All times are in simulation seconds. Geometry and state contain no DOM objects. */
const Tides = (() => {
  'use strict';
  const dt = 1 / 40;
  const hp = 6;
  const guns = [
    {price:55, up:[52,88], damage:[14,24,38], delay:[.45,.42,.38], range:[166,177,190]},
    {price:75, up:[60,95], damage:[27,47,75], delay:[1.34,1.22,1.14], range:[157,170,185]},
    {price:45, up:[45,70], damage:[9,16,25], delay:[.84,.77,.69], range:[157,171,185]}
  ];
  const bestiary = {
    c: {life:47, speed:62, loss:1, reward:4},
    f: {life:32, speed:99, loss:1, reward:3},
    h: {life:104, speed:48, loss:2, reward:6, armor:5},
    j: {life:63, speed:57, loss:1, reward:5},
    s: {life:16, speed:82, loss:1, reward:0},
    k: {life:640, speed:36, loss:6, reward:18, armor:4}
  };
  // Distances from the outer edge at x = 0, 110, … 550.
  // Negative berth coordinates put the buoy on the outer side of the lane.
  // Lowercase groups sail to the beach, uppercase groups to the bay.
  const charts = [
    [[114,128,201,168,105,151],[143,175,117,97,180,178],[-204,450],110, .78, 7.8,
      ['cccc FFFF','ccfcc CCFCC','cccc FFFCC cccfc']],
    [[134,197,164,75,136,204],[80,114,211,167,82,129],[117,-275,494],130, 1, 5.4,
      ['FFFFF cccc','ccccc CFFFFF','FFCCF ccfcc FFFFC']],
    [[201,150,81,110,201,147],[156,81,87,199,160,76],[99,248,-486],155, 1.07, 6,
      ['ccch CCCC','HCCF ffccc','ccchc HFFFC','CCCHC hccff FFHFC']],
    [[99,70,174,192,89,106],[185,123,79,134,206,159],[88,288,473],169, 1.13, 5.7,
      ['fffccc CCCCC','CCCHF ffffff','chccf FFHCC','kccc FFCFF ccc']],
    [[131,210,159,80,121,201],[90,166,203,100,86,175],[143,-296,486],150, 1.2, 5,
      ['FJJF ccccc','ccjc CJCCF','fchfc JJFFF','JJCHC fffjf HCCJC']],
    [[70,164,209,125,80,189],[167,83,108,204,171,81],[80,224,-365,505],185, 1.29, 4.7,
      ['hhcc CFFFCC','FFFJF jjfcc','ffhhf CHJCC','HHCFF ccjjc FFFHH']],
    [[183,172,77,146,208,114],[143,70,172,193,91,129],[-111,288,470],188, 1.32, 4.5,
      ['cchcc CJJCC','JFFFC fhhfc','hchfc CCFFF fjfjf','HHJCC jcccf FHHFF']],
    [[105,90,201,156,70,161],[74,196,153,93,182,199],[82,-214,348,506],216, 1.4, 4.45,
      ['JJFCC hccff','hccjh FFFFFF','FHFHJ jccjj HHH','KJJF hchcc FFFJF']],
    [[78,180,101,83,190,178],[192,138,70,161,179,89],[105,273,-447],205, 1.46, 4.2,
      ['ccfcc FFFJC','hhjcc HCCCC','CCCHJ jffhj CFFF','jjccj HFFHJ hhff','HJJCC ffffff CJHHC']],
    [[178,91,147,210,123,71],[105,192,135,66,127,210],[84,220,358,510],235, 1.52, 4.1,
      ['CHCHC jcjcf','ffjff CHJHF','hhjjc FFHCC fffjj','FFFFF hchch JCJCJ','kchf FFHJF hhjjf']],
    [[109,202,109,70,159,214],[74,113,199,161,89,143],[102,-235,365,502],245, 1.55, 4.05,
      ['hchcc CJFFC','JJHFF fhhff','cjjcf HHHFF jjffc','HJFJH jhcjh FFFFF','KFFH jjhfj FHHHJ']],
    [[125,77,160,207,105,124],[176,121,72,165,210,106],[98,-235,373,501],265, 1.63, 3.95,
      ['fffhh JJJCF','CHHCF hhjjf FFF','jjhcc HFFHJ fhfhf','HHHJC cjjjh KFFFC','kfjhc FHHFC chhjj KFFJ']]
  ];
  const mix = (a,b,t) => a+(b-a)*t;
  function path(profile, side) {
    const xs=[-27,0,110,220,330,440,550,630], ys=[profile[0],...profile,276];
    const points=[];
    let distance=0;
    for(let i=1;i<xs.length;i++) {
      for(let x=xs[i-1]+(i===1?0:1);x<=xs[i];x++){
        const u=(x-xs[i-1])/(xs[i]-xs[i-1]);
        const v=mix(ys[i-1],ys[i],u*u*(3-2*u));
        const y=side?552-v:v;
        if(points.length) distance+=Math.hypot(1,y-points[points.length-1].y);
        points.push({x,y,d:distance});
      }
    }
    return {points,length:distance};
  }
  function point(line,d) {
    let a=0,b=line.points.length-1;
    while(b-a>1) {
      const m=(a+b)>>1;
      if(line.points[m].d>d)b=m;
      else a=m;
    }
    const l=line.points[a],r=line.points[b],f=Math.max(0,Math.min(1,(d-l.d)/(r.d-l.d)));
    return {x:mix(l.x,r.x,f),y:mix(l.y,r.y,f)};
  }
  function chart([north,south,cols,coins,power,spacing,order],index) {
    const paths=[path(north,0),path(south,1)];
    const sites=cols.map(c=>paths.map((p,side)=>{
      const x=Math.abs(c), y=p.points[x+27].y;
      const v=side?552-y:y;
      const outer=v>147 || (v>133 && c<0);
      const z=outer?Math.max(61,v-101):Math.min(222,v+100);
      return {x,y:side?552-z:z};
    }));
    const waves=order.map((groups,w)=> {
      let time=0;
      return groups.split(' ').map((g,i)=>{
        const lane=Number(g[0]===g[0].toUpperCase());
        const gap=Math.max(.54,.94-index*.028-w*.034);
        const pack={time,lane,units:[...g.toLowerCase()],gap};
        time+=Math.max(spacing, gap*g.length+.42);
        return pack;
      });
    });
    return {paths,sites,coins,power,waves};
  }
  const maps=charts.map(chart);
  function create(index) {
    const m=maps[index];
    return {index,wave:0,phase:'ready',coins:m.coins,hp,kills:0,
      towers:m.sites.map(()=>null),enemies:[],nextId:1,gate:0,flash:0,
      clock:0,pack:0,spawned:0,tide:m.waves[0][0].lane};
  }
  const wave=s=>maps[s.index].waves[s.wave];
  const position=t=>t.to+(t.from-t.to)*(t.trip/.85);
  function seat(s,i) {
    const [a,b]=maps[s.index].sites[i];
    return {x:a.x,y:mix(a.y,b.y,position(s.towers[i]))};
  }
  function move(t,lane,instant=false) {
    if(!t.raft||t.to===lane)return;
    t.from=position(t);
    t.to=lane;
    t.trip=instant?0:.85;
  }
  function change(s,lane,instant=false) {
    s.tide=lane;
    for(const t of s.towers)if(t&&!t.lock)move(t,lane,instant);
  }
  const cost=t=>guns[t.type].price+guns[t.type].up.slice(0,t.lv).reduce((a,b)=>a+b,0);
  const refund=(s,t)=>Math.floor(cost(t)*(s.phase==='ready'?1:.7));
  const strength=t=>Math.round(guns[t.type].damage[t.lv]*(t.raft?(t.lock?1.14:1):1.45));
  const range=t=>guns[t.type].range[t.lv];
  function act(s,cmd,i,type,raft,lane) {
    if(s.phase!=='ready'&&s.phase!=='sail')return false;
    const t=s.towers[i];
    switch(cmd) {
      case 'build':
        if(t!==null||!guns[type]||s.coins<guns[type].price||![0,1].includes(lane))return false;
        s.coins-=guns[type].price;
        s.towers[i]={type,raft,lv:0,lock:false,to:lane,from:lane,trip:0,cool:0,oar:0};
        break;
      case 'up':
        if(!t||t.lv===2||s.coins<guns[t.type].up[t.lv])return false;
        s.coins-=guns[t.type].up[t.lv++];
        break;
      case 'sell':
        if(!t)return false;
        s.coins+=refund(s,t);
        s.towers[i]=null;
        break;
      case 'lock':
        if(!t?.raft)return false;
        t.lock=!t.lock;
        break;
      case 'move':
        if(!t?.raft||t.trip||t.oar)return false;
        move(t,1-t.to,s.phase==='ready');
        t.oar=s.phase==='ready'?0:3;
        break;
      case 'start':
        if(s.phase!=='ready'||!s.towers.some(Boolean))return false;
        s.phase='sail';
        break;
      case 'mark':
        if(s.phase!=='sail'||(type!==0&&!s.enemies.some(e=>e.id===type)))return false;
        s.mark=s.mark===type?0:type;
        break;
      case 'gate':
        if(s.phase!=='sail'||s.gate||!s.enemies.length)return false;
        s.gate=14;
        s.flash=1;
        for(const e of s.enemies){
          e.push=e.kind==='k'?51:112;
          e.soak=3;
        }
        break;
      default:return false;
    }
    return true;
  }
  function spawn(s,kind,lane,d=0) {
    const b=bestiary[kind];
    const max=Math.round(b.life*maps[s.index].power*(1+s.wave*.15));
    const e={id:s.nextId++,kind,lane,d,max,hp:max,push:0,soak:0,chill:0,slow:0,hit:0};
    Object.assign(e,point(maps[s.index].paths[lane],d));
    s.enemies.push(e);
  }
  const down=x=>Math.max(0,x-dt);
  function tick(s,fx=()=>{}) {
    if(s.phase!=='sail')return;
    const paths=maps[s.index].paths,groups=wave(s);
    s.clock+=dt;
    s.gate=down(s.gate);
    s.flash=down(s.flash);
    if(groups[s.pack+1] && s.clock>=groups[s.pack+1].time) {
      s.pack++;
      s.spawned=0;
      change(s,groups[s.pack].lane);
      fx('tide');
    }
    const g=groups[s.pack];
    if(s.spawned<g.units.length && s.clock>=g.time+s.spawned*g.gap) {
      spawn(s,g.units[s.spawned++],g.lane);
    }
    for(const e of s.enemies) {
      const b=bestiary[e.kind];
      e.chill=down(e.chill);
      e.hit=down(e.hit);
      e.soak=down(e.soak);
      if(e.push>0) {
        e.d=Math.max(0,e.d-Math.min(240*dt,e.push));
        e.push=Math.max(0,e.push-240*dt);
      } else {
        const rush=e.kind==='k'&&e.hp<e.max*.4?1.32:1;
        e.d+=dt*b.speed*rush*(1-(e.chill?e.slow:0));
      }
      Object.assign(e,point(paths[e.lane],e.d));
      if(e.d>=paths[e.lane].length) {
        e.escaped=true;
        s.hp=Math.max(0,s.hp-b.loss);
        fx('leak',e,b.loss);
        if(!s.hp){s.phase='lost';return;}
      }
    }
    s.enemies=s.enemies.filter(e=>!e.escaped);
    s.towers.forEach((t,i)=>{
      if(!t)return;
      t.cool=down(t.cool);
      t.trip=down(t.trip);
      t.oar=down(t.oar);
      if(t.trip||t.cool)return;
      const origin=seat(s,i);
      let target,least=Infinity;
      for(const e of s.enemies){
        if(e.hp<=0||e.x<16||Math.hypot(origin.x-e.x,origin.y-e.y)>range(t))continue;
        // A marked target wins priority only inside this gun's reach.
        if(e.id===s.mark){target=e;break;}
        const left=(paths[e.lane].length-e.d)/bestiary[e.kind].speed;
        if(left<least){target=e;least=left;}
      }
      if(!target)return;
      t.cool=guns[t.type].delay[t.lv];
      const radius=[0,75+t.lv*10,55+t.lv*12][t.type];
      fx('fire',origin,target,t,i,radius);
      for(const e of s.enemies){
        if(e!==target && (!radius||Math.hypot(e.x-target.x,e.y-target.y)>radius))continue;
        const armor=t.type!==0?0:bestiary[e.kind].armor||0;
        const damage=Math.max(1,strength(t)-armor);
        e.hp-=Math.round(damage*(e.soak?1.35:1));
        e.hit=.13;
        if(t.type===2){
          e.chill=1.5;
          e.slow=(.36+t.lv*.08)*(e.kind==='k'?.55:1);
        }
      }
    });
    const dead=s.enemies.filter(e=>e.hp<=0);
    if(dead.length) {
      s.enemies=s.enemies.filter(e=>e.hp>0);
      for(const e of dead) {
        const bounty=bestiary[e.kind].reward;
        s.coins+=bounty;
        s.kills++;
        fx('sink',e,bounty);
        if(e.kind==='j')for(const offset of [0,-32])spawn(s,'s',e.lane,Math.max(0,e.d+offset));
      }
    }
    if(s.mark&&!s.enemies.some(e=>e.id===s.mark))s.mark=0;
    if(!s.enemies.length&&s.pack===groups.length-1&&s.spawned===g.units.length) {
      if(s.wave===maps[s.index].waves.length-1){s.phase='won';return;}
      s.phase='ready';
      s.wave++;
      s.coins+=28;
      s.pack=s.spawned=s.clock=s.gate=s.flash=0;
      change(s,wave(s)[0].lane,true);
      for(const t of s.towers)if(t)t.trip=t.oar=t.cool=0;
    }
  }
  return {maps,dt,hp,guns,bestiary,wave,create,act,tick,seat,range,strength,refund,point};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Tides;
