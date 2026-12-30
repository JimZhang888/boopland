// Seven squares, three beats per round. All plans and replays are pure data.
(function (root, build) {
  const rules = build();
  if (typeof module === 'object' && module.exports) module.exports = rules;
  else root.Windup = rules;
})(globalThis, function () {
  'use strict';
  const budget = 5, rounds = 8;
  const cardinal = [[0,-1],[1,0],[0,1],[-1,0]];
  const diagonal = [[1,-1],[1,1],[-1,1],[-1,-1]];
  const toys = {
    duck: {dirs: cardinal, turns: 3},
    frog: {dirs: cardinal, turns: 2, hop: true},
    crab: {dirs: cardinal.concat(diagonal), turns: 2},
    bear: {dirs: cardinal, turns: 2, heavy: true},
    fox:  {dirs: diagonal.concat(cardinal), turns: 1, heavy: true}
  };
  const layouts = [
    [], [16,18,30,32], [9,11,37,39,21,27,17,31], [10,38,22,26], [15,19,29,33,17,31],
    [8,12,16,32,36,40,10,38], [2,4,15,19,29,33,44,46,17,31], [9,11,23,25,37,39,38,10]
  ];
  const dist = (a,b) => Math.abs(a%7-b%7)+Math.abs(Math.floor(a/7)-Math.floor(b/7));
  const team = i => i<3 ? 0 : 1;
  const base = s => s ? 0 : 6;
  const own = (i,s) => team(i)===s;
  function start(level=0, roster=['duck','duck','crab']) {
    const opposition = [
      ['duck','crab','duck'],['duck','frog','crab'],['crab','duck','frog'],
      ['frog','bear','duck'],['bear','duck','crab'],['crab','frog','bear'],
      ['fox','duck','bear'],['frog','crab','fox']
    ][level%8];
    return {level,round:1, rocks:layouts[level%8].slice(),types:roster.concat(opposition),
      at:[43,45,47,5,3,1],flag:24,carrier:-1, winner:null};
  }
  // A legal command is its destination. Other pieces can move before arrival.
  function options(s,i) {
    const t=toys[s.types[i]], from=s.at[i], out=[{to:from,cost:0,path:[]}];
    for(const [dx,dy] of t.dirs) {
      let x=from%7, y=Math.floor(from/7), path=[];
      for(let cost=1;cost<=t.turns;cost++) {
        const n=t.hop && cost===1 && s.carrier!==i ? 2 : 1;
        x+=dx*n; y+=dy*n;
        const to=y*7+x;
        if(x<0||x>6||y<0||y>6||s.rocks.includes(to))break;
        path.push(to); out.push({to,cost,path:path.slice()});
      }
    }
    return out;
  }
  // Legacy orders are square numbers. A delayed move spends one beat and
  // one wind at its starting square, where the toy can still block or be tagged.
  const target=order=>order?.delay===1?order.to:order;
  function read(s,side,dest) {
    if(!Array.isArray(dest)||dest.length!==3) return null;
    const moves=Array.from(dest,(order,j)=>{
      const i=j+3*side,m=options(s,i).find(q=>q.to===target(order));
      if(!m||order?.delay!==1)return m;
      if(!m.cost||m.cost>=3)return null;
      return {cost:m.cost+1,path:[s.at[i],...m.path]};
    });
    if(moves.some(m=>!m))return null;
    const cost=moves.reduce((a,m)=>a+m.cost,0);
    return cost<=budget ? {cost,paths:moves.map(m=>m.path)} : null;
  }
  function resolve(s,paths) {
    let at=s.at.slice(),carrier=s.carrier,flag=s.flag,winner=null;
    const stopped=new Set(),frames=[];
    for(let b=0;b<3 && winner===null;b++) {
      const wants=at.map((p,i)=>stopped.has(i)?p:(paths[i][b]??p));
      const moved=wants.map((p,i)=>p!==at[i]);
      // All occupants must be able to leave. Opposite swaps are blocked.
      for(let i=0;i<6;i++) if(moved[i]) {
        const j=at.indexOf(wants[i]);
        if(j!==-1 && wants[j]===at[i])moved[i]=moved[j]=false;
      }
      const groups=new Map();
      wants.forEach((p,i)=>{if(moved[i]) {
        if(!groups.has(p))groups.set(p,[]);
        groups.get(p).push(i);
      }});
      for(const g of groups.values())if(g.length>1) {
        const heavy=g.filter(i=>toys[s.types[i]].heavy);
        // The pennant leans toward blue on odd rounds and red on even rounds.
        // Right of way only resolves same-destination ties, never a swap.
        const contenders=heavy.length?heavy:g;
        const favoured=contenders.filter(i=>own(i,(s.round+1)%2));
        const priority=contenders.length===1?contenders[0]:
          (favoured.length===1?favoured[0]:-1);
        for(const i of g)if(priority!==i)moved[i]=false;
      }
      let changed=true;
      while(changed) {
        changed=false;
        for(let i=0;i<6;i++) if(moved[i]) {
          const j=at.indexOf(wants[i]);
          if(j!==-1&&!moved[j]) { moved[i]=false;changed=true; }
        }
      }
      let hit=[],steal=-1,pick=-1;
      for(let i=0;i<6;i++)if(!moved[i]&&wants[i]!==at[i]) {
        stopped.add(i);hit.push(i);
      }
      if(carrier!==-1&&!moved[carrier]){
        // A stopped carrier can be tagged. Heavy first, then lineup order.
        const tags=hit.filter(i=>team(i)!==team(carrier)&&wants[i]===at[carrier]);
        const heavy=tags.filter(i=>toys[s.types[i]].heavy);
        if(tags.length)steal=heavy[0]??tags[0];
        if(steal!==-1)carrier=steal;
      }
      at=at.map((p,i)=>moved[i]?wants[i]:p);
      if(carrier===-1&&at.includes(flag))carrier=pick=at.indexOf(flag);
      if(carrier!==-1){
        flag=at[carrier];
        if(Math.floor(flag/7)===base(team(carrier)))winner=team(carrier);
      }
      frames.push({at:at.slice(),carrier,flag,hit,steal,pick,wants,beat:b+1});
    }
    if(winner===null && s.round>=rounds)winner=carrier===-1?2:team(carrier);
    return {frames,next:{...s,at,carrier,flag,winner,round:s.round+1}};
  }
  function play(s,blue,red) {
    const p=read(s,0,blue),q=read(s,1,red);
    if(s.winner!==null||!p||!q)return null;
    return resolve(s,p.paths.concat(q.paths));
  }
  // Static distance in beats, also around obstacles. Use reverse edges for jumps.
  function distances(s,i,targets) {
    const prev=Array.from({length:49},()=>[]), t=toys[s.types[i]];
    for(let p=0;p<49;p++)if(!s.rocks.includes(p)){
      for(const [dx,dy] of t.dirs) {
        const k=t.hop&&s.carrier!==i?2:1, x=p%7+k*dx, y=Math.floor(p/7)+k*dy;
        if(x>=0&&x<7&&y>=0&&y<7)prev[y*7+x].push(p);
      }
    }
    const queue=targets.filter(x=>!s.rocks.includes(x));
    const d=Array(49).fill(15);
    for(const p of queue)d[p]=0;
    for(let j=0;j<queue.length;j++)for(const p of prev[queue[j]])if(d[p]===15){
      d[p]=d[queue[j]]+1;
      queue.push(p);
    }
    return d;
  }
  // Rank candidate paths using the public board. The planner never receives the player's order.
  function plans(s,side) {
    const start=side*3, carrier=s.carrier, has=carrier>=0&&own(carrier,side);
    const goal=has?base(side)*7+s.flag%7:s.flag;
    const choices=[0,1,2].map(j=>{
      const i=start+j;
      const pathDist=distances(s,i,i===carrier?Array.from({length:7},(_,x)=>base(side)*7+x):[s.flag]);
      return options(s,i).map(m=>{
        const d=dist(m.to,goal),last=dist(s.at[i],goal);
        let value=(last-d)*(i===carrier?1:1.5)-m.cost*.35;
        if(!has||i===carrier)value+=(pathDist[s.at[i]]-pathDist[m.to])*(i===carrier?9:.55);
        if(!has&&m.path.includes(s.flag))value+=13-m.path.indexOf(s.flag);
        if(has&&i===carrier&&Math.floor(m.to/7)===base(side))value+=80;
        if(!has&&carrier>=0&&m.path.some(p=>p===s.flag+(side?7:-7)))value+=6;
        return {...m,value};
      });
    });
    const plans=[];
    for(const a of choices[0])for(const b of choices[1])for(const c of choices[2]){
      if(a.cost+b.cost+c.cost>budget)continue;
      const clash=3-new Set([a.to,b.to,c.to]).size;
      plans.push({dest:[a.to,b.to,c.to],paths:[a.path,b.path,c.path],
        value:a.value+b.value+c.value-12*clash});
    }
    return plans.sort((a,b)=>b.value-a.value);
  }
  function assess(s,side){
    if(s.winner!==null)return s.winner===2?0:s.winner===side?1000:-1000;
    const nearest=who=>Math.min(...s.at.slice(who*3,who*3+3).map(p=>dist(p,s.flag)));
    if(s.carrier===-1)return 3*(nearest(1-side)-nearest(side));
    const owner=team(s.carrier);
    return (owner===side?1:-1)*(55-5*Math.abs(base(owner)-Math.floor(s.flag/7))+nearest(1-owner)*3);
  }
  function ai(s,side=1,skill=Math.min(3,Math.floor((s.level+1)/2))) {
    const ours=plans(s,side);
    if(skill===0)return ours[(s.round*11+s.level*3)%Math.min(20,ours.length)].dest;
    const theirs=plans(s,1-side), rivals=[theirs[0],theirs[Math.min(7,theirs.length-1)],
      {paths:[[],[],[]]}];
    if(skill>=2)for(let j=1;j<Math.min(theirs.length,36);j+=5)rivals.push(theirs[j]);
    let best=-Infinity,order;
    for(const a of ours.slice(0,skill*30)){
      let score=0,worst=Infinity;
      for(const b of rivals){
        const value=assess(resolve(s,side?b.paths.concat(a.paths):a.paths.concat(b.paths)).next,side);
        score+=value;worst=Math.min(value,worst);
      }
      score=score/rivals.length+a.value*.15+(skill===3 ? .4 : 0)*worst;
      if(score>best){best=score;order=a.dest;}
    }
    return order;
  }
  return {start,options,read,target,play,ai,budget,rounds,toys,layouts};
});
