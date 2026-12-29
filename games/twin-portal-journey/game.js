(function(){'use strict';
const $=s=>document.querySelector(s),E=TwinEngine,levels=TwinLevels,t=(k,v)=>BooplandI18n.t('twin.'+k,v),KEY='twin-portal-journey-v1';
let progress={version:1,unlocked:0,current:0,best:{},snapshot:null},storageOK=true;
if(!window.BooplandProgress)return;
const book=window.BooplandFeed?.storage ?? window.BooplandProgress({merge(next,other){
 if(other.version!==1)return;
 if(Number.isInteger(other.unlocked)&&other.unlocked>=0&&other.unlocked<levels.length)next.unlocked=Math.max(next.unlocked,other.unlocked);
 for(let i=0;i<levels.length;i++){
  const r=other.best?.[i];
  if(r&&Number.isFinite(r.time)&&r.time>=0&&Number.isFinite(r.placements)&&r.placements>=0&&(!next.best[i]||r.time<next.best[i].time))next.best[i]=r;
 }
}});
function readProgress(){
try{const p=JSON.parse(book.getItem(KEY));if(p&&p.version===1&&Number.isInteger(p.unlocked)&&p.unlocked>=0&&p.unlocked<18&&Number.isInteger(p.current)&&p.current>=0&&p.current<=p.unlocked&&p.best&&typeof p.best==='object'&&!Array.isArray(p.best)&&Object.entries(p.best).every(([k,v])=>/^([0-9]|1[0-7])$/.test(k)&&v&&Number.isFinite(v.time)&&v.time>=0&&Number.isFinite(v.placements)&&v.placements>=0))progress=p;}catch{storageOK=false;}
}
readProgress();
if (window.BooplandFeed) progress.current = progress.unlocked = window.BooplandFeed.pick(levels.length);
  let index=!progress.snapshot&&progress.best[progress.current]&&progress.current<17?Math.min(progress.unlocked,progress.current+1):progress.current,world=new E.World(levels[index]),selected=0,mode='intro',hintStep=0,showTrail=true,hover=null,aim={x:260,y:460},noticeUntil=0,noticeKey='',noticeArgs={},last=0,acc=0,frames=0,saveTicks=0,priorFocus=null;
if(progress.snapshot&&!world.restore(progress.snapshot))progress.snapshot=null;
const canvas=$('#canvas'),ctx=canvas.getContext('2d');let scale=1;
function save(passive=false){
 if(passive){
  if(mode!=='play')return;
  try{if(!window.BooplandFeed&&!book.canCheckpoint(KEY))return;}catch{storageOK=false;return;}
 }
 progress.current=index;progress.snapshot=world.won?null:world.snapshot();try{book.setItem(KEY,JSON.stringify(progress));storageOK=true;}catch{storageOK=false;}}
function notice(key,args={}){noticeKey=key;noticeArgs=args;$('#notice').textContent=t(key,args);noticeUntil=performance.now()+3800;}
const moving={left:new Set(),right:new Set()};
let charging=null,ignoreClickUntil=0;
function chargeStart(id){
 if(mode!=='play'||world.held<0||charging)return false;
 charging={id,at:world.tick,box:world.held};
 return true;
}
function strength(){
 if(!charging||world.held!==charging.box||world.tick-charging.at<27)return null;
 return Math.min(1,(world.tick-charging.at-27)/84);
}
function handleBox(power=null){
 if(mode!=='play')return;
 if(power===null)world.grab();else world.toss(power);
 events();header();save();
}
function chargeEnd(id,cancel=false){
 if(!charging||charging.id!==id)return;
 const power=strength(),same=world.held===charging.box;
 charging=null;
 if(!cancel&&same)handleBox(power);
}
function drawFlight(power){
 const path=world.flight(power),target=path.at(-1);
 if(!target)return;
 for(const p of path)oval(p.x,p.y,3,3,'#347876',null);
 if(target.rest)oval(target.x,target.y,15,15,null,'#347876',2);
 oval(world.player.x,world.player.y-42,26,5,'#fbf9ee','#54685d');
 line([[world.player.x-22,world.player.y-42],[world.player.x-22+44*power,world.player.y-42]],'#347876',5);
}
function moveInput(dir,id,down){
 if(down)moving[dir].add(id);else moving[dir].delete(id);
 world.input[dir]=moving[dir].size>0;
}
function release(){charging=null;moving.left.clear();moving.right.clear();world.input.left=world.input.right=false;}
let lastRoom, lastStats, lastTip;
function header(){
  const room=BooplandI18n.language+'/'+index;
  if(room!==lastRoom){
    lastRoom=room;
    document.title=t('title')+' · Boopland';
    $('#chapter').textContent=t('chapter',{n:levels[index].chapter+1,name:t('chapterNames'+levels[index].chapter)});
    $('#roomTitle').textContent=String(index+1).padStart(2,'0')+' / '+t('names'+index);
    $('#objective').textContent=t(levels[index].plates.length?'goalBox':'goal');
    lastTip=null;
  }
  const stats=Math.floor(world.time)+'s · ○◇ '+world.placements;
  if(stats!==lastStats){lastStats=stats;$('#stats').textContent=stats;}
  const tip=world.held>=0?'tossTip':'selectTip';
  if(tip!==lastTip){lastTip=tip;$('#tip').textContent=t(tip);$('#grab').setAttribute('aria-label',t(world.held>=0?'tossTip':'grab'));}
}
function setDoor(n){selected=n;$('#doorA').setAttribute('aria-pressed',String(n===0));$('#doorB').setAttribute('aria-pressed',String(n===1));}
function play(){
 if(mode==='intro'&&!window.BooplandFeed&&storageOK)try{
  if(!book.canCheckpoint(KEY)){
   readProgress();index=!progress.snapshot&&progress.best[progress.current]?Math.min(progress.current+1,progress.unlocked):progress.current;
   world=new E.World(levels[index]);if(progress.snapshot)world.restore(progress.snapshot);header();save();
  }
 }catch{storageOK=false;}
 if(world.won){modal(index===17?'final':'win');return;}mode='play';schedule();$('#pause').disabled=false;overlay(false);release();last=performance.now();acc=0;canvas.focus({preventScroll:true});if(!storageOK)notice('storage');}
function load(n){index=n;world=new E.World(levels[n]);hintStep=0;hover=null;$('#notice').textContent='';noticeUntil=0;noticeKey='';setDoor(0);header();save();play();}
// The header remains accessible while the covered controls are out of the tab order.
function overlay(open){
 $('#overlay').hidden=!open;
 $('.notebook').inert=open;
 $('footer').inert=open;
}
function modal(kind){release();acc=0;mode=kind;$('#pause').disabled=kind!=='pause';priorFocus=document.activeElement;overlay(true);$('#introArt').hidden=kind!=='intro'&&kind!=='final';$('#rooms').replaceChildren();$('#detail').textContent='';$('#secondary').hidden=false;$('#primary').hidden=false;$('#eyebrow').textContent=t('subtitle');const a=$('#primary'),b=$('#secondary');
 if(kind==='intro'){$('#modalTitle').textContent=t('title');$('#modalText').textContent=t('intro');$('#detail').textContent=t('controls')+'\n'+t('touchHelp');a.textContent=t(progress.snapshot?'resume':'start');a.onclick=play;b.textContent=t('book');b.onclick=()=>modal('book');}
 if(kind==='pause'){$('#modalTitle').textContent=t('paused');$('#modalText').textContent=t('pauseText');$('#detail').textContent=t('controls')+'\n'+t('rule');a.textContent=t('resume');a.onclick=play;b.textContent=t('retry');b.onclick=()=>load(index);}
 if(kind==='hint'){$('#modalTitle').textContent=t('hintTitle');$('#modalText').textContent=t('hints'+({link:'Link',fling:'Fling',relay:'Relay'}[levels[index].type])+hintStep);$('#detail').textContent=t('rule');a.textContent=t('close');a.onclick=play;b.textContent=t('hintMore');b.hidden=hintStep>=2;b.onclick=()=>{hintStep=Math.min(2,hintStep+1);modal('hint');};}
 if(kind==='book'){$('#modalTitle').textContent=t('book');$('#modalText').textContent=window.BooplandFeed?.saveNote ?? (storageOK?t('saved'):t('storage'));for(let n=0;n<18;n++){const bt=document.createElement('button');bt.textContent=String(n+1).padStart(2,'0')+(progress.best[n]?' ✓':'');bt.disabled=n>progress.unlocked;bt.className=(progress.best[n]?'done ':'')+(n===index?'current':'');bt.setAttribute('aria-label',t('room',{n:n+1})+' '+t('names'+n)+(bt.disabled?' · '+t('locked'):''));bt.title=t('names'+n);bt.onclick=()=>load(n);$('#rooms').append(bt);}a.textContent=t('back');a.onclick=play;b.hidden=true;}
 if(kind==='win'){$('#modalTitle').textContent=t('win');$('#modalText').textContent=t('winText');$('#detail').textContent=t('record',{time:world.time.toFixed(1),count:world.placements,warps:world.transfers});a.textContent=t(index===17?'revisit':'next');a.onclick=()=>index===17?modal('final'):load(index+1);b.textContent=t('retry');b.onclick=()=>load(index);}
 if(kind==='final'){$('#modalTitle').textContent=t('complete');$('#modalText').textContent=t('completeText');a.textContent=t('revisit');a.onclick=()=>modal('book');b.hidden=true;}
 if(kind==='pause'||kind==='intro')GamePace.mount($('#detail'));
 requestAnimationFrame(()=>a.focus({preventScroll:true}));}
function events(){for(const ev of world.events.splice(0)){if(ev.type==='invalid')notice(ev.reason);if(ev.type==='placed')notice(world.portals.every(Boolean)?'paired':'placed',{door:t(ev.index?'doorB':'doorA')});if(ev.type==='grab'&&!$('#tip').getClientRects().length)notice('tossTip');if(ev.type==='drop')notice('dropped');if(ev.type==='fall')notice('fall');if(ev.type==='boxReset')notice('boxReset');if(ev.type==='win'){progress.unlocked=Math.max(progress.unlocked,Math.min(17,index+1));const old=progress.best[index];if(!old||world.time<old.time)progress.best[index]={time:world.time,placements:world.placements};save();modal(index===17?'final':'win');}}}
function line(points,color='#54685d',width=1.5,dash=[]){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke();ctx.setLineDash([]);}
function oval(x,y,rx,ry,fill,stroke='#52675c',w=1.5){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}}
function poly(p,fill,stroke='#52675c',w=1.5){ctx.beginPath();p.forEach((v,i)=>i?ctx.lineTo(...v):ctx.moveTo(...v));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}}
function arrow(x,y,n,color,size=24){line([[x,y],[x+n.x*size,y+n.y*size]],color,2);const tx=-n.y,ty=n.x;line([[x+n.x*(size-6)+tx*5,y+n.y*(size-6)+ty*5],[x+n.x*size,y+n.y*size],[x+n.x*(size-6)-tx*5,y+n.y*(size-6)-ty*5]],color,2);}
function drawDoor(p,i,ghost=false){
 if(!p)return;
 const n=p.n, ink=i?'#a65335':'#396a78', rim=i?'#edab65':'#86c1c6';
 ctx.save();
 ctx.globalAlpha=ghost?.56:1;
 // Local x follows the wall and negative y faces out of the opening.
 ctx.translate(p.x,p.y);
 ctx.rotate(Math.atan2(n.x,-n.y));
 if(i){
  poly([[-49,0],[-1,-14],[49,0],[0,13]],rim,ink,2.6);
  poly([[-39,0],[0,-8],[39,0],[0,8]],'#fff4ce',ink,1.4);
  line([[-38,-2],[0,-12],[29,-3]],'#ffebae',2);
 }else{
  oval(0,0,49,11,rim,ink,2.6);
  oval(0,0,41,6.2,'#e4f8f2',ink,1.5);
  line([[-35,-5],[-20,-8],[2,-9],[21,-8]],'#fff9df',1.6);
 }
 // Brass stitches follow each rim and remain visible on vertical walls.
 for(let x=-32;x<=32;x+=8){
  const d=i?11*(1-Math.abs(x)/49):8.6*Math.sqrt(1-(x/49)**2);
  for(const side of [-1,1])oval(x,d*side,1.25,1.1,'#fff0b4',ink,.55);
 }
 for(const side of [-1,1]){
  const x=side*28;
  line([[x-3,-21],[x,-26],[x+3,-21],[x,-16],[x-3,-21]],ink,1.35);
 }
 arrow(0,-16,{x:0,y:-1},ink,18);
 ctx.restore();
}
const cratePrint = new Image();
cratePrint.src = './crate.webp';
const mailbox=new Image();
const courier=['rest','runner','step','leap'].map(name=>{
 const image=new Image();
 image.src='./'+name+'.webp';
 return image;
});
mailbox.src='./mailbox.webp';
function drawCrate(b){
 if(cratePrint.naturalWidth){ctx.drawImage(cratePrint,b.x-16,b.y-16,32,32);return;}
 ctx.save();ctx.translate(b.x,b.y);poly([[-14,-14],[13,-15],[15,13],[-14,14]],'#dfcba8','#7d755f');poly([[-10,-9],[9,-10],[10,9],[-10,10]],'#eadbbd','#a19578',1);line([[-9,9],[8,-9]],'#ad9a79');line([[-6,10],[10,-6]],'#c0ad88',.8);
 line([[-8,-10],[-5,-4],[-5,0]],'#b59e74',.75);line([[6,4],[8,7]],'#a99772',.75);oval(0,0,3,5,'#8f9e7b',null);ctx.restore();}
function drawPlayer(p){
 ctx.save();ctx.translate(p.x,p.y);ctx.scale(world.face,1);
 const walking=Math.abs(p.vx)>15;
 const frame=!p.ground?3:walking?1+Math.floor(world.time*9)%2:0;
 const sprite=courier[frame];
 const ink='#5c573d';
 if(p.ground)oval(-1,17,16,2.2,'#64452932',null);
 if(sprite.naturalWidth){
  // Anchor every pose at the soles so only the jump changes the baseline.
  const height=[55,54,55,51][frame],width=height*sprite.width/sprite.height;
  ctx.drawImage(sprite,-width/2,18-height,width,height);
  ctx.restore();return;
 }
 const stride=walking?Math.sin(world.time*17)*3:0;
 // Boots and canvas mailbag stay behind the coat.
 line([[-6,9],[-10+stride,16],[-6+stride,16]],'#46533f',4);
 line([[5,10],[9-stride,16],[12-stride,16]],'#46533f',4);
 poly([[-17,-5],[-8,-7],[-8,9],[-18,9]],'#b9804e','#775131',1.6);
 line([[-17,-2],[-14,1],[-10,-2]],'#f1cb8c',1.5);
 poly([[-11,-5],[11,-5],[9,12],[-10,11]],'#9eaf67',ink,1.8);
 line([[-9,0],[6,10]],'#886242',2);
 line([[-10,10],[7,11]],'#667749',2);
 oval(11,3,3.1,4,'#f2d299',ink);
 oval(2,-9,12,9.4,'#ffe3ad',ink,1.6);
 oval(8,-10,1.7,2.3,'#523a2d',null);
 oval(3,-6,2.6,1.6,'#e69264',null);
 line([[8,-5],[11,-6]],'#885036',1.2);
 line([[0,-19],[-1,-25],[3,-29]],'#607640',2);
 oval(5,-28,5.8,3.1,'#93aa55',ink,1.3);
 poly([[-13,-14],[-8,-22],[5,-23],[14,-15]],'#9bb96b',ink,1.7);
 line([[-12,-14],[6,-15],[16,-14]],ink,2.3);
 line([[-9,-17],[-6,-20],[0,-21]],'#dfe4a9',1.4);
 ctx.restore();
}
function drawMailbox(goal){
 const ink='#77543e',open=world.gateOpen;
 ctx.save();ctx.translate(goal.x,goal.y+goal.h/2);
 oval(0,-1,19,3,'#70482133',null);
 if(mailbox.naturalWidth){
  ctx.save();
  if(!open)ctx.globalAlpha=.58;
  ctx.drawImage(mailbox,-29,-74,60,74);
  ctx.restore();
 }else{
 poly([[-4,0],[-5,-40],[4,-39],[3,0]],'#ba8855',ink,1.8);
 line([[-2,-2],[-3,-32]],'#edc994',1.5);
 poly([[-21,-29],[-21,-52],[-16,-61],[-9,-65],[13,-64],[21,-56],[22,-30]],open?'#d77f56':'#b7b09b',ink,2);
 line([[-15,-58],[-10,-61],[10,-61]],'#f7d6ab',1.6);
 line([[-13,-53],[12,-53]],'#704530',4);
 poly([[-10,-46],[9,-46],[10,-34],[-10,-34]],'#ffefd1',ink,1);
 line([[-9,-45],[0,-39],[9,-45]],ink,1.4);
 line([[16,-46],[16,-77]],ink,2.5);
 poly([[16,-77],[31,-73],[16,-67]],open?'#efaf44':'#b7af92',ink,1.4);
 }
 oval(0,-16,10,10,open?'#67814f':'#927867','#fff9df',1.8);
 if(open)line([[-5,-16],[-1,-12],[6,-20]],'#fffef2',3);
 else{oval(0,-18,3,4,null,'#fff9ef',2);line([[-3,-14],[3,-14]],'#fff9ef',5);}
 ctx.restore();
}
const grainPrint = typeof Image === "function" ? new Image() : null;
  if (grainPrint) grainPrint.src = "./../../assets/paper-play/oak.webp";

    function draw(){const dpr=Math.min(devicePixelRatio||1,2);ctx.setTransform(canvas.width/900,0,0,canvas.width/900,0,0);ctx.clearRect(0,0,900,500);const l=levels[index];
 ctx.fillStyle='#f9f7ee';ctx.fillRect(0,0,900,500);
    for(let x=0;x<900;x+=25)line([[x,0],[x,500]],'#9bab960c',.6);for(let y=0;y<500;y+=25)line([[0,y],[900,y]],'#9bab960c',.6);
 ctx.font='11px Georgia';ctx.fillStyle='#8b9a86';ctx.fillText('BOOPLAND · '+String(index+1).padStart(2,'0')+' / 18',24,31);line([[24,38],[173,38]],'#bdc8b6',.8);ctx.fillStyle='#a9b49e';ctx.font='italic 12px Georgia';ctx.fillText('○  ↔  ◇',24,56);
 for(const r of l.solids){const x=r.x-r.w/2,y=r.y-r.h/2;ctx.fillStyle='#dce3d3';ctx.fillRect(x,y,r.w,r.h);ctx.save();ctx.beginPath();ctx.rect(x,y,r.w,r.h);ctx.clip();
    if (grainPrint?.naturalWidth) {
      ctx.save(); ctx.globalAlpha *= 0.65;
      ctx.drawImage(grainPrint,x,y,r.w,r.h);
      ctx.restore();
    }
    for(let q=x-r.h;q<x+r.w;q+=15)line([[q,y+r.h],[q+r.h,y]],'#b7c3ad55',.8);ctx.restore();line([[x,y+r.h],[x,y],[x+r.w,y],[x+r.w,y+r.h]],'#7a8e75',1.7);line([[x+3,y+4],[x+r.w-3,y+3]],'#a6b49a',.8);}
 for(const s of l.surfaces){
  ctx.save();ctx.translate(s.x,s.y);ctx.rotate(Math.atan2(s.n.x,-s.n.y));
  const h=s.len/2;
  poly([[-h,-5],[h,-5],[h,6],[-h,6]],'#fffef8','#697557',1.75);
  for(let u=-h+4;u<h-7;u+=13)line([[u,4],[u+6,-3]],'#889578',2);
  ctx.restore();
 }
 for(let i=0;i<l.plates.length;i++){const a=l.plates[i],on=world.plates[i];line([[a.x-a.w/2,a.y-3],[a.x+a.w/2,a.y-3]],on?'#627d57':'#b59b79',7);oval(a.x,a.y-9,11,4,on?'#95b581':'#d9ccb3','#637b5f',1);line([[a.x-7,a.y-8],[a.x+8,a.y-11]],'#627b59',1);if(l.gate)line([[a.x,a.y+10],[l.gate.x,a.y+10],[l.gate.x,l.gate.y+l.gate.h/2]],on?'#8fae77':'#b1b7a3',1,[4,5]);}
 if(l.gate&&!world.gateOpen){const g=l.gate;for(let y=g.y-g.h/2;y<g.y+g.h/2;y+=10)line([[g.x-6,y],[g.x+6,y+5]],'#9c8772',3);line([[g.x-10,g.y-g.h/2],[g.x+10,g.y-g.h/2]],'#6f8168',3);}
 drawMailbox(l.goal);
 if(showTrail){for(let i=1;i<world.trace.length;i++){const a=world.trace[i-1],b=world.trace[i];if(Math.hypot(a.x-b.x,a.y-b.y)<70)line([[a.x,a.y],[b.x,b.y]],'#91a6a36b',1.4);}const p=world.player;if(!p.ground&&Math.hypot(p.vx,p.vy)>240){const points=[];for(let tt=0;tt<.45;tt+=.035)points.push([p.x+p.vx*tt,p.y+p.vy*tt+.5*E.G*tt*tt]);line(points,'#b49b7966',1.1,[3,5]);}}
 const power=strength();
 if(power!==null&&mode==='play')drawFlight(power);
 world.portals.forEach((p,i)=>drawDoor(p,i));world.boxes.forEach(drawCrate);drawPlayer(world.player);
 if(hover&&mode==='play'){ctx.save();ctx.beginPath();ctx.arc(world.player.x,world.player.y,460,0,Math.PI*2);ctx.strokeStyle='#849b7d55';ctx.lineWidth=1;ctx.setLineDash([5,8]);ctx.stroke();ctx.restore();const c=world.candidate(hover.x,hover.y);if(c.ok&&Math.hypot(c.p.x-world.player.x,c.p.y-world.player.y)<=460)drawDoor(c.p,selected,true);else{line([[hover.x-5,hover.y-5],[hover.x+5,hover.y+5]],'#b57970',2);line([[hover.x+5,hover.y-5],[hover.x-5,hover.y+5]],'#b57970',2);}}
 // Pencilled wind ribbons in the open seams mark harmless retry areas.
 if(l.type==='fling'){line([[405,487],[425,480],[445,486],[465,480],[485,486]],'#b7beb1',1,[2,3]);}
 if(!$('#aimLens').hidden&&hover){const lc=$('#aimLens').getContext('2d'),d=canvas.width/(900*scale),sample=42*d;lc.fillStyle='#f8f5ea';lc.fillRect(0,0,192,192);lc.drawImage(canvas,hover.x*scale*d-sample/2,hover.y*scale*d-sample/2,sample,sample,0,0,192,192);lc.strokeStyle='#42564e';lc.lineWidth=1;lc.beginPath();lc.moveTo(83,96);lc.lineTo(109,96);lc.moveTo(96,83);lc.lineTo(96,109);lc.stroke();}
}
function resize(){const r=$('#stage').getBoundingClientRect();scale=Math.min(r.width/900,r.height/500);
 const margin=(r.height-500*scale)/2;
 $('#stage').classList.toggle('wide-margin',r.width-900*scale>245);
 $('#stage').style.setProperty('--letter-size',Math.max(0,Math.min(92,margin-12))+'px');const d=Math.min(devicePixelRatio||1,2);canvas.style.width=900*scale+'px';canvas.style.height=500*scale+'px';canvas.width=Math.round(900*Math.max(1,scale*d));canvas.height=Math.round(500*Math.max(1,scale*d));draw();}new ResizeObserver(resize).observe($('#stage'));
function point(ev){const r=canvas.getBoundingClientRect();return{x:(ev.clientX-r.x)/r.width*900,y:(ev.clientY-r.y)/r.height*500};}
function lens(ev){if(ev.pointerType!=='touch')return;const r=$('#stage').getBoundingClientRect();const el=$('#aimLens');el.hidden=false;el.style.left=Math.max(2,Math.min(r.width-98,ev.clientX-r.x-48))+'px';el.style.top=Math.max(2,ev.clientY-r.y-110)+'px';}
canvas.addEventListener('pointerdown',ev=>{if(mode!=='play')return;ev.preventDefault();canvas.setPointerCapture(ev.pointerId);hover=point(ev);lens(ev);});canvas.addEventListener('pointermove',ev=>{if(mode==='play'){hover=point(ev);if(ev.buttons)lens(ev);}});canvas.addEventListener('pointerup',ev=>{if(mode==='play'){const p=point(ev);world.place(selected,p.x,p.y);events();header();save();}hover=null;$('#aimLens').hidden=true;});canvas.addEventListener('pointercancel',()=>{hover=null;$('#aimLens').hidden=true;});canvas.addEventListener('pointerleave',ev=>{if(!ev.buttons)hover=null;});canvas.addEventListener('contextmenu',ev=>ev.preventDefault());
for(const dir of ['left','right']){
 const el=$('#'+dir);
 el.addEventListener('keydown',e=>{
   if(mode!=='play'||e.ctrlKey||e.altKey||e.metaKey||!['Enter','Space'].includes(e.code))return;
   e.preventDefault();
   if(!e.repeat)moveInput(dir,e.code,true);
 });
 el.addEventListener('keyup',e=>{if(['Enter','Space'].includes(e.code))moveInput(dir,e.code,false);});
 el.addEventListener('blur',()=>{for(const key of ['Enter','Space'])moveInput(dir,key,false);});
 el.addEventListener('pointerdown',e=>{
  if(mode!=='play')return;
  e.preventDefault();el.setPointerCapture(e.pointerId);moveInput(dir,e.pointerId,true);
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture']){
  el.addEventListener(type,e=>moveInput(dir,e.pointerId,false));
 }
}
$('#jump').onclick=()=>{if(mode==='play')world.jump();};
const grabButton=$('#grab');
grabButton.addEventListener('pointerdown',e=>{
 if(e.button===0&&chargeStart(e.pointerId))grabButton.setPointerCapture(e.pointerId);
});
grabButton.addEventListener('pointerup',e=>{
 if(charging?.id!==e.pointerId)return;
 ignoreClickUntil=performance.now()+400;
 chargeEnd(e.pointerId);
});
for(const event of ['pointercancel','lostpointercapture'])grabButton.addEventListener(event,e=>chargeEnd(e.pointerId,true));
grabButton.addEventListener('contextmenu',e=>e.preventDefault());
grabButton.onclick=e=>{
 if(charging||e.detail&&performance.now()<ignoreClickUntil)return;
 handleBox();
};
$('#doorA').onclick=()=>setDoor(0);$('#doorB').onclick=()=>setDoor(1);$('#hint').onclick=()=>modal('hint');$('#pause').onclick=()=>mode==='play'?modal('pause'):play();$('#menu').onclick=()=>modal('book');$('#reset').onclick=()=>load(index);$('#trail').onclick=()=>{showTrail=!showTrail;$('#trail').setAttribute('aria-pressed',String(showTrail));};
document.addEventListener('keydown',ev=>{if(ev.ctrlKey||ev.metaKey||ev.altKey)return;const k=ev.key.toLowerCase();if(k==='escape'){if(ev.repeat)return;if(mode==='play')modal('pause');else if(mode!=='intro'&&mode!=='win'&&mode!=='final')play();return;}if(mode!=='play'){if(ev.key==='Tab'){const els=[...document.querySelectorAll('header a,header button:not([disabled]),#overlay button:not([disabled]):not([hidden]),.game-pace select')].filter(x=>x.getClientRects().length);const a=els.indexOf(document.activeElement);if(ev.shiftKey&&a<=0){ev.preventDefault();els.at(-1)?.focus();}else if(!ev.shiftKey&&a===els.length-1){ev.preventDefault();els[0]?.focus();}}return;}
 // Only the playfield owns jump and portal placement. Leave focused UI controls
 // their native activation, especially the pause button and the speed selector.
 if(ev.target.closest?.('select,input,textarea')||
    ((k===' '||k==='enter')&&ev.target.closest?.('button,a')))return;
 if(['arrowleft','arrowright','arrowup',' ','a','d','w','e','1','2','r','i','j','k','l','enter'].includes(k))ev.preventDefault();if(k==='arrowleft'||k==='a')moveInput('left',k,true);if(k==='arrowright'||k==='d')moveInput('right',k,true);if(!ev.repeat&&(k===' '||k==='w'||k==='arrowup'))world.jump();if(!ev.repeat&&k==='e'&&!charging&&!chargeStart('e'))handleBox();if(k==='1')setDoor(0);if(k==='2')setDoor(1);if(!ev.repeat&&k==='r')load(index);if('ijkl'.includes(k)&&k.length===1){aim.x=Math.max(0,Math.min(900,aim.x+(k==='l'?10:k==='j'?-10:0)));aim.y=Math.max(0,Math.min(500,aim.y+(k==='k'?10:k==='i'?-10:0)));hover={...aim};}if(!ev.repeat&&k==='enter'){world.place(selected,aim.x,aim.y);events();}});
document.addEventListener('keyup',ev=>{const k=ev.key.toLowerCase();if(k==='e')chargeEnd('e');if(k==='arrowleft'||k==='a')moveInput('left',k,false);if(k==='arrowright'||k==='d')moveInput('right',k,false);});
window.addEventListener('blur',()=>{release();save(true);if(mode==='play')modal('pause');});document.addEventListener('visibilitychange',()=>{if(document.hidden){release();save(true);if(mode==='play')modal('pause');}last=performance.now();acc=0;});window.addEventListener('pagehide',()=>save(true));window.addEventListener('boopland:languagechange',()=>{header();if(mode!=='play')modal(mode);if(noticeUntil)$('#notice').textContent=t(noticeKey,noticeArgs);schedule();});
let scheduled=false;
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(frame);}}
for(const art of [cratePrint,mailbox,...courier,grainPrint])art?.addEventListener('load',schedule);
function frame(now){scheduled=false;const elapsed=last?Math.min(.08,(now-last)/1000):0;last=now;if(mode==='play'){acc+=elapsed * GamePace.rate;while(acc>=E.DT){world.step();acc-=E.DT;events();if(mode!=='play'){acc=0;break;}}if(++saveTicks>120){save(true);saveTicks=0;}}if(noticeUntil&&now>noticeUntil){$('#notice').textContent='';noticeUntil=0;}if(++frames%8===0||mode!=='play')header();draw();if(mode==='play')schedule();}
header();modal('intro');schedule();
// Read-only state aids reproducible browser verification; no teleport/solve hooks.
window.TwinGame=Object.freeze({inspect:()=>({mode,index,selected,unlocked:progress.unlocked,won:world.won,gateOpen:world.gateOpen,plates:[...world.plates],storageOK,...world.snapshot()}),worldPoint:(x,y)=>{const r=canvas.getBoundingClientRect();return{x:r.x+x/900*r.width,y:r.y+y/500*r.height};}});
})();





