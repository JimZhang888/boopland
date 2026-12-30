'use strict';
if (typeof BooplandI18n !== "undefined") BooplandI18n.register("clubDemo", {
  "zh-CN": {"skip": "跳过示范 ›","wait":"正在准备道具…","failed":"加载失败，请再点一次"},
  "en": {"skip": "Skip demo ›","wait":"Loading props…","failed":"Load failed. Tap again."},
  "ja": {"skip": "見本をスキップ ›","wait":"道具を準備中…","failed":"読み込めません。もう一度タップ"},
  "ko": {"skip": "시범 건너뛰기 ›","wait":"도구 준비 중…","failed":"로드 실패. 다시 눌러 주세요."},
  "fr": {"skip": "Passer la démo ›","wait":"Chargement…","failed":"Échec. Touchez à nouveau."},
  "de": {"skip": "Demo überspringen ›","wait":"Lade Requisiten…","failed":"Fehler. Erneut tippen."},
  "es": {"skip": "Omitir demo ›","wait":"Cargando objetos…","failed":"Error. Vuelve a tocar."},
  "pt-BR": {"skip": "Pular exemplo ›","wait":"Carregando itens…","failed":"Falha. Toque de novo."},
  "vi": {"skip": "Bỏ qua mẫu ›", "wait": "Đang chuẩn bị…", "failed": "Lỗi tải. Chạm lại."},
  "tr": {"skip": "Örneği geç ›", "wait": "Hazırlanıyor…", "failed": "Yüklenemedi. Tekrar dokun."},
  "id": {"skip": "Lewati contoh ›", "wait": "Menyiapkan alat…", "failed": "Muat gagal. Ketuk lagi."},
  "zh-TW": {"skip": "跳過示範 ›", "wait": "正在準備道具…", "failed": "載入失敗，請再點一次"},
  "ru": {"skip": "Пропустить демо ›", "wait": "Готовим предметы…", "failed": "Загрузить не удалось. Нажмите еще раз."},
  "it": {"skip": "Salta la demo ›", "wait": "Preparazione…", "failed": "Caricamento non riuscito. Toccare di nuovo."}
});
const $=id=>document.getElementById(id);
const text=(k,values)=>BooplandI18n.t('club.'+k,values);
const localProgress=window.BooplandProgress?.({
  scores:{stamps:'max'},
  merge(next,other){
    for(const k of ['best','chain'])if(Number.isSafeInteger(other[k])&&other[k]<1e7)next[k]=Math.max(next[k],other[k]);
    if(Array.isArray(other.seen))for(const action of other.seen){
      if(actions.includes(action)&&!next.seen.includes(action))next.seen.push(action);
    }
  }
});
const saveKey='boopland:three-second-club:1';
const actions=['drag','tap','swipe','drag','tap','drag','drag','tap','tap','swipe','tap','hold','drag','tap','swipe','tap','rapid','swipe','hold','tap','tap','drag','tap'];
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
let data,screenName='home',helpFrom,run,state,practice=false,album=false;
let pointer=null,frame=0,stamp=0,after=0,lead=0,lastMessage='',gain=0;
function store(){
  try{localProgress.setItem(saveKey,JSON.stringify(data));$('offline').hidden=true;}
  catch{$('offline').hidden=false}
}
function read(){
  let raw;
  try{raw=JSON.parse(localProgress.getItem(saveKey))}
  catch(e){if(e.name!=='SyntaxError')$('offline').hidden=false}
  const number=v=>Number.isSafeInteger(v)&&v>=0&&v<10000000?v:0;
  const best=number(raw?.best);
  const seen=Array.isArray(raw?.seen)?raw.seen:[];
  data={seen:[...new Set(actions.filter((a,i)=>seen.includes(a)||raw?.stamps?.[i]>0))],best,chain:Math.min(best,number(raw?.chain)),speed:[0,2,4].includes(raw?.speed)?raw.speed:0,
    stamps:Club.icons.map((_,i)=>Array.isArray(raw?.stamps)&&[1,2].includes(raw.stamps[i])?raw.stamps[i]:0)};
}
function icon(id,cls=''){
  const cv=document.createElement('canvas');cv.width=cv.height=190;cv.className=cls;
  Paint.icon(cv,id);return cv;
}
function cancelInput(){
  if(state)Club.release(state);
  const old=pointer;pointer=null;
  if(old!=null&&$('field').hasPointerCapture(old))$('field').releasePointerCapture(old);
}
let entryTicket=0,loadingMessage='';
function loading(key){
  loadingMessage=key;
  $('record').hidden=!!key;
  $('preparing').hidden=!key;
  $('preparing').textContent=key?BooplandI18n.t('clubDemo.'+key):'';
}
function cancelEntry(){
  entryTicket++;
  if(loadingMessage)loading('');
}
function enter(action){
  const ticket=++entryTicket;
  const task=Paint.items();
  if(!task){action();return}
  loading('wait');
  // A newer tap, help, or switching away cancels the navigation, not the download.
  task.then(()=>{
    if(ticket===entryTicket&&!document.hidden)action();
  },()=>{
    if(ticket===entryTicket)loading('failed');
  });
}
function show(name){
  cancelEntry();
  cancelAnimationFrame(frame);
  cancelInput();
  screenName=name;
  document.querySelectorAll('section').forEach(s=>s.hidden=s.id!==name);
  $('help').hidden=name==='rules';$('pause').hidden=name!=='stage';
  refresh();
  if(name==='rules')$('close').focus({preventScroll:true});
  else if(name==='rest')$('resume').focus({preventScroll:true});
}
function book(){
  $('relay').hidden=album;
  $('bookTitle').textContent=text(album?'album':'choose');
  $('totals').textContent=text('album')+' '+data.stamps.filter(Boolean).length+'/20  ·  '+text('star')+' '+data.stamps.filter(v=>v===2).length+'/20';
  $('selected').textContent=album?text('collect'):text('practice')+'  ·  '+[3.35,3.05,2.75,2.5,2.25][data.speed]+' s';
  [...$('speeds').children].forEach((btn,i)=>{
    btn.classList.toggle('on',i*2===data.speed);
    btn.setAttribute('aria-pressed',String(i*2===data.speed));
  });
  $('grid').replaceChildren();
  Club.icons.forEach((id,i)=>{
    const btn=document.createElement('button'),num=document.createElement('small');
    num.textContent=i+1;btn.append(icon(i===7?-1:id),num);
    btn.title=text('g'+i);
    btn.setAttribute('aria-label',(i+1)+' · '+btn.title+' · '+text(actions[i])+(data.stamps[i]?' · '+text(data.stamps[i]===2?'star':'album'):''));
    if(data.stamps[i])btn.classList.add('won');
    if(data.stamps[i]===2)btn.append(icon(37,'badge'));
    btn.onclick=()=>start(i);
    $('grid').append(btn);
  });
}
function refresh(){
  lastMessage='';
  switch(screenName){
    case 'home':
      if(loadingMessage)loading(loadingMessage);
      $('best').textContent=data.best;$('chain').textContent=data.chain;
      $('count').textContent=data.stamps.filter(Boolean).length+'/20';break;
    case 'book':book();break;
    case 'stage':hud();draw();break;
    case 'rest':$('tip').textContent=text('g'+state.id)+' · '+text(actions[state.id]);break;
    case 'result':{
      const ok=state.outcome===1;
      Paint.icon($('face'),ok||run.record?12:13);
      $('verdict').textContent=text(practice?state.why:run.record?'record':'over');
      $('learn').textContent=text(practice?'choose':'retryLast');
      $('summary').textContent=run.relay?
        text('relay')+' · '+(run.index-1+Number(ok))+' / 3\n'+text('g'+state.id):practice?text('g'+state.id)+' · '+(state.duration/1000)+' s\n'+
        (ok?text(gain===2?'star':'album')+' '+data.stamps.filter(v=>v>=(gain===2?2:1)).length+'/20':text(actions[state.id])):
        text('score')+' '+run.score+'  ·  '+text('best')+' '+data.best+'\n'+text('g'+state.id)+' · '+text(state.why);
      break;
    }
  }
}
function hud(){
  $('num').textContent=run.relay?text('relay'):practice?text('practice'):text('round',{n:run.index});
  $('score').textContent=run.relay?run.index+' / 3':practice?'#'+(state.id+1):text('score')+' '+run.score;
  $('lives').hidden=practice;
  $('lives').setAttribute('aria-label',text('hearts',{n:run.lives}));
  [...$('lives').children].forEach((cv,i)=>cv.classList.toggle('lost',i>=run.lives));
  $('prompt').textContent=text('g'+state.id);
  $('field').setAttribute('aria-label',text('g'+state.id)+' · '+text(actions[state.id]));
}
function notice(){
  const s=state,action=actions[s.id];
  let msg=action;
  if(s.outcome)msg=s.why;
  else if(s.cue&&s.flash)msg=s.cue;
  else if(s.id===22)msg=s.ready?'now':'wait';
  else if(s.id===20&&!s.ready)msg='wait';
  else if(s.id===13||s.id===15)msg=s.ready?'now':'wait';
  else if(s.id===18&&(s.warn||s.awake))msg='letgo';
  else if(s.id===4&&s.meet-s.t<=.31&&s.meet-s.t>.19&&s.jump==null)msg='now';
  else if(s.id===11&&s.z>=s.goal-.115)msg='letgo';
  else if(s.id===10&&Math.abs(s.x-s.goal)<=46)msg='now';
  const label=text(msg)+(s.outcome>0?(run.bonus?'  +1':!practice&&run.chain>1?' · '+text('streak',{n:run.chain}):''):!s.outcome&&s.need?'  '+s.n+'/'+s.need:'');
  if(label===lastMessage)return;
  lastMessage=label;
  $('notice').classList.toggle('bad',s.outcome<0||msg==='letgo'||!!(s.cue&&s.flash&&!s.outcome));
  $('msg').textContent=label;
  if(run.bonus&&s.outcome>0)$('msg').append(icon(47,'restored'));
  $('gesture').firstElementChild.style.display=s.outcome?'none':'';
  const paths={hold:'M12 3Q1 15 13 21M31 3Q42 12 34 17',swipe:'M32 10L45 10M39 4L45 10L39 16',drag:'M4 10L13 10M9 4L3 10L9 16M32 10L45 10M39 4L45 10L39 16',rapid:'M9 3L13 7M5 12L12 13M31 6L34 2M31 12L39 11',tap:'M11 5L14 8M6 13L13 14M31 6L34 2'};
  $('sign').setAttribute('d',s.outcome>0?'M7 23L18 35L41 10':s.outcome<0?'M10 10L38 38M10 38L38 10':paths[action]);
  $('sign').setAttribute('stroke-width',s.outcome?6:2.5);
}
function draw(){
  Paint.scene($('field'),state,reduced.matches&&state.outcome?300:after);
  const gesture=demo?actions[state.id]:'';
  if($('notice').dataset.demo!==gesture)$('notice').dataset.demo=gesture;
  if($('skip').hidden!==!demo)$('skip').hidden=!demo;
  const left=1-state.t;
  $('bar').style.transform='scaleX('+left+')';
  $('bar').style.backgroundColor=left<.25?'#c8644c':'#769469';
  const remaining=(left*state.duration/1000).toFixed(2)+' s';
  if($('secs').textContent!==remaining)$('secs').textContent=remaining;
  notice();
}
function start(id){
  practice=id!=null;
  run={score:0,chain:0,lives:3,index:0,deck:[],record:false};
  run.relay=id>=20;
  next(run.relay?20:id);
}
let demo=0;
function skipDemo(){
  if(!demo)return;
  demo=0;
  data.seen.push(actions[state.id]);store();
  stamp=performance.now();
  draw();
}
function next(id){
  if(!practice){
    if(!run.deck.length||run.index%20===0)run.deck=Club.deck(run.deck.slice(-4));
    id=run.deck[run.index%20];
  }
  state=Club.round(id,practice?data.speed:Math.min(4,Math.floor(run.index/5)));
  run.index++;run.bonus=false;gain=0;after=0;lead=320;
  demo=run.relay||data.seen.includes(actions[id])?0:1650;
  show('stage');stamp=performance.now();frame=requestAnimationFrame(loop);
}
function settle(){
  cancelInput();
  if(run.relay){hud();return;}
  if(state.outcome>0){
    gain=state.level===4?2:1;
    data.stamps[state.id]=Math.max(gain,data.stamps[state.id]);
    if(!practice){
      run.score++;run.chain++;
      if(run.lives<3&&run.chain%8===0){run.lives++;run.bonus=true}
      if(run.score>data.best){run.record=true;data.best=run.score}
      data.chain=Math.max(data.chain,run.chain);
    }
    store();
  }else if(!practice){run.lives--;run.chain=0}
  hud();
}
function loop(now){
  let dt=Club.clamp(now-stamp,0,100);stamp=now;
  if(state.outcome){
    after+=dt;
    if(after>=(state.outcome>0?720:1030)){
      if(run.relay&&state.outcome>0&&state.id<22)next(state.id+1);
      else if(practice||!run.lives)show('result');else next();
      return;
    }
  }else{
    if(demo){
      if(dt<demo){demo-=dt;frame=requestAnimationFrame(loop);return}
      skipDemo();dt=0;
    }
    if(lead>0){let part=Math.min(lead,dt);lead-=part;dt-=part}
    while(dt>0&&!state.outcome){
      const step=Math.min(10,dt);Club.update(state,step);dt-=step;
    }
    if(state.outcome)settle();
  }
  draw();frame=requestAnimationFrame(loop);
}
function pause(){
  cancelEntry();
  if(screenName==='stage')show('rest');
}
function resume(){
  if(screenName!=='rest')return;
  if(!state.outcome)lead=320;
  show('stage');stamp=performance.now();frame=requestAnimationFrame(loop);
}
function input(e){
  if(screenName!=='stage'||state.outcome||!e.isPrimary)return;
  const kind=e.type.slice(7);
  if(kind==='down'){
    if(pointer!==null||e.button!==0)return;
    skipDemo();
    pointer=e.pointerId;$('field').setPointerCapture(pointer);lead=0;
  }
  if(e.pointerId!==pointer)return;
  if(kind==='cancel'){cancelInput();return}
  const b=$('field').getBoundingClientRect();
  Club.input(state,kind,(e.clientX-b.left)*400/b.width,(e.clientY-b.top)*360/b.height);
  if(kind==='up')pointer=null;
  if(state.outcome){settle();draw()}
}
// Chrome may omit the compatibility click immediately after a fast drag.
// Accept one stationary touch ending on the same button. Cancel its delayed click.
function buttonTouches(){
  const main=document.querySelector('main');
  let pending=null;
  main.addEventListener('touchstart',e=>{
    const button=e.target.closest('button');
    const t=e.changedTouches[0];
    pending=button&&e.touches.length===1?{button,id:t.identifier,x:t.clientX,y:t.clientY}:null;
  },{passive:true});
  main.addEventListener('touchcancel',()=>{pending=null},{passive:true});
  main.addEventListener('touchend',e=>{
    const hit=pending;pending=null;
    if(!hit||!e.cancelable)return;
    e.preventDefault();
    const t=e.changedTouches[0];
    if(hit.id!==t.identifier||Math.hypot(t.clientX-hit.x,t.clientY-hit.y)>18)return;
    if(document.elementFromPoint(t.clientX,t.clientY)?.closest('button')===hit.button)hit.button.click();
  },{passive:false});
}
function init(){
  buttonTouches();
  $('skip').onclick=skipDemo;
  read();
  document.querySelectorAll('[data-art]').forEach(cv=>{cv.width=cv.height=+cv.dataset.art===15?600:120;Paint.icon(cv,+cv.dataset.art)});
  Paint.hero($('hero'));
  for(const event of ['pointerdown','pointermove','pointerup','pointercancel'])$('field').addEventListener(event,input);
  $('field').onlostpointercapture=e=>{if(pointer===e.pointerId)cancelInput()};
  $('field').oncontextmenu=e=>e.preventDefault();
  $('start').onclick=()=>enter(()=>start());
  $('relay').onclick=()=>start(20);
  $('practice').onclick=()=>enter(()=>{album=false;show('book')});
  $('album').onclick=()=>enter(()=>{album=true;show('book')});
  $('learn').onclick=()=>{if(practice)show('book');else start(state.id)};
  [...$('speeds').children].forEach((btn,i)=>btn.onclick=()=>{data.speed=i*2;store();book()});
  $('retry').onclick=$('restart').onclick=()=>start(practice?state.id:null);
  document.querySelectorAll('[data-menu]').forEach(b=>b.onclick=()=>show('home'));
  $('pause').onclick=pause;$('resume').onclick=resume;
  $('help').onclick=()=>{pause();helpFrom=screenName;show('rules')};
  function closeHelp(){show(helpFrom);$('help').focus({preventScroll:true})}
  $('close').onclick=closeHelp;
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  window.addEventListener('blur',pause);
  window.addEventListener('pagehide',pause);
  window.addEventListener('boopland:languagechange',refresh);
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape'||e.repeat)return;
    if(screenName==='rules')closeHelp();
    else if(screenName==='rest')resume();
    else if(screenName==='stage')pause();
    else show('home');
  });
  show('home');document.querySelector('main').hidden=false;
}
if(typeof Paint!=='undefined'&&Paint)window.BooplandLoader?.waitFor(Paint.loaded.then(init));
