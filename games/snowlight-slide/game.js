(()=>{'use strict';
const E=Snowlight,A=SnowArt,DATA=SnowlightLevels,I=BooplandI18n,KEY='boopland-snowlight-slide-v1',$=id=>document.getElementById(id),t=(k,v)=>I.t('snowlight.'+k,v),dirKeys=['up','right','down','left'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let save={version:1,current:'c:0',sessions:{},records:{}},storageNote='',level,board,state,history=[],session,id,hinted=null,lastTrace=[],animToken=0,animFrame=0,winTimer=0,dialogKind='',book=0,onlyMissing=false,lastFocus=null;
function today(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Shanghai',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}
function getLevel(key){
 if(/^o:(0|[1-9]\d?)$/.test(key))return E.ordered(DATA.levels,Number(key.slice(2)));
 if(/^c:(\d+)$/.test(key)){const i=Number(key.slice(2));return i>=0&&i<72?DATA.levels[i]:null;}
 if(/^d:\d{4}-\d{2}-\d{2}$/.test(key)){const d=key.slice(2),ms=Date.parse(d+'T12:00:00Z');if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==d)return null;return DATA.daily[Math.floor(ms/86400000)%DATA.daily.length];}
 return null;
}
function validSession(v,l){return v&&Number.isInteger(v.hints)&&v.hints>=0&&v.hints<=10000&&!!E.replay(E.prepare(l),v.actions);}
if(!window.BooplandProgress||!window.BooplandBook)return;
const progress=window.BooplandBook({pages:['sessions'],merge(next,other){
 if(next.current.startsWith('d:')&&other.current==='d:'+today())next.current=other.current;
 for(const [k,v] of Object.entries(other.records||{})){
  const l=getLevel(k),prev=next.records[k];
  if(!l||!validSession(v,l)||!E.won(E.prepare(l),E.replay(E.prepare(l),v.actions).s))continue;
  const stars=E.stars(v.actions.length,v.hints,l.par),old=prev?E.stars(prev.actions.length,prev.hints,l.par):0;
  if(!prev||stars>old||(stars===old&&v.actions.length<prev.actions.length))next.records[k]=v;
 }
 trimDaily(next);
}});
function readBook(){
 if(storageNote==='storage')return;
try{
 const raw=progress.getItem(KEY);
 if(raw){const data=JSON.parse(raw);if(data?.version!==1||!getLevel(data.current)||!data.sessions||!data.records||Array.isArray(data.sessions)||Array.isArray(data.records))throw Error('save');
  for(const [k,v] of Object.entries(data.sessions)){const l=getLevel(k);if(!l||!validSession(v,l))throw Error('session');}
  for(const [k,v] of Object.entries(data.records)){const l=getLevel(k);if(!l||!validSession(v,l)||!E.won(E.prepare(l),E.replay(E.prepare(l),v.actions).s))throw Error('record');}
  if([data.sessions,data.records].some(entries=>Object.keys(entries).filter(k=>!k.startsWith('o:')).length>180))throw Error('size');save=data;
 }else save={version:1,current:'c:0',sessions:{},records:{}};
}catch(e){storageNote=e instanceof SyntaxError||e.message==='save'||e.message==='session'||e.message==='record'||e.message==='size'?'corrupt':'storage';}
}
readBook();
function trimDaily(save){
 // Retain every campaign garden and the latest 84 daily dates.
 for(const collection of [save.sessions,save.records]){const d=Object.keys(collection).filter(k=>k.startsWith('d:')).sort();for(const k of d.slice(0,-84))delete collection[k];}
 }
function persist(){
 save.current=id;save.sessions[id]={actions:session.actions.slice(),hints:session.hints};trimDaily(save);
 try{progress.setItem(KEY,JSON.stringify(save));if(storageNote==='storage')storageNote='';}catch{storageNote='storage';}
 $('save-note').textContent=storageNote?t(storageNote):'';
}
function point(p){const c=544/level.n;return{x:68+(p%level.n+.5)*c,y:70+(Math.floor(p/level.n)+.5)*c};}
function stopAnimation(){
 animToken++;cancelAnimationFrame(animFrame);clearTimeout(winTimer);
 if($('penguin')?.classList.contains('moving')){
  $('penguin').classList.remove('moving');
  showCollection(state.mask);
  if(state.mask===board.full&&$('status').dataset.message.startsWith('tip'))defaultStatus();
 }
}
function penguinAt(x,y,dir=session.actions.at(-1) ?? 1){
 const c=544/level.n, bird=$('penguin'), home=point(level.home);
 const atHome=!bird.classList.contains('moving') && x===home.x && y===home.y;
 // Share the starting square without hiding the cabin roof or window.
 const size=c*(atHome ? .69 : .9);
 bird.setAttribute('transform',`translate(${x+(atHome?c*.18:0)} ${y+(atHome?c*.13:0)}) scale(${size/80})`);
 bird.dataset.direction=dir;
}
function drawGarden(){
 const c=544/level.n;
 let terrain='',seeds='';
 for(let p=0;p<level.n*level.n;p++){
  const {x,y}=point(p),symbol=level.walls.includes(p)?'rock':level.snow.includes(p)?'snow':level.portals.includes(p)?'cave':p===level.home?'home':null;
  if(!symbol)continue;
  const piece=symbol==='home'?A.piece(symbol,x-c*.07,y-c*.09,c*.94):A.piece(symbol,x,y,c);
  terrain+=`<g data-cell="${p}">${symbol==='home'?`<circle class="home-light" cx="${x}" cy="${y}" r="${c*.67}" fill="url(#glow)"/>`:''}${piece}</g>`;
 }
 level.seeds.forEach((p,i)=>{
  const {x,y}=point(p);
  seeds+=`<g id="seed-${i}" data-seed="${i}">${A.piece('seed',x,y,c)}${level.ordered?`<g transform="translate(${x-c*.24} ${y-c*.25})"><circle class="tag" r="${c*.19}" stroke="#fffced" stroke-width="2" fill="#345770"/><text text-anchor="middle" fill="#fff" y="${c*.085}" font-weight="700" font-size="${c*.26}">${i+1}</text></g>`:''}</g>`;
 });
 $('board').innerHTML=A.defs+A.scenery(level.n)+`
  <g id="trail"></g><g>${terrain}</g><g id="seed-layer">${seeds}</g>
  <g id="preview"></g><g id="endpoints"></g>
  <g id="penguin" class="penguin">
    <ellipse cy="33" rx="36" ry="8" fill="url(#shadow)"/>
    <g class="facing">
      ${A.use('penguin',-42,-41,80,80,'class="standing"')}
      ${A.use('glide',-48,-39,96,76,'class="gliding"')}
    </g>
  </g>`;
}
function endpoint(p,d){
 const q=point(p), c=544/level.n;
 const occupied=p===level.home||level.snow.includes(p)||level.portals.includes(p)||
    level.seeds.some((seed,i)=>seed===p&&!(state.mask&(1<<i)));
 const r=c*(occupied ? .19 : .24),offset=occupied?c*.285:0;
 return `<g class="endpoint ${hinted?.dir===d?'hinted':''}" data-dir="${d}" role="button" aria-label="${t(dirKeys[d])}">
  <rect x="${q.x-c/2}" y="${q.y-c/2}" width="${c}" height="${c}" fill="transparent"/>
  <g transform="translate(${q.x+offset} ${q.y+offset}) rotate(${d*90-90})">
    <circle r="${r}"/><use href="#arrow" x="${-r*.8}" y="${-r*.8}" width="${r*1.6}" height="${r*1.6}"/>
  </g>
 </g>`;
}
function pathSvg(from,path,cls='preview'){
 let q=point(from),d=`M${q.x} ${q.y}`;
 for(const a of path){q=point(a.p);d+=(a.jump?' M':' L')+q.x+' '+q.y;}
 return `<path class="${cls}" d="${d}"/>`;
}
function preview(d){const next=E.slide(board,state,d);$('preview').innerHTML=next.changed?pathSvg(state.p,next.path):'';}
function clearPreview(){if(hinted)preview(hinted.dir);else $('preview').innerHTML='';}
function say(k,v){$('status').textContent=t(k,v);$('status').dataset.message=k;}
function defaultStatus(){if(E.won(board,state))say('win');else if(state.mask===board.full)say('goHome');else if(level.ordered)say('seek',{n:Math.log2(state.mask+1)+1});else say('tip'+level.chapter);}
function showCollection(mask,animate=false){
 let count=0;
 level.seeds.forEach((_,i)=>{
  const seed=$('seed-'+i),collected=!!(mask&(1<<i));
  if(collected)count++;
  if(!animate || !collected)seed.classList.remove('gathering');
  else if(!seed.classList.contains('collected'))seed.classList.add('gathering');
  seed.classList.toggle('collected',collected);
  if(level.ordered)seed.querySelector('.tag').setAttribute('fill',mask===(1<<i)-1?'#ba532b':'#345770');
 });
 $('seeds').textContent=count+' / '+level.seeds.length;
 $('board').classList.toggle('all-collected',mask===board.full);
}
function refresh(visibleMask=state.mask){
 showCollection(visibleMask);
 $('moves').textContent=session.actions.length;$('par').textContent=level.par;
 $('chapter-name').textContent=level.ordered?t('ordered'):t('book'+level.chapter);$('page-number').textContent=!id.startsWith('d:')?t('page',{n:Number(id.slice(2))+1}):t('daily');
 $('board').dataset.position=state.p;$('board').dataset.mask=state.mask;$('board').dataset.level=id;
 $('undo').disabled=!history.length;$('hint').disabled=E.won(board,state);$('hint').querySelector('span').textContent=t(hinted?'follow':'hint');
 const moves=E.won(board,state)?[]:E.DIRS.map((_,d)=>({...E.slide(board,state,d),d})).filter(m=>m.changed);
 // Two routes through ice caves can end on the same square but collect different seeds.
 // In that case put the arrows on the distinct first steps, keeping each full path preview.
 const shared=new Set(moves.map(m=>m.p)).size<moves.length;
 $('endpoints').innerHTML=moves.map(m=>endpoint(shared?m.path[0].p:m.p,m.d)).join('');
 const q=point(state.p);penguinAt(q.x,q.y);clearPreview();$('save-note').textContent=storageNote?t(storageNote):'';
}
function load(key,restart=false,initial=false){
 if(!initial&&!restart)readBook();
 const next=getLevel(key);if(!next)return;stopAnimation();id=key;level=next;board=E.prepare(level);session=!restart&&save.sessions[id]?{actions:save.sessions[id].actions.slice(),hints:save.sessions[id].hints}:{actions:[],hints:0};
 const replay=E.replay(board,session.actions);state=replay.s;history=replay.history;hinted=null;lastTrace=[];drawGarden();refresh();defaultStatus();if(!initial)persist();
}
function recordWin(){const prev=save.records[id],stars=E.stars(session.actions.length,session.hints,level.par),old=prev?E.stars(prev.actions.length,prev.hints,level.par):0;if(!prev||stars>old||(stars===old&&session.actions.length<prev.actions.length))save.records[id]={actions:session.actions.slice(),hints:session.hints};persist();}
function animate(from,next,dir){
 const token=animToken,q=point(from.p);
 if(reduced.matches){if(E.won(board,state))winTimer=setTimeout(win,30);return;}
 const steps=[from,...next.path],duration=Math.min(450,160+next.path.length*24),began=performance.now();
 let passed=0,visibleMask=from.mask;
 $('penguin').classList.add('moving');
 function frame(now){
  if(token!==animToken)return;
  const f=Math.max(0,Math.min(1,(now-began)/duration)),k=f*(steps.length-1);
  const a=steps[Math.floor(k)],b=steps[Math.min(steps.length-1,Math.floor(k)+1)];
  const pa=point(a.p),pb=point(b.p),t=b.jump?(k%1>.5?1:0):k%1;
  penguinAt(pa.x+(pb.x-pa.x)*t,pa.y+(pb.y-pa.y)*t,dir);
  // A long slide can cross several seeds between two animation frames.
  let mask=visibleMask;
  while(passed<Math.round(k)){
   mask=E.gather(level,mask,steps[++passed].p);
  }
  if(mask!==visibleMask){
   visibleMask=mask;
   showCollection(mask,true);
   if(mask===board.full&&($('status').dataset.message.startsWith('tip')||level.ordered))defaultStatus();
  }
  if(f<1)animFrame=requestAnimationFrame(frame);
  else{
   $('penguin').classList.remove('moving');
   penguinAt(pb.x,pb.y,dir);
   if(E.won(board,state))winTimer=setTimeout(win,180);
  }
 }
 penguinAt(q.x,q.y,dir);animFrame=requestAnimationFrame(frame);
}
function move(d){
 if($('dialog').open||E.won(board,state))return;if(session.actions.length>=4000){say('restartAsk');return;}
 const next=E.slide(board,state,d);if(!next.changed){say(next.loop?'loop':'blocked');return;}
 stopAnimation();
 const from={...state};
 history.push(from);state={p:next.p,mask:next.mask};session.actions.push(d);hinted=null;lastTrace=next.path;
 const visibleMask=reduced.matches?state.mask:from.mask;
 refresh(visibleMask);
 $('trail').innerHTML=pathSvg(from.p,lastTrace,'track');
 if(E.won(board,state)){recordWin();say('win');}
 else if(state.p===level.home)say('homeEarly',{n:level.seeds.length-state.mask.toString(2).replace(/0/g,'').length});
 else if(!level.ordered&&visibleMask!==state.mask&&state.mask===board.full)say('tip'+level.chapter);
 else defaultStatus();
 persist();animate(from,next,d);
}
function undo(){if(!history.length)return;stopAnimation();state=history.pop();session.actions.pop();hinted=null;lastTrace=[];$('trail').innerHTML='';refresh();defaultStatus();persist();}
function hint(){
 if(E.won(board,state))return;if(hinted){const d=hinted.dir;move(d);return;}
 const answer=E.search(board,state);if(answer.status!=='solved'){say(answer.status==='timeout'?'timeout':'noSolution');return;}
 hinted={dir:answer.route[0],remaining:answer.route.length};session.hints++;refresh();say('hintLine',{dir:t(dirKeys[hinted.dir]),n:hinted.remaining});persist();
}
function closeDialog(){dialogKind='';$('dialog').close();lastFocus?.focus?.({preventScroll:true});}
function show(kind,title,html,buttons=[]){
 stopAnimation();if($('penguin')){const q=point(state.p);penguinAt(q.x,q.y);}if(!$('dialog').open)lastFocus=document.activeElement;
 dialogKind=kind;$('dialog').dataset.kind=kind;$('dialog-title').textContent=t(title);$('dialog-body').innerHTML=html;$('dialog-actions').replaceChildren();
 for(const [label,action,primary,buttonId] of buttons){const b=document.createElement('button');b.textContent=t(label);if(primary)b.className='primary';if(buttonId)b.id=buttonId;b.onclick=action;$('dialog-actions').append(b);}
 if(!$('dialog').open){$('dialog').showModal();$('dialog').querySelector('.reading').scrollTop=0;}$('close').focus({preventScroll:true});
}
function help(){show('help','help',`<p>${t('goal')}</p>`+[['glide','ruleSlide'],['snow','ruleSnow'],['cave','ruleCave']].map(([art,k])=>`<div class="help-row"><svg viewBox="0 0 80 90" aria-hidden="true">${A.use(art,0,0,80,90)}</svg><p>${t(k)}</p></div>`).join('')+`<p>${t('ruleHint')}</p><p>${t('medals')}</p><p>${t('ruleSave')}</p><p class="quiet">${t('keys')}</p>`,[['play',closeDialog,true]]);}
function restart(){show('restart','restart',`<p>${t('restartAsk')}</p>`,[['cancel',closeDialog,false],['restart',()=>{closeDialog();load(id,true);},true,'confirm-restart']]);}
let orderedBook=false;
function journey(chapter=level.chapter,ordered=id.startsWith('o:')){readBook();
 orderedBook=ordered;const prefix=ordered?'o:':'c:';
 book=chapter;const total=Object.keys(save.records).filter(k=>k.startsWith(prefix)).length;
 const tabs=Array.from({length:6},(_,n)=>`<button data-book="${n}" class="${book===n?'active':''}" aria-label="${t('book'+n)}" aria-pressed="${book===n}">${['I','II','III','IV','V','VI'][n]}</button>`).join('');
 const cells=DATA.levels.map((l,i)=>{if(l.chapter!==book)return '';if(ordered)l=E.ordered(DATA.levels,i);const r=save.records[prefix+i],stars=r?E.stars(r.actions.length,r.hints,l.par):0;if(onlyMissing&&stars===3)return '';return `<button data-level="${i}" class="${id===prefix+i?'current':''}" aria-label="${i+1} · ${stars}/3"><span>${String(i+1).padStart(2,'0')}</span><small>${'✦'.repeat(stars)+'·'.repeat(3-stars)}</small></button>`;}).join('');
 show('journey','journey',`<div class="journey-top"><span>${t('progress',{n:total})}</span><button id="daily">${t('daily')}</button></div><button id="ordered" aria-pressed="${ordered}">${t('ordered')} ${ordered?'✓':'○'}</button><div class="chapter-tabs">${tabs}</div><div class="book-name">${t('book'+book)}</div><div class="level-grid">${cells||`<p class="empty">${t('allDone')}</p>`}</div><label class="filter-label"><input id="only-missing" type="checkbox" ${onlyMissing?'checked':''}>${t('unfinished')}</label><p class="quiet">${t('dailyNote')}</p>`);
 $('dialog-body').querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{const key=prefix+b.dataset.level;closeDialog();load(key);});
 $('ordered').onclick=()=>journey(book,!ordered);
 $('dialog-body').querySelectorAll('[data-book]').forEach(b=>b.onclick=()=>journey(Number(b.dataset.book),ordered));
 $('only-missing').onchange=e=>{onlyMissing=e.target.checked;journey(book,orderedBook);};$('daily').onclick=()=>{closeDialog();load('d:'+today());};
}
function win(){
 if(!E.won(board,state))return;const stars=E.stars(session.actions.length,session.hints,level.par),campaign=id.startsWith('c:'),all=campaign&&DATA.levels.every((_,i)=>save.records['c:'+i]),bookDone=campaign&&DATA.levels.every((l,i)=>l.chapter!==level.chapter||save.records['c:'+i]);
 const winArt=`<svg class="win-art" viewBox="0 0 320 136" aria-hidden="true">${A.vignette(true)}</svg>`;
 const buttons=[['view',closeDialog,false,'view-board'],[id.startsWith('d:')?'journey':Number(id.slice(2))===71?'journey':'next',()=>{const current=id;closeDialog();if(current.startsWith('d:')||Number(current.slice(2))===71)journey();else load(current.slice(0,2)+(Number(current.slice(2))+1));},true,'next']];
 show('win',all?'allWin':'win',winArt+`<div class="win-copy"><div class="win-stars" aria-label="${stars} / 3">${[1,2,3].map(n=>`<img src="assets/winter/star.webp" alt="" class="${n>stars?'unearned':''}">`).join('')}</div><p class="win-number">${t('winLine',{moves:session.actions.length,par:level.par})}</p>${bookDone?`<p>${t('bookDone')}</p>`:''}<p class="quiet">${t('medals')}</p><button id="win-replay">${t('replay')}</button></div>`,buttons);
 $('win-replay').onclick=()=>{closeDialog();load(id,true);};
}
let gesture=null,handledPointer=null;
$('board').addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0||gesture)return;gesture={x:e.clientX,y:e.clientY,id:e.pointerId,dir:e.target.closest('[data-dir]')?.dataset.dir};$('board').setPointerCapture(e.pointerId);});
$('board').addEventListener('pointerup',e=>{if(!gesture||e.pointerId!==gesture.id)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y,dir=gesture.dir;gesture=null;handledPointer=e.pointerId;if(Math.hypot(dx,dy)>22)move(Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0));else if(dir!==undefined)move(Number(dir));});
$('board').addEventListener('pointercancel',e=>{if(e.pointerId===gesture?.id)gesture=null;});
$('board').addEventListener('click',e=>{const item=e.target.closest('[data-dir]');if(item)move(Number(item.dataset.dir));});
$('board').addEventListener('pointerover',e=>{const item=e.target.closest('[data-dir]');if(e.pointerType==='touch')return;if(item)preview(Number(item.dataset.dir));else clearPreview();});$('board').addEventListener('pointerleave',clearPreview);
$('undo').onclick=undo;$('hint').onclick=hint;$('restart').onclick=restart;$('help').onclick=help;$('journey').onclick=()=>journey();$('close').onclick=closeDialog;
$('dialog').addEventListener('cancel',()=>{dialogKind='';});
// Activate touch buttons on a completed tap. This avoids delayed/suppressed
// compatibility clicks after a board swipe, while cancelling scroll gestures.
// A synthetic mouse click from WebKit has no fresh pointerdown to reset the guard.
let controlTap=null;
document.addEventListener('pointerdown',e=>{
 if(!e.isPrimary)return;
  handledPointer=null;
 const b=e.target.closest('button');
 controlTap=e.pointerType==='touch'&&e.isPrimary&&b&&!b.disabled?{b,id:e.pointerId,x:e.clientX,y:e.clientY}:null;
});
document.addEventListener('pointercancel',()=>controlTap=null);
document.addEventListener('pointerup',e=>{const tap=controlTap;controlTap=null;if(!tap||tap.id!==e.pointerId||Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>14||!tap.b.isConnected||tap.b.disabled)return;e.preventDefault();handledPointer=e.pointerId;tap.b.click();});
document.addEventListener('click',e=>{if(e.isTrusted&&e.detail>0&&handledPointer!==null&&(!e.pointerId || e.pointerId === handledPointer || e.pointerType === 'mouse' || e.sourceCapabilities?.firesTouchEvents)){handledPointer=null;e.preventDefault();e.stopImmediatePropagation();}},true);
window.addEventListener('keydown',e=>{
 if($('dialog').open||e.ctrlKey||e.altKey||e.metaKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
 const d={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3,w:0,d:1,s:2,a:3}[e.key];
 if(d!==undefined){e.preventDefault();if(!e.repeat)move(d);return;}
 if(e.repeat)return;const k=e.key.toLowerCase();if(k==='z'){e.preventDefault();undo();}if(k==='h'){e.preventDefault();hint();}if(k==='r'){e.preventDefault();restart();}
});
window.addEventListener('boopland:languagechange',()=>{refresh();if(hinted)say('hintLine',{dir:t(dirKeys[hinted.dir]),n:hinted.remaining});else defaultStatus();if(dialogKind==='help')help();if(dialogKind==='journey')journey(book,orderedBook);if(dialogKind==='win')win();if(dialogKind==='restart')restart();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopAnimation();const q=point(state.p);penguinAt(q.x,q.y);}else if(E.won(board,state)&&!$('dialog').open)win();});
document.querySelector('.vignette').innerHTML=A.vignette();
load(window.BooplandFeed ? 'c:' + window.BooplandFeed.pick(DATA.levels.length) : save.current,false,true);if(session.actions.length&&!E.won(board,state))say('restored');if(E.won(board,state))winTimer=setTimeout(win,150);
// Read-only diagnostics: tests still use browser keyboard, pointer and touch input.
Object.defineProperty(window,'SnowlightGame',{value:Object.freeze({snapshot:()=>JSON.parse(JSON.stringify({id,p:state.p,mask:state.mask,actions:session.actions,hints:session.hints,won:E.won(board,state),dialog:dialogKind,records:save.records}))})});
})();
