/* Distances are in drawing units. The dots, the forecast and combat use the
   same rounded polylines. Only travel across a strand deals damage. */
(function (root) {
  'use strict';
  const anchors = [[122,68],[518,68]];
  const pegs = [66,193,320,447,574].map(x=>[x,554]);
  const distance = (p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
  const cost = (i,p)=>Math.ceil(distance(anchors[i],pegs[p])/10);
  const mix = (p,q,f)=>[p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f];

  function path(nodes) {
    const points=[nodes[0]];
    for (let i=1; i<nodes.length-1; i++) {
      const b=nodes[i], a=mix(b,nodes[i-1],.34), c=mix(b,nodes[i+1],.34);
      for (let j=0;j<=24;j++) {
        const f=j/24;
        points.push(mix(mix(a,b,f),mix(b,c,f),f));
      }
    }
    points.push(nodes.at(-1));
    const d=[0];
    for (let i=1;i<points.length;i++) d.push(d[i-1]+distance(points[i-1],points[i]));
    return {points,d,length:d.at(-1)};
  }
  function at(r,s) {
    let lo=0, hi=r.d.length-1;
    while (hi-lo>1) {
      const k=(lo+hi)>>1;
      if (r.d[k]<s) lo=k; else hi=k;
    }
    const a=r.points[lo], b=r.points[hi];
    return [...mix(a,b,(s-r.d[lo])/(r.d[hi]-r.d[lo])), Math.atan2(b[1]-a[1],b[0]-a[0])];
  }
  function crossings(r,a,b) {
    const x=b[0]-a[0], y=b[1]-a[1], out=[];
    let prev=0;
    r.points.forEach((p,k)=>{
      const side=x*(p[1]-a[1])-y*(p[0]-a[0]);
      // Ignore collinear runs. Count a vertex only if the road switches sides.
      if (Math.abs(side)<1e-7) return;
      if (side*prev<0) {
        const s=r.d[k-1]+(r.d[k]-r.d[k-1])*(Math.abs(x*(r.points[k-1][1]-a[1])-y*(r.points[k-1][0]-a[0]))<1e-7?0:prev/(prev-side));
        const q=at(r,s), u=((q[0]-a[0])*x+(q[1]-a[1])*y)/(x*x+y*y);
        if (u>0 && u<1) out.push(s);
      }
      prev=side;
    });
    return out;
  }

  // Moth, dart, horned beetle, shears, moon queen.
  const speed={m:184,d:258,h:135,c:165,q:106};
  const wave=(...packs)=>{
    let t=.12;
    const units=[];
    for (const [kind,hp,n=1,lane=0,gap=.81] of packs) {
      for(let k=0;k<n;k++){
        units.push({kind,max:hp,hp,lane:lane===2?k%2:lane,birth:t});
        t+=gap;
      }
    }
    return units;
  };
  const end=[566,432];
  function night(limits,ways,waves) {
    const roads=ways.map(w=>path([...w,end]));
    const table=roads.map(r=>anchors.map(a=>pegs.map(b=>crossings(r,a,b))));
    return {limits,roads,table,waves};
  }
  const levels=[
    night([67,67],[
      [[32,171],[217,157],[376,128],[466,178],[454,251],[307,284],[153,306],[116,390],[186,464],[345,433],[460,401]]
    ],[
      wave(['m',7,4]),
      wave(['m',10,3],['d',11,3]),
      wave(['d',12,3],['h',16,2])
    ]),
    night([59,59],[
      [[40,420],[190,465],[176,125],[350,128],[334,450],[508,302]]
    ],[
      wave(['d',7,5]),
      wave(['m',11,3],['h',13,2]),
      wave(['d',14,4],['h',16,3])
    ]),
    night([54,67],[
      [[41,163],[325,121],[519,249],[77,270],[146,481],[415,354]]
    ],[
      wave(['h',15,3,0,1.5]),
      wave(['d',11,7,0,.5]),
      wave(['m',17,3],['h',22,3,0,1.45])
    ]),
    night([67,67],[
      [[40,157],[366,122],[475,197],[192,336],[476,367]],
      [[40,414],[248,432],[335,216],[557,274]]
    ],[
      wave(['m',9,4]),
      wave(['d',10,5,1]),
      wave(['d',14,4,2],['h',16,3,2,1.25])
    ]),
    night([59,54],[
      [[40,364],[230,485],[448,130],[236,129],[92,250],[490,353]]
    ],[
      wave(['c',8],['m',10,4]),
      wave(['c',11,2],['d',13,5]),
      wave(['h',17,2],['c',12],['m',16,4]),
      wave(['c',15,3],['h',18,3])
    ]),
    night([67,59],[
      [[40,158],[540,133],[526,285],[96,241],[96,439],[382,392]]
    ],[
      wave(['d',11,8,0,.5]),
      wave(['h',17,3],['c',13,2]),
      wave(['m',17,3],['c',15],['d',16,5]),
      wave(['q',30],['d',15,4])
    ]),
    night([54,59],[
      [[39,172],[235,123],[374,403],[122,438],[185,248],[476,245]],
      [[41,374],[202,380],[504,130],[564,271],[243,317],[304,473]]
    ],[
      wave(['c',8,1,1],['m',10,6,2]),
      wave(['d',12,6,1],['h',17,2]),
      wave(['c',14,2,2],['d',15,6,2]),
      wave(['h',21,2,0,1.5],['c',16,1,1],['h',19,2,1,1.5])
    ]),
    night([67,67],[
      [[40,241],[172,119],[290,476],[405,120],[574,226],[402,404]],
      [[39,428],[164,462],[507,165],[569,347],[212,310],[349,454]]
    ],[
      wave(['h',14,3,1,1.5]),
      wave(['d',16,7,0,.52]),
      wave(['c',13,2,2],['m',16,6,2]),
      wave(['d',18,4,1],['q',23],['m',16,3])
    ]),
    night([53,53],[
      [[40,147],[450,132],[529,277],[86,247],[160,472],[403,349]],
      [[40,348],[225,444],[351,164],[540,196],[290,330],[323,463]]
    ],[
      wave(['m',11,6,2]),
      wave(['c',12,3,2],['m',14,3,1]),
      wave(['h',19,3,1,1.45],['d',17,5]),
      wave(['c',17,2,2],['m',18,4,2],['h',19,2,2])
    ]),
    night([59,67],[
      [[40,439],[245,477],[114,153],[509,132],[275,321],[425,465]],
      [[40,280],[336,220],[538,327],[282,403],[160,355],[290,252],[502,270]]
    ],[
      wave(['d',11,7,2]),
      wave(['h',15,2,0,1.5],['c',11,2,1],['m',14,4,1]),
      wave(['c',14,2,2],['m',17,6,2]),
      wave(['d',19,5,0],['h',23,3,1,1.5]),
      wave(['c',14,2],['d',15,4],['q',30,1,1])
    ]),
    night([67,54],[
      [[40,161],[236,151],[195,439],[412,463],[488,122],[302,209],[420,340]],
      [[39,414],[186,463],[365,132],[547,225],[199,309],[312,418]]
    ],[
      wave(['c',9,2,2],['d',11,6,2]),
      wave(['h',18,3,0,1.6],['h',17,2,1,1.5]),
      wave(['c',16,2,1],['d',17,7,2]),
      wave(['d',19,6,2],['c',17,3,2]),
      wave(['q',32],['h',21,3,1],['m',20,3,2])
    ]),
    night([59,59],[
      [[40,169],[470,125],[571,209],[378,266],[104,263],[178,498],[405,370]],
      [[39,402],[314,407],[536,210],[254,139],[106,325],[440,295]]
    ],[
      wave(['c',11,2,2],['m',12,6,2]),
      wave(['h',18,3,1,1.45],['d',15,6]),
      wave(['d',18,4,2],['c',16,2,2],['m',18,4,2]),
      wave(['h',22,3,2],['c',19,2,2],['d',20,5,2]),
      wave(['q',29,1,0,1.5],['d',14,4,2],['q',27,1,1],['c',15,2,2])
    ])
  ];
  const dt=1/60;
  function create(id) {
    return {id,w:0,life:5,posts:id===0?[0,3]:[1,3],silk:[0,0],plus:[0,0],single:true,kills:0,
      phase:'plan',time:0,units:[],pulse:0,down:[0,0]};
  }
  function move(s,i,p){
    if(cost(i,p)>levels[s.id].limits[i]||s.posts[i]===p) return false;
    s.posts[i]=p;
    if(s.phase==='fight') {
      s.down[i]=Math.max(s.down[i],.48);
      if(s.posts[0]!==s.posts[1]) s.single=false;
    }
    return true;
  }
  function start(s) {
    if (s.phase!=='plan') return;
    s.phase='fight';
    s.time=0;
    s.pulse=0;
    s.down=[0,0];
    s.units=levels[s.id].waves[s.w].map(u=>({...u,d:0,wet:0,spent:false}));
    s.single=s.single&&s.posts[0]===s.posts[1];
  }
  function damage(s,u,n,emit) {
    u.hp-=n;
    if (u.hp<=0) {
      s.kills++;
      emit?.('catch',u,n);
    } else {
      emit?.('hit',u,n);
      if (u.kind==='q' && !u.spent && u.hp<=u.max/2) {
        u.spent=true;
        s.down=s.down.map(d=>Math.max(1.7,d));
        emit?.('gust',u);
      }
    }
  }
  function pulse(s,emit){
    if(s.phase!=='fight'||s.pulse>0) return false;
    if(!s.down.some(Boolean)&&!s.units.some(u=>u.birth<=s.time&&u.hp>0)) return false;
    s.pulse=4.5;
    s.down=[0,0];
    emit?.('pulse');
    for (const u of s.units) if(u.birth<=s.time&&u.hp>0) damage(s,u,3,emit);
    return true;
  }
  // A hand can lift either strand while a cutter passes. The missed
  // crossing is consumed, so dropping the strand never deals a late hit.
  function step(s,emit,lifted=0) {
    if(s.phase!=='fight') return;
    const l=levels[s.id];
    s.time+=dt;
    s.pulse=Math.max(0,s.pulse-dt);
    for(let i=0;i<2;i++) s.down[i]=Math.max(0,s.down[i]-dt);
    for(const u of s.units) {
      if (u.birth>s.time||u.hp<=0) continue;
      const before=u.d;
      u.wet=Math.max(0,u.wet-dt);
      u.d+=dt*speed[u.kind]*(u.wet>0?.48:1);
      const hits=[];
      for(let i=0;i<2;i++){
        for(const d of l.table[u.lane][i][s.posts[i]]) if(before<d && d<=u.d) hits.push({d,i});
      }
      for(const {i} of hits.sort((a,b)=>a.d-b.d)){
        if((lifted & (1<<i))||s.down[i]>0||u.hp<=0) continue;
        const type=s.silk[i];
        const n=[2,1,4][type]+s.plus[i]+(u.wet>0?3:0);
        u.wet=type===1?2.6:0;
        if(type===2) s.down[i]=1.32;
        emit?.('pluck',u,i);
        if(u.kind==='c' && !u.spent && type!==0) {
          u.spent=true;
          s.down[i]=3.2;
          emit?.('cut',u,i);
        }
        damage(s,u,n,emit);
      }
      if(u.hp>0 && u.d>=l.roads[u.lane].length) {
        s.life-=u.kind==='q'?5:u.kind==='h'?2:1;
        u.hp=0;
        emit?.('leak',u);
      }
    }
    s.units=s.units.filter(u=>u.hp>0);
    if(s.life<=0) {
      s.life=0;
      s.phase='lost';
    } else if(!s.units.length) {
      if(s.w===l.waves.length-1) s.phase='won';
      else {s.w++;s.phase='plan';s.down=[0,0];s.pulse=0;s.time=0;}
    }
  }
  function preview(s) {
    const copy={...s,life:100};
    start(copy);
    while(copy.phase==='fight') step(copy);
    return 100-copy.life;
  }
  const engine={anchors,pegs,cost,levels,path,at,crossings,speed,create,move,start,pulse,step,preview,dt};
  if (typeof module!=='undefined'&&module.exports) module.exports=engine;
  else root.Silk=engine;
})(globalThis);
