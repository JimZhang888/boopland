(function(){
 'use strict';
 const E=BlossomEngine,L=BlossomLevels,A=BlossomArt,I=BooplandI18n,$=id=>document.getElementById(id),t=(k,v)=>I.t('blossom.'+k,v),KEY='boopland-blossom-flow-v1';
 document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=A.icon(el.dataset.icon));
 const empty=i=>({paths:L[i].pairs.map(()=>[]),history:[],strokes:0,hints:0,draft:null});
 let storage=true,recovered=false,db={version:1,current:0,states:{},records:{}},state,level,index=0,cursor=0,keyboard=false,stroke=null,pointer=null,preview=null,request=0,busy=false,dialogKind='',bookTab=0,statusKey='draw',statusValues={},bloom=-1;
 const hintCount=s=>Number.isInteger(s?.hints)&&s.hints>=0&&s.hints<=1e7?s.hints:0;
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),snapshot=()=>({paths:E.copy(state.paths),strokes:state.strokes});
 function cleanDraft(s,i){const saved=cleanSnapshot(s,i);return saved&&{...saved,hints:hintCount(s)};}
function cleanSnapshot(s,i){return s&&E.validate(L[i],s.paths).valid&&Number.isInteger(s.strokes)&&s.strokes>=0&&s.strokes<=1e7?{paths:E.copy(s.paths),strokes:s.strokes}:null;}
 if(!window.BooplandProgress||!window.BooplandBook)return;
 const book=window.BooplandBook({pages:['states'],records:{records:(a,b)=>{
  if(!Number.isInteger(b?.best)||b.best<0||typeof b.unaided!=='boolean')return a;
  return {best:Math.min(a?.best??Infinity,b.best),unaided:!!(a?.unaided||b.unaided)};
 }},merge(next,other,before,{equal}){
  for(const i of Object.keys(next.states)){
   const row=next.states[i],saved=other.states?.[i];
   if(saved?.draft&&equal(row.draft??null,before.states?.[i]?.draft??null))row.draft=saved.draft;
  }
 }});
 function readBook(){
 if(!storage)return;
 let raw;
 try{raw=book.getItem(KEY);}catch{storage=false;return;}
 try{
  db={version:1,current:0,states:{},records:{}};if(raw){const d=JSON.parse(raw);if(d?.version!==1||!d.states||!d.records)throw Error('save');
   db.current=Number.isInteger(d.current)&&L[d.current]?d.current:0;
   for(let i=0;i<L.length;i++){
    const s=d.states[i];if(s){const c=cleanSnapshot(s,i);if(c)db.states[i]={...c,hints:hintCount(s),history:Array.isArray(s.history)?s.history.slice(-100).map(a=>cleanSnapshot(a,i)).filter(Boolean):[],draft:cleanDraft(s.draft,i)};else recovered=true;}
    const r=d.records[i];if(r&&Number.isInteger(r.best)&&r.best>=0&&typeof r.unaided==='boolean')db.records[i]={best:r.best,unaided:r.unaided};
   }
  }
 }catch{recovered=true;}
 }
 readBook();
 function persist(){db.current=index;db.states[index]=state;try{book.setItem(KEY,JSON.stringify(db));storage=true;}catch{storage=false;}$('save-note').textContent=storage?'':t('storage');}
 function message(key,values={}){statusKey=key;statusValues=values;$('status').textContent=t(key,values);}
 function dismiss(){request++;busy=false;$('hint').disabled=false;preview=null;$('hint-actions').hidden=true;}
 function choose(i,initial=false){if(stroke)endStroke(false);dismiss();if(!initial)readBook();index=i;level=L[i];state=db.states[i]??empty(i);cursor=level.pairs[0][0];keyboard=false;bookTab=level.book;message(E.validate(level,state.paths).won?'noHint':i===0&&!state.strokes?'first':'draw');if(!initial)persist();render();}
 function resize(){const r=$('board-stage').getBoundingClientRect();$('board-stage').parentElement.style.setProperty('--side',Math.floor(Math.min(r.width,r.height))+'px');}
 function xy(v){return[(v%level.n+.5)*100,((v/level.n|0)+.5)*100];}
 // Round only the bends, keeping every turn inside its own cell.
 function line(path){
  return path.map((v,i)=>{
   const [x,y]=xy(v);
   if(!i)return `M${x} ${y}`;
   if(i===path.length-1||v-path[i-1]===path[i+1]-v)return `L${x} ${y}`;
   const [a,b]=xy(path[i-1]),[u,w]=xy(path[i+1]);
   return `L${x+(a-x)*.29} ${y+(b-y)*.29}Q${x} ${y} ${x+(u-x)*.29} ${y+(w-y)*.29}`;
  }).join(' ');
 }
 function render(){
  const n=level.n,size=n*100,check=E.validate(level,state.paths),ends=new Map(level.pairs.flatMap((a,c)=>a.map(v=>[v,c]))),blocked=new Set(level.blocked);
  let svg=A.grid(n);
  for(let v=0;v<n*n;v++){
   const [x,y]=xy(v);
   if(blocked.has(v))svg+=A.stone(x,y,v%2);
   else if(!ends.has(v))svg+=`<circle cx="${x}" cy="${y}" r="1.8" fill="#bbae8f" opacity=".55"/>`;
  }
  const connected=c=>state.paths[c].length>1&&level.pairs[c].includes(state.paths[c].at(-1));
  const active=stroke?.color??(keyboard?ends.get(cursor):undefined);
  if(active!==undefined){
   for(const v of level.pairs[active]){
    const [x,y]=xy(v);
    svg+=`<circle cx="${x}" cy="${y}" r="45" stroke="${A.colors[active]}" stroke-width="2" stroke-dasharray="5 4" fill="${A.pale[active]}" fill-opacity=".22"/>`;
   }
  }
  if(stroke?.channel){
    const c=stroke.color,old=stroke.before.paths[c],p=state.paths[c];
    const suffix=stroke.join?stroke.join[c].slice(p.length-1):old.slice(stroke.start);
    if(suffix.length>1)svg+='<path class="old-channel" d="'+line(suffix)+'" fill="none" stroke="'+A.colors[c]+'" stroke-width="'+
      (stroke.join?16:9)+'" stroke-dasharray="6 12" stroke-linecap="round" opacity="'+(stroke.join?1:.55)+'"/>';
  }
  state.paths.forEach((p,c)=>{
   if(p.length<2)return;
   const d=line(p);
   svg+=A.stream(d,c);
   const conflict=preview?.erase?.includes(c);
   if(conflict){
    svg+=`<path d="${d}" class="conflict" fill="none" stroke="#663642" stroke-width="4" stroke-linecap="round"/>`;
   }else if(connected(c)){
    // A single sprout marks a complete stream without obscuring its bends.
    const [x,y]=xy(p[Math.floor(p.length/2)]);
    if(p.length>2)svg+=`<g transform="translate(${x} ${y}) rotate(-18)">
     <g ${c===bloom?'class="flow-leaf"':''} stroke="#678555" stroke-width="1.2" stroke-linejoin="round">
      <path d="M1 5Q-3-11-17-10Q-17 5 1 5Z" fill="#b1ca83"/>
      <path d="M0 5Q4-7 15-4Q12 8 0 5Z" fill="#d4e696"/>
      <path d="M-11-5Q-2 1 1 9M0 5L10 0" stroke-linecap="round" fill="none"/>
     </g></g>`;
   }else{
    const [x,y]=xy(p.at(-1));
    svg+=`<circle cx="${x}" cy="${y}" r="7" fill="#fff9df" stroke="${A.colors[c]}" stroke-width="2"/>`;
   }
  });
  if(preview?.segment)svg+=`<path class="hint-edge" d="${line(preview.segment)}" fill="none" stroke="${A.colors[preview.color]}" stroke-width="9" stroke-dasharray="4 11" stroke-linecap="round"/>`;
  if(index===0&&!state.strokes&&!state.paths.some(p=>p.length>1)&&!preview){
   svg+=`<path class="first-guide" d="${line(E.solve(level).paths[0])}" fill="none" stroke="${A.colors[0]}" stroke-width="4.8" stroke-dasharray="5 10" stroke-linecap="round"/>`;
  }
  level.pairs.forEach((p,c)=>p.forEach(v=>{
   const [x,y]=xy(v);
   svg+=A.paintedFlower(c,x,y,86,true,n>=6);
  }));
  if(keyboard){const[x,y]=xy(cursor);svg+=`<rect x="${x-44}" y="${y-44}" width="88" height="88" rx="15" fill="none" stroke="#6b7850" stroke-width="3" stroke-dasharray="6 5"/>`;}
  $('drawing').setAttribute('viewBox',`0 0 ${size} ${size}`);$('drawing').innerHTML=svg;
  $('palette').innerHTML=level.pairs.map((p,c)=>`<button data-flower="${c}" class="${connected(c)?'done ':''}${active===c?'selected':''}" aria-label="${t('selectFlower',{n:c+1})}${connected(c)?' · '+t('kept'):''}" aria-pressed="${active===c}">
   <svg viewBox="0 0 60 60" aria-hidden="true">${A.paintedFlower(c,30,30,54,true,true)}</svg>${connected(c)?A.icon('check'):''}
  </button>`).join('');
  $('pairs-status').textContent=t('paired',{n:check.connected,total:level.pairs.length});$('fill-status').textContent=t('filled',{n:Math.round(check.filled/check.total*100)});$('fill-bar').style.width=check.filled/check.total*100+'%';
  $('page-caption').textContent=t('page',{n:String(index+1).padStart(2,'0')});$('dimensions').textContent=n+' × '+n;$('book-caption').textContent=t('book',{n:level.book+1});$('book-title').textContent=t('book'+level.book);$('collection').textContent=t('collection',{n:Object.keys(db.records).length});
  $('undo').disabled=!state.history.length&&!stroke;$('restore').disabled=!state.draft;$('status').textContent=t(statusKey,statusValues);$('save-note').textContent=!storage?t('storage'):recovered?t('recovered'):'';
 }
 function push(before){state.history.push(before);if(state.history.length>100)state.history.shift();}
 function begin(cell,kind){if(E.validate(level,state.paths).won)return false;dismiss();const found=E.start(level,state.paths,cell);if(!found)return false;const old=state.paths[found.color],start=old.indexOf(cell);
    stroke={before:snapshot(),color:found.color,kind,start,channel:start>0&&start<old.length-1};
    state.paths=found.paths;cursor=cell;message(stroke.channel?'detour':'draw');render();return true;}
 function advance(cell){if(!stroke)return false;const c=stroke.color,old=state.paths[c],was=old.length>1&&level.pairs[c].includes(old.at(-1)),r=E.step(level,state.paths,c,cell);if(r.changed){state.paths=r.paths;cursor=cell;const p=r.paths[c];
    if(stroke.channel){
      stroke.join=E.stitch(level,r.paths,c,stroke.before.paths[c]);
      message(stroke.join?'rejoin':'detour');
    }
    if(!was&&p.length>1&&level.pairs[c].includes(p.at(-1))){bloom=c;message('connected',{n:c+1});}render();return true;}if(r.reason==='cross'){message('cross');}return false;}
 function endStroke(commit=true){if(!stroke)return;const before=stroke.before;
    if(commit&&stroke.join)state.paths=stroke.join;
    stroke=null;pointer=null;if(commit){if(!same(before.paths,state.paths)){push(before);state.strokes++;}}else{state.paths=before.paths;state.strokes=before.strokes;message('cancelled');}if(commit)persist();render();if(commit)checkWin();bloom=-1;}
 function afterEdit(){const s=E.validate(level,state.paths);if(s.connected===level.pairs.length&&!s.won)message('empty',{n:s.total-s.filled});else if(!s.won&&statusKey!=='cross')message(state.paths.some(p=>p.length>=4)?'detour':'draw');}
 function checkWin(){const s=E.validate(level,state.paths);if(!s.won){afterEdit();return;}const prev=db.records[index];db.records[index]={best:Math.min(prev?.best??Infinity,state.strokes),unaided:prev?.unaided||state.hints===0};persist();render();const expected=index;setTimeout(()=>{if(index===expected&&E.validate(level,state.paths).won)showWin();},460);}
 function undo(){if(stroke){endStroke(false);return;}dismiss();const p=state.history.pop();if(!p)return;state.paths=p.paths;state.strokes=p.strokes;message('draw');persist();render();}
 function localPoint(e){const r=$('board').getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*level.n,y:(e.clientY-r.top)/r.height*level.n};}
 const inside=p=>p.x>=0&&p.y>=0&&p.x<level.n&&p.y<level.n;
 $('board').addEventListener('pointerdown',e=>{if(e.button!==0||pointer||stroke||$('dialog').open)return;const p=localPoint(e);if(!inside(p))return;e.preventDefault();$('board').focus({preventScroll:true});keyboard=false;if(begin(Math.floor(p.y)*level.n+Math.floor(p.x),'pointer')){pointer={id:e.pointerId,last:p};$('board').setPointerCapture(e.pointerId);}});
 function pointerMove(e){if(!pointer||e.pointerId!==pointer.id)return;const p=localPoint(e),last=pointer.last;const samples=last?E.trace(last.x,last.y,p.x,p.y,level.n):inside(p)?[Math.floor(p.y)*level.n+Math.floor(p.x)]:[];for(const cell of samples){const head=state.paths[stroke.color].at(-1);if(cell!==head&&!advance(cell))break;}if(pointer)pointer.last=inside(p)?p:null;}
 $('board').addEventListener('pointermove',pointerMove);
 $('board').addEventListener('pointerup',e=>{if(pointer?.id!==e.pointerId)return;pointerMove(e);endStroke();});
 $('board').addEventListener('pointercancel',e=>{if(pointer?.id===e.pointerId)endStroke(false);});
 $('board').addEventListener('lostpointercapture',e=>{if(pointer?.id===e.pointerId)endStroke(false);});
 window.addEventListener('blur',()=>{if(stroke)endStroke(false);});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&stroke)endStroke(false);});
 function selectFlower(c){if(stroke)endStroke();cursor=level.pairs[c][0];keyboard=true;$('board').focus({preventScroll:true});render();}
 $('palette').addEventListener('click',e=>{const b=e.target.closest('[data-flower]');if(b)selectFlower(+b.dataset.flower);});
 $('board').addEventListener('keydown',e=>{
  if(e.altKey||((e.ctrlKey||e.metaKey)&&(e.shiftKey||e.key.toLowerCase()!=='z')))return;
  if($('dialog').open)return;const dirs={ArrowUp:-level.n,ArrowDown:level.n,ArrowLeft:-1,ArrowRight:1};
  if(e.key in dirs){e.preventDefault();keyboard=true;const next=cursor+dirs[e.key];if(next>=0&&next<level.n*level.n&&E.near(cursor,next,level.n)){if(stroke)advance(next);else cursor=next;}render();}
  else if(e.key===' '||e.key==='Enter'){e.preventDefault();if(e.repeat)return;keyboard=true;if(stroke)endStroke();else begin(cursor,'keyboard');}
  else if(e.key==='Escape'){e.preventDefault();if(stroke)endStroke(false);else{dismiss();render();}}
  else if(e.key.toLowerCase()==='z'){e.preventDefault();undo();}
  else if(/^[1-8]$/.test(e.key)&&level.pairs[+e.key-1]){e.preventDefault();selectFlower(+e.key-1);}
 });
 function runSearch(paths,ticket,budget=1100){return new Promise(resolve=>{const task=E.search(level,paths,{limit:150000}),start=performance.now();function chunk(){if(ticket!==request)return resolve({status:'cancelled'});let r;const tick=performance.now();do{r=task.next();if(r.done)return resolve(r.value);}while(performance.now()-tick<16&&performance.now()-start<budget);if(performance.now()-start>=budget)return resolve({status:'timeout'});setTimeout(chunk,0);}setTimeout(chunk,15);});}
 async function hint(){
  if(stroke)endStroke();if(E.validate(level,state.paths).won){message('noHint');return;}dismiss();busy=true;const ticket=request;$('hint').disabled=true;message('thinking');
  const result=await runSearch(state.paths,ticket);if(ticket!==request)return;busy=false;$('hint').disabled=false;
  if(result.status==='timeout'){message('timeout');return;}
  if(result.status==='unsat'){
   const fresh=await runSearch(level.pairs.map(()=>[]),ticket);if(ticket!==request)return;if(fresh.status!=='solved'){message('timeout');return;}
   const conflicts=[];state.paths.forEach((p,c)=>{const sol=fresh.paths[c],oriented=sol[0]===p[0]?sol:sol.slice().reverse();if(p.some((v,j)=>v!==oriented[j]))conflicts.push(c);});
   if(!conflicts.length){message('timeout');return;}preview={erase:conflicts};message('hintErase',{flowers:conflicts.map(c=>c+1).join(' · ')});$('apply-hint').textContent=t('erase');
  }else if(result.status==='solved'){
   let c=state.paths.findIndex((p,i)=>p.length<2||!level.pairs[i].includes(p.at(-1)));if(c<0){message('noHint');return;}
   const p=state.paths[c],sol=result.paths[c],oriented=p.length&&sol[0]!==p[0]?sol.slice().reverse():sol;const length=p.length||1;
   preview={color:c,path:oriented.slice(0,length+1),segment:oriented.slice(length-1,length+1)};message('hintStep');$('apply-hint').textContent=t('apply');
  }else{message('timeout');return;}
  state.hints++;persist();$('hint-actions').hidden=false;render();
 }
 $('apply-hint').addEventListener('click',()=>{if(!preview)return;const p=preview;push(snapshot());if(p.erase)p.erase.forEach(c=>state.paths[c]=[]);else state.paths[p.color]=p.path;state.strokes++;dismiss();persist();render();checkWin();});
 $('dismiss-hint').addEventListener('click',()=>{dismiss();message('draw');render();});
 $('undo').onclick=undo;$('hint').onclick=hint;
 function openDialog(kind,title,html){if(stroke)endStroke();dialogKind=kind;$('dialog-title').textContent=title;$('dialog-body').innerHTML=html;if(!$('dialog').open)$('dialog').showModal();if(kind==='help')$('dialog-body').scrollTop=0;}
 function closeDialog(){$('dialog').close();dialogKind='';$('board').focus({preventScroll:true});}
 $('close').onclick=closeDialog;$('dialog').addEventListener('cancel',()=>{dialogKind='';});
 function reset(){dismiss();const draft=state.draft;state=empty(index);state.draft=draft;message('draw');persist();render();}
 function restart(){openDialog('restart',t('restart'),`<p>${t('restartText')}</p><div class="dialog-actions"><button data-action="close">${t('cancel')}</button><button id="confirm-restart" class="primary" data-action="reset">${t('restart')}</button></div>`);}
 $('restart').onclick=restart;
 $('bookmark').onclick=()=>{if(stroke)endStroke();state.draft={...snapshot(),hints:state.hints};message('saved');persist();render();};
 function restoreDialog(){if(!state.draft)return;openDialog('restore',t('restore'),`<p>${t('draftConfirm')}</p><div class="dialog-actions"><button data-action="close">${t('cancel')}</button><button class="primary" data-action="restore">${t('restore')}</button></div>`);}
 $('restore').onclick=restoreDialog;
 function help(){
  const pictures=[
   `${A.stream('M85 152H275',0)}${A.paintedFlower(0,85,152,106)}${A.paintedFlower(0,275,152,106)}`,
   `<g transform="translate(30 2)">${A.grid(3)}${A.stream('M50 50H220Q250 50 250 80V220Q250 250 220 250H80Q50 250 50 220V180Q50 150 80 150H150',1)}${A.paintedFlower(1,50,50,88)}${A.paintedFlower(1,150,150,88)}</g>`,
   `<g transform="translate(30 32)">${A.stream('M28 120H272',1)}${A.stream('M150 20V220',0)}<circle cx="150" cy="120" r="53" fill="#fff7e7" stroke="#aa5349" stroke-width="5"/><path d="M126 96l48 48m0-48-48 48" stroke="#aa5349" stroke-width="12" stroke-linecap="round"/></g>`
  ];
  openDialog('help',t('help'),`<div class="help-pictures">${pictures.map((p,i)=>`<div><svg viewBox="0 0 360 306" aria-hidden="true">${p}</svg>${t(['ruleConnect','ruleFill','ruleCross'][i])}</div>`).join('')}</div>${['helpDraw','helpEdit','detour','helpKeys','helpHint','helpSave'].map(k=>`<p class="details">${t(k)}</p>`).join('')}<div class="dialog-actions"><button class="primary" data-action="close">${t('continue')}</button></div>`);
 }
 $('help').onclick=help;
 function library(){readBook();
  const count=Object.keys(db.records).length;openDialog('library',t('library'),`<div class="book-tabs">${Array.from({length:6},(_,i)=>`<button data-book="${i}" aria-pressed="${bookTab===i}">${t('book',{n:i+1})}<br>${[4,5,6,6,7,8][i]} × ${[4,5,6,6,7,8][i]}</button>`).join('')}</div><div class="library-caption"><span>${t('book'+bookTab)}</span><span>${t('collection',{n:count})}</span></div><div class="level-grid">${L.filter(l=>l.book===bookTab).map(l=>`<button data-level="${l.id}" class="${index===l.id?'current ':''}${db.records[l.id]?'completed':''}">${String(l.id+1).padStart(2,'0')}<small>${db.records[l.id]?.unaided?A.icon('leaf'):db.records[l.id]?A.icon('check'):db.states[l.id]?.strokes?'·':''}</small></button>`).join('')}</div><button class="daily" data-action="daily">${A.icon('sun')} ${t('daily')}</button><p class="details" style="text-align:center;margin:8px 0 0">${t('dailyNote')}</p>`);
 }
 $('library').onclick=library;
 function showWin(){openDialog('win',t('win'),`<svg class="win-art" viewBox="0 0 380 125" aria-hidden="true">
   <g transform="translate(15 18) scale(.76)">${A.stream('M45 91H180Q206 91 206 65V56Q206 30 232 30H416',level.book)}
    ${A.paintedFlower(level.book,45,91,104,false)}${A.paintedFlower(level.book,416,30,104,false)}
   </g></svg><div class="win-stamp">${A.icon(state.hints===0?'leaf':'bloom')}</div><p class="win-note">${t(state.hints===0?'mastery':'assisted')}</p><div class="win-stats"><div><strong>${state.strokes}</strong><span>${t('strokes')}</span></div><div><strong>${state.hints}</strong><span>${t('hints')}</span></div></div><p class="details win-note">${t(Object.keys(db.records).length===72?'allDone':'collection',{n:Object.keys(db.records).length})}</p><div class="dialog-actions"><button data-action="replay">${t('replay')}</button><button id="next" class="primary" data-action="next">${t(index===71?'returnPlans':'next')}</button></div>`);}
 $('dialog-body').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.book!==undefined){bookTab=+b.dataset.book;library();return;}if(b.dataset.level!==undefined){closeDialog();choose(+b.dataset.level);return;}switch(b.dataset.action){case'close':closeDialog();break;case'reset':case'replay':closeDialog();reset();break;case'next':closeDialog();if(index<71)choose(index+1);else library();break;case'restore':closeDialog();push(snapshot());state.paths=E.copy(state.draft.paths);state.strokes=state.draft.strokes;state.hints=Math.max(state.hints,state.draft.hints);dismiss();message('restored');persist();render();if(E.validate(level,state.paths).won)checkWin();break;case'daily':{const date=new Date(),stamp=date.getFullYear()*372+date.getMonth()*31+date.getDate();closeDialog();choose((stamp*17+11)%72);break;}}});
 window.addEventListener('boopland:languagechange',()=>{document.title=t('title')+' · Boopland';render();if(dialogKind==='help')help();else if(dialogKind==='library')library();else if(dialogKind==='win')showWin();else if(dialogKind==='restart')restart();else if(dialogKind==='restore')restoreDialog();if(preview)$('apply-hint').textContent=t(preview.erase?'erase':'apply');});
 document.title=t('title')+' · Boopland';choose(window.BooplandFeed?.pick(L.length) ?? db.current,true);new ResizeObserver(resize).observe($('board-stage'));window.addEventListener('resize',resize);resize();
})();
