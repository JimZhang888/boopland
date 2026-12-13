(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const drawing=GusuDrawing;
  const t=(key,values)=>BooplandI18n.t('gusu.'+key,values);
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const {ids,routes}=drawing;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let state, selected, sheetType='', toastMessage='', toastValues={}, toastTimer, sailTimer, sailLock=false;
  const viewport=$('viewport'), map=$('map'), dialog=$('sheet'), range=$('position');
  const camera={x:622,y:377,zoom:1,scale:1,w:900,h:650};
  let gesture=null, touches=new Set(), blocked=false;
  let lastVessel='';
  map.innerHTML=drawing.defs()+drawing.world();
  function currentSpot(id){
    return routes[id].find(step=>!state[step.action]) || routes[id][routes[id].length-1];
  }
  function saveProgress(){
    try{localStorage.setItem('boopland-gusu-progress-v2',JSON.stringify({...state,found:[...state.found],selected,camera:{x:camera.x,y:camera.y,zoom:camera.zoom}}));}catch{}
  }
  function restoreProgress(){
    try{
      const saved=JSON.parse(localStorage.getItem('boopland-gusu-progress-v2'));if(!saved||!Array.isArray(saved.found))return;
      const opened=Object.values(routes).flat().map(s=>s.action);
      for(const key of opened)if(saved[key]===true)state[key]=true;
      state.found=new Set(saved.found.filter(id=>ids.includes(id)));
      selected=ids.includes(saved.selected)?saved.selected:ids[0];
      for(const key of ['x','y','zoom'])if(Number.isFinite(saved.camera?.[key]))camera[key]=saved.camera[key];
      camera.zoom=clamp(camera.zoom,.72,2.2);paint();refresh();frame();
    }catch{}
  }
  function paint(){
    const layers=drawing.dynamic(state);
    if(layers.vessel!==lastVessel){
      $('boat-layer').innerHTML=layers.vessel;lastVessel=layers.vessel;
    }
    $('object-layer').innerHTML=layers.art;
  }
  function frame(initial=false){
    const width=viewport.clientWidth, height=viewport.clientHeight;
    if(!width||!height)return;
    const base=Math.max(.70,height/678,width/1450);
    camera.scale=Math.max(width/drawing.W,height/drawing.H,base*camera.zoom);
    camera.w=width/camera.scale;camera.h=height/camera.scale;
    // Frame the bell and the boat together, including on narrow phones.
    if(initial)camera.x=clamp(routes.cat[0].x+65-camera.w/2,622,746);
    camera.x=clamp(camera.x,camera.w/2,drawing.W-camera.w/2);
    camera.y=clamp(camera.y,camera.h/2,drawing.H-camera.h/2);
    map.setAttribute('viewBox',[camera.x-camera.w/2,camera.y-camera.h/2,camera.w,camera.h].join(' '));
    const run=drawing.W-camera.w;
    range.value=run>1?Math.round(1000*(camera.x-camera.w/2)/run):500;
    range.disabled=run<1;
    $('west').disabled=camera.x<=camera.w/2+.5;
    $('east').disabled=camera.x>=drawing.W-camera.w/2-.5;
    $('in').disabled=camera.zoom>=2.19;$('out').disabled=camera.zoom<=.72;
  }
  function pan(dx,dy=0){camera.x+=dx;camera.y+=dy;frame()}
  function zoom(factor){camera.zoom=clamp(camera.zoom*factor,.72,2.2);frame()}
  function notice(key,values={}){
    clearTimeout(toastTimer);toastMessage=key;toastValues=values;
    $('toast').textContent=t(key,values.name?{name:t(values.name+'.name')}:values);
    $('toast').hidden=false;
    toastTimer=setTimeout(()=>{$('toast').hidden=true;toastMessage=''},2600);
  }
  function entry(id){
    const b=document.createElement('button');
    b.type='button';b.className='entry'+(id===selected?' selected':'')+(state.found.has(id)?' collected':'');
    b.dataset.clue=id;b.setAttribute('aria-pressed',String(id===selected));
    const icon=drawing.icon(id);
    b.innerHTML=icon+'<span></span><span class="box" aria-hidden="true"></span>';
    b.children[1].textContent=t(id+'.name');
    if(state.found.has(id)){
      b.lastElementChild.textContent='✓';
      b.setAttribute('aria-label',t('collected',{name:t(id+'.name')}));
    }
    b.onclick=()=>{
      const onPage=b.parentNode===$('list');
      selected=id;
      if(sheetType==='list')closeSheet();
      refresh();
      if(onPage)$('list').querySelector('[data-clue="'+id+'"]').focus({preventScroll:true});
    };
    return b;
  }
  function refresh(){
    $('list').replaceChildren(...ids.map(entry));
    const count=state.found.size,complete=count===ids.length;
    $('total').textContent=count+' / 8';
    $('marks').innerHTML=ids.map(id=>'<i class="'+(state.found.has(id)?'on':'')+'"></i>').join('');
    $('current-icon').innerHTML=drawing.icon(selected);
    $('number').textContent=t('clue',{n:String(ids.indexOf(selected)+1).padStart(2,'0')});
    $('current-name').textContent=t(selected+'.name');
    $('verse').textContent=t(selected+'.verse');
    $('hint-label').textContent=t(complete?'again':'hint');
    $('hint').disabled=!complete&&state.found.has(selected);
    if(toastMessage)$('toast').textContent=t(toastMessage,toastValues.name?{name:t(toastValues.name+'.name')}:toastValues);
    if(dialog.open)renderSheet();
  }
  function activate(id,step){
    if(state.found.has(id)||currentSpot(id).action!==step.action||dialog.open)return;
    if(sailLock&&id==='cat')return;
    if(step.action===id){
      state.found.add(id);
      paint();notice('collected',{name:id});
      if(state.found.has(selected))selected=ids.find(key=>!state.found.has(key))||id;
      refresh();
      if(!motion.matches){
        $('list').querySelector('[data-clue="'+id+'"] .box').animate(
          [{transform:'scale(1.45) rotate(-18deg)',opacity:.2},{transform:'scale(1) rotate(-12deg)',opacity:1}],
          {duration:240,easing:'ease-out'}
        );
      }
      saveProgress();
      if(state.found.size===8)openSheet('won');
      return;
    }
    state[step.action]=true;
    paint();
    // Leave room for the boat after locating the bell in a short viewport.
    if(step.action==='bell'){
      const dock=routes.cat[1];
      camera.y=Math.max(camera.y,dock.y+55-camera.h/2);
      frame();
    }
    if(step.action==='bell'&&!motion.matches){
      sailLock=true;
      $('boat-layer').firstElementChild.animate(
        [{transform:`translate(${drawing.berth[0]}px,${drawing.berth[1]}px)`},{transform:'translate(0,0)'}],
        {duration:650,easing:'ease-out'}
      );
      clearTimeout(sailTimer);
      sailTimer=setTimeout(()=>{sailLock=false},680);
    }
    if(!motion.matches)$('find-'+id)?.animate([{opacity:0},{opacity:1}],{duration:350});
    saveProgress();notice('opened');
  }
  function hit(x,y){
    let best=null,distance=Infinity;
    for(const id of ids){
      if(state.found.has(id))continue;
      const step=currentSpot(id),rx=Math.max(step.rx,20/camera.scale),ry=Math.max(step.ry,20/camera.scale);
      const d=((x-step.x)/rx)**2+((y-step.y)/ry)**2;
      if(d<=1&&d<distance){best={id,step};distance=d}
    }
    return best;
  }
  function point(clientX,clientY){const r=viewport.getBoundingClientRect();return {x:camera.x-camera.w/2+(clientX-r.left)/camera.scale,y:camera.y-camera.h/2+(clientY-r.top)/camera.scale}}
  function cancelGesture(){gesture=null;viewport.classList.remove('drag')}
  // All taps on the painting are handled on pointerup. Suppress the browser's
  // tap/scroll synthesis here so a finished pan cannot consume the next button tap.
  viewport.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
  viewport.addEventListener('pointerdown',e=>{
    if(e.button!==0||dialog.open)return;
    e.preventDefault();touches.add(e.pointerId);viewport.setPointerCapture(e.pointerId);
    if(touches.size>1){blocked=true;cancelGesture();return}
    if(blocked)return;
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,cx:camera.x,cy:camera.y,drag:false};
    viewport.focus({preventScroll:true});
  });
  function moveGesture(e){
    if(!gesture||gesture.id!==e.pointerId)return;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    if(Math.hypot(dx,dy)>7)gesture.drag=true;
    if(gesture.drag){viewport.classList.add('drag');camera.x=gesture.cx-dx/camera.scale;camera.y=gesture.cy-dy/camera.scale;frame()}
  }
  viewport.addEventListener('pointermove',e=>{
    if(gesture){moveGesture(e);return}
    if(e.pointerType==='mouse'){
      const p=point(e.clientX,e.clientY);viewport.style.cursor=hit(p.x,p.y)?'pointer':'grab';
    }
  });
  function finish(e,cancelled){
    touches.delete(e.pointerId);
    if(!cancelled&&!blocked&&gesture?.id===e.pointerId){
      moveGesture(e);
      const p=point(e.clientX,e.clientY);
      if(!gesture.drag){const target=hit(p.x,p.y);if(target)activate(target.id,target.step)}
    }
    if(gesture?.id===e.pointerId)cancelGesture();
    if(!touches.size)blocked=false;
  }
  viewport.addEventListener('pointerup',e=>finish(e,false));
  viewport.addEventListener('pointercancel',e=>finish(e,true));
  viewport.addEventListener('lostpointercapture',e=>{if(touches.has(e.pointerId))finish(e,true)});
  window.addEventListener('blur',()=>{cancelGesture();touches.clear();blocked=false});
  viewport.addEventListener('keydown',e=>{
    const keys={ArrowLeft:[-.18*camera.w,0],ArrowRight:[.18*camera.w,0],ArrowUp:[0,-.18*camera.h],ArrowDown:[0,.18*camera.h]};
    if(keys[e.key]){e.preventDefault();pan(...keys[e.key])}
    if(e.key==='+'||e.key==='='){e.preventDefault();zoom(1.25)}
    if(e.key==='-'){e.preventDefault();zoom(.8)}
  });
  $('west').onclick=()=>pan(-camera.w*.55);$('east').onclick=()=>pan(camera.w*.55);
  range.oninput=()=>{camera.x=camera.w/2+Number(range.value)/1000*(drawing.W-camera.w);frame()};
  $('in').onclick=()=>zoom(1.25);$('out').onclick=()=>zoom(.8);
  function textElement(tag,text,className=''){const el=document.createElement(tag);el.textContent=text;el.className=className;return el}
  function closeSheet(){dialog.close();sheetType=''}
  function sheetButton(label,fn){
    const button=textElement('button',t(label),'primary');button.onclick=fn;
    $('sheet-actions').append(button);
  }
  function detail(step){
    const ns='http://www.w3.org/2000/svg';
    const svg=document.createElementNS(ns,'svg');
    svg.classList.add('detail-map');svg.setAttribute('aria-hidden','true');
    svg.setAttribute('viewBox',[step.x-110,step.y-61,220,122].join(' '));
    // Keep the entire hint ring visible on shallow landscape panels.
    svg.setAttribute('preserveAspectRatio','xMidYMid meet');
    svg.innerHTML='<use href="#scroll"/><g fill="none" stroke-linecap="round"><ellipse cx="'+step.x+'" cy="'+step.y+'" rx="'+(step.rx+5)+'" ry="'+(step.ry+4)+'" stroke="#fff6da" stroke-width="4.5"/><ellipse cx="'+step.x+'" cy="'+step.y+'" rx="'+(step.rx+5)+'" ry="'+(step.ry+4)+'" stroke="#aa5343" stroke-width="2" stroke-dasharray="6 3"/></g>';
    return svg;
  }
  function renderSheet(){
    dialog.dataset.page=sheetType;
    const body=$('sheet-body'),actions=$('sheet-actions');
    body.replaceChildren();actions.replaceChildren();
    const back=document.createElement('a');back.href=BooplandI18n.withLanguage('../../games.html');back.textContent=BooplandI18n.t('common.back');actions.append(back);
    const pictures=(items)=>{
      const row=textElement('div','','plates');
      row.innerHTML=items.map(drawing.icon).join('');
      body.append(row);
    };
    let heading='';
    if(sheetType==='list'){
      heading=t('journal');body.replaceChildren(...ids.map(entry));
    }else if(sheetType==='help'){
      heading=t('help');pictures(['fan','pin','cup']);body.append(textElement('p',t('how')),textElement('p',t('how2')));sheetButton('return',closeSheet);
    }else if(sheetType==='won'||sheetType==='restart'){
      const won=sheetType==='won';
      if(won)pictures(ids);
      heading=t(won?'done':'againTitle');body.append(textElement('p',t(won?'ending':'againBody')));
      sheetButton(won?'view':'again',won?closeSheet:()=>{closeSheet();reset()});
    }else{
      const fine=sheetType==='fine',step=currentSpot(selected);
      heading=t(selected+'.name');
      if(!fine)pictures([selected]);
      body.append(textElement('div',t(fine?'second':'first'),'sheet-kicker'));
      if(fine){
        const key=step.action===selected?'take':step.action==='curtain'?'curtain':selected+'.precise';
        body.append(detail(step),textElement('p',t(key,{name:t(selected+'.name')})));
        sheetButton('locate',()=>{closeSheet();camera.x=step.x;camera.y=step.y;frame()});
      }else{
        body.append(textElement('p',t(selected+'.nudge')));
        sheetButton('detail',()=>{sheetType='fine';renderSheet();$('dismiss').focus({preventScroll:true})});
      }
    }
    $('sheet-title').textContent=heading;
    body.scrollTop=0;
  }
  function openSheet(type){
    cancelGesture();sheetType=type;renderSheet();dialog.showModal();
    $('dismiss').focus({preventScroll:true});
  }
  dialog.addEventListener('close',()=>{if(!dialog.open)sheetType=''});
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSheet()}});
  $('help').onclick=()=>openSheet('help');$('browse').onclick=()=>openSheet('list');
  $('hint').onclick=()=>openSheet(state.found.size===8?'restart':'nudge');$('dismiss').onclick=closeSheet;
  function reset(persist=true){
    state={found:new Set()};selected=ids[0];sailLock=false;
    clearTimeout(toastTimer);clearTimeout(sailTimer);toastMessage='';$('toast').hidden=true;
    camera.y=377;camera.zoom=1;
    paint();refresh();frame(true);if(persist)saveProgress();
  }
  new ResizeObserver(()=>frame()).observe(viewport);
  window.addEventListener('boopland:languagechange',refresh);
  reset(false);restoreProgress();
  window.addEventListener('pagehide',saveProgress);
})();

