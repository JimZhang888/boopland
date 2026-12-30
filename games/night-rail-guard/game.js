(() => {
  'use strict';
  const R=NightRail, A=RailArt, t=BooplandI18n.t;
  const $=id=>document.getElementById(id);
  const el=(tag,cls='',txt='')=>{
    const obj=document.createElement(tag);
    if(cls)obj.className=cls;
    if(txt!=='')obj.textContent=txt;
    return obj;
  };
  const txt=(obj,str)=>{if(obj.textContent!==String(str))obj.textContent=str;};
  const symbols={
    back:'M20 12H4L11 5M4 12L11 19',
    retry:'M4 10A8.5 8.5 0 1 1 6 18M4 4V10H10',
    sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
    mute:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M16 15L22 9',
    guide:'M3 12A9 9 0 1 0 21 12A9 9 0 1 0 3 12M9 9C9 5 16 5 15 10Q15 11 12 13V14M12 17V17.2',
    close:'M6 6L18 18M6 18L18 6',
    heart:'M12 21Q2 14 2 9C2 3 9 2 12 7C16 2 22 3 22 9Q22 14 12 21Z',
    moon:'M14 3A9 9 0 1 0 21 14Q10 16 14 3ZM19 3V9M16 6H22',
    right:'M9 5L16 12L9 19', down:'M5 9L12 16L19 9',
    repair:'M14 11L6 20Q3 22 2 19Q2 18 3 17L12 9Q10 3 17 2L15 6L18 9L22 7Q22 14 14 11Z',
    watch:'M4 14A8 8 0 1 0 20 14A8 8 0 1 0 4 14M12 10V14L15 15M10 2H14M12 2V5M18 7L20 5',
    pause:'M6 5H9V19H6ZM15 5H18V19H15Z',play:'M6 4L20 12L6 20Z'
  };
  function symbol(obj,id){
    if(obj.getAttribute('data-drawn')===id)return;
    obj.setAttribute('data-drawn',id);
    const fill=({heart:'#dc7253',moon:'#f8c861',pause:'currentColor',play:'currentColor'})[id]||'none';
    obj.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="'+fill+'" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" d="'+symbols[id]+'"/></svg>';
  }
  document.querySelectorAll('[data-symbol]').forEach(o=>symbol(o,o.dataset.symbol));
  // Subtle tooth shared by the paper and painted pieces.
  const grain=el('canvas'); grain.width=grain.height=184;
  const ctx=grain.getContext('2d'),pixels=ctx.createImageData(184,184);
  let seed=332;
  for(let j=0;j<pixels.data.length;j+=4){
    seed=seed*16807%2147483647;
    pixels.data.fill(165+seed%91,j,j+3); pixels.data[j+3]=245;
  }
  ctx.putImageData(pixels,0,0);
  document.body.style.setProperty('--grain','url('+grain.toDataURL()+')');
  function pic(name) {
    const isEngine=name.startsWith('e'), o=el('canvas',isEngine?'engine':'');
    o.width=isEngine?320:128; o.height=isEngine?240:128;
    o.setAttribute('aria-hidden','true'); A.icon(o,name); return o;
  }
  let audio;
  function enableSound(){
    if (muted || !window.AudioContext) return;
    try {audio??=new AudioContext(); if(audio.state==='suspended')audio.resume().catch(()=>{});}catch{}
  }
  function sound(name){
    if(muted||!audio||document.hidden)return;
    const [freq,to,duration,gain,type]=({
      shot:[315,68,.104,.035,'triangle'],kill:[520,180,.07,.035,'sine'],
      order:[185,83,.2,.05,'triangle'],arrive:[660,685,.28,.024,'sine'],
      leak:[140,47,.35,.073,'triangle'],lost:[165,36,.58,.05,'triangle'],
      repair:[440,890,.26,.03,'sine'],won:[540,1140,.45,.03,'sine'],
      break:[390,690,.35,.035,'sine'],tap:[425,340,.056,.025,'sine']
    })[name]||[];
    if(!freq)return;
    const osc=audio.createOscillator(), amp=audio.createGain(),a=audio.currentTime;
    osc.type=type; osc.frequency.setValueAtTime(freq,a);
    osc.frequency.exponentialRampToValueAtTime(to,a+duration);
    amp.gain.setValueAtTime(.0001,a);
    amp.gain.exponentialRampToValueAtTime(gain,a+.007);
    amp.gain.exponentialRampToValueAtTime(.0001,a+duration);
    osc.connect(amp);amp.connect(audio.destination);osc.start(a);osc.stop(a+duration+.01);
  }
  const feed=window.BooplandFeed, key='boopland.night-rail-guard.1';
  const start=feed?.pick(R.nights.length)??0;
  let state=R.fresh(start), marks=R.nights.map(()=>0),muted=false,speed=1,saving=true;
  let checkpoint='',lastTick=0;
  function valid(v) {
    const wave=Number.isInteger(v?.n)&&Number.isInteger(v?.w)&&R.nights[v.n]?.waves[v.w];
    const index=l=>Number.isInteger(l)&&l>=0&&l<3;
    const count=x=>Number.isSafeInteger(x)&&x>=0;
    return !!wave && ['ready','run','won','lost','break'].includes(v.status) &&
      count(v.hp)&&v.hp<=5&&count(v.time)&&count(v.cursor)&&v.cursor<=wave.list.length &&
      count(v.kills)&&count(v.lost)&&count(v.start?.kills)&&count(v.start.lost)&&count(v.start.hp) &&
      index(v.lane)&&Array.isArray(v.kit)&&v.kit.length===3&&index(v.kit[0])&&
      v.kit.slice(1).every(k=>count(k)&&k<=4)&&v.kit[1]!==v.kit[2]&&
      [v.mods,v.traps,v.brakes].every(a=>Array.isArray(a)&&a.length===3)&&v.mods.every(count)&&
      Array.isArray(v.units)&&v.units.every(u=>u&&Object.hasOwn(R.types,u.kind)&&index(u.lane)&&Number.isFinite(u.d)&&count(u.hp))&&
      Array.isArray(v.bullets)&&v.bullets.every(b=>b&&index(b.lane)&&count(b.due))&&
      (!v.move||(index(v.move.to)&&count(v.move.from)&&v.move.duration>0))&&
      (v.status!=='break'||!!R.nights[v.n].waves[v.w+1]);
  }
  try{
    const saved=JSON.parse((feed?.storage??window.BooplandStorage??localStorage).getItem(key));
    const v=saved?.state;
    marks=marks.map((_,i)=>[1,2,3].includes(saved?.marks?.[i])?saved.marks[i]:0);
    muted=!!saved?.muted;
    speed=[1,2,3].includes(saved?.speed)?saved.speed:1;
    if(valid(v)) {
      checkpoint=JSON.stringify(v);lastTick=v.time;
      state=v;
      if(!Number.isSafeInteger(v.focus)||!R.candidates(v).some(u=>u.id===v.focus))state.focus=null;
    }
  }catch{}
  function save(reason='action'){
    // Passive checkpoints never take ownership back from a newer tab.
    if(reason==='auto' && lastTick===state.time)return;
    try{
      const store=feed?.storage??window.BooplandStorage??localStorage;
      let latest;
      try{latest=JSON.parse(store.getItem(key));}catch{}
      const current=valid(latest?.state);
      const other=current&&JSON.stringify(latest.state)!==checkpoint;
      if(other&&reason==='auto')return;
      if(current){
        marks=marks.map((m,i)=>Math.max(m,[1,2,3].includes(latest.marks?.[i])?latest.marks[i]:0));
        if(reason!=='audio')muted=!!latest.muted;
        if(reason!=='speed'&&[1,2,3].includes(latest.speed))speed=latest.speed;
      }
      const keep=other&&(reason==='audio'||reason==='speed');
      const data=keep?latest.state:state;
      store.setItem(key,JSON.stringify({state:data,marks,muted,speed}));
      saving=true;
      if(!keep){checkpoint=JSON.stringify(state);lastTick=state.time;}
    }catch{saving=false;}
  }
  let paused=state.status==='run',modal='',payload,fx=[],last=0,carry=0,clock=0,dirty=true,queueKey='',packCount=3;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const stages=['won','lost','break'];
  function effect(name,lane,u){
    sound(name);
    if(['leak','repair','hit','kill','trap'].includes(name)){
      const heart=name==='leak'||name==='repair';
      fx.push({name,lane,d:u?.d||0,born:state.time,life:heart?40:name==='hit'?8:17,value:u?'-'+R.types[u.kind].loss:'+1'});
      if(heart){
        $('life').classList.remove('hit');
        void $('life').offsetWidth; $('life').classList.add('hit');
      }
    }
  }
  const laneName=l=>t('lane'+l)+' '+(l+1);
  const status=()=>state.status;
  const note=()=>feed?.saveNote || (!saving?t('save'):'');
  function laneTag(l){
    const tag=el('span','num',l+1);
    tag.style.setProperty('--lane',A.laneColors[l]);
    tag.setAttribute('aria-label',t('pack',{n:l+1}));
    return tag;
  }
  function fillQueue(){
    const s=state,w=R.wave(s);
    const future=w.list.slice(s.cursor);
    const groups=[...new Set(future.map(u=>u.g))].slice(0,packCount);
    const currKey=groups.join('.')+'/'+s.cursor+'/'+BooplandI18n.language;
    if(queueKey!==currKey) {
      queueKey=currKey;
      $('queue').replaceChildren();
      if(!groups.length)$('queue').append(el('span','empty'));
      for(const g of groups){
        const pack=w.packs[g],item=el('span','pack');
        item.append(laneTag(pack.lane),pic(pack.kind),el('b','','×'+future.filter(u=>u.g===g).length),el('span','eta'));
        $('queue').append(item);
      }
    }
    groups.forEach((g,i)=>{
      const pack=w.packs[g],delay=Math.ceil((pack.at-s.time)/50);
      txt($('queue').children[i].lastChild,delay>0?'+'+delay+'s':'0s');
    });
    txt($('time'),Math.floor(s.time/50)+'s');
    $('plan').style.setProperty('--done',100*s.cleared/w.list.length+'%');
    if(!groups.length)txt($('queue').firstChild,t('clearCount',{n:s.kills-s.start.kills,m:w.list.length}));
  }
  function advice(){
    const s=state;
    if(s.move)return t('moving',{lane:laneName(s.move.to),s:((s.move.duration-s.time+s.move.from)/50).toFixed(1)});
    if(s.repair)return t('fixTip');
    if(s.status==='ready'){
      if(!s.n&&!s.w)return t('first');
      const order=['k','f','a','m'];
      const kind=order.find(k=>R.wave(s).packs.some(p=>p.kind===k));
      if(kind && (s.w===0||kind==='k'))return t(kind);
      return t('ready');
    }
    const focused=s.units.find(u=>u.id===s.focus);
    if(focused)return t(focused.d<=R.range(s)?'target':'waiting');
    if(R.candidates(s).length>1)return t('aim');
    const first=s.units.slice().sort((a,b)=>a.d/R.types[a.kind].speed-b.d/R.types[b.kind].speed)[0];
    const l=first?.lane??R.wave(s).list[s.cursor]?.lane;
    if(l!==undefined&&l!==s.lane&&!s.units.some(u=>u.lane===s.lane))return t('send',{lane:laneName(l)});
    if(s.hp<5&&!s.used)return t('fixReady');
    if(s.n===0&&s.w===1)return t('eta');
    return t('auto');
  }
  function ui(){
    const s=state;
    fillQueue();
    txt($('life').lastElementChild,s.hp+'/5');
    txt($('hint'),advice());
    $('repair').disabled=s.status!=='run'||s.used||!!s.move||s.hp>=5;
    $('repair').setAttribute('aria-pressed',String(s.repair&&!s.used));
    txt($('repair').lastElementChild,t(s.used?'used':s.repair?'armed':'repair'));
    for(const btn of $('tracks').children)btn.setAttribute('aria-pressed',String(Number(btn.dataset.lane)===(s.move?.to??s.lane)));
  }
  function update(){
    const s=state;
    dirty=true; queueKey='';wake();
    txt($('night').querySelector('b'),t('night',{n:s.n+1}));
    txt($('wave'),t('wave',{w:(s.w+1)+'/'+R.nights[s.n].waves.length}));
    $('cars').replaceChildren(pic('w'+s.kit[2]),pic('w'+s.kit[1]),pic('e'+s.kit[0]));
    $('kit').title=[t('e'+s.kit[0]),t('w'+s.kit[1]),t('w'+s.kit[2])].join(' · ');
    txt($('speed'),speed+'×');
    symbol($('audio'),muted?'mute':'sound');
    $('audio').title=t(muted?'audioOn':'audioOff');
    $('audio').setAttribute('aria-label',$('audio').title);
    const running=s.status==='run'&&!paused;
    symbol($('go').firstElementChild,running?'pause':'play');
    txt($('go').lastElementChild,t(running?'pause':paused?'resume':'go'));
    txt($('flag'),paused?t('paused'):note());
    ui();
  }
  function action(title,fn,primary=false) {
    const b=el('button',primary?'primary':'',t(title)); b.onclick=fn;
    $('actions').append(b); return b;
  }
  function item(name,title,body,fn,chosen) {
    const row=el(fn?'button':'div','item');
    if (name)row.append(pic(name));
    const d=el('div'); d.append(el('b','',title));
    if(body)d.append(el('small','',body));
    row.append(d);
    if(fn)row.onclick=fn;
    if(chosen!==undefined)row.setAttribute('aria-pressed',String(chosen));
    $('sheet').append(row); return row;
  }
  const paragraph=(str,cls='')=>$('sheet').append(el('p',cls,str));
  function fresh(s) {
    state=s; paused=false; carry=0;fx=[];modal='';closeMenu();save();
  }
  function closeMenu(){
    if(stages.includes(status())){open(status());return;}
    modal=''; $('veil').hidden=true; last=performance.now();
    for(const child of document.querySelectorAll('main > :not(#veil)'))child.inert=false;
    $('retry').disabled=$('guide').disabled=false;
    update();
  }
  const starText=n=>'★'.repeat(n)+'☆'.repeat(3-n);
  function open(page,id,keep=false){
    const sheet=$('sheet'), top=keep?sheet.scrollTop:0, s=state;
    modal=page;payload=id;
    $('veil').hidden=false;
    $('veil').dataset.page=page;
    for(const child of document.querySelectorAll('main > :not(#veil)'))child.inert=true;
    $('retry').disabled=$('guide').disabled=true;
    $('close').hidden=stages.includes(page);
    sheet.replaceChildren(); $('actions').replaceChildren();
    let title=t(page);
    if(page==='guide'){
      paragraph(t('goal'));paragraph(t('auto'));paragraph(t('priority'));paragraph(t('rules'));paragraph(t('eta'));paragraph(t('fixReady'));paragraph(t('fixTip'));
      for(const kind of Object.keys(R.types))item(kind,t(kind));
      paragraph(t('rank'));paragraph(t('keys'),'notice');
      if(note())paragraph(note(),'notice');
    } else if(page==='plan'){
      title=t('stop'+s.n)+' · '+t('plan');
      paragraph(t('eta'));
      const w=R.wave(s);
      w.packs.forEach((pack,index)=>{
        const row=item(pack.kind,laneName(pack.lane)+'   ×'+pack.count+'   ·   '+pack.at/50+'s',t(pack.kind));
        row.prepend(laneTag(pack.lane));
        if(s.cursor && !w.list.slice(s.cursor).some(u=>u.g===index))row.style.opacity=.55;
      });
      paragraph(t('auto'));
    } else if(page==='kit'){
      const edit=status()==='ready';
      paragraph(t('stats',{p:R.power(s),c:R.cycle(s)/50,r:R.range(s)}),'metrics');
      if(!edit)paragraph(t('locked'));
      sheet.append(el('h3','',t('engines')));
      for(let i=0;i<3;i++)item('e'+i,t('e'+i),t('d'+i),edit?()=>{
        s.kit[0]=i;save();update();open('kit',0,true);
      }:null,s.kit[0]===i);
      sheet.append(el('h3','',t('cars')));
      for(let i=0;i<5;i++)item('w'+i,t('w'+i),t('c'+i),edit?()=>{
        if(!R.has(s,i)){s.kit=[s.kit[0],s.kit[2],i];save();update();open('kit',0,true);}
      }:null,R.has(s,i));
    } else if(page==='map'){
      title=t('map')+'   ·   ★ '+marks.reduce((a,b)=>a+b,0)+'/'+marks.length*3;
      paragraph(t('switch'));
      const grid=el('div','nights');
      marks.forEach((m,i)=>{
        const btn=el('button',s.n===i?'current':'');
        btn.append(el('b','',i+1),el('span','',t('stop'+i)),el('span','stars',starText(m)));
        btn.onclick=()=>{if((s.status==='run'||s.w>0)&&!['won','lost'].includes(s.status))open('confirm',i);else fresh(R.fresh(i));};
        grid.append(btn);
      });
      sheet.append(grid);
      paragraph(t('rank'));
      if(note())paragraph(note(),'notice');
    } else if(page==='confirm'){
      title=t('night',{n:id+1})+' · '+t('stop'+id);paragraph(t('ask'));
      action('close',()=>open('map'));action('ok',()=>fresh(R.fresh(id)),true);
    } else if(page==='retry'){
      paragraph(t('loseTip'));
      if(s.w)action('restart',()=>fresh(R.fresh(s.n)));
      action('retry',()=>fresh(R.retry(s)),true);
    } else if(page==='break'){
      title=t('clear',{w:s.w+1});
      paragraph(t('recap',{k:s.kills,l:s.lost})+'   ·   ♥ '+s.hp+'/5','metrics');
      paragraph(t('upgrade'));
      for(let i=0;i<3;i++)item(['w1','w4','e0'][i],t('up'+i),null,()=>fresh(R.improve(s,i)));
    } else if(page==='won'||page==='lost'){
      const win=page==='won';
      title=t(win?marks.every(Boolean)?'done':'win':'defeat');
      const result=el('div','recap');
      result.append(pic(win?'e'+s.kit[0]:'k'));
      if(win)result.append(el('b','stars',starText(R.rating(s))));
      result.append(el('b','',t('night',{n:s.n+1})+' · '+t('stop'+s.n)+' · '+t('wave',{w:s.w+1})),el('p','',t('recap',{k:s.kills,l:s.lost})+' · ♥ '+s.hp+'/5'));
      sheet.append(result);paragraph(t(win?'rank':'loseTip'),'notice');
      if(win){
        const next=s.n+1;
        action('restart',()=>fresh(R.fresh(s.n)));
        if(next<marks.length)action('map',()=>open('map'));
        action(next<marks.length?'next':'map',()=>next<marks.length?fresh(R.fresh(next)):open('map'),true);
      }else{
        action('map',()=>open('map'));
        if(s.w)action('restart',()=>fresh(R.fresh(s.n)));
        action('retry',()=>fresh(R.retry(s)),true);
      }
    }
    if(!$('actions').childElementCount&&!stages.includes(page))action('ok',closeMenu,true);
    txt($('heading'),title);
    if(!keep)($('close').hidden?sheet.querySelector('button')||$('actions').lastElementChild:$('close'))?.focus({preventScroll:true});
    sheet.scrollTop=top;
  }
  function go(){
    if(modal)return;
    if(state.status==='ready'){state.status='run';sound('arrive');}
    else if(state.status==='run')paused=!paused;
    last=performance.now();update();save();
  }
  function dispatch(l){
    if(!modal&&R.order(state,l)){
      sound('order');update();save();
    }
  }
  function repair(){if(!modal&&R.arm(state)){update();save();}}
  function faster(){if(!modal){speed=speed%3+1;save('speed');update();}}
  $('go').onclick=go;$('repair').onclick=repair;$('speed').onclick=faster;
  for(const id of ['night','retry','guide','kit','plan'])$(id).onclick=()=>open(id==='night'?'map':id);
  $('close').onclick=closeMenu;
  $('veil').onclick=e=>{if(e.target===$('veil')&&!stages.includes(modal))closeMenu();};
  $('audio').onclick=()=>{muted=!muted;enableSound();sound('tap');save('audio');update();};
  function focus(id){
    if(!modal&&R.focus(state,id)){sound('tap');update();save();}
  }
  for(const btn of $('tracks').children)btn.onclick=e=>{
    const lane=Number(btn.dataset.lane);
    if(e.detail && state.status==='run' && lane===(state.move?.to??state.lane)){
      const id=A.pick(board,state,e);
      if(id!==null){focus(id);return;}
    }
    dispatch(lane);
  };
  document.addEventListener('pointerdown',e=>{
    enableSound(); if(e.target.closest('button')&&!e.target.closest('#audio,#tracks'))sound('tap');
  });
  document.addEventListener('keydown',e=>{
    if(e.key===' '&&e.target.closest?.('a,button'))return;
    if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
    enableSound();
    if(e.key==='Escape'){if(modal&&!stages.includes(modal))closeMenu();else if(!modal&&status()==='run')go();return;}
    if(modal)return;
    if(e.key===' '){e.preventDefault();go();}
    if(['1','2','3'].includes(e.key))dispatch(Number(e.key)-1);
    if(e.code==='KeyT')focus();
    if(e.code==='KeyR')repair();
    if(e.code==='KeyF')faster();
  });
  window.addEventListener('boopland:languagechange',()=>{update();if(modal)open(modal,payload,true);});
  function suspend(){
    if(status()==='run'&&!paused){
      paused=true;
      save('auto');
    }
    last=0;update();
    if(audio?.state==='running')audio.suspend().catch(()=>{});
  }
  window.addEventListener('blur',suspend);
  window.addEventListener('pagehide',suspend);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else {last=0;wake();}});
  const board=$('board');
  function size(){
    const w=$('field').clientWidth,h=$('field').clientHeight;
    if(!w||!h)return;
    const width=Math.min(w,h*640/404),height=Math.min(h,width*1.14);
    const dpr=Math.min(devicePixelRatio||1,3);
    for (const o of [board,$('tracks')]){o.style.width=width+'px';o.style.height=height+'px';}
    board.width=Math.round(width*dpr);board.height=Math.round(height*dpr);
    packCount=getComputedStyle($('queue')).gridTemplateColumns.split(' ').length===4||getComputedStyle($('plan')).flexDirection==='column'?4:3;
    dirty=true;queueKey='';fillQueue();render();
  }
  function render(){if(board.width&&board.height)A.board(board,state,t,clock,reduced.matches,fx);dirty=false;}
  let painted=0;
  let scheduled=false,idleTimer=0;
  function wake(){
    if(scheduled||document.hidden)return;
    if(idleTimer){clearTimeout(idleTimer);idleTimer=0;}
    scheduled=true;
    requestAnimationFrame(frame);
  }
  function frame(now){
    scheduled=false;
    const delta=last?R.clamp(now-last,0,160):0;last=now;
    if(!document.hidden&&!modal&&!paused){
      clock+=delta;
      if(status()==='run'){
        carry+=delta*speed;
        const before=state.time;
        while(carry>=20&&status()==='run'){
          R.tick(state,effect);carry-=20;
        }
        fx=fx.filter(f=>state.time-f.born<f.life);
        if(stages.includes(status())){
          if(status()==='won')marks[state.n]=Math.max(R.rating(state),marks[state.n]);
          save();update();open(status());
        }else if(before!==state.time){
          if(Math.floor(before/100)!==Math.floor(state.time/100))save('auto');
          if(Math.floor(before/5)!==Math.floor(state.time/5))ui();
          dirty=true;
        }
      }else if(!reduced.matches&&now-painted>=70)dirty=true;
    }
    if(dirty){render();painted=now;}
    if(document.hidden||modal||paused)return;
    if(status()==='run')wake();
    else if(!reduced.matches)idleTimer=setTimeout(wake,65);
  }
  reduced.addEventListener('change',()=>{dirty=true;wake();});
  update();size();
  new ResizeObserver(size).observe($('field'));
  if(stages.includes(status()))open(status());
})();
