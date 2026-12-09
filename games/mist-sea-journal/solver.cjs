'use strict';
const E=require('./engine.js');
// A legal action-only itinerary. No currency, position or collection is injected.
function voyage(){const s=E.fresh(),log=[];function act(name,...args){const result=E[name](s,...args);log.push({name,args});if(['move','upgrade','claim','pack','rest','wait'].includes(name)&&!result)throw Error('Illegal '+name+' '+args);return result;}
function go(x,y){for(const p of E.path(s,x,y))act('move',...p);if(s.x!==x||s.y!==y||s.hull<=0)throw Error('Unreachable '+x+','+y);}
function claim(){while(!s.won&&E.ready(s)){if(s.chapter===5&&(s.x!==1||s.y!==1))return;act('claim');}}
function dock(x,y){go(x,y);act('sell');act('rest');claim();}
for(let trip=0;trip<6;trip++){go(3,1);for(let i=0;i<2;i++){act('catchFish');act('pack');}dock(1,1);}
act('upgrade','lamp');act('upgrade','lamp');act('upgrade','net');act('rest');
for(let r=0;r<4;r++){let port=E.ports[r],spot=E.shoals[r*2];dock(...port);for(let attempt=0;attempt<8&&!([0,1,2].every(i=>s.seen.includes(r*4+i)));attempt++){go(...spot);for(let i=0;i<3;i++){act('catchFish');if(s.pending&&!act('pack'))throw Error('Full');}dock(...port);}
let distance=E.path(s,...spot).length;while(s.hour<18-distance)act('wait');go(...spot);act('catchFish');act('pack');dock(...port);}
dock(1,1);claim();if(!s.won||s.seen.length!==16)throw Error('Incomplete story '+JSON.stringify(s));return {state:s,log};}
module.exports={voyage};if(require.main===module)console.log(JSON.stringify(voyage(),null,2));
