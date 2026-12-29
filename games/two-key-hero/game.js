(function(){'use strict';
const $=id=>document.getElementById(id),I=BooplandI18n,T=(key,values)=>I.t('hero.'+key,values),KEY='boopland-two-key-hero-v1',E=HeroEngine;
let saved={version:1,unlocked:0,tutorial:false,difficulty:'flow',records:{},survival:{},active:null},storageOK=true,recovered=false;
if(!window.BooplandProgress)return;
const book=window.BooplandFeed?.storage ?? window.BooplandProgress({settings:{difficulty:Object.keys(E.DIFF)},merge(next,other){
 if(other.version!==1)return;
 if(Number.isInteger(other.unlocked)&&other.unlocked>=0&&other.unlocked<24)next.unlocked=Math.max(next.unlocked,other.unlocked);
 if(other.tutorial===true)next.tutorial=true;
 for(const d of Object.keys(E.DIFF)){
  const best=other.survival?.[d];
  if(Number.isFinite(best)&&best>0)next.survival[d]=Math.max(next.survival[d]||0,best);
  for(let i=0;i<24;i++){
   const k=i+'-'+d,r=other.records?.[k],old=next.records[k];
   if(r&&Number.isFinite(r.score)&&r.score>=0&&Number.isInteger(r.stars)&&r.stars>=1&&r.stars<=3)
    next.records[k]={score:Math.max(old?.score||0,r.score),stars:Math.max(old?.stars||0,r.stars)};
  }
 }
}});
function readSaved(){
try{const raw=book.getItem(KEY);if(raw){const v=JSON.parse(raw);if(v.version!==1||!Number.isInteger(v.unlocked)||v.unlocked<0||v.unlocked>23||!E.DIFF[v.difficulty])throw Error('save');saved={...saved,...v};if(!v.records||typeof v.records!=='object'||Array.isArray(v.records))saved.records={};for(const [k,r]of Object.entries(saved.records))if(!/^\d{1,2}-(calm|flow|sharp)$/.test(k)||!r||!Number.isFinite(r.score)||r.score<0||!Number.isInteger(r.stars)||r.stars<1||r.stars>3)delete saved.records[k];if(!v.survival||typeof v.survival!=='object')saved.survival={};if(saved.active){try{const restored=E.Run.restore(saved.active);if(restored.ended)saved.active=null;}catch{saved.active=null;recovered=true;}}}}catch(e){recovered=true;try{book.getItem(KEY);}catch{storageOK=false;}}
}
readSaved();
if (window.BooplandFeed) {
    saved.unlocked = window.BooplandFeed.pick(24);
    saved.tutorial = true;
  }
  let run=null,playing=false,view='home',lastFrame=performance.now(),anchor=lastFrame,baseTime=0,lastSave=-99,finished=false,feedbackUntil=-1,feedback=null,helpReturn='home',resultManual=false;
const keysDown=new Set(),scene=new HeroScene($('scene'), schedule),panel=$('panel'),body=$('panel-body');
function store(setting){try{book.setItem(KEY,JSON.stringify(saved),setting);storageOK=true;$('storage-note').hidden=true;}catch{storageOK=false;}if(!storageOK){$('storage-note').hidden=false;$('storage-note').textContent=T('saveOff');}}
function checkpoint(passive=false){
 if(!run||run.ended)return;
 if(passive&&!window.BooplandFeed)try{if(!book.canCheckpoint(KEY))return;}catch{storageOK=false;}
 saved.active=run.snapshot();store();
}
function put(id,text){if($(id).textContent!==String(text))$(id).textContent=text;}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function button(key,fn,primary=false,id){const b=el('button',primary?'primary':'',T(key));if(id)b.id=id;b.addEventListener('click',fn);return b;}
function actions(items){const n=el('div','actions');for(const i of items)n.append(button(...i));body.append(n);}
function open(titleKey,descKey){keysDown.clear();$('left').classList.remove('active');$('right').classList.remove('active');panel.querySelector('.result-actions')?.remove();panel.dataset.mode=view;body.replaceChildren();const title=el('h2','',T(titleKey));title.id='panel-title';body.append(title);if(descKey)body.append(el('p','',T(descKey)));if(!panel.open)panel.showModal();body.scrollTop=0;queueMicrotask(()=>{const main=panel.querySelector('.primary')||body.querySelector('button:not(:disabled)');main?.focus({preventScroll:true});});}
function close(){if(panel.open)panel.close();
}
panel.addEventListener('close',()=>{
  if(!panel.open&&(document.activeElement===document.body||panel.contains(document.activeElement)))$('scene').focus({preventScroll:true});
});
function showHome(){if(playing)pause(false);view='home';open('title');const art=el('img','home-art');art.src='cover-art-v2.webp';art.alt='';body.prepend(art);body.append(el('p','eyebrow',T('tagline')),el('p','',T('intro')));const sealCount=Object.values(saved.records).reduce((sum,r)=>sum+r.stars,0); // Show only the selected challenge's seals.
 const currentSeals=Object.entries(saved.records).filter(([k])=>k.endsWith('-'+saved.difficulty)).reduce((a,[,r])=>a+r.stars,0);
 body.append(el('span','minor',T('stars',{n:currentSeals})));if(recovered){body.append(el('p','minor',T('recovered')));recovered=false;}
 const setting=el('label','setting',T('challenge')),select=el('select');select.id='difficulty';select.setAttribute('aria-label',T('challenge'));for(const d of Object.keys(E.DIFF)){const o=el('option','',T(d));o.value=d;select.append(o);}select.value=saved.difficulty;select.onchange=()=>{saved.difficulty=select.value;store('difficulty');showHome();};setting.append(select);body.append(setting);
 actions([[saved.active?'continue':saved.tutorial?'start':'tutorial',()=>{if(storageOK&&!window.BooplandFeed)readSaved();if(saved.active){try{run=E.Run.restore(saved.active);finished=false;resume();checkpoint();}catch{saved.active=null;showHome();}}else if(!saved.tutorial)start({mode:'tutorial',level:0,difficulty:'calm'});else start({mode:'campaign',level:saved.unlocked});},true,'start'],['chapters',showChapters,false,'chapters']]);
 actions([['practice',()=>modeIntro('practice'),false,'practice'],['survival',()=>modeIntro('survival'),false,'survival']]);$('close').hidden=true;$('pause').disabled=true;updateHUD();}
function showChapters(){if(storageOK&&!window.BooplandFeed)readSaved();view='chapters';open('chapters');for(let chapter=0;chapter<3;chapter++){body.append(el('h3','chapter-heading',T('chapter'+chapter)));const grid=el('div','level-grid');for(let i=chapter*8;i<chapter*8+8;i++){const r=saved.records[i+'-'+saved.difficulty],b=el('button',r?'done':'',String(i+1).padStart(2,'0'));b.dataset.level=i;b.disabled=i>saved.unlocked;b.setAttribute('aria-label',T('stage',{n:i+1})+' · '+T('level'+i)+(b.disabled?' · '+T('locked'):r?' · '+T('best',{n:r.score}):''));b.title=T('level'+i);if(r)b.append(el('small','', '●'.repeat(r.stars)+'○'.repeat(3-r.stars)));b.onclick=()=>start({mode:'campaign',level:i});grid.append(b);}body.append(grid);}actions([['home',showHome]]);$('close').hidden=false;}
function modeIntro(mode){view=mode;open(mode,mode+'Help');const seed=mode==='survival'?Math.floor(Date.now()%2147483647):1729;if(mode==='survival')body.append(el('p','minor',T('best',{n:saved.survival[saved.difficulty]||0})+' · '+T('seed',{n:seed})));actions([['begin',()=>start({mode,level:mode==='practice'?16:0,seed}),true,'begin'],['home',showHome]]);$('close').hidden=false;}
function help(){helpReturn=playing?'play':view;if(playing){pause(false);if(run.ended)return;}view='help';open('help');const marks=['← →','2','↔','✧','3 / 4','竹'];for(let i=1;i<=6;i++){const r=el('div','rule');r.append(el('b','',marks[i-1]),el('span','',T('rule'+i)));body.append(r);}body.append(el('p','minor',T('resultHint')));actions([[helpReturn==='play'?'resume':'close',()=>{if(helpReturn==='play')resume();else showHome();},true]]);$('close').hidden=false;}
function start(options){run=new E.Run({difficulty:saved.difficulty,...options});playing=true;schedule();finished=false;resultManual=false;feedbackUntil=-1;feedback=null;scene.fx=[];scene.pose={t:-10,side:1};anchor=performance.now();lastFrame=anchor;baseTime=0;lastSave=-99;view='play';close();$('pause').disabled=false;$('feedback').textContent='';checkpoint();updateHUD();}
function timeNow(now){return baseTime+(now-anchor)/1000;}
function tutorialLimit(t){if(run.options.mode!=='tutorial')return t;const e=run.enemies.find(e=>!e.done);return e?Math.min(t,e.step?e.lastHit+.42:e.center):t;}
function sync(now=performance.now()){if(!playing||!run)return;if(now-lastFrame>350){pause(true,false);return;}const raw=timeNow(now),t=tutorialLimit(raw);run.advance(t);if(t<raw){baseTime=t;anchor=now;}process();}
function resume(){if(!run||run.ended){showHome();return;}view='play';playing=true;schedule();anchor=performance.now();lastFrame=anchor;baseTime=run.time;keysDown.clear();close();$('pause').disabled=false;updateHUD();}
function pause(show=true,settle=true){if(!run||run.ended)return;if(playing&&settle){sync();if(!playing)return;}playing=false;baseTime=run.time;keysDown.clear();checkpoint(true);$('left').classList.remove('active');$('right').classList.remove('active');if(show)showPause();}
function showPause(){view='pause';open('pause','paused');actions([['resume',resume,true,'resume'],['retry',()=>start(run.options),false,'retry']]);actions([[run.options.mode==='practice'||run.options.mode==='survival'?'finish':'home',()=>{if(run.options.mode==='practice'||run.options.mode==='survival'){run.ended=true;showResult(true);}else showHome();},false,'leave']]);$('close').hidden=false;}
function showResult(manual=false,redraw=false){if(finished)return;resultManual=manual;finished=true;playing=false;view='result';saved.active=null;$('pause').disabled=true;
 if(run.options.mode==='tutorial'){saved.tutorial=true;if(!redraw)store();open('tutorialDone');actions([['begin',()=>start({mode:'campaign',level:0}),true,'next']]);$('close').hidden=true;return;}
 if(run.won&&run.options.mode==='campaign'){const key=run.options.level+'-'+run.options.difficulty,old=saved.records[key]||{score:0,stars:0};saved.records[key]={score:Math.max(old.score,run.score),stars:Math.max(old.stars,run.stars())};saved.unlocked=Math.min(23,Math.max(saved.unlocked,run.options.level+1));}
 if(run.options.mode==='survival')saved.survival[run.options.difficulty]=Math.max(Number(saved.survival[run.options.difficulty])||0,run.score);if(!redraw)store();
 const campaign=run.options.mode==='campaign',won=run.won;open(run.options.origin?'drill':manual?run.options.mode:won&&campaign&&run.options.level===23?'allDone':won?'cleared':'failed');
 const seal=el('div','seal',campaign&&won?'●'.repeat(run.stars()):String(run.kills));seal.setAttribute('aria-label',campaign&&won?T('done')+' · '+run.stars()+' / 3':T('progress',{n:run.kills,total:run.enemies.length}));body.append(seal);
 body.append(el('p','eyebrow',campaign?T('stage',{n:run.options.level+1})+' · '+T('level'+run.options.level):T(run.options.mode)));
 const metrics=el('div','results');for(const [key,value]of [['score',run.score],['accuracy',Math.round(run.perfect/Math.max(1,run.hits)*100)+'%'],['maxCombo',run.maxCombo]]){const d=el('div');d.append(el('strong','',value),el('small','',T(key)));metrics.append(d);}body.append(metrics,el('p','minor',T('misses')+' '+run.misses+' · '+T(run.options.origin?'drillHelp':campaign?'resultHint':run.options.mode+'Help')));
 const best=campaign?saved.records[run.options.level+'-'+run.options.difficulty]?.score:run.options.mode==='survival'?saved.survival[run.options.difficulty]:null;if(best)body.append(el('p','minor',T(run.options.difficulty)+' · '+T('best',{n:best})));
 if(campaign&&won){body.append(el('p','unlock',(run.options.level%8===7?T('chapter'+Math.floor(run.options.level/8)):T('stage',{n:run.options.level+1}))+' · '+T('done')));actions([[run.options.level<23?'next':'chapters',()=>run.options.level<23?start({...run.options,level:run.options.level+1}):showChapters(),true,'next'],['retry',()=>start(run.options),false,'retry']]);}
 else actions([['retry',()=>start(run.options),true,'retry']]);
 const extra=[];
 if((campaign||run.options.mode==='survival')&&run.focus>=0)
  extra.push(['drill',()=>start({...run.options,mode:'practice',origin:run.options.mode,missAt:run.focus}),false,'drill']);
 if(run.options.origin)
  extra.push(['returnRun',()=>start({...run.options,mode:run.options.origin}),false,'return-run']);
 actions([...extra,['home',showHome,false,'home']]);
 const dock=el('div','result-actions');for(const row of body.querySelectorAll('.actions'))dock.append(row);panel.append(dock);$('close').hidden=false;updateHUD();}
function report(key,seconds,values,error=false){
 feedback={key,values}; feedbackUntil=run.time+seconds;
 $('feedback').classList.toggle('error',error);put('feedback',T(key,values));
}
function process(){for(const e of run.events.splice(0)){
 scene.event(e);
 if(e.type==='hit')report(e.quality,.65);
 else if(e.type==='follow')report(e.kind==='s'||e.kind==='m'?'flip':'guard',.85);
 else if(e.type==='miss')report(e.reason,1.2,undefined,true);
 else if(e.type==='flourish')report('flourish',1.2,{n:run.combo});
 }
 if(run.ended&&!finished)showResult();}
function attack(side){if(!playing||panel.open||!run)return;sync();if(!playing)return;const result=run.press(side,run.time);process();if(result.result!=='ignored'){const b=$(side<0?'left':'right');b.classList.add('active');setTimeout(()=>b.classList.remove('active'),90);checkpoint();}updateHUD();}
function setLabel(id,label){
 const el=$(id);
 if(el.getAttribute('aria-label')!==label)el.setAttribute('aria-label',label);
}
function updateHUD(){const mode=run?.options.mode||'campaign',level=run?.options.level??saved.unlocked;put('stage-name',run?.options.origin?T('drill'):mode==='campaign'?T('stage',{n:level+1}):T(mode));put('chapter-name',mode==='campaign'?T('level'+level):T('chapter'+Math.floor(level/8)));put('score',run?.score||0);put('combo',run?.combo||0);put('life',run?run.options.mode==='practice'||run.options.mode==='tutorial'?'∞':'◆'.repeat(Math.max(0,run.hp))+'◇'.repeat(Math.max(0,run.d.hp-run.hp)):'◇◇◇◇◇');setLabel('life',T('spirit')+' '+(run?.hp??5));setLabel('scene',T('canvas'));put('weapon',run?.weapon?T('bamboo',{n:run.weapon}):'');
 if(run){const e=run.enemies.find(e=>!e.done),typeKey={n:'normal',g:'guardType',s:'flipType',p:'projectile',h:'heavy',m:'master'};let cue=e?T(typeKey[e.type]):T('done');if(mode==='tutorial')cue=T(run.time>=(e?run.open(e):Infinity)?'cueReady':'cueWait')+' · '+cue;put('cue',cue);$('progress').firstElementChild.style.width=(run.enemies.filter(e=>e.done).length/run.enemies.length*100)+'%';}else put('cue',T('objective'));
 if(run&&run.time>feedbackUntil){
   if(feedback){feedback=null;$('feedback').classList.remove('error');}
   put('feedback',run.options.mode==='tutorial'?T('tutorialHelp'):'');
 }}
let scheduled=false;
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(frame);}}
function frame(now){scheduled=false;if(playing){if(now-lastFrame>350){pause(true,false);}else{sync(now);if(run&&run.time-lastSave>2){lastSave=run.time;checkpoint(true);}}}lastFrame=now;scene.render(run,now/1000,T);updateHUD();if(playing)schedule();}
for(const side of [-1,1]){const b=$(side<0?'left':'right');b.setAttribute('aria-label',T(side<0?'left':'right'));b.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();attack(side);});b.addEventListener('click',e=>{if(e.detail===0)attack(side);});b.addEventListener('keydown',e=>{if(e.ctrlKey||e.altKey||e.metaKey)return;if(!['Enter','Space'].includes(e.code))return;e.preventDefault();if(e.repeat||keysDown.has(e.code))return;keysDown.add(e.code);attack(side);});b.addEventListener('pointercancel',()=>b.classList.remove('active'));b.addEventListener('pointerup',()=>b.classList.remove('active'));}
document.addEventListener('keydown',e=>{if(e.ctrlKey||e.altKey||e.metaKey)return;if(e.code==='Escape'){
  // An open panel already restores its previous view on native cancel.
  if(playing&&!e.repeat){e.preventDefault();pause();}
  return;
}if(e.code==='KeyR'&&view==='result'){e.preventDefault();start(run.options);return;}const side=['KeyA','ArrowLeft'].includes(e.code)?-1:['KeyD','ArrowRight'].includes(e.code)?1:0;if(!side||!playing||panel.open)return;e.preventDefault();if(e.repeat||keysDown.has(e.code))return;keysDown.add(e.code);attack(side);});document.addEventListener('keyup',e=>keysDown.delete(e.code));
window.addEventListener('blur',()=>{keysDown.clear();if(playing)pause();});document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)pause();});window.addEventListener('pagehide',event=>{if(playing)pause(event.persisted);});
$('pause').onclick=()=>playing?pause():resume();$('help').onclick=help;$('close').onclick=()=>{if(view==='pause'||(view==='help'&&helpReturn==='play'))resume();else showHome();};panel.addEventListener('cancel',e=>{e.preventDefault();if(view==='pause')resume();else if(view==='help'&&helpReturn==='play')resume();else showHome();});
window.addEventListener('boopland:languagechange',()=>{updateHUD();if(feedback)put('feedback',T(feedback.key,feedback.values));if(!storageOK)put('storage-note',T('saveOff'));for(const side of [-1,1])$(side<0?'left':'right').setAttribute('aria-label',T(side<0?'left':'right'));if(view==='home')showHome();else if(view==='chapters')showChapters();else if(view==='pause')showPause();else if(view==='help'){view=helpReturn;help();}else if(view==='practice'||view==='survival')modeIntro(view);else if(view==='result'){finished=false;showResult(resultManual,true);}});
// Read-only observations for reproducible QA; no scoring or state mutation API.
window.HeroInspect=()=>run?{options:{...run.options},time:run.time,hp:run.hp,hits:run.hits,misses:run.misses,score:run.score,combo:run.combo,ended:run.ended,won:run.won,playing,view,weapon:run.weapon,enemies:run.active.map(e=>({id:e.id,type:e.type,side:run.side(e),step:e.step,open:run.open(e),close:run.close(e),center:e.step?e.lastHit+.42:e.center})),snapshot:run.snapshot()}: {view,playing};
showHome();schedule();
})();
