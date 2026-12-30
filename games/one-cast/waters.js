/* Fishing spots, pressure model and persistent logbook. Classic rules live in engine.js. */
(function(root, factory) {
  if (typeof module==='object' && module.exports) module.exports=factory(require('./engine.js'));
  else root.Waters=factory(root.OneCast);
})(globalThis, function(engine) {
  'use strict';
  const {Game,FISH,cleanSave,PERFECT_WINDOW}=engine;
  const places=['lake','brook','bay','pool'];
  const skies=['sun','rain','wind'];
  const habits=['drift','dash','dive','zig'];
  const species=FISH.concat([
    ['loach',42,.09,.48,'common'], ['char',92,.6,2.7,'uncommon'],
    ['sail',180,.7,3.6,'rare'], ['ray',340,2,7,'legendary'],
    ['bream',48,.18,1.2,'common'], ['puffer',90,.4,2,'uncommon'],
    ['ribbon',170,.55,3.1,'rare'], ['lantern',370,1.2,4.5,'legendary']
  ].map(([id,points,min,max,rarity])=>({id,points,min,max,rarity})));
  // The three columns are actual casting distances. Weather changes the shoal.
  const shoals=[
    [[0,1,4],[1,4,6],[0,2,5]],
    [[8,3,9],[0,9,10],[8,3,11]],
    [[12,13,14],[2,13,15],[12,3,10]],
    [[1,4,5],[8,14,11],[12,6,7]]
  ];
  const patterns=[0,0,1,1,2,3,1,3,3,2,1,2,0,2,3,1];
  const index=id=>species.findIndex(f=>f.id===id);
  const habitat=i=>shoals.flatMap((area,a)=>area.flatMap((row,w)=>row.includes(i)?[[a,w,row.indexOf(i)]]:[]));
  const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
  class Expedition extends Game {
    reset(){
      super.reset();
      this.flex=0;this.lean=0;
      this.area=0; this.weather=0; this.spot=0; this.rig=0; this.held=false;
    }
    get ready(){return this.state==='idle'||this.state==='result';}
    get target(){return shoals[this.area][this.weather][this.spot];}
    get habit(){return patterns[this.target];}
    get tier(){return ['common','uncommon','rare','legendary'].indexOf(species[this.target].rarity);}
    get center(){
      const s=this.elapsed/1000;
      return 50+[0,5*Math.sin(s*4),-9*Math.sin(s*2.4),14*Math.sin(s*3.5)][this.habit]
        +(this.weather===2?7*Math.sin(s*5):0);
    }
    get radius(){return 22-this.tier*2-this.rig*5;}
    get pulse(){
      const period=[2.6,1.65,2.9,2.1][this.habit];
      const phase=(this.elapsed/1000+.24)%period;
      return phase<period*.58?0:phase<period*.73?1:2;
    }
    choose(a,w,s){
      if(!this.ready||!Number.isInteger(s)||shoals[a]?.[w]?.[s]===undefined)return;
      this.area=a;this.weather=w;this.spot=s;this.state='idle';this.result=null;
    }
    press(){
      if(this.paused)return null;
      if(this.ready){
        this.state='bite';this.elapsed=0;this.castCount++;this.result=null;this.held=false;
        return 'cast';
      }
      if(this.state==='fight'){this.held=true;return null;}
      if(this.state!=='bite')return null;
      this.perfect=this.elapsed<=PERFECT_WINDOW;
      this.state='fight';this.elapsed=0;this.held=true;
      this.lean=this.flex=0;
      this.tension=37;this.progress=this.perfect?12:4;this.strain=0;
      this.clean=0;this.surf=0;
      return 'hook';
    }
    tilt(amount) {
      if(this.state!=='fight'||this.paused||!this.held||!Number.isFinite(amount))return;
      this.lean=clamp(amount,-1,1);
    }
    release(){this.held=false;this.lean=0;}
    tick(delta){
      if(this.state!=='fight')return super.tick(delta);
      if(this.paused||!Number.isFinite(delta)||delta<=0)return null;
      // Bound long frames and integrate in small steps even on a throttled device.
      for(let left=Math.min(100,delta);left>0;left-=10){
        const dt=Math.min(10,left)/1000;
        this.clock+=dt*1000;this.elapsed+=dt*1000;
        const surge=this.pulse===2;
        const pull=surge?[12,33,46,23][this.habit]+this.tier*4:0;
        const load=clamp(this.tension-this.flex+dt*(pull+(this.held?37+this.tier*6+this.rig*10:-(31+this.tier*5))-(this.weather===1?7:0)),0,100);
        // Store the deflection separately. Moving the rod does not change
        // how much line is out, and letting go returns its stored tension.
        const target=this.lean*(this.rig?11:19);
        const bend=target+(this.flex-target)*Math.exp(-dt*(this.lean?15:8));
        this.tension=clamp(load+bend,0,100);
        this.flex=this.tension-load;
        const safe=Math.abs(this.tension-this.center)<=this.radius;
        const edge=this.tension<10||this.tension>90;
        this.strain=clamp(this.strain+dt*(edge?1:-1.7),0,1);
        if(this.strain>=.62)return this.miss(this.tension<10?'slack':'snap');
        if(safe)this.clean+=dt;
        if(surge&&!this.held&&safe)this.surf+=dt;
        const speed=(this.rig?1.22:1)*(this.weather===1?1.12:1)/(1+.25*this.tier+.13*this.spot);
        // Let a running fish tire itself. Outside the band little line is recovered.
        this.progress+=speed*dt*(safe?(this.held?55:surge?62:20):edge?-12:this.held?9:0);
        this.progress=clamp(this.progress,0,100);
        if(this.progress>=100)return this.land();
      }
      return null;
    }
    land(){
      const fish=species[this.target];
      const quality=clamp(Math.round(100000*this.clean/this.elapsed),0,100);
      const ride=this.surf>=.25;
      const size=clamp(.6*quality/100+.15*this.perfect+.1*ride+.25*this.sample(),0,1);
      const weight=Math.round(100*(fish.min+size*(fish.max-fish.min)))/100;
      this.streak++;this.caught++;
      const multiplier=Math.min(3,1+Math.floor((this.streak-1)/3)*.5);
      const points=Math.round((fish.points+quality+(ride?40:0))*multiplier*(this.perfect?1.5:1)*(this.rig?1.25:1));
      this.score+=points;
      this.result={type:'catch',fish:fish.id,weight,points,perfect:this.perfect,multiplier,quality,ride};
      this.state='result';this.elapsed=0;this.release();return 'catch';
    }
  }
  // Each order has one or more stamps. A repeated catch cannot fill two slots.
  const tasks=[
    [[0,0,0],[0,0,1]], [[0,1,1,'perfect']], [[0,1,2,'ride']],
    [[1,0,0],[1,1,1],[1,2,1]], [[1,1,2,'steady']], [[1,2,2,'ride']],
    [[2,0,0],[2,0,1],[2,0,2]], [[2,2,2,'fast']], [[2,1,2,'perfect']],
    [[3,0,2],[3,1,1],[3,2,1]], [[3,1,2,'steady']], [[3,2,2,'master']]
  ];
  function qualify(key,r,rig){
    switch(key){
      case 'perfect':return r.perfect;
      case 'ride':return r.ride;
      case 'steady':return r.quality>=75;
      case 'fast':return rig===1;
      case 'master':return r.perfect&&r.quality>=80&&r.ride;
      default:return true;
    }
  }
  // A tour is scored separately. Clear the catch quota, then earn skill and score stars.
  const tours=[
    ['pier','00 01 02',2,'kinds',3,1150],
    ['spray','10 11 12',2,'ride',2,1600],
    ['tide','20 21 22 20',3,'deep',2,2150],
    ['night','30 31 32 30',3,'perfect',3,2250],
    ['storm','01 11 21 31 11',4,'steady',4,2900],
    ['regatta','02 22 12 32 02',4,'fast',3,3400],
    ['relay','00 10 20 30 12 21',5,'kinds',6,3850],
    ['crown','01 11 21 12 31 32',6,'master',3,4550]
  ].map(([name,route,quota,goal,count,score])=>({name,route:route.split(' ').map(s=>[+s[0],+s[1]]),quota,goal,count,score}));
  const flags=['123','231','3123','3212','13212','21321','232133','123213'];
  function flag(run){return +flags[run.id][run.log.length]-1;}
  function report(run){
    const t=tours[run.id], good=run.log.filter(x=>x.fish);
    const n=t.goal==='kinds'?new Set(good.map(x=>x.fish)).size:
      good.filter(x=>t.goal==='deep'?x.spot===2:qualify(t.goal,x,x.rig)).length;
    const score=good.reduce((sum,x)=>sum+x.points,0);
    const pass=good.length>=t.quota;
    return {score,n,hits:good.length,stars:pass?1+Number(n>=t.count)+Number(score>=t.score):0,
      done:run.log.length>=t.route.length};
  }
  function record(book,g){
    const r=g.result, stamps=[];
    if(r.type==='catch'){
      const item=book.fish[r.fish];
      r.fresh=!item;
      book.fish[r.fish]={count:Math.min(999999,(item?.count||0)+1),weight:Math.max(item?.weight||0,r.weight)};
      if(g instanceof Expedition){
        tasks.forEach((steps,i)=>steps.forEach(([a,w,s,key],j)=>{
          if(a===g.area&&w===g.weather&&s===g.spot&&qualify(key,r,g.rig)&&!(book.orders[i]&(1<<j))){
            book.orders[i]|=1<<j;stamps.push(i);
          }
        }));
      }
    }
    if(book.run){
      const run=book.run;
      if(r.type==='catch'&&g.spot===flag(run)){
        r.bonus=250;r.points+=r.bonus;g.score+=r.bonus;
      }
      run.log.push({spot:g.spot,rig:g.rig,...r});
      const summary=report(run);
      if(summary.done){
        const prev=book.medals[run.id];
        prev.stars=Math.max(prev.stars,summary.stars);
        prev.score=Math.max(prev.score,summary.score);
      }
    }else book.best=Math.max(book.best,g.score);
    return stamps;
  }
  const int=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max?x:0;
  function cleanBook(raw){
    const out=cleanSave(raw,species);
    out.orders=tasks.map((steps,i)=>int(raw?.orders?.[i],(1<<steps.length)-1));
    out.medals=tours.map((_,i)=>({stars:int(raw?.medals?.[i]?.stars,3),score:int(raw?.medals?.[i]?.score,50000)}));
    out.area=int(raw?.area,3);out.weather=int(raw?.weather,2);out.spot=int(raw?.spot,2);out.rig=int(raw?.rig,1);
    const run=raw?.run,t=Number.isInteger(run?.id)&&tours[run.id];
    out.run=null;
    if(!Number.isInteger(run?.id)||!t||!Array.isArray(run.log)||run.log.length>t.route.length)return out;
    const log=[];
    for(const x of run.log){
      if(!x||x.spot!==int(x.spot,2)||x.rig!==int(x.rig,1))return out;
      const {spot,rig}=x;
      const [a,w]=t.route[log.length], fish=species[shoals[a][w][spot]];
      if(x.type==='miss')log.push({spot,rig,type:'miss'});
      else if(x.type==='catch'&&x.fish===fish.id&&int(x.points,4000)&&x.quality===int(x.quality,100)&&Number.isFinite(x.weight)&&x.weight>=fish.min&&x.weight<=fish.max){
        log.push({spot,rig,type:'catch',fish:x.fish,points:x.points,quality:x.quality,perfect:x.perfect===true,ride:x.ride===true,weight:x.weight});
      }else return out;
    }
    out.run={id:run.id,log};
    return out;
  }
  function enter(run){
    const g=new Expedition(), s=report(run),t=tours[run.id];
    g.score=s.score;g.caught=s.hits;g.castCount=run.log.length;
    for(const x of run.log)g.streak=x.fish?g.streak+1:0;
    const last=run.log.at(-1);
    g.choose(...t.route[Math.min(run.log.length,t.route.length-1)],last?.spot||0);
    g.rig=last?.rig||0;return g;
  }
  return {Expedition,species,index,places,skies,habits,patterns,shoals,habitat,tasks,tours,flags,flag,report,record,cleanBook,enter};
});
