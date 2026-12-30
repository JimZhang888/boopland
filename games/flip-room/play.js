(() => {
  'use strict';
  const $=s=>document.querySelector(s);
  const {t}=BooplandI18n, levels=[...FlipLevels,...FlipLevels.magnetic], art=FlipPaint;
  const moves=[...document.querySelectorAll('[data-move]')];
  const box=$('#box'),grip=$('[data-move="G"]'),note=$('#message'),modal=$('dialog');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const storageKey='boopland:flip-room:v1';
  let sound=true, saved={}, best={}, index, room, state, history=[], path='', view=0;
  let modalMode='', audio, raf=0, anim=null, resultAt=0, hint=null, hover='', pressed='', drag=null, last=0, tick=0;
  let yaw=.45,pitch=.4,camera=null;
  // Cache the route only for the current basis. A yaw-equivalent room
  // has the same cost but its buttons mean different directions.
  let route;
  function checkRoute(){
    route=ended()?null:room.solve(state);
  }
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    levels:['drafts'],
    merge(next,other,before){
      for(const [i,l] of levels.entries()){
        const n=other.best?.[i];
        if(Number.isSafeInteger(n)&&n>=l.par)next.best[i]=Math.min(n,next.best[i]||Infinity);
      }
      if(next.index===before.index&&next.path===before.path&&other.index===next.index&&
          typeof other.path==='string'&&other.path.length<=10000&&/^[RLUDG]*$/.test(other.path))next.path=other.path;
    }
  });
  const storage=()=>window.BooplandFeed?.storage ?? localProgress;
  try{saved=JSON.parse(storage().getItem(storageKey))||{}}catch{}
  sound=saved.sound!==false;
  for(const [i,l] of levels.entries()){
    const n=saved.best?.[i];
    if(Number.isSafeInteger(n)&&n>=l.par)best[i]=n;
  }
  const drafts=levels.map((_,i)=>{
    const p=saved.drafts?.[i];
    return typeof p==='string'&&p.length<=10000&&/^[RLUDG]+$/.test(p)?p:null;
  });
  function store(setting) {
    drafts[index]=path&&!ended()?path:null;
    try{storage().setItem(storageKey,JSON.stringify({index,sound,best,path,drafts}),setting)}catch{}
  }
  // Only short, interaction-triggered foley. Never start a sound loop.
  function fx(name) {
    if(!sound || document.hidden)return;
    try {
      if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const tone=(hz,end,duration,level,delay=0,type='sine')=>{
        const o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime+delay;
        o.type=type;o.frequency.setValueAtTime(hz,now);o.frequency.exponentialRampToValueAtTime(end,now+duration);
        g.gain.setValueAtTime(.001,now);g.gain.exponentialRampToValueAtTime(level,now+.006);
        g.gain.exponentialRampToValueAtTime(.0001,now+duration);
        o.connect(g).connect(audio.destination);o.start(now);o.stop(now+duration+.02);
      };
      if(name==='roll')tone(280,97,.14,.05,0,'triangle');
      if(name==='grip')tone(570,830,.105,.055);
      if(name==='tap')tone(390,240,.08,.06);
      if(name==='drop'){tone(166,57,.155,.12);tone(370,208,.07,.03,.02,'triangle')}
      if(name==='wet'){tone(730,202,.15,.05);tone(440,142,.2,.05,.07)}
      if(name==='fish'){tone(590,1280,.16,.055);tone(1050,1410,.24,.044,.075)}
    } catch { /* A device can refuse audio. */ }
  }

  function paper() {
    const el=document.createElement('canvas');el.width=el.height=160;
    const ctx=el.getContext('2d'),data=ctx.createImageData(160,160);
    for(let i=0;i<data.data.length;i+=4) {
      const v=Math.random()*255;
      data.data.set([v,v,v,255],i);
    }
    ctx.putImageData(data,0,0);
    document.documentElement.style.setProperty('--grain','url('+el.toDataURL()+')');
    for(const id of ['#mini','#logo'])$(id).getContext('2d').drawImage(art.fish(),0,0,180,128);
  }
  function clearHover() {hover=pressed='';}
  const ended=()=>state.wet||room.won(state);
  function start(n,actions='') {
    close();
    if(index!==n)art.clearWalls();
    index=n;room=FlipRoom.create(levels[n]);
    state=room.initial();history=[];path='';
    anim=hint=drag=camera=null;
    resultAt=0;view=0;yaw=.45;pitch=.40;clearHover();
    if(typeof actions==='string' && actions.length<=10000 && /^[RLUDG]*$/.test(actions)){
      for(const a of actions){
        const s=room.move(state,a);
        if(!s)break;
        history.push(state);path+=a;state=s;
      }
    }
    checkRoute();
    if(ended())resultAt=performance.now()+200;
    refresh();store();render();
  }
  function size() {
    const res=Math.min(Math.max(1.5,devicePixelRatio||1),2.25,1550/Math.max(box.clientWidth,box.clientHeight));
    box.width=Math.max(1,Math.round(box.clientWidth*res));
    box.height=Math.max(1,Math.round(box.clientHeight*res));
    if(state)render();
  }
  function preview(){
    const action=hover || hint?.[0];
    return action && !anim && !ended() && room.move(state,action);
  }
  function render() {
    drawFlipRoom(box,room,state,{anim,preview:preview(),yaw,pitch,time:reduced.matches?0:tick,index});
  }
  function request() {
    if(!raf && !document.hidden&&!modal.open)raf=requestAnimationFrame(frame);
  }
  function frame(now) {
    raf=0;
    if(document.hidden||modal.open)return;
    const dt=Math.min(70,Math.max(0,now-last));
    if(anim||camera||resultAt||now-last>=65) {
      tick+=Math.min(now-last,100)*.001;
      if(anim){
        anim.t=reduced.matches?1:Math.min(1,anim.t+dt/anim.duration);
        if(anim.t>=1)finish();
      }
      if(camera) {
        const k=camera.t=Math.min(1,camera.t+dt/230);
        const z=k*k*(3-2*k);
        yaw=camera.yaw*(1-z)+camera.to*z;
        pitch=camera.pitch*(1-z)+.4*z;
        if(k===1)camera=null;
      }
      render();
      last=now;
      if(resultAt&&now>=resultAt){
        resultAt=0;open(state.wet?'wet':'win');return;
      }
    }
    if(!reduced.matches||anim||camera||resultAt)request();
  }
  function instructional() {
    if(state.wet)return 'water';
    if(room.won(state))return 'win';
    if(!anim&&route===null)return 'stuck';
    if(state.held){
      if(index===4&&path==='G')return 'twice';
      if(index===4&&path==='GR')return 'once';
      if(room.move(state,'G').mask!==state.mask)return 'ready';
      return 'held';
    }
    if(room.magnets.length){
      if(room.latched(state,1))return state.mask?'one':'pinned';
      if(!path||!room.canGrip(state))return 'magnet';
    }
    if(state.mask)return 'one';
    if(!path) {
      return ['start','back','lock','preview','grab','grab','mat','grab','yarn','water','orbit','lock','rail','rail','rail','grab','both','both','both','both'][index];
    }
    if(room.canGrip(state))return 'grab';
    if(room.rugs.length&&state.grips)return 'mat';
    if(index===1&&path==='U')return 'R';
    if(index===2)return 'lock';
    if(index===3)return 'preview';
    if(index>=12&&index<=14)return 'rail';
    if(index===9)return 'water';
    if(room.fish.length>1)return 'both';
    return 'stop';
  }
  function label(a){
    return t(a==='G'?(state.held?'letgo':'grip'):a);
  }
  function message(){
    const p=preview();
    let key=instructional(),kind='';
    if(hint!==null&&!hover) {
      key=hint?'solution':'stuck';kind='hint';
    } else if(hover&&p&&!hint) {
      if(p.wet){key='dry';kind='risk'}
      else if(hover!=='G'&&index>1&&!state.held&&route!==null)key='landing';
    }
    if(hint&&hover===hint[0]){key='solution';kind='hint'}
    if(hover&&p?.wet){key='dry';kind='risk'}
    note.textContent=key==='solution'?t(key,{action:label(hint[0]),n:FlipRoom.flips(hint)}):t(key);
    note.dataset.kind=key==='stuck'?'risk':kind;
  }
  function refresh() {
    $('#total').textContent='/ '+levels.length;
    $('#level').textContent=String(index+1).padStart(2,'0');
    $('#steps').textContent=FlipRoom.flips(path);
    $('#par').textContent=levels[index].par;
    $('#collected').hidden=room.fish.length<2;
    $('#collected span').textContent=room.fish.filter((_,i)=>state.mask&(1<<i)).length+'/'+room.fish.length;
    $('#audio use').setAttribute('href',sound?'#sound':'#silent');
    $('#audio').setAttribute('aria-label',$('#audio').title=t(sound?'mute':'unmute'));
    $('#revert').disabled=!path;
    $('#revert').classList.toggle('rescue',!anim&&!ended()&&route===null);
    const won=room.won(state);
    $('#hint').disabled=state.wet;
    // A dismissed result sheet should leave a way to continue.
    $('#hint span').textContent=t(won?(index===levels.length-1?'select':'next'):'hint');
    $('#hint span').setAttribute('data-i18n',won?(index===levels.length-1?'select':'next'):'hint');
    $('#hint use').setAttribute('href',won?'#levels':'#bulb');
    $('#look').setAttribute('aria-pressed',!!view);
    grip.classList.toggle('empty',!room.rugs.length);
    grip.setAttribute('aria-pressed',state.held);
    grip.querySelector('span').textContent=room.rugs.length ? label('G')+(state.held?'':' '+state.grips):'';
    let suggestion=hint?.[0];
    if(!path && [0,1,4].includes(index))suggestion=suggestion||({0:'R',1:'U',4:'G'})[index];
    if(index===4&&['G','GR','GRR'].includes(path))suggestion=suggestion||(path==='GRR'?'G':'R');
    for(const b of moves) {
      const a=b.dataset.move;
      b.disabled=ended()||(a==='G'&&!room.canGrip(state));
      b.setAttribute('aria-label',label(a));
      b.classList.toggle('focus',!anim&&a===suggestion);
    }
    message();request();
  }
  function act(a) {
    if(anim||ended()||modal.open)return;
    const target=room.move(state,a);
    if(!target)return;
    hint=null;clearHover();history.push(state);
    anim={a,from:state,t:0,duration:a==='G'?(target.held?135:242):410};
    path+=a;state=target;
    if(room.won(state))best[index]=Math.min(best[index]??Infinity,FlipRoom.flips(path));
    last=performance.now();store();
    fx(a==='G'&&state.held?'grip':'roll');refresh();
  }
  function finish() {
    const before=anim.from;
    anim=null;
    checkRoute();
    if(state.mask!==before.mask)fx('fish');
    else if(state.wet)fx('wet');
    else if(!state.held||state.p.some((p,i)=>p!==before.p[i]))fx('drop');
    if(ended())resultAt=performance.now()+(state.wet?250:500);
    refresh();
  }
  function undo(){
    if(!history.length)return;
    close();anim=hint=null;resultAt=0;clearHover();
    state=history.pop();path=path.slice(0,-1);checkRoute();
    fx('tap');refresh();render();store();
  }
  function reset(){
    if(path.length>2&&!ended())open('restart');
    else start(index);
    fx('tap');
  }
  function showHint(){
    if(anim||state.wet)return;
    if(room.won(state)){
      if(index===levels.length-1)open('select');
      else start(index+1,drafts[index+1]);
      return;
    }
    clearHover();hint=route||'';
    fx('tap');refresh();render();
  }
  function look(){
    view=1-view;
    camera={yaw,pitch,to:view?-.65:.45,t:0};
    if(reduced.matches){yaw=camera.to;pitch=.4;camera=null}
    hint=null;fx('tap');refresh();render();
  }
  function close() {
    if(modal.open)modal.close();
    modalMode='';request();
  }
  function open(mode){
    modalMode=mode;clearHover();drag=null;
    populate();
    if(!modal.open)modal.showModal();
    modal.scrollTop=0;
    $('#sheet').scrollTop=0;
  }
  function populate(){
    const sheet=$('#sheet');
    sheet.replaceChildren();sheet.scrollTop=0;
    const elem=(parent,tag,txt='',cls='')=>{
      const el=document.createElement(tag);
      el.className=cls;el.textContent=txt;parent.appendChild(el);return el;
    };
    const picture=(parent,img,cls='')=>{
      const el=elem(parent,'canvas','',cls);el.width=img.width;el.height=img.height;
      el.getContext('2d').drawImage(img,0,0);
    };
    const icon=(parent,id)=>{
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'), use=document.createElementNS(svg.namespaceURI,'use');
      svg.classList.add(id);use.setAttribute('href','#'+id);svg.append(use);parent.append(svg);
    };
    const header=key=>$('#caption').textContent=t(key);
    const para=txt=>elem(sheet,'p',txt);
    const choices=(...buttons)=>{
      const wrap=elem(sheet,'div','','actions');
      for(const [text,fn] of buttons) {
        const e=elem(wrap,'button',t(text));e.onclick=fn;
      }
    };
    const count=Object.keys(best).length;
    const summary=t('progress',{n:count,total:levels.length,m:levels.filter((l,i)=>l.par===best[i]).length});
    header(modalMode);
    if(modalMode==='help'){
      for(const [words,img] of [[['rules'],art.fish()],[['preview','orbit'],'eye'],[['gripHelp'],art.rug()],[['lock','rail','magnet'],art.block('fixed',3)],[['yarn'],art.ball()],[['water'],art.drop()],[['keys'],'levels']]){
        const e=elem(sheet,'div','','help');
        if(typeof img==='string')icon(e,img);else picture(e,img);
        elem(e,'div',words.map(k=>t(k)).join(' '));
      }
    } else if(modalMode==='select'){
      para(summary);
      let list=elem(sheet,'div','','levels');
      levels.forEach(({par},i)=>{
        if(i===FlipLevels.length){
          para(t('magnet'));
          list=elem(sheet,'div','','levels magnetic');
        }
        const b=elem(list,'button','',best[i]?'solved':'');
        elem(b,'b',String(i+1).padStart(2,'0'));
        elem(b,'small',(best[i]||'–')+' / '+par);
        b.setAttribute('aria-label',(i+1)+' · '+t('best')+' '+(best[i]||'–')+' · '+t('par')+' '+par);
        if(best[i]===par)icon(b,'star');
        if(i===index)b.setAttribute('aria-current','true');
        if(drafts[i]){
          b.dataset.resume='';
          b.title=t('inProgress');
          b.setAttribute('aria-label',b.getAttribute('aria-label')+' · '+b.title);
        }
        b.onclick=()=>i===index&&!ended()?close():start(i,drafts[i]);
      });
      const notice=(window.BooplandFeed??window.BooplandStorage)?.saveNote;
    para(t('best')+' / '+t('par')+(notice?' · '+notice:''));
    } else if(modalMode==='win'){
      const n=FlipRoom.flips(path);
      if(n===levels[index].par){header('perfect');icon(sheet,'star')}
      picture(sheet,art.cat(false,false,true),'portrait');
      para(t('flips')+' '+n+'  ·  '+t('par')+' '+levels[index].par+'  ·  '+t('best')+' '+best[index]+'\n'+summary);
      choices(['reset',()=>start(index)],index===levels.length-1?['select',()=>open('select')]:['next',()=>start(index+1,drafts[index+1])]);
    } else if(modalMode==='wet'){
      picture(sheet,art.cat(true,false,false,true),'portrait');
      para(t('water'));
      choices(['reset',()=>start(index)],['undo',undo]);
    } else if(modalMode==='restart'){
      header('restart');
      choices(['cancel',close],['reset',()=>start(index)]);
    }
  }
  function dismiss(){
    if(state.wet&&modalMode==='wet')undo();
    else close();
  }
  $('#dismiss').onclick=dismiss;
  modal.oncancel=e=>{e.preventDefault();dismiss()};
  $('#select').onclick=()=>open('select');
  $('#help').onclick=()=>open('help');
  $('#audio').onclick=()=>{
    sound=!sound;
    if(sound)fx('tap');else audio?.suspend().catch(()=>{});
    store('sound');refresh();
  };
  $('#look').onclick=look;
  $('#reset').onclick=reset;
  $('#revert').onclick=undo;
  $('#hint').onclick=showHint;
  for(const b of moves) {
    const a=b.dataset.move;
    function show(){
      if(anim||ended()||b.disabled)return;
      hover=a;message();render();
    }
    b.addEventListener('pointerdown',e=>{
      if(!e.isPrimary||e.button!==0||anim||ended())return;
      pressed=a;show();
      b.setPointerCapture(e.pointerId);
    });
    b.addEventListener('pointermove',e=>{
      if(!pressed && e.pointerType==='mouse'&&!hover)show();
      if(pressed!==a)return;
      const r=b.getBoundingClientRect();
      if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom){
        if(hover!==a)show();
      } else if(hover){
        hover='';message();render();
      }
    });
    b.addEventListener('pointerup',e=>{
      if(pressed!==a||!e.isPrimary)return;
      const r=b.getBoundingClientRect();
      clearHover();
      if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)act(a);
      else {message();render()}
    });
    b.addEventListener('pointerleave',()=>{if(!pressed){hover='';message();render()}});
    b.onpointercancel=()=>{clearHover();message();render()};
    b.oncontextmenu=e=>e.preventDefault();
    b.onclick=e=>{if(e.detail===0)act(a)};
  }
  box.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0||anim)return;
    camera=null;drag={x:e.clientX,y:e.clientY,yaw,pitch};
    box.setPointerCapture(e.pointerId);
  };
  box.onpointermove=e=>{
    if(!drag||!e.isPrimary)return;
    const factor=2.7/Math.min(box.clientWidth,box.clientHeight);
    yaw=Math.max(-1.22,Math.min(1.22,drag.yaw+(drag.x-e.clientX)*factor));
    pitch=Math.max(.14,Math.min(1.19,drag.pitch+(e.clientY-drag.y)*factor));
    render();
  };
  box.onpointerup=box.onpointercancel=()=>{drag=null};
  let tabbed=false;
  window.addEventListener('pointerdown',()=>{tabbed=false});
  window.addEventListener('keydown',e=>{
    if(e.key==='Tab')tabbed=true;
    if(modal.open||e.altKey||e.ctrlKey||e.metaKey)return;
    const key=e.key.toLowerCase();
    if(key===' '&&tabbed&&e.target.closest?.('button,a'))return;
    const action={arrowleft:'L',arrowright:'R',arrowup:'U',arrowdown:'D',a:'L',d:'R',w:'U',s:'D',' ':'G'}[key];
    if(action||['h','z','r','v'].includes(key)){
      e.preventDefault();if(e.repeat)return;
      if(action)act(action);
      else ({h:showHint,z:undo,r:reset,v:look})[key]();
    }
  });
  function suspend(){
    store();clearHover();drag=null;
    cancelAnimationFrame(raf);raf=0;
    audio?.suspend().catch(()=>{});
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)suspend();
    else {last=performance.now();refresh();render()}
  });
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',()=>{last=performance.now();request()});
  window.addEventListener('boopland:languagechange',()=>{
    refresh();if(modal.open)populate();
  });
  reduced.addEventListener?.('change',()=>{render();request()});
  paper();size();
  const n=window.BooplandFeed?.pick(levels.length)??saved.index;
  start(Number.isInteger(n)&&levels[n]?n:0,saved.path);
  new ResizeObserver(size).observe(box);
})();
