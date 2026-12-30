(() => {
  'use strict';
  const localProgress = window.BooplandProgress({
    settings:{rate:[1,2,3,.5]},
    merge(next, other, before) {
      for (let i=0;i<count;i++) {
        const v=other.best?.[i], s=other.logs?.[i];
        if (validBest(i,v)) next.best[i]=Math.min(next.best[i]??Infinity,v);
        if (validLog(i,s) && next.logs[i]===before.logs?.[i]) next.logs[i]=s;
      }
    }
  });
  const {street,puzzles,Street,icon}=window.GreenWave;
  const $=id=>document.getElementById(id);
  const t=(k,params)=>BooplandI18n.t('green-wave.'+k,params);
  const svg=(name,cls='')=>'<svg aria-hidden="true" viewBox="0 0 112 93" class="'+cls+'"><use href="#i-'+name+'"/></svg>';
  const art={car:icon('car'),van:icon('van'),bus:icon('bus')};
  const img=v=>'<img draggable="false" alt="" src="'+art[v]+'">';
  $('return').firstElementChild.src=art.van;
  const board=new Street($('road'));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const key='boopland-green-wave-v1', count=puzzles.length;
  const stages=[];
  const stage=i=>stages[i] ||= street(puzzles[i]);
  const indexOK=i=>Number.isInteger(i)&&i>=0&&i<count;
  let book={}, volatile=false;
  try {
    const saved=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(key));
    if(saved && typeof saved==='object' && !Array.isArray(saved))book=saved;
  } catch { /* Ignore a damaged save. */ }
  const validBest=(i,v)=>Number.isSafeInteger(v)&&v>=stage(i).par;
  const validLog=(i,s)=>typeof s==='string'&&s.length<=10000&&[...s].every(ch=>/^[0-4]$/.test(ch)&&+ch<stage(i).shifts.length);
  const best=Array.from({length:count},(_,i)=>validBest(i,book.best?.[i])?book.best[i]:null);
  const logs=Array.from({length:count},(_,i)=>validLog(i,book.logs?.[i])?book.logs[i]:'');
  const rates=[1,2,3,.5];
  let rate=rates.includes(book.rate)?book.rate:1;
  let index=window.BooplandFeed?.pick(count) ?? (indexOK(book.index)?book.index:0);
  let level,state,sim,mode,time,stepTo,tip,dialog,frame,lastStamp,paintedBeat;
  let rows=[],ticks=[],lamps=[];
  const log=()=>logs[index];
  const district=i=>t('d'+Math.floor(i/4));
  const num=i=>String(i+1).padStart(2,'0');
  const running=()=>mode==='play';
  const beat=()=>Math.min(sim.ticks.length-1,Math.floor(time));
  function save(setting){
    try{
      const storage=window.BooplandFeed?.storage ?? localProgress;
      storage.setItem(key,JSON.stringify({index,best,logs,rate}),setting);
      volatile=false;
    }catch{volatile=true}
  }
  function layout(){
    const buttons=board.setup(level,Math.floor(index/4));
    lamps.forEach((el,j)=>{
      const {left,top,width,height}=buttons[j];
      Object.assign(el.style,{left:left+'%',top:top+'%',width:width+'px',height:height+'px'});
    });
    paint();
  }
  function paint(){
    board.paint(state,sim,time,mode,index===0&&!log()&&mode==='edit'?1:tip);
  }
  function openStage(i){
    if(!indexOK(i))return;
    cancelAnimationFrame(frame);index=i;level=stage(i);
    state=level.initial.slice();
    for(const action of log())state=level.move(state,+action);
    $('return').hidden=!level.flex;
    $('switches').replaceChildren();
    $('schedule').style.setProperty('--beats',level.cycle);
    const line=document.createElement('div');
    line.className='ticks';line.setAttribute('aria-hidden','true');
    line.append(document.createElement('span'));
    $('schedule').replaceChildren(line);
    ticks=Array.from({length:level.cycle},(_,k)=>{
      const el=document.createElement('span');el.textContent=k+1;line.append(el);return el;
    });
    lamps=[];rows=[];
    level.controls.forEach((word,j)=>{
      const lamp=document.createElement('button');
      lamp.addEventListener('click',()=>adjust(j));
      $('switches').append(lamp);lamps.push(lamp);
      const row=document.createElement('button');
      row.className='row';
      row.innerHTML='<b>'+[...word].join('+')+svg('reset')+'</b>'+'<span class="cell"></span>'.repeat(level.cycle);
      bindRow(row,j);
      $('schedule').append(row);rows.push(row);
    });
    edit(true);
    save();
  }
  function edit(resize=false,hint=null){
    cancelAnimationFrame(frame);
    time=0;mode='edit';stepTo=Infinity;tip=hint;
    sim=level.inspect(state);
    if(resize)layout();
    render();
  }
  // An uncommitted drag never touches the move log or the personal best.
  let preview=null;
  function wrapBeats(dx,width,cycle){
    const steps=Math.round(dx/width);
    return ((steps%cycle)+cycle)%cycle;
  }
  function finishDrag(commit=false){
    const g=preview;
    if(!g)return;
    preview=null;
    g.row.classList.remove('preview');
    if(!g.active)return;
    state=g.before;
    if(commit&&g.count)adjust(g.j,g.count);
    else edit();
  }
  function bindRow(row,j){
    row.dataset.dragInput='pointer';
    let ignore=false;
    row.addEventListener('pointerdown',e=>{
      if(dialog||e.button!==0||!e.isPrimary||preview)return;
      ignore=false;
      row.setPointerCapture(e.pointerId);
      const width=row.children[2].offsetLeft-row.children[1].offsetLeft;
      preview={row,j,id:e.pointerId,x:e.clientX,width,before:state,count:0};
    });
    const scrub=e=>{
      const g=preview;
      if(!g||e.pointerId!==g.id)return;
      const dx=e.clientX-g.x;
      if(!g.active&&Math.abs(dx)<Math.max(9,g.width*.31))return;
      if(!g.active){
        g.active=ignore=true;
        row.classList.add('preview');
      }
      const count=wrapBeats(dx,g.width,level.cycle);
      if(count===g.count)return;
      g.count=count;
      state=level.move(g.before,j,count);
      edit();
    };
    row.addEventListener('pointermove',scrub);
    row.addEventListener('pointerup',e=>{
      if(preview?.id===e.pointerId){scrub(e);finishDrag(true)}
    });
    for(const name of ['lostpointercapture','pointercancel'])row.addEventListener(name,e=>{
      if(preview?.id===e.pointerId)finishDrag();
    });
    row.addEventListener('click',e=>{
      if(!e.detail||!ignore)adjust(j);
      ignore=false;
    });
    row.addEventListener('keydown',e=>{
      if(!e.shiftKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();e.stopPropagation();
      adjust(j,e.key==='ArrowLeft'?level.cycle-1:1);
    });
  }
  document.addEventListener('pointerdown',()=>finishDrag(),true);
  document.addEventListener('keydown',()=>finishDrag(),true);
  window.addEventListener('blur',()=>finishDrag());
  function adjust(j,count=1){
    if(dialog||!Number.isInteger(j)||!level.shifts[j])return;
    state=level.move(state,j,count);
    logs[index]+=String(j).repeat(count);
    edit();save();
    if(!reduce.matches){
      for(const k of level.shifts[j]){
        const node=k===level.n?$('return'):rows[k];
        node.animate([{transform:'translateX(-3px)',opacity:.85},{transform:'none',opacity:1}],{duration:170});
      }
    }
  }
  function undo(){
    if(!log()||dialog)return;
    state=level.move(state,+log().slice(-1),-1);
    logs[index]=log().slice(0,-1);
    edit();save();
  }
  function reset(){
    logs[index]='';state=level.initial.slice();edit();save();
  }
  function advise(){
    if(dialog)return;
    edit(false,level.hint(state));
  }
  function guidance(){
    if(preview?.active)return [...level.controls[preview.j]].join('+')+' → '+preview.count+'   ·   '+(sim.waits.length?'! '+sim.waits.length:t('clean'));
    if(mode==='blocked') {
      const {kind,j,time:k,id}=sim.first;
      const series=sim.fleet.filter(v=>v.kind===kind);
      const car=t(kind)+(series.length>1?' '+(series.findIndex(v=>v.id===id)+1):'');
      return t('wait',{car,j:'ABCD'[j],n:k+1,b:k%level.cycle+1,dir:kind==='bus'?'↕':'↔'});
    }
    if(mode==='won')return t('clean');
    if(mode==='play'||mode==='pause') {
      const k=beat();
      const moves=(sim.ticks[k]||[]).map(e=>'ABCD'[e.j]+({car:'→',van:'←',bus:'↓'})[e.kind]);
      return t(mode==='play'?'rolling':'paused',{n:k+1,total:sim.ticks.length})+'  '+moves.join('  ');
    }
    if(!sim.first)return t('ready');
    if(tip!=null)return tip===level.n?t('moveReturn'):t('move',{j:[...level.controls[tip]].join('+')});
    if(!log()){
      if(index===0)return t('first');
      if(index===1)return t('second');
      if(index===2)return t('reverse');
      if(index<=7&&index>=4)return t('slow');
      if(index>=8&&index<=11)return t('meet');
      if(index>=20)return t('mix');
      if(index>=16)return t('linked');
      if(index>=12)return t('delay');
    }
    if(level.flex && sim.allowed.some(mask=>!mask.includes(true)))return t('impossible');
    const e=sim.first;
    return t('conflict',{m:sim.waits.length,j:'ABCD'[e.j],b:e.slot+1,dir:e.kind==='bus'?'↕':'↔'});
  }
  function render(){
    $('number').textContent=num(index);
    $('name').textContent=district(index);
    $('place').setAttribute('aria-label',t('levels')+' · '+num(index)+' '+district(index));
    const extra=preview?.active?preview.count:0;
    $('count').textContent=log().length+(extra?' +'+extra:'')+' / '+level.par;
    $('score').title=t('target',{n:level.par});
    $('score').setAttribute('aria-label',t('moves',{n:log().length})+' · '+$('score').title);
    $('speed').textContent=rate+'×';
    $('speed').setAttribute('aria-label',t('speed')+' '+rate+'×');
    $('undo').disabled=!log();
    $('return').classList.toggle('glow',tip===level.n);
    if(level.flex) {
      $('return').querySelector('span').textContent=t('startAt',{n:state[level.n]+1});
      $('return').title=t('moveReturn');
    }
    rows.forEach((row,j)=>{
      const word=[...level.controls[j]].join('+');
      const label=t('shift',{j:word}),details=[];
      row.title=t('drag');
      lamps[j].setAttribute('aria-label',label);lamps[j].title=label;
      row.classList.toggle('glow',tip===j || (index===0&&mode==='edit'&&!log()&&j===1));
      for(let k=0;k<level.cycle;k++){
        const cell=row.children[k+1],group=sim.cells[j][k];
        const go=level.open(state,j,k);
        const bad=group.some(e=>!level.pass(state,e));
        cell.className='cell'+(go?'':' vertical')+(bad?' bad':'');
        const kind=group.map(e=>e.kind).join();
        if(kind!==cell.dataset.cars){
          cell.innerHTML=kind?'<span class="load '+(group.length>1?'pair':'')+'">'+group.map(e=>img(e.kind)).join('')+'</span>':'';
          cell.dataset.cars=kind;
        }
        cell.title='ABCD'[j]+' · '+t('beat',{n:k+1,total:level.cycle})+' · '+(go?'↔':'↕')+' '+group.map(e=>t(e.kind)).join(' + ')+(bad?' !':'');
        details.push(cell.title);
      }
      row.setAttribute('aria-label',label+'. '+details.join('. '));
    });
    const action=running()?'pause':mode==='pause'?'continue':mode==='blocked'||mode==='won'?'again':'play';
    $('play').querySelector('span').textContent=t(action);
    $('play').querySelector('use').setAttribute('href','#i-'+(running()?'pause':'start'));
    $('coach').className=mode==='blocked'?'blocked':!sim.first?'clear win':'';
    paintedBeat=-1;highlight();paint();
  }
  function highlight(){
    const k=beat(), slot=k%level.cycle;
    if(k===paintedBeat)return;
    paintedBeat=k;
    $('message').textContent=guidance();
    $('beat').textContent=t('beat',{n:slot+1,total:level.cycle});
    ticks.forEach((el,b)=>el.classList.toggle('now',b===slot));
    rows.forEach((row,j)=>{
      for(let b=0;b<ticks.length;b++){
        const cell=row.children[b+1];
        cell.classList.toggle('now',slot===b);
        const cars=sim.cells[j][b];
        cell.classList.toggle('active', (running()||mode==='pause') && cars.some(e=>e.time===k));
        cell.classList.toggle('past', cars.length>0 && cars.every(e=>e.time<k||mode==='won'));
        cell.classList.toggle('stop',mode==='blocked'&&b===slot && sim.waits.some(e=>e.time===k&&e.j===j));
      }
    });
  }
  function pause(){
    if(!running())return;
    cancelAnimationFrame(frame);mode='pause';render();
  }
  function advance(stamp){
    if(!running())return;
    const dt=Math.min(100,Math.max(0,stamp-lastStamp));lastStamp=stamp;
    time+=dt*rate/855;
    if(sim.first && time>=sim.first.time && stepTo>=sim.first.time){
      time=sim.first.time;mode='blocked';render();return;
    }
    if(time>=sim.ticks.length+.29 && !sim.first){
      mode='won';time=sim.ticks.length+.29;
      best[index]=Math.min(best[index]??Infinity,log().length);
      save();render();show('win');return;
    }
    if(stepTo<sim.ticks.length&&time>=stepTo){time=stepTo;pause();return}
    paint();highlight();
    frame=requestAnimationFrame(advance);
  }
  function play(step=false){
    if(dialog)return;
    if(!step&&running()){pause();return}
    // Keep rapid single-step taps without restarting the beat in progress.
    if(step&&running()&&Number.isFinite(stepTo)){
      stepTo=Math.min(stepTo+1,sim.ticks.length);
      return;
    }
    cancelAnimationFrame(frame);
    if(mode!=='pause'&&!running())time=0;
    mode='play';tip=null;
    stepTo=step ? Math.floor(time)+1 : Infinity;
    lastStamp=performance.now();
    render();frame=requestAnimationFrame(advance);
  }
  function show(kind){
    pause();dialog=kind;
    const content=$('content');
    const note=window.BooplandFeed?.saveNote || (volatile?t('noSave'):'');
    const solved=best.filter(v=>v!=null).length;
    const gold=best.filter((v,i)=>v!=null&&v===stage(i).par).length;
    const totals=t('total',{n:solved,total:count})+'　★ '+gold;
    $('heading').textContent=t(kind);
    if(kind==='levels'){
      content.innerHTML='<p class="small">'+totals+'</p>'+
        Array.from({length:6},(_,d)=>'<div class="district"><b>'+district(d*4)+'</b>'+
        Array.from({length:4},(_,j)=>{
          const i=d*4+j,record=best[i],perfect=record===stage(i).par;
          return '<button data-go="'+i+'" class="'+(record!=null?'done ':'')+(i===index?'current':'')+'">'+num(i)+(perfect?svg('star'):record!=null?'<i>✓</i>':'')+'</button>';
        }).join('')+'</div>').join('')+'<p class="small">'+t('star')+'</p>';
      content.querySelectorAll('[data-go]').forEach(b=>{
        const i=+b.dataset.go;
        b.setAttribute('aria-label',district(i)+' '+num(i)+' · '+(best[i]==null?t('target',{n:stage(i).par}):t('best',{n:best[i]})));
        b.onclick=()=>{close();openStage(i)};
      });
    }else if(kind==='help'){
      const lines=[[img('car'),'objective'],[img('bus'),'match'],['A ↻','tap'],['↔','drag'],[svg('step'),'observe']];
      if(level.flex)lines.push([img('van'),'delay']);
      if(level.controls.some(s=>s.length>1))lines.push(['A+B','linked']);
      lines.push([svg('star'),'star']);
      content.innerHTML=lines.map(([a,k])=>'<div class="helpLine"><b>'+a+'</b><span>'+t(k)+'</span></div>').join('')+
        '<p class="small">'+t('keys')+'</p><button class="primary" id="ok">'+t('ok')+'</button>';
      $('ok').onclick=close;
    }else{
      const done=solved===count;
      $('heading').textContent=done?t('all'):t('clean');
      const over=log().length>level.par;
      content.innerHTML='<div class="celebrate">'+svg('bird','bird win')+'</div>'+'<p>'+t('results',{v:sim.fleet.length,n:sim.ticks.length})+'</p>'+
        '<div class="won">'+(over?'':svg('star'))+(over?t('moves',{n:log().length})+' · '+t('target',{n:level.par}):t(log().length===1?'goldOne':'gold',{n:log().length}))+'</div>'+
        '<p class="small">'+totals+' · '+t('best',{n:best[index]})+'</p>'+
        '<div class="sheetActions"><button class="secondary" id="retry">'+t('reset')+'</button><button class="primary" id="next">'+t(done?'levels':'next')+'</button></div>';
      $('retry').onclick=()=>{close();reset()};
      $('next').onclick=()=>{
        close();
        if(done)return show('levels');
        let next=(index+1)%count;
        while(best[next]!=null)next=(next+1)%count;
        openStage(next);
      };
    }
    if(note){
      const p=document.createElement('p');p.className='small';p.textContent=note;content.appendChild(p);
    }
    if(!$('sheet').open)$('sheet').showModal();
    $('sheet').scrollTop=0;
    if(kind==='win')$('next').focus({preventScroll:true});
    else $('close').focus({preventScroll:true});
  }
  function close(){dialog='';$('sheet').close()}
  $('sheet').addEventListener('cancel',e=>{e.preventDefault();close()});
  $('sheet').addEventListener('click',e=>{
    if(e.target!==$('sheet'))return;
    const rect=$('sheet').getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)close();
  });
  $('close').onclick=close;
  $('levels').onclick=$('place').onclick=()=>show('levels');
  $('help').onclick=()=>show('help');
  $('play').onclick=()=>play();
  $('step').onclick=()=>play(true);
  $('return').onclick=()=>adjust(level.n);
  $('speed').onclick=()=>{rate=rates[(rates.indexOf(rate)+1)%rates.length];render();save('rate')};
  $('hint').onclick=advise;
  $('reset').onclick=reset;
  $('undo').onclick=undo;
  document.addEventListener('keydown',e=>{
    if(e.key===' '&&e.target.closest?.('a,button'))return;
    if(dialog||e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return;
    const k=e.key.toLowerCase(),j=k.length===1?'abcd'.indexOf(k):-1;
    let action;
    if(k===' ' && (e.target===document.body||$('game').contains(e.target)))action=()=>play();
    if(k==='arrowright')action=()=>play(true);
    if(k==='z')action=undo;
    if(k==='r')action=reset;
    if(k==='h')action=advise;
    if(k==='x'&&level.flex)action=()=>adjust(level.n);
    if(j>=0&&j<level.n)action=()=>adjust(j);
    if(action){e.preventDefault();if(!e.repeat)action()}
  });
  window.addEventListener('boopland:languagechange',()=>{render();if(dialog)show(dialog)});
  window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  // Every edit is already saved. An idle tab must not overwrite a newer
  // plan just because it was closed. Only retry unsuccessful writes here.
  window.addEventListener('pagehide',()=>{pause();if(volatile)save()});
  window.addEventListener('storage',event=>{
    if(window.BooplandFeed||event.key!==key||!event.newValue)return;
    try{
      const other=JSON.parse(event.newValue);
      best.forEach((old,i)=>{
        const v=other?.best?.[i],s=other?.logs?.[i];
        if(validBest(i,v))best[i]=Math.min(v,old??Infinity);
        if(i!==index&&validLog(i,s))logs[i]=s;
      });
    }catch{ /* Keep this tab's healthy progress. */ }
  });
  openStage(index);
  new ResizeObserver(layout).observe($('map'));
})();
