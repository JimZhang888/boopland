(() => {
  'use strict';
  const localProgress = window.BooplandProgress({
    merge(next, other, before) {
      if (other.v!==1) return;
      rooms.forEach((room,i) => {
        const old=other.games?.[i], current=next.games[i];
        if (!old) return;
        if (JSON.stringify(current)===JSON.stringify(before.games?.[i]) && trace(room,old.trail)) {
          current.trail=old.trail;
          current.side=old.side===1?1:0;
        }
        if (old.best && (!current.best || old.best.length<current.best.length) &&
            trace(room,old.best)?.at(-1)?.charCodeAt(0)===0) current.best=old.best;
      });
    }
  });
  const $=id=>document.getElementById(id), ui=window.BooplandI18n, t=ui.t;
  const {room,head,step,solve,legal}=TwinPuzzle, art=TwinArt;
  const rooms=TwinRooms.map(room), total=rooms.length;
  const canvas=$('board'), sheet=$('sheet'), ends=[$('red'),$('blue')];
  const arrows=['↑','←','↓','→'], directions=['up','left','down','right'], sideName=k=>t(k?'blue':'red');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const storageKey='boopland:twin-snack:v1';
  let storage,store,saveOK=true;
  try {
    storage=window.BooplandFeed?.storage??localProgress;
    store=JSON.parse(storage.getItem(storageKey));
  } catch {store=null}
  if(!store || store.v!==1 || !Array.isArray(store.games)) store={v:1,i:0,games:[]};
  // Rebuild every trajectory through the same rules. Never trust saved boards
  // or a claimed record without replaying the final bite.
  function trace(r,path) {
    if(typeof path!=='string'||path.length>50000||/[^0-7]/.test(path))return null;
    const route=[r.start];
    for(const m of path) {
      const prev=route.at(-1);
      if(!prev.charCodeAt(0))return null;
      const next=step(r,prev,+m);
      if(!legal(next))return null;
      route.push(next);
    }
    return route;
  }
  store.games=rooms.map((r,i)=>{
    const v=store.games[i]??{};
    const best=trace(r,v.best)?.at(-1)?.charCodeAt(0)===0?v.best:'';
    const trail=trace(r,v.trail)?v.trail:'';
    return {best,trail,side:v.side===1?1:0};
  });
  const initial=Number.isInteger(store.i)&&rooms[store.i]?store.i:0;
  let index,r,g,states,solver,par,side,s,dead,won,chapter,hint,hover=-1;
  let backup,feedback,clearTimer,replay,gesture,motion,bite,bump,raf,idle;
  let lastFlow=0,tail,needSwap,changed;
  const count=()=>store.games.filter(item=>item.best).length;
  // Targets are generated from the same maps, and checked by the external QA search.
  const targets=[7,6,7,5,8,10,10,12,15,15,17,20,9,9,14,15,17,18,16,19,18,18,11,21,13,15,20,23,22,28,16,19,22,24,30,41,5,8,12,15,18,21,8,12,15,18,24,41];
  function save() {
    store.i=index;g.side=side;
    try{storage.setItem(storageKey,JSON.stringify(store));saveOK=true;}
    catch{saveOK=false}
  }
  function clear() {
    feedback=null;hint=null;hover=-1;gesture=null;
    clearTimeout(clearTimer);
  }
  function say(key,values={},warn=false,ms=2400) {
    clearTimeout(clearTimer);
    feedback={key,values,warn};
    if(ms)clearTimer=setTimeout(()=>{feedback=null;notice()},ms);
    notice();
  }
  function load(i,selected=false){
    stopReplay();clear();motion=bump=bite=tail=backup=null;
    index=i;chapter=Math.floor(index/6);
    r=rooms[i];g=store.games[i];
    changed=chapter===3&&i%2?r.fruits.filter(v=>r.grid[v]!==rooms[i-1].grid[v]):[];
    solver=solve(r);par=solver.distance(r.start);
    states=trace(r,g.trail);
    if(selected&&!states.at(-1).charCodeAt(0)) {
      states=[r.start];g.trail='';g.side=0;
    }
    side=g.side;update();
    if(g.trail&&!dead&&!won)say('resumed');
    resize();
  }
  function update(){
    s=states.at(-1);
    dead=solver.distance(s)===Infinity;won=!s.charCodeAt(0);
    if(won&&(!g.best||g.trail.length<g.best.length))g.best=g.trail;
    save();sync();draw();
  }
  function guide() {
    if(index!==0||g.best||dead||won||hint!=null||replay)return null;
    if(g.trail==='03')return 6;
    if(g.trail==='036'&&side===1)return 7;
    if(!side)return ({'':0,'0':3})[g.trail];
    return null;
  }
  function showLine(text,style='',button='') {
    $('line').textContent=text;
    $('line').parentElement.className='notice '+style;
    $('recover').hidden=!button;
    if(button)$('recover').querySelector('span').textContent=t(button);
  }
  function notice(){
    if(replay){
      const m=+g.best[replay.i-1];
      return showLine((replay.i?sideName(m>>2)+' '+arrows[m&3]+'   ·   ':'')+replay.i+' / '+g.best.length,'tip');
    }
    if(won)return showLine(g.trail.length===par?t('perfect'):t('extra',{n:g.trail.length-par}));
    if(dead)return showLine(t('dead'),'warn','recover');
    if(feedback)return showLine(t(feedback.key,feedback.values),feedback.warn?'warn':'');
    if(hint!=null) return showLine(t('go',{head:sideName(side),dir:arrows[hint&3],n:solver.distance(s)}),'tip');
    if(guide()===0&&side===0)return showLine(t('start'));
    if(guide()===3&&side===0)return showLine(t('stay'));
    if(guide()===6)return showLine(t('pull'));
    if(guide()===7&&side===1)return showLine(t('nextBerry'));
    if(needSwap&&chapter<5)return showLine(t('takeTurn',{head:sideName(1-side)}));
    if(!g.trail){
      const msg=index===6?'tempt':index===1?'teachPull':chapter===3&&index%2?'twist':'intro'+chapter;
      return showLine(t(msg));
    }
    if(r.stars.length && s.length>states.at(-2).length && r.grid[head(s,+g.trail.at(-1)>>2)]==='x')return showLine(t('swapped'),'tip');
    if(chapter===5){
      const excess=g.trail.length+solver.distance(s)-par;
      if(excess)return showLine(t('extra',{n:excess}),'warn','rewind');
    }
    const last=states.at(-2);
    showLine(t(last.length<s.length?'ate':'moved',{head:sideName(1-(+g.trail.at(-1)>>2))}));
  }
  function sync() {
    $('roomName').textContent=String(index+1).padStart(2,'0')+' · '+t('ch'+chapter);
    $('levels').dataset.number=String(index+1).padStart(2,'0');
    $('levels').setAttribute('aria-label',t('levels')+' '+$('roomName').textContent);
    $('steps').textContent=replay?replay.i:g.trail.length;
    $('par').textContent=par;
    $('controls').hidden=won||!!replay;
    $('result').hidden=!won||!!replay;
    $('viewer').hidden=!replay;
    const available=dead||replay||won?[]:directions.filter((_,d)=>legal(step(r,s,4*side+d))).map(key=>t(key));
    if(replay){
      $('timeline').max=g.best.length;$('timeline').value=replay.i;
      $('pause').querySelector('use').setAttribute('href',replay.playing?'#i-pause':'#i-play');
      $('pause').querySelector('span').textContent=t(replay.playing?'pause':'play');
    }else if(won){
      const all=count()===total,allGold=store.games.every((game,i)=>game.best.length===targets[i]);
      art.symbol(document.querySelector('#result canvas'),'badge');
      $('congrats').textContent=t(allGold?'master':all?'complete':'win');
      $('resultText').textContent=t('yourBest',{n:g.best.length})+'  ·  '+count()+' / '+total;
      $('next').querySelector('span').textContent=t(index<total-1?'next':!all?'missing':allGold?'levels':'challenge');
    }else{
      ends.forEach((btn,k)=>{
        const n=r.fruits.filter(i=>s.charCodeAt(0)&r.bits[i]&&TwinPuzzle.fruit(r,s,i)===(k?'b':'a')).length;
        btn.setAttribute('aria-pressed',side===k);
        btn.classList.toggle('empty',!n);
        btn.querySelector('b').textContent=n||'✓';
        btn.setAttribute('aria-label',t(k?'bb':'aa',{n}));
      });
      needSwap=!dead&&!available.length;
      $('swap').classList.toggle('call',needSwap);
      $('undo').disabled=!g.trail&&!backup;
      $('hint').disabled=dead;
      [...ends,$('swap')].forEach(button=>button.disabled=dead);
      $('swap').title=t('swap')+' (X)';
    }
    const detail=[t('board'),t('level',{n:index+1}),t('moves')+' '+$('steps').textContent];
    if(r.stars.length)detail.push(t('intro'+chapter));
    if(!replay&&!won){
      detail.push(...ends.map(btn=>btn.getAttribute('aria-label')),sideName(side),...available);
    }
    canvas.setAttribute('aria-label',detail.join(' · '));
    notice();
    if(sheet.open)fillSheet();
  }

  function resize(){
    const slot=canvas.parentElement,a=(100*r.w+2*art.pad)/(100*r.h+2*art.pad);
    const area=slot.parentElement;
    area.style.setProperty('--boardH',slot.clientWidth/a+'px');
    const width=Math.min(slot.clientWidth,a*slot.clientHeight);
    canvas.style.width=width+'px';canvas.style.height=width/a+'px';
    area.style.setProperty('--boardW',width+'px');
    document.querySelectorAll('canvas[data-art]').forEach(el=>{
      if(el.clientWidth)art.symbol(el,el.dataset.art);
    });
    draw();
  }
  function draw(){
    cancelAnimationFrame(raf);clearTimeout(idle);
    if(!document.hidden)raf=requestAnimationFrame(frame);
  }
  function frame(now){
    if(document.hidden)return;
    let anim;
    if(motion){
      const f=Math.min(1,Math.max(0,(now-motion.at)/motion.duration));
      if(f===1||reduced.matches)motion=null;
      else{
        const eased=f*f*(3-2*f);
        anim={...motion,t:motion.reverse?1-eased:eased};
      }
    }
    for (const x of [bite,bump]) if(x)x.t=Math.max(0,(now-x.at)/x.duration);
    if(bite?.t>=1||reduced.matches)bite=null;
    if(tail){
      tail.t=(now-tail.at)/530;
      if(tail.t>=1||reduced.matches)tail=null;
    }
    if(bump?.t>=1||reduced.matches)bump=null;
    const visible=replay?replay.route[replay.i]:s;
    art.board(canvas,r,visible,{
      anim,side:replay?+g.best[Math.max(0,replay.i-1)]>>2:side,
      won:!visible.charCodeAt(0),dead,hover,hint,tail,changed:!g.trail&&!replay&&changed,guide:guide(),time:reduced.matches?0:now,bite,bump,replay
    });
    if(motion||bite||bump||tail)raf=requestAnimationFrame(frame);
    else if(!reduced.matches&&!sheet.open)idle=setTimeout(draw,guide()!=null||hint!=null?55:96);
  }
  function slide(from,to,m,reverse=false) {
    const now=performance.now(),duration=Math.min(168,Math.max(76,now-lastFlow-8));
    lastFlow=now;motion={from,to,move:m,at:now,duration,reverse};
    bump=null;
    const other=1-(m>>2);
    tail=to.length===from.length&&!reverse?{a:head(from,other),b:head(to,other),side:other,at:now}:null;
    bite=to.length>from.length&&!reverse?{i:head(to,m>>2),side:m>>2,at:now+duration*.4,duration:420}:null;
  }
  function choose(k) {
    if(won||replay||dead)return;
    side=k;bump=tail=null;feedback=null;
    if(hint!=null&&hint>>2!==k)hint=null;
    sync();save();draw();
  }
  function move(m) {
    if(sheet.open||won||replay||dead)return false;
    const next=step(r,s,m);side=m>>2;
    feedback=null;hint=null;
    if(!legal(next)){
      const i=r.near[head(s,side)][m&3];
      bump={at:performance.now(),duration:285,i};
      sync();say(['wall','body','redOnly','blueOnly'][next],{},true,1600);draw();return false;
    }
    backup=null;slide(s,next,m);
    states.push(next);g.trail+=m;update();
    return true;
  }
  function undo(toSafe=false) {
    if(won||replay)return;
    clear();
    if(!g.trail){
      if(!backup)return;
      g.trail=backup.trail;side=backup.side;states=backup.states;backup=null;
      update();return;
    }
    let n=states.length-2;
    if(toSafe)while(n>0&&(dead?solver.distance(states[n])===Infinity:solver.distance(states[n])+n>par))n--;
    const m=+g.trail[n];side=m>>2;
    if(n===states.length-2)slide(states[n],s,m,true);
    else motion=bite=bump=tail=null;
    states.length=n+1;g.trail=g.trail.slice(0,n);
    update();say('undone',{},false,1000);
  }
  function again(){
    stopReplay();clear();
    backup=g.trail&&!won?{trail:g.trail,side,states}:null;
    motion=bite=bump=tail=null;
    states=[r.start];side=0;g.trail='';update();
    if(backup)say('reset',{},false,1600);
  }
  function suggest(){
    if(won||replay||dead)return;
    clear();hint=solver.hint(s,side);choose(hint>>2);
  }
  function next(){
    if(index<total-1)return load(index+1,true);
    let i=store.games.findIndex(game=>!game.best);
    if(i===-1)i=store.games.findIndex((game,k)=>game.best.length!==targets[k]);
    if(i<0)openSheet('book');else load(i,true);
  }

  function playTick(){
    clearTimeout(replay?.timer);
    if(!replay||sheet.open||document.hidden||!replay.playing)return;
    replay.timer=setTimeout(()=>{
      const n=replay.i++;
      slide(replay.route[n],replay.route[n+1],+g.best[n]);
      if(replay.i===g.best.length)replay.playing=false;
      sync();draw();playTick();
    },600);
  }
  function stopReplay(){
    clearTimeout(replay?.timer);replay=null;motion=bite=bump=tail=null;
  }
  $('watch').onclick=()=>{
    replay={route:trace(r,g.best),i:0,playing:true};motion=bite=tail=null;
    sync();resize();playTick();
  };
  $('pause').onclick=()=>{
    if(replay.i===g.best.length)replay.i=0;
    replay.playing=!replay.playing;sync();draw();playTick();
  };
  $('timeline').oninput=()=>{
    replay.i=+$('timeline').value;replay.playing=false;motion=bite=null;sync();draw();playTick();
  };
  $('exit').onclick=()=>{stopReplay();sync();resize()};

  let tab=0;
  function openSheet(kind){
    tab=chapter;gesture=null;
    $('book').hidden=kind!=='book';$('how').hidden=kind!=='how';
    sheet.showModal();sheet.scrollTop=0;fillSheet();resize();playTick();
  }
  function fillSheet(){
    $('sheetTitle').textContent=t($('book').hidden?'help':'levels');
    if($('book').hidden)return;
    $('chapters').replaceChildren();$('previews').replaceChildren();
    for(let j=0;j<total/6;j++){
      const btn=document.createElement('button');
      btn.textContent=['I','II','III','IV','V','VI','VII','VIII'][j];
      btn.setAttribute('aria-label',t('ch'+j));btn.setAttribute('aria-pressed',tab===j);
      btn.onclick=()=>{tab=j;fillSheet();$('chapters').children[j].focus({preventScroll:true})};
      $('chapters').append(btn);
    }
    document.querySelector('.subline h3').textContent=t('ch'+tab);
    document.querySelector('.subline span').textContent=store.games.slice(tab*6,tab*6+6).filter(x=>x.best).length+' / 6';
    for(let j=tab*6;j<tab*6+6;j++){
      const btn=document.createElement('button'), rm=rooms[j],entry=store.games[j],score=entry.best.length;
      const gold=score===targets[j], active=entry.trail&&entry.trail!==entry.best&&!score;
      btn.className='preview';btn.setAttribute('aria-current',index===j);
      btn.innerHTML='<div class="thumb"><canvas></canvas></div><span class="caption"><b>'+(j+1)+'</b>'+
        (gold?'<canvas data-art="gold"></canvas>':score?'<svg><use href="#i-check"/></svg>':active?' ···':'')+
        (score?score+'/'+targets[j]:'')+'</span>';
      btn.setAttribute('aria-label',t('level',{n:j+1})+(score?' · '+t('yourBest',{n:score}):''));
      btn.onclick=()=>{sheet.close();if(j!==index||won)load(j,true)};
      $('previews').append(btn);
      const pic=btn.querySelector('canvas'),rect=pic.parentElement.getBoundingClientRect();
      const ratio=(rm.w+.44)/(rm.h+.44),w=Math.min(rect.width,rect.height*ratio);
      pic.style.width=w+'px';pic.style.height=w/ratio+'px';
      art.board(pic,rm,rm.start,{mini:true});
      if(gold)art.symbol(btn.querySelector('[data-art]'),'gold');
    }
    const nums=document.querySelectorAll('.totals b');
    nums[0].textContent=count()+'/'+total;
    nums[1].textContent=store.games.filter((game,j)=>game.best.length===targets[j]).length+'/'+total;
    $('note').textContent=window.BooplandFeed?.saveNote??t(saveOK?'saved':'noSave');
  }
  $('help').onclick=()=>openSheet('how');
  $('levels').onclick=()=>openSheet('book');
  $('close').onclick=$('ok').onclick=()=>sheet.close();
  sheet.addEventListener('close',()=>{resize();playTick()});
  sheet.addEventListener('click',e=>{
    if(e.target!==sheet)return;
    const b=sheet.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)sheet.close();
  });

  function locationOf(e){
    const rect=canvas.getBoundingClientRect();
    const x=((e.clientX-rect.left)/rect.width*(100*r.w+2*art.pad)-art.pad)/100;
    const y=((e.clientY-rect.top)/rect.height*(100*r.h+2*art.pad)-art.pad)/100;
    const i=x<0||x>=r.w||y<0||y>=r.h?-1:Math.floor(x)+Math.floor(y)*r.w;
    return {x,y,i};
  }
  function tap(i){
    if(i<0||dead||won||replay)return;
    for(const k of [0,1])if(head(s,k)===i)return choose(k);
    // A shared neighbour belongs to the selected head unless only the other can eat it.
    let bad;
    for(const k of [side,1-side]){
      const dir=r.near[head(s,k)].indexOf(i);
      if(dir<0)continue;
      const m=4*k+dir;
      if(legal(step(r,s,m)))return move(m);
      bad??=m;
    }
    if(bad!=null)return move(bad);
    say('tap',{},false,1700);
  }
  const direction=(x,y)=>Math.abs(x)>Math.abs(y)?x<0?1:3:y<0?0:2;
  canvas.onpointerdown=e=>{
    if(gesture||e.button!==0||!e.isPrimary||won||dead||replay)return;
    canvas.setPointerCapture(e.pointerId);
    const pt=locationOf(e);
    const k=[0,1].find(k=>pt.i===head(s,k));
    gesture={...pt,id:e.pointerId,k:k??side,draw:k!==undefined,moved:false};
    if(k!==undefined)choose(k);
  };
  canvas.onpointermove=e=>{
    if(!gesture){
      if(e.pointerType==='mouse'&&!sheet.open){const i=locationOf(e).i;if(hover!==i){hover=i;draw()}}
      return;
    }
    if(gesture.id===e.pointerId&&gesture.draw)dragTo(gesture,locationOf(e));
  };
  function dragTo(a,b){
    if(dead||won||replay||sheet.open)return;
    // Return to the head to correct a blocked move without lifting the finger.
    if(a.blocked){
      if(b.i===head(s,a.k)){a.blocked=false;a.x=b.x;a.y=b.y}
      return;
    }
    for(let n=0;n<8;n++){
      const dx=b.x-a.x,dy=b.y-a.y;
      if(Math.max(Math.abs(dx),Math.abs(dy))<.66)break;
      const d=direction(dx,dy);
      a.moved=true;
      if(!move(a.k*4+d)||dead||won){a.blocked=true;break}
      a.x+=[0,-1,0,1][d];a.y+=[-1,0,1,0][d];
    }
  }
  canvas.onpointerup=e=>{
    const a=gesture;if(!a||a.id!==e.pointerId)return;
    gesture=null;
    const b=locationOf(e);
    if(a.draw)dragTo(a,b);
    if(a.moved)return;
    const dx=b.x-a.x,dy=b.y-a.y;
    if(Math.max(Math.abs(dx),Math.abs(dy))>.32)move(4*a.k+direction(dx,dy));
    else tap(a.i);
  };
  canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(gesture?.id===e.pointerId)gesture=null};
  canvas.onpointerleave=()=>{hover=-1;draw()};
  canvas.oncontextmenu=e=>e.preventDefault();
  ends.forEach((el,k)=>el.onclick=()=>choose(k));
  $('swap').onclick=()=>choose(1-side);
  $('undo').onclick=()=>undo();
  $('recover').onclick=()=>undo(true);
  $('again').onclick=$('retry').onclick=again;
  $('hint').onclick=suggest;
  $('next').onclick=next;
  const shortcuts={arrowup:0,arrowleft:1,arrowdown:2,arrowright:3,w:0,a:1,s:2,d:3};
  let lastKey=0;
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||sheet.open||e.isComposing||e.defaultPrevented)return;
    const key=e.key.toLowerCase();
    if(replay){if(key==='escape')$('exit').click();return}
    if(key===' '&&e.target.closest('button,a'))return;
    if(Object.hasOwn(shortcuts,key)){
      e.preventDefault();
      if(won||e.repeat&&performance.now()-lastKey<135)return;
      lastKey=performance.now();
      move(4*side+shortcuts[key]);return;
    }
    if(e.repeat)return;
    if(key==='r')again();
    else if(key==='z'||key==='backspace')undo();
    else if(key==='h')suggest();
    else if(key==='x'||key===' ')choose(1-side);
    else if(key==='?'||key==='f1')openSheet('how');
    else if(key==='enter'&&won&&!e.target.closest('button,a'))next();
    else return;
    e.preventDefault();
  });
  window.addEventListener('pagehide',save);
  window.addEventListener('blur',()=>{gesture=null});
  window.addEventListener('boopland:languagechange',()=>{sync();resize()});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){gesture=null;save();cancelAnimationFrame(raf);clearTimeout(idle)}
    else {motion=bite=bump=tail=null;resize()}
    playTick();
  });
  window.addEventListener('resize',()=>{if(sheet.open)fillSheet();resize()});
  reduced.addEventListener?.('change',draw);
  load(window.BooplandFeed?.pick(total)??initial);
  new ResizeObserver(resize).observe(canvas.parentElement);
  new ResizeObserver(resize).observe($('controls').parentElement);
})();
