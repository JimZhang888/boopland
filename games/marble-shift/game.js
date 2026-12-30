(() => {
  'use strict';
  // If a dependency failed, keep the shared loader's retry screen in control.
  if (!window.MarbleArt || !window.MarbleRace || !window.BooplandI18n) return;
  const A=MarbleArt, E=MarbleRace, I=BooplandI18n;
  const $=id=>document.getElementById(id), tr=(key,params)=>I.t('marble.'+key,params);
  const main=document.querySelector('main'), stage=$('stage'), map=$('map');
  const ctx=stage.getContext('2d'), chart=map.getContext('2d');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const fmt=n=>n.toFixed(2), number=i=>String(i+1).padStart(2,'0');
  function set(el,value) { if(el.textContent!==value) el.textContent=value; }
  document.body.style.setProperty('--grain','url('+A.paper(218,.54).toDataURL()+')');
  for(const id of ['heavy','light']) {
    const mini=$(id).querySelector('canvas').getContext('2d');
    A.use(mini);
    A.shadow(107,114,69,10);
    if(id==='heavy') A.marble(115,64,51,true,0,.6,-.1,'rush');
    else {
      A.marble(115,64,51,false,0,-.3,.04,'happy');
      A.path('M45 99 Q70 90 91 100 T133 101 T176 97 M75 111 L102 111 M136 114 L149 114',null,'#6ca8ab',4);
    }
  }
  const unsaved=new Set();
  const storageKey='boopland.marble-shift.1.';
  function store(key,value) {
    try{
      const s=window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
      if (value===null) s.removeItem(storageKey+key);
      else s.setItem(storageKey+key,JSON.stringify(value));
      unsaved.delete(key);
    }catch {unsaved.add(key);}
  }
  function load(key){
    try{return JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(storageKey+key));}
    catch {unsaved.add(key);return null;}
  }
  function readTrace(t,data,done) {
    if (!data || data.v!==1 || data.index!==t.index) return null;
    const runner=E.replay(t,data.moves,data.ticks,data.depths);
    return runner && runner.finished===done ? {car:runner,trace:data.moves,depths:data.depths||[]}:null;
  }
  const tracks=E.tracks.map(t=>{
    const ai=E.run(t,E.pilot);
    const par=E.run(t,(map,car)=>E.pilot(map,car,12));
    t.aiTime=ai.car.time; t.aiTrace=ai.trace;
    t.gold=Math.ceil((par.car.time+Math.max(.38,1.17-t.index*.075))*10)/10;
    t.best=readTrace(t,load('best.'+t.index),true);
    return t;
  });
  let t,r,ai,ghost,oldBest,advanceGhost,moves,mode,panel,won,newBest,splits;
  let depths, trim=-1, startY=0;
  let keyboard=false, finger=null, accumulator=0,last=0, clock=0, finishClock=0;
  let fx, width,height,mw,mh,needPaint=true,frameHandle=0,lastSave=0;
  const stars=(course,n)=>n===undefined?0:1+(n<course.aiTime)+(n<=course.gold);
  const badges=n=>'★'.repeat(n)+'☆'.repeat(3-n);
  function pack(){return {v:1,index:t.index,moves,ticks:r.tick,...(depths.length?{depths}:{})};}
  function persist() {
    // The track picker may have been opened in a second tab since this race began.
    if(!r.finished && r.tick>0) {
      store('track',t.index);
      store('race',pack());
    }
    else store('race',null);
  }
  function release(){keyboard=false;finger=null;trim=-1;}
  function init(index,saved) {
    t=tracks[index];
    oldBest=t.best;
    r=saved?.car || E.create();
    moves=saved?.trace || [];
    depths=saved?.depths || [];
    ai=E.create(); ghost=oldBest?E.create():null;
    advanceGhost=oldBest?E.playback(oldBest.trace,oldBest.depths):null;
    splits=reference(oldBest?.trace || t.aiTrace,oldBest?.depths);
    for(let i=0;i<r.tick;i++) advanceRivals();
    mode=saved?'paused':'ready';
    fx={pop:0,kick:0,dust:[],ring:0,message:null,timer:0};
    clock=0;last=0;lastSave=r.tick;newBest=false;accumulator=0;
    store('track',index);
    if(!saved) store('race',null);
    release();
    show(saved?'paused':null);
  }
  // First passing time at each unit, including any delay at a missed gate.
  // This keeps the live split accurate through boosts and slow water.
  function reference(sequence,depths) {
    const table=new Float64Array(t.length+1), car=E.create();
    const advance=E.playback(sequence,depths);
    let next=1;
    while(!car.finished) {
      const before=car.x, start=car.time;
      advance(t,car);
      while (next<=car.x) {
        table[next]=start+(car.time-start)*(next-before)/(car.x-before);
        next++;
      }
    }
    return table;
  }
  function advanceRivals(){
    if(!ai.finished) E.step(t,ai,E.pilot(t,ai));
    if(ghost && !ghost.finished) advanceGhost(t,ghost);
  }
  function openMenu() {
    if (mode==='running') pause();
    else if(mode==='ready') show('help');
    else if(mode==='paused') resume();
  }
  function pause() {
    release();
    if(mode!=='running') return;
    mode='paused';persist();show('paused');
  }
  function resume() {
    if(mode!=='paused' && mode!=='ready') return;
    mode='running';last=0;
    show(null);
    if(document.activeElement instanceof HTMLElement) document.activeElement.blur();
  }
  function restart() {init(t.index);resume();}
  function select(){
    if (mode==='finish') return;
    if (mode==='running') pause();
    show('tracks');
  }
  function close() {
    if (panel==='tracks') show(mode==='paused'?'paused':mode==='result'?'result':null);
    else if(panel==='paused') resume();
    else if(panel==='help') show(null);
  }
  function show(which) {
    const was=panel;
    panel=which;
    if(!which && $('shade').contains(document.activeElement)) document.activeElement.blur();
    $('shade').hidden=!which;
    main.classList.toggle('running',mode!=='ready');
    $('play').inert=!!panel;
    $('list').hidden=which!=='tracks';
    $('actions').hidden=which==='tracks';
    $('result').hidden=which!=='result';
    $('manual').hidden=which!=='help'&&which!=='paused';
    $('close').hidden=which==='result';
    $('again').hidden=which==='help';
    $('menu').disabled=mode==='finish'||mode==='result';
    $('choose').disabled=mode==='finish';
    updateLabels();
    if (which && was!==which) {
      $('sheet').scrollTop=0;
      const target=which==='tracks'?$('list').querySelector('.picked'):$('go');
      target.focus({preventScroll:true});
      if(which==='tracks' && target.offsetTop+target.offsetHeight>$('sheet').clientHeight) target.scrollIntoView({block:'nearest'});
    }
    redraw();
  }
  function updateLabels(){
    const ready=mode==='ready', action=ready?'help':mode==='paused'?'resume':'pause';
    $('question').style.display=ready?'':'none';
    $('pause').style.display=ready?'none':'';
    $('menu').title=tr(action);
    $('menu').setAttribute('aria-label',tr(action));
    set($('name'),tr('t'+t.index));set($('number'),number(t.index));
    set($('note'),window.BooplandFeed?.saveNote || (unsaved.size?tr('memory'):''));
    if(panel) {
      set($('heading'),tr(panel==='result'?(won?'won':'lost'):panel));
      if(panel==='tracks'){
        const list=$('list');
        const active=list.contains(document.activeElement)?[...list.children].indexOf(document.activeElement):-1;
        list.replaceChildren();
        for(const course of tracks) {
          const btn=document.createElement('button');
          const id=course.index;
          if(id===t.index) btn.className='picked';
          for(const [tag,val] of [['b',number(id)],['small',tr('t'+id)],['i',badges(stars(course,course.best?.car.time))]]) {
            const child=document.createElement(tag);
            set(child,val);btn.append(child);
          }
          btn.addEventListener('click',()=>{
            if (id===t.index && mode==='paused') show('paused');
            else init(id);
          });
          list.append(btn);
        }
        if(active>=0) list.children[active].focus({preventScroll:true});
      } else if(panel==='result') {
        set($('stars'),badges(stars(t,r.time)));
        set($('reason'),won?(newBest?tr('record'):tr('t'+t.index)):tr('aim',{gap:fmt(Math.max(.01,r.time-t.aiTime))}));
        set($('yourTime'),fmt(r.time));set($('cpuTime'),fmt(t.aiTime));
        set($('pbTime'),fmt(t.best.car.time));set($('goldTime'),fmt(t.gold));
        set($('go'),tr(won?(t.index===tracks.length-1?'tracks':'next'):'retry'));
        set($('again'),tr(won?'retry':'tracks'));
      } else {
        set($('go'),tr(panel==='paused'?'resume':'start'));
        set($('again'),tr('retry'));
      }
    }
    refresh();
  }
  function refresh() {
    const key=mode==='ready'?'ready':E.hint(t,r), glyph=({dive:'↘',gate:'➜',roll:'↘',climb:'↗',float:'↗',bonk:'↻',finish:'»'})[key];
    set($('mark'),glyph || '');
    const aiming=mode==='running'&&r.trim>=0;
    set($('tip'),aiming?tr('depth',{n:r.trim}):r.wet&&r.iron&&key==='float'?tr('trim'):tr(key));
    $('mark').hidden=!glyph;
    set($('feedback'),fx.timer>0?tr(fx.message):'');
    const started=mode!=='ready';
    $('heavy').classList.toggle('active',started&&r.iron);
    $('light').classList.toggle('active',started&&!r.iron);
    set($('time'),fmt(r.time));
    let split=tr('gold')+' '+fmt(t.gold);
    if(started) {
      const i=Math.floor(r.x);
      const expected=splits[i]+(r.x-i)*((splits[i+1]??splits[i])-splits[i]);
      const margin=r.time-expected;
      const sign=margin<-.005?'−':margin>.005?'+':'±';
      split=(ghost?tr('best'):tr('cpu'))+' '+ sign + fmt(Math.abs(margin));
      $('split').style.color=margin>0?'#aa5136':'#35654f';
    } else {
      split=oldBest?tr('best')+' '+fmt(oldBest.car.time):'★ '+fmt(t.gold);
      $('split').style.color='';
    }
    set($('split'),split);
  }
  function complete() {
    release(); won=r.time<t.aiTime;
    mode='finish';finishClock=clock;
    // Read through once more, so a slower race in another tab cannot
    // overwrite a faster completed trace from that tab.
    const latest=readTrace(t,load('best.'+t.index),true);
    if(latest && (!t.best || latest.car.time<t.best.car.time)) t.best=latest;
    newBest=!t.best||r.time<t.best.car.time;
    if(newBest) {
      t.best={car:{...r},trace:moves.slice(),depths:depths.slice()};
      store('best.'+t.index,pack());
    }
    store('race',null); updateLabels();
  }
  function scatter(kind,count,x,y,force,col) {
    if (reduced.matches) return;
    for(let i=0;i<count && fx.dust.length<95;i++) {
      const angle=Math.random()*Math.PI, v=force*(.48+Math.random()*.56);
      fx.dust.push({kind,x,y,vx:Math.cos(angle)*v+(kind==='chip'?124:24),
        vy:-Math.sin(angle)*v-19,size:.53+Math.random()*.7,life:.36+Math.random()*.36,
        a:Math.random()*4,spin:Math.random()*10-5,col});
    }
  }
  function event(key){
    if(key==='swap') {fx.pop=.16;fx.ring=.23;}
    if(key==='boost'||key==='smash'){
      fx.message=key;fx.timer=.63;fx.pop=.14;
      scatter('star',8,r.x+14,r.y,140,'#ffdf84');
    }
    if(key==='smash'||key==='rescue'){
      const g=t.gates[r.gate-1];
      for(let j=0;j<3;j++) scatter('chip',5,g.x+9,g.y-j*31,167,j===1?'#c5654b':'#db974f');
      fx.kick=2.8;
    }
    if(key==='bonk') {fx.kick=4;scatter('star',7,r.x,r.y-24,150,'#fcbd65');}
    if(key==='splash'||key==='rise') scatter('drop',13,r.x,8,218);
    if(key==='land') scatter('dust',6,r.x,r.y+19,65,'#c4a678');
    if(key==='finish') {
      for(const col of ['#eda444','#c96445','#699980']) scatter('star',15,r.x,r.y-33,288,col);
      complete();
    }
  }
  function update(dt){
    clock+=dt;
    if (mode==='running') {
      accumulator+=dt;
      while(accumulator>=1/E.HZ && !r.finished) {
        const down=finger!==null||keyboard;
        if(r.iron!==down) moves.push(r.tick);
        const depth=down?trim:-1;
        if (depth!==r.trim) depths.push([r.tick,depth]);
        advanceRivals();E.step(t,r,down,event,depth);
        accumulator-=1/E.HZ;
      }
      if (r.tick-lastSave>600 && !r.finished) {lastSave=r.tick;persist();}
      refresh();
    }
    if(mode==='finish' && clock-finishClock>(reduced.matches?.25:.83)) {
      mode='result';show('result');
    }
    fx.kick*=Math.pow(.001,dt);
    fx.pop-=dt;fx.timer-=dt;fx.ring-=dt;
    for(const p of fx.dust) {
      p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=495*dt;p.life-=dt;p.a+=p.spin*dt;
    }
    fx.dust=fx.dust.filter(p=>p.life>0);
  }

  function minimap() {
    const c=chart, top=mh*.56, dist=(mw-29)/t.length;
    c.clearRect(0,0,mw,mh);A.use(c);
    c.save();c.translate(11,top);
    const road=new Path2D();road.moveTo(0,0);
    for(const s of t.tiles) {
      if(s.x>=t.length) break;
      const x=s.x*dist,end=s.end*dist;
      if(s.depth){
        c.fillStyle='#9cd5cc';c.fillRect(x,-2,end-x,9);
        for(const p of s.pads) A.oval(p.x*dist,p.deep?4:-3,2,2,'#e49d32','#985b34',.65);
      }
      for(let i=0;i<=5;i++) {
        const p=s.x+i*s.w/5;
        road.lineTo(p*dist,s.depth?0:E.floorAt(s,p)*.08);
      }
    }
    A.pen(road,null,'#868463',1.55);
    for(const g of t.gates) A.line(g.x*dist,g.y*.08-5,g.x*dist,g.y*.08+3,'#af6948',2.6);
    const end=t.length*dist;
    A.line(end,3,end,-14,'#67513b',1.7);
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      c.fillStyle=(i+j)%2?'#4e5845':'#faecc6';
      c.fillRect(end+i*3,-14+3*j,3,3);
    }
    for(const [car,offset,col] of [[ai,9,'#487d68'],[ghost,-10,'#9582ae'],[r,-1,'#bf5132']]) {
      if(!car) continue;
      const sz=car===r?5.8:4.5;
      A.oval(dist*car.x,offset,sz,sz,col,'#fff8ea',1.55);
    }
    c.restore();
  }
  function size(canvas){
    const box=canvas.getBoundingClientRect(), ratio=Math.min(window.devicePixelRatio||1,2);
    const w=Math.max(1,box.width),h=Math.max(1,box.height);
    if(canvas.width!==Math.round(w*ratio)) canvas.width=Math.round(w*ratio);
    if(canvas.height!==Math.round(h*ratio)) canvas.height=Math.round(h*ratio);
    canvas.getContext('2d').setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    return [w,h];
  }
  function resize() {
    [width,height]=size(stage);[mw,mh]=size(map);
    if (!document.hidden) paint();
    redraw();
  }
  function redraw() {
    needPaint=true;
    if(!document.hidden && !frameHandle) frameHandle=requestAnimationFrame(frame);
  }
  function paint() {
    ctx.clearRect(0,0,width,height);
    A.scene(ctx,width,height,{t,r,ai,ghost,fx,clock,ready:mode==='ready',reduce:reduced.matches});
    minimap();
    needPaint=false;
  }
  function frame(now) {
    frameHandle=0;
    if(document.hidden) return;
    const racing=mode==='running'||mode==='finish';
    const idle=mode==='ready' && !panel && !reduced.matches;
    if(racing || needPaint || (idle && now-last>40)) {
      const dt=last?Math.min(.10,(now-last)/1000):0;
      last=now;
      if(racing || idle) update(dt);
      paint();
    }
    if(racing || idle) frameHandle=requestAnimationFrame(frame);
  }
  const play=$('play');
  play.addEventListener('pointerdown',e=>{
    if(panel || !e.isPrimary || e.button!==0 || finger!==null) return;
    if(mode==='ready') resume();
    if(mode!=='running') return;
    e.preventDefault();finger=e.pointerId;startY=e.clientY;trim=-1;
    play.setPointerCapture(e.pointerId);
  });
  play.addEventListener('pointermove',e=>{
    if (finger!==e.pointerId || mode!=='running') return;
    const lift=startY-e.clientY;
    const range=E.clamp(height*.4,60,125);
    trim=lift<14?-1:Math.max(0,95-5*Math.floor((lift-14)*19/range));
  });
  function up(e){
    if(finger===e.pointerId){finger=null;trim=-1;}
  }
  play.addEventListener('lostpointercapture',up);
  window.addEventListener('pointerup',up);
  window.addEventListener('pointercancel',up);
  play.addEventListener('contextmenu',e=>e.preventDefault());
  $('start').onclick=()=>{if(mode==='ready') resume();};
  $('menu').onclick=openMenu;
  $('choose').onclick=select;
  $('close').onclick=close;
  $('again').onclick=()=>panel==='result'&&!won?select():restart();
  $('go').onclick=()=>{
    if(panel==='result') {
      if (!won) restart();
      else if(t.index<tracks.length-1) init(t.index+1);
      else select();
    } else resume();
  };
  window.addEventListener('keydown',e=>{
    if (e.altKey||e.ctrlKey||e.metaKey) return;
    if (e.code==='Escape'||e.code==='KeyP') {
      if(!e.repeat) {
        if(panel) close();
        else if(mode==='running') pause();
      }
      e.preventDefault();return;
    }
    if (e.code==='KeyR'&&!e.repeat && !['tracks','help'].includes(panel)) {
      e.preventDefault();restart();return;
    }
    if (!panel && keyboard && (e.code==='ArrowUp'||e.code==='ArrowDown')) {
      e.preventDefault();
      const n=(trim<0?100:trim)+(e.code==='ArrowUp'?-10:10);
      trim=n>=100?-1:Math.max(0,n);
      return;
    }
    if (panel || e.code!=='Space') return;
    if (e.target.closest?.('button,a') && e.target!==$('start')) return;
    e.preventDefault();
    if(e.repeat) return;
    if (mode==='ready') resume();
    if(mode==='running') keyboard=true;
  });
  window.addEventListener('keyup',e=>{
    if(e.code==='Space'){keyboard=false;if(finger===null)trim=-1;}
  });
  window.addEventListener('blur',pause);
  function leave() {
    pause();
    if (mode==='finish') {mode='result';show('result');}
    if(frameHandle) cancelAnimationFrame(frameHandle);
    frameHandle=0;last=0;
  }
  document.addEventListener('visibilitychange',()=>document.hidden?leave():redraw());
  window.addEventListener('pagehide',leave);
  window.addEventListener('pageshow',resize);
  window.addEventListener('boopland:languagechange',()=>{updateLabels();resize();});
  window.addEventListener('resize',resize);
  const observer=new ResizeObserver(resize);
  observer.observe(stage);observer.observe(map);
  reduced.addEventListener?.('change',redraw);
  const id=load('track'), choice=window.BooplandFeed?.pick(tracks.length) ??
    (Number.isInteger(id) && tracks[id] ? id:0);
  init(choice,readTrace(tracks[choice],load('race'),false));
  resize();
})();
