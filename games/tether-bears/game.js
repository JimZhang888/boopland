(() => {
  'use strict';
  const localProgress = window.BooplandProgress({
    merge(next, other, before) {
      for (const m of ['solo','duo']) courses.forEach((_,i) => {
        const old=other[m]?.[i], current=next[m][i];
        if (Number.isFinite(old?.time) && old.time>0 && old.time<1e6 && [1,2,3].includes(old.stars)) {
          next[m][i]={time:Math.min(current?.time??Infinity,old.time),stars:Math.max(current?.stars??0,old.stars)};
        }
        const slot=m+i;
        if (slot===saveId() || JSON.stringify(next.saves[slot])!==JSON.stringify(before.saves?.[slot])) return;
        if (other.saves?.[slot]) next.saves[slot]=other.saves[slot];
        else delete next.saves[slot];
      });
    }
  });
  if(typeof Swing==='undefined'||typeof Paint==='undefined'||!Paint||!window.BooplandI18n)return;
  const {Round,courses,trial,LIMIT}=Swing;
  const $=id=>document.getElementById(id);
  const txt=(key,args)=>BooplandI18n.t('tether-bears.'+key,args);
  const svg=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
  const key='boopland.tether-bears.v1';
  const feed=window.BooplandFeed;
  const target=i=>i?'blue':'red';
  let data={},memory=false;
  try{data=JSON.parse((feed?.storage??localProgress).getItem(key))||{}}catch{}
  if(!data||typeof data!=='object'||Array.isArray(data))data={};
  let duo=data.twoPlayers===true;
  let n=feed?.pick(trial)??(Number.isInteger(data.n)&&courses[data.n]?data.n:0);
  for(let mode of ['solo','duo']){
    let list=data[mode];
    data[mode]=courses.map((_,idx)=>{
      let rec=list?.[idx];
      return rec && Number.isFinite(rec.time)&&rec.time>0&&rec.time<1e6&&[1,2,3].includes(rec.stars)
        ?{time:rec.time,stars:rec.stars}:null;
    });
  }
  if(!data.saves||typeof data.saves!=='object'||Array.isArray(data.saves))data.saves={};
  const pads=[$('red'),$('blue')], field=$('stage');
  const stage=new Paint.Stage(field);
  const ui={clock:0,flash:0,ouch:0};
  let r,panel='',launch=false,finished=0,taught=false,praise='',lastStamp='',lastHint='',best=false;
  let acc=0,last=0,raf=0,keep=0,priorFocus;
  const inputs=new Map();
  const mode=()=>duo?'duo':'solo';
  const records=()=>data[mode()];
  const saveId=()=>mode()+n;
  const title=i=>txt('names').split('|')[i];
  const needed=i=>courses[i].filter(p=>p.kind==='b').length;
  const stars=()=>1+Number(!r.s.faults&&r.s.best===r.course.length)+Number(r.s.perfect>=Math.ceil(.6*r.course.length)&&r.s.bells===needed(n));
  const stamp=i=>String(i+1).padStart(2,'0');
  const seconds=x=>x.toFixed(1)+' s';
  function save(setting){
    data.twoPlayers=duo;data.n=n;
    if(n!==trial){
      if(r.end)delete data.saves[saveId()];
      else data.saves[saveId()]={...r.s};
    }
    try{const store=feed?.storage??localProgress;
      if(setting==='passive' && store.canCheckpoint?.(key)===false)return;
      store.setItem(key,JSON.stringify(data),setting);memory=false;}catch{memory=true}
  }
  let ac;
  function unlock(){
    if(data.mute||!window.AudioContext)return;
    try{ac=ac||new AudioContext();if(ac.state==='suspended')ac.resume().catch(()=>{})}catch{}
  }
  // Short percussive feedback only, initiated by a player gesture.
  function pop(hz,fall=.65,dur=.12){
    if(!ac||data.mute||document.hidden||ac.state!=='running')return;
    const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
    o.type='sine';o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*fall,t+dur);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.095,t+.007);
    g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    o.connect(g);g.connect(ac.destination);o.start();o.stop(t+dur+.01)
  }
  function init(level,resume=false){
    clearInputs();panel='';closeSheet();
    n=level;r=new Round(n,duo,resume?data.saves[saveId()]:null);
    last=0;acc=0;finished=0;launch=n===trial;taught=false;best=false;
    ui.ouch=ui.flash=0;praise='';keep=0;
    stage.reset(r);lastStamp=lastHint='';
    $('praise').textContent='';$('praise').className='';
    header();refresh();stage.draw(r,ui,0);save();schedule()
  }
  function header(){
    for(let name of ['solo','duo'])$(name).setAttribute('aria-pressed',mode()===name);
    const level=$('choose');
    level.querySelector('b').textContent=n===trial?'★':stamp(n);
    level.querySelector('span').textContent=title(n);
    level.setAttribute('aria-label',txt('routes')+' · '+title(n));
    $('knots').replaceChildren(...r.course.map(()=>document.createElement('i')));
    field.style.cursor=duo?'default':'pointer';
    lastStamp=lastHint='';
  }
  function assist(){
    if(r.sync)return 'together';
    if(r.slack)return !duo&&r.held?'release':duo?'hold':'reel';
    if(r.canBrace)return r.bracing?'bracing':r.tension>0?'spring':r.reserve>0?'brace':'safe';
    return 'safe';
  }
  function hint(){
    if(launch)return 'start';
    if(r.end)return r.end;
    if(r.sync)return 'pair';
    if(r.near)return r.anchor?'nowRed':'nowBlue';
    if(r.bracing)return 'braceTip';
    if(r.ring.kind==='p')return 'precise';
    if(r.slack&&!r.held)return r.ring.kind==='b'?n===trial?'bonus':'choice':duo?'holdTip':'reelTip';
    if(r.slack&&r.held)return 'reeled';
    if(r.passes>0&&r.a<=0)return 'back';
    if(r.ring.kind==='s'||r.previous?.kind==='s')return 'sink';
    if('vwh'.includes(r.ring.kind))return 'moving';
    if(n===0&&r.s.step===0)return 'first';
    if(n===0&&r.s.step===1)return 'swap';
    return duo?'duoTip':'soloTip';
  }
  function refresh(){
    const ready=!!r.near&&!r.end;
    const str=hint(),s=r.s;
    if(str!==lastHint){
      lastHint=str;$('hint').textContent=txt(str,{key:r.anchor?'A':'L',other:r.anchor?'L':'A',seconds:LIMIT});
      $('hint').classList.toggle('go',ready);
    }
    let id=[s.step,ready,!!r.near?.centered,assist(),r.paired,r.end,launch].join('/');
    if(lastStamp!==id){
      lastStamp=id;
      $('progress').querySelector('strong').textContent=s.step+' / '+r.course.length;
      [...$('knots').children].forEach((el,j)=>el.className=j<s.step?'full':j===s.step?'current':'');
      pads.forEach((button,j)=>{
        let grab=r.anchor!==j;
        const action=launch?'begin':r.sync?'together':grab?'catch':assist();
        const label=txt(action);
        const lit=ready&&(grab||r.sync);
        button.querySelector('span').textContent=label;
        button.setAttribute('aria-label',txt(target(j))+' · '+label+' ('+(j?'L':'A')+')');
        button.classList.toggle('turn',grab||r.sync||r.slack&&!r.held||launch);
        button.classList.toggle('lit',lit);
        button.classList.toggle('perfect',lit&&r.near.centered);
        button.classList.toggle('down',[...inputs.values()].includes(j) || (!grab&&r.held&&r.slack));
        Paint.icon(button.querySelector('canvas'),j,lit?'joy':grab?'fly':'smile');
      })
    }
    const clock=n===trial?seconds(Math.max(0,r.remaining)):seconds(s.elapsed);
    if($('time').textContent!==clock){
      $('time').textContent=clock;
      $('time').parentElement.classList.toggle('danger',n===trial&&r.remaining<6);
    }
  }
  function say(key){
    const el=$('praise');
    praise=key;
    el.textContent=txt(key,{count:r.s.streak});
    el.className=ui.ouch>0?'bad':'';
    void el.offsetWidth;el.classList.add('show');keep=ui.clock+.84;
  }
  function result(e){
    if(!e)return;
    if(e.type==='miss'){
      ui.ouch=.39;ui.flash=0;say(e.reason);pop(200,.4);save();
    }else if(e.type==='grip'){
      stage.event(e,r);
      ui.flash=.43;ui.ouch=0;taught=true;
      pop(e.perfect?800:560,e.perfect?1.5:1.19,.17);
      say(e.bell?n===trial?'extra':'gotBell':e.perfect?'perfect':r.s.streak>=2?'chain':'nice');
      save();
    }
    if(r.end){
      finished=.63;clearInputs();
      if(r.end==='win'){
        const rec=records()[n];
        best=!rec||r.s.elapsed<rec.time;
        records()[n]={stars:Math.max(rec?.stars??0,stars()),time:best?r.s.elapsed:rec.time};
      }else pop(180,.28,.28);
      save()
    }
    refresh();
  }
  function clearInputs(){
    inputs.clear();pads.forEach(b=>b.classList.remove('down'));
    if(r&&!r.end){
      r.buffer=-1;r.pressTime=-10;
      if(duo||r.canBrace)r.hold(false);
    }
    lastStamp='';
  }
  function press(id,which){
    if(panel||r.end||inputs.has(id)||document.hidden)return;
    unlock();schedule();
    inputs.set(id,which);
    pads[which].classList.add('down');
    if(launch){launch=false;last=0;refresh();schedule();return}
    if(which===r.anchor){
      if(r.slack||r.sync){
        r.hold(duo||!r.held);pop(r.held?346:260,1.3);
        result(r.check())
      }else if(r.canBrace&&r.reserve>0){
        r.hold(true);
      }else if(!ui.flash)say('partner');
    }else result(r.press());
    refresh();
  }
  function release(id,cancel=false){
    let index=inputs.get(id);
    if(index===undefined)return;
    inputs.delete(id);
    if(![...inputs.values()].includes(index)){
      pads[index].classList.remove('down');
      if(index===r.anchor&&(duo||cancel||r.canBrace)&&!r.end)r.hold(false);
    }
    lastStamp='';refresh();schedule()
  }
  function bindPad(el,which){
    el.addEventListener('pointerdown',ev=>{
      if(ev.button!==0||panel||r.end)return;
      const idx=which();
      if(idx==null)return;
      ev.preventDefault();
      try{el.setPointerCapture(ev.pointerId)}catch{}
      press(ev.pointerId,idx)
    });
    el.addEventListener('contextmenu',ev=>ev.preventDefault());
    el.addEventListener('click',ev=>{
      const idx=which();if(ev.detail!==0||idx==null||ev.pointerType)return;
      press('click',idx);release('click')
    });
  }
  for(let j=0;j<2;j++)bindPad(pads[j],()=>j);
  bindPad(field,()=>duo?null:1-r.anchor);
  for(const type of ['pointerup','pointercancel','lostpointercapture'])
    window.addEventListener(type,e=>release(e.pointerId,type!=='pointerup'));
  function schedule(){
    if(!raf&&!document.hidden&&!panel)raf=requestAnimationFrame(frame)
  }
  // The first grip waits for the player. No physics advances while it is held.
  const tutorialHold=()=>n===0&&!r.s.step&&!taught&&!records()[0]&&r.near&&r.near.d<12;
  stage.reduced.addEventListener?.('change',schedule);
  function frame(now){
    raf=0;
    if(document.hidden||panel)return;
    const dt=last?Math.min(.09,Math.max(0,now-last)/1000):0;
    last=now;
    ui.clock+=dt;ui.ouch=Math.max(0,ui.ouch-dt);ui.flash=Math.max(0,ui.flash-dt);
    if(praise&&ui.clock>keep){praise='';$('praise').textContent=''}
    if(finished){
      finished-=dt;
      if(finished<=0){finished=0;show('result');return}
    }else if(!launch&&!r.end){
      acc+=dt;
      while(acc>=1/120){
        acc-=1/120;
        // Hold the first bright grip until the player tries it.
        if(tutorialHold())continue;
        const e=r.tick(1/120);
        if(e)result(e);
        if(r.end)break;
      }
    }
    refresh();stage.draw(r,ui,dt);
    if(stage.reduced.matches&&(launch||tutorialHold())&&!finished&&!praise&&!ui.ouch&&!ui.flash){
      last=0;
      return;
    }
    schedule()
  }
  function closeSheet(){
    $('veil').hidden=true;
    $('game').inert=false;document.querySelector('header').inert=false;
    if(priorFocus?.isConnected)priorFocus.focus({preventScroll:true});
    priorFocus=null;
  }
  function resume(){
    if(!panel||r.end)return;
    panel='';closeSheet();last=0;lastHint=lastStamp='';refresh();schedule();
  }
  function show(name){
    if(!panel)priorFocus=document.activeElement;
    panel=name;clearInputs();save('passive');
    $('game').inert=true;document.querySelector('header').inert=true;$('veil').hidden=false;
    fillSheet();$('sheet').focus({preventScroll:true});$('sheet').scrollTop=0;
  }
  function medals(num){
    const el=document.createElement('div');el.className='medals';el.setAttribute('role','img');el.setAttribute('aria-label',txt('stars',{num}));
    for(let i=1;i<=3;i++)el.insertAdjacentHTML('beforeend',svg('star'));
    [...el.children].forEach((s,i)=>s.classList.toggle('won',i<num));return el;
  }
  function portrait(i,mood){
    let image=document.createElement('canvas');image.width=image.height=180;Paint.icon(image,i,mood);return image;
  }
  function fillSheet(){
    const content=$('content'),actions=$('actions');
    content.replaceChildren();actions.replaceChildren();
    $('dismiss').hidden=!!r.end&&panel==='result';
    const heading=$('heading');
    heading.textContent=txt(panel==='result'?r.end:panel);
    function line(str,tag='p'){
      let el=document.createElement(tag);el.textContent=str;content.append(el);return el;
    }
    function add(label,fn,parent=actions){
      let btn=document.createElement('button');btn.textContent=label;btn.addEventListener('click',fn);parent.append(btn);return btn;
    }
    function pair(mood){
      const row=line('','div');row.className='results';row.append(portrait(0,mood),portrait(1,mood))
    }
    const retry=()=>init(n),routes=()=>show('routes');
    if(panel==='routes'){
      const grid=line('','div');grid.id='routes';
      records().forEach((rec,i)=>{
        let b=add(i===trial?title(i):stamp(i),()=>init(i,i!==n),grid);
        b.append(medals(rec?.stars??0));b.title=title(i)+(rec?' · '+seconds(rec.time):'');
        b.setAttribute('aria-label',stamp(i)+' · '+b.title+' · '+txt('stars',{num:rec?.stars??0}));
        if(i===n)b.className='select';
      });
      let total=records().reduce((v,rec)=>v+(rec?.stars||0),0);
      line(txt(mode())+' · '+txt('stars',{num:total})+' / '+(courses.length*3),'small');
      if(!r.end)add(txt('resume'),resume);
      else add(txt('retry'),retry);
    }else if(panel==='guide'){
      [txt('guide1'),txt(duo?'guide2':'guideSolo'),txt('guide3')].forEach((str,i)=>{
        const el=line(str);el.className='tip';el.prepend(portrait(i,'fly'));
      });
      line(txt('braceGuide'));line(txt('rules'),'small');
      add(txt('routes'),routes);add(txt('resume'),resume)
    }else if(panel==='pause'){
      pair('blink');
      line(title(n)+' · '+r.s.step+' / '+r.course.length);
      if(records()[n])line(txt('record',{time:seconds(records()[n].time)}),'small');
      add(txt('routes'),routes);add(txt('retry'),retry);add(txt('resume'),resume)
    }else{
      const won=r.end==='win';
      pair(won?'joy':'oops');
      if(won)content.append(medals(stars()));
      line(title(n)+' · '+(won?seconds(r.s.elapsed):r.s.step+' / '+r.course.length));
      if(won&&n===trial-1&&records().slice(0,trial).every(Boolean))heading.textContent=txt('all');
      if(won)line(txt('stats',{count:r.s.perfect,max:r.course.length,chain:r.s.best})+(needed(n)?' · '+txt('bells',{count:r.s.bells,max:needed(n)}):''),'small');
      line(txt(won?stars()===3?best?'newBest':'record':'rules':'trialTip',{time:seconds(records()[n]?.time||0)}),'small');
      add(txt('routes'),routes);
      if(won&&n<trial){add(txt('retry'),retry);add(n===trial-1?title(trial):txt('next'),()=>init(n+1,true))}
      else add(txt('retry'),retry);
    }
    if(feed||memory)line(feed?.saveNote||txt('session'),'small');
    $('audio').innerHTML=svg(data.mute?'mute':'sound');
    $('audio').append(txt(data.mute?'muted':'sound'))
  }
  $('audio').onclick=()=>{data.mute=!data.mute;unlock();pop(450);save('mute');fillSheet()};
  $('dismiss').onclick=()=>r.end?show('result'):resume();
  $('info').onclick=()=>show(r.end?'result':'guide');
  $('choose').onclick=()=>show('routes');
  $('pause').onclick=()=>show(r.end?'result':'pause');
  $('restart').onclick=()=>init(n);
  function switchMode(value){
    if(duo===value||r.end)return;
    save();duo=value;init(n,true);say(mode())
  }
  $('solo').onclick=()=>switchMode(false);
  $('duo').onclick=()=>switchMode(true);
  window.addEventListener('keydown',ev=>{
    if(ev.altKey||ev.ctrlKey||ev.metaKey||ev.isComposing)return;
    const key=ev.code;
    if(panel){
      if((key==='Escape'||key==='KeyP')&&!ev.repeat){if(r.end&&panel==='routes')show('result');else resume()}
      if(key==='KeyR'&&!ev.repeat)init(n);
      if((key==='Space'||key==='Enter')&&ev.target===$('sheet')&&!ev.repeat){
        ev.preventDefault();$('actions').lastElementChild?.click();
      }
      return;
    }
    if(key==='Space'&&(duo||ev.target.closest?.('a,button')))return;
    if(!['KeyR','KeyP','Escape','KeyA','KeyL','Space'].includes(key))return;
    ev.preventDefault();
    if(ev.repeat)return;
    if(key==='KeyR')init(n);
    else if(!r.end){
      if(key==='KeyP'||key==='Escape')show('pause');
      else if(key!=='Space'||!duo)press(key,key==='Space'?1-r.anchor:+(key==='KeyL'));
    }
  });
  window.addEventListener('keyup',ev=>release(ev.code));
  function hide(){
    if(!panel&&!r.end&&!launch)show('pause');
    clearInputs();save('passive');last=0;
    cancelAnimationFrame(raf);raf=0;
  }
  document.addEventListener('visibilitychange',()=>document.hidden?hide():schedule());
  window.addEventListener('blur',hide);
  window.addEventListener('focus',schedule);
  document.addEventListener('freeze',hide);
  document.addEventListener('resume',schedule);
  window.addEventListener('pagehide',hide);
  window.addEventListener('pageshow',schedule);
  window.addEventListener('boopland:languagechange',()=>{
    header();refresh();if(panel)fillSheet();if(praise)$('praise').textContent=txt(praise,{count:r.s.streak})
  });
  const resize=()=>{stage.resize();stage.draw(r,ui,0)};
  new ResizeObserver(resize).observe(field);
  window.addEventListener('resize',resize);
  init(n,true);
})();
