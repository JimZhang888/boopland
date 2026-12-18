const {strict:assert}=require('node:assert'),O=require('./engine');
let shot=0, bank=0, nFruit=0, count=0, returns=0;
for(let s=0;s<=10;s++)for(let i=1;i<=48;i++) {
 const b=O.make(i,s);
 assert.ok(b.fruit.length);count++;
 for(const f of b.fruit){
   for(const item of [...b.logs,...b.bees])assert.ok(Math.hypot(item.x-f.x,item.y-f.y)>item.r+f.r);
 }
 for(const g of b.guide){
   let line=O.path(g,b.logs);
   if(line.some(q=>q.bounce))bank++;shot++;
   for(let j=1;j<line.length;j++){
     const p=line[j]; assert.ok(p.x>=19.999&&p.x<=460.001&&p.y>=19.999&&p.y<488);
     const hive=O.sweep(b,line[j-1],p,g,()=>{nFruit++;if(j>O.N)returns++});
     assert.equal(hive,null);
   }
 }
 assert.ok(b.fruit.every(p=>p.taken),'level '+i);
 if(!s&&i===48)console.log({count,shot,bank,nFruit,returns});
}
console.log({count,shot,bank,nFruit,returns});
let hits=0;
const line={fruit:[40,100,380].map(x=>({x,y:80,r:19})),bees:[{x:200,y:80,r:21}]};
for(let i=0;i<2;i++)assert.ok(O.sweep(line,{x:0,y:80},{x:480,y:80},{type:2},()=>hits++));
assert.equal(hits,2);

