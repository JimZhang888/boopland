(()=>{
'use strict';
const R=River,I=Ink,$=id=>document.getElementById(id);
const t=(key,v)=>BooplandI18n.t('bear.'+key,v);
const root=$('river'),sheet=$('sheet'), storeKey='boopland.bear-planks.v1';
const landscape=matchMedia('(max-height:620px) and (min-aspect-ratio:13/10)');
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const clone=o=>JSON.parse(JSON.stringify(o));
const day=()=>{
  const d=new Date();
  return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
};
const stamp=()=>new Date(Number(tag.slice(1))*86400000).toISOString().slice(0,10);
const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
  merge(next, other, before) {
    const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
    // A custom solution only belongs to the exact board it was played on.
    if (same(next.custom, before.custom) && !same(next.custom, other.custom) && other.custom &&
        same(next.sessions.user, before.sessions?.user)) {
      next.custom = other.custom;
      delete next.best.user;
      delete next.sessions.user;
    }
    if (same(next.draft, before.draft) && other.draft) next.draft = other.draft;
    const known = k => /^([sh]\d{1,2}|d\d{1,6})$/.test(k) ||
      (k === 'user' && same(next.custom, other.custom));
    for (const [k,v] of Object.entries(other.best || {})) {
      if (known(k) && Number.isSafeInteger(v) && v >= 0) next.best[k] = Math.min(next.best[k] ?? Infinity, v);
    }
    for (const [k,v] of Object.entries(other.sessions || {})) {
      if (known(k) && Array.isArray(v) && same(next.sessions[k] || [], before.sessions?.[k] || []))
        next.sessions[k] = v;
    }
  }
});
let db={};
try{
  const data=JSON.parse(tabSave.getItem(storeKey));
  if(data && typeof data==='object' && !Array.isArray(data)){
    db=data;
    const records=(items,valid)=>Object.fromEntries(Object.entries(items||{}).filter(([k,v])=>
      /^([sh][0-9]{1,2}|d[0-9]{1,6}|user)$/.test(k)&&valid(v)));
    db.sessions=records(data.sessions,Array.isArray);
    db.best=records(data.best,n=>Number.isSafeInteger(n)&&n>=0);
  }
}catch{}
db.sessions??={};db.best??={};
let b,s,mode,tag,log=[],editing=false,draft,edits=[],tool='posts',points=[],hint=null,note='',timer,winTimer;
let page=0,modal='',movie=null,movieTimer,solution=null,targets=[],available=[],tutorial=false;
if(!Number.isInteger(db.trail)||!R.trails[db.trail])db.trail=0;
let stageNumber=Number.isInteger(db.level)&&db.level>=0&&db.level<100?db.level:0;
if (window.BooplandFeed) stageNumber = window.BooplandFeed.pick(100);
  const pos=n=>landscape.matches?[68+100*(6-R.y(n)),90+100*R.x(n)]:[56+100*R.x(n),90+100*R.y(n)];
const dims=()=>landscape.matches?[754,552]:[512,752];
const cost=()=>log.reduce((a,k)=>a+Number(k.startsWith('lay')),0);
const mapId=()=>mode==='honey'?(s.honey?'✓ ':'⬡ ')+(db.trail+1)+'/'+R.trails.length:mode==='daily'?t('daily'):mode==='custom'?t('custom'):(stageNumber+1)+'/100';
const perfect=i=>db.best['s'+i]===Crossings[i].par;
const save=()=>{
  db.mode=editing?'editor':mode;
  db.level=stageNumber;
  if(!editing && !movie) db.sessions[tag]=log.slice();
  if(editing) db.draft=draft;
  try{tabSave.setItem(storeKey,JSON.stringify(db));}catch{}
};
function message(key){
  note=key;clearTimeout(timer);status();
  if(key) timer=setTimeout(()=>{note='';status()},2350);
}
function status(){
  const next=hint||tutorial&&solution?.path[0];
  let text;
  if(editing) text=t(note || (points.length?'endpoints':tool==='posts'?'addPosts':'firstPoint'));
  else if(movie) text=t('replay')+' · '+log.length+' / '+movie.moves.length;
  else if(note) text=t(note);
  else if(s.p===b.goal) text=t(cost()===b.level.par?'perfect':'won');
  else if(!solution) text=t('dead');
  else if(solution.limit) text=t('complex');
  else if(next) text=t(next.kind,{n:next.state.hand||s.hand});
  else if(available.some(a=>a.kind==='float')) text=t('float');
  else if(available.some(a=>a.kind==='break')) text=t('weakRules');
  else if(s.hand) text=t('carry',{n:s.hand});
  else if(b.float?.[s.raft]===s.p) text=t('unmoor');
  else if(available.some(a=>a.kind==='turn')) text=t('turn');
  else text=t(mode==='honey'&&!s.honey?'honeyFirst':'goal');
  $('msg').textContent=text;
  $('status').className=(note||!solution&&!editing&&!movie)?'warn':'';
}
function makeBtn(key,cb,cls='',label=t(key)){
  const el=document.createElement('button');
  el.className=cls;el.textContent=label;el.onclick=cb;return el;
}
function present(){
  $('controls').hidden=$('extras').hidden=editing||!!movie;
  $('tools').hidden=!editing;$('playback').hidden=!movie;
  $('map').disabled=!!movie;
  $('number').textContent=editing?t('editor'):mapId();
  $('map').setAttribute('aria-label',t('levels')+' · '+$('number').textContent);
  $('count').previousElementSibling.textContent=t(editing?'wood':'moves');
  $('count').textContent=editing?draft.planks.length+'/3':cost();
  $('par').textContent=editing?'–':b.level.par;
  $('best').textContent=editing?'–':Number.isInteger(db.best[tag])?db.best[tag]:'–';
  $('undo').disabled=!log.length;
  $('replay').disabled=!log.length;
  $('hint').disabled=!editing && s.p===b.goal;
  dailyEntry();
  $('editor').textContent=mode==='custom'?t('modify'):t('editor');
  if(editing){
    const list=['posts','wood','weak','raft','pivot'].map(k=>makeBtn(k,()=>{tool=k;points=[];message('');render()},k===tool?'active':''));
    $('tools').replaceChildren(...list,makeBtn('undo',editUndo),makeBtn('exit',()=>load('story')),makeBtn('clear',()=>show('clear')),makeBtn('test',check,'primary'));
    $('tools').children[5].disabled=!edits.length&&!points.length;
  }
  if(movie){
    $('playback').replaceChildren(makeBtn(movie.paused?'resume':'pause',()=>{
      movie.paused=!movie.paused;clearTimeout(movieTimer);present();if(!movie.paused)schedule();
    }),makeBtn('exit',()=>stopMovie(false)));
  }
  status();
}
function resetUI(){
  clearTimeout(winTimer);clearTimeout(timer);clearTimeout(movieTimer);
  movie=null;hint=null;note='';modal='';sheet.close();
}
function load(which='story',index=stageNumber,fresh=false,previous=''){
  resetUI(); editing=false;mode=which;stageNumber=index;
  const target=which==='honey'?'h'+db.trail:which==='story'?'s'+index:which==='daily'?(previous||'d'+day()):'user';
  if(which==='daily'&&!fresh&&target!==tag){
    try{
      const latest=JSON.parse(tabSave.getItem(storeKey));
      if(Array.isArray(latest?.sessions?.[target]))db.sessions[target]=latest.sessions[target];
      const best=latest?.best?.[target];
      if(Number.isSafeInteger(best)&&best>=0)db.best[target]=Math.min(best,db.best[target]??Infinity);
    }catch{}
  }
  tag=target;
  const level=which==='honey'?R.trail(Crossings,db.trail):which==='story'?Crossings[index]:which==='daily'?Crossings[100+(Number(tag.slice(1))%96)]:db.custom;
  b=R.build(level);s=b.initial;log=[];
  if(!fresh && Array.isArray(db.sessions[tag])) {
    for(const id of db.sessions[tag]){
      const a=R.actions(b,s).find(a=>R.id(a)===id);
      if(!a)break;
      s=a.state;log.push(id);
    }
  }
  update();
  if(s.p===b.goal)show('won');
}
function update(motion){
  available=R.actions(b,s);
  hint=null;note='';clearTimeout(timer);
  solution=movie?null:R.solve(b,s);
  tutorial=!movie && mode==='story' && [0,1,2,30,45,60].includes(stageNumber) && db.best[tag]==null;
  if(!movie && s.p===b.goal) db.best[tag]=Math.min(cost(),Number.isInteger(db.best[tag])?db.best[tag]:Infinity);
  render(motion);
  save();
}
function move(a){
  if(!a)return;
  const from=s.p, prior=s;
  log.push(R.id(a));s=a.state;
  update({from,prior,a});
  if(!movie && s.p===b.goal) winTimer=setTimeout(()=>show('won'),reduced.matches?30:410);
}
function undo(){
  if(!log.length||movie)return;
  db.sessions[tag]=log.slice(0,-1);load(mode,stageNumber,false,tag);
}
function giveHint(){
  if(!solution){message('dead');return}
  if(solution.limit){message('complex');return}
  hint=solution.path[0];note='';render();
}
function replay(){
  resetUI();movie={moves:log.slice(),paused:false};
  log=[];s=b.initial;update();schedule();
}
function schedule(){
  clearTimeout(movieTimer);
  if(!movie||movie.paused||document.hidden||sheet.open)return;
  movieTimer=setTimeout(()=>{
    if(!movie||movie.paused)return;
    if(log.length===movie.moves.length){stopMovie(true);return}
    move(available.find(a=>R.id(a)===movie.moves[log.length]));schedule();
  },650);
}
function stopMovie(finished){
  log=movie.moves;movie=null;clearTimeout(movieTimer);
  load(mode,stageNumber,false,tag);
  if(finished && !sheet.open) message('done');
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(movieTimer);else schedule()});
window.addEventListener('pagehide',save);
function startEditor(){
  resetUI();editing=true;edits=[];tool='posts';points=[];
  draft=clone(db.draft||{posts:[2,17,32],planks:[[17,32]]});
  refreshEdit();
}
function refreshEdit(){
  b=R.build(draft);s=b.initial;available=[];tutorial=false;note='';render();save();
}
function editUndo(){
  if(points.length)points.pop();else if(edits.length)draft=edits.pop();
  refreshEdit();
}
function editCell(n){
  const next=clone(draft);
  if(tool==='posts'){
    if(n<5||n>=30){
      const old=n<5?b.goal:b.start;
      if(old===n)return;
      next.posts=next.posts.filter(p=>p!==old); next.posts.push(n);
    }else if(next.posts.includes(n))next.posts=next.posts.filter(p=>p!==n);
    else next.posts.push(n);
    const edge=(a,c)=>next.posts.includes(a)&&next.posts.includes(c)&&!next.posts.some(p=>p!==a&&p!==c&&R.length(a,p)+R.length(p,c)===R.length(a,c));
    next.planks=next.planks.filter(e=>edge(...e));
    if(next.weak&&!edge(...next.weak))delete next.weak;
    if(next.float&&!edge(...next.float))delete next.float;
    if(next.pivot&&(!edge(...next.pivot)||!edge(next.pivot[0],next.pivot[2])))delete next.pivot;
  }else{
    if(!next.posts.includes(n)){message('postFirst');return}
    if(points.includes(n)){points=[];render();return}
    points.push(n);
    if(points.length<(tool==='pivot'?3:2)){note='';render();return}
    const [a,c,d]=points;points=[];
    const invalid=()=>{render();message('invalid')};
    const id=R.pair(a,c), edge=b.edges[id];
    if(!edge)return invalid();
    if(tool==='wood'){
      const i=next.planks.findIndex(e=>R.pair(...e)===id);
      if(i>=0)next.planks.splice(i,1);
      else if(next.planks.length<3)next.planks.push([a,c]);
      else return invalid();
    }else if(tool==='pivot'){
      if(!b.edges[R.pair(a,d)]||R.length(a,d)!==edge.len||(R.x(c)===R.x(a))===(R.x(d)===R.x(a)))return invalid();
      if(next.pivot?.[0]===a&&next.pivot[1]===c&&next.pivot[2]===d) delete next.pivot;
      else next.pivot=[a,c,d];
    }else{
      if(tool==='raft'&&(edge.len!==1||edge.a<5||edge.b>=30))return invalid();
      const k=tool==='raft'?'float':'weak';
      if(next[k]&&R.pair(...next[k])===id)delete next[k];else next[k]=[a,c];
    }
    const board=R.build(next), used=R.occupied(board,board.initial);
    if(board.turns)used.push(board.turns[1]);
    if(used.some((id,i)=>used.slice(i+1).some(o=>board.edges[id].block.includes(o))||board.float?.some(p=>R.touches(board.edges[id],p))))return invalid();
  }
  edits.push(draft);draft=next;refreshEdit();
}
function check(){
  points=[];render();
  const out=R.solve(b,b.initial,18000);
  if(!out||out.limit||out.cost===0){message(out?.limit?'complex':'unsolved');return}
  const custom={...draft,par:out.cost};
  if(JSON.stringify(db.custom)!==JSON.stringify(custom))delete db.best.user;
  db.custom=custom;load('custom',stageNumber,true);
}
function show(key){
  clearTimeout(winTimer);clearTimeout(movieTimer);
  modal=key;
  $('caption').textContent=t(key==='won'&&cost()===b.level.par?'perfect':key);
  const body=$('body');body.replaceChildren();
  function p(text,cls=''){
    const el=document.createElement('p');el.className=cls;el.textContent=text;body.append(el);
  }
  function group(...els){
    const row=document.createElement('div');row.className='group';row.append(...els);body.append(row);
  }
  if(key==='honey'){
    p(t('honeyRules'));
    const grid=document.createElement('div');grid.className='stamps';
    R.trails.forEach(([, ,par],i)=>{
      const best=db.best['h'+i],mark=best===par?'perfect':best!=null?'cleared':'';
      const el=makeBtn('',()=>loadTrail(i),mark+(mode==='honey'&&db.trail===i?' current':''),String(i+1)+(mark==='perfect'?'★':mark?'✓':''));
      el.dataset.trail=i;grid.append(el);
    });
    body.append(grid);group(makeBtn('story',()=>load('story')));
  }else if(key==='levels'){
    const count=Crossings.slice(0,100).filter((_,i)=>db.best['s'+i]!=null).length;
    p(t('won')+' '+count+'/100 · '+t('perfect')+' '+Crossings.slice(0,100).filter((_,i)=>perfect(i)).length);
    const nav=(symbol,d)=>makeBtn('',()=>{page=(page+d+5)%5;show('levels')},'',symbol);
    group(nav('‹',-1),makeBtn('',()=>load('story'),'',t('story')),nav('›',1));
    const grid=document.createElement('div');grid.className='stamps';
    for(let i=page*20;i<page*20+20;i++){
      const mark=perfect(i)?'perfect':db.best['s'+i]!=null?'cleared':'';
      const el=makeBtn('',()=>load('story',i),mark+(stageNumber===i?' current':''),String(i+1)+(mark==='perfect'?'★':mark?'✓':''));
      el.dataset.level=i+1;grid.append(el);
    }
    body.append(grid);group(makeBtn('daily',()=>load('daily')),makeBtn('editor',startEditor));
  }else if(key==='help'){
    p(t(editing?'editRules':'rules'));
    if(!editing)p(t('honeyRules'));
    for(const [icon,k] of [[I.stump(true),'raftRules'],[I.beam(74,'turn'),'pivotRules'],[I.beam(74,'weak'),'weakRules']]){
      const el=document.createElement('div');el.className='legend';
      el.innerHTML='<svg viewBox="'+(k==='raftRules'?'-42 -26':'-5 -32')+' 84 66">'+icon+'</svg>';
      const text=document.createElement('p');text.textContent=t(k);el.append(text);body.append(el);
    }
  }else if(key==='won'){
    const art=document.createElement('div');
    art.innerHTML=`<svg viewBox="0 0 260 160"><g transform="translate(107 125)">${I.stump()}${I.bear()}</g><g transform="translate(170 121)">${I.flag}</g><g stroke="#cd9648" stroke-width="3" fill="none" stroke-linecap="round"><path d="M40 30l10 7m-20 7 14 3m116-12 4-12m6 17 9-7M68 98l-9 10"/></g></svg>`;
    body.append(art);
    p((mode==='daily'?stamp():mapId())+' · '+t('moves')+' '+cost()+' / '+t('par')+' '+b.level.par,'result');
    if(mode==='honey')group(db.trail+1<R.trails.length?makeBtn('next',()=>loadTrail(db.trail+1),'primary'):makeBtn('honey',()=>show('honey'),'primary'));
    else if(mode==='story'&&stageNumber<99)group(makeBtn('next',()=>load('story',stageNumber+1),'primary'));
    else if(mode==='custom')group(makeBtn('modify',startEditor,'primary'));
    else group(makeBtn('levels',openLevels,'primary'));
    group(makeBtn('replay',replay),makeBtn('reset',()=>load(mode,stageNumber,true,tag)));
  }else if(key==='clear'){
    group(makeBtn('clear',()=>{edits.push(draft);draft={posts:[2,32],planks:[]};points=[];close();refreshEdit()},'primary'),makeBtn('close',close));
  }
  if(!sheet.open)sheet.showModal();
  body.scrollTop=0;
}
function loadTrail(index){db.trail=index;load('honey')}
$('honey').onclick=()=>show('honey');
function openLevels(){page=Math.floor(stageNumber/20);show('levels')}
function close(){sheet.close();modal='';schedule()}
sheet.oncancel=e=>{e.preventDefault();close()};
$('close').onclick=close;
$('undo').onclick=undo;
$('reset').onclick=()=>load(mode,stageNumber,true,tag);
$('hint').onclick=giveHint;
$('map').onclick=openLevels;
$('help').onclick=()=>show('help');
function dailyEntry(){
  $('daily').textContent=mode==='daily'?t('story'):t('daily')+(db.best['d'+day()]!=null?' ✓':'');
}
window.BooplandDay?.onChange(dailyEntry);
$('daily').onclick=()=>load(mode==='daily'?'story':'daily');
$('editor').onclick=startEditor;
$('replay').onclick=replay;

// Board art is laid out on one square grid. Only the coordinates rotate.
const at=(x,y,content)=>`<g transform="translate(${x} ${y})">${content}</g>`;
function span(from,to,shape){
  const [x,y]=pos(from),[u,v]=pos(to);
  return at(x,y,`<g transform="rotate(${Math.atan2(v-y,u-x)*180/Math.PI})">${shape(Math.hypot(u-x,v-y))}</g>`);
}
function water(){
  const sideways=landscape.matches,[w,h]=dims();
  let out=`<rect x="5" y="6" width="${w-10}" height="${h-12}" rx="36" fill="#eaddb9" stroke="#c7b68f" stroke-width="1.6"/>`;
  const wet=`<path d="M6 127Q65 141 107 133T239 134T366 130T506 135L506 640Q445 632 398 643T256 643T126 640T6 637Z" fill="url(#wash)" stroke="#82aa93" stroke-width="2"/>
   <path d="M8 142Q51 151 104 145T238 146T362 142T504 145M7 624Q58 618 119 626T253 630T397 631T503 625" stroke="#fffcef" stroke-width="3" opacity=".76" fill="none"/>
   <path d="M21 115q54 8 93 2m46-3q21-2 57 3m120-7q38-5 66-1m17 2 16 2M43 667q17-5 35 0m15 1 17 3m95-5q15-4 49 2m102-6q36-7 88 0" stroke="#b59962" stroke-width="2" fill="none" opacity=".48"/>`;
  out+=sideways?`<g transform="translate(758 34) rotate(90)">${wet}</g>`:wet;
  for(let i=0;i<22;i++){
    const x=sideways?153+(i*51)%433:30+(i*127)%424;
    const y=sideways?68+(i*127)%445:160+(i*51)%445;
    out+=at(x,y,`<path d="M0 0q9 5 18 0t18 0m-21 8q6-1 12 0" fill="none" stroke="${i%3?'#fffdf0':'#72a89e'}" opacity=".6" stroke-width="2.6"/>`);
  }
  for(let n=0;n<35;n++){
    if(editing)out+=at(...pos(n),'<circle r="23" fill="#fffaec" fill-opacity=".48" stroke="#839984" stroke-width="2" stroke-dasharray="6 6"/>');
    else if(n>=5&&n<30)out+=at(...pos(n),'<circle r="3.9" fill="#69988f" opacity=".48"/>');
  }
  return out;
}
function render(motion){
  present();
  const [w,h]=dims();root.setAttribute('viewBox',`0 0 ${w} ${h}`);
  const chosen=hint||tutorial&&solution?.path[0];
  const active=(kind,n)=>available.find(a=>a.kind===kind&&a.to===n);
  const using=(a)=>chosen&&a&&R.id(a)===R.id(chosen);
  const target=(x,y,n,a,what,r=40)=>{
    targets.push({x,y,n,a,what,r});
  };
  const ghost=b.float?.[1-s.raft], raft=b.float?.[s.raft], used=R.occupied(b,s);
  let back=water(), posts='', planks='', gems='', top='', hits='';
  targets=[];
  if(editing)for(let i=0;i<35;i++)target(...pos(i),i,null,'cell',49);
  const trace=(a,c,col)=>span(a,c,len=>`<path d="M25 0H${len-27}" stroke="${col}" stroke-width="6" stroke-dasharray="9 11"/>`);
  if(b.pivot)back+=trace(b.pivot[0],b.pivot[2-s.side],'#88984b');
  if(b.float)back+=trace(raft,ghost,'#418297');
  for(const a of available)if(a.kind==='lay')back+=trace(s.p,a.to,'#37836a');
  for(const n of b.level.posts){
    const [x,y]=pos(n);
    const a=available.find(a=>a.kind!=='take'&&a.to===n);
    if(!editing)target(x,y,n,a,'post');
    let piece=n===ghost?'<ellipse rx="33" ry="22" stroke="#347490" stroke-width="4" stroke-dasharray="9 7" fill="#d8eeee"/>':I.stump(n===raft);
    if(n===b.goal)piece+=I.flag;
    if(n===b.pivot?.[0])piece+='<circle r="16" fill="#eef1c4" stroke="#6a793e" stroke-width="3"/><path d="M6-6A9 9 0 1 0 8 6M6-11v7h-7" fill="none" stroke="#577042" stroke-width="3"/>';
    if(editing&&points.includes(n))piece+='<circle r="40" fill="none" stroke="#b65933" stroke-width="5"/>';
    if(a){
      const col=a.kind==='break'?'#b94d32':a.kind==='float'?'#276e87':a.kind==='turn'?'#6e7b34':'#357962';
      const icon={lay:'M-10 0H10M0-10V10',turn:'M7-7A10 10 0 1 0 10 3M7-13v7H0',float:'M-12-4q6-5 12 0t12 0M-12 5q6-5 12 0t12 0',break:'M0-10V2M0 9v1',walk:'M-9 0l6 6L9-7'}[a.kind];
      piece+=`<ellipse rx="35" ry="23" stroke="${col}" stroke-width="4" fill="none" ${a.kind==='lay'?'stroke-dasharray="8 6"':''}/>
      <circle r="17" fill="${col}" stroke="#fff8e2" stroke-width="2"/>
      <path d="${icon}" fill="none" stroke="#fffaed" stroke-width="4"/>`;
    }
    if(!editing&&n===b.level.honey&&!s.honey){
      piece+=`<g transform="translate(0 -33)" data-comb="${n}"><path d="M-20 -3L-10 -20H10L20 -3L10 14H-10Z" fill="#ffcd49" stroke="#95501a" stroke-width="3"/>
      <path d="M-12 -3l6 -10H6L12 -3L6 7H-6Z" fill="#e88320" stroke="#fff1ab" stroke-width="3"/></g>`;
    }
    posts+=at(x,y,piece);
  }
  for(const id of used){
    const e=b.edges[id],kind=b.turns?.includes(id)?'turn':id===b.weak&&!s.broken?'weak':'wood';
    const near=R.touches(e,s.p),to=near?R.other(e,s.p):e.b;
    const a=near&&active('take',to);
    const [x1,y1]=pos(e.a),[x2,y2]=pos(e.b);
    let x=(x1+x2)/2,y=(y1+y2)/2;
    const start=kind==='turn'?b.pivot[0]:e.a;
    const end=R.other(e,start);
    let shape=span(start,end,len=>at(21,0,I.beam(len-42,kind)));
    if(kind==='turn'&&motion?.a.kind==='turn'&&!reduced.matches){
      const [px,py]=pos(start),[ex,ey]=pos(end),[ox,oy]=pos(b.pivot[motion.prior.side+1]);
      const angle=(ex-px)*(oy-py)-(ey-py)*(ox-px)>0?90:-90;
      shape=`<g><animateTransform attributeName="transform" type="rotate" from="${angle} ${px} ${py}" to="0 ${px} ${py}" dur=".28s"/>${shape}</g>`;
    }
    planks+=shape;
    if(!editing&&near&&e.len===1){
      const [dx,dy]=I.liftOffset(w,...pos(s.p),x,y);
      gems+=`<path d="M${x} ${y}l${dx} ${dy}" stroke="#89653f" stroke-width="3"/>`;
      x+=dx;y+=dy;
    }
    if(kind==='wood'){
      gems+=at(x,y,`<circle r="${a?21:17}" fill="${a?'#a2532e':'#f8d69c'}" stroke="${a?'#fff3cf':'#976337'}" stroke-width="3"/><text y="9" fill="${a?'#fffbea':'#69482f'}" font-size="26" text-anchor="middle" font-weight="700">${e.len}</text>`);
    }else if(near){
      const col=kind==='weak'?'#b24b33':'#64773c';
      gems+=at(x,y,`<circle r="17" fill="${col}" stroke="#fff7e2" stroke-width="2"/><path d="${kind==='weak'?'M0-10V2M0 9v1':'M7-7A10 10 0 1 0 10 3M7-13v7H0'}" stroke="white" stroke-width="4" fill="none"/>`);
    }
    if(!editing)target(x,y,to,a,kind,37);
  }
  if(!editing){
    const [x,y]=pos(s.p);
    const cub=I.bear(!!s.hand);
    const scale=s.p===b.start ? .8 : .69;
    const anim=motion&&!reduced.matches;
    let movement='';
    if(anim && motion.from!==s.p){
      const [px,py]=pos(motion.from);
      movement=`<animateTransform attributeName="transform" type="translate" values="${px-x} ${py-y};${(px-x)/2} ${(py-y)/2-12};0 0" dur=".225s"/>`;
    }
    top+=at(x,y+12,`<g>${movement}<g transform="scale(${scale})">${cub}</g></g>`);
    if(s.hand)top+=at(x,y+28,`<rect x="-22" y="-12" width="44" height="29" rx="8" fill="#895432" stroke="#ffecb4" stroke-width="2"/><text y="11" font-weight="bold" font-size="24" fill="#fffcdf" text-anchor="middle">${s.hand}</text>`);
    if(anim){
      const [u,v]=pos(motion.a.to);
      top+=at(u,v,`<ellipse rx="38" ry="27" fill="none" opacity="0" stroke="#fff9d3" stroke-width="5"><animate attributeName="opacity" values="1;.5;0" dur=".4s"/><animate attributeName="rx" values="30;62" dur=".4s"/><animate attributeName="ry" values="25;44" dur=".4s"/></ellipse>`);
    }
  }
  for(const [i,g] of targets.entries()){
    if(movie)break;
    const {x,y,n,a,what,r}=g;
    if(using(a)){
      const size=what==='post'?42:29;
      // Aim from open water, keeping the arrow clear of adjacent badges.
      const room=sign=>Math.min(sign>0?w-x:x,...targets.filter(q=>q!==g).map(q=>Math.hypot(q.x-x-sign*(size+25),q.y-y)));
      const sign=room(1)>=room(-1)?1:-1;
      top+=at(x,y,`<g><circle r="${size}" fill="none" stroke="#fff6cb" stroke-width="9"/><circle r="${size}" fill="none" stroke="#b6532d" stroke-width="4.5" stroke-dasharray="10 6"/>
      <g transform="scale(${sign} 1) translate(${size+9} 0)"><path d="M0 0l18-14v8h18V6H18v8Z" stroke="#fffaed" stroke-width="3" fill="#b6532d"/>${reduced.matches?'':'<animateTransform attributeName="transform" additive="sum" type="translate" values="0 0;6 0;0 0" dur=".9s" repeatCount="indefinite"/>'}</g></g>`);
    }
    if(a||editing){
      const label=editing?t(tool):t(a.kind,{n:s.hand||a.state.hand});
      const attr='role="button" tabindex="0" aria-label="'+label+' ('+(R.x(n)+1)+', '+(R.y(n)+1)+')"';
      hits+=at(x,y,`<g data-target="${i}" data-action="${a?R.id(a):'cell'+n}" ${attr}><circle class="hit" r="${r}" fill="transparent"/></g>`);
    }
  }
  root.innerHTML=I.defs+`<g stroke-linejoin="round" stroke-linecap="round">${back+posts+planks+gems+top}
  <rect width="100%" height="100%" fill="none" filter="url(#grain)" opacity=".065" style="mix-blend-mode:multiply" pointer-events="none"/>${hits}</g>`;
}
function activate(g){
  if(!g||movie)return;
  if(editing){editCell(g.n);return}
  if(s.p===b.goal){show('won');return}
  if(g.a){move(g.a);return}
  if(mode==='honey'&&!s.honey&&g.n===b.goal){message('honeyFirst');return}
  if(g.what==='weak'){message('weakRules');return}
  if(g.what==='turn'){message('pivotRules');return}
  if(g.n===b.float?.[1-s.raft]){message('unmoor');return}
  if(g.what==='wood'){message(s.hand?'full':'near');return}
  if(g.n===s.p){giveHint();return}
  message(s.hand?'wrong':'near');
}
root.addEventListener('click',event=>{
  const el=event.target.closest('[data-target]');
  if(!event.detail&&el){activate(targets[+el.dataset.target]);return}
  const point=new DOMPoint(event.clientX,event.clientY).matrixTransform(root.getScreenCTM().inverse());
  let best=Infinity,hit;
  for(const g of targets){
    const dist=Math.hypot(g.x-point.x,g.y-point.y);
    if(dist>(g.a?g.r+5:g.r))continue;
    const score=dist+(g.a?0:5);
    if(score<best){best=score;hit=g}
  }
  if(!hit&&!editing&&!movie){
    // The entire exposed plank is tappable, even outside its number medallion.
    for(const g of targets){
      if(g.a?.kind!=='take')continue;
      const [x1,y1]=pos(s.p),[x2,y2]=pos(g.n);
      const dx=point.x-Math.max(Math.min(x1,x2),Math.min(point.x,Math.max(x1,x2)));
      const dy=point.y-Math.max(Math.min(y1,y2),Math.min(point.y,Math.max(y1,y2)));
      if(Math.hypot(dx,dy)<23){hit=g;break}
    }
  }
  activate(hit);
});
root.addEventListener('keydown',e=>{
  if(!['Enter',' '].includes(e.key))return;
  const el=e.target.closest('[data-target]');
  if(el){e.preventDefault();activate(targets[+el.dataset.target]);root.querySelector('[data-target]')?.focus()}
});
window.addEventListener('keydown',e=>{
  if(sheet.open||e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
  if(e.key==='z'){if(editing)editUndo();else undo()}
  if(e.key==='h'&&!editing&&!movie)giveHint();
  if(e.key==='Escape'&&movie)stopMovie(false);
});
landscape.addEventListener('change',()=>render());
window.addEventListener('boopland:languagechange',()=>{render();if(sheet.open)show(modal)});
try{
  if(db.mode==='editor')startEditor();
  else load(db.mode==='honey'?'honey':db.mode==='daily'?'daily':db.mode==='custom'&&db.custom?'custom':'story');
}catch{db={best:{},sessions:{}};load('story',0)}
})();

