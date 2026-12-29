(()=>{'use strict';const R=GlyphRules,A=GlyphArt,I=BooplandI18n,$=id=>document.getElementById(id),t=(k,v)=>I.t('lostGlyphs.'+k,v),KEY='boopland-lost-glyphs-v1';let state=R.fresh(),storage=true,recovered=false,modalKind='',lastFocus=null,hintLevel=0,lockStep=0;
if(!window.BooplandProgress)return;
let resetting=false;
const makeBook=()=>window.BooplandProgress({merge(next,other,before,slots){
 if(resetting||other.version!==1||next.variation!==other.variation)return;
 const saved=R.sanitize(other),old=R.sanitize(before);
 for(const field of ['seen','guesses','solved','doors'])slots(next[field],saved[field],old[field]);
 for(let c=0;c<4;c++){
  if(saved.solved[c])for(const id of R.groups[c])next.guesses[id]=saved.guesses[id];
  if(saved.doors[c])next.choices[c]=saved.choices[c];
  else slots(next.choices[c],saved.choices[c],old.choices[c]);
 }
 Object.assign(next,R.sanitize(next));
}});
const books=[makeBook(),makeBook()],keys=[KEY,KEY+'-remix'];
let shown=0;
const memory=[];
const newSeed=()=>1+Math.floor(Math.random()*4294967295);
function readBook(slot){
 try{
  const raw=books[slot].getItem(keys[slot]);
  if(raw)try{
   const parsed=JSON.parse(raw),clean=R.sanitize(parsed);
   if(!!slot===!!clean.variation){
    recovered ||= Object.keys(clean).some(k=>JSON.stringify(clean[k])!==JSON.stringify(parsed[k]));
    return clean;
   }
   recovered=true;
  }catch{recovered=true;}
 }catch{storage=false;}
 return memory[slot] || R.fresh(slot?newSeed():0);
}
const original=readBook(0),remix=readBook(1);
if(remix.active&&remix.seen.some(Boolean)){shown=1;state=remix;}else state=original;
let edition=R.edition(state);
function swapBook(){
 save();
 shown=1-shown;
 state=readBook(shown);
 edition=R.edition(state);
 if(shown)state.active=true;
 else {
  const other=readBook(1);
  other.active=false;memory[1]=other;
  try{books[1].setItem(keys[1],JSON.stringify(other));}catch{storage=false;}
 }
 hintLevel=0;lockStep=0;
 if(modalKind)hideModal();
 render();status(shown?'remix':'original');
}
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const button=(label,fn,cls='')=>{const b=el('button',cls,label);b.onclick=fn;return b;};
function save(write=true){memory[shown]=state;if(write)try{books[shown].setItem(keys[shown],JSON.stringify(state));storage=true;}catch{storage=false;}$('save').classList.toggle('unsaved', !storage);$('save').textContent=t(storage?'saved':'unsaved');}
function status(k){$('status').classList.toggle('warning',['needEvidence','wrongWords','wrongLock','saveRecovered'].includes(k));$('status').textContent=k?t(k):'';}
function phrase(ids){const row=el('div','phrase');ids.forEach(id=>{const b=button('',()=>{const c=Math.floor(id/8);if(!R.unlocked(state,c))return;state.chapter=c;state.page=edition.order[c].indexOf(id)<4?0:1;state.tab='book';render();const target=$('guess-'+id);if(target)target.focus();},'glyph-btn');b.innerHTML=A.glyph(edition.marks[id]);
  const known=state.solved[Math.floor(id/8)];
  b.dataset.ink=known?'known':state.guesses[id]>=0?'pencil':'new';
  b.setAttribute('aria-label',state.solved[Math.floor(id/8)]?t('w'+id):t('notebook')+' '+(id+1));row.append(b);});return row;}
function pager(current,total,fn,section='observe'){const row=el('div','pager');const prev=button('←',()=>fn(current-1)),next=button('→',()=>fn(current+1));prev.setAttribute('aria-label',t(section)+' −1');next.setAttribute('aria-label',t(section)+' +1');prev.disabled=current===0;next.disabled=current===total-1;row.append(prev,el('span','',`${current+1} / ${total}`),next);return row;}
function drawScene(stage){if(state.chapter===3){const box=el('div','done');box.innerHTML=A.scene('garden');box.append(el('h2','',t('c3')),el('p','',t('finalNote')),button(t('mechanism'),()=>{state.tab='lock';render();},'primary'));stage.append(box);return;}
 const index=state.chapter*4+state.scene;state.seen[index]=true;const data=R.scenes[index];const head=el('div','scene-head');head.append(el('h2','',t('s'+index)),el('span','',t('seen',{n:state.seen.slice(state.chapter*4,state.chapter*4+4).filter(Boolean).length})));stage.append(head);
 const panels=el('div','panels');data.art.forEach((name,i)=>{const panel=el('div','panel');panel.innerHTML=A.scene(name);panel.append(phrase(data.pairs[i]));panels.append(panel);});stage.append(panels,el('p','caption',t('e'+index)),pager(state.scene,4,n=>{state.scene=n;status('');render();}));}
function markDuplicates(grid, chapter) {
  const guesses = R.groups[chapter].map(id => state.guesses[id]);
  for (const select of grid.querySelectorAll('select')) {
    const value = Number(select.value);
    const duplicate = value >= 0 && guesses.indexOf(value) !== guesses.lastIndexOf(value);
    select.setAttribute('aria-invalid', String(duplicate));
    select.closest('.wordrow').classList.toggle('duplicate', duplicate);
  }
}
function drawBook(stage){if(state.chapter===3){const box=el('div','done');box.innerHTML=A.scene('journal');box.append(el('p','',t('d3')),button(t('c0'),()=>{state.chapter=0;render();}));stage.append(box);return;}
const c=state.chapter;stage.append(el('h2','',t('notebook')+' · '+t(state.solved[c]?'known':'unknown')),el('p','book-note',t('bookText')));const grid=el('div','bookgrid');edition.order[c].slice(state.page*4,state.page*4+4).forEach(id=>{const row=el('label','wordrow');row.innerHTML=A.glyph(edition.marks[id]);row.dataset.ink=state.solved[c]?'known':state.guesses[id]>=0?'pencil':'new';const s=el('select');s.id='guess-'+id;s.setAttribute('aria-label',t('notebook')+' '+(id+1));s.append(new Option(t('choose'),'-1'));edition.candidates[c].forEach(v=>{s.append(new Option(t('w'+v),String(v)));});s.value=state.guesses[id];s.disabled=state.solved[c];s.onchange=()=>{state.guesses[id]=Number(s.value);row.dataset.ink=state.guesses[id]>=0?'pencil':'new';markDuplicates(grid,c);save();status('');};row.append(s);grid.append(row);});markDuplicates(grid,c);stage.append(grid);const bookBottom=el('div','book-bottom');bookBottom.append(pager(state.page,2,n=>{state.page=n;render();},'notebook'));const actions=el('div','book-actions');const verify=button(t('verify'),()=>{if(!state.seen.slice(c*4,c*4+4).every(Boolean)){status('needEvidence');return;}if(!R.validate(state,c)){
  const group=edition.order[c], missing=group.findIndex(id=>state.guesses[id]<0);
  if(missing>=0){
    state.page=Math.floor(missing/4);render();
    $('guess-'+group[missing]).focus();
  }
  status('wrongWords');
  $('status').textContent+=' · ✓ '+group.filter(id=>state.guesses[id]===id).length+'/'+group.length;
  return;
}state.solved[c]=true;render();status('wordsOK');},'primary');verify.disabled=state.solved[c];if(!state.solved[c])actions.append(verify);if(state.solved[c])actions.append(button(t('mechanism'),()=>{state.tab='lock';render();}));bookBottom.append(actions);stage.append(bookBottom);}
function drawLock(stage){const c=state.chapter;if(state.doors[c]){const box=el('div','done');box.innerHTML=A.scene(['open','tree','togetherSeed','garden'][c]);box.append(el('h2','',t(c===3?'ending':'doorOK')),el('p','',c===3?(shown?t('remixEnd'):t('endingText')):state.doors[3]?t('allDone'):t('c'+(c+1))));if(c<3)box.append(button(t('next'),()=>{state.chapter=c+1;state.scene=0;state.page=0;state.tab='scene';hintLevel=0;status('');render();},'primary'));else box.append(button(t('notebook'),()=>{state.chapter=0;state.tab='book';render();}));stage.append(box);return;}
if(c<3&&!state.solved[c]){const box=el('div','done locked');box.innerHTML=A.scene('closed');edition.locks[c].signs.forEach(ids=>box.append(phrase(ids)));box.append(el('p','',t('locked')),button(t('notebook'),()=>{state.tab='book';render();},'primary'));stage.append(box);return;}stage.append(el('h2','',t('mechanism')));const body=el('div','lockbody'),signs=el('div','signs');edition.locks[c].signs.forEach((ids,i)=>{if(c===3&&i!==lockStep)return;const sign=el('div','sign');sign.append(el('p','',t('inscription',{n:i+1})),phrase(ids));signs.append(sign);});const controls=el('div','controls');edition.locks[c].fields.forEach((f,i)=>{if(c===3&&(lockStep<3?i!==lockStep:i<3))return;const row=el('div','control'),label=el('label','',t(f.key));label.htmlFor='choice-'+i;const s=el('select');s.id='choice-'+i;s.append(new Option(t('choose'),'-1'));f.options.forEach(v=>s.append(new Option(t('w'+v),v)));s.value=state.choices[c][i];s.onchange=()=>{state.choices[c][i]=Number(s.value);save();status('');};row.append(label,s);controls.append(row);});body.append(signs,controls);stage.append(body);if(c===3)stage.append(pager(lockStep,4,n=>{lockStep=n;render();},'mechanism'));const bottom=el('div','lockbottom');if(c<3&&!state.solved[c])bottom.append(el('p','',t('locked')));bottom.append(button(t('try'),()=>{if(c<3&&!state.solved[c])return status('locked');if(!R.operate(state,c,state.choices[c]))return status('wrongLock');state.doors[c]=true;render();status(c===3?'allDone':'doorOK');},'primary'));stage.append(bottom);}
function render(write=true){document.title=t('title');I.apply();$('chapter').replaceChildren();for(let c=0;c<4;c++){const o=new Option((shown?'✦ ':'')+t('c'+c)+(state.doors[c]?' ✓':''),c);o.disabled=!R.unlocked(state,c);$('chapter').append(o);}$('chapter').append(new Option((shown?'↶ ':'✦ ')+t(shown?'original':'remix'),'swap'));$('chapter').value=state.chapter;$('progress').parentElement.style.setProperty('--known',state.solved.filter(Boolean).length/3*100+'%');$('progress').textContent=t('progress',{n:state.solved.filter(Boolean).length*8});document.querySelectorAll('[data-tab]').forEach(b=>{b.classList.toggle('active',b.dataset.tab===state.tab);b.setAttribute('aria-pressed',String(b.dataset.tab===state.tab));});const stage=$('stage');stage.dataset.tab=state.tab;stage.replaceChildren();({scene:drawScene,book:drawBook,lock:drawLock})[state.tab](stage);save(write);}
function hideModal(){$('modal').close();modalKind='';if(lastFocus?.isConnected)lastFocus.focus();}
function showModal(kind){if(!$('modal').open)lastFocus=document.activeElement;modalKind=kind;$('modal').dataset.kind=kind;$('modalActions').replaceChildren();let title=kind==='help'?'help':kind==='pause'?'pause':kind==='reset'?'restart':'hint';let body=kind==='help'?'helpText':kind==='pause'?'pausedText':kind==='reset'?'restartText':(hintLevel?'d':'h')+state.chapter;$('modalTitle').textContent=t(title);$('modalBody').textContent=kind==='reset'?(shown?t('remixReset'):t('original')+' · '+t(body)):t(body);
 if(kind==='pause'||kind==='help')$('modalBody').textContent+='\n\n'+t('remixHelp');
 if(kind==='reset')$('modalActions').append(button(t('cancel'),hideModal),button(t('erase'),()=>{resetting=true;state=R.fresh(shown?newSeed():0);edition=R.edition(state);hintLevel=0;lockStep=0;hideModal();status('');render();resetting=false;},'primary'));else if(kind==='hint')$('modalActions').append(button(t('hintMore'),()=>{hintLevel=1;showModal('hint');}),button(t('close'),hideModal,'primary'));else $('modalActions').append(button(t(kind==='pause'?'resume':'close'),hideModal,'primary'));if(kind==='pause')$('modalActions').append(button(t(shown?'original':'remix'),swapBook));
 if(!$('modal').open)$('modal').showModal();$('modalBody').scrollTop=0;}
$('chapter').onchange=e=>{if(e.target.value==='swap')return swapBook();const c=Number(e.target.value);if(!R.unlocked(state,c))return;state.chapter=c;state.scene=0;state.page=0;hintLevel=0;status('');render();};document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{state.tab=b.dataset.tab;status('');render();});$('help').onclick=()=>showModal('help');$('pause').onclick=()=>showModal('pause');$('restart').onclick=()=>showModal('reset');$('hint').onclick=()=>{hintLevel=0;showModal('hint');};$('modal').addEventListener('cancel',e=>{e.preventDefault();hideModal();});document.addEventListener('keydown',e=>{if(e.ctrlKey||e.altKey||e.metaKey)return;if(e.key==='Escape'&&!$('modal').open){e.preventDefault();showModal('pause');return;}if($('modal').open||['SELECT','INPUT','TEXTAREA'].includes(document.activeElement?.tagName))return;if(state.tab==='scene'&&state.chapter<3&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();state.scene=Math.max(0,Math.min(3,state.scene+(e.key==='ArrowRight'?1:-1)));render();}});document.addEventListener('visibilitychange',()=>{if(document.hidden){if(!$('modal').open)showModal('pause');}});window.addEventListener('blur',()=>{if(!$('modal').open)showModal('pause');});window.addEventListener('boopland:languagechange',()=>{render(false);status('');if(modalKind)showModal(modalKind);});render(false);if(recovered)status('saveRecovered');
})();
