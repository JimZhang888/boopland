(()=>{
  'use strict';
  const $=sel=>document.querySelector(sel);
  const t=(key,values)=>BooplandI18n.t('pack.'+key,values);
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const pad=n=>String(n).padStart(2,'0');
  const symbols={
    case:'<rect x="3" y="7" width="18" height="14" rx="3" fill="#e5a362"/><path d="M9 7V5Q9 3 11 3H13Q15 3 15 5V7M3 12H21"/><path d="M7 8V20M17 8V20" stroke="#934c2e" stroke-width="2.6"/><rect x="9.5" y="11" width="5" height="4" rx="1" fill="#ffe197"/>',
    back:'M20 12H4m7-7-7 7 7 7',
    help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 4 2.8q-1 .3-1 2M12 17v.2',
    on:'M3 9h4l5-4v14l-5-4H3zM15 9q3 3 0 6M18 6q6 6 0 12',
    off:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6M22 9l-6 6',
    list:'M8 5H5V21H19V5H16M9 3H15V7H9ZM8 12l2 2 5-4m-7 7h7',
    grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    down:'M5 9l7 7 7-7',
    cube:'M3 7l9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10',
    view:'M4 4h16v16H4ZM4 12h16M12 4v16',
    home:'M3 9V4h5M16 4h5v5M3 15v5h5M16 20h5v-5M7 12l5-4 5 4-5 4Z',
    undo:'M9 4 3 10l6 6M4 10h10q7 0 7 8v1',
    reset:'M5 9a8 8 0 1 1-.3 5M4 4v6h6',
    hint:'<path d="M9 16q0-1-2-3a7 7 0 1 1 10 0q-2 2-2 3z" fill="#ffda73"/><path d="M10 19h4m-3 2h2m-1-6v-4m-2-2 2 2 2-2"/>',
    x:'<path stroke="#ba6443" d="M12 4c-6 0-7 16 0 16 5 0 6-10 3-14m-1 4 1-5 4 2"/><path d="M2 12h19"/>',
    y:'<path stroke="#48765e" d="M6 18C1 13 10 1 16 4s2 12-4 15l-3 1 1-4m-1 4 4 1"/><path d="M4 20 20 4"/>',
    z:'<path stroke="#416f8a" d="M7 16C0 13 2 7 12 7s12 8 2 10l3-4m-3 4 4 2"/><path d="M12 3v18"/>',
    up:'M4 20h16M7 16V4L3 8M7 4l4 4m6 8V4l-4 4m4-4 4 4',
    soft:'M6 3h12l-.5 5a5.5 5.5 0 0 1-11 0zM12 14v6m-4 1h8M13 3l-2 4 3 1-2 3',
    pack:'M4 12v8h16v-8M12 3v12m-5-5 5 5 5-5',
    remove:'M4 12v8h16v-8M12 15V3m-5 5 5-5 5 5',
    close:'M4 11v9h16v-9M3 6h18v5H3zM10 11v3h4v-3',
    check:'M4 12l5 5 11-11',
    star:'<path fill="#f3bd58" stroke="#916032" d="m12 2 3.2 6.6 7.1 1-5.2 5 1.3 7.2-6.4-3.4-6.4 3.4 1.3-7.2-5.2-5 7.1-1Z"/>',
    exit:'M6 6l12 12M18 6 6 18'
  };
  const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(symbols[name].startsWith('<')?symbols[name]:'<path d="'+symbols[name]+'"/>')+'</svg>';
  document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
  document.documentElement.style.setProperty('--grain','url('+TravelScene.grain().toDataURL()+')');
  const P=Packing, scene=new TravelScene.View($('#scene')), dialog=$('dialog');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const storageKey='pack-perfect-v1';
  let storage,saved={},limited=false,audio,sound=true;
  try{
    storage=window.BooplandFeed?.storage??window.BooplandStorage??localStorage;
    saved=JSON.parse(storage.getItem(storageKey)||'{}')||{};
    sound=saved.sound!==false;
  }catch{limited=true}
  let L,placed=[],b,hand=null,focus=-1,used=false,history=[],notes='',motion=null,gesture=null;
  let modal='',finished=0,frame=0,transition=0,won=false;
  const master=()=>L.index>=P.firstMaster;
  const previousTrip=(start,end)=>{
    const n=saved.recent?.[Number(start>0)];
    return Number.isInteger(n)&&n>=start&&n<end?n:start;
  };
  const recent=[previousTrip(0,P.firstMaster),previousTrip(P.firstMaster,P.levels.length)];
  const badges=P.levels.map((_,i)=>[1,2].includes(saved.badges?.[i])?saved.badges[i]:0);
  function readPage(lv,s){
    if(!s||!P.valid(lv,s.placed)) return null;
    return {placed:s.placed.map(P.clean),used:!!s.used,hand:s.hand,
      history:Array.isArray(s.history)?s.history.slice(-40).filter(a=>P.valid(lv,a?.placed)):[]};
  }
  const pages=P.levels.map((lv,i)=>readPage(lv,saved.pages?.[i]));
  let lastLocal='',lastWrite='';
  function mergeOtherTabs(raw){
    if(!raw||raw===lastWrite||window.BooplandFeed)return;
    let previous;
    try{previous=JSON.parse(raw)}catch{return}
    badges.forEach((v,i)=>{
      const n=previous?.badges?.[i];
      if(n===1||n===2)badges[i]=Math.max(v,n);
      if(i!==L.index&&previous?.pages?.[i]){
        pages[i]=readPage(P.levels[i],previous.pages[i])||pages[i];
      }
    });
  }
  window.addEventListener('storage',event=>{
    if(event.key===storageKey&&L)mergeOtherTabs(event.newValue);
  });
  function snapshot(){return {placed:placed.map(P.clean),hand:hand&&P.clean(hand)}}
  function save(){
    if(!L)return;
    pages[L.index]={...snapshot(),used,history};
    try{
      // A pagehide in an idle tab must not overwrite a newer active game.
      const local=JSON.stringify([L.index,pages[L.index],won&&finished,sound]);
      if(local===lastLocal&&!limited)return;
      mergeOtherTabs(storage.getItem(storageKey));
      const raw=JSON.stringify({current:L.index,pages,badges,sound,recent});
      storage.setItem(storageKey,raw);lastWrite=raw;lastLocal=local;limited=false;
    }catch{limited=true}
  }
  function tone(type){
    if(!sound||document.hidden)return;
    try{
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const play=(start,end,len,gain,delay=0)=>{
        const now=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();
        o.type='triangle';o.frequency.setValueAtTime(start,now);o.frequency.exponentialRampToValueAtTime(end,now+len);
        g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(gain,now+.005);g.gain.exponentialRampToValueAtTime(.0001,now+len);
        o.connect(g);g.connect(audio.destination);o.start(now);o.stop(now+len+.01);
      };
      if(type==='pack'){play(330,95,.116,.16);play(155,75,.12,.085,.062)}
      else if(type==='no')play(155,98,.19,.087);
      else if(type==='close'){play(180,60,.24,.22);play(980,480,.076,.062,.19);play(850,300,.082,.07,.31)}
      else if(type==='take')play(180,470,.12,.09);
      else play(577,335,.07,.06);
    }catch{/* Sound is optional. */}
  }
  function showMotion(next){
    if(reduced.matches&&next.kind!=='lid'){motion=null;return}
    motion={...next,start:performance.now()};
  }
  function draw(quick=false){
    if(frame&&!quick){cancelAnimationFrame(frame);frame=0}
    if(quick){
      if(frame)return;
      frame=requestAnimationFrame(()=>{frame=0;render(true)});
    }else render(false);
  }
  function render(quick){
    let opts={fast:quick,focus,lid:won?1:0},preview=hand;
    if(motion){
      const t=clamp((performance.now()-motion.start)/motion.ms,0,1);
      if(t<1){
        opts.fast=true;
        if(motion.kind==='spin') opts.spin={axis:motion.axis,t:t*(2-t)};
        if(motion.kind==='drop'){opts.fall={id:motion.id,t:1-t*t};preview=null}
        if(motion.kind==='lid')opts.lid=1-(1-t)**3;
        if(!frame)frame=requestAnimationFrame(()=>{frame=0;render(false)});
      }else motion=null;
    }
    scene.paint(L,placed,preview,opts);
  }
  const byId=id=>placed.find(p=>p.id===id);
  const active=()=>focus===-1?hand:byId(focus);
  const flag=item=>item.up&&item.soft?'both':item.soft?'soft':item.up?'up':'';
  const size=shape=>[shape.w,shape.d,shape.h].join(' × ');
  const full=()=>placed.length===L.items.length;
  function pick(id,preference){
    focus=-1;notes='';hand=null;
    if(id==null||!L.items[id])return;
    if(byId(id)){focus=id;return}
    const item=L.items[id];
    let r=preference?.r;
    if(!Number.isInteger(r)||!item.shapes[r]||(item.up&&item.shapes[r].m[8]!==1))r=0;
    if(preference&&Number.isInteger(preference.x)&&Number.isInteger(preference.y)){
      move(preference.x,preference.y,r,id);return;
    }
    const {w,d}=item.shapes[r],options=[];
    // After the two teaching cases, a new item starts over the centre.
    // Do not scan the remaining spaces and give away a legal placement.
    if(L.index>=2){
      move(Math.floor((L.w-w)/2),Math.floor((L.d-d)/2),r,id);
      return;
    }
    for(let y=0;y<=Math.max(L.d-d,0);y++)for(let x=0;x<=Math.max(L.w-w,0);x++)options.push(P.drop(L,b,id,r,x,y));
    hand=options.sort((u,v)=>Number(!!u.error)-Number(!!v.error)||u.z-v.z)[0];
  }
  function nextItem(preference){
    const id=preference?.id;
    const first=L.items.find(item=>!byId(item.id));
    if(Number.isInteger(id)&&L.items[id]&&!byId(id))pick(id,preference);
    else pick(first?.id);
  }
  function move(x,y,r=hand.r,id=hand.id){
    const {w,d}=L.items[id].shapes[r];
    x=clamp(Math.round(x),0,Math.max(0,L.w-w));
    y=clamp(Math.round(y),0,Math.max(0,L.d-d));
    notes='';hand=P.drop(L,b,id,r,x,y);
  }
  function buildTray(){
    const tray=$('#tray'),n=L.items.length,cols=n<=4?2:3,mobile=n<=5?n:Math.ceil(n/2);
    for(const [key,v] of Object.entries({cols,mobile,rows:Math.ceil(n/cols),bands:Math.ceil(n/mobile)}))tray.style.setProperty('--'+key,v);
    tray.replaceChildren();
    for(const item of L.items){
      const slot=document.createElement('button'),c=document.createElement('canvas');
      slot.className='slot';slot.dataset.id=item.id;slot.append(c);
      const mark=item.soft?'soft':item.up?'up':'';
      if(item.rank){
        const stamp=document.createElement('span');
        stamp.className='pickup';stamp.textContent=item.rank;slot.append(stamp);
      }
      if(mark)slot.insertAdjacentHTML('beforeend','<i class="flag">'+icon(mark)+'</i>');
      Atelier.thumb(c,item.key);tray.append(slot);
    }
  }
  function hud(){
    const p=active(),item=p&&L.items[p.id];
    $('#levels b').textContent=pad(L.index+1);
    $('#levels span').textContent=t('l'+L.index);
    $('#levels').ariaLabel=t('levels')+' · '+(L.index+1)+' '+t('l'+L.index);
    $('#caseSize').textContent=size(L);
    const mode=$('#mode'),expert=master(),labelMode=t(expert?'regular':'master');
    mode.querySelector('i').innerHTML=icon(expert?'back':'star');
    mode.querySelector('span').textContent=labelMode;
    mode.title=mode.ariaLabel=labelMode;
    $('#workspace').classList.toggle('expert',expert);
    $('#count strong').textContent=placed.length+' / '+L.items.length;
    for(const slot of $('#tray').children){
      const id=Number(slot.dataset.id),item=L.items[id],filled=!!byId(id);
      slot.classList.toggle('packed',filled);
      slot.classList.toggle('active',id===p?.id);
      slot.setAttribute('aria-pressed',id===p?.id);
      slot.title=slot.ariaLabel=[t(item.key),item.rank&&t('badge',{n:item.rank}),flag(item)&&t(flag(item)),filled&&t('packed')].filter(Boolean).join(' · ');
      if(filled&&!slot.querySelector('.tick'))slot.insertAdjacentHTML('beforeend','<i class="tick">'+icon('check')+'</i>');
      if(!filled)slot.querySelector('.tick')?.remove();
    }
    $('#selected b').textContent=item?(item.rank?item.rank+' · ':'')+t(item.key):t('ready');
    $('#selected small').textContent=item?size(item.shapes[p.r]):placed.length+' / '+L.items.length;
    $('#selected span').textContent=item&&flag(item)?t(flag(item)):'';
    const action=focus>=0?'remove':full()?'close':'pack';
    const covered=focus>=0&&P.blocked(L,placed,focus);
    const bad=!!(hand?.error||covered);
    $('#primary').className='primary'+(action==='close'?' done':bad?' bad':'');
    $('#primary i').innerHTML=icon(action);
    $('#primary span').textContent=t(action);
    $('#primary').disabled=won;
    $('#undo').disabled=!history.length||won;
    $('#hint').disabled=full()||won;
    $('#view').setAttribute('aria-pressed',scene.flat);
    $('#axes').querySelectorAll('button').forEach(btn=>btn.disabled=won||(focus>=0?btn.dataset.axis!=='z':!hand||item.up&&btn.dataset.axis!=='z'));
    const label=t(sound?'mute':'sound');
    $('#sound').title=$('#sound').ariaLabel=label;
    $('#sound').innerHTML=icon(sound?'on':'off');
    status();
  }
  function status(){
    const p=active(), shape=p&&L.items[p.id].shapes[p.r];
    const covered=focus>=0&&P.blocked(L,placed,focus);
    const error=hand?.error||(covered?'covered':'');
    let message=notes||error;
    if(L.index===1&&hand?.id===1&&shape.h===2&&error==='high')message='lay';
    if(focus>=0&&!notes)message='stack';
    if(!message){
      if(focus>=0)message='removeTip';
      else if(full())message='closeTip';
      else if(L.index===0&&hand?.id===2&&hand.r===0&&placed.length===2)message='start';
      else if(master())message='pickup';
      else if(L.items[hand.id].soft)message='fragile';
      else if(L.items[hand.id].up)message='upright';
      else message=L.h>1?'aim3':'aim';
    }
    const warn=message==='blocked'||message==='stuck'||!!error&&message!=='stack';
    $('#status').classList.toggle('warn',warn);
    let height='';
    if(p&&L.h>1){
      const n=p.z+1;
      height=t('layer',{z:n+(shape.h===1?'':'–'+(p.z+shape.h))});
    }
    $('#height').textContent=height;
    $('#message').textContent=t(message,{seq:L.pickup.map(a=>a.rank).join('→')});
  }
  function refresh(){hud();draw()}
  function openLevel(index,reset=false){
    clearTimeout(transition);won=false;finished=0;
    $('#confetti').replaceChildren();$('#desk main').inert=false;
    gesture=motion=null;
    L=P.levels[index];recent[Number(master())]=index;scene.home();
    const s=reset?null:pages[index];
    history=s?.history||[];used=s?.used||false;
    placed=s?.placed.slice()||[];
    if(!s&&L.preset)placed=[{id:0,x:0,y:0,z:0,r:0},{id:1,x:2,y:1,z:0,r:0}];
    b=P.board(L,placed);
    nextItem(s?.hand);
    buildTray();refresh();save();
  }
  function fail(){
    tone('no');
    if(!reduced.matches)$('#status').animate([{transform:'translateX(0)'},{transform:'translateX(-5px)'},{transform:'translateX(5px)'},{transform:'translateX(0)'}],{duration:205});
  }
  function remember(){
    history.push(snapshot());if(history.length>40)history.shift();
  }
  function confirm(){
    if(won||dialog.open)return;
    if(focus>=0){
      if(P.blocked(L,placed,focus)){notes='covered';status();return fail()}
      const p=byId(focus);
      remember();used=true;placed=placed.filter(q=>q!==p);
      b=P.board(L,placed);pick(p.id,p);tone('take');motion=null;
    }else if(hand){
      if(hand.error){notes='';status();return fail()}
      remember();
      const p=P.clean(hand);
      placed.push(p);
      b=P.board(L,placed);nextItem();tone('pack');
      showMotion({kind:'drop',id:p.id,ms:172});
    }else if(full()){
      won=true;$('#desk main').inert=true;
      finished=used?1:2;
      badges[L.index]=Math.max(finished,badges[L.index]);save();
      scene.home();tone('close');
      if(!reduced.matches)showMotion({kind:'lid',ms:385});
      refresh();
      if(!reduced.matches){
        const colors=['#db805f','#84aa80','#e9b34e','#89b0cb'];
        for(let i=0;i<36;i++){
          const el=document.createElement('i');
          el.style.cssText='left:'+ (28+Math.random()*44)+'%;top:45%;background:'+colors[i%4]+';--dx:'+(Math.random()*280-140)+'px;--dy:'+(Math.random()*330-210)+'px;animation-delay:.3s';
          $('#confetti').append(el);
        }
      }
      transition=setTimeout(()=>{if(won)show('won')},reduced.matches?160:1160);
      return;
    }
    refresh();save();
  }
  function undo(){
    const s=history.pop();
    if(!s||won)return;
    used=true;motion=null;placed=s.placed.slice();
    b=P.board(L,placed);nextItem(s.hand);
    tone('take');refresh();save();
  }
  function shift(dx,dy,spin=false){
    const moved=P.shift(L,placed,focus,dx,dy,spin);
    if(!moved){notes='blocked';status();fail();return}
    remember();used=true;placed=moved;b=P.board(L,placed);notes='';motion=null;
    tone('pack');refresh();save();
  }
  function spin(axis){
    if(focus>=0&&!won&&axis==='z')return shift(0,0,true);
    if(!hand||won)return;
    if(L.items[hand.id].up&&axis!=='z'){notes='upright';status();return fail()}
    const old=hand.r,r=P.rotate(old,axis);
    const {x,y}=hand;
    move(x,y,r);
    tone('tap');showMotion({kind:'spin',axis,ms:218});refresh();save();
  }
  function hint(){
    if(full()||won)return;
    used=true;motion=null;
    const path=P.solve(L,placed);
    if(path?.length){
      if(master()){
        // Recommend an item without disclosing any coordinates or rotations.
        if(hand?.id!==path[0].id)pick(path[0].id);
        notes='suggest';
      }else{
        pick(path[0].id,path[0]);notes='tip';
      }
    }else{
      // Prefer a single removal that restores solvability. The newest
      // addition can always be lifted if several moves must be undone.
      let id=placed.at(-1)?.id;
      for(const p of placed.slice().reverse()){
        if(P.blocked(L,placed,p.id))continue;
        if(P.solve(L,placed.filter(v=>v!==p),8000)){id=p.id;break}
      }
      pick(id);notes='stuck';
    }
    tone('tap');refresh();save();
  }

  function dismiss(){
    if(dialog.open)dialog.close();
    modal='';
    if(won){
      clearTimeout(transition);won=false;motion=null;
      $('#desk main').inert=false;
      $('#confetti').replaceChildren();refresh();
    }
  }
  function show(type){
    modal=type;gesture=null;
    const body=$('#body'),actions=$('#actions');
    body.replaceChildren();actions.replaceChildren();
    $('#heading').textContent=t(type==='won'?(finished===2?'gold':'won'):type);
    const row=(key,mark='')=>{
      const el=document.createElement('p');if(mark)el.innerHTML='<i>'+icon(mark)+'</i>';else el.className='center';
      el.append(document.createTextNode(key));body.append(el);
    };
    const add=(name,fn,primary=false)=>{
      const btn=document.createElement('button');
      btn.className=primary?'primary':'secondary';btn.textContent=t(name);
      btn.onclick=()=>{dismiss();fn?.()};actions.append(btn);
    };
    const summary=()=>row(t('summary',{n:badges.filter(Boolean).length,total:P.levels.length,g:badges.filter(n=>n===2).length}));
    if(type==='levels'){
      const grid=document.createElement('div');grid.id='stages';body.append(grid);
      P.levels.forEach((lv,i)=>{
        const btn=document.createElement('button');
        btn.textContent=pad(i+1);btn.className=i===L.index?'current':'';
        const medal=badges[i];
        if(medal)btn.insertAdjacentHTML('beforeend','<i>'+icon(medal===2?'star':'check')+'</i>');
        const expert=i>=P.firstMaster;
        if(expert)btn.classList.add('hard');
        btn.title=btn.ariaLabel=(expert?t('master')+' · ':'')+(i+1)+' · '+t('l'+i)+(medal?' · '+t(medal===2?'gold':'won'):'');
        btn.onclick=()=>{dismiss();openLevel(i,badges[i]&&pages[i]?.placed.length===lv.items.length)};
        grid.append(btn);
      });
      summary();
      row(t('master')+' · '+(P.firstMaster+1)+'–'+P.levels.length,'star');
      row(t('challenge'));
    }else if(type==='retry'){
      row(t('confirm'));add('cancel');add('reset',()=>openLevel(L.index,true),true);
    }else if(type==='help'){
      ['pack','z','view','soft','grid'].forEach((mark,i)=>row(t('h'+(i+1)),mark));
      row(t('bundle'),'z');row(t('masterHelp'),'list');row(t('challenge'),'star');add('continue',null,true);
    }else{
      body.innerHTML='<div class="award"><i>'+icon(finished===2?'star':'case')+'</i></div>';
      summary();if(finished!==2)row(t('challenge'));
      add('again',()=>openLevel(L.index,true));
      const last=L.index===P.levels.length-1;
      add(last?'levels':'next',()=>last?show('levels'):openLevel(L.index+1,!!badges[L.index+1]&&pages[L.index+1]?.placed.length===P.levels[L.index+1].items.length),true);
    }
    if(limited||window.BooplandFeed)row(window.BooplandFeed?.saveNote||t('limited'));
    if(!dialog.open){dialog.showModal();dialog.scrollTop=0}
  }
  dialog.oncancel=e=>{e.preventDefault();dismiss()};
  dialog.addEventListener('click',e=>{if(e.target===dialog)dismiss()});
  $('#exit').onclick=dismiss;
  // A fast swipe can suppress the browser's next synthetic click. Accept a
  // stationary touch release and ignore the compatibility click for that tap.
  let press=null,handledTouch=null;
  const primary=$('#primary');
  primary.onpointerdown=e=>{
    handledTouch=null;
    if(e.pointerType==='touch'&&e.isPrimary&&!gesture)press={id:e.pointerId,x:e.clientX,y:e.clientY};
  };
  primary.onpointercancel=()=>{press=null};
  primary.onpointercancel=e=>{if(press?.id===e.pointerId)press=null};
  primary.onpointerup=e=>{
    if(press?.id!==e.pointerId)return;
    const {x,y}=press;press=null;handledTouch=e.pointerId;
    if(Math.hypot(e.clientX-x,e.clientY-y)<14&&primary.contains(document.elementFromPoint(e.clientX,e.clientY)))confirm();
  };
  primary.onclick=e=>{
    // WebKit reports the compatibility click as a mouse click. A new
    // pointerdown clears the marker, even when a real mouse follows a tap.
    if(e.detail&&handledTouch!==null&&(!e.pointerType||e.pointerType==='mouse'||e.pointerId===handledTouch)){
      handledTouch=null;return;
    }
    confirm();
  };
  $('#undo').onclick=undo;
  $('#hint').onclick=hint;
  $('#levels').onclick=()=>show('levels');
  $('#mode').onclick=()=>{
    const i=recent[master()?0:1];
    openLevel(i,!!badges[i]&&pages[i]?.placed.length===P.levels[i].items.length);
    tone('tap');
  };
  $('#help').onclick=()=>{if(!won)show('help')};
  $('#reset').onclick=()=>history.length||used?show('retry'):openLevel(L.index,true);
  $('#sound').onclick=()=>{sound=!sound;tone('tap');hud();save()};
  $('#axes').onclick=e=>{const el=e.target.closest('button');if(el)spin(el.dataset.axis)};
  $('#home').onclick=()=>{scene.home();tone('tap');refresh()};
  $('#view').onclick=()=>{
    if(scene.flat)scene.home();
    else{scene.angle=0;scene.elev=Math.PI/2}
    tone('tap');refresh();
  };
  function choose(id){
    if(won)return;
    motion=null;
    if(id===focus)nextItem();
    else if(hand?.id!==id)pick(id);
    tone('tap');refresh();save();
  }
  function xy(e){
    const rect=scene.canvas.getBoundingClientRect();
    return [e.clientX-rect.left,e.clientY-rect.top];
  }
  function down(e){
    if(e.button!==0||gesture||dialog.open||won)return;
    const [x,y]=xy(e),slot=e.target.closest('.slot');
    if(!slot&&e.target!==scene.canvas)return;
    const id=slot?Number(slot.dataset.id):null;
    const tag=scene.hit(x,y);
    gesture={slot,id,x,y,tag,angle:scene.angle,elev:scene.elev,drag:false,ptr:e.pointerId,
      mode:slot?(byId(id)?'inspect':'item'):focus>=0&&tag===focus+2?'stack':hand&&(tag===hand.id+2||tag===21)?'item':'orbit'};
    if(!slot&&(gesture.mode==='item'||gesture.mode==='stack')){
      // Anchor a grabbed preview at its original cell, even if the new
      // column changes the preview height during the gesture.
      const base=scene.point(x,y,0),u=scene.point(x+1,y,0),v=scene.point(x,y+1,0);
      gesture.anchor={x:active().x,y:active().y,xx:u[0]-base[0],xy:v[0]-base[0],yx:u[1]-base[1],yy:v[1]-base[1]};
    }
    e.target.setPointerCapture(e.pointerId);
  }
  function snap(x,y){
    const old=hand;
    move(x,y);
    if(old.x!==hand.x||old.y!==hand.y){
      $('#primary').classList.toggle('bad',!!hand.error);
      status();draw(true);
    }
  }
  function aim(x,y){
    const [u,v]=scene.target(x,y,b);
    const s=L.items[hand.id].shapes[hand.r];
    snap(u-s.w/2,v-s.d/2);
  }
  function drag(e){
    const g=gesture;
    if(!g||e.pointerId!==g.ptr)return;
    const [x,y]=xy(e),dx=x-g.x,dy=y-g.y;
    if(!g.drag&&Math.hypot(dx,dy)<6)return;
    if(!g.drag){
      motion=null;
      if(g.slot&&g.mode==='item'&&g.id!==hand?.id){pick(g.id);hud();draw(true)}
      g.drag=true;
    }
    if(g.mode==='item'&&hand){
      const q=g.anchor;
      if(q)snap(q.x+dx*q.xx+dy*q.xy,q.y+dx*q.yx+dy*q.yy);
      else if(x>=0&&y>=0&&x<=scene.canvas.clientWidth&&y<=scene.canvas.clientHeight)aim(x,y);
    }else if(g.mode==='stack'){
      const q=g.anchor;
      g.dx=Math.round(dx*q.xx+dy*q.xy);g.dy=Math.round(dx*q.yx+dy*q.yy);
      const candidate=P.shift(L,placed,focus,g.dx,g.dy);
      notes=candidate?'stack':'blocked';status();
      scene.paint(L,candidate||placed,null,{fast:true,focus});
    }else if(g.mode==='orbit'){
      scene.angle=g.angle-dx*.011;scene.elev=clamp(g.elev+dy*.007,.365,Math.PI/2);
      draw(true);
    }
  }
  function release(e){
    if(!gesture||e.pointerId!==gesture.ptr)return;
    const g=gesture;gesture=null;
    if(e.type==='pointercancel'){notes='';refresh();return}
    if(g.mode==='stack'&&g.drag&&(g.dx||g.dy))return shift(g.dx,g.dy);
    if(!g.drag){
      if(g.slot)return choose(g.id);
      if(hand&&g.tag===hand.id+2)return confirm();
      if(hand){
        if(g.tag===0)return;
        motion=null;aim(g.x,g.y);tone('tap');
      }else if(g.tag>=2&&g.tag<2+L.items.length) return choose(g.tag-2);
      else nextItem();
    }
    refresh();save();
  }
  $('#tray').onclick=e=>{
    const btn=e.target.closest('.slot');if(!e.detail&&btn)choose(Number(btn.dataset.id));
  };
  $('#tray').addEventListener('pointerdown',down);
  scene.canvas.addEventListener('pointerdown',down);
  window.addEventListener('pointermove',drag);
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  window.addEventListener('keydown',e=>{
    if(dialog.open||won||gesture||e.altKey)return;
    const key=e.key.toLowerCase();
    if(e.ctrlKey||e.metaKey){if(!e.shiftKey&&key==='z'){e.preventDefault();undo()}return}
    const dirs={arrowright:[1,0],arrowleft:[-1,0],arrowup:[0,-1],arrowdown:[0,1]};
    if(dirs[key]&&(hand||focus>=0)){
      e.preventDefault();scene.canvas.focus({preventScroll:true});
      const [u,v]=dirs[key],a=Math.round(scene.angle/(Math.PI/2))*Math.PI/2;
      if(focus>=0)return shift(Math.round(u*Math.cos(a)+v*Math.sin(a)),Math.round(-u*Math.sin(a)+v*Math.cos(a)));
      move(hand.x+u*Math.cos(a)+v*Math.sin(a),hand.y-u*Math.sin(a)+v*Math.cos(a));
      motion=null;refresh();save();
    }else if(['x','y','z'].includes(key)){
      scene.canvas.focus({preventScroll:true});spin(key);
    }
    else if(key==='enter'&&!e.repeat&&!e.target.closest('a,button')){e.preventDefault();confirm()}
    else if(key==='escape'&&focus>=0){nextItem();refresh()}
  });
  window.addEventListener('boopland:languagechange',()=>{hud();if(dialog.open)show(modal)});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){gesture=null;save();audio?.suspend().catch(()=>{})}
    else draw();
  });
  window.addEventListener('pagehide',save);
  window.addEventListener('blur',()=>{if(gesture){gesture=null;refresh()}});
  const index=Number.isInteger(saved.current)&&P.levels[saved.current]?saved.current:0;
  openLevel(window.BooplandFeed?.pick(P.levels.length)??index);
  new ResizeObserver(()=>{gesture=null;draw()}).observe($('#stage'));
})();
