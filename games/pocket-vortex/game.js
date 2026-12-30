(() => {
  'use strict';
  // A missing startup dependency is handled by the shared retry screen.
  if(typeof StreetArt==='undefined'||!StreetArt||!window.BooplandI18n)return;
  const $=s=>document.querySelector(s), t=(k,v)=>BooplandI18n.t('vortex.'+k,v);
  const street=$('#street'), art=StreetArt, keys=new Set(), storeKey='boopland.pocket-vortex.1';
  const num=(v,max=1e8)=>Number.isFinite(v)&&v>=0&&v<=max;
  const index=(n,max)=>num(n,max)&&Number.isInteger(n);
  const txt=(sel,s)=>{const e=$(sel);if(e.textContent!==String(s))e.textContent=s};
  const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  const precise=s=>time(s)+'.'+Math.floor(s*10)%10;
  const key=(id,timed)=>id+(timed?'T':'R');
  const read=(name,session=false)=>{try{return JSON.parse((session?sessionStorage:(window.BooplandStorage??localStorage)).getItem(name))}catch{return null}};
  function save(name,data,session=false) {
    try {const storage=session?sessionStorage:(window.BooplandStorage??localStorage);
      if(data)storage.setItem(name,JSON.stringify(data));else storage.removeItem(name);
    }catch{/* Private mode and storage quota do not affect this run. */}
  }
  function bests(){
    const source=read(storeKey)?.scores,scores={};
    for(let id=0;id<3;id++)for(const mode of [true,false]){
      const k=key(id,mode),b=source?.[k];
      if(index(b?.score,1e8)&&index(b.streak,500)&&num(b.age))scores[k]=b;
    }
    return scores;
  }
  const prefs=read(storeKey),scores=bests();
  let g,state,dialog,pointer,goal,record,finishTime=0,previous=0,raf=0,miniTime=0,dirty=true;
  function savePrefs(){
    for(const [id,other] of Object.entries(bests())){
      const own=scores[id];
      scores[id]=!own?other:{score:Math.max(own.score,other.score),age:Math.min(own.age,other.age),
        swept:own.swept||other.swept===true,streak:Math.max(own.streak,other.streak)};
    }
    save(storeKey,{id:g.id,timed:g.timed,scores});
  }
  function checkpoint(){
    if(state!=='play')return;
    const {id,timed,x,y,level,portion,age,score,chain,chainTime,streak,boost}=g;
    save(storeKey,{id,timed,x,y,level,portion,age,score,chain,chainTime,streak,boost,
      anchor:g.anchor,cool:g.cool,zones:g.zones,objects:g.objects.map(o=>o.gone?null:o.v?[o.x,o.v]:1)},true);
  }
  function resumeSaved(){
    const d=read(storeKey,true);
    if(!index(d?.id,2)||typeof d.timed!=='boolean')return;
    const m=City.fresh(d.id,d.timed);
    if(!(num(d.age)&&(!m.timed||d.age<m.map.limit)&&Number.isFinite(d.x)&&Number.isFinite(d.y)&&
      d.x>=m.left&&d.x<=m.right&&d.y>=m.top&&d.y<=m.bottom&&index(d.level,6)&&
      num(d.portion,.999999)&&(!d.portion||d.level<6)&&index(d.score,1e8)&&index(d.chain,500)&&
      index(d.streak,500)&&num(d.chainTime,1.65)&&num(d.boost,4)&&Array.isArray(d.objects)&&d.objects.length===m.objects.length))return;
    for(const [j,o] of m.objects.entries()){
      const val=d.objects[j];
      if(val===null){
        if(o.level>d.level)return;
        o.gone=true;m.count++;if(o.i===15)m.clocks++;
      } else if(o.v){
        if(!Array.isArray(val)||!Number.isFinite(val[0])||val[0]<m.left||val[0]>m.right||Math.abs(val[1])!==Math.abs(o.v)||!Number.isFinite(val[1]))return;
        [o.x,o.v]=val;o.flip=o.v>0;
      } else if(val!==1)return;
    }
    if(m.count===m.objects.length||m.timed&&m.clocks===m.map.towers.length||d.streak>m.count||d.chain>d.streak||
      !m.objects.some(o=>!o.gone&&o.level<=d.level))return;
    for(const prop of ['x','y','age','score','level','portion','chain','streak','chainTime','boost'])m[prop]=d[prop];
    if(m.timed&&Array.isArray(d.zones)&&d.zones.length===4&&
       d.zones.every(n=>index(n,City.zoneGoal[d.id]))&&d.zones.reduce((a,b)=>a+b,0)<=m.count)m.zones=d.zones;
    if(num(d.cool,5))m.cool=d.cool;
    if(!m.cool&&num(d.anchor?.left,6)&&d.anchor.left>0&&
        Number.isFinite(d.anchor.x)&&d.anchor.x>=m.left&&d.anchor.x<=m.right&&
        Number.isFinite(d.anchor.y)&&d.anchor.y>=m.top&&d.anchor.y<=m.bottom){
      m.anchor={x:d.anchor.x,y:d.anchor.y,left:d.anchor.left};
    }
    const r=City.radii;m.r=r[m.level]+(m.level<6?(r[m.level+1]-r[m.level])*m.portion:0);
    return m;
  }
  function icon(i) {
    const e=document.createElement('span');e.className='sprite';e.setAttribute('aria-hidden','true');
    e.style.backgroundPosition=(i%4*100/3)+'% '+(Math.floor(i/4)*100/3)+'%';return e;
  }
  // Gold stars are independent personal milestones, kept across successful runs.
  function milestones(id,timed,b) {
    const score=(timed?[18000,25000,32000]:[24000,39000,60000])[id];
    const extra=(timed?[24,27,29]:[65,100,145])[id];
    const goals=[
      [t('score')+' ≥ '+score, b?.score>=score],
      [timed?'≤ '+time(extra):t('combo',{n:extra}), timed?b?.age<=extra:b?.streak>=extra]
    ];
    if(timed)goals.push([t('zones',{n:City.zoneGoal[id]}),b?.swept===true]);
    return goals;
  }
  function star(parent,earned){
    const e=el(parent,'span',earned?'mark':'mark pending');
    e.append(icon(3));e.setAttribute('aria-label',t(earned?'earned':'pending'));e.setAttribute('role','img');
    return e;
  }
  function goalText(){
    return g.timed?t('towers',{n:g.clocks,m:g.map.towers.length}):t('all',{n:g.count,m:g.objects.length});
  }
  function hud(){
    const ring=$('#portal');
    ring.hidden=state!=='play';ring.disabled=!!(dialog||g.cool);
    ring.setAttribute('aria-pressed',String(!!g.anchor));
    const seconds=Math.ceil(g.anchor?.left||g.cool);
    txt('#portal',t(g.anchor?'recall':'anchor')+(seconds?' '+seconds:''));
    txt('#score',g.score);
    txt('#timer',time(g.timed?Math.max(0,Math.ceil(g.map.limit-g.age)):g.age));
    $('#timer').classList.toggle('low',g.timed&&g.map.limit-g.age<=10);
    txt('#target',goalText());
    $('#meter div').style.width=(g.level===6?100:g.portion*100)+'%';
    if(!dirty)return;
    dirty=false;
    $('#ready').hidden=state!=='ready';
    $('#ready').inert=!!dialog;
    txt('#cue span',t('hint')+(g.timed?' · '+t('zones',{n:City.zoneGoal[g.id]}):''));
    $('#growth').hidden=state==='ready';
    $('#timerIcon').setAttribute('href',g.timed?'#timeIcon':'#leafIcon');
    $('#timed').setAttribute('aria-pressed',String(g.timed));
    $('#relax').setAttribute('aria-pressed',String(!g.timed));
    $('#pause').disabled=state!=='play'||!!dialog;
    $('#maps').disabled=$('#help').disabled=!!dialog||state==='ending';
    txt('#area',t('map'+g.id));
    $('#level').replaceChildren(icon(City.icons[g.level]),t('lv',{n:g.level+1}));
    $('#next').replaceChildren(...(g.level===6?[t('max')]:['→',icon(City.icons[g.level+1])]));
    $('#growth').setAttribute('aria-label',t('lv',{n:g.level+1})+' · '+t('item'+g.level));
    txt('#live',goalText()+' · '+t('lv',{n:g.level+1})+' · '+t('item'+g.level));
    art.mini(g,$('#mini'));
  }
  function cancelInput(){pointer=goal=null;keys.clear()}
  function start(id,timed,restore) {
    cancelInput();
    state=restore?'play':'ready';
    g=restore||City.fresh(id,timed);
    record=false;dialog=null;dirty=true;previous=0;
    $('#shade').hidden=true;street.inert=false;
    if(!restore){save(storeKey,null,true);savePrefs()}
    art.reset(g);hud();art.draw(g,0,t,true);
    if(restore)open('pause');else loop();
  }
  function finish(result){
    state='ending';cancelInput();finishTime=.72;dirty=true;
    g.result=result;
    if(result==='win'){
      if(g.timed)g.score+=Math.max(0,Math.floor((g.map.limit-g.age)*100));
      const k=key(g.id,g.timed),b=scores[k],existing=bests()[k];
      const prev=Math.max(b?.score||0,existing?.score||0);
      record=g.score>prev;
      scores[k]={score:Math.max(prev,g.score),age:Math.min(g.age,b?.age??Infinity,existing?.age??Infinity),
        swept:g.timed&&(g.zones.every(n=>n===City.zoneGoal[g.id])||b?.swept===true||existing?.swept===true),
        streak:Math.max(g.streak,b?.streak||0,existing?.streak||0)};
      savePrefs();
    }
    save(storeKey,null,true);
  }
  function el(parent,tag,klass='',s=''){
    const e=document.createElement(tag);e.className=klass;e.textContent=s;parent.append(e);return e;
  }
  function close(){
    if(state==='done'){open('result');return}
    dialog=null;$('#shade').hidden=true;street.inert=false;
    previous=0;dirty=true;hud();street.focus({preventScroll:true});loop();
  }
  function open(page) {
    if(state==='ending')return;
    const focus=document.activeElement;
    const keep=dialog===page?[...$('#sheet').querySelectorAll('button')].indexOf(focus):-1;
    cancelInput();checkpoint();dialog=page;dirty=true;hud();
    street.inert=true;$('#shade').hidden=false;
    const body=$('#body'),actions=$('#actions');
    body.replaceChildren();actions.replaceChildren();body.className='';
    txt('#heading',t(page==='result'?g.result:page));
    function btn(label,run,primary=false) {
      const e=el(actions,'button',primary?'primary':'',t(label));e.onclick=run;return e;
    }
    function metric(label,value) {el(el(body,'div','metric',t(label)),'b','',value)}
    const k=key(g.id,g.timed),best=scores[k];
    if(page==='help'){
      body.className='rules';
      for(const [i,l] of [[0,'control'],[7,'grow'],[3,'power'],[0,'anchorHelp'],[15,g.timed?'hunt':'clean']]){
        const row=el(body,'div','rule');row.append(icon(i));el(row,'span','',t(l));
      }
      if(g.timed)el(body,'div','note',t('zoneHelp',{n:City.zoneGoal[g.id]}));
      btn('ok',close,true);
    }else if(page==='maps'){
      for(let i=0;i<3;i++){
        const e=el(body,'button','row'),m=City.fresh(i,g.timed),b=scores[key(i,g.timed)];
        e.setAttribute('aria-pressed',String(g.id===i));
        const pic=el(e,'canvas');pic.setAttribute('aria-hidden','true');
        const col=el(e,'div','',t('map'+i)+' · '+(g.timed?time(m.map.limit):m.objects.length));
        if(b) {
          const medals=el(col,'span','medals');
          for(const [,earned] of milestones(i,g.timed,b))star(medals,earned);
        }
        el(col,'small','',b?t('best')+' '+b.score+' · '+precise(b.age):t(!g.timed?'cleanRoute'+i:'route'+i));
        art.mini(m,pic,true);
        e.onclick=()=>{if(g.id===i)close();else if(state==='play')confirmReset(i,g.timed);else start(i,g.timed)};
      }
      btn('back',close,true);
    }else if(page==='pause'){
      el(body,'div','note',t('map'+g.id)+' · '+t(g.timed?'timed':'relax')+' · '+goalText());
      metric('score',g.score);metric('chain',g.streak);
      if(g.timed)el(body,'div','note',t('zones',{n:City.zoneGoal[g.id]})+' · '+g.zones.filter(v=>v===City.zoneGoal[g.id]).length+'/4');
      metric('best',best?.score||'—');
      btn('retry',()=>confirmReset(g.id,g.timed));
      btn('maps',()=>open('maps'));
      btn('resume',close,true);
    }else if(page==='result'){
      body.className='results';
      const win=g.result==='win';
      const line=el(body,'div','result');line.append(icon(win?15:City.icons[g.level]),String(g.score));
      metric('elapsed',precise(g.age));metric('chain',g.streak);
      metric('best',best?.score||'—');metric('fast',best?precise(best.age):'—');
      if(win) {
        const marks=el(body,'div','marks');
        for(const [text,earned] of milestones(g.id,g.timed,best)){
          const cell=el(marks,'span','mark');
          star(cell,earned);cell.append(text);
        }
      }
      el(body,'div','note',win?(record?t('record')+' · ':'')+goalText():goalText()+' · '+t('tip'));
      btn('maps',()=>open('maps'));
      if(!win)btn('relax',()=>start(g.id,false));
      btn('retry',()=>start(g.id,g.timed),!win);
      if(win){
        const next=(g.id+1)%3,button=btn('next',()=>start(next,g.timed),true);
        if(!next)button.textContent='↻ '+t('map0');
      }
    }else if(page==='reset'){
      el(body,'div','note',t('lose'));
      btn('back',()=>open('pause'));
      btn('reset',()=>start(dialogTarget.id,dialogTarget.timed),true);
    }
    const focusTarget=$('#sheet').querySelectorAll('button')[keep]||$('#sheet');
    focusTarget.focus({preventScroll:true});$('#sheet').scrollTop=0;
  }
  let dialogTarget;
  function confirmReset(id,timed){dialogTarget={id,timed};open('reset')}
  function begin() {
    if(state==='ready'){
      state='play';dirty=true;previous=0;hud();loop();
    }
  }
  function markRoad(){
    if(dialog||state!=='play')return;
    const action=City.portal(g);
    if(!action)return;
    if(action==='recall'){cancelInput();art.reset(g);}
    art.announce(action);dirty=true;hud();checkpoint();loop();
  }
  function point(e){
    const box=street.getBoundingClientRect();
    return art.vector(e.clientX-box.left,e.clientY-box.top);
  }
  street.addEventListener('pointerdown',e=>{
    if(dialog||pointer||e.button!==0||!['ready','play'].includes(state))return;
    e.preventDefault();street.setPointerCapture(e.pointerId);street.focus({preventScroll:true});begin();
    const p=point(e);
    goal=art.tapTarget(g,p);
    pointer={id:e.pointerId,e,x:e.clientX,y:e.clientY,start:g.age};
  });
  street.addEventListener('pointermove',e=>{
    if(e.pointerId!==pointer?.id)return;
    pointer.e=e;
    if(Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>5)goal=null;
  });
  street.addEventListener('pointerup',e=>{
    if(e.pointerId!==pointer?.id)return;
    if(g.age-pointer.start>.21)goal=null;
    pointer=null;
  });
  for(const event of ['lostpointercapture','pointercancel'])street.addEventListener(event,e=>{
    if(e.pointerId===pointer?.id)cancelInput();
  });
  street.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'||e.code==='KeyP'){
      if(e.repeat||!g)return;
      if(dialog)close();else if(state==='play')open('pause');return;
    }
    if(dialog||!['ready','play'].includes(state))return;
    if(e.code==='KeyR'&&!e.repeat){markRoad();return;}
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyW','KeyA','KeyS','KeyD'].includes(e.code))return;
    e.preventDefault();begin();goal=null;keys.add(e.code);
  });
  window.addEventListener('keyup',e=>keys.delete(e.code));
  function direction() {
    const key=(a,b)=>Number(keys.has(a)||keys.has(b));
    let x=key('ArrowRight','KeyD')-key('ArrowLeft','KeyA'),y=key('ArrowDown','KeyS')-key('ArrowUp','KeyW'),slow=1;
    if(pointer){
      ({x,y}=point(pointer.e));
      slow=g.r*1.45;
      if(Math.hypot(x,y)<g.r*.24)return [0,0];
    }else if(goal){
      x=goal.x-g.x;y=goal.y-g.y;slow=g.r*.7;
      if(Math.hypot(x,y)<3){goal=null;return [0,0]}
    }
    const dist=Math.max(slow,Math.hypot(x,y));return [x/dist,y/dist];
  }
  function tick(now) {
    raf=0;
    if(dialog||document.hidden)return;
    if(state==='ready'&&previous&&now-previous<33){loop();return}
    const dt=previous?Math.max(0,Math.min(.12,(now-previous)/1000)):0;
    previous=now;
    if(state==='play'){
      const [x,y]=direction(),lvl=g.level;
      let rest=dt;
      while(rest>0){
        const step=Math.min(1/60,rest);
        const result=City.advance(g,x,y,step,o=>{
          art.bite(o);
          if(o.i===3)art.announce('pull');
        });
        rest-=step;
        if(result){finish(result);break}
      }
      if(g.level!==lvl){dirty=true;art.announce(g.level===6&&g.timed?'chase':'up')}
      hud();miniTime-=dt;
      if(miniTime<=0){art.mini(g,$('#mini'));miniTime=.09}
    }else if(state==='ending'){
      finishTime-=dt;
      if(finishTime<=0){state='done';open('result');return}
    }
    art.draw(g,dt,t,state==='ready');
    if(state!=='ready'||!matchMedia('(prefers-reduced-motion: reduce)').matches)loop();
  }
  function loop(){if(!raf&&!document.hidden&&!dialog)raf=requestAnimationFrame(tick)}
  function pauseAway(){
    cancelInput();previous=0;
    if(state==='play'&&!dialog)open('pause');
    if(raf)cancelAnimationFrame(raf);raf=0;
  }
  async function init(){
    await art.ready;
    const m=resumeSaved();
    start(m?.id??(index(prefs?.id,2)?prefs.id:0),m?.timed??(prefs?.timed!==false),m);
    $('#portal').onclick=markRoad;
    $('#pause').onclick=()=>open('pause');
    $('#help').onclick=()=>open('help');
    $('#maps').onclick=()=>open('maps');
    $('#timed').onclick=()=>start(g.id,true);$('#relax').onclick=()=>start(g.id,false);
    window.addEventListener('boopland:languagechange',()=>{dirty=true;hud();if(dialog)open(dialog);art.draw(g,0,t,state==='ready')});
    window.addEventListener('blur',pauseAway);
    window.addEventListener('focus',loop);
    window.addEventListener('pagehide',pauseAway);
    window.addEventListener('pageshow',loop);
    document.addEventListener('visibilitychange',()=>document.hidden?pauseAway():loop());
    document.addEventListener('freeze',pauseAway);
    document.addEventListener('resume',loop);
    new ResizeObserver(()=>{
      cancelInput();art.size();art.draw(g,0,t,state==='ready');art.mini(g,$('#mini'));
      if(dialog==='maps')open('maps');
    }).observe(street);
  }
  const startup=init();
  window.BooplandLoader?.waitFor(startup);
})();
