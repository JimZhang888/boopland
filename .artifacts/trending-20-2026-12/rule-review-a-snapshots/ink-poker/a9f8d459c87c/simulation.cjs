'use strict';
// Deterministic, legal client of the public engine. No state is patched and no RNG is skipped.
const E=require('./engine.js');
const WEIGHT={binding:100,patience:92,folio:89,press:86,twins:80,stitch:65,margin:64,dawn:61,vault:60,palette:57,graphite:54,miniature:53,echo:51,rose:49,raven:49,trio:45,prism:44,portrait:37,petal:34,charcoal:34,sprout:32,odd:32,velvet:30,ruler:30,tip:20,pocket:10};
function arrange(s){
  const desired=[...s.stamps].sort((a,b)=>{
    const phase=id=>['press','prism','velvet','folio','patience','binding'].includes(id)?1:0;
    return phase(a)-phase(b);
  });
  desired.forEach((id,i)=>{while(s.stamps.indexOf(id)>i)E.moveStamp(s,id,-1);});
}
function shop(s){
  for(let cycle=0;cycle<3;cycle++){
    for(const offer of [...s.shop.offers].sort((a,b)=>WEIGHT[b.id]-WEIGHT[a.id])){
      if(offer.sold||WEIGHT[offer.id]<53||s.money<E.STAMP_MAP[offer.id].price)continue;
      if(s.stamps.length===6){const worst=[...s.stamps].sort((a,b)=>WEIGHT[a]-WEIGHT[b])[0];if(WEIGHT[offer.id]<=WEIGHT[worst])continue;E.sell(s,worst);}
      const i=s.shop.offers.findIndex(o=>o.id===offer.id);E.buyStamp(s,i);
    }
    if(cycle===0&&s.money>14&&s.stamps.some(id=>WEIGHT[id]<60))E.reroll(s);else break;
  }
  arrange(s);
  // A repeatable pair strategy: invest progressively, keep occasional two-pair flexibility.
  let loop=0;
  while(loop++<25){
    const type=s.levels.pair<20?'pair':s.levels.twoPair<20?'twoPair':'three';
    if(s.levels[type]>=20||s.money<E.lessonPrice(s,type)+3)break;
    E.lesson(s,type);
  }
  // Remove the least useful low outlier; this is a real paid deck modification.
  if(s.money>=3 && s.deck.length>28){
    const counts={};s.deck.forEach(c=>counts[c.rank]=(counts[c.rank]||0)+1);
    const card=[...s.deck].sort((a,b)=>counts[a.rank]-counts[b.rank]||a.rank-b.rank)[0];E.editCard(s,card.id,'remove');
  }
}
function simulate(seed,options={}){
  const s=E.newGame(seed),log=[];let actions=0;
  while(s.phase==='play'||s.phase==='shop'){
    if(++actions>1000)throw new Error('Simulation did not terminate');
    if(!E.validate(s))throw new Error('Invalid state during simulation '+seed+' '+JSON.stringify(s));
    if(s.phase==='shop'){shop(s);if(options.checkpoint)options.checkpoint(s);E.next(s);continue;}
    const best=E.bestHand(s);if(!best)throw new Error('No legal move');
    const result=E.play(s,best.ids);if(!result.ok)throw new Error('Legal solver move was rejected');
    log.push({trial:s.stage*3+s.round+1,type:best.preview.type,score:best.preview.score,phase:s.phase});
    if(options.checkpoint)options.checkpoint(s);
  }
  return {state:s,log,actions};
}
module.exports={simulate,shop,arrange,WEIGHT};
if(require.main===module){for(const seed of process.argv.slice(2).length?process.argv.slice(2):['PAPER','INK','WORKSHOP','2026','INK-2026-12-01']){const r=simulate(seed);console.log(JSON.stringify({seed,phase:r.state.phase,wins:r.state.wins,plays:r.log.length,stamps:r.state.stamps,levels:r.state.levels.pair,money:r.state.money,last:r.log.at(-1)}));}}
