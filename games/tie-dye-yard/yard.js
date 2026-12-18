(() => {
'use strict';
const D=Dye,$=selector=>document.querySelector(selector), t=(name,values)=>BooplandI18n.t(name,values);
const paint=$('#paint'), marks=$('#marks'), dialog=$('dialog'), article=$('article');
const icons={
 back:'M12 5 4 13l8 8M5 13h18',
 help:'M22 11C20-1 3 0 3 13s21 14 19-2ZM10 10c0-5 8-4 6 0-1 2-4 1-3 5m0 3h.2',
 undo:'M10 4 3 10l7 6M4 10Q22 4 22 15q0 7-13 6',
 redo:'M16 4l7 6-7 6m6-6Q4 4 4 15q0 7 13 6',
 clear:'M4 6h18M7 6l1 16q6 1 11 0l1-16M10 6V3h6v3m-5 5v7m5-7v7',
 erase:'M13 22 3 14 14 3l9 7-10 12h10M8 10l10 7',
 grid:'M5 6h16M5 13h16M5 20h16M6 5v16M13 5v16M20 5v16',
 close:'M6 6l14 14M20 6 6 20',
 heart:'M13 22Q-3 11 5 5q4-3 8 2c7-8 18 2 0 15Z',
 book:'M13 7Q8 3 2 5l1 16q5-2 10 1 5-3 10-1l1-16q-5-2-11 2v15M6 10l4 1m-4 3 4 1M16 11l4-1m-4 5 4-1',
 hint:'M10 17C10 14 6 14 6 9 5 0 20 0 20 9c0 5-4 5-4 8ZM10 20h6m-5 3h4M13 16v-5l-2-1m2 1 2-1',
 download:'M13 3v13m-6-6 6 6 6-6M4 16v6h18v-6'
};
const art={
 fold:'<path fill="#b4cacc" d="M4 16 18 6l18 9-14 14z"/><path fill="#fff7df" d="m4 12 16-9 16 9-15 13z"/><path fill="#85a9bb" d="m4 12 12-1 5 14z"/><path stroke-dasharray="2 2" d="m16 11 5-7m-4 7 16 1M4 16l-1 3 19 13 13-12"/>',
 tie:'<path fill="#e1b676" d="m9 8 15-4 7 18-15 5z"/><path fill="#f7deb2" d="M7 8q0-4 15-7t4 5Q7 13 7 8Zm5 20Q18 22 32 19q8 1-2 6t-18 3Z"/><path d="M11 12q9-2 15-6m-14 9q8-2 16-7m-15 9q11-2 15-5m-14 8 15-5m-14 7 14-5M25 12q-23 4-21 13c1 7 10 5 13 6"/>',
 dip:'<path fill="#b4c9cf" d="M4 11q0 25 16 20 15 3 16-20"/><ellipse fill="#faf2d7" cx="20" cy="11" rx="16" ry="7"/><ellipse fill="#40668d" cx="20" cy="12" rx="13" ry="5"/><path stroke="#ffefd2" d="M11 11q1-2 6-2M8 19l2 5"/><path d="M6 21q13 7 28-1"/>',
 drop:'<path fill="#d7856c" d="M18 10C30-7 39 1 25 16Z"/><path fill="#f9f0d4" d="M9 24q1-5 10-16l8 7Q14 23 9 24Z"/><path fill="#b95750" d="m11 22 5-9 6 4Z"/><path fill="#cf675a" d="M7 24q-7 9 0 8t0-8Z"/><path d="m16 8 11 10"/>'
};
function icon(name){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('aria-hidden','true');
 svg.setAttribute('viewBox',art[name]?'0 0 40 34':'0 0 26 26');
 svg.innerHTML='<g fill="none" stroke="'+(art[name]?'#645849':'currentColor')+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(art[name]?1.3:1.8)+'">'+(art[name]||'<path d="'+icons[name]+'"/>')+'</g>';
 return svg;
}
document.querySelectorAll('[data-icon]').forEach(el=>el.append(icon(el.dataset.icon)));
function el(parent,tag,cls=''){const e=document.createElement(tag);e.className=cls;parent.append(e);return e}
function add(parent,label,fn,pressed){
 const button=el(parent,'button');
 button.textContent=label;button.onclick=fn;
 if(pressed!==undefined)press(button,pressed);
 return button;
}
function press(e,v){e.setAttribute('aria-pressed',String(v))}
const shapes=['tie','drop'], sizes={tie:['small','mid','big'],drop:['small','big']};
const key='boopland:tie-dye-yard:v1',same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const today=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000);
let data={id:'0',order:0,drafts:{},best:{},gallery:[]};
function good(d){return D.valid(d)&&[...d.ties,...d.drops].every(p=>D.inside(d.fold,p.x,p.y))}
const known=k=>k==='free'||/^([0-9]|[12][0-9]|3[0-5]|d[1-9]\d{0,6})$/.test(k);
try{
 const raw=JSON.parse(localStorage.getItem(key));
 if(raw&&typeof raw==='object'){
   if(typeof raw.id==='string'&&known(raw.id))data.id=raw.id;
   if(Number.isInteger(raw.order)&&raw.order>=0&&raw.order<36)data.order=raw.order;
   if(Array.isArray(raw.gallery))data.gallery=raw.gallery.filter(good).slice(0,60);
   for(const [k,v] of Object.entries(raw.best||{}))if(known(k)&&Number.isInteger(v)&&v>=0&&v<=100)data.best[k]=v;
   for(const [k,v] of Object.entries(raw.drafts||{}))if(known(k)&&good(v?.d))data.drafts[k]=v;
 }
}catch{}
let d,goal,score,tool='tie',color=1,scale={tie:1,drop:0},snap,hints,step,revealed;
let undo=[],redo=[],point=null,drag=null,notice,modal=null,exporting=false;
const isDaily=()=>data.id.startsWith('d');
function toast(msg){
 const out=$('output');out.hidden=false;out.textContent=msg;
 clearTimeout(notice);notice=setTimeout(()=>out.hidden=true,2100);
}
function persist(){
 data.drafts[data.id]={d,snap,hints,revealed,tool,color,scale};
 const dates=Object.keys(data.drafts).filter(k=>k.startsWith('d')&&k!==data.id).sort((a,b)=>+b.slice(1)-a.slice(1));
 for(const k of dates.slice(14))delete data.drafts[k];
 try{localStorage.setItem(key,JSON.stringify(data))}catch{toast(t('fault'))}
}
function load(id){
 dialog.close();modal=null;
 data.id=id;
 if(id==='free')goal=null;
 else if(isDaily()){const day=+id.slice(1);goal=D.recipe(6+day%30,day)}
 else{data.order=+id;goal=D.recipe(+id)}
 const draft=data.drafts[id];
 d=draft?.d||D.blank();hints=!!(draft?.hints??id==='0');snap=!!(draft?.snap??goal);
 tool=['tie','dip','drop','fold','erase'].includes(draft?.tool)?draft.tool:'tie';
 color=Number.isInteger(draft?.color)&&D.palette[draft.color]?draft.color:1;
 scale={tie:1,drop:0};
 for(const k of shapes)if(Number.isInteger(draft?.scale?.[k])&&D.radii[k][draft.scale[k]])scale[k]=draft.scale[k];
 revealed=!!draft?.revealed;score=goal&&revealed?D.grade(d,goal):null;
 drag=point=null;undo=[];redo=[];
 if(goal)draw($('#goal'),goal,176);
 refresh(true);
}
function commit(next,action=''){
 if(same(d,next))return;
 undo.push(d);if(undo.length>80)undo.shift();
 redo=[];d=next;refresh(true);
 if(action)motion(action);
}
function historyStep(from,to){
 if(!from.length)return;
 to.push(d);d=from.pop();refresh(true);
}
function draw(c,obj,n,folded=false){
 c.width=c.height=n;
 c.getContext('2d').putImageData(new ImageData(D.render(obj,n,folded),n,n),0,0);
}
function motion(key){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const frames={
   open:[{transform:'scale(.52,.66) rotate(-4deg)',clipPath:'inset(23% 25%)'},{transform:'scale(1.015) rotate(1deg)',clipPath:'inset(0)'},{transform:'none'}],
   dip:[{opacity:.4,transform:'translateY(3px)'},{opacity:1}],
   fold:[{transform:'scaleX(.55) rotate(3deg)'},{transform:'none'}]
 };
 $('#cloth').animate(frames[key],{duration:key==='open'?580:270,easing:'ease-out'});
}
function resize(){
 const box=$('#mat').getBoundingClientRect();
 const n=Math.max(1,Math.floor(Math.min(box.width,box.height)*.95));
 $('#cloth').style.width=$('#cloth').style.height=n+'px';
 marks.width=marks.height=Math.round(n*Math.min(2,devicePixelRatio));
 overlay();
}
function render(){
 draw(paint,d,revealed?560:320,!revealed);overlay();
}
function overlay(){
 const ctx=marks.getContext('2d'),n=marks.width;
 ctx.clearRect(0,0,n,n);ctx.save();ctx.scale(n,n);
 ctx.lineCap=ctx.lineJoin='round';
 function stroke(color,width,dash=[]){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke()}
 function circle(p,r){ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2)}
 // Follow the cut edges of the actual folded area, including the diagonal.
 ctx.beginPath();ctx.moveTo(.002,.002);ctx.lineTo(.998,.002);
 for(let i=100;i>=0;i--){
   const x=i/100;let y=1;
   if(!revealed)while(y>0&&!D.inside(d.fold,x,y))y-=.003;
   ctx.lineTo(.003+x*.994,.003+y*.994);
 }
 ctx.closePath();ctx.clip();
 stroke('#6d5c423d',.025);stroke('#fff7d8b0',.019,[.011,.009]);stroke('#8469479c',.006);
 // Ridges where the stacked layers meet.
 if(!revealed&&d.base===-1){
   for(const a of [.21,.5,.79]){
     const g=ctx.createLinearGradient(a-.06,0,a+.05,0);
     g.addColorStop(0,'#7d603000');g.addColorStop(.49,'#88643b13');g.addColorStop(.52,'#fffaf8bb');g.addColorStop(1,'#fffaee00');
     ctx.fillStyle=g;ctx.fillRect(a-.06,0,.11,1);
   }
 }
 if(!revealed){
   if(snap)for(const x of [.2,.5,.8])for(const y of [.2,.5,.8]){
     if(!D.inside(d.fold,x,y))continue;
     ctx.beginPath();ctx.moveTo(x-.016,y);ctx.lineTo(x+.016,y);ctx.moveTo(x,y-.016);ctx.lineTo(x,y+.016);
     stroke('#fff6daac',.012);stroke('#6c5c4aaf',.005);
   }
   for(const p of d.ties){
     ctx.beginPath();
     for(let i=0;i<=120;i++){
       const a=i*Math.PI/60,r=p.r*(.94+.023*Math.sin(a*7)+.017*Math.cos(a*13));
       ctx.lineTo(p.x+r*Math.cos(a),p.y+r*Math.sin(a));
     }
     ctx.closePath();stroke('#54483066',.023);stroke('#855c36',.016);stroke('#e7b678',.01);stroke('#ffebbe',.009,[.002,.014]);
   }
 }
 ctx.restore();if(revealed)return;
 ctx.save();ctx.scale(n,n);ctx.lineJoin=ctx.lineCap='round';
 for(const p of d.ties){
   ctx.save();ctx.translate(p.x,p.y);ctx.rotate(-.32+p.x*.55);
   ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-.08,-.08,-.09,.03,0,0);ctx.bezierCurveTo(.1,-.07,.08,.03,0,0);
   ctx.moveTo(-.04,.056);ctx.quadraticCurveTo(.007,.024,0,0);ctx.lineTo(.045,.039);
   stroke('#795233',.017);stroke('#f3c482',.009);stroke('#ffedbb',.005,[.004,.009]);
   circle({x:0,y:0},.014);ctx.fillStyle='#c9874a';ctx.fill();stroke('#694f34',.004);ctx.restore();
 }
 for(const p of d.drops){
   circle(p,.035);ctx.fillStyle=D.palette[p.c];ctx.fill();stroke('#fffae9',.006);
   ctx.font='bold .045px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillStyle='#fff';ctx.fillText(p.c+1,p.x,p.y+.002);
 }
 function guideRing(p,r){
   circle(p,r);stroke('#fffced',.016);stroke('#be512b',.01,[.02,.017]);
 }
 if(step?.p)guideRing(step.p,.088);
 if(point){
   if(shapes.includes(tool))guideRing(point,D.radii[tool][scale[tool]]);
   guideRing(point,.027);
 }
 ctx.restore();
}
function useHint(){
 step=!revealed&&hints&&goal?D.guide(d,goal):null;
 if(!step||step.tool==='ready')return;
 tool=step.tool;snap=true;
 if(shapes.includes(tool))scale[tool]=D.radii[tool].indexOf(step.p.r);
 if(tool==='drop')color=step.p.c;
}
function instruction(s){
 if(s){
   if(s.tool==='ready')return t('ready');
   if(s.tool==='dip')return t('color',{n:s.id+1});
   if(s.tool==='fold')return t('choose',{n:s.id+1});
   return t(s.tool)+' · '+t('at');
 }
 return t('use'+tool[0].toUpperCase()+tool.slice(1));
}
function status(){
 $('#orders').textContent=t('order',{n:data.order+1})+' ▾';
 press($('#orders'),!!goal&&!isDaily());press($('#daily'),isDaily());press($('#free'),!goal);
 $('#sample').hidden=$('#hint').hidden=!goal;press($('#hint'),hints);
 $('#need').textContent=goal?(goal.fold+1)+' '+t('f'+goal.fold)+' · '+t('tie')+' ×'+goal.ties.length+(goal.drops.length?' · '+t('drop')+' ×'+goal.drops.length:''):t('free')+' · '+t('f'+d.fold);
 let text=instruction(step);
 if(revealed){
   text=t('book')+' · PNG';
   if(goal){
     const change=D.guide(d,goal);
     text=score.value===100?t('complete'):change.p?t('edit')+' · '+t(change.tool):instruction(change);
   }
 }
 $('#status').textContent=text;
 $('#open').disabled=d.base<0&&!d.drops.length;
 $('#clear').disabled=same(d,D.blank());
 $('#undo').disabled=!undo.length;$('#redo').disabled=!redo.length;
 press($('#erase'),tool==='erase');press($('#grid'),snap);
 if(revealed){
   $('#ribbon').replaceChildren();
   if(goal){
     const stars=el($('#ribbon'),'b');stars.textContent='★'.repeat(score.stars)+'☆'.repeat(3-score.stars);
     el($('#ribbon'),'span').textContent=t('match',{n:score.value});
   }else $('#ribbon').textContent=t('f'+d.fold);
   const saved=data.gallery.some(item=>same(item,d));
   press($('#save'),saved);$('#save span').textContent=t(saved?'saved':'save');
   $('#next').textContent=t(goal?score.stars?isDaily()||data.order===35?'orders':'next':'retry':'new');
 }
}
function select(k){
 hints=false;tool=k;point=null;refresh();
}
function focusChoice(b,label){
 b.title=label;b.setAttribute('aria-label',label);
}
function controls(){
 const tools=$('#tools'),choices=$('#choices'),last=document.activeElement;
 const focusId=last.closest('#tools,#choices')?.id;
 const index=focusId&&Array.from($('#'+focusId).querySelectorAll('button')).indexOf(last);
 tools.replaceChildren();choices.replaceChildren();
 for(const k of ['fold','tie','dip','drop']){
   const b=add(tools,t(k),()=>select(k),tool===k);b.dataset.tool=k;b.prepend(icon(k));
 }
 if(tool==='fold'){
   let row;
   for(let i=0;i<=6;i++){
     if(i===0||i===4)row=el(choices,'div','row fold');
     const b=add(row,String(i+1),()=>commit(D.refold(d,i),'fold'),i===d.fold);
     focusChoice(b,(i+1)+' · '+t('f'+i));b.dataset.fold=i;
     const c=el(b,'canvas');draw(c,{fold:i,base:0,ties:[{x:.34,y:.32,r:.165}],drops:[{x:.56,y:.21,r:.32,c:2}]},48);b.prepend(c);
     if(step?.id===i)b.classList.add('suggest');
   }
 }else if(tool==='erase'){
   const b=add(el(choices,'div','row'),t('close'),()=>select('tie'));b.prepend(icon('erase'));
 }else{
   if(tool!=='tie'){
     const row=el(choices,'div','row colors');
     D.palette.forEach((c,i)=>{
       const b=add(row,'',()=>{
         if(tool==='drop'){color=i;hints=false;refresh()}
         else commit({...d,base:d.base===i?-1:i},'dip');
       },i===(tool==='dip'?d.base:color));
       const pot=el(b,'span','pot');pot.style.setProperty('--c',c);pot.textContent=i+1;
       b.dataset.color=i;focusChoice(b,(i+1)+' · '+t('c'+i));
       if(step?.id===i)b.classList.add('suggest');
     });
   }
   if(shapes.includes(tool)){
     const row=el(choices,'div','row sizes');
     sizes[tool].forEach((k,i)=>{
       const b=add(row,t(k),()=>{hints=false;scale[tool]=i;refresh()},scale[tool]===i);
       b.dataset.size=i;const dot=el(b,'i');b.prepend(dot);
       dot.style.width=dot.style.height=Math.round(7+52*D.radii[tool][i])+'px';
       if(tool==='drop')dot.style.setProperty('--c',D.palette[color]);
     });
   }
 }
 if(focusId&&index>=0)$('#'+focusId).querySelectorAll('button')[index]?.focus({preventScroll:true});
}
function refresh(image=false){
 useHint();$('main').classList.toggle('done',revealed);
 marks.tabIndex=revealed?-1:0;
 status();if(!revealed)controls();
 if(image)render();else overlay();
 persist();
}
function edit(){
 revealed=false;score=null;point=null;refresh(true);
}
function reveal(){
 if(revealed||d.base<0&&!d.drops.length)return;
 point=null;revealed=true;
 if(goal){
   score=D.grade(d,goal);
   data.best[data.id]=Math.max(score.value,data.best[data.id]||0);
 }
 refresh(true);motion('open');
}
function xy(e){
 const box=marks.getBoundingClientRect();
 return {x:(e.clientX-box.left)/box.width,y:(e.clientY-box.top)/box.height};
}
function target(p){
 let best=null,dist=Math.min(.13,Math.max(.054,20/marks.clientWidth));
 for(const k of ['drops','ties']){
   if(tool!=='erase'&&k!==(tool==='tie'?'ties':'drops'))continue;
   if(step?.k&&k!==step.k)continue;
   d[k].forEach((q,i)=>{
     const r=Math.hypot(q.x-p.x,q.y-p.y);
     if(r<dist){best={k,i};dist=r}
   });
 }
 return best;
}
function apply(p,hit,moved=false){
 if(revealed)return;
 if(tool==='erase'){
   if(hit)commit({...d,[hit.k]:d[hit.k].filter((q,i)=>i!==hit.i)});
   return;
 }
 if(!shapes.includes(tool)){toast(instruction(step));return}
 const k=tool==='tie'?'ties':'drops';
 const obj=hit&&moved?{...d[k][hit.i],...p}:{...p,r:D.radii[tool][scale[tool]]};
 if(k==='drops'&&obj.c===undefined)obj.c=color;
 const list=d[k].filter((q,i)=>i!==hit?.i&&!D.equal(p,q));
 if(list.length>=20){toast(t('cap'));return}
 commit({...d,[k]:[...list,obj]});
}
marks.onpointerdown=e=>{
 if(revealed||drag||e.button!==0)return;
 if(!shapes.includes(tool)&&tool!=='erase'){toast(instruction(step));return}
 const pos=xy(e),hit=target(pos);
 if(!hit&&!D.inside(d.fold,pos.x,pos.y)&&Math.hypot(pos.x-D.place(d.fold,pos.x,pos.y,false).x,pos.y-D.place(d.fold,pos.x,pos.y,false).y)>.055)return;
 drag={id:e.pointerId,hit,start:pos,moved:false};
 marks.setPointerCapture(e.pointerId);point=hit?d[hit.k][hit.i]:D.place(d.fold,pos.x,pos.y,snap);overlay();
};
marks.onpointermove=e=>{
 if(revealed||drag&&drag.id!==e.pointerId)return;
 if(!drag&&(e.pointerType!=='mouse'||!shapes.includes(tool)&&tool!=='erase'))return;
 const pos=xy(e);
 if(drag){
   if(Math.hypot(pos.x-drag.start.x,pos.y-drag.start.y)*marks.clientWidth>5)drag.moved=true;
   if(!drag.moved)return;
 }
 point=D.place(d.fold,pos.x,pos.y,snap);overlay();
};
marks.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return;
 const p=point,{hit,moved}=drag;
 drag=null;point=null;
 if(p)apply({x:p.x,y:p.y},hit,moved);overlay();
};
marks.onpointerleave=marks.onblur=()=>{if(!drag){point=null;overlay()}};
marks.onlostpointercapture=marks.onpointercancel=e=>{if(drag?.id===e.pointerId){point=drag=null;overlay()}};
marks.onkeydown=e=>{
 if(revealed)return;
 const p=point||{x:.5,y:.5};
 const delta=snap?.3:.025;
 if(e.key.startsWith('Arrow')){
   e.preventDefault();
   point=D.place(d.fold,p.x+delta*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),p.y+delta*((e.key==='ArrowDown')-(e.key==='ArrowUp')),snap);overlay();
 }else if(e.key==='Enter'||e.key===' '){
   e.preventDefault();const q=point||step?.p||p;apply({x:q.x,y:q.y},target(q));
 }
};
$('#undo').onclick=()=>historyStep(undo,redo);
$('#redo').onclick=()=>historyStep(redo,undo);
$('#clear').onclick=()=>commit(D.blank());
$('#grid').onclick=()=>{hints=false;snap=!snap;toast(t(snap?'snap':'loose'));refresh()};
$('#hint').onclick=()=>{hints=!hints;refresh()};
$('#erase').onclick=()=>select(tool==='erase'?'tie':'erase');
$('#open').onclick=reveal;
$('#edit').onclick=edit;
$('#next').onclick=()=>{
 if(!goal){edit();commit(D.blank())}
 else if(!score.stars){hints=true;edit()}
 else if(isDaily()||data.order===35)show('orders');
 else load(String(data.order+1));
};
$('#free').onclick=()=>load('free');
$('#daily').onclick=()=>load('d'+today());
$('#save').onclick=()=>{
 const i=data.gallery.findIndex(x=>same(x,d));
 if(i>=0)data.gallery.splice(i,1);
 else if(data.gallery.length===60){toast(t('full'));return}
 else data.gallery.unshift(d);
 persist();status();
};
function starCount(n){return n>=94?3:n>=84?2:n>=72?1:0}
function show(kind,index=0){
 modal=[kind,index];article.replaceChildren();
 $('#heading').textContent=t(kind==='item'?'book':kind);
 if(kind==='orders'){
   const earned=Array.from({length:36},(_,i)=>starCount(data.best[i])).reduce((a,b)=>a+b,0);
   $('#heading').textContent+=' · '+earned+'/108 ★';
   for(let chapter=0;chapter<6;chapter++){
     el(article,'strong').textContent=(chapter+1)+' · '+t('f'+D.recipe(6*chapter).fold);
     const group=el(article,'div','gallery');
     for(let i=chapter*6;i<chapter*6+6;i++){
       const b=add(group,''+(i+1),()=>load(String(i)),data.id===String(i));
       b.dataset.order=i+1;
       const miniature=el(b,'canvas');draw(miniature,D.recipe(i),72);b.prepend(miniature);
       const count=starCount(data.best[i]);
       el(b,'span','stars').textContent='★'.repeat(count)+'☆'.repeat(3-count);
     }
   }
 }else if(kind==='help'){
   for(const k of ['rules','tips','scores'])el(article,'p').textContent=t(k);
 }else if(kind==='sample'){
   draw(el(article,'canvas'),goal,420);
   el(article,'strong').textContent=$('#need').textContent+' · '+t('dip')+' '+(goal.base+1)+' '+t('c'+goal.base);
   el(article,'p').textContent=t('scores');
 }else if(kind==='book'){
   if(!data.gallery.length)el(article,'p').textContent=t('empty');
   const group=el(article,'div','gallery');
   data.gallery.forEach((obj,i)=>{
     const b=add(group,t('f'+obj.fold),()=>show('item',i));
     const c=el(b,'canvas');draw(c,obj,88);b.prepend(c);
   });
 }else if(kind==='item'){
   const obj=data.gallery[index];
   draw(el(article,'canvas'),obj,400);
   const pair=el(article,'div','pair');
   add(pair,t('remix'),()=>{load('free');edit();commit(obj)});
   add(pair,'PNG',e=>exportPNG(obj,e.currentTarget));
   add(pair,t('remove'),()=>{data.gallery.splice(index,1);persist();status();show('book')});
 }
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
}
for(const k of ['orders','book','help','sample'])$('#'+k).onclick=()=>show(k);
$('#close').onclick=()=>dialog.close();
dialog.onclose=()=>{modal=null};
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
async function exportPNG(obj,btn){
 if(exporting)return;
 exporting=true;btn.disabled=true;
 const backup=btn.innerHTML;
 try{
   const canvas=document.createElement('canvas'),n=2048;
   canvas.width=canvas.height=n;
   const context=canvas.getContext('2d');
   for(let row=0;row<n;row+=32){
     context.putImageData(new ImageData(D.render(obj,n,false,true,row,row+32),n,32),0,row);
     btn.textContent=Math.round((row+32)/n*100)+'%';
     await new Promise(resolve=>setTimeout(resolve,0));
   }
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
   const link=document.createElement('a');
   link.download='tie-dye-'+Date.now()+'.png';link.href=URL.createObjectURL(blob);link.click();
   setTimeout(()=>URL.revokeObjectURL(link.href),30000);
 }catch{toast(t('exportFail'))}
 finally{btn.innerHTML=backup;btn.disabled=false;exporting=false}
}
$('#png').onclick=e=>exportPNG(d,e.currentTarget);
window.addEventListener('keydown',e=>{
 if(dialog.open||revealed||!e.ctrlKey&&!e.metaKey)return;
 if(e.key.toLowerCase()==='z'){e.preventDefault();(e.shiftKey?$('#redo'):$('#undo')).click()}
});
window.addEventListener('boopland:languagechange',()=>{refresh();if(dialog.open&&modal)show(...modal)});
window.addEventListener('pagehide',persist);
load(data.id);new ResizeObserver(resize).observe($('#mat'));
})();
