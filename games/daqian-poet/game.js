(function(){
'use strict';
const I=window.BooplandI18n,E=window.DaqianEngine,C=window.DaqianCharacters,$=id=>document.getElementById(id),t=(key,args)=>I.t('daqian.'+key,args);
const S=window.DaqianSalon;
let atSalon=false,round=null,best={},archive={},seen=new Set(),lastActor;
const KEY='boopland-daqian-poet-v1';
if(!window.BooplandBook||!window.BooplandProgress)return;
const storage=window.BooplandBook({
 pages:['slots','archive'],sets:['seen'],records:{best:'max'},groups:[['auto'],['salon']],
 merge(next,other){
  if(!next.auto&&valid(other.auto))next.auto=other.auto;
  if(!next.salon&&S.restore(other.salon))next.salon=other.salon;
  for(let i=0;i<3;i++)if(!next.slots[i]&&valid(other.slots?.[i]))next.slots[i]=other.slots[i];
 }
});
let engine=new E.Engine(),playing=false,composing=false,toastTimer,modalRefresh=null,store={version:1,auto:null,slots:[null,null,null]},readError=false,storageWarned=false;
function readBook(){
 try{const raw=storage.getItem(KEY);if(raw){const value=JSON.parse(raw);if(value.version!==1||!Array.isArray(value.slots))throw Error('Invalid store');store={version:1,auto:value.auto||null,slots:[0,1,2].map(i=>value.slots[i]||null)};
 if(!atSalon)round=S.restore(value.salon);
 for(const k of S.modes)if(Number.isInteger(value.best?.[k])&&value.best[k]>0&&value.best[k]<=6)best[k]=value.best[k];
 if(Array.isArray(value.seen))seen=new Set(value.seen.filter(id=>typeof id==='string'&&Object.hasOwn(E.story.byId,id)));
 for(const k of Object.keys(E.story.finales)){const s=valid(value.archive?.[k]);if(s&&s.node===k+'-end')archive[k]=s;}
 if(store.auto&&!valid(store.auto))readError=true;
 }}catch{readError=true;}
}
readBook();
function valid(raw){try{return E.restore(raw);}catch{return null;}}
function persist(explicit=false){try{storage.setItem(KEY,JSON.stringify({...store,salon:round,best,archive,seen:[...seen]}));if(explicit)toast('saved');return true;}catch{if(explicit||!storageWarned)toast('saveFailed');storageWarned=true;return false;}}
function autosave(){if(playing){store.auto=engine.snapshot();persist();}}
function toast(key){clearTimeout(toastTimer);$('toast').textContent=t(key);$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,4200);}
function element(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function button(label,action,cls){const e=element('button',label,cls);e.type='button';e.addEventListener('click',action);return e;}
function closeModal(){if($('modal').open)$('modal').close();modalRefresh=null;}
function modal(title,build,actions=[]){
 modalRefresh=()=>modal(title,build,actions);$('modal-title').textContent=t(title);$('modal-body').replaceChildren();$('modal-foot').replaceChildren();build($('modal-body'));
 for(const a of actions)$('modal-foot').append(button(t(a.label),a.run,a.primary?'primary':''));
 if(title==='library'&&actions.length&&!$('modal-body').querySelector('[data-poem]'))$('modal-foot').firstChild.disabled=true;
 if(!$('modal').open)$('modal').showModal();$('modal-body').scrollTop=0;
}
function confirm(key,run){modal('menu',body=>body.append(element('p',t(key))),[{label:'cancel',run:closeModal},{label:'confirm',primary:true,run:()=>{closeModal();run();}}]);}
function chapter(state=engine.state){const id=state.node;if(E.story.byId[id].volume===2)return 'paper';if(['palace','empress','teacher','visit','guest','guest-question','imperial','next-topic','imperial-poem','imperial-good','imperial-soft','afu-visitors','gui-heard','empress-heard','gui-wait','phoenix','ending'].includes(id))return'chapterCoda';if(state.route)return'chapterGift';if(E.story.byId[id]?.scene==='banquet')return'chapterBanquet';return'chapterArrival';}
function updateSound(){const key=soundOn?'soundOn':'soundOff';$('sound').setAttribute('data-i18n-label','daqian.'+key);$('sound').setAttribute('aria-label',t(key));$('sound').setAttribute('title',t(key));$('sound').setAttribute('aria-pressed',String(soundOn));}
function render(){
 const n=engine.node,s=engine.state,view=atSalon||playing&&n.kind==='proof'?'workshop':!playing?'title':s.phase==='result'?'result':n.kind==='poem'?'compose':n.kind==='ending'?'ending':'story';
 I.apply();document.title=t('title');$('book').title=t('library');updateSound();
 for(const name of ['title','story','compose','result','ending','workshop'])$(name+'-view').hidden=name!==view;
 const scene=playing?n.scene:'courtyard',cast=C.onStage(n);$('stage').dataset.view=view;$('stage').dataset.mode=n.kind;$('stage').dataset.scene=scene;$('stage').dataset.actor=cast.active?.asset||'';
 const src='assets/'+scene+'.webp?art=91b2e640e35a';if($('scenery').getAttribute('src')!==src)$('scenery').src=src;
 for(const [id,person] of [['portrait',cast.active],['listener',cast.listener]]){const img=$(id);img.hidden=view!=='story'||!person;img.dataset.character=person?.id||'';if(!img.hidden){const path='assets/'+person.asset+'.webp?art=91b2e640e35a';if(img.getAttribute('src')!==path)img.src=path;}}
 $('chapter-strip').hidden=view!=='story';$('chapter-label').textContent=t(chapter());$('reputation').textContent=t('reputation',{n:s.stats.rep});
 $('continue').hidden=!valid(store.auto);
 $('album').textContent=t('album')+' · '+Object.keys(archive).length+'/9';
 if(view==='workshop')workshop();
 if(view==='story'&&cast.active?.id!==lastActor){
  if(cast.active&&!matchMedia('(prefers-reduced-motion: reduce)').matches)$('portrait').animate([{opacity:.3,translate:'10px 4px'},{opacity:1,translate:'0 0'}],{duration:270,easing:'ease-out'});
  lastActor=cast.active?.id;
 }
 if(view==='story'){
  $('fold').hidden=!n.id.endsWith('-key')&&n.id!=='backprint';
  $('fold').classList.toggle('hidden-word',n.id==='backprint');
  if(!$('fold').hidden)$('listener').hidden=true;
  $('skip').hidden=n.kind!=='talk'||!seen.has(n.id);
  if(n.id==='press')$('reputation').textContent=t('fits',{n:engine.fits});
  $('speaker').textContent=t('who.'+n.who);$('dialogue-text').textContent=t(n.text);$('page-mark').textContent=String(s.history.length).padStart(2,'0');
  $('speaker-role').hidden=!C.speaker(n.who);$('speaker-role').textContent=C.speaker(n.who)?t('role.'+n.who):'';
  $('choices').replaceChildren();$('next').hidden=n.kind==='choice';
  if(n.kind==='choice')n.options.forEach((o,i)=>{
   const b=button(t(o.text),()=>{engine.choose(i);advance();});
   if(n.id==='press'){
    const req=[t('fits',{n:engine.fits}),t('topic.'+s.path),t(engine.condition(['charter'])?'funded':'pilot')][i];
    b.append(element('small',req));
   }
   $('choices').append(b);
  });
  document.querySelector('.dialogue-scroll').scrollTop=0;
 }
 if(view==='compose'){
  $('round-name').textContent=n.volume===2?t('paper'):t('roundName.'+n.round);$('round-topic').textContent=t('topic.'+n.round);$('round-hint').textContent=n.volume===2?goal(n.round):t('hint.'+n.round);
  if($('poem-input').value!==s.draft)$('poem-input').value=s.draft;count();$('suggestions').replaceChildren();
  E.suggest(n.round).filter(p=>!s.used.includes(p.id)).slice(0,3).forEach(p=>{const b=button('',()=>fill(p));b.append(element('strong',p.title),element('small',p.author+' · '+tags(p.tags)+' · '+p.body.split(/[。！？]/)[0]));$('suggestions').append(b);});
 }
 if(view==='result'){
  const r=engine.result,p=E.byPoem[r.poemId];$('grade').textContent=t('grade.'+r.grade);$('score').textContent=r.score===null?'—':r.score+' / 100';$('poem-title').textContent=p?p.title+' · '+p.author:'';$('review').textContent=t('review.'+r.grade);
  if(p){
   $('review').append(element('small',tags(p.tags)+'  ·  '+goal(n.round)));
   if(I.language==='zh-CN')$('review').append(element('small',p.note));
  }
 }
 if(view==='ending'){
  const end=engine.ending();
  $('vol').textContent=t(n.finale?'paper':'volumeEnd');
  $('second').textContent=t(n.finale?'againII':'paper')+' →';
  $('second').disabled=!!n.finale&&!s.marks.some(m=>m.id==='ending');
  $('replay').textContent=t(n.finale?'album':'replay');
  document.querySelector('.ending-scroll').scrollTop=0;
  document.querySelector('.ending-teaser').textContent=n.finale?t('fits',{n:engine.fits})+' · '+t('album')+' '+Object.keys(archive).length+'/9':t('teaser');
  document.querySelector('.ending-scroll .edition').hidden=!!n.finale;
  $('ending-view').dataset.finale=n.finale||'';
  $('ending-title').textContent=t(end.title);$('ending-note').textContent=t(end.note)+(end.imperial?' '+t('endingImperial'):'');
  if(n.finale){
   const season=s.results.rain?'rain':'snow';
   const first=E.byPoem[s.results[s.path]?.poemId],last=E.byPoem[s.results[season]?.poemId];
   $('ending-note').append(element('small',t('topic.'+s.path)+' · '+(first?.title||t('grade.unrated'))+'　/　'+t('topic.'+season)+' · '+(last?.title||t('grade.unrated')),'receipts'));
  }
  $('ending-stats').replaceChildren(...['rep','shen','lu','crown'].map(k=>element('span',k==='rep'?t('reputation',{n:s.stats[k]}):t('who.'+({shen:'shen',lu:'lu',crown:'empress'}[k]))+' · '+s.stats[k])));
 }
}
function count(){$('char-count').textContent=Array.from($('poem-input').value).length+' / 1800';}
function advance(){
 if(engine.node.finale)archive[engine.node.finale]=engine.snapshot();
 for(const id of engine.state.history.slice(0,-1))seen.add(id);
 autosave();render();
}
function forward(skip=false){
 do{
  if(engine.node.kind==='talk')seen.add(engine.node.id);
  engine.next();
 }while(skip&&engine.node.kind==='talk'&&seen.has(engine.node.id));
 advance();
}
function start(){readBook();const run=()=>{engine=new E.Engine();playing=true;advance();};if(valid(store.auto))confirm('newConfirm',run);else run();}
function resume(raw){const s=valid(raw);if(!s){toast('badSave');return;}closeModal();atSalon=false;engine=new E.Engine(s);playing=true;advance();}
function fill(poem){if(atSalon||!playing||engine.node.kind!=='poem'||engine.state.phase!=='node')return;engine.draft(poem.body);$('poem-input').value=poem.body;count();autosave();closeModal();}
function present(allowUnknown=false){
 if(composing)return;engine.draft($('poem-input').value);const r=engine.present($('poem-input').value,allowUnknown);
 if(r.status==='empty'){toast('emptyInput');return;}if(r.status==='long'){toast('tooLong');return;}
 if(['near','fragment'].includes(r.status)){
  const p=E.byPoem[r.poemId];modal(r.status==='near'?'nearTitle':'fragmentTitle',body=>{
   body.append(element('p',t(r.status==='near'?'nearBody':'fragmentBody',{title:p.title})));
   const cells=E.compare(engine.state.draft,r.target||p.body);
   for(let i=0;i<2;i++){
    const box=element('p',undefined,'proof-diff');body.append(element('h3',t(i?'source':'before')),box);
    for(const pair of cells)box.append(element(pair[0]===pair[1]?'span':'mark',pair[i]||'·'));
   }
  },[{label:'cancel',run:closeModal},{label:'restore',primary:true,run:()=>fill(p)}]);return;
 }
 if(r.status==='unknown'&&!allowUnknown){modal('unknownTitle',body=>body.append(element('p',t('unknownBody'))),[{label:'cancel',run:closeModal},{label:'presentOriginal',primary:true,run:()=>{closeModal();present(true);}}]);return;}
 if(r.status!=='inactive'){$('poem-input').blur();advance();}
}
function library(){
 let selected=E.suggest(playing&&engine.node.round?engine.node.round:'tea')[0].id,query='',tag='';
 const writable=!atSalon&&playing&&engine.node.kind==='poem'&&engine.state.phase==='node';
 modal('library',body=>{
  body.append(element('p',t('bookNote'),'book-note'));const search=element('div',undefined,'book-search'),input=element('input');input.type='search';input.placeholder=t('searchPoems');input.setAttribute('aria-label',t('searchPoems'));input.value=query;const select=element('select');select.setAttribute('aria-label',t('all'));select.append(new Option(t('all'),''));
  for(const k of new Set(E.poems.flatMap(p=>p.tags)))select.append(new Option(t('tag.'+k),k));
  select.value=tag;select.onchange=()=>{tag=select.value;filter();};search.append(input,select);body.append(search);
  const grid=element('div',undefined,'library-grid'),list=element('div',undefined,'library-list'),paper=element('article',undefined,'poem-paper');grid.append(list,paper);body.append(grid);
  function preview(){const p=E.byPoem[selected];const use=$('modal-foot').querySelector('button');if(use)use.disabled=!p;
   if(!p){paper.replaceChildren();return;}
   paper.replaceChildren(element('h3',p.title),element('p',p.author+' · '+tags(p.tags)+(writable&&engine.state.used.includes(p.id)?' · '+t('used'):''),'author'),element('p',p.body));
   if(I.language==='zh-CN')paper.append(element('small',p.note));paper.scrollTop=0;for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.poem===selected));}
  function filter(){list.replaceChildren();const q=E.normalize(query)||query.toLowerCase();const filtered=E.suggest(playing&&engine.node.round?engine.node.round:'tea').filter(p=>(!tag||p.tags.includes(tag))&&E.normalize(p.title+p.author+p.body).includes(q));
   if(!filtered.some(p=>p.id===selected))selected=filtered[0]?.id;for(const p of filtered){const b=button(p.title+' · '+p.author,()=>{selected=p.id;preview();});b.dataset.poem=p.id;list.append(b);}if(!filtered.length)list.append(element('p',t('noPoems')));preview();}
  input.addEventListener('input',()=>{query=input.value;filter();});filter();
 },writable?[{label:'usePoem',primary:true,run:()=>{if(selected)fill(E.byPoem[selected]);}}]:[]);
}
const tags=list=>list.map(k=>t('tag.'+k)).join(' / ');
function goal(id){const r=E.rounds[id];return t('goal',{tags:tags(r.tags),bonus:tags(r.bonus)});}
function history(saved){
 const state=saved||(playing?engine.state:valid(store.auto));
 modal('history',body=>{
  if(!state){body.append(element('p',t('noHistory')));return;}
  const jumps=element('div',undefined,'bookmarks');body.append(jumps);
  let second=false;
  for(const [i,id] of state.history.entries()){
   const n=E.story.byId[id];if(!n?.text)continue;
   if(n.volume===2&&!second){body.append(element('h3',t('paper'),'divider'));second=true;}
   const entry=element('div',undefined,'history-entry');
   entry.append(element('strong',t('who.'+n.who)),element('p',t(n.text)));body.append(entry);
   state.marks.forEach((m,index)=>{
    if(m.count!==i+1)return;
    const source=E.story.byId[m.id],r=state.results[source.round],box=element('div',undefined,'record');
    if(source.kind==='choice')box.append(element('strong','↳ '+t(source.options[m.pick]?.text||source.text)));
    if(source.kind==='ending')box.append(element('strong',t('volumeEnd')));
    if(source.kind==='proof')box.append(element('strong','✓ '+t('check')+' · '+S.proof(source.source).original));
    if(r){
     const p=E.byPoem[r.poemId],details=element('details');
     details.append(element('summary',t('topic.'+source.round)+' · '+(p?p.title+' '+r.score:t('grade.unrated'))),element('p',state.texts[source.round]||p?.body||''));
     box.append(details);
     jumps.append(button(p?.title||t('topic.'+source.round),()=>box.scrollIntoView({block:'center'})));
    }
    if(!saved&&playing){
     const back=button(t('rewind'),()=>confirm('rewriteAsk',()=>{if(engine.rewind(index))advance();else toast('badSave');}));
     back.dataset.rewind=m.id;box.append(back);
    }
    body.append(box);
   });
  }
 },saved?[{label:'album',run:album}]:[{label:'album',run:album},{label:'close',run:closeModal}]);
 if(!saved)$('modal-body').scrollTop=$('modal-body').scrollHeight;
}
function album(){
 readBook();
 modal('album',body=>{
  body.append(element('p',t('paper')+' · '+Object.keys(archive).length+'/9'));
  const grid=element('div',undefined,'album');body.append(grid);
  Object.entries(E.story.finales).forEach(([id,who],i)=>{
   const s=archive[id],b=button('',()=>history(s));b.disabled=!s;b.dataset.end=id;
   if(s){
    const img=element('img');img.src='assets/'+C.byId[who].asset+'.webp?art=91b2e640e35a';img.alt='';
    const copy=element('div');copy.append(element('strong',t('end.'+id)),element('small',t('topic.'+s.path)+' · '+t('read')+' ›'));b.append(img,copy);
   }else b.append(element('span',String(i+1).padStart(2,'0')+' · '+t(['s.commons','s.quiet','s.court'][i<3?0:i<6?1:i===6?0:2])));
   grid.append(b);
  });
 },playing?[{label:'history',run:()=>history()},{label:'replay',run:()=>{closeModal();start();}}]:[]);
}
function salonMenu(){
 readBook();
 modal('salon',body=>{
  body.append(element('p',t('salonHelp')));
  const grid=element('div',undefined,'menu-grid');body.append(grid);
  for(const mode of S.modes){
   const b=button(t(mode)+' · '+t('best')+' '+(best[mode]||0)+'/6',()=>{
    const run=()=>begin(S.start(mode));
    if(round&&round.index<round.ids.length)confirm('replaceSet',run);else run();
   });b.dataset.mode=mode;grid.append(b);
  }
 },[
  ...(atSalon?[{label:'leave',run:leaveSalon}]:[]),
  ...(round?[{label:'continue',primary:true,run:()=>begin(round)}]:[])
 ]);
}
function begin(s){closeModal();round=s;atSalon=true;persist();render();}
function leaveSalon(){closeModal();atSalon=false;persist();render();}
function workshop(){
 const s=atSalon?round:null,done=s&&s.index===s.ids.length;
 const c=s?S.deck(s.mode,s.seed)[s.ids[s.index]]:S.proof(engine.node.source);
 const a=s?s.answer:(engine.state.proof??={});
 const task=$('task'),foot=$('work-actions');
 const person=C.byId[s?({theme:'shen',check:'xu',order:'lu'}[c?.mode]||'master'):engine.node.who];
 $('host').src='assets/'+person.asset+'.webp?art=91b2e640e35a';$('host-name').textContent=t('who.'+person.id);
 task.replaceChildren();foot.replaceChildren();
 $('work-title').textContent=t(s?'salon':'paper');
 $('work-count').textContent=s?Math.min(s.index+1,s.ids.length)+' / '+s.ids.length+' · '+t('seals',{n:s.index-s.missed.length}):t('check');
 const add=(k,fn,cls='')=>{const b=button(t(k),fn,cls);b.dataset.action=k;foot.append(b);return b;};
 if(done){
  const score=s.index-s.missed.length,review=element('div',undefined,'seal-row');
  for(const i of s.ids)review.append(element('span',s.missed.includes(i)?'↺':'✓',s.missed.includes(i)?'practice':'stamp'));
  task.append(element('h2',t('seals',{n:score+' / '+s.index})),review);
  const log=element('div',undefined,'mini-log');
  for(const i of s.ids){
   const card=S.deck(s.mode,s.seed)[i],p=E.byPoem[card.id];
   log.append(element('p',(s.missed.includes(i)?'↺ ':'✓ ')+(card.pairs?card.pairs.map(l=>E.byPoem[l.id].title).join(' · '):p.title)+' · '+t(card.mode)));
  }
  task.append(log);
  add('leave',leaveSalon);if(s.missed.length)add('retry',()=>begin(S.start(s.mode,s.seed,s.missed)));
  add('newSet',()=>begin(S.start(s.mode)),'primary');return;
 }
 const p=E.byPoem[c.id];
 function update(key){
  const keyboard=document.activeElement.matches(':focus-visible'),scroll=task.scrollTop;
  if(!S.play(c,a,key))return;
  if(s)persist();else autosave();
  workshop();
  if(c.pairs&&Number.isInteger(key))task.scrollTop=scroll;
  if(keyboard)(task.querySelectorAll('.couplets button')[key]||task.querySelector('button:enabled')||foot.querySelector('.primary'))?.focus({preventScroll:true});
 }
 const title=c.pairs?t('couplets'):c.mode==='theme'?t('find',{tag:t('tag.'+c.tag)}):p.title+' · '+p.author;
 task.append(element('h2',title));
 const prompt=a.done?'right':c.pairs?'swapLines':c.mode==='check'?(a.found?'replace':'proof'):c.mode==='order'?'sort':null;
 if(prompt)task.append(element('p',(a.done?'✓ ':'')+t(prompt)+(a.help||a.miss?' · '+t('practice'):''),'prompt'));
 const options=element('div',undefined,'options '+c.mode);
 if(c.mode==='check'){
  const letters=element('div',undefined,'letters');
  Array.from(a.done?c.original:c.wrong).forEach((v,i)=>{
   const b=button(v,()=>update(i));b.disabled=!!(a.found||a.done);
   if(b.disabled&&i===c.pos)b.className='marked';letters.append(b);
  });
  task.append(letters);
  if(a.found&&!a.done){
   const choices=s?c.options:[c.options[2],c.options[0],c.options[1]];
   for(const v of choices)options.append(button(v,()=>update(v)));
  }
 }else if(c.pairs&&!a.done){
  const order=a.pick?.length?a.pick:c.options;
  c.pairs.forEach(({open},i)=>{
   const v=order[i],b=button(c.pairs[v].close,()=>update(i));
   b.setAttribute('aria-pressed',String(a.selected===i));
   if(a.message)b.className=v===i?'matched':'unmatched';
   options.append(element('span',open+'，'),b);
  });
 }else if(!a.done){
  for(const key of c.options){
   const b=button('',()=>update(key));
   if(c.mode==='order'){
    const i=(a.pick||[]).indexOf(key);
    b.append(element('strong',i===-1?'○':String(i+1)),element('span',S.lines(p)[key]));
    b.setAttribute('aria-pressed',String(i>=0));
   }else{
    const candidate=E.byPoem[key];
    b.append(element('strong',(a.tried===key?'× ':'')+candidate.title),element('span',S.lines(candidate).slice(-2).join('，')));
   }
   options.append(b);
  }
 }
 if(options.children.length)task.append(options);
 if(a.message&&!a.done)task.append(element('p',t(a.message),'wrong'));
 if(a.help||a.done){
  const text=element('article',undefined,'source');
  if(c.pairs){
   for(const {id,open,close} of c.pairs){
    const src=E.byPoem[id];
    text.append(element('strong',src.title+' · '+src.author),element('p',open+'，'+close+'。'));
   }
  }else{
   text.append(element('strong',p.title+' · '+tags(p.tags)),element('p',p.body));
   if(I.language==='zh-CN')text.append(element('small',p.note));
  }
  task.append(text);
 }
 if(s)add('pause',salonMenu);
 if(!a.done){
  add('source',()=>update('help')).disabled=!!a.help;
  if(c.pairs)add('submit',()=>update('submit'),'primary');
  if(c.mode==='order')add('submit',()=>update('submit'),'primary').disabled=a.pick?.length!==4;
 }else add('next',()=>{
  if(!s){if(engine.finishProof())advance();return;}
  if(S.next(s)){
   if(s.index===6)best[s.mode]=Math.max(best[s.mode]||0,6-s.missed.length);
   persist();workshop();
  }
 },'primary');
 task.scrollTop=0;
}
function relations(){modal('relations',body=>{
 const met=playing?C.met(engine.state,E.story):[];
 if(!met.length){body.append(element('p',t('castEmpty')));return;}
 body.append(element('p',t('castIntro'),'book-note'));
 for(const group of ['companions','acquaintances']){
  const people=met.filter(p=>p.group===group);if(!people.length)continue;body.append(element('h3',t('cast.'+group),'cast-heading'));
  const list=element('div',undefined,'cast-list');
  for(const p of people){const card=element('article',undefined,'cast-card'),art=element('div',undefined,'cast-art'),img=element('img'),copy=element('div',undefined,'cast-copy');card.dataset.character=p.id;img.src='assets/'+p.asset+'.webp?art=91b2e640e35a';img.alt='';img.loading='lazy';art.append(img);copy.append(element('h3',t('who.'+p.id)),element('p',t('role.'+p.id),'cast-role'),element('p',t(p.group==='companions'?p.id+'Bio':'bio.'+p.id)));
   if(p.group==='companions')copy.append(element('p',t('affinity',{n:engine.state.stats[p.id]}),'cast-affinity'));
   const last=[...engine.state.history].reverse().map(id=>E.story.byId[id]).find(n=>C.speaker(n?.who)?.id===p.id);
   if(last){const details=element('details'),summary=element('summary',t('castMemory'));details.append(summary,element('p',t(last.text)));copy.append(details);}
   card.append(art,copy);list.append(card);
  }body.append(list);
 }
});}
function help(){modal('help',body=>{const div=element('div',undefined,'help-copy');for(let i=1;i<=4;i++)div.append(element('p',t('help'+i)));div.append(element('p',t('bookHelp')),element('p',t('salonHelp')));body.append(div);});}
function slots(mode){readBook();modal(mode,body=>{
 const list=element('div',undefined,'save-list');
 const entries=mode==='load'?[['auto',store.auto],...store.slots.map((s,i)=>[i,s])]:store.slots.map((s,i)=>[i,s]);
 for(const [id,raw] of entries){const s=valid(raw),row=element('div',undefined,'save-slot'),info=element('div');info.append(element('h3',id==='auto'?t('autosave'):t('slot',{n:id+1})),element('small',s?t(chapter(s))+' · '+new Date(s.updatedAt).toLocaleString(I.language):raw?t('badSave'):t('emptySlot')));const b=button(t(mode),()=>{
   if(mode==='load'){resume(raw);return;}const save=()=>{store.slots[id]=engine.snapshot();persist(true);slots('save');};if(raw)confirm('overwriteConfirm',save);else save();
  });b.disabled=mode==='load'?!s:!playing;row.append(info,b);list.append(row);
 }body.append(list);
});}
function menu(){if(atSalon){salonMenu();return;}modal('menu',body=>{const grid=element('div',undefined,'menu-grid');for(const [key,run] of [['save',()=>slots('save')],['load',()=>slots('load')],['relations',relations],['history',()=>history()],['help',help],['salon',salonMenu],['album',album],['home',()=>{autosave();playing=false;closeModal();render();}]])grid.append(button(t(key),run));body.append(grid);});}
let soundOn=false,audio=null,musicTimer=null;
function stopMusic(){clearTimeout(musicTimer);musicTimer=null;if(audio?.state==='running')audio.suspend().catch(()=>{});}
function phrase(){if(!soundOn||document.hidden||!audio)return;const notes=[0,7,9,4,2,7,4,2],base=196;notes.forEach((n,i)=>{const at=audio.currentTime+i*.66,osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';osc.frequency.value=base*Math.pow(2,n/12);gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.045,at+.025);gain.gain.exponentialRampToValueAtTime(.001,at+1.8);osc.connect(gain).connect(audio.destination);osc.start(at);osc.stop(at+1.9);});musicTimer=setTimeout(phrase,6200);}
async function toggleSound(){soundOn=!soundOn;if(soundOn){try{audio??=new (window.AudioContext||window.webkitAudioContext)();await audio.resume();phrase();}catch{soundOn=false;}}else stopMusic();updateSound();}
function viewport(){const h=Math.round(window.visualViewport?.height||window.innerHeight);document.documentElement.style.setProperty('--viewport',h+'px');document.documentElement.classList.toggle('keyboard-open',document.activeElement===$('poem-input')&&h<window.innerHeight*.78);}
window.addEventListener('resize',viewport);window.visualViewport?.addEventListener('resize',viewport);$('poem-input').addEventListener('focus',viewport);$('poem-input').addEventListener('blur',viewport);
$('start').onclick=start;$('continue').onclick=()=>{readBook();resume(store.auto);};$('next').onclick=()=>forward();$('skip').onclick=()=>forward(true);$('result-next').onclick=()=>forward();$('submit').onclick=()=>present();$('choose-poem').onclick=library;$('book').onclick=library;$('menu').onclick=menu;$('history').onclick=()=>history();$('close-modal').onclick=closeModal;$('sound').onclick=toggleSound;$('replay').onclick=()=>engine.node.finale?album():start();
$('second').onclick=()=>{
 if(engine.node.finale){const index=engine.state.marks.findIndex(m=>m.id==='ending');confirm('rewriteAsk',()=>{if(engine.rewind(index)&&engine.second())advance();});}
 else if(engine.second())advance();
};
$('salon').onclick=salonMenu;$('album').onclick=album;$('end-home').onclick=()=>{playing=false;render();};
$('clear').onclick=()=>{engine.draft('');$('poem-input').value='';count();autosave();};
$('poem-input').addEventListener('input',()=>{engine.draft($('poem-input').value);count();autosave();});
$('poem-input').addEventListener('compositionstart',()=>composing=true);$('poem-input').addEventListener('compositionend',()=>{composing=false;engine.draft($('poem-input').value);autosave();});
$('modal').addEventListener('close',()=>{if(!$('modal').open)modalRefresh=null;});
document.addEventListener('keydown',event=>{if(event.isComposing||composing||$('modal').open||/^(INPUT|TEXTAREA|BUTTON|A)$/.test(event.target.tagName)||event.ctrlKey||event.metaKey||event.altKey)return;if(!atSalon&&playing&&engine.node.kind==='talk'&&[' ','ArrowRight'].includes(event.key)){event.preventDefault();forward();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopMusic();}else if(soundOn&&audio)audio.resume().then(phrase).catch(()=>{});});
window.addEventListener('boopland:languagechange',()=>{const refresh=modalRefresh;render();if(refresh)refresh();});
window.DaqianGame=Object.freeze({snapshot:()=>engine.snapshot(),get playing(){return playing;}});
viewport();render();if(readError)toast('badSave');
})();
