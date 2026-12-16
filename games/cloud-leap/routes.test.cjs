const test=require('node:test'),assert=require('node:assert/strict');
const Post=require('./routes.js'),P=require('./physics.js');
function solve(run,near,windPhase=0){
  const course=Post.leg(Post.routeId(run),run.step,run.here,run.player);
  const wind=Post.windAt(course.wind,windPhase);
  const dest=near&&course.shelter||course.target;
  const ideal=P.idealPower(run.player,dest);
  let a=0,b=1;
  for(let n=0;n<44;n++){
    const m=(a+b)/2;
    if(Post.adjusted(m,wind,run.here.cloud)<ideal)a=m;else b=m;
  }
  const p=(a+b)/2;
  const shot=Post.resolve(run.player,run.here,course,p,wind);
  assert.equal(shot.dest,dest);assert.equal(shot.result,'perfect');
  assert.ok(Math.hypot(shot.end.x-dest.x,shot.end.y-dest.y)<1e-6);
  return {...shot,p,wind};
}
test('all solo routes and every tour with every sheltered / express decision; restore after each leg',()=>{
  let solo=0,tours=0,moves=0,restored=0,max=0;
  function traverse(ids) {
    const tour=ids.length===3;
    const forks=ids.reduce((sum,id)=>sum+Post.stamps(id),0);
    for(let mask=0;mask<(1<<forks);mask++){
      const run=Post.startRun(ids[0],tour);
      let n=0,k=0,marks=0;
      for(const [i,id] of ids.entries()){
        if(i)Post.next(run,id);
        while(!Post.finished(run)){
          const step=Post.routes[id][run.step];
          const near=step[3] && (mask>>k++ & 1);
          const shot=solve(run,near,n*450);
          Post.advance(run,shot);moves++;n++;
          if(step[3]&&!near)marks++;
          assert.equal(run.combo,n);
          if(near)assert.equal(Post.leg(id,run.step,run.here,run.player).wind,0);
          const restoredRun=Post.restore(JSON.parse(JSON.stringify(Post.pack(run))),tour);
          if(Post.finished(run)&&id===ids.at(-1)){assert.equal(restoredRun,null);}
          else {assert.deepEqual(restoredRun.run,run);restored++;}
        }
        assert.equal(run.flowers,Post.routes[id].length);
      }
      assert.equal(run.score,5*n-6+3*marks);
      max=Math.max(max,run.score);
      tour?tours++:solo++;
    }
  }
  for(let i=0;i<6;i++)traverse([i]);
  for(let a=0;a<=1;a++)for(let b=2;b<=3;b++)for(let c=4;c<=5;c++)traverse([a,b,c]);
  console.log({solo,tours,moves,restored,max});
});
test('both gust extrema, edge starts on every type, strict monotonicity and quantized holds',()=>{
  let narrow=Infinity,checks=0;
  for(let id=0;id<6;id++){
    const run=Post.startRun(id,false);
    while(!Post.finished(run)){
      const {here}=run;
      const variants=[here];
      if(here.stamp)variants.push({...here,rx:57,ry:26,cloud:'shelter'});
      for(const h of variants)for(let i=0;i<72;i++)for(const ms of [0,900,1800]){
        const angle=i*Math.PI/36;
        const player={x:h.x+h.rx*Math.cos(angle),y:h.y+h.ry*Math.sin(angle)};
        const edge={...run,here:h,player};
        const course=Post.leg(id,run.step,h,player);
        for(const near of course.shelter?[true,false]:[false]){
          const shot=solve(edge,near,ms);
          let frames=0,prev=-1;
          for(let n=0;n<=72;n++){
            const q=Post.adjusted(n/72,shot.wind,h.cloud);
            assert.ok(q>prev);prev=q;
            if(P.classifyLanding(P.landingPoint(player,course.target,q),shot.dest)!=='miss')frames++;
          }
          narrow=Math.min(narrow,frames);checks++;
          assert.ok(frames>=4);
        }
      }
      Post.advance(run,solve(run,false));
    }
  }
  console.log({edgeChecks:checks,minFramesAt60Hz:narrow});
});
test('bad journals do not restore a run or award points',()=>{
  for(const val of [null,[],{ids:[],moves:[]},{ids:[0,1,2],moves:[]},{ids:[0,2],moves:[]},{ids:[5],moves:[]},
    ...[[1,0],[NaN,0],[Infinity,0],[.4,'0'],[.48,2],[-1,0],null,{}].map(m=>({ids:[0],moves:[m]}))]){
    assert.equal(Post.restore(val,true),null);
  }
  const r=Post.startRun(1,false);
  Post.advance(r,solve(r,false));
  assert.equal(Post.restore({...Post.pack(r),score:9999},false).run.score,2);
});
test('a single hold has different outcomes under opposing winds and launch clouds',()=>{
  const run=Post.startRun(0,false),course=Post.leg(0,0,run.here,run.player);
  const result=(c,w)=>Post.resolve(run.player,{...run.here,cloud:c},course,.36,w).result;
  assert.equal(result('',48),'perfect');assert.equal(result('',-48),'miss');
  assert.equal(result('spring',14),'perfect');assert.equal(result('rain',14),'miss');
});

