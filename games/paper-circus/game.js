(() => {
'use strict';
const $ = id => document.getElementById(id);
const {t} = BooplandI18n, A=CircusArt;
const canvas=$('stage'), ctx=canvas.getContext('2d');
const scenery=document.createElement('canvas');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let w,h,dpr,base,scale,px,posterScale,posterY,mode='home',level=0,clock=0;
const tour=()=>Math.floor(Show.order.indexOf(level)/4), act=()=>Show.order.indexOf(level)%4;
const isHome=()=>mode==='home'||mode==='program'||mode==='help';

function grain(){
  const tile=document.createElement('canvas');
  tile.width=tile.height=256;
  const c=tile.getContext('2d'),p=c.createImageData(256,256);
  for(let i=0;i<p.data.length;i+=4){
    let n=255-((Math.random()+Math.random())**3)*9;
    p.data.set([n,n,n,255],i);
  }
  c.putImageData(p,0,0);
  for(let i=0;i<1100;i++){
    const x=Math.random()*256,y=Math.random()*256;
    c.strokeStyle='#91663622';c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.random()*6-3,y+Math.random()*4);c.stroke();
  }
  document.documentElement.style.setProperty('--grain','url('+tile.toDataURL()+')');
}
function fitTitle(){
  const title=document.querySelector('h1');
  title.style.fontSize='';
  const size=Math.min(h*.115,w*.13);
  title.style.width='max-content';title.style.marginInline='auto';
  title.style.fontSize=size*Math.min(1,w*(w/h<.8?.835:.68)/title.offsetWidth)+'px';
  $('ribbon').firstElementChild.textContent=BooplandI18n.language==='en'?'BOOPLAND':'PAPER CIRCUS';
  if(mode==='home'){
    const top=title.getBoundingClientRect().bottom;
    const bottom=$('startRow').getBoundingClientRect().top;
    posterScale=Math.min(w/322,(bottom-top)/269);
    posterY=(top+bottom)/2+posterScale*96;
  }
}
function layout(){
  w=canvas.clientWidth;h=canvas.clientHeight;dpr=Math.min(devicePixelRatio||1,2);
  canvas.width=scenery.width=Math.round(w*dpr);
  canvas.height=scenery.height=Math.round(h*dpr);
  const bg=scenery.getContext('2d');bg.setTransform(dpr,0,0,dpr,0,0);
  const portrait=w/h<.8, short=h<=480;
  base=isHome()?h*(portrait?.82:.85):h-Math.max(short?68:86,h*(portrait?.245:.17));
  scale=Math.min((base-(short?49:80))/360,w/(act()===3?594:act()===2?552:portrait?485:565));
  px=Math.min(w*.284,Math.max(w*.215,138*scale));

  A.backdrop(bg,w,h,base,scale,isHome()?0:tour(),isHome(),!isHome()&&act()===3);
  A.trim(bg,w,h,base,isHome());
  fitTitle();
  render();
}
function render(){
  ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(scenery,0,0);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  if(isHome()){

    A.poster(ctx,w*.5,posterY||h*.66,posterScale,reduced.matches?.5:clock);
  }else drawRun();
}



let game,encore=0,record=0,records={},muted=false,sound,last=0,fx=[],label=null,headline='',lastGame=0;
const storageKey='boopland-paper-circus-v1';
if(!window.BooplandProgress)return;
function mergeScores(next,other){
  if(Number.isSafeInteger(other.record))next.record=Math.max(next.record,other.record);
  for(const id of Show.order){
    const r=other.records?.[id];
    if(!Number.isSafeInteger(r?.score)||r.score<0||!Number.isInteger(r.stars)||r.stars<1||r.stars>3)continue;
    next.records[id]={score:Math.max(next.records[id]?.score||0,r.score),stars:Math.max(next.records[id]?.stars||0,r.stars)};
  }
}
const storage=window.BooplandFeed?.storage ?? window.BooplandProgress({merge:mergeScores});
function readScores(initial=false){
  if(window.BooplandFeed&&!initial)return;
  try{
    const data=JSON.parse(storage.getItem(storageKey));
    if(!data)return;
    if(initial)muted=!!data.muted;
    const next={records,record};
    mergeScores(next,data);record=next.record;
  }catch{}
}
readScores(true);
function save(setting){
  try{storage.setItem(storageKey,JSON.stringify({records,muted,record}),setting)}catch{}
}
function unlock(){
  if(muted)return;
  try{
    if(!sound)sound=new (window.AudioContext||window.webkitAudioContext)();
    if(sound.state==='suspended')sound.resume().catch(()=>{});
  }catch{}
}
function chime(notes,duration=.09){
  if(!sound||muted||document.hidden)return;
  notes.forEach((hz,i)=>{
    const a=sound.currentTime+i*duration,osc=sound.createOscillator(),gain=sound.createGain();
    osc.type=i%2?'sine':'triangle';osc.frequency.value=hz;
    gain.gain.setValueAtTime(.001,a);gain.gain.linearRampToValueAtTime(.095,a+.009);
    gain.gain.exponentialRampToValueAtTime(.0001,a+duration*2.4);
    osc.connect(gain).connect(sound.destination);osc.start(a);osc.stop(a+duration*2.5);
  });
}
function signal(event,value){
  if(event==='jump'){notice=null;chime([370,554],.052);return}
  if(['flip','returning','wobble'].includes(event)){
    notice={event,life:event==='returning'?.72:.52};
    chime(event==='flip'?[784,1047]:[294],.055);return;
  }
  if(encore&&game.points>record){record=game.points;save()}
  if(event==='win'){
    if(!encore){
      const prev=records[level];
      records[level]={score:Math.max(game.points,prev?.score||0),stars:Math.max(game.stars,prev?.stars||0)};
    }
    save();chime([392,494,587,784,988,1175],.115);
    for(let i=0;i<65;i++)fx.push({x:Math.random()*w,y:-Math.random()*h*.3,vx:30-Math.random()*60,vy:100+Math.random()*200,life:2.2,i});
    finish('win');return;
  }
  if(event==='miss'||event==='over'){
    headline=value;chime([294,220,147],.115);finish(event);return;
  }
  const perfect=event==='perfect';
  if(perfect)chime([659,831,988+Math.min(6,game.combo)*55],.065);
  else chime([523,659],.06);
  const passed=game.targets[game.index-1];
  const early=passed.at-(passed.type==='h'?game.duckTime:game.jumpTime)>.43;
  const advice=act()<2?(early?'later':'sooner'):
    act()===3&&game.flipTime===-1?'wobble':(game.error>0?'nearer':'farther');
  label={perfect,value,advice,life:.85,trick:act()===3&&game.flipTime>0};
  for(let i=0;i<(perfect?14:6);i++)
    fx.push({x:px,y:floor()-scale*(game.y+48),vx:(Math.random()-.5)*240,vy:Math.random()*-175,life:.64,i});
  updateHUD();
}
let wait=0,notice=null;
function finish(state){
  switchTo('settle');wait=state==='win'?1.08:.55;
}
function floor(){return base-[0,53,94,92][act()]*scale}
function annotation(x,y,txt,color='#78452e',size=17){
  ctx.font='bold '+size+'px "Segoe UI","Microsoft YaHei",sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.lineWidth=4;ctx.strokeStyle='#fff7df';ctx.strokeText(txt,x,y,Math.min(w-12,2*x-8));
  ctx.fillStyle=color;ctx.fillText(txt,x,y,Math.min(w-12,2*x-8));
}
function marker(x,y,low,active){
  const color=low?'#4b8282':'#cf5844';
  A.oval(x,y,17,17,active?color:'#fffae6',color,2.3);
  const a=low?1:-1;
  for(let i of [-1,1])A.line(x+i*8,y-3*a,x,y+5*a,active?'white':color,3.2);
}
function drawTrapeze(G,beat,missed){
  const s=G.swing, left=-px/scale, right=(w-px)/scale;
  const swinging=G.status==='play'&&!G.flying;
  const dx=swinging?s.x:G.flying?G.launch.x*(1-G.flight):0;
  const lift=swinging?s.y:G.y;
  A.safetyNet(left,right);
  const current=G.ballX(G.index-1)-G.x;
  const dest=G.next?.at-G.x;
  if(current>left-90){
    const oldX=G.flying?G.launch.x*Math.cos(G.flight*Math.PI):dx;
    A.trapeze(current,oldX,225-Math.sqrt(225**2-oldX**2),true);
  }
  if(G.index+1<G.count){
    const following=G.targets[G.index+1].at-G.x;
    if(following<right+60){
      ctx.save();ctx.globalAlpha=.32;
      A.trapeze(following,0,0,false);
      ctx.restore();
    }
  }
  if(G.next){
    A.trapeze(dest,0,0,false);
    A.star(dest,-26+3*Math.sin(6*beat),13);
  }
  if(swinging&&s.forward){
    const diff=Math.abs(s.reach-dest),ok=diff<=42;
    const color=ok?'#326858':'#975032';
    for(let i=2;i<20;i++){
      const u=i/20;
      A.oval(s.x+(s.reach-s.x)*u,-s.y*(1-u)-412*u*(1-u),2.5,2.5,color,null);
    }
    A.oval(s.reach,-3,13,5,ok?'#abdda1':'#fff1cc',color,2.1);
    if(ok)A.glint(s.reach,-48,diff<=18?16:9);
  }
  if(G.canFlip){
    A.star(dx,-lift-161,16);
    A.glint(dx-26,-lift-156,7);A.glint(dx+25,-lift-165,6);
  }
  const spin=G.flying&&G.flipTime>0&&!reduced.matches?
    Math.min(1,(G.time-G.flipTime)/.32)*Math.PI*2:0;
  A.group(dx,-lift-62,1,missed?-.22:spin);
  A.hero(0,62,beat,G.air,false,false,false);
  A.end();
}
function drawRun(){
  const G=game, time=G.time, y=floor(), k=act(), beat=G.age;
  const missed=G.status==='miss'||G.status==='over';
  const duck=G.duck || G.hold!==null ||
    (G.status==='win'&&G.next===undefined&&G.targets.at(-1).type==='h'&&time<G.at+.19);
  const heroY=-G.y;
  A.use(ctx);
  A.group(px,y,scale);
  if(k===3){
    drawTrapeze(G,beat,missed);
  }else if(k===2){
    for(let i=Math.max(-1,G.index-2);i<Math.min(G.count,G.index+4);i++){
      const X=G.ballX(i)-G.x;
      A.oval(X,94,47,5,'#99503240',null);
      A.ball(X,47,(G.ballX(i)-(G.targets[i]?.at||0))/47+beat*.38+i,i%2?'#5d9189':'#cc5845');
      if(i===G.index)A.star(X,-20+Math.sin(beat*4)*4,11);
    }
    if(G.flying&&mode==='play'){
      const result=G.ballPosition(1)-G.x,near=Math.abs(G.ballPosition(1)-G.ballX(G.index))<=39;
      for(let i=1;i<13;i++){
        const f=G.arcTime+(1-G.arcTime)*i/13;
        A.oval(G.ballPosition(f)-G.x,-4*118*f*(1-f),2.6,2.6,near?'#356855':'#a1573b',null);
      }
      A.oval(result,0,16,6,near?'#c5e5b9':'#fff2cc',near?'#306751':'#ac4c39',2);
    }
    if(G.hold!==null){
      const d=G.aim,near=Math.abs(G.x+d-G.ballX(G.index))<=39;
      for(let i=1;i<19;i++){
        const u=i/19;
        A.oval(u*d,-4*118*u*(1-u),2.6,2.6,near?'#356855':'#a1573b',null);
      }
      A.oval(d,0,17,6,near?'#c5e5b9':'#fff2cc',near?'#306751':'#ac4c39',2);
      marker(d,-46,true,near);
    }
  }else{
    if(k===1){
      const left=-px/scale,right=(w-px)/scale;
      A.line(left,0,right,0,'#594630',6);A.line(left,0,right,0,'#d9a34c',3.5);
      for(let X=left-(time*G.speed%22);X<right;X+=22)A.line(X,-2,X+3,2,'#835836',1.7);
    }else{
      A.oval(0,3,63-G.air*20,5,'#8c4c2f45',null);
    }
    for(let i=Math.max(G.firstVisible,G.index-2);i<Math.min(G.count,G.index+6);i++){
      const ob=G.targets[i],dt=ob.at-time,X=dt*G.speed;
      if(X*scale>w-px+90||X*scale<-px-210*scale)continue;
      if(ob.type==='o'||ob.type==='t')A.hoop(X,-191,beat,false);
      if(ob.type==='t'){
        const far=X+G.speed*.36;
        A.hoop(far,-191,beat,false);
        A.line(X,-305,far,-305,'#986332',6);A.line(X,-305,far,-305,'#f6c364',3);
        A.star((X+far)/2,-305,12);
      }
      if(ob.type==='d')A.drum(X,0);
      if(k===1)A.bird(X,ob.type==='h'?-118:-29,beat,ob.type==='h');
      if(i>=G.index){
        const low=ob.type==='h';
        const prompt=dt<.62&&dt>.21;
        if(dt<.22||(G.air&&dt<.57))continue;
        if(ob.type==='t'){
          marker(X,-198,false,prompt);
          marker(X+G.speed*.36,-198,false,prompt);
        }else marker(X,k===1?(low?-174:-87):ob.type==='o'?-198:-88,low,prompt);
      }
    }
    // A fixed runway mark and the moving star meet at the ideal input time.
    const ground=k===1?28:16;
    A.oval(0,ground,22,12,'#fff3cc','#9e623d',1.6);
    if(G.next?.type==='t'&&G.air&&G.long){
      A.oval(0,ground,22,12,'#57847d','#45625c',1.6);
      A.line(-8,ground,-2,ground+5,'#fffbe7',3);
      A.line(-2,ground+5,9,ground-6,'#fffbe7',3);
    }
    for(let i=G.index;i<Math.min(G.count,G.index+4);i++){
      const dx=(G.targets[i].at-time-.43)*G.speed;
      if(dx < -63)continue;
      if(Math.abs(dx)<42)A.oval(0,ground,24,14,'#ffe387','#a17732',1.8);
      if(G.targets[i].type==='t'){
        A.line(dx,ground,dx+G.speed*.22,ground,'#af6828',8);
        A.line(dx,ground,dx+G.speed*.22,ground,'#ffce65',5);
        A.oval(dx+G.speed*.22,ground,4,5,'#ffdb77');
      }
      A.star(dx,ground,13);
    }
  }
  if(k!==3){
    A.group(0,heroY,1,missed?-.19:0);
    A.hero(0,0,beat,G.air,!k,mode==='play'&&k!==2,duck);
    A.end();
  }
  if(!k)for(let i=G.firstVisible;i<G.count;i++){
    const ob=G.targets[i];
    const X=(ob.at-time)*G.speed;
    if(X*scale>w-px+90||X*scale<-px-210*scale)continue;
    if(ob.type==='o'||ob.type==='t')A.hoop(X,-191,beat,true);
    if(ob.type==='t')A.hoop(X+G.speed*.36,-191,beat,true);
  }
  A.end();
  if(label&&label.life>0){
    ctx.save();ctx.globalAlpha=Math.min(1,label.life*4);
    const bonus=label.perfect?t('perfect')+(G.combo>1?' ×'+G.combo:''):t(label.advice);
    const X=Math.max(94,px),Y=Math.max(77,y-(G.y+173)*scale-24-(.85-label.life)*34);
    annotation(X,Y,(label.trick?'↻ ':'')+bonus+' +'+label.value,label.perfect?'#b04c2f':'#346857',Math.min(24,Math.max(15,18*scale)));
    ctx.restore();
  }
  if(!reduced.matches)for(const p of fx){
    const colors=['#d9523b','#447f79','#eda737','#f6d467'];
    ctx.save();ctx.globalAlpha=Math.min(1,p.life*4);
    A.star(p.x,p.y,4+p.i%4,colors[p.i%4],null,p.life*6);ctx.restore();
  }
}

function updateFlightCue(){
  const key=notice?.life>0?notice.event:game.canFlip?'flipNow':game.flying?'':game.swing.forward?'tip3':'returning';
  if($('cue').dataset.key!==key){
    $('cue').dataset.key=key;
    $('cue').textContent=key?t(key):'';
  }
  $('up').classList.toggle('lit',game.canFlip);
  const word=t(game.flying?'flipButton':'jump');
  if($('up').textContent!==word)$('up').textContent=word;
}
function updateHUD(){
  delete $('cue').dataset.key;
  $('up').classList.remove('lit');
  $('health').textContent='♥'.repeat(game.lives)+'♡'.repeat(3-game.lives);
  $('points').textContent=String(game.points).padStart(5,'0');
  $('count').textContent=game.index+' / '+game.count;
  $('bar').style.setProperty('--p',100*game.index/game.count+'%');
  $('down').hidden=act()!==1;
  $('down').textContent=t('duck');
  const twin=game.next?.type==='t';
  $('up').textContent=t(twin?'longJump':act()===2?'hold':'jump');
  if(act()===3&&mode==='play'){updateFlightCue();return}
  if(act()===2&&game.flying&&mode==='play'){
    $('down').hidden=false;$('down').textContent='← '+t('nearer');$('up').textContent=t('farther')+' →';
    $('cue').textContent=game.trim?'✓ '+t(game.trim.force<0?'nearer':'farther'):t('trim');
    return;
  }
  $('cue').textContent=mode==='settle'?(game.status==='win'?t('win'):t(headline)):
    twin?t('longer'):game.index<(act()===1?3:2)?t('tip'+act()):encore?t('encore')+' · '+encore:t('act'+act())+'  ·  '+(tour()+1)+'   /   '+3;
}
function start(n,round=0){
  encore=round;
  level=n;lastGame=n;
  const previous=game;
  game=new Show(n,signal,round);
  if(round>1){
    for(const key of ['lives','points','combo','longest'])game[key]=previous[key];
  }
  fx=[];notice=null;label=null;headline='';
  unlock();chime([392,523,659]);
  switchTo('play');
}
function openLevel(i){const pos=Show.order.indexOf(i);return !!window.BooplandFeed || pos<4||!!records[Show.order[pos-4]]}
const feedLevel = window.BooplandFeed?.pick(Show.order.length);
function nextLevel(){
  readScores();
  if (feedLevel !== undefined && !Object.keys(records).length) return Show.order[feedLevel];
  for(const i of Show.order)if(!records[i]&&openLevel(i))return i;
  return 0;
}
function switchTo(next){
    const previous=mode;
  mode=next;releaseAll();
  $('home').hidden=mode!=='home';
  $('hud').hidden=!['play','settle'].includes(mode);
  $('controls').hidden=mode!=='play';
  $('pause').hidden=mode!=='play';
  $('help').hidden=mode!=='home';
  $('shade').hidden=['home','play','settle'].includes(mode);
  if(mode==='play'||mode==='settle')updateHUD();
  if(!$('shade').hidden)panel();
  layout();
    if(mode==='play')canvas.focus({preventScroll:true});
    else if(mode==='home'&&previous&&previous!=='home')$('start').focus({preventScroll:true});
  last=performance.now();schedule();
}
function node(tag,content,owner=$('sheet'),cls=''){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  el.textContent=content;
  owner.append(el);return el;
}
function closePanel(){
  if(mode==='pause')switchTo('play');
  else switchTo('home');
}
function action(word,fn,main=false){
  const button=node('button',t(word),$('actions'),main?'main':'');
  button.onclick=fn;
}
function medals(n){return '★'.repeat(n)+'☆'.repeat(3-n)}
function panel(){
  $('shade').dataset.panel=mode;
  $('heading').textContent=t(mode);
  $('sheet').replaceChildren();$('actions').replaceChildren();
  const replay=()=>encore?start(0,1):start(lastGame), home=()=>switchTo('home'), program=()=>switchTo('program');
  if(mode==='help'){
    $('heading').textContent=t('help');
    for(let i=0;i<4;i++){
      const p=node('p','',$('sheet'),'rule');
      node('b',t('act'+i)+'  ·  ',p);node('span',t('how'+i)+(i===0?' '+t('longer'):i===2?' '+t('trim'):''),p);
    }
    node('small',t('goals'));action('ok',closePanel,true);
  }else if(mode==='program'){
    readScores();
    const total=Show.order.reduce((sum,id)=>sum+(records[id]?.stars||0),0);
    if(total)$('heading').textContent+='  ★ '+total+'/36';
    const grid=node('div','',$('sheet'),'acts');
    for(let i=0;i<4;i++)node('b',t('act'+i),grid);
    for(const [pos,i] of Show.order.entries()){
      const btn=node('button',String(Math.floor(pos/4)+1),grid),r=records[i];
      btn.disabled=!openLevel(i);
      node('span',btn.disabled?'—':medals(r?.stars||0),btn,'stars');
      if(r)node('small',String(r.score),btn);
      btn.setAttribute('aria-label',t('act'+pos%4)+' '+btn.innerText);
      btn.onclick=()=>start(i);
    }
    if([0,1,2].every(i=>records[i])){
      node('small',t('marathon')+(record?' '+t('encoreBest')+' '+record:''));
      action('encore',()=>start(0,1),true);
    }else node('p',t('unlock'));
    action('home',home);
  }else if(mode==='pause'){
    node('p',t('act'+act())+' · '+(tour()+1));
    node('p',t('how'+act())+(act()===0?' '+t('longer'):''));node('small',t(encore?'marathon':'goals'));
    action('resume',closePanel,true);action('retry',replay);action('home',home);
  }else if(mode==='miss'){
    $('heading').textContent=headline==='longer'?t('longJump'):t(headline);
    node('p',game.next.type==='t'?t('longer'):t('tip'+act()));
    node('strong','♥'.repeat(game.lives));
    action('resume',()=>{game.reset();fx=[];label=null;notice=null;switchTo('play')},true);
    action('retry',replay);
    action('home',home);
  }else {
    const win=mode==='win',all=win&&!encore&&Show.order.every(id=>records[id]);
    if(encore)$('heading').textContent=t('encore')+' · '+encore;
    if(all)$('heading').textContent=t('final');
    if(win)node('div',encore?'♥'.repeat(game.lives):medals(game.stars),$('sheet'),'stars');
    else node('p',t(headline));
    node('strong',String(game.points));
    node('p',t(encore?'actPerfect':'perfect')+' '+game.perfect+'/'+game.count+
      (game.flips?'  ·  '+t('flipButton')+' ×'+game.flips:'')+'  ·  '+t(encore?'runCombo':'combo')+' ×'+game.longest);
    node('small',encore?t('encoreBest')+' '+record:t('best')+' '+(records[level]?.score??'—'));
    if(win)node('p',t(encore?'marathon':'goals'));
    if(all)action('encore',()=>start(0,1),true);
    if(win&&encore)action('next',()=>start(Show.encoreLevel(encore+1),encore+1),true);
    if(win&&!all&&!encore){
      const next=Show.order[Show.order.indexOf(level)+1];
      action('next',()=>start(next!==undefined&&!records[next]&&openLevel(next)?next:nextLevel()),true);
    }
    action('retry',replay,!win);action('program',program);action('home',home);
  }
  $('sheet').parentElement.scrollTop=0;$('sheet').scrollTop=0;
    const focus=mode==='help'||mode==='program'?$('sheet').parentElement:$('actions').querySelector('.main,button');
    focus?.focus({preventScroll:true});
}
function soundUI(){
  const word=t(muted?'on':'off');
  $('audio').querySelector('use').setAttribute('href',muted?'#mute':'#sound');
  $('audio').title=word;$('audio').setAttribute('aria-label',word);
}
const inputs=new Map();
function releaseAll(){
  inputs.clear();$('up').classList.remove('pressed');$('down').classList.remove('pressed');
  if(game){game.held=false;game.hold=null;game.duckTime=null;game.buffer=0}
}
function press(key,low){
  if(mode!=='play'||inputs.has(key))return;
  unlock();inputs.set(key,low);$(low?'down':'up').classList.add('pressed');game.press(low);
  if(act()===2&&game.flying)updateHUD();
}
function release(key,cancelled=false){
  if(!inputs.has(key))return;
  const low=inputs.get(key);inputs.delete(key);
  if([...inputs.values()].includes(low))return;
  $(low?'down':'up').classList.remove('pressed');
  if(cancelled&&!low)game.hold=null;
  game.release(low);
  if(act()===2&&game.flying)updateHUD();
}
for(const el of [canvas,$('down'),$('up')]){
  el.onpointerdown=e=>{
    if(mode!=='play'||e.button!==0)return;
    e.preventDefault();el.setPointerCapture(e.pointerId);
    const left=el===canvas&&act()===2&&game.flying&&e.clientX<canvas.getBoundingClientRect().left+canvas.clientWidth/2;
    press(e.pointerId,el===$('down')||left);
  };
  el.onpointerup=e=>release(e.pointerId);
  el.onlostpointercapture=el.onpointercancel=e=>release(e.pointerId,true);
  el.oncontextmenu=e=>e.preventDefault();
}
$('start').onclick=()=>start(nextLevel());
$('program').onclick=()=>switchTo('program');
$('help').onclick=()=>switchTo('help');
$('pause').onclick=()=>switchTo('pause');
$('audio').onclick=()=>{
  muted=!muted;save('muted');soundUI();
  if(muted)sound?.suspend().catch(()=>{});
  else{unlock();chime([523,659])}
};
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
  if(e.code==='Escape'||e.code==='KeyP'){
    if(mode==='play')switchTo('pause');
    else if(!['home','settle'].includes(mode))closePanel();
    return;
  }
  if(e.code==='Space'||e.code==='Enter'){
      if(mode==='play'&&(e.target===$('up')||e.target===$('down'))){
        e.preventDefault();press('control-'+e.code,e.target===$('down'));return;
      }
      if(e.target.closest?.('button,a,select,input,textarea'))return;
    }
    if(mode!=='play'&&mode!=='home')return;
    if(mode==='play'&&act()===2&&game.flying&&['ArrowLeft','ArrowRight'].includes(e.code)){
      e.preventDefault();press(e.code,e.code==='ArrowLeft');return;
    }
    if(e.code==='Space'||e.code==='ArrowUp'||e.code==='ArrowDown'||e.code==='KeyW'||e.code==='KeyS'){

    e.preventDefault();
    if(mode==='home'&&e.code==='Space')start(nextLevel());
    else if(mode==='play')press(e.code,act()===1&&['ArrowDown','KeyS'].includes(e.code));

  }
});
window.addEventListener('keyup',e=>{release(e.code);release('control-'+e.code)});
for(const control of [$('up'),$('down')])control.addEventListener('blur',()=>{
  release('control-Enter');release('control-Space');
});
function pause(){
  if(mode==='play')switchTo('pause');
  releaseAll();last=0;
}
window.addEventListener('blur',pause);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){pause();sound?.suspend().catch(()=>{})}
  else {last=0;schedule()}
});
window.addEventListener('resize',layout);
window.addEventListener('boopland:languagechange',()=>{
  soundUI();fitTitle();
  if(mode==='play'||mode==='settle')updateHUD();
  if(!$('shade').hidden)panel();
});
let scheduled = false;
function schedule() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(frame);
}
function frame(now){
  scheduled = false;
  if (mode==='play'||mode==='settle'||(mode==='home'&&!reduced.matches)) schedule();
  if(document.hidden||!['play','settle','home'].includes(mode))return;
  if(mode==='home'&&(reduced.matches||now-last<32))return;
  const dt=last?Math.max(0,Math.min(.065,(now-last)/1000)):0;
  last=now;clock+=dt;
  if(mode==='play'){
    let left=dt;
    while(left>0&&mode==='play'){
      const step=Math.min(1/120,left);
      game.step(step);left-=step;
    }
  }else if(mode==='settle'){
    if(game.status==='win')game.bow(dt);
    wait-=dt;
    if(wait<=0){switchTo(game.status);return}
  }
  if(notice)notice.life-=dt;
  if(mode==='play'&&act()===3)updateFlightCue();
  if(mode==='play'&&game.next?.type==='t'){
    const charged=game.long&&game.air>0;
    $('up').classList.toggle('lit',charged);
    const word=(charged?'✓ ':'')+t('longJump');
    if($('up').textContent!==word)$('up').textContent=word;
  }
  if(label)label.life-=dt;
  for(const p of fx){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=dt*380}
  if(fx.length)fx=fx.filter(p=>p.life>0);
  render();
}
grain();soundUI();switchTo('home');
document.fonts.ready.then(layout);
reduced.addEventListener('change',schedule);

})();
