(function(){
'use strict';
const E=StoryEngine,A=StoryArt,$=id=>document.getElementById(id),KEY='boopland-paper-storyteller-v1';
const t=(k,v)=>BooplandI18n.t('paperStory.'+k,v),name=p=>p?t('name_'+p):t('none');
if(!window.BooplandBook||!window.BooplandProgress)return;
const storage=window.BooplandBook({pages:['boards','drafts'],sets:['completed','rewritten'],records:{hints:'max',draftHints:'max'}});
let storageOK=true,save;
try{save=E.sanitizeSave(JSON.parse(storage.getItem(KEY)));}catch{save=E.sanitizeSave(null);}
if (window.BooplandFeed) save.level = window.BooplandFeed.pick(E.levels.length);
const stories=rewrite=>rewrite?E.rewrites:E.levels;
const stamps=rewrite=>rewrite?save.rewritten:save.completed;
const boards=l=>l.rewrite?save.drafts:save.boards;
const title=l=>l.rewrite?t('rewrite')+' · '+String(l.id+1).padStart(2,'0'):t('title_'+l.id);
let shelf=false;
let level=stories(save.rewrite&&!window.BooplandFeed)[save.level],board=boards(level)[level.id]||Array(level.size).fill(null),selected=0,undo=[],modal='',previewIndex=0,timer=null,lastFocus=null,previewResult=null;
function persist(){save.level=level.id;save.rewrite=!!level.rewrite;boards(level)[level.id]=E.copy(board);try{storage.setItem(KEY,JSON.stringify(save));storageOK=true;}catch{storageOK=false;}$('save-status').textContent=window.BooplandFeed?.saveNote ?? t(storageOK?'saved':'storageOff');}
function nvalues(v={}){return Object.fromEntries(Object.entries(v).map(([k,p])=>[k,name(p)]));}
function goalText(r){return t('goal_'+r.type,nvalues(r.a?{a:r.a,...r.b?{b:r.b}:{}}:{}));}
function narration(result){return t('event_'+result.key,nvalues(result.values));}
function names(){return Object.fromEntries(E.PEOPLE.map(p=>[p,name(p)]));}
function initialText(){
 if(level.rewrite&&level.id===13)return name('m')+' · '+name('n')+'  —  '+t('wet');
 return t(level.id===13?'initialWet':level.id===16?'initialRelay':'initialDefault');}
function button(text,fn,cls=''){const el=document.createElement('button');el.textContent=text;el.className=cls;el.addEventListener('click',fn);return el;}
function p(text,cls='sheet-text'){const el=document.createElement('p');el.className=cls;el.textContent=text;return el;}
function render(){
 document.title=t('title');BooplandI18n.apply();
 $('chapter').textContent=t('progress',{chapter:level.chapter+1,n:level.id%6+1});const chapterName=document.createElement('span');chapterName.className='chapter-name';chapterName.textContent=' · '+t('chapter_'+level.chapter);$('chapter').append(chapterName);
 $('story-title').textContent=title(level);
 $('goal-count').textContent=t('goal',{n:level.goals.length})+' ↗';$('goal-first').textContent=goalText(level.goals[0]);
 const sim=E.simulate(level,board),panels=$('panels');panels.className='panels'+(level.size>=5?' many':'')+(level.size>=7?' eight':'');panels.setAttribute('aria-label',t('preview'));panels.replaceChildren();
 board.forEach((f,i)=>{
  const b=button('',()=>{selected=i;render();document.querySelector(`[data-panel="${i}"]`).focus({preventScroll:true});});b.className='panel'+(!f?' blank':'');b.dataset.panel=i;b.setAttribute('aria-pressed',i===selected);b.setAttribute('aria-label',t('panel',{n:i+1})+': '+(f?t('scene_'+f.scene)+' · '+f.cast.map(name).join(', '):t('empty')));
  b.innerHTML=`<span class="panel-number">${i+1}</span>${A.draw(f,sim.frames[i].state,names())}<span class="panel-caption">${A.esc(f?t('scene_'+f.scene):t('empty'))}</span>`;panels.append(b);
 });
 $('edit-title').textContent=t('edit',{n:selected+1});
 const f=board[selected],scene=$('scene');scene.replaceChildren(new Option(t('empty'),''),...level.scenes.map(s=>new Option(t('scene_'+s),s)));scene.value=f?.scene||'';
 ['left','right'].forEach((id,i)=>{const select=$(id);select.replaceChildren(...E.PEOPLE.map(p=>new Option(name(p),p)));select.value=f?.cast[i]||E.PEOPLE[i];select.disabled=!f;});
 $('right-field').hidden=!f||E.SCENES[f.scene]===1;
 $('left-name').textContent=t('actor1');$('right-name').textContent=t('actor2');
 $('rule').textContent=f?t('rule_'+f.scene):t('startTip');$('rule').setAttribute('aria-label',t('help')+': '+$('rule').textContent);
 $('live-event').textContent=narration(sim.frames[selected]);
 $('earlier').disabled=selected===0;$('later').disabled=selected===level.size-1;$('erase').disabled=!f;$('undo').disabled=!undo.length;
 $('progress').textContent=t('completed',{n:stamps(level.rewrite).length});$('save-status').textContent=window.BooplandFeed?.saveNote ?? t(storageOK?'saved':'storageOff');
}
function mutate(next){undo.push(E.copy(board));if(undo.length>80)undo.shift();board=next;persist();render();}
function placeCurrent(){
 const scene=$('scene').value;if(!scene){const next=E.copy(board);next[selected]=null;mutate(next);return;}
 let a=$('left').value,b=$('right').value;if(a===b)b=E.PEOPLE.find(p=>p!==a);
 mutate(E.place(level,board,selected,scene,E.SCENES[scene]===1?[a]:[a,b]));
}
$('scene').addEventListener('change',placeCurrent);
$('left').addEventListener('change',placeCurrent);
$('right').addEventListener('change',()=>{if($('right').value===$('left').value)$('left').value=E.PEOPLE.find(p=>p!==$('right').value);placeCurrent();});
function move(delta){const next=E.copy(board);[next[selected],next[selected+delta]]=[next[selected+delta],next[selected]];selected+=delta;mutate(next);}
$('earlier').onclick=()=>move(-1);$('later').onclick=()=>move(1);
$('erase').onclick=()=>{const next=E.copy(board);next[selected]=null;mutate(next);};
function undoMove(){if(!undo.length)return;board=undo.pop();persist();render();}
$('undo').onclick=undoMove;
$('reset').onclick=()=>{mutate(Array(level.size).fill(null));$('save-status').textContent=window.BooplandFeed?.saveNote ?? t('resetDone');};
function stop(){if(timer){clearInterval(timer);timer=null;}const play=$('play-toggle');if(play)play.textContent=t('play');}
function close(){stop();$('sheet').close();modal='';if(lastFocus?.isConnected)lastFocus.focus();}
function sheet(title,type){stop();if(!$('sheet').open)lastFocus=document.activeElement;modal=type;$('sheet-title').textContent=title;$('sheet-body').replaceChildren();if(!$('sheet').open)$('sheet').showModal();$('sheet-close').focus();if(type==='help')$('sheet-body').scrollTop=0;return $('sheet-body');}
$('sheet-close').onclick=close;$('sheet').addEventListener('cancel',e=>{e.preventDefault();close();});
function checklist(parent,result){const ul=document.createElement('ul');ul.className='checklist';level.goals.forEach((r,i)=>{const li=document.createElement('li');const yes=result?.goals[i];li.className=yes?'yes':'';li.textContent=(result?(yes?'✓ ':'○ '):'◇ ')+goalText(r);ul.append(li);});parent.append(ul);}
function showGoals(){const body=sheet(t('goal',{n:level.goals.length}),'goals');if(level.rewrite)body.append(p(t('rewriteRule')));body.append(p(initialText()));checklist(body,E.simulate(level,board));}
$('goal-button').onclick=showGoals;
function help(sceneOnly){const body=sheet(t('help'),'help');body.append(p(t('how')),p(t('keyboard')),p(t('truth')));const list=sceneOnly?[sceneOnly]:Object.keys(E.SCENES);list.forEach(s=>{const details=document.createElement('details');details.className='scene-guide';details.open=!!sceneOnly;const summary=document.createElement('summary');summary.textContent=t('scene_'+s);details.append(summary,p(t('rule_'+s)));body.append(details);});}
$('help').onclick=()=>help();$('rule').onclick=()=>help(board[selected]?.scene);
function readPages(){
 if(!storageOK||window.BooplandFeed)return;
 try{const raw=storage.getItem(KEY);if(raw)save=E.sanitizeSave(JSON.parse(raw));}catch{storageOK=false;}
}
function loadLevel(id,rewrite=!!level.rewrite){
 readPages();
 level=stories(rewrite)[id];
 board=boards(level)[id]||Array(level.size).fill(null);
 selected=0;undo=[];persist();render();close();showGoals();
}
function collection(rewrite=!!level.rewrite){
 readPages();shelf=rewrite;
 const body=sheet(t('collection'),'collection');
 const tabs=document.createElement('div');tabs.className='story-tabs';
 for(const mode of [false,true]){
  const tab=button(t(mode?'rewrite':'original')+' · '+stamps(mode).length+'/18',()=>collection(mode));
  tab.dataset.rewrite=String(mode);
  tab.setAttribute('aria-pressed',String(mode===rewrite));
  tabs.append(tab);
 }
 body.append(tabs,p(t(rewrite?'rewriteRule':save.completed.length===18?'bookEnd':'collectionIntro')));
 for(let c=0;c<3;c++){
  const h=document.createElement('h3');h.className='chapter-label';h.textContent=(c+1)+' · '+t('chapter_'+c);body.append(h);
  const grid=document.createElement('div');grid.className='collection-grid';
  stories(rewrite).filter(l=>l.chapter===c).forEach(l=>{
   const done=stamps(rewrite).includes(l.id);
   const b=button('',()=>loadLevel(l.id,rewrite),'story-card'+(done?' done':''));
   b.dataset.level=l.id;
   const stamp=document.createElement('span');stamp.className='stamp';
   stamp.textContent=done?'✓':String(l.id+1).padStart(2,'0');
   const title=document.createElement('span');
   title.textContent=rewrite?goalText(l.goals[0]):t('title_'+l.id);
   b.append(stamp,title);grid.append(b);
  });
  body.append(grid);
 }
}
$('collection').onclick=()=>collection();
function hints(){
 const used=level.rewrite?save.draftHints:save.hints;
 const depth=used[level.id]||1;used[level.id]=depth;persist();const body=sheet(t('hint'),'hints');
 for(let k=1;k<=depth;k++){const section=document.createElement('section');section.className='hint-block';const h=document.createElement('h3');h.textContent=t('hint'+k);section.append(h);
 if(k===1){section.append(p(initialText()),p(t('hintLead')+' '+goalText(level.goals[0])));}
 if(k===2){const scenes=[...new Set(level.solution.map(f=>f.scene))];scenes.forEach(s=>section.append(p(t('scene_'+s)+' — '+t('rule_'+s))));}
 if(k===3){const ol=document.createElement('ol');ol.className='hint-sequence';level.solution.forEach(f=>{const li=document.createElement('li');li.textContent=t('scene_'+f.scene)+' · '+f.cast.map(name).join(' → ');ol.append(li);});section.append(ol);}
 body.append(section);}
 const reveal=button(t(depth<3?'hintMore':'hintDone'),()=>{used[level.id]=Math.min(3,depth+1);hints();});reveal.disabled=depth===3;body.append(reveal);
}
$('hints').onclick=hints;
function stateView(state){
 const block=document.createElement('div');E.PEOPLE.forEach(id=>{const data=state.people[id],bits=[t(data.wet?'wet':'dry')];if(data.knows)bits.push(t('knows'));if(state.umbrella===id)bits.push(t('umbrella'));if(state.lantern.owner===id)bits.push(t('lantern'));block.append(p(name(id)+' · '+bits.join(' · '),'person-state'));});
 const links=state.friends.map(x=>[...x].map(name).join(' ↔ ')).join(', ')||t('none');const blame=state.blames.map(x=>[...x].map(name).join(' → ')).join(', ')||t('none');block.append(p(t('friendships')+': '+links,'relations'),p(t('resentments')+': '+blame,'relations'));return block;
}
function preview(){previewResult=E.simulate(level,board);previewIndex=0;sheet(t('preview'),'preview');drawPreview();}
function drawPreview(){
 const body=$('sheet-body');body.replaceChildren();$('sheet-title').textContent=t('previewAt',{n:previewIndex+1,total:level.size});
 const frame=previewResult.frames[previewIndex],layout=document.createElement('div');layout.className='preview-layout';const left=document.createElement('div'),art=document.createElement('div');art.className='preview-art';art.innerHTML=A.draw(board[previewIndex],frame.state,names());left.append(art,p(narration(frame),'narration'));layout.append(left,stateView(frame.state));body.append(layout);
 const before=previewIndex?previewResult.frames[previewIndex-1].state:E.initialState(level);
 const changes=level.goals.flatMap(r=>{
  const now=E.satisfies(frame.state,r);
  return now===E.satisfies(before,r)?[]:[(now?'✓ ':'− ')+goalText(r)];
 });
 if(changes.length)body.append(p(changes.join(' · '),'goal-changes'));
 const controls=document.createElement('div');controls.className='preview-controls';const prev=button(t('previous'),()=>{stop();previewIndex--;drawPreview();});prev.id='preview-prev';prev.disabled=!previewIndex;
 const play=button(t(timer?'pause':'play'),()=>{if(timer){stop();return;}$('sheet-title').textContent=t('previewAt',{n:previewIndex+1,total:level.size});timer=setInterval(()=>{if(previewIndex<level.size-1){previewIndex++;drawPreview();}else{stop();ending();}},1600);play.textContent=t('pause');});play.id='play-toggle';
 const next=button(t(previewIndex===level.size-1?'ending':'next'),()=>{stop();if(previewIndex<level.size-1){previewIndex++;drawPreview();}else ending();});next.id='preview-next';controls.append(prev,play,next);body.append(controls);
 const end=button(t('ending'),ending,'end-button');end.id='see-ending';body.append(end);
}
function ending(){
 stop();const result=E.simulate(level,board);const completed=stamps(level.rewrite), first=!completed.includes(level.id);
 if(result.complete&&first){completed.push(level.id);completed.sort((a,b)=>a-b);persist();render();}
 const body=sheet(t(result.complete?'success':'tryAgain'),'ending');const stamp=p(result.complete?'✧ ✓ ✧':'⌁','result-stamp');body.append(stamp,p(title(level),'result-title'),p(t('goalsMet',{n:result.goals.filter(Boolean).length,total:result.goals.length})));
 if(result.frames.some(f=>!f.valid))body.append(p(t('event_empty')));
 if(result.spare.length)body.append(p(t('rewriteRule')+'  ✂ '+result.spare.join(', ')));
 checklist(body,result);
 if(result.complete&&!level.rewrite)body.append(button('✦ '+t('rewrite'),()=>loadLevel(level.id,true),'rewrite-now'));
 const actions=document.createElement('div');actions.className='result-actions';actions.append(button(t('restart'),close));
 if(result.complete)actions.append(button(t(level.id===17?'collection':'nextStory'),()=>level.id===17?collection():loadLevel(level.id+1),'primary'));
 else actions.append(button(t('hint'),hints,'primary'));body.append(actions);
}
$('preview').onclick=preview;
document.addEventListener('keydown',e=>{
  if(e.altKey||((e.ctrlKey||e.metaKey)&&(e.shiftKey||e.key.toLowerCase()!=='z')))return;
 if(e.key==='Escape'&&$('sheet').open){e.preventDefault();close();return;}
 if($('sheet').open||['SELECT','INPUT','TEXTAREA'].includes(document.activeElement?.tagName))return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();undoMove();}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();selected=(selected+(e.key==='ArrowRight'?1:level.size-1))%level.size;render();document.querySelector(`[data-panel="${selected}"]`).focus();}
});
function backgroundPause(){if(timer){stop();$('sheet-title').textContent=t('paused');}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)backgroundPause();});window.addEventListener('blur',backgroundPause);
window.addEventListener('boopland:languagechange',()=>{render();if(modal==='collection')collection(shelf);else if(modal==='goals')showGoals();else if(modal==='help')help();else if(modal==='hints')hints();else if(modal==='preview')drawPreview();else if(modal==='ending')ending();});
render();
})();
