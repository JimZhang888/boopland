const test=require('node:test'),assert=require('node:assert/strict'),F=require('./flight.js');
const stock=[1,2,0,1,0],long=[2,4,1,2,0];
const cases=[
 [stock,5,-10],[stock,6,-5],[stock,7,8],[stock,3.5,-10],
 [stock,8,-5],[long,7.5,-10],[[2,3,1,1,1],8,18],[stock,5.5,0],
 [stock,8.5,-5],[long,8.5,15],[[2,3,0,2,0],9,-5],[stock,5.5,5],
 [stock,8.5,-10],[long,7,-10],[[0,2,0,1,0],8,25],[stock,4,-10],
 [long,9.5,25],[long,10,40],[[2,1,1,0,1],9,6],[stock,7.5,-10],
 [long,7.5,35],[long,9.5,35],[[1,3,0,2,1],10,13],[stock,6.5,25]
];
test('All 24 briefs support gold flights at human-selectable angles and speeds',()=>{
 cases.forEach(([[paper,wing,tail,fold,clip],speed,angle],i)=>{
   const m=F.mission(i),d={paper,wing,tail,fold,clip},f=F.fly(d,speed,angle,m.env);
   assert.equal(F.judge(m,f).stars,3,'gold '+i);
   assert.deepEqual(f,F.fly(d,speed,angle,m.env));
   assert(f.trace.at(-1).y<1e-6);
   assert.equal(F.atX(f.trace,1000),null);
 });
});
test('Every adjustment independently changes the glide',()=>{
 const d=F.standard,a=F.fly(d,7,10);
 for(const [key,value] of Object.entries({paper:2,wing:1,tail:2,fold:0,clip:1})){
   const b=F.fly({...d,[key]:value},7,10);
   assert(Math.hypot(b.time-a.time,b.x-a.x)>.1,key);
 }
});
test('No missing touchdowns or nonfinite positions for all designs in all weather',()=>{
 for(let paper=0;paper<3;paper++)for(let wing=0;wing<=4;wing++)
 for(let tail=-2;tail<=2;tail++)for(let fold=0;fold<=2;fold++)
 for(let clip=0;clip<=2;clip++)for(const env of F.air)for(const [speed,angle] of [[2.5,-12],[10,47]]){
   const f=F.fly({paper,wing,tail,fold,clip},speed,angle,env);
   assert(f.x>0 && f.time<40 && f.trace.at(-1).y<1e-6 && f.trace.every(p=>Number.isFinite(p.pitch+p.x+p.y)));
 }
});
