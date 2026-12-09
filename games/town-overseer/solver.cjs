'use strict';
// Legal input policy used only by verification, never loaded by the game.
const E=require('./engine.js');
function target(s){
 const r=s.resources, danger=s.enemies.some(e=>e.pos>.55),weights={farm:r.food<4?8:r.food<12?3:.1,saw:r.wood<4?9:r.wood<12?4:.2,workshop:r.tools<2?9:r.tools<6?4:.1,camp:r.guards<4?13:r.guards<8?8:r.guards<10?3:0,tower:danger?12:1,repair:s.wall<s.maxWall*.6?13:s.wall<s.maxWall?4:0,park:0};
 let best=-Infinity,choice=[0,0];for(let y=0;y<=2;y++)for(let x=0;x<=5-s.gaze.w;x++){let v=0;for(let dy=0;dy<2;dy++)for(let dx=0;dx<s.gaze.w;dx++){const i=(y+dy)*5+x+dx,type=s.tiles[i].type;if(E.possible(s,type))v+=weights[type]*(E.adjacent(s,i)?1.25:1);}
 if(x===s.gaze.x&&y===s.gaze.y)v+=.2;if(v>best){best=v;choice=[x,y];}}
 return choice;
}
function advance(s){if(s.phase==='ready')E.start(s);if(s.phase==='reward'){const k=['wide','veteran','harvest','craft','supply','walls'].find(x=>s.offers.includes(x));E.choose(s,k);}if(s.phase==='running'){E.focus(s,...target(s));for(let i=0;i<10;i++)E.step(s,.1);}}
function run(scene,seed=123){const s=E.create(scene,seed);const path=[];let phase=s.phase;for(let i=0;i<1500&&!['won','lost'].includes(s.phase);i++){advance(s);if(s.phase!==phase){path.push({phase:s.phase,wave:s.wave,time:Math.round(s.time),wall:s.wall,resources:{...s.resources},offers:[...s.offers]});phase=s.phase;}}return {state:s,path};}
module.exports={target,advance,run};if(require.main===module)for(let scene=0;scene<4;scene++){const {state:s,path}=run(scene);console.log(JSON.stringify({scene,phase:s.phase,wave:s.wave,wall:s.wall,time:s.time,resources:s.resources,path}));}
