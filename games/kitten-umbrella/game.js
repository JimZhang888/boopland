(() => {
  'use strict';
  const stages=window.KittenLevels.concat(window.KittenWind), engine=window.KittenRain;
  const $=id=>document.getElementById(id);
  const t=(key,data)=>BooplandI18n.t('kitten-umbrella.'+key,data);
  const canvas=$('board'), chart=KittenStage.chart(canvas), dialog=$('dialog');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const key='boopland.kitten-umbrella.v1';
  const validIndex=i=>Number.isInteger(i)&&i>=0&&i<stages.length;
  const boundedIndex=(value,list)=>Number.isInteger(value)&&value>=0&&value<list.length?value:0;
  let storageOK=true;
  const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
    levels:['drafts'],
    merge(next, other) {
      const solved = Array.isArray(other.done) ? other.done.filter(validIndex) : [];
      next.done = [...new Set([...solved, ...next.done])];
    }
  });
  function read() {
    try {
      const storage=tabSave;
      const data=JSON.parse(storage.getItem(key));
      return data&&typeof data==='object'?data:{};
    } catch {return {};}
  }
  const data=read();
  const drafts=stages.map((level,i)=>{
    const draft=data.drafts?.[i];
    if(!engine.valid(level,draft?.rows))return null;
    return {rows:engine.copy(draft.rows),selected:boundedIndex(draft.selected,level.start),
      history:Array.isArray(draft.history)?draft.history.slice(-80).filter(item=>engine.valid(level,item?.rows)).map(item=>({
        rows:engine.copy(item.rows),selected:boundedIndex(item.selected,level.start)
      })):[],won:draft.won===true&&engine.simulate(level,draft.rows).ok};
  });
  const done=new Set(Array.isArray(data.done)?data.done.filter(validIndex):[]);
  let index=window.BooplandFeed?.pick(window.KittenLevels.length) ?? (validIndex(data.index)?data.index:0);
  let state, history, drag=null, time=0, last=null, frame=0, lastPaint=0, sheet='';
  const snapshot=()=>({rows:engine.copy(state.rows),selected:state.selected});
  function save() {
    drafts[index]={...snapshot(),history,won:state.phase==='won'};
    try {
      const storage=tabSave;
      storage.setItem(key,JSON.stringify({index,done:[...done],drafts}));
      storageOK=true;
    } catch {storageOK=false;}
  }
  function enter(i,restore=true) {
    chart.cancel();drag=null;index=i;
    const level=stages[i];
    const saved=restore?drafts[i]:null;
    state={level,rows:engine.copy(saved?.rows||level.start),selected:saved?.selected||0,
      phase:saved?.won?'won':'edit',hint:null,elapsed:0};
    history=saved?.history||[];
    if(saved?.won)done.add(i);
    if(i===3&&!saved)state.selected=1;
    compute();save();
  }
  function compute(){
    state.result=engine.simulate(state.level,state.rows,true);
    state.trace=KittenStage.plan(state.level,state.rows,state.result);
    render();
  }
  function ruleKey(){
    if(state.level.wind)return 'wind';
    if(index===0)return 'intro';
    if(index===2||index===7)return 'double';
    if(index===3)return 'choose';
    if(index===4||index===18||index===26)return 'relay';
    if(index===6||index===8)return 'divide';
    if(index===1||index===5)return 'direct';
    if(index===11||index===25)return 'exact';
    if(index===12)return 'wide';
    return 'general';
  }
  function nextDirection() {
    const list=engine.directions(state.level);
    return list[(list.indexOf(state.rows[state.selected].d)+1)%list.length];
  }
  const tiltName=d=>['toLeft','toFlat','toRight'][d+1];
  const color=['#ef9a6b','#8bc4b0','#9eafd4','#f7cb6e'];
  function message() {
    const {phase,result,hint}=state;
    if(phase==='running')return t('watch');
    if(phase==='won')return t(done.size===stages.length?'complete':'success');
    if(phase==='failed'){
      const errors=[];
      if(result.wet.length)errors.push(t('wet'));
      if(result.over.length)errors.push(t('over'));
      if(result.short.length)errors.push(t('short'));
      if(!result.wet.length&&result.lost)errors.push(t('lost'));
      return errors.join(' · ');
    }
    if(hint){
      if(hint.action==='test')return t('ready');
      return hint.steps?t(hint.action==='left'?'hintL':'hintR',{n:hint.steps}):t('hintTurn',{dir:t(tiltName(nextDirection()))});
    }
    return t(ruleKey());
  }
  function readings(water){
    const {level}=state;
    const dry=level.cats.filter(col=>!water[col]).length;
    const full=level.pots.filter(([col,goal])=>water[col]===goal).length;
    const put=(id,value)=>{ if($(id).textContent!==value)$(id).textContent=value; };
    put('dry',dry+'/'+level.cats.length);
    put('full',full+'/'+level.pots.length);
  }
  function render() {
    const {phase,selected,level,rows,hint}=state;
    const running=phase==='running', win=phase==='won';
    for(const id of ['undo','hint','restart'])$(id).setAttribute('aria-label',t(id));
    const row=rows[selected], dir=nextDirection();
    $('number').textContent=(index+1)+' / '+stages.length;
    $('levels').setAttribute('aria-label',t('levels')+' '+$('number').textContent);
    $('mode').textContent=(level.wind?'→ ':'')+t(phase);
    $('message').textContent=message();
    $('message').dataset.kind=hint?'hint':phase;
    $('cycle').hidden=rows.length===1;
    $('cycle').querySelector('b').textContent=selected+1;
    $('cycle').setAttribute('aria-label',t('which',{n:selected+1}));
    $('cycle').style.setProperty('--cloth',color[selected]);
    $('tilt').style.setProperty('--cloth',color[selected]);
    $('tilt').querySelector('span').textContent=t(tiltName(dir));
    $('tilt').querySelector('svg').style.transform='rotate('+dir*16+'deg)';
    $('test').dataset.phase=phase;
    $('test').querySelector('span').textContent=t(running?'skip':win?(index===stages.length-1?'levels':'next'):'test');
    $('test').querySelector('use').setAttribute('href',running?'#arrow':win?'#arrow':'#cloud');
    $('test').querySelector('svg').classList.toggle('flip',running||win);
    $('left').disabled=running||win||row.x===2;
    $('right').disabled=running||win||row.x===level.rain.length-1;
    $('tilt').disabled=$('cycle').disabled=$('hint').disabled=running||win;
    $('undo').disabled=running||!history.length;
    for(const button of document.querySelectorAll('.moves button'))button.classList.toggle('guide',button.id===hint?.action);
    canvas.setAttribute('aria-label',t('board',{rain:level.rain.join(', '),cats:level.cats.join(', '),
      pots:level.pots.map(pair=>pair.join(' / ')).join(', '),x:row.x,n:selected+1,dir:t(tiltName(row.d))}));
    canvas.style.cursor=running||win?'default':drag?'grabbing':'grab';
    if(dialog.open)updateDialog();
    draw();schedule();
  }
  function draw(){
    const readingsNow=chart.draw(state,reduced.matches?0:time);
    if(readingsNow)readings(readingsNow);
    lastPaint=time;
  }
  function schedule(){
    if(!frame&&!document.hidden&&!dialog.open&&(state.phase==='running'||!reduced.matches)){
      frame=requestAnimationFrame(tick);
    }
  }
  function tick(now){
    frame=0;
    if(document.hidden||dialog.open)return;
    const dt=last===null?0:Math.min(55,now-last);
    last=now;time+=dt;
    if(state.phase==='running'){
      state.elapsed+=dt*(reduced.matches?1.65:1);
      if(state.elapsed>=state.trace.duration) finish();
      else draw();
    }else if(chart.moving||time-lastPaint>50)draw();
    schedule();
  }
  function pause(){
    cancelDrag();
    cancelAnimationFrame(frame);frame=0;last=null;
  }
  function remember(before=snapshot()){
    history.push(before);if(history.length>80)history.shift();
  }
  const canEdit=()=>state.phase==='failed'||state.phase==='edit';
  function change(action){
    if(drag||!canEdit())return;
    const row=state.rows[state.selected];
    if(action==='tilt'){
      remember();row.d=nextDirection();
    }else{
      const x=row.x+(action==='left'?-1:1);
      if(x<2||x>=state.level.rain.length)return;
      remember();
      row.x=x;
    }
    if(!reduced.matches)chart.animate(state.selected,time);
    state.hint=null;state.phase='edit';
    compute();save();
  }
  function select(i) {
    if(drag||!canEdit())return;
    state.selected=(i+state.rows.length)%state.rows.length;
    state.hint=null;state.phase='edit';render();save();
  }
  function undo(){
    if(drag||!history.length||state.phase==='running')return;
    chart.cancel();
    Object.assign(state,history.pop(),{hint:null,phase:'edit'});
    compute();save();
  }
  function helpMove(){
    if(drag||!canEdit())return;
    state.phase='edit';
    state.hint=engine.hint(state.level,state.rows,state.selected)||{action:'test'};
    if(state.hint.i!==undefined)state.selected=state.hint.i;
    render();save();
  }
  function test(){
    if(drag)return;
    if(state.phase==='running')return finish();
    if(state.phase==='won') {
      if(index===stages.length-1)return openSheet('levels');
      enter(index+1,!drafts[index+1]?.won);return;
    }
    state.hint=null;state.phase='running';state.elapsed=0;last=null;render();
  }
  function finish(){
    state.phase=state.result.ok?'won':'failed';
    if(state.phase==='won')done.add(index);
    save();render();
  }

  function updateDialog(){
    $('heading').textContent=t(sheet);
    $('book').hidden=sheet!=='levels';
    $('instructions').hidden=sheet==='levels';
    $('splitRule').textContent=t(state.level.wind?'wind':'split');
    if(sheet!=='levels')return;
    $('progress').textContent=t('progress',{n:done.size,total:stages.length});
    $('save').textContent=window.BooplandFeed?.saveNote??(storageOK?'':t('temporary'));
    const focused=document.activeElement?.dataset.stage;
    $('choices').replaceChildren(...stages.map((level,i)=>{
      const b=document.createElement('button');
      b.dataset.stage=i+1;
      b.textContent=i+1;
      b.setAttribute('aria-label',t('stage',{n:i+1})+(done.has(i)?' · '+t('wonLabel'):''));
      if(i===index)b.setAttribute('aria-current','step');
      if(done.has(i)){
        b.className='solved';
        b.insertAdjacentHTML('beforeend','<svg aria-hidden="true"><use href="#bloom"/></svg>');
      }
      b.onclick=()=>{
        dialog.close();enter(i,!drafts[i]?.won);
      };
      return b;
    }));
    const note=document.createElement('p');
    note.className='windRule';
    note.textContent='→ '+t('wind');
    $('choices').children[window.KittenLevels.length].before(note);
    if(focused)$('choices').querySelector('[data-stage="'+focused+'"]')?.focus();
  }
  function openSheet(id){
    pause();sheet=id;updateDialog();dialog.showModal();
    dialog.scrollTop=0;
    if(id==='levels')$('choices').querySelector('[data-stage="'+(index+1)+'"]').focus();
  }
  $('help').onclick=()=>openSheet('help');
  $('levels').onclick=()=>openSheet('levels');
  $('close').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>{last=null;schedule();});
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
  });
  for(const name of ['left','tilt','right'])$(name).onclick=()=>change(name);
  $('cycle').onclick=()=>select(state.selected+1);
  $('undo').onclick=undo;$('restart').onclick=()=>enter(index,false);
  $('test').onclick=test;$('hint').onclick=helpMove;

  // Only the released position belongs in the saved game and undo history.
  function cancelDrag(e){
    if(!drag||(e?.pointerId!=null&&e.pointerId!==drag.id))return;
    Object.assign(state,drag.before,{phase:drag.phase,hint:drag.hint});
    drag=null;chart.cancel();compute();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!canEdit()||e.button!==0||drag)return;
    const i=chart.hit(e);if(i<0)return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,origin:e.clientX,start:state.rows[i].x,slid:false,
      before:snapshot(),phase:state.phase,hint:state.hint};
    state.selected=i;state.hint=null;state.phase='edit';render();
  });
  // A fast drag can otherwise swallow the next tap as a stop-scroll gesture.
  canvas.addEventListener('touchstart',e=>{
    if(drag&&e.cancelable)e.preventDefault();
  },{passive:false});
  function previewDrag(e){
    if(drag?.id!==e.pointerId||!canEdit())return;
    const shift=(e.clientX-drag.origin)/chart.unit;
    const x=Math.max(2,Math.min(state.level.rain.length-1,drag.start+Math.round(shift)));
    if(Math.abs(shift)>.28)drag.slid=true;
    if(x===state.rows[state.selected].x)return;
    state.rows[state.selected].x=x;
    if(!reduced.matches)chart.animate(state.selected,time);
    compute();
  }
  canvas.addEventListener('pointermove',previewDrag);
  canvas.addEventListener('pointerup',e=>{
    if(drag?.id!==e.pointerId)return;
    previewDrag(e);
    const {before,start,slid}=drag;
    drag=null;
    if(!slid&&before.selected===state.selected)return change('tilt');
    if(state.rows[state.selected].x!==start)remember({...before,selected:state.selected});
    render();save();
  });
  canvas.addEventListener('pointercancel',cancelDrag);
  canvas.addEventListener('lostpointercapture',cancelDrag);
  window.addEventListener('blur',cancelDrag);
  window.addEventListener('keydown',e=>{
    if(e.repeat&&e.key==='Enter'){e.preventDefault();return;}
    if(dialog.open||e.defaultPrevented||e.altKey||e.metaKey||e.ctrlKey||drag)return;
    if((e.key==='Enter'||e.key===' ')&&e.target.closest('button,a'))return;
    const actions={
      ArrowLeft:()=>change('left'),ArrowRight:()=>change('right'),
      ArrowUp:()=>select(state.selected-1),ArrowDown:()=>select(state.selected+1),
      ' ':()=>change('tilt'),t:()=>change('tilt'),Enter:test,h:helpMove,
      z:undo,Backspace:undo,r:()=>enter(index,false)
    };
    const fn=Object.hasOwn(actions,e.key)?actions[e.key]:null;
    if(!fn)return;
    e.preventDefault();if(!e.repeat||e.key.startsWith('Arrow'))fn();
  });
  const resize=()=>{chart.resize();draw();};
  window.addEventListener('resize',resize);
  if(window.ResizeObserver)new ResizeObserver(resize).observe(canvas);
  window.addEventListener('boopland:languagechange',render);
  reduced.addEventListener?.('change',()=>{pause();draw();schedule();});
  // Moves are already saved. Hiding an older tab must not overwrite a newer game.
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)pause();
    else {last=null;schedule();}
  });
  window.addEventListener('pagehide',pause);
  window.addEventListener('pageshow',()=>{last=null;schedule();});
  chart.resize();enter(index);
})();
