/* Original offline cleaning workshop. All save data remains on this device. */
(async function(){'use strict';
const E=RenewalEngine,A=RenewalArt,I=BooplandI18n,$=id=>document.getElementById(id),t=(k,v)=>I.t('renewal.'+k,v),KEY='boopland-old-things-renewal-v1';
const canvas=$('bench'),ctx=canvas.getContext('2d'),wrap=$('canvas-wrap'),dialog=$('dialog');
const maskCanvas=document.createElement('canvas');maskCanvas.width=600;maskCanvas.height=440;const maskCtx=maskCanvas.getContext('2d');
const paths=A.shapes.map(p=>new Path2D(p));const templates=paths.map((p,id)=>{const pts=[];for(let y=55;y<370;y+=10)for(let x=45;x<495;x+=10)if(maskCtx.isPointInPath(p,x,y))pts.push({x,y});return E.initial(id,pts);});
const bases=templates.map(E.total);const clone=id=>E.initial(id,templates[id].cells);
const pictures=await Promise.all(paths.map((_,id)=>new Promise(resolve=>{const img=new Image();img.onload=()=>resolve(img);img.src=A.uri(id);}))); 
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
let storageOK=true,recovered=false,book={version:1,current:0,mode:'free',seen:false,jobs:{},collected:Array(9).fill(false),stamps:Array(9).fill(false)};
try{const raw=localStorage.getItem(KEY);if(raw){if(raw.length>1500000)throw Error('size');const v=JSON.parse(raw);if(!v||v.version!==1||!Number.isInteger(v.current)||v.current<0||v.current>8||!['free','commission'].includes(v.mode)||!v.jobs||typeof v.jobs!=='object')throw Error('schema');book.current=v.current;book.mode=v.mode;book.seen=v.seen===true;for(const key of ['collected','stamps'])if(Array.isArray(v[key])&&v[key].length===9)book[key]=v[key].map(x=>x===true);for(let i=0;i<9;i++)for(const mode of ['free','commission']){const key=i+'-'+mode;if(v.jobs[key]){const fresh=clone(i),restored=E.restore(v.jobs[key],fresh);if(restored.mode===mode)book.jobs[key]=E.pack(restored);}}}}
catch(error){if(error instanceof SyntaxError||error.message==='schema'||error.message==='size')recovered=true;else storageOK=false;}
let state=loadJob(book.current,book.mode),tool=0,paused=false,wasPaused=false,showDirt=false,active=false,pointerId=null,cursor={x:300,y:215,visible:false},keys=new Set(),particles=[],dirty=false,lastSave=0,lastFrame=0,lastRender=0,modalKind='',modalId=0,renderCount=0,pendingOutcome='';
function loadJob(id,mode){const fresh=clone(id);fresh.mode=mode;const s=book.jobs[id+'-'+mode]?E.restore(book.jobs[id+'-'+mode],fresh):fresh;s.mode=mode;return s;}
function save(){book.current=state.id;book.mode=state.mode;book.jobs[state.id+'-'+state.mode]=E.pack(state);try{localStorage.setItem(KEY,JSON.stringify(book));storageOK=true;}catch{storageOK=false;}dirty=false;$('save-status').textContent=t(storageOK?(recovered?'recovered':'saved'):'noStorage');}
function time(seconds){const s=Math.max(0,Math.ceil(seconds));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function stopInput(){active=false;pointerId=null;keys.clear();}
function ui(){document.title=t('title');$('item-name').textContent=t('item'+state.id);$('item-number').textContent=t('itemNo',{n:String(state.id+1).padStart(2,'0')});const pc=E.progress(state,bases[state.id]);$('percent').textContent=pc+'%';$('progress').style.width=pc+'%';$('mode-label').textContent=t(state.mode);$('clock').textContent=t(state.mode==='commission'?'timeLeft':'elapsed',{time:time(state.mode==='commission'?E.LIMITS[state.id]-state.elapsed:state.elapsed)});$('tool-hint').textContent=t(['waterHint','brushHint','clothHint'][tool]);document.querySelectorAll('.tool').forEach((b,i)=>{b.classList.toggle('selected',i===tool);b.setAttribute('aria-pressed',String(i===tool));});$('stage-note').textContent=t(state.done?'complete':pc>=92?'almost':'dragHint');$('collection-count').textContent=t('collection',{n:book.collected.filter(Boolean).length,s:book.stamps.filter(Boolean).length});$('paused-card').hidden=!paused||dialog.open;const remaining=E.remaining(state),total=E.remaining(templates[state.id]);$('residue').replaceChildren(...['dust','mud','film'].map((k,i)=>{const s=document.createElement('span');s.append(t(k)+' '+Math.round(remaining[i]/total[i]*100)+'%');const bar=document.createElement('i'),fill=document.createElement('b');fill.style.width=remaining[i]/total[i]*100+'%';bar.append(fill);s.append(bar);return s;}));$('save-status').textContent=t(storageOK?(recovered?'recovered':'saved'):'noStorage');}
function selectTool(n){tool=n;ui();draw();}
function resize(){const scale=Math.min(wrap.clientWidth/600,wrap.clientHeight/440);canvas.style.width=600*scale+'px';canvas.style.height=440*scale+'px';const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(600*scale*dpr));canvas.height=Math.max(1,Math.round(440*scale*dpr));draw();}
const toolArt = Array.from(document.querySelectorAll('.tool-icon'));
// Soft-edged stamps share the original dirt samples and strengths.
const stains=['#b5946e','#78451e','#629ab1'].map(color=>{
  const stamp=document.createElement('canvas');
  stamp.width=stamp.height=36;
  const brush=stamp.getContext('2d'),wash=brush.createRadialGradient(18,18,2,18,18,18);
  wash.addColorStop(0,color);wash.addColorStop(.44,color+'cd');wash.addColorStop(1,color+'00');
  brush.fillStyle=wash;brush.fillRect(0,0,36,36);
  return stamp;
});
function draw(){ctx.setTransform(canvas.width/600,0,0,canvas.height/440,0,0);ctx.clearRect(0,0,600,440);ctx.fillStyle='#d9dec73b';ctx.beginPath();ctx.ellipse(300,358,190,14,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#b7c0a94f';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(65,380);ctx.lineTo(533,382);ctx.stroke();ctx.drawImage(pictures[state.id],0,0,600,440);if(!state.done){ctx.save();ctx.clip(paths[state.id]);for(let k=2;k>=0;k--){for(let n=0;n<state.cells.length;n++){const c=state.cells[n],v=c.v[k];if(!v)continue;ctx.globalAlpha=(v/100)*[.31,.46,.24][k];
    const r=11+n%4;
    ctx.drawImage(stains[k],c.x-r+Math.sin(n*7)*2,c.y-r+Math.cos(n*3)*2,2*r,2*r);
    if(k===2&&v>30&&n%4===0){
      ctx.globalAlpha=v/255;ctx.strokeStyle='#eaf7ff';ctx.lineWidth=1.6;
      ctx.beginPath();ctx.arc(c.x,c.y,5,.5,3.4);ctx.stroke();
    }
    if(k===1&&v>35){ctx.globalAlpha=v/650;ctx.strokeStyle='#494b3e';ctx.beginPath();ctx.moveTo(c.x-4,c.y+3);ctx.lineTo(c.x+3,c.y-3);ctx.stroke();}}}ctx.restore();if(showDirt){ctx.save();ctx.strokeStyle='#8d6647';ctx.lineWidth=1.2;ctx.setLineDash([3,3]);for(let n=0;n<state.cells.length;n+=5){const c=state.cells[n];if(c.v.some(v=>v>4)){ctx.beginPath();ctx.arc(c.x,c.y,7,0,Math.PI*2);ctx.stroke();}}ctx.restore();}}
for(const p of particles){ctx.globalAlpha=p.life;ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;if(cursor.visible&&!paused&&!state.done&&!state.failed){ctx.save();ctx.strokeStyle=['#6d96a2','#8e795d','#7b9873'][tool];ctx.lineWidth=1.6;ctx.setLineDash(active?[]:[5,4]);ctx.beginPath();ctx.arc(cursor.x,cursor.y,E.TOOLS[tool].radius,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(cursor.x-5,cursor.y);ctx.lineTo(cursor.x+5,cursor.y);ctx.moveTo(cursor.x,cursor.y-5);ctx.lineTo(cursor.x,cursor.y+5);ctx.stroke();
  const image=toolArt[tool];
  if(image?.naturalWidth){
    // Keep the centre of the cleaning area visible underneath the tool.
    const size=[51,62,52][tool],dx=tool===0?12:-size*.42,dy=tool===0?-9:-size*.78;
    ctx.globalAlpha=active?.94:.78;
    ctx.drawImage(image,cursor.x+dx,cursor.y+dy,size,size);
  } else if(tool===2) {
    ctx.translate(cursor.x+7,cursor.y-7);
    ctx.rotate(-.25);ctx.fillStyle='#a8bba3b8';ctx.strokeStyle='#617463';
    ctx.fillRect(-14,-13,26,21);ctx.strokeRect(-14,-13,26,21);ctx.setLineDash([2,3]);ctx.strokeRect(-11,-10,20,15);
  }
  ctx.restore();}renderCount++;}
function clean(x,y,dt){if(paused||dialog.open||state.done||state.failed)return;const amount=E.stroke(state,x,y,tool,dt);if(amount>0){dirty=true;if(!reducedMotion&&particles.length<24&&Math.random()>.55)particles.push({x:x+(Math.random()-.5)*30,y:y+(Math.random()-.5)*30,r:1.5+Math.random()*2,life:1,color:['#a4c4cc','#c2b08d','#b9cba8'][tool]});}}
function position(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*600,y:(e.clientY-r.top)/r.height*440};}
canvas.addEventListener('pointerdown',e=>{if(e.button!==0||paused||dialog.open||state.done||state.failed||pointerId!==null)return;canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);pointerId=e.pointerId;active=true;Object.assign(cursor,position(e),{visible:true});clean(cursor.x,cursor.y,.05);});
canvas.addEventListener('pointermove',e=>{if(pointerId!==null&&e.pointerId!==pointerId)return;const p=position(e);if(active){const d=Math.hypot(p.x-cursor.x,p.y-cursor.y),steps=Math.max(1,Math.ceil(d/12));for(let i=1;i<=steps;i++)clean(cursor.x+(p.x-cursor.x)*i/steps,cursor.y+(p.y-cursor.y)*i/steps,.025);}Object.assign(cursor,p,{visible:true});});
function release(e){if(pointerId!==null&&e.pointerId!==pointerId)return;active=false;pointerId=null;if(dirty)save();}canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);canvas.addEventListener('lostpointercapture',release);canvas.addEventListener('pointerleave',()=>{if(!active)cursor.visible=false;});
document.addEventListener('keydown',e=>{if(dialog.open)return;if(e.code==='KeyP'){e.preventDefault();togglePause();return;}if(/^Digit[123]$/.test(e.code)){selectTool(Number(e.code.slice(-1))-1);return;}if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code)&&!['BUTTON','A'].includes(document.activeElement.tagName)){e.preventDefault();keys.add(e.code);cursor.visible=true;}});document.addEventListener('keyup',e=>keys.delete(e.code));
function togglePause(force){paused=typeof force==='boolean'?force:!paused;stopInput();save();ui();draw();}
$('pause').onclick=()=>togglePause();$('resume').onclick=()=>togglePause(false);document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>selectTool(+b.dataset.tool));$('reveal').onclick=()=>{showDirt=!showDirt;$('reveal').setAttribute('aria-pressed',String(showDirt));draw();};
function button(label,fn,primary=false,id=''){const b=document.createElement('button');b.textContent=t(label);b.onclick=fn;if(primary)b.className='primary';if(id)b.id=id;return b;}
function paragraph(text,cls=''){const p=document.createElement('p');p.textContent=text;p.className=cls;return p;}
function picture(id){const img=document.createElement('img');img.src=A.uri(id);img.alt=t('item'+id);return img;}
function openModal(kind,id=state.id){if(!dialog.open){wasPaused=paused;stopInput();paused=true;dialog.showModal();}modalKind=kind;modalId=id;renderModal();save();ui();}
function closeModal(){dialog.close();paused=wasPaused;modalKind='';ui();canvas.focus({preventScroll:true});}
$('close-dialog').onclick=closeModal;dialog.addEventListener('cancel',e=>{e.preventDefault();closeModal();});
// Activate touch buttons on release, also after a captured cleaning gesture.
// Ignore scroll gestures and the browser's later compatibility click.
let buttonTouch=null,lastTouchButton=null,lastTouchAt=0;
document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){const b=e.target.closest?.('button,a');buttonTouch=b?{button:b,id:e.pointerId,x:e.clientX,y:e.clientY}:null;}},true);
document.addEventListener('pointercancel',()=>{buttonTouch=null;},true);
document.addEventListener('pointerup',e=>{const p=buttonTouch;buttonTouch=null;if(!p||e.pointerType!=='touch'||p.id!==e.pointerId||p.button.disabled||Math.hypot(e.clientX-p.x,e.clientY-p.y)>9)return;const hit=document.elementFromPoint(e.clientX,e.clientY);if(!hit||!p.button.contains(hit))return;lastTouchButton=p.button;lastTouchAt=performance.now();e.preventDefault();p.button.click();},true);
document.addEventListener('click',e=>{if(e.isTrusted&&e.detail>0&&(e.pointerType==='touch'||!('pointerType' in e))&&performance.now()-lastTouchAt<800){e.preventDefault();e.stopImmediatePropagation();}},true);
function start(id,mode,reset=false){save();state=reset?clone(id):loadJob(id,mode);state.mode=mode;showDirt=false;$('reveal').setAttribute('aria-pressed','false');if(dialog.open)dialog.close();modalKind='';paused=false;stopInput();particles=[];pendingOutcome='';Object.assign(cursor,{x:300,y:215,visible:false});dirty=true;save();ui();draw();if(state.failed)openModal('failed');else if(state.done)openModal('complete');}
function action(label,fn,primary=false,id=''){return button(label,fn,primary,id);}
function renderModal(){const body=$('dialog-body'),actions=$('dialog-actions');body.replaceChildren();actions.replaceChildren();const id=modalId;let title='help';if(modalKind==='help'||modalKind==='welcome'){title=modalKind==='welcome'?'welcome':'help';body.append(paragraph(t('intro')));const ul=document.createElement('ol');ul.className='help-list';for(let i=1;i<=4;i++){const li=document.createElement('li');li.textContent=t('how'+i);ul.append(li);}body.append(ul);actions.append(action(modalKind==='welcome'?'begin':'close',()=>{book.seen=true;closeModal();save();},true,'begin'));}
else if(modalKind==='shelf'){title='choose';body.append(paragraph(t(book.collected.every(Boolean)?'allDone':'freeInfo')));const grid=document.createElement('div');grid.className='shelf-grid';for(let i=0;i<9;i++){const b=document.createElement('button');b.className='shelf-card';b.dataset.object=i;const name=document.createElement('strong');name.textContent=t('item'+i);const status=document.createElement('small');const ongoing=loadJob(i,'free');status.textContent=(book.collected[i]?'✓ '+t('keepsake'):E.progress(ongoing,bases[i])+'% · '+t('unfinished'))+(book.stamps[i]?' · ❧':'');b.append(picture(i),name,status);b.onclick=()=>openModal('detail',i);grid.append(b);}body.append(grid);}
else if(modalKind==='detail'){title='item'+id;const img=picture(id);img.className='story-art';body.append(img,paragraph(t(book.collected[id]?'story'+id:'storyLocked')),paragraph(t('target',{time:time(E.LIMITS[id])}),'detail-note'),paragraph(t('commissionInfo'),'detail-note'));actions.append(action('startFree',()=>start(id,'free'),true,'start-free'),action('startCommission',()=>start(id,'commission'),false,'start-commission'));}
else if(modalKind==='restart'){title='restartTitle';body.append(paragraph(t('restartInfo')));actions.append(action('cancel',closeModal),action('restart',()=>start(state.id,state.mode,true),true,'confirm-restart'));}
else if(modalKind==='complete'){title=state.mode==='commission'?'success':'complete';const img=picture(state.id);img.className='story-art';body.append(img,paragraph(t(state.mode==='commission'?'commissionWin':'completeInfo')),paragraph(t('story'+state.id)));if(book.collected.every(Boolean))body.append(paragraph(t('allDone')));actions.append(action('shelf',()=>openModal('shelf')),action('again',()=>start(state.id,state.mode,true)),action('next',()=>start((state.id+1)%9,state.mode),true,'next-object'));}
else if(modalKind==='failed'){title='failed';body.append(paragraph(t('failureInfo')));actions.append(action('again',()=>start(state.id,'commission',true)),action('continueFree',()=>{const old=loadJob(state.id,'free');state.cells.forEach((c,i)=>{c.v=c.v.map((v,k)=>Math.min(v,old.cells[i].v[k]));});state.mode='free';state.failed=false;state.elapsed=0;book.jobs[state.id+'-free']=E.pack(state);save();closeModal();paused=false;ui();},true,'continue-free'));}
$('dialog-title').textContent=t(title);I.apply(dialog);}
$('help').onclick=()=>openModal('help');$('shelf').onclick=()=>openModal('shelf');$('restart').onclick=()=>openModal('restart');
window.addEventListener('blur',()=>{togglePause(true);});document.addEventListener('visibilitychange',()=>{if(document.hidden)togglePause(true);});window.addEventListener('pagehide',save);window.addEventListener('beforeunload',save);
window.addEventListener('boopland:languagechange',()=>{ui();if(dialog.open)renderModal();});new ResizeObserver(resize).observe(wrap);
function frame(now){const dt=Math.min(.05,Math.max(0,(now-lastFrame)/1000||0));lastFrame=now;if(!paused&&!dialog.open&&!state.done&&!state.failed){const speed=220*dt;if(keys.has('ArrowLeft'))cursor.x-=speed;if(keys.has('ArrowRight'))cursor.x+=speed;if(keys.has('ArrowUp'))cursor.y-=speed;if(keys.has('ArrowDown'))cursor.y+=speed;cursor.x=Math.max(0,Math.min(600,cursor.x));cursor.y=Math.max(0,Math.min(440,cursor.y));if(active||keys.has('Space'))clean(cursor.x,cursor.y,dt);E.advance(state,dt,bases[state.id]);if(state.started)dirty=true;if(state.done){book.collected[state.id]=true;if(state.mode==='commission')book.stamps[state.id]=true;save();pendingOutcome='complete';}else if(state.failed){save();pendingOutcome='failed';}}
if(pendingOutcome&&!active&&!dialog.open&&!document.hidden){const outcome=pendingOutcome;pendingOutcome='';openModal(outcome);}
particles.forEach(p=>{p.life-=dt*2;p.y-=dt*12;});particles=particles.filter(p=>p.life>0);if(now-lastRender>33&&!document.hidden){draw();ui();lastRender=now;}if(dirty&&now-lastSave>1000){save();lastSave=now;}requestAnimationFrame(frame);}
Object.defineProperty(window,'RenewalApp',{value:Object.freeze({snapshot:()=>({state:E.pack(state),progress:E.progress(state,bases[state.id]),paused,tool,collected:book.collected.slice(),stamps:book.stamps.slice(),storageOK,renderCount,cellPoints:state.cells.map(c=>({x:c.x,y:c.y})),base:bases[state.id]})})});
ui();resize();if(!book.seen){book.seen=true;openModal('welcome');}else if(state.failed)openModal('failed');else if(state.done)openModal('complete');save();requestAnimationFrame(frame);
})();
