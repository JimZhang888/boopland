/* Routes are written from the nest towards the pantry. The gold paths
   are reversed here, so every distance in play increases along its route. */
const Meadow = (() => {
  'use strict';
  const D = 1/40, stock = 5;
  const kinds = {
    ant:   {hp: 36, speed: 107, back: 70, loot: 1},
    swift: {hp: 28, speed: 140, back: 108, loot: 1},
    guard: {hp: 68, speed: 90, back: 58, loot: 1},
    relay: {hp: 49, speed: 120, back: 72, loot: 1},
    queen: {hp: 320, speed: 81, back: 49, loot: 3}
  };
  const towers = {
    bow:  {cost:[55,50,80], range:[149,157,166], power:[18,32,51], delay:[.86,.78,.70]},
    wax:  {cost:[42,36,62], range:[111,124,137], power:[42,52,62]},
    lure: {cost:[40,32,56], range:[139,155,172], power:[2,3,4], delay:[1.82,1.57,1.29]},
    cone: {cost:[78,62,90], range:[167,178,190], power:[23,39,60], delay:[1.56,1.43,1.30]}
  };
  const dist = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
  function smooth(xs) {
    const ps = [];
    for(let i=0;i<xs.length;i+=2) ps.push({x:xs[i],y:xs[i+1]});
    let length=0;
    const edges=[];
    let from=ps[0];
    function to(x,y){
      const next={x,y}, len=dist(from,next);
      if(len>.001) edges.push({from,dx:(x-from.x)/len,dy:(y-from.y)/len,start:length,end:length+=len});
      from=next;
    }
    for(let i=1;i<ps.length-1;i++){
      const a=ps[i-1], b=ps[i], c=ps[i+1];
      const p={x:b.x*.68+a.x*.32,y:b.y*.68+a.y*.32};
      const q={x:b.x*.68+c.x*.32,y:b.y*.68+c.y*.32};
      to(p.x,p.y);
      for(let j=1;j<=12;j++){
        const s=j/12, r=1-s;
        to(r*r*p.x+2*s*r*b.x+s*s*q.x,r*r*p.y+2*s*r*b.y+s*s*q.y);
      }
    }
    to(ps.at(-1).x,ps.at(-1).y);
    return {length,edges};
  }
  function point(path,d){
    d=Math.max(0,Math.min(d,path.length));
    const e=path.edges.find(e=>e.end>=d) || path.edges.at(-1);
    return {x:e.from.x+e.dx*(d-e.start),y:e.from.y+e.dy*(d-e.start),dx:e.dx,dy:e.dy};
  }
  // Each wave gives the marching interval, the return lane(s) and the column.
  const letters={a:'ant',s:'swift',g:'guard',r:'relay',q:'queen'};
  function board(start,end,inPath,lanes,places,budget,scale,waves){
    const join = path=>[...start,...path,...end];
    const paths=[smooth(join(inPath)),...lanes.map(path=>{
      const raw=join(path),rev=[];
      for(let i=raw.length-2;i>=0;i-=2)rev.push(raw[i],raw[i+1]);
      return smooth(rev);
    })];
    const pads=[];
    for(let i=0;i<places.length;i+=2)pads.push({x:places[i],y:places[i+1]});
    return {paths,pads,budget,scale,waves:waves.map(([gap,order,col],w)=>{
      const ants=[...col].map((letter,i)=>({kind:letters[letter],lane:+order[i%order.length]}));
      return {ants,gap,lanes:[...new Set(ants.map(a=>a.lane))],hp:scale*(1+.14*w)};
    })};
  }
  const boards=[
    // Jar bend. The inner pair covers both directions.
    board([56,238],[538,238],
      [132,113,258,89,364,156,467,134],
      [[131,343,218,374,331,299,438,381,498,330]],
      [156,233,273,221,415,240,109,419,308,412,499,427],115,1,[
        [1.42,'1','aaaa'],[1.03,'1','aaasaas'],[.83,'1','asaaaasasa']
      ]),
    // A second exit cuts across the middle.
    board([55,208],[541,282],
      [163,79,268,142,429,78,499,169],
      [[137,323,159,407,314,403,410,339,489,396],
       [139,223,226,290,349,213,473,273]],
      [168,168,353,168,438,188,203,343,298,323,403,418,103,418,378,293],136,1.19,[
        [1.18,'1','asaaaa'],[.97,'2','ssaassaa'],[.85,'12','aaasassasa'],[.69,'21','saassaaaaass']
      ]),
    // Long blue switchback lends itself to decoys and early fire.
    board([60,308],[532,174],
      [80,97,210,76,201,267,333,265,342,70,460,83],
      [[146,405,263,346,392,406,486,354,445,261]],
      [143,183,268,168,408,168,163,323,328,313,308,433,523,288,408,323],162,1.23,[
        [1.16,'1','aaagaa'],[.94,'1','gaasaags'],[.78,'1','gssggaasaa'],[.80,'1','aaagqassa']
      ]),
    // The inside track, a fast relay and a long outside loop.
    board([51,214],[540,217],
      [138,59,287,126,383,70,476,96],
      [[111,383,226,420,320,349,470,411],
       [165,271,273,218,394,284,481,231]],
      [143,173,253,308,358,173,448,173,168,338,428,328,303,438,548,373],178,1.32,[
        [1.04,'1','aaraaas'],[.93,'2','rraasara'],[.72,'12','rsasaagrars'],[.68,'221','grasragrassra']
      ]),
    // A vertical fork lets towers on the left defend the pantry too.
    board([228,60],[387,431],
      [66,82,86,215,202,225,97,383,210,425],
      [[314,158,267,276,354,328],
       [432,75,535,148,441,248,538,338]],
      [168,148,383,163,528,68,353,243,243,348,93,278,433,333,528,418],205,1.39,[
        [1.02,'2','sgaasaa'],[.82,'1','aagarssag'],[.65,'12','sgasrasasaga'],[.62,'221','ggsaasgsasrga'],[.70,'2121','aggqssrargaa']
      ]),
    // The two return columns cross between the middle stumps.
    board([59,283],[535,277],
      [109,100,251,66,366,169,489,85],
      [[117,419,240,383,360,243,455,213],
       [135,192,226,224,365,388,464,412]],
      [178,143,273,168,393,78,168,303,293,413,428,308,548,383,48,408],232,1.43,[
        [.94,'12','argrarsa'],[.79,'1','gsasrgsaars'],[.7,'2','rragrragsssaa'],[.58,'21','ggasrgrsasrgasag']
      ]),
    // Three different exits. Never leave the short lane alone.
    board([54,268],[540,267],
      [78,69,185,76,270,135,422,60,517,116],
      [[143,421,276,385,438,423],
       [175,306,281,255,425,314],
       [117,161,234,190,406,168,495,217]],
      [148,233,183,353,348,228,428,248,358,348,533,388,78,428,293,58,268,328],265,1.45,[
        [.92,'3','saraggass'],[.76,'21','rrsaggsraas'],[.72,'23','ggrsgrasggar'],[.55,'123','saggasgrrasaasgss'],[.53,'312','garggrsgrsgasrarsa']
      ]),
    // Last watch. Shared approach, then the royal procession splits.
    board([56,241],[541,244],
      [142,88,227,124,319,65,427,117,506,71],
      [[95,385,224,428,323,343,443,423,534,357],
       [133,272,241,195,373,281,468,279],
       [124,193,204,329,342,166,438,173]],
      [173,168,138,328,223,358,388,223,433,343,548,58,298,143,358,438,218,58],283,1.52,[
        [.88,'1','raagsgrrasa'],[.74,'32','ggsrgsraarssa'],[.58,'12','grgrasgsggsaasgr'],[.56,'23','ggsgrgsarrasrrgsga'],[.62,'132','grgqagrrsagsggasrg']
      ])
  ];
  const level=s=>boards[s.id], wave=s=>level(s).waves[s.wave];
  function newGame(id){
    return {id,phase:'plan',wave:0,honey:stock,gold:boards[id].budget,units:[],placed:boards[id].pads.map(()=>null),
      paw:true, rescued:0,stopped:0,issued:0,clock:0,elapsed:0};
  }
  const cost=(type,rank=0)=>towers[type].cost[rank];
  function refund(t){return Math.floor(t.spent*.8)}
  function place(s,i,type){
    if(s.placed[i]!==null||!towers[type]||s.gold<cost(type))return false;
    s.gold-=cost(type);
    s.placed[i]={type,rank:0,cd:0,idle:0,hold:true,spent:cost(type),face:1};
    return true;
  }
  function improve(s,i){
    const t=s.placed[i];
    if(!t||t.rank===2||s.gold<cost(t.type,t.rank+1))return false;
    const pay=cost(t.type,++t.rank);
    t.spent+=pay;
    s.gold-=pay;
    return true;
  }
  function sell(s,i){
    const t=s.placed[i];
    if(!t)return false;
    s.gold+=refund(t);
    s.placed[i]=null;
    return true;
  }
  function toggle(s,i){
    const t=s.placed[i];
    if(t && ['bow','cone'].includes(t.type)) t.hold=!t.hold;
  }
  function mark(s,id){
    if(s.phase!=='run'||!s.units.some(u=>u.id===id&&u.hp>0&&!u.gone))return false;
    s.focus=s.focus===id?null:id;
    return true;
  }
  function begin(s){
    if(s.phase!=='plan')return false;
    s.phase='run';s.focus=null;s.issued=0;s.clock=0;s.elapsed=0;s.paw=true;
    for(const t of s.placed)if(t){t.cd=0;t.idle=0}
    return true;
  }
  function spawn(s){
    const w=wave(s), a=w.ants[s.issued++],hp=Math.round(kinds[a.kind].hp*w.hp);
    s.units.push({...a,hp,max:hp,id:s.issued,back:false,d:0,freeze:0,slow:0,shield:0,hit:0,
      ...point(level(s).paths[0],0)});
  }
  const noFX=()=>{};
  function damage(u,pow,fx){
    u.hp-=pow*(!u.back&&!u.bait ? .25 : 1);
    u.hit=.12;
    fx('hit',u);
  }
  function paw(s,fx=noFX){
    if(!s.paw||s.phase!=='run'||!s.units.length)return false;
    s.paw=false;
    fx('paw');
    for(const u of s.units){
      u.shield=0;u.freeze=u.kind==='queen' ? .94 : 1.8;
      damage(u,22,fx);
    }
    settle(s,fx);
    return true;
  }
  function move(s,u,fx){
    const paths=level(s).paths, path=paths[u.back?u.lane:0], a=kinds[u.kind];
    u.hit=Math.max(0,u.hit-D);
    if(u.freeze>0){u.freeze-=D;return}
    const speed=u.back?a.back*(u.passed?1.95:1):a.speed;
    u.d+=D*speed*(1-u.slow);
    Object.assign(u,point(path,u.d));
    if(u.back&&u.kind==='relay'&&!u.passed&&u.d>=path.length*.5){
      u.passed=true;
      fx('relay',u);
    }
    if(u.d<path.length)return;
    if(u.back){
      s.honey=Math.max(0,s.honey-a.loot);
      u.gone=true;
      fx('lost',u);
    }else{
      u.back=true;u.d=0;
      if(u.kind==='guard'&&!u.bait)u.shield=2;
      u.bait=false;
      Object.assign(u,point(paths[u.lane],0));
      fx('take',u);
    }
  }
  const priority=(s,u)=>u.back?(level(s).paths[u.lane].length-u.d)/(kinds[u.kind].back*(u.passed?1.95:1)):
    (u.bait?20:40)-u.d/110;
  function fire(s,t,p,fx){
    const spec=towers[t.type],r=t.rank,range=spec.range[r];
    if(t.type==='wax'){
      for(const u of s.units)if(dist(u,p)<=range)u.slow=Math.max(u.slow,spec.power[r]/100);
      return;
    }
    t.cd-=D;t.idle+=D;
    if(t.cd>0)return;
    const lure=t.type==='lure';
    let list=s.units.filter(u=>!u.gone&&u.hp>0&&dist(p,u)<=range&&
      (lure?!u.back&&!u.bait:u.back||!t.hold||u.id===s.focus));
    if(!list.length)return;
    list.sort((a,b)=>priority(s,a)-priority(s,b));
    const target=(!lure&&list.find(u=>u.id===s.focus))||list[0];
    t.cd=spec.delay[r];
    t.face=target.x<p.x?-1:1;
    t.pitch=Math.atan2(target.y-p.y+30,Math.max(36,Math.abs(target.x-p.x)))*.34;
    if(lure){
      for(const u of list.slice(0,spec.power[r])){
        u.bait=true;
        fx('lure',u,p);
      }
    }else{
      const cone=t.type==='cone';
      const blocked=s.units.find(u=>u.hp>0&&!u.gone&&u.shield>0&&target.back&&dist(u,target)<72);
      const victim=blocked||target;
      fx(t.type,victim,p,t.idle>1.7);
      const power=spec.power[r]*(!cone&&t.idle>1.7?1.6:1);
      if(blocked){blocked.shield--;fx('block',blocked)}
      else damage(victim,power,fx);
      if(cone)for(const u of s.units){
        if(u!==victim&&!u.gone&&u.hp>0&&dist(u,victim)<76)damage(u,power*.85,fx);
      }
    }
    t.idle=0;
  }
  function settle(s,fx){
    for(const u of s.units){
      if(u.hp<=0&&!u.gone){
        if(u.back)s.rescued+=kinds[u.kind].loot;
        s.stopped++;
        s.gold+=u.kind==='queen'?15:4;
        fx(u.back?'save':'stop',u);
      }
    }
    s.units=s.units.filter(u=>!u.gone&&u.hp>0);
    if(s.focus&&!s.units.some(u=>u.id===s.focus))s.focus=null;
    if(s.honey===0){s.phase='lost';fx('end');return}
    if(!s.units.length&&s.issued===wave(s).ants.length){
      if(s.wave+1===level(s).waves.length){s.phase='won';fx('end')}
      else{
        s.wave++;s.phase='plan';s.gold+=48;s.paw=true;s.issued=0;
        fx('wave');
      }
    }
  }
  function step(s,fx=noFX){
    if(s.phase!=='run')return;
    const w=wave(s);
    s.elapsed+=D;s.clock-=D;
    if(s.issued<w.ants.length&&s.clock<=0){
      spawn(s);
      s.clock+=w.gap;
    }
    for(const u of s.units)u.slow=0;
    s.placed.forEach((t,i)=>{if(t?.type==='wax')fire(s,t,level(s).pads[i],fx)});
    for(const u of s.units)move(s,u,fx);
    s.placed.forEach((t,i)=>{if(t&&t.type!=='wax')fire(s,t,level(s).pads[i],fx)});
    settle(s,fx);
  }
  const stars=s=>s.phase!=='won'?0:s.honey===stock?3:s.honey>=3?2:1;
  return {mark,D,stock,kinds,towers,boards,level,wave,point,dist,newGame,cost,refund,place,improve,sell,toggle,begin,step,paw,stars};
})();

