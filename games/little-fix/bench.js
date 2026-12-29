(() => {
  'use strict';
  const $=s=>document.querySelector(s), {variant,fresh,phase,stock,solve,spin,fault,restore}=Workshop;
  const I=BooplandI18n,t=(key,args)=>I.t('little-fix.'+key,args);
  const canvas=$('#bench'), dlg=$('dialog');
  const icons={
    back:'M11 5 4 12l7 7M4 12h17',
    x:'M6 6l12 12M18 6 6 18',
    book:'M5 3h14v18H5c-3 0-3-4 0-4h14M3 19V5q0-2 2-2m3 0v9l3-2 3 2V3',
    help:'M12 2a10 10 0 1 0 .1 0M9 9c0-5 8-4 6 0-1 2-3 1-3 4m0 4v.3',
    mute:'M3 9h4l5-4v14l-5-4H3Zm13-1q4 4 0 8m3-11q6 7 0 14',
    listen:'M3 9h4l5-4v14l-5-4H3Zm13 1 5 5m0-5-5 5',
    rotate:'M7 8c-8 2-6 8 5 8s13-6 5-8M9 13l3 3-3 3m3-14v6',
    center:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5M12 8a4 4 0 1 0 .1 0',
    zoom:'M10 3a7 7 0 1 0 .1 0m5 12 6 6M7 10h6m-3-3v6',
    far:'M10 3a7 7 0 1 0 .1 0m5 12 6 6M7 10h6',
    reset:'M4 11a8 8 0 1 1 2 7M4 5v6h6',
    hint:'M9 16c0-3-4-4-4-8a7 6 0 0 1 14 0c0 4-4 5-4 8Zm1 4h4m-3-8V9h2v3',
    loosen:'M5 15 15 5l4 4L9 19l-5 1Zm7-7 4 4m0-8 2-2 4 4-2 2M3 21l3-3',
    clean:'M12 11l6-8c2-2 5 1 3 3l-8 6M10 9l5 5-3 3-5-5ZM7 12l-5 6 5 4 5-5M7 16l-3 4',
    fit:'M10 2h4l1 3 2 1 3-1 2 4-3 2v2l3 2-2 4-3-1-2 1-1 3h-4l-1-3-2-1-3 1-2-4 3-2v-2L2 9l2-4 3 1 2-1ZM12 8a4 4 0 1 0 .1 0',
    sync:'M12 3a9 9 0 1 0 .1 0M12 7v8m-3-5 3-3 3 3',
    seal:'M3 8l9-5 9 5-9 5Zm0 5 9 5 9-5m-18 4 9 5 9-5',
    start:'M7 4v16l13-8Z',pause:'M8 5v14M16 5v14',
    done:'M4 12l5 6L21 5',next:'M4 12h16m-7-7 7 7-7 7',
    undo:'M4 9h10c9 0 8 11 0 11h-3M9 4 4 9l5 5',
    lift:'M12 19V4m-6 6 6-6 6 6M4 16v5h16v-5'
  };
  const ico=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(icons[k]||icons.start)+'"/></svg>';
  for(const el of document.querySelectorAll('[data-ico]')) el.innerHTML=ico(el.dataset.ico);
  document.documentElement.style.setProperty('--paper','url('+Miniature.paper.toDataURL()+')');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const key='boopland.little-fix.v1';
  let storage,data={},volatile=false;
  try{storage=window.BooplandFeed?.storage??window.BooplandStorage??localStorage;data=JSON.parse(storage.getItem(key))||{}}
  catch{volatile=!storage}
  const orders=Workshop.orders.map((_,i)=>variant(i,data.jobs?.[i]?.variant));
  const states=orders.map((l,i)=>restore(l,data.jobs?.[i]));
  const records=orders.map((_,i)=>[1,2,3].includes(data.stars?.[i])?data.stars[i]:0);
  const saved=Number.isInteger(data.current)&&orders[data.current]?data.current:0;
  let muted=data.muted===true,ac,noise,level,s,step,selected,highlight,error,link,history,dialogMode,paused;
  let pending=null,brush=null,raf=0,stamp=0,dirty=true;
  const v={focus:0,yaw:0,pitch:0,zoom:0,tm:0,spin:0,run:0,targets:[],w:0,h:0};
  let previous='';
  function save(){
    // Leave a newer session intact on pagehide or a language-only refresh.
    const snapshot=JSON.stringify([level.i,s,muted,records]);
    if(previous===snapshot)return;
    try{
      // Merge achievements earned in another tab without losing local replays.
      const last=JSON.parse(storage.getItem(key)||'{}');
      records.forEach((v,i)=>{const r=last?.stars?.[i];if([1,2,3].includes(r))records[i]=Math.max(v,r)});
    }catch{}
    try{
      storage.setItem(key,JSON.stringify({current:level.i,jobs:states,stars:records,muted}));
      volatile=false;
      previous=JSON.stringify([level.i,s,muted,records]);
    }
    catch{volatile=true}
  }
  function audioReady(){
    if(muted||document.hidden)return;
    try{
      if(!ac){
        ac=new AudioContext();
        noise=ac.createBuffer(1,Math.ceil(ac.sampleRate*.25),ac.sampleRate);
        for(let i=0;i<noise.length;i++)noise.getChannelData(0)[i]=Math.random()*2-1;
      }
      if(ac.state==='suspended')ac.resume().catch(()=>{});
    }catch{}
  }
  // Short, filtered contact sounds only. No audio loop.
  function sound(kind){
    if(!ac||!noise||muted||document.hidden)return;
    const brush=kind==='clean',bad=kind==='error';
    const times=kind==='start'?[0,.06,.13,.17,.21]:['loosen','tighten'].includes(kind)?[0,.065,.13]:[0];
    for(const delay of times){
      const src=ac.createBufferSource(),f=ac.createBiquadFilter(),gain=ac.createGain();
      src.buffer=noise;f.type='bandpass';
      f.frequency.value=bad?290:brush?3800:kind==='seal'||kind==='lift'?730:1550+Math.random()*700;
      f.Q.value=brush?.5:bad?2:4;
      const at=ac.currentTime+delay,dur=brush?.21:bad?.2:.055;
      gain.gain.setValueAtTime(brush?.09:.37,at);
      gain.gain.exponentialRampToValueAtTime(.0001,at+dur);
      src.connect(f).connect(gain).connect(ac.destination);src.start(at);src.stop(at+dur);
    }
  }
  function stage(){
    return ['loosen','lift'].includes(step)?0:['clean','remove'].includes(step)?1:
      step==='fit'?2:step==='sync'?3:['seal','tighten'].includes(step)?4:5;
  }
  const stages=['loosen','clean','fit','sync','seal','start'];
  const total=()=>records.filter(Boolean).length;
  function home(){
    v.yaw=v.zoom?0:-.145;
    v.pitch=v.zoom?.25:.48;
  }
  function clearNote(){highlight=-1;error='';link=-1}
  function load(i) {
    level=orders[i];s=states[i];step=phase(level,s);
    selected=level.cracks.find(i=>s.parts[i]===0)??level.cracks[0];
    clearNote();history=[];paused=reduced.matches;
    pending=brush=null;
    v.zoom=Number(s.open&&!s.lid);v.focus=v.zoom;
    v.run=v.spin=0;v.fx=v.changed=null;v.end=99;home();update();
  }
  function request(){
    dirty=true;
    if(!raf&&!document.hidden&&!dlg.open)raf=requestAnimationFrame(frame);
  }
  function resize(){
    const {width,height}=canvas.getBoundingClientRect(),dpr=Math.min(2.5,devicePixelRatio||1);
    if(width<1||height<1)return;
    Object.assign(v,{w:width,h:height,dpr});
    const w=Math.round(width*dpr),h=Math.round(height*dpr);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    if(dlg.open&&!document.hidden)paint();else request();
  }
  function paint(){
    Object.assign(v,{selected,highlight,link,phase:step,error});
    v.targets=Miniature.draw(canvas,level,s,v);
  }
  function frame(now){
    raf=0;
    if(document.hidden||dlg.open||!v.w)return;
    const dt=Math.max(0,Math.min(.05,(now-stamp)/1000));stamp=now;
    const live=step==='done'&&!paused;
    const pulse=!reduced.matches&&['loosen','remove','tighten','fit','sync'].includes(step);
    if(v.fx){
      v.fx.p=Math.min(1,v.fx.p+dt/v.fx.duration);
      if(v.fx.kind==='test'){
        v.spin=v.fx.p*19;
        if(v.fx.p===1){
          if(!error){s.locked=true;v.spin=0;update()} else {sound('error');v.spin=0}
        }
      }
      if(v.fx.p>=1){v.fx=null;v.changed=null}
      dirty=true;
    }
    v.tm+=dt;
    if(live){
      v.spin+=dt*24;
      v.run=v.spin/level.teeth.at(-1);dirty=true;
    }
    if(v.focus!==v.zoom){
      const diff=v.zoom-v.focus;
      v.focus+=Math.sign(diff)*Math.min(Math.abs(diff),dt*3.1);
      if(reduced.matches||Math.abs(diff)<.002)v.focus=v.zoom;
      dirty=true;
    }
    if(dirty||(pulse&&now-(v.last||0)>=64)){
      v.last=now;dirty=false;
      paint();
    }
    if(v.fx||live||pulse||v.zoom!==v.focus)raf=requestAnimationFrame(frame);
  }
  function animate(kind,i,duration=.28){
    v.fx={kind,i,p:0,duration:reduced.matches?.02:duration};request();
  }
  function iconBtn(id,k){
    const el=$(id);
    el.title=t(k);el.setAttribute('aria-label',t(k));el.innerHTML=ico(k);
  }
  function btn(id,k,icon=k){
    const el=$(id);el.hidden=!k;
    if(k)el.innerHTML=ico(icon)+'<span>'+t(k)+'</span>';
  }
  function chip(n){
    const fill=n===8?'#9cc7c7':n===12?'#f5c166':'#f1966b';
    const pts=Miniature.gearPath(0,0,n,17/n,0).map(p=>p.map(x=>x.toFixed(1)).join(',')).join(' ');
    return '<svg aria-hidden="true" viewBox="-21 -21 42 42"><polygon fill="'+fill+'" stroke="#855837" points="'+pts+'"/><circle r="6" fill="#fff4cc" stroke="#855837"/></svg>';
  }
  function diagram(){
    const fit=step==='fit',sync=step==='sync';
    $('#plan').hidden=!fit&&!sync;
    $('#choices').hidden=!fit;
    $('#plan').replaceChildren();$('#choices').replaceChildren();
    if(!fit&&!sync)return;
    const size=level.teeth.length;
    $('#plan').style.setProperty('--n',size);
    level.teeth.forEach((_,i)=>{
      const b=document.createElement('button'),fixed=fit&&!level.cracks.includes(i);
      b.disabled=fixed;b.dataset.wheel=i;
      b.classList.toggle('mark',fit?i===selected:highlight===i);
      if(sync)b.classList.toggle('ok',s.dials[i]===0);
      if(fit&&i>0){
        const u=document.createElement('b');u.textContent=level.links[i-1];
        if(i-1===link)u.className='bad';
        b.append(u);
      }
      const num=document.createElement('span');
      num.textContent=fit?(s.parts[i]||'?'):['↑','→','↓','←'][s.dials[i]];
      b.append(num);b.setAttribute('aria-label',t(step)+' '+(i+1)+' · '+num.textContent);
      b.onclick=()=>act(step,i);
      $('#plan').append(b);
    });
    if(fit)for(const n of stock){
      const b=document.createElement('button');
      b.innerHTML=chip(n)+'<strong>'+n+'</strong>';
      b.classList.toggle('mark',n===s.parts[selected]);
      b.dataset.part=n;
      b.onclick=()=>act('part',n);
      $('#choices').append(b);
    }
  }
  function count(){
    const bits=n=>n.toString(2).split('1').length-1;
    const {bolts,dirt,cracks}=level;
    const ratio=(i,n)=>i+' / '+n;
    switch(step){
      case 'loosen':return ratio(bits(s.out),bolts.length);
      case 'tighten':return ratio(bolts.length-bits(s.out),bolts.length);
      case 'clean':return ratio(bits(s.clean),dirt.length);
      case 'remove':return ratio(cracks.length-s.parts.filter(n=>n===-1).length,cracks.length);
      case 'fit':return ratio(cracks.length-s.parts.filter(n=>n===0).length,cracks.length);
      case 'sync':return ratio(s.dials.filter(n=>!n).length,s.dials.length);
      case 'done':return '★'.repeat(stars())+'☆'.repeat(3-stars());
      default:return '';
    }
  }
  function tip(){
    if(error)return t(error,{a:s.parts[link],b:s.parts[link+1],n:level.links[link]});
    if(highlight>=0&&step==='fit')return t('fitH',{n:level.teeth[selected]});
    if(highlight>=0&&step==='sync')return t('syncH',{n:solve(s.dials)[highlight]});
    return t(step+'T',{e:s.errors,h:s.hints});
  }
  function stars(){return 1+Number(!s.errors)+Number(!s.hints)}
  function update(){
    const old=step;step=phase(level,s);
    if(old!==step){
      clearNote();
      if(step==='clean'||step==='tighten'){
        v.zoom=step==='clean'?1:0;home();
      }
    }
    save();
    document.body.dataset.step=step;
    $('#journal b').textContent=total()+'/10';
    iconBtn('#sound',muted?'listen':'mute');iconBtn('#zoom',v.zoom?'far':'zoom');
    $('#reset').title=records[level.i]?t('reset')+' · '+t('remix'):t('reset');
    $('#reset').setAttribute('aria-label',$('#reset').title);
    $('#serial').textContent=String(level.i+1).padStart(2,'0');
    $('article h2').textContent=t(level.shape);
    $('#fault').textContent=step==='done'?(total()===10?t('all'):t('book')+'  ·  '+total()+' / 10'):t(level.shape+'F');
    $('#steps').innerHTML=stages.map((k,i)=>{
      if(i===3&&!level.dials.length)return '';
      return '<i title="'+t(k)+'" class="'+(stage()>i||step==='done'?'past':stage()===i?'current':'')+'">'+ico(k)+'</i>';
    }).join('');
    $('#action').textContent=t(step);$('#count').textContent=count();
    $('#hint').hidden=step!=='fit'&&step!=='sync';
    $('#tip').className=error?'bad':highlight>=0?'clue':'';
    $('#tip').textContent=tip();diagram();
    const fit=step==='fit',sync=step==='sync',done=step==='done';
    btn('#go',fit?'test':sync?'undo':done?(total()===10?'book':'next'):step,
      fit?'start':sync?'undo':done?(total()===10?'book':'next'):step==='remove'?'fit':step==='tighten'?'loosen':step);
    $('#go').disabled=fit?s.parts.includes(0):sync?!history.length:false;
    btn('#aux',sync?'restore':done?(paused?'play':'pause'):null,sync?'reset':paused?'start':'pause');
    request();
  }
  function act(kind,i){
    if(dlg.open||v.fx?.kind==='test')return;
    audioReady();clearNote();v.changed=null;
    if(kind==='hint'){
      if(step==='fit'){
        selected=level.cracks.find(j=>s.parts[j]!==level.teeth[j])??selected;
        highlight=selected;
      }else if(step==='sync')highlight=solve(s.dials).findIndex(n=>n);
      else return;
      s.hints++;
    }else if(step==='fit'){
      if(kind==='fit'&&level.cracks.includes(i))selected=i;
      if(kind==='part'&&stock.includes(i)){
        s.parts[selected]=i;
        animate('fit',selected);
        if(s.parts.includes(0))selected=s.parts.indexOf(0);
      }
      if(kind==='test'&&!s.parts.includes(0)){
        link=fault(level,s);
        if(link>=0){
          error=s.parts[link]+s.parts[link+1]<level.links[link]?'gap':'jam';
          selected=level.teeth[link]!==s.parts[link]?link:link+1;
          highlight=selected;s.errors++;
        }
        v.end=link<0?99:link;animate('test',0,.52);
      }
    }else if(step==='sync'){
      if(kind==='undo'&&history.length)s.dials=spin(s.dials,history.pop(),3);
      if(kind==='restore'){s.dials=level.dials.slice();history=[]}
      if(kind==='sync'&&s.dials[i]!=null){
        s.dials=spin(s.dials,i);s.turns++;
        history.push(i);s.dials.forEach((_,k)=>{if(Math.abs(k-i)<=1)(v.changed??=[]).push(k)});
        animate('sync',i,.16);
      }
    }else if(kind===step){
      switch(step){
        case 'loosen':
          if(i==null)i=level.bolts.findIndex((_,j)=>!(s.out&1<<j));
          s.out|=1<<i;animate(step,i);break;
        case 'lift':s.open=true;animate(step,0,.4);break;
        case 'clean':
          if(i==null)i=level.dirt.findIndex((_,j)=>!(s.clean&1<<j));
          s.clean|=1<<i;animate(step,i);break;
        case 'remove':
          if(i==null)i=s.parts.indexOf(-1);
          if(s.parts[i]===-1)s.parts[i]=0;
          animate(step,i);break;
        case 'seal':s.lid=true;animate(step,0,.43);break;
        case 'tighten':
          if(i==null)i=level.bolts.findIndex((_,j)=>s.out&1<<j);
          s.out&=~(1<<i);animate(step,i);break;
        case 'start':
          s.done=true;records[level.i]=Math.max(records[level.i],stars());paused=false;
          v.zoom=0;home();v.end=99;v.spin=0;break;
      }
    }else return;
    sound(kind);update();
  }
  function next(){
    if(total()===10)return modal('book');
    let i=level.i;do{i=(i+1)%10}while(records[i]);
    load(i);
  }
  $('#go').onclick=()=>step==='done'?next():act(step==='fit'?'test':step==='sync'?'undo':step);
  $('#aux').onclick=()=>{
    if(step==='done'){paused=!paused;update()}
    else if(step==='sync')act('restore');
  };
  $('#center').onclick=()=>{home();request()};
  $('#zoom').onclick=()=>{v.zoom=1-v.zoom;home();update()};
  $('#hint').onclick=()=>act('hint');
  $('#sound').onclick=()=>{
    muted=!muted;if(muted)ac?.suspend().catch(()=>{});else{audioReady();sound('click')}update();
  };
  function hit(e){
    const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.x,y=e.clientY-rect.y;
    const dist=p=>Math.hypot(p.x-x,p.y-y);
    return v.targets.filter(p=>p.kind===step&&dist(p)<=p.r).sort((p,q)=>dist(p)-dist(q))[0];
  }
  // Canvas gestures are handled by pointer events. Suppress the synthetic
  // fling after a quick brush stroke so the next native button receives a tap.
  canvas.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
  canvas.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||pending||v.fx?.kind==='test')return;
    audioReady();
    canvas.setPointerCapture(e.pointerId);
    const target=hit(e);
    pending={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:v.yaw,pitch:v.pitch,target,moved:false};
    brush=target?.kind==='clean';
    if(brush)act('clean',target.i);
  };
  canvas.onpointermove=e=>{
    if(!pending){canvas.style.cursor=hit(e)?'pointer':'grab';return}
    if(pending.id!==e.pointerId)return;
    if(brush){
      const p=hit(e);
      if(step==='clean'&&p&&!(s.clean&1<<p.i))act('clean',p.i);
      return;
    }
    const x=e.clientX-pending.x,y=e.clientY-pending.y;
    if(Math.hypot(x,y)>6)pending.moved=true;
    if(!pending.moved)return;
    canvas.style.cursor='grabbing';
    v.yaw=pending.yaw+x*5.8/v.w;
    v.pitch=Math.max(.04,Math.min(1.12,pending.pitch-y*2/v.h));
    request();
  };
  canvas.onpointerup=e=>{
    if(pending?.id!==e.pointerId)return;
    const {moved,target}=pending;
    if(!moved&&!brush&&target?.kind===step)act(step,target.i);
    pending=brush=null;canvas.style.cursor='grab';
  };
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{
    if(pending?.id===e.pointerId)pending=brush=null;
  };
  function modal(mode){
    dialogMode=mode;const body=$('#inside');
    $('#heading').textContent=t(mode)+(mode==='book'?'  ·  '+total()+'/10':'');
    body.replaceChildren();body.className=mode;
    if(mode==='book'){
      for(const l of orders){
        const b=document.createElement('button'),img=document.createElement('canvas');
        img.width=328;img.height=192;
        Miniature.draw(img,l,states[l.i],{w:164,h:96,dpr:2,yaw:-.14,pitch:.45,phase:'thumb',focus:0,thumb:true});
        const title=document.createElement('span'),note=document.createElement('b');
        title.textContent=t(l.shape);note.textContent=records[l.i]?'★'.repeat(records[l.i])+'☆'.repeat(3-records[l.i]):'— '+String(l.i+1).padStart(2,'0')+' —';
        if(records[l.i])note.className='awarded';
        if(l===level)b.className='mark';
        b.append(img,title,note);
        b.onclick=()=>{dlg.close();load(l.i)};
        body.append(b);
      }
    }else if(mode==='help'){
      for(const [icon,key] of [['rotate','guide'],['fit','example'],['sync','syncT'],['book','score']]){
        const p=document.createElement('p'),span=document.createElement('span');
        span.textContent=t(key);p.innerHTML=ico(icon);p.append(span);body.append(p);
      }
    }else{
      const p=document.createElement('p');p.textContent=t('confirm');body.append(p);
      const actions=['cancel','reset'];
      if(records[level.i])actions.push('remix');
      if(level.variant)actions.push('original');
      for(const k of actions){
        const b=document.createElement('button');b.textContent=t(k);b.onclick=()=>{
          dlg.close();
          if(k==='cancel')return;
          const i=level.i;
          if(k==='remix')orders[i]=variant(i,(level.variant||0)%1e6+1);
          if(k==='original')orders[i]=Workshop.orders[i];
          states[i]=fresh(orders[i]);
          load(i);
        };body.append(b);
      }
    }
    if((volatile||window.BooplandFeed)&&mode!=='reset'){
      const p=document.createElement('small');p.textContent=window.BooplandFeed?.saveNote||t('session');body.prepend(p);
    }
    if(!dlg.open)dlg.showModal();body.scrollTop=0;
  }
  $('#journal').onclick=()=>modal('book');
  $('#help').onclick=()=>modal('help');$('#reset').onclick=()=>modal('reset');
  $('#close').onclick=()=>dlg.close();
  dlg.onclose=()=>{stamp=performance.now();request()};
  dlg.onclick=e=>{
    if(e.target===dlg){const r=dlg.getBoundingClientRect();
      if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)dlg.close()}
  };
  window.addEventListener('boopland:languagechange',()=>{update();if(dlg.open)modal(dialogMode)});
  window.addEventListener('storage',e=>{
    if(window.BooplandFeed||e.key!==key||!e.newValue)return;
    try{
      const other=JSON.parse(e.newValue);
      orders.forEach((l,i)=>{
        if(i!==level.i) {
          orders[i]=variant(i,other.jobs?.[i]?.variant);
          states[i]=restore(orders[i],other.jobs?.[i]);
        }
        const n=other.stars?.[i];
        if([1,2,3].includes(n))records[i]=Math.max(n,records[i]);
      });
      previous=JSON.stringify([level.i,s,muted,records]);
      $('#journal b').textContent=total()+'/10';
      if(dlg.open&&dialogMode==='book')modal('book');
    }catch{}
  });
  function rest(){
    save();ac?.suspend().catch(()=>{});cancelAnimationFrame(raf);raf=0;pending=brush=null;
  }
  function wake(){stamp=performance.now();resize()}
  document.addEventListener('visibilitychange',()=>document.hidden?rest():wake());
  addEventListener('pagehide',rest);addEventListener('pageshow',wake);
  addEventListener('resize',resize);
  new ResizeObserver(resize).observe(canvas);
  load(window.BooplandFeed?.pick(orders.length)??saved);resize();
})();
