(function(R){
  'use strict';
  const $=id=>document.getElementById(id), t=key=>BooplandI18n.t('valley-shot.'+key);
  const world=$('world'), view=ValleyView(world), audio=ValleySound();
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const keys=new Set(), broken=new Set(), shots=[];
  const storage=()=>window.BooplandStorage??localStorage;
  let lastBest;
  const load=(name,fallback)=>{
    try{return storage().getItem('valley-shot-'+name)??fallback}catch{return fallback}
  };
  const save=(name,value)=>{
    try{
      const db=storage(),key='valley-shot-'+name;
      if(name==='best'&&db.replaceItem)db.replaceItem(key,lastBest,value);
      else db.setItem(key,value);
      return true;
    }catch{return false}
  };
  const limit=Array.from({length:10},(_,i)=>R.points({hit:true,bull:true,target:{d:500}},i+1)).reduce((sum,p)=>sum+p,0);
  function savedBest(){
    let value;
    try{lastBest=storage().getItem('valley-shot-best');value=Number(lastBest)}catch{return null}
    return Number.isSafeInteger(value)&&value>=0&&value<=limit?value:0;
  }
  let score=0,hits=0,streak=0,best=savedBest()??0,previous=best,unsaved=0;
  let clock=0,aim=-.051,holding=null,pending=null,review=null,dialog='',enabled=load('sound','1')==='1';
  let drill=null;
  let timeStamp=0,frame=0,nextBird=5,ready=false;
  for(let i=0;i<10;i++)$('mag').append(document.createElement('span'));
  for(const label of document.querySelectorAll('[data-flight]')){
    label.textContent=R.flight(Number(label.dataset.flight),0).toFixed(2)+' s';
  }

  function stats(){
    $('score').textContent=score;$('left').textContent=10-shots.length;
    $('best').textContent=best;$('hits').textContent=hits;
    $('combo').textContent=streak>1?'×'+streak:'';
    [...$('mag').children].forEach((el,i)=>el.classList.toggle('spent',i>=10-shots.length));
    $('guide').hidden=shots.length>0||!!holding;
    $('actions').hidden=!!drill||!shots.length||!!pending||!!holding;
    $('sound').classList.toggle('off',!enabled);
    $('sound').setAttribute('aria-pressed',String(enabled));
  }
  function syncBest(){
    const other=savedBest();
    if(other===null||other<=best)return other;
    best=previous=other;
    $('best').textContent=best;
    if(dialog==='results'){
      $('record').textContent=best;
      $('heading').textContent=t('finish');
    }
    return other;
  }
  addEventListener('storage',e=>{
    if(e.key==='valley-shot-best')syncBest();
    if(e.key==='valley-shot-sound'){
      enabled=load('sound',enabled?'1':'0')==='1';
      audio.enable(enabled,!!dialog||document.hidden);
      stats();
    }
  });
  function description(s){
    if(s.hit)return t(s.reason)+(s.points==null?'':'  +'+s.points);
    if(s.grounded)return t('low');
    const timeError=Math.abs(s.time+s.dt-s.target.cross);
    const diff=s.reason==='early'||s.reason==='late'
      ? timeError.toFixed(2)+' s' : Math.abs(s.dy).toFixed(1)+' m';
    return t(s.reason)+'  '+diff;
  }
  function flightData(s){
    const d=s.grounded?Math.round(R.depth(s.end,s.pitch)):s.target.d;
    return d+' m  ·  '+s.dt.toFixed(2)+' s';
  }
  function feedback(s){
    const el=$('feedback');
    el.classList.toggle('miss',!s.hit);
    el.querySelector('b').textContent=description(s);
    el.querySelector('span').textContent=flightData(s);
    el.hidden=false;
  }
  function panel(name,backTo=-1){
    const refresh=name&&name===dialog;
    const selected=refresh?[...$('history').children].indexOf(document.activeElement):backTo;
    dialog=name;
    holding=null;keys.clear();stats();
    $('overlay').hidden=!name;$('game').inert=!!name;
    $('manual').hidden=name!=='how';$('results').hidden=name!=='results';
    $('paused').hidden=name!=='pause';$('reset').hidden=name==='how'||!!drill;
    $('resume').hidden=name==='results';
    if(name){
      $('heading').textContent=t(name==='results'?(score>previous?'record':'finish'):name);
      $('status').textContent=drill?t('unranked'):t('score')+' '+score+'   ·   '+t('hits')+' '+hits+' / '+shots.length;
      if(name==='results'){
        $('total').textContent=score;$('hitTotal').textContent=hits+' / 10';
        $('bullTotal').textContent=shots.filter(s=>s.bull).length;$('record').textContent=best;
        $('history').replaceChildren();
        shots.forEach((s,i)=>{
          const btn=document.createElement('button'),small=document.createElement('span');
          btn.className=s.reason;btn.textContent=String(i+1).padStart(2,'0');
          small.textContent=s.hit?'+'+s.points:'×';btn.append(small);
          btn.setAttribute('aria-label',t('film')+' '+(i+1)+' '+description(s));
          btn.onclick=()=>play(s,true);$('history').append(btn);
        });
      }
      if(name==='results'&&(!refresh||selected>=0)){
        const choice=$('history').children[Math.max(0,selected)]||$('reset');
        choice.focus({preventScroll:true});
        choice.scrollIntoView({block:'nearest'});
      }else if(!refresh){
        $('resume').focus({preventScroll:true});
        $('overlay').querySelector('article').scrollTop=0;
        if(name==='how')$('manual').scrollTop=0;
      }
      cancelAnimationFrame(frame);frame=0;
    }else{
      world.focus({preventScroll:true});requestFrame();
    }
    audio.enable(enabled,!!name||document.hidden);
  }
  function reset(){
    broken.clear();shots.length=0;score=streak=hits=0;previous=best;
    pending=null;clock=0;nextBird=6;aim=-.051;
    $('feedback').hidden=true;panel('');
  }
  function play(s,fromEnd){
    if(!s||pending||drill)return;
    const travel=1.62/R.flightRate+s.dt*.8;
    review={s,elapsed:0,fromEnd,travel,duration:.22+travel+1.01};
    $('cinema').hidden=false;$('game').classList.add('playback');
    replayData(s,false);
    panel('');
    $('exit').focus({preventScroll:true});
  }
  function leave(){
    if(!review)return;
    const back=review.fromEnd,index=shots.indexOf(review.s);
    review=null;$('cinema').hidden=true;$('game').classList.remove('playback');
    paint();panel(back?'results':'',index);
  }
  // Practice runs on a copy of the field immediately before the selected shot.
  // Keep the round clock, ammunition, shot log and broken targets untouched.
  function practice(s,fromEnd){
    if(!s||pending||drill||holding||dialog)return;
    drill={source:s,fromEnd,aim,clock,nextBird};
    review=null;$('cinema').hidden=true;$('game').classList.remove('playback');
    $('game').classList.add('drilling');$('drillBar').hidden=false;
    $('source').textContent='#'+(shots.indexOf(s)+1)+' '+t(s.reason);
    aim=s.pitch;rewind();
  }
  function rewind(){
    if(!drill)return;
    drill.shot=null;drill.before=new Set(drill.source.before);
    pending=null;clock=drill.source.time-3;nextBird=Infinity;
    $('feedback').hidden=true;
    panel('');paint();
  }
  function returnToRound(){
    if(!drill)return;
    const {fromEnd,source}=drill;
    ({aim,clock,nextBird}=drill);
    pending=drill=null;$('game').classList.remove('drilling');
    $('drillBar').hidden=$('feedback').hidden=true;
    paint();panel(fromEnd?'results':'',shots.indexOf(source));
  }
  function fire(){
    if(!ready||pending||dialog||review||(!drill&&shots.length>=10))return;
    audio.start();audio.shot();
    const s=R.fire(clock,aim,drill?drill.before:broken);
    if(drill)drill.shot=s;
    else shots.push(s);
    pending=s;
    if(!reduced.matches){
      $('optic').animate([
        {transform:'scale(1)'},{transform:'scale(1.03)',offset:.18},
        {transform:'scale(.996)',offset:.72},{transform:'scale(1)'}
      ],{duration:300,easing:'ease-out'});
    }
    $('feedback').hidden=true;stats();
  }
  function resolve(s){
    s.done=true;
    if(drill){
      if(s.hit){
        drill.before.add(s.target.d+'/'+s.target.id);
        audio.hit(s.bull);
      }
      feedback(s);return;
    }
    if(s.hit){
      broken.add(s.target.d+'/'+s.target.id);
      hits++;streak++;
      audio.hit(s.bull);
    }else streak=0;
    s.points=R.points(s,streak);
    score+=s.points;
    // A background page can resume before it receives another tab's record.
    const saved=syncBest();
    if(score>best)best=unsaved=score;
    if(unsaved&&saved!==null&&(saved>=unsaved||save('best',unsaved)))unsaved=0;
    feedback(s);stats();
  }
  function adjust(v){aim=R.clamp(v,-.137,.029)}
  function pointerAim(e){
    if(e.pointerId!==holding?.id)return;
    const pixels=Math.min(world.clientHeight,world.clientWidth*1.08);
    adjust(holding.aim-(e.clientY-holding.y)*.245/pixels);
  }
  world.addEventListener('pointerdown',e=>{
    if(e.button!==0||holding||dialog||review||pending||!ready)return;
    e.preventDefault();audio.start();
    world.focus({preventScroll:true});world.setPointerCapture(e.pointerId);
    holding={id:e.pointerId,aim,y:e.clientY};
    $('feedback').hidden=true;stats();
  });
  world.addEventListener('pointermove',pointerAim);
  world.addEventListener('pointerup',e=>{
    if(e.pointerId!==holding?.id)return;
    pointerAim(e);holding=null;fire();
  });
  for(const name of ['pointercancel','lostpointercapture'])world.addEventListener(name,e=>{
    if(holding?.id===e.pointerId){holding=null;stats()}
  });
  world.addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('keydown',e=>{
    if(e.isComposing||e.keyCode===229||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Enter'&&e.repeat&&e.target.closest('button')){e.preventDefault();return}
    if(e.key==='Escape'&&!e.repeat){
      e.preventDefault();
      if(review)leave();
      else if(drill&&!dialog)returnToRound();
      else if(dialog!=='results')panel(dialog?'':'pause');
      return;
    }
    if(dialog||review||e.target.closest('a,button'))return;
    if(['Space','ArrowUp','ArrowDown'].includes(e.code)){
      e.preventDefault();
      if(!e.repeat){
        if(e.code==='Space'){if(!holding)fire()}
        else {keys.add(e.code);adjust(aim+(e.code==='ArrowUp'?.001:-.001))}
      }
    }
  });
  addEventListener('keyup',e=>keys.delete(e.code));
  $('pause').onclick=()=>panel('pause');$('help').onclick=()=>panel('how');
  $('sound').onclick=()=>{
    enabled=!enabled;audio.enable(enabled,false);save('sound',enabled?'1':'0');
    stats();world.focus({preventScroll:true});
  };
  $('reset').onclick=reset;$('resume').onclick=()=>panel('');
  $('tryLast').onclick=()=>practice(shots.at(-1),false);
  $('tryFilm').onclick=()=>{if(review)practice(review.s,review.fromEnd)};
  $('return').onclick=returnToRound;$('rewind').onclick=rewind;
  $('replay').onclick=()=>play(shots.at(-1),false);$('exit').onclick=leave;
  addEventListener('boopland:languagechange',()=>{
    if(dialog)panel(dialog);
    if(review)replayData(review.s,review.shown);
    if(drill)$('source').textContent='#'+(shots.indexOf(drill.source)+1)+' '+t(drill.source.reason);
    if(!$('feedback').hidden)feedback(drill?drill.shot:shots.at(-1));
  });

  function replayData(s,showResult){
    $('data').textContent=flightData(s);
    if(showResult){
      const b=document.createElement('b');b.textContent=description(s);
      $('data').prepend(b);
    }
  }
  function paint(){
    if(!ready)return;
    if(review){
      const {s,elapsed,duration,travel}=review;
      const a=R.clamp((elapsed-.22)/travel,0,1);
      const dt=s.dt*a+Math.max(0,elapsed-.22-travel)*.32;
      view.render(s.pitch,s.time+dt,s.before,s,dt,true,reduced.matches);
      $('progress').style.transform='scaleX('+elapsed/duration+')';
      if(a===1&&!review.shown){
        replayData(s,true);review.shown=true;
        if(s.hit)audio.hit(s.bull);
      }
      return;
    }
    const s=drill?drill.shot:shots.at(-1);
    if(drill){
      const delta=(s?s.time:clock)-drill.source.time;
      $('offset').textContent=(delta>=0?'+':'')+delta.toFixed(2)+' s';
    }
    const dt=s?clock-s.time:10;
    const cycle=pending?dt/(s.dt+.6):1;
    if(pending||$('ammo').classList.contains('loading')){
      $('ammo').style.setProperty('--loaded',Math.min(1,cycle));
      $('ammo').classList.toggle('loading',cycle<1);
    }
    const kick=!reduced.matches&&dt<.39 ? .026*Math.sin(dt*25)*Math.exp(-dt*11) : 0;
    view.render(aim+kick,clock,drill?drill.before:broken,s,dt,false,reduced.matches);
  }
  function tick(now){
    frame=0;
    if(document.hidden||dialog)return;
    const dt=R.clamp((now-timeStamp)/1000,0,.075);
    timeStamp=now;
    if(review){
      review.elapsed+=dt;
      if(review.elapsed>=review.duration){leave();return}
    }else{
      clock+=dt;
      if(clock>nextBird){audio.bird();nextBird=clock+8+Math.random()*11}
      if(!pending){
        if(drill&&clock>drill.source.time+3&&!holding){rewind();return}
        const step=Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown'));
        adjust(aim+step*dt*.079);
      }else{
        const s=pending,age=clock-s.time-s.dt;
        if(age>=0&&!s.done)resolve(s);
        if(age>.15&&!s.bolt){s.bolt=true;audio.bolt()}
        if(age>.6){
          if(drill){
            if(age>1.75){rewind();return}
          }else if(shots.length===10){
            if(age>1.12){pending=null;$('feedback').hidden=true;panel('results');return}
          }else{pending=null;stats()}
        }
      }
      const last=shots.at(-1);
      if(!drill&&last&&clock>last.time+last.dt+1.15&&!$('feedback').hidden)$('feedback').hidden=true;
    }
    paint();frame=requestAnimationFrame(tick);
  }
  function requestFrame(){
    if(!ready||frame||document.hidden||dialog)return;
    timeStamp=performance.now();frame=requestAnimationFrame(tick);
  }
  function visibility(e){
    if(document.hidden||e?.type==='blur'){
      cancelAnimationFrame(frame);frame=0;
      holding=null;keys.clear();stats();audio.enable(enabled,true);
      if(shots.length&&!dialog&&!review)panel('pause');
    }else{
      audio.enable(enabled,!!dialog);requestFrame();
    }
  }
  addEventListener('blur',visibility);
  addEventListener('focus',visibility);
  document.addEventListener('visibilitychange',visibility);
  addEventListener('pagehide',()=>audio.enable(enabled,true));
  addEventListener('pageshow',e=>{if(e.persisted)visibility()});
  addEventListener('resize',()=>{if(ready){view.resize();paint()}});
  BooplandLoader.waitFor(view.ready.then(()=>{
    ready=true;view.resize();stats();paint();requestFrame();
  }));
})(RangeGame);
