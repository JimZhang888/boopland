(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const run=MoleRun, art=MoleArt, feed=window.BooplandFeed;
  const t=(key,values)=>BooplandI18n.t('mole-mallet.'+key,values);
  const visual=matchMedia('(prefers-reduced-motion: reduce)');
  const touch=matchMedia('(pointer:coarse)');
  const board=$('board'), lanes=[...$('lanes').children], stats=[...$('hud').children];
  const sheet=$('sheet'),header=document.querySelector('nav'), main=document.querySelector('main');
  const grain=document.createElement('canvas');
  grain.width=grain.height=250; art.paper(grain);
  document.body.style.setProperty('--grain','url('+grain.toDataURL()+')');
  const storageKey='boopland:mole-mallet:v1';
  const defaults={mode:'stages',level:0,speed:1,clock:1};
  let cfg={...defaults}, s, panel='', now=0, last=0, countdown=0, raf=0, lastStats='', lastIcon='', lastText='';
  let stars=Array(run.courses.length*3).fill(0), records=Array(9).fill(0);
  const levelName=n=>t('level',{n:n+1});
  const starIndex=i=>cfg.speed*run.courses.length+i;
  const medal=n=>'★'.repeat(n)+'☆'.repeat(3-n);
  const onStage=()=>cfg.mode==='stages', arcade=()=>cfg.mode==='arcade';
  const title=()=>onStage()?levelName(cfg.level):t(cfg.mode);
  const course=()=>run.courses[cfg.level];
  const recordKey=()=>cfg.speed*3+cfg.clock;
  const scoreLine=()=>t('best',{n:records[recordKey()]});
  const speed=()=>t(['slow','normal','fast'][cfg.speed]);
  function objective() {
    const {chain,goal,route}=course();
    return t('target',{n:route.length,g:goal})+(chain?' · '+t('combo')+' '+chain:'');
  }
  function mergeScores(saved) {
    const merge=(rows,a,max)=>rows.map((v,i)=>{
      const n=Array.isArray(a)?a[i]:null;
      return Number.isInteger(n)&&n>=0&&n<=max?Math.max(v,n):v;
    });
    stars=merge(stars,saved?.stars,3);
    records=merge(records,saved?.records,9999999);
  }
  function load() {
    try {
      const saved=JSON.parse((feed?.storage??window.BooplandStorage??localStorage).getItem(storageKey));
      mergeScores(saved);
      if (run.validConfig(saved?.cfg)) {
        for(const k in cfg) cfg[k]=saved.cfg[k];
        if(saved.live&&Object.keys(cfg).every(k=>saved.live[k]===cfg[k])) s=run.restore(saved.live);
      }
    } catch { /* storage is optional */ }
    cfg.level=window.BooplandFeed?.pick(run.courses.length)??cfg.level;
    s??=run.create(cfg);
  }
  function save() {
    try {
      const store=window.BooplandFeed?.storage??window.BooplandStorage??localStorage;
      const old=JSON.parse(store.getItem(storageKey)||'null');
      mergeScores(old);
      store.setItem(storageKey,JSON.stringify({cfg,stars,records,live:run.active(s)?s:null}));
    } catch {
      try { (feed?.storage??window.BooplandStorage??localStorage).setItem(storageKey,JSON.stringify({cfg,stars,records,live:run.active(s)?s:null})); }
      catch { /* keep playing in memory */ }
    }
  }
  function text(el,value) { if (el.textContent!==value) el.textContent=value; }
  function labelled(el,word) {
    el.setAttribute('aria-label',word);el.title=word;
  }
  function statsLine() {
    const c=course(),chain=onStage()&&c.chain;
    const keys=[arcade()?'points':'nuts','combo',arcade()?'duration':onStage()?'strikes':'best'];
    const values=[arcade()?s.score:onStage()?s.total+'/'+c.goal:s.total,
      chain?(s.best>=chain?'✓ '+s.combo:s.combo+'/'+chain):s.combo,
      arcade()?t('sec',{n:Math.ceil(s.left)}):onStage()?c.route.length-s.n:s.best];
    const stamp=values.join('_')+cfg.mode;
    if (lastStats===stamp)return;
    lastStats=stamp;
    if (lastIcon!==cfg.mode) {
      lastIcon=cfg.mode;
      const icons=[arcade()?'star':'kernel','chain',arcade()?'clock':onStage()?'hammer':'star'];
      stats.forEach((el,i)=>art.icon(el.firstElementChild,icons[i]));
    }
    stats.forEach((el,i)=>{
      text(el.lastElementChild,values[i]);
      labelled(el,keys[i]==='best'?t('record',{n:s.best}):t(keys[i])+' '+values[i]);
      el.dataset.done=!!(onStage()&&(i===0&&s.total>=c.goal||i===1&&chain&&s.best>=chain));
      el.dataset.alert=i===2&&arcade()&&s.left<=5;
    });
  }
  function hint() {
    const {phase,pos,target,anchor,fork,result}=s;
    if(run.returning(s))return ['returnGold'];
    const rebound=target===anchor, long=Math.abs(anchor-target)>1;
    if(phase==='ready')return [cfg.mode==='practice'?'guided':fork?'choose':'ready'];
    if(phase==='react'||phase==='end')return [result,s.gain?'':'red'];
    if(s.flash>0&&s.bad===1)return ['adjacent','brown'];
    if(phase==='wind') {
      if(s.queued!==-1)return ['queued'];
      if(s.flash>0)return ['early','brown'];
      return [s.type==='T'?'relay':fork?'choose':'hold'];
    }
    if (phase==='lock') {
      if(pos===anchor)return [rebound?'rebound':long?'long':'dodge','red'];
      if(long&&pos!==target)return ['long'];
      return [rebound?'rebound':'safe'];
    }
    return pos===target||fork&&pos===2-target?['open']:[rebound?'backNow':'chase','brown'];
  }
  function display() {
    const [key,tone]=hint();
    const phrase=t(key)+(key==='catch'&&s.combo>1?' · '+t('combo')+' '+s.combo:'');
    if(lastText!==phrase) {
      lastText=phrase;text($('hint'),phrase);$('hint').dataset.tone=tone||'';
    }
    if(s.phase!=='ready')statsLine();
  }
  function sync() {
    const ready=s.phase==='ready';
    document.body.classList.toggle('playing',!ready);
    for(const id of ['modes','settingsLine','sliders','play'])$(id).hidden=!ready;
    for(const id of ['hud','caption','pause'])$(id).hidden=ready;
    $('prev').hidden=$('next').hidden=!onStage();
    $('prev').disabled=!cfg.level;$('next').disabled=cfg.level===run.courses.length-1;
    for(const el of $('modes').children) el.setAttribute('aria-pressed',el.dataset.mode===cfg.mode);
    const variant=onStage()?levelName(cfg.level)+(stars[starIndex(cfg.level)]?'  '+medal(stars[starIndex(cfg.level)]):''):
      arcade()?t('sec',{n:run.clocks[cfg.clock]})+' · '+speed():t('endless')+' · '+speed();
    text($('variant'),variant);
    labelled($('menu'),t(ready?'settings':'pause'));
    text($('caption'),title()+' · '+speed());
    const foot=ready?(arcade()?scoreLine():''):(onStage()?objective():arcade()?scoreLine():t('guided'));
    text($('note'),foot);
    $('note').hidden=!foot;
    lastStats=lastText='';display();
    resize();
  }
  function resize() {
    const b=board.getBoundingClientRect();
    if(!b.width||!b.height)return;
    const d=Math.min(2.5,window.devicePixelRatio||1);
    board.width=Math.round(b.width*d);board.height=Math.round(b.height*d);
    const g=art.geometry(b.width,b.height);
    const step=g.k*g.span;
    $('lanes').style.gridTemplateColumns='1fr '+step+'px 1fr';
    lanes.forEach((lane,i)=>lane.firstElementChild.style.left=(i-1)*(3*step-b.width)/4+'px');
    $('lanes').style.top=Math.max(0,g.y-g.k*255)+'px';
    $('lanes').style.bottom=Math.max(0,b.height-g.y-g.k*70)+'px';
    draw();
  }
  const draw=()=>art.draw(board,s,now,visual.matches);
  function awake() {
    if(!document.hidden&&!panel&&!raf)raf=requestAnimationFrame(frame);
  }
  function frame(ms) {
    raf=0;
    if(panel||document.hidden)return;
    const dt=last?Math.min(.065,Math.max(0,(ms-last)*.001)):0;
    if(s.phase==='ready'&&ms-last<40)return awake();
    last=ms; now+=dt;
    if(countdown>0){
      countdown=Math.max(0,countdown-dt);
      $('count').hidden=!countdown;
      text($('count'),String(Math.ceil(countdown*2)));
    } else {
      const before=s.phase;
      run.tick(s,dt);
      if(s.phase==='end')return finish();
      if(s.phase!==before&&s.phase==='wind') save();
    }
    display();draw();
    if(s.phase!=='ready'||!visual.matches)awake();
  }
  function reset(patch={},start=false) {
    cfg={...cfg,...patch};
    s=run.create(cfg);countdown=0;$('count').hidden=true;
    if(start)run.start(s);
    hide();sync();save();awake();
  }
  function play() {
    if(panel||s.phase!=='ready')return;
    run.start(s);last=0;sync();save();awake();
  }
  function finish() {
    if(onStage())stars[starIndex(cfg.level)]=Math.max(s.stars,stars[starIndex(cfg.level)]);
    if(arcade()) {
      records[recordKey()]=Math.max(records[recordKey()],s.score);
      text($('note'),scoreLine());
    }
    draw();display();save();show('end');
  }
  function child(tag,cls,words,parent=sheet) {
    const n=document.createElement(tag);
    if(cls)n.className=cls;
    if(words!==undefined)n.textContent=words;
    parent.append(n);return n;
  }
  const line=(cls,words)=>child('p',cls,words);
  function action(words,fn,cls='secondary',parent=sheet) {
    const b=child('button',cls,words,parent);
    b.onclick=fn;return b;
  }
  function choices(label,kind,opts) {
    line('label',t(label));
    const row=child('div','row choices');
    opts.forEach((word,i)=>{
      const b=action(word,()=>{
        cfg[kind]=i;s=run.create(cfg);save();sync();
        for(const btn of row.children)btn.setAttribute('aria-pressed',btn===b);
      },'',row);
      b.setAttribute('aria-pressed',cfg[kind]===i);
    });
  }
  function guide() {
    const row=child('div','guide');
    const sketches=[
      ()=>art.at(0,0,.78,0,()=>art.walnut(null,'#347463')),
      ()=>{art.ring(0,42,20,'#c9473e',6);art.at(0,-16,.31,0,art.hammer);},
      ()=>{art.at(-24,0,.87,0,art.chainIcon);art.at(22,-7,.6,0,art.kernel);art.at(28,8,.6,0,art.kernel);},
      ()=>art.at(0,33,.51,0,()=>art.mole('wait',-.5,.9))
    ];
    sketches.forEach((sketch,i)=>{
      const cv=child('canvas','',undefined,row);cv.width=160;cv.height=140;
      art.use(cv.getContext('2d'));art.at(80,70,1.55,0,sketch);
      child('span','',t('g'+(i+1)),row);
    });
    line('',t('relay')+' · '+t('returnGold'));
    if(!touch.matches)child('small','',t('keys'));
  }
  function summary() {
    const cv=child('canvas','portrait');cv.width=310;cv.height=260;
    art.use(cv.getContext('2d'));art.at(155,213,1.33,0,()=>{
      art.ground(1);art.mole(arcade()||s.win?'chew':'sad');
    });
    if(onStage()){
      line('medals',medal(s.stars));
      line('summary',levelName(cfg.level)+' · '+t('nuts')+' '+s.total+'/'+course().goal);
      line('',t('record',{n:s.best})+(course().chain?' / '+course().chain:''));
    } else {
      line('summary',t('points')+' '+s.score+' · '+scoreLine());
      line('',t('nuts')+' '+s.total+' · '+t('record',{n:s.best}));
    }
    const row=child('div','row actions');
    const advance=s.win && cfg.level+1<run.courses.length;
    action(t('retry'),()=>reset({},true),advance?'secondary':'primary',row);
    if(advance)action(t('next'),()=>reset({level:cfg.level+1},true),'primary',row);
    action(t('home'),()=>reset(),'text',row);
  }
  function build() {
    sheet.replaceChildren();
    const heading=panel==='end'?(arcade()?'timesUp':s.win?'win':'fail'):panel;
    text($('heading'),t(heading));
    $('close').hidden=panel==='end';
    if(panel==='settings') {
      choices('speed','speed',['slow','normal','fast'].map(k=>t(k)));
      choices('duration','clock',run.clocks.map(n=>t('sec',{n})));
    } else if(panel==='stages') {
      const sum=run.courses.reduce((n,_,i)=>n+stars[starIndex(i)],0);
      line('label',speed()+' · ★ '+sum+' / '+run.courses.length*3);
      const grid=child('div','grid');
      run.courses.forEach((_,i)=>{
        const b=action(String(i+1),()=>reset({level:i}),'',grid);
        b.setAttribute('aria-pressed',i===cfg.level);
        labelled(b,levelName(i)+' '+medal(stars[starIndex(i)]));
        child('span','medals',medal(stars[starIndex(i)]),b);
      });
      line('',objective());
    } else if(panel==='help') {
      guide();
    } else if(panel==='pause') {
      line('summary',title()+' · '+speed());
      line('',onStage()?objective():arcade()?scoreLine():t('guided'));
      line('',t('nuts')+' '+s.total+' · '+t('record',{n:s.best}));
      const row=child('div','row actions');
      action(t('resume'),resume,'primary',row);
      action(t('restart'),()=>reset({},true),'secondary',row);
      action(t('home'),()=>reset(),'text',row);
    } else if(panel==='end') summary();
    if(feed && panel!=='help')child('small','',feed.saveNote);
  }
  function show(which) {
    const checkpoint=!panel&&run.active(s);
    panel=which;last=0;
    main.inert=true;header.inert=true;$('curtain').hidden=false;
    build();sheet.parentNode.scrollTop=0;
    sheet.parentNode.focus({preventScroll:true});
    if(checkpoint)save();
  }
  function hide() {
    panel='';last=0;main.inert=false;header.inert=false;
    $('curtain').hidden=true;
    if(document.activeElement instanceof HTMLButtonElement)document.activeElement.blur();
  }
  function resume() {
    hide();countdown=1;$('count').hidden=false;text($('count'),'2');awake();
  }
  function close() {
    if(panel==='end')return reset();
    if(panel==='pause')return resume();
    if(run.active(s))return show('pause');
    hide();awake();
  }
  function input(to) {
    if(panel||countdown||document.hidden)return;
    if(s.phase==='ready')return play();
    run.tap(s,to);display();draw();
  }
  for(const el of $('modes').children)el.onclick=()=>reset({mode:el.dataset.mode});
  $('help').onclick=()=>show('help');
  $('menu').onclick=()=>show(run.active(s)?'pause':'settings');
  $('play').onclick=play;
  $('prev').onclick=()=>reset({level:cfg.level-1});
  $('next').onclick=()=>reset({level:cfg.level+1});
  $('pick').onclick=()=>show(onStage()?'stages':'settings');
  $('close').onclick=close;
  $('curtain').onclick=e=>{if(e.target===$('curtain')&&panel!=='end')close();};
  lanes.forEach((el,i)=>{
    el.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;
      e.preventDefault();input(i);
    };
    el.onclick=e=>{if(!e.detail)input(i);};
  });
  $('scene').onpointerdown=e=>{
    if(e.isPrimary&&e.button===0&&s.phase==='ready'&&e.target===board)play();
  };
  window.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
    if(e.key==='Escape') {
      e.preventDefault();
      if(panel)close();else if(run.active(s))show('pause');
      return;
    }
    const activate=e.key===' '||e.key==='Enter';
    if(activate&&e.target.closest?.('a,button'))return;
    if(panel) {
      if(panel==='pause'&&activate)resume();
      else if(panel==='end'&&activate)reset({},true);
      return;
    }
    const d=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
    if(d||/^[123]$/.test(e.key)) {
      e.preventDefault();input(d?s.pos+d:Number(e.key)-1);
    } else if(activate){
      e.preventDefault();if(s.phase==='ready')play();else show('pause');
    }
  });
  function leave() {
    if(!panel&&run.active(s))show('pause');
    last=0;
    if(raf)cancelAnimationFrame(raf);raf=0;
  }
  window.addEventListener('blur',leave);
  window.addEventListener('focus',awake);
  window.addEventListener('pagehide',leave);
  window.addEventListener('pageshow',awake);
  document.addEventListener('visibilitychange',()=>document.hidden?leave():awake());
  window.addEventListener('boopland:languagechange',()=>{sync();if(panel)build();});
  new ResizeObserver(resize).observe($('scene'));
  load();sync();if(run.active(s))show('pause');else awake();
})();
