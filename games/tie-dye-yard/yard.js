(() => {
'use strict';
// The shared loader offers a retry if a required script failed to download.
if(typeof Cloth==='undefined'||typeof Dye==='undefined')return;
const D=Dye,$=selector=>document.querySelector(selector), t=(name,values)=>BooplandI18n.t(name,values);
const paint=$('#paint'), marks=$('#marks'), dialog=$('dialog'), article=$('article');
const icons={
 replay:'M5 9a9 9 0 1 1-.2 8M5 3v6h6M11 9l6 4-6 4Z',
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
const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
  merge(next, other, before) {
    if (next.id.startsWith('d') && next.id !== 'd'+today() && other.id === 'd'+today()) next.id = other.id;
    for (const [k,v] of Object.entries(other.best || {})) {
      if (known(k) && Number.isInteger(v) && v >= 0 && v <= 100)
        next.best[k] = Math.max(next.best[k] || 0, v);
    }
    for (const [k,v] of Object.entries(other.drafts || {})) {
      if (known(k) && good(v?.d) && same(next.drafts[k], before.drafts?.[k])) next.drafts[k] = v;
    }
    // Reapply only local additions and removals, preserving edits from other tabs.
    const key = v => JSON.stringify(v);
    const saved = Array.isArray(other.gallery) ? other.gallery.filter(good) : [];
    const original = new Set((Array.isArray(before.gallery) ? before.gallery : []).map(key));
    const current = new Set(next.gallery.map(key));
    const added = next.gallery.filter(v => !original.has(key(v)));
    const kept = saved.filter(v => original.has(key(v)) ? current.has(key(v)) : !current.has(key(v)));
    next.gallery = added.concat(kept).slice(0, 60);
  }
});
let data={id:'0',order:0,drafts:{},best:{},gallery:[]};
function good(d){return D.valid(d)&&[...d.ties,...d.drops].every(p=>D.inside(d.fold,p.x,p.y))}
const known=k=>k==='free'||/^([0-9]|[12][0-9]|3[0-5]|d[1-9]\d{0,6})$/.test(k);
try{
 const raw=JSON.parse(tabSave.getItem(key));
 if(raw&&typeof raw==='object'){
   if(typeof raw.id==='string'&&known(raw.id))data.id=raw.id;
   if(Number.isInteger(raw.order)&&raw.order>=0&&raw.order<36)data.order=raw.order;
   if(Array.isArray(raw.gallery))data.gallery=raw.gallery.filter(good).slice(0,60);
   for(const [k,v] of Object.entries(raw.best||{}))if(known(k)&&Number.isInteger(v)&&v>=0&&v<=100)data.best[k]=v;
   for(const [k,v] of Object.entries(raw.drafts||{}))if(known(k)&&good(v?.d))data.drafts[k]=v;
 }
}catch{}
let d,goal,score,tool='tie',color=1,scale={tie:1,drop:0},snap,hints,step,revealed;
let undo=[],redo=[],point=null,drag=null,notice,noticeText,modal=null,exporting=false;
let brushStart=null;
const brush=()=>!goal&&!revealed&&tool==='drop';
const isDaily=()=>data.id.startsWith('d');
function toast(message){
 noticeText=typeof message==='string'?()=>t(message):()=>instruction(message);
 const out=$('output');out.hidden=false;out.textContent=noticeText();
 clearTimeout(notice);notice=setTimeout(()=>{out.hidden=true;noticeText=null},2100);
}
function persist(){
 data.drafts[data.id]={d,snap,hints,revealed,tool,color,scale};
 const dates=Object.keys(data.drafts).filter(k=>k.startsWith('d')&&k!==data.id).sort((a,b)=>+b.slice(1)-a.slice(1));
 for(const k of dates.slice(14))delete data.drafts[k];
 try{tabSave.setItem(key,JSON.stringify(data))}catch{toast('fault')}
}
function load(id){
 dialog.close();modal=null;
 if(id!==data.id&&id==='d'+today()){
   try{
     const latest=JSON.parse(tabSave.getItem(key));
     const draft=latest?.drafts?.[id],best=latest?.best?.[id];
     if(draft&&good(draft.d))data.drafts[id]=draft;
     if(Number.isInteger(best)&&best>=0&&best<=100)data.best[id]=Math.max(best,data.best[id]||0);
   }catch{}
 }
 data.id=id;
 if(id==='free')goal=null;
 else if(isDaily()){const day=+id.slice(1);goal=D.recipe(6+day%30,day)}
 else{data.order=+id;goal=D.recipe(+id)}
 const draft=data.drafts[id];
 d=draft?.d||D.blank();hints=!!(draft?.hints??['0','1','2'].includes(id));snap=!!(draft?.snap??goal);
 tool=['tie','dip','drop','fold','erase'].includes(draft?.tool)?draft.tool:goal&&goal.fold!==d.fold?'fold':'tie';
 color=Number.isInteger(draft?.color)&&D.palette[draft.color]?draft.color:1;
 scale={tie:1,drop:0};
 for(const k of shapes)if(Number.isInteger(draft?.scale?.[k])&&D.radii[k][draft.scale[k]])scale[k]=draft.scale[k];
 revealed=!!draft?.revealed;score=goal&&revealed?D.grade(d,goal):null;
 drag=point=null;undo=[];redo=[];
 if(goal)draw($('#goal'),goal,176);
 refresh();
}
function commit(next,action=''){
 if(same(d,next)){
   if(action==='fold')playFold();
   return;
 }
 const before=d;
 undo.push(d);if(undo.length>80)undo.shift();
 redo=[];d=next;refresh();
 if(action==='fold')playFold(d.fold===6?{obj:before,opening:true}:{});
 if(action==='dip'&&!reduced.matches)$('#cloth').animate([{opacity:.4,transform:'translateY(3px)'},{opacity:1}],270);
}
function historyStep(from,to){
 if(!from.length)return;
 to.push(d);d=from.pop();refresh();
}
function draw(c,obj,n,folded=false){
 c.width=c.height=n;
 c.getContext('2d').putImageData(new ImageData(D.render(obj,n,folded),n,n),0,0);
}
// Before a dip, give dry knots a temporary bath in the preview only.
const isTrial=obj=>obj.base<0&&obj.ties.length>0&&!obj.drops.length;
const unfolded=obj=>isTrial(obj)?{...obj,base:goal?.base??0}:obj;
function drawLive(obj){
 draw($('#live'),unfolded(obj),128);
 $('#mine span').textContent=t(isTrial(obj)?'trial':'live');
}
let previewFrame=0;
function dragPreview(){
 if(previewFrame||!shapes.includes(tool))return;
 previewFrame=requestAnimationFrame(()=>{
   previewFrame=0;
   if(drag&&point)drawLive(putMark(point,drag.hit,drag.moved,drag.start)??d);
 });
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),progress=$('#progress');
const previewing=()=>!revealed&&tool==='fold'&&d.fold!==6;
let frame=0,preview=null,scrub=null,textureFor=null,textures={};
function texture(obj,open){
 if(textureFor!==obj){textures={};textureFor=obj}
 if(!textures[open]){
   const img=document.createElement('canvas');
   draw(img,obj,open?560:400,!open);
   textures[open]=img;
 }
 return textures[open];
}
function showFold(obj,t,guide){
 preview={obj,t,guide};
 progress.value=Math.round(100*t);
 Cloth.draw(paint,texture(obj,obj.fold===4||obj.fold===5),obj,t,guide);
 $('#finger').setAttribute('hidden','');
 marks.getContext('2d').clearRect(0,0,marks.width,marks.height);
}
function stopFold(){
 cancelAnimationFrame(frame);frame=0;preview=scrub=null;
}
function playFold({obj=d,opening=false,manual=false,startAt=1}={}){
 stopFold();
 if(obj.fold===6||reduced.matches&&!manual||!startAt){render();return}
 const start=performance.now(),duration=opening?840*startAt:1450;
 function tick(now){
   const p=Math.max(0,(now-start)/duration);
   if(p>=1){frame=0;preview=null;render();return}
   showFold(obj,opening?startAt*(1-p):Math.max(0,(p-.12)/.88),!opening);
   frame=requestAnimationFrame(tick);
 }
 tick(start);
}
function seek(t){
 cancelAnimationFrame(frame);frame=0;
 showFold(d,Math.max(0,Math.min(1,t)),true);
}
progress.oninput=()=>seek(progress.valueAsNumber/100);
$('#replay').onclick=()=>playFold({manual:true});
function resize(){
 const box=$('#mat').getBoundingClientRect();
 const n=Math.max(1,Math.floor(Math.min(box.width,box.height)*.95));
 $('#cloth').style.width=$('#cloth').style.height=n+'px';
 const pixels=Math.round(n*Math.min(2,devicePixelRatio));
 if(marks.width!==pixels)marks.width=marks.height=pixels;
 render();
}
function render(){
 const full=revealed||tool==='fold';
 const [x,y,w,h]=full?[0,0,1,1]:Cloth.faces[d.fold];
 Object.assign(marks.style,{left:x*100+'%',top:y*100+'%',width:w*100+'%',height:h*100+'%'});
 if(preview){showFold(preview.obj,preview.t,preview.guide);return}
 if(revealed)Cloth.draw(paint,texture(d,true),{...d,fold:6},0);
 else if(previewing()){showFold(d,1,false);return}
 else Cloth.draw(paint,texture(d,false),d,1,false,true);
 overlay();
}
function overlay(){
 const ctx=marks.getContext('2d'),n=marks.width;
 const finger=$('#finger');
 finger.setAttribute('hidden','');
 ctx.clearRect(0,0,n,n);
 if(revealed||preview||tool==='fold')return;
 ctx.save();ctx.scale(n,n);
 ctx.lineCap=ctx.lineJoin='round';
 // Keep text, pin heads and the bow round on a tall pleated strip.
 const aspect=Cloth.faces[d.fold][3]/Cloth.faces[d.fold][2];
 function stroke(color,width,dash=[]){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.stroke()}
 function circle(p,r){ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2)}
 ctx.clip(Cloth.mask(d.fold));
 if(snap&&!step)for(const x of [.2,.5,.8])for(const y of [.2,.5,.8]){
   if(!D.inside(d.fold,x,y))continue;
   ctx.save();ctx.translate(x,y);ctx.scale(aspect,1);
   ctx.beginPath();ctx.moveTo(-.016,0);ctx.lineTo(.016,0);ctx.moveTo(0,-.016);ctx.lineTo(0,.016);
   stroke('#fff6daac',.012);stroke('#6c5c4aaf',.005);ctx.restore();
 }
 for(const p of d.ties){
   ctx.beginPath();
   for(let i=0;i<=120;i++){
     const a=i*Math.PI/60,r=p.r*(.94+.023*Math.sin(a*7)+.017*Math.cos(a*13));
     ctx.lineTo(p.x+r*Math.cos(a),p.y+r*Math.sin(a));
   }
   ctx.closePath();stroke('#54483066',.023);stroke('#855c36',.016);stroke('#e7b678',.01);stroke('#ffebbe',.009,[.002,.014]);
 }
 ctx.restore();
 ctx.save();ctx.scale(n,n);ctx.lineJoin=ctx.lineCap='round';
 for(const p of d.ties){
   ctx.save();ctx.translate(p.x,p.y);ctx.scale(aspect,1);ctx.rotate(-.32+p.x*.55);
   ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-.08,-.08,-.09,.03,0,0);ctx.bezierCurveTo(.1,-.07,.08,.03,0,0);
   ctx.moveTo(-.04,.056);ctx.quadraticCurveTo(.007,.024,0,0);ctx.lineTo(.045,.039);
   stroke('#795233',.017);stroke('#f3c482',.009);stroke('#ffedbb',.005,[.004,.009]);
   circle({x:0,y:0},.014);ctx.fillStyle='#c9874a';ctx.fill();stroke('#694f34',.004);ctx.restore();
 }
 for(const p of d.drops){
   ctx.save();ctx.translate(p.x,p.y);ctx.scale(aspect,1);
   circle({x:0,y:0},.035);ctx.fillStyle=D.palette[p.c];ctx.fill();stroke('#fffae9',.006);
   ctx.font='bold .045px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
   ctx.fillStyle='#fff';ctx.fillText(p.c+1,0,.002);ctx.restore();
 }
 function guideRing(p,r){
   circle(p,r);stroke('#fffced',.016);stroke('#be512b',.01,[.02,.017]);
 }
 if(step?.p){
   const p=step.p,[x,y,w,h]=Cloth.faces[d.fold];
   const flipX=p.x>.65?-1:1,flipY=p.y>.65?-1:1;
   ctx.save();ctx.translate(p.x,p.y);ctx.scale(aspect,1);
   circle({x:0,y:0},.088);ctx.fillStyle='#f3a34338';ctx.fill();
   guideRing({x:0,y:0},.088);ctx.restore();
   if(!drag){
     finger.removeAttribute('hidden');
     finger.style.left=(x+w*p.x+flipX*h*.054)*100+'%';
     finger.style.top=(y+h*(p.y+flipY*.054))*100+'%';
     finger.style.transform='scale('+flipX+','+flipY+')';
   }
 }
 if(point&&(!step||drag)){
   const from=brush()&&(brushStart||(drag?.moved&&!drag.hit&&drag.start));
   if(from){
     const origin=D.place(d.fold,from.x,from.y,snap);
     ctx.beginPath();ctx.moveTo(origin.x,origin.y);ctx.lineTo(point.x,point.y);
     stroke('#fff9da',.025);stroke(D.palette[color],.014,[.03,.018]);
     guideRing(origin,.042);
   }
   if(shapes.includes(tool))guideRing(point,D.radii[tool][scale[tool]]*(from ? .3 : 1));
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
function lesson(){
 const bar=$('#steps');bar.replaceChildren();
 if(!step)return;
 const s=step.tool;
 const active=s==='erase'?(step.k==='ties'?'tie':'drop'):s;
 const stages=[...(goal.fold!==0||s==='fold'?['fold']:[]),'tie','dip',...(goal.drops.length||active==='drop'?['drop']:[]),'ready'];
 const index=stages.indexOf(active);
 for(const [i,k] of stages.entries()){
   const item=el(bar,'span',i<index?'passed':k===active?'current':'');
   if(k===active)item.setAttribute('aria-current','step');
   el(item,'b').textContent=item.className==='passed'?'✓':i+1;
   el(item,'span').textContent=t(k==='ready'?'unfold':k);
 }
 let title,why;
 if(s==='tie'){
   title=t('tieHere');why=t(data.id==='0'?'firstWhy':'resist');
 }else if(s==='dip'){
   title=t('dipHere',{n:step.id+1,c:t('c'+step.id)});why=t(isTrial(d)?'trialWhy':'tintWhy');
   if(d.base!==-1)why=t('changeBath');
 }else if(s==='fold'){
   title=t('foldHere',{n:step.id+1,name:t('f'+step.id)});why=t('useFold');
 }else if(s==='drop'){
   title=t('dropHere',{c:t('c'+step.p.c)});why=t('dropWhy');
 }else if(s==='erase'){
   title=t('eraseHere',{item:t(step.k==='ties'?'tie':'drop')});why=t('useErase');
 }else{
   title=t('openNow');why=t(data.id==='0'?'firstDone':'unfoldWhy');
 }
 if(shapes.includes(s)){
   const list=s==='tie'?'ties':'drops',total=goal[list].length;
   if(total>1)title+=' · '+(goal[list].indexOf(step.p)+1)+'/'+total;
 }
 $('#coach strong').textContent=title;
 $('#coach span').textContent=why;
}
function instruction(s){
 if(s){
   if(s.tool==='ready')return t('ready');
   if(s.tool==='dip')return t('color',{n:s.id+1});
   if(s.tool==='fold')return t('choose',{n:s.id+1});
   return t(s.tool)+' · '+t('at');
 }
 if(brush())return t('trail');
 return previewing()?t('scrub'):t('use'+tool[0].toUpperCase()+tool.slice(1));
}
function status(){
 $('#orders').textContent=t('order',{n:data.order+1})+' ▾';
 press($('#orders'),!!goal&&!isDaily());press($('#daily'),isDaily());press($('#free'),!goal);
 $('#sample').hidden=$('#hint').hidden=!goal;$('#mine').hidden=revealed;press($('#hint'),hints);
 $('#hint span').textContent=t(step?'solo':'teach');
 $('#need').textContent=goal?(data.id==='0'?t('first'):t('f'+goal.fold)+' · '+t('tie')+' ×'+goal.ties.length+(goal.drops.length?' · '+t('drop')+' ×'+goal.drops.length:'')):t('free')+' · '+t('f'+d.fold);
 let text=step?t(data.id==='0'?'f0':'dip')+' · '+t('bath',{n:goal.base+1,c:t('c'+goal.base)}):instruction(null);
 if(revealed){
   text=t('book')+' · PNG';
   if(goal){
     const change=D.guide(d,goal);
     text=score.value===100?t('complete'):change.p?t('edit')+' · '+t(change.tool):instruction(change);
   }
 }
 $('#status').textContent=text;
 $('#open').disabled=d.base<0&&!d.drops.length;
 $('#open').hidden=!!step&&step.tool!=='ready';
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
 if(k==='fold')playFold();
}
function focusChoice(b,label){
 b.title=label;b.setAttribute('aria-label',label);
}
function controls(){
 const tools=$('#tools'),choices=$('#choices'),last=document.activeElement;
 const focusId=last.closest('#tools,#choices')?.id;
 const index=focusId&&Array.from($('#'+focusId).querySelectorAll('button')).indexOf(last);
 tools.replaceChildren();choices.replaceChildren();
 lesson();
 if(!step)for(const k of ['fold','tie','dip','drop']){
   const b=add(tools,t(k),()=>select(k),tool===k);b.dataset.tool=k;b.prepend(icon(k));
 }
 if(step&&!['fold','dip'].includes(step.tool)){
   if(focusId)(step.tool==='ready'?$('#open'):marks).focus({preventScroll:true});
   return;
 }
 if(tool==='fold'){
   let row;
   for(let i=0;i<=6;i++){
     if(i===0||i===4)row=el(choices,'div','row fold');
     const b=add(row,'',()=>commit(D.refold(d,i),'fold'),i===d.fold);
     el(b,'span').textContent=t('f'+i);
     el(b,'small').textContent=i+1;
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
function refresh(){
 brushStart=null;
 stopFold();useHint();$('main').classList.toggle('done',revealed);
 $('main').classList.toggle('guided',!!step);
 if(!revealed)drawLive(d);
 $('#stage').classList.toggle('folding',previewing());
 marks.setAttribute('aria-label',t(step?.tool==='ready'?'open':previewing()?'scrub':'field'));
 marks.tabIndex=revealed?-1:0;
 status();if(!revealed)controls();
 resize();
 persist();
}
function edit(){
 revealed=false;score=null;point=null;refresh();
}
function reveal(){
 if(revealed||d.base<0&&!d.drops.length)return;
 const startAt=previewing()?preview?.t??1:1;
 point=null;revealed=true;
 if(goal){
   score=D.grade(d,goal);
   data.best[data.id]=Math.max(score.value,data.best[data.id]||0);
 }
 refresh();playFold({opening:true,startAt});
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
function putMark(p,hit,moved,from){
 if(brush()&&from&&moved&&!hit)return D.trail(d,from,p,D.radii.drop[scale.drop],color,snap);
 const k=tool==='tie'?'ties':'drops';
 const obj=hit&&moved?{...d[k][hit.i],x:p.x,y:p.y}:{x:p.x,y:p.y,r:D.radii[tool][scale[tool]]};
 if(k==='drops'&&obj.c===undefined)obj.c=color;
 const list=d[k].filter((q,i)=>i!==hit?.i&&!D.equal(p,q));
 if(list.length<20)return {...d,[k]:[...list,obj]};
}
function apply(p,hit,moved=false,from){
 if(revealed)return;
 if(tool==='erase'){
   if(hit)commit({...d,[hit.k]:d[hit.k].filter((q,i)=>i!==hit.i)});
   return;
 }
 if(!shapes.includes(tool)){toast(step);return}
 const next=putMark(p,hit,moved,from);
 if(next)commit(next);else{drawLive(d);toast('cap')}
}
$('#finger').onclick=()=>{
 if(step?.p&&!drag)apply(step.p,target(step.p));
};
marks.onpointerdown=e=>{
 if(revealed||drag||scrub||e.button!==0)return;
 if(step?.tool==='ready'){reveal();return}
 if(previewing()){
   cancelAnimationFrame(frame);frame=0;
   scrub={id:e.pointerId,x:e.clientX,t:preview?.t??1,moved:false};
   marks.setPointerCapture(e.pointerId);return;
 }
 if(frame){stopFold();render()}
 if(!shapes.includes(tool)&&tool!=='erase'){toast(step);return}
 const pos=xy(e);
 // Allow a tap anywhere inside the guide ring, including along a diagonal edge.
 const onRing=step?.p&&Math.hypot((pos.x-step.p.x)*marks.clientWidth/marks.clientHeight,pos.y-step.p.y)<.105;
 const hit=target(onRing?step.p:pos);
 if(!onRing&&!hit&&!D.inside(d.fold,pos.x,pos.y)&&Math.hypot(pos.x-D.place(d.fold,pos.x,pos.y,false).x,pos.y-D.place(d.fold,pos.x,pos.y,false).y)>.055)return;
 brushStart=null;
 drag={id:e.pointerId,hit,start:pos,moved:false};
 marks.setPointerCapture(e.pointerId);point=hit?d[hit.k][hit.i]:onRing?step.p:D.place(d.fold,pos.x,pos.y,snap);overlay();dragPreview();
};
marks.onpointermove=e=>{
 if(scrub?.id===e.pointerId){
   const dx=e.clientX-scrub.x;
   if(Math.abs(dx)>4)scrub.moved=true;
   if(scrub.moved)seek(scrub.t+dx/(marks.clientWidth*.66));
   return;
 }
 if(revealed||brushStart||drag&&drag.id!==e.pointerId)return;
 if(!drag&&(step||e.pointerType!=='mouse'||!shapes.includes(tool)&&tool!=='erase'))return;
 const pos=xy(e);
 if(drag){
   if(Math.hypot((pos.x-drag.start.x)*marks.clientWidth,(pos.y-drag.start.y)*marks.clientHeight)>5)drag.moved=true;
   if(!drag.moved)return;
 }
 point=D.place(d.fold,pos.x,pos.y,snap);overlay();if(drag)dragPreview();
};
marks.onpointerup=e=>{
 if(scrub?.id===e.pointerId){
   const moved=scrub.moved;scrub=null;
   if(!moved)$('#replay').click();
   return;
 }
 if(drag?.id!==e.pointerId)return;
 const p=point,{hit,moved,start}=drag;
 drag=null;point=null;
 if(p)apply({x:p.x,y:p.y},hit,moved,start);overlay();
};
marks.onpointerleave=()=>{if(!drag&&!brushStart){point=null;overlay()}};
marks.onblur=()=>{if(brushStart){brushStart=null;drawLive(d)}marks.onpointerleave()};
marks.onlostpointercapture=marks.onpointercancel=e=>{
 if(scrub?.id===e.pointerId)scrub=null;
 if(drag?.id===e.pointerId){point=drag=null;overlay();drawLive(d)}
};
marks.onkeydown=e=>{
 if(revealed||drag||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='Escape'&&brushStart){brushStart=null;overlay();drawLive(d);return}
 if(step?.tool==='ready'){
   if(e.key==='Enter'||e.key===' '){e.preventDefault();reveal()}
   return;
 }
 if(previewing()){
   if(e.key==='Enter'||e.key===' '){e.preventDefault();$('#replay').click()}
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();seek((preview?.t??1)+(e.key==='ArrowLeft'?-.05:.05))}
   return;
 }
 const p=point||{x:.5,y:.5};
 const delta=snap?.3:.025;
 if(e.key.startsWith('Arrow')){
   e.preventDefault();
   if(brush()&&e.shiftKey&&!brushStart)brushStart=p;
   point=D.place(d.fold,p.x+delta*((e.key==='ArrowRight')-(e.key==='ArrowLeft')),p.y+delta*((e.key==='ArrowDown')-(e.key==='ArrowUp')),snap);overlay();
   if(brushStart)drawLive(putMark(point,null,true,brushStart)??d);
 }else if(e.key==='Enter'||e.key===' '){
   e.preventDefault();const q=point||step?.p||p;
   const from=brushStart;brushStart=null;
   apply({x:q.x,y:q.y},from?null:target(q),!!from,from);
 }
};
$('#undo').onclick=()=>historyStep(undo,redo);
$('#redo').onclick=()=>historyStep(redo,undo);
$('#clear').onclick=()=>commit(D.blank());
$('#grid').onclick=()=>{hints=false;snap=!snap;toast(snap?'snap':'loose');refresh()};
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
 else if(data.gallery.length===60){toast('full');return}
 else data.gallery.unshift(d);
 persist();status();
};
function starCount(n){return n>=94?3:n>=84?2:n>=72?1:0}
function show(kind,index=0){
 modal=[kind,index];article.replaceChildren();
 $('#heading').textContent=t(kind==='item'?'book':kind==='sample'?(goal?'compare':'live'):kind);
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
   el(article,'p').textContent=t('free')+' · '+t('drop')+' · '+t('trail')+'  Shift + ← ↑ → ↓ · Enter / Esc';
 }else if(kind==='sample'){
   const pair=el(article,'div','compare');
   function swatch(obj,label){
     const item=el(pair,'div');
     draw(el(item,'canvas'),obj,420);
     el(item,'strong').textContent=t(label);
   }
   if(goal)swatch(goal,'target');
   swatch(unfolded(d),isTrial(d)?'trial':'live');
   if(goal)el(article,'p').textContent=$('#need').textContent+' · '+t('bath',{n:goal.base+1,c:t('c'+goal.base)});
   if(isTrial(d))el(article,'p').textContent=t('trialWhy');
   if(goal&&!revealed&&!step)add(article,t('teach'),()=>{dialog.close();hints=true;refresh()}).className='primary';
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
$('#mine').onclick=()=>show('sample');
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
 }catch{toast('exportFail')}
 finally{btn.innerHTML=backup;btn.disabled=false;exporting=false}
}
$('#png').onclick=e=>exportPNG(d,e.currentTarget);
window.addEventListener('keydown',e=>{
 if(dialog.open||revealed||!e.ctrlKey&&!e.metaKey)return;
 if(['z','y'].includes(e.key.toLowerCase())){e.preventDefault();(e.shiftKey||e.key.toLowerCase()==='y'?$('#redo'):$('#undo')).click()}
});
window.addEventListener('boopland:languagechange',()=>{
 refresh();
 if(noticeText)$('output').textContent=noticeText();
 if(dialog.open&&modal)show(...modal);
});
window.addEventListener('pagehide',persist);
load(window.BooplandFeed ? String(window.BooplandFeed.pick(36)) : data.id);new ResizeObserver(resize).observe($('#mat'));
})();
