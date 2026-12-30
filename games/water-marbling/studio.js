(() => {
  'use strict';
  // Let the shared loader handle a failed startup script and offer a retry.
  if(typeof Marbling==='undefined'||!window.BooplandI18n)return;
  const M=Marbling, {W,H}=M, I=BooplandI18n, t=I.t;
  const $=id=>document.getElementById(id), canvas=$('water'), tray=$('tray'), pool=$('pool');
  const modal=$('modal'), panel=$('content'), buttons=[...document.querySelectorAll('[data-mode]')];
  const media=matchMedia('(prefers-reduced-motion: reduce)');
  const key='boopland.water-marbling.v1';
  const range=(x,n)=>Number.isInteger(x)&&x>=0&&x<n;
  const clamp=(v,max)=>Math.max(0,Math.min(v,max));
  const clone=obj=>JSON.parse(JSON.stringify(obj));
  const storage=()=>window.BooplandFeed?.storage??window.BooplandStorage??localStorage;
  const validWeave=a=>a.counter===undefined||(a.m===1&&a.counter===true);
  const validAction=a=>a && validWeave(a) && range(a.s,3)&&range(a.b,6)&&range(a.c,5)&&range(a.m,3)
     && (a.d===1||a.d===-1)&&Array.isArray(a.p)&&a.p.length%2===0
     && a.p.length>=2&&a.p.length<=2*M.STEPS&&a.p.every((v,i)=>Number.isFinite(v)&&v>=0&&v<=(i%2?H:W));
  const valid=w=>w && validWeave(w) && range(w.id,M.blank+1)&&range(w.b,6)&&range(w.c,5)&&range(w.s,3)&&range(w.m,3)
     && Array.isArray(w.acts)&&w.acts.length<=M.LIMIT&&w.acts.every(validAction)&&range(w.pos,w.acts.length+1);
  function fresh(id){
    return {id,b:M.starters[id],c:[2,0,1,2,0,2,1,0,0][id],s:1,m:0,pos:0,acts:[]};
  }
  const readAlbum=data=>Array.isArray(data?.album)?data.album.filter(a=>valid(a?.w)&&
    Number.isSafeInteger(a.time)&&a.time>0&&a.time<9e15).slice(0,24):[];
  let lastSaved;
  function load(){
    let data;
    try {lastSaved=storage().getItem(key);data=JSON.parse(lastSaved)} catch {}
    const w=valid(data?.w)?data.w:fresh(0);
    const pick=window.BooplandFeed?.pick(M.blank)??w.id;
    return {
      w:window.BooplandFeed?fresh(pick):w,
      previous:valid(data?.previous)?data.previous:null,
      stamps:Array.from({length:M.blank},(_,i)=>!!data?.stamps?.[i]),
      album:readAlbum(data)
    };
  }
  const store=load();
  let w=store.w, memory=false, bath=M.base(w.id), vertical=false, gesture=null, page=null;
  let canvasFrame=0, previewFrame=0, printToken=0, toastTime=0, tipTime=0;
  const cached=new Map();
  const cursor={x:W/2,y:H/2};
  const ui={modes:['ink','feather','swirl'],sizes:['small','medium','large']};
  // Keep the in-progress canvas local while picking up album edits from other tabs.
  function refreshAlbum(){
    if(memory||window.BooplandFeed)return;
    try {
      const raw=storage().getItem(key);
      if(raw===lastSaved)return;
      const data=JSON.parse(raw);
      store.album=readAlbum(data);
      store.stamps=store.stamps.map((v,i)=>v||!!data?.stamps?.[i]);
      lastSaved=raw;
    } catch { /* Keep the current artwork usable when storage is unavailable. */ }
  }
  function saveLabel(){
    $('save').classList.toggle('warn',memory);
    $('save').textContent=memory?t('temporary'):window.BooplandFeed?.saveNote??t('autosave');
  }
  function persist(){
    const before=memory;
    refreshAlbum();
    try{
      const raw=JSON.stringify(store);
      if(memory||raw!==lastSaved)storage().setItem(key,raw);
      lastSaved=raw;memory=false;
    } catch{memory=true}
    if(!before && memory) notify('temporary');
    saveLabel();
  }
  function notify(name){
    const node=$('toast');
    clearTimeout(toastTime);
    if(modal.open) modal.append(node); else document.body.append(node);
    node.hidden=false; node.textContent=t(name);
    toastTime=setTimeout(()=>node.hidden=true,2500);
  }
  function elem(tag,cls='',text=''){
    const el=document.createElement(tag);el.className=cls;
    if(text) el.textContent=text;
    return el;
  }
  function icon(name,cls=''){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('class',cls);svg.setAttribute('aria-hidden','true');
    svg.innerHTML='<use href="#'+name+'"/>';
    return svg;
  }
  function button(label,fn,cls='flat',id=''){
    const b=elem('button',cls,label?t(label):'');
    b.onclick=fn;if(id)b.id=id;return b;
  }
  function row(...children){
    const div=elem('div','row');div.append(...children);panel.append(div);return div;
  }
  const paragraph=(key,cls='')=>panel.append(elem('p',cls,t(key)));

  // Seeded fibre and wash. Generated locally so printed canvases remain
  // readable even under file://, where drawing external bitmaps can taint them.
  function texture(kind){
    const c=elem('canvas'); c.width=c.height=384;
    const ctx=c.getContext('2d'), data=ctx.createImageData(c.width,c.height);
    let seed=240186;
    function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
    const noise=Array.from({length:4096},()=>rand()-.5);
    function sample(x,y){
      const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;
      const v=(u,w)=>noise[(u&63)+(w&63)*64];
      return (v(i,j)*(1-a)+v(i+1,j)*a)*(1-b)+(v(i,j+1)*(1-a)+v(i+1,j+1)*a)*b;
    }
    for(let y=0;y<384;y++)for(let x=0;x<384;x++){
      const i=(y*384+x)*4;
      const fine=(rand()+rand()-1)*25,soft=sample(x/3,y/3)*17+sample(x/12,y/12)*12+sample(x/48,y/48)*19;
      const grain=y+sample(x/90,y/70)*11;
      const g=kind==='wood'?245+fine*.42+Math.sin(grain*1.7)*4+sample(x/30,grain)*32:
              kind==='ink'?129+1.55*fine+soft:253+fine*.25+soft*.21;
      data.data[i]=g;data.data[i+1]=g;data.data[i+2]=g;data.data[i+3]=255;
    }
    ctx.putImageData(data,0,0);return c;
  }
  const wash=texture('ink');
  for(const name of ['grain','wood']) document.documentElement.style.setProperty('--'+name,'url('+texture(name).toDataURL('image/png')+')');
  function paint(target,b,rotate=false,print=false,fast=false){
    const ctx=target.getContext('2d',{alpha:false});
    ctx.save();
    const scale=target.width/(rotate?H:W);
    ctx.scale(scale,scale);
    if(rotate){ctx.translate(H,0);ctx.rotate(Math.PI/2)}
    M.draw(ctx,b);
    if(!fast){
      ctx.save();ctx.globalCompositeOperation='soft-light';ctx.globalAlpha=.74;
      ctx.scale(.54,.54);ctx.fillStyle=ctx.createPattern(wash,'repeat');
      ctx.fillRect(0,0,W/.54,H/.54);ctx.restore();
    }
    if(print){
      const border=(inset,r,color,line)=>{
        ctx.beginPath();ctx.roundRect(inset,inset,W-inset*2,H-inset*2,r);
        ctx.strokeStyle=color;ctx.lineWidth=line;ctx.stroke();
      };
      border(0,10,'#fff4d9',9);border(4.8,7,'#735035',1.2);border(10,5,'#fff6dd',1.5);
      ctx.fillStyle='#fff4d9';ctx.beginPath();ctx.arc(24,H/2,7,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#795b38';ctx.lineWidth=1.1;ctx.stroke();
      ctx.beginPath();ctx.arc(24,H/2,9,0,Math.PI*2);ctx.strokeStyle='#fff4da';ctx.lineWidth=.65;ctx.stroke();
    }
    ctx.restore();
  }
  function draw(b=bath){
    cancelAnimationFrame(canvasFrame);
    canvasFrame=0;
    if(!document.hidden) paint(canvas,b,vertical,false,!!gesture);
  }
  function invalidate(){
    if(!canvasFrame && !document.hidden) canvasFrame=requestAnimationFrame(()=>draw());
  }
  function place(node,x,y,r){
    node.style.left=(vertical?1-y/H:x/W)*100+'%';
    node.style.top=(vertical?x/W:y/H)*100+'%';
    node.style.width=r*200/(vertical?H:W)+'%';
    node.hidden=false;
  }
  function fit(){
    const rect=pool.getBoundingClientRect(), style=getComputedStyle(tray);
    const edge=2*(parseFloat(style.paddingLeft)+parseFloat(style.borderLeftWidth));
    const aw=rect.width-edge,ah=rect.height-edge-4;
    const rotate=ah>aw*1.05;
    if(gesture && vertical!==rotate) finish(false);
    vertical=rotate;
    const width=rotate?H:W,height=rotate?W:H;
    const zoom=Math.max(.1,Math.min(aw/width,ah/height));
    tray.style.width=(width*zoom+edge)+'px';
    tray.style.height=(height*zoom+edge)+'px';
    const scale=clamp(zoom*Math.max(1.55,window.devicePixelRatio||1),3.5);
    canvas.width=Math.max(1,Math.round(width*scale));
    canvas.height=Math.max(1,Math.round(height*scale));
    if(!$('cursor').hidden) showCursor();
    draw();
  }
  function preview(b){
    const c=elem('canvas');c.width=400;c.height=210;paint(c,b);
    return c;
  }
  // Reuse recent vector states, keep only a few checkpoints for long works.
  function cache(pos,b){
    cached.set(pos,b);
    if(cached.size>14){
      for(const n of cached.keys()){
        if(Math.abs(pos-n)>3 && n%16!==0){cached.delete(n);return}
      }
      cached.delete(cached.keys().next().value);
    }
  }
  function restore(){
    let from=0;
    for(const n of cached.keys())if(n<=w.pos && n>=from)from=n;
    let b=cached.get(from)||M.base(w.id);
    if(from<w.pos && cached.has(from)) b=M.copy(b);
    for(let i=from;i<w.pos;i++){
      M.apply(b,w.acts[i]);
      if((i+1)%16===0 && i+1<w.pos)cache(i+1,M.copy(b));
    }
    bath=b;
  }
  function select(work){
    stopPreview();
    if(w.pos||w.acts.length)store.previous=w;
    w=store.w=clone(work);cached.clear();restore();close();draw();sync();
  }
  function goal(work){
    if(work.id===M.blank)return -1;
    const acts=work.acts.slice(0,work.pos), drops=acts.filter(a=>a.m===0&&a.p.length===2);
    const drag=m=>acts.filter(a=>a.m===m&&a.p.length>2).length;
    const color=c=>drops.some(a=>a.c===c);
    const spun=acts.some(a=>a.m===2);
    const count=key=>new Set(drops.map(a=>a[key])).size;
    const steps=[
      [color(2),drag(0)],
      [drag(1),drag(1)>1],
      [color(1),drops.filter(a=>a.c===1).length>=2],
      [spun,drag(2)],
      [color(0),color(3)],
      [color(2),drag(0)>=2],
      [count('s')>=2,drag(1)],
      [count('c')>=3,spun]
    ][work.id];
    return !steps[0]?0:!steps[1]?1:2;
  }
  function nameOf(id){return t('proof'+id)}
  function truth(el,val){el.setAttribute('aria-pressed',String(!!val))}
  function label(el,text){el.title=text;el.setAttribute('aria-label',text)}
  function orderHint(){
    const stage=goal(w);
    $('orderTitle').textContent=stage<0?nameOf(w.id):t('orderName',{n:w.id+1,name:nameOf(w.id)})+(stage===2?'  ✓':'');
    $('hint').textContent=stage<0?t('tip0'):stage===2?t('ready'):t('q'+w.id+stage);
    $('order').title=t('new');
  }
  const tip=i=>t(i===1?(w.counter?'reverseTip':'rakeTip'):'tip'+i);
  function sync(save=true){
    clearTimeout(tipTime);
    orderHint();
    $('tip').textContent=tip(w.m);
    $('tool1').querySelector('span').textContent=t(w.counter?'reverse':'feather');
    $('tool1').classList.toggle('counter',!!w.counter);
    $('undo').disabled=!w.pos;$('redo').disabled=w.pos>=w.acts.length;
    $('print').disabled=w.id===M.blank&&!w.pos;
    const selected=M.palettes[w.b][w.c];
    document.documentElement.style.setProperty('--tone',selected);
    buttons.forEach((b,i)=>{truth(b,i===w.m);label(b,tip(i))});
    $('size').querySelector('span').textContent=t(ui.sizes[w.s]);
    $('size').querySelector('circle').setAttribute('r',[5,9,14][w.s]);
    label($('size'),t('size')+' · '+t(ui.sizes[w.s]));
    [...$('inks').children].forEach((b,i)=>{
      const color=M.palettes[w.b][i];
      b.style.color=color;
      b.lastChild.style.color=((parseInt(color.slice(1,3),16)*.3+parseInt(color.slice(3,5),16)*.59+parseInt(color.slice(5),16)*.11)<150?'#fff7e9':'#493928');
      truth(b,w.c===i);
      label(b,t('palette'+w.b)+' · '+t('color',{n:i+1})+' · '+color.toUpperCase());
    });
    if(!$('cursor').hidden) showCursor();
    if(save)persist();else saveLabel();
  }
  const choose=(i)=>{if(gesture)return;w.c=i;w.m=0;delete w.counter;sync()};
  for(let i=0;i<5;i++){
    const b=button('',()=>choose(i),'','color'+i);
    b.dataset.color=i;b.append(icon('pot','well'),icon('tick','tick'));$('inks').append(b);
  }
  function mode(m){
    if(gesture)return;
    if(m===1&&w.m===1&&!w.counter)w.counter=true;
    else delete w.counter;
    w.m=m;sync();
    if(getComputedStyle($('tip')).display==='none'){
      $('hint').textContent=tip(m);
      tipTime=setTimeout(orderHint,2200);
    }
  }
  buttons.forEach((b,i)=>b.onclick=()=>mode(i));
  $('size').onclick=()=>{if(!gesture){w.s=(w.s+1)%3;sync()}};
  function travel(delta){
    if(gesture||!range(w.pos+delta,w.acts.length+1))return;
    stopPreview(); cache(w.pos,bath);
    w.pos+=delta;restore();draw();sync();
  }
  $('undo').onclick=()=>travel(-1);$('redo').onclick=()=>travel(1);

  function stopPreview(){
    if(previewFrame){cancelAnimationFrame(previewFrame);previewFrame=0;draw()}
  }
  function commit(act,old){
    const prev=goal(w);
    for(const n of cached.keys())if(n>w.pos)cached.delete(n);
    cache(w.pos,old);
    w.acts.splice(w.pos);w.acts.push(act);w.pos++;
    sync();
    if(goal(w)>prev){
      $('order').classList.remove('happy');
      void $('order').offsetWidth;$('order').classList.add('happy');
    }
  }
  function room(){if(w.pos<M.LIMIT)return true;notify('full');return false}
  function action(x,y){
    return {m:w.m,c:w.c,b:w.b,s:w.s,d:1,p:[x,y],...(w.counter?{counter:true}:{})};
  }
  function tap(x,y){
    if(!room())return;
    if(w.id===M.blank&&!w.pos&&w.m!==0){notify('needInk');return}
    const a=action(x,y);
    if(w.m===1){
      const dx=vertical?1:0,dy=vertical?0:1;
      const sign=(vertical?x/W:y/H)>.65?-1:1;
      for(let j=1;j<=12;j++) a.p.push(x+dx*5*sign*j,y+dy*5*sign*j);
    }
    const old=bath;bath=M.apply(M.copy(old),a);commit(a,old);
    if(media.matches || document.hidden){draw();return}
    const start=performance.now();
    function grow(time){
      const progress=Math.min(1,(time-start)/210);
      if(progress>=1){previewFrame=0;draw();return}
      const opening=M.apply(M.copy(old),a,1-Math.pow(1-progress,3));
      paint(canvas,opening,vertical,false,true);
      previewFrame=requestAnimationFrame(grow);
    }
    if(w.m!==1 && old.films.length<90) previewFrame=requestAnimationFrame(grow);
    else draw();
    const node=$('ripple');
    place(node,x,y,M.radii[w.s]);
    node.getAnimations().forEach(a=>a.cancel());
    node.animate([{transform:'translate(-50%,-50%) scale(.6)',opacity:1},{transform:'translate(-50%,-50%) scale(1.5)',opacity:0}],{duration:460,easing:'ease-out',fill:'forwards'});
  }
  function point(e){
    const r=canvas.getBoundingClientRect(),u=clamp((e.clientX-r.left)/r.width,1),v=clamp((e.clientY-r.top)/r.height,1);
    return vertical?[v*W,(1-u)*H]:[u*W,v*H];
  }
  function startGesture(id,x,y){
    stopPreview();
    if(!room())return;
    gesture={id,old:bath,a:action(x,y),moved:false};
  }
  function extend(x,y,end=false){
    const g=gesture,{a}=g,p=a.p;
    let u=p[p.length-2],v=p[p.length-1],dist=Math.hypot(x-u,y-v);
    if(!g.moved){
      if(dist<5)return;
      if(w.id===M.blank&&!w.pos)return;
      g.moved=true;bath=M.copy(g.old);
    }
    while(dist>=(end ? .8 : 5.95) && p.length<M.STEPS*2){
      const step=Math.min(5.95,dist)/dist;
      u=clamp(u+step*(x-u),W);v=clamp(v+step*(y-v),H);
      p.push(Math.round(u*1e3)/1e3,Math.round(v*1e3)/1e3);
      M.segment(bath,a,p.length-2);dist=Math.hypot(x-u,y-v);
    }
    if(p.length===M.STEPS*2 && !g.long){g.long=true;notify('lift')}
    invalidate();
  }
  function finish(cancelled,allowTap=false){
    const g=gesture;
    if(!g)return;
    gesture=null;
    if(cancelled){bath=g.old;draw();return}
    if(g.moved){commit(g.a,g.old);draw()}
    else if(allowTap)tap(...g.a.p);
  }
  canvas.onpointerdown=e=>{
    if(gesture||!e.isPrimary||e.button!==0||modal.open)return;
    e.preventDefault();canvas.focus({preventScroll:true});$('cursor').hidden=true;
    canvas.setPointerCapture(e.pointerId);startGesture(e.pointerId,...point(e));
  };
  // Let pointer events own the stroke so the next tap can still activate undo.
  canvas.addEventListener('touchstart',e=>{
    if(gesture&&gesture.id!=='key'&&e.cancelable)e.preventDefault();
  },{passive:false});
  canvas.onpointermove=e=>{
    if(gesture?.id===e.pointerId)extend(...point(e));
    else if(!gesture && e.pointerType==='mouse'){
      [cursor.x,cursor.y]=point(e);showCursor();
    }
  };
  canvas.onpointerleave=()=>{$('cursor').hidden=true};
  canvas.onpointerup=e=>{
    if(gesture?.id!==e.pointerId)return;
    extend(...point(e),true);finish(false,true);
  };
  canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(gesture?.id===e.pointerId)finish(true)};
  function showCursor(){place($('cursor'),cursor.x,cursor.y,M.radii[w.s])}
  canvas.onfocus=()=>{if(canvas.matches(':focus-visible')) showCursor()};
  canvas.onblur=()=>{if(gesture?.id==='key')finish(false);$('cursor').hidden=true};
  addEventListener('keydown',e=>{
    if(e.repeat&&e.key==='Enter'){e.preventDefault();return}
    if(modal.open||e.altKey)return;
    const k=e.key.toLowerCase();
    if(e.metaKey||e.ctrlKey){
      if(k==='z'||k==='y'){e.preventDefault();travel(e.shiftKey||k==='y'?1:-1)}
      return;
    }
    if(k==='escape'){finish(true);$('cursor').hidden=true;return}
    if(gesture && gesture.id!=='key')return;
    if(/^[1-5]$/.test(k)){choose(+k-1);return}
    if(['q','w','e'].includes(k)){mode(['q','w','e'].indexOf(k));return}
    if(e.target!==canvas)return;
    if(k==='enter'||k===' '){e.preventDefault();if(!gesture&&!e.repeat){stopPreview();tap(cursor.x,cursor.y)}return}
    if(!k.startsWith('arrow'))return;
    e.preventDefault();
    const dx=(k==='arrowright'?1:k==='arrowleft'?-1:0)*10;
    const dy=(k==='arrowdown'?1:k==='arrowup'?-1:0)*10;
    if(e.shiftKey&&!gesture)startGesture('key',cursor.x,cursor.y);
    cursor.x=clamp(cursor.x+(vertical?dy:dx),W);cursor.y=clamp(cursor.y+(vertical?-dx:dy),H);showCursor();
    if(gesture?.id==='key')extend(cursor.x,cursor.y,true);
  });
  addEventListener('keyup',e=>{if(gesture?.id==='key' && (e.key==='Shift'||!e.shiftKey))finish(false)});
  function pause(){
    finish(false);stopPreview();cancelAnimationFrame(canvasFrame);canvasFrame=0;
    $('cursor').hidden=true;
  }
  addEventListener('blur',()=>{if(gesture)finish(false)});
  addEventListener('pagehide',pause);
  document.addEventListener('visibilitychange',()=>{
    document.documentElement.toggleAttribute('data-paused',document.hidden);
    if(document.hidden)pause();else fit();
  });

  // Dialog views share a single focus trap and a single back/close action.
  function close(){
    printToken++;page=null;modal.close();$('toast').hidden=true;
  }
  modal.oncancel=e=>{e.preventDefault();close()};
  modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}};
  $('close').onclick=close;
  function open(type,data){
    finish(false);stopPreview();
    if(type==='album'||type==='print'||type==='new')refreshAlbum();
    page={type,data};modal.dataset.view=type;printToken++;$('toast').hidden=true;
    panel.replaceChildren();$('modalTitle').textContent=t(type);
    if(!modal.open)modal.showModal();
    if(type==='help') help();
    if(type==='new') proofs();
    if(type==='palette') schemes();
    if(type==='album') gallery();
    if(type==='print') print(data);
    if(type==='delete') deletion(data);
    if(type==='restart') row(button('cancel',()=>open('new')),button('startOver',()=>select(fresh(w.id)),'solid','confirmRestart'));
    $('close').focus({preventScroll:true});
    modal.scrollTop=0;
  }
  function help(){
    const cap=elem('div','caption',t('how'));cap.prepend(icon('otter'));panel.append(cap);
    for(const k of ['tip0','rakeTip','reverseTip','tip2','about','keyboard'])paragraph(k);
    row(button('close',close,'solid'));
  }
  function proofs(){
    const div=elem('div','grid');
    for(const id of [M.blank,...Array.from({length:M.blank},(_,n)=>n)]){
      const b=button('',()=>select(fresh(id)),'cell'+(w.id===id?' active':''),'proof'+id);
      b.append(preview(M.base(id)),elem('span','',nameOf(id)));
      if(store.stamps[id]){b.append(icon('tick','tick'));label(b,nameOf(id)+' · '+t('ready'))}
      div.append(b);
    }
    const restart=button('startOver',()=>open('restart'),'flat','restart');
    const blank=div.firstElementChild;blank.className='flat';blank.querySelector('canvas').remove();
    row(blank,restart);
    if(store.previous) row(button('previous',()=>select(store.previous),'flat','previous'));
    paragraph('about','sub');
    panel.append(div);
  }
  function schemes(){
    const div=elem('div','grid');
    M.palettes.forEach((colors,i)=>{
      const b=button('',()=>{w.b=i;w.m=0;delete w.counter;close();sync()},'cell scheme','palette'+i);
      truth(b,i===w.b);
      for(const c of colors.slice(0,5)){const s=elem('i');s.style.background=c;b.append(s)}
      b.append(elem('span','',t('palette'+i)));div.append(b);
    });
    panel.append(div);paragraph('mix','sub');
  }
  function renderWork(work){
    const out=M.base(work.id);
    for(let i=0;i<work.pos;i++)M.apply(out,work.acts[i]);
    return out;
  }
  function gallery(){
    if(!store.album.length){paragraph('empty');row(button('close',close,'solid'));return}
    paragraph(memory?'temporary':window.BooplandFeed?'visit':'shelf');
    const grid=elem('div','grid');panel.append(grid);
    const jobs=[];
    store.album.forEach((a,i)=>{
      const b=button('',()=>open('print',a),'cell','work'+i);
      const c=elem('canvas');c.width=400;c.height=210;
      b.append(c,elem('span','',nameOf(a.w.id)),elem('small','',new Date(a.time).toLocaleString(I.language,{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})));
      grid.append(b);jobs.push(()=>paint(c,renderWork(a.w)));
    });
    const token=printToken;
    const loadThumb=()=>{if(printToken!==token||!jobs.length)return;jobs.shift()();requestAnimationFrame(loadThumb)};
    loadThumb();
  }
  function deletion(item){
    row(button('cancel',()=>open('print',item)),button('remove',()=>{
      refreshAlbum();
      store.album=store.album.filter(a=>a.time!==item.time||JSON.stringify(a.w)!==JSON.stringify(item.w));
      persist();open('album');
    },'flat danger','confirmDelete'));
  }
  function existing(){
    const signature=JSON.stringify(w.acts.slice(0,w.pos));
    return store.album.find(a=>a.w.id===w.id&&a.w.pos===w.pos&&JSON.stringify(a.w.acts)===signature);
  }
  function print(item){
    const work=item?item.w:w,b=item?renderWork(work):bath,token=printToken;
    const c=elem('canvas');c.width=(vertical?H:W)*6;c.height=(vertical?W:H)*6;
    paint(c,b,vertical,true);
    const wrap=elem('div','artWrap'),img=elem('img');img.id='preview';img.alt=nameOf(work.id);img.draggable=false;
    wrap.append(img);panel.append(wrap);
    const a=elem('a','solid',t('download'));a.id='download';a.download='marbling-'+(work.id+1)+'-'+work.pos+'.png';
    const found=item||existing();
    const add=button(found?'collected':'collect',()=>{
      refreshAlbum();
      if(existing()){add.textContent=t('collected');add.disabled=true;return}
      if(store.album.length>=24){notify('shelfFull');return}
      const saved=clone(w);saved.acts.length=saved.pos;
      store.album.unshift({time:Date.now(),w:saved});persist();
      add.textContent=t('collected');add.disabled=true;
      if(memory)notify('temporary');
    },'flat','collect');
    add.disabled=!!found;
    if(item){
      row(a,button('resume',()=>select(item.w),'flat','resume'));
      row(button('album',()=>open('album')),button('remove',()=>open('delete',item),'flat danger','remove'));
    } else {
      row(a,add);
      if(goal(work)===2){
        if(!store.stamps[work.id]){store.stamps[work.id]=true;persist()}
        row(button('next',()=>select(fresh((w.id+1)%M.blank)),'flat','next'));
      }
    }
    paragraph('longPress','sub');
    if(memory||window.BooplandFeed)paragraph(memory?'temporary':'visit','sub');
    // A real <img> supports long press in mobile browsers. Data URLs avoid
    // revoking a Blob while the system's save sheet is still opening.
    const src=c.toDataURL('image/png');
    if(printToken===token){img.src=src;a.href=src}
  }
  $('order').onclick=$('newBtn').onclick=()=>open('new');
  $('helpBtn').onclick=()=>open('help');
  $('palette').onclick=()=>open('palette');
  $('album').onclick=()=>open('album');
  $('print').onclick=()=>open('print');
  addEventListener('boopland:languagechange',()=>{sync(false);if(page)open(page.type,page.data)});
  restore();sync();fit();
  new ResizeObserver(fit).observe(pool);
  window.addEventListener('resize',fit);
})();

