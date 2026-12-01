'use strict';
const E = require('./engine.js');
// An independent, deterministic player: estimates redraws from the public ticket weights.
// It never reads the game's RNG or edits the game state.
function play(seed, observer = () => {}) {
  let s=E.newGame(seed), search=73241;
  const step=a=>{s=E.reduce(s,a);observer(s,a);};
  const random=()=>{search=(Math.imul(search,1664525)+1013904223)>>>0;return search/4294967296;};
  const preferred=['seal','echo','spool','magnet','abacus','inkwell','garden','ribbon','hinge','prism','clock','purse','eraser','clip'];
  let guard=0;
  while(!['won','lost'].includes(s.phase)&&guard++<3000){
    if(s.phase==='ready'){
      if(s.spins>0)step({type:'spin'});else step({type:'close'});
    } else if(s.phase==='select'){
      const weight=E.weights(s),tickets=Object.entries(weight).flatMap(([id,n])=>Array(n).fill(id));
      const score=b=>E.evaluate(b,s.charms,{spins:s.spins}).total;
      const baseline=score(s.board);
      const importance=s.board.map((id,i)=>{
        let avg=0;for(const [replacement,n] of Object.entries(weight)){const b=s.board.slice();b[i]=replacement;avg+=score(b)*n/tickets.length;}
        return {i,value:baseline-avg};
      }).sort((a,b)=>b.value-a.value);
      const keep=importance.filter(x=>x.value>0).slice(0,E.limits(s).locks).map(x=>x.i);
      let estimate=0;
      for(let t=0;t<24;t++)estimate+=score(s.board.map((id,i)=>keep.includes(i)?id:tickets[Math.floor(random()*tickets.length)]))/24;
      if(s.rerolls>0 && estimate>baseline+2){
        s.locked.forEach((locked,i)=>{if(locked!==keep.includes(i))step({type:'lock',index:i});});
        step({type:'reroll'});
      }else step({type:'settle'});
    }else if(s.phase==='shop'){
      let bought=false;
      for(const id of preferred){if(s.shop.charms.includes(id)&&s.ink>=E.price(s,'charm',id)){step({type:'buyCharm',id});bought=true;}}
      for(const id of ['flower','sun','bee','dew']){
        const cap={flower:6,sun:3,bee:2,dew:4}[id];
        if(s.shop.symbols.includes(id)&&s.pool.filter(x=>x===id).length<cap&&s.ink>=E.price(s,'symbol',id))step({type:'buySymbol',id});
      }
      for(const id of ['stone','bell','cloud','leaf','seed']){
        const min={stone:0,bell:0,cloud:0,leaf:1,seed:1}[id];
        if(s.pool.filter(x=>x===id).length>min&&s.pool.length>9&&s.ink>=E.removePrice(s))step({type:'remove',id});
      }
      if(s.shop.refreshes<2&&s.ink>75)step({type:'refresh'});else step({type:'next'});
    }
  }
  if(guard>=3000)throw new Error('simulation stalled');
  return s;
}
module.exports={play};
if(require.main===module){
  const results=Array.from({length:24},(_,i)=>play('PAPER-'+String(i+1).padStart(3,'0')));
  console.log(JSON.stringify({wins:results.filter(s=>s.phase==='won').length,runs:results.length,rounds:results.map(s=>s.round+1),scores:results.map(s=>s.history.map(h=>h.earned))},null,2));
}
