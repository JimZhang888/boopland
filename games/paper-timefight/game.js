(()=>{
'use strict';
const $=id=>document.getElementById(id),T=(key,v)=>BooplandI18n.t('paperTime.'+key,v),{Engine}=PaperFight,levels=PaperTrial.active?PaperLevels.map(level=>({...level,counter:true})):PaperLevels;
const key='boopland-paper-timefight-v1' + PaperTrial.suffix;
let progress={v:1,unlocked:0,records:{},current:null},storage=true,recovered=false;
if(!window.BooplandProgress)return;
const book=window.BooplandFeed?.storage ?? window.BooplandProgress({merge(next,other){
 if(other.v!==1)return;
 if(Number.isInteger(other.unlocked)&&other.unlocked>=0&&other.unlocked<levels.length)next.unlocked=Math.max(next.unlocked,other.unlocked);
 for(let i=0;i<levels.length;i++){
  const r=other.records?.[i],old=next.records[i];
  if(r&&Number.isFinite(r.time)&&r.time>=0&&Number.isInteger(r.badges)&&r.badges>=1&&r.badges<=3)
   next.records[i]={time:Math.min(old?.time??Infinity,r.time),badges:Math.max(old?.badges||0,r.badges)};
 }
}});
function readProgress(){
try{const raw=book.getItem(key);if(raw){const x=JSON.parse(raw);if(x.v!==1||!Number.isInteger(x.unlocked)||x.unlocked<0||x.unlocked>17||typeof x.records!=='object'||!x.records||Array.isArray(x.records))throw Error('save');for(const [i,r]of Object.entries(x.records)){if(!/^\d+$/.test(i)||+i>17||!r||!Number.isFinite(r.time)||r.time<0||!Number.isInteger(r.badges)||r.badges<1||r.badges>3)throw Error('record');}progress=x;}else progress={v:1,unlocked:0,records:{},current:null};}catch{recovered=true;}
}
readProgress();
const first = window.BooplandFeed?.pick(levels.length) ?? 0;
  if (window.BooplandFeed) progress.unlocked = first;
  let engine=new Engine(levels[first], first),index=first,mode='home',paused=false,modalKind='home',prevModal='home',lastTime=0,saveAt=0,feedbackUntil=0,aimPoint=null,replayTime=0,returnKind='result',lastFocus=null;
const keys=new Set(),stick={x:0,y:0,id:null},renderer=new PaperRenderer($('game'),schedule);
const waitInputs=new Set();
let endingUntil=0;
function cleanInput(){keys.clear();stick.x=stick.y=0;stick.id=null;waitInputs.clear();$('knob').style.transform='';}
function writeSave(include=true,passive=false){
 if(passive){
  if(mode!=='play')return;
  try{if(!window.BooplandFeed&&!book.canCheckpoint(key))return;}catch{storage=false;return;}
 }
 if(include&&mode==='play'&&engine.status==='play')progress.current=engine.export();
 try{book.setItem(key,JSON.stringify(progress));storage=true;}catch{storage=false;}
}
function feedback(k,duration=1800){$('feedback').textContent=T(k);feedbackUntil=performance.now()+duration;}
function button(k,action,primary=false){const b=document.createElement('button');b.textContent=T(k);if(primary)b.className='primary';b.addEventListener('click',action);return b;}
function p(k,cls=''){const e=document.createElement('p');e.textContent=k==='saved' && window.BooplandFeed ? window.BooplandFeed.saveNote : T(k);e.className=cls;return e;}
function heading(k){const h=document.createElement('h2');h.id='modalTitle';h.textContent=T(k);return h;}
function show(kind){
 cleanInput();modalKind=kind;lastFocus=document.activeElement;$('modalWrap').hidden=false;const box=$('modalContent');box.replaceChildren();
 $('modal').dataset.screen=kind;
 $('modal').scrollTop=0;
 const buttons=document.createElement('div');buttons.className='buttons';
 if(kind==='home'){
  const img=document.createElement('img');img.src='cover-art-v2.webp';img.alt='';img.className='hero-art';box.append(img,p('tagline','eyebrow'),heading('title'),p('intro'));
  const ul=document.createElement('ul');ul.className='rules';for(const k of ['goal','ruleMove','ruleAction',matchMedia('(pointer:coarse)').matches?'ruleTouch':'ruleKeyboard']){const li=document.createElement('li');li.textContent=T(k);ul.append(li);}
  buttons.append(button(progress.current||progress.unlocked?'continue':'start',()=>{if(storage&&!window.BooplandFeed)readProgress();progress.current?resumeSave():start(progress.unlocked);},true),button('levels',()=>{if(storage&&!window.BooplandFeed)readProgress();show('levels');}),button('help',()=>{prevModal='home';show('help');}));
  box.append(buttons,ul,p(recovered?'recovered':storage?'saved':'saveOff','mini'));
 }else if(kind==='levels'){
  box.append(heading('levels'),p('practiceText','mini'));
  for(let ch=0;ch<3;ch++){
   box.append(p('chapter'+(ch+1),'chapter-label'));const grid=document.createElement('div');grid.className='chapter-grid';
   for(let i=ch*6;i<ch*6+6;i++){const b=document.createElement('button');b.textContent=String(i+1).padStart(2,'0');b.disabled=i>progress.unlocked;b.setAttribute('aria-label',T(levels[i].name)+(b.disabled?' · '+T('locked'):''));
    if(progress.records[i]){b.className='done';const s=document.createElement('small');s.textContent='✦'.repeat(progress.records[i].badges||1);b.append(s);b.title=T('best',{n:progress.records[i].time.toFixed(2)});}
    b.onclick=()=>start(i);grid.append(b);
   }box.append(grid);
  }buttons.append(button('close',()=>mode==='play'?show('pause'):show('home')));box.append(buttons);
 }else if(kind==='help'){
  box.append(heading('help'));PaperTrial.mount(box,'counter');GamePace.mount(box);const ul=document.createElement('ul');ul.className='rules';for(const k of ['goal','ruleMove','ruleAction','ruleTouch','ruleEnemies','ruleObjects','bendHelp','ruleKeyboard']){const li=document.createElement('li');li.textContent=T(k);ul.append(li);}box.append(ul);buttons.append(button('close',()=>prevModal==='none'?hide():show(prevModal),true));box.append(buttons);
 }else if(kind==='pause'){
  GamePace.mount(box);box.append(heading('pause'),p('pausedText'),p(storage?'saved':'saveOff','mini'));buttons.append(button('resume',()=>hide(),true),button('restartRoom',()=>start(index)),button('levels',()=>show('levels')),button('help',()=>{prevModal='pause';show('help');}));box.append(buttons);
 }else if(kind==='result'){
  const won=engine.status==='won',chapterEnd=(index+1)%6===0;
  box.append(p('chapter'+(Math.floor(index/6)+1),'eyebrow'),heading(won?(index===17?'allDone':chapterEnd?'chapterDone':'won'):'dead'));
  if(won){const stamp=document.createElement('div');stamp.className='stamp';stamp.textContent='✦'.repeat(badges());box.append(stamp);box.append(p(index===17?'finishText':'badges','mini'));}
  else box.append(p(engine.reason));
  const stats=document.createElement('div');stats.className='result-stats';for(const [k,v]of [['time',engine.time.toFixed(2)],['shots',engine.shots],['reflects',engine.reflected]]){const d=document.createElement('div'),n=document.createElement('strong');n.textContent=v;d.append(n,document.createTextNode(T(k)));stats.append(d);}box.append(stats);
  if(won&&index<17)buttons.append(button('next',()=>start(index+1),true));
  buttons.append(button(won?'restartRoom':'retry',()=>start(index),!won),button('replay',()=>replay()),button('levels',()=>show('levels')));box.append(buttons);
 }
 requestAnimationFrame(()=>{box.querySelector('button:not(:disabled)')?.focus({preventScroll:true});});
}
function hide(){modalKind='none';$('modalWrap').hidden=true;cleanInput();paused=false;lastTime=performance.now();schedule();engine.acc=0;$('game').focus({preventScroll:true});}
function start(i){index=i;engine=new Engine(levels[i],i);aimPoint=null;mode='play';paused=false;$('feedback').textContent='';feedbackUntil=0;hide();writeSave();updateHUD();}
function resumeSave(){try{engine=Engine.restore(levels,progress.current);index=engine.index;if(engine.status!=='play')throw Error('ended');mode='play';aimPoint=null;hide();writeSave();updateHUD();}catch{progress.current=null;recovered=true;start(progress.unlocked);feedback('recovered',5000);}}
function pause(){if(mode==='replay'){endReplay();return;}if(mode!=='play'||engine.status!=='play')return;paused=true;writeSave(true,true);show('pause');}
function badges(){return 1+(engine.time<=levels[index].par?1:0)+(engine.reflected>0?1:0);}
function finish(){
 cleanInput();mode='result';progress.current=null;if(engine.status==='won'){
  progress.unlocked=Math.min(17,Math.max(progress.unlocked,index+1));const old=progress.records[index];progress.records[index]={time:Math.min(old?.time??Infinity,engine.time),badges:Math.max(old?.badges||0,badges())};
 }writeSave(false);mode='ending';endingUntil=performance.now()+550;feedback(engine.status==='won'?'won':engine.reason,2000);
}
function replay(){returnKind='result';mode='replay';replayTime=0;$('modalWrap').hidden=true;modalKind='none';$('replayTag').hidden=false;cleanInput();lastTime=performance.now();schedule();}
function endReplay(){mode='result';$('replayTag').hidden=true;show(returnKind);}
function active(){return mode==='play'&&!paused&&modalKind==='none'&&engine.status==='play';}
function bendAngle(){
 const b=engine.turnable();
 if(!b)return null;
 return aimPoint?Math.atan2(aimPoint.y-b.y,aimPoint.x-b.x):engine.p.angle;
}
function act(name){if(!active())return;
 const angle=name==='throw'?bendAngle():null;
 const result=angle===null?engine.act(name):engine.act('bend',angle);if(result!=='ok')feedback(result);else{renderer.dirty=true;$('feedback').textContent='';feedbackUntil=0;}updateHUD();}
function targetNext(){if(!active())return;const enemies=engine.enemies.filter(e=>e.alive);if(!enemies.length)return;const current=enemies.findIndex(e=>Math.abs(Math.atan2(e.y-engine.p.y,e.x-engine.p.x)-engine.p.angle)<.04);const e=enemies[(current+1)%enemies.length];aimPoint={x:e.x,y:e.y};engine.p.angle=Math.atan2(e.y-engine.p.y,e.x-engine.p.x);}
let lastHud,lastSeconds;
function updateHUD(){
 const moving=keys.has('KeyW')||keys.has('KeyA')||keys.has('KeyS')||keys.has('KeyD')||[...keys].some(k=>k.startsWith('Arrow'))||stick.x||stick.y||keys.has('ShiftLeft')||keys.has('ShiftRight')||waitInputs.size>0;
 const seconds=engine.time.toFixed(2);
 if(lastSeconds!==seconds||lastHud?.language!==BooplandI18n.language){
  lastSeconds=seconds;
  $('clock').textContent=T('seconds',{n:seconds});
 }
 const hud={language:BooplandI18n.language,index,mode,modalKind,active:active(),moving:!!moving,
  enemies:engine.enemies.filter(e=>e.alive).length,held:engine.p.held,ammo:engine.p.ammo,
  bend:!!engine.turnable(),acting:engine.budget>0,guard:engine.p.guardCool>0,nearby:!!engine.nearestItem(),touch:matchMedia('(pointer:coarse)').matches};
 if(lastHud&&Object.keys(hud).every(key=>lastHud[key]===hud[key]))return;
 lastHud=hud;
 $('chapter').textContent=T('chapter'+(Math.floor(index/6)+1));$('levelName').textContent=String(index+1).padStart(2,'0')+' / '+T(levels[index].name);
 $('enemyCount').textContent=T('enemies',{n:hud.enemies});
 $('weapon').textContent=T(engine.p.held==='pencil'?'pencil':engine.p.held==='eraser'?'eraser':'unarmed',{n:engine.p.ammo});
 $('timeState').textContent=T(hud.acting?'actionTime':hud.active&&moving?'flow':'frozen');
 const fold=$('throw');
 fold.querySelector('span').textContent=T(hud.bend?'bend':'throw');
 fold.classList.toggle('folding',hud.bend);
 fold.title=hud.bend?T('bendHelp'):'';
 $('tip').textContent=hud.bend?T('bendHelp'):(hud.touch?'':T('moveShort')+' WASD / ↑↓←→ · ')+T('tip'+Math.min(6,index+1));
 $('guard').style.background=hud.guard?'#e3e5dc':'';
 $('grab').style.borderColor=hud.nearby?'#63876c':'';
 for(const id of ['fire','guard','grab','throw','wait'])$(id).disabled=!hud.active;
 $('pause').setAttribute('aria-label',T(mode==='replay'?'stopReplay':'pause'));
 $('help').setAttribute('aria-label',T(modalKind==='help'?'close':'help'));$('help').setAttribute('aria-expanded',String(modalKind==='help'));
}
for(const name of ['fire','guard','grab','throw']){
 let touchUntil=0;
 $(name).addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){e.preventDefault();touchUntil=performance.now()+600;act(name);}});
 $(name).addEventListener('click',e=>{if(e.pointerType==='touch'||e.detail>0&&performance.now()<touchUntil)return;act(name);});
}
$('help').onclick=()=>{if(modalKind==='help'){prevModal==='none'?hide():show(prevModal);return;}prevModal=modalKind;if(active()){paused=true;writeSave(true,true);}show('help');};$('pause').onclick=()=>modalKind==='pause'?hide():pause();
const waitButton=$('wait');
waitButton.addEventListener('pointerdown',e=>{
  if(!active())return;
  e.preventDefault();waitInputs.add(e.pointerId);waitButton.setPointerCapture(e.pointerId);
});
for(const type of ['pointerup','pointercancel','lostpointercapture']){
  waitButton.addEventListener(type,e=>waitInputs.delete(e.pointerId));
}
waitButton.addEventListener('keydown',e=>{
  if(!active()||e.ctrlKey||e.altKey||e.metaKey||!['Enter','Space'].includes(e.code))return;
  e.preventDefault();
  if(!e.repeat)waitInputs.add(e.code);
});
waitButton.addEventListener('keyup',e=>{if(['Enter','Space'].includes(e.code))waitInputs.delete(e.code);});
waitButton.addEventListener('blur',()=>{for(const key of ['Enter','Space'])waitInputs.delete(key);});
$('stick').addEventListener('pointerdown',e=>{if(!active()||stick.id!==null)return;e.preventDefault();stick.id=e.pointerId;$('stick').setPointerCapture(e.pointerId);moveStick(e);});
function moveStick(e){if(e.pointerId!==stick.id)return;const r=$('stick').getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/(r.width*.33),y=(e.clientY-r.top-r.height/2)/(r.height*.33);const len=Math.hypot(x,y);if(len<.13){x=y=0;}else if(len>1){x/=len;y/=len;}stick.x=x;stick.y=y;$('knob').style.transform=`translate(${x*21}px,${y*21}px)`;}
$('stick').addEventListener('pointermove',moveStick);for(const type of ['pointerup','pointercancel','lostpointercapture'])$('stick').addEventListener(type,e=>{if(e.pointerId===stick.id){stick.id=null;stick.x=stick.y=0;$('knob').style.transform='';}});
function setAim(e){const r=$('game').getBoundingClientRect();let x=(e.clientX-r.left)*720/r.width,y=(e.clientY-r.top)*480/r.height;
 if(e.pointerType==='touch'){const enemy=engine.enemies.filter(z=>z.alive).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];if(enemy&&Math.hypot(enemy.x-x,enemy.y-y)<35){x=enemy.x;y=enemy.y;}}
 aimPoint={x,y};engine.p.angle=Math.atan2(y-engine.p.y,x-engine.p.x);
}
$('game').addEventListener('pointermove',e=>{if(active()&&e.pointerType!=='touch')setAim(e);});
$('game').addEventListener('pointerdown',e=>{if(!active())return;e.preventDefault();setAim(e);$('game').focus({preventScroll:true});if(e.pointerType!=='touch')act(e.button===2?'throw':'fire');});
$('game').addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.code==='Escape'){e.preventDefault();if(e.repeat)return;if(modalKind==='pause')hide();else if(modalKind==='help')prevModal==='none'?hide():show(prevModal);else pause();return;}
 if(e.code==='Tab'&&modalKind!=='none'){
  const nodes=[...$('modal').querySelectorAll('button:not(:disabled),a,.game-pace select')];const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}return;
 }
 if(e.code==='KeyR'&&(active()||mode==='result'||mode==='ending')){e.preventDefault();if(!e.repeat)start(index);return;}
 if(!active()||e.target.closest?.('input,select,textarea')||(e.code==='Space'&&e.target.closest?.('button,a')))return;
 const action={KeyF:'fire',KeyE:'grab',KeyQ:'throw',Space:'guard'}[e.code];
 if(action){e.preventDefault();if(!e.repeat)act(action);}else if(e.code==='KeyT'){e.preventDefault();if(!e.repeat)targetNext();}
 else if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'].includes(e.code)){e.preventDefault();keys.add(e.code);}
});
document.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{cleanInput();if(active())pause();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cleanInput();if(mode==='play')pause();if(mode==='replay')endReplay();}lastTime=performance.now();engine.acc=0;});
window.addEventListener('pagehide',()=>{cleanInput();writeSave(true,true);});
function resize(){const r=$('field').getBoundingClientRect();renderer.resize(r.width,r.height);schedule();}
new ResizeObserver(resize).observe($('field'));
let scheduled = false;
function schedule() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(frame);
}
function frame(now){
  scheduled = false;
 const dt=lastTime?Math.max(0,Math.min(.1,(now-lastTime)/1000)):0;lastTime=now;
 if(active()){
  let mx=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0)+stick.x,my=(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0)+stick.y;
  if(aimPoint)engine.p.angle=Math.atan2(aimPoint.y-engine.p.y,aimPoint.x-engine.p.x);
  engine.advance(dt * GamePace.rate,{mx,my,wait:keys.has('ShiftLeft')||keys.has('ShiftRight')||waitInputs.size>0});
  if(engine.status!=='play')finish();
  if(now-saveAt>2500){writeSave(true,true);saveAt=now;}
 }
 if(mode==='ending'&&now>=endingUntil){mode='result';show('result');}
 // The renderer reads the live board synchronously. Only the replay log
 // needs deep copies of enemies, projectiles and effects.
 let state=engine;
 if(mode==='replay'){
  replayTime+=dt;const frames=engine.frames;let pos=Math.max(0,Math.min(frames.length-1,Math.floor(replayTime*60)));state=frames[pos];
  const label=T('replaying',{n:Math.round(pos/Math.max(1,frames.length-1)*100)});
  if($('replayTag').textContent!==label)$('replayTag').textContent=label;
  if(replayTime>engine.time+.8)endReplay();
 }
 renderer.draw(state,levels[index],index,mode!=='replay',mode==='play'?bendAngle():null);updateHUD();if(feedbackUntil&&now>feedbackUntil){$('feedback').textContent='';feedbackUntil=0;}if (active() || mode==='ending' || mode==='replay') schedule();
}
window.addEventListener('boopland:languagechange',()=>{document.title=T('title');if(modalKind!=='none')show(modalKind);updateHUD();});
document.title=T('title');show('home');resize();
// Read-only inspection for verification. No unlock, teleport, damage or victory hooks.
window.PaperTimeInspect=()=>({mode,modal:modalKind,index,state:engine.snapshot(),time:engine.time,budget:engine.budget,stats:{shots:engine.shots,reflected:engine.reflected,throws:engine.throws},log:engine.export(),frames:engine.frames.length,progress:JSON.parse(JSON.stringify(progress)),storage});
})();
