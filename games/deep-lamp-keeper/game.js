(()=>{'use strict';
const E=LampEngine,I=BooplandI18n,$=id=>document.getElementById(id),t=(k,v)=>I.t('lamp.'+k,v),canvas=$('world'),ctx=canvas.getContext('2d'),KEY='deep-lamp-keeper-v3';
const shale = typeof Image === "function" ? new Image() : null;
  if (shale) shale.src = "./../../assets/paper-play/stone.webp";

    const vein = typeof Image === "function" ? new Image() : null;
  if (vein) vein.src = "./crystal.webp";
  const surfaceArt=new Image(),keeperArt=new Image();
const beacon=new Image();
beacon.src='./beacon.svg';
surfaceArt.src='./surface-boop.webp';
keeperArt.src='./keeper-boop.webp';
let s=null,selected=0,view='menu',previousView='menu',saved=null,completed=[],storageOK=true,last=0,saveClock=0,noticeTime=0,noticeKey='',noticeData={},modalFocus=null,geometry={},drawX=5,drawY=0;
const keys=new Set(),touchDirs=new Map(),firePointers=new Set();let skyPointer=null;
try{const raw=localStorage.getItem(KEY);let data=null;try{data=JSON.parse(raw||'null');}catch{/* A malformed save is discarded; storage may still work. */}if(data&&data.version===3){saved=E.restore(data.run);completed=Array.isArray(data.completed)?[...new Set(data.completed.filter(n=>Number.isInteger(n)&&n>=0&&n<3))]:[];if(saved?.mode!=='playing')saved=null;}}catch{storageOK=false;}
function save(){try{localStorage.setItem(KEY,JSON.stringify({version:3,run:s&&s.mode==='playing'?E.snapshot(s):null,completed}));storageOK=true;}catch{storageOK=false;}}
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function button(text,fn,cls,id){const b=el('button',text,cls);b.type='button';if(id)b.id=id;b.addEventListener('click',fn);return b;}
function clearInput(){keys.clear();touchDirs.clear();firePointers.clear();skyPointer=null;document.querySelectorAll('.held').forEach(n=>n.classList.remove('held'));}
function notice(k,data={},duration=3){noticeKey=k;noticeData=data;noticeTime=duration;$('notice').textContent=t(k,data);}
function show(kind){view=kind;clearInput();if(s){s.paused=true;save();}modalFocus=document.activeElement;$('overlay').hidden=false;renderDialog();}
function hide(){view='game';$('overlay').hidden=true;clearInput();if(s)s.paused=false;last=performance.now();canvas.focus({preventScroll:true});save();}
function start(){s=E.create(selected,crypto.getRandomValues(new Uint32Array(1))[0]);drawX=s.x;drawY=s.y;saved=null;hide();notice('surfaceHint',{},6);updateHUD();}
function renderDialog(){const host=$('dialogBody');host.replaceChildren();const title=el('h2',t(view==='menu'?'title':view==='help'?'help':view==='shop'?'workshop':view==='result'?(s.mode==='won'?'win':'lost'):'paused'));title.id='dialogTitle';
if(view==='menu'){const intro=el('div',undefined,'intro'),image=el('img');image.src='keeper-boop.webp';image.alt='';intro.append(image);const text=el('div');text.append(el('div',t('kicker'),'eyebrow'),title,el('p',t('intro')));intro.append(text);host.append(intro);const list=el('div',undefined,'scenes');for(let i=0;i<3;i++){const b=button('',()=>{selected=i;renderDialog();},'scene'+(i===selected?' selected':''),'scene-'+i);b.setAttribute('aria-pressed',i===selected?'true':'false');b.append(el('strong',t('scene'+i)),el('small',t('desc'+i)));if(completed.includes(i))b.append(el('span','✓ '+t('completed'),'badge'));list.append(b);}host.append(list);const actions=el('div',undefined,'actions');if(saved||s?.mode==='playing')actions.append(button(t('resume'),()=>{if(saved){s=saved;saved=null;selected=s.scene;drawX=s.x;drawY=s.y;}hide();},'primary','resume'));actions.append(button(t('start'),start,(saved||s?.mode==='playing')?'':'primary','start'),button(t('help'),()=>{previousView='menu';show('help');}));host.append(actions,el('p',t('tip'),'hint'));}
else if(view==='help'){host.append(title);const list=el('ol',undefined,'instructions');for(let i=1;i<=4;i++)list.append(el('li',t('rule'+i)));host.append(list,el('p',t('tip'),'hint'));const actions=el('div',undefined,'actions');actions.append(button(t('close'),()=>previousView==='game'?hide():show(previousView),'primary','close'));host.append(actions);}
else if(view==='pause'){host.append(title,el('p',t('pauseText')));const actions=el('div',undefined,'actions');actions.append(button(t('resume'),hide,'primary','resume'),button(t('restart'),()=>{selected=s.scene;start();},'','restart'),button(t('menu'),()=>show('menu'),'','menu'));host.append(actions);}
else if(view==='shop'){host.append(title,el('p',t('bank',{n:s.bank})+' · '+t('health',{n:Math.ceil(s.hp)})),el('p',t('shopHint'),'hint'));const grid=el('div',undefined,'upgrade-grid');for(const key of ['drill','pack','lens','repair','lance','scatter']){const lv=s.upgrades[key],branch=key==='lance'||key==='scatter',full=lv>=2||key==='repair'&&s.hp>=100||branch&&s.upgrades.branch;const cost=E.price(s,key);let detail=full?(branch?(s.upgrades.branch===key?'chosen':'locked'):'maxed'):null;const b=button('',()=>{if(E.buy(s,key)){save();updateHUD();renderDialog();}},'','buy-'+key);b.disabled=Boolean(full)||s.bank<cost;b.append(el('strong',t(key)),el('small',t(key+'Text')),el('span',detail?t(detail):t('cost',{n:cost})+(lv!==undefined?' · '+t('level',{n:lv}):''),'badge'));grid.append(b);}host.append(grid);const actions=el('div',undefined,'actions');actions.append(button(t('resume'),hide,'primary','close'));host.append(actions);}
else if(view==='result'){host.append(el('div',t('scene'+s.scene),'eyebrow'),title,el('p',t(s.mode==='won'?'winText':'lostText')));const stats=el('div',undefined,'result-stats');stats.append(el('span',t('statOre',{n:s.mined})),el('span',t('statTime',{n:(s.elapsed/60).toFixed(1)})),el('span',t('statFoes',{n:s.kills})));host.append(stats);const actions=el('div',undefined,'actions');actions.append(button(t('menu'),()=>show('menu'),'primary','menu'),button(t('restart'),()=>{selected=s.scene;start();},'','restart'));host.append(actions);}
if(!storageOK)host.append(el('p',t('savedError'),'toast'));requestAnimationFrame(()=>{if(view!=='game'&&!host.contains(document.activeElement))host.querySelector('button:not(:disabled)')?.focus({preventScroll:true});});}
function updateHUD(){const a=s||preview,cfg=E.SCENES[a.scene];document.title=t('title');$('health').textContent=t('health',{n:Math.ceil(a.hp)});$('healthMeter').value=a.hp;$('healthMeter').setAttribute('aria-label',t('health',{n:Math.ceil(a.hp)}));$('wave').textContent=t(a.phase==='calm'?'calm':'raid',{n:a.phase==='calm'?Math.ceil(a.timer):a.enemies.length+a.queue.length,w:Math.min(a.wave,cfg.waves),max:cfg.waves});$('cargo').textContent=t('cargo',{n:E.weight(a),max:E.capacity(a)});$('bank').textContent=t('bank',{n:a.bank});$('tool').textContent=t(a.y===0?'beam':'tool');$('return').textContent=t(a.y===0?'dusk':'return');$('return').disabled=a.y===0&&a.phase==='raid';$('workshop').textContent=t(a.phase==='raid'?'flash':'workshop');$('workshop').disabled=a.y!==0||(a.phase==='raid'&&a.bank<3);$('pause').disabled=!s||s.mode!=='playing';const layer=Math.min(2,Math.max(0,Math.floor((a.y-1)/(cfg.depth/3))));$('mapInfo').replaceChildren(el('span',t('depth',{n:a.y,layer:t('layer'+layer)})),el('span',t(a.delivered?'relicDone':a.carrying?'relicCarry':'relicGoal',{n:a.relic.y})));}
const preview=E.create(0,41093);
// At the surface, the shaft stays still while the sky changes each frame.
// Invalidate on every underground frame, asset load, language change or resize.
let paintedMine=null;
function refreshMine(){paintedMine=null;}
for(const art of [shale,vein])art?.addEventListener('load',refreshMine);
window.addEventListener('boopland:languagechange',refreshMine);
function resize(){refreshMine();const b=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(b.width*dpr);canvas.height=Math.round(b.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);geometry.w=b.width;geometry.h=b.height;}
new ResizeObserver(resize).observe(canvas);
function line(points,color='#68715e',width=1){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();}
function circle(x,y,r,fill,stroke='#68715e'){ctx.beginPath();ctx.ellipse(x,y,r,r*.96,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke();}}
function draw(){const a=s||preview,{w,h}=geometry;if(!w||!h)return;const sky=Math.max(58,Math.min(170,h*.32));geometry.sky=sky;
ctx.save();ctx.beginPath();ctx.rect(0,0,w,sky);ctx.clip();ctx.clearRect(0,0,w,sky);ctx.fillStyle=['#eff0e5','#e9efec','#f2ecdf'][a.scene];ctx.fillRect(0,0,w,sky);
if(surfaceArt.naturalWidth)ctx.drawImage(surfaceArt,0,0,w,sky);
line([[0,sky-.75],[w*.31,sky-1],[w*.63,sky-.5],[w,sky-.75]],'#65745b',1.5);
const sx=x=>x*w/1000,sy=y=>y*sky/200,bx=w/2,by=sy(174),tower=Math.min(43,w*.09,sky*.29);
if(a.pulse>0){ctx.fillStyle='#efd98b55';ctx.fillRect(0,0,w,sky);}
// Align the illustrated doorway with the existing beam pivot.
const height=Math.min(96,sky*.59),width=height*.72;
if(beacon.naturalWidth)ctx.drawImage(beacon,bx-width/2,by-height*.94,width,height);
// The beam pivots at the entrance, using the same coordinate system as collision.
if(a.beam){const endX=500+Math.cos(a.beam.angle)*1200,endY=174+Math.sin(a.beam.angle)*1200;ctx.save();ctx.beginPath();ctx.rect(0,0,w,sky);ctx.clip();line([[bx,by],[sx(endX),sy(endY)]],a.upgrades.branch==='scatter'?'#e1bd6860':'#e8c36b90',a.upgrades.branch==='scatter'?18:8);line([[bx,by],[sx(endX),sy(endY)]],'#bc9750',1.2);ctx.restore();}
line([[bx,by],[bx+Math.cos(a.angle)*tower*.8,by+Math.sin(a.angle)*tower*.6]],'#5b6c4e',Math.max(3,tower*.14));circle(bx,by,tower*.165,'#bfcaa9');
for(const e of a.enemies){const x=sx(e.x),y=sy(e.y),r=Math.max(6,Math.min(12,w/65));ctx.save();ctx.translate(x,y);if(e.type===0){ctx.fillStyle='#c4bdc9';ctx.beginPath();ctx.ellipse(-r*.7,-2,r,r*.45,-.6,0,Math.PI*2);ctx.ellipse(r*.7,-2,r,r*.45,.6,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#786a7c';ctx.stroke();circle(0,1,r*.5,'#d3cad2','#786a7c');}else if(e.type===1){circle(0,0,r,'#b7bdaa');for(let k=-1;k<=1;k++)line([[k*r*.5,0],[k*r*.8,r+3]],'#69765d');line([[-r*.7,-2],[0,-r*.8],[r*.7,-2]],'#75836b');}else{ctx.fillStyle='#c5b19e';ctx.beginPath();ctx.moveTo(-r,5);ctx.lineTo(-r*.6,-r);ctx.lineTo(r*.4,-r*.7);ctx.lineTo(r,5);ctx.closePath();ctx.fill();ctx.strokeStyle='#877363';ctx.stroke();circle(e.side?-4:4,-1,2,'#5b5349');}circle(e.side?-3:3,-1,1.5,'#4e5548',null);if(e.hp<e.max){ctx.fillStyle='#786c60';ctx.fillRect(-r,-r-7,r*2*e.hp/e.max,2);}ctx.restore();if(e.attackCD<.23)line([[x,y],[bx,by]],'#ac7e6d',1);}
if(a.y===0 && keeperArt.naturalWidth){
  const kh=height*.59,kw=kh*keeperArt.naturalWidth/keeperArt.naturalHeight;
  ctx.drawImage(keeperArt,bx-width*.37-kw,by+4-kh,kw,kh);
}
ctx.restore();
const idleMine=a.y===0&&!a.dig;
drawX+=(a.x-drawX)*.45;drawY+=(a.y-drawY)*.45;
if(idleMine&&paintedMine===a)return;
paintedMine=idleMine?a:null;
// Cutaway earth: a viewport follows the keeper; the whole mine remains in the mini-map.
const mineH=h-sky-28,cell=Math.max(10,Math.min((w-34)/11,48,mineH/5)),colsW=cell*11,mx=(w-colsW)/2,rows=Math.max(2,Math.floor(mineH/cell)),depth=E.SCENES[a.scene].depth,cam=Math.max(1,Math.min(depth-rows+1,Math.floor(a.y-rows*.42))),my=sky+4;
Object.assign(geometry,{cell,mx,my,cam,rows});ctx.fillStyle='#eeeade';ctx.fillRect(0,sky,w,h-sky);
    if(shale?.naturalWidth){
    ctx.save();ctx.globalAlpha=.26;
    for(let side=0; side<2; side++){
      const left=side===0?0:mx+colsW;
      ctx.save();ctx.beginPath();ctx.rect(left,sky,mx,h-sky);ctx.clip();
      for(let j=0;j<rows+1;j++){
        const size=cell*(1.4+.25*Math.sin(j*5+side));
        ctx.drawImage(shale,side?left-size*.12:left+mx-size*.87,sky+j*cell-size*.23,size,size);
      }
      ctx.restore();
    }
    ctx.restore();
  }
    line([[mx-4,sky],[mx-5,h]],'#afb49f');line([[mx+colsW+5,sky],[mx+colsW+3,h]],'#afb49f');
ctx.save();ctx.beginPath();ctx.rect(mx,sky,colsW,mineH+4);ctx.clip();
for(let y=cam;y<=Math.min(depth,cam+rows);y++)for(let x=0;x<11;x++){const tile=a.map[y*11+x],px=mx+x*cell,py=my+(y-cam)*cell,layer=Math.min(2,Math.floor((y-1)/(depth/3)));
ctx.fillStyle=tile?['#d4ba94','#b4b9a4','#97a3a1'][layer]:'#f2eee1';ctx.fillRect(px,py,cell,cell);
if(tile){
 const grain=(x*7+y*13)%17/17;
 ctx.save();ctx.translate(px,py);ctx.scale(cell,cell);
 // Vary the sediment without adding false mineral markers.
 ctx.fillStyle=['#ebd5af','#c9cdb1','#b4bfaf'][layer];
 ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(1,0);ctx.lineTo(1,.28+grain*.28);
 ctx.quadraticCurveTo(.65+grain*.25,.33,.26,.51+grain*.18);
 ctx.lineTo(0,.42+grain*.28);ctx.closePath();ctx.fill();
 line([[0,1],[1,1],[1,0]],'#795c4059',.8/cell);
 line([[.13,.69+grain*.12],[.27,.75+grain*.09],[.42,.72+grain*.11]],'#795c4044',.8/cell);
 line([[.68,.1],[.87,.12+grain*.1]],'#fff9e486',1/cell);
 if(tile===1&&grain>.74&&shale?.naturalWidth){
   ctx.globalAlpha=.29;ctx.drawImage(shale,.51,.42,.4,.4);
 }
 ctx.restore();
}
if(tile===2||tile===3){const cx=px+cell*.52,cy=py+cell*.47,r=cell*.235;ctx.fillStyle=tile===2?'#c68142':'#91b4b5';ctx.strokeStyle=tile===2?'#86502b':'#617f83';ctx.lineWidth=.8;ctx.beginPath();ctx.moveTo(cx-r,cy);ctx.lineTo(cx-r*.2,cy-r);ctx.lineTo(cx+r,cy-r*.2);ctx.lineTo(cx+r*.6,cy+r);ctx.lineTo(cx-r*.5,cy+r*.7);ctx.closePath();ctx.fill();ctx.stroke();
 if(tile===2){
   ctx.fillStyle='#f6c071';ctx.beginPath();ctx.moveTo(cx-r,cy);ctx.lineTo(cx-r*.2,cy-r);
   ctx.lineTo(cx+r,cy-r*.2);ctx.lineTo(cx+.18*r,cy+.32*r);ctx.closePath();ctx.fill();
   line([[cx-r*.5,cy+r*.7],[cx+.18*r,cy+.32*r],[cx+r,cy-r*.2]],'#a66036',.9);
 }
 line([[cx,cy-r],[cx+r*.2,cy+r*.5]],'#fff8dc90');
 line([[cx-r*.75,cy+r*.15],[cx-r*.3,cy+r*.4]],'#665b456e',.6);
 line([[cx+r*.38,cy-r*.33],[cx+r*.64,cy-r*.35]],'#fff8dcaa',.7);}
if(tile===3 && vein?.naturalWidth) ctx.drawImage(vein,px+cell*.17,py+cell*.15,cell*.65,cell*.65);
  if(tile===4){const cx=px+cell/2,cy=py+cell/2;circle(cx,cy,cell*.29,'#e7c77e','#9a814c');line([[cx,cy-cell*.18],[cx+cell*.16,cy],[cx,cy+cell*.18],[cx-cell*.16,cy],[cx,cy-cell*.18]],'#8a744d',1.4);}
if(a.dig?.idx===y*11+x){ctx.fillStyle='#71846155';ctx.fillRect(px,py+cell*.83,cell*Math.min(1,a.dig.progress/(.65*E.hardness(a,x,y))),cell*.17);}}
if(a.y>0){
 const px=mx+(drawX+.5)*cell,py=my+(drawY-cam+.5)*cell,d=E.dirs[a.face];
 const lantern=ctx.createRadialGradient(px,py,cell*.08,px,py,cell*.7);
 lantern.addColorStop(0,'#ffdc8a92');lantern.addColorStop(1,'#ffdc8a00');
 circle(px,py,cell*.7,lantern,null);
 if(keeperArt.naturalWidth){
  const size=cell*.94,width=size*keeperArt.naturalWidth/keeperArt.naturalHeight;
  ctx.save();ctx.translate(px,py);if(d[0]<0)ctx.scale(-1,1);
  ctx.drawImage(keeperArt,-width/2,-size*.54,width,size);ctx.restore();
 }else{circle(px,py+cell*.14,cell*.23,'#829473');circle(px,py-cell*.18,cell*.19,'#d8b373');}
 if(a.dig){
  const swing=Math.sin(performance.now()/90)*cell*.1;
  line([[px,py],[px+d[0]*cell*.48+swing,py+d[1]*cell*.46]],'#68533f',1.7);
 }
 if(a.carrying)circle(px-cell*.24,py+cell*.16,cell*.12,'#ddbd70');
}
ctx.restore();
if(w>650){const lx=mx*.48;ctx.fillStyle='#77836b';ctx.textAlign='center';ctx.font='13px Georgia, serif';ctx.fillText(t('scene'+a.scene),lx,sky+48);ctx.font='11px Segoe UI';ctx.fillText(t('relicGoal',{n:a.relic.y}),lx,sky+72);line([[lx-35,sky+88],[lx+35,sky+89]],'#b1bba3');const mmx=mx+colsW+(w-mx-colsW)/2-22,mmy=sky+30,unit=Math.min(7,(h-sky-70)/depth);for(let y=1;y<=depth;y++)for(let x=0;x<11;x++){ctx.fillStyle=a.map[y*11+x]===0?'#fbfaf1':a.map[y*11+x]===4?'#b68c46':'#bbc3aa';ctx.fillRect(mmx+x*4,mmy+(y-1)*unit,3,unit-1);}ctx.fillStyle='#526e47';ctx.fillRect(mmx+a.x*4,mmy+(Math.max(1,a.y)-1)*unit,4,unit);}
}
function input(){let dir=[...touchDirs.values()].at(-1);if(!dir)for(const [key,value] of [['ArrowUp','up'],['w','up'],['ArrowDown','down'],['s','down'],['ArrowLeft','left'],['a','left'],['ArrowRight','right'],['d','right']])if(keys.has(key))dir=value;return {dir,fire:keys.has(' ')||firePointers.size>0||skyPointer!==null};}
function frame(now){const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;if(s&&view==='game'){E.tick(s,dt,input());for(const event of s.events.splice(0))notice(event.key,event);if(s.mode!=='playing'){if(s.mode==='won'&&!completed.includes(s.scene))completed.push(s.scene);save();show('result');}saveClock+=dt;if(saveClock>1){save();saveClock=0;}}
if(noticeTime>0&&view==='game'){noticeTime-=dt;if(noticeTime<=0){noticeKey='';$('notice').textContent='';}}updateHUD();draw();requestAnimationFrame(frame);}
function pointerHold(b,kind,value){b.addEventListener('pointerdown',ev=>{if(view!=='game')return;ev.preventDefault();b.setPointerCapture(ev.pointerId);b.classList.add('held');if(kind==='dir')touchDirs.set(ev.pointerId,value);else firePointers.add(ev.pointerId);});const end=ev=>{touchDirs.delete(ev.pointerId);firePointers.delete(ev.pointerId);b.classList.remove('held');};b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);b.addEventListener('lostpointercapture',end);}
document.querySelectorAll('[data-dir]').forEach(b=>pointerHold(b,'dir',b.dataset.dir));pointerHold($('tool'),'fire');
function aimAt(ev){const r=canvas.getBoundingClientRect(),x=(ev.clientX-r.left)/geometry.w*1000,y=(ev.clientY-r.top)/geometry.sky*200;if(s&&s.y===0)E.aim(s,Math.atan2(y-174,x-500));}
canvas.addEventListener('pointerdown',ev=>{if(view!=='game'||!s||s.y!==0||ev.clientY-canvas.getBoundingClientRect().top>geometry.sky)return;ev.preventDefault();canvas.setPointerCapture(ev.pointerId);skyPointer=ev.pointerId;aimAt(ev);});canvas.addEventListener('pointermove',ev=>{if(skyPointer===ev.pointerId)aimAt(ev);});for(const k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,ev=>{if(skyPointer===ev.pointerId)skyPointer=null;});
window.addEventListener('keydown',ev=>{if(ev.key==='Escape'||ev.key.toLowerCase()==='p'){ev.preventDefault();if(view==='game'&&s)show('pause');else if(view==='pause'||view==='shop')hide();else if(view==='help')previousView==='game'?hide():show(previousView);return;}if(view!=='game'){if(ev.key==='Tab'){const bs=[...$('dialogBody').querySelectorAll('button:not(:disabled),a')],first=bs[0],end=bs.at(-1);if(ev.shiftKey&&document.activeElement===first){ev.preventDefault();end.focus();}else if(!ev.shiftKey&&document.activeElement===end){ev.preventDefault();first.focus();}}return;}const key=ev.key.length===1?ev.key.toLowerCase():ev.key;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d',' '].includes(key)){ev.preventDefault();keys.add(key);}if(key==='r')E.returnHome(s);if(key==='e'&&s.y===0&&s.phase==='calm')show('shop');});
window.addEventListener('keyup',ev=>keys.delete(ev.key.length===1?ev.key.toLowerCase():ev.key));
$('return').onclick=()=>{if(view!=='game')return;if(s.y>0)E.returnHome(s);else E.startWave(s);save();};$('workshop').onclick=()=>{if(view!=='game')return;if(s.phase==='raid')E.pulse(s);else show('shop');};$('pause').onclick=()=>{if(!s||s.mode!=='playing')return;if(view==='game')show('pause');else if(view==='pause')hide();};$('help').onclick=()=>{if(view==='help'){previousView==='game'?hide():show(previousView);return;}previousView=view;show('help');};
function background(){clearInput();if(s&&view==='game'&&s.mode==='playing')show('pause');else if(s)save();}window.addEventListener('blur',background);document.addEventListener('visibilitychange',()=>{if(document.hidden)background();});window.addEventListener('pagehide',background);
window.addEventListener('boopland:languagechange',()=>{I.apply();updateHUD();if(view!=='game')renderDialog();if(noticeKey)$('notice').textContent=t(noticeKey,noticeData);});
// Read-only observation for repeatable browser QA; all play actions use normal inputs.
Object.defineProperty(window,'LampGame',{value:Object.freeze({inspect:()=>JSON.parse(JSON.stringify({state:s,view,geometry,completed,storageOK}))})});
resize();show('menu');requestAnimationFrame(frame);
})();

