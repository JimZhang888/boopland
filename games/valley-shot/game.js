(function(R){
  'use strict';
  const $=id=>document.getElementById(id), t=key=>BooplandI18n.t('valley-shot.'+key);
  const world=$('world'), view=ValleyView(world), audio=ValleySound();
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const keys=new Set(), broken=new Set(), shots=[];
  const load=(name,fallback)=>{
    try{return localStorage.getItem('valley-shot-'+name)??fallback}catch{return fallback}
  };
  const save=(name,value)=>{try{localStorage.setItem('valley-shot-'+name,value)}catch{}};
  let score=0,hits=0,streak=0,best=Number(load('best',0))||0,previous=best;
  let clock=0,aim=-.051,holding=null,pending=null,review=null,dialog='',enabled=load('sound','1')==='1';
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
    $('replay').hidden=!shots.length||!!pending||!!holding;
    $('sound').classList.toggle('off',!enabled);
    $('sound').setAttribute('aria-pressed',String(enabled));
  }
  function description(s){
    if(s.hit)return t(s.reason)+'  +'+s.points;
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
  function panel(name){
    dialog=name;
    holding=null;keys.clear();stats();
    $('overlay').hidden=!name;$('game').inert=!!name;
    $('manual').hidden=name!=='how';$('results').hidden=name!=='results';
    $('paused').hidden=name!=='pause';$('reset').hidden=name==='how';
    $('resume').hidden=name==='results';
    if(name){
      $('heading').textContent=t(name==='results'?(score>previous?'record':'finish'):name);
      $('status').textContent=t('score')+' '+score+'   ·   '+t('hits')+' '+hits+' / '+shots.length;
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
      $(name==='results'?'reset':'resume').focus({preventScroll:true});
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
    if(!s||pending)return;
    const travel=1.62/R.flightRate+s.dt*.8;
    review={s,elapsed:0,fromEnd,travel,duration:.22+travel+1.01};
    $('cinema').hidden=false;$('game').classList.add('playback');
    $('data').textContent=flightData(s);
    panel('');
    $('exit').focus({preventScroll:true});
  }
  function leave(){
    if(!review)return;
    const back=review.fromEnd;
    review=null;$('cinema').hidden=true;$('game').classList.remove('playback');
    paint();panel(back?'results':'');
  }
  function fire(){
    if(!ready||pending||dialog||review||shots.length>=10)return;
    audio.start();audio.shot();
    const s=R.fire(clock,aim,broken);
    shots.push(s);pending=s;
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
    if(s.hit){
      broken.add(s.target.d+'/'+s.target.id);
      hits++;streak++;
      audio.hit(s.bull);
    }else streak=0;
    s.points=R.points(s,streak);
    score+=s.points;
    if(score>best){best=score;save('best',best)}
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
    if(e.key==='Escape'&&!e.repeat){
      e.preventDefault();
      if(review)leave();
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
  addEventListener('blur',()=>{keys.clear();holding=null;stats()});
  $('pause').onclick=()=>panel('pause');$('help').onclick=()=>panel('how');
  $('sound').onclick=()=>{
    enabled=!enabled;audio.enable(enabled,false);save('sound',enabled?'1':'0');
    stats();world.focus({preventScroll:true});
  };
  $('reset').onclick=reset;$('resume').onclick=()=>panel('');
  $('replay').onclick=()=>play(shots.at(-1),false);$('exit').onclick=leave;
  addEventListener('boopland:languagechange',()=>{
    if(dialog)panel(dialog);
    if(review){
      $('data').textContent=flightData(review.s);
      review.shown=false;
    }
    if(!$('feedback').hidden)feedback(shots.at(-1));
  });

  function paint(){
    if(!ready)return;
    if(review){
      const {s,elapsed,duration,travel}=review;
      const a=R.clamp((elapsed-.22)/travel,0,1);
      const dt=s.dt*a+Math.max(0,elapsed-.22-travel)*.32;
      view.render(s.pitch,s.time+dt,s.before,s,dt,true,reduced.matches);
      $('progress').style.transform='scaleX('+elapsed/duration+')';
      if(a===1&&!review.shown){
        const b=document.createElement('b');b.textContent=description(s);
        $('data').prepend(b);review.shown=true;
        if(s.hit)audio.hit(s.bull);
      }
      return;
    }
    const s=shots.at(-1);
    const dt=s?clock-s.time:10;
    const cycle=pending?dt/(s.dt+.6):1;
    if(pending||$('ammo').classList.contains('loading')){
      $('ammo').style.setProperty('--loaded',Math.min(1,cycle));
      $('ammo').classList.toggle('loading',cycle<1);
    }
    const kick=!reduced.matches&&dt<.39 ? .026*Math.sin(dt*25)*Math.exp(-dt*11) : 0;
    view.render(aim+kick,clock,broken,s,dt,false,reduced.matches);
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
        const step=Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown'));
        adjust(aim+step*dt*.079);
      }else{
        const s=pending,age=clock-s.time-s.dt;
        if(age>=0&&!s.done)resolve(s);
        if(age>.15&&!s.bolt){s.bolt=true;audio.bolt()}
        if(age>.6){
          if(shots.length===10){
            if(age>1.12){pending=null;$('feedback').hidden=true;panel('results');return}
          }else{pending=null;stats()}
        }
      }
      const last=shots.at(-1);
      if(last&&clock>last.time+last.dt+1.15&&!$('feedback').hidden)$('feedback').hidden=true;
    }
    paint();frame=requestAnimationFrame(tick);
  }
  function requestFrame(){
    if(!ready||frame||document.hidden||dialog)return;
    timeStamp=performance.now();frame=requestAnimationFrame(tick);
  }
  function visibility(){
    if(document.hidden){
      cancelAnimationFrame(frame);frame=0;
      holding=null;keys.clear();audio.enable(enabled,true);
      if(shots.length&&!dialog&&!review)panel('pause');
    }else{
      audio.enable(enabled,!!dialog);requestFrame();
    }
  }
  document.addEventListener('visibilitychange',visibility);
  addEventListener('pagehide',()=>audio.enable(enabled,true));
  addEventListener('pageshow',e=>{if(e.persisted)visibility()});
  addEventListener('resize',()=>{if(ready){view.resize();paint()}});
  BooplandLoader.waitFor(view.ready.then(()=>{
    ready=true;view.resize();stats();paint();requestFrame();
  }));
})(RangeGame);
