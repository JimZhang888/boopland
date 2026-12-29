(()=>{'use strict';
if (typeof BooplandI18n !== "undefined") BooplandI18n.register("machineMedal", {
  "zh-CN": {"solo": "单动力轮", "clean": "零断裂"},
  "en": {"solo": "One motor", "clean": "No breaks"},
  "ja": {"solo": "動力輪1個", "clean": "破損なし"},
  "ko": {"solo": "동력 바퀴 1개", "clean": "파손 없이"},
  "fr": {"solo": "Un moteur", "clean": "Sans casse"},
  "de": {"solo": "Ein Antriebsrad", "clean": "Ohne Bruch"},
  "es": {"solo": "Un motor", "clean": "Sin roturas"},
  "pt-BR": {"solo": "Um motor", "clean": "Sem quebras"},
  "vi": {"solo": "Một bánh chủ động", "clean": "Không gãy khớp"},
  "tr": {"solo": "Tek tahrik tekeri", "clean": "Kopma yok"},
  "id": {"solo": "Satu roda penggerak", "clean": "Tanpa putus"},
  "zh-TW": {"solo": "單動力輪", "clean": "零斷裂"},
  "ru": {"solo": "Одно ведущее колесо", "clean": "Без поломок"},
  "it": {"solo": "Una ruota motrice", "clean": "Senza rotture"}
});
const E=PaperMachine,$=id=>document.getElementById(id),t=(k,v)=>BooplandI18n.t('pm.'+k,v),C=$('canvas'),ctx=C.getContext('2d'),dlg=$('dialog');
const KEY='boopland-paper-machines-v1';let storageOK=true,saveData={version:1,current:0,drafts:{},wins:{},medals:[],slots:[],intro:false};
if(!window.BooplandBook||!window.BooplandProgress)return;
const book=window.BooplandBook({pages:['drafts'],records:{wins:(a,b)=>Number.isFinite(b)&&b>=0?Math.min(a??Infinity,b):a},
 merge(next,other,before,{pages}){
  // Empty gallery positions are null even in a first-ever design.
  pages(next.slots,other.slots,Array.from({length:4},(_,i)=>before.slots?.[i]??null));
  for(let i=0;i<12;i++)if(other.medals?.[i]===true)next.medals[i]=true;
 }
});
function readBook(){
try{const raw=JSON.parse(book.getItem(KEY)||'null');if(raw&&raw.version===1){if(Number.isInteger(raw.current)&&raw.current>=0&&raw.current<E.levels.length)saveData.current=raw.current;saveData.drafts={};saveData.wins={};saveData.intro=raw.intro===true;saveData.medals=Array.from({length:12},(_,i)=>raw.medals?.[i]===true);for(let i=0;i<E.levels.length;i++){const p=E.validParts(raw.drafts?.[i]);if(p)saveData.drafts[i]=p;if(Number.isFinite(raw.wins?.[i])&&raw.wins[i]>=0)saveData.wins[i]=raw.wins[i];}for(let i=0;i<4;i++){const slot=raw.slots?.[i],p=E.validParts(slot?.parts);saveData.slots[i]=p?{name:String(slot.name||'').slice(0,32),parts:p}:null;}}}catch{storageOK=false;}
}
readBook();
// Optional engineering goals do not gate access or overwrite cost records.
function mission(i,run){
 if(!E.missions[i])return '';
 const [kind,target]=E.missions[i];
 const value=kind==='time'?target+' s':kind==='cost'?'≤ '+target+' ◆':BooplandI18n.t('machineMedal.'+kind);
 if(run){
   const met=E.medal(i,parts,run);
   if(met)saveData.medals[i]=true;
   return (met?'★ ':'☆ ')+value+' · '+run.t.toFixed(2)+' s';
 }
 return (saveData.medals[i]?'★ ':'☆ ')+value;
}
let level=window.BooplandFeed?.pick(12) ?? saveData.current,parts=E.copy(saveData.drafts[level]||[E.cab()]),selected=null,tool='select',first=null,hover=null,drag=null,undo=[],redo=[],sim=null,paused=false,mode='build',routeView=false,cam={x:280,y:325,s:1},zoom=1,W=800,H=400,last=0,acc=0,keys=new Set(),pointerDrive=new Map(),reported=false,toastUntil=0,dialogKind='',oldFocus=null;
let drawCount=0,totalFrameMs=0,maxFrameMs=0;const frameSamples=[];
const icons={beam:'<path d="m4 24 28-14 3 6L7 30Z" fill="#dec296"/><path d="m10 24 19-8"/><circle cx="8" cy="26" r="1.5"/><circle cx="31" cy="14" r="1.5"/>',motor:'<circle cx="20" cy="20" r="14" fill="#b8c7b1"/><circle cx="20" cy="20" r="9"/><path d="m22 10-7 12h6l-3 8 8-13h-7Z" fill="#64795c"/>',wheel:'<circle cx="20" cy="20" r="14" fill="#d8d5c8"/><circle cx="20" cy="20" r="9"/><path d="M20 8v24M8 20h24m-20-8 16 16m0-16L12 28"/>',ballast:'<path d="M7 11h26v21H7Z" fill="#a8b9c1"/><path d="M14 11V7h12v4M12 15v12m5-12v12m6-12v12m5-12v12"/>',spring:'<path d="m3 25 5-3 1-9 7 12 1-15 7 12 1-15 7 12 1-9 5-2"/>',rope:'<path d="M3 12q9 28 19 13T37 10" stroke="#b08b60" stroke-width="3"/><circle cx="3" cy="12" r="3"/><circle cx="37" cy="10" r="3"/>'};
function icon(type){
 if(type==='motor'||type==='wheel')return '<svg viewBox="0 0 40 40" aria-hidden="true"><image href="./'+type+'.webp" width="40" height="40"/>'+(type==='motor'?'<path d="M24 8 14 22h7l-4 10 10-15h-7Z" fill="#ffed99" stroke="#745120" stroke-width="1.6"/>':'')+'</svg>';
 return '<svg viewBox="0 0 40 40" fill="none" stroke="#53624e" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">'+icons[type]+'</svg>';}
function totalCost(){return parts.reduce((s,p)=>s+E.cost(p),0);}
function save(){saveData.current=level;saveData.drafts[level]=E.copy(parts);try{book.setItem(KEY,JSON.stringify(saveData));storageOK=true;}catch{storageOK=false;}$('saveStatus').textContent=(window.BooplandFeed?.saveNote ?? t(storageOK?'saved':'noStorage'));}
let toastTimer;
function flash(key,v){
  $('hint').textContent=t(key,v);toastUntil=performance.now()+3500;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{if(toastUntil){toastUntil=0;refresh();}},3500);
}
function snapshot(){return E.copy(parts);}
function commit(before){undo.push(before);if(undo.length>60)undo.shift();redo=[];first=null;save();refresh();}
function edit(mutator){if(mode!=='build')return;const before=snapshot();mutator();if(totalCost()>E.levels[level].budget||parts.length>65){parts=before;flash('overBudget');return false;}commit(before);return true;}
let dirty=true;
function invalidate(){dirty=true;schedule();}
function refresh(){
 invalidate();
 $('simBadge').hidden=!sim;
 $('pause').textContent=paused?'▶':'Ⅱ';
 document.title=t('title')+' · Boopland';$('levelTitle').textContent=t(E.levels[level].lab || (level===12?'sandbox':'level'+level));$('chapter').textContent=level===12?'∞ · ATELIER':(level>12?'✦ '+String.fromCharCode(level+52):String(level+1).padStart(2,'0')+' / 12')+' · '+(saveData.wins[level]!=null?'✓':'◇');$('objective').textContent=level>12?t('trial'+level):t(level===12?'freeGoal':E.levels[level].cargo?'delivery':'arrive')+' '+mission(level);
 $('budget').textContent=t('budget',{n:totalCost(),max:E.levels[level].budget});$('budget').classList.toggle('warn',totalCost()>E.levels[level].budget);const g=E.graph(parts);$('joints').textContent=t('joints',{n:g.conn.length+parts.filter(p=>E.linkTypes.includes(p.type)).length});let mass=parts.reduce((v,p)=>v+(p.type==='cab'?3.8:p.type==='ballast'?7:p.type==='beam'?p.len*.012:['motor','wheel'].includes(p.type)?p.r*.04:0),0);$('mass').textContent=t('mass',{n:mass.toFixed(1)});
 $('undo').disabled=!undo.length||mode!=='build';$('redo').disabled=!redo.length||mode!=='build';$('remove').disabled=!selected||selected===1;$('rotate').disabled=!selected||selected===1||E.linkTypes.includes(parts.find(p=>p.id===selected)?.type);$('size').disabled=!['motor','wheel'].includes(parts.find(p=>p.id===selected)?.type);$('run').disabled=totalCost()>E.levels[level].budget;
 $('selection').textContent=selected?t(parts.find(p=>p.id===selected)?.type||'select'):t('selectHint');$('editbar').hidden=mode!=='build';$('drivebar').hidden=mode==='build';$('tools').hidden=mode!=='build';$('footnote').textContent=t(mode==='build'?'buildTip':'driveTip');$('saveStatus').textContent=(window.BooplandFeed?.saveNote ?? t(storageOK?'saved':'noStorage'));
 $('select').classList.toggle('active',tool==='select');document.querySelectorAll('[data-part]').forEach(b=>{b.classList.toggle('active',b.dataset.part===tool);b.setAttribute('aria-pressed',String(b.dataset.part===tool));});
 if(!toastUntil||performance.now()>toastUntil){let hint=mode!=='build'?t(paused?'paused':'driveTip'):tool==='select'?t(parts.length===1?'firstHint':g.loose?'loose':'ready',{n:g.loose}):t(first?'secondHint':E.linkTypes.includes(tool)||tool==='beam'?'twoHint':'placeHint');if(mode==='build'&&tool!=='select'&&!first){
   const cost=tool==='beam'?'2–5':E.cost({type:tool});
   hint=cost+' ◆ · '+t(tool+'Help');
 }
 if(mode==='build'&&tool==='select'&&level>12&&!E.instrument(parts,E.levels[level].lab))hint=t('assembly'+level);
 if($('hint').textContent!==hint)$('hint').textContent=hint;}
}
function setTool(v){tool=v;first=null;selected=null;toastUntil=0;refresh();}
function makePalette(){const p=$('palette');p.replaceChildren();E.kinds.forEach(k=>{const b=document.createElement('button');b.dataset.part=k;b.innerHTML=icon(k)+'<span></span>';b.lastElementChild.textContent=t(k);b.title=t(k+'Help');b.setAttribute('aria-label',t(k)+'. '+t(k+'Help'));b.onclick=()=>setTool(k);p.append(b);});}
function fit(){
 const box=$('stage').getBoundingClientRect();
 W=box.width;H=box.height;
 const dpr=Math.min(devicePixelRatio||1,2);
 const width=Math.round(W*dpr),height=Math.round(H*dpr);
 if(C.width!==width)C.width=width;
 if(C.height!==height)C.height=height;
 ctx.setTransform(dpr,0,0,dpr,0,0);
 if(routeView)cam={x:(E.levels[level].goal+200)/2,y:350,s:Math.min(W/(E.levels[level].goal+400),H/430)};
 else if(mode==='build'){cam.s=Math.min(W/540,H/290)*zoom;cam.x=260;cam.y=350;}
 else{cam.s=Math.min(W/650,H/420)*zoom;cam.y=350;}
 // Resizing clears the canvas. Paint inside the observer before this frame
 // is presented, including while the simulation is paused.
 render();
}
function screenToWorld(x,y){const r=C.getBoundingClientRect();return{x:(x-r.left-W/2)/cam.s+cam.x,y:(y-r.top-H/2)/cam.s+cam.y};}
function worldToScreen(p){return{x:(p.x-cam.x)*cam.s+W/2,y:(p.y-cam.y)*cam.s+H/2};}
function snap(v,exclude){const a=E.anchors(parts).filter(s=>s.id!==exclude);let best=null,d=Math.max(15,18/cam.s);for(const s of a){const n=E.dist(s,v);if(n<d){d=n;best=s;}}return best?{...best,snapped:true}:{x:Math.round(v.x/20)*20,y:Math.round((v.y-4)/20)*20+4,snapped:false};}
function bodyHit(p){for(const b of [...parts].reverse()){if(E.linkTypes.includes(b.type))continue;const dx=p.x-b.x,dy=p.y-b.y,c=Math.cos(b.a||0),s=Math.sin(b.a||0),x=dx*c+dy*s,y=-dx*s+dy*c,pad=8/cam.s;if(['motor','wheel'].includes(b.type)){if(Math.hypot(x,y)<b.r+pad)return b;}else if(Math.abs(x)<(b.type==='beam'?b.len/2:b.type==='cab'?60:17)+pad&&Math.abs(y)<(b.type==='beam'?7:18)+pad)return b;}
 for(const b of parts.filter(p=>E.linkTypes.includes(p.type))){const ends=linkEnds(b);if(ends&&lineDistance(p,...ends)<12/cam.s)return b;}return null;}
function lineDistance(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,n=E.clamp(((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1);return Math.hypot(p.x-a.x-dx*n,p.y-a.y-dy*n);}
function linkEnds(p){const a=parts.find(b=>b.id===p.aid),b=parts.find(b=>b.id===p.bid);if(!a||!b)return null;return[{x:a.x+p.pa.x,y:a.y+p.pa.y},{x:b.x+p.pb.x,y:b.y+p.pb.y}];}
function place(v){const pos=snap(v);if(pos.x<20||pos.x>520||pos.y<140||pos.y>444)return;
 if(tool==='beam'||E.linkTypes.includes(tool)){
 if(E.linkTypes.includes(tool)&&!pos.snapped){flash('needSocket');return;}
 if(!first){first=pos;refresh();return;}
 const start=first;if(E.dist(start,pos)<20)return;if(E.linkTypes.includes(tool)&&start.id===pos.id){flash('needSocket');return;}
 const id=Math.max(...parts.map(p=>p.id))+1;
 if(tool==='beam'){const len=E.dist(start,pos);if(len>300)return;edit(()=>parts.push({id,type:tool,x:(start.x+pos.x)/2,y:(start.y+pos.y)/2,len,a:Math.atan2(pos.y-start.y,pos.x-start.x)}));}
 else{const a=parts.find(p=>p.id===start.id),b=parts.find(p=>p.id===pos.id);edit(()=>parts.push({id,type:tool,aid:a.id,bid:b.id,pa:{x:start.x-a.x,y:start.y-a.y},pb:{x:pos.x-b.x,y:pos.y-b.y}}));}
 }else{const id=Math.max(...parts.map(p=>p.id))+1;if(parts.some(p=>p.type===tool&&E.dist(p,pos)<10))return;edit(()=>parts.push({id,type:tool,x:pos.x,y:pos.y,a:0,...(['motor','wheel'].includes(tool)?{r:32}:{})}));}
}
C.addEventListener('pointerdown',e=>{if(dlg.open||!e.isPrimary)return;invalidate();C.focus({preventScroll:true});C.setPointerCapture(e.pointerId);const p=screenToWorld(e.clientX,e.clientY);hover=snap(p);if(mode!=='build'||routeView){drag={kind:'pan',start:{x:e.clientX,y:e.clientY},cam:{...cam}};return;}if(tool!=='select'){place(p);return;}const hit=bodyHit(p);selected=hit?.id||null;if(hit&&hit.id!==1&&!E.linkTypes.includes(hit.type))drag={kind:'part',part:hit,before:snapshot(),start:p,old:{x:hit.x,y:hit.y},moved:false};else if(!hit)drag={kind:'pan',start:{x:e.clientX,y:e.clientY},cam:{...cam}};refresh();});
C.addEventListener('pointermove',e=>{if(!e.isPrimary||(!drag&&tool==='select'))return;invalidate();const p=screenToWorld(e.clientX,e.clientY);hover=snap(p,drag?.part?.id);if(!drag)return;if(drag.kind==='pan'){cam.x=drag.cam.x-(e.clientX-drag.start.x)/cam.s;cam.y=drag.cam.y-(e.clientY-drag.start.y)/cam.s;return;}const b=drag.part;let x=drag.old.x+p.x-drag.start.x,y=drag.old.y+p.y-drag.start.y;const moved={...b,x,y};let best=null,d=Math.max(15,16/cam.s);for(const s of E.sockets(moved)){const n=snap(s,b.id);if(n.snapped&&E.dist(n,s)<d){d=E.dist(n,s);best={x:n.x-s.x,y:n.y-s.y};}}if(best){x+=best.x;y+=best.y;}else{x=Math.round(x/20)*20;y=Math.round((y-4)/20)*20+4;}b.x=E.clamp(x,20,520);b.y=E.clamp(y,140,444);drag.moved=true;});
function release(){if(drag?.kind==='part'&&drag.moved){commit(drag.before);}drag=null;}
function cancelDrag(){
 if(drag?.kind==='part'&&drag.moved)parts=drag.before;
 if(drag?.kind==='pan')cam=drag.cam;
 drag=null;hover=null;invalidate();
}
C.addEventListener('pointerup',e=>{if(e.isPrimary)release();});
C.addEventListener('pointercancel',e=>{if(e.isPrimary)cancelDrag();});
C.addEventListener('lostpointercapture',e=>{if(e.isPrimary&&drag)cancelDrag();});
C.addEventListener('pointerleave',()=>{if(!drag&&hover){hover=null;invalidate();}});
function remove(){if(!selected||selected===1){flash('protected');return;}edit(()=>{parts=parts.filter(p=>p.id!==selected&&p.aid!==selected&&p.bid!==selected);selected=null;});}
function rotate(){const p=parts.find(p=>p.id===selected);if(!p||p.id===1||E.linkTypes.includes(p.type))return;edit(()=>{const d=Math.PI/12;p.a=(p.a||0)+d;for(const link of parts.filter(v=>E.linkTypes.includes(v.type))){const point=link.aid===p.id?link.pa:link.bid===p.id?link.pb:null;if(point){const x=point.x,y=point.y;point.x=x*Math.cos(d)-y*Math.sin(d);point.y=x*Math.sin(d)+y*Math.cos(d);}}});}
$('select').onclick=()=>setTool('select');$('remove').onclick=remove;$('rotate').onclick=rotate;$('size').onclick=()=>{const p=parts.find(p=>p.id===selected);if(p&&['motor','wheel'].includes(p.type))edit(()=>p.r=p.r===24?32:p.r===32?40:24);};
$('undo').onclick=()=>{if(!undo.length)return;redo.push(snapshot());parts=undo.pop();selected=null;first=null;save();refresh();};$('redo').onclick=()=>{if(!redo.length)return;undo.push(snapshot());parts=redo.pop();selected=null;first=null;save();refresh();};
function start(){if(mode!=='build'||totalCost()>E.levels[level].budget)return;
 if(level>12&&!E.instrument(parts,E.levels[level].lab)){flash('assembly'+level);return;}
 toastUntil=0;save();sim=new E.Simulation(parts,level);mode='run';paused=false;reported=false;acc=0;last=performance.now();first=null;drag=null;keys.clear();pointerDrive.clear();document.querySelectorAll('.pedals .held').forEach(b=>b.classList.remove('held'));routeView=false;zoom=1;refresh();fit();if(!parts.some(p=>p.type==='motor'))flash('noMotor');}
function rebuild(){sim=null;mode='build';paused=false;reported=false;keys.clear();pointerDrive.clear();document.querySelectorAll('.pedals .held').forEach(b=>b.classList.remove('held'));routeView=false;zoom=1;selected=null;closeDialog();refresh();fit();}
function pause(force){if(mode==='build')return;paused=force??!paused;keys.clear();pointerDrive.clear();document.querySelectorAll('.pedals .held').forEach(b=>b.classList.remove('held'));acc=0;last=performance.now();refresh();}
$('run').onclick=start;$('rebuild').onclick=rebuild;$('pause').onclick=()=>pause();
function bindPedal(id,value){
  const b=$(id);
  const down=source=>{pointerDrive.set(source,value);b.classList.add('held');};
  const up=source=>{
    pointerDrive.delete(source);
    b.classList.toggle('held',[...pointerDrive.values()].includes(value));
  };
  b.addEventListener('pointerdown',e=>{
    if(mode!=='run'||paused)return;
    e.preventDefault();b.setPointerCapture(e.pointerId);down(e.pointerId);
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture']){
    b.addEventListener(type,e=>up(e.pointerId));
  }
  b.addEventListener('keydown',e=>{
    if(mode!=='run'||paused||e.ctrlKey||e.altKey||e.metaKey||!['Enter','Space'].includes(e.code))return;
    e.preventDefault();
    if(!e.repeat)down(e.code);
  });
  b.addEventListener('keyup',e=>{if(['Enter','Space'].includes(e.code))up(e.code);});
  b.addEventListener('blur',()=>{for(const key of ['Enter','Space'])up(key);});
}
bindPedal('left',-1);bindPedal('right',1);bindPedal('brake',0);
window.addEventListener('keydown',e=>{if(dlg.open||e.altKey||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const k=e.key.toLowerCase();
 if((k==='enter'||k===' ')&&e.target.closest?.('button,a'))return;
  if(e.ctrlKey||e.metaKey){
    if(mode==='build'&&(k==='z'||k==='y')){
      e.preventDefault();
      if(!e.repeat)$(k==='y'||e.shiftKey?'redo':'undo').click();
    }
    return;
  }
 if(['arrowleft','arrowright','arrowup','arrowdown',' ','delete','backspace'].includes(k))e.preventDefault();keys.add(k);if(e.repeat)return;if(k==='p')pause();if(k==='escape'){if(mode==='build'){first=null;tool='select';refresh();}else pause();}if(mode==='build'){if(k==='r')rotate();if(k==='delete'||k==='backspace')remove();if(k==='enter')start();}});window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>{cancelDrag();keys.clear();pointerDrive.clear();if(mode==='run')pause(true);});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='run')pause(true);last=performance.now();acc=0;});window.addEventListener('pagehide',save);
document.addEventListener('freeze',()=>{if(mode==='run')pause(true);});document.addEventListener('resume',()=>{if(mode==='run')pause(true);last=performance.now();acc=0;});
function showDialog(title,kind){if(mode==='run')pause(true);oldFocus=document.activeElement;dialogKind=kind;$('dialogTitle').textContent=title;$('dialogContent').className='';$('dialogContent').replaceChildren();if(!dlg.open)dlg.showModal();if(kind==='help')dlg.scrollTop=0;return $('dialogContent');}
function closeDialog(){if(dlg.open)dlg.close();dialogKind='';oldFocus?.focus?.({preventScroll:true});}
$('closeDialog').onclick=closeDialog;dlg.addEventListener('cancel',e=>{e.preventDefault();closeDialog();});
function para(parent,text,cls){const p=document.createElement('p');p.textContent=text;if(cls)p.className=cls;parent.append(p);return p;}
function button(parent,label,fn,cls){const b=document.createElement('button');b.textContent=label;if(cls)b.className=cls;b.onclick=fn;parent.append(b);return b;}
function switchLevel(n){if(storageOK)readBook();level=n;parts=E.copy(saveData.drafts[n]||E.example(n===2||n===7||n===11?'carrier':'rover'));undo=[];redo=[];tool='select';rebuild();save();flash(n>12?'assembly'+n:n===12?'freeGoal':'tip'+n);}
function levels(){if(storageOK)readBook();const c=showDialog(t('challenges'),'levels'),g=document.createElement('div');g.className='cards';c.append(g);for(let i=0;i<E.levels.length;i++){const b=button(g,'',()=>switchLevel(i));const title=document.createElement('b'),small=document.createElement('small');title.textContent=(i===12?'∞':i>12?'✦ '+String.fromCharCode(i+52):String(i+1).padStart(2,'0'))+' '+t(E.levels[i].lab || (i===12?'sandbox':'level'+i));small.textContent=i===12?t('freeGoal'):(saveData.wins[i]!=null?'✓ ':'')+t('budget',{n:saveData.wins[i]??'—',max:E.levels[i].budget});if(i<12)small.textContent+=' · '+mission(i);
 if(i>12){b.dataset.lab=E.levels[i].lab;small.textContent+=' · '+t('trial'+i);}b.append(title,small);if(i===level)b.classList.add('active');}}
$('levels').onclick=levels;
function library(){if(storageOK)readBook();const c=showDialog(t('library'),'library');para(c,t('libraryNote'),'note');for(let i=0;i<4;i++){const row=document.createElement('div');row.className='slot';const wrap=document.createElement('div'),input=document.createElement('input');input.maxLength=32;input.value=saveData.slots[i]?.name||'';input.placeholder=t('empty')+' '+(i+1);input.setAttribute('aria-label',t('designName')+' '+(i+1));wrap.append(input);const s=document.createElement('small');s.textContent=saveData.slots[i]?t('budget',{n:saveData.slots[i].parts.reduce((v,p)=>v+E.cost(p),0),max:'∞'}):t('empty');wrap.append(s);row.append(wrap);button(row,t('save'),()=>{if(storageOK)readBook();saveData.slots[i]={name:input.value.trim()||t('title')+' '+(i+1),parts:snapshot()};save();library();});const load=button(row,t('load'),()=>{if(storageOK)readBook();const data=saveData.slots[i];if(data){const before=snapshot();parts=E.copy(data.parts);commit(before);rebuild();}});load.disabled=!saveData.slots[i];c.append(row);}}
$('library').onclick=library;
function examples(){const c=showDialog(t('examples'),'examples');para(c,t('blueprintNote'),'note');const g=document.createElement('div');g.className='cards';c.append(g);for(const k of ['rover','carrier','long','blank']){const b=button(g,t(k),()=>{const p=k==='blank'?[E.cab()]:E.example(k);if(p.reduce((v,p)=>v+E.cost(p),0)>E.levels[level].budget){closeDialog();flash('overBudget');return;}edit(()=>{parts=p;selected=null;});closeDialog();});b.insertAdjacentHTML('afterbegin',icon(k==='carrier'?'beam':'motor'));}}
$('examples').onclick=examples;
function help(){const c=showDialog(t('help'),'help'),list=document.createElement('ol');list.className='help-steps';for(let i=0;i<5;i++){const li=document.createElement('li');li.textContent=t('help'+i);list.append(li);}c.append(list);const grid=document.createElement('div');grid.className='part-help';for(const k of E.kinds)para(grid,t(k+'Help'));c.append(grid);}
$('help').onclick=help;
$('route').onclick=()=>{routeView=!routeView;fit();flash(level>12?'trial'+level:level===12?'freeGoal':'tip'+level);};$('zoomIn').onclick=()=>{routeView=false;zoom=Math.min(2.4,zoom*1.25);fit();};$('zoomOut').onclick=()=>{routeView=false;zoom=Math.max(.6,zoom/1.25);fit();};$('homeView').onclick=()=>{routeView=false;zoom=1;fit();};
// A brake released after the finish can synthesize a click over "Next".
let resultPress=false;
dlg.addEventListener('pointerdown',()=>{resultPress=true;},true);
dlg.addEventListener('click',e=>{
 if(dialogKind==='result' && e.detail>0 && !resultPress){
   e.preventDefault();
   e.stopImmediatePropagation();
 }
},true);
function result(){resultPress=false;reported=true;const win=sim.status==='win',medal=win?mission(level,sim):'';if(win){saveData.wins[level]=Math.min(saveData.wins[level]??Infinity,totalCost());save();}const c=showDialog(t(win?'win':'retry'),'result');c.className='result';c.insertAdjacentHTML('beforeend','<svg class="success-art" viewBox="0 0 180 110" fill="none" stroke="#5b7152" stroke-width="2"><path d="M20 92h140M65 86V24l48 13-48 13"/><path d="m65 24 48 13-48 13Z" fill="'+(win?'#c8d9bb':'#e4c89a')+'"/><path d="m36 58 8 5-7 8m97-21 8 4-6 8M85 75l6-8 7 8M40 93l6-13 5 12m77 1-5-10 8 3"/><circle cx="65" cy="90" r="4" fill="#e4c89a"/></svg>');para(c,t(win?'winText':sim.status,{n:totalCost()}));if(medal)para(c,medal);if(win&&level===11)para(c,t('allDone'));const row=document.createElement('div');row.className='actions';c.append(row);button(row,t('rebuild'),rebuild);if(win&&level<E.levels.length-1&&level!==12)button(row,t('next'),()=>switchLevel(level+1),'primary');else button(row,t('retry'),rebuild,'primary');refresh();}
// Pencil-and-paper renderer. Art uses local geometry, never network resources.
function line(points,color='#60715a',width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.stroke();}
function circle(x,y,r,fill,stroke='#58634f',width=1.5){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}}
function rect(x,y,w,h,fill,stroke='#69735d',r=3){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke();}
function text(s,x,y,size=12,color='#63715c'){ctx.font=size+'px "Segoe UI","Microsoft YaHei",sans-serif';ctx.fillStyle=color;ctx.fillText(s,x,y);}
function wood(x,y,w,h,fill='#dfc49a'){
 rect(x,y,w,h,fill);
 line([[x+5,y+4],[x+w*.35,y+5],[x+w*.7,y+4]],'#a98c6555');
 line([[x+w*.2,y+h-4],[x+w*.58,y+h-5],[x+w-5,y+h-4]],'#a98c6577');
 for(let i=10;i<w-6;i+=31){
  line([[x+i,y+h-1],[x+i+5,y+h-5]],'#a98c6577',.85);
  line([[x+i,y+h*.4],[x+i+5,y+h*.34],[x+i+9,y+h*.4]],'#7d64485a',.7);
 }
}
const prints={};
for(const name of ['wheel','motor','chassis']){
 const img=new Image();img.onload=invalidate;img.src='./'+name+'.webp';prints[name]=img;
}
function partArt(p,x=p.x,y=p.y,a=p.a||0){ctx.save();ctx.translate(x,y);ctx.rotate(a);
 if(p.type==='cab' && prints.chassis.naturalWidth){
  // The end brackets join the plank to both rows of sockets.
  for(const x of [-60,60]){
   rect(x-3,-20,6,40,'#b57949','#6e4d30',2);
   line([[x-1,-17],[x-1,17]],'#ffdea2',1);
  }
  ctx.drawImage(prints.chassis,-60,-34,120,53);
  rect(12,-6,16,14,'#fff0c2','#966735',2);
  text(String(level+1).padStart(2,'0'),15,4,9,'#724326');
 }else if(p.type==='cab'){
  // Low wooden chassis. Keep the full outline within the six real sockets.
  ctx.lineJoin='round';ctx.lineCap='round';
  wood(-60,-18,120,36,'#bbca89');
  rect(-60,6,120,11,'#d8a564','#775335',3);
  line([[-56,9],[-21,10],[15,9],[56,9]],'#ffe4a5',1.6);
  line([[-45,14],[-19,13],[3,14]],'#ab7044');
  rect(-36,-16,43,21,'#eab16b','#825737',2);
  rect(-32,-13,17,13,'#82a59b','#63513e',2);
  rect(-11,-13,10,13,'#c9e3cf','#63513e',2);
  line([[-28,-9],[-25,-11],[-21,-11]],'#e4f0d6',1.5);
  rect(-39,-19,46,6,'#ce6942','#80452e',3);
  line([[-35,-17],[-16,-17.5],[-7,-17]],'#f9bd81',1.3);
  rect(38,-16,19,21,'#739d8c','#586446',4);
  for(const x of [42,46,50])line([[x,-12],[x,-4]],'#465f55',1.5);
  for(const x of [-48,28,56]){
   circle(x,0,3.8,'#e7ad51','#865932',1.3);
   circle(x-1,-1,1.4,'#ffedb5',null);
  }
  for(const x of [-23,21])circle(x,12,2,'#81603b',null);
  rect(11,-13,13,12,'#fff1c6','#9e804d',2);
  text(String(level+1).padStart(2,'0'),13,-4,8,'#73482e');
 }
 else if(p.type==='beam'){wood(-p.len/2-5,-7,p.len+10,14);for(const xx of [-p.len/2,0,p.len/2])circle(xx,0,2,'#6b7560',null);}
 else if(['motor','wheel'].includes(p.type)){
  const img=prints[p.type];
  if(img.naturalWidth)ctx.drawImage(img,-p.r,-p.r,p.r*2,p.r*2);
  else circle(0,0,p.r,p.type==='motor'?'#719875':'#e4bd76','#55614e',2);
  if(p.type==='motor'){
   circle(0,0,10,'#fce4a1','#886434',1.4);
   line([[2,-7],[-4,1],[3,0],[-2,7]],'#76522f',2.5);
  }
 }
 else if(p.type==='ballast'){rect(-17,-17,34,34,'#a7bac0');for(let i=-10;i<=10;i+=5)line([[i,-12],[i,12]],'#667e85');line([[-6,-17],[-6,-23],[6,-23],[6,-17]],'#60747b',2);}
 ctx.restore();}
function ropeArt(a,b,type,slack=false){const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);ctx.save();ctx.translate(a.x,a.y);ctx.rotate(angle);if(type==='spring'){const pts=[[0,0],[8,0]];for(let x=12,i=0;x<len-9;x+=7,i++)pts.push([x,i%2?6:-6]);pts.push([len-7,0],[len,0]);line(pts,'#8c9fa3',2.5);line([[0,0],[len,0]],'#53646b33',1);}else{ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(len/2,slack?20:5,len,0);ctx.strokeStyle='#b18b5d';ctx.lineWidth=3;ctx.stroke();ctx.setLineDash([2,5]);ctx.strokeStyle='#e4d3ac';ctx.lineWidth=1;ctx.stroke();ctx.setLineDash([]);}ctx.restore();circle(a.x,a.y,3,'#f8f5e7');circle(b.x,b.y,3,'#f8f5e7');}
function parcel(b,postal=false){ctx.save();ctx.translate(b.position.x,b.position.y);ctx.rotate(b.angle);const h=postal?16:19;rect(-h,-h,h*2,h*2,postal?'#e1be9b':'#d9c8a3');if(postal){rect(-3,-h,6,h*2,'#f4e7c4','#b6a57f',0);rect(-h+6,-5,11,10,'#faf4e3','#ab9e80',0);line([[7,-9],[12,-9],[12,-4],[7,-4],[7,-9]],'#7b8f7c',1);line([[-9,15],[6,15]],'#8b785a');}else{line([[-14,-14],[14,14]],'#a48c65',3);line([[14,-14],[-14,14]],'#a48c65',3);}ctx.restore();}
function terrain(){
 let prev=null;
 for(const v of E.levels[level].points){
  if(v&&prev){
   const [x1,y1]=prev,[x2,y2]=v;
   ctx.save();
   ctx.translate(x1,y1);
   ctx.transform(1,(y2-y1)/(x2-x1),0,1,0,0);
   const len=x2-x1,depth=1200;
   ctx.beginPath();ctx.rect(0,0,len+.6,depth);ctx.clip();
   ctx.fillStyle='#efe1bf';ctx.fillRect(0,0,len+1,depth);
   ctx.fillStyle='#d7bd90';ctx.fillRect(0,0,len+1,35);
   ctx.fillStyle='#b8c687';ctx.fillRect(0,0,len+1,15);
   line([[0,1],[len,1]],'#615e40',3);
   line([[0,5],[len,5]],'#ecedbd',2);
   for(let x=0;x<len;x+=36){
    const dy=4*Math.sin((x+x1)*1.34);
    line([[x,13],[x+17,15+dy],[x+36,13]],'#809258',4);
    line([[x,33],[x+21,34-dy],[x+36,33]],'#c09d6c',2);
    line([[x+8,21],[x+5,25],[x+17,25]],'#947343',1);
    for(let y=48;y<Math.min(depth,cam.y+H/cam.s/2-y1+130);y+=59){
     const sx=x+13+Math.sin(x*3+y)*10,sy=y+14*Math.sin(y+x);
     line([[sx,sy],[sx+6,sy-4],[sx+10,sy-3]],'#b58e584e',1.6);
     line([[sx+3,sy+7],[sx+16,sy+6]],'#fff2d09c',2);
    }
   }
   ctx.restore();
  }
  prev=v;
 }
 if(E.levels[level].roof){const[x1,x2,y]=E.levels[level].roof;wood(x1,y-80,x2-x1,80,'#dfd7bd');for(let x=x1+8;x<x2-10;x+=40){rect(x,y-75,29,60,'#ccd3bd');line([[x+4,y-64],[x+24,y-64]],'#9da98c');}}
 if(E.levels[level].bridge){const[x,y,w]=E.levels[level].bridge,b=sim?.terrain.find(b=>b.label==='bridge');ctx.save();ctx.translate(b?b.position.x:x,b?b.position.y:y);ctx.rotate(b?b.angle:0);wood(-w/2,-9,w,18,'#dfcda6');for(let i=-w/2+10;i<w/2;i+=10)line([[i,-8],[i,i%50===0?2:-3]],'#8d876a');ctx.restore();ctx.beginPath();ctx.moveTo(x-22,490);ctx.lineTo(x,455);ctx.lineTo(x+22,490);ctx.closePath();ctx.fillStyle='#b7c5ac';ctx.fill();ctx.stroke();circle(x,y,5,'#66775b');}
 if(sim)sim.blocks.forEach(b=>parcel(b));else for(const [x,y]of E.levels[level].blocks||[])parcel({position:{x,y},angle:0});
 const {bay,gates,plate}=E.levels[level];
 if(bay||plate){
  const [a,b]=bay||plate;
  const good=sim?.sensor?.ready;
  rect(a,463,b-a,9,good?'#528651':'#bae09b','#537744');
  ctx.fillStyle='#a6d87742';ctx.fillRect(a,340,b-a,123);
  ctx.setLineDash([6,5]);
  for(const x of [a,b])line([[x,462],[x,340]],'#537744',3);
  ctx.setLineDash([]);
  text(good?'✓':plate?'Ⅱ  0.6 s':'◎',(a+b)/2-(good||bay?12:35),320,25,'#406e45');
 }
 if(gates)gates.forEach(([x,y,h],i)=>{
  const good=sim?.sensor?.passed>i;
  line([[x,y+h],[x,445]],'#8e8262',4);
  rect(x-20,y-h,40,h*2,good?'#68a35699':'#bbdf9f77','#427449',7);
  for(const v of [y-h,y+h])line([[x-24,v],[x+24,v]],'#447047',5);
  text(good?'✓':String(i+1),x-7,y-h-14,22,'#3d6840');
 });
 const goal=E.levels[level].goal,gy=level===3?365:470;
 ctx.fillStyle='#c6d5b677';ctx.fillRect(goal,gy-5,240,6);for(let x=goal;x<goal+240;x+=20)rect(x,gy-1,10,5,'#91a27b','#91a27b',0);
 line([[goal+8,gy],[goal+8,gy-150]],'#6c785f',3);ctx.beginPath();ctx.moveTo(goal+8,gy-150);ctx.lineTo(goal+75,gy-134);ctx.lineTo(goal+8,gy-112);ctx.closePath();ctx.fillStyle='#bdd0ac';ctx.fill();ctx.strokeStyle='#6c785f';ctx.stroke();text('✓',goal+21,gy-126,24);
 // A folded-paper dispatch shed marks the end of each real course.
 const x=goal+145;rect(x,gy-88,78,86,'#e9e3cd');ctx.beginPath();ctx.moveTo(x-10,gy-88);ctx.lineTo(x+39,gy-127);ctx.lineTo(x+88,gy-88);ctx.closePath();ctx.fillStyle='#afc0ad';ctx.fill();ctx.stroke();rect(x+27,gy-47,25,45,'#b8c8bd');rect(x+9,gy-73,18,18,'#d5e1dc');line([[x+18,gy-73],[x+18,gy-55]],'#87957d');line([[x+9,gy-64],[x+27,gy-64]],'#87957d');
}
const windmill = typeof Image === "function" ? new Image() : null;
  if (windmill) { windmill.onload=invalidate;windmill.src = "./windmill.webp"; }
  function background(){ctx.fillStyle='#fffdf5';ctx.fillRect(0,0,W,H);
  if(windmill?.naturalWidth){
    // Keep the mill in proportion and above the road even on tall phones.
    const road=H/2+(470-cam.y)*cam.s;
    const h=Math.max(W*windmill.height/windmill.width*.72,road/.91,H*.65);
    const w=Math.max(W,h*windmill.width/windmill.height);
    const top=Math.min(0,road-.91*h);
    ctx.save();
    ctx.globalAlpha=.82;
    ctx.drawImage(windmill,(W-w)*.86,top,w,h);
    if(top+h<H)ctx.drawImage(windmill,0,windmill.height-6,windmill.width,6,(W-w)*.86,top+h-1,w,H-top-h+1);
    ctx.restore();
  }
  ctx.save();ctx.translate(W/2,H/2);ctx.scale(cam.s,cam.s);ctx.translate(-cam.x,-cam.y);ctx.lineWidth=1;
 for(let x=Math.floor((cam.x-W/cam.s/2)/20)*20;x<cam.x+W/cam.s/2;x+=20){for(let y=100;y<700;y+=20){ctx.fillStyle='#abb69d35';ctx.fillRect(x,y,1,1);}}
 terrain();if(mode==='build'&&!routeView){ctx.setLineDash([5,6]);ctx.strokeStyle='#a6b498';ctx.lineWidth=1;ctx.strokeRect(20,140,500,304);ctx.setLineDash([]);text('01 / 02 / 03',35,161,10,'#9aa78d');line([[35,176],[115,176]],'#b6bfaa');for(let x=40;x<=500;x+=20)line([[x,443],[x,443+(x%100===0?9:4)]],'#b2bba3');}
 ctx.restore();}
function render(){ctx.clearRect(0,0,W,H);background();ctx.save();ctx.translate(W/2,H/2);ctx.scale(cam.s,cam.s);ctx.translate(-cam.x,-cam.y);
 if(sim){for(const p of parts.filter(p=>!E.linkTypes.includes(p.type)&&!['motor','wheel'].includes(p.type))){const b=sim.bodies.get(p.id);partArt(p,b.position.x,b.position.y,b.angle);}for(const p of parts.filter(p=>['motor','wheel'].includes(p.type))){const b=sim.bodies.get(p.id);partArt(p,b.position.x,b.position.y,b.angle);}for(const j of sim.links)ropeArt(Matter.Constraint.pointAWorld(j),Matter.Constraint.pointBWorld(j),j.kind,j.kind==='rope'&&Matter.Constraint.currentLength(j)<j.rest-4);for(const j of sim.joints){const p=Matter.Constraint.pointAWorld(j);if(!j.broken)circle(p.x,p.y,3,'#eeddb5');else{line([[p.x-5,p.y-5],[p.x+5,p.y+5]],'#b3725d',2);line([[p.x+5,p.y-5],[p.x-5,p.y+5]],'#b3725d',2);}}if(sim.cargo)parcel(sim.cargo,true);
 }else{
 for(const p of parts.filter(p=>!E.linkTypes.includes(p.type)&&!['motor','wheel'].includes(p.type)))partArt(p);for(const p of parts.filter(p=>['motor','wheel'].includes(p.type)))partArt(p);for(const p of parts.filter(p=>E.linkTypes.includes(p.type))){const ends=linkEnds(p);if(ends)ropeArt(...ends,p.type);}
 if(E.levels[level].cargo)parcel({position:{x:220,y:339},angle:0},true);
 if(!routeView){const g=E.graph(parts);for(const p of parts.filter(p=>!E.linkTypes.includes(p.type))){if(p.id===selected){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a||0);ctx.setLineDash([5,3]);ctx.strokeStyle='#587651';ctx.lineWidth=2/cam.s;const w=p.type==='beam'?p.len+20:p.type==='cab'?135:['motor','wheel'].includes(p.type)?p.r*2+14:45,h=p.type==='beam'?28:p.type==='cab'?50:['motor','wheel'].includes(p.type)?p.r*2+14:45;ctx.strokeRect(-w/2,-h/2,w,h);ctx.restore();}for(const s of E.sockets(p)){circle(s.x,s.y,Math.max(4,4/cam.s),g.seen.has(p.id)?'#fffbea':'#f6b366','#416859',2/cam.s);}}
 if(['motor','wheel'].includes(tool)){
   for(const s of E.sockets(parts.find(p=>p.type==='cab')).slice(0,2)){
     if(parts.some(p=>['motor','wheel'].includes(p.type)&&E.dist(s,p)<10))continue;
     ctx.save();ctx.setLineDash([5,5]);circle(s.x,s.y,32,null,'#698a66',2/cam.s);ctx.restore();
   }
 }
 if(hover&&tool!=='select'){circle(hover.x,hover.y,Math.max(8,8/cam.s),null,hover.snapped?'#527651':'#b39766',2/cam.s);if(first){
 const length=E.dist(first,hover);
 const cost=E.cost({type:tool,len:length});
 const ok=length>=20&&(tool==='beam'?length<=300:hover.snapped&&first.id!==hover.id)&&totalCost()+cost<=E.levels[level].budget;
 const color=ok?'#416448':'#a54631';
 line([[first.x,first.y],[hover.x,hover.y]],color,3/cam.s);
 if(length>=20)text((ok?'✓ ':'× ')+Math.round(length)+' · '+cost+' ◆',(first.x+hover.x)/2-26/cam.s,(first.y+hover.y)/2-12/cam.s,13/cam.s,color);
 circle(first.x,first.y,6,'#9ab587');}else if(['motor','wheel'].includes(tool)){ctx.globalAlpha=.35;partArt({type:tool,x:hover.x,y:hover.y,r:32,a:0});ctx.globalAlpha=1;}}
 // Centre-of-mass cross, calculated from actual material mass.
 let m=0,mx=0,my=0;for(const p of parts.filter(p=>!E.linkTypes.includes(p.type))){const w=p.type==='cab'?3.8:p.type==='ballast'?7:p.type==='beam'?p.len*.012:p.r*.04;m+=w;mx+=p.x*w;my+=p.y*w;}mx/=m;my/=m;circle(mx,my,7,null,'#ad8061',1);line([[mx-10,my],[mx+10,my]],'#ad8061');line([[mx,my-10],[mx,my+10]],'#ad8061');
 }}
 if(level>12){
  const target=sim?sim.bodies.get(sim.sensor.id)?.position:E.instrument(parts,E.levels[level].lab);
  if(target)circle(target.x,target.y,6/cam.s,sim?.sensor.ready?'#abd98c':'#ffdf7e','#3d5932',2/cam.s);
 }
 ctx.restore();
 if(paused&&sim){ctx.fillStyle='#f7f3e58a';ctx.fillRect(0,0,W,H);ctx.textAlign='center';text(t('paused'),W/2,H/2,Math.min(18,W/22),'#53634b');ctx.textAlign='start';}
}
let scheduled = false;
function schedule() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(frame);
}
function frame(now){
  scheduled = false;
  const rawElapsed=last?now-last:0;if(rawElapsed>250&&sim&&mode==='run'&&!paused&&sim.status==='run')pause(true);const elapsed=Math.min(rawElapsed,66.667);last=now;drawCount++;totalFrameMs+=elapsed;maxFrameMs=Math.max(maxFrameMs,elapsed);if(frameSamples.length<20000)frameSamples.push(elapsed);
 if(sim&&!paused&&sim.status==='run'&&!document.hidden){let d=(keys.has('arrowright')||keys.has('d')?1:0)-(keys.has('arrowleft')||keys.has('a')?1:0);for(const v of pointerDrive.values())d+=v;sim.drive=E.clamp(d,-1,1);sim.brake=keys.has(' ')||[...pointerDrive.values()].includes(0);sim.power=Number($('power').value)/100;acc+=elapsed;while(acc>=1000/120&&sim.status==='run'){sim.step();acc-=1000/120;}if(!routeView){cam.x+=(E.clamp(sim.cab.position.x+100,280,E.levels[level].goal+140)-cam.x)*.12;cam.y+=(E.clamp(sim.cab.position.y-60,300,440)-cam.y)*.08;}if(sim.status!=='run'&&!reported)result();}
  if(dirty || (sim && !paused && sim.status==='run')){
   if(sim){
     let badge=sim.broken?t('broken',{n:sim.broken}):sim.cab.position.x>=E.levels[level].goal?t('stopNow'):t('distance',{n:Math.max(0,Math.round(E.levels[level].goal-sim.cab.position.x))});
     if(sim.sensor){
       const sensor=sim.sensor,part=sim.bodies.get(sensor.id);
       if(level===13&&part&&part.position.x>=sim.level.bay[0]){
         const excess=Math.ceil(part.position.x-sim.level.bay[1]);
         badge=excess>0?'◎  ← '+excess:sim.cab.position.x<sim.level.goal&&sim.cab.speed<1
           ?'◎  → '+Math.ceil(sim.level.goal-sim.cab.position.x):'◎  '+t('brake');
       }else if(level===15&&!sensor.ready&&part){
         const dx=Math.round(735-part.position.x);
         badge=Math.abs(dx)<=61?t('brake')+' '+Math.floor(sensor.hold/.6*100)+'%':(dx>0?'→ ':'← ')+Math.abs(dx)+' · Ⅱ';
       }else badge=(sensor.ready?'✓ ':level===14?sensor.passed+'/2 ':'◎ ')+badge;
     }
     if($('simBadge').textContent!==badge)$('simBadge').textContent=badge;
   }
   render();dirty=false;
 }
 if (sim && !paused && sim.status==='run') schedule();
}
C.addEventListener('contextrestored',invalidate);
new ResizeObserver(fit).observe($('stage'));window.addEventListener('boopland:languagechange',()=>{toastUntil=0;makePalette();refresh();if(dlg.open){const k=dialogKind;closeDialog();if(k==='help')help();if(k==='levels')levels();if(k==='examples')examples();if(k==='library')library();if(k==='result'&&sim)result();}});
makePalette();refresh();fit();saveData.intro=true;
// Read-only diagnostics enable reproducible evidence without altering gameplay.
window.PaperMachinesDebug=Object.freeze({state:()=>({version:'1.0.0',level,mode,paused,parts:snapshot(),cost:totalCost(),connections:E.graph(parts).conn.length,tool,first,selected,cam:{...cam},sim:sim?.snapshot(),wins:E.copy(saveData.wins),undo:undo.length,redo:redo.length,storageOK}),screen:p=>worldToScreen(p),metrics:()=>({frames:drawCount,totalFrameMs,maxFrameMs,samples:frameSamples.slice()}),translations:()=>({language:BooplandI18n.language,keys:Object.keys(PMTranslations.en).length})});
// A held driving key must not activate a newly focused result-dialog button.
window.addEventListener('keydown',e=>{if(dlg.open&&e.repeat&&[' ','enter'].includes(e.key.toLowerCase())){e.preventDefault();e.stopImmediatePropagation();}},true);
})();
