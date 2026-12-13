(function(){'use strict';
const E=PaperHill,$=id=>document.getElementById(id),t=(k,v)=>BooplandI18n.t('hill.'+k,v),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const canvas=$('field'),ctx=canvas.getContext('2d'),land=document.createElement('canvas'),lc=land.getContext('2d');land.width=E.W;land.height=E.H;
const SAVE='boopland-paper-hill-v1',PROGRESS='boopland-paper-hill-postcards-v1';
let s=null,paused=true,screen='home',last=0,acc=0,lastSave=0,painted=-1,overview=false,view={x:0,y:0,scale:1,w:960,h:520},particles=[],floats=[],shake=0,toastUntil=0,held=0,heldAge=0,keys=new Set(),aiPlan=null,aiAge=0,completed=[],best={},storageOK=true,modalKind='',returnFocus=null,drag=false,progressSaved=false;
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
function read(key){try{return localStorage.getItem(key);}catch{storageOK=false;return null;}}
function write(key,value){try{localStorage.setItem(key,value);return true;}catch{storageOK=false;storageNotice('storage');return false;}}
function storageNotice(key){$('storageNote').hidden=false;$('storageNote').textContent=t(key);}
try{const data=JSON.parse(read(PROGRESS)||'null');if(data&&Array.isArray(data.completed)&&data.completed.every(n=>Number.isInteger(n)&&n>=0&&n<12)){completed=[...new Set(data.completed)];if(data.best&&typeof data.best==='object')best=data.best;}}catch{storageNotice('recovered');}
const old=read(SAVE);if(old){s=E.restore(old);if(!s)storageNotice('recovered');}if(!storageOK)storageNotice('storage');
function save(){if(s)write(SAVE,E.serialize(s));lastSave=performance.now();}
function icon(i){const p=[
 '<path d="m5 14 8-7 8 2 1 6-9 3-8-4Z" fill="#b5c293"/><path d="m6 12-4-5v7l-2 6 8-3m7-8 2 8"/>',
 '<path d="M5 14c0-10 17-10 17 0s-17 10-17 0Z" fill="#c4b18d"/><path d="M5 12h17M12 5q-1-4 5-3M8 17l1 2m5-2v3m4-4 1 2"/>',
 '<path d="m3 19 3-7L19 2l5 6L10 21Z" fill="#c4c6a0"/><path d="m6 12 4 9m-1-7 11-9m-7 9 3 3m0-6 3 3m-13-2 4 9-7-2Z"/>',
 '<path d="M13 23V10m-6 9 6-2 6 2"/><circle cx="13" cy="8" r="6" fill="#eee9cf"/><path d="m13 1 0 4m0 6v4M6 8h4m6 0h4M8 3l3 3m4 4 3 3m0-10-3 3m-4 4-3 3"/>',
 '<path d="m13 1 10 9-9 11L3 11Z" fill="#d2b891"/><path d="m13 1 1 20M3 11l20-1m-9 11q-9 1-3 5"/>'
 ][i];return '<svg viewBox="0 0 27 28" aria-hidden="true" fill="none" stroke="#53644c" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';}
E.WEAPONS.forEach((w,i)=>{const b=document.createElement('button');b.className='weapon';b.id='weapon'+i;b.innerHTML=icon(i)+'<span class="name"></span><span class="ammo"></span>';b.onclick=()=>{if(s&&s.team===0&&E.aim(s,s.angle,s.power,i)){if(s.ammo[0][i]===0)toast('noAmmo');update();}};$('weapons').append(b);});
function home(){save();paused=true;screen='home';$('home').hidden=false;$('battle').hidden=true;$('pause').disabled=true;closeModal(false);homeUI();}
function homeUI(){document.title=t('title')+' · Boopland';$('continue').hidden=!s||!!s.result;$('start').hidden=!!s&&!s.result;$('progress').textContent=t('postcards',{n:completed.length});$('missions').replaceChildren();for(let i=0;i<12;i++){
 const b=document.createElement('button');b.className='mission'+(completed.includes(i)?' done':'');b.disabled=i>0&&!completed.includes(i-1);b.innerHTML='<small>'+String(i+1).padStart(2,'0')+'</small><strong></strong>';b.querySelector('strong').textContent=t('mission'+i);b.setAttribute('aria-label',String(i+1)+'. '+t('mission'+i)+(b.disabled?' · '+t('locked'):''));b.onclick=()=>requestStart({mode:'campaign',mission:i});$('missions').append(b);
 }BooplandI18n.apply();}
function requestStart(options){if(s&&!s.result){modal('replace','replaceBody',[['cancel',()=>home()],['begin',()=>start(options),'primary']]);return;}start(options);}
function start(options){s=E.create(options);if(s.mode==='range')s.ammo[0]=[-1,99,99,99,99];painted=-1;particles=[];floats=[];overview=false;aiPlan=null;aiAge=0;progressSaved=false;screen='battle';$('home').hidden=true;$('battle').hidden=false;$('pause').disabled=false;paused=true;update();resize();const mode=s.mode;
 modal('briefing',null,[['begin',()=>resume(),'primary']],body=>{const h=document.createElement('h3');h.textContent=mode==='campaign'?String(s.mission+1).padStart(2,'0')+' · '+t('mission'+s.mission):t(mode==='range'?'range':'quick');body.append(h);for(const text of [t(mode==='range'?'rangeNote':'objective'),t('hint'+s.mission),t('guide2')]){const p=document.createElement('p');p.textContent=text;body.append(p);}});save();draw();}
function resume(){closeModal(false);screen='battle';$('home').hidden=true;$('battle').hidden=false;$('pause').disabled=false;paused=false;last=0;acc=0;aiPlan=null;aiAge=0;resize();update();canvas.focus({preventScroll:true});}
function modal(title,bodyKey,actions,extra){returnFocus=document.activeElement;paused=true;held=0;keys.clear();modalKind=title;$('dialogTitle').textContent=t(title);$('dialogKicker').textContent=t('kicker');$('dialogBody').replaceChildren();if(bodyKey){const p=document.createElement('p');p.textContent=t(bodyKey);$('dialogBody').append(p);}if(extra)extra($('dialogBody'));$('dialogActions').replaceChildren();for(const [label,fn,cls]of actions){const b=document.createElement('button');b.textContent=t(label);if(cls)b.className=cls;b.onclick=fn;$('dialogActions').append(b);}if(!$('dialog').open)$('dialog').showModal();}
function closeModal(unpause=true){if($('dialog').open)$('dialog').close();modalKind='';if(unpause&&screen==='battle'&&s&&!s.result){paused=false;last=0;acc=0;returnFocus?.focus?.({preventScroll:true});}}
function pause(){if(screen!=='battle'||s?.result)return;save();modal('paused','pauseBody',[['resume',resume,'primary'],['retry',()=>{const opts={mode:s.mode,mission:s.mission,seed:s.seed,ai:s.ai,shape:s.shape};modal('replace','replaceBody',[['cancel',pause],['begin',()=>start(opts),'primary']]);}],['menu',home]]);}
function help(){save();modal('help',null,[[screen==='battle'?'resume':'close',()=>closeModal(),'primary']],body=>{for(let i=1;i<=5;i++){const row=document.createElement('div');row.className='guide-row';const num=document.createElement('b');num.textContent=i;const p=document.createElement('p');p.textContent=t('guide'+i);row.append(num,p);body.append(row);}const p=document.createElement('p');p.textContent=t('aimHint');body.append(p);});}
function end(){save();if(s.result==='win'&&s.mode==='campaign'&&!progressSaved){if(!completed.includes(s.mission))completed.push(s.mission);const alive=s.units.filter(u=>u.team===0&&u.hp>0).length;const record={shots:s.stats.shots,survivors:alive};if(!best[s.mission]||record.shots<best[s.mission].shots)best[s.mission]=record;write(PROGRESS,JSON.stringify({completed,best}));progressSaved=true;}
 const actions=[];if(s.result==='win'&&s.mode==='campaign'&&s.mission<11)actions.push(['next',()=>start({mode:'campaign',mission:s.mission+1}),'primary']);else actions.push(['retry',()=>start({mode:s.mode,mission:s.mission,seed:s.seed,ai:s.ai,shape:s.shape}),'primary']);if(s.result!=='win')actions.splice(0,actions.length,['retry',()=>start({mode:s.mode,mission:s.mission,seed:s.seed,ai:s.ai,shape:s.shape}),'primary']);actions.push(['menu',home]);
 modal(s.result,s.result==='win'?'winBody':'lossBody',actions,body=>{const stats=document.createElement('div');stats.className='result-stats';for(const [key,value]of [['shots',s.stats.shots],['hits',s.stats.hits],['survivors',s.units.filter(u=>u.team===0&&u.hp>0).length]]){const cell=document.createElement('div'),n=document.createElement('strong'),label=document.createElement('span');n.textContent=value;label.textContent=t(key);cell.append(n,label);stats.append(cell);}body.prepend(stats);if(s.mode==='campaign'&&s.mission===11&&s.result==='win'){const p=document.createElement('p');p.textContent=t('complete');body.append(p);}});
}
function toast(key,values){$('toast').textContent=t(key,values);$('toast').classList.add('visible');toastUntil=performance.now()+2500;}
function update(){if(!s)return;const u=E.current(s),active=screen==='battle'&&!paused&&s.team===0&&E.canAct(s);$('playerHP').textContent=s.units.filter(u=>u.team===0&&u.hp>0).map(u=>Math.ceil(u.hp)).join(' · ')||'—';$('enemyHP').textContent=s.units.filter(u=>u.team===1&&u.hp>0).map(u=>Math.ceil(u.hp)).join(' · ')||'—';
 $('turnLabel').textContent=t(s.phase==='flight'?'flight':s.phase==='settle'||s.phase==='move'?'settling':s.team===0?'yourTurn':'aiTurn',{n:s.turn});$('wind').textContent=s.wind?t('wind',{arrow:s.wind>0?'→':'←',n:Math.abs(s.wind)}):t('calm');
 $('angle').value=s.angle;$('power').value=s.power;$('angleOut').textContent=Math.round(s.angle)+'°';$('powerOut').textContent=Math.round(s.power)+'%';$('moveLeft').textContent=t('steps',{n:s.move});$('brief').textContent=s.mode==='range'?t('rangeNote'):s.turn<=2?t('hint'+s.mission):(matchMedia('(pointer:coarse)').matches?t('touchHint'):t('aimHint'));
 $('weaponDetail').textContent=t(E.WEAPONS[s.weapon].id+'Desc');$('view').textContent=t(overview?'focus':'overview');$('switch').disabled=!active||s.move!==84||s.units.filter(u=>u.team===0&&u.hp>0).length<2;
 for(const id of ['left','right','hop','pass','angle','power','fire'])$(id).disabled=!active||(id==='fire'&&s.ammo[0][s.weapon]===0)||(id==='hop'&&s.move<24);
 for(let i=0;i<5;i++){const b=$('weapon'+i);b.querySelector('.name').textContent=t(E.WEAPONS[i].id);b.querySelector('.ammo').textContent=s.ammo[s.team][i]===-1?'∞':s.ammo[s.team][i];b.setAttribute('aria-pressed',i===s.weapon?'true':'false');b.setAttribute('aria-label',t(E.WEAPONS[i].id)+' · '+t(E.WEAPONS[i].id+'Desc'));b.disabled=!active;}
 canvas.setAttribute('aria-label',t('canvas')+' '+$('turnLabel').textContent+'; '+$('wind').textContent+'; '+t('angle')+' '+Math.round(s.angle)+'; '+t('power')+' '+Math.round(s.power));
}
function controlsAim(){if(s&&s.team===0&&E.aim(s,+$('angle').value,+$('power').value)){update();}}
$('angle').addEventListener('input',controlsAim);$('power').addEventListener('input',controlsAim);
function shoot(){if(!s||paused||s.team!==0)return;if(E.fire(s)){held=0;keys.clear();save();update();}}
function walking(dir){if(!s||paused||s.team!==0)return;if(E.canAct(s)){const n=E.move(s,dir,3);if(!n)toast(s.move?'blocked':'budget');update();}}
for(const [id,dir]of [['left',-1],['right',1]]){$(id).addEventListener('pointerdown',e=>{e.preventDefault();$(id).setPointerCapture(e.pointerId);held=dir;heldAge=0;walking(dir);});$(id).addEventListener('pointerup',()=>held=0);$(id).addEventListener('pointercancel',()=>held=0);$(id).addEventListener('click',e=>{if(e.detail===0)walking(dir);});}
$('hop').onclick=()=>{if(s&&!paused&&s.team===0){E.hop(s,s.angle>90?-1:1);update();}};$('fire').onclick=shoot;$('pass').onclick=()=>{if(s&&!paused&&s.team===0){E.pass(s);update();}};
$('switch').onclick=()=>{const us=s.units.filter(u=>u.team===0&&u.hp>0);const i=us.findIndex(u=>u.id===s.active);E.select(s,us[(i+1)%us.length].id);update();};
$('view').onclick=()=>{overview=!overview;update();draw();};$('pause').onclick=pause;$('help').onclick=help;$('closeDialog').onclick=()=>{if(s?.result&&screen==='battle')home();else closeModal();};$('dialog').addEventListener('cancel',e=>{e.preventDefault();if(s?.result&&screen==='battle')home();else closeModal();});
$('start').onclick=()=>requestStart({mode:'campaign',mission:Math.min(11,completed.length)});$('continue').onclick=resume;$('training').onclick=()=>requestStart({mode:'range',mission:0});
$('quick').onclick=()=>{modal('difficulty',null,[['cancel',home]],body=>{const box=document.createElement('div');box.className='difficulty';['easy','normal','hard'].forEach((k,i)=>{const b=document.createElement('button'),strong=document.createElement('strong'),small=document.createElement('small');strong.textContent=t(k);small.textContent=t(k+'Desc');b.append(strong,small);b.onclick=()=>requestStart({mode:'quick',mission:4,shape:Math.floor(Date.now()/1000)%12,seed:(Date.now()%4294967294)+1,ai:i});box.append(b);});body.append(box);});};
$('back').addEventListener('click',save);
window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('dialog').open)pause();return;}if(paused||!s||s.team!==0||e.target.tagName==='INPUT'||/BUTTON|A/.test(e.target.tagName)&&e.key===' ')return;const k=e.key.toLowerCase();if(['a','d','w',' ','arrowup','arrowdown','arrowleft','arrowright','1','2','3','4','5'].includes(k))e.preventDefault();if(k==='a'||k==='d')keys.add(k);if(e.repeat&&['w',' '].includes(k))return;if(k==='w'){$('hop').click();}if(k===' ')shoot();if(/^[1-5]$/.test(k)){$('weapon'+(+k-1)).click();}if(k.startsWith('arrow')){E.aim(s,s.angle+(k==='arrowleft'?1:k==='arrowright'?-1:0),s.power+(k==='arrowup'?1:k==='arrowdown'?-1:0));update();}});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
function pointerAim(e){if(!s||paused||s.team!==0||!E.canAct(s))return;const r=canvas.getBoundingClientRect(),wx=(e.clientX-r.left)/view.scale+view.x,wy=(e.clientY-r.top)/view.scale+view.y,u=E.current(s),dx=wx-u.x,dy=u.y-wy;if(Math.hypot(dx,dy)<12)return;E.aim(s,Math.atan2(Math.max(5,dy),dx)*180/Math.PI,clamp(Math.hypot(dx,dy)/2.6,15,100));update();}
canvas.addEventListener('pointerdown',e=>{if(!s||paused||s.team!==0)return;drag=true;canvas.setPointerCapture(e.pointerId);pointerAim(e);});canvas.addEventListener('pointermove',e=>{if(drag)pointerAim(e);});canvas.addEventListener('pointerup',()=>drag=false);canvas.addEventListener('pointercancel',()=>drag=false);
document.addEventListener('visibilitychange',()=>{if(document.hidden){save();keys.clear();held=0;if(screen==='battle'&&!paused&&!s.result)pause();}last=0;acc=0;});window.addEventListener('pagehide',save);window.addEventListener('beforeunload',save);window.addEventListener('blur',()=>{keys.clear();held=0;});
window.addEventListener('boopland:languagechange',()=>{homeUI();update();if($('dialog').open){if(modalKind==='help')help();else if(modalKind==='paused')pause();else if(s?.result)end();else if(modalKind==='briefing'){const kind=s.mode;modal('briefing',null,[['begin',resume,'primary']],body=>{const p=document.createElement('p');p.textContent=t(kind==='range'?'rangeNote':'hint'+s.mission);body.append(p);});}}});
function resize(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);draw();}new ResizeObserver(resize).observe($('stage'));
function rebuildLand(){
 if(!s||painted===s.revision)return;
 const im=lc.createImageData(E.W,E.H),a=im.data;
 // Follow each surviving contour. Grass and soil wrap around gaps in the paper.
 for(let x=0;x<E.W;x++){
  const lip=16+Math.round(3*Math.sin(x/9)+4*Math.sin(x/29));
  const fold=55+Math.round(8*Math.sin(x/37)-4*Math.cos(x/13));
  let depth=0;
  for(let y=0;y<E.H;y++){
   const i=y*E.W+x;
   if(!s.terrain[i]){depth=0;continue;}
   const edge=!depth||!x||x===E.W-1||!s.terrain[i-1]||!s.terrain[i+1];
   const fiber=((x*92821+y*68917)>>>3)%15-7;
   const hatch=(x+y*2)%23<2?9:0;
   const tone=fiber-hatch;
   const c=edge?[93,99,62]:depth<4?[139,155,93]:depth<lip?[181,195,125]:
    depth<lip+3?[150,157,98]:depth<lip+9?[240,219,166]:depth<fold?[217,190,143]:
    depth<fold+3?[191,157,114]:[231,205,160];
   a[i*4]=c[0]+tone;a[i*4+1]=c[1]+tone;a[i*4+2]=c[2]+tone;a[i*4+3]=255;
   depth++;
  }
 }
 lc.putImageData(im,0,0);
 painted=s.revision;
}
function line(points,color='#718269',width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();}
function cloud(x,y,k){ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.fillStyle='#f9faf0';ctx.strokeStyle='#cad3be';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-40,9);ctx.bezierCurveTo(-49,-5,-25,-13,-17,-9);ctx.bezierCurveTo(-15,-35,16,-30,23,-10);ctx.bezierCurveTo(42,-16,54,1,43,11);ctx.closePath();ctx.fill();ctx.stroke();line([[-35,16],[24,18]],'#d2dac7',.8);ctx.restore();}
function tree(x,y,size=1){ctx.save();ctx.translate(x,y);ctx.scale(size,size);line([[0,0],[1,-48]],'#8c967c',2);line([[0,-15],[-13,-30]],'#8c967c');ctx.fillStyle='#ccd8be';ctx.strokeStyle='#9caa8b';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(-20,-34);ctx.bezierCurveTo(-34,-62,-13,-80,3,-81);ctx.bezierCurveTo(27,-74,36,-45,16,-33);ctx.closePath();ctx.fill();ctx.stroke();line([[0,-37],[3,-70]],'#a7b297');ctx.restore();}
function windmill(x,y){ctx.save();ctx.translate(x,y);ctx.lineWidth=1.5;ctx.strokeStyle='#879579';ctx.fillStyle='#e6e7d0';ctx.beginPath();ctx.moveTo(-18,0);ctx.lineTo(-12,-62);ctx.lineTo(12,-62);ctx.lineTo(20,0);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#b5c29e';ctx.beginPath();ctx.moveTo(-18,-61);ctx.lineTo(0,-83);ctx.lineTo(18,-61);ctx.closePath();ctx.fill();ctx.stroke();ctx.save();ctx.translate(0,-45);ctx.rotate(s?s.wind*.09:0);for(let i=0;i<4;i++){ctx.rotate(Math.PI/2);ctx.fillStyle='#f5f1d9';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(8,-35);ctx.lineTo(17,-31);ctx.closePath();ctx.fill();ctx.stroke();}ctx.restore();ctx.fillStyle='#a8b098';ctx.fillRect(-4,-14,8,14);ctx.restore();}
function mailbox(x,y){line([[x,y],[x,y-25]],'#9a8d70',3);ctx.fillStyle='#e6cfac';ctx.strokeStyle='#887e65';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(x-13,y-39,27,18,5);ctx.fill();ctx.stroke();line([[x-9,y-34],[x+7,y-34]],'#887e65');line([[x+12,y-38],[x+12,y-48],[x+22,y-48]],'#ad7861',2);}
const sunset = typeof Image === "function" ? new Image() : null;
  if (sunset) sunset.src = "./../../assets/paper-play/sunset.webp";
  function scenery(){ctx.fillStyle='#f4f1e4';ctx.fillRect(0,-1500,960,2020);ctx.fillStyle='#e6ecdd';ctx.beginPath();ctx.moveTo(0,360);for(let x=0;x<=960;x+=10)ctx.lineTo(x,305+25*Math.sin(x/94)+12*Math.sin(x/31));ctx.lineTo(960,520);ctx.lineTo(0,520);ctx.fill();ctx.fillStyle='#d9e3d0';ctx.beginPath();ctx.moveTo(0,430);for(let x=0;x<=960;x+=10)ctx.lineTo(x,370+30*Math.sin(x/130+2));ctx.lineTo(960,520);ctx.lineTo(0,520);ctx.fill();cloud(135,115,1.05);cloud(500,77,.8);cloud(835,137,1.2);tree(80,347,.8);tree(880,350,1.1);tree(920,348,.7);windmill(490,327);for(let i=0;i<3;i++){const x=640+i*28,y=164-Math.sin(i)*15;line([[x-7,y+3],[x,y],[x+7,y+3]],'#a5b098',1);}ctx.strokeStyle='#d7ddcc';ctx.lineWidth=.6;for(let i=0;i<64;i++){const x=(i*149)%960,y=(i*73)%490;line([[x,y],[x+2,y-1]],'#bcc7ac',.5);}}
const cutouts=['piece.webp','fox.webp'].map(src=>{
 const image=new Image();image.src=src;return image;
});
function puppet(u,active=false){
 if(u.hp<=0)return;
 const fox=u.team===1,print=cutouts[u.team];
 ctx.save();ctx.translate(u.x,u.y);
 ctx.lineJoin='round';ctx.lineCap='round';
 ctx.strokeStyle=fox?'#725f4c':'#526448';ctx.lineWidth=1.2;
 ctx.fillStyle='#6f51252b';
 ctx.beginPath();ctx.ellipse(0,13,15,3,0,0,Math.PI*2);ctx.fill();
 if(print.naturalWidth){
  ctx.drawImage(print,-24,-29,48,48);
 }else{
  ctx.fillStyle=fox?'#ce845c':'#fff5d9';
  ctx.fillRect(-10,-15,20,26);ctx.strokeRect(-10,-15,20,26);
  line([[-6,-6],[-5,-6]],'#54482d',3);line([[5,-6],[6,-6]],'#54482d',3);
 }
 if(active){const a=s.angle*Math.PI/180;ctx.save();ctx.rotate(-a);ctx.fillStyle='#a7b887';ctx.fillRect(4,-4,22,7);ctx.strokeRect(4,-4,22,7);ctx.strokeStyle='#5b6c4d';ctx.beginPath();ctx.ellipse(26,-.5,2,4,0,0,Math.PI*2);ctx.stroke();ctx.restore();}
 ctx.fillStyle='#fffef4';ctx.strokeStyle=fox?'#a98167':'#7c916b';ctx.lineWidth=.8;ctx.beginPath();ctx.roundRect(-16,-43,32,12,3);ctx.fill();ctx.stroke();ctx.fillStyle='#46523e';ctx.font='600 10px "Segoe UI",sans-serif';ctx.textAlign='center';ctx.fillText(Math.ceil(u.hp),0,-34);ctx.fillStyle=fox?'#b98669':'#819d6c';ctx.fillRect(-13,-32,26*Math.max(0,u.hp/u.maxHP),2);
 if(active&&s.phase==='aim'){ctx.strokeStyle='#697d59';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(-5,-52);ctx.lineTo(0,-47);ctx.lineTo(5,-52);ctx.stroke();ctx.fillStyle='#667950';ctx.font='10px Georgia';ctx.fillText(u.team?'Ⅱ':'Ⅰ',0,25);}
 ctx.restore();}
function draw(){if(screen!=='battle'||!s)return;const r=canvas.getBoundingClientRect(),cw=r.width,ch=r.height;if(!cw||!ch)return;rebuildLand();ctx.clearRect(0,0,cw,ch);
 const base=Math.min(cw/E.W,ch/E.H),zoom=overview?1:(cw<600?2:1),scale=base*zoom;const visibleW=cw/scale,visibleH=ch/scale,u=E.current(s),follow=s.projectile||u;
 let x=clamp(follow.x-visibleW/2,0,Math.max(0,E.W-visibleW));if(visibleW>E.W)x=(E.W-visibleW)/2;let y=visibleH>=E.H?(E.H-visibleH)/2:clamp(follow.y-visibleH*.56,0,E.H-visibleH);view={x,y,scale,w:visibleW,h:visibleH};ctx.save();ctx.scale(scale,scale);ctx.translate(-x,-y);if(!reduced&&shake>0)ctx.translate(Math.sin(s.tick*3)*shake,Math.cos(s.tick*4)*shake*.6);
 scenery();
  if(sunset?.naturalWidth){
    ctx.save();ctx.globalAlpha=.6;ctx.drawImage(sunset,0,0,960,520);ctx.restore();
    if(y<0){
      const haze=ctx.createLinearGradient(0,0,0,100);
      haze.addColorStop(0,'#f4f1e4');haze.addColorStop(1,'#f4f1e400');
      ctx.fillStyle=haze;ctx.fillRect(0,0,E.W,100);
    }
  }
  ctx.drawImage(land,0,0);
 // Surface plants and a mailbox use actual remaining support, so no decoration floats over craters.
 for(let i=0;i<22;i++){const px=40+i*41,py=E.surface(s,px);if(py<E.WATER-s.tide-10){line([[px,py],[px-3,py-8],[px,py-3],[px+5,py-10]],'#74865d',1);if(i%4===0){ctx.fillStyle='#d3bc80';ctx.beginPath();ctx.arc(px+5,py-11,2.3,0,Math.PI*2);ctx.fill();}}}const my=E.surface(s,360);if(my<E.WATER-s.tide-30)mailbox(360,my);
 if(s.team===0&&s.phase==='aim'&&!s.result){const pre=E.preview(s,s.angle,s.power,s.weapon,s.mode==='range');ctx.strokeStyle='#635c39';ctx.lineWidth=2;ctx.setLineDash([2,7]);ctx.beginPath();pre.points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();ctx.setLineDash([]);if(pre.impact&&s.mode==='range'){ctx.strokeStyle='#ad8363';ctx.beginPath();ctx.arc(pre.impact.x,pre.impact.y,7,0,Math.PI*2);ctx.stroke();}if(s.weapon===4){const a=s.angle*Math.PI/180;line([[u.x,u.y],[u.x+Math.cos(a)*65,u.y-Math.sin(a)*65]],'#9a8467',1.4);}}
 const previous=s.history?.[0];if(previous&&s.team===0&&s.phase==='aim'){if(previous.impact){ctx.strokeStyle='#a58b69';ctx.lineWidth=1.1;const q=previous.impact;line([[q.x-4,q.y-4],[q.x+4,q.y+4]],'#a58b69',1.1);line([[q.x+4,q.y-4],[q.x-4,q.y+4]],'#a58b69',1.1);}const a=previous.angle*Math.PI/180;ctx.globalAlpha=.3;line([[u.x,u.y],[u.x+Math.cos(a)*43,u.y-Math.sin(a)*43]],'#aa8b65',2);ctx.globalAlpha=1;}
 for(const unit of s.units)puppet(unit,unit.id===s.active&&!s.result);
 const p=s.projectile;if(p){if(p.trail.length){ctx.strokeStyle='#b8bd9d';ctx.lineWidth=1.6;ctx.beginPath();p.trail.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();}ctx.save();ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(p.vy,p.vx));ctx.fillStyle=['#8b9f6c','#b1956c','#a9aa7e','#d7cba4'][p.weapon];ctx.strokeStyle='#536549';ctx.lineWidth=1;ctx.beginPath();ctx.ellipse(0,0,p.weapon===2?8:5,p.weapon===2?2.5:4,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore();}
 for(const q of particles){ctx.globalAlpha=Math.min(1,q.life);ctx.fillStyle=q.color;ctx.save();ctx.translate(q.x,q.y);ctx.rotate(q.rot);ctx.fillRect(-q.size/2,-q.size/2,q.size,q.size*.7);ctx.restore();}ctx.globalAlpha=1;
 const waterY=E.WATER-s.tide;ctx.fillStyle='#b9d2c8';ctx.beginPath();ctx.moveTo(0,waterY);for(let px=0;px<=E.W;px+=8)ctx.lineTo(px,waterY+Math.sin(px/24+s.tick*.02)*2);ctx.lineTo(E.W,E.H+1000);ctx.lineTo(0,E.H+1000);ctx.fill();line([[0,waterY],[E.W,waterY]],'#7fa598',1);for(let i=0;i<12;i++){const px=(i*83+23)%E.W;line([[px,waterY+9+(i%3)*6],[px+24,waterY+9+(i%3)*6]],'#e7efe1',1.4);}
 for(const f of floats){ctx.globalAlpha=Math.min(1,f.life);ctx.font='bold 14px "Segoe UI"';ctx.textAlign='center';ctx.fillStyle='#8e6049';ctx.strokeStyle='#fffef2';ctx.lineWidth=3;ctx.strokeText(f.text,f.x,f.y);ctx.fillText(f.text,f.x,f.y);}ctx.globalAlpha=1;ctx.restore();
 // In a cropped phone view, the tiny full-field strip keeps distant opponents readable.
 if(visibleW<E.W-10){const mw=Math.min(150,cw*.43),mh=27,mx=cw-mw-7,my=7;ctx.fillStyle='#fffef7e8';ctx.fillRect(mx-3,my-3,mw+6,mh+6);ctx.strokeStyle='#b6c2ab';ctx.strokeRect(mx-3,my-3,mw+6,mh+6);ctx.drawImage(land,mx,my,mw,mh);for(const q of s.units)if(q.hp>0){ctx.fillStyle=q.team?'#ac735a':'#58754b';ctx.fillRect(mx+q.x/E.W*mw-2,my+q.y/E.H*mh-3,4,4);}ctx.strokeStyle='#728865';ctx.strokeRect(mx+x/E.W*mw,my,visibleW/E.W*mw,mh);}
}
function consumeEvents(){for(const e of s.events){if(e.type==='blast'){shake=reduced?0:3.5;for(let i=0;i<26;i++){const a=i*2.399,vel=35+(i%7)*11;particles.push({x:e.x,y:e.y,vx:Math.cos(a)*vel,vy:Math.sin(a)*vel-30,rot:i,life:.6+(i%4)*.1,size:3+i%5,color:i%3?'#c4bc95':'#8d9f70'});}}
 if(e.type==='damage'&&e.amount>0){floats.push({x:e.x,y:e.y-27,text:'−'+e.amount,life:1.3});toast('damage',{n:e.amount});}
 if(e.type==='lost'&&e.reason==='water')toast('splash');if(e.type==='tide')toast('tide');if(e.type==='turn'){aiPlan=null;aiAge=0;save();if(e.team===0){$('turnRibbon').textContent=t('yourTurn',{n:s.turn});$('turnRibbon').hidden=false;setTimeout(()=>$('turnRibbon').hidden=true,reduced?250:700);}}if(e.type==='result')end();}s.events=[];}
function tick(){if(paused||!s||s.result)return;if(s.team===0&&E.canAct(s)){heldAge++;const dir=held||(keys.has('a')?-1:keys.has('d')?1:0);if(dir&&heldAge%3===0){E.move(s,dir,3);}}
 if(s.team===1&&s.phase==='aim'){aiAge++;if(aiAge===18){
  // Both sides obey the same step budget and launch API. AI may move a few legal steps.
  E.prepareAI(s);
 }if(aiAge>=42&&E.canAct(s)){if(!aiPlan){aiPlan=E.plan(s,s.ai);E.aim(s,aiPlan.angle,aiPlan.power,aiPlan.weapon);}if(aiAge>=72){E.fire(s);aiPlan=null;aiAge=0;}}}
 E.step(s);consumeEvents();if(s.tick%6===0)update();for(const p of particles){p.x+=p.vx*E.DT;p.y+=p.vy*E.DT;p.vy+=100*E.DT;p.rot+=.06;p.life-=E.DT;}particles=particles.filter(p=>p.life>0);for(const f of floats){f.y-=17*E.DT;f.life-=E.DT;}floats=floats.filter(f=>f.life>0);shake*=.87;
}
function frame(now){if(!last)last=now;const elapsed=Math.min(.1,(now-last)/1000);last=now;if(!paused&&screen==='battle'&&s){acc+=elapsed;let n=0;while(acc>=E.DT&&n++<7){tick();acc-=E.DT;}if(now-lastSave>2200)save();}else acc=0;if(now>toastUntil)$('toast').classList.remove('visible');draw();requestAnimationFrame(frame);}
// Read-only telemetry supports reproducible QA; all player actions use the normal controls.
window.PaperHillApp=Object.freeze({get state(){return s?structuredClone(s):null;},get paused(){return paused;},get view(){return {...view};},snapshot:()=>s?E.serialize(s):null});
homeUI();home();requestAnimationFrame(frame);
})();




