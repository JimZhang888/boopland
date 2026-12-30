(()=>{
  'use strict';
  const G=WardGame, $=id=>document.getElementById(id);
  const t=(k,v)=>BooplandI18n.t('frost-thunder-wards.'+k,v);
  const feed=window.BooplandFeed, key='boopland:frost-thunder-wards:1';
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let s,stars=G.levels.map(()=>0),sound=true,speed=1,paused=false;
  let sel=-1,armed=-1,dialog='',target=0,lastFocus=null;
  let toastTimer,renderKey,anim=0,clock=0,prev=0,lastSave=0;
  const art=WardArt.scene($('game'),t);
  function valid(r) {
    const m=G.levels[r?.id];
    return m && m.waves[r.wave] && Number.isInteger(r.life) && Number.isInteger(r.coin) &&
      ['won','lost','plan','run'].includes(r.mode) && Array.isArray(r.towers) && r.towers.length===m.pads.length &&
      r.towers.every(a=>!a || G.wards[a.kind] && a.lv>=0 && a.lv<=2) &&
      Array.isArray(r.foes) && r.foes.every(e=>e && m.paths[e.lane] && G.monsters[e.type] && Number.isFinite(e.d)) &&
      Number.isFinite(r.time) && Number.isInteger(r.spawn);
  }
  const validStars=a=>Array.isArray(a)&&a.length===stars.length&&a.every(v=>Number.isInteger(v)&&v>=0&&v<=3);
  let disk=null,previous=null;
  try {
    disk=(feed?.storage??window.BooplandStorage??localStorage).getItem(key);
    const data=JSON.parse(disk);
    if(data && typeof data==='object') {
      if(Array.isArray(data.stars))stars=stars.map((v,i)=>[1,2,3].includes(data.stars[i])?data.stars[i]:v);
      sound=data.sound!==false;speed=[1,2,3].includes(data.speed)?data.speed:1;
      if(valid(data.s))s=data.s;
    }
  } catch { /* A damaged or inaccessible save starts a fresh game. */ }
  if(!s) s=G.create(feed?.pick(G.levels.length)??0);
  s.towers.forEach((t,n)=>{
    if(t?.seal&&!G.sites(s,n).some(p=>p.x===t.seal.x&&p.y===t.seal.y))delete t.seal;
  });
  paused=s.mode==='run';
  // A background tab may still hold yesterday's board. Only publish progress
  // that changed here. A newer run wins over automatic ticks and page exits.
  function save(intent='auto'){
    try {
      const store=feed?.storage??window.BooplandStorage??localStorage;
      const state=JSON.stringify(s);
      if(previous && state===previous.state && sound===previous.sound && speed===previous.speed)return;
      const current=store.getItem(key);
      let latest;
      try {latest=JSON.parse(current)}catch {}
      const other=latest&&validStars(latest.stars)&&valid(latest.s);
      const stale=current!==disk;
      if(stale && intent==='auto' && (!other||JSON.stringify(latest.s)!==previous?.state))return;
      if(other){
        stars=stars.map((v,i)=>Math.max(v,latest.stars[i]));
        if(intent!=='sound')sound=latest.sound!==false;
        if(intent!=='speed' && [1,2,3].includes(latest.speed))speed=latest.speed;
      }
      const setting=intent==='sound'||intent==='speed';
      const board=other && setting && (stale || state===previous?.state)?latest.s:s;
      const data=JSON.stringify({s:board,stars,sound,speed});
      if(data!==current)store.setItem(key,data);
      // Editing a preference on a stale tab never takes over another board.
      if(board===s||JSON.stringify(board)===state)disk=data;
      previous={state,sound,speed};
    } catch { /* This tab remains playable without storage. */ }
  }
  const map=()=>G.levels[s.id], wave=()=>map().waves[s.wave];
  const count=()=>t('wave',{n:s.wave+1,m:map().waves.length});
  const over=()=>s.mode==='lost'||s.mode==='won';
  let audio,lastFx=0;
  function initSound() {
    if(!sound) return;
    try {
      if(!audio) audio=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch {}
  }
  function fx(name) {
    if(!sound||document.hidden||!audio||audio.state!=='running')return;
    const now=audio.currentTime;
    if(name==='kill' && now-lastFx<.09)return;
    lastFx=now;
    const [a,b,d,v]=({break:[1280,235,.19,.04],kill:[450,670,.058,.021],
      leak:[170,68,.24,.08],build:[390,720,.105,.045],go:[260,110,.15,.065],
      won:[410,1010,.4,.06],lost:[200,68,.46,.07],pulse:[211,781,.33,.055]})[name]||[];
    if(!a)return;
    const w=audio.createOscillator(),g=audio.createGain();
    w.type='triangle';w.frequency.setValueAtTime(a,now);w.frequency.exponentialRampToValueAtTime(b,now+d);
    g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(v,now+.008);g.gain.exponentialRampToValueAtTime(.0001,now+d);
    w.connect(g).connect(audio.destination);w.start();w.stop(now+d+.01);
  }
  document.addEventListener('pointerdown',initSound,{passive:true});
  const node=(tag,text,cls)=>{
    const d=document.createElement(tag);
    if(text!=null)d.textContent=text;
    if(cls)d.className=cls;
    return d;
  };
  function icon(name){
    const d=node('canvas');d.setAttribute('aria-hidden','true');WardArt.icon(d,name);return d;
  }
  function button(label,fn,cls) {
    const d=node('button',label,cls);d.onclick=fn;return d;
  }
  function label(el,name) {el.title=name;el.setAttribute('aria-label',name)}
  function toast(str='') {
    clearTimeout(toastTimer);$('toast').hidden=!str;$('toast').textContent=str;
    if(str)toastTimer=setTimeout(()=>{$('toast').hidden=true},2100);
  }
  const resetSelection=()=>{sel=armed=-1};
  function setStage(id) {
    s=G.create(id);paused=false;clock=0;art.clear();resetSelection();toast();hide();save("play");
  }
  function transact(op,n,k) {
    if(!G.action(s,op,n,k)) {toast(t(op==='go'?'need':'poor'));return}
    toast();
    if(['buy','swap','up'].includes(op)){
      const [x,y]=map().pads[op==='swap'?k:n];
      art.emit('build',{x,y});fx('build');
    }
    if(!['focus','up','seal'].includes(op))resetSelection();
    if(op==='go'||op==='pulse')fx(op);
    save("play");refresh();
  }
  function site(n) {
    if(dialog||over())return;
    if(n===sel)resetSelection();
    else if(s.towers[sel])return transact('swap',sel,n);
    else if(armed>=0 && !s.towers[n])return transact('buy',n,armed);
    else {sel=n;armed=-1}
    toast();refresh();
  }
  function pick(k){
    if(k===3&&s.id<2 || dialog||over())return;
    if(sel>=0&&!s.towers[sel])return transact('buy',sel,k);
    sel=-1;armed=armed===k?-1:k;
    toast();refresh();
  }
  function go(){
    if(dialog||over())return;
    if(s.mode==='plan')transact('go');
    else {paused=!paused;save("play");refresh()}
  }
  function advice(){
    const a=s.towers[sel];
    if(a) return [t('k'+a.kind)+' · '+t('lv',{n:a.lv+1})+'   ⚔ '+G.wards[a.kind].power[a.lv]+'   ◎ '+G.range(a),a.seal?t('ambush'):t('prime')];
    if(armed>=0)return [t('k'+armed)+' · '+t('place'),t('d'+armed)];
    if(sel>=0)return [t('choose'),t('chain')];
    const tip=t('h'+s.id);
    if(paused)return [t('paused'),tip];
    if(!s.id&&!s.wave&&s.mode==='plan')return [t('chain'),s.towers[0]?.kind===0&&s.towers[1]?.kind===1&&!s.towers[2]?t('first'):t('ready')];
    if(s.mode==='run')return [t('kills')+' '+s.kills+'   ·   '+t('combos')+' '+s.combos,tip];
    return [t('chain'),tip];
  }
  function tools(){
    const d=$('tools'),a=s.towers[sel];
    const focus=Array.from(d.children).indexOf(document.activeElement);
    d.replaceChildren();
    if(a) {
      const ops=[['up','↑',a.lv<2?G.price(a):t('max')],['focus','◎',t('a'+a.focus)],['sell','↩','+'+G.worth(a)],['cancel','×','']];
      for(const [op,mark,detail] of ops){
        const b=button(null,()=>{if(op==='cancel'){resetSelection();refresh()}else transact(op,sel)});
        const sm=node('small',detail);
        if(op==='up' && a.lv<2||op==='sell') sm.prepend(icon('coin'));
        if(op==='up' && s.coin<G.price(a)) b.className='poor';
        b.disabled=op==='up'&&a.lv===2;
        b.dataset.op=op;
        b.append(node('b',mark),node('span',t(op==='focus'?'aim':op)),sm);
        d.append(b);
      }
    } else {
      G.wards.forEach(({cost},k)=>{
        const b=button(null,()=>pick(k),cost>s.coin?'poor':'');
        b.dataset.kind=k;
        b.style.setProperty('--dye',['#22618a','#267671','#9b4a1d','#4d7035'][k]);
        b.style.setProperty('--tint',['#d8edf4','#d8efe7','#f9e2ba','#e2edcd'][k]);
        b.setAttribute('aria-pressed',armed===k);
        const sm=node('small',cost);sm.prepend(icon('coin'));
        b.append(icon(k),node('span',t('k'+k)),sm);
        if(k===3 && s.id<2) {b.disabled=true;sm.textContent='◇ 03'}
        b.title=t('d'+k);d.append(b);
      });
    }
    if(focus>=0)d.children[focus].focus({preventScroll:true});
  }
  function updateCounts(){
    const counts={};
    for(const {type} of wave().list)counts[type]=(counts[type]||0)+1;
    $('incoming').classList.toggle('crowded',Object.keys(counts).length>4);
    $('incoming').replaceChildren();
    for(const [k,v] of Object.entries(counts)){
      const item=node('div');item.append(icon(k),String(v));item.setAttribute('aria-label',t(k)+' × '+v);
      $('incoming').append(item);
    }
  }
  function refresh(force=true) {
    const val=[s.wave,s.mode,s.life,s.coin,Math.ceil(s.pulse),s.combos,s.used,s.towers[sel]?.seal?.x].join();
    if(!force && renderKey===val)return;
    renderKey=val;dirty=true;wake();
    const run=s.mode==='run';
    $('cash').lastElementChild.textContent=s.coin;$('hp').lastElementChild.textContent=s.life;
    $('hint').replaceChildren(...advice().map((v,i)=>node(i?'span':'strong',v)));
    $('wave').firstElementChild.textContent=count();
    $('wave').style.setProperty('--cleared',run?(100*(s.spawn-s.foes.length)/wave().list.length)+'%':'0%');
    $('pulse').disabled=!run||s.used||paused;
    $('pulse').classList.toggle('active',s.pulse>0);
    $('pulse').textContent=s.pulse>0?'✦ '+Math.ceil(s.pulse)+' s':s.used?t('used'):'✦ '+t('pulse');
    $('pulse').title=t('pulseHelp');
    $('pulse').hidden=!s.id;
    $('fast').textContent=speed+'×';
    $('go').classList.toggle('pause',run&&!paused);
    $('go').textContent=run&&!paused?'Ⅱ '+t('stop'):'▶ '+t(run?'resume':'start');
    $('go').disabled=over();
    if(!force) {
      $('tools').querySelectorAll('[data-kind]').forEach(b=>b.classList.toggle('poor',s.coin<G.wards[b.dataset.kind].cost));
      $('tools').querySelector('[data-op="up"]')?.classList.toggle('poor',s.coin<G.price(s.towers[sel]));
      return;
    }
    $('stage').replaceChildren(node('em',String(s.id+1).padStart(2,'0')),node('span',t('s'+s.id)));
    label($('stage'),t('stages')+' · '+t('s'+s.id));
    $('sound').classList.toggle('muted',!sound);
    label($('sound'),t(sound?'soundOff':'soundOn'));
    tools();updateCounts();
    const places=$('spots');
    while(places.children.length>s.towers.length)places.lastElementChild.remove();
    map().pads.forEach(([x,y],n)=>{
      const b=places.children[n]||button(null,()=>site(n));
      b.dataset.site=n;b.style.left=x/7.2+'%';b.style.top=y/6.4+'%';
      const a=s.towers[n];
      label(b,t('spot',{n:n+1})+' · '+(a?t('k'+a.kind)+' '+t('lv',{n:a.lv+1}):t('choose')));
      b.setAttribute('aria-pressed',n===sel);
      if(!b.parentNode)places.append(b);
    });
  }
  function hide(){
    dialog='';$('shade').hidden=true;document.querySelector('main').inert=false;
    lastFocus?.focus({preventScroll:true});lastFocus=null;
    refresh();
  }
  function open(name){
    if(!dialog)lastFocus=document.activeElement;
    dialog=name;toast();
    document.querySelector('main').inert=true;
    $('shade').hidden=false;
    const body=$('info'),foot=$('tail'),result=name==='won'||name==='lost';
    const isEnd=name==='won'&&stars.every(Boolean);
    $('heading').textContent=t(isEnd?'all':name);$('close').hidden=result;
    body.replaceChildren();foot.replaceChildren();body.scrollTop=0;
    const line=str=>body.append(node('p',str));
    const stat=(key,value)=>{
      const d=node('div',null,'stat');d.append(node('span',t(key)),node('b',value));body.append(d);
    };
    function detail(k,title,text) {
      const row=node('div',null,'detail'),label=node('span',text);
      label.prepend(node('strong',title));row.append(icon(k),label);body.append(row);
    }
    const add=(key,fn,hot=false)=>foot.append(button(t(key),fn,hot?'primary':''));
    if(name==='stages'){
      stat('stages','★ '+stars.reduce((a,b)=>a+b,0)+' / '+stars.length*3);
      G.levels.forEach((m,n)=>{
        const btn=button(null,()=>{
          if(n===s.id&&!over())hide();
          else if(!over()&&(s.mode==='run'||s.wave||s.towers.some(Boolean))) {target=n;open('confirm')}
          else setStage(n);
        },'chapter'+(n===s.id?' current':''));
        btn.disabled=n!==0 && !stars[n-1]&&!stars[n]&&n!==s.id;
        btn.append(String(n+1).padStart(2,'0'),node('span',t('s'+n)),node('b',btn.disabled?'—':'★'.repeat(stars[n])+'☆'.repeat(3-stars[n])));
        body.append(btn);
      });
      if(feed)line(feed.saveNote);
    }
    if(name==='confirm'){
      $('heading').textContent=t('s'+target);
      line(t('confirm'));add('cancel',hide);add(target===s.id?'retry':'start',()=>setStage(target),true);
    }
    if(name==='guide'){
      line(t('goal'));line(t('edit'));line(t('sealRule'));
      G.wards.forEach((a,k)=>detail(k,t('k'+k)+(k===3?' · 03+':''),t('d'+k)));
      line(t('reach'));line(t('h2'));line(t('resist'));
      line(t('pulse')+' · 02+   '+t('pulseHelp'));
      line(t('keys'));if(feed)line(feed.saveNote);
    }
    if(name==='foes'){
      line(count()+' · '+t('h'+s.id));
      for(const k of new Set(wave().list.map(e=>e.type))){
        const [hp,v,dmg,abs]=G.monsters[k];
        const text='♥ '+Math.round(hp*wave().hp)+'   ➜ '+v+'   '+t('hp')+' −'+dmg+
          (abs>=0?' · '+t('absorb')+' '+t('k'+abs):k==='b'?' · '+t('boss'):'');
        detail(k,t(k)+' × '+wave().list.filter(e=>e.type===k).length,text);
      }
      line(t('resist'));
    }
    if(result){
      const score=G.stars(s);
      if(score)body.append(node('div','★'.repeat(score)+'☆'.repeat(3-score),'medals'));
      else line(t('retryTip'));
      stat('s'+s.id,count());stat('hp',s.life+' / '+G.life);
      for(const k of ['kills','freezes','combos']) stat(k,s[k]);
      if(feed)line(feed.saveNote);
      add('stages',()=>open('stages'));
      add('retry',()=>setStage(s.id),!score);
      if(score&&s.id+1<stars.length)add('next',()=>setStage(s.id+1),true);
    }
    if(result)foot.querySelector('.primary')?.focus({preventScroll:true});
    else $('close').focus({preventScroll:true});
  }
  function close(){
    if(over())open(s.mode);
    else hide();
  }
  $('close').onclick=close;
  $('shade').onclick=e=>{if(e.target===$('shade'))close()};
  $('levels').onclick=$('stage').onclick=()=>open('stages');
  $('reset').onclick=()=>{target=s.id;open('confirm')};
  $('wave').onclick=()=>open('foes');
  $('help').onclick=()=>open('guide');
  $('sound').onclick=()=>{sound=!sound;if(sound){initSound();fx('build')}save('sound');refresh()};
  $('go').onclick=go;
  $('pulse').onclick=()=>transact('pulse');
  $('fast').onclick=()=>{speed=speed%3+1;save("speed");refresh()};
  $('spots').onclick=e=>{
    if(e.target!==$('spots'))return;
    if(s.towers[sel]&&!over()){
      const b=$('spots').getBoundingClientRect();
      const p={x:(e.clientX-b.left)*720/b.width,y:(e.clientY-b.top)*640/b.height};
      if(G.sites(s,sel).some(q=>Math.hypot(q.x-p.x,q.y-p.y)<=44))return transact('seal',sel,p);
    }
    resetSelection();refresh();
  };
  window.addEventListener('keydown',e=>{
    if(e.key===' '&&e.target.closest?.('a,button'))return;
    if(e.repeat||e.metaKey||e.altKey||e.ctrlKey)return;
    if(e.key==='Escape'){if(dialog)close();else{resetSelection();refresh()}return}
    if(dialog)return;
    initSound();
    if(e.key===' '){e.preventDefault();go()}
    if(e.code==='KeyM'&&s.towers[sel]&&!over())transact('seal',sel);
    if(/^[1-4]$/.test(e.key))pick(Number(e.key)-1);
  });
  window.addEventListener('boopland:languagechange',()=>{toast();refresh();if(dialog)open(dialog)});
  function leave(){if(s.mode==='run')paused=true;save();prev=0;refresh()}
  window.addEventListener('blur',leave);
  window.addEventListener('pagehide',leave);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)leave();else wake()});
  window.addEventListener('pageshow',wake);
  function emit(op,...args){
    art.emit(op,...args);
    if(['kill','break','leak'].includes(op))fx(op);
  }
  let lastPaint=0,dirty=true,scheduled=0,particles=false;
  function wake(){
    if(!scheduled&&!document.hidden)scheduled=requestAnimationFrame(frame);
  }
  function redraw(){dirty=true;wake()}
  new ResizeObserver(redraw).observe($('map'));
  motion.addEventListener?.('change',redraw);
  function frame(now) {
    scheduled=0;
    if(document.hidden)return;
    const elapsed=prev?Math.min(.1,(now-prev)/1000):0;prev=now;
    const running=!paused&&!dialog&&!document.hidden;
    if(running&&s.mode==='run') {
      clock+=elapsed*speed;
      while(clock>=G.dt&&s.mode==='run'){G.step(s,emit);clock-=G.dt}
      if(s.mode!=='run') {
        clock=0;resetSelection();
        if(over()){
          stars[s.id]=Math.max(stars[s.id],G.stars(s));fx(s.mode);open(s.mode);
        }else toast(t('done',{n:s.wave}));
        save();refresh();
      } else {
        refresh(false);
        if(now-lastSave>1600){save();lastSave=now}
      }
    }
    if(running&&!motion.matches)anim+=elapsed;
    if(dirty || (running && (s.mode==='run' || ((particles||!motion.matches) && now-lastPaint>=40)))) {
      const delta=lastPaint?Math.min(.1,(now-lastPaint)/1000):0;
      particles=art.draw(s,sel,armed,anim,paused||dialog?0:delta*(speed===3?1.55:1),motion.matches);
      lastPaint=now;dirty=false;
    }
    if(!dialog&&!paused&&(s.mode==='run'||particles||!motion.matches))wake();
    else prev=0;
  }
  WardArt.icon($('cash').firstElementChild,'coin');WardArt.icon($('hp').firstElementChild,'heart');
  save('init');refresh();if(over())open(s.mode);
  window.addEventListener('storage',event=>{
    if(feed || event.key!==key)return;
    try {
      const data=JSON.parse(event.newValue);
      if(!validStars(data.stars)||!valid(data.s))return;
      stars=stars.map((v,i)=>Math.max(v,data.stars[i]));
      sound=data.sound!==false;
      if([1,2,3].includes(data.speed))speed=data.speed;
      if(previous){previous.sound=sound;previous.speed=speed}
      refresh();
    }catch {}
  });
  wake();
})();