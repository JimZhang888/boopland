(() => {
  'use strict';
  if (!window.BooplandProgress) return;
  const localProgress = window.BooplandProgress();
  // Let the shared loader offer retry if a required script did not arrive.
  if(!window.BooplandI18n || !window.FetchCourses || !window.FetchFlight ||
     !window.FetchSketch || !window.FetchScene)return;
  const $=id=>document.getElementById(id);
  const C=FetchCourses, F=FetchFlight, scene=FetchScene($('scene'));
  const locale=window.BooplandI18n;
  const t=(key,values)=>locale.t('fetch-flight.'+key,values);
  const marks=['meadow','wind','bank','relay','trial'];
  const feed=window.BooplandFeed;
  const key='boopland.fetch-flight.v1';
  const dialog=document.querySelector('dialog');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const icon=name=>'<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
  const idText=n=>String(n).padStart(2,'0');
  const have=()=>scores.filter(Boolean).length;
  const gold=()=>scores.filter(x=>x===2).length;
  let memory={},sessionOnly=false;
  try{memory=JSON.parse((feed?.storage??localProgress).getItem(key))||{}}catch{sessionOnly=true}
  const scores=C.map((_,i)=>[1,2].includes(memory?.scores?.[i])?memory.scores[i]:0);
  let muted=!!memory.muted, sound, mode='',pointer=null,clock=0,prev,frame;
  const g={index:0,leg:0,stage:'aim'};
  function save(setting) {
    try{
      const store=feed?.storage??localProgress;
      // A second tab may have earned a paw since this one was opened.
      try{
        const best=JSON.parse(store.getItem(key))?.scores;
        scores.forEach((rank,i)=>{
          if([1,2].includes(best?.[i]))scores[i]=Math.max(rank,best[i]);
        });
      }catch{/* Replace malformed data with the current checkpoint. */}
      store.setItem(key,JSON.stringify({
        index:g.index,leg:g.leg,first:g.first,variant:g.variant,spin:g.a.spin||0,aim:[g.a.x,g.a.y],scores,muted,
        adjusted:g.edited,clear:g.pass?g.jump:null
      }),setting);
      sessionOnly=false;
    }catch{sessionOnly=true}
  }
  // Short synthesized cues only, created in response to a player gesture.
  function audioOn(){
    if(muted)return;
    try{sound??=new AudioContext(); if(sound.state==='suspended')sound.resume().catch(()=>{})}catch{}
  }
  function play(from,to,length=.09,gain=.05,delay=0,type='sine'){
    if(!sound||muted||mode||document.hidden||sound.state!=='running')return;
    const o=sound.createOscillator(),v=sound.createGain(),at=sound.currentTime+delay;
    o.type=type;o.frequency.setValueAtTime(from,at);o.frequency.exponentialRampToValueAtTime(to,at+length);
    v.gain.setValueAtTime(.0001,at);v.gain.exponentialRampToValueAtTime(gain,at+.009);
    v.gain.exponentialRampToValueAtTime(.0001,at+length);
    o.connect(v);v.connect(sound.destination);o.start(at);o.stop(at+length+.01);
  }
  function label(element,name) {
    element.title=t(name);element.setAttribute('aria-label',t(name));
  }
  function button(el,name,shape){
    if(el.dataset.name===name&&el.dataset.lang===locale.language)return;
    el.dataset.name=name;el.dataset.lang=locale.language;
    el.innerHTML=(shape?icon(shape):'')+(name?'<span></span>':'');
    if(name)el.querySelector('span').textContent=t(name);
  }
  function speak(message,style=''){
    if($('message').textContent!==message)$('message').textContent=message;
    $('message').className=style;
  }
  function showInfo(){
    const {index,leg,a,l,stage,result,first}=g;
    const again=C[index].length>1,done=stage==='done',aim=stage==='aim';
    $('field').className=stage;
    $('num').textContent=idText(index+1)+(g.variant?' ≋':'/'+C.length);
    $('chapter').textContent=t(marks[Math.floor(index/6)]);
    $('legs').hidden=!again;
    $('legs').innerHTML='<b class="'+(!leg?'on':'')+'">1</b><b class="'+(leg?'on':'')+'">2</b>';
    $('legs').title=t('leg',{n:leg+1});
    $('meters').className=a.short?'short':'';
    $('meters').querySelector('b').textContent=(a.distance/10).toFixed(1)+'/' +(l.par/10).toFixed(1)+' m';
    $('meters').title=t('par');
    $('sound').querySelector('use').setAttribute('href',muted?'#i-muted':'#i-sound');
    label($('sound'),muted?'unmute':'mute');
    $('range').style.left=100*(a.beat-l.window)/a.time+'%';
    $('range').style.width=200*l.window/a.time+'%';
    const spin=$('spin');
    spin.hidden=!aim;
    if(aim) {
      const mark=a.spin===1?'↻':a.spin===-1?'↺':'—';
      const title=t('spin');
      if(spin.textContent!==mark+title) {
        const icon=document.createElement('b');
        icon.textContent=mark;
        spin.replaceChildren(icon,title);
      }
      spin.classList.toggle('on',!!a.spin);
    }
    $('pad').hidden=done;
    $('next').hidden=!done;
    $('undo').hidden=done&&(a.missed>0||!!a.crash);
    button($('undo'),done?'redo':'','retry');
    if(aim) {
      const ready=!a.missed&&!a.crash;
      $('pad').className='aim';
      button($('pad'),g.drag?'release':'aim','drag');
      if(g.drag||g.edited) {
        if(a.crash)speak(t('avoid'),'bad');
        else if(ready)speak(t(a.short?'ready':'shorter'),a.short?'ok':'');
        else speak(t('missing',{n:a.missed}));
      } else if(leg)speak(t('return'));
      else if(g.variant)speak(t(l.wind>0?'tail':'head'));
      else if(l.bell)speak(t('avoid'));
      else if(l.bank)speak(t('rebound'));
      else if(l.wind)speak(t(l.wind>0?'tail':'head'));
      else speak(t(index?'task':'first'));
    }
    if(done){
      const pass=g.pass;
      const medal=pass&&result==='gold'&&(!leg||first);
      const next=pass?(again&&!leg?'handoff':index===C.length-1?'summary':'next'):'retry';
      button($('next'),next);
      if(!pass){
        const missed=a.missed&&result!=='miss'&&result!=='bell' ? t('lost',{n:a.missed})+' · ':'';
        speak(missed+t(result,{n:a.missed}),'bad');
      }else if(leg&&!first)speak(t('pair'),'ok');
      else speak(t(result),medal?'gold':'ok');
    }
    updateLive();
  }
  function updateLive(){
    const {a,l,t:elapsed,jump,stage}=g;
    const count=stage==='aim'?l.stars.length-a.missed:a.hits.filter(h=>h.ok&&h.time<=elapsed&&(!a.crash||h.time<a.crash)).length;
    const score=count+'/'+l.stars.length;
    const counter=$('stars').querySelector('b');
    if(counter.textContent!==score)counter.textContent=score;
    if(stage==='aim')return;
    const cursor=jump??elapsed;
    $('needle').style.left=100*F.clip(cursor/a.time,0,1)+'%';
    const offset=Math.abs(cursor-a.beat);
    const ok=offset<=l.window;
    $('needle').style.backgroundColor=ok?offset<l.window*.44?'#b97718':'#507350':'';
    if(stage==='fly'){
      $('pad').className=jump==null&&ok?'now':'';
      if(!F.catches(g.result)&&elapsed>=(a.crash??a.drop)){
        const reason=a.crash?'bell':g.result;
        button($('pad'),'retry','retry');
        speak(t(reason),'bad');
        return;
      }
      button($('pad'),jump!=null?'air':ok?'jump':'wait','paw');
      speak(t(jump!=null?'airHint':ok?'now':'timing'),ok?'ok':'');
    }
  }
  function paint(){scene.paint(g,clock,motion.matches)}
  function queue(){
    cancelAnimationFrame(frame);
    if(!mode&&!document.hidden)frame=requestAnimationFrame(loop);
  }
  function begin(index,leg=0,first=false,aim=null,variant=0,resume=null) {
    cancelDrag();
    const course=C[index][leg];
    const l=variant ? {...course,wind:course.gusts[variant-1]} : course;
    const [lo,hi]=F.bounds(l);
    const low=l.stars.some(s=>s[1]<110);
    const a=F.plan(l,aim?.[0]??F.mix(lo,hi,(index+leg)%2?.24:.68),aim?.[1]??(low?151:index?58:162),resume?.spin);
    Object.assign(g,{index,leg,first,variant,l,a,stage:'aim',t:0,result:null,jump:null,pass:false,drag:false,edited:!!aim});
    if(resume){
      g.edited=!!resume.adjusted;
      if(Number.isFinite(resume.clear)&&!a.missed&&!a.crash){
        const result=F.verdict(l,a,resume.clear);
        if(F.catches(result)){
          Object.assign(g,{pass:true,result,jump:resume.clear,t:a.time+1,stage:'done'});
        }
      }
    }
    showInfo();save();scene.resize();paint();prev=performance.now();queue();
  }
  function again(){
    const {index,leg,first,a}=g;
    begin(index,leg,first,[a.x,a.y],g.variant,{spin:a.spin,adjusted:true});
    play(330,500);
  }
  function forward(){
    if(g.stage!=='done')return;
    if(!g.pass)return again();
    if(!g.leg&&C[g.index].length===2)begin(g.index,1,g.result==='gold',null,g.variant);
    else if(g.index===C.length-1)open('summary');
    else begin(g.index+1);
  }
  function throwDisc(){
    if(mode||g.stage!=='aim')return;
    audioOn();g.stage='fly';g.drag=false;g.t=0;
    g.result=F.verdict(g.l,g.a,null);
    showInfo();save();scene.resize();paint();prev=performance.now();queue();
    play(380,95,.34,.06,0,'triangle');
  }
  function step(dt){
    const {a,t:old,leg,index}=g;
    if(g.stage!=='fly')return;
    const exchange=!leg&&C[index].length===2&&!a.missed&&!motion.matches;
    const end=a.crash?a.crash+.28:F.catches(g.result)?a.time+(exchange?.96:.55):a.drop+.32;
    g.t=Math.min(old+dt,end);
    if(!a.crash||g.t<a.crash+.015) {
      a.hits.forEach((h,i)=>{
        if(h.ok&&old<h.time&&g.t>=h.time)play(690+i*99,1100+i*162,.155,.055);
      });
      if(a.bounce&&old<a.bounce&&g.t>=a.bounce)play(142,60,.164,.14,0,'triangle');
    }
    if(a.crash && g.t>=a.crash) {
      if(old<a.crash)play(1400,350,.32,.06);
    }else if(old<a.time&&g.t>=a.time&&F.catches(g.result)){
      play(489,180,.135,.092,0,'triangle');
      play(540,840,.125,.065,.09);
    }else if(old<a.drop&&g.t>=a.drop&&!F.catches(g.result))play(204,82,.2,.09);
    if(g.t>=end){
      g.stage='done';g.pass=F.catches(g.result)&&!a.missed;
      if(g.pass&&leg===C[index].length-1){
        const gold=g.result==='gold'&&(!leg||g.first);
        scores[index]=Math.max(scores[index],gold?2:1);
      }
      save();showInfo();scene.resize();
    }else updateLive();
  }
  function loop(now) {
    if(mode||document.hidden)return;
    if(g.stage==='fly'&&now-prev>350){open('pause');return}
    const dt=F.clip((now-prev)/1000,0,.125);
    prev=Math.max(prev,now);clock+=dt;
    step(dt);paint();
    if(g.stage==='fly'||!motion.matches&&g.stage==='aim')frame=requestAnimationFrame(loop);
  }
  function jump(){
    if(g.stage!=='fly'||g.jump!=null||mode||g.t>=(g.a.crash??g.a.drop))return;
    const now=performance.now();
    step(F.clip((now-prev)/1000,0,.125));prev=now;
    if(g.stage!=='fly')return;
    if(g.t>=(g.a.crash??g.a.drop))return;
    g.jump=g.t;g.result=F.verdict(g.l,g.a,g.jump);
    play(235,700,.17,.065,0,'triangle');updateLive();paint();
  }
  function spin(){
    if(mode||pointer||g.stage!=='aim')return;
    const a=g.a;
    adjust(a.x,a.y,a.spin===1?-1:a.spin?0:1);
    save();
  }
  $('spin').onclick=spin;
  function adjust(x,y,rotation=g.a.spin) {
    const a=F.plan(g.l,x,y,rotation);
    if(a.missed<g.a.missed)play(600,900,.08,.035);
    g.a=a;g.edited=true;showInfo();paint();
  }
  function cancelDrag(){
    const p=pointer;
    if(!p)return;
    pointer=null;g.drag=false;
    if(p.target.hasPointerCapture(p.id))p.target.releasePointerCapture(p.id);
    if(p.before){g.a=p.before;g.edited=p.edited;showInfo();paint()}
  }
  function move(e) {
    const p=pointer;
    if(!p||p.id!==e.pointerId)return;
    const dx=e.clientX-p.x,dy=e.clientY-p.y;
    if(!p.moved&&Math.hypot(dx,dy)<3)return;
    p.moved=true;
    const dir=g.leg?-1:1;
    // Accelerate near the edge so the pad can reach a low throw even
    // if the finger starts close to the bottom of the screen.
    const shift=(d,gain,limit,span)=>{
      if(!p.pad||limit*gain>=span)return d*gain;
      return d*gain+Math.sign(d)*(span-limit*gain)*(d/Math.max(limit,10))**2;
    };
    const sx=shift(dx,p.gainX,dx<0?p.x:innerWidth-p.x,139);
    const sy=shift(dy,p.gainY,dy<0?p.y:innerHeight-p.y,116);
    adjust(p.before.x+sx*dir,p.before.y+sy);
  }
  function press(e){
    if(e.button!==0||!e.isPrimary||mode||pointer)return;
    e.preventDefault();
    if(g.stage==='done')return;
    audioOn();
    if(g.stage==='fly'){
      if(!F.catches(g.result)&&g.t>=(g.a.crash??g.a.drop))again();else jump();
      return;
    }
    const b=$('scene').getBoundingClientRect(),pad=e.currentTarget===$('pad');
    const x=(e.clientX-b.left)*F.W/b.width;
    const dx=(g.leg?F.W-x:x)-g.a.x;
    const dy=(e.clientY-b.top)/scene.scaleY-g.a.y;
    const near=!pad&&Math.hypot(dx*b.width/F.W,dy*scene.scaleY)<Math.max(36,b.width*.07);
    pointer={pad,id:e.pointerId,target:e.currentTarget,x:e.clientX,y:e.clientY,before:g.a,edited:g.edited,
      gainX:near?F.W/b.width:Math.max(.62,Math.min(1.4,450/b.width)),
      gainY:near?1/scene.scaleY:Math.max(.68,Math.min(1.42,300/b.height))};
    e.currentTarget.setPointerCapture(e.pointerId);g.drag=true;showInfo();paint();
  }
  for(const el of [$('court'),$('pad')]){
    el.addEventListener('pointerdown',press);
    el.addEventListener('pointermove',move);
    el.addEventListener('pointerup',e=>{
      if(pointer?.id!==e.pointerId)return;
      move(e);const p=pointer;pointer=null;g.drag=false;
      if(p.moved||p.edited)throwDisc();else{showInfo();paint()}
    });
    for(const ev of ['pointercancel','lostpointercapture'])el.addEventListener(ev,e=>{
      if(pointer?.id===e.pointerId)cancelDrag();
    });
    el.addEventListener('contextmenu',e=>e.preventDefault());
  }
  // The timing strip and the cue immediately below it are also jump targets.
  $('field').addEventListener('pointerdown',e=>{
    if(g.stage==='fly'&&!e.target.closest('#court,button,a'))press(e);
  });
  $('pad').onclick=e=>{
    if(e.detail===0&&!pointer&&!mode){if(g.stage==='aim')throwDisc();else jump()}
  };
  $('undo').onclick=()=>{
    const quick=g.stage==='done'&&!g.a.missed&&!g.a.crash;
    again();if(quick)throwDisc();
  };$('next').onclick=forward;
  $('sound').onclick=()=>{
    muted=!muted;
    if(muted)sound?.suspend().catch(()=>{});
    else {audioOn();play(450,690)}
    save('muted');showInfo();
  };
  function modalContent(){
    dialog.querySelector('h2').textContent=t(mode);
    const body=$('inside');body.replaceChildren();
    function add(tag,text,cls){
      const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;body.append(el);return el;
    }
    if(mode==='help'){
      ['dragInfo','timeInfo','extras','par'].forEach((name,i)=>{
        const p=add('p','','how');p.innerHTML=icon(['drag','paw','star','paw'][i])+'<span></span>';p.lastChild.textContent=t(name);
      });
      add('p',t('spinTip'),'note');
      add('p',t('keys'),'note');
    }else{
      add('p',t('record',{n:have(),total:C.length,g:gold()}),'record');
      if(mode==='levels'){
        for(let i=0;i<marks.length;i++){
          add('h3',t(marks[i]));const div=add('div','','set');
          for(let j=0;j<6;j++){
            const n=i*6+j,btn=document.createElement('button'),s=scores[n];
            btn.textContent=idText(n+1);
            if(n===g.index)btn.setAttribute('aria-current','true');
            if(s){btn.className=s===2?'gold':'win';btn.innerHTML+=icon('paw')}
            btn.setAttribute('aria-label',t('course',{n:n+1})+(s?' '+t(s===2?'gold':'caught'):''));
            btn.onclick=()=>{close();begin(n)};
            div.append(btn);
          }
        }
      }else{
        if(mode==='summary')add('p',t(gold()===C.length?'all':'collect'));
        else add('p',t('course',{n:g.index+1})+' · '+t(marks[Math.floor(g.index/6)])+(C[g.index].length===2?' · '+t('leg',{n:g.leg+1}):''),'note');
        const levels=add('button',t('levels'));levels.id='stampbook';levels.onclick=()=>open('levels');
        if(scores[g.index]){
          const gust=add('button',t('gust'));gust.id='gust';
          gust.onclick=()=>{
            const variant=g.variant?3-g.variant:Math.random()<.5?1:2;
            close();begin(g.index,0,false,null,variant);
          };
        }
        const restart=add('button',t('restart'));restart.id='restart';restart.onclick=()=>{close();begin(g.index)};
      }
      if(feed||sessionOnly)add('p',feed?.saveNote||t('session'),'note');
    }
    $('resume').textContent=t(mode==='pause'?'resume':mode==='help'?'play':'close');
  }
  function open(what) {
    cancelDrag();mode=what;cancelAnimationFrame(frame);save();
    sound?.suspend().catch(()=>{});
    modalContent();
    if(!dialog.open)dialog.showModal();
    $('resume').focus({preventScroll:true});
    $('inside').scrollTop=0;
    if(what==='levels')dialog.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
  }
  function close(){
    mode='';dialog.close();prev=performance.now();
    if(sound&&!muted)audioOn();
    paint();queue();
  }
  for(const name of ['levels','help','pause'])$(name).onclick=()=>open(name);
  $('resume').onclick=$('close').onclick=close;
  dialog.oncancel=e=>{e.preventDefault();close()};
  function suspend(){
    cancelDrag();save();
    if(g.stage==='fly'&&!mode)open('pause');
    sound?.suspend().catch(()=>{});
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)suspend();
    else{prev=performance.now();queue()}
  });
  document.addEventListener('freeze',suspend);
  window.addEventListener('blur',suspend);
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',()=>{prev=performance.now();queue()});
  let sideways=innerWidth>innerHeight;
  window.addEventListener('resize',()=>{
    const next=innerWidth>innerHeight;
    if(next!==sideways){sideways=next;cancelDrag();if(g.stage==='fly'&&!mode)open('pause')}
  });
  new ResizeObserver(()=>{scene.resize();paint()}).observe($('court'));
  window.addEventListener('boopland:languagechange',()=>{
    showInfo();if(mode)modalContent();scene.resize();paint();
  });
  motion.addEventListener?.('change',()=>{paint();queue()});
  window.addEventListener('keydown',e=>{
    if(e.repeat&&e.key==='Escape'){e.preventDefault();return}
    if(mode||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='Escape'){e.preventDefault();if(pointer)cancelDrag();else open('pause');return}
    if(pointer)return;
    if(e.code==='KeyS'){if(!e.repeat)spin();return}
    if(e.code==='KeyR'){if(!e.repeat)again();return}
    if(e.code==='Space'&&(!e.target.closest('button,a')||e.target===$('pad'))){
      e.preventDefault();
      if(e.repeat)return;
      if(g.stage==='aim')throwDisc();else if(g.stage==='fly')jump();else forward();
    }
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(delta&&g.stage==='aim'){
      e.preventDefault();
      $('scene').focus({preventScroll:true});
      const step=e.shiftKey?1:5;
      adjust(g.a.x+(g.leg?-1:1)*step*delta[0],g.a.y+step*delta[1]);
    }
  });
  const index=feed?.pick(C.length)??(Number.isInteger(memory.index)&&C[memory.index]?memory.index:0);
  const leg=memory.leg===1&&C[index].length===2?1:0;
  const aim=Array.isArray(memory.aim)&&memory.aim.length===2&&memory.aim.every(Number.isFinite)?memory.aim:null;
  begin(index,leg,memory.first===true,aim,[1,2].includes(memory.variant)?memory.variant:0,memory);
})();
