/* Simulation uses a fixed clock. All positions and times are in map units and seconds. */
(function (root) {
  'use strict';
  const dt = 1 / 40, life = 8;
  const wards = [
    { cost:30, range:149, delay:1.02, power:[9,18,31] },
    { cost:40, range:147, delay:1.08, power:[14,27,46] },
    { cost:50, range:156, delay:1.26, power:[27,50,84] },
    { cost:35, range:142, delay:1.42, power:[12,23,40] }
  ];
  const monsters = { // vitality, pace, gate damage, element absorbed
    f:[1,78,1,-1], r:[0.78,119,1,-1], w:[1.72,59,2,0],
    i:[1.12,85,1,1], t:[1.18,90,1,2], b:[6.8,48,8,-1]
  };
  // Routes with a common prefix or suffix share exactly the same line segments.
  function route(points) {
    const nodes = [];
    const add = (x,y) => {
      const p=nodes[nodes.length-1];
      nodes.push({x,y,d:p?p.d+Math.hypot(x-p.x,y-p.y):0});
    };
    points.forEach(([x,y],i)=>{
      if (!i || i===points.length-1) return add(x,y);
      const edge = ([a,b]) => {
        const k=Math.min(.42,68/Math.hypot(a-x,b-y));
        return [x+(a-x)*k,y+(b-y)*k];
      };
      const [a,b]=edge(points[i-1]),[c,d]=edge(points[i+1]);
      for(let j=0;j<=12;j++) {
        const u=j/12,v=1-u;
        add(v*v*a+2*u*v*x+u*u*c,v*v*b+2*u*v*y+u*u*d);
      }
    });
    return {nodes,length:nodes[nodes.length-1].d};
  }
  const levels=[];
  function map(coin,pads,pools,paths,waves) {
    levels.push({coin,pads,pools,paths:paths.map(route),waves:waves.map(([hp,gap,units])=>{
      const list=[];
      units.split('/').forEach((group,lane)=>{
        let at=lane*.42;
        for (const type of group) {
          if(type!==' ') list.push({type,lane,at});
          at+=gap;
        }
      });
      list.sort((a,b)=>a.at-b.at);
      return {hp,list};
    })});
  }
  map(120,[[159,208],[344,207],[528,208],[516,420],[330,422],[187,423]],[],[
    [[46,100],[620,100],[620,314],[99,314],[99,527],[650,527]]
  ],[
    [63,1.14,'fffff'],[99,.89,'fffr rffrr'],[144,.77,'frffr rfrffrr']
  ]);
  map(135,[[137,204],[332,219],[539,165],[536,536],[285,429],[181,451]],[],[
    [[46,89],[437,90],[437,263],[642,263],[642,398],[369,320],[85,333],[85,573],[435,552],[427,467],[555,455],[660,449]]
  ],[
    [87,.94,'rrffrrff'],[128,.72,'fffrfr rrrrff'],[172,.61,'rrrffff rrffrrrr']
  ]);
  map(145,[[183,172],[367,217],[545,196],[440,383],[266,413],[62,468],[606,450]],[[458,288,86]],[
    [[49,83],[269,78],[312,149],[634,89],[634,267],[332,302],[167,255],[78,321],[202,517],[470,543],[540,441],[540,344],[655,340]]
  ],[
    [105,.86,'frffrrfff'],[147,.8,'wffrwrffrw'],[177,.58,'rrrfwww rffrrrff'],[219,.56,'wfrffrrf wwrrfwrr']
  ]);
  map(165,[[162,200],[347,207],[552,205],[162,431],[347,433],[552,433]],[[340,318,82]],[
    [[46,318],[72,318],[72,94],[257,94],[257,318],[458,318],[458,94],[648,94],[648,318]],
    [[46,318],[72,318],[72,540],[257,540],[257,318],[458,318],[458,540],[648,540],[648,318]]
  ],[
    [87,1.23,'ffrf/rrff'],[118,1.04,'rfrffr/fwfff'],[150,.93,'wrrffrw/fwrfrrf'],[135,1.02,'ffbfrrff/rwrfrwff']
  ]);
  map(165,[[107,224],[296,210],[483,215],[593,373],[405,418],[224,428],[92,510],[592,553]],[[526,110,81],[238,328,74]],[
    [[47,107],[655,107],[655,274],[347,315],[82,326],[82,411],[157,412],[158,552],[516,552],[516,466],[656,461]]
  ],[
    [144,.78,'ifiiffirfr'],[183,.66,'wriirrffwiii'],[236,.62,'iwwffriii wrrrif'],[280,.55,'ririwwiiiffwriirw']
  ]);
  map(185,[[159,185],[347,207],[548,196],[528,416],[345,431],[167,432]],[[487,315,89]],[
    [[47,90],[442,90],[442,314],[73,314],[73,542],[637,542],[637,95]],
    [[47,542],[258,542],[258,90],[442,90],[442,314],[73,314],[73,542],[637,542],[637,95]]
  ],[
    [122,1.05,'ttfrff/ffrrtr'],[166,.91,'iiffttw/ttiriff'],[205,.83,'wffiiitw/ttrwrrrrr'],[248,.74,'rrttwrrfir/iirrwtfftt']
  ]);
  map(190,[[162,181],[346,204],[531,201],[151,386],[344,420],[535,416],[650,410]],[[345,307,84],[444,527,72]],[
    [[49,306],[83,306],[83,82],[624,82],[624,306],[252,306],[252,461],[78,461],[78,514],[392,520],[503,515],[651,524]],
    [[49,306],[252,306],[252,82],[624,82],[624,306],[252,306],[252,461],[78,461],[78,561],[392,561],[503,515],[651,524]]
  ],[
    [148,1.1,'ttiiwf/fwriir'],[191,.87,'wwtwrrfr/iiitfffr'],[243,.76,'ifrttwwfr/rrriirrtt'],[279,.69,'iiitwfffrw/tttwfwrrii'],[295,.68,'rriiitbtirf/fttwwwfiir']
  ]);
  map(205,[[140,202],[327,204],[496,201],[209,418],[367,424],[553,424],[48,427]],[[324,314,80],[548,541,84]],[
    [[50,92],[575,92],[575,314],[122,314],[122,540],[642,540]],
    [[50,92],[233,92],[233,314],[633,314],[634,92],[412,92],[412,314],[122,314],[122,540],[642,540]]
  ],[
    [165,.97,'rttwwif/iiirrrw'],[211,.86,'iiiwtfrrw/ttrwwwffr'],[254,.74,'wiitttfrri/itwrrtiwrr'],[306,.7,'twwriiittir/wwtirrrrwwf'],[330,.67,'iffwbrriwtft/ttrriwitwrrt']
  ]);
  function locate(path,d) {
    const a=path.nodes;
    let l=0,r=a.length-1;
    while(r>l+1) {
      const m=(l+r)>>1;
      if(a[m].d<d) l=m; else r=m;
    }
    const p=a[l],q=a[r],k=Math.max(0,Math.min(1,(d-p.d)/(q.d-p.d)));
    return {x:p.x+k*(q.x-p.x),y:p.y+k*(q.y-p.y),right:q.x>=p.x};
  }
  function create(id) {
    const m=levels[id];
    const towers=m.pads.map(()=>null);
    if(!id) for(const kind of [0,1]) towers[kind]={kind,lv:0,focus:0,cd:0};
    return {id,coin:m.coin-(id?0:70),life,wave:0,mode:'plan',time:0,spawn:0,uid:0,foes:[],
      towers,pulse:0,used:false,kills:0,combos:0,freezes:0};
  }
  const range=t=>wards[t.kind].range+t.lv*13;
  const price=t=>[45,75][t.lv];
  const worth=t=>wards[t.kind].cost+[0,45,120][t.lv];
  function sites(s,n) {
    const spots=[], t=s.towers[n];
    if(!t)return spots;
    const origin=xy(levels[s.id].pads[n]);
    for(const path of levels[s.id].paths) for(let d=0;d<path.length;d+=20) {
      const p=point(locate(path,d));
      if(near(origin,p,range(t))&&!spots.some(q=>near(q,p,13)))spots.push(p);
    }
    return spots;
  }
  function action(s,op,n,k) {
    if(s.mode!=='plan' && s.mode!=='run') return false;
    const t=s.towers[n], isLive=s.mode==='run';
    switch(op) {
      case 'buy':
        if(t!==null || !wards[k] || k===3 && s.id<2 || s.coin<wards[k].cost) return false;
        s.coin-=wards[k].cost;
        s.towers[n]={kind:k,lv:0,focus:0,cd:isLive?.62:0};
        break;
      case 'up':
        if(!t || t.lv>=2 || s.coin<price(t)) return false;
        s.coin-=price(t); t.lv++;
        break;
      case 'sell':
        if(!t) return false;
        s.coin+=worth(t); s.towers[n]=null;
        break;
      case 'swap':
        if(!t || n===k || s.towers[k]===undefined) return false;
        delete t.seal;
        if(s.towers[k])delete s.towers[k].seal;
        s.towers[n]=s.towers[k]; s.towers[k]=t;
        break;
      case 'seal': {
        if(!t)return false;
        const pads=sites(s,n);
        if(k===null||k&&t.seal&&near(t.seal,k,26)){delete t.seal;break}
        const i=t.seal?pads.findIndex(p=>near(p,t.seal,1)):-1;
        if(!k&&i===pads.length-1&&t.seal){delete t.seal;break}
        const slot=k?pads.filter(p=>near(p,k,44)).sort((a,b)=>
          Math.hypot(a.x-k.x,a.y-k.y)-Math.hypot(b.x-k.x,b.y-k.y))[0]:pads[i+1];
        if(!slot)return false;
        t.seal=slot;
        break;
      }
      case 'focus':
        if(!t) return false;
        t.focus=(t.focus+1)%3;
        break;
      case 'go':
        if(isLive || !s.towers.some(Boolean)) return false;
        s.mode='run'; s.time=s.spawn=0; s.used=false;
        for(const a of s.towers) if(a) a.cd=0;
        break;
      case 'pulse':
        if(!isLive || s.used || !s.id) return false;
        s.used=true; s.pulse=4;
        break;
      default:return false;
    }
    return true;
  }
  const near=(a,b,r)=>(a.x-b.x)**2+(a.y-b.y)**2<=r*r;
  const xy=([x,y])=>({x,y});
  const point=({x,y})=>({x,y});
  function shoot(s,t,n,emit) {
    const from=xy(levels[s.id].pads[n]),k=t.kind,l=t.lv,reach=range(t);
    let aim=null,best=-Infinity;
    for(const e of s.foes) {
      if(e.hp<=0 || !near(e,from,reach+(k===2&&e.ice?92:0))) continue;
      if(t.seal && !near(e,t.seal,26)) continue;
      let value=-e.left;
      if(t.focus===2) value+=e.hp*100;
      if(t.focus===0) {
        if(e.absorb===k) value-=10000;
        if(k===0&&!e.wet || k===1&&e.wet&&!e.chill || k===2&&e.wet || k===3&&!e.brace) value+=250;
        if(k===2&&e.ice) value+=600;
      }
      if(value>best) { aim=e; best=value; }
    }
    if(!aim) return;
    delete t.seal;
    t.cd+=wards[k].delay;
    emit('shot',from,point(aim),k,n);
    const power=wards[k].power[l];
    function hurt(e,p,element=k) {
      if(element>=0 && e.absorb===element) {
        e.hp=Math.min(e.max,e.hp+p*.25);
        emit('absorb',point(e),null,k);
        return false;
      }
      e.hp-=p;
      emit('hit',point(e),null,k,e.uid);
      return true;
    }
    if(k===2) {
      if(!hurt(aim,power*(aim.ice?3:aim.wet?1.48:1))) return;
      if(aim.ice) {
        aim.ice=0;
        s.combos++;
        emit('break',point(aim),{type:aim.type,right:aim.right,down:aim.hp<=0});
        for(const e of s.foes) if(e!==aim && e.hp>0 && near(e,aim,91)) hurt(e,power*1.12,-1);
      }
      if(aim.wet) {
        let last=aim;
        const struck=[aim];
        for(let i=0;i<2+l;i++) {
          const other=s.foes.find(e=>e.hp>0 && !struck.includes(e) &&
            (aim.pool>=0 && e.pool===aim.pool || near(e,last,102+l*8)));
          if(!other) break;
          emit('arc',point(last),point(other),2);
          hurt(other,power*(other.wet?.9:.58));
          struck.push(other); last=other;
        }
      }
    } else {
      const area=[77+l*11,32+l*15,0,86+l*8][k];
      for(const e of s.foes) {
        if(e.hp<=0 || !near(e,aim,area) || !hurt(e,power)) continue;
        if(k===0) e.wet=4;
        if(k===1) {
          e.slow=1.45;
          if(e.wet && !e.chill) {
            e.ice=(1.6+.22*l)*(e.type==='b'?.5:1); e.chill=3.35; e.wet=Math.max(e.wet,e.ice);
            s.freezes++; emit('ice',point(e));
          }
        }
        if(k===3 && !e.brace) {
          e.push=(38+9*l)*(e.type==='b'?.32:1);
          e.brace=2.1;
        }
      }
    }
  }
  function step(s,emit=()=>{}) {
    if(s.mode!=='run') return;
    const m=levels[s.id],wave=m.waves[s.wave];
    s.time+=dt;
    while(s.spawn<wave.list.length && wave.list[s.spawn].at<=s.time) {
      const {type,lane}=wave.list[s.spawn++];
      const [mult,speed,damage,absorb]=monsters[type],max=Math.round(mult*wave.hp);
      s.foes.push({type,lane,max,hp:max,speed,damage,absorb,d:0,wet:0,slow:0,ice:0,
        push:0,chill:0,brace:0,uid:++s.uid,rage:false});
    }
    for(const e of s.foes) {
      for(const key of ['wet','slow','ice','brace','chill']) e[key]=Math.max(0,e[key]-dt);
      if(e.type==='b' && !e.rage && e.hp<e.max*.5) {
        e.rage=true; e.speed*=1.5; e.ice=e.slow=0; emit('rage',point(e));
      }
      const path=m.paths[e.lane];
      if(e.push>0) {
        const knock=Math.min(e.push,dt*198);
        e.d=Math.max(0,e.d-knock);
        e.push-=knock;
      } else if(!e.ice) e.d+=dt*e.speed*(e.slow?.57:1);
      e.left=path.length-e.d;
      Object.assign(e,locate(path,e.d));
      e.pool=m.pools.findIndex(([x,y,r])=>near(e,{x,y},r));
      if(e.pool>=0) e.wet=2.2;
      if(e.left<=0) {
        s.life=Math.max(0,s.life-e.damage);
        e.hp=0; emit('leak',point(e),null,e.damage);
      }
    }
    s.foes=s.foes.filter(e=>e.hp>0);
    if(!s.life) { s.mode='lost'; return; }
    s.towers.forEach((t,n)=>{
      if(!t) return;
      t.cd=Math.max(0,t.cd-dt*(s.pulse>0?2:1));
      if(!t.cd) shoot(s,t,n,emit);
    });
    s.pulse=Math.max(0,s.pulse-dt);
    s.foes=s.foes.filter(e=>{
      if(e.hp>0) return true;
      s.kills++; s.coin+=3;
      emit('kill',point(e)); return false;
    });
    if(s.spawn>=wave.list.length && !s.foes.length) {
      for(const t of s.towers)if(t)delete t.seal;
      s.pulse=0;
      if(s.wave===m.waves.length-1) s.mode='won';
      else {
        s.mode='plan'; s.wave++; s.spawn=0;
        s.coin+=30; s.used=false;
      }
    }
  }
  root.WardGame={sites,dt,life,levels,wards,monsters,create,action,step,price,range,worth,locate,
    stars:s=>s.mode!=='won'?0:s.life===life?3:s.life>=5?2:1};
})(typeof window==='undefined'?module.exports:window);