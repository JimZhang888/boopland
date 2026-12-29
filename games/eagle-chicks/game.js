(() => {
'use strict';
// A failed dependency leaves the shared loader in charge of retry and exit.
if(!window.Chase||!window.Birds||!window.BooplandI18n||BooplandI18n.t('title')==='title')return;
const {Flight,levels,modes,STEP,clamp,dist,lerp,dir,add}=Chase;
const {sin,cos,PI,min,max,abs}=Math;
const $=s=>document.querySelector(s);
const t=(key,n)=>BooplandI18n.t(key,{n});
const page=$('#page'), ctx=page.getContext('2d'), reduced=matchMedia('(prefers-reduced-motion: reduce)');
const saveKey='boopland:eagle-chicks:v1';
const stageOK=i=>Number.isInteger(i)&&i>=0&&i<levels.length;
const countOK=n=>Number.isSafeInteger(n)&&n>=0&&n<1e8;
const pointOK=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&abs(p.x)<2000&&abs(p.y)<2000;
const read=()=>{
  try{return JSON.parse((window.BooplandFeed?.storage??window.BooplandStorage??localStorage).getItem(saveKey))||{}}
  catch{return {}}
};
const records=data=>levels.map((_,i)=>data?.[i]===2?2:data?.[i]===1?1:0);
const old=read();
const book={
  mode:modes.includes(old.mode)?old.mode:'hen',
  hen:records(old.hen),eagle:records(old.eagle),
  home:stageOK(old.home)?old.home:0,air:stageOK(old.air)?old.air:0,
  drill:old.drill===1?1:0,best:countOK(old.best)?old.best:0
};
book.home=window.BooplandFeed?.pick(levels.length)??book.home;
function restore(d){
  if(!d||d.mode!==book.mode||!stageOK(d.index)||![0,1].includes(d.drill))return;
  if(!((d.w===480&&d.h===574)||(d.w===574&&d.h===480)))return;
  if(!['aim','bait','lock','feint','dive','run','after'].includes(d.phase))return;
  if(!['','block','catch','miss'].includes(d.result))return;
  if(![d.count,d.score,d.shots,d.perfect].every(countOK)||!Number.isSafeInteger(d.seed))return;
  if(d.count<4||d.count>8||d.score>d.shots||d.perfect>d.score)return;
  if(!Array.isArray(d.chicks)||d.chicks.length!==d.count||!d.chicks.every(pointOK))return;
  if(!['hen','target','eagle','center','origin','lock','sight','base'].every(k=>pointOK(d[k])))return;
  if(d.phase==='dive'&&d.mode==='eagle'&&!pointOK(d.intercept))return;
  if(d.phase==='after'&&!pointOK(d.impact))return;
  if(['run','feint'].includes(d.phase)&&!pointOK(d.perch))return;
  if(d.phase==='run'&&(!pointOK(d.runFrom)||(d.mode!=='eagle'&&
      (!Array.isArray(d.runPath)||d.runPath.length!==3||!d.runPath.every(pointOK)))))return;
  if(!Array.isArray(d.trail)||d.trail.length<2||d.trail.length>1800||
    !d.trail.every((p,i)=>pointOK(p)&&Number.isFinite(p.s)&&(!i||p.s>d.trail[i-1].s)))return;
  if(!['gap','radius','angle','turn','time','phaseTime','duration','walk','tailS','warning','side'].every(k=>
    Number.isFinite(d[k])&&abs(d[k])<1e10))return;
  if(d.tailS<d.trail[0].s||d.walk-d.tailS>3800||d.walk-d.tailS<60||
    ![43,50].includes(d.gap)||d.time<0||d.turn!==-1||
    typeof d.fake!=='boolean'||typeof d.clean!=='boolean'||d.warning<=0||d.warning>4||
    d.mode==='eagle'&&d.shots>5||d.mode==='hen'&&d.shots>3)return;
  if(d.radius!==147||d.duration<0||d.duration>6||d.phaseTime<0||
    (d.duration===0&&!(d.phase==='aim'&&d.mode==='eagle'))||d.walk!==d.trail.at(-1).s)return;
  if(d.burst!==undefined && (!Number.isFinite(d.burst)||d.burst<0||d.burst>.52))return;
  if(d.spent!==undefined && typeof d.spent!=='boolean')return;
  const restored=new Flight(d.mode,d.index,d.w>d.h,d.seed,d.drill);
  // Never copy methods, accessors or arbitrary properties out of storage.
  for(const k of [...Object.keys(restored),'runPath','runFrom','impact','perch','intercept'])if(Object.hasOwn(d,k))restored[k]=d[k];
  return restored;
}
function save(){
  try{
    const storage=window.BooplandFeed?.storage??window.BooplandStorage??localStorage;
    // A second tab may have earned a star while this one was suspended.
    const latest=read();
    for(const k of ['hen','eagle']){
      const scores=records(latest[k]);book[k]=book[k].map((n,i)=>max(n,scores[i]));
    }
    if(countOK(latest.best))book.best=max(latest.best,book.best);
    storage.setItem(saveKey,JSON.stringify({...book,run:g.phase==='ready'||g.finished?null:g}));
  }catch{/* Play remains available in private or full storage. */}
}
let g=restore(old.run),dialog='',panelOrigin,actionAfter;
let lastTap=null,drag=null,keyboard=false,keys=new Set(),keyAim=false;
let width=1,height=1,scale=1,rotated=false,dpr=1;
let lastFrame=0,debt=0,age=0,savedAt=0,refresh=0,raf=0;
let wing=0,face=-1,previousX=0,previousY=0,moveAmount=0,hop=0;
let lastHud='',lastCue='',lastMode='';
const area=$('#field');
function resetInput(){
  const id=drag?.id;drag=lastTap=null;
  if(id!=null&&page.hasPointerCapture(id))page.releasePointerCapture(id);
  keys.clear();keyAim=false;debt=0;lastFrame=0;
}
function launch(mode,index,drill=book.drill){
  const switched=!!g;
  resetInput();
  if(mode==='hen')book.home=stageOK(index)?index:book.home;
  if(mode==='eagle')book.air=stageOK(index)?index:book.air;
  book.mode=mode;book.drill=drill;
  g=new Flight(mode,mode==='eagle'?book.air:mode==='hen'?book.home:0,area.clientWidth>area.clientHeight,undefined,drill);
  savedAt=age=wing=moveAmount=hop=0;face=-1;previousX=g.hen.x;previousY=g.hen.y;
  lastHud=lastCue=lastMode='';
  hideDialog();sync();resize();save();wake();
  if(switched)page.focus({preventScroll:true});
}
function resize(){
  if(!g)return;
  width=area.clientWidth;height=area.clientHeight;
  dpr=min(2.5,window.devicePixelRatio||1);
  page.width=max(1,Math.round(width*dpr));page.height=max(1,Math.round(height*dpr));
  rotated=(g.w>g.h)!==(width>height);
  scale=max(.01,min(width/(rotated?g.h:g.w),height/(rotated?g.w:g.h)));
  draw();
}
// Rotate the entire world, including its stored trail, without rotating faces.
function view(p){return rotated?{x:g.h-p.y,y:p.x}:p}
function world(p){return rotated?{x:p.y,y:g.h-p.x}:p}
function pointer(e){
  const r=page.getBoundingClientRect();
  return world({x:(e.clientX-r.left-width/2)/scale+(rotated?g.h:g.w)/2,
    y:(e.clientY-r.top-height/2)/scale+(rotated?g.w:g.h)/2});
}
function unit(x,y){return rotated?{x:y,y:-x}:{x,y}}
function icon(canvas,name,action=0){
  const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  c.clearRect(0,0,w,h);c.save();c.translate(w/2,h*.51);
  const size={eagle:.59,hen:.67,chick:1,drill:2.15}[name]*min(w/136,h/112);
  c.scale(size,size);
  if(name==='eagle'){c.translate(6,22);Birds.eagle(c,.2,.2)}
  else if(name==='hen'){c.scale(-1,1);Birds.hen(c,action,.5)}
  else if(name==='chick'){c.scale(-1,1);Birds.chick(c,0,.76)}
  else Birds.feather(c,'#f4c567','#94613b');
  c.restore();
}
function tally(){
  const canvas=$('#tally canvas'), c=canvas.getContext('2d');
  const continuous=g.mode==='drill'||g.mode==='endless';
  canvas.width=continuous?100:300;
  canvas.style.width=continuous?'34px':'';
  $('#tally b').textContent=continuous?'× '+g.score:'';
  $('#tally').setAttribute('aria-label',t('points',g.score));
  c.clearRect(0,0,300,84);
  for(let i=0;i<(continuous?1:3);i++){
    c.save();c.translate(53+95*i,46);c.rotate(-.05+i*.05);c.scale(1.99,1.99);
    if(continuous||i<g.score)Birds.feather(c,'#edb954','#9e682f');
    else Birds.feather(c,'#f6efdc','#b7a88b');
    c.restore();
  }
}
function sync(){
  const stage=g.mode==='drill'?t(g.drill?'fake':'direct'):g.mode==='endless'?t('endless'):t('level',g.index+1);
  const hud=[stage,g.mode,g.count,g.score,g.shots].join('-');
  if(lastHud!==hud){
    lastHud=hud;
    $('#stage span').textContent=stage;
    $('#stage').setAttribute('aria-label',stage+' · '+(g.mode==='drill'?t(g.drill?'direct':'fake'):t('levels')));
    $('#stage').title=g.mode==='drill'?t(g.drill?'direct':'fake'):t('levels');
    const left=g.hunting?5-g.shots:g.count;
    $('#flock b').textContent='×'+left;
    $('#flock').setAttribute('aria-label',t(g.hunting?'left':'chicks',left));
    icon($('#flock canvas'),g.hunting?'eagle':'chick');tally();
    $('#note').textContent=window.BooplandFeed?.saveNote||'';
  }
  const mode=g.mode==='endless'?'hen':g.mode;
  if(lastMode!==mode){
    lastMode=mode;
    document.querySelectorAll('[data-mode]').forEach(b=>{
      b.setAttribute('aria-pressed',String(b.dataset.mode===mode));icon(b.querySelector('canvas'),b.dataset.mode);
    });
  }
  $('#pause').disabled=g.finished||g.phase==='ready';
  let key='',color='';
  if(g.phase==='ready')key=g.hunting?'hunt':g.mode==='drill'?'train':g.mode==='endless'?'guardLine':'guard';
  else if(g.phase==='after'||g.finished){
    key=g.hunting&&g.result==='block'?'denied':!g.hunting&&g.result==='catch'?'taken':g.result;
    color=['catch','block'].includes(key)?'green':'red';
  }else if(g.phase==='run')key='run';
  else if(g.phase==='feint'){key='feint';color='red'}
  else if(g.hunting)key=keyboard?'keyLead':'lead';
  else if(g.aligned){key='hold';color='green'}
  else if(!g.spent&&g.aiming&&g.phaseTime>.38)key='dashCue';
  else {key=g.aiming?'guardLine':'dive';color='red'}
  if(lastCue!==key){
    $('#cue').textContent=t(key);$('#cue').dataset.color=color;lastCue=key;
  }
}

function entry(label,fn,styles='',root=$('#actions')){
  const b=document.createElement('button');b.textContent=label;b.className=styles;b.onclick=fn;root.append(b);
  return b;
}
function paragraph(text,tag='p'){
  const p=document.createElement(tag);p.textContent=text;$('#details').append(p);return p;
}
function illustration(win){
  const cv=document.createElement('canvas');cv.width=400;cv.height=143;
  $('#details').append(cv);
  const c=cv.getContext('2d');
  const drawBird=(x,y,k,s,...args)=>{
    Birds.shadow(c,x,126,s*58);
    c.save();c.translate(x,y);c.scale(s,s);Birds[k](c,...args);c.restore();
  };
  if(g.hunting===win){
    drawBird(192,81,'eagle',.95,.33,1, !win);
    drawBird(250,101,'chick',.62,1,.7,false,true);
  }else{
    drawBird(139,69,'hen',.78,.97,1,win);
    for(let i=0;i<3;i++)drawBird(228+i*58,95-6*(i%2),'chick',.71,i,.9,win&&i===2);
  }
}
function hideDialog(){
  dialog='';$('#veil').hidden=true;
  for(const id of ['field','tools','status','modes'])$('#'+id).inert=false;
  if(panelOrigin?.isConnected)panelOrigin.focus({preventScroll:true});
  panelOrigin=null;
  lastFrame=0;
}
function dismiss(){
  if(g.finished){if(dialog!=='result')show('result');return}
  if(dialog==='pause'||g.phase==='ready'){hideDialog();wake()}
  else show('pause');
}
function show(name){
  const checkpoint=!dialog&&g.phase!=='ready';
  if(!dialog)panelOrigin=document.activeElement;
  dialog=name;resetInput();
  if(checkpoint)save();
  for(const id of ['field','tools','status','modes'])$('#'+id).inert=true;
  $('#veil').hidden=false;
  const details=$('#details');
  details.replaceChildren();$('#actions').replaceChildren();
  let title=name;
  const restart=()=>launch(g.mode,g.index);
  const resume=()=>{hideDialog();page.focus({preventScroll:true});wake()};
  const choose=()=>show('levels');
  if(name==='pause'){
    paragraph(g.mode==='drill'?t('drill'):g.mode==='endless'?t('best',book.best):
      t(g.mode)+' · '+t('level',g.index+1));
    entry(t('resume'),resume,'primary full');
    entry(t('retry'),restart);entry(t('help'),()=>show('help'));
    if(g.mode!=='drill')entry(t('levels'),choose);
  }else if(name==='help'){
    const hints=g.hunting?[['eagle','eRule'],['chick','eAim']]:
      [['hen','control'],['chick',g.mode==='drill'?'drillRule':g.mode==='endless'?'survive':'rule'],['eagle','warn']];
    for(const [art,key] of hints){
      const p=paragraph(t(key));p.className='how';
      const cv=document.createElement('canvas');cv.width=136;cv.height=112;
      icon(cv,art,1);p.prepend(cv);
    }
    if(!g.hunting)paragraph(t('dashHelp'),'small');
    entry(t('close'),dismiss,'primary');
  }else if(name==='levels'){
    const k=g.hunting?'eagle':'hen';
    const grid=document.createElement('div');grid.id='grid';details.append(grid);
    levels.forEach((level,i)=>{
      const b=entry(i+1,()=>launch(k,i),['','cleared','cleared gold'][book[k][i]],grid);
      b.setAttribute('aria-current',String(g.mode===k&&i===g.index));
      b.title=t('level',i+1)+' · '+t('chicks',level[0])+(i>=3&&!g.hunting?' · '+t('fake'):'');
      b.setAttribute('aria-label',b.title+(book[k][i]===2?' ★':book[k][i]?' ✓':''));
    });
    paragraph(t(g.hunting?'aimStars':'stars'),'small');
    if(!g.hunting)entry(t('endless')+' · '+t('best',book.best),()=>launch('endless'),'primary');
  }else if(name==='leave'){
    entry(t('resume'),resume,'primary');entry(t('choose'),actionAfter);
  }else{
    const win=g.phase==='won';
    title=win?(g.hunting?'huntWon':'won'):g.hunting?'spent':'taken';
    illustration(win);
    if(g.mode==='endless')paragraph(t('points',g.score)+' · '+t('best',book.best));
    else if(win)paragraph(t(g.hunting?'bull':'clean',g.perfect)+(g.perfect===3?' ★':''));
    else paragraph(t('points',g.score)+' / 3 · '+t(g.hunting?'lead':'guardLine'));
    const next=win&&g.index<levels.length-1;
    if(next)entry(t('next'),()=>launch(g.mode,g.index+1),'primary full');
    entry(t('again'),restart,next?'':'primary full');
    if(win)entry(t('swap'),()=>launch(g.hunting?'hen':'eagle'));
    else if(!g.hunting)entry(t('drill'),()=>launch('drill',0,g.index>=3?1:0));
    entry(t('levels'),choose);
  }
  $('#heading').textContent=t(title);
  $('#close').hidden=g.finished&&dialog==='result';
  const focus=$('#actions .primary')||$('#grid [aria-current=true]')||$('#close');
  focus.focus({preventScroll:true});$('section').scrollTop=0;
  draw();
}
function askSwitch(fn){
  if(g.phase==='ready'||g.finished)fn();
  else {actionAfter=fn;show('leave')}
}
$('#close').onclick=dismiss;
$('#help').onclick=()=>show('help');
$('#pause').onclick=()=>show('pause');
$('#stage').onclick=()=>g.mode==='drill'?askSwitch(()=>launch('drill',0,1-g.drill)):show('levels');
$('#veil').onclick=e=>{if(e.target===$('#veil')&&!g.finished)dismiss()};
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{
  const m=b.dataset.mode;
  if(g.mode!==m)askSwitch(()=>launch(m));
  else if(m==='drill')askSwitch(()=>launch(m,0,1-g.drill));
  else show('levels');
});
window.addEventListener('boopland:languagechange',()=>{
  lastHud=lastCue='';sync();if(dialog)show(dialog);
});

function groundPath(c){
  const {line}=Birds.tools(c);
  // Paired three-toed prints sit on the sampled curve even between turns.
  for(let s=Math.ceil(g.tailS/23)*23;s<g.walk-31;s+=23){
    const p=view(g.sample(g.walk-s)),q=view(g.sample(g.walk-s-3));
    if(g.chicks.some(v=>dist(p,view(v))<21))continue;
    c.save();c.translate(p.x,p.y);c.rotate(dir(p,q)+PI/2);
    c.translate((Math.round(s/23)%2?1:-1)*4,0);
    c.globalAlpha=.61;
    line('M0 4L0 -4M-4 -2L0 1L4 -2','#bb935f',2.1);
    c.restore();
  }
}
function arc(c,p,r,a,b,color,w,dash=[]){
  c.save();c.beginPath();c.arc(p.x,p.y,r,a,b);c.setLineDash(dash);
  c.strokeStyle=color;c.lineWidth=w;c.stroke();c.restore();
}
function stroke(c,a,b,color,w,dash=[],offset=0){
  c.save();c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.strokeStyle=color;
  c.lineWidth=w;c.setLineDash(dash);c.lineDashOffset=offset;c.stroke();c.restore();
}
function arrowhead(c,p,a,color,size=1){
  c.save();c.translate(p.x,p.y);c.rotate(a);c.scale(size,size);
  Birds.tools(c).line('M-10 -8Q-4 -5 0 0L-10 8',color,3.7);
  c.restore();
}
function guide(c){
  const a=view(g.hen),end=view(g.tail),origin=view(g.eagle);
  const b=lerp(origin,end,.48);
  const green='#56856e';
  const start=lerp(a,b,.25);
  const cp={x:(start.x+b.x)*.5,y:min(start.y,b.y)-dist(start,b)*.28};
  c.save();c.beginPath();c.moveTo(start.x,start.y);c.quadraticCurveTo(cp.x,cp.y,b.x+13,b.y-3);
  c.strokeStyle=green;c.lineWidth=3.1;c.setLineDash([9,9]);c.lineDashOffset=-age*22%18;c.stroke();
  c.restore();arrowhead(c,{x:b.x+13,y:b.y-3},dir(cp,b),green,1.1);
  arc(c,b,20+sin(age*3)*1.2,0,2*PI,green,2.6,[4,6]);
}
function forecast(c){
  const a=view(g.eagle),b=view(g.end),target=view(g.tail),hen=view(g.hen);
  const solid=g.phase==='dive'||g.phase==='lock',hunter=g.hunting;
  const {oval}=Birds.tools(c);
  const danger=solid?'#bc4c36':'#cc5941',green='#53836a';
  if(g.phase!=='run'&&g.phase!=='after'&&!g.finished){
    oval(target.x,target.y,31,31,'#95b97a2e');
    arc(c,target,29,0,2*PI,green,2.8);
    if(g.phase==='feint'){
      const p=lerp(view(g.origin),view(g.lock),.32);
      arc(c,p,25+g.progress*28,0,PI*2,'#bc764877',2,[4,7]);
      stroke(c,add(p,11,PI/4),add(p,-11,PI/4),'#ad6145',3.5);
      stroke(c,add(p,11,-PI/4),add(p,-11,-PI/4),'#ad6145',3.5);
      return;
    }
    const u=dir(a,b),len=dist(a,b);
    if(hunter&&g.aiming){
      const end=add(a,900,u);
      stroke(c,a,end,'#c15b413b',2.5,[6,10],-age*30%16);
    }
    const end=add(a,max(0,len-(hunter?13:34)),u);
    if(len>45){
      stroke(c,a,end,solid?'#d4684726':'#faf4eab9',solid?18:9);
      stroke(c,a,end,danger,solid?4.1:3.6,solid?[]:[12,11],-age*35%23);
      if(!hunter||g.aiming)arrowhead(c,end,u,danger);
    }
    if(!hunter&&g.aiming&&g.phase!=='ready'){
      arc(c,target,35,-PI/2,PI*2*(1-g.progress)-PI/2,danger,4.8);
    }
    if(!hunter&&g.phase==='lock'){
      arc(c,target,36+12*(1-g.progress),0,PI*2,danger,3.5);
    }
    if(!hunter && g.burst>0){
      const color=g.burst>.32?'#ad7425':'#967b66';
      arc(c,hen,47,-PI/2,2*PI*g.burst/.52-PI/2,color,4);
    }
    if(!hunter&&g.aligned){
      oval(hen.x,hen.y,45,45,'#96b5762e');
      arc(c,hen,41,0,PI*2,green,2.9);
    }
    if(!hunter&&g.phase==='ready')guide(c);
  }
}
function paintBirds(c){
  const {oval,line}=Birds.tools(c);
  const a=view(g.eagle),hen=view(g.hen);
  const swoop=g.phase==='dive'||g.phase==='feint',after=g.phase==='after';
  const target=view(g.tail);
  const still=reduced.matches;
  const tick=still?0:age;
  const flight=g.hunting&&g.phase==='dive'?view(g.lock):target;
  const eagleSign=flight.x<a.x?-1:1;
  const head=clamp(Math.atan2(flight.y-a.y,abs(a.x-flight.x)),-1,1);
  const blink=n=>!still&&((tick+.51*n)%3.5<.105);
  const shock=after&&!still?Math.exp(-g.phaseTime*4.5)*sin(g.phaseTime*26):0;
  const caught=g.result==='catch'&&after;
  for(const p of g.chicks){
    const d=view(p);Birds.shadow(c,d.x,d.y+22,25);
  }
  Birds.shadow(c,hen.x,hen.y+39,49);
  Birds.shadow(c,a.x,a.y+(swoop?29:53),swoop?55:44,swoop?.21:.14);
  for(let i=0;i<g.count;i++){
    const q=g.chicks[i],p=view(q),isTail=i===g.count-1;
    const v=view(g.sample(g.walk-(64+i*(g.walk-g.tailS-64)/(g.count-1))+8));
    const look=(p.x-v.x>.5)?-1:1;
    const phase=tick*14-i*1.5;
    const effort=still?0:(g.phase==='ready'?.25:g.phase==='after'?.6:moveAmount);
    const sc=(g.count>6?.485:.548)*(isTail?1.07:1);
    c.save();
    if(isTail&&caught){
      const grab=lerp(p,{x:a.x,y:a.y+31},min(1,g.progress*5));
      c.translate(grab.x,grab.y);
    }else c.translate(p.x,p.y-abs(cos(phase))*4*effort+sin(tick*3+i)*1.1);
    c.rotate(.056*sin(phase)*effort);
    c.scale(sc*look,sc);
    Birds.chick(c,i,sin(phase)*effort,blink(i+1),isTail&&g.phase!=='run');
    c.restore();
  }
  
  const run=still?0:moveAmount;
  c.save();c.translate(hen.x,hen.y-abs(sin(hop))*4.5*run+sin(tick*3.1)*1.4-10*shock);
  const side=g.phase==='ready'&&g.hunting?-1:face;
  c.rotate(-side*.085*run+shock*.15);
  c.scale(-side*.618,.618*(1+sin(hop*2)*.027*run));
  Birds.hen(c,wing,still?0:sin(hop)*run,blink(4)||after&&g.result==='block',sin(tick*8));
  c.restore();

  // Talon trail follows the committed vector only.
  if(swoop){
    const u=dir(a,view(g.origin));
    for(let i=-1;i<=1;i++){
      const p=add(a,i*15,u+PI/2);
      stroke(c,add(p,38,u),add(p,76+9*cos(i*4),u),'#a469488a',2.2);
    }
  }
  c.save();c.translate(a.x,a.y+(swoop?0:sin(tick*4)*3)-shock*10);
  c.scale(.695*eagleSign,.695);
  c.rotate(head*(swoop?.87:.36)-shock*.38);
  Birds.eagle(c,swoop?.25:sin(tick*5.1)*.81,swoop?1:.15,blink(6)||after&&g.result==='block');
  c.restore();

  if(g.hunting&&g.aiming){
    const s=view(g.sight);
    arc(c,s,19,0,2*PI,'#fff6db',5.7);
    arc(c,s,19,0,2*PI,'#b44732',2.5);
    for(let i=0;i<4;i++)stroke(c,add(s,12,i*PI/2),add(s,26,i*PI/2),'#b44732',2.5);
    oval(s.x,s.y,2.4,2.4,'#b44732');
  }else if(drag&&g.control&&dist(g.hen,g.target)>20){
    arc(c,view(g.target),9,0,2*PI,'#618264a6',2);
  }
  if(g.phase==='ready'&&!g.hunting){
    c.save();c.translate(hen.x+34,hen.y-36+sin(tick*3)*2);
    line('M-7 -2L-5 -14M1 1L9 -10M7 8L18 4','#c88436',3.5);c.restore();
  }
  if(after&&g.result!=='miss'){
    const b=view(g.impact),q=g.progress;
    const success=g.hunting?g.result==='catch':g.result==='block';
    c.save();c.globalAlpha=max(0,1-1.1*q);
    const spot=lerp(b,view(g.result==='catch'?g.tail:g.hen),.45);
    if(g.clean){
      c.save();
      const offset=spot.x<(rotated?g.h:g.w)*.5?1:-1;
      c.translate(spot.x+offset*(69+q*28),max(21,spot.y-44-q*91));
      c.rotate(-.16);
      Birds.tools(c).draw('M0 -17L5 -6L18 -5L9 4L11 16L0 10L-12 16L-9 3L-18 -5L-5 -7Z','#f6c64d','#a57633',2);
      c.restore();
    }
    if(!still){
      arc(c,spot,20+min(1,q*3)*62,0,PI*2,success?'#7e9a76':'#be704e',2.75);
      for(let i=0;i<8;i++){
        const a0=i*PI/4+.31;
        const p=add(spot,(1-Math.exp(-q*6))*(55+34*sin(i*9)**2),a0);
        c.save();c.translate(p.x,p.y+q*q*86-23*q);c.rotate(i+q*(i%2?-5:4));
        c.scale(.35+i%3*.14,.35+i%3*.14);
        Birds.feather(c,i%3===0?'#d79e65':'#fffef4');c.restore();
      }
    }
    c.restore();
  }
}
function draw(){
  if(!g)return;
  const c=ctx;
  c.setTransform(1,0,0,1,0,0);
  c.clearRect(0,0,page.width,page.height);
  c.scale(dpr,dpr);
  c.translate((width-scale*(rotated?g.h:g.w))/2,(height-scale*(rotated?g.w:g.h))/2);
  c.scale(scale,scale);c.lineJoin=c.lineCap='round';
  groundPath(c);forecast(c);paintBirds(c);
}
function animate(dt){
  age+=dt;
  const h=g.hen;
  const dx=rotated?previousY-h.y:h.x-previousX;
  const distance=Math.hypot(previousX-h.x,previousY-h.y);
  previousX=h.x;previousY=h.y;
  const w=(!g.hunting&&g.aligned&&g.control&&g.phase!=='ready'||g.hunting&&g.phase==='dive'||
    g.phase==='after'&&g.result==='block')?1:0;
  const diff=view(g.eagle).x-view(h).x;
  if(w||g.phase==='ready'){if(abs(diff)>14)face=diff<0?-1:1}
  else if(abs(dx)>.22)face=dx>0?1:-1;
  moveAmount+=((distance>.1?1:0)-moveAmount)*min(1,dt*18);
  wing+=(w-wing)*min(1,dt*19);hop+=distance*.078;
}

function onStep(){
  const before=g.phase;
  if(g.control&&keys.size){
    const move=(a,b)=>Number(keys.has(a)||keys.has(b));
    const d=unit(move('ArrowRight','KeyD')-move('ArrowLeft','KeyA'),move('ArrowDown','KeyS')-move('ArrowUp','KeyW'));
    const len=Math.hypot(d.x,d.y);
    if(len){
      const p=g.hunting?g.sight:g.hen;
      const u=STEP*(g.hunting?213:g.pace)/len;
      g.aimAt({x:p.x+d.x*u,y:p.y+d.y*u});keyAim=true;
    }
  }
  g.tick();
  if(g.hunting&&g.aiming&&!drag&&!keyAim)g.sight={...g.tail};
  if(before!==g.phase){
    if(g.phase==='after'){
      if(g.mode==='endless')book.best=max(book.best,g.score);
      keyAim=false;
    }
    if(before==='run'&&drag){
      drag.start=drag.pos;drag.origin=g.hunting?g.sight:g.hen;drag.moved=true;drag.relative=true;
    }
    if(g.finished){
      if(g.phase==='won'){
        book[g.mode][g.index]=max(book[g.mode][g.index],g.perfect===3?2:1);
        if(g.index<levels.length-1)book[g.hunting?'air':'home']=g.index+1;
      }
      sync();show('result');
    }else save();
  }
}
function wake(){
  if(!document.hidden&&!dialog&&!raf)raf=requestAnimationFrame(loop);
}
function loop(now){
  raf=0;
  if(document.hidden||dialog)return;
  const elapsed=lastFrame?min(.085,(now-lastFrame)/1000):0;
  lastFrame=now;
  if(g.phase!=='ready'){
    debt+=elapsed;
    while(debt>=STEP&&!dialog){debt-=STEP;onStep()}
    if(g.time-savedAt>3){savedAt=g.time;save()}
  }
  animate(elapsed);
  if(g.phase!=='ready'||now-refresh>=32){
    refresh=now;draw();sync();
  }
  if(!reduced.matches||g.phase!=='ready')wake();
}
function start(){
  if(g.phase==='ready'){
    g.start();debt=0;lastFrame=0;
    save();sync();
  }
  wake();
}
function updateDrag(e){
  if(!drag||e.pointerId!==drag.id)return;
  const p=pointer(e);
  drag.pos=p;
  if(!drag.moved&&dist(p,drag.start)*scale>4)drag.moved=true;
  if(g.control){
    if(!drag.relative)g.aimAt(p);
    else if(drag.moved){
      const r=drag.gain;
      g.aimAt({x:drag.origin.x+(p.x-drag.start.x)*r,y:drag.origin.y+(p.y-drag.start.y)*r});
    }
  }
}
page.addEventListener('pointerdown',e=>{
  if(e.button!==0||drag||dialog||g.finished||!g.control)return;
  keyboard=keyAim=false;keys.clear();page.classList.remove('focus-ring');
  page.focus({preventScroll:true});page.setPointerCapture(e.pointerId);
  const p=pointer(e),finger=e.pointerType!=='mouse';
  drag={id:e.pointerId,start:p,pos:p,origin:g.hunting?g.sight:g.hen,
    moved:false,relative:finger&&(!g.hunting||dist(p,g.eagle)>88),
    gain:finger&&!g.hunting&&dist(p,g.hen)>72?1.29:1};
  start();updateDrag(e);
});
page.addEventListener('pointermove',updateDrag);
page.addEventListener('pointerup',e=>{
  if(drag?.id!==e.pointerId)return;
  updateDrag(e);
  if(g.control){
    if(!drag.moved&&drag.relative)g.aimAt(pointer(e));
    if(g.hunting)g.shoot();
    else if(!drag.moved){
      const p=pointer(e), now=performance.now();
      if(lastTap && lastTap.shot===g.shots && now-lastTap.time<340 && dist(lastTap.p,p)*scale<=36){
        g.dash();lastTap=null;
      }else lastTap={time:now,p,shot:g.shots};
    }else lastTap=null;
  }
  drag=null;
});
function cancel(e){
  if(drag?.id===e.pointerId){
    drag=null;
    if(!dialog&&g.phase!=='ready'&&!g.finished)show('pause');
  }
}
page.addEventListener('pointercancel',cancel);
page.addEventListener('lostpointercapture',cancel);
page.addEventListener('contextmenu',e=>e.preventDefault());
const motionKeys=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown','KeyA','KeyW','KeyS','KeyD'];
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code==='Tab')page.classList.add('focus-ring');
  if(dialog){
    if(e.key==='Escape'){e.preventDefault();if(!e.repeat)dismiss()}
    if(e.key==='Tab'){
      const list=[$('#back'),...document.querySelectorAll('#veil button:not([hidden])')];
      let i=list.indexOf(document.activeElement);
      e.preventDefault();list[(i+(e.shiftKey?-1:1)+list.length)%list.length].focus();
    }
    return;
  }
  if(e.key==='Escape'||e.code==='KeyP'){
    if(!e.repeat&&g.phase!=='ready'&&!g.finished)show('pause');
    return;
  }
  if(e.code==='Space'&&e.target.closest('button,a'))return;
  if(drag||(!motionKeys.includes(e.code)&&e.code!=='Space'))return;
  e.preventDefault();
  if(e.repeat||g.finished)return;
  const fresh=g.phase==='ready';
  keyboard=true;page.focus({preventScroll:true});start();
  if(e.code==='Space'){if(g.hunting)g.shoot();else if(!fresh)g.dash()}
  else keys.add(e.code);
});
window.addEventListener('keyup',e=>keys.delete(e.code));
function suspend(){
  if(!dialog&&g.phase!=='ready'&&!g.finished)show('pause');
  else resetInput();
  if(raf)cancelAnimationFrame(raf);
  raf=0;
}
document.addEventListener('visibilitychange',()=>document.hidden?suspend():wake());
window.addEventListener('pagehide',suspend);
window.addEventListener('pageshow',wake);
window.addEventListener('blur',()=>{if(g.phase!=='ready')suspend()});
window.addEventListener('focus',wake);
window.addEventListener('resize',()=>{
  if(drag&&g.phase!=='ready')suspend();
  resize();
});
new ResizeObserver(resize).observe(area);
const tile=document.createElement('canvas');tile.width=tile.height=180;
Birds.grain(tile.getContext('2d'),180,180,.96);
document.body.style.setProperty('--fibres','url('+tile.toDataURL()+')');
if(g){
  previousX=g.hen.x;previousY=g.hen.y;
  sync();resize();show('pause');
}else launch(book.mode);
})();
