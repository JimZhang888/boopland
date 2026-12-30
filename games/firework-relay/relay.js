// Seeded paper-sky choreography. One discrete timeline for aiming, scoring and replay.
(function(scope,build){
  const engine=build();
  if(typeof module==='object' && module.exports) module.exports=engine;
  else scope.Relay=engine;
})(globalThis,function(){
  'use strict';
  const W=360,H=420,period=8,step=1/60;
  const kinds=['ring','fan','delay','seek'];
  const radius={ring:73,fan:108,delay:92,seek:125,match:66};
  const distance=(x,y)=>Math.hypot(x,y);
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  function rng(seed){
    let a=seed>>>0;
    return function(){
      a=(Math.imul(a,1664525)+1013904223)>>>0;
      return a/4294967296;
    };
  }
  function position(s,t){
    const p=(t+s.phase)*Math.PI/4;
    return {x:s.x+s.ax*Math.sin(p),y:s.y+s.ay*Math.cos(2*p)};
  }
  function newRun(seeds,x,y,t=0,angle){
    const marked=Array(seeds.length).fill(null);
    const spark=Number.isFinite(angle)?{kind:'fan',dir:angle}:{kind:'match'};
    return {seeds,t0:t,t,marked,bursts:[{x,y,t,...spark,depth:0,id:-1}],done:false,count:0,depth:0};
  }
  function advance(s){
    if(s.done)return;
    s.t+=step;
    let live=false;
    const sparks=[];
    for(const b of s.bursts){
      const age=s.t-b.t;
      if(age<0){live=true;continue;}
      if(age>.68)continue;
      const max=radius[b.kind],r=max*Math.min(1,age/.46);
      live=true;
      if(b.kind==='seek'&&b.target===undefined){
        let dMin=max;
        b.target=-1;
        s.seeds.forEach((seed,i)=>{
          if(s.marked[i])return;
          const p=position(seed,s.t),d=distance(p.x-b.x,p.y-b.y);
          if(d<dMin){b.target=i;dMin=d;}
        });
      }
      s.seeds.forEach((seed,i)=>{
        if(s.marked[i]||b.kind==='seek'&&b.target!==i)return;
        const p=position(seed,s.t),dx=p.x-b.x,dy=p.y-b.y;
        if(distance(dx,dy)>r+5 && !(b.kind==='seek'&&age>=.46))return;
        if(b.kind==='fan'&&dx*Math.cos(b.dir)+dy*Math.sin(b.dir)<distance(dx,dy)*.5)return;
        const t=s.t+(seed.kind==='delay' ? .68 : .09);
        const next={...p,t,kind:seed.kind,dir:seed.dir,depth:b.depth+1,id:i,from:b.id,hit:s.t};
        s.marked[i]=next;
        s.count++;s.depth=Math.max(s.depth,next.depth);
        sparks.push(next);
      });
    }
    s.bursts.push(...sparks);
    s.done=!live;
  }
  function run(seeds,x,y,t,angle){
    const s=newRun(seeds,x,y,t,angle);
    while(!s.done)advance(s);
    return s;
  }
  // Form a crooked chain across the page. Every card has a tested time and origin.
  // Campaign layouts favor openings near the outer links. Explicit seeds
  // still reproduce daily skies and recordings from the first edition.
  const campaign=[
    7163,9694,149490,627873,282666,724445,95557,43182,667981,
    734569,380211,492554,431028,177331,97503,164091,157471,763968,
    693291,64403,396370,398901,172657,669342,754232,97891,402405,
    102953,114635,583867,732814,113077,426742,218800,248784,754620
  ];
  const revised={8:908119,18:918117,20:920125,21:921127,23:923121};
  function make(index,seedNumber){
    const stage=seedNumber===undefined;
    seedNumber??=revised[index]??campaign[index]??index*2531+7163;
    const rand=rng(seedNumber),chapter=Math.min(3,Math.floor(index/9));
    const n=6+Math.floor(index/3)%3+chapter*3, stride=3+Math.floor(chapter/2);
    const rx=rand()<.5,ry=rand()<.5,span=chapter<2?64:67;
    const rows=Math.ceil(n/stride);
    const style=index%9;
    let best;
    for(let attempt=0;attempt<14;attempt++){
      const seeds=[];
      for(let i=0;i<n;i++){
        const line=Math.floor(i/stride);
        const col=line%2?stride-1-i%stride:i%stride;
        let dx=(col-(stride-1)/2)*span,dy=(line-(rows-1)/2)*68;
        if(index===0){
          dx=(col-1)*72;
          dy=(line-.5)*70;
        }else if(style===1||style===4||style===7){
          const a=i*Math.PI*2/n+attempt*.31;
          const r=Math.min(126,n*(style===4?11.6:10.2));
          dx=Math.cos(a)*r;
          dy=Math.sin(a)*(style===7?1.26:1)*r;
        }else if(style===3||style===6){
          const a=i*2.4,r=Math.sqrt(i)*(style===3?34:37);
          dx=Math.cos(a)*r;dy=Math.sin(a)*r*1.11;
        }else if(style===2||style===5||style===8){
          dx+=Math.sin(line*1.82)*23;
          dy+=Math.cos(col*1.87)*14;
        }
        const x=W/2+dx*(rx?-1:1)+(rand()-.5)*(index===0?4:18);
        const y=H/2+dy*(ry?-1:1)+(rand()-.5)*(index===0?5:21);
        const kind=i%4===1&&chapter?kinds[chapter]:kinds[Math.floor(rand()*(chapter+1))];
        const amp=index===0?4:12+rand()*9+chapter*2;
        seeds.push({x,y,ax:amp*(.5+rand()*.5),ay:amp*.7,phase:rand()*period,kind,dir:0});
      }
      for(let j=0;j<n;j++){
        const a=seeds[j],b=seeds[(j+1)%n];
        a.dir=Math.atan2(b.y-a.y,b.x-a.x);
      }
      for(let q=0;q<5;q++){
        const t=index===0?0:rand()*period;
        const j=q%2?Math.floor(rand()*n):0;
        const p=position(seeds[j],t),x=clamp(p.x+rand()*24-12,20,W-20),y=clamp(p.y+rand()*24-12,20,H-20);
        const test=run(seeds,x,y,t);
        if(!best||test.count>best.count||test.count===best.count&&test.depth>best.depth){
          best={seeds,count:test.count,goal:Math.max(3,test.count-2),hint:{x,y,t},depth:test.depth};
        }
      }
      if(best.count===n&&best.depth>=3)break;
    }
    // Leave a layer of tolerance for moving links. Daily skies retain their original rules.
    if(stage && index>=2)best.minDepth=Math.max(3,best.depth-(index<9?1:Math.max(1,Math.floor(best.depth/4))));
    return best;
  }
  function stars(board,count,depth){
    if(count<board.goal)return 0;
    if(count>=board.count && (!board.minDepth || depth>=board.minDepth))return 3;
    return count>board.goal?2:1;
  }
  function replayBoard(index,edition){
    if(edition===3)return make(index);
    return make(index,edition===2?campaign[index]:index*2531+7163);
  }
  return {W,H,step,period,radius,replayBoard,kinds,position,make,newRun,advance,run,stars};
});
