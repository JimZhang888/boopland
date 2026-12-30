(()=>{
'use strict';
const L=LastPass, $=id=>document.getElementById(id), tr=k=>BooplandI18n.t('lastPass.'+k);
const canvas=$('pitch'),ctx=canvas.getContext('2d'),paper=document.createElement('canvas');
if(!window.BooplandProgress)return;
const localProgress=window.BooplandProgress({
  merge(next,other,before){
    for(let i=0;i<L.boards.length;i++){
      const a=next.best[i],b=other.best?.[i];
      if(!validResult(b,i))continue;
      if(a&&(a.stars>b.stars||a.stars===b.stars&&a.game.moves.length<=b.game.moves.length))continue;
      next.best[i]=b;
    }
    if(Number.isSafeInteger(other.cups))next.cups=other.cups+Math.max(0,next.cups-(before.cups||0));
    if(!next.game?.cup&&JSON.stringify(next.cup)===JSON.stringify(before.cup??null)&&validCup(other.cup)){
      next.cup=other.cup;
      next.season=other.season;
    }
  }
});
const ink=PitchInk(ctx), key='boopland-last-pass-v1', dialog=document.querySelector('dialog');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let db={best:{},cur:0,cups:0,season:0,cup:null,game:null};
try{
  const data=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(key));
  if(data&&typeof data==='object'){
    if(Number.isInteger(data.cur)&&L.boards[data.cur])db.cur=data.cur;
    for(const k of ['cups','season'])if(Number.isSafeInteger(data[k])&&data[k]>=0)db[k]=data[k];
    for(let i=0;i<L.boards.length;i++){
      const row=data.best?.[i];
      if(validResult(row,i))db.best[i]=row;
    }
    if(validCup(data.cup))db.cup=data.cup;
    if(validGame(data.game)&&(!data.game.cup||data.game.index===db.cup?.order[db.cup.leg]))db.game=data.game;
  }
}catch{}
const cleared=()=>Object.keys(db.best).length;
const rank=()=>[3,9,16].filter(n=>cleared()>=n).length;
const medals=()=>Object.values(db.best).reduce((n,r)=>n+r.stars,0);
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
let preview=false,trial=null,routeHistory=[];
let state,game,history=[],paths={},lob=false,drag=null,mode='',movie=null,notice='',timer=0,last=0,raf=0;
function save(){
  db.game=game;
  if(game.cup&&db.cup&&!db.cup.done)db.cup.game=game;
  try{(window.BooplandFeed?.storage ?? localProgress).setItem(key,JSON.stringify(db))}catch{}
}
function fresh(index,cup=false){
  return {index,cup,rank:rank(),mirror:cup&&(db.cup.leg+db.season)%2===1,moves:[]};
}
function validResult(row,i){
  return row?.game?.index===i&&!row.game.cup&&[1,2,3].includes(row.stars)&&validGame(row.game,row.stars);
}
function validGame(record,stars){
  if(!Number.isInteger(record?.index)||!L.boards[record.index]||![0,1,2,3].includes(record.rank??0)||
    !Array.isArray(record.moves)||record.moves.length>5)return false;
  for(const m of record.moves){
    if(!Number.isInteger(m?.to)||m.to< -1)return false;
    if(m.to===-1&&(!Number.isFinite(m.x)||m.x<0||m.x>400||!Number.isFinite(m.bend??0)))return false;
    if(!Object.values(m.paths||{}).every(a=>Array.isArray(a)&&a.length<=110&&
      a.every(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y))))return false;
  }
  try{
    const replay=rebuild(record);
    return stars==null||replay.current.result==='goal'&&replay.log.at(-1)?.stars===stars;
  }catch{return false}
}
function validCup(cup){
  return !!cup&&[0,1,2,3].includes(cup.leg)&&[0,1,2].includes(cup.retries)&&
    ['','lost','win'].includes(cup.done)&&Array.isArray(cup.order)&&cup.order.length===4&&
    cup.order.every(i=>Number.isInteger(i)&&L.boards[i])&&cup.game?.cup===true&&
    cup.game.index===cup.order[cup.leg]&&validGame(cup.game);
}
function rebuild(record){
  let current=L.level(record.index,record.rank,record.mirror);
  const log=[];
  for(const move of record.moves){
    const step=L.simulate(current,move);
    if(!step)throw Error('invalid move');
    current=step.state;log.push(step)
  }
  return {current,log};
}
function reset(record){
  movie=null;preview=false;trial=null;paths={};routeHistory=[];lob=false;drag=null;notice='';last=0;
  const r=rebuild(record);game=record;state=r.current;history=r.log;
  if(!game.cup)db.cur=game.index;
  save();refresh();
}
function notify(key){
  notice=key;clearTimeout(timer);
  timer=setTimeout(()=>{notice='';refresh()},2400);refresh()
}
function done(){return game.cup&&db.cup?.done}
function canUndo(){return !game.cup&&state.result!=='goal'&&game.moves.length>0}
function canToggle(){return !state.flags.loft&&state.passes<4}
function coaching(){
  if(!L.shootable(state)){
    if(state.passes>=4)return 'limit';
    return state.task==='lead'&&!state.flags.lead?'run':!lob&&!state.passes?'curl':'pass';
  }
  return 'shoot'
}
function label(id,key){
  const el=$(id);el.textContent=key?tr(key):'';el.hidden=!key;
}
function refresh(){
  const plan=state.result==='plan', paused=movie?.paused, watching=movie?.replay;
  const earned=game.cup?history.at(-1)?.stars||0:db.best[game.index]?.stars||0;
  $('round').textContent=game.cup?tr('cup')+' '+(db.cup.leg+1)+'/4':tr('levels')+' '+(game.index+1)+'/24';
  $('team').textContent=game.cup?'↻ × '+db.cup.retries:tr('team')+' Lv.'+(rank()+1);
  $('best').textContent=stars(earned);
  $('mission').textContent=tr('passes')+' '+state.passes+'/4  ·  ★ ≤'+state.par+'  ·  '+(state.flags[state.task]?'✓ ':'★ ')+tr(state.task);
  let hint=notice||coaching();
  if(Object.keys(paths).length)hint='ready';
  if(preview)hint='trial';
  if(!plan)hint=state.result;
  if(done())hint=db.cup.done;
  if(trial)hint=trial.turn.state.result==='plan'?'receive':trial.turn.state.result;
  if(movie)hint=paused?'resume':watching?'replay':'';
  $('hint').textContent=hint?tr(hint)+(state.result==='goal'&&!movie?'  '+stars(history.at(-1).stars):''):'•••';
  $('hint').dataset.error=String(!plan&&state.result!=='goal'&&!movie);
  $('undo').disabled=!!movie||!!trial||!(canUndo()||routeHistory.length);
  $('reset').disabled=!!movie||!!game.cup;
  $('action').disabled=false;
  $('action').removeAttribute('aria-pressed');
  if(movie){
    label('action',paused?'resume':'skip');label('extra',null)
  }else if(trial){
    label('action','revise');label('extra','fire')
  }else if(plan){
    label('action','lob');$('action').textContent=lob?'✓ '+tr('lob'):tr('lob')+' ×'+(state.flags.loft?'0':'1');
    $('action').disabled=!canToggle();$('action').setAttribute('aria-pressed',String(lob));
    label('extra',game.cup?null:'preview')
  }else{
    label('action','replay');
    label('extra',done()?'cup':state.result==='goal'?(!game.cup&&game.index===23?'levels':'next'):'retry')
  }
  $('extra').classList.toggle('trial',preview);
  request();
}
function move(m){
  const turn=L.simulate(state,m);
  if(!turn)return;
  if(preview){trial={turn,m};preview=false;play([turn],false);return}
  game.moves.push(m);history.push(turn);
  state=turn.state;paths={};routeHistory=[];lob=false;notice='';
  if(game.cup){
    if(state.result==='goal'&&db.cup.leg===3){
      db.cup.done='win';db.cups++;
    }else if(!['goal','plan'].includes(state.result)){
      if(!db.cup.retries)db.cup.done='lost';else db.cup.retries--;
    }
  }else if(state.result==='goal'){
    const best=db.best[game.index];
    if(!best||turn.stars>best.stars||turn.stars===best.stars&&game.moves.length<best.game.moves.length)
      db.best[game.index]={stars:turn.stars,game:{...game,moves:game.moves.slice()}};
  }
  save();play([turn],false);
}
function play(turns,replay){
  const clips=turns.map(t=>({t,n:t.frames.length}));
  movie={clips,clock:0,replay,paused:false};
  last=0;refresh()
}
function finish(){
  const autoplay=!movie.replay&&state.result==='goal'&&!reduced.matches;
  movie=null;
  if(autoplay)play(history,true);else refresh()
}
function advance(){
  if(done()){open('cup');return}
  if(game.cup){
    if(state.result==='goal')db.cup.leg++;
    reset(fresh(db.cup.order[db.cup.leg],true))
  }else if(state.result!=='goal')reset(fresh(game.index));
  else if(game.index<23)reset(fresh(game.index+1));
  else open('levels')
}
$('undo').onclick=()=>{
  if(movie)return;
  if(routeHistory.length){paths=routeHistory.pop();refresh()}
  else if(canUndo()){
    const lastMove=game.moves.at(-1);
    reset({...game,moves:game.moves.slice(0,-1)});
    for(const [i,path] of Object.entries(lastMove.paths||{})){
      routeHistory.push({...paths});paths[i]=path;
    }
    lob=!!lastMove.lob;refresh()
  }
};
$('reset').onclick=()=>{if(!movie&&!game.cup)reset(fresh(game.index))};
$('action').onclick=()=>{
  if(movie){
    if(movie.paused){movie.paused=false;last=0;refresh()}
    else {movie=null;refresh()}
  }else if(trial){trial=null;refresh()}
  else if(state.result!=='plan')play(history,true);
  else if(canToggle()){lob=!lob;refresh()}
};
$('extra').onclick=()=>{
  if(movie)return;
  if(trial){const m=trial.m;trial=null;move(m)}
  else if(state.result==='plan'){preview=!preview;refresh()}
  else advance()
};
function text(tag,value,parent=$('content')){
  const el=document.createElement(tag);el.textContent=value;parent.append(el);return el
}
function option(v,fn){const b=text('button',v);b.onclick=()=>{dialog.close();fn()};return b}
function open(page){
  drag=null;mode=page;
  $('heading').textContent=tr(page);$('content').replaceChildren();
  if(page==='help'){
    for(const n of [1,2,3])text('p',n+'.  '+tr('help'+n));
    text('p',tr('curl'));
    text('p',tr('team')+' Lv.'+(rank()+1)+'  ·  '+tr('growth'));
    if(db.best[game.index]){
      const best=db.best[game.index];
      option('▷ '+tr('saved')+'  '+stars(best.stars),()=>play(rebuild(best.game).log,true))
    }
    option(tr('resume'),()=>{}).className='primary'
  }else if(page==='levels'){
    text('p','★ '+medals()+'/72    ·   '+tr('team')+' Lv.'+(rank()+1));
    const grid=text('div','');grid.className='grid';
    for(const i of L.boards.keys()){
      const el=text('button',String(i+1),grid);
      if(!game.cup&&game.index===i)el.className='current';
      text('span',stars(db.best[i]?.stars||0),el).className='stars';
      el.onclick=()=>{dialog.close();reset(fresh(i))}
    }
    text('p',tr('growth'));
    if(game.cup)option(tr('resume')+' · '+tr('levels'),()=>reset(fresh(db.cur)))
  }else{
    const cup=db.cup;
    text('p',tr('cupInfo'));
    text('b','♛ × '+db.cups+'  ·  '+tr('team')+' Lv.'+(rank()+1));
    if(cup?.done)text('p',tr(cup.done));
    if(cup&&!cup.done){
      text('p',tr('cup')+' '+(cup.leg+1)+'/4   ·   ↻ × '+cup.retries);
      option(tr('resume'),()=>reset(cup.game)).className='primary'
    }else option(tr('start'),()=>{
      db.season++;
      // One from each six-match division. Alternate ends of the field each round.
      db.cup={leg:0,retries:2,done:'',order:[0,1,2,3].map(i=>i*6+(db.season*5+i*3+3)%6)};
      reset(fresh(db.cup.order[0],true))
    }).className='primary';
    if(game.cup)option(tr('levels'),()=>reset(fresh(db.cur)))
  }
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;request()
}
for(const [id,m] of [['help','help'],['select','levels'],['cup','cup']])$(id).onclick=()=>open(m);
$('close').onclick=()=>dialog.close();
dialog.onclose=()=>{mode='';last=0;request()};
window.addEventListener('boopland:languagechange',()=>{refresh();if(dialog.open)open(mode)});
function coords(e){
  const b=canvas.getBoundingClientRect();
  return {x:(e.clientX-b.x)*400/b.width,y:(e.clientY-b.y)*480/b.height}
}
function find(p){
  const r=L.runs(state,{paths});
  const players=state.us.map((u,i)=>({i,d:Math.min(L.dist(u,p),L.dist({...u,y:u.y-23},p),r[i].len?L.dist(p,r[i].path.at(-1)):999)}));
  const hit=players.sort((a,b)=>a.d-b.d)[0];
  return hit.d<=34?hit.i:-1
}
function delivery(points,end){
  if(!end||end.y<96||state.passes>=4)return null;
  const to=find(end);
  if(to<0||to===state.owner)return null;
  const target=L.runs(state,{paths})[to].path.at(-1);
  return {to,lob,paths,curl:lob?0:L.curvePass(state.us[state.owner],target,points)}
}
function shot(points){
  const a=state.us[state.owner],end=points.at(-1);
  const frac=(a.y-homeY)/Math.max(a.y-end.y,1);
  const x=L.clamp(end.y<=91?end.x:a.x+(end.x-a.x)*frac,0,400);
  let bend=0;
  for(const p of points){
    const f=(a.y-p.y)/(a.y-homeY);
    const offset=p.x-a.x-(x-a.x)*f;
    if(f>.20&&f<.8&&Math.abs(offset)>Math.abs(bend))bend=offset
  }
  return {to:-1,x,bend:L.clamp(Math.abs(bend)<12?0:bend,-110,110)}
}
const homeY=L.home;
canvas.onpointerdown=e=>{
  if(e.button!==0||drag||trial||movie||state.result!=='plan'||dialog.open)return;
  const p=coords(e);canvas.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,i:find(p),p,points:[],len:0};notice='';request()
};
function track(e){
  if(!drag||drag.id!==e.pointerId)return;
  const p=coords(e);
  if(L.dist(drag.points.at(-1)||drag.p,p)>1.3){
    drag.points.push(p);
    drag.len=Math.max(drag.len,L.dist(drag.p,p));
    if(drag.points.length>200)drag.points=drag.points.filter((p,i)=>i%2===0||i===drag.points.length-1)
  }
  request();
}
canvas.onpointermove=track;
canvas.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  track(e);
  const {i,p,points,len}=drag,end=coords(e);
  drag=null;
  if(i>=0&&i!==state.owner&&len>10){
    routeHistory.push({...paths});
    if(routeHistory.length>64)routeHistory.shift();
    paths[i]=L.route(state.us[i],points,L.reach(state)).path.slice(1);
    refresh();return
  }
  if(i>=0&&i!==state.owner){
    if(state.passes===4){notify('shoot');return}
    move({to:i,lob,paths});return
  }
  if(i===state.owner&&len>14){
    const pass=delivery(points,end);
    if(pass){move(pass);return}
  }
  if(i===state.owner||p.y<90){
    if(!L.shootable(state)){notify(state.passes===4?'limit':'pass');return}
    if(end.y>state.us[state.owner].y-34){notify('shoot');return}
    move({...shot([...points,end]),paths});return
  }
  notify('run')
};
canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null;request()};
function suspend(){
  drag=null;last=0;
  if(movie)movie.paused=true;
}
window.addEventListener('blur',suspend);
window.addEventListener('focus',refresh);
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else refresh()});
window.addEventListener('pagehide',save);
function fit(){
  const b=canvas.getBoundingClientRect(),ratio=Math.min(2.5,window.devicePixelRatio||1);
  const w=Math.round(b.width*ratio),h=Math.round(b.height*ratio);
  if(!w||!h||canvas.width===w&&canvas.height===h&&paper.width===w&&paper.height===h)return;
  canvas.width=paper.width=w;canvas.height=paper.height=h;
  const pc=paper.getContext('2d');pc.setTransform(paper.width/400,0,0,paper.height/480,0,0);PitchInk(pc).pitch();
  drag=null;paint(performance.now(),0,true)
}
function request(){if(!raf)raf=requestAnimationFrame(draw)}
function draw(now){
  raf=0;
  if(document.hidden||dialog.open)return;
  const dt=last?Math.min(now-last,60):0;last=now;
  paint(now,dt)
}
// Resize can run with a sheet open. Repaint the same instant without advancing play.
function paint(now,dt,resizing=false){
  ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(paper,0,0);ctx.setTransform(canvas.width/400,0,0,canvas.height/480,0,0);
  if(movie){
    const {t,n}=movie.clips[0];
    if(!movie.paused)movie.clock+=dt*.06*(movie.replay ? .57 : 1);
    const fi=Math.min(n-1,Math.floor(movie.clock)),st=t.frames[fi];
    ink.paint(st,{anim:true,wait:fi<=t.pre,step:fi,netAge:movie.clock-fi,
      active:st.us.map((p,i)=>L.dist(t.frames[0].us[i],p)>2),kicker:t.frames[0].owner,
      kick:Math.max(0,1-Math.abs(fi-t.pre)/9)*1.45,dive:fi>t.pre+12&&t.frames.at(-1).result!=='plan'&&st.ball.y<135,
      tail:t.frames.slice(Math.max(t.pre,fi-8),fi).map(k=>k.ball)});
    if(movie.paused||resizing)return;
    if(movie.clock>n+(t.state.result==='goal'?15:4)){
      movie.clips.shift();movie.clock=0;
      if(!movie.clips.length)finish()
    }
    request();return
  }
  if(trial){
    const t=trial.turn;
    ink.paint(t.state,{}, {anim:true,tail:t.frames.slice(-9,-1).map(k=>k.ball)});
    return
  }
  const projected={...paths},fx={};
  if(drag&&drag.len>9){
    if(drag.i===state.owner){
      fx.pass=delivery(drag.points,drag.points.at(-1));
      if(!fx.pass&&L.shootable(state))fx.shot=shot(drag.points);
    }
    else if(drag.i>=0&&drag.i!==state.owner)projected[drag.i]=drag.points;
  }else if(!game.cup&&state.result==='plan'&&!game.moves.length&&!Object.keys(paths).length&&!db.best[game.index]&&game.index<2){
    fx.hint=game.index===0?{x:263,y:54}:{x:299,y:210};
    fx.pulse=Math.sin(now/340);
    if(!resizing&&!reduced.matches)request()
  }
  ink.paint(state,{paths:projected},fx)
}
try{reset(db.game||fresh(window.BooplandFeed?.pick(L.boards.length) ?? db.cur))}catch{db.cup=null;reset(fresh(0))}
new ResizeObserver(fit).observe(canvas);fit();
})();
