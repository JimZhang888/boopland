'use strict';
(()=>{
const P=Park,A=FairArt,$=q=>document.querySelector(q),T=BooplandI18n.t;
const board=$('canvas'),ctx=board.getContext('2d'),modal=$('dialog'),article=$('article');
const icons={
  back:'M11 5L4 12L11 19M4 12H21',close:'M5 5L19 19M5 19L19 5',
  help:'M12 2A10 10 0 1 1 11.99 2M9 9C9 4 18 6 15 10L12 13V14M12 17v.5',
  album:'M12 6Q7 2 2 4V19Q7 17 12 21Q17 17 22 19V4Q17 2 12 6V21M5 8L9 9M5 12L9 13',
  reset:'M3 5V11H9M3 11C6 0 22 1 21 13S5 23 4 16',
  sun:'M12 6A6 6 0 1 1 11.99 6M12 1V3M12 21V23M3 12H1M23 12H21M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4',
  rain:'M6 15C0 15 0 6 6 7C9 0 19 1 18 9C23 8 24 15 19 15ZM8 18L7 21M13 18L12 21M18 18L17 21',
  hot:'M8 13V5A4 4 0 0 1 16 5V13A6 6 0 1 1 8 13ZM12 9V17M19 5H22M19 9H21',
  rush:'M8 5A4 4 0 1 0 8.01 5M2 21Q2 9 14 16L15 21M15 4Q24 7 16 12M17 15Q22 15 22 21',
  cat:'M3 12L4 3L10 7H14L20 3L21 13C21 24 2 23 3 12ZM8 12V13M16 12V13M11 16H13',
  fest:'M3 2V22M3 4Q8 1 14 4L21 4L18 9L21 14Q15 15 11 13Q7 12 3 14Z',
  money:'M12 2A10 10 0 1 1 11.99 2M12 6L14 10L18 11L15 14L16 18L12 16L8 18L9 14L6 11L10 10Z',
  happy:'M12 21C-7 9 6 -2 12 7C18 -2 31 9 12 21Z',
  time:'M12 2A10 10 0 1 1 11.99 2M12 6V12L16 14',
  lock:'M5 10H19V21H5ZM8 10V7A4 4 0 0 1 16 7V10',
  open:'M6 3L20 12L6 21Z',pause:'M8 4V20M16 4V20',
};
const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" style="'+({money:'fill:#f6c86d;color:#916134',happy:'fill:#df8464;color:#a7523a',sun:'fill:#ffc66b;color:#99622e',pause:'stroke-width:4',open:'fill:currentColor'}[k]||'')+'"><path d="'+icons[k]+'"/></svg>';
for(const el of document.querySelectorAll('[data-icon]'))el.innerHTML=svg(el.dataset.icon);
const key='boopland:pocket-funfair:1';
let s=P.fresh(),speed=1,paused=true,sel=-1,focus=-1,bubbles=[],popup='',tile=-1,warning='',last=0,carry=0,dirty=true,drag=null,timer,toast,frame=0;
const active=()=>s.phase==='plan'||s.phase==='open';
const running=()=>!paused&&!popup&&s.phase==='open'&&!document.hidden;
const day=n=>T('day',{n});
const name=k=>T(P.defs[k].key);
const sign=n=>n>=0?'+'+n:String(n);
const regular=(b)=>P.defs[b.k].fare;
const integer=(v,max=1e10)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
function hash(str){
  let n=5381;
  for(let i=0;i<str.length;i++)n=Math.imul(n,33)^str.charCodeAt(i);
  return n;
}
function valid(v){
  const list=(a,len)=>Array.isArray(a)&&a.length===len;
  const num=(o,fields)=>fields.split(' ').every(k=>integer(o[k]));
  if(!v||!list(v.grid,49)||v.grid[45]?.k!==8||!list(v.book,9)||!list(v.counts,9)||
    ![...v.book,...v.counts].every(n=>integer(n))||!integer(v.land,7)||!integer(v.tick,600)||
    !num(v,'day total stars best orders dayStart income fees bonus happy miss quit traffic bells arrived')||
    !v.day||![-1,0,1,2].includes(v.invite)||!Number.isSafeInteger(v.money)||!Number.isSafeInteger(v.spent)||
    v.dayStart-v.spent+v.income+v.bonus-v.fees!==v.money||
    !['sun','rain','hot','cat','fest','rush'].includes(v.weather)||
    !['open','plan','report','lost','won','broke'].includes(v.phase)||
    !Array.isArray(v.people)||v.people.length>80||!Array.isArray(v.scheduled)||v.scheduled.length>80||
    v.scheduled.some(n=>!integer(n,600))||v.arrived>v.scheduled.length||
    (['open','plan'].includes(v.phase))!==(v.tick<600))return false;
  if(!v.grid.every((b,i)=>b===null||integer(b.k,8)&&!P.locked(v,i)&&typeof b.up==='boolean'&&
    num(b,'sales price served paid until start boost')&&(!P.shop(b)||b.price>=1&&b.price<=regular(b)+4)))return false;
  if(v.grid.some(b=>b&&(b.guided!==undefined&&!integer(b.guided,1000)||b.sign!==undefined&&
    (!integer(b.sign,48)||!P.shop(b)||!P.shop(v.grid[b.sign])||b.k===v.grid[b.sign].k))))return false;
  const reachable=P.map(v,P.gate).cost;
  if(v.phase!=='open'&&v.people.length)return false;
  return v.people.every(g=>integer(g.type,2)&&integer(g.pos,48)&&isFinite(reachable[g.pos])&&
    num(g,'id cash price wait limit')&&Number.isFinite(g.step)&&Number.isFinite(g.patience)&&
    (g.dest===-1&&g.mode==='walk'||integer(g.dest,48)&&P.shop(v.grid[g.dest]))&&
    ['walk','queue','ride'].includes(g.mode)&&[g.done,g.skip,g.route].every(a=>Array.isArray(a)&&a.length<=49&&a.every(n=>integer(n,48)))&&
    g.route.every((i,j)=>isFinite(reachable[i])&&P.near[j?g.route[j-1]:g.pos].includes(i))&&
    (g.mode==='walk'||P.near[g.pos].includes(g.dest)));
}
let lastSave;
function save(user=false){
  try{
    const current=(window.BooplandStorage??localStorage).getItem(key);
    if(!user&&current!==lastSave)return;
    const data=JSON.stringify({s,speed}),next=JSON.stringify([hash(data),data]);
    if(next!==current)(window.BooplandStorage??localStorage).setItem(key,next);
    lastSave=next;
      if(warning==='save')warning='';
  }
  catch{warning='save'}
}
function load(){
  try{
    const raw=(window.BooplandStorage??localStorage).getItem(key);lastSave=raw;if(!raw)return;
    warning='bad';
    const [h,str]=JSON.parse(raw);
    if(typeof str!=='string'||str.length>200000||h!==hash(str))return;
    const data=JSON.parse(str);
    if(valid(data.s)&&[1,2,4,8].includes(data.speed)){s=data.s;speed=data.speed;warning=''}
  }catch{warning=warning||'save'}
}
function note(key,params){
  clearTimeout(timer);toast={key,params};hint();
  timer=setTimeout(()=>{toast=null;hint()},2200);
}
function hint(){
  const el=$('#hint');
  let text;
  const c=P.map(s,45).cost;
  const a=P.loads(s);
  if(toast)text=T(toast.key,toast.params);
  else if(sel!==-1)text=sel===0?T('drag'):T('place',{x:name(sel)});
  else if(s.grid.some((b,i)=>b&&!P.linked(s,i,c)))text=T('off');
  else if(s.grid.some((b,i)=>P.jammed(b,a[i])))text=T('hintjam');
  else if(s.phase==='open')text=T('play');
  else if(s.day===1)text=T(s.grid.some(b=>b?.k===2)?'start':'first');
  else text=T(s.weather)+' · '+(s.day>=3?T('invitehint'):T('guests')+' '+P.headcount(s));
  if(el.textContent!==text)el.textContent=text;
  el.dataset.error=String(!!toast||text===T('off')||text===T('hintjam'));
}
function btn(q,html,label){
  const el=$(q);
  if(el._html!==html){el.innerHTML=html;el._html=html}
  if(el.title!==label){el.title=label;el.setAttribute('aria-label',label)}
}
function render(){
  const [k,n]=P.order(s),price=T('money')+' '+s.money;
  btn('#day',svg(s.weather)+day(s.day),day(s.day)+' · '+T(s.weather)+' · '+T('stats'));
  btn('#money',svg('money')+s.money,price);
  btn('#goal',svg('happy')+s.happy+'/'+P.aim(s)+(P.earned(s)?' ✓':''),T('happy')+' '+s.happy+'/'+P.aim(s));
  btn('#mission','<span>'+svg('money')+s.income+'/'+P.target(s)+'</span><span>'+A.icon(k)+s.counts[k]+'/'+n+'</span><span>'+A.icon(9)+s.stars+'</span>',
    T('income')+' '+s.income+'/'+P.target(s)+' · '+name(k)+' '+s.counts[k]+'/'+n+' · '+T('stars')+' '+s.stars);
  const op=s.phase==='plan'?'open':paused?'resume':'pause';
  btn('#speed',speed+'×',T('speed')+' '+speed+'×');
  btn('#go',svg(op==='pause'?'pause':'open')+T(op),T(op));
  btn('#clock',svg('time')+Math.ceil((600-s.tick)/10)+'s',T('time')+' '+Math.ceil((600-s.tick)/10)+'s');
  hint();
}
function tools(){
  $('#tools').innerHTML=P.defs.slice(0,8).map(({cost,day},i)=>{
    const lock=s.day<day;
    return '<button data-tool="'+i+'" class="'+(lock?'future':sel===i?'pick':'')+'" aria-pressed="'+(i===sel)+'">'+A.icon(i)+
      '<span class="pair">'+(lock?svg('lock')+day:cost)+'</span></button>';
  }).join('');
  for(const el of $('#tools button')?document.querySelectorAll('[data-tool]'):[]){
    const i=+el.dataset.tool,b=P.defs[i];
    el.title=name(i)+' · '+(b.day>s.day?T('locked',{n:b.day}):b.cost);
    el.setAttribute('aria-label',el.title);
  }
}
function choose(i){
  if(s.day<P.defs[i].day){note('locked',{n:P.defs[i].day});return}
  if(sel!==i&&P.defs[i].cost>s.money){note('poor');return}
  toast=null;sel=i===sel?-1:i;invalidate();tools();render();
  $('[data-tool="'+i+'"]')?.focus({preventScroll:true});
}
function update(){save(true);invalidate();render()}
function place(i){
  const result=P.build(s,i,sel);
  if(result){note(result);return}
  toast=null;
  if(sel!==0){sel=-1;tools()}
  update();
}
function tap(i){
  if(i<0||!active()||popup)return;
  if(P.locked(s,i)){show('expand',i);return}
  if(s.grid[i]){show(s.grid[i].k===8?s.day>=3&&s.phase==='plan'?'invite':'stats':'detail',i);return}
  if(sel>=0)place(i);
  else note('pick');
}
function at(e){
  const r=board.getBoundingClientRect();
  return A.cell((e.clientX-r.x)*720/r.width,(e.clientY-r.y)*720/r.height);
}
board.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||drag||popup)return;
  const i=at(e);if(i<0)return;
  board.setPointerCapture(e.pointerId);focus=-1;invalidate();
  drag={id:e.pointerId,first:i,last:i,road:sel===0&&!P.locked(s,i)&&(!s.grid[i]||s.grid[i].k===0),moved:false};
};
board.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id||!drag.road)return;
  const i=at(e);
  if(i<0||i===drag.last)return;
  drag.moved=true;
  let j=drag.last;
  for(let t=0;t<14;t++){
    if(!s.grid[j]&&!P.locked(s,j))place(j);
    if(j===i)break;
    const dx=i%7-j%7,dy=Math.floor(i/7)-Math.floor(j/7);
    j+=Math.abs(dx)>=Math.abs(dy)?Math.sign(dx):7*Math.sign(dy);
  }
  drag.last=i;
};
board.onpointerup=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const d=drag;drag=null;if(!d.moved&&at(e)===d.first)tap(d.first);
};
board.onlostpointercapture=board.onpointercancel=e=>{if(e.pointerId===drag?.id)drag=null};
board.onkeydown=e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const diff={ArrowLeft:-1,ArrowRight:1,ArrowUp:-7,ArrowDown:7}[e.key];
  if(!diff&&e.key!=='Enter'&&e.key!==' ')return;
  e.preventDefault();if(focus<0)focus=31;
  if(diff){if(P.near[focus].includes(focus+diff))focus+=diff}
  else tap(focus);
  board.setAttribute('aria-label',T('map')+' '+(focus%7+1)+', '+(1+Math.floor(focus/7))+' '+(s.grid[focus]?name(s.grid[focus].k):P.locked(s,focus)?T('expand'):T('pick')));
  invalidate();
};
board.onblur=()=>{focus=-1;invalidate();board.setAttribute('aria-label',T('map'))};
$('#tools').onclick=e=>{const target=e.target.closest('[data-tool]');if(target)choose(+target.dataset.tool)};
function row(a,b){return '<div class="row"><span>'+a+'</span><b>'+b+'</b></div>'}
const para=t=>'<p>'+t+'</p>';
const action=(op,t,cls='')=>'<button class="action '+cls+'" data-act="'+op+'">'+t+'</button>';
const center=html=>'<div class="center">'+html+'</div>';
function goals(){
  const [k,n]=P.order(s);
  return row('<span class="sr">'+T('happy')+'</span>'+svg('happy')+s.happy+'/'+P.aim(s)+' '+T('or')+' <span class="sr">'+T('income')+'</span>'+svg('money')+s.income+'/'+P.target(s),(P.earned(s)?'✓ ':'')+'+45')+
    row(A.icon(k)+' '+name(k)+' '+s.counts[k]+'/'+n,(P.orderMet(s)?'✓ ':'')+'+60');
}
function totals(){
  const add=active()?1:0;
  return center('<span class="sr">'+T('stars')+'</span>'+A.icon(9)+' '+(s.stars+add*Number(P.earned(s)))+(s.day<=10?'/8':'')+'　<span class="sr">'+T('happy')+'</span>'+svg('happy')+' '+(s.total+add*s.happy)+(s.day<=10?'/245':''));
}
function ledger(){
  const fee=active()?P.bill(s):s.fees;
  return row(T('guests'),s.arrived+' / '+P.headcount(s))+row(T('quit')+' · '+T('miss'),s.quit+' · '+s.miss)+
    row(T('build'),sign(-s.spent))+row(T('income')+' · '+T('bonus'),'+'+s.income+' · +'+s.bonus)+
    row(T('fees'),'−'+fee)+row(T('money'),s.money);
}
function panel(){
  const b=s.grid[tile],k=b?.k;
  let title='',body='',buttons='';
  const button=(op,t,primary=true)=>{buttons+='<button data-act="'+op+'" class="'+(primary?'primary':'')+'">'+t+'</button>'};
  if(popup==='help'){
    body=center(A.icon(8)+A.icon(0)+A.icon(1))+para(T('guide'))+para(T('goal'))+para(T('rules'))+
      para(T('smiles'))+para(T('tips'))+para(T('traffic'))+para(T('shade'))+para(T('bell')+' · '+T('bellinfo'))+para(T('signRule'));
    button('album',T('album'),false);
  }else if(popup==='album'){
    body=row(T('orders')+' · '+T('best'),s.orders+' · '+s.best)+center(P.favorite.map((pair,i)=>'<div role="img" aria-label="'+T(['bear','bunny','kitty'][i])+' · '+pair.map(name).join(' · ')+ '" class="row">'+A.icon(i+10)+svg('happy')+pair.map(k=>A.icon(k)).join('')+'</div>').join(''))+para(T('smiles'))+
      P.defs.slice(1,8).map((d,j)=>row(A.icon(j+1)+' '+name(j+1),s.day<d.day?T('locked',{n:d.day}):j===2?T('shade'):T('guests')+' '+s.book[j+1])).join('');
    button('help',T('help'),false);
  }else if(popup==='stats'){
    title=day(s.day)+' · '+T('stats');
        body=totals()+para(T(s.weather))+(s.day>=3&&s.phase==='plan'?action('invite',T('invite')+' +6'):'')+goals()+ledger()+para(T('goal'))+para(T('rules'));
  }else if(popup==='invite'){
    body=para(T('guests6'))+'<div id="preview">'+P.favorite.map((pair,j)=>
      '<button class="action" aria-label="'+T(['bear','bunny','kitty'][j])+'" aria-pressed="'+(s.invite===j)+'" data-act="group'+j+'">'+A.icon(j+10)+'</button>').join('')+'</div>'+
      row(T('guests'),P.headcount(s))+row(T('money'),s.money)+goals();
    button('album',T('album'),false);
  }else if(popup==='expand'){
    body=center(A.icon(8,'big'))+para(T('land'));
    button('buy',T('expand')+' −'+P.landCost(s));
  }else if(popup==='detail'){
    title=name(k);
    body=center(A.icon(k,'big'))+(!P.linked(s,tile)?center('<strong class="bad">'+T('off')+'</strong>'):'');
    if(P.shop(b)){
      body+='<div class="row price">'+T('price')+'<button data-act="minus" aria-label="'+T('price')+' −">−</button><b>'+b.price+'</b><button data-act="plus" aria-label="'+T('price')+' +">+</button>'+T('base')+' '+regular(b)+'</div>'+
        row(T('seats')+' · '+T('queue'),P.seats(b)+' · '+s.people.filter(g=>g.dest===tile&&g.mode==='queue').length)+
        row(T('income')+' · '+T('fees'),b.sales+' · '+P.fee(b));
      const paths=P.map(s,P.gate).cost;
      const options=s.grid.map((d,i)=>{
        if(!P.shop(d)||d.k===b.k||i!==b.sign&&(!P.linked(s,i,paths)||!P.linked(s,tile,paths)))return '';
        const line=s.people.filter(g=>g.dest===i&&g.mode!=='ride').length;
        return '<button class="action" data-act="sign'+i+'" aria-pressed="'+(b.sign===i)+'">'+
          A.icon(d.k)+' '+name(d.k)+' '+(i%7+1)+','+(1+Math.floor(i/7))+' · '+T('queue')+' '+line+'</button>';
      }).join('');
      if(options)body+='<details class="signs"><summary>'+T('sign')+(b.sign==null?'':' → '+name(s.grid[b.sign].k))+
        ' · '+T('guided')+' '+(b.guided||0)+'</summary>'+para(T('signRule'))+options+'</details>';
      if(s.phase==='open'&&P.linked(s,tile)&&s.bells&&b.boost<=s.tick)body+=action('bell',T('bell')+' ×'+s.bells,'primary')+para(T('bellinfo'));
    }else body+=para(T(k===3?'shade':'traffic'))+row(T('fees'),P.fee(b));
    if(!b.up&&k!==3)body+=action('up',T(k===0?'wide':'up')+' '+P.seats(b)+' → '+P.seats({...b,up:true})+'　−'+P.upgradeCost(b));
    if(s.phase==='plan')button('sell',T('sell')+' +'+P.sellPrice(b),false);
  }else if(popup==='sell'||popup==='new'){
    body=center(A.icon(popup==='sell'?k:8,'big'))+para(popup==='sell'?T('confirm',{n:P.sellPrice(b)}):T('reset'));
    button('confirm',T('ok'));
  }else if(popup==='end'){
    title=day(s.day)+' · '+T(s.phase==='won'&&s.stars===10&&s.total>=315?'gold':s.phase);
    const victory=s.phase==='won',summary=s.phase==='report';
    const feature=P.defs.findIndex(d=>d.day===s.day+1);
    const tomorrow=feature>0?A.icon(feature)+' '+name(feature):A.icon(P.order({day:s.day+1})[0])+' '+name(P.order({day:s.day+1})[0]);
    body=center(victory?A.icon(10)+A.icon(9,'big')+A.icon(11):summary?tomorrow:A.icon(8,'big'))+totals()+
      (s.phase==='report'?para(T('tomorrow')+' · '+T(P.nextWeather(s))):para(T('goal')))+goals()+ledger();
    if(summary||victory)button('next',T(s.phase==='won'?'free':'next'));
    else button('retry',T('retry'));
    if(s.phase==='won')button('new',T('new'),false);
  }else body=para(T(popup));
  if(!buttons||['invite','detail','album','help','expand','sell','new'].includes(popup))button('close',T('close'),!buttons);
  $('#heading').textContent=title||T(popup);
  article.innerHTML=body;
  $('nav').innerHTML='<a href="'+BooplandI18n.withLanguage('../../games.html')+'" aria-label="'+T('common.back')+'">'+svg('back')+'</a>'+buttons;
  $('#close').hidden=popup==='end';
}
function show(type,i=-1){
  drag=null;toast=null;popup=type;tile=i;panel();
  if(!modal.open)modal.showModal();
  article.scrollTop=0;
}
function hide(){
  popup='';modal.close();last=0;update();
  if(!active())show('end');
}
function restart(){
  s=P.fresh();paused=true;sel=-1;speed=1;toast=null;carry=0;bubbles=[];tools();hide();
}
modal.oncancel=e=>{e.preventDefault();if(popup!=='end')hide()};
modal.onclick=e=>{
  const op=e.target.closest('[data-act]')?.dataset.act;
  if(e.target.closest('#close')||op==='close')return hide();
  if(!op)return;
  const b=s.grid[tile];let err;
  if(['album','help','sell','new','invite'].includes(op))return show(op,tile);
  if(op==='retry'||op==='confirm'&&popup==='new')return restart();
  if(op.startsWith('sign')){
    err=P.sign(s,tile,Number(op.slice(4)));
    if(err){hide();note(err);return}
    const top=article.scrollTop;update();panel();
    $('.signs').open=true;article.scrollTop=top;$('[data-act="'+op+'"]')?.focus({preventScroll:true});return;
  }
  if(op.startsWith('group')){
    err=P.invite(s,+op.slice(-1));if(err){hide();note(err)}else{update();panel()}
    return;
  }
  if(op==='next'){
    P.next(s);paused=true;sel=-1;bubbles=[];toast=null;carry=0;tools();
  }else if(op==='confirm')err=P.sell(s,tile);
  else if(op==='buy')err=P.expand(s,tile);
  else if(op==='up')err=P.improve(s,tile);
  else if(op==='bell')err=P.ring(s,tile);
  else if(op==='minus'||op==='plus'){
    b.price=Math.max(1,Math.min(regular(b)+4,b.price+(op==='plus'?1:-1)));
    const top=article.scrollTop;
    panel();article.scrollTop=top;$('[data-act="'+op+'"]').focus({preventScroll:true});update();return;
  }
  hide();if(err)note(err);
};
for(const id of ['day','goal','money','mission','clock'])$('#'+id).onclick=()=>show('stats');
for(const id of ['album','help','reset'])$('#'+id).onclick=()=>show(id==='reset'?'new':id);
$('#speed').onclick=()=>{speed=speed===8?1:speed*2;update()};
$('#go').onclick=()=>{
  if(s.phase==='plan'){P.open(s);paused=false;sel=-1;tools()}
  else paused=!paused;
  last=0;toast=null;update();
};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!popup){
    if(sel!==-1)choose(sel);else if(s.phase==='open')$('#go').click();
  }
});
function resize(){
  const box=$('#stage'),w=Math.min(box.clientWidth,box.clientHeight);
  if(!w)return;
  board.style.width=board.style.height=w+'px';
  board.width=board.height=Math.ceil(w*Math.min(2.5,devicePixelRatio||1));
  ctx.setTransform(board.width/720,0,0,board.width/720,0,0);paint(performance.now());
}
let raf=0;
function paint(now){A.draw(s,sel,focus,bubbles,carry/100);dirty=false;frame=now}
function invalidate(){
  dirty=true;
  if(!raf&&!popup&&!document.hidden)raf=requestAnimationFrame(loop);
}
function loop(now){
  raf=0;
  const dt=last?Math.max(0,Math.min(200,now-last)):0;last=now;
  if(running()){
    carry+=dt*speed;
    while(carry>=100&&s.phase==='open'){
      P.step(s,(i,n,h)=>{
        const old=bubbles.find(b=>b.i===i);
        if(old){old.n+=n;old.h+=h}
        else bubbles.push({i,n,h,age:0});
      });carry-=100;
      if(s.tick%30===0)save();
      if(!active()){paused=true;bubbles=[];save();show('end')}
      render();
    }
    bubbles=bubbles.filter(b=>(b.age+=dt*Math.sqrt(speed))<690);
    if(now-frame>25||popup)dirty=true;
  }
  if(dirty)paint(now);
  if(running())raf=requestAnimationFrame(loop);
}
function init(){
  load();tools();render();resize();
  if(!active())show('end');else if(warning)show(warning);
  new ResizeObserver(resize).observe($('#stage'));
  window.addEventListener('boopland:languagechange',()=>{tools();render();if(popup)panel()});
  function suspend(){drag=null;paused=true;last=0;save();render()}
  window.addEventListener('blur',()=>{if(running()||drag)suspend()});
  window.addEventListener('pagehide',suspend);
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():invalidate());
  window.addEventListener('pageshow',invalidate);
  invalidate();
}
window.BooplandLoader.waitFor(A.ready.then(init));
})();






