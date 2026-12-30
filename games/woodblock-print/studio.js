(()=>{
  'use strict';
  const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  const {works,inks}=WoodArt;
  const {draft,used,freeId,limit,clone,slot}=Press;
  const $=id=>document.getElementById(id),surface=$('surface'),dialog=$('dialog');
  const t=(key,values)=>BooplandI18n.t('woodblock.'+key,values);
  const svg=(body,attr='')=>'<svg viewBox="0 0 240 280" '+attr+'>'+body+'</svg>';
  const button=(action,label,extra='')=>'<button data-act="'+action+'" '+extra+'>'+label+'</button>';
  const pressed=v=>'aria-pressed="'+!!v+'"';
  const letter=(w,id)=>String.fromCharCode(65+w.rack.indexOf(id));
  const pins=[[21,24],[218,255]];
  const marks=(paths)=>pins.map(([x,y])=>'<g transform="translate('+x+' '+y+')" fill="none">'+paths+'</g>').join('');
  const fixed=marks('<circle r="8" stroke-width="1.2"/><path d="M-12 0H12M0 -12V12" stroke-width="1.2"/>');
  const moving=marks('<path d="M-6 0H6M0 -6V6" stroke-width="2.4"/><path d="M0 -6l6 6-6 6-6-6z" stroke-width="1"/>');
  const zoom=document.querySelector('.zoom');
  let storage, published;
  try{storage=pageStorage();published=storage.getItem(Press.keys.save);}catch{}
  const data=Press.read(storage);
  if (window.BooplandFeed) {
    const index = window.BooplandFeed.pick(works.length);
    data.active = slot('copy', index);
    data.books[data.active] = Press.fresh(index, 'copy');
  }
  let b=data.books[data.active],drag=null,hold=null,view='',edit=null,pen=null,tool='cut',width=7,source=freeId,chosen=0;
  let lastPrint=-Infinity,noticeTimer,saveTimer,volatile=false,group=b.index===freeId?0:Math.floor(b.index/4);
  const free=()=>b.mode==='free',trial=()=>b.mode==='trial',work=()=>works[b.index],p=()=>draft(b);
  const hiddenProof=()=>trial()&&!b.done&&b.layers.length>0&&b.peek!==b.layers.length;
  const name=book=>book.mode==='free'?t('free'):t(works[book.index].name);
  const isCollected=()=>data.album.some(a=>a.index===b.index&&a.mode===b.mode&&JSON.stringify(a.layers)===JSON.stringify(b.layers));
  function notice(key){
    const n=$('notice');n.dataset.notice=key;n.textContent=t(key);n.hidden=false;
    (dialog.open?dialog:document.body).append(n);
    clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.hidden=true,2400);
  }
  function save(checkpoint=false){
    clearTimeout(saveTimer);
    try{
      // Re-read both records if this page could not see them at startup.
      const recovering=published===undefined;
      let priorSave=published, priorLegacy;
      if(recovering){
        storage=pageStorage();
        priorSave=storage.getItem(Press.keys.save);
        priorLegacy=storage.getItem(Press.keys.legacy);
        if(checkpoint && (priorSave!==null || priorLegacy!==null))return;
        const prior=Press.read({getItem:key=>key===Press.keys.save?priorSave:priorLegacy});
        if(!Press.recover(data,prior))throw new Error('A different draft occupies this slot.');
      }
      if(checkpoint && storage.getItem(Press.keys.save)!==priorSave)return;
      const raw=JSON.stringify(data),best=JSON.stringify(data.best);
      if(recovering && storage.replaceItem){
        storage.replaceItem(Press.keys.save,priorSave,raw);
        storage.replaceItem(Press.keys.legacy,priorLegacy,best);
      }else{
        storage.setItem(Press.keys.save,raw);
        storage.setItem(Press.keys.legacy,best);
      }
      published=raw;
      if(volatile && $('notice').dataset.notice==='session')$('notice').hidden=true;
      volatile=false;
    }catch{if(!volatile)notice('session');volatile=true;}
    $('status').textContent=(volatile?'⚠ ':'')+t(free()?'free':trial()?'trial':'progress');
  }
  function later(){clearTimeout(saveTimer);saveTimer=setTimeout(()=>save(true),220);}
  function activate(mode,index,reset=false,custom){
    cancelInputs();lastPrint=-Infinity;dialog.close();
    const key=slot(mode,index);data.active=key;
    if(custom||reset||!data.books[key])data.books[key]=custom||Press.fresh(index,mode,reset);
    b=data.books[key];
    if(!free())group=Math.floor(index/4);
    render();surface.focus({preventScroll:true});
  }
  function result(){
    const done=b.done;
    $('settings').hidden=done;$('result').hidden=!done;
    if(!done)return;
    $('score').textContent='✓';$('scores').replaceChildren();
    if(!free()){
      const {scores,total}=Press.assess(b),records=trial()?data.records:data.best;
      records[b.index]=Math.max(records[b.index]||0,total);
      $('score').textContent=total+'/100';
      $('scores').innerHTML=Object.entries(scores).map(([k,v])=>'<div><span>'+t(k)+'</span><b>'+v+'/'+Press.weights[k]+'</b></div>').join('');
    }
    $('revise').hidden=trial();
    $('next').textContent=t(free()||b.index===works.length-1?'gallery':'next');
    $('collect').disabled=isCollected();
    $('collect').textContent=t($('collect').disabled?'collected':'collect');
  }
  function guide(){
    if(b.done){
      if(free())return t('saveTip');
      const {scores}=Press.assess(b);
      const misses=Object.keys(scores).filter(k=>scores[k]!==Press.weights[k]);
      return misses.length?t('review')+' · '+misses.map(k=>t(k)).join(' / '):t('done');
    }
    if(free())return t('freeTip');
    if(trial())return t(!b.layers.length?'remember':hiddenProof()?b.peek===-1?'recall':'blind':'lastLook');
    return t(b.index===0&&!b.layers.length?'tip0':b.index<4?'inspect':b.index<12?'blendTip':'thinTip');
  }
  function update(){
    if(b.done)return;
    const a=p();
    $('live').setAttribute('transform',Paper.transform(a));
    if(!free()){
      // Keep an indicator at the paper edge while the actual pin is off-sheet.
      const r=a.angle*Math.PI/180;
      $('sights').childNodes.forEach((node,i)=>{
        const [x,y]=pins[i],dx=x-120,dy=y-140;
        const u=120+a.x+dx*Math.cos(r)-dy*Math.sin(r),v=140+a.y+dx*Math.sin(r)+dy*Math.cos(r);
        node.setAttribute('transform','translate('+limit(u,7,233)+' '+limit(v,7,273)+') rotate('+a.angle+')');
      });
    }
    $('angle').textContent='X '+a.x+'   Y '+a.y+'   '+(a.angle>0?'+':'')+a.angle+'°';
    const ready=!a.x&&!a.y&&!a.angle;
    $('surface').classList.toggle('fit',ready);
    $('register').textContent=free()?a.scale+'%':ready?'✓':(a.x>0?'←':a.x<0?'→':'')+(a.y>0?'↑':a.y<0?'↓':'')+(a.angle>0?'↶':a.angle<0?'↷':'');
    $('register').classList.toggle('fit',ready&&!free());
  }
  const turnGrip='<g data-turn-grip transform="translate(217 23)" stroke="#805135" fill="#fff1ce">'+
    '<circle r="16" stroke-width="1.4"/><path d="M7 1a8 8 0 1 1-2-7M0-5l6 1-1-6" fill="none" stroke-width="2.2"/>'+
    '<circle r="23" fill="transparent" stroke="none"/></g>';
  function paper(){
    const mask=hiddenProof(),a=p();
    const carving=free()&&!b.done;
    $('proof-label').textContent=t(carving?'carve':free()?'sheet':mask&&b.peek===-1?'peek':mask?'blind':'proof')+'  ⊕';
    $('reference').classList.toggle('mono',mask);
    $('reference').innerHTML=carving?Paper.layer({...a,x:0,y:0,angle:0,scale:100,flip:false},true):
      free()?Paper.print(b):Paper.frames+Paper.proof(b);
    document.querySelector('.sample').hidden=free()&&b.done;
    zoom.setAttribute('aria-label',t(carving?'carve':mask&&b.peek===-1?'peek':'zoom'));
    surface.innerHTML=(free()?'':Paper.frames)+Paper.print(b)+(b.done?'':(free()?'':'<g stroke="#476354">'+fixed+'</g>')+
      '<g id="live"><g opacity=".8">'+Paper.layer({...a,x:0,y:0,angle:0,scale:100,flip:false})+'</g></g>'+(free()?'':'<g id="sights">'+moving+'</g>'+turnGrip));
    $('register').textContent='';update();
  }
  function swatch(k,active,attr){
    return '<button class="swatch" '+attr+' style="--pigment:'+inks[k]+'" title="'+t(k)+'" aria-label="'+t(k)+'" '+pressed(active)+'><span>'+(active?'✓':'')+'</span></button>';
  }
  const inkName=a=>t(a.ink)+(a.ink===a.to?'':(a.axis==='r'?' → ':' ↓ ')+t(a.to))+(a.thin?' · '+t('thin'):'');
  function rack(){
    const a=p(),w=work();
    if(free()){
      $('blocks').innerHTML=button('drawer','▦ '+t('choose'))+button('shrink','−','aria-label="'+t('smaller')+'"')+button('grow','+','aria-label="'+t('larger')+'"')+button('flip','◀│▷',pressed(a.flip)+' aria-label="'+t('flip')+'"');
      $('block-code').textContent=a.scale+'%';
    }else{
      $('blocks').innerHTML=w.rack.map(id=>{
        const l=letter(w,id),label=t('blockLabel',{letter:l});
        return '<button class="plate" data-block="'+id+'" '+(used(b,id)?'disabled':'')+' aria-label="'+label+'" title="'+label+'" '+pressed(a.id===id)+'>'+
          svg('<g>'+w.blocks[id]+'</g>','aria-hidden="true" color="#684833"')+'<em>'+l+'</em></button>';
      }).join('');
      $('blocks').querySelectorAll('svg').forEach(el=>{
        const box=el.firstChild.getBBox();
        if(box.width&&box.height)el.setAttribute('viewBox',[box.x-7,box.y-6,box.width+14,box.height+12].join(' '));
      });
      $('block-code').textContent=letter(w,a.id);
    }
    $('inks').innerHTML=Press.names.slice(0,4).map(k=>swatch(k,a.ink===k&&a.to===k&&!a.thin,'data-ink="'+k+'"')).join('');
    $('ink-name').textContent=inkName(a);
    $('mix').querySelector('i').style.background=Paper.css(a);
    $('undo').disabled=!b.layers.length;
    $('undo').hidden=trial();
    $('finish').hidden=!free();
    $('finish').disabled=!b.layers.length;
  }
  function render(){
    const n=free()?Press.maxLayers:work().blocks.length;
    document.body.dataset.mode=b.mode;
    $('work-name').textContent=name(b);
    $('folio').textContent=free()?'✧':String(b.index+1).padStart(2,'0')+' / '+works.length;
    for(const k of ['free','trial'])$(k).setAttribute('aria-pressed',b.mode===k);
    $('progress').innerHTML=(free()?'':Array.from({length:n},(_,i)=>'<i class="'+(i<b.layers.length?'on':'')+'"></i>').join(''))+'<b>'+b.layers.length+' / '+n+'</b>';
    $('tip').textContent=guide();
    result();paper();if(!b.done)rack();
    save();
  }
  function move(dx,dy,da){
    if(b.done||dialog.open||drag)return;
    lastPrint=-Infinity;
    const a=p(),x=free()?110:32,y=free()?130:32;
    a.x=limit(a.x+dx,-x,x);a.y=limit(a.y+dy,-y,y);
    a.angle=free()?((a.angle+da+540)%360)-180:limit(a.angle+da,-18,18);
    update();later();
  }
  function point(e,el){
    const pt=el.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
    return pt.matrixTransform(el.getScreenCTM().inverse());
  }
  function endDrag(cancel=false){
    if(!drag)return;
    const {id,x,y,angle,turn}=drag;drag=null;
    if(cancel)Object.assign(p(),{x,y,angle});
    else if(!turn&&!free()&&Math.hypot(p().x,p().y)<=3)Object.assign(p(),{x:0,y:0});
    surface.classList.remove('dragging');
    if(surface.hasPointerCapture(id))surface.releasePointerCapture(id);
    update();later();
  }
  function stopHold(){if(hold){clearTimeout(hold.timer);hold=null;}}
  function cancelInputs(){
    endDrag(true);stopHold();
    if(pen)$('board')?.querySelector('mask')?.lastChild.remove();
    pen=null;
  }
  surface.addEventListener('pointerdown',e=>{
    if(b.done||drag||hold||e.button!==0||!e.isPrimary)return;
    surface.focus({preventScroll:true});
    lastPrint=-Infinity;
    drag={id:e.pointerId,pt:point(e,surface),x:p().x,y:p().y,angle:p().angle,
      turn:!!e.target.closest('[data-turn-grip]')};
    surface.setPointerCapture(e.pointerId);surface.classList.add('dragging');
  });
  function slide(e){
    if(e.pointerId!==drag?.id)return;
    const q=point(e,surface),x=free()?110:32,y=free()?130:32;
    if(drag.turn){
      const bearing=a=>Math.atan2(a.y-140-drag.y,a.x-120-drag.x);
      const d=bearing(q)-bearing(drag.pt);
      p().angle=limit(drag.angle+Math.round(Math.atan2(Math.sin(d),Math.cos(d))*180/Math.PI),-18,18);
      update();
      return;
    }
    p().x=limit(Math.round(drag.x+q.x-drag.pt.x),-x,x);
    p().y=limit(Math.round(drag.y+q.y-drag.pt.y),-y,y);
    update();
  }
  surface.addEventListener('pointermove',slide);
  surface.addEventListener('pointerup',e=>{if(e.pointerId===drag?.id){slide(e);endDrag();}});
  for(const event of ['pointercancel','lostpointercapture'])surface.addEventListener(event,e=>{if(e.pointerId===drag?.id)endDrag(true);});
  function jog(btn){
    move(+btn.dataset.dx||0,+btn.dataset.dy||0,+btn.dataset.turn||0);
  }
  const pad=document.querySelector('.move-row');
  pad.addEventListener('pointerdown',e=>{
    const btn=e.target.closest('button');
    if(!btn||!e.isPrimary||e.button!==0||hold||drag)return;
    btn.setPointerCapture(e.pointerId);
    jog(btn);
    hold={id:e.pointerId};
    function tick(){if(hold){jog(btn);hold.timer=setTimeout(tick,65);}}
    hold.timer=setTimeout(tick,350);
  });
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(ev,e=>{if(e.pointerId===hold?.id)stopHold();});
  function stamp(){
    if(b.done||drag||hold||performance.now()-lastPrint<280)return;
    if(!Press.stamp(b))return show('carve');
    render();lastPrint=performance.now();
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      $('baren').animate([{opacity:0,transform:'translate(-40%,-90%) rotate(-15deg)'},{opacity:1,transform:'translate(-50%,-50%)'},{opacity:.9,transform:'translate(-59%,-44%) rotate(8deg)'},{opacity:0,transform:'translate(-35%,-70%)'}],{duration:420});
    }
    (b.done?$('collect'):surface).focus({preventScroll:true});
  }
  function undo(){
    if(drag||trial()||!b.layers.length)return;
    lastPrint=-Infinity;
    Press.undo(b);render();surface.focus({preventScroll:true});
  }
  $('settings').addEventListener('click',e=>{
    const btn=e.target.closest('button');
    if(!btn||btn.disabled||b.done||drag)return;
    if(btn.id!=='print')lastPrint=-Infinity;
    const d=btn.dataset;
    if(d.block!==undefined){b.selected=+d.block;render();$('blocks').querySelector('[aria-pressed=true]').focus({preventScroll:true});}
    else if(d.ink){Object.assign(p(),Press.recipe(d.ink));render();$('inks').querySelector('[aria-pressed=true]').focus({preventScroll:true});}
    else if(d.dx||d.turn){if(e.detail===0)jog(btn);}
    else if(btn.id==='undo')undo();
    else if(btn.id==='print')stamp();
    else if(btn.id==='finish'){b.done=true;render();}
    else if(btn.id==='mix')show('mix');
    else if(d.act==='drawer')show('drawer');
    else if(d.act==='flip'){p().flip=!p().flip;render();}
    else if(d.act==='grow'||d.act==='shrink'){p().scale=limit(p().scale+(d.act==='grow'?10:-10),35,180);render();}
  });
  window.addEventListener('keydown',e=>{
    if(dialog.open||e.ctrlKey||e.metaKey||e.altKey)return;
    const key=e.key.toLowerCase();
    const moves={arrowleft:[-1,0,0],arrowup:[0,-1,0],arrowdown:[0,1,0],arrowright:[1,0,0],q:[0,0,-1],e:[0,0,1]};
    if(Object.hasOwn(moves,key)&&!b.done){e.preventDefault();surface.focus({preventScroll:true});move(...moves[key]);}
    else if(key==='z'){e.preventDefault();if(!e.repeat)undo();}
    else if(key==='escape'&&!e.repeat){e.preventDefault();if(drag)endDrag(true);else show('pause');}
    else if(key===' '&&!e.target.closest('a,button')&&!b.done){e.preventDefault();if(!e.repeat)stamp();}
  });

  // Album views are paged by theme, keeping at most six full impressions live.
  let page=0,step=-1,reflect=0;
  function catalogue(){
    const shelf=view==='album';
    const nav='<div class="tabs">'+button('gallery',t('gallery')+' '+data.best.filter(n=>n!=null).length+'/24',pressed(!shelf))+button('album',t('album')+' '+data.album.length+'/48',pressed(shelf))+'</div>';
    const max=shelf?Math.ceil(data.album.length/6):6;
    const i=shelf?page:group;
    const pager='<div class="pager">'+button('prev','‹','aria-label="'+t('left')+'"')+'<b>'+(shelf?'':t('theme'+i)+' · ')+(i+1)+' / '+max+'</b>'+button('more','›','aria-label="'+t('right')+'"')+'</div>';
    if(shelf&&!max)return nav+'<p>'+t('empty')+'</p>';
    const cards=shelf?data.album.slice(i*6,i*6+6).map((a,n)=>button('view',svg(Paper.print(a))+'<strong>'+name(a)+'</strong><small>'+(a.mode==='free'?'× '+a.layers.length:t(a.mode)+' · '+Press.assess(a).total)+'</small>','data-item="'+(i*6+n)+'"')):
      works.slice(i*4,i*4+4).map((w,n)=>{
        const id=i*4+n,book=data.books['copy-'+id],score=data.best[id],record=data.records[id];
        return button('work',svg(Paper.proof({index:id,mode:'copy'}))+'<strong>'+(id+1)+' · '+t(w.name)+'</strong><small>'+
          (book&&!book.done&&book.layers.length?book.layers.length+'/'+w.blocks.length+' · ':'')+(score==null?t('noBest'):t('best',{n:score}))+(record!=null?'   ☆ '+record:'')+'</small>',
          'data-work="'+id+'" aria-current="'+(id===b.index&&!trial())+'"');
      });
    return nav+pager+'<div class="gallery-grid">'+cards.join('')+'</div>';
  }
  function recipeRows(){
    return work().blocks.map((_,i)=>{
      const a=Press.target(b,i);
      const actual=b.layers[i];
      let review='';
      if(b.done){
        const errors=[];
        if(actual.id!==i)errors.push(t('seq')+' '+(b.layers.findIndex(layer=>layer.id===i)+1));
        const same=b.layers.find(p=>p.id===i);
        if(Math.hypot(same.x,same.y)>(trial()?0:2))errors.push('X '+same.x+' Y '+same.y);
        if(Math.abs(same.angle)>(trial()?0:1))errors.push(same.angle+'°');
        if(Press.inkMatch(same,a)<1)errors.push(t('pigment'));
        review=errors.length?'<small>× '+errors.join(' · ')+'</small>':'<em>✓</em>';
      }
      const label='<strong>'+letter(work(),i)+'</strong><i style="background:'+Paper.css(a)+'"></i><span>'+inkName(a)+(a.ink===a.to?'':' · '+a.mid+'%')+'</span>'+review;
      return '<li>'+button('step',label,'data-step="'+i+'" '+pressed(step===i))+'</li>';
    }).join('');
  }
  function mixer(){
    const row=(k)=>'<div class="mix-row"><b>'+t(k)+' · '+t(edit[k])+'</b><div>'+Press.names.map(v=>swatch(v,edit[k]===v,'data-act="color" data-end="'+k+'" data-color="'+v+'"')).join('')+'</div></div>';
    const choice=(k,s,v,attr='')=>button('adjust',s,'data-prop="'+k+'" data-val="'+v+'" '+attr+' '+pressed(edit[k]===v));
    return '<div class="mix-preview">'+svg(Paper.layer({...edit,x:0,y:0,angle:0,scale:100,flip:false}))+
      '<div><div class="wash" style="background:'+Paper.css(edit)+';opacity:'+(edit.thin?.52:1)+'"></div>'+inkName(edit)+'</div></div>'+
      row('ink')+row('to')+'<div class="options">'+button('flat',t('flat'),pressed(edit.ink===edit.to))+button('swap','⇄','aria-label="'+t('swap')+'"')+
      choice('axis','↓','d','aria-label="'+t('down')+'"')+choice('axis','→','r','aria-label="'+t('right')+'"')+
      button('thin',t('thin'),pressed(edit.thin))+'</div><div class="options"><span>'+t('mid')+'</span>'+
      [25,50,75].map(m=>choice('mid',m+'%',m)).join('')+'</div>'+button('apply',t('apply'),'class="primary full"');
  }
  function drawer(){
    return '<select id="source" aria-label="'+t('choose')+'">'+[freeId,...works.keys()].map(i=>'<option value="'+i+'" '+(i===source?'selected':'')+'>'+(i===freeId?t('motifs'):t(works[i].name))+'</option>').join('')+'</select>'+
      '<div class="drawer">'+Press.blocks[source].map((markup,id)=>button('pick',id===17?t('pen'):svg(markup,'color="#624932"'),'data-id="'+id+'" aria-label="'+t('blockLabel',{letter:id+1})+'"')).join('')+'</div>';
  }
  function carve(){
    const axes='<path d="'+(reflect&1?'M120 0v280':'')+(reflect&2?'M0 140h240':'')+
      '" fill="none" stroke="#fff1c5" stroke-dasharray="6 4" stroke-width="2" pointer-events="none"/>';
    return '<div class="engrave">'+svg(Paper.layer({...edit,x:0,y:0,angle:0,scale:100,flip:false},true)+(reflect?axes:''),'id="board" aria-label="'+t('carve')+'"')+
      '<div><div class="options">'+button('cut',t('cut'),pressed(tool==='cut'))+button('pen',t('pen'),pressed(tool==='pen'))+button('lift','↶','aria-label="'+t('undo')+'"')+
      '</div><div class="options">'+[3,7,14].map(w=>button('width','<i style="width:'+w+'px;height:'+w+'px"></i>','aria-label="'+w+'" data-width="'+w+'" '+pressed(width===w))).join('')+'</div>'+
      '<div class="options">'+button('axisX','↔ '+t('reflect'),pressed(reflect&1))+button('axisY','↕ '+t('reflect'),pressed(reflect&2))+'</div>'+
      '<p>'+edit.cuts.length+' / '+Press.maxCuts+'</p>'+button('apply',t('apply'),'class="primary full"')+'</div></div>';
  }
  function content(){
    const a=data.album[chosen];
    switch(view){
      case 'help':return '<ol class="guide-list">'+['guide1','guide2','guide3','blendHelp','scoreHelp','freeHelp','challengeHelp','keys'].map(k=>'<li>'+t(k)+'</li>').join('')+'</ol>';
      case 'pause':return '<p>'+(window.BooplandFeed?.saveNote ?? t(volatile?'session':'saved'))+'</p><div class="options">'+button('restart',t('retry'))+button('back',t('resume'),'class="primary"')+'</div>';
      case 'restart':case 'remove':case 'replace':return '<p>'+t(view==='remove'?'deleteAsk':'resetAsk')+'</p><div class="options">'+button('back',t('close'))+button('confirm',t('apply'),'class="primary"')+'</div>';
      case 'trial':return '<p>'+t('challengeHelp')+'</p><div class="options">'+button('copy',t('copy'))+button('start','☆ '+t('trial'),'class="primary"')+'</div>';
      case 'mix':return mixer();
      case 'gallery':case 'album':return catalogue();
      case 'drawer':return drawer();
      case 'carve':return carve();
      case 'zoom':return '<div class="proof-view"><div class="large-proof '+(hiddenProof()?'mono':'')+'">'+svg(Paper.proof(b))+'</div>'+
        (hiddenProof()?button('back',t('resume'),'class="primary"'):'<div><h3>'+t('recipe')+'</h3><small>'+t('preview')+'</small><ol class="steps">'+recipeRows()+'</ol></div>')+'</div>';
      case 'view':return '<div class="large-proof">'+svg(Paper.print(a))+'</div><div class="options">'+button('remove',t('remove'))+button('export','PNG ↓')+button('remix',t('remix'),'class="primary"')+'</div>';
    }
  }
  function fill(){
    const title=view==='zoom'?name(b):view==='view'?name(data.album[chosen]):({help:t('guide'),restart:t('retry'),replace:t('remix')})[view]||t(view);
    $('dialog-title').textContent=title;dialog.dataset.view=view;
    const pane=$('dialog-content');
    const focused=document.activeElement?.dataset;
    pane.innerHTML=content();
    if(window.BooplandFeed && ['help','gallery','album'].includes(view)){
      const note=document.createElement('p');
      note.textContent=window.BooplandFeed.saveNote;
      pane.append(note);
    }
    if(view==='zoom'&&step>=0&&!hiddenProof())pane.querySelector('.large-proof svg').innerHTML=work().blocks.slice(0,step+1).map((_,i)=>Paper.layer(Press.target(b,i))).join('');
    if(focused?.act){
      const next=[...pane.querySelectorAll('button')].find(btn=>Object.keys(focused).every(k=>btn.dataset[k]===focused[k]));
      next?.focus({preventScroll:true});
    }
  }
  function show(next){
    cancelInputs();view=next;
    if(view==='mix'||view==='carve'){
      edit=clone(p());if(view==='carve')tool=edit.src===freeId&&edit.id===17?'pen':'cut';
    }
    if(view==='album')page=0;
    if(view==='zoom')step=-1;
    fill();if(!dialog.open)dialog.showModal();
    $('close').focus({preventScroll:true});dialog.scrollTop=0;
  }
  function applyEdit(){
    Object.assign(p(),edit);
    dialog.close();render();
  }
  function collect(){
    if(!b.done||isCollected())return;
    if(data.album.length>=48){show('album');notice('full');return;}
    data.album.unshift(clone(b));render();if(volatile)notice('session');
  }
  function remix(){
    const a=data.album[chosen],book=Press.fresh(freeId,'free');
    book.layers=clone(a.layers);book.done=book.layers.length===Press.maxLayers;
    if(book.done)Press.undo(book);
    activate('free',freeId,false,book);
  }
  async function download(a){
    try{await Paper.download(a);}catch{notice('failed');}
  }
  dialog.addEventListener('change',e=>{if(e.target.id==='source'){source=+e.target.value;fill();$('source').focus();}});
  dialog.addEventListener('click',e=>{
    const d=e.target.closest('button')?.dataset;
    if(e.target===$('close')){dialog.close();return;}
    if(!d?.act)return;
    const k=d.act;
    switch(k){
      case 'back':dialog.close();return;
      case 'album':case 'gallery':case 'remove':case 'restart':show(k);return;
      case 'work':activate('copy',+d.work);return;
      case 'copy':case 'start':activate(k==='copy'?'copy':'trial',free()?group*4:b.index);return;
      case 'view':chosen=+d.item;show('view');return;
      case 'remix':if(data.books.free?.layers.length)show('replace');else remix();return;
      case 'confirm':
        if(view==='remove'){data.album.splice(chosen,1);render();show('album');}
        if(view==='restart')activate(b.mode,b.index,true);
        if(view==='replace')remix();
        return;
      case 'export':download(data.album[chosen]);return;
      case 'prev':case 'more':{
        const delta=k==='prev'?-1:1,max=Math.ceil(data.album.length/6);
        if(view==='gallery')group=(group+delta+6)%6;else page=(page+delta+max)%max;
        break;
      }
      case 'pick':
        b.draft={...Press.freePlate(+d.id,source),ink:p().ink,to:p().to,thin:p().thin,mid:p().mid,axis:p().axis};
        render();if(source===freeId&&+d.id===17)show('carve');else dialog.close();
        return;
      case 'step':
        step=step===+d.step?-1:+d.step;
        dialog.querySelectorAll('[data-step]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.step===step));
        dialog.querySelector('.large-proof svg').innerHTML=step===-1?Paper.proof(b):work().blocks.slice(0,step+1).map((_,i)=>Paper.layer(Press.target(b,i))).join('');
        return;
      case 'color':edit[d.end]=d.color;break;
      case 'flat':edit.to=edit.ink;break;
      case 'swap':[edit.ink,edit.to]=[edit.to,edit.ink];break;
      case 'thin':edit.thin=!edit.thin;break;
      case 'adjust':edit[d.prop]=d.prop==='mid'?+d.val:d.val;break;
      case 'apply':applyEdit();return;
      case 'pen':case 'cut':tool=k;break;
      case 'width':width=+d.width;break;
      case 'axisX':reflect^=1;break;
      case 'axisY':reflect^=2;break;
      case 'lift':edit.cuts.pop();break;
    }
    fill();
  });
  // Chromium may suppress the compatibility click immediately after a fast
  // drag. Accept an unmoved, single-finger button tap at touchend instead.
  // The pad already handles pointerdown and repeat independently.
  let tap=null;
  document.addEventListener('touchstart',e=>{
    const btn=e.target.closest('button'),q=e.touches[0];
    tap=e.touches.length===1&&btn&&!btn.disabled&&!pad.contains(btn)&&!drag&&!pen?
      {btn,x:q.clientX,y:q.clientY,id:q.identifier}:null;
  },{passive:true});
  document.addEventListener('touchmove',e=>{
    const q=e.touches[0];
    if(tap&&Math.hypot(q.clientX-tap.x,q.clientY-tap.y)>12)tap=null;
  },{passive:true});
  document.addEventListener('touchcancel',()=>tap=null);
  document.addEventListener('touchend',e=>{
    const q=e.changedTouches[0],hit=tap;
    tap=null;
    if(!hit||!e.cancelable||hit.id!==q.identifier||e.touches.length)return;
    if(hit.btn.contains(document.elementFromPoint(q.clientX,q.clientY))){
      e.preventDefault();hit.btn.click();
    }
  },{passive:false});
  function draw(e){
    if(e.pointerId!==pen?.id)return;
    const q=point(e,$('board')),pts=pen.stroke.points;
    const a=[limit(Math.round(q.x),0,240),limit(Math.round(q.y),0,280)];
    if(pts.length>=280||pts.length&&Math.hypot(a[0]-pts.at(-1)[0],a[1]-pts.at(-1)[1])<1.5)return;
    pts.push(a);
    $('board').querySelector('mask').lastChild.setAttribute('d',Paper.cutPath(pen.stroke));
  }
  dialog.addEventListener('pointerdown',e=>{
    const el=e.target.closest('#board');
    if(!el||pen||!e.isPrimary||e.button!==0)return;
    if(edit.cuts.length>=Press.maxCuts){notice('cutLimit');return;}
    el.setPointerCapture(e.pointerId);
    pen={id:e.pointerId,stroke:{tool,width,points:[],...(reflect?{reflect}:{})}};
    el.querySelector('mask').insertAdjacentHTML('beforeend',Paper.stroke({tool,width,points:[[0,0]]}));
    draw(e);
  });
  dialog.addEventListener('pointermove',draw);
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])dialog.addEventListener(ev,e=>{
    if(e.pointerId!==pen?.id)return;
    if(ev==='pointerup'){draw(e);edit.cuts.push(pen.stroke);}
    else $('board')?.querySelector('mask')?.lastChild.remove();
    pen=null;
    // Keep the original touch target alive through touchend. Replacing it
    // here can swallow the next tap on a tool or on Apply.
    const count=dialog.querySelector('.engrave p');
    if(count)count.textContent=edit.cuts.length+' / '+Press.maxCuts;
  });
  zoom.onclick=()=>{
    if(free()){if(!b.done)show('carve');return;}
    if(hiddenProof()&&b.peek===-1){b.peek=b.layers.length;render();}
    show('zoom');
  };
  $('collection').onclick=()=>show('gallery');
  $('free').onclick=()=>free()?show('gallery'):activate('free',freeId);
  $('trial').onclick=()=>show('trial');
  $('help').onclick=()=>show('help');
  $('pause').onclick=()=>show('pause');
  $('collect').onclick=collect;
  $('export').onclick=()=>download(b);
  $('revise').onclick=undo;
  $('retry').onclick=()=>activate(b.mode,b.index,true);
  $('next').onclick=()=>free()||b.index===works.length-1?show('gallery'):activate(b.mode,b.index+1);
  dialog.addEventListener('close',()=>{if(!dialog.open){pen=null;view='';}});
  window.addEventListener('boopland:languagechange',()=>{
    cancelInputs();render();if(dialog.open)fill();
    const n=$('notice');
    if(!n.hidden&&n.dataset.notice)n.textContent=t(n.dataset.notice);
  });
  window.addEventListener('blur',()=>{cancelInputs();save(true);});
  window.addEventListener('pagehide',()=>{cancelInputs();save(true);});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelInputs();save(true);if(!dialog.open&&!b.done)show('pause');}});
  window.addEventListener('resize',cancelInputs);
  BooplandI18n.apply();render();
})();
