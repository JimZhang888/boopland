(() => {
  'use strict';
  const E=Cascade, Art=TableArt, {levels,free,initial}=Workshop, I=BooplandI18n;
  const $=s=>document.querySelector(s), id=s=>document.getElementById(s);
  const tr=(k,v)=>I.t('domino.'+k,v);
  const canvas=$('canvas'), ctx=canvas.getContext('2d'), backdrop=document.createElement('canvas');
  const dialog=$('dialog'),card=$('article'),footer=$('footer');
  const icons={
    back:'<path d="M25 15Q16 14 4 15M13 6 4 15l9 9"/>',
    pause:'<circle cx="15" cy="15" r="12"/><path d="M11 10v10M19 10v10" stroke-width="3.6"/>',
    play:'<path fill="#79ae93" d="M7 4 25 15 7 26Z"/>',
    help:'<circle cx="15" cy="15" r="12"/><path d="M10.5 11C12 4 23 8 18 13Q15 15 15 17M15 21v.6" stroke-width="2.6"/>',
    close:'<path d="m7 7 16 16M7 23 23 7"/>',
    levels:'<g fill="#efbc72"><rect x="3" y="3" width="10" height="10" rx="2"/><rect x="17" y="3" width="10" height="10" rx="2"/><rect x="3" y="17" width="10" height="10" rx="2"/></g><path d="m17 21 4 4 6-8" stroke="#50836a" stroke-width="3"/>',
    studio:'<path d="M3 26h24V14H3Z" fill="#e8ad68"/><path d="M5 14V9h4v5m6 0V8h4v6M4 19h22M12 19v3h6v-3"/><path d="M7 4h7L9 8H6Z" fill="#8cbdaf"/><path d="m21 14 3-10 3 1-3 9" fill="#de7851"/>',
    left:'<path d="M10 23C25 30 30 6 13 6H5M10 1 4 6l6 6" stroke="#577d65" stroke-width="3"/>',
    right:'<path d="M20 23C5 30 0 6 17 6H25M20 1 26 6l-6 6" stroke="#577d65" stroke-width="3"/>',
    undo:'<path d="M4 12Q24 7 25 16Q26 25 14 24M10 5 3 12l8 6" stroke-width="2.4"/>',
    reset:'<path d="M25 8A12 12 0 1 0 26 20M25 2v8l-8-1" stroke-width="2.3"/>',
    push:'<path d="m3 23 8-19 6 3-8 18Z" fill="#ffedbf"/><path d="M18 16h9l-4-4m4 4-4 4M2 6l3 2M1 12l2 .5"/>',
    erase:'<path d="M7 25 2 18 17 3Q19 1 22 4L28 10 13 25Z" fill="#f5a283"/><path d="M7 25 2 18l6-6 10 9-5 4Z" fill="#ffefd1"/><path d="M17 25H28"/>',
    hint:'<path d="M10 20C10 16 6 16 6 10A9 9 0 1 1 24 10C24 16 20 16 20 20Z" fill="#fcd269"/><path d="M11 23h8M13 26h4M15 20v-6l3-3m-3 3-3-3"/>',
    tile:'<g transform="rotate(13 15 15)"><rect x="7" y="2" width="16" height="26" rx="2" fill="#cc8037"/><rect x="7" y="2" width="13" height="25" rx="2" fill="#ffcc70"/><path d="M8 14h11"/><path d="M13 8h.5M11 18h.5M16 22h.5" stroke-width="3"/></g>',
    fork:'<path d="M11 27 1 9l9-5 5 12 6-12 8 5-10 18Z" fill="#bc9bd8"/><path d="M15 16v11M6 12l5-3m8 0 5 3"/><circle cx="15" cy="24" r="3" fill="#ffd270"/>',
    bell:'<circle cx="15" cy="5" r="3" fill="#ffc45c"/><circle cx="15" cy="23" r="4" fill="#dc8b3a"/><path d="M3 22c7-5 1-16 12-16s5 11 12 16Z" fill="#ffc352"/><path d="M10 15q0-4 3-5" stroke="#fff3ad" stroke-width="3"/>'
  };
  function icon(name){
    const el=document.createElementNS('http://www.w3.org/2000/svg','svg');
    el.setAttribute('viewBox','0 0 30 30');el.setAttribute('aria-hidden','true');
    el.innerHTML='<g stroke="#634d37" fill="none" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+icons[name]+'</g>';
    return el
  }
  document.querySelectorAll('[data-icon]').forEach(el=>el.prepend(icon(el.dataset.icon)));
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    merge(next,other,before,slots){
      next.solved.forEach((v,i)=>next.solved[i]=v||other.solved?.[i]===true);
      slots(next.boards,other.boards,before.boards||levels.map(()=>[]));
      slots(next.designs,other.designs,before.designs||Array.from({length:3},()=>initial()));
    }
  });
  const key='boopland:domino-cascade:1';
  let storage=true;
  const range=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
  function clean(list,l){
    const sandbox=l===free;
    const fallback=sandbox?initial():[];
    if(!Array.isArray(list)||list.length>l.grid.length)return fallback;
    const result=[];
    for(const p of list){
      if(!p||!range(p.d,6)||!l.grid.some(t=>E.same(t,p))||result.concat(l.fixed).some(t=>E.same(t,p)))return fallback;
      if(!['tile','fork','bell','start'].includes(p.k))return fallback;
      if(!sandbox&&result.filter(t=>t.k===p.k).length>=l.solution.filter(t=>t.k===p.k).length)return fallback;
      result.push({x:p.x,y:p.y,d:p.d,k:p.k});
    }
    return sandbox&&result.filter(p=>p.k==='start').length!==1?fallback:result;
  }
  let saved;
  try{saved=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(key))}catch{}
  const data={
    level:window.BooplandFeed?.pick(levels.length) ?? (range(saved?.level,levels.length)?saved.level:0),
    slot:range(saved?.slot,3)?saved.slot:-1,
    solved:levels.map((_,i)=>saved?.solved?.[i]===true),
    boards:levels.map((l,i)=>clean(saved?.boards?.[i],l)),
    designs:Array.from({length:3},(_,i)=>clean(saved?.designs?.[i],free))
  };
  function save(){
    try{(window.BooplandFeed?.storage ?? localProgress).setItem(key,JSON.stringify(data));storage=true;}catch{storage=false}
  }
  let l,layout,dpr,sandbox,placed,selected,history,kind,notice='',hint,hover,pointer;
  let helpPage=0;
  const compactHelp=matchMedia('(max-height:670px)');
  let run,phase,t=0,playing=false,speed=1,last=0,raf=0,modal='',end=0;
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const tiles=()=>l.fixed.concat(placed),count=k=>l.solution.filter(p=>p.k===k).length-placed.filter(p=>p.k===k).length;
  function choose(){
    if(!sandbox&&count(kind)<=0)kind=count('tile')?'tile':count('fork')?'fork':'tile'
  }
  function saveBoard(){
    if(sandbox)data.designs[data.slot]=placed;
    else data.boards[data.level]=placed;
    save()
  }
  function load(){
    sandbox=data.slot>=0;
    l=sandbox?free:levels[data.level];
    placed=sandbox?data.designs[data.slot]:data.boards[data.level];
    history=[];kind='tile';selected=null;
    edit();if(!layout)resize();save();update();
  }
  function edit(){
    run=hint=hover=pointer=null;phase='edit';notice='';playing=false;t=0;last=0;
    cancelAnimationFrame(raf);raf=0;choose();if(layout)resize();update()
  }
  function mutate(action){
    history.push({placed:placed.slice(),kind});
    if(history.length>150)history.shift();
    action();hint=null;notice='';choose();saveBoard();update()
  }
  function turn(n){
    if(!selected||selected.k==='bell'||run)return;
    mutate(()=>{
      const p={...selected,d:E.dir(selected.d+n)};
      placed[placed.indexOf(selected)]=p;selected=p
    })
  }
  function undo(){
    if(!run&&history.length){
      ({placed,kind}=history.pop());selected=null;notice='';hint=null;choose();saveBoard();update()
    }
  }
  function remove(){
    if(!run&&selected&&selected.k!=='start')mutate(()=>{
      kind=selected.k;placed=placed.filter(p=>p!==selected);selected=null
    })
  }
  function resize(){
    pointer=hover=null;
    const r=canvas.getBoundingClientRect();
    if(!r.width||!r.height)return;
    dpr=Math.min(3,devicePixelRatio||1);
    canvas.width=backdrop.width=Math.round(r.width*dpr);
    canvas.height=backdrop.height=Math.round(r.height*dpr);
    layout=Art.layout(l.grid,r.width,r.height,run);
    const pen=backdrop.getContext('2d');
    transform(pen);Art.table(pen,l.grid,layout);paint()
  }
  function transform(c){
    const {x,y,x0,y0,scale:s}=layout;
    c.setTransform(dpr*s,0,0,dpr*s,dpr*(x-x0*s),dpr*(y-y0*s));
    c.lineJoin=c.lineCap='round'
  }
  function paint(){
    if(!layout)return;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(backdrop,0,0);
    transform(ctx);
    const draft=pointer?.path?.length>1?E.chain(pointer.path):[];
    Art.draw(ctx,{draft,tiles:tiles().concat(draft),fixed:l.fixed,l:layout,run,t,selected,hint,hover,phase,free:sandbox,reduce:reduce.matches});
    if(pointer?.zoom&&hover&&!run){
      const [u,v]=layout.point(hover),radius=50,size=radius/2.05;
      const x=Math.min(Math.max(u,radius+4),canvas.width/dpr-radius-4);
      const y=v>radius*2+30?v-radius-30:v+radius+30;
      ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
      ctx.beginPath();ctx.arc(x,y,radius,0,2*Math.PI);ctx.fillStyle='#fff3da';ctx.fill();
      ctx.strokeStyle='#845b39';ctx.lineWidth=4;ctx.stroke();ctx.clip();
      ctx.drawImage(canvas,(u-size)*dpr,(v-size)*dpr,size*2*dpr,size*2*dpr,x-radius,y-radius,2*radius,2*radius);
      ctx.restore()
    }
  }
  function message(){
    if(phase==='lost')return run.stops.find(s=>s.reason==='reverse')?.reason||run.stops[0]?.reason||'incomplete';
    if(phase==='won')return !sandbox&&data.solved.every(Boolean)?'all':'win';
    if(run)return 'running';
    if(notice)return notice;
    if(sandbox)return storage?kind==='tile'?'stroke':'build':'noSave';
    if(!count('tile')&&!count('fork'))return data.level>=12?'readyFork':'ready';
    if(data.level===0)return 'open';
    if(data.level===6||kind==='fork')return 'split';
    return 'build'
  }
  function stats(){
    const ts=tiles(),m=ts.filter(p=>p.k==='bell').length;
    const n=run?run.events.filter(e=>e.time<=t&&ts[e.id].k==='bell').length:0;
    const log=tr(message(),{n,m});
    if(id('msg').textContent!==log)id('msg').textContent=log;
    id('msg').className=phase==='lost'||['blocked','need','full'].includes(notice)?'bad':'';
    const tally=n+' / '+m;
    if($('#goals span').textContent!==tally)$('#goals span').textContent=tally;
    id('seek').value=Math.floor(t)
  }
  function update(){
    $('#levels span').textContent=sandbox?tr('levels'):String(data.level+1).padStart(2,'0')+' / 24';
    $('#studio span').textContent=sandbox?tr('slot',{n:data.slot+1}):tr('studio');
    id('edit').hidden=!!run;id('review').hidden=!run;
    for(const el of document.querySelectorAll('[data-kind]')){
      const k=el.dataset.kind,txt=el.querySelector('span');
      el.hidden=!sandbox&&!l.solution.some(p=>p.k===k);
      el.disabled=!sandbox&&!count(k);
      el.setAttribute('aria-pressed',kind===k&&!el.disabled);
      if(txt)txt.textContent=sandbox?'':count(k)
    }
    id('hint').hidden=sandbox;
    id('reset').hidden=!sandbox;
    id('undo').disabled=!history.length;
    id('left').disabled=id('right').disabled=!selected||selected.k==='bell';
    id('erase').disabled=!selected||selected.k==='start';
    if(run){
      id('seek').max=end;id('speed').textContent=speed+'×';
      const play=playing?'pause':'play';
      id('play').replaceChildren(icon(play));label(id('play'),play);
      id('next').hidden=phase==='running';
      $('#next span').textContent=tr(phase==='won'&&!sandbox?(data.level===23?'levels':'next'):'replay')
    }
    stats();paint()
  }
  function label(el,k){
    el.title=tr(k);el.setAttribute('aria-label',tr(k))
  }
  function language(){
    document.querySelectorAll('button[id]').forEach(el=>label(el,el.id));
    id('next').removeAttribute('aria-label');id('next').removeAttribute('title');
    id('goals').title=tr('bell');update();if(modal)content()
  }
  function tick(now){
    raf=0;
    if(!playing||dialog.open||document.hidden)return;
    if(last)t=Math.min(end,t+Math.min(80,now-last)*speed/13);
    last=now;
    if(t>=end)return finish();
    stats();paint();schedule()
  }
  function schedule(){if(!raf&&playing&&!dialog.open&&!document.hidden)raf=requestAnimationFrame(tick)}
  function start(){
    if(run||dialog.open)return;
    if(!tiles().some(p=>p.k==='bell'))return say('need');
    pointer=hover=hint=null;notice='';
    run=E.simulate(tiles());end=run.frames.length+30;
    speed=1;resize();replay()
  }
  function replay(){
    t=last=0;phase='running';playing=true;update();schedule()
  }
  function finish(){
    t=end;playing=false;phase=run.won?'won':'lost';
    if(run.won&&!sandbox){data.solved[data.level]=true;save()}
    update()
  }
  function toggle(){
    if(!run)return;
    if(t>=end)return replay();
    playing=!playing;last=0;update();schedule()
  }
  function say(text){notice=text;update()}
  function guide(){
    hint=l.solution.find(p=>!placed.some(q=>E.same(p,q)&&p.k===q.k&&p.d===q.d));
    if(hint){
      if(count(hint.k)>0)kind=hint.k;
      selected=placed.find(q=>E.same(hint,q));say('point')
    }else say(data.level>=12?'readyFork':'ready')
  }
  function locationOf(e){
    const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    let distance=.52,best=null;
    for(const p of l.grid){
      const [u,v]=layout.point(p),dx=(x-u)/layout.scale,dy=(y-v)/layout.scale;
      const tile=tiles().find(t=>E.same(t,p));
      const score=Math.hypot(dx,tile?Math.min(0,dy+.48)+Math.max(dy,0):dy)+(tile?0:.05);
      if(score<distance){distance=score;best=tile||p}
    }
    return best
  }
  function tap(p){
    if(!p)return;
    if(p.k==='start')return start();
    if(p.k){
      if(!placed.includes(p))return say('fixed');
      selected=p;
      if(p.k!=='bell')turn(1);else{notice='';update()}
      return
    }
    if(!sandbox&&!count(kind))return say('full');
    const incoming=E.parts(tiles()).find(b=>E.same(E.next(b.tile,b.d),p));
    const d=kind==='bell'?0:incoming?.d??selected?.d??0;
    mutate(()=>{selected={...p,k:kind,d};placed.push(selected)})
  }
  // The board consumes single-finger drags via pointer capture. Cancel the
  // compatibility gesture so a fast flick cannot swallow the next toolbar tap.
  canvas.addEventListener('touchstart',e=>{
    if(!run&&e.cancelable&&e.touches.length===1)e.preventDefault()
  },{passive:false});
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onpointerdown=e=>{
    if(run||pointer||dialog.open||e.button!==0||!e.isPrimary)return;
    const origin=locationOf(e);
    if(!origin)return;
    canvas.setPointerCapture(e.pointerId);
    const touch=pointer={origin,id:e.pointerId,x:e.clientX,y:e.clientY};
    if(sandbox&&!origin.k&&kind==='tile')touch.path=[origin];
    setTimeout(()=>{
      if(pointer!==touch)return;
      touch.zoom=true;hover=touch.target||origin;paint()
    },220)
  };
  canvas.onpointermove=e=>{
    if(!pointer||pointer.id!==e.pointerId)return;
    if(Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>8)pointer.moved=true;
    pointer.target=locationOf(e);
    if(pointer.moved&&pointer.path)pointer.path=E.trace(pointer.path,pointer.target,l.grid,placed);
    if(pointer.moved||pointer.zoom){
      if(layout.scale<48)pointer.zoom=true;
      hover=pointer.target;paint()
    }
  };
  canvas.onpointerup=e=>{
    if(!pointer||pointer.id!==e.pointerId)return;
    const {origin:p,moved,zoom,path}=pointer,q=locationOf(e);
    pointer=hover=null;
    if(run||dialog.open||!q)return paint();
    if(path&&moved){
      const line=E.trace(path,q,l.grid,placed);
      if(line.length<2)return paint();
      const group=E.chain(line);
      return mutate(()=>{placed.push(...group);selected=group.at(-1)})
    }
    if(zoom&&E.same(p,q)&&placed.includes(p)){selected=p;return update()}
    if(!moved&&E.same(p,q))return tap(p);
    if(placed.includes(p)){
      selected=p;
      if(E.same(p,q))return update();
      if(q.k)return say('blocked');
      mutate(()=>{selected={...p,x:q.x,y:q.y};placed[placed.indexOf(p)]=selected});
    }else if(p.k==='start'&&E.same(E.next(p,p.d),q))start();
    else if(!p.k&&!q.k)tap(q);
    else paint()
  };
  canvas.onlostpointercapture=canvas.onpointercancel=e=>{
    if(pointer?.id===e.pointerId){pointer=hover=null;paint()}
  };
  function button(parent,text,fn,cls=''){
    const el=document.createElement('button');
    el.textContent=text;el.onclick=fn;el.className=cls;parent.append(el);return el
  }
  function para(text){
    const p=document.createElement('p');p.textContent=text;card.append(p);return p
  }
  function content(){
    card.replaceChildren();footer.replaceChildren();id('heading').textContent=tr(modal);
    if(modal==='levels'){
      const map=document.createElement('div');map.className='map';card.append(map);
      levels.forEach((_,i)=>{
        const el=button(map,(i+1).toString(),()=>jump(i,-1),(data.solved[i]?'solved ':'')+(!sandbox&&data.level===i?'current':''));
        el.setAttribute('aria-pressed',!sandbox&&data.level===i)
      });
      button(footer,tr('studio'),()=>show('studio'))
    }else if(modal==='studio'){
      para(tr(storage?'auto':'noSave'));
      data.designs.forEach((board,i)=>{
        const slot=button(card,tr('slot',{n:i+1}),()=>jump(data.level,i),'slot'+(i===data.slot?' current':''));
        slot.prepend(icon('studio'));
        const s=document.createElement('span');s.textContent='× '+board.length;slot.append(s)
      });
      button(footer,tr('levels'),()=>show('levels'))
    }else if(modal==='help'){
      const sections=[
        [['bell','goalTip'],['tile','tapTip'],['right','angleTip'],['fork','forkTip']],
        [['hint','zoomTip'],['play','timeTip'],['studio','freeTip']]
      ];
      for(const [name,k] of compactHelp.matches?sections[helpPage]:sections.flat()){
        const p=para(tr(k));p.className='guide';p.prepend(icon(name))
      }
      if(compactHelp.matches){
        const flip=button(footer,(helpPage+1)+' / 2',()=>{helpPage=1-helpPage;content();card.scrollTop=0;$('.flip').focus()},'flip');
        flip.append(icon('back'));flip.classList.toggle('forward',!helpPage)
      }
      button(footer,tr('resume'),close,'push')
    }else{
      para(sandbox?tr('slot',{n:data.slot+1}):tr('levels')+' '+(data.level+1)+' / 24');
      para(tr(storage?'auto':'noSave'));
      button(card,tr('reset'),()=>{close();edit();mutate(()=>{placed=sandbox?initial():[];selected=null})},'slot');
      button(footer,tr('levels'),()=>show('levels'));
      button(footer,tr('resume'),close,'push')
    }
  }
  function show(k){
    pointer=hover=null;modal=k;helpPage=0;last=0;content();
    if(!dialog.open)dialog.showModal();
    card.scrollTop=0;id('close').focus()
  }
  function close(){dialog.close();modal='';last=0;schedule();paint()}
  function jump(level,slot){
    close();data.level=level;data.slot=slot;load()
  }
  dialog.oncancel=e=>{e.preventDefault();close()};
  for(const k of ['pause','levels','studio','help'])id(k).onclick=()=>show(k);
  for(const el of document.querySelectorAll('[data-kind]'))el.onclick=()=>{
    kind=el.dataset.kind;hint=null;notice='';update()
  };
  id('left').onclick=()=>turn(-1);id('right').onclick=()=>turn(1);
  id('push').onclick=start;id('hint').onclick=guide;id('erase').onclick=remove;
  id('undo').onclick=undo;id('reset').onclick=()=>mutate(()=>{placed=initial();selected=null});
  id('retry').onclick=edit;id('close').onclick=close;id('play').onclick=toggle;
  id('next').onclick=()=>{
    if(phase==='won'&&!sandbox){
      if(data.level===levels.length-1)return show('levels');
      jump(data.level+1,-1)
    }else{speed=.25;replay()}
  };
  id('speed').onclick=()=>{speed=speed===1?.5:speed===.5?.25:1;update()};
  id('seek').oninput=e=>{
    t=+e.target.value;playing=false;
    if(t===end)return finish();
    phase='running';update()
  };
  window.addEventListener('keydown',e=>{
    if(e.repeat||dialog.open)return;
    if(e.key==='Escape'&&!e.ctrlKey&&!e.altKey&&!e.metaKey){e.preventDefault();return show('pause')}
    if(e.target.matches('input')||e.altKey||((e.ctrlKey||e.metaKey)&&(e.shiftKey||e.key.toLowerCase()!=='z')))return;
    if(e.code==='Space'&&!e.target.matches('button,a')){e.preventDefault();run?toggle():start()}
    if(e.key==='ArrowLeft')turn(-1);
    if(e.key==='ArrowRight')turn(1);
    if(e.key==='Delete')remove();
    if(e.key.toLowerCase()==='z'&&(e.ctrlKey||e.metaKey)){e.preventDefault();undo()}
  });
  function suspend(){if(playing&&!modal)show('pause')}
  window.addEventListener('blur',suspend);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)suspend();
    last=0;schedule()
  });
  compactHelp.addEventListener('change',()=>{if(modal==='help'){helpPage=0;content()}});
  window.addEventListener('boopland:languagechange',language);
  load();language();
  new ResizeObserver(resize).observe(canvas);
  window.BooplandLoader?.waitFor(Art.mouse.decode().then(paint));
})();