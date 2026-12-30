(() => {
  'use strict';
  if (!window.BooplandProgress) return;
  const localProgress = window.BooplandProgress({
    merge(next, other) {
      if (Array.isArray(other.done)) next.done = [...new Set([...next.done,
        ...other.done.filter(i => Number.isInteger(i) && i >= 0 && i < puzzles.length)])];
    }
  });
  // The shared loader already presents a retry for any failed startup script.
  if (!window.BooplandI18n || !window.Isles || !window.Biscuit || !window.IsleTable || !window.Pantry) return;
  const $ = q=>document.querySelector(q);
  const {t}=BooplandI18n, {puzzles,arenas}=Isles, {board,start,step,rank,cells,score}=Biscuit;
  const sheet=$('dialog'), modeBtns=[...document.querySelectorAll('[data-mode]')];
  const table=IsleTable.create($('#sea'),$('#targets'));
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const key='boopland.biscuit-isles.1';
  let storage, saved=false, written='';
  try {storage=window.BooplandFeed?.storage ?? localProgress;}catch {}
  const arena=(i,leap)=>leap&&Isles.leapStarts[i]||arenas[i];
  const state={leap:false,mode:0,map:0,level:0,skill:1,first:null,path:[],done:[],sound:true};
  function restore(){
    try {
      const data=JSON.parse(storage?.getItem(key));
      const valid=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
      if(!data)return;
      if(Array.isArray(data.done))state.done=[...new Set(data.done.filter(i=>valid(i,puzzles.length)))];
      state.sound=data.sound!==false;
      if(!valid(data.mode,3)||!valid(data.level,puzzles.length)||!valid(data.map,arenas.length)||
        !valid(data.skill,3)||!Array.isArray(data.path)||data.path.length>30||
        !(data.first===null || data.mode && [-1,0,1].includes(data.first)))return;
      state.leap=!!data.mode&&data.leap===true;
      for(const k of ['mode','level','map','skill','path','first'])state[k]=data[k];
    } catch {}
  }
  restore();
  state.level=window.BooplandFeed?.pick(puzzles.length) ?? state.level;
  function save(setting){
    // Do not let a stale tab rewrite a newer game just because it closed.
    const snapshot=JSON.stringify(state);
    if(saved && written===snapshot)return;
    try {
      storage?.setItem(key,snapshot,setting);
      written=snapshot;saved=!!storage;
    }catch{saved=false;}
  }
  const icon=name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
  const pad=n=>String(n).padStart(2,'0');
  const dialogPanel=$('#panel');
  let b, s, history, order, last, clock=0, tick=0, request=0, blinkTimer=0, blink=-1;
  let hover=-1, advice=-1, hint='', panel='', setup={}, fixAt=-1;
  const human=()=>state.mode===2||s.turn===0;
  const active=()=>!s.reason && human() && clock>=300 && !panel && !document.hidden;
  const ended=()=>s.reason && clock>=1250;
  const split=()=>s.reason==='split';
  const directions=()=>[-b.w,1,b.w,-1];
  const hopping=(i,from=s)=>!(b.links[from.pos[from.turn]]&(1<<i));
  const direction=(i,from=s)=>directions().indexOf((i-from.pos[from.turn])/(hopping(i,from)?2:1));
  const dir=(i,from=s)=>(hopping(i,from)?t('leap')+' · ':'')+t('d'+direction(i,from));
  const label=i=>t('move',{dir:dir(i),value:score(b,1<<i)});
  let audio;
  function enableAudio() {
    if(!state.sound)return;
    try {
      audio??=new (window.AudioContext||window.webkitAudioContext)();
      if(audio.state==='suspended')audio.resume().catch(()=>{});
    }catch{}
  }
  function sound(kind) {
    if(!state.sound||document.hidden||!audio||audio.state!=='running')return;
    const now=audio.currentTime;
    if(kind==='snap'){
      const n=Math.round(audio.sampleRate*.17),buf=audio.createBuffer(1,n,audio.sampleRate);
      const samples=buf.getChannelData(0);
      for(let i=0;i<n;i++){
        const f=i/n;
        samples[i]=(Math.random()-.5)*.26*Math.exp(-(f% .33)*17)*(1-f);
      }
      const src=audio.createBufferSource();src.buffer=buf;src.connect(audio.destination);src.start(now+.055);
    }
    const osc=audio.createOscillator(), gain=audio.createGain();
    const freq=kind==='snap'?430:kind==='pop'?540:kind==='win'?740:225;
    osc.type='sine';osc.frequency.value=freq;
    osc.frequency.exponentialRampToValueAtTime(kind==='win'?1150:freq*.48,now+.106);
    gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(.065,now+.008);
    gain.gain.exponentialRampToValueAtTime(.0001,now+(kind==='win'?.31:.126));
    osc.connect(gain).connect(audio.destination);osc.start();osc.stop(now+.32);
  }
  function sprite(id,img) {
    const c=$(id),g=c.getContext('2d');
    g.drawImage(img,0,0,c.width,c.height);
  }
  sprite('#logo',Pantry.cakes[0]);sprite('#plain',Pantry.cakes[1]);sprite('#cocoa',Pantry.cakes[3]);
  sprite('#rabbit',Pantry.actors[0][0]);sprite('#fox',Pantry.actors[1][0]);
  function resumeBoard(){
    b=state.mode?board(arena(state.map,state.leap),state.leap):board(puzzles[state.level]);
    const initial=start(b,+!!(state.mode && state.first!==null));
    s=initial;history=[s];
    for(const to of state.path){
      const next=step(b,s,to);
      if(!next){s=initial;history=[s];state.path=[];break;}
      history.push(s=next);
    }
    table.init(b);
    synchronize(false);
  }
  function fresh(){
    state.path=[];resumeBoard();dismiss();
  }
  function decision(){
    // Find the last point before the forced win was lost.
    for(let i=history.length-2;i>=0;i--){
      const h=history[i];
      if(!h.turn && rank(b,h)[0]?.v>0)return i;
    }
    return -1;
  }
  function synchronize(animate){
    advice=hover=blink=-1;hint='';
    const before=history.at(-2);
    last=before ? {who:before.turn,from:before.pos[before.turn],to:state.path.at(-1)} : null;
    order=IsleTable.countOrder(b,s);
    fixAt=!state.mode && s.reason && s.winner!==0?decision():-1;
    if(!state.mode && s.reason && s.winner===0 && !state.done.includes(state.level))state.done.push(state.level);
    clock=animate&&!reduce.matches?0:1500;
    if(!s.reason&&!human()&&clock>300)clock=300;
    save();refresh();schedule();
  }
  function go(i,computer=false) {
    if(panel||document.hidden||(computer?human():!active()))return;
    const next=step(b,s,i);if(!next)return;
    state.path.push(i);history.push(s=next);sound('snap');synchronize(true);
  }
  function backTo(index){
    state.path.length=index;history.length=index+1;s=history.at(-1);
    synchronize(false);sound('pop');
  }
  function undo(){
    if(panel)return;
    if(ended()&&fixAt>=0){backTo(fixAt);suggest();return;}
    const i=undoIndex();if(i>=0)backTo(i);
  }
  function undoIndex(){
    for(let i=history.length-2;i>=0;i--)if(state.mode===2||history[i].turn===0)return i;
    return -1;
  }
  function suggest(){
    if(!active())return;
    const best=rank(b,s)[0];
    hover=-1;advice=best.to;
    hint=best.v<0 || (!state.mode && !best.v)?'lost':'suggest';
    draw();message();
  }
  function cpu(){
    // Puzzles always defend the exact outcome. Arena opponents differ by
    // foresight. Equivalent moves vary, so a rematch can take a new route.
    const skill=state.mode===0?2:state.skill;
    const list=rank(b,s,[1,4,32][skill]);
    const pool=skill===0&&Math.random()<.42?list:list.filter(x=>x.v===list[0].v);
    go(pool[Math.floor(Math.random()*pool.length)].to,true);
  }
  function stop(){
    cancelAnimationFrame(request);clearTimeout(blinkTimer);request=0;tick=0;
  }
  function schedule(){
    stop();
    if(document.hidden||panel)return;
    if(clock<1250||!human()&&!s.reason) {
      tick=performance.now();request=requestAnimationFrame(advance);
    }else if(!reduce.matches && !s.reason) {
      blinkTimer=setTimeout(()=>{
        blink=blink<0?Math.floor(Math.random()*2):-1;draw();schedule();
      },blink<0?2200+Math.random()*2900:116);
    }
  }
  function advance(now){
    if(document.hidden||panel)return;
    const prev=clock;
    clock+=Math.max(0,Math.min(now-tick,100));tick=now;
    if(!s.reason&&!human()&&clock>=740){cpu();return;}
    if(s.reason && prev<1250 && clock>=1250)sound(s.winner===0||state.mode===2&&s.winner===1?'win':'end');
    if(prev<300&&clock>=300 || prev<1250&&clock>=1250&&s.reason)refresh();
    else if(clock<525 || s.reason || prev<525)draw();
    if(clock>=1250)schedule();
    else request=requestAnimationFrame(advance);
  }
  function draw(){
    const counts=table.paint(b,s,last,clock,order,!s.reason&&human()&&clock>=300,hover,advice,blink);
    if(split()&&clock<1250)tally(counts);
  }
  function tally(points){
    const sub=$('#sub');
    if(!sub.firstElementChild){
      sub.replaceChildren(document.createElement('span'),' : ',document.createElement('span'));
    }
    for(let i=0;i<2;i++){
      if(sub.children[i].textContent!==String(points[i]))sub.children[i].textContent=points[i];
    }
  }
  function text(sel,word){const e=$(sel);if(e.textContent!==word)e.textContent=word;}
  function control(id,name,img,visible,enabled=true) {
    const el=$('#'+id);el.hidden=!visible;el.disabled=!enabled;
    if(!visible)return;
    el.innerHTML=icon(img);const span=document.createElement('span');span.textContent=t(name);el.append(span);
  }
  function names(){
    $('#sound use').setAttribute('href','#i-'+(state.sound?'on':'off'));
    $('#sound').title=t(state.sound?'off':'on');
    $('#sound').setAttribute('aria-label',$('#sound').title);
    text('#p0 span',state.mode===2?t('p0'):t('p0')+' · '+t('you'));
    text('#p1 span',t('p1'));
    modeBtns.forEach((btn,i)=>btn.setAttribute('aria-pressed',state.mode===i?'true':'false'));
    const desc=state.mode ? t('map',{n:pad(state.map+1)})+(state.mode===1?' · '+t('skill'+state.skill):'') :
      t('chapter'+Math.floor(state.level/8))+' · '+pad(state.level+1)+' / 32';
    text('#pick span',(b.leap?'» ':'')+desc);
    $('#pick').title=t(['puzzle','solo','duo'][state.mode]);
  }
  function match(){
    const results=[state.first,s.reason?s.winner:null];
    return {a:results.filter(r=>r===0).length,b:results.filter(r=>r===1).length,n:state.first===null?1:2};
  }
  function message(){
    let line;
    const candidate=hover>=0&&active()?step(b,s,hover):null;
    if(s.reason){
      if(!ended())line=split()?t('split'):t('trap',{name:t('p'+s.turn)});
      else if(state.mode){
        const {a,b}=match();
        const result=t(a===b?'draw':a>b?'win0':'win1');
        line=state.first!==null?t('pair',{a,b,result}):t('half');
      }else if(fixAt>=0){
        const from=history[fixAt];
        line=t('mistake',{n:fixAt+1,dir:dir(rank(b,from)[0].to,from)});
      }
      else if(state.done.length===puzzles.length)line=t('complete');
      else if(!split())line=t('trap',{name:t('p'+s.turn)});
      else line=s.stray?t('loose',{n:cells(s.stray).length}):t('split');
    } else if(candidate?.reason==='split')line=t('predict',{a:candidate.points[0],b:candidate.points[1]});
    else if(candidate?.reason==='blocked')line=t('trap',{name:t('p'+candidate.turn)});
    else if(hint)line=t(hint,{dir:dir(advice)});
    else if(b.leap&&(!state.path.length||s.moves&~b.links[s.pos[s.turn]]))line=t('leapRule');
    else if(!state.mode&&!state.level)line=t('intro');
    else line=t('tip'+(state.mode?(b.chocolate?1:0):Math.floor(state.level/8)));
    $('#msg').classList.toggle('warn',hint==='lost');
    text('#msg',line);
  }
  function preview(i){
    if(!active())return;
    hover=i;draw();message();
  }
  function refresh(){
    names();
    const title=s.reason?(!ended()&&split()?'count':s.winner<0?'draw':s.winner===0&&state.mode!==2?'win':'win'+s.winner):
      state.mode===2?'turn'+s.turn:s.turn?'bot':'turn';
    text('#headline',t(title));
    $('#headline').dataset.who=s.reason?s.winner:s.turn;
    $('#sub').classList.toggle('score',split());
    if(split())tally(s.points);
    else text('#sub',s.reason?t('blocked'):state.mode?t('round',match()):t('step',{n:state.path.length+1}));
    for(let i=0;i<2;i++)$('#p'+i).classList.toggle('active',i===(s.reason?s.winner:s.turn));
    const fix=ended() && fixAt>=0;
    control('undo',fix?'fix':'undo','undo',true,undoIndex()>=0);
    control('hint','hint','hint',!s.reason&&state.mode!==2,human()&&clock>=300);
    control('reset','retry','retry',true);
    const swap=state.mode && state.first===null;
    control('next',swap?'swap':state.mode?'change':'next',swap?'swap':'next',ended()&&!fix);
    table.buttons(b,active()?s:{moves:0},label,go,preview);
    message();draw();
  }
  function next(){
    if(!ended())return;
    if(!state.mode) {
      let i=(state.level+1)%puzzles.length;
      if(state.level===puzzles.length-1 && state.done.length<puzzles.length)i=puzzles.findIndex((_,j)=>!state.done.includes(j));
      state.level=i;
    } else if(state.first===null)state.first=s.winner;
    else {state.first=null;state.map=randomMap(state.map);}
    fresh();
  }
  function randomMap(old){return (old+1+Math.floor(Math.random()*(arenas.length-1)))%arenas.length;}
  function make(tag,content,cls='',parent=dialogPanel){
    const el=document.createElement(tag);if(cls)el.className=cls;
    if(content)el.textContent=content;parent.append(el);return el;
  }
  function action(parent,caption,fn,cls=''){
    const btn=make('button',caption,cls,parent);btn.onclick=fn;return btn;
  }
  function dismiss(){
    if(!panel)return;
    panel='';sheet.close();refresh();schedule();
  }
  function open(type){
    stop();hover=-1;blink=-1;panel=type;
    setup={page:Math.floor(state.level/8),skill:state.skill,map:state.map,leap:state.leap};
    renderPanel();if(!sheet.open)sheet.showModal();
    sheet.scrollTop=0;
  }
  function renderPanel(){
    sheet.dataset.panel=panel;
    dialogPanel.replaceChildren();text('#panelTitle',t(panel));
    if(panel==='pause'){
      make('p',window.BooplandFeed?.saveNote || t(saved?'saved':'local'),'note');
      action(dialogPanel,t('continue'),dismiss,'wide primary');
      action(dialogPanel,t('retry'),fresh,'wide');
      const a=make('a',t('common.back'),'wide');a.href=BooplandI18n.withLanguage('../../games.html');
    }else if(panel==='help'){
      const row=make('div','','example'), c=make('canvas','','',row);
      c.width=720;c.height=146;
      const g=c.getContext('2d');g.scale(1.2,1.2);
      for(let i of [0,1,3,4])g.drawImage(Pantry.cakes[i===0?3:1],120*i,0,120,120);
      g.drawImage(Pantry.badge,0,0,120,120);
      g.drawImage(Pantry.actors[0][0],120,-3,120,120);
      g.translate(480,0);g.scale(-1,1);g.drawImage(Pantry.actors[1][0],0,-3,120,120);
      Pantry.bind(g);
      for(let i=0;i<8;i++)Pantry.oval(179+Math.cos(i*2.4)*(i+5)*3,58+Math.sin(i*2.4)*(i+6)*2,5,3.5,'#eeba6a','#a16736',1);
      Pantry.mark('M170 20l6 16 M200 26l-7 11 M152 38l7 6','#b87538',4);
      for(let i=1;i<=3;i++)make('p',t('how'+i));
      if(b.leap)make('p',t('leapRule'));
      if(state.mode)make('p',t('fair'));
      action(dialogPanel,t('continue'),dismiss,'wide primary');
    }else if(panel==='puzzle') {
      const line=make('div','','menu');
      for(const d of [-1,1]){
        if(d===1)make('span',t('chapter'+setup.page),'',line);
        const btn=action(line,'',()=>{setup.page=(setup.page+d+4)%4;renderPanel();});
        btn.innerHTML=icon(d===1?'next':'back');
        btn.setAttribute('aria-label',t('chapter'+((setup.page+d+4)%4)));
      }
      const grid=make('div','','levels');
      for(let j=0;j<8;j++){
        const i=setup.page*8+j, won=state.done.includes(i);
        const btn=action(grid,pad(i+1),()=>{
          if(!state.mode&&i===state.level){dismiss();return;}
          state.mode=0;state.leap=false;state.level=i;state.first=null;fresh();
        },'level'+(i===state.level?' current':'')+(won?' done':''));
        btn.dataset.level=i;btn.setAttribute('aria-label',t('level',{n:i+1})+(won?' ✓':''));
      }
      make('p',t('solved',{n:state.done.length}),'note');
      make('p',t('tip'+setup.page),'note');
    }else{
      const solo=panel==='solo';
      const config=make('div','','config'), maps=make('div','','mapList');
      if(solo){
        make('h3',t('difficulty'),'',config);const line=make('div','','choices',config);
        line.setAttribute('role','group');line.setAttribute('aria-label',t('difficulty'));
        for(let i=0;i<3;i++){
          const btn=action(line,t('skill'+i),()=>{setup.skill=i;renderPanel();$('#panel .choices .selected').focus({preventScroll:true});},i===setup.skill?'selected':'');
          btn.dataset.skill=i;btn.setAttribute('aria-pressed',String(i===setup.skill));
        }
        if(setup.skill===2)make('p',t('expert'),'note expert',config);
      }
      const hop=action(config,(setup.leap?'✓ ':'')+'» '+t('leap'),()=>{
        setup.leap=!setup.leap;renderPanel();$('#leap').focus({preventScroll:true});
      },'wide');
      hop.id='leap';hop.setAttribute('aria-pressed',String(setup.leap));
      hop.title=t('leapRule');
      if(setup.leap)make('p',t('leapRule'),'note',config);
      const menu=make('div','','menu',maps);
      make('h3',t('map',{n:pad(setup.map+1)}),'',menu);
      action(menu,t('random'),()=>{setup.map=randomMap(setup.map);renderPanel();});
      const grid=make('div','','levels',maps);
      arenas.forEach((layout,i)=>{
        const btn=action(grid,'',()=>{setup.map=i;renderPanel();$('#panel .mini.current').focus({preventScroll:true});},'level mini'+(i===setup.map?' current':''));
        btn.dataset.map=i;btn.setAttribute('aria-label',t('map',{n:i+1}));btn.setAttribute('aria-pressed',String(i===setup.map));
        const map=board(arena(i,setup.leap)), c=make('canvas','','',btn);
        c.width=map.w*22;c.height=map.h*22;
        const g=c.getContext('2d');
        for(let tile of cells(map.live)){
          g.fillStyle=tile===map.pos[0]?'#34745e':tile===map.pos[1]?'#cf522a':map.chocolate&(1<<tile)?'#8b5230':'#ffdc9b';
          g.beginPath();g.roundRect(tile%map.w*22+1,Math.floor(tile/map.w)*22+1,20,20,4);g.fill();
        }
      });
      make('p',t('fair'),'note fair');
      action(dialogPanel,t('play'),()=>{
        state.mode=solo?1:2;state.leap=setup.leap;state.skill=setup.skill;state.map=setup.map;state.first=null;fresh();
      },'wide primary');
    }
  }
  modeBtns.forEach((btn,i)=>btn.onclick=()=>open(['puzzle','solo','duo'][i]));
  $('#pick').onclick=()=>modeBtns[state.mode].click();
  $('#sound').onclick=()=>{state.sound=!state.sound;enableAudio();sound('pop');save('sound');names();};
  $('#help').onclick=()=>open('help');
  $('#pause').onclick=()=>open('pause');
  $('#close').onclick=dismiss;
  sheet.addEventListener('cancel',e=>{e.preventDefault();dismiss();});
  sheet.onclick=e=>{if(e.target===sheet)dismiss();};
  $('#reset').onclick=fresh;$('#undo').onclick=undo;$('#next').onclick=next;$('#hint').onclick=suggest;
  window.addEventListener('pointerdown',enableAudio,{once:true});
  window.addEventListener('keydown',e=>{
    if(e.repeat&&e.key==='Escape'){e.preventDefault();return}
    if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||panel)return;
    enableAudio();
    if(e.key==='Escape'){e.preventDefault();open('pause');return;}
    if(e.key.toLowerCase()==='z'){undo();return;}
    const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);
    if(d<0||!active())return;
    e.preventDefault();
    const i=cells(s.moves).find(i=>direction(i)===d);
    if(i!=null)go(i);
  });
  window.addEventListener('boopland:languagechange',()=>{refresh();if(panel)renderPanel();});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){hover=-1;stop();save();if(audio)audio.suspend().catch(()=>{});}
    else {if(audio)enableAudio();refresh();schedule();}
  });
  window.addEventListener('pagehide',()=>{stop();save();});
  window.addEventListener('pageshow',e=>{if(e.persisted){refresh();schedule();}});
  resumeBoard();
})();