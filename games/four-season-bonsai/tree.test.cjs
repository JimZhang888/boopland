const assert=require('node:assert/strict');
const B=require('./tree');
function validate(tree){
  const {branches,tips}=B.shape(tree);
  assert(tips.length>=1 && branches.length<=B.maxNodes);
  assert.equal(branches.length,branches[0].mass);
  assert(branches.every(v=>Number.isFinite(v.x)&&v.y<=-24 && v.my<=-12));
  assert.equal(new Set(branches.map(v=>v.id)).size,branches.length);
}
function run(t,cmd){assert(B.apply(t,cmd));return t;}
const newTipX=s=>B.shape(run(B.start(),['light',s])).tips.reduce((sum,v)=>sum+v.x,0);
assert(newTipX(-1)<newTipX(0) && newTipX(1)>newTipX(0));
const t=B.start();
assert(!B.apply(t,['cut',1]));
const initial=B.shape(t);
run(t,['wire',4,-20]);
const after=B.shape(t);
for(const id of [4,6,7])assert.notEqual(initial.byId.get(id).x,after.byId.get(id).x);
for(const id of [3,5,8,9])assert.equal(initial.byId.get(id).x,after.byId.get(id).x);
run(t,['cut',4]);assert.equal(t.nodes.length,6);
assert(t.nodes.find(n=>n.id===2).bud);
run(t,['light',0]);
assert(t.nodes.some(n=>n.id>9 && n.p===2));
run(t,['light',0]);
const before=JSON.stringify(t.nodes);
run(t,['light',0]);assert.equal(before,JSON.stringify(t.nodes));

for(let species=0;species<3;species++){
  const solved=[];
  const test=(tree,steps)=>{
    for(let j=0;j<B.briefs.length;j++) if(!solved[j] && B.check(tree,j).every(q=>q.ok)) {
      const r={species,seed:318,steps:steps.slice()};
      assert.deepEqual(B.play(r),tree);
      solved[j]=r.steps;
    }
  };
  for(const light of [0,-1,1]){
    const tree=B.start(species),steps=[];
    for(let i=1;i<=12;i++){
      const next=cmd=>{run(tree,cmd);steps.push(cmd);test(tree,steps);};
      next(['light',light]);
      if(i%4===0 && !solved[5]){
        const temp=structuredClone(tree),cuts=steps.slice();
        for(let k=0;k<40;k++){
          const middle=B.shape(temp).tips.find(v=>Math.abs(v.x)<=46 && v.p);
          if(!middle)break;
          const cmd=['cut',middle.id];run(temp,cmd);cuts.push(cmd);test(temp,cuts);
        }
      }
      if(i===7){
        const temp=structuredClone(tree),cuts=steps.slice();
        while(B.shape(temp).tips.length>3){
          const v=B.shape(temp).branches.filter(v=>v.parent.children.length>=2 && !v.children.length)[0] || B.shape(temp).tips[0];
          const cmd=['cut',v.id];run(temp,cmd);cuts.push(cmd);test(temp,cuts);
        }
      }
      if(i%4===2 && !solved[4]){
        for(let id of [3,5,4,8,9,2])for(let a of [-70,-50,-30,-18,18,30,50,70]){
          const alt=structuredClone(tree),cmd=['wire',id,a];
          if(B.apply(alt,cmd))test(alt,steps.concat([cmd]));
        }
      }
    }
  }
  console.log('species',species,'steps per commission',solved.map(r=>r.length));
  for(let j=0;j<6;j++)assert(solved[j],'missing commission '+j+' on tree '+species);
}
for(let i=0;i<120;i++){
  const r=B.random(4401+i),record={species:i%3,seed:i*751,steps:[]};
  const tree=B.play(record);
  for(let j=0;j<90;j++){
    const n=tree.nodes[Math.floor(r()*tree.nodes.length)],roll=r();
    const command=roll<.14?['cut',n.id]:roll<.5?['wire',n.id,Math.round(r()*216)-108]:['light',Math.floor(r()*3)-1];
    if(B.apply(tree,command))record.steps.push(command);
    validate(tree);
  }
  assert.deepEqual(B.play(JSON.parse(JSON.stringify(record))),tree);
}
console.log('All 18 commissions, 10800 randomized actions and replay round trips passed.');
