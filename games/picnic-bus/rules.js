// All moves settle completely before the next dispatch. The same reducer drives
// the animation log, undo/reload and the hint search.
const BusRules = (() => {
  function read([bays, garage, line, target]) {
    const lanes = garage.split(' ').map(row => row.match(/../g)
      .map(pair => ({kind:+pair[0], cap:+pair[1]})));
    return {bays, lanes, line:Array.from(line, Number), target};
  }
  const start = level => ({pos:level.lanes.map(()=>0), at:0, parked:[], best:0});
  // One group may board out of order per trip. Move only as many
  // consecutive riders as have a seat; preserve everyone else's order.
  function priority(level, state, offset){
    if(state.line||!Number.isInteger(offset)||offset<1||offset>=6)return null;
    const line=level.line.slice(),i=state.at+offset,kind=line[i];
    if(kind===undefined||line[i-1]===kind)return null;
    const room=state.parked.reduce((n,b)=>n+(b.kind===kind?b.cap-b.used:0),0);
    let count=0;
    while(count<room&&offset+count<6&&line[i+count]===kind)count++;
    if(!count)return null;
    line.splice(state.at,0,...line.splice(i,count));
    return {kind,count,line};
  }
  function move(level, state, lane, events) {
    if(!Number.isInteger(lane))return null;
    const {lanes,bays}=level,pass=lane<0&&priority(level,state,-lane);
    const line=pass?.line||state.line||level.line;
    const next = lanes[lane]?.[state.pos[lane]];
    if (!pass&&(!next||state.parked.length===bays))return null;
    const pos = state.pos.slice(), parked = state.parked.map(b=>({...b}));
    let at = state.at, slot = 0, combo = 0;
    while (parked.some(b=>b.slot===slot)) slot++;
    if(!pass){
      pos[lane]++;
      const bus = {...next, used:0, slot};
      parked.push(bus);
      events?.push({type:'arrive',lane,bus:{...bus}});
    }
    for (;;) {
      // First arrival has priority, even if a lower numbered bay was freed.
      const i = parked.findIndex(b=>b.kind===line[at]);
      if (i < 0) break;
      const b = parked[i];
      events?.push({type:'hop', bus:{...b}, at});
      at++;
      if (++b.used===b.cap) {
        parked.splice(i,1);
        combo++;
        events?.push({type:'go', bus:{...b}, combo});
      }
    }
    return {pos,parked,at,best:Math.max(state.best,combo),...(line===level.line?{}:{line})};
  }
  function planner(level) {
    const memo = new Map();
    function solve(s) {
      if (s.at===level.line.length) return {lane:-1, peak:0};
      if (s.parked.length===level.bays) return null;
      const key = (s.line?.slice(s.at).join('')||'')+'|'+s.pos.join(',')+'|'+s.at+'|'+s.parked.map(b=>b.kind+':'+(b.cap-b.used)).join(',');
      if (memo.has(key)) return memo.get(key);
      let result=null, most=-1;
      for (let i=0;i<s.pos.length;i++) {
        const dispatches = [];
        const n=move(level,s,i,dispatches);
        if (!n) continue;
        const tail=solve(n);
        if (!tail) continue;
        const peak=Math.max(dispatches.filter(d=>d.type==='go').length, tail.peak);
        if (!result || peak>result.peak || (peak===result.peak && n.at>most)) {
          result={lane:i,peak};
          most=n.at;
        }
      }
      memo.set(key,result);
      return result;
    }
    return solve;
  }
  return {read,start,move,priority,planner};
})();
if (typeof module !== 'undefined') module.exports = BusRules;
