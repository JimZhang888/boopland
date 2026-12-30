(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const drawing=GusuDrawing;
  const t=(key,values)=>BooplandI18n.t('gusu.'+key,values);
  const l=key=>BooplandI18n.t('ledger.'+key);
  const name=id=>drawing.ids.includes(id)?t(id+'.name'):l(id);
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const viewport=$('viewport'),map=$('map'),dialog=$('sheet'),range=$('position');
  const camera={x:622,y:377,zoom:1,scale:1,w:900,h:650};
  const key='boopland-gusu-journey-v3';
  const integer=(v,low,high,fallback=low)=>Number.isInteger(v)&&v>=low&&v<=high?v:fallback;
  const subset=(v,ids)=>new Set(Array.isArray(v)?v.filter(i=>ids.includes(i)):[]);
  let retryPage=()=>{},page=0, plan, ids, state, selected, sheetType='', sailTimer, sailLock=false, toastTimer, pending=0;
  let gesture=null,pinch=null, touches=new Map(), aim=null;
  let journal={runs:{},best:{},lanterns:{},free:0};
  const relay=()=>page>24;
  const complete=()=>state.found.size===ids.length;
  const failed=()=>page<0&&state.wrong.size>=3;
  const stamp=()=>state.hint===2?1:state.hint||state.wrong.size?2:3;
  const grade=n=>['','bronze','silver','gold'][n];
  const goodPage=v=>integer(v,-3,48,0);
  const pageLabel=n=>n===0?l('prologue'):n<0?l('free'):n>24?'☾'+pageLabel(n-24):String(n).padStart(2,'0');
  const story=n=>l('q'+(n>24?n-24:n)).split('/');
  const lookup=id=>plan.targets.find(x=>x.id===id);
  const phase=o=>o.night^(o.cover==='t'&&state.opened.has(o.id)?1:0);
  const needKey=o=>o.cover==='x'&&!state.found.has('key');
  const action=o=>state.opened.has(o.id)?'':o.cover;
  const timeLabel=n=>(n?'☾ ':'☀ ')+l(n?'night':'day');
  const place=o=>l('p'+(plan.scene*6+Math.floor(o.slot/3)));
  const task=o=>needKey(o)?l('unlock'):l(action(o)||'pick');
  function currentSpot(id){
    if(!page){
      const route=drawing.routes[id];
      return route.find(step=>!state[step.action])||route.at(-1);
    }
    const o=lookup(id);
    return {...o,rx:o.cover==='u'?32:26,ry:24,action:action(o)||id};
  }
  const storage=window.BooplandFeed?.storage ?? window.BooplandProgress({levels:['runs'],scores:{best:'max',lanterns:'max'}});
  function saveProgress(checkpoint=false){
    const {x,y,zoom}=camera;
    const run={...state,selected,camera:{x,y,zoom}};
    for(const k of ['found','wrong','opened'])run[k]=[...state[k]];
    journal.runs[page]=run;
    if(complete()&&relay()&&!state.swaps)journal.lanterns[page]=1;
    if(complete())journal.best[page]=Math.max(stamp(),journal.best[page]||0);
    try{
      if(checkpoint && storage.canCheckpoint?.(key)===false)return;
      storage.setItem(key,JSON.stringify({...journal,page}));
    }catch{}
  }
  function restore(){
    let raw;
    try{raw=JSON.parse(storage.getItem(key));}catch{/* Try the previous notebook below. */}
    try{
      if(raw&&typeof raw.runs==='object'&&raw.runs){
        page=goodPage(raw.page);
        for(let n=-3;n<=48;n++){
          if(n>24&&raw.lanterns?.[n]===1)journal.lanterns[n]=1;
          if(raw.runs[n]&&typeof raw.runs[n]==='object')journal.runs[n]=raw.runs[n];
          journal.best[n]=integer(raw.best?.[n],0,3);
        }
        journal.free=integer(raw.free,0,1e9);
      }else{
        const old=JSON.parse((window.BooplandFeed?.storage ?? localStorage).getItem('boopland-gusu-progress-v2'));
        if(Array.isArray(old?.found))journal.runs[0]=old;
      }
    }catch{}
  }
  function enter(n,fresh=false){
    clearAim();cancelGesture();closeSheet();clearTimeout(sailTimer);sailLock=false;hideNotice();
    page=n;
    const saved=fresh?(fresh==='same'?{seed:state.seed}:{}):journal.runs[n]||{};
    const seed=n>=0?0:integer(saved.seed,1,4294967295,Math.floor(Math.random()*4294967294)+1);
    plan=Journey.plan(n,seed);ids=plan.ids;
    state={seed,found:subset(saved.found,ids),opened:subset(saved.opened,ids),
      wrong:subset(saved.wrong,plan.extras.map(o=>o.id)),hint:integer(saved.hint,0,2),
      night:integer(saved.night,0,1,plan.targets[0]?.night||0)};
    if(relay()){
      state.swaps=integer(saved.swaps,0,1e9);
      state.night=(Math.min(ids.length-1,state.found.size)+state.swaps)%2;
    }
    if(page<0&&state.wrong.size>3)state.wrong.clear();
    if(page){
      for(const o of plan.targets)if(needKey(o)){
        state.opened.delete(o.id);state.found.delete(o.id);
      }
    }else{
      for(const id of ids){
        const steps=drawing.routes[id].slice(0,-1);
        for(const [i,step] of steps.entries())state[step.action]=state.found.has(id)||
          (saved[step.action]===true&&(!i||state[steps[i-1].action]));
      }
    }
    selected=ids.includes(saved.selected)?saved.selected:ids.find(id=>!state.found.has(id))||ids[0];
    const initial=plan.targets[0];
    const cam=saved.camera;
    camera.zoom=Number.isFinite(cam?.zoom)?clamp(cam.zoom,.72,2.8):1;
    camera.x=Number.isFinite(cam?.x)?cam.x:initial?.x||622;
    camera.y=Number.isFinite(cam?.y)?cam.y:initial?.y||377;
    map.innerHTML=drawing.defs()+Atelier.defs()+(page?
      `<g id="scroll" stroke-linecap="round" stroke-linejoin="round"><image href="${Journey.scenes[plan.scene].image}" width="2012" height="781" preserveAspectRatio="none"/><g id="dusk"></g><g id="object-layer"></g></g>`:drawing.world());
    paint();refresh();frame(!page&&!Number.isFinite(cam?.x));saveProgress();
    if(failed())openSheet('lost');
  }
  async function changePage(n,fresh=false){
    const token=++pending;
    saveProgress();
    const img=new Image();
    img.src=Journey.scenes[Journey.plan(n).scene].image;
    try{await img.decode()}catch{
      if(token===pending){
        retryPage=()=>changePage(n,fresh);
        openSheet('error');
      }
      return;
    }
    if(token===pending)enter(n,fresh);
  }
  function paint(){
    $('dusk').innerHTML=Atelier.dusk(Journey.scenes[plan.scene],state.night);
    if(!page){
      const layers=drawing.dynamic(state);
      if($('boat-layer').dataset.vessel!==layers.vessel){
        $('boat-layer').innerHTML=layers.vessel;$('boat-layer').dataset.vessel=layers.vessel;
      }
      $('object-layer').innerHTML=layers.art;
    }else{
      $('object-layer').innerHTML=[...plan.targets,...plan.extras].map(o=>{
        if(state.found.has(o.id)||state.wrong.has(o.id)||phase(o)!==state.night)return '';
        return '<g id="find-'+o.id+'">'+Atelier.prop(o,action(o))+'</g>';
      }).join('');
    }
  }
  function frame(initial=false){
    const width=viewport.clientWidth,height=viewport.clientHeight;
    if(!width||!height)return;
    const base=Math.max(.72,height/678,width/1450);
    camera.scale=Math.max(width/drawing.W,height/drawing.H,base*camera.zoom);
    camera.w=width/camera.scale;camera.h=height/camera.scale;
    if(initial)camera.x=clamp(drawing.routes.cat[0].x+65-camera.w/2,622,746);
    camera.x=clamp(camera.x,camera.w/2,drawing.W-camera.w/2);
    camera.y=clamp(camera.y,camera.h/2,drawing.H-camera.h/2);
    map.setAttribute('viewBox',[camera.x-camera.w/2,camera.y-camera.h/2,camera.w,camera.h].join(' '));
    if(aim){
      const x=(aim.x-camera.x+camera.w/2)*camera.scale;
      const y=(aim.y-camera.y+camera.h/2)*camera.scale;
      if(x<0||x>width||y<0||y>height)clearAim();
      else {
        viewport.style.setProperty('--aim-x',x+'px');
        viewport.style.setProperty('--aim-y',y+'px');
      }
    }
    const run=drawing.W-camera.w;
    range.value=run>1?Math.round(1000*(camera.x-camera.w/2)/run):500;
    range.disabled=run<1;
    $('west').disabled=camera.x<=camera.w/2+.5;
    $('east').disabled=camera.x>=drawing.W-camera.w/2-.5;
    $('in').disabled=camera.zoom>=2.79;
    $('out').disabled=camera.zoom<=.721||camera.scale<=Math.max(width/drawing.W,height/drawing.H)+.001;
  }
  function pan(dx,dy=0){camera.x+=dx;camera.y+=dy;frame()}
  function zoom(factor,anchor){
    const before=anchor&&point(...anchor);
    camera.zoom=clamp(camera.zoom*factor,.72,2.8);frame();
    if(before){
      const after=point(...anchor);
      pan(before.x-after.x,before.y-after.y);
    }
  }
  function hideNotice(){clearTimeout(toastTimer);$('toast').hidden=true}
  function notice(text){
    hideNotice();$('toast').textContent=text;$('toast').hidden=false;
    toastTimer=setTimeout(hideNotice,1900);
  }
  function pulse(x,y,ok=false){
    const el=$('pulse');
    el.hidden=false;el.className=ok?'ok':'';
    el.style.left=(x-camera.x+camera.w/2)*camera.scale+'px';
    el.style.top=(y-camera.y+camera.h/2)*camera.scale+'px';
    el.getAnimations().forEach(a=>a.cancel());
    const a=el.animate([{opacity:1,scale:motion.matches?1:.65},{opacity:0,scale:motion.matches?1:1.65}],{duration:ok?740:340});
    a.onfinish=()=>el.hidden=true;
  }
  // Keep the selected target legible while the small copy lands in the notes.
  function collectFlight(step,id){
    if(motion.matches||complete())return;
    const slot=$('list').querySelector('[data-clue="'+id+'"] .mini');
    const dest=(slot.getClientRects().length?slot:$('browse')).getBoundingClientRect();
    const r=viewport.getBoundingClientRect();
    const x=r.left+(step.x-camera.x+camera.w/2)*camera.scale;
    const y=r.top+(step.y-camera.y+camera.h/2)*camera.scale;
    const dx=dest.left+dest.width/2-x,dy=dest.top+dest.height/2-y;
    const copy=el('div','','flight');
    copy.innerHTML=drawing.icon(id);copy.style.left=x+'px';copy.style.top=y+'px';
    document.body.append(copy);
    const path=copy.animate([
      {transform:'translate(-50%,-50%) scale(.72)'},
      {transform:'translate(calc(-50% + '+dx*.33+'px),calc(-50% + '+(dy*.33-35)+'px)) rotate(-10deg) scale(1.22)',offset:.42},
      {transform:'translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px)) scale(.5)',opacity:.25}
    ],{duration:450,easing:'ease-in-out'});
    path.onfinish=path.oncancel=()=>copy.remove();
  }
  function entry(id){
    const b=document.createElement('button');
    b.className='entry'+(id===selected?' selected':'')+(state.found.has(id)?' collected':'');
    b.dataset.clue=id;b.setAttribute('aria-pressed',String(id===selected));
    b.innerHTML=drawing.icon(id)+'<span></span><span class="box" aria-hidden="true"></span>';
    b.children[1].textContent=name(id);b.setAttribute('aria-label',name(id));
    if(state.found.has(id)){
      b.lastElementChild.textContent='✓';
      b.setAttribute('aria-label',t('collected',{name:name(id)}));
    }else if(page){
      const night=phase(lookup(id));
      b.lastElementChild.textContent=night?'☾':'☀';
      b.setAttribute('aria-label',name(id)+' · '+timeLabel(night));
    }
    b.onclick=()=>{
      const onPage=b.parentNode===$('list');
      selected=id;hideNotice();
      if(sheetType==='list')closeSheet();
      refresh();saveProgress();
      if(onPage)$('list').querySelector('[data-clue="'+id+'"]').focus({preventScroll:true});
    };
    return b;
  }
  function refresh(){
    $('list').replaceChildren(...ids.map(entry));
    $('list').style.gridTemplateRows='repeat('+Math.ceil(ids.length/2)+', minmax(0,1fr))';
    $('total').textContent=state.found.size+' / '+ids.length;
    $('page').textContent=page===0?'':page<0?'✦':pageLabel(page);
    $('marks').innerHTML=ids.map(id=>'<i class="'+(state.found.has(id)?'on':'')+'"></i>').join('');
    $('location').textContent=l('s'+plan.scene);
    viewport.setAttribute('aria-label',l('s'+plan.scene)+' · '+t('gesture')+' · '+t('keyboard'));
    viewport.parentElement.setAttribute('aria-label',l('s'+plan.scene));
    $('time').textContent=timeLabel(state.night);
    $('time').className=state.night?'night':'';
    $('time').setAttribute('aria-pressed',String(!!state.night));
    $('time').title=l('swap');
    $('brief').textContent=relay()?l('relayTip'):page>0?story(page)[0]:page<0?l('fails'):t('gesture');
    $('current-icon').innerHTML=drawing.icon(selected);
    const o=lookup(selected),collected=state.found.has(selected);
    $('number').textContent=(relay()?'↻ '+state.swaps+' · ':'')+(page?(page<0?l('ink')+' '+(3-state.wrong.size)+' · ':'')+timeLabel(phase(o)):t('clue',{n:String(ids.indexOf(selected)+1).padStart(2,'0')}));
    $('current-name').textContent=(collected?'✓ ':'')+name(selected);
    let clue=page?place(o)+' · '+(collected?t('found'):phase(o)!==state.night?l('swap'):task(o)):t(selected+'.verse');
    if(!page&&selected==='cat'&&!state.bell)clue=l('wake')+' · '+clue;
    if(!page&&selected==='cat'&&state.bell&&!state.curtain)clue=l('boat');
    $('verse').textContent=clue;
    $('hint-label').textContent=complete()||failed()?l('retry'):t('hint');
    $('hint').disabled=!complete()&&!failed()&&collected;
    if(dialog.open)renderSheet();
  }
  function activate(id,step){
    if(dialog.open||complete()||failed()||state.found.has(id))return;
    if(step.extra){
      if(state.wrong.has(id))return;
      state.wrong.add(id);paint();refresh();saveProgress();
      notice(l('unlisted')+' · '+name(id));pulse(step.x,step.y);
      if(failed())openSheet('lost');
      return;
    }
    if(page&&needKey(step)){
      selected='key';refresh();notice(l('unlock'));saveProgress();return;
    }
    if(sailLock&&id==='cat')return;
    if(step.action===id){
      state.found.add(id);
      if(relay()&&!complete())state.night=1-state.night;
      if(state.found.has(selected)||relay()){
        const pending=ids.filter(k=>!state.found.has(k));
        selected=page?pending.find(k=>phase(lookup(k))===state.night&&!needKey(lookup(k)))||pending[0]||id:pending[0]||id;
      }
      paint();refresh();pulse(step.x,step.y,true);collectFlight(step,id);
      notice(t('collected',{name:name(id)})+(relay()&&!complete()?' → '+timeLabel(state.night):''));
      if(!motion.matches)$('list').querySelector('[data-clue="'+id+'"] .box').animate(
        [{transform:'scale(1.45) rotate(-18deg)',opacity:.2},{transform:'scale(1) rotate(-12deg)',opacity:1}],
        {duration:240,easing:'ease-out'}
      );
      if(complete()&&page<0)journal.free++;
      saveProgress();
      if(complete())openSheet('won');
      return;
    }
    selected=id;
    if(page)state.opened.add(id);
    else state[step.action]=true;
    paint();refresh();
    const next=currentSpot(id);
    if(Math.abs(next.x-camera.x)>camera.w/2-44||Math.abs(next.y-camera.y)>camera.h/2-44){
      camera.x=next.x;camera.y=next.y;frame();
    }
    if(step.action==='bell'&&!motion.matches){
      sailLock=true;
      $('boat-layer').firstElementChild.animate(
        [{transform:`translate(${drawing.berth[0]}px,${drawing.berth[1]}px)`},{transform:'translate(0,0)'}],
        {duration:620,easing:'ease-out'}
      );
      clearTimeout(sailTimer);
      sailTimer=setTimeout(()=>{sailLock=false},635);
    }
    if(!motion.matches)$('find-'+id)?.animate([{opacity:.25},{opacity:1}],{duration:310});
    saveProgress();notice(step.action==='t'?l('switch'):step.action==='bell'?l('boat'):t('opened'));
    pulse(next.x,next.y,true);
  }
  function hit(x,y){
    let best=null,distance=Infinity;
    function consider(id,s){
      const dx=Math.abs(x-s.x),dy=Math.abs(y-s.y);
      if(dx>camera.w||dy>camera.h||Math.abs(s.x-camera.x)>camera.w/2+1||Math.abs(s.y-camera.y)>camera.h/2+1)return;
      const minimum=(s.extra?16:22)/camera.scale;
      const d=(dx/Math.max(s.rx,minimum))**2+(dy/Math.max(s.ry,minimum))**2;
      if(d<=1&&d<distance){best={id,step:s};distance=d}
    }
    if(complete()||failed())return null;
    for(const id of ids){
      if(state.found.has(id)||page&&phase(lookup(id))!==state.night)continue;
      consider(id,currentSpot(id));
    }
    for(const o of plan.extras)if(!state.wrong.has(o.id)&&o.night===state.night)consider(o.id,{...o,rx:18,ry:18});
    return best;
  }
  function point(x,y){
    const r=viewport.getBoundingClientRect();
    return {x:camera.x-camera.w/2+(x-r.left)/camera.scale,y:camera.y-camera.h/2+(y-r.top)/camera.scale};
  }
  function cancelGesture(){gesture=pinch=null;touches.clear();viewport.classList.remove('drag')}
  function measure(){
    const [[x,y],[a,b]]=[...touches.values()];
    return {span:Math.max(1,Math.hypot(x-a,y-b)),center:[(x+a)/2,(y+b)/2]};
  }
  // Keep the end of a pan from swallowing the next tap on a button.
  viewport.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
  viewport.addEventListener('pointerdown',e=>{
    if(e.button!==0||dialog.open)return;
    clearAim();e.preventDefault();viewport.focus({preventScroll:true});viewport.setPointerCapture(e.pointerId);
    touches.set(e.pointerId,[e.clientX,e.clientY]);
    if(touches.size>1){pinch=measure();gesture=null;return}
    gesture={id:e.pointerId,x:e.clientX,y:e.clientY,cx:camera.x,cy:camera.y,drag:false};
  });
  function move(e){
    if(!touches.has(e.pointerId))return;
    touches.set(e.pointerId,[e.clientX,e.clientY]);
    if(pinch&&touches.size===2){
      const now=measure();
      zoom(now.span/pinch.span,now.center);
      pan((pinch.center[0]-now.center[0])/camera.scale,(pinch.center[1]-now.center[1])/camera.scale);
      pinch=now;return;
    }
    if(!gesture||gesture.id!==e.pointerId)return;
    const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;
    if(Math.hypot(dx,dy)>7)gesture.drag=true;
    if(gesture.drag){viewport.classList.add('drag');camera.x=gesture.cx-dx/camera.scale;camera.y=gesture.cy-dy/camera.scale;frame()}
  }
  viewport.addEventListener('pointermove',e=>{
    if(touches.size){move(e);return}
    if(e.pointerType==='mouse'){
      const p=point(e.clientX,e.clientY);viewport.style.cursor=hit(p.x,p.y)?'pointer':'grab';
    }
  });
  function finish(e,cancelled){
    if(!touches.has(e.pointerId))return;
    if(!cancelled&&gesture?.id===e.pointerId){
      move(e);
      if(!gesture.drag){
        const p=point(e.clientX,e.clientY),target=hit(p.x,p.y);
        if(target)activate(target.id,target.step);
        else pulse(p.x,p.y);
      }
    }
    touches.delete(e.pointerId);
    if(!touches.size){cancelGesture();saveProgress()}
  }
  viewport.addEventListener('pointerup',e=>finish(e,false));
  viewport.addEventListener('pointercancel',e=>finish(e,true));
  viewport.addEventListener('lostpointercapture',e=>{if(e.target===viewport)finish(e,true)});
  viewport.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey)return;
    clearAim();e.preventDefault();
    zoom(Math.exp(-clamp(e.deltaY,-120,120)*.002),[e.clientX,e.clientY]);
  },{passive:false});
  window.addEventListener('blur',cancelGesture);
  function clearAim(){aim=null;viewport.classList.remove('aiming')}
  viewport.addEventListener('blur',clearAim);
  viewport.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey||touches.size||dialog.open)return;
    const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(dir){
      e.preventDefault();
      // Follow a world-space point so even the edges of a fully visible
      // illustration can be inspected with the keyboard.
      const step=(e.shiftKey?8:44)/camera.scale;
      aim={x:clamp((aim?.x??camera.x)+dir[0]*step,0,drawing.W),
           y:clamp((aim?.y??camera.y)+dir[1]*step,0,drawing.H)};
      viewport.classList.add('aiming');
      camera.x=aim.x;camera.y=aim.y;frame();
    }else if(e.key==='Enter'||e.key===' '){
      e.preventDefault();
      if(e.repeat)return;
      const {x,y}=aim||camera,target=hit(x,y);
      if(target)activate(target.id,target.step);else pulse(x,y);
    }else if(e.key==='+'||e.key==='='){e.preventDefault();zoom(1.25)}
    else if(e.key==='-'){e.preventDefault();zoom(.8)}
  });
  $('west').onclick=()=>pan(-camera.w*.55);$('east').onclick=()=>pan(camera.w*.55);
  range.oninput=()=>{camera.x=camera.w/2+Number(range.value)/1000*(drawing.W-camera.w);frame()};
  $('in').onclick=()=>zoom(1.3);$('out').onclick=()=>zoom(1/1.3);
  $('time').onclick=()=>{
    hideNotice();state.night=1-state.night;
    if(relay()&&!complete())state.swaps++;
    if(page&&!complete()&&phase(lookup(selected))!==state.night){
      selected=ids.find(id=>!state.found.has(id)&&phase(lookup(id))===state.night)||selected;
    }
    paint();refresh();saveProgress();
    if(!motion.matches)map.animate([{opacity:.7},{opacity:1}],{duration:250});
  };
  function el(tag,text,cls=''){
    const node=document.createElement(tag);node.className=cls;node.textContent=text;return node;
  }
  function closeSheet(){pending++;dialog.close();sheetType=''}
  function button(parent,label,fn,cls='primary'){
    const node=el('button',label,cls);node.onclick=fn;parent.append(node);return node;
  }
  function library(body,lamps){
    const mode=button(body,lamps?l('book'):'☾ '+l('relay'),()=>openSheet(lamps?'book':'relay'),'secondary');
    mode.id='lantern-book';
    if(lamps)body.append(el('p',l('relayTip')));
    else {
    const free=el('div','','choices');
    body.append(el('b',l('free')+' · '+journal.free,'sheet-kicker'),el('p',l('choose')+' · '+l('fails')),free);
    for(let i=0;i<3;i++){
      const n=-i-1;
      const b=button(free,l('s'+i),()=>changePage(n),'scene');
      const img=el('img','');img.src=Journey.scenes[i].image;img.alt='';b.prepend(img);
      if(journal.best[n])b.append(el('small',' · '+l(grade(journal.best[n]))));
    }
    }
    const list=el('div','','requests');
    body.append(el('p',l('rules')),list);
    for(let i=lamps?25:0;i<=(lamps?48:24);i++){
      const record=journal.runs[i],best=journal.best[i];
      const route=Journey.plan(i);
      const b=button(list,'',()=>changePage(i),'request'+(page===i?' here':''));
      b.dataset.page=i;
      const head=el('b',(i? pageLabel(i)+' · '+l('s'+route.scene):l('prologue')),'');
      head.append(el('small',journal.lanterns[i]?'☾ ✓':best?'✓ '+l(grade(best)):subset(record?.found,route.ids).size+' / '+route.ids.length,grade(best)));
      b.append(head,el('span',i?story(i)[0]+(best?' '+story(i)[1]:''):t('gesture')));
    }
  }
  function detail(step){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.classList.add('detail-map');svg.setAttribute('aria-hidden','true');
    svg.setAttribute('viewBox',[step.x-110,step.y-61,220,122].join(' '));
    svg.innerHTML='<use href="#scroll"/><g fill="none" stroke-linecap="round">'+['#fff6da','#aa5343'].map((color,i)=>
      `<ellipse cx="${step.x}" cy="${step.y}" rx="${step.rx+5}" ry="${step.ry+4}" stroke="${color}" stroke-width="${i?2:4.5}" stroke-dasharray="${i?'6 3':'none'}"/>`).join('')+'</g>';
    return svg;
  }
  function renderSheet(){
    dialog.dataset.page=sheetType;
    const body=$('sheet-body'),actions=$('sheet-actions');
    body.replaceChildren();actions.replaceChildren();
    const back=el('a',BooplandI18n.t('common.back'));
    back.href=BooplandI18n.withLanguage('../../games.html');actions.append(back);
    const add=(label,fn,cls)=>button(actions,label,fn,cls);
    const pictures=items=>{
      const row=el('div','','plates');
      row.innerHTML=items.map(drawing.icon).join('');
      body.append(row);
    };
    const line=text=>body.append(el('p',text));
    const restart=()=>changePage(page,'same');
    const newRound=()=>add(l('shuffle'),()=>changePage(page,true));
    let heading='';
    if(sheetType==='book'||sheetType==='relay'){
      const lamps=sheetType==='relay';
      const count=Journey.requests.filter((_,i)=>journal.best[i+1]).length;
      heading=lamps?l('relay')+' · '+Object.keys(journal.lanterns).length+' / 24':l('book')+' · '+count+' / 24';
      library(body,lamps);
      if(page<0)newRound();
      else add(l('resume'),closeSheet);
    }else if(sheetType==='list'){
      heading=t('journal');body.replaceChildren(...ids.map(entry));
    }else if(sheetType==='help'||sheetType==='pause'){
      const pause=sheetType==='pause';
      heading=pause?l('pause'):t('help');
      pictures(pause?[selected]:['fan','key','kite']);
      line(l('s'+plan.scene)+' · '+(page>0?story(page)[0]:pageLabel(page)));
      if(!pause){
        line(page?t('gesture'):t('how'));line(l('how'));line(l('rules'));line(l('fails')+' · '+l('free'));
        if(!page)line(t('how2'));
        if(relay())line(l('relayTip'));
        line(t('keyboard'));
      }else{
        line(t('found')+' '+$('total').textContent+' · '+l('aid')+' '+state.hint);
        add(l('over'),()=>openSheet('restart'),'secondary');
      }
      add(l('resume'),closeSheet);
    }else if(sheetType==='restart'){
      heading=l('over');line(l('keep'));add(l('retry'),restart);
    }else if(sheetType==='error'){
      heading=l('retryLoad');add(l('retry'),retryPage);
    }else if(sheetType==='won'||sheetType==='lost'){
      const won=sheetType==='won';
      heading=won?(page?l('clear'):t('done')):l('lost');
      pictures(won?ids:[...state.wrong]);
      if(won){
        body.append(el('div',l(grade(stamp()))+' · '+l('best')+' '+l(grade(journal.best[page])),'stamp '+grade(stamp())));
        if(relay())line(l('relay')+' · ↻ '+state.swaps+(state.swaps?'':'  ☾ ✓'));
        line(page>0?story(page).join(' '):page===0?t('ending'):l('free')+' · '+l('s'+plan.scene));
        line(l('rules'));
      }else line(l('fails'));
      add(l('retry'),restart,'secondary');
      if(page<0)newRound();
      else if(page===48)add(l('relay'),()=>openSheet('relay'));
      else if(page===24)add(l('book'),()=>openSheet('book'));
      else add(l('next'),()=>changePage(page+1));
    }else{
      const fine=sheetType==='fine';
      const id=page&&needKey(lookup(selected))?'key':selected;
      const step=currentSpot(id);
      heading=name(id);
      body.append(el('div',t(fine?'second':'first'),'sheet-kicker'));
      if(!fine)pictures([id]);
      if(fine){
        const different=page&&phase(step)!==state.night;
        if(!different)body.append(detail(step));
        if(page)line(timeLabel(phase(step))+' · '+place(step)+' · '+(different?l('swap'):task(step)));
        else line(t(step.action===id?'take':step.action==='curtain'?'curtain':id+'.precise',{name:name(id)}));
        add(t('locate'),()=>{
          closeSheet();selected=id;
          if(relay()&&state.night!==phase(step))state.swaps++;
          if(page)state.night=phase(step);
          paint();refresh();camera.x=step.x;camera.y=step.y;camera.zoom=Math.max(1.5,camera.zoom);
          frame();pulse(step.x,step.y,true);saveProgress();
        });
      }else{
        if(id!==selected)line(l('unlock'));
        line(page?[timeLabel(phase(step)),l('dir'+Math.floor(step.x/671)),place(step),task(step)].join(' · '):t(selected+'.nudge'));
        add(t('detail'),()=>openSheet('fine'));
      }
    }
    $('sheet-title').textContent=heading;
    body.scrollTop=0;
  }
  function openSheet(type){
    cancelGesture();hideNotice();sheetType=type;
    if(type==='nudge'||type==='fine'){
      state.hint=Math.max(state.hint,type==='fine'?2:1);saveProgress();
    }
    renderSheet();if(!dialog.open){dialog.showModal();$('sheet-body').scrollTop=0;}
    $('dismiss').focus({preventScroll:true});
  }
  dialog.addEventListener('close',()=>{if(!dialog.open){sheetType='';pending++}});
  dialog.addEventListener('click',e=>{
    if(e.target===dialog){
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeSheet();
    }
  });
  $('help').onclick=()=>openSheet('help');$('browse').onclick=()=>openSheet('list');
  $('book').onclick=()=>openSheet(relay()?'relay':'book');$('pause').onclick=()=>openSheet('pause');
  $('hint').onclick=()=>openSheet(complete()?'restart':failed()?'lost':'nudge');
  $('dismiss').onclick=closeSheet;
  new ResizeObserver(()=>{cancelGesture();frame()}).observe(viewport);
  window.addEventListener('boopland:languagechange',()=>{hideNotice();refresh()});
  restore();enter(window.BooplandFeed ? window.BooplandFeed.pick(24) + 1 : page);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelGesture();saveProgress(true)}});
  window.addEventListener('pagehide',()=>saveProgress(true));
})();
