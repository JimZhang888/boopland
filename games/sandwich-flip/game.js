(() => {
'use strict';
// The loader owns the retry screen if an earlier resource was interrupted.
if(!window.BooplandI18n || !window.FlipKitchen || !window.KitchenArt || !window.SandwichOrders) return;
const {neighbors,reverse,flip,connected,solver} = window.FlipKitchen;
const {svg,defs,chef,tower} = window.KitchenArt;
const classic = window.SandwichOrders;
const regularCount=classic.length;
const slideStart=regularCount+window.SandwichRemix.length;
const slide=i=>i>=slideStart;
const remix=window.SandwichRemix.concat(window.SandwichSlide);
const orders=classic.concat(remix.map(([id,g,pos])=>[classic[id-1][0],classic[id-1][1],g,pos]));
const total = orders.length;
const special=i=>i>=regularCount;
const numberOf=i=>special(i)?remix[i-regularCount][0]:i+1;
const entryNumber=i=>String(numberOf(i)).padStart(2,'0');
const section=i=>slide(i)?slideStart:special(i)?regularCount:0;
const limit=i=>slide(i)?total:special(i)?slideStart:regularCount;
const grades=i=>ratings.slice(section(i),limit(i));
const storeKey = 'boopland:sandwich-flip:v1';
const t = (k,vars) => BooplandI18n.t('sandwich-flip.'+k,vars);
const $ = id => document.getElementById(id);
const boardEl = $('board'), panel = $('panel'), status = $('status');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const icon = (name,cls='') => svg('0 0 24 24','<use href="#'+name+'"/>','icon '+cls);
const face = { B:'#ffc476', T:'#ed6548', C:'#ffcd43', L:'#a0c75d', E:'#fff8d6', U:'#94bb6a', O:'#daa6c8', H:'#f59995' };
const outline = {B:'#a15e35',T:'#a9422f',C:'#bb7829',L:'#567540',E:'#ad793f',U:'#3e714d',O:'#875278',H:'#ab5148'};
const decorations = {
  B:'<path d="M16 11Q36 8 62 10L137 9Q146 9 146 15Q147 22 132 22L20 22Q10 21 16 11" fill="#ffdfa0"/><path d="M30 14l4-1m10 6 2-1m22-5 3 0m52 5 3-2m9-4 4 1m-46 4 3 0" stroke="#cf884b" stroke-width="3"/>',
  C:'<path d="M52 23Q59 36 67 23M104 25Q112 15 120 25" fill="#ffcd43" stroke="#bb7829" stroke-width="2"/><path d="M29 14h4m44 3h5m46-6h3" stroke="#d8932c" stroke-width="6"/>',
  E:'<path d="M45 23Q52 5 81 5Q110 5 117 23Z" fill="url(#yolk)" stroke="#dc9330" stroke-width="2"/><path d="M59 15l8-3" stroke="#fff7af" stroke-width="3"/>',
  T:'<path d="M19 11Q60 9 137 12" fill="none" stroke="#ffae7c" stroke-width="4"/><path d="M31 14l3 3m20 2 4-3m33-2 4 4m26-2 4-2" stroke="#ffe297" stroke-width="4"/>',
  L:'<path d="M15 20Q24 6 37 16T63 16T90 16T118 16T145 16" stroke="#e2ee9f" stroke-width="4" fill="none"/>',
  H:'<path d="M20 18Q37 7 50 16T78 16M107 17Q119 9 138 15" fill="none" stroke="#ffc3ae" stroke-width="4"/>',
  U:'<path d="M15 21Q83 26 145 20" fill="none" stroke="#487956" stroke-width="5"/><path d="M42 12l4 3m13-1 4-2m26 1 5 3m12-1 4-2" stroke="#f9ffc7" stroke-width="4"/>',
  O:'<path d="M21 18Q81 8 138 18" stroke="#fce1e6" stroke-width="5" fill="none"/><path d="M39 11l3 8m70-10-1 9" stroke="#bd7ca4" stroke-width="3"/>'
};
function slice(k, split=false) {
  const shape = k==='L' ? 'M13 11Q16-1 28 7Q40 0 56 8Q65 0 79 7Q94 1 106 7Q126-1 135 7Q152 4 152 14Q159 27 138 24Q127 32 110 23Q97 30 83 24Q72 29 60 23Q43 29 34 23Q15 31 14 22Q0 19 13 11Z'
    : 'M9 12Q10 5 21 5Q85 3 139 5Q151 5 151 13L151 18Q151 25 142 25Q78 27 19 25Q8 25 9 18Z';
  return '<svg aria-hidden="true" viewBox="0 0 160 30" preserveAspectRatio="none" stroke-linecap="round"><path d="'+shape+'" fill="'+face[k]+'" stroke="'+outline[k]+'" stroke-width="2.5"/>'+decorations[k]+(split?'<path d="M14 10L13 19M146 10L147 19" stroke="#c58248" stroke-width="3" opacity=".32"/>':'')+'</svg>';
}
$('art').innerHTML = defs;
$('chefArt').innerHTML = chef;

const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
  scores: { ratings:'max' },
  levels: ['saved'],
  merge(next, other, before, slots) {
    if (next.sounds === before.sounds && typeof other.sounds === 'boolean') next.sounds = other.sounds;
    if (!other.remix?.saved) return;
    next.remix ??= {active:null, saved:{}, ratings:remix.map(() => 0)};
    slots(next.remix.saved, other.remix.saved, before.remix?.saved);
    next.remix.ratings = next.remix.ratings.map((r,i) => {
      const n = other.remix.ratings?.[i];
      return [1,2].includes(n) ? Math.max(r,n) : r;
    });
  }
});
let storage, data;
try {
  storage = tabSave;
  data = JSON.parse(storage.getItem(storeKey));
} catch {}
const validIndex = (i,count) => Number.isInteger(i) && i>=0 && i<count;
const ratings = orders.map((_,i)=>{
  const r=special(i)?data?.remix?.ratings?.[i-regularCount]:data?.ratings?.[i];
  return [1,2].includes(r)?r:0;
});
const saved = {};
let standardIndex=validIndex(data?.level,regularCount)?data.level:0;
const resumeRemix=validIndex(data?.remix?.active,remix.length);
let level = window.BooplandFeed?.pick(regularCount) ?? (resumeRemix?regularCount+data.remix.active:standardIndex);
let sounds = data?.sounds !== false, audio;
let spec, edges, goal, width, height, solverNow, stack, history, moves, usedHelp;
let selected=-1, focusAt=0, tip=null, info=null, modal='', page=0, dragged, flight, padMode=false;
let previewAt=-1, keyMode=false;
let fromFocus = null;
function stateFor(i,record) {
  const [w,layout,target]=orders[i], grid=[...layout].map(k=>k==='.'?'':k);
  const links=neighbors(grid.length,w,orders[i][3]), states=[grid], log=[];
  if(Array.isArray(record?.moves)) {
    for(const m of record.moves.slice(0,target.length-1)){
      if(!Array.isArray(m)||m.length!==2) break;
      const next=flip(states.at(-1),links,m[0],m[1]);
      if(!next) break;
      log.push(m);
      states.push(next);
    }
  }
  return {states,log,links};
}
for (let i=0;i<total;i++) {
  const record=special(i)?data?.remix?.saved?.[i-regularCount]:data?.saved?.[i];
  if(record) {
    const {log}=stateFor(i,record);
    saved[i]={moves:log,used:!!record.used};
  }
}
function save(setting){
  saved[level]={moves,used:usedHelp};
  if(!special(level))standardIndex=level;
  // Preserve every v1 field and its indexing. Challenge progress is additive.
  const mainSave={},altSave={};
  for(const [id,record] of Object.entries(saved)){
    if(special(+id))altSave[id-regularCount]=record;
    else mainSave[id]=record;
  }
  const entry={level:standardIndex,saved:mainSave,ratings:grades(0),sounds};
  if(Object.keys(altSave).length){
    entry.remix={active:special(level)?level-regularCount:null,saved:altSave,ratings:ratings.slice(regularCount)};
  }
  try{ storage?.setItem(storeKey,JSON.stringify(entry),setting); }catch{}
}
function sound(kind) {
  if(!sounds || document.hidden)return;
  try{
    audio ??= new (window.AudioContext||window.webkitAudioContext)();
    if(audio.state==='suspended')audio.resume().catch(()=>{});
    const start=audio.currentTime;
    const osc=audio.createOscillator(), gain=audio.createGain();
    const [a,b,d]=({select:[510,710,.08],move:[220,70,.16],win:[610,1120,.23],error:[170,95,.18],undo:[260,430,.13]})[kind];
    osc.type='sine';
    osc.frequency.setValueAtTime(a,start);osc.frequency.exponentialRampToValueAtTime(b,start+d);
    gain.gain.setValueAtTime(.001,start);gain.gain.exponentialRampToValueAtTime(.085,start+.01);
    gain.gain.exponentialRampToValueAtTime(.001,start+d);
    osc.connect(gain).connect(audio.destination);osc.start(start);osc.stop(start+d);
  }catch{}
}
function start(i,reset=false) {
  dragged=null;
  stopFlight(false); closePanel(false);
  level=i;spec=orders[i];
  [width,,goal]=spec;height=spec[1].length/width;
  const record=reset?null:saved[i];
  const {states,log,links}=stateFor(i,record);
  history=states;moves=log;edges=links;usedHelp=!!record?.used;
  solverNow=solver(goal,edges);
  stack=history.at(-1);
  selected=-1;focusAt=stack.findIndex(Boolean);tip=null;info=null;
  boardEl.replaceChildren();
  stack.forEach((s,i)=>{
    const btn=document.createElement('button');
    btn.className='tile';btn.dataset.cell=i;
    boardEl.append(btn);
  });
  $('ticket').style.setProperty('--n',goal.length);
  document.querySelector('main').style.setProperty('--ticket',Math.max(145,goal.length*14+22)+'px');
  boardEl.style.gridTemplateColumns='repeat('+width+',minmax(0,1fr))';
  boardEl.style.gridTemplateRows='repeat('+height+',minmax(0,1fr))';
  translate();save();
  if(finished()) end();
}
function translate(){
  $('number').textContent=special(level)?(slide(level)?'⇉ ':'↻ ')+entryNumber(level):entryNumber(level)+' / '+regularCount;
  const label=document.querySelector('.host strong');
  label.dataset.i18n='sandwich-flip.'+(slide(level)?'slide':special(level)?'remix':'order');
  label.textContent=BooplandI18n.t(label.dataset.i18n);
  $('targetLabel').textContent=t('target');
  $('audio').innerHTML=icon(sounds?'sound':'mute');
  $('audio').setAttribute('aria-label',t(sounds?'off':'on'));
  $('audio').title=t(sounds?'off':'on');
  $('rows').innerHTML=[...reverse(goal)].map(k=>'<div class="layer">'+slice(k)+'<span>'+t(k)+'</span></div>').join('');
  draw();resize();if(modal)openPanel(modal);
}
function resize(){
  const stage=boardEl.parentNode;
  const w=stage.clientWidth-3, h=stage.clientHeight-9;
  const cell=Math.max(38,Math.min(w/(width+.22),h/(height+.22)));
  const x=Math.min(w,cell*(width+.22)*1.1), y=Math.min(h,cell*(height+.22)*1.09);
  boardEl.style.width=x+'px';boardEl.style.height=y+'px';
  boardEl.style.gap=Math.max(4,cell*.07)+'px'; boardEl.style.padding=cell*.135+'px';
  const label=Math.max(10,Math.min(cell*.141,20));
  boardEl.style.setProperty('--label',label+'px');
  $('ticket').style.setProperty('--fs',Math.min(19,$('rows').clientHeight/goal.length*.87)+'px');
  for(const node of boardEl.querySelectorAll('.tile span')){
    node.style.fontSize='';
    if(node.offsetWidth>node.parentNode.clientWidth*.93)node.style.fontSize=Math.max(9,label*node.parentNode.clientWidth*.92/node.offsetWidth)+'px';
  }
}
function names(s) {return [...reverse(s)].map(k=>t(k)).join(' · ');}
// Preview a physical flip, irrespective of whether the order remains solvable.
// The left column contains the two separate piles. All columns read top first.
function legal(a,b) {
  return !!(stack[a] && stack[b] && edges[a].includes(b));
}
function compare(a,b){
  const view=$('compare');
  const active=legal(a,b);
  $('ticket').classList.toggle('comparing',active);
  view.hidden=!active;
  if(!active){
    view.replaceChildren();
    delete view.dataset.key;
    return;
  }
  const from=stack[a],to=stack[b];
  const dir=b===a+width?'↓':b===a-width?'↑':b>a?'→':'←';
  const flat=a===edges.flatCell;
  const key=[from,to,goal,dir,flat,BooplandI18n.language].join('/');
  if(key===view.dataset.key)return;
  view.dataset.key=key;
  const turned=flip(stack,edges,a,b)[b];
  const column=(kind,s,heading)=>{
    const list=[...reverse(s)].map((k,i)=>{
      const group=kind==='order'?'':i<from.length?'moving':'still';
      const dot=(kind==='before'&&i===0)||(kind==='after'&&i===(flat?0:from.length-1));
      const seam=kind!=='order'&&i===from.length;
      return '<div class="strip '+group+(dot?' pin':'')+(seam?' seam':'')+'" data-food="'+k+'">'+slice(k)+'<span>'+t(k)+'</span></div>';
    }).join('');
    return '<div class="profile '+kind+'" aria-label="'+t('stack',{items:names(s)})+'"><b>'+heading+'</b><div class="fill" style="--layers:'+s.length+'">'+list+'</div></div>';
  };
  view.innerHTML=column('before',to+from,t(flat?'preSlide':'before')+' '+dir)+column('after',turned,t(flat?'slide':'after'))+
    column('order',goal,'')+'<div class="spine">'+t('top')+'<i></i>'+t('bottom')+'</div>';
}
function aim(i) {
  if(!legal(selected,i))return;
  if(previewAt!==i) {
    boardEl.querySelector('.aim')?.classList.remove('aim');
    previewAt=i;
    boardEl.children[i].classList.add('aim');
    compare(selected,i);
  }
  message();
}
function finished(){return moves.length===goal.length-1}
function explain(){
  if(!moves.length || finished() || solverNow.search(stack))return '';
  if(!connected(stack,edges))return 'stuck';
  if(!stack.every(solverNow.fits))return 'pair';
  return 'dead';
}
function message(){
  const problem=explain();
  const looking=legal(selected,previewAt);
  const detail=looking && (dragged?.preview || (keyMode && focusAt===previewAt));
  const initial=slide(level)&&stack[edges.flatCell]?'slideRule':!level?(moves.length?'second':'first'):special(level)&&!moves.length?'remixStart':'start';
  const key=info?.key || (tip?(selected===edges.flatCell?'slideRule':'choose'):(looking?(detail?'join':selected===edges.flatCell?'slideRule':keyMode?'inspectPad':'inspect'):problem||initial));
  status.classList.toggle('bad',['invalid','dead','pair','stuck','backtrack'].includes(key));
  const value=t(key,key==='join'?{a:t(stack[selected].at(selected===edges.flatCell?0:-1)),b:t(stack[previewAt].at(-1))}:info?.vars);
  if(status.textContent!==value)status.textContent=value;
}
function draw() {
  const problem=explain();
  if(!legal(selected,previewAt))previewAt=selected<0?-1:edges[selected].find(i=>stack[i])??-1;
  compare(selected,previewAt);
  stack.forEach((s,i)=>{
    const btn=boardEl.children[i];
    const dest=selected>=0 && !!s && edges[selected].includes(i);
    const guided=tip?i===tip[1]:!level&&!moves.length&&i===3&&selected===-1;
    btn.className='tile'+(i===edges.flatCell&&s?' flat':'')+(!s?spec[1][i]==='.'?' gap':' empty':'')+
      (selected===i?' mark':dest?' can':problem==='pair'&&!solverNow.fits(s)?' wrong':'')+
      (guided?' point':'')+(i===previewAt?' aim':'')+(padMode&&i===focusAt&&!modal?' pad':'');
    if(dest) {
      const dx=i%width-selected%width,dy=Math.floor(i/width)-Math.floor(selected/width);
      btn.style.setProperty('--dir',Math.atan2(dy,dx)+'rad');
      btn.style.setProperty('--x',(50-dx*42)+'%');btn.style.setProperty('--y',(50-dy*42)+'%');
    }
    btn.disabled=!s;
    btn.setAttribute('aria-pressed',selected===i?'true':'false');
    btn.setAttribute('aria-label',(i+1)+' · '+(i===edges.flatCell&&s?t('slide')+' · ':'')+(s?t('stack',{items:names(s)}):t('empty')));
    btn.tabIndex=i===focusAt?0:-1;
    const single=s.length===1;
    const markup=s?'<div class="piece'+(single?' solo':'')+'">'+tower(s)+'</div>'+(single?'<span>'+t(s)+'</span>':''):'';
    if(btn.dataset.stack!==s||btn.lang!==BooplandI18n.language){
      btn.dataset.stack=s;btn.lang=BooplandI18n.language;btn.innerHTML=markup+(i===edges.flatCell&&s?'<b class="shovel" aria-hidden="true">⇉</b>':'');
    }
  });
  $('rewind').disabled=!moves.length;
  message();
}
function stopFlight(settle=true) {
  if(!flight)return;
  const {turn,el,done}=flight;
  flight=null;turn.cancel();el.remove();
  if(settle)done();
}
function animate(a,b,s) {
  const old=boardEl.children[a], target=boardEl.children[b];
  const el=document.createElement('div');el.className='flight';
  const x=old.offsetLeft, y=old.offsetTop;
  const dx=target.offsetLeft-x, dy=target.offsetTop-y;
  const w=old.offsetWidth, h=old.offsetHeight;
  el.style.cssText='width:'+w+'px;height:'+h+'px;left:'+x+'px;top:'+y+'px';
  el.innerHTML=tower(s);boardEl.append(el);
  const angle=a===edges.flatCell?0:dx?Math.sign(dx)*180:dy>0?-180:180;
  const bump=Math.min(h*.43,56);
  const turn=el.animate([
    {transform:'translate(0,0) rotate(0deg) scale(.93)'},
    {offset:.46,transform:'translate('+dx*.45+'px,'+(dy*.45-bump)+'px) rotate('+angle*.48+'deg) scale(1.08)'},
    {transform:'translate('+dx+'px,'+(dy-h*.12)+'px) rotate('+angle+'deg) scale(.86)'}
  ],{duration:reduce.matches?1:s.length>1?465:355,easing:'cubic-bezier(.32,.05,.45,1)',fill:'forwards'});
  const done=()=>{
    draw();resize();
    if(!reduce.matches)target.animate([{transform:'scale(1.04,.95)'},{transform:'scale(.99,1.02)'},{transform:'none'}],{duration:200});
    if(finished())end();
  };
  flight={turn,el,done};turn.onfinish=()=>stopFlight();
}
function clearSelect(){
  selected=-1;previewAt=-1;tip=null;info=null;draw();
}
function invalid(){
  info={key:'invalid'};tip=null;sound('error');draw();
}
function play(a,b) {
  const next=flip(stack,edges,a,b);
  if(!next)return invalid();
  const moving=stack[a];
  compare(a,b);
  selected=-1;focusAt=b;tip=null;info=null;previewAt=-1;
  moves.push([a,b]);history.push(next);stack=next;
  const src=boardEl.children[a],target=boardEl.children[b];
  src.innerHTML='';src.dataset.stack='';src.className='tile empty';src.disabled=true;
  target.tabIndex=0;
  if(!padMode && boardEl.contains(document.activeElement))target.focus({preventScroll:true});
  for(const tile of boardEl.children)tile.classList.remove('mark','can','point','wrong','pad','aim');
  $('rewind').disabled=false;
  sound('move');save();
  animate(a,b,moving);
}
function touch(i){
  stopFlight();
  if(modal||finished())return;
  if(!stack[i])return invalid();
  if(selected===i){clearSelect();return}
  if(selected>=0){
    if(edges[selected].includes(i))return play(selected,i);
    return invalid();
  }
  focusAt=i;info=null;sound('select');
  selected=i;tip=null;previewAt=-1;draw();
}
function undo(){
  stopFlight(false);
  if(!moves.length)return;
  closePanel(false);
  focusAt=moves.pop()[0];history.pop();stack=history.at(-1);usedHelp=true;
  clearSelect();resize();sound('undo');save();
}
function hint(){
  stopFlight();if(modal)return;
  let index=history.length-1;
  while(index>0&&!solverNow.search(history[index]))index--;
  usedHelp=true;save();
  if(index!==history.length-1) {
    selected=-1;tip=null;info={key:'backtrack',vars:{n:history.length-1-index}};
    if(!reduce.matches)$('rewind').animate([{scale:'1'},{scale:'1.08'},{scale:'1'}],{duration:380});
  }else {
    tip=solverNow.search(stack)?.[0];if(!tip)return;
    selected=tip[0];focusAt=previewAt=tip[1];info=null;
  }
  draw();sound('select');
}
function end() {
  const correct=stack.includes(goal);
  if(correct)ratings[level]=Math.max(ratings[level],usedHelp?1:2);
  save();sound(correct?'win':'error');
  openPanel(correct?'win':'fail');
}
function retry(){sound('undo');start(level,true)}
function enterOrder(i){ start(i,saved[i]?.moves?.length===orders[i][2].length-1) }
function next(){enterOrder(level+1)}
function cutResult(index) {
  const s=reverse(stack.find(Boolean));
  const half='<div class="half">'+[...s].map(k=>slice(k,true)).join('')+'</div>';
  const knife=svg('0 0 80 78','<g stroke="#775637" stroke-width="3" stroke-linejoin="round"><path fill="#e9e8d9" d="M7 72Q3 49 16 38L45 15L59 32Z"/><path fill="#bb613f" d="M42 18L61 2Q71-2 77 10L56 33Z"/><path d="M19 58L49 32" stroke="#b0bcb2"/><circle cx="62" cy="14" r="2" fill="#e8bd86"/></g>','knife');
  const mark=index<0?'':'<span aria-hidden="true" class="miss" style="top:'+((index+.5)*100/s.length)+'%">→</span>';
  return '<div class="cut" style="--n:'+s.length+'">'+half+half+knife+mark+'</div>';
}
function closePanel(returnFocus=true){
  if(!modal)return;
  modal='';panel.close();panel.replaceChildren();
  if(returnFocus && !padMode && fromFocus?.isConnected)fromFocus.focus({preventScroll:true});
  fromFocus=null;
  if(padMode&&stack)draw();
}
function btn(action,key,primary=false){
  return '<button data-action="'+action+'" class="'+(primary?'primary':'')+'">'+t(key)+'</button>';
}
const round=(action,name,key)=>'<button data-action="'+action+'" aria-label="'+t(key)+'" class="round">'+icon(name)+'</button>';
function openPanel(kind) {
  dragged=null;
  if(flight){stopFlight();if(modal)return}
  if(!modal)fromFocus=document.activeElement;
  modal=kind;
  const won=kind==='win', result=won||kind==='fail', all=grades(level).every(Boolean);
  const altPage=special(page*12);
  const heading=kind==='help'?t('help'):kind==='orders'?t(slide(page*12)?'slide':altPage?'remix':'orders'):won?all?t('cleared'):t('won'):t('lost');
  const back='<a class="round" href="../../games.html" aria-label="'+BooplandI18n.t('common.back')+'">'+icon('back')+'</a>';
  let html='<div class="dialogHead">'+back+'<h2 id="heading">'+heading+'</h2>'+
    (result?round('orders','book','orders'):round('close','close','close'))+'</div>';
  if(result) {
    const got=reverse(stack.find(Boolean)), want=reverse(goal);
    const index=[...got].findIndex((k,i)=>want[i]!==k);
    const challenge=remix.findIndex(([id])=>id===level+1);
    const other=won && challenge>=0?btn('remix',slide(regularCount+challenge)?'slide':'remix'):'';
    html+='<div class="chefMini">'+chef+'</div>'+cutResult(index)+'<p class="resultLine">'+(won?
      icon(usedHelp?'check':'star',usedHelp?'ok':'')+t(usedHelp?'done':'gold',{n:moves.length}):
      t('mismatch',{n:index+1,got:t(got[index]),want:t(want[index])}))+'</p>';
    if(won)html+='<div class="served">'+(special(level)?t(slide(level)?'slide':'remix')+' ':'')+'#'+entryNumber(level)+' · '+t('matched',{n:goal.length})+'</div>';
    html+='<div class="line">'+btn('retry','retry')+other+(won?(level+1<limit(level)?btn('next','next',true):btn('orders','orders',true)):btn('undo','undo',true))+'</div>';
  }else if(kind==='help'){
    html+='<div class="preview">'+tower('BE')+icon('next')+tower('EB')+'</div><p class="blurb">'+t('how')+'</p><p class="blurb">'+t('why')+'</p>'+(slide(level)?'<p>'+t('slideRule')+'</p>':'')+'<p>'+t('star')+'</p>'+
      '<p class="keys">↑↓←→ · '+t('move')+'　↵ / A · '+t('pick')+'　Z / X · '+t('undo')+'　H / Y · '+t('hint')+'　R / RB · '+t('retry')+'　L / LB · '+t('orders')+'</p>'+
      '<div class="line">'+btn('orders','orders')+btn('close','resume',true)+'</div>';
  }else{
    const start=section(page*12),scores=grades(page*12);
    html+='<div id="chapter">'+round('previous','back','prev')+'<span>'+t('book',{n:page+1-start/12,m:scores.length/12})+
      '</span><button data-action="switch">↻ '+t(altPage?'main':'remix')+'</button>'+round('more','next','more')+'</div><div class="grid">';
    for(let i=page*12;i<(page+1)*12;i++){
      const grade=ratings[i];
      html+='<button data-level="'+i+'" class="'+(i===level?'selected ':'')+(grade===2?'gold':'')+'" aria-label="'+numberOf(i)+(grade?' · '+t(grade===2?'gold':'done',{n:orders[i][2].length-1}):'')+'">'+numberOf(i)+(grade?icon(grade===2?'star':'check'):'')+'</button>';
    }
    html+='</div><p>'+t('count',{n:scores.filter(Boolean).length,total:scores.length})+'　★ '+scores.filter(v=>v===2).length+'</p>';
    html+=slide(page*12)?'<p class="slideRule">'+t('slideRule')+'</p>':'<button class="slideBook" data-action="slide">⇉ '+t('slide')+' · '+(total-slideStart)+'</button>';
    if(window.BooplandFeed)html+='<p>'+window.BooplandFeed.saveNote+'</p>';
  }
  panel.className=kind;panel.innerHTML=html;
  if(kind==='orders' && slide(page*12)) panel.querySelectorAll('#chapter .round').forEach(el=>el.remove());
  if(!panel.open)panel.showModal();
  panel.scrollTop=0;
  const first=panel.querySelector('.primary,.selected')||panel.querySelector('[data-level]');
  first?.focus({preventScroll:true});
  if(padMode)first?.classList.add('pad');
}
function showOrders(){page=Math.floor(level/12);openPanel('orders')}
function dismiss(){
  if(finished()){
    if(modal==='orders')openPanel(stack.includes(goal)?'win':'fail');
    else if(modal==='fail')undo();
    else showOrders();
  }else closePanel();
}
function changePage(dir){
  const first=section(page*12)/12,count=limit(page*12)/12-first;
  page=first+(page-first+dir+count)%count;
  openPanel('orders');
}
function switchBook(){
  const index=window.SandwichRemix.findIndex(([id])=>id===numberOf(level));
  page=special(page*12)?Math.floor((numberOf(level)-1)/12):Math.floor((regularCount+Math.max(index,0))/12);
  openPanel('orders');
}
panel.oncancel=e=>{e.preventDefault();dismiss()};
panel.onclick=e=>{
  const el=e.target.closest('button');if(!el)return;
  if(el.dataset.level!==undefined) {
    const i=Number(el.dataset.level);
    enterOrder(i);
    return;
  }
  const action={close:dismiss,retry,undo,next,orders:showOrders,previous:()=>changePage(-1),more:()=>changePage(1),
    slide:()=>{page=slideStart/12;openPanel('orders')},switch:switchBook,remix:()=>enterOrder(regularCount+remix.findIndex(([id])=>id===level+1))};
  action[el.dataset.action]?.();
};
$('guide').onclick=()=>openPanel('help');
$('levels').onclick=showOrders;
$('audio').onclick=()=>{sounds=!sounds;translate();sound('select');save('sounds')};
$('again').onclick=retry;$('rewind').onclick=undo;$('clue').onclick=hint;
document.addEventListener('pointerdown',()=>{
  keyMode=false;
  if(padMode){padMode=false;document.querySelectorAll('.pad').forEach(el=>el.classList.remove('pad'))}
},true);
function hitCell(e){
  const tile=document.elementFromPoint(e.clientX,e.clientY)?.closest('.tile');
  return tile && boardEl.contains(tile) ? +tile.dataset.cell : -1;
}
function cancelGesture(){
  if(!dragged)return;
  const {prior,priorAim}=dragged;
  dragged=null;selected=prior;previewAt=priorAim;info={key:'cancelled'};draw();
}
boardEl.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary||modal||dragged)return;
  stopFlight();if(modal)return;
  const tile=e.target.closest('.tile');if(!tile)return;
  const i=+tile.dataset.cell;
  const a=selected>=0?selected:i;
  dragged={id:e.pointerId,i,a,x:e.clientX,y:e.clientY,prior:selected,priorAim:previewAt,
    preview:legal(a,i),moved:false,valid:!!stack[i] && (i===a||legal(a,i))};
  boardEl.setPointerCapture(e.pointerId);
  if(dragged.preview){info=null;aim(i)}
});
boardEl.addEventListener('pointermove',e=>{
  if(modal||flight||!e.isPrimary)return;
  const j=hitCell(e);
  if(!dragged) {
    if(e.pointerType==='mouse' && !tip && legal(selected,j))aim(j);
    return;
  }
  const {id,a,x,y,valid}=dragged;
  if(!valid||id!==e.pointerId)return;
  if(Math.hypot(e.clientX-x,e.clientY-y)>10)dragged.moved=true;
  if(!dragged.moved)return;
  if(legal(a,j)){
    dragged.preview=true;
    info=null;
    if(selected!==a){selected=a;focusAt=a;previewAt=j;draw()}
    else aim(j);
  }else if(dragged.preview){
    dragged.preview=false;info={key:j===a?'cancelled':'invalid'};message();
  }
});
boardEl.addEventListener('pointerup',e=>{
  if(!dragged||e.pointerId!==dragged.id)return;
  const {i,x,y,a,moved,valid,prior}=dragged;
  const j=hitCell(e),distance=Math.hypot(e.clientX-x,e.clientY-y);
  if(!modal && valid && (moved||distance>10) && (j===a||j===-1))return cancelGesture();
  dragged=null;
  if(modal)return;
  if(j===i&&!moved&&distance<=10)return touch(i);
  if(valid && legal(a,j) && distance>10)return play(a,j);
  selected=prior;
  invalid();
});
boardEl.onpointercancel=cancelGesture;
boardEl.onlostpointercapture=cancelGesture;
boardEl.oncontextmenu=e=>e.preventDefault();
boardEl.addEventListener('click',e=>{
  if(!e.detail && e.target.closest('.tile'))touch(+e.target.closest('.tile').dataset.cell);
});
function go(dx,dy,pad){
  stopFlight();
  if(modal){
    const nodes=[...panel.querySelectorAll('button,a')];
    const el=document.activeElement;
    const center=node=>{const r=node.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]};
    let next=nodes[0], score=Infinity;
    if(nodes.includes(el)){
      const [x,y]=center(el);
      next=el;
      for(const node of nodes) {
        const [a,b]=center(node),along=dx*(a-x)+dy*(b-y),across=Math.abs(dy*(a-x)-dx*(b-y));
        if(along<5)continue;
        const weight=along+across*2.5;
        if(weight<score){next=node;score=weight}
      }
    }
    nodes.forEach(n=>n.classList.remove('pad'));
    next.focus();if(pad)next.classList.add('pad');return;
  }
  if(selected>=0){
    const j=selected+dy*width+dx;
    if(legal(selected,j)){
      info=null;focusAt=previewAt=j;
    }else{
      focusAt=selected;info={key:'invalid'};
    }
    draw();boardEl.children[focusAt].focus({preventScroll:true});return;
  }
  let x=focusAt%width,y=Math.floor(focusAt/width);
  for(let d=1;d<=Math.max(height,width);d++){
    const j=((y+dy*d+height)%height)*width+(x+dx*d+width)%width;
    if(stack[j]){focusAt=j;break}
  }
  draw();boardEl.children[focusAt].focus({preventScroll:true});
}
function command(code,pad=false){
  cancelGesture();
  keyMode=true;
  if(!pad)padMode=false;
  const dir={ArrowLeft:[-1,0],ArrowUp:[0,-1],ArrowRight:[1,0],ArrowDown:[0,1]}[code];
  if(dir){go(...dir,pad);return}
  if(code==='KeyR'){retry();return}
  if(code==='KeyL'){if(modal==='orders')changePage(-1);else showOrders();return}
  if(modal){
    if(code==='Escape'||code==='Start')dismiss();
    else if(code==='Enter' && panel.contains(document.activeElement))document.activeElement.click();
    else if(code==='KeyZ'&&modal==='fail')undo();
    else if(modal==='orders'&&['PageDown','PageUp'].includes(code))changePage(code==='PageUp'?-1:1);
    return;
  }
  if(code==='KeyH')hint();
  if(code==='KeyZ')undo();
  if(code==='Escape'||code==='Start'){
    if(code==='Escape'&&selected>=0)clearSelect();else openPanel('help');
  }
  if(code==='Enter'){
    if(!pad && document.activeElement.matches('button:not(.tile),a'))document.activeElement.click();
    else touch(focusAt);
  }
}
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey || !/^(Enter|Space|Arrow(Left|Right|Up|Down)|Escape|Key[ZHRL]|PageUp|PageDown)$/.test(e.code))return;
  e.preventDefault();if(!e.repeat)command(e.code==='Space'?'Enter':e.code);
});
const padCodes={0:'Enter',1:'Escape',2:'KeyZ',3:'KeyH',4:'KeyL',5:'KeyR',9:'Start',12:'ArrowUp',13:'ArrowDown',14:'ArrowLeft',15:'ArrowRight'};
let held=new Set(), pollId=0;
function poll(){
  pollId=0;
  if(document.hidden)return;
  let pads=[];
  try{pads=Array.from(navigator.getGamepads?.()||[]).filter(Boolean)}catch{}
  const pressed=new Set();
  for(const p of pads) {
    for(const [i,code] of Object.entries(padCodes))if(p.buttons[i]?.pressed)pressed.add(code);
    const [x=0,y=0]=p.axes;
    if(Math.max(Math.abs(x),Math.abs(y))>.58)pressed.add(Math.abs(x)>Math.abs(y)?x>0?'ArrowRight':'ArrowLeft':y>0?'ArrowDown':'ArrowUp');
  }
  for(const key of pressed)if(!held.has(key)){
    padMode=true;command(key,true);break;
  }
  held=pressed;
  if(pads.length)pollId=requestAnimationFrame(poll);
}
function watch(){if(!pollId)pollId=requestAnimationFrame(poll)}
addEventListener('gamepadconnected',watch);
addEventListener('pageshow',watch);
addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    save();stopFlight();audio?.suspend().catch(()=>{});
    cancelAnimationFrame(pollId);pollId=0;
  }else watch();
});
addEventListener('boopland:languagechange',translate);
start(level);
new ResizeObserver(()=>resize()).observe(boardEl.parentNode);
watch();
})();
