(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./levels.js'));
  else root.SiegeEngine = factory(root.SiegeLevels);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (LEVELS) {
  'use strict';
  const TYPES = Object.freeze({
    i: {move:3,min:1,max:1,ammo:5,hp:10,attack:{i:4,t:2,a:5}},
    t: {move:4,min:1,max:2,ammo:4,hp:10,attack:{i:5,t:4,a:4}},
    a: {move:2,min:2,max:4,ammo:3,hp:10,attack:{i:4,t:6,a:4}}
  });
  const DIFFICULTIES=['easy','normal','hard'];
  const copy = value=>JSON.parse(JSON.stringify(value));
  const distance = (a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
  const other = side=>side==='p'?'a':'p';
  const levelOf = s=>LEVELS[s.levelId];
  const inside = (s,x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<levelOf(s).width&&y<levelOf(s).height;
  const terrain = (s,x,y)=>inside(s,x,y)?levelOf(s).rows[y][x]:'#';
  const at = (s,x,y)=>s.units.find(u=>u.x===x&&u.y===y);
  const siteAt = (s,x,y)=>s.sites.find(p=>p.x===x&&p.y===y);
  const unit = (s,id)=>s.units.find(u=>u.id===id);
  const active = (s,u)=>s.status==='active'&&u&&u.side===s.turn&&!u.acted;
  function cost(s,u,x,y) {
    const t=terrain(s,x,y);
    if(t==='~'||t==='#') return Infinity;
    if(t==='f') return u.type==='t'?3:u.type==='a'?2:1;
    if(t==='h') return u.type==='t'?3:2;
    return 1;
  }
  function reachable(s,id,ignoreTurn=false) {
    const u=unit(s,id);
    if(!u||(!ignoreTurn&&(!active(s,u)||u.moved))) return [];
    const budget=TYPES[u.type].move, found=new Map([[u.x+','+u.y,{x:u.x,y:u.y,cost:0,path:[]}]]), queue=[found.values().next().value];
    while(queue.length) {
      queue.sort((a,b)=>a.cost-b.cost);
      const current=queue.shift();
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const x=current.x+dx,y=current.y+dy,key=x+','+y,n=current.cost+cost(s,u,x,y);
        if(!inside(s,x,y)||n>budget||at(s,x,y)||(found.has(key)&&found.get(key).cost<=n)) continue;
        const next={x,y,cost:n,path:[...current.path,{x,y}]};found.set(key,next);queue.push(next);
      }
    }
    return [...found.values()].filter(p=>p.cost>0);
  }
  // Supercover ray: at diagonal corners both bordering cells block a shot.
  function ray(a,b) {
    let x=a.x,y=a.y;const dx=b.x-a.x,dy=b.y-a.y,nx=Math.abs(dx),ny=Math.abs(dy),sx=Math.sign(dx),sy=Math.sign(dy),cells=[];
    let ix=0,iy=0;
    const add=(xx,yy)=>{if((xx!==a.x||yy!==a.y)&&(xx!==b.x||yy!==b.y)&&!cells.some(c=>c.x===xx&&c.y===yy))cells.push({x:xx,y:yy});};
    while(ix<nx||iy<ny) {
      const d=(1+2*ix)*ny-(1+2*iy)*nx;
      if(d===0){add(x+sx,y);add(x,y+sy);x+=sx;y+=sy;ix++;iy++;}
      else if(d<0){x+=sx;ix++;}else{y+=sy;iy++;}
      add(x,y);
    }
    return cells;
  }
  function lineOfSight(s,a,b) {
    return ray(a,b).every(p=>terrain(s,p.x,p.y)!=='#'&&(a.type==='a'||(!'fh'.includes(terrain(s,p.x,p.y))&&!at(s,p.x,p.y))));
  }
  function canFire(s,a,b,react=false) {
    if(!a||!b||a.side===b.side||a.ammo<1)return false;
    const rule=TYPES[a.type],d=distance(a,b);
    if(d<rule.min||d>rule.max||!lineOfSight(s,a,b))return false;
    return react ? a.type!=='a'&&!a.reacted : active(s,a)&&!(a.type==='a'&&a.moved);
  }
  function damage(s,a,b) {
    const cover=('fh'.includes(terrain(s,b.x,b.y))||siteAt(s,b.x,b.y))?1:0;
    const weak=a.hp<=4?1:0;
    const advantage=s.difficulty==='easy'?(a.side==='p'?1:-1):0;
    return Math.max(1,TYPES[a.type].attack[b.type]-cover-weak+advantage);
  }
  function preview(s,id,targetId) {
    const a=unit(s,id),b=unit(s,targetId);
    if(!canFire(s,a,b))return null;
    const hit=damage(s,a,b),remaining=b.hp-hit;
    return {hit,counter:remaining>0&&canFire(s,{...b,hp:remaining},a,true)?damage(s,{...b,hp:remaining},a):0};
  }
  function supplySite(s,u) {return s.sites.find(p=>p.owner===u.side&&distance(p,u)<=1);}
  function actions(s) {
    if(s.status!=='active')return [];
    const out=[];
    for(const u of s.units.filter(u=>active(s,u))) {
      for(const p of reachable(s,u.id))out.push({type:'move',id:u.id,x:p.x,y:p.y});
      for(const v of s.units)if(canFire(s,u,v))out.push({type:'attack',id:u.id,target:v.id});
      const p=siteAt(s,u.x,u.y);
      if(u.type==='i'&&p&&p.owner!==u.side)out.push({type:'capture',id:u.id});
      if(supplySite(s,u)&&(u.hp<TYPES[u.type].hp||u.ammo<TYPES[u.type].ammo))out.push({type:'supply',id:u.id});
      if(u.side==='p'&&u.type!=='a'&&u.ammo>0)out.push({type:'guard',id:u.id});
      out.push({type:'wait',id:u.id});
    }
    if(s.undo)out.push({type:'undo'});
    out.push({type:'end'});return out;
  }
  function finish(s,status,reason) {s.status=status;s.reason=reason;s.undo=null;}
  function evaluate(s) {
    if(s.status!=='active')return;
    if(!s.units.some(u=>u.side==='p'))return finish(s,'lost','eliminated');
    if(s.sites.find(p=>p.hq==='p').owner!=='p')return finish(s,'lost','headquarters');
    if(s.sites.find(p=>p.hq==='a').owner==='p')return finish(s,'won','headquarters');
    if(!s.units.some(u=>u.side==='a'))return finish(s,'won','eliminated');
  }
  function startSide(s,side) {
    s.turn=side;s.undo=null;
    for(const u of s.units) {
      if(u.side===side) {
        u.moved=false;u.acted=false;delete u.guard;
        if(siteAt(s,u.x,u.y)?.owner===side){u.hp=Math.min(10,u.hp+2);u.ammo=TYPES[u.type].ammo;}
      }else u.reacted=false;
    }
  }
  function endTurn(s) {
    const l=levelOf(s);s.undo=null;
    if(s.turn==='p') {
      const count=s.sites.filter(p=>!p.hq&&p.owner==='p').length;
      s.held=l.mission==='control'&&count>=l.need?s.held+1:0;
      if(s.held>=l.hold)return finish(s,'won','control');
      startSide(s,'a');
    }else {
      if(s.round>=l.limit)return finish(s,l.mission==='defend'?'won':'lost',l.mission==='defend'?'survived':'deadline');
      s.round++;startSide(s,'p');
    }
    s.last={key:'turn',side:s.turn};
  }
  function apply(s,action) {
    if(!s||!action||typeof action!=='object'||!actions(s).some(a=>Object.keys(a).length===Object.keys(action).length&&Object.keys(a).every(k=>a[k]===action[k])))return {ok:false,state:s,error:'illegal'};
    const next=copy(s),u=unit(next,action.id);
    if(action.type==='move') {
      next.undo={id:u.id,x:u.x,y:u.y};u.x=action.x;u.y=action.y;u.moved=true;
      next.last={key:'moved',type:u.type,side:u.side};
      // A guard spends its one reaction when an enemy completes a move in
      // range. Resolve in roster order. No counterfire to an interception.
      for(const v of next.units){
        if(!v.guard||!canFire(next,v,u,true))continue;
        const hit=damage(next,v,u);
        v.ammo--;v.reacted=true;delete v.guard;
        u.hp-=hit;next.undo=null;next.last={key:'intercept',hit,side:v.side};
        if(u.hp<=0){next.units=next.units.filter(p=>p!==u);break;}
      }
    }else if(action.type==='undo') {
      const target=unit(next,next.undo.id);target.x=next.undo.x;target.y=next.undo.y;target.moved=false;next.undo=null;next.last={key:'undone'};
    }else if(action.type==='end')endTurn(next);
    else {
      next.undo=null;u.moved=true;u.acted=true;
      if(action.type==='attack') {
        const v=unit(next,action.target),hit=damage(next,u,v);u.ammo--;v.hp-=hit;
        let counter=0;
        if(v.hp>0&&canFire(next,v,u,true)){counter=damage(next,v,u);v.ammo--;v.reacted=true;delete v.guard;u.hp-=counter;}
        next.last={key:'fired',hit,counter,side:u.side};
        next.units=next.units.filter(v=>v.hp>0);
      }else if(action.type==='guard') {
        u.guard=true;next.last={key:'guardStatus',side:u.side};
      }else if(action.type==='capture') {
        siteAt(next,u.x,u.y).owner=u.side;
        if(u.side==='a'&&levelOf(next).mission==='control'&&next.sites.filter(p=>!p.hq&&p.owner==='p').length<levelOf(next).need)next.held=0;
        next.last={key:'captured',side:u.side};
      }else if(action.type==='supply') {
        u.hp=Math.min(10,u.hp+3);u.ammo=TYPES[u.type].ammo;next.last={key:'supplied',side:u.side};
      }else next.last={key:'waited',side:u.side};
    }
    evaluate(next);return {ok:true,state:next};
  }
  function create(levelId=0,difficulty='normal',seed=1) {
    if(!Number.isInteger(levelId)||!LEVELS[levelId]||!DIFFICULTIES.includes(difficulty))throw new Error('Invalid campaign settings');
    const l=LEVELS[levelId];
    return {version:1,levelId,difficulty,seed:(seed>>>0)||1,round:1,turn:'p',status:'active',reason:null,held:0,undo:null,last:{key:'begin'},
      sites:copy(l.sites),units:l.units.map(u=>({...u,hp:10,ammo:TYPES[u.type].ammo,moved:false,acted:false,reacted:false}))};
  }
  function random(seed) {const n=(Math.imul(seed,1664525)+1013904223)>>>0;return [n,n/4294967296];}
  // Movement cost depends on terrain and troop type. Occupancy, danger and
  // line of sight are evaluated separately for each candidate move.
  const routeCache=new WeakMap();
  function routesFor(level){
    const layout=level.rows.join('|');
    let book=routeCache.get(level);
    if(!book||book.layout!==layout){
      book={layout,distances:new Map()};
      routeCache.set(level,book);
    }
    return book.distances;
  }
  function pathDistance(s,u,goal,routes) {
    const {width,height}=levelOf(s), to=goal.y*width+goal.x, key=u.type+to;
    let dist=routes.get(key);
    if(!dist){
      dist=new Float64Array(width*height).fill(Infinity);dist[to]=0;
      // Walk backwards from the goal. Each edge costs the price of entering
      // its destination on the forward trip, including forest and hill costs.
      const q=[to];
      while(q.length){
        q.sort((a,b)=>dist[b]-dist[a]);
        const k=q.pop(),x=k%width,y=Math.floor(k/width),n=dist[k]+cost(s,u,x,y);
        if(!Number.isFinite(n))continue;
        for(const [a,b] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){
          const i=b*width+a;
          if(!inside(s,a,b)||n>=dist[i])continue;
          dist[i]=n;q.push(i);
        }
      }
      routes.set(key,dist);
    }
    const distance=dist[u.y*width+u.x];
    return Number.isFinite(distance)?distance:100;
  }
  function chooseAI(s) {
    const legal=actions(s).filter(a=>a.type!=='undo'&&a.type!=='end'&&a.type!=='guard');
    if(!legal.length)return {type:'end'};
    const routes=routesFor(levelOf(s));
    const enemies=s.units.filter(u=>u.side!==s.turn),own=s.sites.filter(p=>p.owner===s.turn),l=levelOf(s),nextRandom=random(s.seed),noise=nextRandom[1];
    let best=null,bestScore=-Infinity;
    for(const a of legal) {
      const u=unit(s,a.id);let score=-10;
      if(a.type==='capture'){const p=siteAt(s,u.x,u.y);score=p.hq?1000:55;}
      if(a.type==='supply')score=(10-u.hp)*3+(TYPES[u.type].ammo-u.ammo)*3+(u.ammo===0?30:0);
      if(a.type==='attack') {
        const v=unit(s,a.target),p=preview(s,u.id,v.id);
        score=24+p.hit*3-p.counter*2+(p.hit>=v.hp?25:0)+(p.counter>=u.hp?-30:0)+(v.type==='i'&&own.some(t=>distance(t,v)<2)?15:0);
      }
      if(a.type==='move') {
        const v={...u,x:a.x,y:a.y,moved:true};
        let goals=u.type==='i'?s.sites.filter(p=>p.owner!==u.side):enemies;
        if(u.ammo===0||(u.hp<=4&&own.length))goals=own;
        if(!goals.length)goals=enemies;
        const before=Math.min(...goals.map(g=>pathDistance(s,u,g,routes))),after=Math.min(...goals.map(g=>pathDistance(s,v,g,routes)));
        score=2+(before-after)*3;
        if(u.type==='i'&&siteAt(s,v.x,v.y)?.owner!==u.side&&siteAt(s,v.x,v.y))score+=40;
        const simulated={...s,units:s.units.map(t=>t.id===u.id?v:t)};
        const shots=enemies.filter(e=>canFire(simulated,v,e));
        if(shots.length)score+=18+Math.max(...shots.map(e=>damage(simulated,v,e)*2+(damage(simulated,v,e)>=e.hp?12:0)));
        if(u.type==='a') {
          const firePositions=enemies.filter(e=>distance(v,e)>=2&&distance(v,e)<=4&&lineOfSight(simulated,v,e));
          if(firePositions.length)score+=16;
          if(enemies.some(e=>distance(v,e)<2))score-=15;
        }
        const danger=enemies.reduce((sum,e)=>sum+(canFire({...simulated,turn:e.side}, {...e,acted:false,moved:false},v)?damage(s,e,v):0),0);
        score-=danger*(s.difficulty==='hard'?1.8:0.8);
        if('fh'.includes(terrain(s,v.x,v.y)))score+=2;
        if(supplySite(s,v)&&u.ammo===0)score+=22;
      }
      // Stable tiny tie-breaker; seed never changes legality or damage.
      score+=noise*((u.x+a.type.length*3+u.y*5)%11)/100;
      if(score>bestScore){bestScore=score;best=a;}
    }
    return best||{type:'end'};
  }
  function aiStep(s) {
    const action=chooseAI(s),result=apply(s,action);
    if(result.ok)result.state.seed=random(s.seed)[0];
    return {...result,action};
  }
  function runAI(s,max=100) {
    let state=s;const side=s.turn,log=[];
    while(state.status==='active'&&state.turn===side&&log.length<max) {const r=aiStep(state);if(!r.ok)throw new Error('AI made illegal action');state=r.state;log.push(r.action);}
    return {state,log};
  }
  function restore(raw) {
    try {
      const s=typeof raw==='string'?JSON.parse(raw):copy(raw),l=LEVELS[s?.levelId];
      if(!l||s.version!==1||!Number.isInteger(s.levelId)||!DIFFICULTIES.includes(s.difficulty)||!Number.isInteger(s.seed)||s.seed<0||s.seed>4294967295||!Number.isInteger(s.round)||s.round<1||s.round>l.limit||!['p','a'].includes(s.turn)||!['active','won','lost'].includes(s.status)||!Number.isInteger(s.held)||s.held<0||s.held>l.hold)return null;
      if(!Array.isArray(s.units)||s.units.length>l.units.length||!Array.isArray(s.sites)||s.sites.length!==l.sites.length)return null;
      const ids=new Set(),occupied=new Set();
      for(const u of s.units) {
        const original=l.units.find(v=>v.id===u.id),key=u.x+','+u.y;
        if(!original||u.type!==original.type||u.side!==original.side||ids.has(u.id)||occupied.has(key)||!inside(s,u.x,u.y)||!Number.isFinite(cost(s,u,u.x,u.y))||!Number.isInteger(u.hp)||u.hp<1||u.hp>10||!Number.isInteger(u.ammo)||u.ammo<0||u.ammo>TYPES[u.type].ammo||['moved','acted','reacted'].some(k=>typeof u[k]!=='boolean')||(u.acted&&!u.moved))return null;
        if(u.guard!==undefined&&(u.guard!==true||!u.acted||u.side!=='p'||u.type==='a'||!u.ammo||(s.turn==='a'&&u.reacted)))return null;
        ids.add(u.id);occupied.add(key);
      }
      for(let i=0;i<s.sites.length;i++){const p=s.sites[i],o=l.sites[i];if(p.x!==o.x||p.y!==o.y||p.hq!==o.hq||![null,'p','a'].includes(p.owner))return null;}
      if((l.mission!=='control'&&s.held!==0)||(s.held>0&&s.sites.filter(p=>!p.hq&&p.owner==='p').length<l.need))return null;
      if(s.undo!==null){const u=unit(s,s.undo?.id);if(!u||u.side!==s.turn||!u.moved||u.acted||!inside(s,s.undo.x,s.undo.y)||at(s,s.undo.x,s.undo.y))return null;
        const prior=copy(s),v=unit(prior,u.id);v.x=s.undo.x;v.y=s.undo.y;v.moved=false;
        if(!Number.isFinite(cost(prior,v,v.x,v.y))||!reachable(prior,u.id).some(p=>p.x===u.x&&p.y===u.y))return null;
      }
      const check=copy(s);check.status='active';evaluate(check);
      if(s.status==='active'&&(check.status!=='active'||s.held>=l.hold))return null;
      if(s.status!=='active') {
        const objectiveWin=s.status==='won'&&((s.reason==='control'&&l.mission==='control'&&s.held>=l.hold&&s.sites.filter(p=>!p.hq&&p.owner==='p').length>=l.need)||(s.reason==='survived'&&l.mission==='defend'&&s.round===l.limit&&s.turn==='a'));
        const timeout=s.status==='lost'&&s.reason==='deadline'&&l.mission!=='defend'&&s.round===l.limit&&s.turn==='a';
        if((objectiveWin&&check.status==='lost')||(timeout&&check.status!=='active')||(!objectiveWin&&!timeout&&(check.status!==s.status||check.reason!==s.reason)))return null;
        if(s.undo!==null)return null;
      }else if(s.reason!==null)return null;
      // Never trust display text from a stored file.
      s.last={key:'restored'};return s;
    }catch{return null;}
  }
  function serialize(s) {if(!restore(s))throw new Error('Invalid state');return JSON.stringify(s);}
  function medal(s) {if(s.status!=='won')return 0;return 1+(s.units.filter(u=>u.side==='p').length===levelOf(s).units.filter(u=>u.side==='p').length?1:0)+(s.difficulty!=='easy'&&s.round<=Math.ceil(levelOf(s).limit*.7)?1:0);}
  return Object.freeze({LEVELS,TYPES,DIFFICULTIES,create,apply,actions,reachable,terrain,at,siteAt,unit,cost,distance,ray,lineOfSight,canFire,damage,preview,chooseAI,aiStep,runAI,restore,serialize,medal});
});
