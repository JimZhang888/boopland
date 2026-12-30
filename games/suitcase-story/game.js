(() => {
  'use strict';
  const E=window.SuitcaseEngine, Art=window.SuitcaseArt, I=window.BooplandI18n;
  const $=id=>document.getElementById(id), t=(key,values)=>I.t('suitcase.'+key,values);
  const storageKey='boopland-suitcase-story-v1';
  const storage=window.BooplandFeed?.storage ?? window.BooplandProgress({
    levels:['drafts','history','runs'],
    merge(next,other){
      if(other.version!==1)return;
      // Today's suitcase and an older journey can be open in different tabs.
      const remote=emptySave();
      restore(other,remote);
      for(const d of Object.keys(remote.days)){
        if(d===next.level)continue;
        next.days[d]=true;
        for(const field of ['drafts','runs','history','records']){
          if(remote[field][d])next[field][d]=remote[field][d];
        }
      }
      if(typeof next.level==='string'&&next.level!==today()&&remote.level===today())next.level=remote.level;
      if(Array.isArray(other.completed))for(const i of other.completed.filter(validIndex)){
        if(!next.completed.includes(i))next.completed.push(i);
      }
      E.levels.forEach((l,i)=>{
        const a=next.records[i], b=other.records?.[i];
        if(!E.complete(l,b?.layout))return;
        const moves=Math.max(counter(b.moves),l.pieces.length);
        const star=b.star===true||a?.star===true;
        if(!a||!a.moves||moves<a.moves)next.records[i]={layout:b.layout,moves,star};
        else a.star=star;
      });
    }
  });
  const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
  const validIndex=i=>Number.isInteger(i)&&i>=0&&i<E.levels.length;
  const counter=n=>Number.isSafeInteger(n)&&n>=0&&n<10000000?n:0;
  const emptySave=()=>({version:1,level:0,drafts:{},completed:[],sound:false,records:{},runs:{},history:{},days:{}});
  const saved=emptySave();
  const cache=new Map();
  const levelAt=i=>validIndex(i)?E.levels[i]:cache.get(i)||cache.set(i,E.daily(i)).get(i);
  let volatile=false;
  function restore(value,saved){
    if(!value||value.version!==1)return;
    saved.sound=value.sound===true;
    saved.completed=Array.isArray(value.completed)?[...new Set(value.completed.filter(validIndex))]:[];
    const dates=Object.keys(value.days||{}).filter(d=>/^20\d\d-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().startsWith(d)).sort().slice(-30);
    for(const i of [...E.levels.keys(),...dates]){
      const l=levelAt(i),r=value.records?.[i],run=value.runs?.[i],draft=value.drafts?.[i],h=value.history?.[i];
      if(l.day)saved.days[i]=true;
      if(E.validate(l,draft)){
        saved.drafts[i]=draft;
        if(Array.isArray(h))saved.history[i]=h.slice(-100).filter(p=>E.validate(l,p));
        saved.runs[i]={moves:Math.max(counter(run?.moves),Object.keys(draft).length),shown:run?.shown===true};
      }
      if(E.complete(l,r?.layout)){
        saved.records[i]={layout:r.layout,moves:Math.max(counter(r.moves),l.pieces.length),star:r.star===true};
      }else if(saved.completed.includes(i)&&E.complete(l,draft)){
        saved.records[i]={layout:draft,moves:0,star:false};
      }
    }
    if(validIndex(value.level)||value.level===today()&&dates.includes(value.level))saved.level=value.level;
  }
  try{restore(JSON.parse(storage.getItem(storageKey)),saved);}catch{/* Malformed JSON or blocked storage. */}
  let index=window.BooplandFeed?.pick(E.levels.length) ?? saved.level,game,run;
  function openCase(){
    if(!validIndex(index))saved.days[index]=true;
    game=new E.Game(levelAt(index),saved.drafts[index]);
    game.history=saved.history[index]||[];
    run=saved.runs[index]||{moves:0,shown:false};
  }
  openCase();
  let selected=null,rotation=0,preview=null,hintTarget=null,pointer=null,cell=40,closing=false,clue=null;
  let statusKey='idle',statusValues={},dialogMode='',audio=null,closeTimer=null;
  const themeColors=['#95b99e','#aeb988','#c5a4ab','#94b3c2','#d2a779','#dfb0a1'];
  const item=id=>game.level.pieces.find(p=>p.id===id);
  const itemName=id=>t('item_'+item(id).kind);
  function save(setting){
    saved.level=index;saved.drafts[index]=game.placements;saved.history[index]=game.history;saved.runs[index]=run;
    try{storage.setItem(storageKey,JSON.stringify(saved),setting);volatile=false;}
    catch{volatile=true;}
    $('pause').classList.toggle('volatile',volatile);
  }
  function setStatus(key,values={}){
    statusKey=key;statusValues=values;
    $('status').textContent=t(key,{...values,...(values.itemId?{item:itemName(values.itemId)}:{}),n:game.level.wrap?.need});
    $('status').classList.toggle('error',['invalid','outside','overlap','depth','top','cushion','separate','wheel'].includes(key));
  }
  function sound(kind='place') {
    if(!saved.sound||document.hidden)return;
    try {
      if(!audio)audio=new(window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const notes=kind==='win'?[440,554.37,659.25,880]:kind==='error'?[170]:kind==='rotate'?[390]:[530,720];
      notes.forEach((frequency,n)=>{
        const oscillator=audio.createOscillator(),gain=audio.createGain(),at=audio.currentTime+n*.085;
        oscillator.type='sine';oscillator.frequency.setValueAtTime(frequency,at);
        gain.gain.setValueAtTime(.0001,at);gain.gain.exponentialRampToValueAtTime(.055,at+.012);gain.gain.exponentialRampToValueAtTime(.0001,at+.2);
        oscillator.connect(gain);gain.connect(audio.destination);oscillator.start(at);oscillator.stop(at+.21);
        oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};
      });
    }catch{ /* Audio is decorative. */ }
  }
  function cancelPointer() {
    if(pointer&&document.querySelector('.game-shell').hasPointerCapture?.(pointer.id))document.querySelector('.game-shell').releasePointerCapture(pointer.id);
    pointer=null;$('drag-ghost').hidden=true;
  }

  function clearSelection(){selected=preview=hintTarget=clue=null;}
  const ready=()=>E.complete(game.level,game.placements);
  function cancelSelection(){cancelPointer();clearSelection();render();setStatus(ready()?'ready':'idle');}
  function choose(id){
    if(closing||!item(id))return;
    clearSelection();selected=id;rotation=game.placements[id]?.rotation||0;
    const mark=Art.badge(game.level,id);
    render();setStatus(mark==='1'?'top':Number(mark)?'depth':mark==='■'?'separate':mark?'cushion':game.placements[id]&&Object.keys(game.placements).length>1?'push':'selected',{itemId:id});
    if(mark)$('status').classList.remove('error');
  }
  function change(){clearSelection();save();render();}
  function place(candidate){
    if(!selected||closing)return false;
    const id=selected,p={x:candidate.x,y:candidate.y,rotation:candidate.rotation??rotation};
    const before=game.placements[id];
    const shifted=game.push(id,p);
    if(!shifted&&!game.place(id,p)){
      setStatus(E.reason(game.level,game.placements,id,p));sound('error');
      preview=p;drawPreview();return false;
    }
    if(before!==game.placements[id])run.moves+=shifted||1;
    change();
    $('board').querySelector(`[data-item="${id}"]`)?.classList.add('popped');
    $('buddy').classList.remove('cheer');void $('buddy').offsetWidth;$('buddy').classList.add('cheer');
    setStatus(ready()?'ready':$('board').querySelector('.gap-mark')?'gap':'placed',{itemId:id});sound();return true;
  }
  function rotate(){
    if(!selected||closing)return;
    rotation=(rotation+1)%4;hintTarget=clue=null;
    const at=preview||game.placements[selected]||{x:0,y:0};
    const b=E.size(E.rotate(item(selected).cells,rotation));
    preview={x:Math.max(0,Math.min(at.x,game.level.width-b.w)),y:Math.max(0,Math.min(at.y,game.level.height-b.h))};
    render();setStatus('rotated');sound('rotate');
    if(pointer?.dragging)updatePointer(pointer.x,pointer.y);
  }
  function remove(){
    if(!selected||closing)return;
    const id=selected;if(!game.remove(id))return;
    run.moves++;change();setStatus('removed',{itemId:id});sound('rotate');
  }
  function undo(){
    if(closing||!game.undo())return;
    cancelPointer();run.moves++;change();setStatus('undone');
  }
  function reset(){
    if(closing)return;cancelPointer();game.reset();run.moves++;
    change();setStatus('cleared');
  }
  function loadLevel(next){
    save();cancelPointer();index=next;openCase();clearSelection();
    closing=false;clearTimeout(closeTimer);$('suitcase').classList.remove('closing');closeDialog();save();render();fit();setStatus(ready()?'ready':'idle');
  }
  function ruleLine(l){
    const parts=[];
    if(l.order.length)parts.push('↑ '+l.order.map((_,i)=>i+1).join(' ↓ '));
    if(l.wrap)parts.push('◇ + ♥ ×'+l.wrap.need+(l.wrap.hard?'　◇ ≠ ■':''));
    return parts.join('　·　');
  }
  function updateToday(){
    const date=today();
    $('daily').setAttribute('aria-label',t('daily')+' '+date);
    $('today').textContent=(saved.records[date]?'✓ ':'')+date.slice(5).replace('-',' / ');
  }
  window.BooplandDay?.onChange(()=>{
    updateToday();
    if($('dialog').open&&['trips','album'].includes(dialogMode))renderDialog();
  });
  function render(){
    const level=game.level,count=Object.keys(game.placements).length,total=level.pieces.length;
    const area=level.pieces.filter(p=>game.placements[p.id]).reduce((sum,p)=>sum+p.cells.length,0);
    const percent=Math.round(area/(level.width*level.height-level.blocked.length)*100);
    const theme=level.theme;
    document.documentElement.style.setProperty('--case',themeColors[theme]);
    $('trip-number').textContent=level.day?'✧':String(index+1).padStart(2,'0');
    $('chapter').textContent=level.day||t(level.chapter?'stage'+level.chapter:'eyebrow');
    $('trip-title').textContent=t('theme_'+theme);
    $('trip-story').textContent=level.day?t('daily')+' · '+level.day:t('story_'+theme);
    updateToday();
    $('trips').setAttribute('aria-label',t('trips')+' '+saved.completed.length+'/30');
    $('stamp-count').textContent=saved.completed.length+' / '+E.levels.length;
    $('board-size').textContent=t('dimension',{w:level.width,h:level.height});
    $('rules').textContent=(ruleLine(level)||t('carryOn'))+'  ⓘ';
    $('rules').title=t('help');
    $('rules').setAttribute('aria-label',t('help')+' · '+t('stage'+(level.chapter||0)));
    $('rules').classList.toggle('special',!!level.chapter);
    $('subnote').textContent=level.chapter?t('stage'+level.chapter)+' · '+t('help'):t('inventoryTip');
    $('packed-count').textContent=t('packed',{n:count,total});
    $('packed-percent').textContent=percent+'%';$('progress').style.width=percent+'%';$('remaining').textContent=t('remaining',{n:total-count});
    $('board').dataset.level=level.day||String(index+1);$('board').dataset.packed=String(count);
    $('board').style.setProperty('--cols',level.width);$('board').style.setProperty('--rows',level.height);
    $('board').innerHTML=level.blocked.map(([x,y])=>`<span class="stopper" style="left:${x*cell}px;top:${y*cell}px" aria-label="${t('wheel')}">${Art.stopper}</span>`).join('')+
      Object.entries(game.placements).map(([id,p])=>{
        const piece=item(id),bounds=E.size(E.rotate(piece.cells,p.rotation));
        return `<button class="piece${selected===id?' selected':''}" data-item="${id}" aria-label="${itemName(id)} ${Art.badge(level,id)}" style="left:${p.x*cell}px;top:${p.y*cell}px;width:${bounds.w*cell}px;height:${bounds.h*cell}px">${Art.piece(piece,p.rotation)}${Art.tag(level,piece,p.rotation,true)}</button>`;
      }).join('');
    $('inventory').innerHTML=level.pieces.map(piece=>{
      const active=selected===piece.id,packed=!!game.placements[piece.id];
      return `<button class="item-card${packed?' packed':''}${active?' active':''}" data-item="${piece.id}" aria-pressed="${active}" aria-label="${itemName(piece.id)} ${Art.badge(level,piece.id)}${packed?' · '+t('complete'):''}"><span class="item-art">${Art.piece(piece,active?rotation:0)}</span>${Art.tag(level,piece)}<span class="item-name">${itemName(piece.id)}</span></button>`;
    }).join('');
    $('selection-name').textContent=selected?itemName(selected):t('select');
    $('selection-size').textContent=selected?t('cells',{n:item(selected).cells.length}):t('moves',{n:run.moves});
    document.querySelector('.inventory-paper').dataset.selected=String(!!selected);
    $('rotate').disabled=!selected||closing;$('remove').disabled=!selected||!game.placements[selected]||closing;
    $('mobile-rotate').disabled=$('rotate').disabled;$('mobile-remove').disabled=$('remove').disabled;
    $('undo').disabled=!game.history.length||closing;$('reset').disabled=!count||closing;
    $('hint').disabled=count===total||closing;$('close-case').disabled=count!==total||closing;
    $('hint').classList.toggle('second',!!clue);
    $('hint').firstElementChild.textContent=clue?'✦':'✧';
    $('sound').setAttribute('aria-pressed',String(saved.sound));$('sound').setAttribute('aria-label',t(saved.sound?'soundOff':'soundOn'));
    $('sound').removeAttribute('data-i18n-label');
    $('buddy').classList.toggle('look',!!selected);
    for(const el of document.querySelectorAll('.icon-button,.passport-button'))el.title=el.getAttribute('aria-label')||el.querySelector('span')?.textContent||'';
    cues();
    drawPreview();
  }
  function cues(){
    const level=game.level,placed=game.placements,w=level.wrap;
    function mark(x,y,style,symbol){
      const el=document.createElement('span');
      el.className='cue '+style;el.textContent=symbol;el.setAttribute('aria-hidden','true');
      el.style.left=x*cell+'px';el.style.top=y*cell+'px';$('board').append(el);
    }
    if(!selected){
      const pocket=E.stranded(level,placed);
      for(const k of pocket)mark(k%level.width,Math.floor(k/level.width),'gap-mark',k===pocket[0]?'!':'');
      return;
    }
    if(hintTarget)return;
    // Mark the entry row or the seams to protect. No automatic placements.
    const rank=level.order.indexOf(selected);
    if(rank===0)for(let x=0;x<level.width;x++)mark(x,0,'side-top','');
    if(!w)return;
    const links=[[w.pad,w.glass,'soft'],[w.glass,w.pad,'soft'],[w.hard,w.glass,'hard'],[w.glass,w.hard,'hard']];
    for(const [id,target,type] of links){
      if(!target||selected!==id||!placed[target])continue;
      const cells=E.cellsFor(level,target,placed[target]);
      for(const [x,y] of cells){
        for(const [dx,dy,side] of [[1,0,'right'],[-1,0,'left'],[0,1,'bottom'],[0,-1,'top']]){
          if(cells.some(([a,b])=>a===x+dx&&b===y+dy))continue;
          if(x+dx<0||x+dx>=level.width||y+dy<0||y+dy>=level.height)continue;
          mark(x,y,'side-'+side+' '+type,'');
        }
      }
    }
  }
  function fit() {
    const space=$('case-space'),styles=getComputedStyle(space),shell=getComputedStyle(document.querySelector('.case-shell'));
    const width=space.clientWidth-parseFloat(styles.paddingLeft)-parseFloat(styles.paddingRight)-parseFloat(shell.paddingLeft)-parseFloat(shell.paddingRight)-6;
    const height=space.clientHeight-parseFloat(styles.paddingTop)-parseFloat(styles.paddingBottom)-parseFloat(shell.paddingTop)-parseFloat(shell.paddingBottom)-6;
    const next=Math.max(10,Math.floor(Math.min(width/game.level.width,height/game.level.height,76)));
    $('suitcase').style.setProperty('--cell',next+'px');
    if(next!==cell){cell=next;render();}
  }
  function drawPreview() {
    $('board').querySelectorAll('.preview-cell').forEach(node=>node.remove());
    if(!selected||!preview)return;
    const candidate={x:preview.x,y:preview.y,rotation:preview.rotation??rotation};
    const shift=E.shove(game.level,game.placements,selected,candidate);
    const valid=!!shift||E.canPlace(game.level,game.placements,selected,candidate);
    if(shift){
      const origin=game.placements[selected];
      const arrow=candidate.y<origin.y?'↑':candidate.y>origin.y?'↓':candidate.x<origin.x?'←':'→';
      for(const id of shift.moved){
        if(id===selected)continue;
        E.cellsFor(game.level,id,shift.next[id]).forEach(([x,y],i)=>{
          const node=document.createElement('span');
          node.className='preview-cell push-cell';node.setAttribute('aria-hidden','true');
          Object.assign(node.style,{left:x*cell+'px',top:y*cell+'px',width:cell+'px',height:cell+'px'});
          if(!i)node.textContent=arrow;
          $('board').append(node);
        });
      }
    }
    const cells=E.cellsFor(game.level,selected,candidate).filter(([x,y])=>x>=0&&y>=0&&x<game.level.width&&y<game.level.height);
    cells.forEach(([x,y],i)=>{
      const node=document.createElement('span');node.className='preview-cell'+(valid?'':' invalid')+(hintTarget?' hint-cell':'');node.setAttribute('aria-hidden','true');
      Object.assign(node.style,{left:x*cell+'px',top:y*cell+'px',width:cell+'px',height:cell+'px'});
      if(!i)node.textContent=valid?(candidate.rotation!==rotation?'↻':'✓'):'×';$('board').append(node);
    });
  }
  function gridPoint(x,y) {const rect=$('board').getBoundingClientRect();return {x:Math.floor((x-rect.left-1)/cell),y:Math.floor((y-rect.top-1)/cell)};}
  function inBoard(x,y) {const r=$('board').getBoundingClientRect();return x>=r.left&&x<r.right&&y>=r.top&&y<r.bottom;}

  function updatePointer(x,y){
    if(!pointer||!selected)return;
    pointer.x=x;pointer.y=y;
    const bounds=E.size(E.rotate(item(selected).cells,rotation));
    const anchor={x:Math.min(pointer.anchor.x,bounds.w-1),y:Math.min(pointer.anchor.y,bounds.h-1)};
    preview=null;
    if(inBoard(x,y)){
      const point=gridPoint(x,y);
      const raw={x:point.x-anchor.x,y:point.y-anchor.y,rotation};
      preview=E.shove(game.level,game.placements,selected,raw)?raw:E.snap(game.level,game.placements,selected,raw,point);
    }
    const angle=preview?.rotation??rotation;
    const b=angle===rotation?bounds:E.size(E.rotate(item(selected).cells,angle));
    const ghost=$('drag-ghost');ghost.hidden=false;
    if(pointer.drawn!==angle){ghost.innerHTML=Art.piece(item(selected),angle);pointer.drawn=angle;}
    const rect=$('board').getBoundingClientRect();
    const gx=preview?rect.left+1+preview.x*cell:x-(anchor.x+.5)*cell;
    const gy=preview?rect.top+1+preview.y*cell:y-(anchor.y+.5)*cell;
    Object.assign(ghost.style,{width:b.w*cell+'px',height:b.h*cell+'px',opacity:preview?'.54':'.91',transform:`translate(${gx}px,${gy}px)`});
    drawPreview();
  }
  function boardTap(x,y) {
    if(!selected)return;const point=gridPoint(x,y);
    if(hintTarget&&E.cellsFor(game.level,selected,hintTarget).some(p=>p[0]===point.x&&p[1]===point.y))place(hintTarget);
    else place(point);
  }
  document.querySelector('.packing-desk').addEventListener('pointerdown',event=>{
    if(event.button!==0||!event.isPrimary||closing||$('dialog').open||pointer)return;
    const card=event.target.closest('[data-item]'),onBoard=event.target.closest('#board');
    if(!card&&!onBoard)return;
    const id=card?.dataset.item,inventory=!!event.target.closest('#inventory');
    let mode='tap',anchor={x:0,y:0};
    if(card&&(inventory||!selected||selected===id)) {
      const alreadySelected=selected===id;
      if(selected!==id)choose(id);
      mode=inventory?'inventory':alreadySelected?'selected-pickup':'pickup';
      const cells=E.rotate(item(id).cells,rotation),bounds=E.size(cells);
      if(inventory) anchor={x:Math.floor(bounds.w/2),y:Math.floor(bounds.h/2)};
      else {const p=gridPoint(event.clientX,event.clientY),placed=game.placements[id];anchor={x:p.x-placed.x,y:p.y-placed.y};}
    }
    pointer={id:event.pointerId,mode,anchor,startX:event.clientX,startY:event.clientY,x:event.clientX,y:event.clientY,dragging:false};
    document.querySelector('.game-shell').setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  document.addEventListener('pointermove',event=>{
    if($('dialog').open||closing||!event.isPrimary)return;if(pointer&&event.pointerId===pointer.id) {
      if(!pointer.dragging&&pointer.mode!=='tap'&&Math.hypot(event.clientX-pointer.startX,event.clientY-pointer.startY)>5){pointer.dragging=true;hintTarget=clue=null;}
      if(pointer.dragging){event.preventDefault();updatePointer(event.clientX,event.clientY);}return;
    }
    if(selected&&!hintTarget&&inBoard(event.clientX,event.clientY)) {preview=gridPoint(event.clientX,event.clientY);drawPreview();}
  },{passive:false});
  document.addEventListener('pointerup',event=>{
    if(!pointer||pointer.id!==event.pointerId)return;
    const previous=pointer;
    if(previous.dragging) {
      updatePointer(event.clientX,event.clientY);
      if(preview)place(preview);
      else if(previous.mode.endsWith('pickup')) {
        const r=$('inventory').getBoundingClientRect();
        if(event.clientX>=r.left&&event.clientX<=r.right&&event.clientY>=r.top&&event.clientY<=r.bottom)remove();
        else setStatus('invalid');
      }
    } else if((previous.mode==='tap'||previous.mode==='selected-pickup')&&inBoard(event.clientX,event.clientY))boardTap(event.clientX,event.clientY);
    cancelPointer();drawPreview();
  });
  document.addEventListener('pointercancel',event=>{if(event.pointerId===pointer?.id){cancelPointer();preview=hintTarget;drawPreview();}});
  document.querySelector('.packing-desk').addEventListener('click',event=>{
    // Keyboard and assistive-tech button activation have no pointer sequence.
    if(event.detail===0) {const card=event.target.closest('[data-item]');if(card){choose(card.dataset.item);$('board').focus({preventScroll:true});}}
  });
  $('board').addEventListener('pointerleave',()=>{if(!pointer&&!hintTarget){preview=null;drawPreview();}});
  $('rotate').addEventListener('click',rotate);$('remove').addEventListener('click',remove);$('undo').addEventListener('click',undo);$('reset').addEventListener('click',reset);
  $('mobile-rotate').addEventListener('click',rotate);$('mobile-remove').addEventListener('click',remove);
  $('sound').addEventListener('click',()=>{saved.sound=!saved.sound;save('sound');render();if(saved.sound)sound();else audio?.suspend().catch(()=>{});});
  document.addEventListener('keydown',event=>{
    if($('dialog').open||closing||event.target.matches('input,textarea,select'))return;
    if(event.altKey)return;
    if(event.ctrlKey||event.metaKey){
      if(!event.shiftKey&&event.key.toLowerCase()==='z'){event.preventDefault();undo();}
      return;
    }
    const focusedItem=event.target.closest('[data-item]');
    if(focusedItem&&(event.key==='Enter'||event.key===' ')){event.preventDefault();choose(focusedItem.dataset.item);$('board').focus({preventScroll:true});return;}
    if(event.key==='Escape'){cancelSelection();return;}
    if(!selected)return;
    if(event.key.toLowerCase()==='r'){event.preventDefault();rotate();}
    if(event.key==='Delete'||event.key==='Backspace'){event.preventDefault();remove();}
    if(event.key==='Enter'&&event.target===$('board')){event.preventDefault();place(preview||{x:0,y:0});}
    const vector={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
    if(vector){event.preventDefault();hintTarget=clue=null;preview=preview||game.placements[selected]||{x:0,y:0};preview={x:Math.max(0,Math.min(game.level.width-1,preview.x+vector[0])),y:Math.max(0,Math.min(game.level.height-1,preview.y+vector[1]))};drawPreview();$('board').focus({preventScroll:true});}
  });

  $('hint').onclick=()=>{
    if(closing)return;cancelPointer();
    if(!clue){
      const tip=E.hint(game.level,game.placements);
      if(!tip)return;
      choose(tip.remove||tip.id);
      if(tip.remove){setStatus('hintMove',{itemId:tip.remove});return;}
      clue=tip;rotation=tip.rotation;
      render();setStatus('clue',{itemId:tip.id});return;
    }
    run.shown=true;save();hintTarget=clue;preview=clue;clue=null;
    render();setStatus('hintReady');$('board').focus({preventScroll:true});
  };
  function showDialog(mode){
    if(closing)return;
    cancelPointer();dialogMode=mode;renderDialog();
    if(!$('dialog').open)$('dialog').showModal();
    $('dialog').scrollTop=0;
  }
  function closeDialog(){$('dialog').close();dialogMode='';}
  function button(label,action,id='',cls=''){
    const b=document.createElement('button');b.type='button';b.textContent=label;
    if(id)b.id=id;b.className=cls;b.onclick=action;return b;
  }
  function pageHeader(l){
    return `<div class="ticket"><img src="trip-${l.theme}.webp" alt=""><div><small>${l.day||t('stage'+(l.chapter||0))}</small><strong>${t('theme_'+l.theme)}</strong><span>${t('story_'+l.theme)}</span></div></div>`;
  }
  function renderDialog(){
    const content=$('dialog-content'),l=game.level;
    content.replaceChildren();$('dialog').dataset.mode=dialogMode;
    const title=$('dialog-title');
    if(dialogMode==='help'){
      title.textContent=t('help');
      const w=l.wrap;
      const pair=w?['glass','pad','hard'].filter(k=>w[k]).map(k=>Art.badge(l,w[k])+' '+itemName(w[k])).join('　'):'';
      const icons=l.order.map((id,i)=>(i+1)+' '+itemName(id)).join(' ↓ ');
      const details=[];
      if(icons)details.push(`<b>${icons}</b><br>${t('orderRule')}`);
      if(pair)details.push(`<b>${pair}</b><br>${t('cushion',{n:w.need})} ${w.hard?t('separate'):''}`);
      if(l.blocked.length)details.push(t('wheel'));
      content.innerHTML=`${details.length?`<div class="guide">${details.map(s=>'<p>'+s+'</p>').join('')}</div>`:''}
        <ol class="help-list">${['help1','help2','snapRule','push','help3','clueRule','help4'].map(key=>'<li>'+t(key)+'</li>').join('')}</ol>`;
      content.append(button(t('gotIt'),closeDialog,'','primary-button'));
    }else if(dialogMode==='pause'){
      title.textContent=t('pause');
      content.innerHTML=pageHeader(l)+`<p class="summary">${t('moves',{n:run.moves})} · ${t('packed',{n:Object.keys(game.placements).length,total:l.pieces.length})}</p>`+
        (volatile?`<p>${t('storage')}</p>`:'');
      content.append(button(t('resume'),closeDialog,'resume','primary-button'),button(t('trips'),()=>showDialog('trips')));
      const back=document.createElement('a');back.href=I.withLanguage('../../games.html');back.textContent=I.t('common.back');back.className='back';content.append(back);
    }else if(dialogMode==='trips'||dialogMode==='album'){
      const album=dialogMode==='album';
      title.textContent=t(album?'album':'trips');
      const tabs=document.createElement('div');tabs.className='tabs';
      tabs.append(button(t(album?'trips':'album'),()=>showDialog(album?'trips':'album'),'album-tab'),
        button(t('daily')+' · '+today().slice(5),()=>loadLevel(today()),'daily-tab'));
      content.append(tabs);
      const info=document.createElement('p');info.className='summary';
      info.textContent=album?t('clueRule'):t('tripIntro');content.append(info);
      if(album){
        const book=document.createElement('div');book.className='album';
        const ordered=[...Object.keys(saved.days).sort().reverse(),...E.levels.keys()].filter(i=>saved.records[i]||saved.completed.includes(i));
        if(!ordered.length)info.textContent=t('empty');
        for(const i of ordered){
          const level=levelAt(i),record=saved.records[i];
          const card=button('',()=>loadLevel(i),'','memory');
          card.dataset.memory=i;
          card.innerHTML=`<small>${level.day||'№ '+(i+1)}　${record?.star?'★':'✓'}</small>
            ${record?Art.snapshot(level,record.layout):`<img class="itinerary" src="trip-${level.theme}.webp" alt="">`}
            <strong>${t('theme_'+level.theme)}</strong><small>${record?.moves?t('best',{n:record.moves}):t('visited')}</small>`;
          book.append(card);
        }
        content.append(book);
      }else{
        for(let stage=0;stage<5;stage++){
          const line=document.createElement('section');line.className='chapter-row';
          const heading=document.createElement('h3');heading.textContent=t('stage'+stage);line.append(heading);
          for(let theme=0;theme<6;theme++){
            const i=stage*6+theme,done=saved.completed.includes(i),l=E.levels[i];
            const b=button('',()=>loadLevel(i),'','trip-card'+(i===index?' current':''));
            b.dataset.level=i;b.title=t('theme_'+theme)+' · '+t(i===index?'current':done?'visited':'visit');
            b.setAttribute('aria-label',(i+1)+' '+b.title);
            b.innerHTML=`<img src="trip-${theme}.webp" alt=""><span>${String(i+1).padStart(2,'0')}</span>${done?`<b>${saved.records[i]?.star?'★':'✓'}</b>`:Object.keys(saved.drafts[i]||{}).length?'<b>…</b>':''}`;
            line.append(b);
          }
          content.append(line);
        }
      }
    }else if(dialogMode==='win'){
      const all=saved.completed.length===E.levels.length&&!l.day;
      title.textContent=t('complete');
      const wrap=document.createElement('div');wrap.className='win-card';
      wrap.innerHTML=`<div class="stamp-art"><img class="packed-trunk" src="./trunk.webp" alt=""><span>${run.shown?'✓':'★'}</span></div>
        <h3>${t(all?'allTitle':'winTitle')}</h3><p>${l.day?l.day+' · ':''}${t(all?'allText':'winText',{trip:t('theme_'+l.theme)})}</p>
        <div class="win-progress">${t('moves',{n:run.moves})} · ${t('best',{n:saved.records[index].moves})} · ${saved.completed.length}/30</div>
        <p>${t('clueRule')}</p>`;
      wrap.append(button(t(all||l.day?'viewTrips':'next')+' →',()=>{
        if(all||l.day){showDialog('trips');return;}
        let next=(index+1)%E.levels.length;
        while(saved.completed.includes(next))next=(next+1)%E.levels.length;
        loadLevel(next);
      },'next-trip','primary-button'),button(t('replay'),()=>{
        closeDialog();game=new E.Game(l);run={moves:0,shown:false};change();setStatus('idle');
      },'replay'),button(t('album'),()=>showDialog('album'),'view-album'));
      content.append(wrap);
    }
  }
  for(const [id,mode] of Object.entries({help:'help',rules:'help',pause:'pause',trips:'trips','quick-trips':'trips'})){
    $(id).onclick=()=>showDialog(mode);
  }
  $('daily').onclick=()=>{if(!closing)loadLevel(today());};
  $('close-dialog').onclick=closeDialog;
  $('dialog').addEventListener('cancel',()=>{dialogMode='';});
  $('close-case').onclick=()=>{
    if(closing||!ready())return;
    cancelPointer();clearSelection();closing=true;render();$('suitcase').classList.add('closing');sound('win');
    if(validIndex(index)&&!saved.completed.includes(index))saved.completed.push(index);
    const old=saved.records[index];
    const best=!old?.moves||run.moves<=old.moves;
    saved.records[index]={layout:best?structuredClone(game.placements):old.layout,moves:best?run.moves:old.moves,star:old?.star||!run.shown};
    save();clearTimeout(closeTimer);
    closeTimer=setTimeout(()=>{closing=false;$('suitcase').classList.remove('closing');render();showDialog('win');},450);
  };
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelPointer();audio?.suspend().catch(()=>{});if(volatile)save();if(!$('dialog').open)showDialog('pause');}
    else render();
  });
  window.addEventListener('pagehide',()=>{if(volatile)save();});
  window.addEventListener('blur',cancelPointer);
  window.addEventListener('boopland:languagechange',()=>{render();setStatus(statusKey,statusValues);if($('dialog').open)renderDialog();fit();});
  let resizeFrame=0;
  new ResizeObserver(()=>{cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(fit);}).observe($('case-space'));
  $('buddy').innerHTML=Art.bird;
  render();fit();setStatus(ready()?'ready':'idle');
})();
