const D=require('./dye'),test=require('node:test'),assert=require('node:assert/strict');
test('36 distinct patterns reproduce at full marks. Plain bath and blank cloth are insufficient.',()=>{
 const seen=new Set();
 for(let i=0;i<D.total;i++){
   const d=D.recipe(i);assert(D.valid(d));assert.deepEqual(D.recipe(i),d);
   assert.equal(D.grade(d,d).value,100);
   assert.equal(D.grade({...d,ties:[],drops:[]},d).stars,0);
   assert.equal(D.grade({...d,base:-1,ties:[],drops:[]},d).stars,0);
   const moved={...d,ties:d.ties.map(t=>({...t,x:t.x+.02}))};
   assert(D.grade(moved,d).stars>=2);
   seen.add(Buffer.from(D.render(d,24)).toString('hex'));
 }
 assert.equal(seen.size,D.total);
});
test('365 daily swatches are valid, all fold points in range, export deterministic',()=>{
 for(let i=1;i<=365;i++)assert(D.valid(D.recipe(6+i%30,i)));
 for(let f=0;f<=6;f++)for(let x=0;x<=20;x++)for(let y=0;y<=20;y++){
   assert(D.foldXY(f,x/20,y/20).every(t=>t>=0&&t<=1));
 }
 const d=D.recipe(31);assert.deepEqual(D.render(d,240),D.render(d,240));
 assert(!D.valid({...d,ties:[{x:0,y:1,r:0}]}));assert(!D.valid({...d,drops:[{x:1,y:1,c:10,r:.4}]}));
});
test('fold masks contain every sampled source coordinate and reject unreachable centres',()=>{
 for(let f=0;f<7;f++)for(let i=0;i<=100;i++)for(let j=0;j<=100;j++){
   const x=i/100,y=j/100;
   const [u,v]=D.foldXY(f,x,y);
   assert(D.inside(f,u,v));
   for(const snap of [true,false]){
     const p=D.place(f,x,y,snap);
     assert(D.inside(f,p.x,p.y));
     if(snap)assert([.2,.5,.8].includes(p.x)&&[.2,.5,.8].includes(p.y));
   }
 }
 assert(!D.inside(2,.51,.5));assert(D.inside(2,.2,.8));assert(!D.inside(4,1,1));
 for(const i of [18,25,35])for(let f=0;f<=6;f++){
   const obj=D.refold(D.recipe(i),f);
   assert([...obj.ties,...obj.drops].every(p=>D.inside(f,p.x,p.y)));
 }
});
test('guided repairs resolve wrong folds, wrong colours and superfluous knots/drops',()=>{
 for(let i=0;i<36;i++){
   const goal=D.recipe(i);
   let d={fold:6,base:3,ties:[{x:.45,y:.45,r:.13}],drops:[{x:.3,y:.6,r:.45,c:6}]};
   for(let step=0;step<16;step++){
     const h=D.guide(d,goal);
     if(h.tool==='ready')break;
     if(h.tool==='fold')d=D.refold(d,h.id);
     else if(h.tool==='dip')d.base=h.id;
     else if(h.tool==='erase')d[h.k]=d[h.k].filter(q=>q!==h.p);
     else {
       const k=h.tool==='tie'?'ties':'drops';
       assert(D.radii[h.tool].includes(h.p.r));
       assert(D.equal(h.p,D.place(d.fold,h.p.x,h.p.y,true)));
       d[k]=d[k].filter(q=>!D.equal(q,h.p)).concat(h.p);
     }
   }
   assert.equal(D.grade(d,goal).value,100);
 }
});
test('PNG strips match a full render pixel-for-pixel',()=>{
 const d=D.recipe(35),out=new Uint8ClampedArray(256*256*4);
 for(let j=0;j<256;j+=32)out.set(D.render(d,256,false,true,j,j+32),j*256*4);
 assert.deepEqual(out,D.render(d,256));
});
