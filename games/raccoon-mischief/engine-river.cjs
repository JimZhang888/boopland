const out='D:/boopland/.qa/upgrade88/raccoon-mischief/';require('node:fs').mkdirSync(out,{recursive:true});process.chdir(out);
const {World,ZONES,challenges}=require('./engine.js');
const assert=require('node:assert/strict');
module.exports=function river(w,log,alt=false){
 const tick=sec=>{for(let k=0;k<sec*60;k++)w.tick(1/60)};
 function walk(x,y,id){
  w.go(x,y,id);
  for(let k=0;k<1200&&w.s.player.path.length;k++)w.tick(1/60);
 }
 function put(id,to){
  const i=w.item(id);
  w.travel(i.zone);
  for(let k=0;k<4&&w.s.player.held!==id;k++){
   if(i.carrier)tick(9);
   walk(i.x,i.y,id);
  }
  assert.equal(w.s.player.held,id,'take '+id);
  w.travel(ZONES.find(z=>z.spots.some(p=>p.id===to)).id);
  const p=w.spot(to); walk(p.x,p.y);
  assert.equal(w.s.player.held,id,'keep '+id);
  assert(w.drop());
  assert(w.inSpot(id,to),id+' -> '+to);
  tick(.2);
  log.push({action:id+' -> '+to,done:w.s.done.filter(Boolean).length});
 }
 function call(name){
  const p=w.spot(name);
  walk(p.x,p.y);tick(1.2);assert(w.noise());
  tick(.4);log.push({action:'call '+name,done:w.s.done.filter(Boolean).length});
 }
 put('boat','launch');call('launch');assert(!w.s.voyage);
 if(alt){put('can','pond');put('can','sluice')}else put('cabbage','sluice');
 put('soap','launch');put('parcel','launch');call('launch');
 assert(w.s.voyage);assert(!w.s.done[19]);
 const saved=new World(w.serialize());
 assert.deepEqual(saved.s.voyage,w.s.voyage);
 saved.travel(2);saved.resetZone();assert(!saved.s.voyage);assert(!saved.s.items.some(i=>i.carrier==='ferry'));
 tick(4);assert(w.s.done.slice(18,22).every(Boolean));
 if(alt){put('apple','press');put('teapot','fountain');put('teapot','press')}
 else {put('sock','press'); put('indigo','press')}
 put('card','press');put('boat','press');call('press');assert.equal(w.item('boat').ink,3);
 if(alt)put('card','line');else {put('card','dryer');call('dryer')}
 put('card','gallery');put('boat','gallery');call('gallery');
 assert(w.s.done[29]);assert.equal(w.npc('mina').zone,4);
 put('boat','launch');put('card','launch');put(alt?'umbrella':'ribbon','launch');call('launch');tick(4);
 assert(w.s.done.slice(18).every(Boolean));
 assert.deepEqual(new World(w.serialize()).s.done,w.s.done);
 return w;
};
if(require.main===module){
 const log=[];
 module.exports(new World(),log,true);
 assert(challenges.every(c=>new Set(c).size===3&&c.every(k=>k>=0&&k<30)));
 const old=new World(require('./evidence/full-save.json'));
 assert(old.s.done.slice(0,18).every(Boolean)&&!old.s.finished);
 module.exports(old,log);
 assert(old.s.finished);
 require('fs').writeFileSync('river.json',JSON.stringify(log,null,2));
 console.log('RIVER PASS: double solution, interruption, upgrade, 30/30');
}
