(()=>{
'use strict';
const $=s=>document.querySelector(s), lang=window.BooplandI18n,t=(key,v)=>lang.t('marble.'+key,v);
const {levels,turns,tile,fit,run}=Marble,total=levels.length-1;
const board=$('#board'), scene=Atelier.scene(board),book=$('#book');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const paths={
 back:'M20 12H4l7-7M4 12l7 7',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3.1 3.1 0 1 1 5 2.5q-2 1.2-2 2.6M12 17h.1',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q6 7 0 14',
 mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6',
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 spin:'M6 8a10 5.8 0 1 1-1 8M6 3v5H1M12 9v8',
 view:'M2 12l10-7 10 7-10 7zM2 6l4-3M22 6l-4-3M2 18l4 3M22 18l-4 3',
 free:'M2 8l9-5 10 5v9l-9 5-10-5zM2 8l10 5 9-5M12 13v9M7 5l9 5',
 rise:'M2 17l10 5 10-5M2 12l10 5 10-5M2 7l10-5 10 5-10 5z',
 more:'M2 12h19m-6-6 6 6-6 6',
 clock:'M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M10 1h4M12 8v5l4 2',
 undo:'M9 4L3 10l6 6M4 10h9q8 0 8 9',
 redo:'M15 4l6 6-6 6M20 10h-9q-8 0-8 9',
 erase:'M3 13l10-10q1-1 2 0l6 6q1 1 0 2l-9 9H8l-5-5q-1-1 0-2M8 8l8 8M10 20h12',
 reset:'M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6',
 hint:'M9 17c0-3-4-4-4-8a7 7 0 1 1 14 0c0 4-4 5-4 8zM10 20h4M11 22h2M10 10l2 2 2-2M12 12v5',
 close:'M6 6l12 12M18 6L6 18',
 run:'M6 4q0-1 1 0l13 8-13 8q-1 1-1 0z',pause:'M7 5v14h3V5zM15 5v14h3V5z',
 stop:'M5 5h14v14H5z',next:'M3 12h17M13 5l7 7-7 7',
 edit:'M4 16L16 4l4 4L8 20H4zM13 7l4 4M13 20h8',
};
function icon(el,key){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',paths[key]);
  if(['run','stop','pause'].includes(key))path.setAttribute('fill','currentColor');
  svg.append(path);el.querySelector('svg')?.remove();el.prepend(svg);
}
document.querySelectorAll('[data-ic]').forEach(el=>icon(el,el.dataset.ic));
function label(el,str){el.title=str;el.setAttribute('aria-label',str)}
function pressed(el,v){el.setAttribute('aria-pressed',String(v))}
function button(parent,text,cb){
  const el=document.createElement('button');el.textContent=text;el.onclick=cb;parent.append(el);return el;
}
function tag(parent,name,s=''){
  const el=document.createElement(name);el.textContent=s;parent.append(el);return el;
}
function picture(parent,k){
  const cv=tag(parent,'canvas');cv.width=206;cv.height=156;
  Atelier.icon(cv,k);return cv;
}
for(const [id,key] of [['#logo','logo'],['#bell canvas','B'],['#goal canvas','F']])Atelier.icon($(id),key);
const key='boopland:marble-works:1:';
let canSave=true;
function load(k){try{return JSON.parse((window.BooplandFeed?.storage??localStorage).getItem(key+k))}catch{return null}}
function save(k,v){try{(window.BooplandFeed?.storage??localStorage).setItem(key+k,JSON.stringify(v))}catch{canSave=false}}
const has=(k)=>k&&Object.hasOwn(b.stock,k);
let id,b,a,delay,history=[],future=[],picked,usesHint,angle=0,topView=false,page=0,high=0,mode='edit',
  hint,guide=-1,hover=-1,focus=-1,flash,drag,pop,paused=false,speed=1,trial,time=0,prev=0,raf=0,bookKind;
let orbit=null;
let audio,muted=load('mute')===true;
function enableAudio(){
  if(muted)return;
  try{
    if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();
    if(audio.state==='suspended')audio.resume().catch(()=>{});
  }catch{}
}
document.addEventListener('pointerdown',enableAudio);
document.addEventListener('keydown',enableAudio);
function sound(k){
  if(!audio||muted||document.hidden||audio.state!=='running')return;
  const config={B:[1220,.8,.06],F:[690,.26,.048],J:[192,.24,.05],G:[380,.15,.038],bad:[157,.18,.062],tap:[520,.065,.035],roll:[280,.038,.016],start:[350,.15,.04]};
  const [f,len,vol]=config[k]||config.tap;
  for(let n=0;n<(k==='B'?3:1);n++){
    const z=audio.createOscillator(),g=audio.createGain(),u=audio.currentTime;
    z.type=k==='B'||k==='F'?'sine':'triangle';
    z.frequency.setValueAtTime(f*[1,2.65,4.2][n],u);
    if(k!=='B')z.frequency.exponentialRampToValueAtTime(f*(k==='J'?3:k==='F'?1.26:.55),u+len);
    g.gain.setValueAtTime(.0001,u);g.gain.linearRampToValueAtTime(vol/(1+2*n),u+.005);
    g.gain.exponentialRampToValueAtTime(.0001,u+len);z.connect(g);g.connect(audio.destination);z.start(u);z.stop(u+len);
  }
}
function left(k,arr=a){
  return b.stock[k]-arr.filter(p=>p&&!p.f&&p.k===k).length;
}
function goodDraft(v){
  return v&&Array.isArray(v.a)&&v.a.length===b.a.length&&Number.isInteger(v.delay)&&v.delay>=0&&v.delay<=5&&
    v.a.every((p,i)=>b.a[i]?.f?true:p===null||p&&!p.f&&typeof p.k==='string'&&has(p.k)&&
    Number.isInteger(p.d)&&p.d>=0&&p.d<turns(p.k)&&[0,1].includes(p.h)&&
    (p.k==='H'?p.h===0:b.free||p.h===b.high[i]))&&
    Object.keys(b.stock).every(k=>left(k,v.a)>=0);
}
function state(){return {a,delay,usesHint}}
function persist(){save('board'+id,state());save('last',id)}
function restore(v){
  a=v.a.map((p,i)=>b.a[i]?.f?b.a[i]:p?tile(p.k,p.d,p.h):null);
  delay=v.delay;usesHint=!!v.usesHint;
}
function enter(n){
  cancelDrag();orbit=null;book.close();id=n;b=levels[n];history=[];future=[];angle=0;topView=false;page=high=0;
  picked=null;focus=-1;speed=1;
  const draft=load('board'+n);
  restore(goodDraft(draft)?draft:{a:b.a,delay:0});
  save('last',n);scene.setup(b,angle,topView);edit();
}
function clear(){
  hint=pop=flash=null;hover=-1;guide=-1;
}
function edit(){
  clear();mode='edit';trial=null;time=0;prev=0;paused=false;refresh();
}
function choose(){
  if(picked==='erase')return;
  const list=options();
  if(!list.includes(picked)||left(picked)<=0)picked=list.find(k=>left(k)>0)??null;
}
function options(){return b.free?Object.keys(b.stock).slice(page*5,page*5+5):Object.keys(b.stock)}
function change(arr,d=delay,hinted=usesHint,i=-1){
  history.push(state());if(history.length>100)history.shift();future=[];
  a=arr;delay=d;usesHint=hinted;clear();trial=null;mode='edit';time=0;
  persist();sound('tap');spark(i);refresh();
}
function spark(i,ok=true){if(i>=0&&!reduced.matches){flash={i,ok,t:0,born:performance.now()};requestDraw()}}
function tell(msg,values,bad=false){
  pop={msg,values,bad};message();
}
function message(){
  const el=$('#info');
  let s=t(b.tip),tone='';
  if(mode==='edit'){
    if(id===0&&a[2])s=t(a[2].d===1?'ready':'twist');
    if(id===1&&a[7]?.d===1&&a[17]?.d===3)s=t('ready');
    if(picked==='erase')s=t('remove');
    if(hint)s=t('hinted',{name:hint.p?t(hint.p.k):t('erase')});
    if(pop){s=t(pop.msg,pop.values);tone=pop.bad?'bad':''}
  }else if(mode==='win'){
    const n=a.filter(p=>p&&!p.f).length;
    s=(!b.free&&!usesHint&&n<=b.guide.length?'★ ':'')+t(b.free?'built':'won',{n});tone='good';
  }else if(mode==='fail'){
    s=t(trial.why);tone='bad';
  }else{
    s=t(paused?'paused':'running');
    const ring=trial.events.filter(e=>e.t<=time&&e.k==='B').at(-1);
    if(!paused&&ring&&time-ring.t<=3&&a.some(p=>p?.k==='G'))s=t('open',{n:Math.max(0,Math.ceil(3-(time-ring.t)))});
  }
  el.dataset.tone=tone;el.firstElementChild.textContent=s;
}
function counts(){
  for(const [sel,k] of [['#bell','B'],['#goal','F']]){
    let all=a.filter(p=>p?.k===k).length;
    const done=new Set(trial?.events.filter(e=>e.t<=time&&e.k===k).map(e=>e.i)).size;
    if(!b.free&&k==='B')all=b.a.filter(p=>p?.k===k&&p.f).length+(b.stock.B||0);
    const el=$(sel);el.hidden=k==='B'&&!all;el.classList.toggle('done',done===all&&all>0);
    el.querySelector('b').textContent=done+'/'+all;label(el,t(k)+' '+done+'/'+all);
  }
}
function tray(){
  const el=$('#tray');el.replaceChildren();
  const list=options();
  el.dataset.n=list.length;el.style.setProperty('--n',list.length);
  for(const k of list){
    const btn=button(el,'',()=>{
      if(skipClick===btn){skipClick=null;return}
      picked=k;clear();sound('tap');refresh();if(b.free||btn.clientWidth<64)tell('chosen',{name:t(k)});
    });
    btn.className='part';btn.dataset.k=k;
    btn.disabled=left(k)<=0;pressed(btn,picked===k);label(btn,t(k));
    picture(btn,k);tag(btn,'span',t(k));
    if(!b.free||b.stock[k]<=2)tag(btn,'b','×'+left(k));
    btn.addEventListener('pointerdown',e=>{if(!btn.disabled)startDrag(e,-1,k)});
  }
}
function refresh(){
  choose();
  const editing=mode==='edit',moving=mode==='run',hasBlue=a.some(p=>p?.k==='U');
  $('#levels b').textContent=b.free?'∞':(id+1)+' / '+total;
  $('#name').textContent=t(b.free?'free':'n'+id);
  $('#free span').textContent=t(b.free?'levels':'free');icon($('#free'),b.free?'grid':'free');
  icon($('#sound'),muted?'mute':'sound');label($('#sound'),t(muted?'unmute':'sound'));
  for(const k of ['levels','spin','view','help','close','undo','redo','erase','reset','hint','edit','rerun','speed','clock','more','rise'])label($('#'+k),t(k));
  $('#undo').disabled=!history.length;$('#redo').disabled=!future.length;
  $('#hint').hidden=b.free;$('#hint span').textContent=t(hint?'apply':'hint');
  pressed($('#hint'),!!hint);pressed($('#erase'),picked==='erase');pressed($('#view'),topView);
  $('#erase').disabled=!a.some(p=>p&&!p.f)&&picked!=='erase';
  $('#actions').hidden=$('#railbox').hidden=!editing;
  $('#transport').hidden=editing;$('#clock').hidden=!hasBlue;
  $('#clock span').textContent='+'+delay+' / 5';
  $('#rise').hidden=$('#more').hidden=!b.free;
  $('#rise b').textContent=high?'Ⅱ':'Ⅰ';pressed($('#rise'),high);
  $('#more b').textContent=(page+1)+'/2';
  $('#toolname').hidden=b.free;
  const next=mode==='win'&&!b.free;
  const main=moving?'stop':mode==='fail'?'stop':b.free&&mode==='win'?'rerun':next?id===total-1?'levels':'next':'run';
  $('#run span').textContent=t(main);icon($('#run'),mode==='fail'?'edit':main==='rerun'?'reset':main==='levels'?'grid':main);
  $('#edit').hidden=mode!=='win';
  $('#speed').textContent=speed+'×';
  $('#rerun').hidden=mode==='win'&&b.free;
  $('#pause').hidden=!moving;
  icon($('#pause'),paused?'run':'pause');label($('#pause'),t(paused?'resume':'pause'));
  if(editing){
    guide=id===0&&!a[2]&&!hint&&picked!=='erase'?2:-1;
    tray();
  }else meter();
  counts();message();draw();
}
function orient(k,i,arr=a){
  return fit(b,arr,i,k,k==='H'?0:b.free?high:b.high[i]);
}
function draw(){
  const preview=mode==='edit'&&hover>=0&&!a[hover]&&picked&&picked!=='erase'&&guide!==hover&&!hint?orient(picked,hover):null;
  scene.render({a,trial,time,hint,hover,guide,preview,delay,flash,focus,error:mode==='fail'?trial.i:-1});
}
function meter(){
  const beat=Math.floor(time),all=trial.t;
  $('#beat').textContent=t('beat',{n:beat});
  $('#meter div').style.width=(all?100*time/all:100)+'%';
}
function requestDraw(){if(!raf&&!document.hidden)raf=requestAnimationFrame(frame)}
function frame(now){
  raf=0;
  if(orbit){
    const u=Math.min(1,Math.max(0,(now-orbit.start)/340)),s=u*u*(3-2*u);
    if(u===1){orbit=null;scene.setup(b,angle,topView)}
    else{
      const current=orbit.from.map((v,i)=>v+(orbit.to[i]-v)*s);
      scene.setup(b,angle,topView,current);requestDraw();
    }
  }
  if(mode==='run'&&!paused&&!book.open&&!document.hidden){
    const last=time;
    time=Math.min(trial.t,time+(prev?Math.min(65,now-prev):0)*speed/430);prev=now;
    for(const e of trial.events)if(e.t>last&&e.t<=time){sound(e.k);spark(e.i)}
    if(Math.floor(time)>Math.floor(last)){
      if(!trial.events.some(e=>e.t===Math.floor(time)))sound('roll');
      counts();message();
    }
    meter();
    if(time>=trial.t)finish();else requestDraw();
  }
  if(flash){
    flash.t=Math.max(0,(now-flash.born)/360);
    if(flash.t>=1)flash=null;else requestDraw();
  }
  draw();
}
function launch(){
  cancelDrag();clear();focus=-1;
  trial=run(b,a,delay);prev=time=0;paused=false;mode='run';sound('start');refresh();requestDraw();
}
function finish(){
  if(trial.why){
    mode='fail';sound('bad');spark(trial.i,false);
  }else{
    mode='win';
    const score=!usesHint&&a.filter(p=>p&&!p.f).length<=b.guide.length?2:1;
    if(!b.free)save('done'+id,Math.max(score,load('done'+id)===2?2:0));
    spark(trial.balls[0].at);
  }
  refresh();
}
function pause(){
  if(mode!=='run')return;
  paused=!paused;prev=0;refresh();requestDraw();
}
function suggest(){
  if(!['edit','fail'].includes(mode)||b.free)return;
  if(mode==='fail')edit();
  if(hint){apply();return}
  clear();picked=null;
  const correct=(i,p)=>p.k===a[i]?.k&&p.d===a[i].d;
  const next=b.guide.find(([i,p])=>!correct(i,p));
  if(next){
    if(!usesHint){usesHint=true;persist()}
    const [i,p]=next;
    if(!left(p.k)&&a[i]?.k!==p.k){
      hint={i:a.findIndex((q,j)=>q&&!q.f&&q.k===p.k&&!b.guide.some(([index,item])=>index===j&&correct(j,item))),p:null};
    }else hint={i,p};
  }else if(run(b,a,delay).why){
    const stray=a.findIndex((p,i)=>p&&!p.f&&!b.guide.some(([j])=>i===j));
    if(stray>=0){usesHint=true;persist();hint={i:stray,p:null}}
    else{change(a,b.delay,true);tell('timed',{n:delay});return}
  }else{tell('ready');return}
  refresh();
}
function apply(){
  const arr=a.slice(),i=hint.i;arr[i]=hint.p;
  change(arr,delay,true,i);
}
function put(i,remove=false){
  if(i<0||mode==='run')return;
  if(mode!=='edit')edit();
  const p=a[i],arr=a.slice();
  if(hint?.i===i&&!remove){apply();return}
  if(p?.f){
    if(p.k==='U'){clock();return}
    tell('fixed',{name:t(p.k)});return;
  }
  if(remove||picked==='erase'){
    if(!p)return;arr[i]=null;
  }else if(p){
    if(turns(p.k)===1){tell('fixedPart',{name:t(p.k)});return}
    arr[i]={...p,d:(p.d+1)%turns(p.k)};
  }else if(picked&&left(picked)>0)arr[i]=orient(picked,i);
  else{tell('empty',{},true);return}
  change(arr,delay,usesHint,i);
}
function clock(){change(a,(delay+1)%6);tell('timed',{n:delay})}
function travel(from,to){
  if(!from.length||mode==='run')return;
  to.push(state());restore(from.pop());persist();edit();sound('tap');
}
function open(kind){
  cancelDrag();bookKind=kind;prev=0;
  $('#book h2').textContent=t(kind);
  const el=$('#pages');el.replaceChildren();
  if(kind==='levels'){
    const grid=tag(el,'div');grid.className='grid';
    let done=0,stars=0;
    for(let j=0;j<total;j++){
      const btn=button(grid,j+1,()=>enter(j)),rank=load('done'+j);
      label(btn,(j+1)+' · '+t('n'+j));pressed(btn,id===j);
      if(rank){tag(btn,'small',rank===2?'★':'✓');done++;if(rank===2)stars++}
    }
    const row=tag(el,'div');row.className='row';
    const sb=button(row,t('free'),()=>enter(total));icon(sb,'free');
    tag(row,'strong','✓ '+done+' / '+total+'　★ '+stars);
    tag(el,'p',t('stars'));
    if(window.BooplandFeed||!canSave)tag(el,'p',window.BooplandFeed?.saveNote??t('temporary'));
  }else{
    for(const [k,word] of [['F','goal'],['L','how'],['H','slope'],['J','jump'],['B','gate'],['X','cross'],['U','clockHelp'],['R','buildHelp']]){
      const row=tag(el,'div');row.className='row';picture(row,k);tag(row,'p',t(word));
    }
    tag(el,'p',t('shortcuts'));
  }
  if(!book.open)book.showModal();
  book.scrollTop=0;
}
book.addEventListener('close',()=>{prev=0;requestDraw()});
book.addEventListener('click',e=>{
  const r=book.getBoundingClientRect();
  if(e.target===book&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))book.close();
});
function rotate(top){
  const from=Atelier.camera(angle,topView);
  if(top)topView=!topView;else angle=(angle+1)%4;
  const to=Atelier.camera(angle,topView);
  if(to[0]<from[0]-Math.PI)to[0]+=2*Math.PI;
  if(reduced.matches||orbit||mode==='run'){
    orbit=null;scene.setup(b,angle,topView);
  }else{
    orbit={from,to,start:performance.now()};requestDraw();
  }
  refresh();
}
const actions={
  run(){if(mode==='run'||mode==='fail')edit();else if(mode==='win'&&!b.free){if(id===total-1)open('levels');else enter(id+1)}else launch()},
  pause,rerun:launch,edit,clock,speed(){speed=speed===1?2:speed===2 ? .5 : 1;refresh()},
  hint:suggest,spin:()=>rotate(false),view:()=>rotate(true),undo:()=>travel(history,future),redo:()=>travel(future,history),
  erase(){clear();picked=picked==='erase'?null:'erase';refresh()},
  more(){clear();page=1-page;picked=null;refresh()},
  rise(){clear();high=1-high;refresh();tell(high?'upper':'lower')},
  reset(){picked=null;change(b.a,0,false)},
  sound(){
    muted=!muted;save('mute',muted);
    if(muted)audio?.suspend().catch(()=>{});else enableAudio();
    refresh();
  },
  levels:()=>open('levels'),free(){if(b.free)open('levels');else enter(total)},
  help:()=>open('help'),close:()=>book.close()
};
for(const [name,fn] of Object.entries(actions))$('#'+name).onclick=fn;
let skipClick=null;
function pick(e){
  if(orbit){orbit=null;scene.setup(b,angle,topView);draw()}
  const rect=board.getBoundingClientRect();
  return scene.pick(e.clientX-rect.left,e.clientY-rect.top,a);
}
function startDrag(e,i,k){
  if(e.button!==0||drag||mode==='run'||!e.isPrimary)return;
  skipClick=null;focus=-1;
  drag={target:e.currentTarget,pointer:e.pointerId,x:e.clientX,y:e.clientY,i,k,active:false};
  e.currentTarget.setPointerCapture(e.pointerId);
}
function cancelDrag(){drag=null;$('#drag').hidden=true;hover=-1}
board.addEventListener('pointerdown',e=>{
  const i=pick(e);
  if(i>=0)startDrag(e,i,a[i]?.f||picked==='erase'?null:a[i]?.k);
});
window.addEventListener('pointermove',e=>{
  if(!drag){
    if(!orbit&&mode==='edit'&&e.target===board&&e.pointerType==='mouse'){
      const next=pick(e);if(next!==hover){hover=next;draw()}
    }
    return;
  }
  if(e.pointerId!==drag.pointer)return;
  if(!drag.active&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>9){
    drag.active=true;
    if(drag.k){
      Atelier.icon($('#drag'),drag.k);$('#drag').hidden=false;
    }
  }
  if(drag.active&&drag.k){
    $('#drag').style.left=e.clientX+'px';$('#drag').style.top=e.clientY+'px';
    hover=pick(e);draw();
  }
});
board.addEventListener('pointerleave',()=>{if(!drag&&hover>=0){hover=-1;draw()}});
window.addEventListener('pointerup',e=>{
  if(!drag||drag.pointer!==e.pointerId)return;
  const {active,i,k,target}=drag,j=pick(e);
  cancelDrag();
  if(!active){if(i>=0)put(i);return}
  if(i<0)skipClick=target;
  if(j>=0&&j!==i&&k&&!a[j]?.f){
    const arr=a.slice();
    if(i>=0)arr[i]=null;
    arr[j]=orient(k,j,arr);
    change(arr,delay,usesHint,j);
  }else draw();
});
window.addEventListener('pointercancel',()=>{cancelDrag();draw()});
board.addEventListener('contextmenu',e=>{e.preventDefault();cancelDrag();put(pick(e),true)});
window.addEventListener('keydown',e=>{
  if(book.open||e.altKey||e.repeat)return;
  const key=e.key.toLowerCase();
  if(key==='escape'&&mode!=='edit'){edit();return}
  if(key==='z'&&(e.metaKey||e.ctrlKey)){e.preventDefault();e.shiftKey?actions.redo():actions.undo();return}
  if(e.ctrlKey||e.metaKey)return;
  if(e.code==='Space'&&!e.target.closest('button,a')){
    e.preventDefault();mode==='run'?pause():actions.run();return;
  }
  if(mode==='run')return;
  if(key==='h'){suggest();return}
  if(key==='r'&&focus>=0){put(focus);return}
  if(e.target!==board)return;
  const d=['arrowright','arrowdown','arrowleft','arrowup'].indexOf(key);
  if(d>=0){
    e.preventDefault();
    let next=focus<0?0:Marble.step(b,focus,(d+4-angle)%4);
    if(next>=0)focus=next;draw();
  }
  if(focus>=0&&['enter','delete','backspace'].includes(key)){e.preventDefault();put(focus,key!=='enter')}
});
board.addEventListener('blur',()=>{if(focus!==-1){focus=-1;draw()}});
window.addEventListener('boopland:languagechange',()=>{refresh();if(book.open)open(bookKind)});
function visibility(){
  cancelDrag();prev=0;
  if(document.hidden){
    cancelAnimationFrame(raf);raf=0;audio?.suspend().catch(()=>{});
  }else{if(!muted&&audio)enableAudio();requestDraw()}
}
window.addEventListener('pagehide',()=>{audio?.suspend().catch(()=>{});prev=0});
window.addEventListener('pageshow',visibility);
document.addEventListener('visibilitychange',visibility);
const last=load('last');
enter(window.BooplandFeed?.pick(total)??(Number.isInteger(last)&&last>=0&&last<=total?last:0));
new ResizeObserver(()=>{scene.setup(b,angle,topView);draw()}).observe(board);
})();
