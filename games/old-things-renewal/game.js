/* Offline workshop. The save key and the first nine sample grids remain stable. */
// A failed startup script is already reported by the shared loader.
// Do not create a second rejected initialization task while retry is visible.
if(window.RenewalEngine && window.RenewalArt && window.RenewalStudio && window.RenewalTexts && window.BooplandI18n){
 const workshopReady=boot();
 window.BooplandLoader?.waitFor(workshopReady);
}
async function boot(){
'use strict';
const E=RenewalEngine,A=RenewalArt,R=RenewalStudio,I=BooplandI18n;
const $=id=>document.getElementById(id),t=(k,v)=>I.t('renewal.'+k,v),KEY='boopland-old-things-renewal-v1';
const canvas=$('bench'),ctx=canvas.getContext('2d'),wrap=$('canvas-wrap'),dialog=$('dialog');
const tools=[...document.querySelectorAll('.tool')],toolArt=tools.map(el=>el.querySelector('img'));
const paths=A.shapes.map(p=>new Path2D(p));
const samples=paths.map(p=>{
 const pts=[];for(let y=55;y<370;y+=10)for(let x=45;x<495;x+=10)if(ctx.isPointInPath(p,x,y))pts.push({x,y});
 return pts;
});
const clone=(id,mode='free')=>E.initial(id,samples[id],mode);
const pictures=await Promise.all(paths.map((_,i)=>new Promise((resolve,reject)=>{
 const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=A.uri(i);
})));
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const modes=['free','commission','day','atelier'],days=Array.from({length:9},(_,i)=>E.queue(i));
const dayOf=id=>days.findIndex(q=>q.includes(id));
const slot=id=>days[dayOf(id)].indexOf(id);
if(!window.BooplandBook||!window.BooplandProgress)return;
const storage=window.BooplandBook({
 pages:['jobs','lastMode'],
 records:{best:(a,b)=>Number.isInteger(b)&&b>=0&&b<=3?Math.max(a,b):a},
 merge(next,other){
  for(const name of ['collected','stamps'])if(Array.isArray(other[name])){
   next[name]=next[name].map((yes,i)=>yes||other[name][i]===true);
  }
 }
});
let storageOK=true,recovered=false;
const emptyBook=()=>({version:2,current:0,mode:'free',seen:false,jobs:{},collected:Array(E.count).fill(false),stamps:Array(E.count).fill(false),lastMode:Array(E.count).fill('free'),best:Array(9).fill(-1)});
const book=emptyBook();
let lastRead;
function read(){
 let raw;
 try{raw=storage.getItem(KEY);}catch{storageOK=false;return;}
 if(!raw||raw===lastRead)return false;
 try{
  if(raw.length>3500000)throw Error('size');
  const v=JSON.parse(raw);
  if(!v||![1,2].includes(v.version)||!v.jobs||typeof v.jobs!=='object'||Array.isArray(v.jobs))throw Error('schema');
  Object.assign(book,emptyBook());
  const n=v.version===1?9:E.count;
  if(Number.isInteger(v.current)&&v.current>=0&&v.current<n&&modes.includes(v.mode)){
   book.current=v.current;book.mode=v.mode;
  }else recovered=true;
  book.seen=v.seen===true;
  for(const k of ['collected','stamps'])if(Array.isArray(v[k]))v[k].slice(0,n).forEach((x,i)=>book[k][i]=x===true);
  if(Array.isArray(v.lastMode))v.lastMode.slice(0,n).forEach((m,i)=>{if(m!=='atelier'&&modes.includes(m))book.lastMode[i]=m;});
  if(Array.isArray(v.best))v.best.slice(0,9).forEach((x,i)=>{if(Number.isInteger(x)&&x>=0&&x<=3)book.best[i]=x;});
  for(let i=0;i<n;i++)for(const mode of modes){
   const key=i+'-'+mode,job=v.jobs[key];if(!job)continue;
   if(job.mode!==mode){recovered=true;continue;}
   const restored=E.restore(job,clone(i,mode));
   if(!restored.started&&(job.started||job.done||job.step||job.values?.length!==samples[i].length))recovered=true;
   book.jobs[key]=E.pack(restored);
   if(restored.done&&mode!=='atelier'){book.collected[i]=true;if(mode==='commission')book.stamps[i]=true;}
  }
  if(book.mode==='atelier'&&!book.collected[book.current])book.mode='free';
  if(book.mode==='day'){
   const q=days[dayOf(book.current)];
   if(q.slice(0,slot(book.current)).some(i=>!book.jobs[i+'-day']?.done))book.current=q.find(i=>!book.jobs[i+'-day']?.done);
  }
  lastRead=raw;return true;
 }catch{recovered=true;}
}
read();
function loadJob(id,mode){return E.restore(book.jobs[id+'-'+mode],clone(id,mode));}
if (window.BooplandFeed) book.current = window.BooplandFeed.pick(E.count);
  let state=loadJob(book.current,book.mode),template=clone(state.id,state.mode),base=E.total(template);
let tool=state.mode==='day'?E.customer(state.id):0,choice=0,paused=false,wasPaused=false,guide=false;
let pointerId=null,active=false,drag=null,pressure=0,gesture='',downPoint=null,wrong=false;
let cursor={x:300,y:215,visible:false},keys=new Set(),particles=[],dirty=false,lastSave=0,lastFrame=0,lastRender=0;
let modalKind='',modalId=0,renderCount=0,notice='',until=0,changed=true,uiKey='',pending=false;
const phase=()=>E.phase(state);
const sum=a=>a.filter(Boolean).length;
function save(){
 book.current=state.id;book.mode=state.mode;book.jobs[state.id+'-'+state.mode]=E.pack(state);
 try{const text=JSON.stringify(book);storage.setItem(KEY,text);lastRead=text;storageOK=true;}catch{storageOK=false;}
 dirty=false;lastSave=performance.now();status();
}
function status(){put('save-status',window.BooplandFeed?.saveNote ?? t(storageOK?(recovered?'recovered':'saved'):'noStorage'));}
function put(id,value){if($(id).textContent!==value)$(id).textContent=value;}
function setLabel(el,name,value){
 const text=String(value);
 if(el.getAttribute(name)!==text)el.setAttribute(name,text);
}
function time(seconds){const n=Math.max(0,Math.ceil(seconds));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');}
function stopInput(){
 active=false;pointerId=null;keys.clear();gesture='';drag=null;pressure=0;wrong=false;cursor.visible=false;changed=true;
}
function element(tag,cls='',value=''){
 const el=document.createElement(tag);el.className=cls;if(value)el.textContent=value;return el;
}
function customer(el,s,happy=false){
 const guest=E.customer(s.id),m=E.mark(s);
 el.innerHTML=R.portrait(guest,happy);
 const text=element('div');
 text.append(element('strong','',t('guest'+guest)),element('span','',happy?t('delivery'):E.tasks(s).includes('S')?t('request',{mark:t('mark'+m)})+' '+R.marks[m]:[...E.tasks(s)].map(k=>t(k)).join(' → ')));
 el.append(text);
}
function setChoices(){
 const p=phase(),box=$('choices');box.replaceChildren();
 if(!['J','P','S'].includes(p))return;
 for(let i=0;i<3;i++){
  const b=element('button'),icon=element('canvas');icon.width=icon.height=152;
  b.dataset.choice=i;const c=icon.getContext('2d');c.scale(2,2);
  if(p==='J'){
   const site=E.sites(state.id).find((_,j)=>E.match(state,j)===i);
   R.fragment(c,pictures[state.id],site,i,{x:38,y:38},false,false);
  }else R.swatch(c,i,p);
  const name=p==='S'?t('mark'+i):p==='J'?String(i+1):R.codes[i];
  b.setAttribute('aria-label',t(p)+' '+name);b.append(icon,element('span','',name));b.onclick=()=>select(i);box.append(b);
 }
}
function ui(){
 const p=phase(),wash=p==='wash',key=[state.id,state.mode,p,I.language,guide,state.failed].join('/');
 if(key!==uiKey){
  uiKey=key;document.title=t('title');put('item-name',t('item'+state.id));
  put('item-number',t('itemNo',{n:String(state.id+1).padStart(2,'0')}));
  put('mode-label',state.mode==='day'?t('day',{n:dayOf(state.id)+1})+' · '+t('order',{n:slot(state.id)+1}):t(state.mode));
  $('customer').className='guest';customer($('customer'),state,state.done);
  const practice=state.mode==='atelier',step=state.step-Number(practice);
  const phases=practice?[...E.tasks(state)]:['wash',...E.tasks(state)];
  $('steps').replaceChildren(...phases.map((k,i)=>element('span',k===p?'now':i<step?'past':'',(i<step?'✓ ':'')+t(k))));
  document.querySelector('.tools').hidden=!wash;$('residue').hidden=!wash;$('choices').hidden=wash||state.done;
  put('reveal',state.done||state.failed?t('finish'):wash?t('reveal'):t('guide'));
  $('reveal').setAttribute('aria-pressed',String(guide));setChoices();
  put('collection-count',t('album')+' · '+t('collection',{n:sum(book.collected),s:sum(book.stamps)}));
  status();
 }
 const pc=E.progress(state,base);
 put('percent',pc+'%');$('progress').style.width=pc+'%';
 put('clock',state.mode==='commission'?t('timeLeft',{time:time(E.LIMITS[state.id]-state.elapsed)}):state.mode==='day'?(state.errors?'☆':'★')+' '+time(state.elapsed):t('elapsed',{time:time(state.elapsed)}));
 $('clock').classList.toggle('urgent',state.mode==='commission'&&!state.done&&E.LIMITS[state.id]-state.elapsed<15);
 $('paused-card').toggleAttribute('hidden',!paused||dialog.open);
 put('pause',paused?'▷':'Ⅱ');
 setLabel($('pause'),'aria-label',t(paused?'resume':'pause'));
 const left=wash?E.remaining(state):null;
 const recommended=wash&&left[tool]===0?left.findIndex(n=>n>0):-1;
 const hint=wash?['waterHint','brushHint','clothHint'][tool]:state.done?'complete':p+'Hint';
 put('tool-hint',recommended>=0?t('nextHint')+' → '+t(['water','brush','cloth'][recommended])+' · '+t(['dust','mud','film'][recommended]):t(hint));
 setLabel(canvas,'aria-label',wash?t('canvas'):t(hint));
 if(wash){
  const max=E.remaining(template);
  tools.forEach((b,i)=>{
   b.classList.toggle('suggested',i===recommended);b.classList.toggle('selected',i===tool);setLabel(b,'aria-pressed',i===tool);
   const pct=max[i]?Math.ceil(left[i]/max[i]*100):0;
   const name=t(['dust','mud','film'][i]);
   const label=b.querySelector('small'),value=name+' '+pct+'%';if(label.textContent!==value)label.textContent=value;
   b.style.setProperty('--left',pct+'%');
  });
  put('residue',t('cleaned',{n:Math.floor(100*(1-E.total(state)/base))})+' · '+t('nextHint')+' '+t(E.tasks(state)[0]));
 }else [...$('choices').children].forEach((b,i)=>{
  setLabel(b,'aria-pressed',i===choice);b.classList.toggle('suggested',guide&&p==='S'&&i===E.mark(state));
  b.toggleAttribute('disabled',p!=='S'&&state.work.find((_,j)=>E.match(state,j)===i)===1);
 });
 const [lo,hi]=E.pressWindow(state);
 const msg=state.failed?'failed':state.done?'complete':pressure?pressure<lo?'S':pressure<=hi?'ready':'late':notice||(wash?(E.total(state)/base<.08?'almost':'dragHint'):guide?'guideOn':p);
 put('stage-note',t(msg));
 const tone=['late','early','mismatch'].includes(msg)?'warn':msg==='ready'?'go':'';
 if($('stage-note').className!==tone)$('stage-note').className=tone;
}
function select(n){
 if(active||state.done||state.failed)return;
 if(!state.step)tool=n;
 else if(!$('choices').children[n]?.disabled)choice=n;
 changed=true;ui();draw();
}
function resize(){
 const scale=Math.min(wrap.clientWidth/600,wrap.clientHeight/440);
 canvas.style.width=600*scale+'px';canvas.style.height=440*scale+'px';
 const dpr=Math.min(devicePixelRatio||1,2);
 canvas.width=Math.max(1,Math.round(600*scale*dpr));canvas.height=Math.max(1,Math.round(440*scale*dpr));draw();
}
// Soft-edged stamps share the original dirt samples and strengths.
const stains=['#b5946e','#78451e','#629ab1'].map(color=>{
  const stamp=document.createElement('canvas');
  stamp.width=stamp.height=36;
  const brush=stamp.getContext('2d'),wash=brush.createRadialGradient(18,18,2,18,18,18);
  wash.addColorStop(0,color);wash.addColorStop(.44,color+'cd');wash.addColorStop(1,color+'00');
  brush.fillStyle=wash;brush.fillRect(0,0,36,36);
  return stamp;
});

function dirt(c,s,reveal=false){
 c.save();c.clip(paths[s.id]);
 for(let k=2;k>=0;k--){
  for(let n=0;n<s.cells.length;n++){
   const cell=s.cells[n],v=cell.v[k];if(!v)continue;
   c.globalAlpha=(v/100)*[.27,.42,.24][k];
   const r=11+n%4;
   c.drawImage(stains[k],cell.x-r+Math.sin(n*7)*2,cell.y-r+Math.cos(n*3)*2,2*r,2*r);
   if(k===2&&v>30&&n%4===0){
    c.globalAlpha=v/255;c.strokeStyle='#eaf7ff';c.lineWidth=1.6;c.beginPath();c.arc(cell.x,cell.y,5,.5,3.4);c.stroke();
   }
   if(k===1&&v>35){c.globalAlpha=v/650;c.strokeStyle='#494b3e';c.beginPath();c.moveTo(cell.x-4,cell.y+3);c.lineTo(cell.x+3,cell.y-3);c.stroke();}
  }
 }
 c.restore();
 if(reveal){
  const zones=[];
  for(const cell of s.cells)if(cell.v.some(v=>v>0)&&R.nearest(zones,cell,41)<0){
   zones.push(cell);R.ring(c,cell.x,cell.y,17,'#804426',true);
  }
 }
}
function draw(){
 changed=false;
 ctx.setTransform(canvas.width/600,0,0,canvas.height/440,0,0);ctx.clearRect(0,0,600,440);
 ctx.fillStyle='#aa88582b';ctx.beginPath();ctx.ellipse(300,355,180,13,0,0,Math.PI*2);ctx.fill();
 ctx.drawImage(pictures[state.id],0,0,600,440);
 if(!state.step)dirt(ctx,state,guide);
 else if(!state.done)R.drawRepair(ctx,state,pictures[state.id],choice,drag,guide,pressure);
 else if(E.tasks(state).includes('S'))R.tag(ctx,state,true);
 for(const p of particles){
  ctx.globalAlpha=p.life;
  if(p.star)R.text(ctx,'✦',p.x,p.y,p.color,p.r);
  else{R.disc(ctx,p.x,p.y,p.r,p.color);R.ring(ctx,p.x,p.y,p.r,'#fffbdeaa');}
 }
 ctx.globalAlpha=1;
 if(!state.step){
if(cursor.visible&&!paused&&!state.done&&!state.failed){ctx.save();ctx.strokeStyle=['#6d96a2','#8e795d','#7b9873'][tool];ctx.lineWidth=1.6;ctx.setLineDash(active?[]:[5,4]);ctx.beginPath();ctx.arc(cursor.x,cursor.y,E.TOOLS[tool].radius,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ctx.beginPath();ctx.moveTo(cursor.x-5,cursor.y);ctx.lineTo(cursor.x+5,cursor.y);ctx.moveTo(cursor.x,cursor.y-5);ctx.lineTo(cursor.x,cursor.y+5);ctx.stroke();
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
  ctx.restore();}
 }else if(cursor.visible&&!drag&&!state.done){
  if(phase()==='P')R.brush(ctx,cursor,choice,active);
  else R.ring(ctx,cursor.x,cursor.y,15,'#593d2b',true);
 }
 renderCount++;
}
function feedback(key,point){
 notice=key;until=performance.now()+1200;changed=true;
 if(point&&!reducedMotion)for(let i=0;i<10;i++){
  const a=i*Math.PI/5;
  particles.push({x:point.x+Math.cos(a)*30,y:point.y+Math.sin(a)*30,dx:Math.cos(a)*58,dy:Math.sin(a)*58,life:1,r:15+i%4,star:true,color:i%2?'#d9902c':'#4c927b'});
 }
}
function finish(){
 if(state.mode!=='atelier'){book.collected[state.id]=true;book.lastMode[state.id]=state.mode;}
 if(state.mode==='commission')book.stamps[state.id]=true;
 book.jobs[state.id+'-'+state.mode]=E.pack(state);
 if(state.mode==='day'&&slot(state.id)===2){
  const d=dayOf(state.id);book.best[d]=Math.max(book.best[d],stars(d));
 }
 save();pending=true;uiKey='';
}
function stars(day){return days[day].filter(i=>book.jobs[i+'-day']?.done&&!book.jobs[i+'-day'].errors).length;}
function nextChoice(){
 if(phase()==='S'){choice=0;return;}
 const remaining=state.work.findIndex(n=>n!==1);
 if(remaining>=0)choice=E.match(state,remaining);
}
function mend(index,value){
 if(wrong||index<0||gesture!==phase())return;
 const p=phase(),result=E.repair(state,index,choice,value);
 if(result==='skip')return;
 dirty=changed=true;
 if(['early','late','mismatch'].includes(result)){feedback(result);wrong=true;}
 else if(result!=='paint'){
  feedback('fit',p==='S'?R.seal:E.sites(state.id)[index]);
  gesture='';drag=null;
  if(state.done)finish();
  else if(result==='next'){guide=false;choice=0;notice='';}
  else nextChoice();
 }
 ui();
}
function act(point,dt){
 if(!active||gesture!==phase()||state.failed||state.done||paused||dialog.open)return;
 if(!state.step){
  if(E.stroke(state,point.x,point.y,tool,dt)>0){
   dirty=changed=true;
   if(!reducedMotion&&particles.length<22&&Math.random()>.44)particles.push({x:point.x+(Math.random()-.5)*45,y:point.y+(Math.random()-.5)*44,dx:Math.random()*20-10,dy:-24,life:1,r:2+Math.random()*4,color:['#a4c4cc','#c2b08d','#b9cba8'][tool]});
  }
 }else if(gesture==='P'){
  const k=R.nearest(E.sites(state.id),point,42);
  if(k>=0)mend(k,dt*2.3);
 }else if(gesture==='J'&&downPoint&&Math.hypot(point.x-downPoint.x,point.y-downPoint.y)>6)drag=point;
}
function position(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*600,y:(e.clientY-r.top)/r.height*440};}
function begin(point){
 if(active||paused||dialog.open||state.failed||state.done)return false;
 gesture=phase();wrong=false;pressure=0;notice='';downPoint=point;schedule();
 if(gesture==='S'&&R.nearest([R.seal],point,65)<0){feedback('SHint');return false;}
 if(gesture==='J'){
  const found=R.nearest([0,1,2].map(R.dock),point,55);
  if(found>=0&&!$('choices').children[found].disabled)choice=found;
 }
 active=changed=true;Object.assign(cursor,point,{visible:true});act(point,.055);ui();return true;
}
function end(point,canceled=false){
 if(!active)return;
 if(!canceled&&gesture===phase()&&!state.failed){
  if(gesture==='J')mend(R.nearest(E.sites(state.id),point,55),1);
  if(gesture==='S'&&R.nearest([R.seal],point,89)>=0)mend(0,pressure);
 }
 stopInput();if(dirty)save();ui();draw();
 if(pending)outcome();
}
canvas.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary||!begin(position(e)))return;
 canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);pointerId=e.pointerId;
});
canvas.addEventListener('pointermove',e=>{
 if(!e.isPrimary||active&&e.pointerId!==pointerId||paused||dialog.open)return;
 const p=position(e);
 if(active){
  const d=Math.hypot(p.x-cursor.x,p.y-cursor.y),steps=Math.max(1,Math.ceil(d/11));
  for(let i=1;i<=steps;i++)act({x:cursor.x+(p.x-cursor.x)*i/steps,y:cursor.y+(p.y-cursor.y)*i/steps},.026);
 }
 Object.assign(cursor,p,{visible:true});changed=true;schedule();
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{
 if(pointerId===e.pointerId)end(position(e),type!=='pointerup');
});
canvas.addEventListener('pointerleave',()=>{if(!active){cursor.visible=false;changed=true;schedule();}});
document.addEventListener('keydown',e=>{
 if(dialog.open||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='KeyP'){e.preventDefault();if(!e.repeat)togglePause();return;}
 if(paused)return;
 if(/^Digit[123]$/.test(e.code)){select(Number(e.code.slice(-1))-1);canvas.focus({preventScroll:true});return;}
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code)&&!['BUTTON','A','INPUT'].includes(document.activeElement.tagName)){
  e.preventDefault();if(pointerId!==null)return;
  keys.add(e.code);cursor.visible=changed=true;schedule();if(e.code==='Space'&&!e.repeat)begin({...cursor});
 }
});
document.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='Space'&&pointerId===null)end(cursor);});
function togglePause(force){
 if(dialog.open)return;
 paused=typeof force==='boolean'?force:!paused;stopInput();if(dirty)save();ui();draw();
 if(!paused){canvas.focus({preventScroll:true});schedule();}
}
$('pause').onclick=()=>togglePause();$('resume').onclick=()=>togglePause(false);
tools.forEach((b,i)=>b.onclick=()=>select(i));
$('reveal').onclick=()=>{
 if(state.done||state.failed){outcome();return;}
 guide=!guide;notice='';ui();draw();
};
function button(label,fn,primary=false,id=''){
 const b=element('button',primary?'primary':'',t(label));b.onclick=fn;if(id)b.id=id;return b;
}
function paragraph(text,cls=''){return element('p',cls,text);}
function picture(id){const img=element('img');img.src=pictures[id].src;img.alt=t('item'+id);return img;}
function openModal(kind,id=state.id){
 if(!dialog.open){wasPaused=paused;stopInput();paused=true;dialog.showModal();}
 modalKind=kind;modalId=id;if(dirty)save();
 if(['days','album','shelf','detail'].includes(kind))read();
 renderModal();ui();draw();
}
function closeModal(){
 if(modalKind==='welcome'){
  if(read()&&book.seen){start(book.current,book.mode);return;}
  book.seen=true;save();
 }
 dialog.close();paused=wasPaused;modalKind='';schedule();ui();draw();canvas.focus({preventScroll:true});
}
$('close-dialog').onclick=closeModal;dialog.addEventListener('cancel',e=>{e.preventDefault();closeModal();});
// Activate touch buttons on release, also after a captured cleaning gesture.
// Ignore scroll gestures and the browser's later compatibility click.
let buttonTouch=null,handledPointer=null;
document.addEventListener('pointerdown',e=>{
 // A WebKit compatibility click looks like a mouse click but has no mouse pointerdown.
 if(!e.isPrimary)return;
  handledPointer=null;
  if(e.pointerType!=='touch'){buttonTouch=null;return;}
 // The lobby removes the frame on link activation. Let the browser deliver
 // that click once so it cannot land on a card underneath the closed game.
 if(e.target.closest?.('a')){buttonTouch=null;return;}
 const b=e.target.closest?.('button');
 buttonTouch=b?{button:b,id:e.pointerId,x:e.clientX,y:e.clientY}:null;
},true);
document.addEventListener('pointercancel',()=>{buttonTouch=null;},true);
document.addEventListener('pointerup',e=>{const p=buttonTouch;buttonTouch=null;if(!p||e.pointerType!=='touch'||p.id!==e.pointerId||p.button.disabled||Math.hypot(e.clientX-p.x,e.clientY-p.y)>9)return;const hit=document.elementFromPoint(e.clientX,e.clientY);if(!hit||!p.button.contains(hit))return;handledPointer=e.pointerId;e.preventDefault();p.button.click();},true);
document.addEventListener('click',e=>{if(e.isTrusted&&e.detail>0&&handledPointer!==null&&(!e.pointerId || e.pointerId === handledPointer || e.pointerType === 'mouse' || e.sourceCapabilities?.firesTouchEvents)){handledPointer=null;e.preventDefault();e.stopImmediatePropagation();}},true);

function start(id,mode,reset=false){
 if(dirty)save();
 if(!reset)read();
 state=reset?clone(id,mode):loadJob(id,mode);
 if(reset&&mode==='atelier')state.variant=((book.jobs[id+'-atelier']?.variant??-1)+1)%6;
 template=clone(id,mode);base=E.total(template);
 guide=false;if(dialog.open)dialog.close();modalKind='';paused=false;stopInput();particles=[];pending=false;schedule();
 Object.assign(cursor,{x:300,y:215,visible:false});notice='';uiKey='';tool=mode==='day'?E.customer(id):0;choice=0;
 if(state.step&&!state.done)nextChoice();
 save();ui();draw();canvas.focus({preventScroll:true});
 if(state.failed||state.done)outcome();
}
function outcome(){pending=false;openModal(state.failed?'failed':'complete');}
function comparison(body,id,mode){
 const row=element('div','compare'),c=element('canvas'),bar=element('div','slide'),range=element('input');
 c.width=900;c.height=660;range.type='range';range.min=0;range.max=100;range.value=34;
 range.setAttribute('aria-label',t('before')+' / '+t('after'));range.id='compare';
 bar.append(element('span','',t('before')),range,element('span','',t('after')));row.append(c,bar);body.append(row);
 const g=c.getContext('2d'),s=clone(id,mode),before=element('canvas');
 before.width=900;before.height=660;
 const b=before.getContext('2d');b.scale(1.5,1.5);b.drawImage(pictures[id],0,0,600,440);dirt(b,s);
 g.scale(1.5,1.5);
 function paint(){
  const x=Number(range.value)*6;
  g.clearRect(0,0,600,440);g.drawImage(pictures[id],0,0,600,440);
  if(E.tasks(s).includes('S'))R.tag(g,s,true);
  g.save();g.beginPath();g.rect(0,0,x,440);g.clip();g.drawImage(before,0,0,600,440);g.restore();
  if(x>0&&x<600){g.fillStyle='#846042';g.fillRect(x-1,50,3,320);R.disc(g,x,370,14,'#91623f');R.text(g,'↔',x,370,'white',19);}
 }
 range.oninput=paint;
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);adjust(e);};
 c.onpointermove=e=>{if(c.hasPointerCapture(e.pointerId))adjust(e);};
 function adjust(e){const box=c.getBoundingClientRect();range.value=(e.clientX-box.left)/box.width*100;paint();}
 paint();
}
function continueFree(){
 read();
 const old=loadJob(state.id,'free');
 if(old.done){start(state.id,'free');return;}
 const useOld=old.step>state.step;
 const merged=useOld?old:state;
 merged.cells.forEach((c,i)=>c.v=c.v.map((v,k)=>Math.min(v,state.cells[i].v[k],old.cells[i].v[k])));
 if(old.step===state.step)merged.work=state.work.map((v,i)=>Math.max(v,old.work[i]));
 if(merged.work.every(n=>n===1)){
  merged.step++;merged.work.fill(0);merged.done=merged.step>E.tasks(merged).length;
 }
 merged.mode='free';merged.failed=false;merged.elapsed=old.elapsed;state=merged;
 if(state.done)finish();else save();
 start(state.id,'free');
}
function openDay(d){
 read();
 const id=days[d].find(i=>!book.jobs[i+'-day']?.done);
 if(id!==undefined)start(id,'day');else openModal('replay',d);
}
function replay(d){
 if(dirty)save();
 read();
 for(const i of days[d])delete book.jobs[i+'-day'];
 start(days[d][0],'day',true);
}
function renderModal(){
 const body=$('dialog-body'),actions=$('dialog-actions');body.replaceChildren();actions.replaceChildren();dialog.dataset.kind=modalKind;
 const id=modalId,day=dayOf(state.id),action=(...args)=>actions.append(button(...args));
 let title=t('help');
 if(modalKind==='help'||modalKind==='welcome'){
  const welcome=modalKind==='welcome';title=t(welcome?'welcome':'help');
  body.append(paragraph(t('intro')));
  if(welcome){
   const demo=element('div','sample');demo.append(picture(0),picture(12),picture(26));body.append(demo,paragraph(t('how2')));
  }else{
   const ul=element('ol','help-list');
   for(const k of ['how1','how2','how3','JHint','PHint','SHint','dayHelp','how4'])ul.append(element('li','',t(k)));
   body.append(ul);
  }
  action(welcome?'begin':'close',closeModal,true,'begin');
 }else if(modalKind==='shelf'){
  title=t('choose');body.append(paragraph(t(book.collected.every(Boolean)?'allDone':'freeInfo')));
  const grid=element('div','shelf-grid');
  for(let i=0;i<E.count;i++){
   const b=element('button','shelf-card');b.dataset.object=i;
   const job=loadJob(i,'free'),pct=E.progress(job,E.total(clone(i)));
   const info=(book.collected[i]?'✓ '+t('keepsake'):pct+'% · '+t('unfinished'))+(book.stamps[i]?' · ❧':'');
   b.append(picture(i),element('strong','',t('item'+i)),element('small','',info));
   b.onclick=()=>openModal('detail',i);grid.append(b);
  }
  body.append(grid);action('album',()=>openModal('album'),true,'album');action('days',()=>openModal('days'));
 }else if(modalKind==='detail'){
  title=t('item'+id);const img=picture(id);img.className='story-art';
  const guest=element('div','guest');customer(guest,{id,mode:'commission'});
  body.append(img,guest,paragraph(t(book.collected[id]?'story'+id:'storyLocked')));
  if(book.collected[id])body.append(button('atelierEntry',()=>start(id,'atelier',book.jobs[id+'-atelier']?.done===true),false,'start-atelier'));
  body.append(paragraph(t('target',{time:time(E.LIMITS[id])})+' · '+t('commissionInfo'),'detail-note'));
  action('shelf',()=>openModal('shelf'));action('startFree',()=>start(id,'free'),true,'start-free');action('startCommission',()=>start(id,'commission'),false,'start-commission');
 }else if(modalKind==='album'){
  const saved=book.collected.map((yes,i)=>yes?i:-1).filter(i=>i>=0);
  title=t('album')+' · '+saved.length+' / '+E.count;
  if(!saved.length)body.append(paragraph(t('storyLocked')));
  else{
   const idx=Math.max(0,saved.indexOf(id)),item=saved[idx];
   comparison(body,item,book.lastMode[item]);
   body.append(element('h3','',t('item'+item)+(book.stamps[item]?'  ❧':'')),paragraph(t('story'+item)));
   const turn=delta=>()=>openModal('album',saved[(idx+delta+saved.length)%saved.length]);
   const prev=button('album',turn(-1));prev.setAttribute('aria-label',t('album')+' ←');prev.textContent='←';prev.disabled=saved.length===1;actions.append(prev);
   action('shelf',()=>openModal('shelf'));
   const next=button('next',turn(1),true,'page-next');next.textContent='→';next.disabled=saved.length===1;next.setAttribute('aria-label',t('next'));actions.append(next);
  }
  if(!saved.length)action('shelf',()=>openModal('shelf'),true);
 }else if(modalKind==='days'){
  title=t('days');body.append(paragraph(t('dayHelp')));
  const grid=element('div','day-grid');
  days.forEach((q,d)=>{
   const b=element('button','day-card'),row=element('div','sample');
   b.dataset.day=d;q.forEach(i=>row.append(picture(i)));
   const done=q.filter(i=>book.jobs[i+'-day']?.done).length;
   b.append(row,element('strong','',t('day',{n:d+1})+' · '+done+'/3'),element('small','',book.best[d]<0?'☆☆☆':t('best')+' '+'★'.repeat(book.best[d])+'☆'.repeat(3-book.best[d])));
   b.onclick=()=>openDay(d);grid.append(b);
  });body.append(grid);
 }else if(modalKind==='replay'){
  title=t('restartDay');body.append(paragraph(t('dayPrompt')));action('cancel',()=>openModal('days'));action('restartDay',()=>replay(id),true,'confirm-day');
 }else if(modalKind==='restart'){
  title=t('restartTitle');body.append(paragraph(t('restartInfo')));action('cancel',closeModal);action('restart',()=>start(state.id,state.mode,true),true,'confirm-restart');
 }else if(modalKind==='complete'&&state.mode==='atelier'){
  title=t('atelier')+' · '+t('complete');
  const art=element('canvas');art.width=600;art.height=440;art.className='story-art';
  const g=art.getContext('2d');g.drawImage(pictures[id],0,0,600,440);R.tag(g,state,true);
  body.append(art,paragraph(t('elapsed',{time:time(state.elapsed)})+' · '+t('mistakes',{n:state.errors}),'score'));
  action('shelf',()=>openModal('shelf'));action('again',()=>start(id,'atelier',true),true,'again');
 }else if(modalKind==='complete'){
  const daily=state.mode==='day',final=daily&&slot(id)===2;
  title=t(final?'dayDone':state.mode==='commission'?'success':'complete');
  comparison(body,id,state.mode);
  const guest=element('div','guest');customer(guest,state,true);body.append(guest);
  if(daily)body.append(paragraph(final?'★'.repeat(stars(day))+'☆'.repeat(3-stars(day))+' · '+t('best')+' '+book.best[day]+'/3':t('order',{n:slot(id)+1})+(state.errors?' ☆':' ★'),'score'));
  else body.append(paragraph(t(state.mode==='commission'?'commissionWin':'completeInfo'),'detail-note'));
  body.append(paragraph(t('story'+id)));
  if(book.collected.every(Boolean))body.append(paragraph(t('allDone')));
  if(daily){
   action('days',()=>openModal('days'));
   if(final)action('restartDay',()=>openModal('replay',day),true,'repeat-day');
   else action('next',()=>openDay(day),true,'next-object');
  }else{
   body.append(button('atelierEntry',()=>start(id,'atelier',book.jobs[id+'-atelier']?.done===true),false,'start-atelier'));
   action('shelf',()=>openModal('shelf'));action('again',()=>start(id,state.mode,true),false,'again');action('next',()=>start((id+1)%E.count,state.mode),true,'next-object');
  }
 }else if(modalKind==='failed'){
  title=t('failed');body.append(paragraph(t('failureInfo')),paragraph(t(phase()==='wash'?'dragHint':phase()+'Hint'),'detail-note'));
  action('again',()=>start(state.id,'commission',true),false,'again');action('continueFree',continueFree,true,'continue-free');
 }
 put('dialog-title',title);I.apply(dialog);body.scrollTop=0;
 if(modalKind==='welcome')$('begin').focus({preventScroll:true});
}
$('help').onclick=()=>openModal('help');$('shelf').onclick=()=>openModal('shelf');$('restart').onclick=()=>openModal('restart');
$('days').onclick=()=>openModal('days');$('collection-count').onclick=()=>openModal('album');
window.addEventListener('blur',()=>togglePause(true));document.addEventListener('visibilitychange',()=>{if(document.hidden)togglePause(true);});
window.addEventListener('pagehide',()=>{if(dirty)save();});
window.addEventListener('boopland:languagechange',()=>{ui();if(dialog.open)renderModal();});new ResizeObserver(resize).observe(wrap);
let scheduled=false;
function schedule(){
 if(scheduled||paused||dialog.open||document.hidden)return;
 if(!lastFrame)lastFrame=performance.now();
 scheduled=true;requestAnimationFrame(frame);
}
function frame(now){
 scheduled=false;
 const dt=Math.min(.1,Math.max(0,(now-lastFrame)/1000||0));lastFrame=now;
 if(!paused&&!dialog.open&&!state.done&&!state.failed){
  if(keys.size){
   const speed=220*dt;
   cursor.x=Math.max(0,Math.min(600,cursor.x+speed*(keys.has('ArrowRight')-keys.has('ArrowLeft'))));
   cursor.y=Math.max(0,Math.min(440,cursor.y+speed*(keys.has('ArrowDown')-keys.has('ArrowUp'))));changed=true;
  }
  if(active){
   if(gesture==='S'){pressure+=dt;changed=true;}else act(cursor,dt);
  }
  if(state.started&&!state.done){
   const step=state.step;E.advance(state,dt,base);dirty=true;
   if(step!==state.step){gesture='';guide=false;choice=0;notice='';changed=true;save();ui();}
   if(state.failed){pending=true;save();}
  }
 }
 if(pending&&!active&&!dialog.open&&!document.hidden)outcome();
 if(notice&&now>until){notice='';changed=true;}
 if(particles.length){
  particles.forEach(p=>{p.life-=dt*2;p.y+=dt*p.dy;p.x+=dt*p.dx;});particles=particles.filter(p=>p.life>0);changed=true;
 }
 if(!document.hidden&&(changed||now-lastRender>200&&state.started&&!paused&&!state.done&&!state.failed)){
  if(changed)draw();ui();lastRender=now;
 }
 if(dirty&&now-lastSave>2000)save();
 if(active||keys.size||notice||particles.length||dirty||pending||(state.started&&!state.done&&!state.failed))schedule();
 if(!scheduled)lastFrame=0;
}
Object.defineProperty(window,'RenewalApp',{value:Object.freeze({snapshot:()=>({
 state:E.pack(state),progress:E.progress(state,base),paused,tool,choice,phase:phase(),collected:book.collected.slice(),
 stamps:book.stamps.slice(),best:book.best.slice(),storageOK,renderCount,cellPoints:samples[state.id].map(p=>({...p})),base
})})});
if(state.step&&!state.done)nextChoice();
ui();resize();if(!book.seen){book.seen=true;openModal('welcome');}else if(state.failed||state.done)outcome();
schedule();
}
