const F=require('./flight.js');
function step(s,style='craft'){
 let actions=[];
 let p=F.preview(s);
 if(style==='craft'||style==='bare'){
  let best=-Infinity;
  const pairs=[[-1,-1]];
  for(let i=0;i<4;i++)for(let j=i+1;j<5;j++)pairs.push([i,j]);
  for(let [a,b] of pairs){
   for(let lift of [false,true]){
    if(lift&&s.lift<2)continue;
    let c={...s,order:s.order.slice(),soar:lift};
    F.swap(c,a,b);
    let q=F.preview(c);
    let v=q.energy.reduce((r,n)=>r+Math.min(5,n)*1.1+n-Math.max(0,2-n)*1.4,0)+q.nextLift*.91;
    if(v>best){best=v;actions=[[a,b],lift]}
   }
  }
  let [[i,j],soar]=actions;
  F.swap(s,i,j);
  if(soar)F.lift(s);
 }else if(style==='strong'){
  let i=s.energy.indexOf(Math.max(...s.energy));
  actions=[[s.order[0],i],s.lift>=2];
  F.swap(s,s.order[0],i);
  if(s.lift>=2)F.lift(s);
 }else actions=[[-1,-1],false];
 if(style!=='fixed'&&style!=='bare'){
  let p=F.preview(s);
  if(p.failed.length>=2&&s.kit){F.recover(s);actions[2]=true}
  p=F.preview(s);
  if(p.failed.length>0&&s.supply){
    let i=p.failed[0];
    F.feed(s,i);
    actions[3]=i;
  }
  if(F.preview(s).failed.length&&s.kit){F.recover(s);actions[2]=true}
 }
 return actions;
}
function run(seed,route,style){
 let s=F.fresh(seed),moves=[];
 for(let i=0;i<12;i++){
  let op=step(s,style);
  F.fly(s,true);
  if(!F.valid(s))throw Error(JSON.stringify(s));
  if(s.phase==='fork'){
    let c=F.choices(s);
    let r=route==='high'?c[1]:route==='low'?c[0]:c.includes(1)?1:c[0];
    F.camp(s,r);op[4]=r
  }
  moves.push(op);
  if(s.phase==='lost')break;
 }
 return {s,moves};
}
if(require.main===module){
 for(let style of ['fixed','bare','strong','craft'])for(let route of ['high','low','lake']){
 let wins=0,kit=0,sum=0,f=0;
 for(let i=0;i<500;i++){
  let {s}=run(i*257,route,style);
  wins+=s.phase==='won';kit+=s.kit;
  sum+=s.energy.reduce((r,n)=>r+n,0);f+=s.supply
 }
 console.log(style,route,wins,kit,sum/500,f/500)
 }
 for(let r of ['high','low'])console.log(run(20261218,r,'craft'))
}
module.exports={step,run};