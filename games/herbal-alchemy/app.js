(()=>{'use strict';
const C=AlchemyCore,I=BooplandI18n,$=s=>document.querySelector(s),KEY='boopland-herbal-alchemy-v1',NS='http://www.w3.org/2000/svg';
let state=C.fresh(),selected=0,grind=1,storage='saveOk',message={key:'intro'},modal=null,marked=null,wonShown=false;
let zoom=0,camera={x:0,y:0},drag=null,suppressClick=false;
try{const raw=localStorage.getItem(KEY);if(raw){const parsed=C.validate(raw);if(parsed)state=parsed;else storage='saveBad';}}catch{storage='saveOff';}
wonShown=state.won;
const t=(key,values={})=>I.t('herbal.'+key,values),stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
const name=id=>t('p'+id),herb=id=>t('h'+id);
function el(tag,txt,cls){const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;if(cls)e.className=cls;return e;}
function button(txt,fn,disabled=false,cls=''){const e=el('button',txt,cls);e.type='button';e.disabled=disabled;e.onclick=fn;return e;}
function p(key,values,cls){return el('p',t(key,values),cls);}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch{storage='saveOff';}$('#save-note').textContent=t(storage);}
function notify(r){message=r;if(zoom){camera.x=state.batch.x;camera.y=state.batch.y;}render();save();if(state.won&&!wonShown){wonShown=true;open('victory');}return r;}
function operate(fn){if($('#dialog').open)return;notify(fn());}
function herbArt(id){const h=C.HERBS[id],shapes=[
'M23 29Q3 30 9 14Q24 15 23 29M27 20Q25 2 39 5Q43 18 27 20M18 35Q34 38 38 25Q24 22 18 35',
'M24 15Q17 4 11 16L9 24Q17 28 22 23ZM33 8Q28 1 23 9L22 15Q29 20 35 14ZM35 26Q40 17 44 29L44 35Q37 40 31 34Z',
'M16 38L6 32L18 32L8 24L23 27L13 15L27 22L20 8L31 18L29 5L35 13L42 10L36 22L43 20L30 30L39 29L23 38Z',
'M21 18Q11 21 19 37L24 45L32 32Q39 19 28 18ZM21 19Q5 14 14 6Q24 8 25 18M27 18Q26 3 36 4Q41 15 27 18',
'M25 4L29 15L41 13L35 24L43 33L30 34L25 45L20 34L7 33L15 24L9 13L21 15Z',
'M15 39Q6 20 19 8Q38-1 40 16Q40 29 28 28Q18 27 21 18Q24 12 30 17Q31 21 27 20Q35 27 35 16Q30 7 21 13Q12 24 20 35L33 30Q40 40 15 39Z'];return `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M13 42Q24 31 29 8M14 41Q25 33 30 9" fill="none" stroke="#66755b" stroke-width="1.2"/><path d="${shapes[id]}" fill="${h.color}" stroke="#69755f" stroke-width="1.1"/><path d="M18 34Q25 23 29 14M21 32L33 27M17 22l5 3m9-8 5-6m-9 22 6-2" fill="none" stroke="#8b947d" stroke-width=".7"/></svg>`;}
function renderHerbs(){const box=$('#herbs');box.replaceChildren();C.HERBS.forEach((h,i)=>{const b=button('',()=>{selected=i;render();});b.className='herb'+(i===selected?' selected':'');b.dataset.herb=i;b.setAttribute('aria-label',`${i+1}. ${herb(i)} · ${t('priceStock',{price:C.price(state.day,i),stock:state.stock[i]})}`);b.setAttribute('aria-pressed',i===selected);b.innerHTML=herbArt(i);b.append(el('span',state.stock[i],'qty'),el('span',herb(i),'name'));box.append(b);});}
function svg(tag,attrs={},text){const e=document.createElementNS(NS,tag);for(const[k,v]of Object.entries(attrs))e.setAttribute(k,v);if(text!==undefined)e.textContent=text;return e;}
function draw(){
 const root=$('#map');root.replaceChildren();const span=[20,12,7][zoom];root.setAttribute('viewBox',`${camera.x-span/2} ${camera.y-span/2} ${span} ${span}`);$('#zoom').textContent=zoom===2?'−':'＋';
 const defs=svg('defs');const pat=svg('pattern',{id:'hatch',width:.35,height:.35,patternUnits:'userSpaceOnUse',patternTransform:'rotate(35)'});pat.append(svg('path',{d:'M0 0V.35',stroke:'#9f9385','stroke-width':.035}));defs.append(pat);root.append(defs);
 const grid=svg('g',{stroke:'#cbd1bf','stroke-width':.025,'stroke-dasharray':'.08 .2'});for(let n=-8;n<=8;n+=2){grid.append(svg('path',{d:`M${n} -9V9 M-9 ${n}H9`}));}root.append(grid);
 root.append(svg('path',{d:'M-9.4-9.1 Q0-9.4 9.2-9.2 L9.3 9.2 Q0 9.4-9.2 9.2Z',fill:'none',stroke:'#b6bda9','stroke-width':.045}));
 C.HAZARDS.forEach((h,i)=>{root.append(svg('path',{d:`M${h.x-h.r} ${h.y} Q${h.x-h.r-.2} ${h.y-h.r} ${h.x} ${h.y-h.r} Q${h.x+h.r+.2} ${h.y-h.r-.1} ${h.x+h.r} ${h.y} Q${h.x+h.r} ${h.y+h.r+.2} ${h.x} ${h.y+h.r} Q${h.x-h.r-.15} ${h.y+h.r} ${h.x-h.r} ${h.y}`,fill:'#dfd8cc',stroke:'#ae9e8e','stroke-width':.04}));root.append(svg('circle',{cx:h.x,cy:h.y,r:h.r,fill:'url(#hatch)'}));root.append(svg('text',{x:h.x,y:h.y+.2,'text-anchor':'middle','font-size':.55,fill:'#8c7766'},'×'));});
 root.append(svg('circle',{cx:0,cy:0,r:.5,fill:'#dce6e6',stroke:'#94a8a3','stroke-width':.05}));root.append(svg('path',{d:'M-.2 .1Q0-.6.2.1Q0 .4-.2.1',fill:'none',stroke:'#809791','stroke-width':.06}));
 const line=(points,attrs)=>root.append(svg('path',{d:points.map((p,i)=>(i?'L':'M')+p.x.toFixed(3)+' '+p.y.toFixed(3)).join(' '),fill:'none','stroke-linejoin':'round','stroke-linecap':'round',...attrs}));
 const b=state.batch;
 line(b.trail,{stroke:'#7a8c6a','stroke-width':.065});
 if(b.queue.length)line([{x:b.x,y:b.y},...b.queue],{stroke:'#5b7352','stroke-width':.07,'stroke-dasharray':'.17 .13'});
 if(!b.failed){const from=b.queue.length?b.queue[b.queue.length-1]:b;line([from,...C.path(selected,grind,from)],{stroke:'#b69a74','stroke-width':.08,opacity:.6});}
 C.NODES.forEach(n=>{const known=state.found.includes(n.id),seen=state.seen.includes(n.id),g=svg('g',{'class':'node','data-node':n.id});g.append(svg('circle',{cx:n.x,cy:n.y,r:.66,fill:known?'#dce5d8':seen?'#eae2c9':'#f3f1e7',stroke:marked===n.id?'#aa7a5d':'#a1ae93','stroke-width':marked===n.id?.12:.055,'stroke-dasharray':seen||known?'none':'.11 .08'}));g.append(svg('circle',{cx:n.x,cy:n.y,r:.17,fill:'none',stroke:'#a3ae96','stroke-width':.025}));g.append(svg('text',{x:n.x,y:n.y+.23,'text-anchor':'middle','font-size':.7,fill:'#4b5c43'},known?'✧':String(n.id+1)));g.onclick=()=>{if(suppressClick)return;marked=n.id;render();open('node',n.id);};root.append(g);});
 const bottle=svg('g',{transform:`translate(${b.x} ${b.y})`,'pointer-events':'none'});bottle.append(svg('circle',{r:.7,fill:'none',stroke:b.failed?'#ae7968':'#5b7352','stroke-width':.04}));bottle.append(svg('path',{d:'M-.18-.45H.18V-.12L.35.16Q.42.48 0 .5Q-.42.48-.35.16L-.18-.12Z',fill:b.failed?'#d9b4a5':'#a8c7bd',stroke:'#4f6557','stroke-width':.07}));bottle.append(svg('path',{d:'M-.27 .18Q-.03 .1 .27 .18L.31 .32Q.2 .51 0 .47Q-.27 .49-.31 .31Z',fill:b.failed?'#ba8271':'#729c8e',opacity:.7}));
 bottle.append(svg('path',{d:'M-.21-.49L.2-.48.16-.34H-.17Z',fill:'#ceb898',stroke:'#746950','stroke-width':.04}));
 bottle.append(svg('path',{d:'M-.15-.45l.05 .06m.04-.06 .06 .06m.06-.06 .06 .06M-.21 .03Q-.29 .14-.24 .24M-.18 .31q.11 .05.25 .04',fill:'none',stroke:'#fff4dc','stroke-width':.035,'stroke-linecap':'round'}));
 root.append(bottle);
 $('#coordinates').textContent=`${b.x.toFixed(1)}, ${(-b.y).toFixed(1)}`;
 const hit=C.result(state);$('#map-note').textContent=hit?t('ready',{name:name(hit.id),stars:stars(hit.grade)}):t('mapHint');
}
function render(){document.title=t('title');I.apply();$('#stats').replaceChildren(...[['dayStat',state.day],['coinStat',state.coins],['foundStat',state.found.length],['servedStat',state.served]].map(([k,n])=>el('strong',t(k,{n}))));
 renderHerbs();$('#selected-name').textContent=herb(selected);$('#grind-label').textContent=t('grindValue',{n:grind*100});$('#grind').value=grind*100;$('#batch-cost').textContent=t('batchCost',{n:state.batch.cost});
 $('#message').textContent=t(message.key,{...message,name:message.id===undefined?'':name(message.id),stars:stars(message.grade||1)});$('#message').classList.toggle('failure',state.batch.failed||message.ok===false);
 $('#add').disabled=state.batch.failed||state.stock[selected]<1;$('#nudge').disabled=$('#stir').disabled=state.batch.failed||!state.batch.queue.length;$('#water').disabled=state.batch.failed||Math.hypot(state.batch.x,state.batch.y)<.05;$('#brew').disabled=!C.result(state);$('#discard').disabled=!state.batch.log.length;
 $('#save-note').textContent=t(storage);draw();
}
function card(title,text){const c=el('section',undefined,'card');c.append(el('h3',title));if(text)c.append(el('p',text));return c;}
function close(){modal=null;$('#dialog').close();}
function open(type,data){modal={type,data};renderDialog();if(!$('#dialog').open)$('#dialog').showModal();}
function dialogAction(fn,refresh){const r=notify(fn());if(state.won&&!wonShown)return;if(refresh&&modal&&modal.type!=='victory')renderDialog();return r;}
function renderDialog(){
 const {type,data}=modal,body=$('#dialog-body'),foot=$('#dialog-foot');body.replaceChildren();foot.replaceChildren();
 const titles={intro:'welcome',help:'help',pause:'paused',orders:'orders',book:'book',market:'market',day:'dayTitle',restart:'restart',discard:'resetBatch',victory:'victory',node:'mapTitle',recipe:'recipeDetail'};$('#dialog-title').textContent=t(titles[type]);
 const action=(key,fn,primary=false)=>foot.append(button(t(key),fn,false,primary?'primary':''));
 if(type==='intro'||type==='help'){
  if(type==='intro'){body.append(p('intro'),p('goal',{},'goal'));}else body.append(p('goal',{},'goal'));
  for(let i=1;i<=5;i++)body.append(p('help'+i,{},'instruction'));body.append(p('controls',{},'subtitle'));
  action(type==='intro'?'start':'close',()=>{state.tutorial=true;save();close();},true);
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
 }else if(type==='recipe'){
  const r=state.recipes[data];body.append(el('h3',name(data)+' '+stars(r.grade)));const list=el('ol',undefined,'recipe-steps');r.log.forEach(a=>list.append(el('li',a.type==='herb'?t('routeHerb',{name:herb(a.id),n:a.g*100}):a.type==='stir'?(a.n===200?t('routeAll'):t('routeStir',{n:a.n})):t('routeWater'))));body.append(list);action('book',()=>open('book'),true);
 }
}
$('#grind').oninput=e=>{grind=Number(e.target.value)/100;render();};
function mapButton(id,fn){const b=$(id);let lastTouch=0;b.onpointerup=e=>{if(e.pointerType==='touch'){lastTouch=Date.now();fn();}};b.onclick=e=>{if(e.detail&&Date.now()-lastTouch<700)return;fn();};}
mapButton('#zoom',()=>{zoom=(zoom+1)%3;camera=zoom?{x:state.batch.x,y:state.batch.y}:{x:0,y:0};draw();});
mapButton('#center',()=>{camera={x:state.batch.x,y:state.batch.y};draw();});
$('#map').addEventListener('pointerdown',e=>{if($('#dialog').open)return;suppressClick=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx:camera.x,cy:camera.y,scale:$('#map').getScreenCTM().a};});
$('#map').addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=(e.clientX-drag.x)/drag.scale,dy=(e.clientY-drag.y)/drag.scale;if(Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)>5){suppressClick=true;$('#map').setPointerCapture(e.pointerId);}if(suppressClick){camera={x:Math.max(-9,Math.min(9,drag.cx-dx)),y:Math.max(-9,Math.min(9,drag.cy-dy))};draw();}});
const stopDrag=()=>{drag=null;};$('#map').addEventListener('pointerup',stopDrag);$('#map').addEventListener('pointercancel',stopDrag);
$('#add').onclick=()=>operate(()=>C.act(state,{type:'herb',id:selected,g:grind}));
$('#nudge').onclick=()=>operate(()=>C.act(state,{type:'stir',n:1}));
$('#stir').onclick=()=>operate(()=>C.act(state,{type:'stir',n:200}));
$('#water').onclick=()=>operate(()=>C.act(state,{type:'water'}));
$('#brew').onclick=()=>operate(()=>C.brew(state));
$('#discard').onclick=()=>open('discard');
for(const id of ['help','pause','orders','book','market','day'])$('#'+id).onclick=()=>open(id);
$('#close').onclick=()=>{if(modal?.type==='intro'){state.tutorial=true;save();}close();};
$('#dialog').addEventListener('cancel',e=>{e.preventDefault();if(modal?.type==='intro'){state.tutorial=true;save();}close();});
window.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;if($('#dialog').open)return;if(e.key==='Escape'){open('pause');return;}if(e.target.matches('button,a,input')){if(e.target.matches('input'))return;if(e.key===' '||e.key==='Enter')return;}if(/^[1-6]$/.test(e.key)){selected=Number(e.key)-1;render();}else if(['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].includes(e.key)){e.preventDefault();grind=Math.min(1,Math.max(.25,grind+(['ArrowUp','ArrowRight'].includes(e.key)?.25:-.25)));render();}else if(e.key===' '){e.preventDefault();operate(()=>C.act(state,{type:'stir',n:e.shiftKey?1:200}));}else{const ids={a:'add',w:'water',b:'brew'};if(ids[e.key.toLowerCase()])$('#'+ids[e.key.toLowerCase()]).click();}});
function autoPause(){if(state.tutorial&&!$('#dialog').open)open('pause');save();}
window.addEventListener('blur',autoPause);document.addEventListener('visibilitychange',()=>{if(document.hidden)autoPause();});window.addEventListener('pagehide',save);
window.addEventListener('boopland:languagechange',()=>{render();if(modal)renderDialog();});
window.HerbalAlchemy=Object.freeze({snapshot:()=>C.clone(state),storageKey:KEY});
render();if(!state.tutorial)open('intro');save();
})();
