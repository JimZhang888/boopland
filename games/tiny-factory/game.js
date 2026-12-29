(function () {
  'use strict';
  const E=TinyFactory,A=FactoryArt,$=id=>document.getElementById(id),t=(key,values)=>BooplandI18n.t('factory.'+key,values);
  const tools=['belt','cutter','painter','rotator','erase'];
  const storage=()=>window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  const slot=paired=>paired?'boopland-tiny-factory-paired-v1':'boopland-tiny-factory-v1';
  const sessions=new Map();
  let storageOkay=true,activeSample=0;
  function loadBoard(paired){
    const key=slot(paired);
    if(sessions.has(key))return sessions.get(key);
    try{
      const saved=E.restore(storage().getItem(key));
      if(saved&&!!saved.paired===paired)return saved;
    }catch{storageOkay=false;}
    return Object.assign(E.create(),paired?{paired:true}:{});
  }
  let state=loadBoard(location.hash==='#paired');
  let running=false,speed=1,tool='belt',dir=0,color='red',hint=state.level===0,hover=null,cursor={x:1,y:1},drag=null,undo=[],effects=[],dialogMode='',messageKey=state.paired?'pairHint':state.level===0?'firstHint':'ready',messageValues={};
  const renderer=new A.Renderer($('board'),$('board-space'),wake);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function save(){try{storage().setItem(slot(state.paired),E.serialize(state));storageOkay=true;}catch{storageOkay=false;}$('save-label').textContent=t(storageOkay?'saved':'saveFailed');document.body.classList.toggle('save-failed',!storageOkay);}
  function directionArrow(){return ['→','↓','←','↑'][renderer.direction(dir)];}
  function say(key,values={}){
    messageKey=key;messageValues=values;
    if(key==='selectText')values={tool:t(tool)};
    if(key==='rotated')values={arrow:directionArrow()};
    if(key==='cell')values={...values,name:t(state.board[E.at(values.x-1,values.y-1)]?.type||'empty')};
    if(key==='sample'){
      const dish=sample();
      $('message').textContent=itemName(dish)+' · '+recipe(dish);
    }else $('message').textContent=t(state.paired&&key==='goal'?'pairGoal':key,values);
  }
  function partName(item){return t(item.mask===15?'full':item.mask===3||item.mask===6||item.mask===9||item.mask===12?'half':'quarter');}
  function itemName(item){return t('piece',{color:t(item.color),part:partName(item),shape:t(item.shape)});}
  function recipe(item){
    const result=[];if(item.color!=='plain')result.push(t('colorStep',{color:t(item.color)}));
    if(item.mask!==15)result.push(t('cutStep',{n:item.mask===3?1:2}));
    if([2,4,8].includes(item.mask))result.push(t('turnStep',{n:{2:1,4:2,8:3}[item.mask]}));
    return result.length?result.map(step=>step.replace(/ × /g,'\u00a0×\u00a0')).join(' → '):t('source')+' → '+t('belt')+' → '+t('hub');
  }
  function makeTools(){
    $('build-tools').replaceChildren();
    tools.forEach((type,i)=>{
      const button=document.createElement('button');
      button.type='button';
      button.className='build-tool';
      button.dataset.tool=type;
      button.innerHTML=A.icon(type)+'<kbd>'+(i+1)+'</kbd><span></span>';
      button.querySelector('span').textContent=t(type);
      button.onclick=()=>choose(type);
      $('build-tools').append(button);
    });
    $('palette').replaceChildren();
    for(const value of E.COLORS.slice(1)){
      const button=document.createElement('button');
      button.className='swatch';
      button.dataset.color=value;
      button.style.setProperty('--paint',A.colors[value]);
      button.setAttribute('aria-label',t(value));
      button.title=t(value);
      button.onclick=()=>{color=value;choose('painter');};
      $('palette').append(button);
    }
    refreshTools();
  }
  function refreshTools(){
    wake();
    document.querySelectorAll('[data-tool]').forEach(button=>{
      const value=button.dataset.tool;
      const locked=value!=='erase'&&!E.unlocked(value,state.level);
      button.disabled=locked;
      button.setAttribute('aria-pressed',String(value===tool));
      button.title=locked?t('locked',{n:value==='painter'?2:value==='cutter'?3:7}):t(value);
      button.setAttribute('aria-label',locked?t(value)+' · '+button.title:button.title);
    });
    document.querySelectorAll('[data-color]').forEach(button=>{
      const chosen=button.dataset.color===color;
      button.setAttribute('aria-pressed',String(chosen));
      button.textContent=chosen?'✓':'';
      button.disabled=!E.unlocked('painter',state.level);
    });
    $('palette').hidden=!E.unlocked('painter',state.level);
    $('build-tools').style.setProperty('--paint',A.colors[color]);
    $('rotate').disabled=tool==='erase';
    $('direction-arrow').style.transform='rotate('+renderer.direction(dir)*90+'deg)';
    $('rotate').setAttribute('aria-label',t('rotate')+' · '+t('rotated',{arrow:directionArrow()}));
    $('undo').disabled=!undo.length;
    if(messageKey==='rotated')say('rotated');
  }
  function recipeIcons(order,level){
    const steps=E.routeFor(order).filter(p=>p.type!=='belt');
    if(!steps.length)steps.push({type:'belt'});
    const sequence=['<span class="ingredient">'+A.icon('source')+A.shapeSVG({...order,mask:15,color:'plain'})+'</span>'];
    steps.forEach((p,i)=>{
      if(steps[i-1]?.type===p.type)return;
      const count=steps.filter(s=>s.type===p.type).length;
      const paint=p.type==='painter'?' style="--paint:'+A.colors[p.color]+'"':'';
      sequence.push('<span'+paint+'>'+A.icon(p.type)+(count>1?'<b>×'+count+'</b>':'')+'</span>');
    });
    sequence.push(A.icon('hub'));
    return sequence.join('<em>→</em>');
  }
  function sample(){return state.paired&&activeSample?E.MATES[state.level]:E.ORDERS[state.level];}
  function showSample(){
    const order=sample(),samples=$('pair-samples');
    samples.hidden=!state.paired;
    if(state.paired){
      if(!samples.childElementCount){
        for(const i of [0,1]){
          const button=document.createElement('button');button.dataset.sample=i;
          button.onclick=()=>{activeSample=i;showSample();say('sample');};
          samples.append(button);
        }
      }
      [E.ORDERS[state.level],E.MATES[state.level]].forEach((part,i)=>{
        const button=samples.children[i];
        button.innerHTML=A.shapeSVG(part);button.title=itemName(part)+' · '+recipe(part);
        button.setAttribute('aria-label',button.title);button.setAttribute('aria-pressed',i===activeSample);
      });
      showWaiting();
    }
    $('target-name').textContent=itemName(order);$('target-art').innerHTML=A.shapeSVG(order);
    $('recipe-text').textContent=recipe(order);
    $('recipe-icons').innerHTML=recipeIcons(order,state.level);
  }
  function showWaiting(){
    if(!state.paired)return;
    const ready=E.waiting(state);
    for(const i of [0,1])$('pair-samples').children[i].classList.toggle('waiting',ready[i]>=0);
  }
  function refreshProgress(order){
    const progress=$('progress-fill').parentElement;
    progress.style.setProperty('--count',order.count);
    progress.setAttribute('role','progressbar');
    progress.setAttribute('aria-label',t('delivered'));
    progress.setAttribute('aria-valuenow',state.delivered);
    progress.setAttribute('aria-valuemin',0);
    progress.setAttribute('aria-valuemax',order.count);
    $('progress-label').innerHTML='<b>'+state.delivered+'</b> / '+order.count;
    $('progress-fill').style.width=(state.delivered/order.count*100)+'%';
    $('reject-label').textContent=t('rejects',{n:state.rejected});
  }
  function refresh(){
    renderer.invalidate();
    const order=E.ORDERS[state.level];
    document.body.classList.toggle('paired',!!state.paired);
    document.body.classList.toggle('is-running',running);
    $('running-label').textContent=t(running?'running':state.clock?'paused':'build');
    if(messageKey==='goal'&&!running)messageKey='paused';
    $('play-label').textContent=t(running?'pause':'play');$('play').setAttribute('aria-label',t(running?'pause':'play'));$('play').setAttribute('aria-pressed',String(running));
    $('speed').textContent=speed+'×';$('speed').setAttribute('aria-label',t('speed')+': '+speed+'×');
    $('order-number').textContent=String(state.level+1).padStart(2,'0')+' / '+String(E.ORDERS.length).padStart(2,'0');$('order-title').textContent=t(state.paired?'duo':'orderName'+(state.level+1));
    $('order-number').textContent=(state.paired?'×2  ':'')+$('order-number').textContent;
    showSample();refreshProgress(order);
    $('save-label').textContent=t(storageOkay?'saved':'saveFailed');
    $('machine-count').textContent=t('machines',{n:state.board.filter(tile=>tile&&E.TYPES.includes(tile.type)).length});
    $('hint').setAttribute('aria-pressed',String(hint));say(messageKey,messageValues);refreshTools();
  }
  function choose(value){if(value!=='erase'&&!E.unlocked(value,state.level))return;tool=value;say(value==='erase'?'eraseText':'selectText');refreshTools();}
  function rotate(){if(tool==='erase')return;dir=(dir+1)%4;refreshTools();say('rotated');}
  function checkpoint(){undo.push(E.clone(state.board));}
  function commitBuild(changed){if(!changed)undo.pop();else if(undo.length>35)undo.shift();}
  function undoBuild(){
    if(!undo.length || drag)return;
    const previous=undo.pop();
    // Production keeps moving between edits. Never rewind delivered parts
    // or discard work in progress on an unrelated stretch of conveyor.
    previous.forEach((tile,i)=>{
      if(JSON.stringify(tile)!==JSON.stringify(state.board[i]))state.slots[i]=null;
    });
    state.board=previous;
    save();refresh();
  }
  function build(p,chosenDir=dir,chosenTool=tool){return E.place(state,p.x,p.y,chosenTool,chosenDir,color);}
  function begin(event){
    if(drag||event.button!==0&&event.button!==2)return;if($('dialog').open)return;
    const p=renderer.cellAt(event.clientX,event.clientY);if(!p)return;
    event.preventDefault();$('board').focus({preventScroll:true});$('board').setPointerCapture(event.pointerId);
    checkpoint();const selected=event.button===2?'erase':tool;
    drag={last:p,tool:selected,changed:false,pointer:event.pointerId};hover=p;cursor=p;const startTile=state.board[E.at(p.x,p.y)];
    // Starting a belt stroke on a processor should preserve it just as
    // dragging across it does. Erase explicitly to replace a processor.
    drag.changed=!(selected==='belt'&&startTile&&startTile.type!=='belt')&&build(p,dir,selected);
    refresh();
  }
  function move(event){
    const p=renderer.cellAt(event.clientX,event.clientY);hover=p;wake();if(p)cursor=p;if(!drag||!p||event.pointerId!==drag.pointer)return;
    let previous=drag.last;
    // Fill skipped cells so fast mouse and touch strokes never leave gaps.
    const path=[];let x=previous.x,y=previous.y;
    while(x!==p.x||y!==p.y){if(Math.abs(p.x-x)>=Math.abs(p.y-y)&&x!==p.x)x+=Math.sign(p.x-x);else y+=Math.sign(p.y-y);path.push({x,y});}
    for(const next of path){
      const direction=E.DIRS.findIndex(([dx,dy])=>previous.x+dx===next.x&&previous.y+dy===next.y);
      if(drag.tool==='belt'){
        const tile=state.board[E.at(previous.x,previous.y)];
        if(!tile||tile.type==='belt')drag.changed=build(previous,direction,'belt')||drag.changed;
        // Passing over an existing processor preserves it and its direction.
        const target=state.board[E.at(next.x,next.y)];
        if(!target||target.type==='belt')drag.changed=build(next,direction,'belt')||drag.changed;
        dir=direction;
      }else drag.changed=build(next,dir,drag.tool)||drag.changed;
      previous=next;
    }
    drag.last=p;renderer.invalidate();refreshTools();
  }
  function end(event){if(!drag||event&&event.pointerId!==drag.pointer)return;commitBuild(drag.changed);drag=null;if(event?.pointerType==='touch')hover=null;save();refresh();}
  $('board').addEventListener('pointerdown',begin);$('board').addEventListener('pointermove',move);$('board').addEventListener('pointerup',end);$('board').addEventListener('pointercancel',end);$('board').addEventListener('lostpointercapture',end);$('board').addEventListener('pointerleave',()=>{if(!drag){hover=null;wake();}});$('board').addEventListener('contextmenu',e=>e.preventDefault());
  function toggle(){if(state.completed){openDialog('complete');return;}running=!running;say(running?'goal':'paused',{n:E.ORDERS[state.level].count});refresh();}
  $('play').onclick=toggle;$('rotate').onclick=rotate;$('speed').onclick=()=>{speed=speed===1?2:speed===2?3:1;refresh();};$('undo').onclick=undoBuild;
  $('hint').onclick=()=>{hint=!hint;say(hint?'blueprint':'ready');refresh();};$('help').onclick=()=>openDialog('help');$('restart').onclick=()=>openDialog('restart');$('orders').onclick=()=>openDialog('orders');
  function action(label,fn,primary=false){const button=document.createElement('button');button.textContent=t(label);if(primary)button.className='primary';button.onclick=fn;$('dialog-actions').append(button);}
  function closeDialog(){if($('dialog').open)$('dialog').close();dialogMode='';$('play').focus({preventScroll:true});}
  function switchBoard(){
    const other=!state.paired;
    sessions.set(slot(state.paired),state);
    state=loadBoard(other);
    try{history.replaceState(history.state,'',location.href.split('#')[0]+(other?'#paired':''));}catch{}
    undo=[];effects=[];tool='belt';dir=0;color='red';hint=state.level===0;speed=1;activeSample=0;
    running=false;hover=null;cursor={x:1,y:1};
    say(other?'pairHint':state.level===0?'firstHint':'ready');
    closeDialog();makeTools();refresh();
    if(state.completed)openDialog('complete');
  }
  function restart(){state=Object.assign(E.create(),state.paired?{paired:true}:{});activeSample=0;undo=[];effects=[];tool='belt';dir=0;color='red';hint=true;speed=1;running=false;hover=null;cursor={x:1,y:1};say(state.paired?'pairHint':'firstHint');save();closeDialog();makeTools();refresh();}
  function openDialog(mode){
    running=false;end();dialogMode=mode;$('dialog').dataset.mode=mode;refresh();$('dialog-body').replaceChildren();$('dialog-actions').replaceChildren();
    if(mode==='help'){$('dialog-title').textContent=t('help');$('dialog-body').innerHTML='<div class="help-art" aria-hidden="true">'+recipeIcons(E.ORDERS[state.level],state.level)+'</div>';
      for(const line of (t('pairRules')+'\n'+t('helpText')).split('\n')){
        const step=document.createElement('p');step.textContent=line;$('dialog-body').append(step);
      }action('close',closeDialog,true);}
    if(mode==='restart'){$('dialog-title').textContent=t('restart');$('dialog-body').textContent=t('resetText');action('cancel',closeDialog);action('restart',restart,true);}
    if(mode==='complete'){
      const final=state.level===E.ORDERS.length-1;$('dialog-title').textContent=t(final?'allDone':'done');
      const art=document.createElement('div');art.className='completion-art';art.innerHTML=A.icon('parcel')+A.shapeSVG(E.ORDERS[state.level])+(state.paired?A.shapeSVG(E.MATES[state.level]):'');$('dialog-body').append(art);
      const copy=document.createElement('p');copy.textContent=final?t('finished',{n:state.total}):t(state.paired?'pairGoal':'goal',{n:E.ORDERS[state.level].count});$('dialog-body').append(copy);
      action(final?'again':'continue',()=>{if(final){openDialog('restart');return;}E.nextOrder(state);activeSample=0;undo=[];tool='belt';hint=false;save();closeDialog();say('ready');makeTools();refresh();},true);action('close',closeDialog);
    }
    if(mode==='orders'){
      $('dialog-title').textContent=t(state.paired?'duo':'orders');const list=document.createElement('ol');list.className='order-list';
      E.ORDERS.forEach((o,i)=>{
        const row=document.createElement('li');
        row.innerHTML=A.shapeSVG(o);
        if(state.paired)row.innerHTML='<div class="pair-art">'+A.shapeSVG(o)+A.shapeSVG(E.MATES[i])+'</div>';
        const name=document.createElement('span');
        name.textContent=(i+1)+'. '+(state.paired?itemName(o)+' + '+itemName(E.MATES[i]):t('orderName'+(i+1)));
        if(i===state.level){
          row.setAttribute('aria-current','step');
          const note=document.createElement('small');note.textContent=state.paired?recipe(o)+' / '+recipe(E.MATES[i]):itemName(o)+' · '+recipe(o);name.append(note);
        }
        const mark=document.createElement('strong');
        mark.textContent=i<state.level||i===state.level&&state.completed?'✓':o.count;
        row.append(name,mark);
        list.append(row);
      });
      $('dialog-body').append(list);
      action(state.paired?'single':'duo',()=>state.paired?switchBoard():openDialog('duo'));
      $('dialog-actions').firstChild.id='switch-contracts';
      action('close',closeDialog,true);
    }
    if(mode==='duo'){
      $('dialog-title').textContent=t('duo');
      const pair=document.createElement('div');pair.className='completion-art';
      pair.innerHTML=A.shapeSVG(E.ORDERS[1])+A.icon('hub')+A.shapeSVG(E.MATES[1]);
      const rules=document.createElement('p');rules.textContent=t('pairRules');$('dialog-body').append(pair,rules);
      action('cancel',()=>openDialog('orders'));action('duo',switchBoard,true);
    }
    if(!$('dialog').open)$('dialog').showModal();
    $('dialog-body').scrollTop=0;
    if(mode==='orders')$('dialog-body').querySelector('[aria-current]').scrollIntoView({block:'nearest'});
  }
  $('close-dialog').onclick=closeDialog;$('dialog').addEventListener('close',()=>{dialogMode='';});$('dialog').addEventListener('click',e=>{if(e.target===$('dialog')){const r=$('dialog').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog();}});
  window.addEventListener('keydown',event=>{
    if($('dialog').open||event.altKey)return;
    if((event.ctrlKey||event.metaKey)&&!event.shiftKey&&event.key.toLowerCase()==='z'){event.preventDefault();end();undoBuild();return;}
    if(event.ctrlKey||event.metaKey)return;
    if(event.code==='Space'){
      if(event.target.closest('button,a,input,select'))return;
      event.preventDefault();
      if(!event.repeat)toggle();
    }
    if(event.key.toLowerCase()==='r'){event.preventDefault();if(!event.repeat)rotate();}
    if(/^[1-5]$/.test(event.key))choose(tools[+event.key-1]);
    if(event.target!==$('board'))return;
    const directions={ArrowRight:0,ArrowDown:1,ArrowLeft:2,ArrowUp:3};
    if(event.key in directions){event.preventDefault();const physical=directions[event.key],logical=(physical+(renderer.vertical?3:0))%4,[dx,dy]=E.DIRS[logical];cursor={x:Math.max(0,Math.min(E.W-1,cursor.x+dx)),y:Math.max(0,Math.min(E.H-1,cursor.y+dy))};hover=cursor;wake();say('cell',{x:cursor.x+1,y:cursor.y+1});}
    if(event.key==='Enter'||event.key==='Delete'||event.key==='Backspace'){event.preventDefault();hover=cursor;checkpoint();commitBuild(build(cursor,dir,event.key==='Enter'?tool:'erase'));say('cell',{x:cursor.x+1,y:cursor.y+1});save();refresh();}
  });
  window.addEventListener('boopland:languagechange',()=>{makeTools();refresh();if(dialogMode)openDialog(dialogMode);});
  new ResizeObserver(()=>{renderer.resize();refreshTools();}).observe($('board-space'));
  let previous=0,frameId=0;
  function wake(){
    if(!document.hidden&&!frameId)frameId=requestAnimationFrame(frame);
  }
  function stop(){cancelAnimationFrame(frameId);frameId=0;previous=0;}
  function frame(now){
    const elapsed=previous?Math.min((now-previous)/1000,.1):0;previous=now;
    if(running&&!document.hidden){
      for(let n=0;n<speed;n++)for(const event of E.step(state,elapsed)){
        if(event.type==='delivery'||event.type==='reject'){effects.push({life:1,good:event.type==='delivery'});if(event.type==='reject')say('misfit');
          else if(messageKey==='misfit')say('goal',{n:E.ORDERS[state.level].count});
          refreshProgress(E.ORDERS[state.level]);save();}
        if(event.type==='complete'){save();openDialog('complete');}
      }
    }
    if(state.paired&&running)showWaiting();
    effects=effects.filter(effect=>(effect.life-=elapsed*1.8)>0);
    renderer.draw(state,{running,hint,hover:drag?null:hover,tool,dir,color,effects:reduced?[]:effects});
    frameId=0;
    if(running||effects.length)wake();else previous=0;
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden){running=false;end();if(!storageOkay)save();refresh();stop();}else wake();});
  window.addEventListener('pagehide',()=>{running=false;end();if(!storageOkay)save();stop();});
  window.addEventListener('pageshow',event=>{if(event.persisted)wake();});
  makeTools();refresh();if(state.completed)openDialog('complete');
})();
