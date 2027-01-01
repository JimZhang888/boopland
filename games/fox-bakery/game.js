(() => {
'use strict';
const B=Bakery,A=BakeryArt,$=q=>document.querySelector(q),canvas=$('canvas'),dialog=$('dialog');
if(!window.BooplandProgress)return;
const localProgress=window.BooplandProgress();
const key='boopland:fox-bakery:1',t=(id,v)=>BooplandI18n.t('fox-bakery.'+id,v);
const img=(name,alt='')=>'<img alt="'+alt+'" src="assets/'+name+'.webp">';
const btn=(act,label,css='',attr='')=>'<button data-do="'+act+'" class="'+css+'" '+attr+'>'+label+'</button>';
const coin=x=>'<span class="money">'+img('coin')+x+'</span>';
const star=x=>'<span class="stars">'+'★'.repeat(x)+'☆'.repeat(3-x)+'</span>';
const icons={
 back:'<path d="M14 6 4 16l10 10M5 16q11-1 23 0"/>',
 close:'<path d="m8 8 16 16M8 24 24 8"/>',
 book:'<path fill="#f0c382" d="M4 6q7-3 12 1 5-4 12-1v20q-6-3-12 1-7-4-12-1z"/><path d="M16 8v19M20 12l4-1m-4 6 4-1"/><path fill="#bb634b" d="M10 12q-5-4-2 2l2 3 3-4q1-4-3-1"/>',
 help:'<path d="M16 3C-1 3-2 29 16 29S33 3 16 3ZM12 12c0-8 13-4 8 2l-4 4v1m0 4v.4"/>',
 pause:'<path fill="#88a177" d="M7 6h6l-.5 20H7ZM20 6h5v20h-5Z"/>'
};
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 32 32" aria-hidden="true">'+icons[el.dataset.icon]+'</svg>'));
let p=B.start(),memory=false,damage=false,ready=false;
try{
 const raw=localProgress.getItem(key);
 if(raw){const data=JSON.parse(raw);p=B.restore(data);damage=data?.v!==1||data?.sales?.length!==p.sales.length||JSON.stringify(data?.work)!==JSON.stringify(p.work)}
}catch(err){if(err instanceof SyntaxError)damage=true;else memory=true}
let o,w,stage,screen='',drag=null,hold=null,clock=0,started=0,frame=0,noticeTimer,running=false;
function save(){try{localProgress.setItem(key,JSON.stringify(p));memory=false;}catch{memory=true}}
function msg(id){
 clearTimeout(noticeTimer);
 $('#notice').hidden=!id;
 if(id){$('#notice').textContent=t(id);noticeTimer=setTimeout(()=>$('#notice').hidden=true,id==='recoverOrder'?4500:1850)}
}
function paint(time){
 const ratio=drag?.ratio||0;
 A.draw({o,w,bought:p.bought,ratio,t:(w.count+ratio)/B.count(o,stage,w),pointer:drag?.pos},time)
}
let lastDraw=0;
function loop(time){
 frame=0;
 if(screen||!ready||document.hidden)return;
 if(running){
   const elapsed=Math.max(0,time-started);
   started=time;
   clock=Math.min(100,clock+Math.min(80,elapsed)*(stage===4?.033:.026));
   w[stage===4?'rise':'heat']=Math.round(clock);
   gauge();
   if(clock>=100){finish();return}
 }
 if(running||stage<4&&!drag&&!A.reduced.matches&&time-lastDraw>40){paint(time);lastDraw=time}
 if(running||stage<4&&!A.reduced.matches)frame=requestAnimationFrame(loop);
}
function wake(){if(!frame&&ready&&!screen&&!document.hidden)frame=requestAnimationFrame(loop)}
function gauge(){
 const el=$('#meter');
 if(!el)return;
 const x=stage===4?w.rise:w.heat,b=B.band(o,p,stage);
 el.style.setProperty('--x',x+'%');
 el.dataset.value=x;
 el.classList.toggle('hit',x>=b.lo&&x<=b.hi);
 el.querySelector('b').textContent=x+' / '+b.center;
}
function band(){
 const b=B.band(o,p,stage);
 return '<div id="meter" style="--lo:'+b.lo+'%;--width:'+b.half*2+'%;--mid:'+b.center+'%"><div><i></i><em></em></div><b></b></div>'
}
function taskKey(){
 if(stage===2)return w.fill<0?(o.s?'must':'pick'):o.r===1?'foldRight':'foldUp';
 if(stage===4)return 'press';
 if(stage===5)return running?'watch':'heatHint';
 return ['rub','roll','','cut'][stage]
}
function process(){
 let html='',hint='',title=t('step'+stage),demo=['knead','roll',w.fill===0?'fold':B.flavors[w.fill],o.r===0?'ears':B.breads[o.r],'mitt','timer','coin'][stage];
 if(stage<6)hint=t(taskKey());
 if(stage===2&&w.fill<0){
   html='<div class="flavors">'+B.flavors.map((name,i)=>btn('fill'+i,img(name,t(name))+'<small>'+t(name)+'</small>',i===o.f?'favorite':'')).join('')+'</div>';
   demo=B.flavors[o.f]
 }else if(stage<4){
   if(stage===2)html=btn('undo',t('change'));
   else{
     const n=B.count(o,stage,w);
     html='<div id="strokes">'+Array.from({length:n},(_,j)=>'<i class="'+(w.count>j?'done':'')+'"></i>').join('')+'<b>'+w.count+' / '+n+'</b></div>'
      if(stage===3)html+=btn('weave',t(w.weave?'plainCut':'weave'),'','aria-pressed="'+!!w.weave+'"');
   }
 }else if(stage<=5){
   html=band()+btn('time',t(stage===4?'hold':running?'out':'in'),'primary');
 }else{
   const b=B.bill(o,w,p.bought[0]>=0);
   title=star(b.stars)+' '+coin('+'+b.net);
   hint=t(b.liked?(b.precise?'love':'yum'):'other')+' · '+t('tip')+' +'+b.tip;
   html=btn('redo',t('redo'))+btn('sell',t('serve'),'primary')
 }
 $('#demo').innerHTML=img(demo);
 $('#steps').innerHTML=Array.from({length:6},(_,j)=>j===4&&o.r===3?'':'<span class="'+(j===stage?'now':j<stage?'done':'')+'" title="'+t('step'+j)+'">'+(j<stage?'✓':j+1-(o.r===3&&j===5?1:0))+'</span>').join('');
 $('#task').innerHTML=title;
 $('#hint').textContent=hint;
 canvas.setAttribute('aria-label',stage===6?t('serve'):t('step'+stage)+' · '+hint);
 $('#controls').innerHTML=html;
 gauge();
}
function render(){
 // Keep the final customer's plate behind a closing slip, even after reload.
 w=p.closed?{...p.sales[p.sales.length-1],step:6,count:0}:p.work;
 o=B.order(p.sales.length-Number(p.closed),p);stage=w.step;
 for(const el of document.querySelectorAll('button[data-icon],#purse')){
   const label=t(el.dataset.do);
   el.title=label;el.setAttribute('aria-label',label)
 }
 $('#purse b').textContent=B.ledger(p).net;
 $('#day').innerHTML='<b>'+t('day',{d:o.day})+'</b><span>'+(o.s?'✦ '+t('special'):t('order'))+' '+o.num+'/2</span>';
 $('#baker').src='assets/'+(stage===6?'joy':'fox')+'.webp';
 $('#guest').src='assets/'+B.guests[o.g]+'.webp';
 $('#guest').alt=t(B.guests[o.g]);
 const r=B.breads[o.r],f=B.flavors[o.f];
 $('#order').innerHTML=img(r,t(r))+'<div><strong>'+t(r)+'</strong><span>'+img(f)+t(f)+'</span><small>'+t(o.heat>=75?'dark':o.heat<=51?'light':'gold')+'</small></div>';
 $('#note').dataset.step=stage;
 process();
 if(ready){paint();wake()}
}
function advance(){
 w.step+=w.step===3&&o.r===3?2:1;w.count=0;drag=null;
 msg();save();render();
 if(!A.reduced.matches)$('#task').animate([{opacity:.35,transform:'translateY(4px)'},{opacity:1,transform:'none'}],230)
}
function begin(){
 if(screen||running||stage<4||stage>5)return;
 clock=stage===4?w.rise:w.heat;started=performance.now();running=true;
 if(stage===5){$('#hint').textContent=t('watch');$('[data-do="time"]').textContent=t('out')}
 wake()
}
function halt(){if(running)save();running=false;drag=null;hold=null}
function finish(){
 if(!running)return;
 halt();
 const reason=B.miss(o,p,stage,stage===4?w.rise:w.heat);
 if(reason){p.failed=true;save();show('fail');return}
 advance()
}
function gesture(e){
 if(!drag||drag.id!==e.pointerId)return;
 const [x,y]=A.point(e),[a,b,c,d]=B.path(o,w),dx=c-a,dy=d-b,length=Math.hypot(dx,dy);
 const along=((x-a)*dx+(y-b)*dy)/length,across=Math.abs((x-a)*dy-(y-b)*dx)/length;
 if(across>(stage===3?42:72)||along< -68){drag=null;paint();msg('trace');return}
 drag.pos=[x,y];drag.ratio=Math.max(0,Math.min(1,along/length));paint();
 if(along>=length-14){
   w.count++;
   if(w.count>=B.count(o,stage,w)){advance();return}
   if(stage===3&&(!w.weave||Math.hypot(x-B.path(o,w)[0],y-B.path(o,w)[1])>30))drag=null;
   else drag={id:e.pointerId,ratio:0,pos:[x,y]};
   save();process();paint()
 }
}
function down(e){
 if(!ready||screen||!e.isPrimary||e.button!==0||drag||hold!==null)return;
 if(stage===5){if(e.pointerType==='touch')lastTouch=e.pointerId;running?finish():begin();return}
 if(stage===4){hold=e.pointerId;e.currentTarget.setPointerCapture(hold);begin();return}
 if(stage>5)return;
 if(stage===2&&w.fill<0){msg('pick');return}
 const pos=A.point(e),[a,b]=B.path(o,w);
 if(Math.hypot(pos[0]-a,pos[1]-b)>(stage===3?40:54)){msg('trace');return}
 msg();drag={id:e.pointerId,ratio:0,pos};
 canvas.setPointerCapture(e.pointerId);paint();
}
canvas.addEventListener('pointerdown',down);
canvas.addEventListener('pointermove',gesture);
$('#controls').addEventListener('pointerdown',e=>{if(stage===4&&e.target.closest('[data-do="time"]'))down(e)});
window.addEventListener('pointerup',e=>{
 if(e.pointerId===hold){if(e.pointerType==='touch')lastTouch=e.pointerId;finish();return}
 if(drag?.id===e.pointerId){gesture(e);if(drag?.ratio>.15)msg('trace');drag=null;paint()}
});
for(const event of ['pointercancel','lostpointercapture'])window.addEventListener(event,e=>{
 if(e.pointerId===hold){halt();paint()}
 if(e.pointerId===drag?.id){drag=null;paint()}
});
function sheet(s){
 const n=p.sales.length,summary=B.ledger(p),a=B.album(p),total=a.filter(Boolean).length;
 let title=t(s),body='',foot='',locked=false;
 const pairs=rows=>'<div class="pairs">'+rows.map(([label,val])=>'<div><span>'+t(label)+'</span><b>'+val+'</b></div>').join('')+'</div>';
 if(s==='pause'){
   body=img('fox')+'<p>'+t(memory?'memory':'saved')+'</p>';
   foot=btn('reset',t('reset'))+btn('redo',t('redo'))+btn('close',t('resume'),'primary');
 }else if(s==='redo'||s==='reset'){
   body=img('flour')+'<p>'+t(s+'Warn')+'</p>';
   foot=btn('close',t('cancel'))+btn(s+'Yes',t(s),'primary');
 }else if(s==='fail'){
   const why=B.miss(o,p,stage,stage===4?w.rise:w.heat),target=B.band(o,p,stage);
   body=img(stage===4?'mitt':B.breads[o.r])+'<h3>'+t(why)+'</h3><p>'+t('aim')+' '+target.lo+'–'+target.hi+' · '+t('actual')+' '+(stage===4?w.rise:w.heat)+'</p>';
   foot=btn('retry',t('retry'),'primary');locked=true
 }else if(s==='help'){
   body='<div class="help">'+['how','traceHelp','timeHelp','payHelp','bookHelp'].map((id,j)=>'<div>'+img(['fox','knead','timer','coin','bell'][j])+'<p>'+t(id)+'</p></div>').join('')+'</div>';
   foot=btn('close',t('resume'),'primary');
 }else if(s==='shop'){
   body='<h3>'+coin(summary.net)+'</h3>'+B.tools.map((name,i)=>'<div class="item">'+img(name)+'<div><b>'+t(name)+'</b><p>'+t(name+'Tip')+'</p></div>'+btn('buy'+i,p.bought[i]===-1?coin(B.prices[i]):'✓',p.bought[i]===-1?'primary':'',p.bought[i]!==-1||summary.net<B.prices[i]?'disabled':'')+'</div>').join('');
   foot=btn('ledger',t('ledger'))+btn('album',t('album'));
 }else if(s==='album'){
   title+=' · '+total+'/12';
   body='<div class="collection">'+B.breads.map((name,i)=>'<div>'+img(name)+'<b>'+t(name)+'</b>'+(n<i*2?'<small>'+t('unlock',{d:i+1})+'</small>':'<div>'+B.flavors.map((f,j)=>'<span class="'+(a[i*3+j]?'':'missing')+'">'+img(f,t(f))+'<small>'+star(a[i*3+j])+'</small></span>').join('')+'</div>')+'</div>').join('')+'</div>';
   foot=(p.closed?'':btn('shop',t('shop')))+btn('ledger',t('ledger'));
 }else if(s==='ledger'){
   const rows=[['sales',n],['gross',summary.gross],['tip',summary.tip],['cost',-summary.cost],['shop',-summary.decor],['net',coin(summary.net)]];
   body=pairs(rows)+'<div class="history">'+p.sales.map((sale,i)=>{
     const ord=B.order(i,p),b=B.bill(ord,sale,p.bought[0]>=0&&p.bought[0]<=i);
     return '<div><small>'+ord.day+' · '+ord.num+(sale.weave?' ✧':'')+'</small>'+img(B.breads[ord.r])+img(B.flavors[sale.fill])+star(b.stars)+'<b>'+b.gross+' − '+b.cost+' = '+b.net+'</b></div>'
   }).reverse().join('')+'</div>';
   foot=btn('album',t('album'))+(p.closed?'':btn('shop',t('shop')));
 }else if(s==='night'||s==='ending'){
   locked=true;
   const b=B.ledger(p,n-2);
   title=s==='night'?t('day',{d:n/2})+' · '+t('night'):t('ending');
   const next=n<8?B.breads[n/2]:s==='night'?'joy':'fox';
   body='<div class="story">'+img(next)+'<div><h3>'+(n<8?t('new')+' · '+t(next):s==='ending'?t(summary.stars>=32?'ribbon':'neighbors'):t('night'))+'</h3><p>'+t(s==='ending'?'storyEnd':n>12?'marketStory':'story'+Math.min(n/2,5))+'</p></div></div>'+
     pairs([['gross',b.gross],['cost',-b.cost],['shop',-b.decor],['today',coin(b.net)],['net',coin(summary.net)]])+
     '<p class="totals">★ '+summary.stars+' / '+n*3+'　·　'+t('album')+' '+total+'/12</p>';
   foot=btn('album',t('album'))+btn('ledger',t('ledger'))+btn('next',t(s==='ending'?'market':'next'),'primary')
 }
 return {title,body,foot,locked}
}
function show(s){
 halt();msg();screen=s;
 const {title,body,foot,locked}=sheet(s);
 $('#heading').textContent=title;$('#content').innerHTML=body;
 $('footer').innerHTML=foot;$('nav button').hidden=locked;
 if(!dialog.open)dialog.showModal();
 $('#content').scrollTop=0;
 ($('footer .primary')||$('nav button')).focus({preventScroll:true});
}
function closedSheet(){return p.sales.length===12?'ending':'night'}
function close(){
 if(['night','ending','fail'].includes(screen))return;
 if(p.closed){show(closedSheet());return}
 screen='';dialog.close();render()
}
function act(id,e){
 if(!ready)return;
 if(['album','help','shop','ledger','pause','reset','redo'].includes(id)){show(id);return}
 if(id==='close'){close();return}
 if(id.startsWith('buy')&&screen==='shop'){
   const i=Number(id.slice(-1));
   if(!p.closed&&p.bought[i]===-1&&B.ledger(p).net>=B.prices[i]){
     p.bought[i]=p.sales.length;save();render();show('shop')
   }
   return
 }
 if(id==='resetYes'&&screen==='reset'){p=B.start();save();close();return}
 if(id==='redoYes'&&screen==='redo'){p.work=B.fresh();save();close();return}
 if(id==='retry'&&screen==='fail'){screen='';p.failed=false;w[stage===4?'rise':'heat']=0;save();close();return}
 if(id==='next'&&p.closed){p.closed=false;screen='';save();close();return}
 if(screen)return;
 if(id.startsWith('fill')&&stage===2&&w.fill<0){
   const f=Number(id.slice(-1));if(o.s&&o.f!==f){msg('must');return}
   w.fill=f;msg();save();render()
 }
 if(id==='weave'&&stage===3&&!drag){
   if(w.weave)delete w.weave;else w.weave=true;
   w.count=0;msg();save();render()
 }
 if(id==='undo'&&stage===2){w.fill=-1;drag=null;save();render()}
 if(id==='time'&&(stage===5||stage===4&&e.detail===0)){running?finish():begin()}
 if(id==='sell'&&stage===6){
   const {fill,rise,heat}=w;
   const recovering=!!p.held;
   p=B.sell(p,{fill,rise,heat,...B.signature(w)});save();
   render();
   if(p.closed)show(closedSheet());
   else if(p.failed)show('fail');
   else if(p.held)msg('recoverOrder');
   else if(recovering)msg('repair')
 }
}
// Chrome can suppress the synthetic click immediately following a swipe.
let lastTouch=null;
window.addEventListener('pointerdown',()=>{lastTouch=null},true);
document.addEventListener('pointerup',e=>{
 if(!ready||!e.isPrimary||e.pointerType!=='touch')return;
 const el=e.target.closest('button[data-do]');
 if(!el||el.disabled||el.dataset.do==='time'&&stage===4)return;
 if(!el.contains(document.elementFromPoint(e.clientX,e.clientY)))return;
 lastTouch=e.pointerId;act(el.dataset.do,e)
});
document.addEventListener('click',e=>{
 // A slow frame may delay the compatibility click. WebKit reports it as
 // a mouse click without a new pointerdown. A real mouse press clears it.
 if(e.detail&&lastTouch!==null&&(e.pointerId===lastTouch||e.pointerType!=='touch')){
   lastTouch=null;return
 }
 const el=e.target.closest('button[data-do]');
 if(el&&!el.disabled)act(el.dataset.do,e)
});
dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
window.addEventListener('keydown',e=>{
 if(!ready||e.repeat||screen||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'){e.preventDefault();show('pause');return}
 if(e.target!==canvas)return;
 if(stage<4){
   if(stage===2&&w.fill<0)return;
   const [x,y,u,v]=B.path(o,w);
   const arrow=Math.abs(u-x)>Math.abs(v-y)?u>x?'ArrowRight':'ArrowLeft':v>y?'ArrowDown':'ArrowUp';
   if(e.key===arrow&&!drag){e.preventDefault();if(++w.count===B.count(o,stage,w))advance();else{process();paint();save()}}
 }else if(stage<6&&(e.key===' '||e.key==='Enter')){e.preventDefault();running?finish():begin()}
});
function pause(){if(!ready)return;if(!screen&&running)show('pause');else halt()}
window.addEventListener('pagehide',pause);
window.addEventListener('blur',pause);
document.addEventListener('freeze',pause);
document.addEventListener('resume',wake);
window.addEventListener('pageshow',wake);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else wake()});
window.addEventListener('boopland:languagechange',()=>{if(ready){msg();render();if(screen)show(screen)}});
new ResizeObserver(()=>{if(ready){drag=null;A.resize();paint()}}).observe(canvas);
// Start the current order's images alongside the canvas sprites, including on a resumed shift.
render();
const load=A.ready.then(()=>{
 ready=true;A.resize();paint();wake();
 if(p.closed)show(closedSheet());
 else if(p.failed)show('fail');
 else if(p.held)msg('recoverOrder');
 else if(damage)msg('repair');
 else if(stage===4&&w.rise||stage===5&&w.heat)show('pause');
});
window.BooplandLoader?.waitFor(load);
})();
