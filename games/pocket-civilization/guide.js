/* Optional suggestions. Commands use the same rules and costs as manual play. */
(function(root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./engine.js'));
  else root.PocketGuide = factory(root.PocketCiv);
})(globalThis, function(E) {
  'use strict';
  const move = (u,to) => ({type:'move', unit:u.id, to});
  const techOrder = ['agriculture','writing','masonry','philosophy','engineering','astronomy','bronze','currency'];

  // Reveal only from an already explored destination. Never score hidden terrain.
  function explore(s,u) {
    if (!u?.moves) return;
    const known = s.explored[0], options = E.reachable(s,u);
    const first = s.turn===1 && u.tile===E.idx(3,4) && u.moves===3;
    // E6 is already in the starting city's sight. Take the southern
    // fork if the visible coast would cut off a follow-up move from E5.
    const fork=E.idx(4,5);
    const opening=known[fork]&&!E.land(s,fork)?E.idx(3,5):E.idx(4,4);
    const seen = E.visible(s,0);
    const danger = E.ownUnits(s,1).filter(v=>seen[v.tile] && E.UNITS[v.kind].attack);
    const destinations = options.map(({tile,cost})=>{
      const gain = known.reduce((n,v,i)=>n+Number(!v && E.distance(tile,i)<=2),0);
      const ruins = known[tile] && s.tiles[tile].ruin;
      const risk = danger.some(v=>E.distance(tile,v.tile)<=E.UNITS[v.kind].range);
      const score = (first && tile===opening ? 200 : 0) + (ruins ? 100 : 0) + gain*5 - cost;
      return {tile, score, gain, ruins, risk};
    }).filter(d=>!d.risk && !E.cityAt(s,d.tile) && (d.gain || d.ruins)).sort((a,b)=>b.score-a.score);
    const choice = destinations[0];
    if (choice) return {kind:choice.ruins?'ruins':'scout',unit:u,to:choice.tile,actions:[move(u,choice.tile)]};
  }

  function build(s,u) {
    if (!u?.moves || u.kind!=='worker' || u.owner!==0) return;
    const candidates = [];
    for (const [id,d] of Object.entries(E.IMPROVEMENTS)) {
      if (!s.players[0].tech.includes(d.tech) || s.players[0].gold<d.gold) continue;
      for (const site of E.worksites(s,u,id)) {
        if (site.reasons.length || !site.worked) continue;
        const {food,production,science,gold} = site.change;
        const score = food+production*1.2+science*1.1+gold*.65;
        if (score>0) candidates.push({id,site,score});
      }
    }
    const best = candidates.sort((a,b)=>b.score-a.score || a.site.cost-b.site.cost)[0];
    if (!best) return;
    const {id,site} = best, actions = site.cost ? [move(u,site.tile)] : [];
    actions.push({type:'improve',unit:u.id,improvement:id});
    return {kind:'build',unit:u,to:site.tile,id,site,actions};
  }

  // Pick the nearest reachable, explored site. Re-evaluate after each turn,
  // as traffic, borders or an approaching rival can invalidate a plan.
  function settle(s,u){
    if(!u?.moves || u.kind!=='settler')return;
    if(E.canFound(s,0,u.tile))return {kind:'found',unit:u,actions:[{type:'found',unit:u.id}]};
    const visible=E.visible(s,0), enemies=E.ownUnits(s,1).filter(v=>visible[v.tile] && E.UNITS[v.kind].attack);
    const safe=n=>!enemies.some(v=>E.distance(v.tile,n)<=E.UNITS[v.kind].range);
    const known=s.explored[0],queue=[u.tile],prev=new Map([[u.tile,null]]);
    const options=new Set(E.reachable(s,u).map(v=>v.tile));
    for(let i=0;i<queue.length;i++){
      const n=queue[i];
      if(E.canFound(s,0,n)){
        let to=n;
        while(to!=null && !options.has(to))to=prev.get(to);
        if(to==null)return;
        return {kind:'settle',unit:u,to,site:n,actions:[move(u,to)]};
      }
      const around=E.neighbors(n).filter(v=>known[v]).sort((a,b)=>Number(s.tiles[a].terrain!=='plain')-Number(s.tiles[b].terrain!=='plain'));
      for(const v of around){
        if(prev.has(v)||!E.land(s,v)||!safe(v)||E.unitAt(s,v)||E.cityAt(s,v)?.owner===1)continue;
        prev.set(v,n);queue.push(v);
      }
    }
  }

  function production(s,c) {
    const units = E.ownUnits(s,0), cities = E.ownCities(s,0);
    const has = kind=>units.some(u=>u.kind===kind) || cities.some(v=>v.project===kind);
    const priority = [
      'beacon', ...(!has('worker')?['worker']:[]),
      ...(!has('settler') && cities.length<3 ? ['settler']:[]),
      'library','workshop','university','granary',
      ...(!has('scout')?['scout']:[]),
      ...(!has('archer')?['archer']:[]), 'walls',
      ...(units.filter(u=>E.UNITS[u.kind].attack>=4).length < cities.length+1 ? ['guard','warrior']:[]),
      ...(s.players[0].tech.length<8 ? ['study']:[]),'wealth'
    ];
    return priority.find(id=>E.canProject(s,c,id));
  }

  function suggest(s,selected,kind) {
    if (s.result) return {kind:'result'};
    const p=s.players[0], units=E.ownUnits(s,0).filter(u=>u.moves>0);
    const current=kind==='unit' && units.find(u=>u.tile===selected);
    const scout=current?.kind==='scout' ? current : units.find(u=>u.kind==='scout');
    const expedition=explore(s,scout);
    if (current) {
      const target=E.attackTargets(s,current)[0];
      if (target) return {kind:'battle',unit:current,to:target.tile};
      const colony=settle(s,current);
      if(colony)return colony;
      const site=build(s,current);
      if (site) return site;
      if (current===scout && expedition && (s.turn===1 || expedition.kind==='ruins')) return expedition;
    }
    if (!p.research) {
      const id=techOrder.find(k=>E.canResearch(s,0,k));
      if (id) return {kind:'research',id,actions:[{type:'research',tech:id}]};
    }
    const idle=E.ownCities(s,0).filter(c=>!c.project || !E.canProject(s,c,c.project));
    // Trade and study repeat until changed. Remind the player once a
    // star atlas can actually be built, even when every city is trading.
    if (!idle.length && p.tech.includes('astronomy') && !E.ownCities(s,0).some(c=>c.project==='beacon')) {
      const free=E.ownCities(s,0).find(c=>['wealth','study'].includes(c.project));
      if(free)idle.push(free);
    }
    const city=idle.find(c=>c.tile===selected) || idle[0];
    if (city) {
      const id=production(s,city);
      return {kind:'queue',city,id,actions:[{type:'queue',city:city.id,project:id}]};
    }
    for (const u of units) {
      if (u===current) continue;
      if (E.attackTargets(s,u).length || settle(s,u) || build(s,u)) return {kind:'focus',unit:u};
    }
    if (expedition) return current===scout ? expedition : {kind:'focus',unit:scout};
    return {kind:'ready'};
  }

  // A failed second step must not spend a movement point or leave a partial save.
  function run(s,actions) {
    let next=s;
    for (const action of actions) {
      const result=E.act(next,action);
      if (!result.ok) return {...result,state:s};
      next=result.state;
    }
    return {ok:true,state:next};
  }
  return Object.freeze({suggest,run,build,explore,settle});
});
