'use strict';
// One exposure per sitting. A pose is a pure function of the most recent lure
// and the studio clock, shared by the viewfinder and the score card.
const Studio = (() => {
  const delay = [.8, .3, 1.3];
  const layouts = {
    2:[[264,552,1.64],[638,554,1.54]],
    3:[[174,544,1.22],[450,530,1.31],[725,551,1.22]],
    4:[[306,340,1.12],[590,340,1.12],[210,609,1.22],[684,609,1.22]],
    5:[[290,339,1.1],[603,339,1.1],[168,610,1.12],[450,610,1.17],[731,610,1.12]]
  };
  // w = wand, b = bell, f = fish. + needs another 1.5s, ! loses interest fast.
  // Two letters share a bubble. Either prop wins and replaces that cat's cue.
  const jobs = [
    'w w','b b','f f f','w b','b f w','w! f b w!',
    'b+ w','f w+ b!','w+ f b+','f+ b w!','f+ b+ w! f+','w! b+ f! w! b+',
    'b! f w','w! b f+','f! w+ b b','b+ f! w! b+','f+ w b! w f+','w+ b! f! w+ b!',
    'wf b w','wb wf f+ w','wf+ f+ b! wb!','bf+ w! f+ wb!','f! wb+ f! bf! wb+','wf! b! w! bf! f+'
  ].map((row, level) => {
    const cats = row.split(' ').map((s,i,a) => ({
      likes:[...s].map(c=>'wbf'.indexOf(c)).filter(n=>n>=0),
      sleepy:s.includes('+'), fast:s.includes('!'), skin:(level*5+i)%7,
      seat:layouts[a.length][i], i
    }));
    const min = Math.min(...[1,2,3,4,5,6,7].filter(mask=>cats.every(c=>c.likes.some(n=>mask&(1<<n))))
      .map(m=>m.toString(2).replaceAll('0','').length));
    return {level,cats,min,limit:[18,16,15,14][Math.floor(level/6)] };
  });
  function start(level) {
    const job=jobs[level];
    return {job,time:0,count:0,last:[-99,-99,-99],cues:job.cats.map(()=>null)};
  }
  const held=(run,i)=>run.hold?.cat.i===i&&run.time<run.hold.until;
  function hold(run,i,t) {
    if(run.hold||!run.job.cats[i]||run.time>=run.job.limit)return false;
    const p=pose(run.job.cats[i],run,t);
    if(p.status!=='ready'&&p.status!=='gold')return false;
    // One cat stays still while the rest react. Resume its cue at this exact age.
    run.hold={...p,until:run.time+1.6};
    run.cues[i].time+=1.6;
    return true;
  }
  function use(run,n) {
    if(run.time-run.last[n]<.65 || run.time>=run.job.limit) return false;
    run.count++;
    run.last[n]=run.time;
    run.job.cats.forEach((cat,i)=>{
      if(cat.likes.includes(n)&&!held(run,i)) run.cues[i]={time:run.time,n};
    });
    return true;
  }
  const clamp=x=>Math.min(1,Math.max(0,x));
  function prop(run,n,age) {
    const u=clamp(age/[.8,.5,1.3][n]);
    const wave=Math.sin(u*4*Math.PI)*(1-u*.7);
    return {x:450+wave*[96,32,24][n],y:run.job.cats.length===3?62:97,
      angle:wave*[33,36,10][n],opacity:clamp((1-u)*5)};
  }
  function pose(cat,run,t) {
    const {i,fast,sleepy}=cat, {time,cues,job}=run;
    if(held(run,i))return {...run.hold,locked:true,progress:(run.hold.until-time)/1.6};
    const cue=cues[i], n=cue?.n, elapsed=cue?time-cue.time:0;
    const wait=cue?delay[n]+(sleepy?1.5:0):1;
    const age=elapsed-wait;
    const span=fast?1.3:[4.2,3.35,2.65,2.3][Math.floor(job.level/6)]+(n===2?.3:0);
    const phase=t*(1.45+i*.11)+2.4*i+cat.skin;
    let x=Math.sin(phase)*.94,y=Math.cos(phase*.69)*.46;
    let status='idle', open=1, jump=0, paw=0, tilt=x*.13, smile=0, progress=0, yawn=0;
    const fidget=(t+i*1.87+cat.skin*.46)%(5.3+i*.28);
    if(!cue || age>=span+1.55) {
      if(fidget>3.6 && fidget<4.85) {
        status='yawn'; yawn=Math.sin((fidget-3.6)*Math.PI/1.25);open=1-clamp(yawn*1.6);
      } else if(fidget>=2 && fidget<2.31) {
        status='blink'; open=.36*clamp(1-Math.sin((fidget-2)*Math.PI/.31)*1.4);
      } else if(sleepy) open=.35;
    } else if(age<0) {
      status='turn';
      progress=elapsed/wait;
      const follow=clamp(-age*4), look=clamp(elapsed*7);
      const target=prop(run,n,elapsed);
      x=(x*(1-look)+look*Math.tanh((target.x-cat.seat[0])/176))*follow;
      y=(y*(1-look)-look*.93)*follow;
      tilt=x*.2;
      paw=n===0?Math.sin(progress*Math.PI)*.92:0;
      open=sleepy?.26+.74*progress:1;
    } else if(age<span) {
      progress=1-age/span;
      x=.045*Math.sin(phase);y=-.04;
      tilt=Math.sin(phase)*.065;
      const blink=age-(fast?.97:span*.69);
      if(Math.abs(blink)<.13) {
        status='blink';open=.36*clamp((Math.abs(blink)-.045)/.085);
      } else {
        status=age>=.14 && blink<0?'gold':'ready';
        smile=status==='gold'?1:.18;
        paw=n===0?(.52+.44*smile)*clamp(age*6):0;
      }
    } else {
      const out=age-span;
      if(n===2) {
        status='yawn'; yawn=Math.sin(out*Math.PI/1.55);open=1-clamp(yawn*2.4);
      } else {
        status='jump'; jump=clamp((out-.05)/.46)-clamp((out-1.09)/.46);
        paw=1-jump; tilt=-.18;x=i%2?1:-1;
      }
    }
    return {cat,n,phase,x,y,status,open,jump,paw,smile,tilt,progress,yawn};
  }
  function frame(run,t) {
    const poses=run.job.cats.map(c=>pose(c,run,t));
    const gold=poses.filter(p=>p.status==='gold').length;
    const good=gold+poses.filter(p=>p.status==='ready').length;
    const total=poses.length, score=Math.round((good*80+gold*20)/total);
    const win=good===total;
    return {poses,gold,good,total,score,win,time:run.time,count:run.count,level:run.job.level,
      stars:win?1+Number(gold===total)+Number(run.count===run.job.min):0};
  }
  return {jobs,start,use,hold,frame,delay,clamp,prop};
})();
if(typeof module!=='undefined') module.exports=Studio;





