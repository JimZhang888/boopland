(()=>{'use strict';
const localStore = () => window.BooplandStorage ?? localStorage;
const C=AlchemyCore,I=BooplandI18n,$=s=>document.querySelector(s),KEY='boopland-herbal-alchemy-v1',NS='http://www.w3.org/2000/svg';
let state=C.fresh(),selected=0,grind=1,storage='saveOk',message={key:'intro'},modal=null,marked=null,wonShown=false;
let zoom=0,camera={x:0,y:0},drag=null,suppressClick=false;
try{const raw=localStore().getItem(KEY);if(raw){const parsed=C.validate(raw);if(parsed)state=parsed;else storage='saveBad';}}catch{storage='saveOff';}
wonShown=state.won;
const t=(key,values={})=>I.t('herbal.'+key,values),stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const name=id=>t('p'+id),herb=id=>t('h'+id);
function el(tag,txt,cls){const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;}
function button(txt,fn,disabled=false,cls=''){const e=el('button',txt,cls);e.type='button';e.disabled=disabled;e.onclick=fn;return e;}
function p(key,values,cls){return el('p',t(key,values),cls);}
function save(){try{localStore().setItem(KEY,JSON.stringify(state));storage='saveOk';}catch{storage='saveOff';}$('#save-note').textContent=t(storage);}
function closeInstructions(){
 if(!state.tutorial){
  try{
   const raw=localStore().getItem(KEY),latest=C.validate(raw);
   if(latest){state=latest;wonShown=state.won;}
   storage=raw===null||latest?'saveOk':'saveBad';
  }catch{storage='saveOff';}
  // Reading the instructions alone must not replace a damaged save.
  if(!state.tutorial){state.tutorial=true;if(storage==='saveOk')save();}
  render();
 }
 close();
}
function notify(r){message=r;if(zoom){camera.x=state.batch.x;camera.y=state.batch.y;}render();if(r.ok)save();if(state.won&&!wonShown){wonShown=true;open('victory');}return r;}
function operate(fn){if($('#dialog').open)return;notify(fn());}
function herbArt(id){
  return `<svg viewBox="0 0 48 48" aria-hidden="true"><image href="./herb-${id}.webp" x="1" y="1" width="46" height="46"/></svg>`;
}
function renderHerbs(){const box=$('#herbs');box.replaceChildren();C.HERBS.forEach((h,i)=>{const b=button('',()=>{selected=i;render();});b.className='herb'+(i===selected?' selected':'');b.dataset.herb=i;b.setAttribute('aria-label',`${i+1}. ${herb(i)} · ${t('priceStock',{price:C.price(state.day,i),stock:state.stock[i]})}`);b.setAttribute('aria-pressed',i===selected);b.innerHTML=herbArt(i);b.append(el('span',state.stock[i],'qty'),el('span',herb(i),'name'));box.append(b);});}
function svg(tag,attrs={},text){const e=document.createElementNS(NS,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);if(text!==undefined)e.textContent=text;return e;}
function draw(){
 const root=$('#map');root.replaceChildren();const span=[20,12,7][zoom];root.setAttribute('viewBox',`${camera.x-span/2} ${camera.y-span/2} ${span} ${span}`);$('#zoom').textContent=zoom===2?'−':'＋';
 plot(root,state.batch,span,false);
 const b=state.batch;
 $('#measure').hidden=b.failed||!b.queue.length;
 $('#coordinates').textContent=`${b.x.toFixed(1)}, ${(-b.y).toFixed(1)}`;
 const hit=C.result(state);$('#map-note').textContent=hit?t('ready',{name:name(hit.id),stars:stars(hit.grade)}):t('mapHint');
}
function plot(root,b,span,preview){
 const hatch=preview?'trial-hatch':'hatch';
 const defs=svg('defs');const pat=svg('pattern',{id:hatch,width:.35,height:.35,patternUnits:'userSpaceOnUse',patternTransform:'rotate(35)'});pat.append(svg('path',{d:'M0 0V.35',stroke:'#9f9385','stroke-width':.035}));defs.append(pat);root.append(defs);
 // Dilute ink rings on the paper chart, centred on the mixing well.
 const chart=svg('g',{'pointer-events':'none'});
 for(const radius of [2.5,5.5,8.5]){
   chart.append(svg('circle',{r:radius,fill:'none',stroke:'#a88655','stroke-opacity':.34,'stroke-width':.035,'stroke-dasharray':'.19 .13'}));
 }
 root.append(chart);
 const grid=svg('g',{stroke:'#cbd1bf','stroke-width':.025,'stroke-dasharray':'.08 .2'});for(let n=-8;n<=8;n+=2){grid.append(svg('path',{d:`M${n} -9V9 M-9 ${n}H9`}));}root.append(grid);
 root.append(svg('path',{d:'M-9.4-9.1 Q0-9.4 9.2-9.2 L9.3 9.2 Q0 9.4-9.2 9.2Z',fill:'none',stroke:'#b6bda9','stroke-width':.045}));
 C.HAZARDS.forEach((h,i)=>{root.append(svg('path',{d:`M${h.x-h.r} ${h.y} Q${h.x-h.r-.2} ${h.y-h.r} ${h.x} ${h.y-h.r} Q${h.x+h.r+.2} ${h.y-h.r-.1} ${h.x+h.r} ${h.y} Q${h.x+h.r} ${h.y+h.r+.2} ${h.x} ${h.y+h.r} Q${h.x-h.r-.15} ${h.y+h.r} ${h.x-h.r} ${h.y}`,fill:'#ebc5a9',stroke:'#b36849','stroke-width':.04}));root.append(svg('circle',{cx:h.x,cy:h.y,r:h.r,fill:'url(#'+hatch+')'}));root.append(svg('text',{x:h.x,y:h.y+.2,'text-anchor':'middle','font-size':.55,fill:'#8c7766'},'×'));});
 root.append(svg('circle',{cx:0,cy:0,r:.5,fill:'#dce6e6',stroke:'#94a8a3','stroke-width':.05}));root.append(svg('path',{d:'M-.2 .1Q0-.6.2.1Q0 .4-.2.1',fill:'none',stroke:'#809791','stroke-width':.06}));
 const line=(points,attrs)=>root.append(svg('path',{d:points.map((p,i)=>(i?'L':'M')+p.x.toFixed(3)+' '+p.y.toFixed(3)).join(' '),fill:'none','stroke-linejoin':'round','stroke-linecap':'round',...attrs}));
 line(b.trail,{stroke:'#587f55','stroke-width':.09});
 if(b.queue.length)line([{x:b.x,y:b.y},...b.queue],{stroke:'#306949','stroke-width':.11,'stroke-dasharray':'.17 .13'});
 if(!b.failed&&!preview){
   const from=b.queue.at(-1)||b, route=C.path(selected,grind,from);
   const danger=b.queue.find(C.unsafe)||route.find(C.unsafe);
   line([from,...route],{stroke:'#a7512a','stroke-width':.095,opacity:.86});
   if(danger){
     const x=Math.max(-9.2,Math.min(9.2,danger.x)),y=Math.max(-9.2,Math.min(9.2,danger.y));
     root.append(svg('circle',{cx:x,cy:y,r:.45,fill:'#fff8e7',stroke:'#a4442f','stroke-width':.08}));
     root.append(svg('path',{d:`M${x-.21} ${y-.21}l.42 .42m0-.42l-.42 .42`,stroke:'#a4442f','stroke-width':.12}));
   }
 }
 // Give the numbered seals room at overview scale. Zoom keeps the authored map coordinates.
 const compact=span===20 && Math.min(root.clientWidth,root.clientHeight)<335;
 const radius=compact?1.02:.72;
 C.NODES.forEach(n=>{
   const known=state.found.includes(n.id),seen=state.seen.includes(n.id);
   const g=svg('g',{'class':preview?'seal':'node',...(preview?{}:{'data-node':n.id}),transform:'translate('+n.x+' '+n.y+')'});
   g.append(svg('circle',{r:radius,fill:known?'#bfda9f':seen?'#f6c37e':'#fff8df',
     stroke:marked===n.id?'#aa5537':'#8d8f63','stroke-width':marked===n.id?.14:.06,
     'stroke-dasharray':seen||known?'none':'.15 .08'}));
   if(known)g.append(svg('image',{href:'elixir.webp',x:-radius*.8,y:-radius*.8,width:radius*1.6,height:radius*1.6}));
   else g.append(svg('text',{y:radius*.35,'text-anchor':'middle','font-size':radius*1.1,'font-weight':600,fill:'#493a24'},String(n.id+1)));
   if(!preview)g.onclick=e=>{if(e.detail&&suppressClick)return;marked=n.id;render();open('node',n.id);};
   root.append(g);
 });
 const bottle=svg('g',{transform:`translate(${b.x} ${b.y})`,'pointer-events':'none'});bottle.append(svg('circle',{r:.7,fill:'none',stroke:b.failed?'#ae7968':'#5b7352','stroke-width':.04}));bottle.append(svg('path',{d:'M-.18-.45H.18V-.12L.35.16Q.42.48 0 .5Q-.42.48-.35.16L-.18-.12Z',fill:b.failed?'#d9b4a5':'#a8c7bd',stroke:'#4f6557','stroke-width':.07}));bottle.append(svg('path',{d:'M-.27 .18Q-.03 .1 .27 .18L.31 .32Q.2 .51 0 .47Q-.27 .49-.31 .31Z',fill:b.failed?'#ba8271':'#729c8e',opacity:.7}));
 bottle.append(svg('path',{d:'M-.21-.49L.2-.48.16-.34H-.17Z',fill:'#ceb898',stroke:'#746950','stroke-width':.04}));
 bottle.append(svg('path',{d:'M-.15-.45l.05 .06m.04-.06 .06 .06m.06-.06 .06 .06M-.21 .03Q-.29 .14-.24 .24M-.18 .31q.11 .05.25 .04',fill:'none',stroke:'#fff4dc','stroke-width':.035,'stroke-linecap':'round'}));
 if (!b.failed) bottle.append(svg('image',{href:'elixir.webp',x:-.65,y:-.66,width:1.3,height:1.3}));
 root.append(bottle);
}
function render(){document.title=t('title');I.apply();$('#stats').replaceChildren(...[['dayStat',state.day],['coinStat',state.coins],['foundStat',state.found.length],['servedStat',state.served]].map(([k,n])=>el('strong',t(k,{n}))));
 renderHerbs();$('#selected-name').textContent=herb(selected);$('#grind-label').textContent=t('grindValue',{n:grind*100});$('#grind').value=grind*100;$('#batch-cost').textContent=t('batchCost',{n:state.batch.cost});
 $('#message').textContent=t(message.key,{...message,name:message.id===undefined?'':name(message.id),stars:stars(message.grade||1)});$('#message').classList.toggle('failure',state.batch.failed||message.ok===false);
 $('#add').disabled=state.batch.failed||state.stock[selected]<1;$('#nudge').disabled=$('#stir').disabled=state.batch.failed||!state.batch.queue.length;$('#water').disabled=state.batch.failed||Math.hypot(state.batch.x,state.batch.y)<.05;$('#brew').disabled=!C.result(state);$('#discard').disabled=!state.batch.log.length;
 $('#save-note').textContent=t(storage);draw();
}
function card(title,text){const c=el('section',undefined,'card');c.append(el('h3',title));if(text)c.append(el('p',text));return c;}
function close(){modal=null;$('#dialog').close();
}
$('#dialog').addEventListener('close',()=>{
  if(!$('#dialog').open&&(document.activeElement===document.body||$('#dialog').contains(document.activeElement)))$('#map').focus({preventScroll:true});
});
function open(type,data){modal={type,data};renderDialog();if(!$('#dialog').open)$('#dialog').showModal();}
function dialogAction(fn,refresh){const r=notify(fn());if(state.won&&!wonShown)return;if(refresh&&modal&&modal.type!=='victory')renderDialog();return r;}
function showPlan(body,foot,id,list){
 const recipe=id!==undefined,max=recipe?state.recipes[id].log.length:state.batch.queue.length;
 const chart=svg('svg',{viewBox:'-10 -10 20 20',class:'trial-chart','aria-hidden':true});
 const line=el('div',undefined,'trial-readout'),label=el('label'),value=el('strong'),slider=el('input');
 slider.type='range';slider.id='trial-range';slider.min=1;slider.max=max;slider.value=recipe?max:Math.min(5,max);
 label.htmlFor=slider.id;label.textContent=t(recipe?'adapt':'trial');label.className='trial-label';label.append(value);
 const ok=button(t(recipe?'useSteps':'stirHere'),()=>{
   const r=C.applyPlan(state,Number(slider.value),id);
   if(r.ok)close();notify(r);
 },false,'primary');
 ok.id='apply-plan';
 const show=()=>{
  const n=Number(slider.value),r=C.plan(state,n,id);
  value.textContent=n+' / '+max;
  chart.replaceChildren();chart.style.visibility=r.batch?'':'hidden';ok.disabled=!r.ok;
  if(r.batch)plot(chart,r.batch,20,true);
  line.classList.toggle('risk',!r.ok);line.replaceChildren();
  if(!r.ok)line.textContent=t(r.key);
  else{
    const b=r.batch,info=r.hit?t('ready',{name:state.seen.includes(r.hit.id)||state.found.includes(r.hit.id)?name(r.hit.id):'#'+(r.hit.id+1),stars:stars(r.hit.grade)}):t('batchCost',{n:b.cost});
    line.textContent=b.x.toFixed(2)+', '+(-b.y).toFixed(2)+' · '+info;
  }
  if(list)Array.from(list.children).forEach((li,i)=>{
   li.classList.toggle('included',i<n);li.firstChild.setAttribute('aria-pressed',i<n);
  });
 };
 if(list)Array.from(list.children).forEach((li,i)=>{
   const step=button(li.textContent,()=>{slider.value=i+1;show();});li.replaceChildren(step);
 });
 slider.oninput=show;
 const controls=el('div',undefined,'trial-controls');
 const move=delta=>{slider.value=Number(slider.value)+delta;show();};
 controls.append(button('−',()=>move(-1)),slider,button('+',()=>move(1)));
 line.setAttribute('role','status');
 controls.firstChild.setAttribute('aria-label',t(recipe?'adapt':'trial')+' −1');
 controls.lastChild.setAttribute('aria-label',t(recipe?'adapt':'trial')+' +1');
 body.append(chart,label,controls,line);
 foot.append(button(t(recipe?'book':'cancel'),()=>recipe?open('book'):close()),ok);show();
}
function renderDialog(){
 const {type,data}=modal,body=$('#dialog-body'); $('#dialog').dataset.view=type;const foot=$('#dialog-foot');body.replaceChildren();foot.replaceChildren();
 const titles={intro:'welcome',help:'help',pause:'paused',orders:'orders',book:'book',market:'market',day:'dayTitle',restart:'restart',discard:'resetBatch',victory:'victory',node:'mapTitle',recipe:'recipeDetail',measure:'trial'};$('#dialog-title').textContent=t(titles[type]);
 const action=(key,fn,primary=false)=>foot.append(button(t(key),fn,false,primary?'primary':''));
 if(type==='intro'||type==='help'){
  if(type==='intro'){body.append(p('intro'),p('goal',{},'goal'));}else body.append(p('goal',{},'goal'));
  for(let i=1;i<=5;i++)body.append(p('help'+i,{},'instruction'));body.append(p('controls',{},'subtitle'));
  action(type==='intro'?'start':'close',closeInstructions,true);
 }else if(type==='pause'){body.append(p('pausedText'),p('goal',{},'goal'));action('restart',()=>open('restart'));action('resume',close,true);
 }else if(type==='restart'){body.append(p('restartText'));action('cancel',()=>open('pause'));action('confirmRestart',()=>{state=C.fresh();state.tutorial=true;selected=0;grind=1;marked=null;wonShown=false;message={key:'intro'};save();close();render();},true);
 }else if(type==='discard'){body.append(p('resetBatchText'));action('cancel',close);action('recycle',()=>{close();notify(C.discard(state));},true);
 }else if(type==='day'){body.append(p('dayText',{done:state.done.length,gold:state.earnings}),p('goal',{},'goal'));action('cancel',close);action('nextDay',()=>{close();notify(C.nextDay(state));},true);
 }else if(type==='victory'){body.append(el('div','✧','bigseal'),p('victoryText',{n:state.served}));action('continue',close,true);
 }else if(type==='node'){const n=C.NODES[data],known=state.seen.includes(data)||state.found.includes(data);body.append(el('h3',t('target',{name:known?name(data):t('unknown'),x:n.x,y:-n.y})));body.append(p('distance',{n:Math.hypot(state.batch.x-n.x,state.batch.y-n.y).toFixed(2)}),known?p('need'+data):p('seenNote'));action('close',close,true);
 }else if(type==='orders'){
  body.append(p('orderIntro'));
  C.orders(state).forEach(o=>{const c=card(`${o.id+1}. ${t('orderLine',{name:name(o.id),stars:stars(o.grade)})}`,t('need'+o.id)),done=state.done.includes(o.slot),available=state.bottles.some(b=>b.id===o.id&&b.grade>=o.grade);c.append(button(done?t('done'):t('deliver',{n:o.reward}),()=>dialogAction(()=>C.fulfill(state,o.slot),true),done||!available,'primary'));body.append(c);});
  body.append(el('h3',t('shelf')));if(!state.bottles.length)body.append(p('emptyShelf'));
  state.bottles.forEach((b,i)=>{const c=card(name(b.id)+' '+stars(b.grade));c.append(button(t('sell',{n:C.NODES[b.id].value+b.grade*3}),()=>dialogAction(()=>C.sell(state,i),true)));body.append(c);});
 }else if(type==='market'){
  body.append(p('marketIntro'));const f=button(t(state.foraged?'alreadyGathered':'forage'),()=>dialogAction(()=>C.forage(state),true),state.foraged,'primary');f.id='forage';body.append(f);
  const grid=el('div',undefined,'two');C.HERBS.forEach(h=>{const c=card(herb(h.id),t('priceStock',{price:C.price(state.day,h.id),stock:state.stock[h.id]}));const b=button(t('buy'),()=>dialogAction(()=>C.buy(state,h.id),true),state.coins<C.price(state.day,h.id));b.dataset.buy=h.id;c.append(b);grid.append(c);});body.append(grid);
 }else if(type==='book'){
  body.append(p('bookIntro'));if(!state.found.length)body.append(p('noRecipe'));
  state.found.slice().sort((a,b)=>a-b).forEach(id=>{const r=state.recipes[id],cost=r.used.reduce((v,n,i)=>v+n*C.price(state.day,i),0),c=card(name(id),t('recipeLine',{stars:stars(r.grade),n:r.used.reduce((a,b)=>a+b,0),cost})),row=el('div',undefined,'card-row');const repeat=button(t('repeat'),()=>{const out=dialogAction(()=>C.replay(state,id),true);if(!out.ok){body.prepend(p(out.key,{},'goal'));}},state.batch.log.length>0||r.used.some((n,i)=>state.stock[i]<n),'primary');repeat.dataset.repeat=id;row.append(button(t('recipeDetail'),()=>open('recipe',id)),repeat);c.append(row);body.append(c);});body.append(p('costHint',{},'subtitle'));
 }else if(type==='measure'){
  showPlan(body,foot);
 }else if(type==='recipe'){
  const r=state.recipes[data];body.append(el('h3',name(data)+' '+stars(r.grade)));const list=el('ol',undefined,'recipe-steps');r.log.forEach(a=>list.append(el('li',a.type==='herb'?t('routeHerb',{name:herb(a.id),n:a.g*100}):a.type==='stir'?(a.n===200?t('routeAll'):t('routeStir',{n:a.n})):t('routeWater'))));showPlan(body,foot,data,list);body.append(list);
 }
}
$('#grind').oninput=e=>{grind=Number(e.target.value)/100;render();};
function mapButton(id,fn){
  const b=$(id);
  let touch=null,handledPointer=null;
  b.onpointerdown=e=>{
    if(!e.isPrimary)return;
    handledPointer=null;
    touch=e.pointerType==='touch'?e.pointerId:null;
  };
  b.onpointercancel=()=>{touch=null;};
  b.onpointerup=e=>{
    if(touch!==e.pointerId)return;
    touch=null;handledPointer=e.pointerId;
    if(b.contains(document.elementFromPoint(e.clientX,e.clientY)))fn();
  };
  b.onclick=e=>{
    if (e.detail && handledPointer !== null && (!e.pointerId || e.pointerId === handledPointer || e.pointerType === 'mouse' || e.sourceCapabilities?.firesTouchEvents)) { handledPointer = null; return; }
    fn();
  };
}
mapButton('#zoom',()=>{zoom=(zoom+1)%3;camera=zoom?{x:state.batch.x,y:state.batch.y}:{x:0,y:0};draw();});
mapButton('#center',()=>{camera={x:state.batch.x,y:state.batch.y};draw();});
$('#map').addEventListener('pointerdown',e=>{if($('#dialog').open)return;suppressClick=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx:camera.x,cy:camera.y,scale:$('#map').getScreenCTM().a};});
$('#map').addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=(e.clientX-drag.x)/drag.scale,dy=(e.clientY-drag.y)/drag.scale;if(Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)>5){suppressClick=true;$('#map').setPointerCapture(e.pointerId);}if(suppressClick){camera={x:Math.max(-9,Math.min(9,drag.cx-dx)),y:Math.max(-9,Math.min(9,drag.cy-dy))};draw();}});
const stopDrag=()=>{drag=null;};$('#map').addEventListener('pointerup',stopDrag);$('#map').addEventListener('pointercancel',stopDrag);
$('#add').onclick=()=>operate(()=>C.act(state,{type:'herb',id:selected,g:grind}));
$('#measure').onclick=()=>open('measure');
$('#nudge').onclick=()=>operate(()=>C.act(state,{type:'stir',n:1}));
$('#stir').onclick=()=>operate(()=>C.act(state,{type:'stir',n:200}));
$('#water').onclick=()=>operate(()=>C.act(state,{type:'water'}));
$('#brew').onclick=()=>operate(()=>C.brew(state));
$('#discard').onclick=()=>open('discard');
for(const id of ['help','pause','orders','book','market','day'])$('#'+id).onclick=()=>open(id);
$('#close').onclick=closeInstructions;
$('#dialog').addEventListener('cancel',e=>{e.preventDefault();closeInstructions();});
window.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;if($('#dialog').open)return;if(e.key==='Escape'){e.preventDefault();open('pause');return;}if(e.target.matches('button,a,input')){if(e.target.matches('input'))return;if(e.key===' '||e.key==='Enter')return;}if(/^[1-6]$/.test(e.key)){selected=Number(e.key)-1;render();}else if(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].includes(e.key)){e.preventDefault();grind=Math.min(1,Math.max(.25,grind+(['ArrowUp','ArrowRight'].includes(e.key)?.25:-.25)));render();}else if(e.key===' '){e.preventDefault();operate(()=>C.act(state,{type:'stir',n:e.shiftKey?1:200}));}else{const ids={a:'add',w:'water',b:'brew'};if(ids[e.key.toLowerCase()])$('#'+ids[e.key.toLowerCase()]).click();}});
function autoPause(){if(state.tutorial&&!$('#dialog').open)open('pause');}
window.addEventListener('blur',autoPause);document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause();});
window.addEventListener('boopland:languagechange',()=>{render();if(modal)renderDialog();});
window.HerbalAlchemy=Object.freeze({snapshot:()=>C.clone(state),storageKey:KEY});
new ResizeObserver(draw).observe($('#map'));
render();if(!state.tutorial)open('intro');
})();
