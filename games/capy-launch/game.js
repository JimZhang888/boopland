(() => {
  'use strict';
  const {levels, state, inspect, choices, advice, order} = Relay;
  const t = (key,values) => BooplandI18n.t('capyLaunch.'+key, values);
  const $ = id => document.getElementById(id);
  const modal=$('modal'), scene=$('scene'), crew=$('crew'), caption=$('caption');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const KEY='boopland.capy-launch.1';
  const storage = ()=>window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  let spring=false, seed=0, index=0, marks=levels.map(()=>0), moves=[], spot=1, partner='b';
  let level, s, j, error='', hinted=false, elapsed=null, page='', geometry, lastFocus;
  let frame=0, lastTime=0, lastDraw=0, clock=0;
  const free=()=>index===levels.length;
  const currentLevel=()=>free()?Relay.mix(seed,spring):levels[index];
  const label=()=>free()?t(spring?'spring':'mix'):t('level',{n:index+1});
  const nextLabel=()=>t(free()?'shuffle':index===levels.length-1?'book':'next');
  function fresh(withSpring=false){spring=withSpring;seed=1+Math.floor(Math.random()*0xfffffffe);begin(levels.length);}
  // Keep only completed jumps. The board and the remaining crew are replayed on return.
  const relays=levels.map(()=>null);
  function validMoves(l,log){
    return Array.isArray(log)&&log.length<=l.crew.length&&
      log.every(a=>Array.isArray(a)&&a.length===2&&[...order].includes(a[0])&&[0,1].includes(a[1]))&&
      state(l,log);
  }
  function mergeRelays(data){
    if(data?.v!==1)return;
    levels.forEach((l,i)=>{
      if(i===index)return;
      const attempt=data.relays?.[i], log=attempt?.moves;
      relays[i]=log?.length&&log.length<l.gates.length&&validMoves(l,log)
        ?{moves:log,spot:attempt.spot===0?0:1,partner:[...order].includes(attempt.partner)?attempt.partner:''}
        :null;
    });
  }
  function restore() {
    try {
      const data=JSON.parse(storage().getItem(KEY));
      if(!data||data.v!==1)return;
      if(Array.isArray(data.marks))marks=marks.map((_,i)=>[1,2].includes(data.marks[i])?data.marks[i]:0);
      if(!Number.isInteger(data.index))return;
      if(!levels[data.index]){
        if(data.index!==levels.length||!Number.isInteger(data.seed)||data.seed<1||data.seed>0xffffffff)return;
        seed=data.seed;spring=data.spring===true;
      }
      index=data.index;
      mergeRelays(data);
      if(validMoves(currentLevel(),data.moves))moves=data.moves;
      if([...order].includes(data.partner))partner=data.partner;
      if([0,1].includes(data.spot))spot=data.spot;
    }catch{ /* A bad or unavailable save should never prevent a new relay. */ }
  }
  let lastSaved;
  function save(onExit=false) {
    try{
      const area=storage();
      // A stale tab leaving the page must not replace a newer relay.
      if(onExit&&lastSaved!=null&&area.getItem(KEY)!==lastSaved)return;
      // Merge medals earned in another tab, without persisting in-flight jumps.
      try {
        const raw=area.getItem(KEY);
        const previous=JSON.parse(raw);
        if(raw!==lastSaved)mergeRelays(previous);
        if(previous?.v===1&&Array.isArray(previous.marks))
          marks=marks.map((value,i)=>Math.max(value,[1,2].includes(previous.marks[i])?previous.marks[i]:0));
      }catch{}
      if(!free())relays[index]=moves.length&&!cleared()?{moves:moves.slice(),spot,partner}:null;
      const snapshot=JSON.stringify({v:1,index,marks,moves,spot,partner,relays,seed:free()?seed:0,spring:free()&&spring});
      area.setItem(KEY,snapshot);lastSaved=snapshot;
    }catch{}
  }
  const fruitTotal = l => l.gates.filter(g=>g[2]).length;
  const cleared = () => !s.crew;
  const idle = () => !page && elapsed==null && !cleared();
  const options = () => choices(s.crew);
  function rebuild() {
    level=currentLevel();s=state(level,moves);
    if(!options().includes(partner))partner=options()[0] || '';
    if(level.fixed)spot=1;
    if(s.locked)spot=0;
    if(!free()&&cleared()) marks[index]=Math.max(marks[index],s.count===fruitTotal(level)?2:1);
    error='';hinted=false;elapsed=null;
    update(true);save();wake();
  }
  function begin(which) {
    closeSheet(false);
    const resume=which!==index&&relays[which];
    index=which;
    moves=resume?resume.moves.slice():[];
    spot=resume?resume.spot:1;
    partner=resume?resume.partner:which===0?'b':'';
    rebuild();
  }
  function undo() {
    if(page||elapsed!=null||!moves.length)return;
    [partner,spot]=moves.pop();rebuild();
  }
  function select(key,where) {
    if(!idle()||!s.crew.includes(key))return;
    if(s.locked&&where){error='cool';describeStage();return;}
    partner=key;spot=level.fixed?1:where;error='';hinted=false;
    update();save();
  }
  function hint() {
    if(!idle())return;
    const found=advice(level,s);
    if(!found){error='stuck';hinted=false;}
    else {partner=found.key;spot=found.spot;hinted=true;error='';}
    update();save();
  }
  function describe(key) {
    if(key==='idea')return t(key,{pet:t(partner),spot:t(spot?'outer':'inner')});
    return t(key,{pet:t(s.fly)});
  }
  function explain() {
    if(cleared())return !free()&&marks.every(Boolean)?'all':'clear';
    if(elapsed!=null) {
      const {hit}=Stage.timing(j);
      if(elapsed>=hit&&j.result!=='ok')return j.result;
      if(elapsed>=hit&&j.caught)return 'got';
      return s.gate[1]?'slot':'turn';
    }
    if(error)return error;
    if(hinted)return 'idea';
    if(index===0&&moves.length===0)return 'first';
    if(index===0&&s.fly==='b')return 'bear';
    if(j.result!=='ok'&&moves.length&&!options().some(k=>
      (level.fixed?[1]:s.locked?[0]:[0,1]).some(where=>inspect(s.fly,k,where,s.gate).result==='ok')))return 'stuck';
    if(j.result!=='ok'&&index===3)return 'roof';
    if(j.result!=='ok')return j.result;
    if(index===0)return 'nextFly';
    if(index<3&&moves.length===0)return 'fixed';
    if(s.locked)return 'cool';
    if(level.spring&&!moves.length)return 'springRule';
    if(s.gate[2]&&index<=8)return 'bonus';
    if(s.gate[2]&&j.caught)return 'bonus';
    return s.gate[1]?'slot':'turn';
  }
  function describeStage() {
    const message=explain();
    const text=describe(message);
    if(caption.textContent!==text)caption.textContent=text;
    caption.classList.toggle('bad',['low','high','stuck','bear'].includes(message));
    $('game').classList.toggle('suggest',message==='stuck'||message==='bear');
  }
  function illustration(width,height,draw) {
    const canvas=Art.page(width*2,height*2);
    const c=canvas.getContext('2d');Stage.context(c);c.scale(2,2);draw(c);
    canvas.setAttribute('aria-hidden','true');
    return canvas;
  }
  function button(label,onClick,parent,style='') {
    const node=document.createElement('button');node.textContent=label;
    node.onclick=onClick;node.className=style;parent.append(node);return node;
  }
  function drawCrew() {
    const focus=document.activeElement?.dataset.animal;
    crew.replaceChildren();
    for(const key of options()) {
      const item=button('',()=>select(key,spot),crew,'animal');
      item.dataset.animal=key;
      const number=s.crew.split(key).length-1;
      const size={p:.81,r:.66,f:.73,c:.68,b:.64}[key];
      item.append(illustration(110,88,()=>{
        Stage.shadow(55,81,48,6);
        Art.pet(key,'sit',key==='f'?65:54,81,1,size);
      }));
      const label=document.createElement('span');label.textContent=t(key);item.append(label);
      if(number>1){
        const badge=document.createElement('b');badge.textContent=number;item.append(badge);
      }
      if(key===focus)item.focus({preventScroll:true});
    }
  }
  function next() {
    if(free())fresh(spring);
    else if(index===levels.length-1)openSheet('book');
    else begin(index+1);
  }
  function update(rebuildCrew=false) {
    const done=cleared(), busy=elapsed!=null;
    j=done?s.history.at(-1):inspect(s.fly,partner,spot,s.gate);
    if(rebuildCrew){
      drawCrew();
      Stage.track($('trail'),level,s);
      $('book').lastElementChild.textContent=label();
      $('book').setAttribute('aria-label',t('book')+' · '+label());
      $('trail').setAttribute('aria-label',done?t('clear'):t('jump',{i:moves.length+1,n:level.gates.length}));
    }
    for (const b of crew.children) {
      b.setAttribute('aria-pressed',b.dataset.animal===partner);
      b.disabled=busy;
    }
    $('controls').setAttribute('aria-busy',busy);
    $('crew').hidden=done;
    $('spots').hidden=level.fixed||done;
    for(const [value,id] of ['inner','outer'].entries()) {
      $(id).setAttribute('aria-pressed',spot===value);
      $(id).disabled=busy||!!(s.locked&&value);
      if(value)$(id).title=s.locked?t('cool'):t('outer');
    }
    $('launch').disabled=busy;
    $('launch').lastElementChild.textContent=done?nextLabel():t('go');
    $('launch').firstElementChild.toggleAttribute('hidden',done);
    $('undo').disabled=!moves.length||busy;
    $('hint').disabled=busy||done;
    $('book').disabled=busy;
    $('pause').disabled=done;
    describeStage();
    scene.setAttribute('aria-label',done?t('clear'):[t(j.drop),t(spot?'outer':'inner'),describe(s.gate[1]?'slot':'turn'),j.result==='ok'?'':t(j.result)].join(' '));
    render();
  }
  function launch() {
    if(page||elapsed!=null)return;
    if(cleared()){next();return;}
    elapsed=0;lastTime=0;hinted=false;error='';update();wake();
  }
  function finish() {
    elapsed=null;
    if(j.result!=='ok'){
      error=advice(level,s)?j.result:index===0?'bear':'stuck';
      update();return;
    }
    moves.push([partner,spot]);
    partner='';spot=1;rebuild();
    if(cleared())openSheet('win');
  }
  function render() {
    const end=cleared();
    const view=end?state(level,moves.slice(0,-1)):s;
    geometry=Stage.scene(scene,j,level,view,end?Stage.timing(j).land+450:elapsed,reduced.matches?0:clock);
  }
  function wake() {
    if(!frame&&!page&&!document.hidden)frame=requestAnimationFrame(tick);
  }
  function tick(now) {
    frame=0;
    if(page||document.hidden)return;
    const dt=lastTime?Math.min(54,Math.max(0,now-lastTime)):0;
    lastTime=now;clock+=dt;
    if(elapsed!=null) {
      elapsed+=dt*(reduced.matches?1.85:1);
      if(elapsed>=Stage.timing(j).end)finish();
      else {describeStage(); render();}
    } else if(!reduced.matches&&now-lastDraw>=40) {render();lastDraw=now;}
    if(!cleared()&&(elapsed!=null||!reduced.matches))wake();
  }
  function refresh() {if(s){render();wake();}}
  function textBlock(value,sub=false) {
    const p=document.createElement('p');
    p.textContent=value;
    if(sub)p.className='note';
    $('pages').append(p);
  }
  function poster(win) {
    return illustration(330,102,()=>{
      if(win) {
        const row=[level.fly,...moves.map(a=>a[0])];
        const step=Math.min(97,292/row.length);
        row.forEach((id,i)=>{
          const x=165+(i-(row.length-1)/2)*step;
          Stage.shadow(x,91,step*.5,5);
          Art.pet(id,'cheer',x,90,i<row.length/2?1:-1,Math.min(.67,step/145));
        });
        Stage.sparkle(165,15,.9);
        Stage.sparkle(138,23,.5);
        Stage.sparkle(194,20,.55);
      } else {
        [...order].forEach((k,i)=>{
          const x=[24,76,143,212,287][i];
          Stage.shadow(x,90,36,5);
          Art.pet(k,'sit',x,89,1,[.58,.47,.5,.51,.55][i]);
        });
      }
    });
  }
  function populateSheet() {
    const pages=$('pages'), actions=$('actions');
    pages.replaceChildren();actions.replaceChildren();
    $('heading').textContent=t(page==='win'?(!free()&&marks.every(Boolean)?'all':'clear'):page);
    if(page==='help'){
      pages.append(poster(false));['h1','h2','h3','springRule'].forEach(key=>textBlock(t(key)));
      if(matchMedia('(pointer:fine)').matches)textBlock(t('keys'),true);
    }
    if(page==='book'){
      try{mergeRelays(JSON.parse(storage().getItem(KEY)))}catch{}
      const grid=document.createElement('div');grid.id='grid';
      levels.forEach((l,i)=>{
        const cell=button(String(i+1),()=>{if(i===index&&!cleared())closeSheet();else begin(i);},grid);
        const medal=marks[i]===2&&!!fruitTotal(l);
        cell.setAttribute('aria-label',t('level',{n:i+1})+(marks[i]?' · '+t(medal?'full':'clear'):''));
        if(relays[i]){
          const done=relays[i].moves.length;
          cell.title=t('resume')+' · '+t('jump',{i:done+1,n:l.gates.length});
          cell.setAttribute('aria-label',cell.getAttribute('aria-label')+' · '+cell.title);
          cell.style.setProperty('--progress',100*done/l.gates.length+'%');
          cell.dataset.started='';
        }
        if(i===index)cell.setAttribute('aria-current','true');
        if(marks[i]){
          cell.className='done';
          if(medal)cell.append(illustration(48,48,()=>Art.fruit(24,26,1.1)));
          else {const check=document.createElement('small');check.textContent='✓';cell.append(check);}
        }
      });
      pages.append(grid);
      if(window.BooplandFeed)textBlock(window.BooplandFeed.saveNote,true);
      button(t('shuffle'),()=>fresh(),actions);
      button(t('spring'),()=>fresh(true),actions,'primary').title=t('springRule');
    } else if(page==='win') {
      pages.append(poster(true));
      const n=fruitTotal(level);
      textBlock(label()+'  ·  '+(n?t(s.count===n?'full':'fruits',{a:s.count,n}):t('jump',{i:moves.length,n:moves.length})));
      button(t('replay'),()=>begin(index),actions);
      button(nextLabel(),next,actions,'primary');
    } else {
      if(page==='pause'){
        pages.append(poster(false));
        textBlock(label()+'  ·  '+t('jump',{i:moves.length+1,n:level.gates.length}));
        if(window.BooplandFeed)textBlock(window.BooplandFeed.saveNote,true);
        button(t('restart'),()=>begin(index),actions);
      }
      button(t('resume'),()=>closeSheet(),actions,'primary');
    }
  }
  function openSheet(name) {
    if(!page)lastFocus=document.activeElement;
    page=name;modal.dataset.page=name;populateSheet();
    if(!modal.open)modal.showModal();
    const target=modal.querySelector('.primary')||modal.querySelector('[aria-current]')||$('close');
    target.focus({preventScroll:true});
    modal.scrollTop=0;
  }
  function closeSheet(focus=true){
    if(page){
      page='';modal.close();
      if(focus&&lastFocus?.isConnected)lastFocus.focus({preventScroll:true});
    }
    lastTime=0;wake();
  }
  $('reset').onclick=()=>begin(index);
  $('launch').onclick=launch;$('undo').onclick=undo;$('hint').onclick=hint;
  $('pause').onclick=()=>openSheet('pause');$('help').onclick=()=>openSheet('help');
  $('book').onclick=()=>openSheet('book');
  $('close').onclick=()=>closeSheet();
  modal.addEventListener('cancel',e=>{e.preventDefault();closeSheet();});
  modal.addEventListener('click',e=>{
    if(e.target===modal)closeSheet();
  });
  $('inner').onclick=()=>select(partner,0);$('outer').onclick=()=>select(partner,1);
  function hitTarget(e){
    if(!geometry||!idle())return null;
    const b=scene.getBoundingClientRect(),g=geometry;
    const x=(e.clientX-b.left-g.center)*g.sign/g.scale, y=(e.clientY-b.top-g.floor)/g.scale;
    if(Math.abs(x-g.spotX)<88 && y<=g.stand+22&&y>=g.stand-147)return 'jump';
    if(!level.fixed&&x<-20&&x>-220&&Math.abs(y+100)<Math.max(57,24/g.scale))return x<-105?1:0;
    return null;
  }
  scene.addEventListener('pointermove',e=>{scene.style.cursor=hitTarget(e)==null?'default':'pointer';});
  scene.addEventListener('click',e=>{
    const hit=hitTarget(e);
    if(hit==='jump')launch();
    else if(hit!=null)select(partner,hit);
  });
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.shiftKey||e.metaKey||e.ctrlKey||e.repeat)return;
    const k=e.key.toLowerCase();
    if(page){if(k==='p'&&page==='pause')closeSheet();return;}
    if([' ','enter'].includes(k)&&e.target.closest('a,button')&&e.target.matches(':focus-visible')&&
       !(k===' '&&e.target.matches('.animal,#inner,#outer,#hint')))return;
    if(k==='escape'||k==='p'){if(!cleared())openSheet('pause');}
    else if(k==='r')begin(index);
    else if(k==='z')undo();
    else if(k==='h')hint();
    else if(k===' '||k==='enter')launch();
    else if(!idle())return;
    else if(k==='arrowleft'||k==='arrowright'){
      const list=options(),at=list.indexOf(partner);
      select(list[(at+(k==='arrowleft'?-1:1)+list.length)%list.length],spot);
      document.activeElement.blur();
    }else if(k==='arrowup'||k==='arrowdown'){
      select(partner,k==='arrowup'?1:0);document.activeElement.blur();
    }else if(/^[1-5]$/.test(k)&&options()[+k-1]){
      select(options()[+k-1],spot);document.activeElement.blur();
    }else return;
    e.preventDefault();
  });
  function suspend(){
    save(true);lastTime=0;
    if(frame)cancelAnimationFrame(frame);frame=0;
    if(!page&&elapsed!=null)openSheet('pause');
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else refresh();});
  window.addEventListener('blur',suspend);
  window.addEventListener('focus',refresh);
  window.addEventListener('pagehide',suspend);
  window.addEventListener('pageshow',refresh);
  window.addEventListener('boopland:languagechange',()=>{
    update(true);if(page)openSheet(page);
  });
  new ResizeObserver(refresh).observe(scene);
  reduced.addEventListener('change',refresh);
  const paper=Art.page(196,196), p=paper.getContext('2d');
  p.fillStyle='#a58b6c06';p.fillRect(0,0,196,196);Art.tooth(p,93);
  document.documentElement.style.setProperty('--grain','url('+paper.toDataURL()+')');
  restore();index=window.BooplandFeed?.pick(levels.length)??index;
  rebuild();wake();
})();
