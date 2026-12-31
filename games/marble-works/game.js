(()=>{
'use strict';
const $=s=>document.querySelector(s), lang=window.BooplandI18n,t=(key,v)=>lang.t('marble.'+key,v);
const {turns,tile,fit,run,repairs}=Marble,total=Marble.levels.length-1;
const levels=Marble.levels.concat(repairs);
const letters='ABCDE';
const board=$('#board'), scene=Atelier.scene(board),book=$('#book');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const paths={
 low:'M2 7l10-5 10 5-10 5zM2 13l10 5 10-5M2 17l10 5 10-5',
 high:'M2 17l10 5 10-5-10-5zM2 11l10-5 10 5M2 7l10-5 10 5',
 compare:'M2 6h5m4 0h11M2 18h11m4 0h5M9 3v6m6 6v6M3 12h18',
 trace:'M4 18h10a4 4 0 0 0 0-8H9a3 3 0 0 1 0-6h10M16 1l3 3-3 3M5 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
 previousBeat:'M18 5l-10 7 10 7zM5 5v14',
 nextBeat:'M6 5l10 7-10 7zM19 5v14',
 minus:'M5 12h14',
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
  if(el.dataset.drawn===key)return;
  el.dataset.drawn=key;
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
const recovery=new Map();
// Version 1 placed the sandbox in slot 20. Keep that slot reserved forever.
const slot=n=>n>total?'gear-'+(n-total):n===total?20:n<20?n:n+1;
function load(k){if(recovery.has(k))return recovery.get(k);try{return JSON.parse((window.BooplandFeed?.storage??window.BooplandStorage??localStorage).getItem(key+k))}catch{return null}}
function save(k,v){try{(window.BooplandFeed?.storage??window.BooplandStorage??localStorage).setItem(key+k,JSON.stringify(v))}catch{canSave=false;recovery.set(k,v);return}recovery.delete(k);canSave=recovery.size===0}
let id,b,a,delay,history=[],future=[],picked,usesHint,angle=0,topView=false,page=0,high=0,mode='edit',
  hint,guide=-1,hover=-1,focus=-1,flash,drag,pop,paused=false,speed=1,trial,time=0,prev=0,raf=0,bookKind;
let orbit=null,fault=-1,traceOn=false,routes=null,celebration=null,best=null;
let layer=-1,study=null;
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
  const config={B:[1220,.8,.06],F:[690,.26,.048],J:[192,.24,.05],D:[810,.32,.04],G:[380,.15,.038],bad:[157,.18,.062],tap:[520,.065,.035],roll:[280,.038,.016],start:[350,.15,.04]};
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
function left(k,arr=a,board=b){
  return board.stock[k]-arr.filter(p=>p&&!p.f&&p.k===k).length;
}
function goodDraft(v,index=id){
  const board=levels[index];
  if(board.gears)return Array.isArray(v?.a)&&v.a.length===board.a.length&&
    Number.isInteger(v.delay)&&v.delay>=0&&v.delay<=5&&v.a.every((p,i)=>{
      const base=board.a[i];
      return base ? p?.k===base.k&&p.h===base.h&&Number.isInteger(p.d)&&p.d>=0&&p.d<turns(p.k) : !p;
    });
  return v&&Array.isArray(v.a)&&v.a.length===board.a.length&&Number.isInteger(v.delay)&&v.delay>=0&&v.delay<=5&&
    v.a.every((p,i)=>board.a[i]?.f?true:p===null||p&&!p.f&&typeof p.k==='string'&&Object.hasOwn(board.stock,p.k)&&
    Number.isInteger(p.d)&&p.d>=0&&p.d<turns(p.k)&&[0,1].includes(p.h)&&
    ('HY'.includes(p.k)?p.h===0:board.free||p.h===board.high[i]))&&
    Object.keys(board.stock).every(k=>left(k,v.a,board)>=0||(k==='X'&&[11,14,17,19].includes(index)&&left(k,v.a,board)===-1));
}
function pointsFor(index){
  return recordForBoard(index)?.points??0;
}
function recordForBoard(index=id){
  const board=levels[index];
  if(board.free)return null;
  const v=load('record'+index);
  if(!goodDraft(v,index))return null;
  const fixed=v.a.map((p,i)=>board.a[i]?.f?board.a[i]:p);
  const check=Marble.score(board,fixed,run(board,fixed,v.delay),v.usesHint);
  return check&&check.points===v.points?{...v,a:fixed,...check}:null;
}
function recordScore(){
  const result=Marble.score(b,a,trial,usesHint);
  const old=recordForBoard();
  result.improved=!old||result.points>old.points;
  if(result.improved&&old)result.gain=result.points-old.points;
  const tie=old&&result.points===old.points;
  if(result.improved||tie&&(result.parts<old.parts||result.parts===old.parts&&result.beats<old.beats)){
    save('record'+id,{...state(),points:result.points});
  }
  best=recordForBoard();
  return result;
}
function advice(result){
  if(result.parts>b.guide.length)return t('trim',{n:result.parts-b.guide.length});
  if(result.beats>b.beats)return t('faster',{n:result.beats-b.beats});
  return result.values[3]?t('perfect'):t('unaided');
}
function paintResult(result){
  const el=$('#result');
  el.hidden=!result;$('#info > span').hidden=!!result;
  if(!result)return;
  Atelier.medal(el.querySelector('canvas'),result.grade);
  const main=el.querySelector('strong');main.textContent=result.points+' / 100';
  if(result.improved)tag(main,'em',t('record')+(result.gain?' +'+result.gain:''));
  else tag(main,'em',t('best',{n:best?.points??result.points}));
  el.querySelector('small').textContent=advice(result);
  el.title=t('score');
  el.setAttribute('aria-label',t('score')+' · '+result.grade+' · '+main.textContent+' · '+advice(result));
}
function scorePage(el){
  const earned=mode==='win'?trial.score:null,shown=earned||best;
  const title=tag(el,'div');title.className='scoreHead';
  if(shown){
    const emblem=tag(title,'canvas');emblem.width=emblem.height=224;
    Atelier.medal(emblem,shown.grade);
  }
  const headline=tag(title,'div');
  tag(headline,'small',t('n'+id)+(earned?' · '+t('thisRun'):best?' · '+t('best',{n:best.points}):''));
  tag(headline,'strong',shown?shown.points+' / 100':t('targets'));
  if(earned)tag(headline,'small',t('best',{n:best.points}));
  const rows=['pass','partsBonus','paceBonus','soloBonus'],max=[60,15,15,10];
  rows.forEach((key,j)=>{
    const value=shown?shown.values[j]:max[j];
    const line=tag(el,'div');line.className='criterion';
    tag(line,'span',t(key,{n:j===1?b.guide.length:b.beats}));
    const bar=tag(line,'i');bar.style.setProperty('--filled',100*value/max[j]+'%');
    tag(line,'strong',shown?value+' / '+max[j]:'+'+max[j]);
  });
  if(shown){
    const note=tag(el,'p',t('resultStats',{parts:shown.parts,beats:shown.beats})+(shown.points===100?'':' · '+advice(shown)));
    note.className='gradeNote';
  }
  tag(el,'p',t('formula'));
  const grades=tag(el,'div');grades.className='grades';
  for(const line of ['S 100','A 90–99','B 80–89','C 60–79'])tag(grades,'b',line);
  if(best){
    const row=tag(el,'div');row.className='row scoreActions';
    const recall=button(row,t('recall'),()=>{
      book.close();picked=null;
      change(best.a,best.delay,usesHint||!!best.usesHint);tell('restored');
    });
    recall.id='recall';icon(recall,'undo');
    const reset=button(row,t('newTry'),()=>{book.close();actions.reset()});
    reset.id='newTry';icon(reset,'reset');
  }
}
function albumPage(el){
  tag(el,'p',t('albumGuide'));
  for(let j=1;j<=3;j++){
    const slotKey='model'+j,v=load(slotKey),filled=goodDraft(v);
    const row=tag(el,'div');row.className='model';
    tag(row,'b','0'+j);
    if(filled){
      const preview=tag(row,'canvas');
      preview.setAttribute('aria-hidden','true');
      requestAnimationFrame(()=>{
        if(!preview.isConnected||!preview.clientWidth)return;
        const mini=Atelier.scene(preview);
        mini.setup(levels[total],0,false);mini.render({a:v.a});
      });
    }else tag(row,'small',t('vacant'));
    const controls=tag(row,'div');
    let confirm=false;
    const store=button(controls,t('keep'),()=>{
      if(filled&&!confirm){confirm=true;store.textContent=t('replace');return}
      save(slotKey,state());open('album');
    });
    store.className='keep';
    if(filled){
      const use=button(controls,t('load'),()=>{
        book.close();page=high=0;picked=null;
        change(v.a,v.delay,false);tell('restored');
      });
      use.className='load';
    }
  }
}
function state(){return {a,delay,usesHint}}
function persist(){save('board'+slot(id),state());save('last',slot(id))}
function restore(v){
  a=v.a.map((p,i)=>b.a[i]?.f?b.a[i]:p?tile(p.k,p.d,p.h):null);
  delay=v.delay;usesHint=!!v.usesHint;
}
function enter(n){
  cancelDrag();orbit=null;book.close();id=n;b=levels[n];history=[];future=[];angle=0;topView=false;page=high=0;
  picked=null;focus=-1;speed=1;
  const draft=load('board'+slot(n));
  restore(goodDraft(draft)?draft:{a:b.a,delay:0});
  best=recordForBoard();traceOn=false;layer=-1;
  save('last',slot(n));scene.setup(b,angle,topView);edit();
}
function clear(){
  hint=pop=flash=routes=celebration=null;hover=-1;guide=fault=-1;
}
function edit(keepFault=false){
  const last=keepFault&&mode==='fail'?trial:null;
  clear();
  if(last){fault=last.i;pop={msg:reason(last),values:{n:last.diff},bad:true}}
  mode='edit';study=trial=null;time=0;prev=0;paused=false;refresh();
}
function choose(){
  if(picked==='erase')return;
  const list=options();
  if(!list.includes(picked)||left(picked)<=0)picked=list.find(k=>left(k)>0)??null;
}
function options(){return b.free?Object.keys(b.stock).slice(page*6,page*6+6):Object.keys(b.stock)}
function change(arr,d=delay,hinted=usesHint,i=-1){
  history.push(state());if(history.length>100)history.shift();future=[];
  a=arr;delay=d;usesHint=hinted;clear();study=trial=null;mode='edit';time=0;
  if(layer>=0&&a[i]&&!('HY'.includes(a[i].k)))layer=a[i].h;
  persist();sound('tap');spark(i);refresh();
}
function spark(i,ok=true){
  if(i<0||reduced.matches)return;
  const indices=[i];
  if(mode==='edit'&&b.gears?.includes(i))indices.push(b.gears[(b.gears.indexOf(i)+1)%b.gears.length]);
  flash={indices,ok,t:0,born:performance.now()};requestDraw();
}
function reason(result){
  return result.why==='height'&&a[result.i]?.k==='Y'&&!a[result.i].f?'turnBridge':result.why;
}
function tell(msg,values,bad=false){
  pop={msg,values,bad};message();
}
function message(){
  const el=$('#info');
  paintResult(mode==='win'&&trial.score);
  let s=t(b.tip),tone='';
  if(mode==='edit'){
    if(id===0&&a[2])s=t(a[2].d===1?'ready':'twist');
    if(id===1&&a[7]?.d===1&&a[17]?.d===3)s=t('ready');
    if(id===20&&a[12]?.k==='Y'&&a[12].d===0)s=t('ready');
    if(traceOn)s=t('traceGuide');
    if(picked==='erase')s=t('remove');
    if(hint)s=t('hinted',{name:hint.p?t(hint.p.k):t('erase')});
    if(pop){s=t(pop.msg,pop.values?.part?{name:t(pop.values.part)}:pop.values);tone=pop.bad?'bad':''}
  }else if(mode==='win'){
    const n=a.filter(p=>p&&!p.f).length;
    s=b.gears?t('repaired'):(!b.free&&!usesHint&&n<=b.guide.length?'★ ':'')+t(b.free?'built':'won',{n});tone='good';
  }else if(mode==='fail'||study){
    s=trial.why?t(reason(trial),{n:trial.diff}):t(trial.synced?'matched':'ready');
    tone=trial.why?'bad':'good';
  }else{
    s=t(paused?'paused':'running');
    const ring=trial.events.filter(e=>e.t<=time&&e.k==='B').at(-1);
    if(!paused&&ring&&time-ring.t<3&&a.some(p=>p?.k==='G'))s=t('open',{n:Math.ceil(3-(time-ring.t))});
    const hits=trial.events.filter(e=>e.k==='D'&&time>=e.t&&time<e.t+1);
    if(hits.length===2){s=t('matched');tone='sync'}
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
  const el=$('#tray'),list=options();
  if(b.gears){
    const n=b.gears.length;
    if(el.dataset.list==='gear'+id)return;
    el.replaceChildren();el.dataset.list='gear'+id;el.dataset.n=n;
    el.style.setProperty('--n',n);
    b.gears.forEach((i,j)=>{
      const pair=button(el,letters[j]+'↷'+letters[(j+1)%n],()=>put(i));
      pair.dataset.gear=j;pair.className='gear';
      label(pair,t(a[i].k)+' · '+pair.textContent);
    });
    return;
  }
  const rebuild=el.dataset.list!==list.join('');
  if(rebuild){el.replaceChildren();el.dataset.list=list.join('')}
  el.dataset.n=list.length;el.style.setProperty('--n',list.length);
  for(const k of list){
    const btn=rebuild?button(el,'',()=>{
      if(skipClick===btn){skipClick=null;return}
      picked=k;clear();sound('tap');refresh();if(b.free||btn.clientWidth<64)tell('chosen',{part:k});
    }):el.querySelector('[data-k="'+k+'"]');
    btn.className='part';btn.dataset.k=k;
    btn.disabled=left(k)<=0;pressed(btn,picked===k);label(btn,t(k));
    if(rebuild){
      picture(btn,k);tag(btn,'span');tag(btn,'b');
      btn.addEventListener('pointerdown',e=>{if(!btn.disabled)startDrag(e,-1,k)});
    }
    btn.querySelector('span').textContent=t(k);
    btn.querySelector('b').hidden=b.free&&b.stock[k]>2;
    btn.querySelector('b').textContent='×'+Math.max(0,left(k));
  }
}
function refresh(){
  choose();
  const editing=mode==='edit',moving=mode==='run',hasBlue=a.some(p=>p?.k==='U');
  const dual=hasBlue&&a.some(p=>p?.k==='R');
  $('#levels b').textContent=b.gears?(id-total)+' / '+repairs.length:b.free?'∞':(id+1)+' / '+total;
  $('#name').textContent=t(b.gears?'repairs':b.free?'free':'n'+id);
  label($('#free'),t(b.free?'levels':'free'));
  $('#free span').textContent=t(b.free?'levels':'free');icon($('#free'),b.free?'grid':'free');
  icon($('#sound'),muted?'mute':'sound');label($('#sound'),t(muted?'unmute':'sound'));
  for(const k of ['levels','spin','view','trace','previousBeat','nextBeat','help','close','undo','redo','erase','reset','edit','rerun','speed','earlier','more','rise','low','high'])label($('#'+k),t(k));
  $('#planes').hidden=!(b.free||b.high.filter(Boolean).length>1||b.guide.some(([,p])=>'HY'.includes(p.k)));
  pressed($('#low'),layer===0);pressed($('#high'),layer===1);
  $('#compare').hidden=!dual;
  $('#inspect').hidden=!dual||mode!=='fail'||!trial.t;
  for(const k of ['compare','inspect'])label($('#'+k),t('compare')+' · '+t('compareHelp'));
  $('#bench').hidden=$('#cancelBench').hidden=!study;
  label(board,t(study?'visitHelp':'board'));
  label($('#cancelBench'),t('cancelBench'));
  label($('#backBeat'),t('previousBeat'));label($('#forwardBeat'),t('nextBeat'));
  $('#undo').disabled=!history.length;$('#redo').disabled=!future.length;
  const hintLabel=t(hint?'apply':'hint');
  $('#hint').hidden=b.free;$('#hint span').textContent=hintLabel;label($('#hint'),hintLabel);
  pressed($('#hint'),!!hint);pressed($('#erase'),picked==='erase');pressed($('#view'),topView);
  $('#erase').hidden=!!b.gears;
  $('#erase').disabled=!a.some(p=>p&&!p.f)&&picked!=='erase';
  $('#actions').hidden=$('#railbox').hidden=!editing;
  const par=$('#par'),used=a.filter(p=>p&&!p.f).length;
  par.dataset.caption=b.free?'':t('score');
  par.textContent=b.gears?(load('fixed'+id)?'✓ ':'')+'⚙ '+(id-total):b.free?t('album'):(usesHint?'☆':'★')+' '+used+' / '+b.guide.length;
  if(best)tag(par,'b',best.grade+' '+best.points);
  par.classList.toggle('over',usesHint||used>b.guide.length);
  label(par,b.gears?t('repairs'):b.free?t('album'):t('score')+' · '+par.textContent);
  pressed($('#trace'),traceOn);
  $('#transport').hidden=editing||!!study;$('#earlier').hidden=$('#clock').hidden=!hasBlue;
  $('#earlier').disabled=!delay;
  $('#clock span').textContent='+'+delay+(b.free&&!b.gears?'':' / 5');
  if(hasBlue)label($('#clock'),t('timed',{n:delay})+' '+t('clockHelp'));
  $('#rise').hidden=$('#more').hidden=!b.free||!!b.gears;
  $('#rise b').textContent=high?'Ⅱ':'Ⅰ';pressed($('#rise'),high);
  $('#more b').textContent=(page+1)+'/2';
  $('#toolname').hidden=b.free;
  const next=mode==='win'&&(!b.free||b.gears);
  const main=moving||mode==='fail'?'stop':b.free&&!b.gears&&mode==='win'?'rerun':next?id===total-1||id===levels.length-1?'levels':'next':'run';
  $('#run span').textContent=t(main);icon($('#run'),mode==='fail'?'edit':main==='rerun'?'reset':main==='levels'?'grid':main);
  if(study)$('#run span').textContent+='  +'+study.delay;
  $('#edit').hidden=mode!=='win';
  $('#speed').textContent=speed+'×';
  $('#rerun').hidden=mode==='win'&&b.free;
  $('#pause').hidden=!moving;
  icon($('#pause'),paused?'run':'pause');label($('#pause'),t(paused?'resume':'pause'));
  if(editing){
    guide=id===0&&!a[2]&&!hint&&picked!=='erase'?2:-1;
    tray();
  }else if(study)showTiming();
  else meter();
  counts();message();draw();
}
function orient(k,i,arr=a){
  return fit(b,arr,i,k,'HY'.includes(k)?0:b.free?high:b.high[i]);
}
function draw(){
  const active=drag?.active&&drag.k,kind=active||picked;
  let preview=null;
  if(mode==='edit'&&hover>=0&&kind&&kind!=='erase'&&!hint){
    if(active&&hover!==drag.i&&!a[hover]?.f)preview=dropPart(drag,hover);
    else if(!active&&!a[hover]&&guide!==hover)preview=orient(kind,hover);
  }
  const offset=study?.delay??delay;
  if(traceOn&&!routes)routes=Marble.trace(b,a,offset);
  const error=mode==='fail'||study?.beats[study.at].fault?trial.i:fault;
  scene.render({a,trial,routes:traceOn?routes:null,celebration,time,hint,hover,guide,preview,delay:offset,flash,focus,error,plane:layer});
  return preview;
}
// Audition a delay without changing the draft, undo history, or best score.
// Only the Run button commits the chosen launch and starts real playback.
function compare(d=delay){
  cancelDrag();clear();focus=-1;
  study={...Marble.timing(b,a,d),delay:d};
  study.at=study.focus;
  trial=study.trial;
  mode='study';prev=0;refresh();
}
const marks={B:'●',D:'◆',J:'↗',X:'╋',G:'▮',F:'⚑',R:'▶',U:'▶'};
function mark(node){
  if(!node)return '';
  return node.skip?'⌒':node.k==='Y'?(node.h?'Ⅱ':'Ⅰ'):marks[node.k]||'·';
}
function showTiming(){
  const {beats,delay}=study,strip=$('#lanes'),slider=$('#scrub');
  const hasGate=a.some(p=>p?.k==='G');
  slider.min=0;slider.max=Math.min(16,beats.length-1);slider.disabled=beats.length===1;
  label(slider,t('compareHelp'));
  const offsets=$('#offsets');label(offsets,t('clockHelp'));
  for(let d=0;d<=5;d++){
    const el=offsets.children[d]||button(offsets,'+'+d,()=>compare(d));
    label(el,t('timed',{n:d}));pressed(el,d===delay);
  }
  strip.replaceChildren();
  strip.classList.toggle('dense',beats.length>13);
  for(const [n,beat] of beats.entries()){
    const col=tag(strip,'div');
    const num=tag(col,'small',n);
    if(hasGate&&beat.ring&&n<=beat.ring.t+3)num.className='window';
    for(const [j,lane] of beat.lanes.entries()){
      const blocked=beat.fault&&(trial.why==='clash'||trial.blocked===trial.balls[j].k);
      const item=tag(col,'b',blocked?'×':mark(lane));item.className=lane?.k||'';
    }
    if(beat.fault)col.className='blocked';
  }
  selectBeat(study.at);
}
function selectBeat(n){
  const {beats}=study;
  const at=study.at=Math.max(0,Math.min(n,beats.length-1));
  const {lanes,ring,fault,time:instant}=beats[at];
  time=instant;
  $('#backBeat').disabled=at===0;
  $('#forwardBeat').disabled=at===beats.length-1;
  const strip=$('#lanes'),slider=$('#scrub'),reading=$('#reading');
  // Long custom layouts keep a readable window. Change the window only
  // when stepping past its edge, never under a dragging finger.
  if(beats.length>17){
    if(at<Number(slider.min)||at>Number(slider.max)){
      slider.min=Math.max(0,Math.min(at-8,beats.length-17));slider.max=Number(slider.min)+16;
    }
    Array.from(strip.children).forEach((el,i)=>{el.hidden=i<slider.min||i>slider.max});
  }
  strip.querySelector('.selected')?.classList.remove('selected');
  strip.children[at].classList.add('selected');
  // The range thumb traverses centre to centre, including after a resize.
  slider.value=at;slider.style.setProperty('--cell',100/Math.min(17,beats.length)+'%');
  reading.replaceChildren();
  const beat=t('beat',{n:at});
  const title=tag(reading,'strong',beat);
  if(ring&&(at<=ring.t+3||fault&&trial.why==='closed')&&a.some(p=>p?.k==='G')){
    tag(title,'small',' ● '+ring.t+' → '+(ring.t+1)+'–'+(ring.t+3)+(at>ring.t+3?' ×':''));
  }
  const summary=[beat];
  for(const [j,node] of lanes.entries()){
    const ball=trial.balls[j],name=t(ball.k);
    let what;
    if(fault&&trial.blocked===ball.k)what='× '+(a[trial.i]?t(a[trial.i].k):'');
    else if(!node)what=at<ball.start?'…':ball.done?t('F'):'–';
    else if(node.skip)what=t('J');
    else if(node.k===ball.k)what='▶';
    else what=t(node.k)+(node.k==='Y'?' '+mark(node):'');
    const line=tag(reading,'span',what);
    line.className=ball.k;label(line,name+' · '+what);summary.push(line.title);
  }
  if(fault)summary.push(t(reason(trial)));
  slider.setAttribute('aria-valuetext',summary.join(' '));
}
function scrub(n){if(study){selectBeat(n);counts();draw()}}
$('#scrub').oninput=e=>scrub(Number(e.target.value));
function meter(){
  const n=time>=trial.t&&Marble.impact(trial)?Math.ceil(time):Math.floor(time);
  const beat=t('beat',{n}),slider=$('#meter');
  if($('#beat').textContent!==beat){$('#beat').textContent=beat;slider.setAttribute('aria-valuetext',beat)}
  $('#previousBeat').disabled=time<=0;
  $('#nextBeat').disabled=time>=trial.t;
  slider.value=time;
  slider.style.setProperty('--pct',(trial.t?100*time/trial.t:0)+'%');
}
function timeline(){
  const slider=$('#meter'),ticks=$('#ticks');
  slider.max=trial.t||1;slider.disabled=!trial.t;ticks.replaceChildren();
  for(const e of trial.events){
    if(e.t>trial.t||!'BDG'.includes(e.k))continue;
    const pin=tag(ticks,'i');pin.className=e.k;pin.style.left=(100*e.t/trial.t)+'%';
  }
}
$('#meter').oninput=e=>seek(Number(e.target.value));
function seek(target){
  if(!trial||!trial.t)return;
  time=Math.max(0,Math.min(trial.t,target));
  prev=0;flash=celebration=null;
  if(mode!=='run'||!paused){mode='run';paused=true;refresh()}
  else{meter();message();counts();draw()}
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
    if(time>=trial.t){finish();return}
    requestDraw();
  }
  if(celebration){
    celebration.t=Math.max(0,(now-celebration.born)/910);
    if(celebration.t>=1)celebration=null;else requestDraw();
  }
  if(flash){
    flash.t=Math.max(0,(now-flash.born)/360);
    if(flash.t>=1)flash=null;else requestDraw();
  }
  draw();
}
function launch(){
  if(study&&delay!==study.delay)change(a,study.delay);
  study=null;cancelDrag();clear();focus=-1;
  trial=run(b,a,delay);timeline();prev=time=0;paused=false;mode='run';sound('start');refresh();requestDraw();
}
function finish(){
  if(trial.why){
    mode='fail';picked=picked==='erase'?null:picked;sound('bad');spark(trial.i,false);
  }else{
    mode='win';
    if(b.gears)save('fixed'+id,true);
    if(!b.free&&!trial.score){
      const rank=!usesHint&&a.filter(p=>p&&!p.f).length<=b.guide.length?2:1;
      save('done'+id,Math.max(rank,load('done'+id)===2?2:0));
      trial.score=recordScore();
    }
    if(!reduced.matches)celebration={t:0,born:performance.now()};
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
  if(!run(b,a,delay).why){tell('ready');return}
  clear();picked=null;
  const correct=(i,p)=>p.k===a[i]?.k&&p.d===a[i].d;
  const next=b.guide.find(([i,p])=>!correct(i,p));
  // A hint belongs to this attempt, including its undo and redo history.
  if(!usesHint){
    usesHint=true;
    for(const v of [...history,...future])v.usesHint=true;
    persist();
  }
  if(next){
    const [i,p]=next;
    if(!left(p.k)&&a[i]?.k!==p.k){
      hint={i:a.findIndex((q,j)=>q&&!q.f&&q.k===p.k&&!b.guide.some(([index,item])=>index===j&&correct(j,item))),p:null};
    }else hint={i,p};
  }else{
    const stray=a.findIndex((p,i)=>p&&!p.f&&!b.guide.some(([j])=>i===j));
    if(stray>=0)hint={i:stray,p:null};
    else{change(a,b.delay,true);tell('timed',{n:delay});return}
  }
  refresh();
}
function apply(){
  const arr=a.slice(),i=hint.i;arr[i]=hint.p;
  change(arr,delay,true,i);
}
function put(i,remove=false){
  if(i<0||mode==='run'||study)return;
  if(mode!=='edit')edit();
  const p=a[i],arr=a.slice();
  if(layer>=0&&p&&!('YHO'.includes(p.k))&&p.h!==layer){
    layer=p.h;refresh();tell(layer?'high':'low');return;
  }
  if(hint?.i===i&&!remove){apply();return}
  if(p?.f){
    if(p.k==='U'){clock();return}
    tell('fixed',{part:p.k});return;
  }
  if(b.gears){
    if(remove||!p){tell('pairRule');return}
    change(Marble.rotatePair(b,a,i),delay,false,i);
    return;
  }
  if(remove||picked==='erase'){
    if(!p)return;arr[i]=null;
  }else if(p){
    if(turns(p.k)===1){tell('fixedPart',{part:p.k});return}
    arr[i]={...p,d:(p.d+1)%turns(p.k)};
  }else if(picked&&left(picked)>0)arr[i]=orient(picked,i);
  else{tell('empty',{},true);return}
  change(arr,delay,usesHint,i);
}
function clock(step=1){change(a,(delay+step+6)%6);tell('timed',{n:delay})}
function travel(from,to){
  if(!from.length||mode==='run')return;
  to.push(state());restore(from.pop());persist();edit();sound('tap');
}
function open(kind){
  cancelDrag();bookKind=kind;prev=0;
  $('#book h2').textContent=t(kind);
  const el=$('#pages');el.replaceChildren();
  if(kind==='score')scorePage(el);
  else if(kind==='album')albumPage(el);
  else if(kind==='repairs'){
    tag(el,'p',t('pairRule'));
    const grid=tag(el,'div');grid.className='grid gears';
    repairs.forEach((_,j)=>{
      const n=total+1+j,btn=button(grid,String(j+1),()=>enter(n));
      btn.dataset.repair=j;pressed(btn,id===n);
      if(load('fixed'+n))tag(btn,'small','✓');
    });
    button(el,t('levels'),()=>open('levels')).className='repairLink';
  }
  else if(kind==='levels'){
    const row=tag(el,'div');row.className='row summary';
    const sb=button(row,t('free'),()=>enter(total));icon(sb,'free');
    const ranks=Array.from({length:total},(_,j)=>load('done'+j));
    tag(row,'strong','✓ '+ranks.filter(v=>v===1||v===2).length+' / '+total+'　★ '+ranks.filter(v=>v===2).length);
    const gears=button(el,'⚙ '+t('repairs')+' · '+repairs.length,()=>open('repairs'));
    gears.className='repairLink';
    const points=levels.slice(0,total).map((_,i)=>pointsFor(i));
    const totalRow=tag(el,'div');totalRow.className='totalRow';
    const sum=points.reduce((s,v)=>s+v,0),mastered=sum===total*100;
    if(mastered){
      totalRow.classList.add('mastered');
      const seal=tag(totalRow,'canvas');seal.width=seal.height=176;
      Atelier.medal(seal,'S');
    }
    tag(totalRow,'span',t(mastered?'mastery':'sum'));
    tag(totalRow,'b',sum+' / '+(total*100));
    // Offer a replay of a cleared board with room for improvement.
    const replay=points.reduce((idx,v,j)=>
      (ranks[j]===1||ranks[j]===2)&&v<100&&(idx<0||v<points[idx])?j:idx,-1);
    if(replay>=0){
      const play=button(el,t('improve',{n:replay+1}),()=>enter(replay));
      play.id='improve';icon(play,'next');
    }
    for(let first=0;first<total;first+=10){
      const title=tag(el,'h3',t('chapter'+first/10));
      const chapter=ranks.slice(first,first+10);
      const chapterPoints=points.slice(first,first+10).reduce((s,v)=>s+v,0);
      if(chapterPoints===chapter.length*100)title.className='mastered';
      tag(title,'small','✓ '+chapter.filter(v=>v===1||v===2).length+'/'+chapter.length+'　'+chapterPoints+'/'+chapter.length*100);
      const grid=tag(el,'div');grid.className='grid';
      for(let j=first;j<first+chapter.length;j++){
        const btn=button(grid,j+1,()=>enter(j)),rank=ranks[j];
        label(btn,(j+1)+' · '+t('n'+j)+(points[j]?' · '+t('best',{n:points[j]}):''));pressed(btn,id===j);
        if(points[j])tag(btn,'b',points[j]).className='levelScore';
        if(rank===1||rank===2)tag(btn,'small',rank===2?'★':'✓');
      }
    }
    tag(el,'p',t('stars'));
    tag(el,'p',t('totalGuide'));
    if(window.BooplandFeed||!canSave)tag(el,'p',window.BooplandFeed?.saveNote??t('temporary'));
  }else{
    for(const [k,word] of [['F','goal'],['L','how'],['H','slope'],['J','jump'],['B','gate'],['X','cross'],['Y','bridge'],['D','sync'],['U','clockHelp'],['R','buildHelp']]){
      const row=tag(el,'div');row.className='row';picture(row,k);tag(row,'p',t(word));
    }
    for(const key of ['layersHelp','traceGuide','compareHelp','visitHelp','seek','formula','shortcuts'])tag(el,'p',t(key));
  }
  if(kind!=='levels'&&(window.BooplandFeed||!canSave))tag(el,'p',window.BooplandFeed?.saveNote??t('temporary'));
  if(!book.open)book.showModal();
  book.scrollTop=0;
  const current=el.querySelector('.grid button[aria-pressed=true]');
  if(current&&!(mode==='win'&&id===total-1)&&current.offsetTop+current.offsetHeight>book.clientHeight)book.scrollTop=current.offsetTop-book.clientHeight*.55;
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
function isolate(n){
  layer=layer===n?-1:n;
  if(mode==='edit')pop=layer<0?null:{msg:layer?'high':'low'};
  refresh();
}
const actions={
  low:()=>isolate(0),high:()=>isolate(1),
  compare:()=>compare(),inspect:()=>compare(),cancelBench:()=>edit(),
  backBeat:()=>scrub(study.at-1),forwardBeat:()=>scrub(study.at+1),
  run(){if(mode==='run'||mode==='fail')edit(true);else if(mode==='win'&&b.gears){if(id===levels.length-1)open('repairs');else enter(id+1)}else if(mode==='win'&&!b.free){if(id===total-1)open('levels');else enter(id+1)}else launch()},
  par:()=>open(b.gears?'repairs':b.free?'album':'score'),result:()=>open('score'),
  previousBeat:()=>seek(Math.ceil(time)-1),nextBeat:()=>seek(Math.floor(time)+1),
  trace(){traceOn=!traceOn;pop=null;refresh()},
  pause,rerun:launch,edit,clock:()=>clock(),earlier:()=>clock(-1),speed(){speed=speed===1?2:speed===2 ? .5 : 1;refresh()},
  hint:suggest,spin:()=>rotate(false),view:()=>rotate(true),undo:()=>travel(history,future),redo:()=>travel(future,history),
  erase(){clear();picked=picked==='erase'?null:'erase';refresh()},
  more(){clear();page=1-page;picked=null;refresh()},
  rise(){clear();high=1-high;if(layer>=0)layer=high;refresh();tell(high?'upper':'lower')},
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
  if(e.button!==0||drag||mode==='run'||study||!e.isPrimary)return;
  skipClick=null;focus=-1;
  drag={target:e.currentTarget,pointer:e.pointerId,touch:e.pointerType!=='mouse',x:e.clientX,y:e.clientY,i,k,active:false};
  e.currentTarget.setPointerCapture(e.pointerId);
}
function dropPart({i,k},j){
  const rest=a.slice();if(i>=0)rest[i]=null;
  if(b.free&&i>=0)return a[i];
  return orient(k,j,rest);
}
function cancelDrag(){drag=null;$('#drag').hidden=$('#loupe').hidden=true;hover=-1}
// Use the board's own pixels so the magnified socket follows height, orientation
// and the snapped preview. Keep it clear of the fingertip on short screens.
function dragPreview(e,preview){
  const lens=$('#loupe'),badge=$('#drag'),i=hover;
  const show=drag.touch&&i>=0;
  badge.hidden=show;lens.hidden=!show;
  if(!show){
    badge.style.left=e.clientX+'px';badge.style.top=e.clientY+'px';return;
  }
  const rect=board.getBoundingClientRect(),[u,v]=scene.center(i,a,preview??a[i]);
  const magnify=Math.max(1.5,Math.min(2.8,b.w*63/rect.width));
  const crop=112/magnify,rx=board.width/rect.width,ry=board.height/rect.height;
  const ctx=lens.getContext('2d');
  ctx.clearRect(0,0,240,240);
  ctx.drawImage(board,(u-crop/2)*rx,(v-crop/2)*ry,crop*rx,crop*ry,0,0,240,240);
  ctx.strokeStyle=a[i]?.f?'#b2472a':'#24674d';ctx.lineWidth=5;
  for(let j=0;j<4;j++){
    ctx.beginPath();ctx.arc(120,120,65,Math.PI*(j*.5+.16),Math.PI*(j*.5+.34));
    ctx.stroke();
  }
  lens.style.left=Math.max(60,Math.min(innerWidth-60,e.clientX))+'px';
  lens.style.top=(e.clientY>142?e.clientY-84:e.clientY+99)+'px';
}
board.addEventListener('pointerdown',e=>{
  const i=pick(e);
  if(study&&e.isPrimary&&e.button===0){scrub(Marble.visitBeat(study,i,layer));return}
  if(i>=0)startDrag(e,i,b.gears||a[i]?.f||picked==='erase'?null:a[i]?.k);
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
    hover=pick(e);dragPreview(e,draw());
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
    arr[j]=dropPart({i,k},j);
    change(arr,delay,usesHint,j);
  }else draw();
});
window.addEventListener('pointercancel',()=>{cancelDrag();draw()});
board.addEventListener('contextmenu',e=>{e.preventDefault();cancelDrag();put(pick(e),true)});
window.addEventListener('keydown',e=>{
  if(book.open||e.altKey||e.repeat)return;
  const key=e.key.toLowerCase();
  if(key==='escape'&&mode!=='edit'){edit(true);return}
  if(study)return;
  if((key==='z'||key==='y')&&(e.metaKey||e.ctrlKey)){e.preventDefault();e.shiftKey||key==='y'?actions.redo():actions.undo();return}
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
function visibility(e){
  cancelDrag();prev=0;
  if(document.hidden||e.type==='blur'){
    cancelAnimationFrame(raf);raf=0;audio?.suspend().catch(()=>{});
  }else{if(!muted&&audio)enableAudio();requestDraw()}
}
window.addEventListener('pagehide',()=>{audio?.suspend().catch(()=>{});prev=0});
window.addEventListener('blur',visibility);
window.addEventListener('focus',visibility);
window.addEventListener('pageshow',visibility);
document.addEventListener('visibilitychange',visibility);
const last=load('last');
const resume=typeof last==='string'&&/^gear-\d+$/.test(last)?total+Number(last.slice(5)):last===20?total:last>20?last-1:last;
enter(window.BooplandFeed?.pick(total)??(Number.isInteger(resume)&&resume>=0&&resume<levels.length?resume:0));
new ResizeObserver(()=>{scene.setup(b,angle,topView);draw()}).observe(board);
})();
