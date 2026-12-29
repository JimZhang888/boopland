(() => {
  'use strict';
  const E=Bay, {t}=BooplandI18n, $=id=>document.getElementById(id);
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    merge(next,other,before,slots){
      function unpack(value){
        if(typeof value.data!=='string'||value.data.length>1500000||checksum(value.data)!==value.hash)return {};
        try{return JSON.parse(value.data)||{}}catch{return {}}
      }
      const own=unpack(next),latest=unpack(other),old=unpack(before);
      if(!Array.isArray(own.best)||!Array.isArray(latest.best))return;
      own.best.forEach((n,i)=>{
        if(integer(latest.best[i],2000))own.best[i]=Math.max(n,latest.best[i]);
      });
      slots(own.slots,latest.slots,old.slots);
      next.data=JSON.stringify(own);
      next.hash=checksum(next.data);
    }
  });
  const modal=document.querySelector('dialog'),canvas=$('map'),KEY='boopland:sandcastle-bay:v1';
  const copy=o=>JSON.parse(JSON.stringify(o));
  const paths={
    pause:'M8 5v14M16 5v14',undo:'M9 5 3 11l6 6M4 11h10q7 0 7 6v2',
    reset:'M5 8a8 8 0 1 1-1 6M4 3v6h6',levels:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    front:'M2 9q2 2 5 0t5 0 5 0 5 0M2 15q2 2 5 0t5 0 5 0 5 0',
    preview:'M2 12Q12 -2 22 12Q12 26 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    go:'M6 4 20 12 6 20Z'
  };
  const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>';
  const buttons=E.tools.map((key,k)=>{
    const b=document.createElement('button');
    b.innerHTML='<img draggable="false" alt="" src="assets/'+key+'.webp"><span data-i18n="'+key+'"></span><i></i>';
    b.onclick=()=>select(k);$('tools').append(b);return b;
  });
  BooplandI18n.apply($('tools'));
  for(const k of ['pause','undo','reset'])$(k).innerHTML=icon(k);
  const db={id:0,best:Array(24).fill(0),slots:{},speed:1};
  let slot,s,f,preview,mode='',hover=-1,stroke=null,effect,notice,tool=0,last=0,acc=0,dirty=true,available=true,ready=false;
  let raf=0,idle=0;
  function wake(){
    clearTimeout(idle);
    if(ready&&!raf&&!document.hidden)raf=requestAnimationFrame(animate);
  }
  function mark(){dirty=true;wake()}
  const checksum=data=>{
    let h=2166136261;
    for(let i=0;i<data.length;i++)h=Math.imul(h^data.charCodeAt(i),16777619);
    return (h>>>0).toString(36);
  };
  const integer=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
  function read(){
    let raw;
    try{raw=(window.BooplandFeed?.storage ?? localProgress).getItem(KEY)}catch{available=false}
    try{
      if(!raw||raw.length>1500000)return;
      const {data,hash}=JSON.parse(raw);
      if(typeof data!=='string'||hash!==checksum(data))return;
      const d=JSON.parse(data);
      if(!integer(d.id,25)||!Array.isArray(d.best)||d.best.length!==24||!d.best.every(v=>integer(v,2000)))return;
      db.id=d.id;db.best=d.best;db.speed=d.speed===3?3:1;
      for(let i=0;i<=24;i++){
        const v=d.slots?.[i];if(!v)continue;
        const base=v.base,original=E.create(i);
        if(!base||base.id!==i||base.x!==original.x||base.total!==original.total||!integer(base.turn,i===24?1e8:original.total)||
          !(base.hp>0&&base.hp<=100&&Number.isFinite(base.hp))||!integer(base.spent,1e8)||!Object.hasOwn(E.patterns,base.front)||
          ![.65,1,1.35].includes(base.force)||JSON.stringify(base.mark)!==JSON.stringify(original.mark)||
          !Array.isArray(base.stock)||base.stock.length!==6||!base.stock.every(v=>integer(v,100))||
          !['bed','trace','delta','kind','height','armor'].every(k=>Array.isArray(base[k])&&base[k].length===99&&base[k].every(x=>Number.isFinite(x)&&x>=-6&&x<=10))||
          !base.kind.every(x=>integer(x,3))||!base.armor.every(x=>[0,3,4,5].includes(x))||
          !base.height.every(x=>x>=0&&x<=3.5)||!Array.isArray(v.moves)||v.moves.length>2000||
          !v.moves.every(a=>Array.isArray(a)&&a.length<=99&&a.every(x=>integer(x,594)))||!integer(v.tick,E.T+1))continue;
        db.slots[i]=v;
      }
    }catch{/* A corrupt entry never blocks play. */}
  }
  function save(){
    if(f)slot.tick=f.t;
    try{
      const data=JSON.stringify(db);
      (window.BooplandFeed?.storage ?? localProgress).setItem(KEY,JSON.stringify({data,hash:checksum(data)}));
      available=true;
      if(notice?.[0]==='nosave')notice=null;
    }catch{available=false;notice=['nosave'];tip()}
  }
  function replay(){
    s=copy(slot.base);
    for(const group of slot.moves)for(const n of group)E.build(s,n%E.N,Math.floor(n/E.N));
  }
  function enter(id,reset=false){
    close();f=preview=effect=stroke=null;hover=-1;tool=0;db.id=id;
    if(reset||!db.slots[id])db.slots[id]={base:E.create(id),moves:[],tick:0};
    slot=db.slots[id];replay();notice=available?null:['nosave'];
    if(slot.tick){
      f=E.begin(s);
      while(f.t<slot.tick)E.step(f);
      if(f.t===E.T)finish();
      else show('pause');
    }
    save();sync();
  }
  function tip(){
    let entry=notice||[s.id===24?'free':!s.id&&!s.spent?'welcome':s.id>=8&&!s.spent?'soft':'guide'];
    if(preview)entry=['test',{hp:Math.ceil(preview.hp)}];
    if(f)entry=['flow'];
    else if(E.result(s))entry=[E.result(s)];
    $('tip').textContent=t(...entry);
  }
  function life(){
    $('hp').textContent=s.id===24?'∞':Math.ceil(s.hp);
    document.querySelector('.meter b').style.width=s.hp+'%';
  }
  function sync(){
    const done=E.result(s),locked=!!f||!!done;
    $('mate').src='assets/'+(done==='won'?'happy':'crab')+'.webp';
    $('levels').innerHTML=icon('levels')+(s.id===24?'∞':(s.id+1)+' / 24');
    $('levels').setAttribute('aria-label',t('levels')+' '+$('levels').textContent);
    $('levels').title=t('levels');
    $('front').innerHTML=icon('front')+t('wave',{n:s.id===24?s.turn+1:Math.min(s.total,s.turn+1)+' / '+s.total})+(s.id===24?' ▾':'');
    $('front').disabled=s.id!==24||locked;
    $('preview').innerHTML=icon('preview')+'<span>'+t('forecast')+'</span>';
    $('preview').setAttribute('aria-pressed',!!preview);
    $('preview').disabled=locked;
    $('speed').textContent=db.speed+'×';
    $('undo').disabled=locked||!slot.moves.length;
    $('pause').disabled=!!done;
    $('go').innerHTML=icon(f?'pause':'go')+t(f?'pause':done?'resume':'go');
    buttons.forEach((b,i)=>{
      b.disabled=locked;b.setAttribute('aria-pressed',tool===i);
      b.classList.toggle('empty',s.stock[i]===0);
      b.querySelector('i').textContent=s.id===24?'∞':s.stock[i];
      b.title=t(E.tools[i]+'Tip');
    });
    tip();life();mark();
  }
  function select(k){
    if(f||E.result(s)||mode||stroke)return;
    tool=k;notice=[s.stock[k]?E.tools[k]+'Tip':'empty'];preview=null;sync();
  }
  function predict(){
    if(f||mode||E.result(s))return;
    if(preview)preview=null;
    else {
      preview=copy(s);
      const future=E.begin(preview);
      while(future.t<E.T)E.step(future);
    }
    sync();
  }
  function apply(i){
    if(stroke.seen.has(i))return;
    stroke.seen.add(i);
    const err=E.build(s,i,tool);
    if(!err){
      if(!stroke.moves.length)slot.moves.push(stroke.moves);
      stroke.moves.push(i+tool*E.N);
      preview=null;
    }
    notice=[err||E.tools[tool]+'Tip'];
    effect={time:performance.now(),i,bad:!!err};sync();
  }
  function point(e){
    const r=canvas.getBoundingClientRect();
    const x=Math.floor(E.W*(e.clientX-r.left)/r.width),y=Math.floor(E.H*(e.clientY-r.top)/r.height);
    return integer(x,E.W)&&integer(y,E.H)?y*E.W+x:-1;
  }
  function endStroke(){
    if(!stroke)return;
    stroke=null;
    if(slot.moves.length>300){slot.base=copy(s);slot.moves=[]}
    save();sync();
  }
  canvas.onpointerdown=e=>{
    if(!ready||mode||stroke||f||E.result(s)||e.button!==0)return;
    const i=point(e);if(i<0)return;
    canvas.setPointerCapture(e.pointerId);
    stroke={id:e.pointerId,moves:[],seen:new Set(),last:i};hover=e.pointerType==='mouse'?i:-1;apply(i);
  };
  canvas.onpointermove=e=>{
    if(mode||f||E.result(s)||stroke&&stroke.id!==e.pointerId)return;
    const i=point(e);hover=e.pointerType==='mouse'?i:-1;mark();
    if(!stroke)return;
    const a=stroke.last;stroke.last=i;
    if(i<0)return;
    if(a<0){apply(i);return}
    const x=a%E.W,y=a/E.W|0,dx=i%E.W-x,dy=(i/E.W|0)-y,n=Math.max(Math.abs(dx),Math.abs(dy));
    for(let j=1;j<=n;j++)apply(Math.round(y+dy*j/n)*E.W+Math.round(x+dx*j/n));
  };
  canvas.onpointerleave=()=>{hover=-1;mark()};
  canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{if(stroke?.id===e.pointerId)endStroke()};
  canvas.onkeydown=e=>{
    const step={ArrowUp:-11,ArrowDown:11,ArrowLeft:-1,ArrowRight:1}[e.key];
    if(f||mode||E.result(s)||e.altKey||e.ctrlKey||e.metaKey)return;
    if(step){
      e.preventDefault();
      if(hover<0)hover=60;
      else if(E.near[hover].includes(hover+step))hover+=step;
      mark();
    }else if(e.key==='Enter'||e.key===' '){
      e.preventDefault();if(hover<0)hover=60;
      stroke={moves:[],seen:new Set()};apply(hover);endStroke();
    }
  };
  $('undo').onclick=()=>{
    if(stroke)return;
    slot.moves.pop();replay();preview=null;effect=null;notice=null;save();sync();
  };
  $('speed').onclick=()=>{db.speed=db.speed===1?3:1;save();sync()};
  $('preview').onclick=predict;
  $('go').onclick=()=>{
    if(!ready)return;
    if(E.result(s))return show(E.result(s));
    if(f)return show('pause');
    endStroke();hover=-1;preview=effect=null;acc=0;last=performance.now();
    f=E.begin(s);save();sync();
  };
  function finish(){
    const {budget,startHp}=f;
    f=null;
    notice=['report',{loss:Math.ceil(startHp)-Math.ceil(s.hp),a:budget.washed.toFixed(1),b:budget.settled.toFixed(1)}];
    const outcome=E.result(s);
    if(outcome){
      slot.tick=E.T;
      if(outcome==='won')db.best[s.id]=Math.max(db.best[s.id],E.score(s));
      show(outcome);
    }else{
      slot.base=copy(s);slot.moves=[];slot.tick=0;
      if(s.id===24)notice=['free'];
    }
    save();sync();
  }
  function close(){
    mode='';if(modal.open)modal.close();
    last=performance.now();mark();
  }
  function control(container,label,action,cls=''){
    const b=document.createElement('button');b.textContent=label;b.className=cls;b.onclick=action;
    container.appendChild(b);return b;
  }
  function show(key){
    endStroke();save();mode=key;hover=-1;
    const content=$('content'),choices=$('choices');
    content.replaceChildren();choices.replaceChildren();
    $('heading').textContent=t(key);
    const option=(label,fn,primary=false)=>control(choices,t(label),fn,primary?'primary':'');
    const paragraph=txt=>{const p=document.createElement('p');p.textContent=txt;content.appendChild(p)};
    if(key==='levels'){
      const grid=document.createElement('div');grid.className='picker';content.appendChild(grid);
      for(let j=0;j<24;j++){
        const b=control(grid,''+(j+1),()=>enter(j),j===s.id?'current':'');
        if(db.best[j])b.innerHTML+='<small>★ '+db.best[j]+'</small>';
        else if(db.slots[j])b.innerHTML+='<small>• • •</small>';
      }
      option('sandbox',()=>enter(24),true);
    }else if(key==='sandbox'){
      paragraph(t('free'));
      const grid=document.createElement('div');grid.className='picker';content.appendChild(grid);
      for(const [i,code] of ['A','B','C','D','E','F','G','H','I','J','K','M'].entries()){
        const label=['↘','⇘','↓','⇙','↙','↓ ↓','↓↓↓','→','←','→↓','↓←','→←'][i];
        const b=control(grid,label,()=>{slot.base.front=s.front=code;show(key);sync()},s.front===code?'current':'');
        b.style.fontSize='19px';
      }
      for(const v of [.65,1,1.35])control(choices,v+'×',()=>{slot.base.force=s.force=v;close();save();sync()},s.force===v?'primary':'');
    }else if(key==='help'){
      paragraph(t('guide'));
      for(const k of E.tools){
        const row=document.createElement('div');row.className='row';
        row.innerHTML='<img alt="" src="assets/'+k+'.webp">';
        row.append(t(k+'Tip'));content.append(row);
      }
      for(const k of ['rules','traces','points'])paragraph(t(k));
      option('resume',close,true);
    }else if(key==='reset'){
      paragraph(t('ask'));
      option('close',close);option('reset',()=>enter(s.id,true),true);
    }else if(key==='pause'){
      paragraph(t('wave',{n:s.turn+1})+' · ♥ '+Math.ceil(s.hp));
      paragraph(t('guide'));
      option('reset',()=>show('reset'));option('resume',close,true);
    }else{
      const win=key==='won';
      content.innerHTML='<img alt="" src="assets/'+(win?'happy':'crab')+'.webp">';
      if(win){
        content.innerHTML+='<div><strong>★ '+E.score(s)+'</strong> · '+t('best',{n:db.best[s.id]})+'</div>';
        paragraph('♥ '+Math.ceil(s.hp)+' · '+t('points'));
      }else paragraph(t('reason'));
      option('reset',()=>enter(s.id,true));
      if(win)option(s.id===23?'levels':'next',()=>s.id===23?show('levels'):enter(s.id+1),true);
      else option('retry',()=>{slot.tick=0;slot.moves=[];enter(s.id)},true);
    }
    if(!modal.open)modal.showModal();
    content.scrollTop=0;
    mark();
  }
  $('close').onclick=close;
  modal.oncancel=e=>{e.preventDefault();close()};
  for(const key of ['help','levels','pause','reset'])$(key).onclick=()=>show(key);
  $('front').onclick=()=>{preview=null;sync();show('sandbox')};
  addEventListener('keydown',e=>{
    if(mode||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
    if(e.key==='Escape'){e.preventDefault();$('pause').click()}
    else if(e.key==='z')$('undo').click();
    else if(e.key==='p')$('preview').click();
    else if(/^[1-6]$/.test(e.key))select(+e.key-1);
  });
  addEventListener('boopland:languagechange',()=>{sync();if(mode)show(mode)});
  addEventListener('pagehide',()=>{endStroke();save()});
  function suspend(){endStroke();if(f&&!mode)show('pause');save()}
  addEventListener('blur',()=>{if(stroke||(f&&!mode))suspend()});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)suspend();
    last=performance.now();mark();
  });
  new ResizeObserver(mark).observe(canvas);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let painted=0;
  motion.addEventListener('change',mark);
  function animate(now){
    if(!document.hidden){
      if(f&&!mode){
        acc+=Math.min(100,Math.max(0,now-last))*db.speed;
        if(acc>=25){
          while(acc>=25&&f){acc-=25;E.step(f);if(f.t===E.T)finish()}
          life();mark();
        }
      }
      if(dirty||!mode&&!f&&!motion.matches&&(effect&&now-effect.time<450||now-painted>80)){
        BayPaint.draw(s,f,preview,hover,tool,effect,now);painted=now;dirty=false;
      }
    }
    last=now;raf=0;
    if(mode||document.hidden)return;
    if(f||(!motion.matches&&effect&&now-effect.time<450))wake();
    else if(!motion.matches)idle=setTimeout(wake,80);
  }
  read();enter(window.BooplandFeed?.pick(db.best.length) ?? db.id);
  BayPaint.ready.then(()=>{ready=true;wake()}).catch(()=>{});
})();