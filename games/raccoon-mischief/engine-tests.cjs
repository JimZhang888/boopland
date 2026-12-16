const out='D:/boopland/.qa/upgrade88/raccoon-mischief/';require('node:fs').mkdirSync(out,{recursive:true});process.chdir(out);
const assert=require('node:assert/strict'),fs=require('node:fs');const {World,ZONES}=require('./engine.js');
let w=new World(),log=[];const tick=s=>{for(let k=0;k<s*60;k++)w.tick(1/60)};
function go(x,y,target){w.go(x,y,target);for(let k=0;k<1800;k++){w.tick(1/60);if(!w.s.player.path.length)break}}
function take(id){const i=w.item(id);if(i.zone!==w.s.zone)w.travel(i.zone);for(let tries=0;tries<4;tries++){go(i.x,i.y,id);if(w.s.player.held===id)return;if(i.carrier)tick(8)}assert.equal(w.s.player.held,id,'take '+id)}
function put(id,spot){take(id);let z=ZONES.find(z=>z.spots.some(s=>s.id===spot));if(w.s.zone!==z.id)w.travel(z.id);let p=w.spot(spot);go(p.x,p.y);if(w.s.player.held!==id){take(id);go(p.x,p.y)}w.drop();tick(.3);log.push({action:id+' -> '+spot,time:w.s.time,done:w.s.done.map((b,k)=>b?k:null).filter(x=>x!==null),catches:w.s.catches});}
function lure(x,y,seconds=8){go(x,y);w.noise();tick(seconds)}
put('slipper','basket');assert(w.s.done[0]);put('fruitSign','flowerstall');put('flowerSign','fruitstall');assert(w.s.done[1]);put('apple','flowerstall');lure(700,245,9);assert(w.s.done[2],'apple delivery');
take('bread');go(720,420);tick(.5);assert(w.s.done[3],'lure Otto');w.drop();put('cabbage','bellpost');assert(w.s.done[4]);put('bread','picnic');put('apple','picnic');assert(w.s.done[5]);
w.travel(1);put('hat','scarecrow');put('gardenSlipper','pond');lure(400,300,12);assert(w.s.done[8],'wet return');put('can','teatable');lure(705,280,10);assert(w.s.done[9],'can tea');put('crate','sprinkler');lure(460,440,12);assert(w.s.done[11],'sprinkler visitor');
w.travel(2);put('sock','wash');put('soap','fountain');put('flowerSign','door');lure(710,430,10);assert(w.s.done[14],'wrong sign');put('hat','line');put('parcel','wash');lure(210,270,10);assert(w.s.done[16],'parcel wash');put('bell','square');put('flower','square');put('ribbon','square');go(220,520);w.noise();tick(1);assert(w.s.done.slice(0,18).every(Boolean),'all 18');
require('./engine-river.cjs')(w,log);assert(w.s.done.every(Boolean)&&w.s.finished,'all 30');
const serialized=w.serialize(),restored=new World(serialized);assert.deepEqual(restored.s.done,w.s.done);assert.equal(restored.s.items.length,new Set(restored.s.items.map(x=>x.id)).size);assert.equal(restored.serialize(),serialized,'complete round trip');
const bad=new World('{bad');assert.equal(bad.s.done.filter(Boolean).length,0);assert.equal(bad.events[0].type,'corrupt');
// Ownership and blocked sight are rules, not inferred from screenshot success.
let vision=new World(),n=vision.npc('otto');assert(!vision.los({x:120,y:80},{x:120,y:220},0));assert(vision.los({x:320,y:220},{x:320,y:400},0));
let blocked=JSON.parse(serialized);blocked.items[0].carrier='player';blocked.items[1].carrier='player';assert(new World(blocked).events.some(e=>e.type==='corrupt'));
fs.writeFileSync('engine-log.json',JSON.stringify({result:'pass',version:4,log,done:w.s.done,catches:w.s.catches,simulatedSeconds:w.s.time},null,2));console.log(JSON.stringify({result:'pass',all30:w.s.done.every(Boolean),simulatedSeconds:w.s.time,catches:w.s.catches}));
