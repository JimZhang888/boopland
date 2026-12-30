(() => {
  'use strict';
  const $=id=>document.getElementById(id), canvas=$('lake'), dialog=document.querySelector('dialog');
  const {t}=BooplandI18n, {levels,free,stones}=Skim, {view}=Lake;
  const icons={
    back:'M11 5 4 12l7 7M5 12q8-.6 16 0',
    help:'M21.5 12A9.5 9.5 0 1 1 2.5 12a9.5 9.5 0 1 1 19 0M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2M12 17h.01',
    pause:'M8 5 7.8 19h1.7L10 5ZM15 5l-.3 14h1.7L17 5Z',
    retry:'M4 10a8 8 0 1 1 .8 7M4 4v6l6-.4',
    grid:'M3 3.5l7-.3-.3 7H3ZM14 3h7l-.2 7-7 .1ZM3 14h7l-.3 6.8L3 21ZM14 14l7-.3-.2 7-7 .2Z',
    cup:'M6 4h12q0 12-6 12T6 4ZM6 6H2q0 6 5 6M18 6h4q0 6-5 6M12 16v4M8 21h8',
    lock:'M5 10h14l-.3 11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 15v2',
    close:'M5 5l14 14M19 5 5 19'
  };
  function icon(id){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[id]+'"/></svg>'}
  document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
  const key='boopland:skipping-stones:v1';
  const int=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max?n:0;
  function read(){
    let o;
    try{o=JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key))}catch{}
    if(!o||o.v!==1)o={};
    const badges=[];
    for(let i=0;i<24;i++){
      const b=Array.isArray(o.badges)&&int(o.badges[i],2);
      if(b)badges[i]=b;
    }
    const best=free.map((_,i)=>({n:int(o.best?.[i]?.n,14),d:int(o.best?.[i]?.d,4000)}));
    const id=int(o.stone,2);
    return {v:1,badges,best,stone:badges.filter(Boolean).length>=stones[id].unlock?id:0,
      level:int(o.level,Math.min(23,badges.length)),site:[-1,0,1,2].includes(o.site)?o.site:-1};
  }
  const save=read();
  if (window.BooplandFeed) save.level = window.BooplandFeed.pick(levels.length);
  const earned = () => save.badges.filter(Boolean).length;
  function write(){
    const other=read();
    other.badges.forEach((b,i)=>save.badges[i]=Math.max(save.badges[i]||0,b));
    other.best.forEach((b,i)=>{
      save.best[i].d=Math.max(b.d,save.best[i].d);
      save.best[i].n=Math.max(b.n,save.best[i].n);
    });
    try{(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(key,JSON.stringify(save))}catch{}
  }
  let level, state, panel='', tip='', artReady=false, tick=0, raf=0, last=0;
  const playingFree=()=>save.site>=0;
  const unlocked=i=>earned()>=stones[i].unlock;
  const meters=d=>(Math.floor(d*10)/10).toFixed(1)+' m';
  const counts=(n,d)=>(n===1?t('once'):t('skips',{n}))+'  ·  '+meters(d);
  function reset(keep=false){
    const ghost=keep&&state.mode==='done'?state.pts:null;
    level=playingFree()?free[save.site]:levels[save.level];
    state={mode:'idle',t:0,stone:save.stone,count:0,ghost};
    tip='';tick=0;
    Lake.resize(level);hud();redraw();
  }
  function switchTo(i,site=-1){
    if((!window.BooplandFeed && i>save.badges.length)||i>=levels.length)return;
    save.level=i;save.site=site;
    write();close();reset();
  }
  function goal(){
    if(playingFree()){
      const b=save.best[save.site];
      return t('best')+'  '+counts(b.n,b.d/100);
    }
    return [level.n?t('skips',{n:level.n}):'',level.m?level.m+' m':'',
      level.targets.length?(level.targets.length>1&&level.targets.some(g=>g.end)?t('ring')+' + '+t('sink'):(level.targets.some(g=>g.end)?t('sink'):t('ring'))+
        (level.targets.length>1?' ×'+level.targets.length:'')):''].filter(Boolean).join('  ·  ');
  }
  function tipText(){
    if(tip)return tip();
    if(save.level===0||playingFree())return t('sweep');
    if(level.targets.some(g=>g.end))return t('last');
    if(level.n>=8)return t('bow');
    if(level.targets.length)return t('aim');
    if(level.flow)return t(Math.abs(level.flow)>1.2?'reverse':'flow');
    return t(level.m?'farther':'bow');
  }
  function feedback(){
    const {mode,g,score}=state;
    const title=$('headline'), sub=$('hint');
    $('stage').dataset.phase=mode;
    title.dataset.tone='';
    if(mode==='idle'||(mode==='aim'&&!g.valid)){
      title.textContent=t(view.side?'right':'up');
      sub.textContent=mode==='aim'?t('cancel'):tipText();
    }else if(mode==='aim'||mode==='flight'){
      const sign=g.angle>0?'+':'';
      title.textContent=t('power')+' '+Math.round(g.power*100)+'%  ·  '+t('angle')+' '+sign+Math.round(g.angle)+'°';
      sub.textContent=t('spin')+' '+(g.spin>0?'+':'')+Math.round(g.spin*100)+'%  ·  '+
        (state.pts.some(p=>p.flip)?'S'+g.flip+(g.counter>0?' ↷ ':' ↶ ')+Math.round(g.counter*100)+'%':
          mode==='aim'?t('cancel'):level.flow?t(Math.abs(level.flow)>1.2?'reverse':'flow'):t('lake'+level.site));
    }else{
      const {win,gold,marks,n,range}=score;
      title.dataset.tone=win?'ok':'fail';
      const name=playingFree()?(state.record?'record':'free'):
        !win?'miss':save.level===23?'complete':gold?'perfect':'won';
      title.textContent=(gold&&!playingFree()?'★ ':'')+t(name);
      let message=counts(n,range);
      if(marks.length&&win){
        const worst=Math.max(...marks.map(m=>m.d));
        message=t('offset')+'  '+(marks.length>1?'≤ ':'')+(Math.ceil(worst*100)/100).toFixed(2)+' m';
      }
      if(state.unlock)message=t('got',{s:t(state.unlock)});
      if(!win){
        const bad=marks.findIndex(m=>!m.hit), target=level.targets[bad];
        message=target?(target.end?t(range>target.y+target.r?'over':'last'):
          t(target.y>range+target.r?'farther':'aim')):t(n<level.n&&state.g.power>.72?'bow':'farther');
      }
      sub.textContent=message;
    }
  }
  function live(){
    const {mode,score,pts,t:clock}=state;
    let value='';
    if(mode==='aim'&&score)value=counts(score.n,score.range)+(score.win&&!playingFree()?(score.gold?'  ★':'  ✓'):'');
    if(mode==='flight'||mode==='done'){
      const p=Skim.sample(pts,clock);
      state.count=Math.min(score.n,p.index);
      value=counts(state.count,p.y);
    }
    if(mode==='idle'&&level.flow)value=t(Math.abs(level.flow)>1.2?'reverse':'flow');
    if($('live').textContent!==value)$('live').textContent=value;
  }
  function hud(){
    const freeNow=playingFree();
    $('levels').querySelector('strong').textContent=freeNow?'∞':String(save.level+1).padStart(2,'0');
    $('levels').querySelector('span').textContent=t('lake'+level.site);
    $('levels').title=t('levels')+' · '+t('lake'+level.site);
    $('goal').textContent=goal();
    const label=t(freeNow?'levels':'free');
    $('mode').innerHTML=icon(freeNow?'grid':'cup')+'<span>'+label+'</span>';
    $('mode').title=label;$('mode').setAttribute('aria-label',label);
    $('tray').replaceChildren();
    stones.forEach((s,i)=>{
      const b=document.createElement('button'), lock=!unlocked(i);
      b.className=lock?'locked':'';
      b.setAttribute('aria-pressed',save.stone===i);
      b.title=t(s.id)+' · '+(lock?t('lock',{n:s.unlock}):t('type'+i));
      b.setAttribute('aria-label',b.title);
      b.innerHTML='<img src="assets/'+s.id+'.webp" alt=""><span>'+t(s.id)+'</span>'+(lock?icon('lock'):'');
      b.disabled=['flight','aim'].includes(state.mode);
      b.onclick=()=>{
        if(state.mode!=='idle'&&state.mode!=='done')return;
        if(lock&&state.mode==='done'){open('help');return}
        if(!lock){save.stone=i;write();reset(true)}
        tip=()=>t(s.id)+' · '+(lock?t('lock',{n:s.unlock}):t('type'+i));
        feedback();
      };
      $('tray').append(b);
    });
    $('next').hidden=state.mode!=='done'||!state.score.win||freeNow;
    $('next').textContent=t(save.level===23?'free':'next');
    $('retry').className=state.mode==='done'&&$('next').hidden?'primary':'';
    canvas.setAttribute('aria-label',t('lake'+level.site)+' · '+goal()+' · '+t(view.side?'right':'up'));
    feedback();live();
  }
  function finish(){
    const r=state.score;state.mode='done';
    if(playingFree()){
      const b=save.best[save.site],d=Math.floor(r.range*100);
      state.record=r.n>b.n||d>b.d;b.n=Math.max(r.n,b.n);b.d=Math.max(d,b.d);
    }else if(r.win){
      const n=earned();
      save.badges[save.level]=Math.max(save.badges[save.level]||0,r.gold?2:1);
      if(earned()>n)state.unlock=stones.find(s=>s.unlock===n+1)?.id;
    }
    write();hud();
  }
  function redraw(){
    if(artReady)Lake.scene(state,tick);
    if(!raf&&!panel&&!document.hidden&&artReady)raf=requestAnimationFrame(frame);
  }
  function frame(now){
    raf=0;
    if(panel||document.hidden)return;
    const moving=state.mode==='flight';
    if(!moving&&view.still)return;
    if(!moving&&now-last<41){raf=requestAnimationFrame(frame);return}
    const dt=last?Math.max(0,(now-last)/1000):0;
    last=now;tick+=dt;
    if(moving){
      state.t+=dt*1.18;
      live();
      if(state.t>=state.pts.at(-1).time+.64)finish();
    }
    redraw();
  }
  function point(e){
    const box=canvas.getBoundingClientRect();
    return [e.clientX-box.left,e.clientY-box.top];
  }
  function start(e){
    if(!artReady||panel||e.button!==0||!e.isPrimary||!['done','idle'].includes(state.mode))return;
    if(state.mode==='done')reset(true);
    canvas.setPointerCapture(e.pointerId);
    state.drag={id:e.pointerId,raw:[point(e)],path:[{x:0,y:0}]};
    state.mode='aim';state.g=Skim.gesture(state.drag.path);hud();redraw();
  }
  function drag(e){
    if(state.drag?.id!==e.pointerId)return;
    const {raw,path}=state.drag;
    const p=point(e), dx=(p[0]-raw[0][0])/view.swipe,dy=(p[1]-raw[0][1])/view.swipe;
    if(raw.length>1500){raw.splice(1,1);path.splice(1,1)}
    raw.push(p);path.push(view.side?{x:dy,y:dx}:{x:dx,y:-dy});
    const g=state.g=Skim.gesture(path);
    state.pts=g.valid?Skim.simulate(g,save.stone,level.flow):null;
    state.score=g.valid?Skim.judge(state.pts,level):null;
    feedback();live();redraw();
  }
  function release(e){
    if(state.drag?.id!==e.pointerId)return;
    drag(e);state.drag=null;
    if(!state.g.valid){reset();return}
    state.mode='flight';state.t=0;last=performance.now();hud();redraw();
  }
  function cancel(e){
    if(state.mode==='aim'&&(!e||state.drag.id===e.pointerId))reset();
  }
  // Consume a swipe here so a synthetic scroll fling cannot eat the following tap.
  canvas.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
  canvas.addEventListener('pointerdown',start);
  canvas.addEventListener('pointermove',drag);
  canvas.addEventListener('pointerup',release);
  canvas.addEventListener('lostpointercapture',cancel);
  canvas.addEventListener('pointercancel',cancel);
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  function open(type){
    cancel();panel=type;
    const body=dialog.querySelector('article'), buttons=$('options');
    body.replaceChildren();buttons.replaceChildren();
    $('heading').textContent=t(type);
    function action(name,fn,primary=false){
      const b=document.createElement('button');b.textContent=t(name);b.onclick=fn;
      if(primary)b.className='primary';buttons.append(b);
    }
    if(type==='levels'){
      $('heading').textContent+=' · '+earned()+'/24';
      for(let j=0;j<3;j++){
        const h=document.createElement('h3');h.innerHTML='<img alt="" src="assets/'+['lotus','leaf','boat'][j]+'.webp"> '+t('lake'+j);
        body.append(h);
        const row=document.createElement('div');row.className='row';
        for(let i=j*8;i<j*8+8;i++){
          const b=document.createElement('button');b.disabled=!window.BooplandFeed && i>save.badges.length;
          b.setAttribute('aria-current',!playingFree()&&save.level===i);
          b.innerHTML=b.disabled?icon('lock'):String(i+1)+(save.badges[i]?'<small>'+(save.badges[i]===2?'★':'✓')+'</small>':'');
          b.setAttribute('aria-label',t('lake'+j)+' '+(i+1));
          b.onclick=()=>switchTo(i);row.append(b);
        }
        body.append(row);
      }
      action('free',()=>open('free'));
    }else if(type==='free'){
      free.forEach((f,i)=>{
        const b=document.createElement('button');b.className='stone';b.style.cssText='width:100%;margin:6px 0;flex-wrap:wrap';
        const best=save.best[i];
        b.innerHTML='<img alt="" src="assets/'+['lotus','leaf','boat'][i]+'.webp"><b>'+t('lake'+i)+'</b>'+counts(best.n,best.d/100);
        b.onclick=()=>switchTo(save.level,i);body.append(b);
      });
      action('levels',()=>open('levels'));
    }else if(type==='help'){
      body.innerHTML='<img src="cover-play.webp" class="cover" alt="">';
      for(let i=1;i<5;i++){
        const p=document.createElement('p');p.textContent=t('how'+i);body.append(p);
      }
      stones.forEach((s,i)=>{
        const el=document.createElement('div');el.className='stone';
        el.innerHTML='<img alt="" src="assets/'+s.id+'.webp"><b>'+t(s.id)+'</b>'+t('type'+i)+(unlocked(i)?'':' · '+t('lock',{n:s.unlock}));
        body.append(el);
      });
      action('resume',close,true);
    }else{
      body.innerHTML='<img class="pose" alt="" src="assets/hold.webp">'+t('lake'+level.site)+' · '+goal();
      action('retry',()=>{close();reset(true)});action('levels',()=>open('levels'));action('resume',close,true);
    }
    if(!dialog.open)dialog.showModal();
    body.scrollTop=0;
  }
  function close(){
    panel='';dialog.close();last=0;redraw();
  }
  dialog.oncancel=e=>{e.preventDefault();close()};
  $('close').onclick=close;
  $('pause').onclick=()=>open('pause');$('help').onclick=()=>open('help');
  $('levels').onclick=()=>open(playingFree()?'free':'levels');
  $('mode').onclick=()=>open(playingFree()?'levels':'free');
  $('retry').onclick=()=>reset(true);
  $('next').onclick=()=>switchTo(Math.min(23,save.level+1),save.level===23?2:-1);
  function sleep(){
    last=0;cancel();
    if(!panel&&state.mode==='flight')open('pause');
  }
  document.addEventListener('visibilitychange',()=>document.hidden?sleep():redraw());
  window.addEventListener('pagehide',sleep);
  window.addEventListener('pageshow',()=>{last=0;redraw()});
  window.addEventListener('blur',sleep);
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!panel){e.preventDefault();if(state.mode==='aim')reset();else open('pause')}
  });
  window.addEventListener('boopland:languagechange',()=>{hud();if(panel)open(panel);redraw()});
  reset();
  new ResizeObserver(()=>{
    // Text may reflow as aim telemetry replaces a localized hint.
    // Only an actual change of axis or viewport cancels an in-progress throw.
    if(state.mode==='aim'&&(view.side!==(canvas.clientWidth>canvas.clientHeight*1.08)||
      Math.abs(canvas.clientWidth-view.w)>1))cancel();
    Lake.resize(level);hud();redraw();
  }).observe(canvas);
  const prepared=Lake.ready.then(()=>{artReady=true;redraw()});
  window.BooplandLoader?.waitFor(prepared);
})();