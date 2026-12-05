(function(){
'use strict';
const I=window.BooplandI18n,E=window.DaqianEngine,C=window.DaqianCharacters,$=id=>document.getElementById(id),t=(key,args)=>I.t('daqian.'+key,args);
const KEY='boopland-daqian-poet-v1';
let engine=new E.Engine(),playing=false,composing=false,toastTimer,modalRefresh=null,store={version:1,auto:null,slots:[null,null,null]},readError=false,storageWarned=false;
try{const raw=localStorage.getItem(KEY);if(raw){const value=JSON.parse(raw);if(value.version!==1||!Array.isArray(value.slots))throw Error('Invalid store');store={version:1,auto:value.auto||null,slots:[0,1,2].map(i=>value.slots[i]||null)};}}catch{readError=true;}
function valid(raw){try{return E.restore(raw);}catch{return null;}}
function persist(explicit=false){try{localStorage.setItem(KEY,JSON.stringify(store));if(explicit)toast('saved');return true;}catch{if(explicit||!storageWarned)toast('saveFailed');storageWarned=true;return false;}}
function autosave(){if(playing){store.auto=engine.snapshot();persist();}}
function toast(key){clearTimeout(toastTimer);$('toast').textContent=t(key);$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,4200);}
function element(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e;}
function button(label,action,cls){const e=element('button',label,cls);e.type='button';e.addEventListener('click',action);return e;}
function closeModal(){if($('modal').open)$('modal').close();modalRefresh=null;}
function modal(title,build,actions=[]){
 modalRefresh=()=>modal(title,build,actions);$('modal-title').textContent=t(title);$('modal-body').replaceChildren();$('modal-foot').replaceChildren();build($('modal-body'));
 for(const a of actions)$('modal-foot').append(button(t(a.label),a.run,a.primary?'primary':''));
 if(!$('modal').open)$('modal').showModal();$('modal-body').scrollTop=0;
}
function confirm(key,run){modal('menu',body=>body.append(element('p',t(key))),[{label:'cancel',run:closeModal},{label:'confirm',primary:true,run:()=>{closeModal();run();}}]);}
function chapter(state=engine.state){const id=state.node;if(['palace','empress','teacher','visit','guest','guest-question','imperial','next-topic','imperial-poem','imperial-good','imperial-soft','afu-visitors','gui-heard','empress-heard','gui-wait','phoenix','ending'].includes(id))return'chapterCoda';if(state.route)return'chapterGift';if(E.story.byId[id]?.scene==='banquet')return'chapterBanquet';return'chapterArrival';}
function updateSound(){const key=soundOn?'soundOn':'soundOff';$('sound').setAttribute('data-i18n-label','daqian.'+key);$('sound').setAttribute('aria-label',t(key));$('sound').setAttribute('title',t(key));$('sound').setAttribute('aria-pressed',String(soundOn));}
function render(){
 const n=engine.node,s=engine.state,view=!playing?'title':s.phase==='result'?'result':n.kind==='poem'?'compose':n.kind==='ending'?'ending':'story';
 I.apply();document.title=t('title');$('book').title=t('library');updateSound();
 for(const name of ['title','story','compose','result','ending'])$(name+'-view').hidden=name!==view;
 const scene=playing?n.scene:'courtyard',cast=C.onStage(n);$('stage').dataset.view=view;$('stage').dataset.mode=n.kind;$('stage').dataset.scene=scene;$('stage').dataset.actor=cast.active?.asset||'';
 const src='assets/'+scene+'.png';if($('scenery').getAttribute('src')!==src)$('scenery').src=src;
 for(const [id,person] of [['portrait',cast.active],['listener',cast.listener]]){const img=$(id);img.hidden=view!=='story'||!person;img.dataset.character=person?.id||'';if(person){const path='assets/'+person.asset+'.png';if(img.getAttribute('src')!==path)img.src=path;}}
 $('chapter-strip').hidden=view!=='story';$('chapter-label').textContent=t(chapter());$('reputation').textContent=t('reputation',{n:s.stats.rep});
 $('continue').hidden=!valid(store.auto);
 if(view==='story'){
  $('speaker').textContent=t('who.'+n.who);$('dialogue-text').textContent=t(n.text);$('page-mark').textContent=String(s.history.length).padStart(2,'0');
  $('speaker-role').hidden=!C.speaker(n.who);$('speaker-role').textContent=C.speaker(n.who)?t('role.'+n.who):'';
  $('choices').replaceChildren();$('next').hidden=n.kind==='choice';
  if(n.kind==='choice')n.options.forEach((o,i)=>$('choices').append(button(t(o.text),()=>{engine.choose(i);advance();})));
  document.querySelector('.dialogue-scroll').scrollTop=0;
 }
 if(view==='compose'){
  $('round-name').textContent=t('roundName.'+n.round);$('round-topic').textContent=t('topic.'+n.round);$('round-hint').textContent=t('hint.'+n.round);
  if($('poem-input').value!==s.draft)$('poem-input').value=s.draft;count();$('suggestions').replaceChildren();
  E.suggest(n.round).slice(0,3).forEach(p=>{const b=button('',()=>fill(p));b.append(element('strong',p.title),element('small',p.author+' · '+p.body.split(/[。！？]/)[0]));$('suggestions').append(b);});
 }
 if(view==='result'){
  const r=engine.result,p=E.byPoem[r.poemId];$('grade').textContent=t('grade.'+r.grade);$('score').textContent=r.score===null?'—':r.score+' / 100';$('poem-title').textContent=p?p.title+' · '+p.author:'';$('review').textContent=t('review.'+r.grade);
 }
 if(view==='ending'){
  const end=engine.ending();$('ending-title').textContent=t(end.title);$('ending-note').textContent=t(end.note)+(end.imperial?' '+t('endingImperial'):'');$('ending-stats').replaceChildren(...['rep','shen','lu','crown'].map(k=>element('span',k==='rep'?t('reputation',{n:s.stats[k]}):t('who.'+({shen:'shen',lu:'lu',crown:'empress'}[k]))+' · '+s.stats[k])));
 }
}
function count(){$('char-count').textContent=Array.from($('poem-input').value).length+' / 1800';}
function advance(){autosave();render();}
function start(){const run=()=>{engine=new E.Engine();playing=true;advance();};if(valid(store.auto))confirm('newConfirm',run);else run();}
function resume(raw){const s=valid(raw);if(!s){toast('badSave');return;}closeModal();engine=new E.Engine(s);playing=true;advance();}
function fill(poem){if(!playing||engine.node.kind!=='poem'||engine.state.phase!=='node')return;engine.draft(poem.body);$('poem-input').value=poem.body;count();autosave();closeModal();}
function present(allowUnknown=false){
 if(composing)return;engine.draft($('poem-input').value);const r=engine.present($('poem-input').value,allowUnknown);
 if(r.status==='empty'){toast('emptyInput');return;}if(r.status==='long'){toast('tooLong');return;}
 if(['near','fragment'].includes(r.status)){
  const p=E.byPoem[r.poemId];modal(r.status==='near'?'nearTitle':'fragmentTitle',body=>body.append(element('p',t(r.status==='near'?'nearBody':'fragmentBody',{title:p.title}))),[{label:'cancel',run:closeModal},{label:'restore',primary:true,run:()=>fill(p)}]);return;
 }
 if(r.status==='unknown'&&!allowUnknown){modal('unknownTitle',body=>body.append(element('p',t('unknownBody'))),[{label:'cancel',run:closeModal},{label:'presentOriginal',primary:true,run:()=>{closeModal();present(true);}}]);return;}
 if(r.status!=='inactive'){$('poem-input').blur();advance();}
}
function library(){
 let selected=E.suggest(playing&&engine.node.round?engine.node.round:'tea')[0].id,query='';
 const writable=playing&&engine.node.kind==='poem'&&engine.state.phase==='node';
 modal('library',body=>{
  body.append(element('p',t('bookNote'),'book-note'));const search=element('div',undefined,'book-search'),input=element('input');input.type='search';input.placeholder=t('searchPoems');input.setAttribute('aria-label',t('searchPoems'));input.value=query;search.append(input);body.append(search);
  const grid=element('div',undefined,'library-grid'),list=element('div',undefined,'library-list'),paper=element('article',undefined,'poem-paper');grid.append(list,paper);body.append(grid);
  function preview(){const p=E.byPoem[selected];paper.replaceChildren(element('h3',p.title),element('p',p.author,'author'),element('p',p.body));paper.scrollTop=0;for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.poem===selected));}
  function filter(){list.replaceChildren();const q=E.normalize(query)||query.toLowerCase();const filtered=E.suggest(playing&&engine.node.round?engine.node.round:'tea').filter(p=>E.normalize(p.title+p.author+p.body).includes(q));for(const p of filtered){const b=button(p.title+' · '+p.author,()=>{selected=p.id;preview();});b.dataset.poem=p.id;list.append(b);}if(!filtered.length)list.append(element('p',t('noPoems')));preview();}
  input.addEventListener('input',()=>{query=input.value;filter();});filter();
 },writable?[{label:'usePoem',primary:true,run:()=>fill(E.byPoem[selected])}]:[]);
}
function history(){modal('history',body=>{if(!playing){body.append(element('p',t('noHistory')));return;}for(const id of engine.state.history){const n=E.story.byId[id];if(!n?.text)continue;const entry=element('div',undefined,'history-entry');entry.append(element('strong',t('who.'+n.who)),element('p',t(n.text)));body.append(entry);}});$('modal-body').scrollTop=$('modal-body').scrollHeight;}
function relations(){modal('relations',body=>{
 const met=playing?C.met(engine.state,E.story):[];
 if(!met.length){body.append(element('p',t('castEmpty')));return;}
 body.append(element('p',t('castIntro'),'book-note'));
 for(const group of ['companions','acquaintances']){
  const people=met.filter(p=>p.group===group);if(!people.length)continue;body.append(element('h3',t('cast.'+group),'cast-heading'));
  const list=element('div',undefined,'cast-list');
  for(const p of people){const card=element('article',undefined,'cast-card'),art=element('div',undefined,'cast-art'),img=element('img'),copy=element('div',undefined,'cast-copy');card.dataset.character=p.id;img.src='assets/'+p.asset+'.png';img.alt='';img.loading='lazy';art.append(img);copy.append(element('h3',t('who.'+p.id)),element('p',t('role.'+p.id),'cast-role'),element('p',t(p.group==='companions'?p.id+'Bio':'bio.'+p.id)));
   if(p.group==='companions')copy.append(element('p',t('affinity',{n:engine.state.stats[p.id]}),'cast-affinity'));
   const last=[...engine.state.history].reverse().map(id=>E.story.byId[id]).find(n=>C.speaker(n?.who)?.id===p.id);
   if(last){const details=element('details'),summary=element('summary',t('castMemory'));details.append(summary,element('p',t(last.text)));copy.append(details);}
   card.append(art,copy);list.append(card);
  }body.append(list);
 }
});}
function help(){modal('help',body=>{const div=element('div',undefined,'help-copy');for(let i=1;i<=4;i++)div.append(element('p',t('help'+i)));body.append(div);});}
function slots(mode){modal(mode,body=>{
 const list=element('div',undefined,'save-list');
 const entries=mode==='load'?[['auto',store.auto],...store.slots.map((s,i)=>[i,s])]:store.slots.map((s,i)=>[i,s]);
 for(const [id,raw] of entries){const s=valid(raw),row=element('div',undefined,'save-slot'),info=element('div');info.append(element('h3',id==='auto'?t('autosave'):t('slot',{n:id+1})),element('small',s?t(chapter(s))+' · '+new Date(s.updatedAt).toLocaleString(I.language):raw?t('badSave'):t('emptySlot')));const b=button(t(mode),()=>{
   if(mode==='load'){resume(raw);return;}const save=()=>{store.slots[id]=engine.snapshot();persist(true);slots('save');};if(raw)confirm('overwriteConfirm',save);else save();
  });b.disabled=mode==='load'?!s:!playing;row.append(info,b);list.append(row);
 }body.append(list);
});}
function menu(){modal('menu',body=>{const grid=element('div',undefined,'menu-grid');for(const [key,run] of [['save',()=>slots('save')],['load',()=>slots('load')],['relations',relations],['history',history],['help',help],['home',()=>{autosave();playing=false;closeModal();render();}]])grid.append(button(t(key),run));body.append(grid);});}
let soundOn=false,audio=null,musicTimer=null;
function stopMusic(){clearTimeout(musicTimer);musicTimer=null;if(audio?.state==='running')audio.suspend().catch(()=>{});}
function phrase(){if(!soundOn||document.hidden||!audio)return;const notes=[0,7,9,4,2,7,4,2],base=196;notes.forEach((n,i)=>{const at=audio.currentTime+i*.66,osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';osc.frequency.value=base*Math.pow(2,n/12);gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.045,at+.025);gain.gain.exponentialRampToValueAtTime(.001,at+1.8);osc.connect(gain).connect(audio.destination);osc.start(at);osc.stop(at+1.9);});musicTimer=setTimeout(phrase,6200);}
async function toggleSound(){soundOn=!soundOn;if(soundOn){try{audio??=new (window.AudioContext||window.webkitAudioContext)();await audio.resume();phrase();}catch{soundOn=false;}}else stopMusic();updateSound();}
function viewport(){const h=Math.round(window.visualViewport?.height||window.innerHeight);document.documentElement.style.setProperty('--viewport',h+'px');document.documentElement.classList.toggle('keyboard-open',document.activeElement===$('poem-input')&&h<window.innerHeight*.78);}
window.addEventListener('resize',viewport);window.visualViewport?.addEventListener('resize',viewport);$('poem-input').addEventListener('focus',viewport);$('poem-input').addEventListener('blur',viewport);
$('start').onclick=start;$('continue').onclick=()=>resume(store.auto);$('next').onclick=()=>{engine.next();advance();};$('result-next').onclick=()=>{engine.next();advance();};$('submit').onclick=()=>present();$('choose-poem').onclick=library;$('book').onclick=library;$('menu').onclick=menu;$('history').onclick=history;$('close-modal').onclick=closeModal;$('sound').onclick=toggleSound;$('replay').onclick=start;$('end-home').onclick=()=>{playing=false;render();};
$('clear').onclick=()=>{engine.draft('');$('poem-input').value='';count();autosave();};
$('poem-input').addEventListener('input',()=>{engine.draft($('poem-input').value);count();autosave();});
$('poem-input').addEventListener('compositionstart',()=>composing=true);$('poem-input').addEventListener('compositionend',()=>{composing=false;engine.draft($('poem-input').value);autosave();});
$('modal').addEventListener('close',()=>modalRefresh=null);
document.addEventListener('keydown',event=>{if(event.isComposing||composing||$('modal').open||/^(INPUT|TEXTAREA|BUTTON|A)$/.test(event.target.tagName)||event.ctrlKey||event.metaKey||event.altKey)return;if(playing&&engine.node.kind==='talk'&&[' ','ArrowRight'].includes(event.key)){event.preventDefault();engine.next();advance();}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){autosave();stopMusic();}else if(soundOn&&audio)audio.resume().then(phrase).catch(()=>{});});window.addEventListener('pagehide',autosave);
window.addEventListener('boopland:languagechange',()=>{const refresh=modalRefresh;render();if(refresh)refresh();});
window.DaqianGame=Object.freeze({snapshot:()=>engine.snapshot(),get playing(){return playing;}});
viewport();render();if(readError)toast('badSave');
})();
