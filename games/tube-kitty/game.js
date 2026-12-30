(function(){
  'use strict';
  const R=window.KittyRide, tracks=window.KittyTracks, $=id=>document.getElementById(id);
  const paint=KittyTunnel($('tube')), t=(key)=>BooplandI18n.t('tube-kitty.'+key);
  const overlay=document.querySelector('.overlay'),panel=$('card');
  const motion=matchMedia('(prefers-reduced-motion: reduce)'),touch=matchMedia('(pointer:coarse)');
  const KEY='boopland:tube-kitty:v1';
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    settings:{ghost:[true,false]},
    merge(next,other){
      if(!Array.isArray(other.results))return;
      tracks.forEach((track,i)=>{
        const r=other.results[i];
        if(!r||!Number.isInteger(r.stars)||r.stars<0||r.stars>3)return;
        const own=next.results[i]??={stars:0};
        own.stars=Math.max(own.stars,r.stars);
        if((!own.time||r.time<own.time)&&R.playback(track,r.tape,r.time)){
          own.time=r.time;
          own.tape=r.tape;
        }
      });
    }
  });
  let volatile=false;
  const data={audio:true,ghost:true,index:0,results:[]};
  try{
    const db=window.BooplandFeed?.storage??localProgress;
    const d=JSON.parse(db.getItem(KEY));
    if(d){
      if(Number.isInteger(d.index)&&tracks[d.index])data.index=d.index;
      data.audio=d.audio!==false;data.ghost=d.ghost!==false;
      if(Array.isArray(d.results))tracks.forEach((course,i)=>{
        const r=d.results[i];
        if(!r||!Number.isInteger(r.stars)||r.stars<0||r.stars>3)return;
        data.results[i]={stars:r.stars};
        if(R.playback(course,r.tape,r.time)) Object.assign(data.results[i],{time:r.time,tape:r.tape});
      });
    }
  }catch{volatile=true}
  function save(setting){
    try{
      const db=window.BooplandFeed?.storage??localProgress;
      db.setItem(KEY,JSON.stringify(data),setting);
      volatile=false;
    }catch{volatile=true}
  }
  let ac;
  function sound(type){
    if(!data.audio||document.hidden||!window.AudioContext)return;
    try{
      ac??=new AudioContext();
      if(ac.state==='suspended')ac.resume().catch(()=>{});
      const [f,end,duration,vol,wave]=({
        tap:[460,300,.065,.042,'sine'],flip:[220,730,.19,.047,'triangle'],
        land:[145,64,.09,.065,'sine'],boost:[190,840,.24,.045,'triangle'],
        star:[1140,1610,.16,.047,'sine'],bump:[205,42,.29,.072,'triangle'],
        win:[440,1270,.39,.063,'sine']
      })[type];
      const osc=ac.createOscillator(),gain=ac.createGain(),now=ac.currentTime;
      osc.type=wave;osc.frequency.setValueAtTime(f,now);
      osc.frequency.exponentialRampToValueAtTime(end,now+duration);
      gain.gain.setValueAtTime(.0001,now);gain.gain.linearRampToValueAtTime(vol,now+.008);
      gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
      osc.connect(gain).connect(ac.destination);osc.start(now);osc.stop(now+duration+.01);
    }catch{/* The ride also works without audio. */}
  }
  const fmt=ticks=>(ticks/R.HZ).toFixed(2)+' s';
  const num=i=>String(i+1).padStart(2,'0');
  const svg=id=>'<svg aria-hidden="true"><use href="#'+id+'Icon"/></svg>';
  function stars(n){
    return [0,1,2].map(i=>'<svg class="'+(i<n?'lit':'')+'" aria-hidden="true"><use href="#starIcon"/></svg>').join('');
  }
  function label(el,s){el.title=s;el.setAttribute('aria-label',s)}
  function put(el,text){if(el.textContent!==text)el.textContent=text}
  function button(id,text,css,icon){
    return '<button data-action="'+id+'" class="'+css+'">'+(icon?svg(icon):'')+(text?t(text):'')+'</button>';
  }
  let index,track,s,ghost,tape,history,lastBest,mode='ready',modal='',stack=[],practice,record,
    clock=1,acc=0,last=0,lean=0,face=1,fx=[],drawn=-1,queue=0,drag=null,steering=0;
  let raf=0,returnFocus=null,nudge=0;
  const directions=new Map();
  function resetInput(){
    directions.clear();drag=null;queue=steering=nudge=0;
    $('right').classList.remove('down');$('left').classList.remove('down');
  }
  function openCourse(i,go=false){
    index=data.index=i;track=tracks[i];s=R.fresh();mode=go?'run':'ready';
    const r=data.results[i];
    lastBest=r?.time||0;
    ghost=r?.time?R.playback(track,r.tape,r.time):null;
    modal='';stack=[];tape=[];history=[];fx=[];drawn=-1;
    practice=record=false;acc=last=lean=0;face=1;
    resetInput();save();refresh();
  }
  function tutorial(){
    return ['goal','bend','aim','boost','ring','fork','coil','aim','boost','ring',
      'coil','aim','ring','aim','fork','boost','coil','ring','fork','aim'][index];
  }
  function rewind(){
    // Find grounded paper about three seconds back, before the obstacle.
    let frame=history[0];
    for(const h of history){
      if(h.s.tick>s.tick-3*R.HZ)break;
      const danger=R.threat(track,h.s);
      if(!h.s.air&&!h.s.lock&&(!danger||danger.t>1))frame=h;
    }
    if(!frame)return;
    s={...frame.s};tape.length=frame.length;history=history.filter(h=>h.s.tick<s.tick);
    practice=true;fx=[];modal='pause';stack=[];mode='run';resetInput();
    drawn=-1;refresh();
  }
  function action(id){
    sound('tap');
    if(id==='audio'){
      data.audio=!data.audio;if(data.audio)sound('tap');save('audio');refresh();return;
    }
    if(id==='ghost'){
      data.ghost=!data.ghost;save('ghost');refresh();return;
    }
    if(id==='retry'){openCourse(index,true);return}
    if(id==='start'){mode='run';last=0;refresh();return}
    if(id==='next'){openCourse((index+1)%tracks.length);return}
    if(id.startsWith('level')){openCourse(Number(id.slice(5)));return}
    if(id==='rewind'){rewind();return}
    if(id==='resume'){modal='';stack=[]}
    else if(id==='close'){
      modal=stack.pop()||'';
    }else if(['pause','help','courses'].includes(id)){
      if(modal===id){modal=stack.pop()||''}
      else{
        if(id!=='pause')stack.push(modal||(mode==='run'?'pause':''));
        modal=id;
      }
    }
    resetInput();last=0;refresh();
  }
  function stop(){
    resetInput();last=0;
    if(mode==='run'&&!modal){modal='pause';refresh()}
  }
  function dialog(){
    const active=document.activeElement,same=modal===panel.dataset.screen;
    const focused=same&&panel.contains(active)?active.dataset.action:null;
    const scroll=same?panel.scrollTop:0;
    if(modal&&overlay.hidden)returnFocus=active;
    $('board').inert=!!modal;overlay.hidden=!modal;
    panel.dataset.screen=modal;
    if(!modal){
      panel.classList.remove('settled');panel.replaceChildren();
      if(returnFocus){
        if(mode==='ready'&&returnFocus.isConnected)returnFocus.focus({preventScroll:true});
        returnFocus=null;
      }
      return;
    }
    const won=mode==='win',fail=mode==='fail',result=modal==='result';
    const heading=result?won?'won':s.out==='gap'?'fell':'hit':modal==='pause'?'paused':modal;
    const close=result?'<canvas id="portrait" width="216" height="166" aria-hidden="true"></canvas>':button('close','','tool','close');
    let content='<div class="subject"><h2 id="subject">'+t(heading)+'</h2>'+close+'</div>';
    const courses=button('courses','courses','soft','courses'),retry=button('retry','retry','soft','reset');
    const note=window.BooplandFeed?.saveNote||(volatile?t('session'):'');
    if(modal==='courses'){
      const done=data.results.filter(Boolean);
      content+='<p>'+done.length+' / 20　·　★ '+done.reduce((a,r)=>a+r.stars,0)+' / 60</p>';
      content+='<div id="levels">'+tracks.map((_,i)=>{
        const r=data.results[i],name=num(i)+' '+t('n'+i);
        return '<button title="'+name+'" aria-label="'+name+(r?' ★ '+r.stars+'/3':'')+'" data-action="level'+i+'"'+
          (index===i?' aria-current="true"':'')+(r?' class="done"':'')+'>'+num(i)+'<span class="stars">'+stars(r?.stars||0)+'</span></button>';
      }).join('')+'</div>';
    }else if(modal==='help'){
      content+='<div class="guide">'+['courses','paw','star','ghost'].map((ic,i)=>svg(ic)+'<p>'+t('hint'+(i+1))+'</p>').join('')+'</div>';
    }else{
      content+='<p>'+num(index)+'　'+t('n'+index)+'　·　'+Math.round(s.z)+' / '+Math.round(track.distance)+' m</p>';
      content+='<span class="stars result">'+stars(s.stars)+'</span><strong class="big">'+fmt(s.tick)+'</strong>';
      let message=practice?t('practice'):record?t('newBest'):'';
      if(won&&lastBest&&!practice){
        const delta=s.tick-lastBest;
        message+=(message?' · ':t('best')+' '+fmt(lastBest)+' · ')+(delta<0?'−':'+')+fmt(Math.abs(delta));
      }
      if(message)content+='<p class="badge">'+message+'</p>';
      if(fail)content+='<p>'+t(s.out==='box'?'crate':track.events[s.hit]?.w===6?'ring':'aim')+'</p>';
      if(!result)content+='<p>'+t('play')+'</p>';
      const final=won&&index===tracks.length-1;
      content+='<div class="row">'+(final?'':courses)+(fail?button('rewind','rewind','soft'):retry)+'</div>';
      content+=final?button('courses','courses','primary full','courses'):
        button(!result?'resume':won?'next':'retry',!result?'resume':won?'next':'retry','primary full',fail?'reset':'go');
    }
    if(note)content+='<p class="session">'+note+'</p>';
    panel.classList.toggle('settled',result);
    panel.innerHTML=content;
    if(result){
      const g=$('portrait').getContext('2d');
      g.translate(117,145);g.scale(1.12,1.12);
      g.rotate(won?-.17:.05);
      drawKitten(g,{clock:won?1.25:.3,blink:fail,press:fail?1:0,air:won?.6:0});
    }
    const x=panel.querySelector('[data-action="close"]');if(x)label(x,t('close'));
    panel.scrollTop=scroll;
    if(!same||panel.contains(active)||focused||active===document.body){
      const target=(focused&&panel.querySelector('[data-action="'+focused+'"]'))||
        (modal==='courses'&&panel.querySelector('[aria-current="true"]'))||
        (modal==='help'&&x)||panel;
      target.focus({preventScroll:true});
      if(target!==panel)target.scrollIntoView({block:'nearest',behavior:'instant'});
    }
  }
  function refresh(){
    const running=mode==='run';
    $('pause').hidden=$('retry').hidden=!running;
    $('pause').disabled=!!modal&&modal!=='pause';
    $('pause').innerHTML=svg(modal==='pause'?'go':'pause');
    label($('pause'),t(modal==='pause'?'resume':'pause'));
    $('audio').innerHTML=svg(data.audio?'on':'off');
    label($('audio'),t(data.audio?'off':'on'));
    label($('choose'),t('courses'));
    $('name').innerHTML='<b>'+num(index)+'</b>'+t('n'+index);
    const r=data.results[index];
    $('ghost').disabled=!ghost||practice;
    $('ghost').setAttribute('aria-pressed',String(!!ghost&&data.ghost&&!practice));
    label($('ghost'),t('rival'));
    put($('best'),t('best')+' '+(ghost?fmt(r.time):'—'));
    put($('steerTip'),(touch.matches?'':'← →  ')+t('steer'));
    put($('flipTip'),touch.matches?t('touch'):t('key'));
    $('jump').classList.toggle('ready',!running);
    $('jump').innerHTML=svg(running?'flip':'go')+'<span>'+t(running?'flip':'start')+'</span>';
    $('tube').setAttribute('aria-label',t('play'));
    dialog();drawn=-1;render();schedule();
  }
  function end(){
    mode=s.out==='finish'?'win':'fail';
    if(mode==='win'){
      let r=data.results[index]??={stars:0};
      r.stars=Math.max(s.stars,r.stars);
      if(!practice&&(!r.time||s.tick<r.time)){
        record=true;r.time=s.tick;r.tape=tape.slice();
      }
      save();sound('win');
    }else sound('bump');
    resetInput();modal='result';stack=[];refresh();
  }
  function move(){
    if(s.tick%20===0)history.push({s:{...s},length:tape.length});
    if(directions.get('tap')?.until<=s.tick || directions.size>1)directions.delete('tap');
    let direction=0;
    for(const {d} of directions.values()) direction+=d;
    steering=R.clamp(direction,-1,1);
    if(!steering&&drag?.moved){
      steering=R.clamp(R.wrap(drag.target-s.a)/R.STEP,-1,1);
    }
    const jump=!!(queue&&!s.air&&!s.lock);
    if(jump){queue=0;drag=null;sound('flip')}
    if(queue)queue--;
    if(s.air||jump)steering=R.canTrim(s)?nudge:0;
    nudge=0;
    if(steering)face=Math.sign(steering);
    lean+=.14*(steering-lean);
    const boost=s.boost,stars=s.stars,flying=s.air;
    const turn=R.record(tape,s.tick,steering,jump);
    R.step(track,s,turn,jump);
    if(flying===1)sound('land');
    if(s.stars>stars){
      sound('star');if(!motion.matches)fx.push({at:clock,a:R.pose(s).a+(R.pose(s).r<0?6:0),colors:['#e49123','#ffc01f','#fff2bb']});
    }
    if(s.boost>boost){
      sound('boost');if(!motion.matches)fx.push({at:clock,a:s.a,colors:['#317868','#6ab8ac','#fff2bb']});
    }
    if(s.out)end();
  }
  function render(){
    const pred=R.landing(track,s),warn=R.threat(track,s);
    const playing=mode==='run',g=data.ghost&&ghost&&!practice?ghost[Math.min(s.tick,ghost.length-1)]:null;
    fx=fx.filter(p=>clock-p.at<.62);

    const count=mode==='ready'?data.results[index]?.stars||0:s.stars;
    if(count!==drawn){$('stars').innerHTML=stars(count);drawn=count}
    $('bar').firstElementChild.style.width=(100*s.z/track.distance)+'%';
    const dot=$('bar').lastElementChild;
    const hideGhost=!g;
    if(dot.hidden!==hideGhost)dot.hidden=hideGhost;
    if(g)dot.style.left=(100*g.z/track.distance)+'%';
    put($('meters'),Math.floor(s.z)+' / '+Math.round(track.distance)+' m');
    put($('time'),fmt(s.tick));
    put($('speed'),(s.boost?'» ':'')+Math.round(R.speed(track,s,s.air?0:steering)*3.6)+' km/h');
    const margin=$('margin');
    const hideMargin=!g||!playing;
    if(margin.hidden!==hideMargin)margin.hidden=hideMargin;
    if(!margin.hidden){
      const lead=s.z-g.z;
      put(margin,(lead<-.05?'−':'+')+Math.abs(lead).toFixed(1)+' m');
    }
    $('speed').classList.toggle('fast',!!s.boost);
    let cue=t(tutorial()),style='';
    if(playing){
      cue=practice?t('practice'):s.boost?t('fly'):t('play');
      if(s.air)cue=R.canTrim(s)?t('nudge'):(s.trim?(s.trim>0?'→ ':'← '):'')+t('air');
      if(warn&&warn.t<2.45){
        const ring=warn.e.w===6;
        style='alarm';
        cue=t(ring?'wait':warn.e.type==='gap'?'gap':'crate');
        if(!s.lock && !pred.unsafe && (!ring||pred.z>warningEnd(warn)) && warn.t<(ring?.69:1.12)){
          style='now';cue=t('now');
        }else if(!ring && pred.unsafe&&warn.t<1.35)cue=t('turn');
      }
    }
    paint({index,track,state:s,clock,face,lean,reduce:motion.matches,fx,
      ghost:g,warn,pred,signal:style==='now',motion:playing&&!modal});
    put($('tip'),cue);
    if($('tip').className!==style)$('tip').className=style;
    for(const dir of [-1,1]){
      const el=$(dir<0?'left':'right'),available=playing&&R.canTrim(s);
      el.classList.toggle('nudge',available);
      el.classList.toggle('risk',available&&R.landing(track,s,dir).unsafe);
    }
    $('jump').classList.toggle('air',!!(s.air||s.lock));
    $('jump').classList.toggle('now',style==='now');
  }
  function warningEnd(warn){return warn.e.z+warn.e.len}
  function schedule(){
    if(!raf&&!document.hidden&&!modal&&(mode==='run'||!motion.matches)){
      raf=requestAnimationFrame(frame);
    }
  }
  function frame(now){
    raf=0;
    if(!document.hidden&&!modal){
      const delta=last?Math.min((now-last)/1000,.12):0;
      if(mode==='run'){
        last=now;acc+=delta;clock+=delta;
        while(acc>=1/R.HZ&&!modal){
          acc-=1/R.HZ;move();
        }
        if(!modal)render();
      }else if(!motion.matches&&now-last>50){
        last=now;clock+=delta;render();
      }
    }
    schedule();
  }
  function turnStart(id,d){
    if(modal)return;
    if(mode==='ready')action('start');
    if(R.canTrim(s)&&!nudge)nudge=d;
    directions.set(id,{d,tick:s.tick});
    $(d>0?'right':'left').classList.add('down');
  }
  function turnStop(id){
    const dir=directions.get(id);if(!dir)return;
    directions.delete(id);
    $(dir.d>0?'right':'left').classList.remove('down');
    // Keep even very brief taps meaningful on slow touchscreens.
    if(s.tick-dir.tick<6&&!s.air&&!directions.size) {
      const remain=6-(s.tick-dir.tick);
      directions.set('tap',{d:dir.d,until:s.tick+remain});
    }
  }
  function jump(){
    if(modal)return;
    if(mode==='ready')action('start');
    else if(mode==='run'&&s.lock<12&&!s.air)queue=12;
  }
  for(const id of ['help','audio','ghost','pause','retry','choose']){
    $(id).onclick=()=>action(id==='choose'?'courses':id==='pause'&&modal?'resume':id);
  }
  panel.onclick=e=>{
    const b=e.target.closest('[data-action]');
    if(b)action(b.dataset.action);
  };
  for(const id of ['right','left','jump']){
    const b=$(id);
    b.onpointerdown=e=>{
      if(e.button!==0)return;
      e.preventDefault();b.setPointerCapture(e.pointerId);
      if(id==='jump')jump();else turnStart(e.pointerId,id==='right'?1:-1);
    };
    b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>turnStop(e.pointerId);
    b.onclick=e=>{
      if(!e.detail){if(id==='jump')jump();else{turnStart(id,id==='right'?1:-1);turnStop(id)}}
    };
  }
  const tube=$('tube');
  tube.onpointerdown=e=>{
    if(e.button!==0||drag||modal)return;
    tube.setPointerCapture(e.pointerId);
    directions.delete('tap');
    const angle=R.wrap(s.a+(s.air?6:0));
    drag={id:e.pointerId,x:e.clientX,from:angle,target:angle,moved:false};
  };
  tube.onpointermove=e=>{
    if(drag?.id!==e.pointerId)return;
    const dx=e.clientX-drag.x;
    if(Math.abs(dx)>6){
      if(!drag.moved&&R.canTrim(s)&&!nudge)nudge=Math.sign(dx);
      drag.moved=true;
      if(mode==='ready')action('start');
    }
    drag.target=drag.from+R.clamp(dx*8/tube.clientWidth,-5.95,5.95);
  };
  tube.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    if(!drag.moved)jump();
    else if(!s.air&&!directions.size){
      const left=R.wrap(drag.target-s.a);
      if(Math.abs(left)>R.STEP){
        directions.set('tap',{d:Math.sign(left),until:s.tick+Math.min(12,Math.round(Math.abs(left)/R.STEP))});
      }
    }
    drag=null;
  };
  tube.onpointercancel=tube.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const k=e.code;
    if(k==='Enter'&&e.target.closest('a,button'))return;
    if(k==='Space'&&e.target.closest('a,button')&&e.target.matches(':focus-visible')&&(modal||mode!=='run'))return;
    if(!['ArrowLeft','ArrowRight','KeyA','KeyD','Space','Enter','KeyP','Escape','KeyR','ArrowUp'].includes(k))return;
    e.preventDefault();if(e.repeat)return;
    if(k==='Escape'||k==='KeyP'){
      if(modal&&modal!=='result')action('close');
      else if(mode==='run')action('pause');
      return;
    }
    if(k==='KeyR'){action('retry');return}
    if(modal){
      if(k==='Space'||k==='Enter'){
        if(modal==='pause')action('resume');
        if(modal==='result')action(panel.querySelector('button.primary').dataset.action);
      }
      return;
    }
    if(k==='Space'||k==='ArrowUp'||k==='Enter')jump();
    else turnStart(k,k==='ArrowLeft'||k==='KeyA'?-1:1);
  });
  window.addEventListener('keyup',e=>turnStop(e.code));
  window.addEventListener('blur',stop);
  window.addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){stop();if(ac?.state==='running')ac.suspend().catch(()=>{})}
    else {last=0;schedule()}
  });
  window.addEventListener('pageshow',schedule);
  motion.addEventListener?.('change',()=>{render();schedule()});
  window.addEventListener('boopland:languagechange',refresh);
  new ResizeObserver(()=>render()).observe(tube);
  openCourse(window.BooplandFeed?.pick(tracks.length)??data.index);
})();
