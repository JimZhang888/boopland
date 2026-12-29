'use strict';
const $=id=>document.getElementById(id);
const t=(key,vars)=>BooplandI18n.t('switchyard.'+key,vars);
const icons={
  back:'M21 12H3M12 3L3 12 12 21',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  help:'M22 12a10 10 0 1 1 -20 0a10 10 0 1 1 20 0 M8.5 9C8 4 17 5 15 10Q14.7 11.4 12 12.3V14M12 17.3v.3',
  pause:'M6 4h3v16H6zM15 4h3v16h-3z',
  play:'M6 3L20 12 6 21Z',
  check:'M6 12l4 4 8 -9 M21 11A9 9 0 1 1 16 4',
  fork:'M5 21V5M2 8L5 4 8 8M5 19L20 4M14 4H20V10',
  train:'M2 16H22L20 12H19V8H10V4H3V16 M2 4H11M5 7H7V10H5Z M15 8V4H18V8 M9 18a2.5 2.5 0 1 1 -5 0M19 18a2.5 2.5 0 1 1 -5 0',
  close:'M5 5L19 19M5 19L19 5',
  retry:'M3 4V11H10 M3 11A9 9 0 1 1 6 19',
  next:'M3 12H21M13 4L21 12 13 20',
  star:'M12 2L15 9 22 9 17 14 18 21 12 17 6 21 7 14 2 9 9 9Z'
};
function icon(key){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  svg.setAttribute('width','100%');svg.setAttribute('height','100%');
  const p=document.createElementNS(svg.namespaceURI,'path');
  for(const [k,v] of Object.entries({d:icons[key],fill:['play','pause'].includes(key)?'currentColor':'none',stroke:'currentColor','stroke-width':1.9,'stroke-linecap':'round','stroke-linejoin':'round'}))p.setAttribute(k,v);
  svg.append(p);return svg;
}
document.querySelectorAll('[data-icon]').forEach(el=>el.append(icon(el.dataset.icon)));
function elem(tag,content,cls){
  const node=document.createElement(tag);
  if(content!=null)node.textContent=content;
  if(cls)node.className=cls;
  return node;
}
const saveKey='boopland.switchyard.v1';
function read(){
  let value;
  try{value=JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(saveKey))}catch{}
  return shifts.map((_,i)=>[1,2,3].includes(value?.[i])?value[i]:0);
}
let scores=read();
const unlocked=()=>scores.includes(0)?scores.indexOf(0):scores.length-1;
const view=makeView($('field'),$('points'));
let yard,mode,panel=null,previousFocus,now,finishTime,errorUntil,frame=0,last,pace=1,coasting,returnToPause;
function refresh(){
  $('number').textContent=String(yard.index+1).padStart(2,'0')+(yard.variant?'·'+String.fromCharCode(64+yard.variant):'');
  const n=yard.good,total=yard.trains.length,par=yard.par;
  for(const [id,key,val,label] of [['good','arrive',n,total],['cost','taps',yard.taps,par]]){
    const el=$(id);
    el.querySelector('b').textContent=val+'/'+label;
    el.title=t(key,{n:val,par,total});el.setAttribute('aria-label',el.title);
  }
  $('cost').classList.toggle('over',yard.taps>par);
  const play=mode==='ready';
  $('go').replaceChildren(icon(play?'play':'pause'),elem('span',t(play?'go':'pause')));
  $('speed').textContent=pace+'×';
  $('queue').setAttribute('aria-label',t('queue')+' · '+yard.trains.map(v=>t(v.symbol)).join(', '));
  for(const node of yard.junctions){
    let dst=node;
    while(!dst.symbol)dst=dst.out[yard.state>>dst.id&1].end;
    const b=$('points').children[node.id];
    b.setAttribute('aria-label',t('point',{n:node.id+1,station:t(dst.symbol)}));
    b.setAttribute('aria-keyshortcuts',String(node.id+1));
  }
  hint();
}
function hint(){
  let key=yard.index===0?'start':yard.index<3?'route':yard.index>=12&&mode==='ready'?'twins':'budget';
  if(yard.bad)key=now<errorUntil?'error':'target';
  const msg=t(key,{n:key==='target'?yard.need:yard.par});
  if($('hint').textContent!==msg)$('hint').textContent=msg;
}
function queue(){
  const row=$('queue');
  if(row.children.length!==yard.trains.length){
    row.replaceChildren(...yard.trains.map(()=>elem('canvas')));
  }
  yard.trains.forEach((train,i)=>{
    const tile=row.children[i],c=tile.getContext('2d');
    const active=!train.done&&train.road.length===1&&train.distance>0;
    tile.width=tile.height=96;
    const {oval,path,emblem}=brush(c);
    if(train.done){
      oval(48,48,37,37,train.ok?'#67946b':'#bf6856');
      path(train.ok?'M30 49L43 62 67 35':'M32 32L64 64M32 64L64 32',null,cream,9);
    }else{
      if(active)oval(48,48,44,44,brass,ink,3);
      emblem(train.symbol,48,48,active?37:34);
    }
  });
}
function draw(){view.draw(yard,now,mode==='ready')}
function resize(){
  document.querySelector('main').style.setProperty('--head',$('stage').offsetTop+'px');
  view.resize(yard);draw();
}
function loadShift(index,order,variant=0){
  cancelAnimationFrame(frame);
  yard=buildYard(index,order,variant);
  now=errorUntil=0;finishTime=Infinity;mode='ready';coasting=returnToPause=false;
  $('points').replaceChildren(...yard.junctions.map(node=>{
    const button=elem('button');
    button.onpointerdown=e=>{
      if(e.button!==0)return;
      e.preventDefault();toggle(node);
    };
    button.onclick=e=>{if(!e.detail)toggle(node)};
    return button;
  }));
  queue();refresh();resize();dismiss();
}
function toggle(node){
  if(panel||mode==='over'||!node||coasting)return;
  yard.state^=1<<node.id;
  yard.taps++;node.click=now;
  refresh();draw();
}
function depart(){
  if(mode==='ready'){
    mode='run';refresh();startClock();
  }else if(mode==='run')show('pause');
  else show('result');
}
function arrived(stop,train){
  train.arrived=now;
  if(!train.ok)errorUntil=now+1.85;
  if(yard.good+yard.bad===yard.trains.length)finishTime=now+.95;
  refresh();
}
function tick(clock){
  if(panel||document.hidden)return;
  const dt=Math.min(.065,Math.max(0,(clock-last)/1000));
  last=clock;
  now+=dt*(mode==='ready'?1:pace);
  if(mode==='run'){
    const atEntry=yard.trains.filter(a=>!a.done&&a.distance>=0&&a.road.length===1).length;
    const done=yard.good+yard.bad;
    advance(yard,dt*pace*(coasting?2:1),arrived);
    coasting=yard.trains.every(a=>a.done||a.road[a.road.length-1].end.symbol);
    if(done!==yard.good+yard.bad||atEntry!==yard.trains.filter(a=>!a.done&&a.distance>=0&&a.road.length===1).length)queue();
    if(errorUntil && now>errorUntil){errorUntil=0;hint()}
    if(now>=finishTime){finish();return}
  }
  draw();
  if(mode==='run'||!view.still.matches)frame=requestAnimationFrame(tick);
}
function result(){
  return yard.bad===0?(yard.taps<=yard.par?3:2):yard.good>=yard.need?1:0;
}
function finish(){
  mode='over';
  const recent=read();
  scores=scores.map((v,i)=>Math.max(v,recent[i],i===yard.index?result():0));
  try{(window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(saveKey,JSON.stringify(scores))}catch{}
  draw();show('result');
}
function dismiss(){
  if(returnToPause&&panel!=='pause'){
    returnToPause=false;
    show('pause');return;
  }
  returnToPause=false;
  panel=null;
  $('overlay').hidden=true;
  $('points').inert=$('actions').inert=false;
  if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
  previousFocus=null;
  if(mode==='over'){show('result');return}
  startClock();
}
function startClock(){
  if(panel||document.hidden)return;
  last=performance.now();
  cancelAnimationFrame(frame);
  frame=requestAnimationFrame(tick);
}
function stars(n,large=false){
  const span=elem('span',null,large?'stars large':'stars');
  span.append(elem('strong','★'.repeat(n)),'★'.repeat(3-n));
  span.setAttribute('aria-label',t('grade',{n}));
  return span;
}
function show(name){
  if(!panel)previousFocus=document.activeElement;
  if(panel==='pause'&&name!=='pause')returnToPause=true;
  if(name==='pause'&&mode==='over')name='result';
  panel=name;
  cancelAnimationFrame(frame);
  $('overlay').hidden=false;
  $('points').inert=$('actions').inert=true;
  $('close').hidden=name==='result';
  const body=$('body'),actions=$('buttons');
  body.replaceChildren();actions.replaceChildren();
  let title=name;
  const add=(key,glyph,action,primary=false,onlyIcon=false)=>{
    const btn=elem('button',null,primary?'primary':'');
    if(glyph)btn.append(icon(glyph));
    if(!onlyIcon)btn.append(elem('span',t(key)));
    btn.setAttribute('aria-label',t(key));btn.title=t(key);
    btn.onclick=action;actions.append(btn);
  };
  const reset=()=>loadShift(yard.index,yard.order,yard.variant);
  const remixes=()=>{
    if(!scores[yard.index])return;
    add('mix',null,()=>loadShift(yard.index,mixedOrder(yard.index,yard.order),yard.variant));
    add('reroute',null,()=>loadShift(yard.index,yard.order,yard.variant%(yard.stops.length*2)+1));
  };
  const list=()=>show('shifts');
  const stat=()=>{
    const line=elem('div',null,'summary');
    line.append(elem('span',t('arrive',{n:yard.good,total:yard.trains.length})),elem('span',t('taps',{n:yard.taps,par:yard.par})));
    body.append(line);
  };
  if(name==='shifts'){
    const recent=read();
    scores=scores.map((value,i)=>Math.max(value,recent[i]));
    const grid=elem('div',null,'list');
    scores.forEach((score,i)=>{
      const b=elem('button',i+1,i===yard.index?'current':'');
      b.disabled=!window.BooplandFeed && i>unlocked();
      if(!b.disabled)b.append(stars(score));
      b.onclick=()=>loadShift(i);grid.append(b);
    });
    remixes();
    body.append(elem('strong','★ '+scores.reduce((a,b)=>a+b,0)+' / '+scores.length*3),grid);
  }else if(name==='help'){
    const pic=elem('canvas');
    pic.width=620;pic.height=130;
    const c=pic.getContext('2d'),a=brush(c);
    a.place(127,80,1.6);a.engine('R');c.restore();
    a.emblem('R',35,60,32);
    a.place(535,67,1.3);a.station('R');c.restore();
    a.path('M207 67H449M427 52L449 67 427 82',null,'#b0864d',5);
    a.place(323,64,1.4);a.lever(0);c.restore();
    body.append(pic);
    for(const [glyph,key] of [['fork','play'],['train','preview'],['star','scoring']]){
      const p=elem('p',null,'rules');
      p.append(icon(glyph),elem('span',t(key,{n:yard.need,par:yard.par})));body.append(p);
    }
    add('close',null,dismiss,true);
  }else if(name==='pause'){
    stat();
    body.append(elem('p',t('budget',{n:yard.par})));
    add('shifts','grid',list,false,true);add('retry','retry',reset);
    add('resume','play',dismiss,true);
  }else{
    const n=result(),end=yard.index===shifts.length-1;
    title=n===0?'lose':end?'done':n===3?'perfect':'win';
    body.append(stars(n,true));stat();
    const note=n===0?t('target',{n:yard.need}):n<3?t('budget',{n:yard.par}):'★ '+scores.reduce((a,b)=>a+b,0)+' / '+scores.length*3;
    body.append(elem('p',note));
    add('shifts','grid',list,end&&n>0,true);
    add(n?'retry':'again','retry',reset,!n||end);
    remixes();
    if(n&&!end)add('next','next',()=>loadShift(yard.index+1),true);
  }
  $('heading').textContent=t(title);
  $('panel').scrollTop=0;
  (actions.querySelector('.primary')||body.querySelector('.current')||$('close')).focus({preventScroll:true});
}
$('levels').onclick=()=>show('shifts');
$('help').onclick=()=>show('help');
$('reset').onclick=()=>mode==='run'?show('pause'):loadShift(yard.index,yard.order,yard.variant);
$('close').onclick=dismiss;
$('go').onclick=depart;
$('speed').onclick=()=>{
  pace=pace===1 ? .5 : pace===.5 ? 1.5 : 1;
  refresh();
};
document.addEventListener('keydown',e=>{
  if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.key==='Escape'){
    if(panel&&panel!=='result')dismiss();
    else if(!panel&&mode==='run')show('pause');
  }else if(!panel){
    if(/^[1-4]$/.test(e.key))toggle(yard.junctions[Number(e.key)-1]);
    if(e.code==='Space'&&(e.target===document.body||e.target===$('go'))){
      e.preventDefault();depart();
    }
  }
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    cancelAnimationFrame(frame);
    if(!panel&&mode==='run')show('pause');
  }else if(!panel)dismiss();
});
window.addEventListener('boopland:languagechange',()=>{
  refresh();if(panel)show(panel);resize();
});
loadShift(window.BooplandFeed?.pick(scores.length) ?? unlocked());
new ResizeObserver(resize).observe($('stage'));
view.still.addEventListener('change',startClock);
