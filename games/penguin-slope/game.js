(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const {list,free}=Courses, count=list.length;
  const {clamp}=Snow, i18n=BooplandI18n;
  const tr=(key,values)=>i18n.t('slope.'+key,values);
  const canvas=document.querySelector('canvas'),scene=SlopeScene(canvas);
  const key='boopland:penguin-slope:v1';
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const buttons=Array.from(document.querySelectorAll('[data-tool]'));
  let save={},temporary=false;
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    settings:{high:[true,false]},
    merge(next,other,before,slots){
      if(!Array.isArray(other.stages))return;
      const stages=other.stages.slice(0,count+1).map(readStage);
      const best=next.stages.map(stage=>stage.best);
      slots(next.stages,stages,before.stages);
      stages.forEach((stage,i)=>{
        const old=stage.best,here=best[i];
        next.stages[i].best=old&&(!here||old.n<here.n||old.n===here.n&&old.t<here.t)?old:here;
      });
    }
  });
  function storage() {return window.BooplandFeed?.storage??localProgress;}
  try {
    const data=JSON.parse(storage().getItem(key));
    if(data&&typeof data==='object'&&!Array.isArray(data))save=data;
  } catch {temporary=true;}
  const valid=i=>Number.isInteger(i)&&i>=0&&i<=count;
  const validMove=m=>Array.isArray(m)&&m.length===3&&m.every(Number.isInteger)&&
    m[0]>=0&&m[0]<=7&&Math.abs(m[1])<=4&&m[2]%2===1&&m[2]>=3&&m[2]<=(m[0]===5?19:17);
  function readStage(a,i){
    const max=i===count?free.limit:list[i].limit;
    const clean=m=>Array.isArray(m)&&m.length<=max&&m.every(p=>validMove(p)&&(i===count||p[0]<3));
    const best=a?.best;
    return {edits:clean(a?.edits)?a.edits:[],last:clean(a?.last)?a.last:null,
      undo:Array.isArray(a?.undo)&&a.undo.length<=65&&a.undo.every(clean)?a.undo:[],
      best:best&&Number.isInteger(best.n)&&best.n>=0&&best.n<=max&&Number.isFinite(best.t)&&best.t>0?best:null};
  }
  const data={index:valid(save.index)?save.index:0,muted:save.muted===true,high:save.high===true,
    stages:Array.from({length:count+1},(_,i)=>readStage(save.stages?.[i],i))};
  function persist(setting){
    try {storage().setItem(key,JSON.stringify(data),setting);temporary=false;}
    catch {temporary=true;}
  }
  const state={mode:'edit',reduced:media.matches,tool:0,ghost:true,cursor:null,t:0};
  let course,record,undo=[],showGuide=false,failure='',drag=null,lastFrame=0,raf=0;
  let dialog='',toastTimer=0,clock=0,eventIndex=0,audio=null;
  function sound(freq,duration=.09,fall=1.2,level=.045){
    if(data.muted||document.hidden)return;
    try{
      if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const a=audio.createOscillator(),g=audio.createGain(),n=audio.currentTime;
      a.type='sine';a.frequency.setValueAtTime(freq,n);a.frequency.exponentialRampToValueAtTime(freq*fall,n+duration);
      g.gain.setValueAtTime(.0001,n);g.gain.exponentialRampToValueAtTime(level,n+.009);
      g.gain.exponentialRampToValueAtTime(.0001,n+duration);a.connect(g);g.connect(audio.destination);a.start();a.stop(n+duration);
    }catch{}
  }
  function toast(msg='') {
    clearTimeout(toastTimer);$('toast').textContent=msg;
    if(msg)toastTimer=setTimeout(()=>{$('toast').textContent='';},1900);
  }
  const same=(a,b)=>a.length===b.length&&a.every((m,i)=>m.join()===b[i].join());
  const note=()=>window.BooplandFeed?.saveNote||(temporary?tr('temporary'):'');
  function setTool(n){
    if(n<0||n>(course.free?6:2))return;
    state.tool=n;state.cursor=null;
  }
  function plan(edits){
    state.edits=edits;
    state.world=Snow.hill(course,edits);
    state.run=Snow.simulate(state.world);
  }
  function open(i){
    if(!valid(i))return;
    toast();failure='';drag=null;state.pressing=null;state.puff=null;
    data.index=i;course=i===count?free:list[i];record=data.stages[i];
    undo=record.undo;
    state.mode='edit';state.ghost=true;state.t=0;
    state.prev=record.last?Snow.simulate(Snow.hill(course,record.last)):null;
    plan(record.edits);
    showGuide=i<3&&!record.best;
    setTool(showGuide?course.guide[0][0]:0);
    persist();refresh();
  }
  const toolNames=['raise','dig','jump','fish','pond','gate'];
  function hint(){
    const pending=course.guide.find(a=>!state.edits.some(b=>same([a],[b])));
    state.first=showGuide&&data.index<3&&!state.edits.length;
    state.guide=showGuide&&pending&&state.run.result!=='win'&&state.mode==='edit'?pending:null;
  }
  function tip(){
    if(failure)return tr(failure);
    if(state.mode==='paused'||state.mode==='running')return tr('how');
    if(state.mode==='win')return tr(course.free?'built':state.edits.length<=course.guide.length?'medal':'clear');
    if(!course.free&&showGuide&&state.guide){
      if(state.edits.length>=course.limit)return tr('full');
      if(state.first)return tr('lesson'+data.index);
      return tr('circle',{tool:tr(toolNames[state.guide[0]])});
    }
    if(!course.free&&state.edits.length&&state.run.result==='win'&&(data.index<3||showGuide))return tr('ready');
    if(!course.free&&!state.edits.length&&data.index>=3){
      if(course.push)return tr('push');
      if(course.fish.some(f=>f[2]))return tr('air');
      if(course.pools)return tr('wet');
    }
    if(state.edits.length>=course.limit)return tr('full');
    return tr(['bankTip','digTip','jumpTip','fishTip','waterTip','gateTip','windTip'][state.tool]);
  }
  function countUp(){
    const total=state.world.fish.length;
    const got=state.mode==='edit'?0:state.run.times.filter(n=>n<=state.t).length;
    $('tally').textContent=got+'/'+total;
    $('goal').textContent=tr(total?'goal':'race');
  }
  function info() {
    const best=record.best;
    if(note())return note();
    if(course.free)return tr('saved');
    return best?tr(best.n===1?'bestOne':'best',{n:best.n,t:best.t.toFixed(2)}):tr(course.guide.length===1?'parOne':'par',{n:course.guide.length});
  }
  function refresh(){
    const mode=state.mode,editing=mode==='edit',won=mode==='win',running=mode==='running',paused=mode==='paused';
    document.body.dataset.mode=mode;
    document.body.dataset.free=!!course.free;
    $('levels').querySelector('b').textContent=course.free?tr('levels'):String(data.index+1).padStart(2,'0')+' / '+count;
    $('studio').setAttribute('aria-pressed',!!course.free);
    $('sound').setAttribute('aria-pressed',!data.muted);
    $('sound').querySelector('use').setAttribute('href',data.muted?'#off':'#on');
    countUp();
    $('stock').textContent=String(course.limit-state.edits.length);
    $('stock').parentElement.title=tr('left');
    hint();
    $('tip').textContent=tip();$('tip').className=failure?'warn':'';
    $('edit').hidden=!editing;
    buttons.forEach((b,i)=>{
      b.hidden=i>=3&&!course.free;
      b.setAttribute('aria-pressed',i===state.tool);
      b.title=tr(['bankTip','digTip','jumpTip','fishTip','waterTip','gateTip','windTip'][i]);
    });
    $('undo').disabled=!undo.length&&!state.edits.length;
    $('reset').disabled=!state.edits.length;
    $('ghost').disabled=!state.prev;
    $('ghost').setAttribute('aria-pressed',!!state.prev&&state.ghost);
    $('angle').setAttribute('aria-pressed',data.high);
    $('clue').hidden=!!course.free;
    $('clue').setAttribute('aria-pressed',showGuide);
    $('summary').hidden=editing;
    $('summary').firstElementChild.textContent=tr(won?'win':paused?'paused':'moving');
    stats();
    $('editAgain').hidden=editing;
    $('slide').querySelector('span').textContent=tr(running?'pause':paused?'resume':won?course.free?'again':data.index===count-1?'levels':'next':'go');
    $('slide').querySelector('use').setAttribute('href',running?'#pause':'#go');
    $('best').textContent=info();
    for(let b of document.querySelectorAll('button[data-i18n-label],header a'))b.title=b.getAttribute('aria-label');
    scene.resize(data.high);render();
  }
  function stats(){
    const time=Math.min(state.t,state.run.duration);
    const point=state.run.points[Math.min(state.run.points.length-1,Math.floor(time*90))];
    const metric=state.mode==='win'?tr(state.edits.length===1?'usedOne':'used',{n:state.edits.length}):Math.hypot(point.vx,point.vs,point.vy).toFixed(1)+' m/s';
    $('summary').lastElementChild.textContent=time.toFixed(2)+' s  ·  '+metric;
  }
  function render(){ if(!raf&&!document.hidden)raf=requestAnimationFrame(frame); }
  function frame(now){
    raf=0;
    const running=state.mode==='running';
    const step=lastFrame?Math.min(.06,(now-lastFrame)/1000):0;lastFrame=now;
    if(!dialog&&state.mode!=='paused')clock+=step;
    if(running){
      state.t+=step;
      const {events,duration}=state.run;
      while(eventIndex<events.length&&events[eventIndex].t<=state.t){
        const e=events[eventIndex++];
        if(e.type==='fish'){sound(680,.16,1.55);countUp();}
        if(e.type==='land')sound(146,.12,.5);
        if(e.type==='fly')sound(295,.17,1.6,.018);
      }
      if(state.t>duration&&state.t-step<=duration)sound(state.run.result==='win'?505:215,.25,state.run.result==='win'?1.88:.46);
      if(state.t>=duration+.63){finish();return;}
      stats();
    }
    scene.draw(state,clock);
    if(!dialog&&(running||(!state.reduced&&state.mode!=='paused'))){
      if(!running&&!drag) {
        raf=requestAnimationFrame(function throttle(n){
          if(n-lastFrame<42){raf=requestAnimationFrame(throttle);return;}
          frame(n);
        });
      }else render();
    }
  }
  function finish(){
    state.prev=state.run;record.last=record.edits;
    failure='';
    if(state.run.result==='win'){
      state.mode='win';
      const b={n:state.edits.length,t:state.run.duration};
      if(!record.best||b.n<record.best.n||b.n===record.best.n&&b.t<record.best.t)record.best=b;
    }else{
      failure=state.run.result;state.mode='edit';state.t=0;state.ghost=true;
      if(showGuide&&state.guide)setTool(state.guide[0]);
    }
    persist();refresh();
  }
  function adjust(){
    state.mode='edit';state.t=0;failure='';refresh();
  }
  function pause(){
    if(state.mode==='running'){state.mode='paused';refresh();}
  }
  function slide(){
    if(drag||dialog)return;
    if(state.mode==='running'){pause();return;}
    if(state.mode==='win'&&!course.free){
      if(data.index===count-1)menu('levels');else open(data.index+1);
      return;
    }
    if(state.mode!=='paused'){eventIndex=0;state.t=0;toast();state.cursor=null;failure='';}
    state.mode='running';lastFrame=0;sound(285,.12,1.6);refresh();
  }
  function change(edits,add=true){
    if(add&&!same(record.edits,edits)){
      undo.push(record.edits);if(undo.length>65)undo.shift();
    }
    record.edits=edits;
    if(!same(state.edits,edits))plan(edits);
    failure='';toast();hint();
    if(showGuide&&state.guide)setTool(state.guide[0]);
    persist();refresh();
  }
  function undoLast(){
    if(state.mode!=='edit'||drag)return;
    if(!undo.length&&!record.edits.length)return;
    change(undo.pop()??record.edits.slice(0,-1),false);sound(292,.08,.71);
  }
  const at=(edits,a)=>edits.findIndex(m=>m[1]===a.x&&m[2]===a.s);
  function sculpt(tile,from=-1,remove=false){
    const next=record.edits.slice();
    const k=from>=0?next[from][0]:state.tool;
    if(from>=0)next.splice(from,1);
    if(remove)return next;
    let idx=k===5?next.findIndex(m=>m[0]===5):at(next,tile);
    if(idx>=0)next.splice(idx,1);
    if(next.length>=course.limit)return null;
    next.push([k,tile.x,k===5?19:tile.s]);
    return next;
  }
  function tapEdit(tile,index){
    const edit=record.edits[index];
    if(edit&&state.tool===6&&edit[0]===6){
      const next=record.edits.slice();
      next[index]=[7,edit[1],edit[2]];
      return next;
    }
    const remove=edit&&(edit[0]===state.tool||state.tool===6&&edit[0]===7);
    return sculpt(tile,remove?index:-1,!!remove);
  }
  function pos(e){const b=canvas.getBoundingClientRect();return {u:e.clientX-b.left,v:e.clientY-b.top};}
  function target(u,v,tool,grid) {
    const g=state.guide;
    if(g&&g[0]===tool){
      const tile=grid.find(a=>a.x===g[1]&&a.s===g[2]);
      if(tile){
        const dx=(u-tile.u)/scene.cam.scale,dy=(v-tile.v)/scene.cam.scale;
        if(Math.hypot(dx,dy)<.73||state.first&&Math.hypot(dx+.79,dy+.86)<.56)return tile;
      }
    }
    return scene.pick(u,v,tool,grid);
  }
  function cancel(){
    if(!drag)return;
    drag=null;state.pressing=null;plan(record.edits);state.cursor=null;refresh();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||drag||state.mode!=='edit')return;
    e.preventDefault();
    const {u,v}=pos(e),grid=scene.cells(state.world);
    const a=target(u,v,state.tool,grid);
    if(!a)return;
    canvas.setPointerCapture(e.pointerId);
    const idx=at(record.edits,a);
    drag={id:e.pointerId,u,v,from:idx,grid,a,tool:idx<0?state.tool:record.edits[idx][0]};
    state.cursor=a;state.pressing={u,v};render();
  });
  canvas.addEventListener('pointermove',e=>{
    if(state.mode!=='edit'||!e.isPrimary)return;
    const {u,v}=pos(e);
    if(!drag){
      if(e.pointerType==='mouse'){state.cursor=scene.pick(u,v,state.tool);render();}
      return;
    }
    if(drag.id!==e.pointerId)return;
    if(Math.hypot(u-drag.u,v-drag.v)<5&&!drag.moved)return;
    drag.moved=true;state.pressing={u,v};
    const a=target(u,v,drag.tool,drag.grid);
    if(!a||a.x===drag.a.x&&a.s===drag.a.s){render();return;}
    drag.a=a;state.cursor=a;
    const next=sculpt(a,drag.from);
    if(next){plan(next);render();}
  });
  canvas.addEventListener('pointerup',e=>{
    if(drag?.id!==e.pointerId)return;
    const {u,v}=pos(e),{a,from,moved}=drag;
    if(u<0||u>canvas.clientWidth||v<0||v>canvas.clientHeight){cancel();return;}
    const next=moved?sculpt(a,from):tapEdit(a,from);
    const remove=next&&next.length<record.edits.length;
    drag=null;state.pressing=null;state.cursor=null;
    if(next){change(next);state.puff={...a,at:clock};sound(remove?220:380,.09,remove?.7:1.25);}
    else {plan(record.edits);refresh();toast(tr('full'));}
  });
  canvas.addEventListener('pointercancel',cancel);
  canvas.addEventListener('lostpointercapture',cancel);
  canvas.addEventListener('pointerleave',()=>{if(!drag){state.cursor=null;render();}});
  function choose(n) {
    if(drag||state.mode!=='edit')return;
    setTool(n);failure='';
    if(course.guide.length&&state.guide&&state.guide[0]!==n)showGuide=false;
    sound(490,.065,1.14,.027);refresh();
    if(n===6&&course.free&&!$('tip').offsetHeight)toast(tr('windTip'));
  }
  buttons.forEach((b,i)=>b.onclick=()=>choose(i));
  $('undo').onclick=undoLast;
  $('reset').onclick=()=>{if(!drag)change([]);};
  $('angle').onclick=()=>{cancel();data.high=!data.high;state.cursor=null;persist('high');refresh();};
  $('ghost').onclick=()=>{state.ghost=!state.ghost;refresh();toast(tr(state.ghost?'trackOn':'trackOff'));};
  $('clue').onclick=()=>{
    cancel();showGuide=!showGuide;failure='';hint();
    if(state.guide)setTool(state.guide[0]);
    refresh();
  };
  $('sound').onclick=()=>{data.muted=!data.muted;if(!data.muted)sound(560);persist('muted');refresh();};
  $('slide').onclick=slide;$('editAgain').onclick=adjust;
  $('studio').onclick=()=>course.free?menu('levels'):open(count);
  $('levels').onclick=()=>menu('levels');$('help').onclick=()=>menu('help');
  function menu(kind) {
    cancel();pause();dialog=kind;
    const pages=$('pages');
    pages.replaceChildren();pages.className=kind==='levels'?'select':'';
    $('menu').querySelector('h2').textContent=tr(kind);
    if(kind==='levels'){
      let wins=0;
      list.forEach((lv,i)=>{
        const b=document.createElement('button'),best=data.stages[i].best;
        b.textContent=String(i+1).padStart(2,'0');
        if(best){
          const medal=best.n<=lv.guide.length;
          wins++;b.className=medal?'medal':'pass';
          const star=document.createElement('i');star.textContent=medal?'★':'✓';b.append(star);
          b.title=tr(best.n===1?'bestOne':'best',{n:best.n,t:best.t.toFixed(2)});
        }
        b.setAttribute('aria-current',i===data.index);
        b.onclick=()=>{$('menu').close();dialog='';open(i);};
        pages.append(b);
      });
      $('note').textContent=wins+' / '+count+'  ·  '+tr('award')+' '+note();
    }else {
      for(const [id,k] of [['fish','how'],['raise','bankTip'],['dig','digTip'],['jump','jumpTip'],['track','lines'],['spade','move'],['free','create'],['breeze','windTip']]){
        const p=document.createElement('p');
        p.innerHTML='<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
        p.append(document.createTextNode(tr(k)));pages.append(p);
      }
      $('note').textContent=tr('keys')+' '+note();
    }
    if(!$('menu').open)$('menu').showModal();
  }
  $('dismiss').onclick=()=>$('menu').close();
  $('menu').onclose=()=>{dialog='';lastFrame=0;render();};
  $('menu').onclick=e=>{
    if(e.target!==$('menu'))return;
    const a=$('menu').getBoundingClientRect();
    if(e.clientY<a.top||e.clientY>a.bottom||e.clientX<a.left||e.clientX>a.right)$('menu').close();
  };
  window.addEventListener('keydown',e=>{
    if(dialog||e.altKey||e.metaKey||e.ctrlKey||e.isComposing)return;
    const k=e.key.toLowerCase();
    if(e.repeat&&!k.startsWith('arrow'))return;
    if(k==='escape'){cancel();if(state.mode==='running')pause();else if(state.mode!=='edit')adjust();return;}
    if(e.code==='Space'&&!e.target.matches('button:focus-visible,a:focus-visible')){e.preventDefault();slide();return;}
    if(k==='p'){if(state.mode==='running')pause();else if(state.mode==='paused')slide();return;}
    if(state.mode!=='edit'||drag)return;
    if(k==='z')undoLast();
    if(/^[1-7]$/.test(k))choose(Number(k)-1);
    if(k.startsWith('arrow')){
      e.preventDefault();canvas.focus();
      const wide=scene.cam.wide;
      const i=Number(k==='arrowright')-Number(k==='arrowleft');
      const j=Number(k==='arrowdown')-Number(k==='arrowup');
      let {x,s}=state.cursor||{x:0,s:9};
      x=clamp(x+(wide?-j:i),-4,4);
      s=state.tool===5?19:clamp(s+2*(wide?i:j),3,17);
      state.cursor={x,s};render();
    }
    if(k==='enter'&&e.target===canvas){
      const a=state.cursor||{x:0,s:9},idx=at(record.edits,a);
      const next=tapEdit(a,idx);
      if(next)change(next);else toast(tr('full'));
    }
  });
  function idle(){cancel();pause();persist();if(raf)cancelAnimationFrame(raf);raf=0;if(audio)audio.suspend().catch(()=>{});}
  window.addEventListener('pagehide',idle);
  window.addEventListener('blur',()=>{cancel();pause();});
  function wake(){lastFrame=0;render();}
  document.addEventListener('visibilitychange',()=>document.hidden?idle():wake());
  window.addEventListener('pageshow',wake);
  window.addEventListener('boopland:languagechange',()=>{toast();refresh();if(dialog)menu(dialog);});
  media.addEventListener?.('change',()=>{state.reduced=media.matches;render();});
  new ResizeObserver(()=>{scene.resize(data.high);render();}).observe(canvas);
  open(window.BooplandFeed?.pick(count)??data.index);
})();