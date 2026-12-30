(() => {
  'use strict';
  if (!window.BooplandProgress) return;
  const localProgress = window.BooplandProgress({
    levels:['saved'],
    settings:{speed:[1,1.5,2]},
    merge(next, other) {
      courses.forEach((cfg, i) => {
        const path = other.medals?.[i], mine = next.medals[i];
        if (!Array.isArray(path)) return;
        const r = Rally.decode(cfg);
        if (Rally.valid(r, path) && isWin(r, path) &&
            (!mine || score(r, path) > score(r, mine))) next.medals[i] = path;
      });
    }
  });
  const $ = id => document.getElementById(id);
  const ui = (tag, cls, label) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (label != null) node.textContent = label;
    return node;
  };
  const t = (key, values) => BooplandI18n.t('piggyback-rally.' + key, values);
  const animal = id => t(['cat', 'bear', 'chick'][id]);
  const svg = (name, cls) => {
    const ns = 'http://www.w3.org/2000/svg';
    const node = document.createElementNS(ns, 'svg');
    const use = document.createElementNS(ns, 'use');
    if (cls) node.setAttribute('class', cls);
    use.setAttribute('href', '#' + name);
    node.append(use);
    node.setAttribute('aria-hidden','true');
    return node;
  };
  const label = (node, str) => {
    node.setAttribute('aria-label', str);
    node.title = str;
  };
  const button = (name, fn, cls='raised') => {
    const b=ui('button',cls,name);
    b.onclick=fn;
    return b;
  };
  const iconBtn = (name, text, fn, cls) => {
    const b=button(null,fn,'icon');
    b.append(svg(name,cls)); label(b,text); return b;
  };
  const thumb = id => {
    const el=Sketch.canvas(120,102);
    const ctx=el.getContext('2d');
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(Sketch.animal(id),0,0,120,102);
    el.setAttribute('aria-hidden','true');
    return el;
  };
  const runners=Array.from(document.querySelectorAll('.runner'));
  const game=$('track'), scene=Track.scene(game);
  const sheet=document.querySelector('dialog'), content=$('content');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const firstTunnel=Rally.tour.length+Rally.encore.length;
  const courses=Rally.tour.concat(Rally.encore,Rally.tunnels);
  const total=Rally.tour.length;
  const key='boopland:piggyback-rally:v1';
  const validIndex=i=>Number.isInteger(i)&&i>=0&&i<courses.length;
  let index=0, race, wins, route=[], events=[], medals={}, saved={}, bag=[];
  let speed=1, sound=true, noStorage=false;
  const isWin=(r,path)=>path.length===r.steps.length && Rally.ranking(Rally.history(r,path).at(-1).after)[0]===0;
  // Store decisions, never trust computed positions from storage.
  try {
    const db=window.BooplandFeed?.storage ?? localProgress;
    const data=JSON.parse(db.getItem(key)) || {};
    if(validIndex(data.index))index=data.index;
    speed=[1,1.5,2].includes(data.speed)?data.speed:1;
    sound=data.sound!==false;
    if(Array.isArray(data.bag)) bag=Array.from(new Set(data.bag.filter(i=>validIndex(i)&&i>=total&&i<firstTunnel)));
    courses.forEach((cfg,i)=>{
      const r=Rally.decode(cfg), current=data.saved?.[i], record=data.medals?.[i];
      if(Rally.valid(r,current))saved[i]=current;
      if(Rally.valid(r,record)&&isWin(r,record))medals[i]=record;
    });
  } catch { noStorage=true; }
  function save(setting) {
    saved[index]=route;
    try {
      const db=window.BooplandFeed?.storage ?? localProgress;
      db.setItem(key,JSON.stringify({index,medals,saved,bag,speed,sound}),setting);
      noStorage=false;
    } catch { noStorage=true; }
  }
  const score=(r,path)=>Rally.locate(Rally.history(r,path).at(-1).after,0);
  const goals=[];
  function gold(i) {
    if(!medals[i])return false;
    const r=Rally.decode(courses[i]);
    return score(r,medals[i])===(goals[i]??=Rally.solutions(r)[0].score);
  }
  const countWins=()=>Rally.tour.filter((_,i)=>medals[i]).length;
  const countGold=()=>Rally.tour.filter((_,i)=>gold(i)).length;
  const cup=i=>t(i<total?'cup'+Math.floor(i/6):i>=firstTunnel?'subway':'extra');
  const num=i=>String(1+(i<total?i:i>=firstTunnel?total+i-firstTunnel:i-total)).padStart(2,'0');

  let audio;
  function pop(kind) {
    if(!sound||document.hidden||!window.AudioContext)return;
    try {
      audio??=new AudioContext();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
      const osc=audio.createOscillator(), env=audio.createGain(), at=audio.currentTime;
      const [a,b,d]=({take:[285,610,.1], land:[216,104,.12], ride:[490,740,.17], spring:[180,930,.23],
        tunnel:[390,185,.18], mud:[170,58,.17], gate:[380,119,.14], win:[620,1120,.31]})[kind];
      osc.frequency.setValueAtTime(a,at); osc.frequency.exponentialRampToValueAtTime(b,at+d);
      env.gain.setValueAtTime(.0001,at); env.gain.linearRampToValueAtTime(.085,at+.012);
      env.gain.exponentialRampToValueAtTime(.0001,at+d);
      osc.connect(env).connect(audio.destination);osc.start();osc.stop(at+d+.02);
    } catch { /* Play remains available without Web Audio. */ }
  }

  let replay=null, motion=null, hint=false, hover=-1, panel='', clock=0, lastTime=0, confetti=0;
  let raf=0, alarm=0;
  const path=()=>replay?replay.line.slice(0,replay.cursor):route;
  const finish=()=>path().length===race.steps.length;
  const board=()=>events.at(-1)?.after ?? race.board;
  const won=()=>finish()&&Rally.ranking(board())[0]===0;
  const legal=id=>!replay&&!finish()&&!motion&&!panel&&Rally.options(route).includes(id);
  const eventFor=id=>Rally.move(race,board(),route.length,id);
  function paint() {
    const preview=legal(hover)?hover:-1;
    scene.paint({race,board:board(),turn:path().length,move:motion?.event??(preview>=0?eventFor(preview):null),
      progress:motion?motion.elapsed/motion.duration:1,done:finish()&&!motion,time:reduce.matches?0:clock,
      preview,celebrate:confetti/1020});
  }
  function wake() {
    clearTimeout(alarm);
    if(!raf&&!panel&&!document.hidden)raf=requestAnimationFrame(frame);
  }
  function frame(now) {
    raf=0;
    if(panel||document.hidden)return;
    const dt=lastTime?Math.min(72,now-lastTime):0;
    lastTime=now;clock+=dt;
    if(motion) {
      motion.elapsed+=dt;
      if(motion.elapsed>=motion.duration){
        const e=motion.event;
        motion=null;
        pop(won()?'win':e.effect||(e.pack.length>1||e.before[e.dest]?.length?'ride':'land'));
        if(won()&&!replay&&!reduce.matches)confetti=1;
        if(replay && replay.cursor===replay.line.length)replay.auto=false;
        render();
      }
    } else if(replay?.auto) {
      replay.delay-=dt;
      if(replay.delay<=0)seek(replay.cursor+1,true);
    }
    if(confetti>0){confetti+=dt;if(confetti>=1020)confetti=0;}
    paint();
    if(motion||replay?.auto||confetti)wake();
    else if(!reduce.matches) {
      lastTime=0;
      const phases=[0,1,2].map(i=>(clock+i*1200)%4580);
      const wait=Math.min(...phases.map(p=>p<150?151-p:4581-p));
      alarm=setTimeout(()=>{clock+=wait;wake();},wait);
    }
  }
  function refresh(animate=false) {
    motion=null; hover=-1; hint=false; confetti=0;
    events=Rally.history(race,path());
    if(animate&&events.length){
      const event=events.at(-1);
      motion={event,elapsed:0,duration:reduce.matches?55:(event.effect?760:500)/speed};
    }
    if(!replay){
      if(won()&&(!medals[index]||score(race,route)>score(race,medals[index])))medals[index]=route.slice();
      save();
    }
    lastTime=0;render();paint();wake();
  }
  function choose(id) {
    if(!legal(id))return;
    pop('take'); route=route.concat(id); refresh(true);
  }
  function undo(){
    if(replay||!route.length)return;
    route=route.slice(0,-1);refresh();
  }
  function retry() { close(); replay=null;route=[];refresh(); }
  function openRace(i,fresh=false) {
    close();replay=null;
    index=i; race=Rally.decode(courses[index]);wins=Rally.solutions(race);
    goals[index]=wins[0].score;
    route=fresh?[]:(saved[index]||[]).slice();refresh();
  }
  function shuffle() {
    if(!bag.length)bag=Rally.encore.map((_,i)=>total+i).filter(i=>i!==index);
    const i=bag.splice(Math.floor(Math.random()*bag.length),1)[0];
    openRace(i,true);
  }
  function next() {
    if(index>=firstTunnel)return index+1===courses.length?dialog('tour'):openRace(index+1);
    if(index>=total)return shuffle();
    if(index===total-1)return dialog('tour');
    openRace(index+1);
  }
  function suggest() {
    if(replay||motion||won())return;
    const advice=Rally.advice(wins,route);
    if(advice.count<route.length){
      route=route.slice(0,advice.count);refresh();
      hint=true;
    }else hint=!hint;
    render();paint();
  }
  function review(line=route,cursor=0,auto=false) {
    if(!line.length)return;
    close();
    replay={line:line.slice(),cursor,auto:!!auto&&cursor<line.length,delay:380};
    refresh();
  }
  function seek(i,animate=false) {
    if(!replay)return;
    replay.cursor=Math.min(replay.line.length,Math.max(0,i));
    replay.delay=480/speed;
    if(!animate)replay.auto=false;
    refresh(animate);
  }
  function leaveReplay(branch=false) {
    if(branch)route=path();
    replay=null;refresh();
  }
  function playReplay() {
    if(replay.cursor>=replay.line.length&&!motion)seek(0);
    replay.auto=!replay.auto; replay.delay=100;
    render();wake();
  }

  function describe(e) {
    if(e.effect)return t(e.effect);
    const a=animal(e.id);
    if(e.pack.length===1 && (e.dest===race.mud||e.dest===race.gate))return t('solo',{a});
    if(e.pack.length>1)return t('ride',{a,b:e.pack.slice(1).map(animal).join(' + ')});
    if(e.before[e.dest]?.length)return t('board',{a,b:animal(e.before[e.dest].at(-1))});
    const below=e.before[e.from].indexOf(e.id)-1;
    if(below>=0)return t('offRide',{a,b:animal(e.before[e.from][below])});
    return t('run',{a,n:e.dest});
  }
  function initial() {
    const keys=Track.pads.filter(k=>race[k]>=0);
    return t(!keys.length?'basic':keys.length===1?keys[0]:'combo');
  }
  function timeline(line,n) {
    const root=$('rounds'); root.replaceChildren();
    root.dataset.count=race.steps.length/3;
    let group;
    race.steps.forEach((step,i)=>{
      if(i%3===0) {
        group=ui('div','group'+(i<=n&&n<i+3?' now':''));
        group.append(ui('span','round',t('round',{n:i/3+1})));
        root.append(group);
      }
      let node;
      if(i<line.length) {
        node=button(step,()=>review(line,i+1),'step past'+(replay&&i===n-1?' selected':''));
        node.append(thumb(line[i]));
        label(node,t('turn',{n:i+1})+' · '+animal(line[i])+' +'+step+' · '+t('replay'));
      } else node=ui('span','step'+(i===n?' current':''),step);
      group.append(node);
    });
  }
  function render() {
    const line=path(), n=line.length, atEnd=finish()&&!motion;
    const current=board(), rank=Rally.ranking(current), leader=animal(rank[0]);
    const e=events.at(-1), story=$('story'), prompt=$('instruction'), actions=$('actions');
    const tips=!atEnd&&!motion&&!replay&&(hint||index===0)?Rally.advice(wins,line):null;
    const guide=tips?.count===n?tips.next:-1;
    const badge=cup(index)+' ';
    $('course').replaceChildren(document.createTextNode(badge),ui('b','',num(index)));
    label($('tourBtn'),t('tour')+' · '+badge+num(index));
    $('target').querySelector('b').textContent=wins[0].score;
    label($('target'),t('goldGoal',{n:wins[0].score}));
    label(game,rank.map(k=>t('position',{a:animal(k),n:Rally.locate(current,k)})).join(' · ')+' · '+t('top',{a:leader}));
    $('hintBtn').disabled=!!(motion||replay||won());
    $('hintBtn').setAttribute('aria-pressed',String(hint));
    $('resetBtn').disabled=!replay&&!route.length;
    $('undoBtn').disabled=!!replay||!route.length;
    timeline(replay?.line??line,n);
    story.className='';
    story.textContent=e?describe(e):initial();
    $('choices').hidden=!!replay||atEnd;
    actions.hidden=!$('choices').hidden;
    actions.replaceChildren();
    if(replay){
      const active=replay.auto;
      prompt.textContent=t('replay')+' · '+n+' / '+replay.line.length;
      const back=iconBtn('arrow',t('prev'),()=>seek(n-1));
      back.disabled=n===0;
      const forward=iconBtn('arrow',t('forward'),()=>{replay.auto=false;seek(n+1,true);},'reverse');
      forward.disabled=n===replay.line.length||!!motion;
      actions.append(back,iconBtn(active?'pause':'play',t(active?'pause':'watch'),playReplay),forward,
        button(t('exit'),()=>leaveReplay()));
      if(!finish())actions.append(button(t('branch'),()=>leaveReplay(true),'raised primary'));
      if(n===0)story.textContent=initial();
    } else if(atEnd) {
      if(won()){
        const best=Rally.locate(current,0)===wins[0].score;
        prompt.textContent=t(best?'gold':'won');
        if(index<total&&countWins()===total)prompt.textContent=t(countGold()===total?'full':'complete');
        if(best)prompt.prepend(svg('medal'));
        story.className='good';
        story.textContent=best?describe(e):t('goldGoal',{n:wins[0].score});
        actions.append(button(t('replay'),()=>review(route,0,true)),button(t('retry'),retry),
          button(t(index>=total&&index<firstTunnel?'again':index===total-1||index===courses.length-1?'tour':'next'),next,'raised primary'));
      }else{
        const delta=Rally.locate(current,rank[0])-Rally.locate(current,0);
        const advice=Rally.advice(wins,line);
        story.className='caution';
        story.textContent=t(delta?'behind':'under',{a:leader,n:delta})+' '+t('try',{n:advice.count+1,a:animal(advice.next)});
        prompt.textContent=t('top',{a:leader});
        actions.append(button(t('replay'),()=>review(route,0,true)),button(t('retry'),retry),
          button(t('rewind',{n:advice.count+1}),suggest,'raised primary'));
      }
    } else {
      const which=motion?n-1:n;
      const available=Rally.options(line.slice(0,which));
      const before=motion?e.before:current;
      if(!motion&&index===0&&guide>=0)story.textContent=t('intro'+n);
      if(hint&&guide>=0){
        story.className='good';
        story.textContent=t('give',{n:race.steps[n],a:animal(guide)});
      }
      prompt.textContent=motion?animal(e.id)+'  +'+race.steps[which]:t('pick',{n:race.steps[n]});
      runners.forEach((btn,id)=>{
        const x=Rally.locate(before,id);
        const dest=x+race.steps[which];
        const live=available.includes(id);
        const text=ui('span','',animal(id));
        text.append(ui('small','',live?x+' → '+dest:'✓ '+t('used')));
        btn.replaceChildren(thumb(id),text);
        btn.disabled=!live;
        btn.classList.toggle('running',!!motion&&e.id===id);
        btn.classList.toggle('suggest',id===guide);
        btn.setAttribute('aria-disabled',String(!live||!!motion));
        label(btn,live?t('giveTo',{a:animal(id),n:race.steps[which],x:dest}):animal(id)+' · '+t('used'));
      });
    }
  }

  function lesson(k) {
    const row=ui('div','helpRow');
    let pic;
    if(k==='goldGoal')pic=svg('medal');
    else if(k==='how5')pic=svg('hint');
    else {
      pic=Sketch.canvas(198,144);
      const c=pic.getContext('2d'); c.scale(3,3);
      if(Track.pads.includes(k))Track.pad(c,k,33,34,64);
      else if(k==='how1') {
        c.fillStyle='#38684f'; c.beginPath(); c.roundRect(0,9,29,29,6); c.fill();
        c.fillStyle='white';c.font='bold 21px Georgia';c.fillText(1,9,30);
        Sketch.draw(c,0,'fly',47,39,42);
      }else if(k==='how2'){
        Sketch.draw(c,1,'fly',34,47,35);Sketch.draw(c,0,'ride',34,25,32);
      }else if(k==='how3'){
        Sketch.draw(c,0,'win',32,47,48); Track.crown(c,37,12,18);
      }else if(k==='how4'){
        Sketch.draw(c,2,'idle',20,37,35);Sketch.draw(c,1,'idle',48,37,35);
      }
    }
    row.append(pic,ui('span','',t(k,{n:wins[0].score})));return row;
  }
  function fillPanel() {
    const block=(key,fn,green=false)=>button(t(key),fn,'block'+(green?' primary':''));
    const position=content.scrollTop;
    $('dialogName').textContent=t(panel);
    content.replaceChildren();
    if(panel==='tour') {
      const row=ui('div','stat');
      row.append(svg('cup'),t('solved')+' '+countWins()+' / '+total,svg('medal'),countGold()+' / '+total);
      content.append(row,block('shuffle',shuffle,true));
      const blocks = [firstTunnel,firstTunnel+6];
      for(let i=0;i<total;i+=6)blocks.push(i);
      for(const start of blocks) {
        const grid=ui('div','grid');
        if(start!==firstTunnel+6)content.append(ui('h3','cupName',cup(start)));
        grid.dataset.start=start;
        content.append(grid);
        for(let i=start;i<start+6;i++){
          const medal=medals[i];
          const status=medal?(gold(i)?'gold':'won'):'';
          const b=button(num(i),()=>openRace(i),status+(index===i?' here':''));
          if(medal)b.append(svg(status==='gold'?'medal':'check'));
          label(b,cup(i)+' '+num(i)+(medal?' · '+t(status):''));
          grid.append(b);
        }
      }
      content.append(ui('p','note',t('extra')+'  '+Rally.encore.filter((_,i)=>medals[i+total]).length+' / '+Rally.encore.length));
    } else if(panel==='help') {
      const guide=ui('div','manual');guide.tabIndex=0;
      for(const key of ['how1','how2','how3','goldGoal','how5','how4',...Track.pads])guide.append(lesson(key));
      content.append(guide);
      content.append(block('resume',close,true));
    } else {
      content.append(ui('div','stat',cup(index)+' '+num(index)+' · '+t('turn',{n:Math.min(path().length+1,race.steps.length)})+' / '+race.steps.length));
      content.append(block('resume',close,true));
      const settings=ui('div','choiceRow');
      settings.append(block(sound?'on':'off',()=>{sound=!sound;pop('take');save('sound');fillPanel();}),
        button(t('pace')+' ×'+speed,()=>{speed=speed===2?1:speed+.5;save('speed');fillPanel();},'block'));
      content.append(settings);
      if(medals[index]) content.append(block('best',()=>review(medals[index],0,true)));
      content.append(block('reset',retry),block('tour',()=>dialog('tour')));
    }
    if(window.BooplandFeed||noStorage)(content.querySelector('.manual')||content).append(ui('p','note',window.BooplandFeed?.saveNote??t('local')));
    content.scrollTop=position;
  }
  function dialog(type) {
    panel=type;hover=-1;clearTimeout(alarm);
    audio?.suspend().catch(()=>{});
    fillPanel();content.scrollTop=0;
    if(!sheet.open)sheet.showModal();
    $('cancel').focus({preventScroll:true});
  }
  function close() {
    if(!panel)return;
    sheet.close();panel='';lastTime=0;
    if(sound)audio?.resume().catch(()=>{});
    wake();
  }

  runners.forEach((btn,id)=>{
    btn.onclick=()=>choose(id);
    btn.onpointerenter=ev=>{if(ev.pointerType==='mouse'&&legal(id)){hover=id;paint();}};
    btn.onpointerleave=()=>{hover=-1;paint();};
    btn.onfocus=()=>{if(legal(id)&&btn.matches(':focus-visible')){hover=id;paint();}};
    btn.onblur=()=>{hover=-1;paint();};
  });
  game.onclick=e=>choose(scene.hit(e));
  game.onpointermove=e=>{game.style.cursor=legal(scene.hit(e))?'pointer':'default';};
  $('tourBtn').onclick=()=>dialog('tour');
  $('helpBtn').onclick=$('target').onclick=()=>dialog('help');
  $('pauseBtn').onclick=()=>dialog('pause');
  $('cancel').onclick=close;
  $('undoBtn').onclick=undo;
  $('resetBtn').onclick=retry;
  $('hintBtn').onclick=suggest;
  sheet.oncancel=e=>{e.preventDefault();close();};
  sheet.onclick=e=>{if(e.target===sheet)close();};
  document.addEventListener('keydown',e=>{
    if(e.repeat&&e.key==='Escape'){e.preventDefault();return}
    if(panel||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
    const k=e.key.toLowerCase();
    if(['1','2','3'].includes(k))choose(Number(k)-1);
    else if(k==='z')undo();
    else if(k==='h')suggest();
    else if(k==='escape'){
      e.preventDefault();
      if(replay)leaveReplay();else dialog('pause');
    }
    else if(replay&&k==='arrowleft')seek(replay.cursor-1);
    else if(replay&&k==='arrowright'&&replay.cursor<replay.line.length)seek(replay.cursor+1,true);
  });
  window.addEventListener('boopland:languagechange',()=>{render();if(panel)fillPanel();});
  window.addEventListener('pagehide',save);
  window.addEventListener('pageshow',()=>{lastTime=0;wake();});
  document.addEventListener('visibilitychange',()=>{
    lastTime=0;
    if(document.hidden){
      save();clearTimeout(alarm);
      if((motion||replay?.auto)&&!panel)dialog('pause');
      audio?.suspend().catch(()=>{});
    } else wake();
  });

  const paper=Sketch.canvas(180,180), c=paper.getContext('2d');
  c.fillStyle='#987750'; c.fillRect(0,0,180,180); Sketch.pigment(c,144);
  document.body.style.setProperty('--grain','url('+paper.toDataURL()+')');
  openRace(window.BooplandFeed?.pick(total)??index);
  new ResizeObserver(paint).observe(game);
})();
