'use strict';
// Independent purchasing/packing heuristic. All campaign changes go through public rules.
const E=require('./engine.js');
function value(items,round){
  const p=E.profile(items,round),dps=p.weapons.reduce((n,w)=>n+w.damage/w.cooldown*(1+w.crit*.6)+(w.poison||0)/w.cooldown*3,0);
  const pace=Math.min(1,(p.regen+p.capacity/18)/Math.max(.1,p.demand));
  return dps*pace+p.shield*.055+(p.hp-64-round*4)*.045+p.healers.reduce((n,h)=>n+h.heal/h.period,0)*1.3+p.regen*.1;
}
function bestPlacement(s,uid){
  const item=s.items.find(i=>i.uid===uid);let best=null,score=-Infinity;
  for(let r=0;r<4;r++)for(let y=0;y<E.H;y++)for(let x=0;x<E.W;x++)if(E.canPlace(s.items,item.type,x,y,r,uid)){
    const items=s.items.map(i=>i.uid===uid?{...i,x,y,rot:r}:i),v=value(items,s.round)-(x+y)*.0001;
    if(v>score){score=v;best={x,y,r,v};}
  }
  return best;
}
function craftAll(s){let made=0;for(let r=0;r<E.RECIPES.length;r++){
  const [a,b]=E.RECIPES[r];const first=s.items.find(i=>i.type===a&&i.x!==null),second=s.items.find(i=>i.type===b);
  if(!first||!second)continue;
  if(!E.craftable(s,r))outer:for(let rot=0;rot<4;rot++)for(let y=0;y<E.H;y++)for(let x=0;x<E.W;x++)if(E.canPlace(s.items,second.type,x,y,rot,second.uid)&&E.adjacent(first,{...second,x,y,rot})){E.move(s,second.uid,x,y,rot);break outer;}
  if(E.craftable(s,r)&&E.craft(s,r).ok)made++;
}return made;}
function shopTurn(s){
  let purchases=0,crafts=craftAll(s),rolls=0;
  for(let turn=0;turn<14;turn++){
    let best=null;const old=value(s.items,s.round);
    for(let slot=0;slot<4;slot++){
      if(!s.shop[slot]||E.ITEMS[s.shop[slot].type].price>s.gold)continue;
      const candidates=[null,...s.items.filter(i=>i.type!=='flintblade'&&i.type!=='springflask').map(i=>i.uid)];
      for(const remove of candidates){
        // Cloning is not used to change outcomes; this is a legal look-ahead of shop actions.
        const trial=JSON.parse(JSON.stringify(s));
        if(remove!==null)E.sell(trial,remove);
        const bought=E.buy(trial,slot);if(!bought.ok)continue;
        const pos=bestPlacement(trial,bought.uid);if(!pos)continue;
        E.move(trial,bought.uid,pos.x,pos.y,pos.r);craftAll(trial);
        const score=value(trial.items,trial.round)-old;
        if(score>.035&&(!best||score>best.score))best={slot,remove,pos,score};
      }
    }
    if(best){if(best.remove!==null)E.sell(s,best.remove);const bought=E.buy(s,best.slot);E.move(s,bought.uid,best.pos.x,best.pos.y,best.pos.r);purchases++;crafts+=craftAll(s);}
    else if(s.gold>=5&&rolls<3){E.refresh(s);rolls++;}else break;
  }
  // Each support gets one legal relocation pass to strengthen actual star connections.
  for(const item of s.items.filter(i=>E.ITEMS[i.type].effect)){
    const pos=bestPlacement(s,item.uid);if(pos)E.move(s,item.uid,pos.x,pos.y,pos.r);
  }
  return {purchases,crafts};
}
function solve(seed){let state=E.newGame(seed),purchases=0,crafts=0;for(let r=1;r<=16;r++){
  const result=shopTurn(state);purchases+=result.purchases;crafts+=result.crafts;
  if(!E.validate(state))throw Error('invalid pack '+r);
  const battle=E.runRound(state);if(!battle.ok)throw Error(battle.error);
  E.nextRound(state);
  // Exercise the same serialization/rehydration path a player uses between stops.
  const saved=E.restore(E.serialize(state));if(saved.recovered)throw Error('save failure');state=saved.state;
}return {state,purchases,crafts};}
if(require.main===module){for(const seed of process.argv.slice(2).length?process.argv.slice(2):['frontier','postcard','16']){const start=Date.now(),r=solve(seed);console.log(JSON.stringify({seed,wins:r.state.wins,draws:r.state.draws,purchases:r.purchases,crafts:r.crafts,ms:Date.now()-start}));}}
module.exports={solve,shopTurn,value,bestPlacement};
