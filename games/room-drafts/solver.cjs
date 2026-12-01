/* Independent rule-following expedition driver. No state writes or victory shortcuts. */
const E=require('./engine.js');
const runs=a=>a.join('').split('0').filter(Boolean).map(s=>s.length).join(',');
function solveClues(){
  const order=[];
  for(let a=0;a<4;a++)for(let b=0;b<4;b++)for(let c=0;c<4;c++)for(let d=0;d<4;d++){
    const p=[a,b,c,d];if(new Set(p).size===4&&p.indexOf(1)===p.indexOf(0)+1&&p.indexOf(2)===p.indexOf(1)+1&&p[3]===3)order.push(p);
  }
  const water=[];
  for(let r=0;r<5;r++)for(let l=0;l<5;l++)for(let m=0;m<5;m++)if(r+l+m===6&&r===m*2&&l===m+2)water.push([r,l,m]);
  const windows=[];
  for(let bits=0;bits<65536;bits++){
    const p=Array.from({length:16},(_,i)=>(bits>>i)&1);if(!p[0]||!p[3])continue;
    if([0,1,2,3].every(i=>runs(p.slice(i*4,i*4+4))===(i===0||i===3?'1,1':'2'))&&[0,1,2,3].every(i=>runs([p[i],p[i+4],p[i+8],p[i+12]])===(i===0||i===3?'1,1':'2')))windows.push(p);
  }
  return [order,water,windows];
}
const SOLUTIONS=solveClues().map(s=>s[0]);
const distance=(a,b)=>{const [x,y]=a.split(',').map(Number),[u,v]=b.split(',').map(Number);return Math.abs(x-u)+Math.abs(y-v);};
function planAction(s){
  if(s.status==='chapter')return {type:'next'};
  if(s.status!=='playing')return null;
  if(s.pending){
    let best=null;
    for(let i=0;i<3;i++)for(let rot=0;rot<4;rot++){
      let trial=s;const card=s.pending.cards[i],turns=(rot-card.rotation+4)%4;
      for(let j=0;j<turns;j++)trial=E.action(trial,{type:'rotate',index:i}).state;
      const out=E.action(trial,{type:'choose',index:i});if(!out.ok)continue;
      const r=E.BY_ID[card.type],n=out.state,c=E.CHAPTERS[s.chapter];
      let score=(c.clues.includes(card.type)&&!s.notes.includes(card.type)?900:0)+(card.type===c.puzzle&&!Object.values(s.map).some(x=>x.type===c.puzzle)?650:0);
      score+=r.steps*(s.steps<28?7:3)+r.keys*(s.keys<2?10:3)-r.cost*4;
      const front=E.frontier(n);score+=Math.min(front.length,8)*2;
      // A low-distance frontier is retained as a way back to the northern gate.
      score-=Math.min(...front.map(f=>distance(f.to,E.GOAL)))*(E.gateReady(n)?18:2);
      score+=front.filter(f=>f.from===n.pos).length*4;
      if(!best||score>best.score)best={score,index:i,turns};
    }
    if(!best)return {type:'cancel'};
    return best.turns?{type:'rotate',index:best.index}:{type:'choose',index:best.index};
  }
  const c=E.CHAPTERS[s.chapter];
  if(!s.solved&&c.clues.every(n=>s.notes.includes(n))){
    const machine=Object.entries(s.map).find(([k,r])=>r.type===c.puzzle);
    if(machine)return s.pos===machine[0]?{type:'solve',answer:SOLUTIONS[s.chapter]}:{type:'walk',to:machine[0]};
  }
  const options=E.frontier(s).map(f=>({...f,path:E.path(s,s.pos,f.from)})).filter(f=>f.path!==null&&(f.to!==E.GOAL||E.gateReady(s)));
  options.sort((a,b)=>{
    const val=f=>f.path.length+(E.gateReady(s)?distance(f.to,E.GOAL)*5:distance(f.to,E.GOAL)*.13);
    return val(a)-val(b);
  });
  for(const f of options){
    let candidate=s;if(f.from!==s.pos){const moved=E.action(s,{type:'walk',to:f.from});if(!moved.ok||moved.state.status!=='playing')continue;candidate=moved.state;}
    const out=E.action(candidate,{type:'door',dir:f.dir});if(!out.ok)continue;
    return f.from!==s.pos?{type:'walk',to:f.from}:{type:'door',dir:f.dir};
  }
  return null;
}
function expedition(seed,inspect=()=>{}){
  let s=E.newGame(seed),turns=0,chapters=[],actions=[];
  while(s.status!=='won'&&turns++<1200){
    const a=planAction(s);if(!a)throw Error(`No action: seed ${seed}, chapter ${s.chapter}, ${s.status}, steps ${s.steps}, rooms ${s.drafted}`);
    const result=E.action(s,a);if(!result.ok)throw Error(`Rejected ${JSON.stringify(a)}: ${result.error}`);
    s=result.state;actions.push(a);inspect(s,a);if(s.status==='chapter'||s.status==='won')chapters.push({chapter:s.chapter,rooms:s.drafted,steps:s.steps,keys:s.keys});
  }
  if(s.status!=='won')throw Error(`Did not win seed ${seed}: ${s.status}, ${s.steps} steps, ${s.drafted} rooms`);
  return {state:s,turns,chapters,actions};
}
module.exports={runs,solveClues,SOLUTIONS,planAction,expedition};
if(require.main===module){let total=0;for(let seed=1;seed<=30;seed++){const result=expedition(seed);total+=result.turns;console.log(seed,result.turns,JSON.stringify(result.chapters));}console.log('Total actions',total);}
