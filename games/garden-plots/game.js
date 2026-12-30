(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const t=(key,values)=>BooplandI18n.t('garden-plots.'+key,values);
  const board=$('#board'),stage=$('#stage'),dialog=$('#book'),art=GardenArt;
  const base=document.createElement('canvas'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const storeKey='boopland-garden-plots-v1';
  function day(){
    const d=new Date();
    return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
  }
  if(!window.BooplandProgress||!window.BooplandBook)return;
  let unsaved=false;
  const archive=window.BooplandBook({pages:['runs'],records:{stamps:'max'},merge:trimDaily});
  function trimDaily(data,other){
    const today=currentDaily();
    if(typeof data.last==='string'&&data.last.startsWith('d')&&other?.last===today)data.last=today;
    for(const k of Object.keys(data.runs))if(k.startsWith('d')&&k!==today&&k!==data.last)delete data.runs[k];
  }
  function read(){
    try{
      const a=JSON.parse(archive.getItem(storeKey));
      if(a && a.runs && typeof a.runs==='object' && a.stamps && typeof a.stamps==='object')return a;
    }catch{unsaved=true}
    return {last:1,stamps:{},runs:{}};
  }
  const save=read();
  function readPages(){
    if(unsaved)return;
    const latest=read();
    if(!unsaved){save.runs=latest.runs;save.stamps=latest.stamps;}
  }
  const currentDaily=()=>'d'+day();
  let id, puzzle, plots, undo, hinted, won, page, panel, hint, hover, burst, flash, timer, frame;
  let drag,anchor,focus,keyboard=false,selected=0,started;
  const normal=k=>Number.isInteger(k)&&k>=1&&k<=gardenLevels.length;
  const hasTutorial=()=>id===1&&!plots.length&&!save.stamps[1]&&!hinted&&!flash&&!keyboard;
  const total=()=>gardenLevels.reduce((n,_,i)=>n+!!save.stamps[i+1],0);
  const next=()=>{
    const start=normal(id)?id:0;
    for(let j=0;j<gardenLevels.length;j++){
      const k=1+(start+j)%gardenLevels.length;
      if(!save.stamps[k])return k;
    }
    return null;
  };
  function persist(){
    save.last=id;
    save.runs[id]={ids:plots.map(r=>r.id),undo,hinted};
    if(won)save.stamps[id]=Math.max(save.stamps[id]||0,hinted?1:2);
    trimDaily(save);
    try {archive.setItem(storeKey,JSON.stringify(save));unsaved=false}catch{unsaved=true}
  }
  function restore(ids){
    const used=new Set(),list=[];
    if(!Array.isArray(ids))return list;
    for(const code of ids){
      const row=puzzle.rows[Math.floor(code/puzzle.n**2)]?.find(r=>r.id===code);
      if(!row||row.cells.some(i=>used.has(i)))return [];
      list.push(row);row.cells.forEach(i=>used.add(i));
    }
    return list;
  }
  function start(k,reset=false){
    if(!reset)readPages();
    cancelInput();clearFlash();
    id=k;started=performance.now();hint=null;burst=null;focus=null;selected=0;
    const seed=normal(id)?id-1:Number(k.slice(1));
    puzzle=gardenPuzzle(normal(id)?gardenLevels[seed]:dailyLevels[seed%dailyLevels.length],seed);
    const run=reset?null:save.runs[id];
    plots=restore(run?.ids);
    undo=Array.isArray(run?.undo)?run.undo.slice(-60):[];
    hinted=!!run?.hinted;
    won=plots.length===puzzle.clues.length;
    persist();layout();refresh();
  }
  function layout(){
    const d=Math.floor(Math.min(stage.clientWidth,stage.clientHeight));
    board.style.width=board.style.height=d+'px';
    const res=Math.min(2200,Math.max(654,Math.round(d*Math.min(3,Math.max(1.65,devicePixelRatio)))));
    base.width=base.height=board.width=board.height=res;
    art.ground(base,puzzle.n);
    render();
  }
  function render(now=performance.now()){
    cancelAnimationFrame(frame);
    if(document.hidden)return;
    if(burst&&(now-burst.time>=620||reduced.matches))burst=null;
    const elapsed=now-started;
    const tutorial=hasTutorial()&&!hover&&!hint;
    const animate=tutorial&&!reduced.matches&&elapsed<8700&&!dialog.open;
    art.board(board,base,{...puzzle,plots,hover,hint:hint?.spot!=null?{...hint,r:puzzle.rect(hint.spot,hint.spot)}:hint,
      focus,burst,tutorial,now,elapsed,reduced:!animate});
    if(burst||animate)frame=requestAnimationFrame(render);
  }
  function info(){
    let a='',b='',style='';
    const dim=r=>r.w+' × '+r.h+' = '+r.cells.length;
    if(won){
      a=t(total()===72&&normal(id)?'all':'win');
      b=hinted?t('award'):t('daisy');style='win';
    }else if(hover||flash){
      const {r,error,msg,corner}=hover||flash;
      a=r?dim(r):'';
      b=t(msg||(corner?'corner':error||'ready'),{n:r?.clue?.v});
      if(error&&!corner)style='warn';
    }else if(hint){
      a=hint.bad?t('wrong'):hint.spot!=null?t(hint.reason):dim(hint.r);
      b=hint.bad?'':t(hint.spot!=null?'more':'trace');
      if(hint.bad)style='warn';
    }else if(plots.length&&!puzzle.narrow(puzzle.filled(plots))?.opts.length){
      a=t('blocked');b=t('tap');style='warn';
    }else{
      a=t('start');b=t(plots.length?'moveBed':'sub');
    }
    $('#note').className=style;
    $('#bloom').hidden=!won||hinted;
    $('#note b').textContent=a;
    $('#note span').textContent=b;
  }
  function refresh(){
    $('main').classList.toggle('won',won);
    $('#level').textContent=normal(id)?t('level',{n:id}):id===currentDaily()?t('daily'):
      new Date(Number(id.slice(1))*86400000).toLocaleDateString(BooplandI18n.language,{timeZone:'UTC',month:'numeric',day:'numeric'});
    $('#number').textContent=plots.length+' / '+puzzle.clues.length;
    $('#bar i').style.width=100*puzzle.filled(plots).size/puzzle.n**2+'%';
    $('#undo').disabled=!undo.length&&anchor==null&&!hint;
    $('#clear').disabled=!plots.length&&!hinted;
    $('#next').textContent=t(next()?'next':id===currentDaily()?'levels':'daily');
    info();render();
  }
  function clearFlash(){clearTimeout(timer);flash=null}
  function show(value,duration){
    clearFlash();flash=value;info();render();
    timer=setTimeout(()=>{flash=null;info();render()},duration);
  }
  function cancelInput(){
    drag=null;anchor=null;hover=null;
  }
  function update(list,r){
    undo.push(plots.map(plot=>plot.id));
    if(undo.length>60)undo.shift();
    plots=list;hint=null;clearFlash();cancelInput();
    if(r)burst={r,time:performance.now()};
    else burst=null;
    won=plots.length===puzzle.clues.length;
    if(won){
      focus=null;
      $('#basket').classList.remove('pop');
      void $('#basket').offsetWidth;
      $('#basket').classList.add('pop');
    }
    persist();refresh();
    if(r&&!won&&puzzle.narrow(puzzle.filled(plots)).opts.length)show({r,msg:'planted'},1000);
  }
  function takeBack(){
    if(won)return;
    if(anchor!=null||drag){cancelInput()}
    else if(hint){hint=null}
    else if(undo.length){plots=restore(undo.pop());burst=null;persist()}
    clearFlash();refresh();
  }
  function giveHint(){
    if(won)return;
    cancelInput();clearFlash();hinted=true;
    if(hint?.spot!=null)delete hint.spot;
    else hint=puzzle.guide(plots);
    persist();refresh();
  }
  function preview(a,b,corner=false){
    clearFlash();
    hover={...puzzle.plant(a,b,plots),corner};
    if(a===b&&hover.error==='overlap')hover={msg:'tap',r:plots.find(r=>r.cells.includes(a))};
    info();render();
  }
  function finish(a,b,second){
    const occupied=plots.find(r=>r.cells.includes(a));
    if(a===b){
      if(occupied&&second){cancelInput();refresh();return}
      if(occupied){update(plots.filter(r=>r!==occupied));return}
      if(second){cancelInput();refresh();return}
      anchor=a;preview(a,a,true);refresh();return;
    }
    const move=puzzle.plant(a,b,plots);
    cancelInput();
    if(move.old){
      update(plots.map(p=>p===move.old?move.r:p===move.other?move.slide:p),move.r);
      return;
    }
    if(!move.error){update([...plots,move.r],move.r);return}
    board.classList.remove('shake');
    void board.offsetWidth;
    board.classList.add('shake');
    refresh();show(move,1650);
  }
  function indexAt(e,clamp){
    const box=board.getBoundingClientRect();
    const coord=(v,start)=>((v-start)/box.width*art.size-art.margin)*puzzle.n/art.side;
    const x=coord(e.clientX,box.left),y=coord(e.clientY,box.top);
    const limit=clamp ? .6 : .08;
    if(Math.min(x,y)<-limit||Math.max(x,y)>=puzzle.n+limit)return null;
    const bound=v=>Math.max(0,Math.min(puzzle.n-1,Math.floor(v)));
    return bound(y)*puzzle.n+bound(x);
  }
  board.addEventListener('pointerdown',e=>{
    if(drag||won||e.button!==0||!e.isPrimary)return;
    const i=indexAt(e,false);
    if(i==null)return;
    e.preventDefault();keyboard=false;focus=null;
    board.setPointerCapture(e.pointerId);
    drag={pointer:e.pointerId,first:anchor??i,from:i,last:i,second:anchor!=null};
    preview(drag.first,i,!drag.second);
  });
  board.addEventListener('pointermove',e=>{
    if(!drag||drag.pointer!==e.pointerId)return;
    const i=indexAt(e,true);
    if(i===drag.last)return;
    drag.last=i;drag.moved=true;
    if(i==null){hover=null;info();render();return}
    if(drag.second&&i!==drag.from){
      drag.first=drag.from;drag.second=false;
    }
    preview(drag.first,i);
  });
  board.addEventListener('pointerup',e=>{
    if(!drag||drag.pointer!==e.pointerId)return;
    const i=indexAt(e,true),{first,second,moved}=drag;
    drag=null;
    if(i==null||(moved&&i===first)){cancelInput();refresh();return}
    finish(first,i,second);
  });
  function interrupt(e){
    if(drag&&(e.pointerId==null||e.pointerId===drag.pointer)){cancelInput();refresh()}
  }
  board.addEventListener('lostpointercapture',interrupt);
  board.addEventListener('pointercancel',interrupt);
  window.addEventListener('blur',interrupt);
  board.addEventListener('focus',()=>{if(!won){keyboard=true;focus=selected;render()}});
  board.addEventListener('blur',()=>{focus=null;keyboard=false;render()});
  board.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
    if(won||drag)return;
    const n=puzzle.n;
    let x=selected%n,y=Math.floor(selected/n);
    switch(e.key){
      case 'ArrowUp':y--;break;
      case 'ArrowDown':y++;break;
      case 'ArrowLeft':x--;break;
      case 'ArrowRight':x++;break;
      case 'Enter':case ' ':
        e.preventDefault();
        if(e.repeat)return;
        if(e.shiftKey&&anchor==null){anchor=selected;preview(selected,selected,true);refresh();return}
        finish(anchor??selected,selected,anchor!=null);return;
      default:return;
    }
    e.preventDefault();
    keyboard=true;focus=selected=Math.max(0,Math.min(n-1,y))*n+Math.max(0,Math.min(n-1,x));
    if(anchor!=null)preview(anchor,selected);else render();
  });
  document.addEventListener('keydown',e=>{
    if(dialog.open||won||e.altKey)return;
    if(e.key==='Escape'){cancelInput();hint=null;clearFlash();refresh()}
    if(!e.shiftKey&&e.key.toLowerCase()==='z'){e.preventDefault();takeBack()}
  });

  function fillBook(){
    $('#heading').textContent=t({picker:'levels',manual:'help',confirm:'reset'}[panel]);
    for(const s of dialog.querySelectorAll('section'))s.hidden=s.id!==panel;
    if(panel!=='picker')return;
    const first=page*12+1;
    $('#pages strong').textContent=first+' – '+(first+11);
    $('#daily').textContent=t('daily')+'  ·  '+new Date().toLocaleDateString(BooplandI18n.language,{month:'numeric',day:'numeric'})+
      (save.stamps[currentDaily()]?' ✓':'');
    $('#list').replaceChildren();
    for(let i=first;i<first+12;i++){
      const b=document.createElement('button');
      const mark=save.stamps[i];
      b.textContent=i;
      b.setAttribute('aria-label',t('level',{n:i})+(mark?' ✓':''));
      b.classList.toggle('active',i===id);
      b.classList.toggle('done',!!mark);
      if(mark===2){
        const flower=document.createElement('canvas');
        flower.width=flower.height=72;
        art.icon(flower,-1);b.append(flower);
      }else if(mark||save.runs[i]?.ids?.length){
        const icon=document.createElement('i');
        icon.textContent=mark?'✓':'·';b.append(icon);
      }
      b.onclick=()=>{dialog.close();start(i)};
      $('#list').append(b);
    }
    $('footer span').textContent='✓ '+total()+' / 72';
    $('footer span:last-child').textContent=gardenLevels.filter((_,i)=>save.stamps[i+1]===2).length+' / 72';
  }
  function openBook(which){
    if(which==='picker')readPages();
    panel=which;cancelInput();clearFlash();
    page=normal(id)?Math.floor((id-1)/12):0;
    fillBook();dialog.showModal();dialog.scrollTop=0;
    refresh();
  }
  // A quick board swipe can suppress the next synthesized click on mobile.
  // Handle genuine toolbar taps on release, leaving scrolling and zoom alone.
  for(const control of document.querySelectorAll('main button,main a')){
    let touch;
    control.addEventListener('touchstart',e=>{
      touch=e.touches.length===1?e.touches[0]:null;
    },{passive:true});
    control.addEventListener('touchend',e=>{
      const end=e.changedTouches[0];
      if(!touch||e.touches.length||!e.cancelable||touch.identifier!==end.identifier)return;
      const distance=Math.hypot(end.clientX-touch.clientX,end.clientY-touch.clientY);
      touch=null;
      if(distance>14||document.elementFromPoint(end.clientX,end.clientY)!==control)return;
      e.preventDefault();
      control.click();
    },{passive:false});
  }
  $('#choose').onclick=()=>openBook('picker');
  $('#help').onclick=()=>openBook('manual');
  $('#prev').onclick=()=>{page=(page+5)%6;fillBook()};
  $('#forward').onclick=()=>{page=(page+1)%6;fillBook()};
  $('#daily').onclick=()=>{dialog.close();start(currentDaily())};
  $('#close').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>render());
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
  });
  $('#undo').onclick=takeBack;
  $('#hint').onclick=giveHint;
  $('#clear').onclick=()=>openBook('confirm');
  $('#confirm button').onclick=()=>{dialog.close();start(id,true)};
  $('#again').onclick=()=>start(id,true);
  $('#next').onclick=()=>{
    if(next())start(next());
    else if(id!==currentDaily())start(currentDaily());
    else openBook('picker');
  };
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)interrupt({});
    else{if(dialog.open)fillBook();refresh()}
  });
  window.BooplandDay?.onChange(()=>{
    if(dialog.open&&panel==='picker'){readPages();fillBook();}
    refresh();
  });
  window.addEventListener('boopland:languagechange',()=>{
    if(dialog.open)fillBook();refresh();
  });
  document.body.style.setProperty('--grain','url('+art.texture()+')');
  art.paintBasket($('#basket'));
  art.demo($('#manual canvas'));
  art.icon($('footer canvas'),-1);
  art.icon($('#bloom'),-1);
  if (window.BooplandFeed) save.last = window.BooplandFeed.pick(gardenLevels.length) + 1;
  start(normal(save.last)||save.last===currentDaily()?save.last:next()||1);
  new ResizeObserver(()=>{interrupt({});layout()}).observe(stage);
})();
