(() => {
  'use strict';
  const $ = id=>document.getElementById(id), dialog=document.querySelector('dialog');
  const t = (key,args)=>BooplandI18n.t('rescue.'+key,args);
  const storage='boopland-pin-rescue-v1', reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const canvas=$('drawing'), board=$('board');
  const rooms=Levels.concat(Tandem), total=rooms.length;
  const chapterEnd=i=>i===Levels.length-1||i===total-1;
  let index=0, level, geometry, state, path=[], history=[], par;
  const targets=[];
  const minimum=i=>targets[i]??(targets[i]=Rescue.solve(rooms[i],rooms[i].initial).length);
  let records=rooms.map(()=>({})), mode='', notice='', hint=-1, drag=null;
  let frames=[], elapsed=0, last=0, clock=0, facing=false, raf=0, hover=-1;
  const durations={pull:155,fall:168,walk:195,rise:245,flow:165,win:465,cool:365,hot:320,burn:320,key:325,star:285,drain:220};
  const number=n=>String(n).padStart(2,'0');
  const coordinate=p=>String.fromCharCode(65+p%10)+(1+Math.floor(p/10));
  function replay(l,steps) {
    if(!Array.isArray(steps)||steps.length>l.pins.length)return;
    let s=l.initial;
    const past=[];
    for(const id of steps) {
      if(!Number.isInteger(id)||!l.pins[id]||s.end||s.mask&1<<id)return;
      past.push(s);
      s=Rescue.pull(l,s,id);
    }
    return {s,past};
  }
  // The two old key rooms gained a prerequisite. Preserve the route and
  // verify it by replay, opening the drain or cooling the floor before the key.
  function upgrade(i,steps){
    if(!Array.isArray(steps)||!steps.length)return steps;
    if(i===12)return [3,...steps];
    if(i===18)return [4,...steps.map(id=>id===4?5:id)];
    return steps;
  }
  function read(merge=false){
    try{
      const data=JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(storage));
      if(!data)return;
      for(let i=0;i<total;i++){
        const r=data.records?.[i];
        if(r&&data.layout!==2){
          r.best=upgrade(i,r.best);r.star=upgrade(i,r.star);
        }
        if(!unlocked(i)||replay(rooms[i],r?.best)?.s.end!=='win')continue;
        if(!records[i].best||records[i].best.length>r.best.length)records[i].best=r.best;
        const star=replay(rooms[i],r.star)?.s;
        if(star?.end==='win'&&star.star&&(!records[i].star||records[i].star.length>r.star.length))records[i].star=r.star;
      }
      if(!merge&&Number.isInteger(data.index)&&data.index>=0&&data.index<total&&unlocked(data.index)){
        index=data.index;
        const steps=data.layout===2?data.path:upgrade(index,data.path);
        if(replay(rooms[index],steps))path=steps;
      }
    }catch{}
  }
  function unlocked(i){return !!window.BooplandFeed || i===0||!!records[i===Levels.length?0:i-1]?.best}
  function save(){
    try{(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(storage,JSON.stringify({layout:2,index,path,records}))}catch{}
  }
  function remember(){
    const r=records[index];
    if(state.end==='win'){
      if(!r.best||r.best.length>path.length)r.best=path.slice();
      if(state.star&&(!r.star||r.star.length>path.length))r.star=path.slice();
    }
    save();
  }
  function resize(){
    const box=$('stage').getBoundingClientRect(), {w,h}=geometry;
    const scale=Math.min(box.width/w,box.height/h,1.65);
    board.style.width=w*scale+'px';board.style.height=h*scale+'px';
    const density=Math.min(3,Math.max(1.5,devicePixelRatio));
    canvas.width=Math.round(w*scale*density);canvas.height=Math.round(h*scale*density);
    for(const b of $('pins').children){
      const a=geometry.handles[+b.dataset.pin];
      const distance=Math.min(...geometry.handles.filter(v=>v!==a).map(v=>Math.max(Math.abs(v.rx-a.rx),Math.abs(v.ry-a.ry))*scale));
      const size=Math.min(Math.max(44,scale*50),Math.max(36,distance-1));
      b.style.width=b.style.height=size+'px';b.style.minWidth=b.style.minHeight='0';
    }
    render();
  }
  function interrupt(){
    frames=[];drag=null;hint=hover=-1;notice='';elapsed=0;delete board.dataset.focus;board.style.cursor='';
  }
  function start(i,steps=[]){
    interrupt();
    index=i;level=rooms[i];geometry=Paint.layout(level);par=minimum(index);
    path=steps.slice();
    const data=replay(level,path);
    history=data.past;state=data.s;
    facing=level.home%10<state.p%10;
    if(!state.end&&!Rescue.solve(level,state))state={...state,end:'blocked'};
    remember();ui();wake();
  }
  function commit(id,slide=0,keyboard=false) {
    if(state.end||frames.length||dialog.open||state.mask&1<<id)return;
    interrupt();
    const before=state;
    history.push(before);path.push(id);
    frames.push({kind:'pull',id,slide,state:before});
    state=Rescue.pull(level,before,id,frames);
    if(!state.end&&!Rescue.solve(level,state))state={...state,end:'blocked'};
    remember();
    if(reduced.matches)frames=[];
    if(!frames.length)ui();
    else {
      $('reset').disabled=false;$('undo').disabled=false;$('hint').disabled=true;
      board.setAttribute('aria-busy','true');
      $('par').textContent=t('moves')+'  '+path.length+' / '+par;
    }
    if(keyboard)board.dataset.focus='yes';
    if(!frames.length)focusNext();
    render();wake();
  }
  function focusNext(){
    if(!board.dataset.focus)return;
    delete board.dataset.focus;
    (state.end?$(state.end==='win'?'next':'undo'):$('pins').firstElementChild)?.focus({preventScroll:true});
  }
  function undo(){
    if(!history.length)return;
    interrupt();path.pop();state=history.pop();facing=level.home%10<state.p%10;
    save();ui();render();wake();
  }
  function render(){
    const f=frames[0];
    if(!$('art').naturalWidth||!geometry||!canvas.width)return;
    const display=f?.state||state;
    const focus=hint>=0?hint:hover>=0?hover:index===0&&!path.length?0:-1;
    Paint.draw(level,geometry,display,{time:reduced.matches?0:clock/500,focus,drag,f,
      progress:f?elapsed/(durations[f.kind]||180):0,flipped:facing});
  }
  let away=false;
  window.addEventListener('blur',()=>{away=true;drag=null});
  window.addEventListener('focus',()=>{away=false;last=0;wake()});
  function tick(now){
    raf=0;
    if(away||document.hidden||dialog.open){last=0;return}
    if(!frames.length&&now-last<64){wake();return}
    const delta=last?Math.min(64,now-last):0;
    last=now;clock+=delta;
    if(frames.length) {
      elapsed+=delta;
      while(frames.length && elapsed>=(durations[frames[0].kind]||180)){
        const f=frames.shift();
        elapsed-=durations[f.kind]||180;
        if(f.kind==='walk')facing=f.to<f.from;
      }
      if(!frames.length){ui();focusNext()}
    }
    render();wake();
  }
  function wake(){
    if(!raf && !document.hidden&&!dialog.open&&(frames.length||!reduced.matches))raf=requestAnimationFrame(tick);
  }
  function pinName(e){
    const label=p=>t('pin',{a:coordinate(p.a),b:coordinate(p.b)});
    return e.partner===undefined?label(e):label(e)+' + '+label(level.pins[e.partner]);
  }
  function describe(){
    const things=[[level.home,'home'],[state.p,'panda'],...state.liquid.map(v=>[v.p,v.type]),
      ...state.stones.map(p=>[p,'rock']),...level.drains.map(p=>[p,'drainName'])];
    if(!state.key&&level.key!=null)things.push([level.key,'keyName']);
    if(!state.star)things.push([level.star,'starName']);
    return things.map(([p,k])=>t(k)+' '+coordinate(p)).concat(level.edges.filter(e=>Rescue.open(state,e)||e.lock).map(e=>
      coordinate(e.a)+(Rescue.open(state,e)?' → ':' '+t('locked')+' ')+coordinate(e.b))).join(', ');
  }
  function ui(){
    if(frames.length)return;
    const won=state.end==='win', lost=!!state.end&&!won;
    board.removeAttribute('aria-busy');
    $('counter').textContent=number(index+1)+' / '+total;
    $('levels').ariaLabel=t('map')+' '+$('counter').textContent;
    $('levels').title=t('map');
    $('par').textContent=t('moves')+'  '+path.length+' / '+par;
    $('par').title=t('goals');
    $('badge').className=state.star?'got':records[index].star?'saved':'';
    $('badge').ariaLabel=t('starName')+' '+(state.star||records[index].star?'✓':'–');
    $('undo').disabled=!history.length;
    $('reset').disabled=!path.length;
    $('reset').classList.remove('primary');
    $('undo').classList.toggle('primary',lost);
    $('hint').hidden=won;
    $('hint').disabled=lost||frames.length>0;
    $('next').hidden=!won;
    $('next').querySelector('span').textContent=t(chapterEnd(index)?'map':'next');
    const msg=$('message');
    msg.className=lost?'bad':won?'good':'';
    msg.textContent=won?[t(records.every(r=>r.best)?'finish':'win'),state.star?'★':'☆',path.length===par?'✓ '+t('perfect'):''].join('  '):
      lost?t(state.end):notice?t(notice)+(hint>=0?'  '+pinName(level.pins[hint]):''):t(level.lesson);
    canvas.ariaLabel=describe();
    const container=$('pins');
    container.replaceChildren();
    if(!state.end)for(const h of geometry.handles) {
      if(state.mask&1<<h.id)continue;
      const b=document.createElement('button');
      b.className='pin';b.dataset.pin=h.id;b.ariaLabel=pinName(level.pins[h.id]);
      b.style.left=h.rx/geometry.w*100+'%';b.style.top=h.ry/geometry.h*100+'%';
      b.onclick=e=>{if(e.detail===0)commit(h.id,0,true)};
      container.append(b);
    }
    resize();
  }
  function showHint() {
    if(state.end||frames.length)return;
    const wantStar=notice==='shortHint'||(!notice&&records[index].best&&!records[index].star);
    const plan=Rescue.solve(level,state,wantStar);
    notice=!plan?'miss':wantStar?'starHint':'shortHint';
    hint=plan?plan[0]:-1;
    ui();render();
  }

  function modal(kind){
    mode=kind;
    if(drag){drag=null;ui()}
    last=0;
    $('heading').textContent=t(mode);
    const content=$('content');
    content.replaceChildren();
    function paragraph(text,cls=''){
      const p=document.createElement('p');p.className=cls;p.textContent=text;content.append(p);
    }
    if(kind==='help'){
      for(const k of ['pull','rules','water','key','goals']){
        const row=document.createElement('div');
        row.className='guide';row.append(Paint.guide(k));
        const p=document.createElement('p');p.textContent=t(k);
        if(k==='pull')p.textContent+=(BooplandI18n.language==='zh-CN'?'。':' ')+t('preview');
        row.append(p);content.append(row);
      }
      paragraph(t('linked'));
      paragraph(t('tips'));
    } else {
      const stars=records.filter(r=>r.star).length;
      const perfect=records.filter((r,i)=>r.best&&r.best.length===minimum(i)).length;
      const score=document.createElement('div');score.className='album';
      for(const label of ['★ '+stars+' / '+total,'✓ '+t('perfect')+' '+perfect+' / '+total]){
        const span=document.createElement('span');span.textContent=label;score.append(span);
      }
      content.append(score);
      const jump=document.createElement('button');
      jump.id='pairs';
      jump.textContent=unlocked(Levels.length)?'↓ '+t('pairs')+' · 25–36':t('openPairs');
      jump.disabled=!unlocked(Levels.length);
      jump.onclick=()=>{
        const target=map.querySelector('[aria-current]')||map.querySelector('button:enabled');
        target?.focus({preventScroll:true});
        target?.scrollIntoView({block:'center'});
      };
      content.append(jump);
      let map=document.createElement('div');map.className='map';
      records.forEach((r,i)=>{
        if(i===Levels.length){
          content.append(map);
          paragraph(t('linked'));
          map=document.createElement('div');map.className='map';
        }
        const b=document.createElement('button'), awards=document.createElement('small');
        b.textContent=number(i+1);
        b.disabled=!unlocked(i);
        const perfect=r.best?.length===minimum(i);
        awards.textContent=b.disabled?'·':(r.star?'★':'☆')+(perfect?' ✓':r.best?' •':'');
        b.append(awards);
        b.ariaLabel=[number(i+1),b.disabled?t('locked'):'',r.star?t('starName'):'',perfect?t('perfect'):'',r.best?t('moves')+' '+r.best.length:''].join(' ');
        if(i===index)b.setAttribute('aria-current','step');
        b.onclick=()=>{dialog.close();if(i!==index||state.end)start(i)};
        map.append(b);
      });
      content.append(map);
    }
    if(!dialog.open)dialog.showModal();
    if(kind==='help')dialog.scrollTop=0;
  }

  function hit(e) {
    const rect=board.getBoundingClientRect(),scale=rect.width/geometry.w;
    const x=(e.clientX-rect.left)/scale,y=(e.clientY-rect.top)/scale;
    let found, best=Infinity;
    for(const h of geometry.handles) {
      if(state.mask&1<<h.id)continue;
      const dist=Math.hypot(x-h.rx,y-h.ry);
      const along=(x-h.x)*h.dx+(y-h.y)*h.dy,across=Math.abs((x-h.x)*h.dy-(y-h.y)*h.dx);
      const shaft=Math.hypot(Math.max(-52-along,0,along-h.reach),across);
      const score=Math.min(dist,shaft+12);
      if((dist<=Math.max(26,22/scale)||shaft<=Math.max(13,12/scale))&&score<best){best=score;found=h}
    }
    return found;
  }
  board.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary||state.end||frames.length||drag)return;
    const h=hit(e);if(!h)return;
    e.preventDefault();board.setPointerCapture(e.pointerId);
    drag={...h,pointer:e.pointerId,x0:e.clientX,y0:e.clientY,slide:0,max:0};
    hover=h.id;render();
    const held=drag;
    setTimeout(()=>{
      if(drag!==held)return;
      drag.preview=[];
      Rescue.pull(level,state,h.id,drag.preview);
      $('message').textContent=t('preview');
      render();
    },340);
  };
  function move(e){
    if(!drag){
      if(e.pointerType==='mouse'&&!state.end&&!frames.length){
        hover=hit(e)?.id??-1;
        board.style.cursor=hover>=0?'grab':'';
        render();
      }
      return;
    }
    if(e.pointerId!==drag.pointer)return;
    const x=e.clientX-drag.x0,y=e.clientY-drag.y0;
    drag.max=Math.max(drag.max,Math.hypot(x,y));
    drag.slide=Math.min(88,Math.max(0,(x*drag.dx+y*drag.dy)*geometry.w/board.clientWidth));
    render();
  }
  board.onpointermove=move;
  board.onpointerup=e=>{
    if(!drag||drag.pointer!==e.pointerId)return;
    move(e);
    const {id,max,slide,preview}=drag;
    drag=null;hover=-1;
    if((max<8&&!preview)||slide>=17)commit(id,slide);
    else {ui();render()}
  };
  board.onlostpointercapture=board.onpointercancel=()=>{const canceled=drag;drag=null;hover=-1;if(canceled)ui();render()};
  board.onpointerleave=()=>{if(!drag){hover=-1;render()}};
  $('undo').onclick=undo;
  $('reset').onclick=()=>start(index);
  $('hint').onclick=showHint;
  $('next').onclick=()=>chapterEnd(index)?modal('map'):start(index+1);
  $('levels').onclick=()=>modal('map');
  $('help').onclick=()=>modal('help');
  $('close').onclick=()=>dialog.close();
  dialog.onclose=()=>{mode='';wake()};
  document.addEventListener('keydown',e=>{
    if(dialog.open||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
    if(e.key==='Escape'){drag=null;hint=-1;notice='';if(!frames.length)ui();render()}
    if(e.key.toLowerCase()==='z')undo();
  });
  window.addEventListener('boopland:languagechange',()=>{
    ui();
    if(dialog.open)modal(mode);
  });
  document.addEventListener('visibilitychange',()=>{last=0;drag=null;wake()});
  // Every move is saved synchronously. A stale tab closing must not rewind play.
  window.addEventListener('pagehide',()=>{drag=null;last=0});
  if (!window.BooplandFeed) window.addEventListener('storage',e=>{
    if(e.key===storage){read(true);if(mode==='map')modal('map')}
  });
  window.addEventListener('pageshow',e=>{last=0;if(e.persisted)read(true);wake()});
  reduced.addEventListener('change',()=>{render();wake()});
  read();start(window.BooplandFeed?.pick(Levels.length) ?? index,path);
  new ResizeObserver(resize).observe($('stage'));
  $('art').addEventListener('load',render);
})();
