/* Origami Legion · deterministic 30 Hz simulation. Positions are on the paper, not in CSS pixels. */
(function (root) {
  'use strict';
  const W=420, H=388, DT=1/30, routes=[[0],[1,2],[3],[4,5],[6],[7,8],[9]];
  // Each digit pair is a crease intersection. Dots in a wave are rests.
  const designs=[
    ['00505212146465','2141234355', 1, ['mmmm.mmmm','mmmmm..a..mmm','mmmamm..mmmmaaa']],
    ['0004242040446460','1113325153', 1.32,['fff.mmmm.fff','fffammm.fffa','mffmffm.ammmamff']],
    ['6010125255252303','2141334414',1.38,['ammmammm.a','mmm.aammma.ff','afaf.ammma.amaa']],
    ['006065050242','1131532413',1.65,['smmms.mmms','fffa..sfffammm','assmm.aammmffs','mmmk..mmmm..sff']],
    ['00202505036365454060','1132511454',2.00,['ffff.sffff.ffff','fsammmff.fssfff','aa.fffff.ssmmma','sfafff.sfaafff.sff']],
    ['6040420204545565','1131511333',2.05,['aammm.ammm','ammsams.smmaaa','ffaaas.ffaaas.aa','aasmm.saaammm.aaa']],
    ['05026260202555','1331513344',2.38,['ssff.ssammm.ssf','mfmfmfa.aasff.ssss','affafaff.mssaaaff','mmq..a.mmm.sff.a']],
    ['00101444406065','0122315335',2.75,['fmmfm.fff.mmsff','aa.ffss.fffsaa','fmsfsms.aaaa.ssff','saafssss.ffffaaa.ff']],
    ['602022020464624245','1131533313',2.94,['afaf.mmamsm.a','saaass.mfmaaff.aaa','ffffss.aaafffa.ssss','aaa..ka..ssaaaff']],
    ['000222205054040535','1113333143',3.3,['mmma.mmmf.a.fff','ssa.sffaaf.mmss','afaaf.sasassff.aff','ffa..k..ff..ssammmma','mmx..ammm..ff..ss..fa']]
  ];
  const xy=s=>({x:30+60*Number(s[0]),y:44+60*Number(s[1])});
  const points=s=>s.match(/../g).map(xy);
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
  function road(str){
    const path=points(str), edges=[{...path[0],d:0}];
    function add(p){
      const last=edges.at(-1),len=dist(last,p);
      if(len>0.001)edges.push({...p,d:last.d+len});
    }
    for(let i=1;i<path.length-1;i++){
      const p=path[i],a=path[i-1],b=path[i+1];
      const s=mix(p,a,Math.min(.47,34/dist(a,p))),e=mix(p,b,Math.min(.47,34/dist(b,p)));
      add(s);
      for(let j=1;j<=10;j++){
        const t=j/10;
        add(mix(mix(s,p,t),mix(p,e,t),t));
      }
    }
    add(path.at(-1));
    return edges;
  }
  const levels=designs.map(([path,pads,hp,waves],id)=>{
    const line=road(path);
    return {id,line,pads:points(pads),hp,waves,len:line.at(-1).d,chapter:routes.findIndex(r=>r.includes(id)),bonus:[2,5,8].includes(id)};
  });
  function spot(level,d){
    const l=level.line;
    let i=1;
    while(i+1<l.length&&l[i].d<d)i++;
    const a=l[i-1],b=l[i],p=mix(a,b,(d-a.d)/(b.d-a.d));
    return {...p,angle:Math.atan2(b.y-a.y,b.x-a.x)};
  }
  // cost, spell cost, range, attack, cooldown, spell power, spell radius
  const base={
    C:[3,2,114,13,.81,65,96],
    H:[3,2,107,34,1.07,145,58],
    B:[2,1,105,9,.84,23,89],
    R:[2,1,100,7,.31,6,0],
    F:[3,2,123,18,.83,55,87],
    G:[3,2,98,26,1.32,64,76]
  };
  function stats(card,n=1){
    const k=card[0],gold=card[1]==='g',wind=Number(card[1]==='w');
    const [fee,cast,r,p,cd,sp,rad]=base[k],boost=gold?1.45:1;
    return {k,fee:fee-wind,cast:cast-wind,r:r+wind*20,p:Math.round(p*boost*(1+.55*(n-1))),cd,sp:Math.round(sp*boost),rad};
  }
  // m = mite, f = flier, a = armor, s = splitter, k/q/x = bosses.
  const bugs={
    m:[30,55,0,1], f:[21,90,0,1], a:[92,42,8,2], s:[65,48,1,1],
    k:[320,35,10,6], q:[378,37,4,6], x:[540,33,13,6]
  };
  function enemy(b,k,d=0,small=false){
    const l=levels[b.id],[hp,v,armor,hit]=bugs[k];
    const max=Math.ceil(hp*l.hp*(b.hard?1.25:1)*(small?.62:1));
    return {k,d,...spot(l,d),hp:max,max,armor,v,hit,small,boss:hit===6,slow:0,stun:0,burn:0,heat:0,flash:0,phase:0};
  }
  function shuffle(b,list){
    for(let i=list.length-1;i>0;i--){
      b.seed=(1664525*b.seed+1013904223)>>>0;
      const j=b.seed%(i+1);
      [list[i],list[j]]=[list[j],list[i]];
    }
    return list;
  }
  function run(id=0,hard=false,seed=Date.now()>>>0){
    // Feed entrants get a self-contained kit. No earlier results are awarded.
    const chapter=levels[id].chapter;
    const deck=['C','H','B','R','C','H','R'];
    if(chapter>0)deck.push('F');
    if(chapter>1)deck.push('G');
    if(chapter>2)deck[1]='Hg';
    const r={seed,deck,hard,history:[],bonus:0,step:'battle',losses:0};
    enter(r,id);
    return r;
  }
  function enter(r,id,aid=false){
    r.step='battle';
    const start=Math.min(9,(id===0?5:6)+r.bonus+(aid?2:0));
    const b=r.b={id,seed:(r.seed+id*171)>>>0,hard:r.hard,aid,ink:start,life:6,w:0,status:'ready',
      units:[],towers:[],kills:0,casts:0,swaps:1,spent:[],time:0,regen:0,serial:0};
    deal(b,r.deck);
  }
  function deal(b,deck){
    const free=deck.map((_,i)=>i).filter(i=>!b.towers.some(t=>t.i===i));
    b.swaps=1;b.spent=[];b.hand=[];b.draw=shuffle(b,free);
    if(!b.w){
      for(const k of ['C','H',...(b.id===0?['B','R']:[])]){
        let i=b.draw.findIndex(j=>deck[j][0]===k&&deck[j].length===2);
        if(i<0)i=b.draw.findIndex(j=>deck[j][0]===k);
        if(i>=0)b.hand.push(...b.draw.splice(i,1));
      }
    }
    while(b.hand.length<4)b.hand.push(b.draw.shift()??null);
  }
  function swap(b,slot){
    if(b.hand[slot]==null||!b.swaps||!b.draw.length)return false;
    b.draw.push(b.hand[slot]);b.hand[slot]=b.draw.shift();b.swaps--;return true;
  }
  // Refolding uses the wave's redraw. The paper, ink and attack timers stay with the tower.
  function refold(b,from,to){
    if(b.swaps!==1||!['active','ready'].includes(b.status)||from===to||
       !Number.isInteger(to)||!levels[b.id].pads[to])return false;
    const moving=b.towers.find(t=>t.pad===from);
    if(!moving)return false;
    const other=b.towers.find(t=>t.pad===to);
    if(other)other.pad=from;
    moving.pad=to;
    b.swaps--;
    return true;
  }
  function build(r,slot,pad){
    const {b,deck}=r,i=b.hand[slot];
    if(i==null||!levels[b.id].pads[pad]||b.towers.some(t=>t.pad===pad))return false;
    const {fee,k}=stats(deck[i]);
    if(b.ink<fee)return false;
    b.ink-=fee;
    b.towers.push({i,pad,lv:1,strong:k==='H',cd:0,haste:0,aim:0,kick:0});
    b.hand[slot]=b.draw.shift()??null;
    return true;
  }
  function upgrade(b,t){
    if(t.lv>=3||b.ink<2+t.lv)return false;
    b.ink-=2+t.lv;t.lv++;return true;
  }
  function canRecall(r,t){
    const b=r.b;
    return b.status==='ready'&&b.towers.includes(t)&&(!b.w||b.towers.length>1||b.ink+1>=stats(r.deck[t.i]).fee);
  }
  function recall(r,t){
    const b=r.b;
    if(!canRecall(r,t))return false;
    const refund=b.w?1:stats(r.deck[t.i]).fee+[0,0,3,7][t.lv];
    b.ink=Math.min(9,b.ink+refund);
    b.towers.splice(b.towers.indexOf(t),1);
    const slot=b.hand.indexOf(null);
    if(slot>=0)b.hand[slot]=t.i;
    else {b.draw.unshift(b.hand[3]);b.hand[3]=t.i;}
    return true;
  }
  function launch(b){
    if(b.status!=='ready'||!b.towers.length)return false;
    b.status='active';b.tick=0;b.cursor=0;b.spawn=0;
    return true;
  }
  function hurt(u,p,pierce=false){
    u.hp-=pierce?p:Math.max(1,p-u.armor);
    u.flash=.105;
  }
  function cast(r,slot,point,fx=()=>{}){
    const {b,deck}=r,i=b.hand[slot];
    if(b.status!=='active'||i==null)return false;
    const {k,cast,sp,rad}=stats(deck[i]);
    if(b.ink<cast)return false;
    if(k==='R'){
      if(!b.towers.length||b.towers.every(t=>t.haste>0))return false;
      for(const t of b.towers)t.haste=sp;
    }else{
      let targets=b.units.filter(u=>u.hp>0&&dist(point,u)<=rad);
      if(!targets.length)return false;
      if(k==='H')targets=[targets.sort((a,b)=>b.max-a.max||b.d-a.d)[0]];
      for(const u of targets){
        hurt(u,sp,true);
        if(k==='H')u.armor=0;
        if(k==='B')u.stun=Math.max(u.stun,u.boss?1.65:3.4);
        if(k==='F'){u.heat=Math.max(u.heat,sp*.48);u.burn=4;}
        if(k==='G'){u.d=Math.max(0,u.d-(u.boss?44:128));Object.assign(u,spot(levels[b.id],u.d));}
      }
      if(k==='H')point=targets[0];
    }
    fx('spell',point,point,k,rad);
    b.ink-=cast;b.casts++;b.spent.push(i);b.hand[slot]=b.draw.shift()??null;
    clean(b,fx);
    return true;
  }
  function clean(b,fx){
    const live=[];
    for(const u of b.units){
      if(u.hp>0){live.push(u);continue;}
      b.kills++;fx('pop',u,u,u.k);
      if(u.k==='s')for(const delta of [0,-26])live.push(enemy(b,'m',Math.max(0,u.d+delta),true));
    }
    b.units=live;
  }
  function fire(r,t,fx){
    const b=r.b,p=levels[b.id].pads[t.pad],a=stats(r.deck[t.i],t.lv);
    let target=null;
    for(const u of b.units){
      if(u.hp<=0||dist(p,u)>a.r)continue;
      if(!target||(t.strong&&u.max!==target.max?u.max>target.max:u.d>target.d))target=u;
    }
    if(!target)return;
    t.aim=target.x<p.x?-1:1;t.kick=.19;t.cd+=a.cd;
    const area={C:48,G:62,B:38}[a.k]||0;
    for(const u of b.units){
      if(u!==target&&(!area||dist(u,target)>area))continue;
      hurt(u,a.p,a.k==='H');
      if(a.k==='B')u.slow=1.8;
      if(a.k==='F'){u.heat=Math.max(u.heat,a.p*.72);u.burn=2.4;}
    }
    fx('shot',p,target,a.k,area);
  }
  function step(r,fx=()=>{}){
    const b=r.b,l=levels[b.id];
    if(b.status!=='active')return;
    b.time++;b.tick++;
    if(++b.regen>=135){b.regen=0;b.ink=Math.min(9,b.ink+1);}
    const wave=l.waves[b.w];
    if(b.cursor<wave.length&&--b.spawn<=0){
      const k=wave[b.cursor++];
      if(k!=='.')b.units.push(enemy(b,k));
      b.spawn=k==='.'?30:k==='f'?12:k==='a'?26:17;
    }
    const brood=[];
    for(const u of b.units){
      if(u.burn>0){u.hp-=u.heat*DT;u.burn-=DT;if(u.burn<=0)u.heat=0;}
      if(u.hp<=0)continue;
      if(u.boss&&u.phase<2&&u.hp<=u.max*(.69-.34*u.phase)){
        u.phase++;
        if(u.k!=='q')u.armor=bugs[u.k][2];
        if(u.k!=='k')for(let j=0;j<3;j++)brood.push(enemy(b,j===0?'f':'m',Math.max(0,u.d-25*j),true));
        fx('phase',u,u,u.k);
      }
      if(u.stun<=0)u.d+=u.v*DT*(u.slow>0?(u.boss?.77:.52):1);
      u.stun-=DT;u.slow-=DT;u.flash-=DT;
      Object.assign(u,spot(l,u.d));
    }
    b.units.push(...brood);
    for(const t of b.towers){
      t.kick-=DT;t.haste-=DT;t.cd=Math.max(-DT,t.cd-DT*(t.haste>0?1.85:1));
      if(t.cd<=0)fire(r,t,fx);
    }
    clean(b,fx);
    b.units=b.units.filter(u=>{
      if(u.d<l.len)return true;
      b.life=Math.max(0,b.life-u.hit);fx('leak',u,u,u.k);return false;
    });
    if(!b.life){b.status='lost';r.losses++;return;}
    if(!b.units.length&&b.cursor===wave.length){
      if(b.w+1===l.waves.length){b.status='won';return;}
      b.w++;b.status='ready';b.ink=Math.min(9,b.ink+3);
      deal(b,r.deck);
    }
  }
  function offers(r){
    const id=r.b.id;
    return ['FGB','BFR','HGC','GRF','GCH','BFR','FHB','CGH','RFG'][id]?.split('')||[];
  }
  function settle(r){
    const b=r.b;
    if(b.status!=='won'||r.step!=='battle')return false;
    r.history.push({id:b.id,life:b.life,kills:b.kills,casts:b.casts,aid:b.aid});
    r.losses=0;
    r.step=b.id===9?'end':'draft';
    return true;
  }
  function draft(r,k){
    if(r.step!=='draft')return;
    if(k&&offers(r).includes(k))r.deck.push(k);
    r.work=Number(!k)+Number([2,3,5,6,8].includes(r.b.id));
    r.step=r.work?'shop':'route';
  }
  function canCut(deck,i){
    const k=deck[i][0];
    return deck.length>6&&(!'CH'.includes(k)||deck.filter(c=>c[0]===k).length>1);
  }
  function modify(r,i,kind){
    if(r.step!=='shop'||!r.deck[i])return false;
    if(kind==='cut'){
      if(!canCut(r.deck,i))return false;
      // The completed board remains visible under the workshop. Keep its references valid.
      const b=r.b,shift=j=>j===i?null:j>i?j-1:j;
      b.hand=b.hand.map(shift);
      b.draw=b.draw.filter(j=>j!==i).map(shift);
      b.spent=b.spent.filter(j=>j!==i).map(shift);
      b.towers=b.towers.filter(t=>t.i!==i);
      for(const t of b.towers)t.i=shift(t.i);
      r.deck.splice(i,1);r.bonus=Math.min(2,r.bonus+1);
    }else if(['g','w'].includes(kind)&&r.deck[i].length===1)r.deck[i]+=kind;
    else return false;
    if(!--r.work)r.step='route';
    return true;
  }
  root.Origami={W,H,DT,levels,routes,spot,dist,stats,bugs,enemy,run,enter,swap,refold,build,canRecall,recall,upgrade,launch,cast,step,offers,settle,draft,canCut,modify};
})(typeof module==='object'?module.exports:window);

