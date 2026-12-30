(()=>{'use strict';
const E=PaperDiorama,I=BooplandI18n,$=id=>document.getElementById(id),t=(k,v)=>I.t('diorama.'+k,v),KEY='boopland-paper-diorama-v1';
let slots=[E.starter(),null,null,null],active=0,storageOK=true,initialNotice='';
if(!window.BooplandProgress||!window.BooplandBook)return;
const book=window.BooplandBook({pages:['slots']});
function readGallery(){
 if(!storageOK)return;
 try{const data=E.decode(book.getItem(KEY));if(data.ok)slots=data.slots;}catch{storageOK=false;}
}
try{const raw=book.getItem(KEY);if(raw){const data=E.decode(raw);slots=data.slots;active=data.active;if(!data.ok)initialNotice='broken';}}catch{storageOK=false;initialNotice='saveOff';}
let editor=new E.Editor(slots[active]||{objects:[]}),tool='select',selected=null,gesture=null,modalType='',toastTimer;
const canvas=$('scene'),view=new DioramaRenderer(canvas);
const toolNames=['select','house','wall','path','pond','tree','flower','bench','lamp','rock','pan'];
const icons={select:'<path d="M7 3v18l5-6 5 7 3-2-5-7 8-1Z" fill="#dce5d8"/>',house:'<path d="m3 12 12-9 13 9-3 1v13H6V13Z" fill="#e2d4bb"/><path d="m2 12 13-10 14 10" fill="#bd9580"/><path d="M13 25v-8h5v8"/>',wall:'<path d="m3 10 23-5v17L3 27Z" fill="#d5d0b9"/><path d="m3 16 23-5M12 8v7m7-3v11m-7-9v11"/>',path:'<path d="M3 27c23 0 1-19 23-23l3 6c-15 3 8 20-22 23Z" fill="#e0cfad"/>',pond:'<path d="M2 18C-1 6 18 3 28 12s-5 14-15 13S1 23 2 18Z" fill="#bdd6cf"/><path d="m8 16 8-1m2 6 5-1"/>',tree:'<path d="M16 18v12"/><path d="M15 2c-9-4-14 10-8 14-4 8 15 10 20 3 7-9-3-17-12-17Z" fill="#b9c79b"/>',flower:'<path d="m8 27 2-16m11 16-1-19M9 21 4 18m17 1 5-4"/><circle cx="10" cy="10" r="5" fill="#cfaaa3"/><circle cx="21" cy="7" r="5" fill="#d6bd80"/>',bench:'<path d="M5 11h23v7H5Zm0 10h23v4H5Z" fill="#c8b08a"/><path d="M8 15v15m16-15v15"/>',lamp:'<path d="M16 29V9m-6 0h12l-2 11h-8Z" fill="#ead6a0"/><path d="m8 9 8-7 8 7Z" fill="#a6a18a"/>',rock:'<path d="m2 24 4-12 14-6 9 9-3 11-16 3Z" fill="#c5c6b7"/><path d="m6 12 11 5 3-11m-3 11 9 9"/>',pan:'<path d="M16 2v28M2 16h28m-18-10 4-4 4 4m-8 20 4 4 4-4M6 12l-4 4 4 4m20-8 4 4-4 4"/>'};
function makeButton(text,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;return b;}
for(const name of toolNames){const b=makeButton('',()=>{cancelGesture();tool=name;refresh();});b.dataset.tool=name;b.innerHTML='<svg viewBox="0 0 32 34" aria-hidden="true" fill="none" stroke="#66705c" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg><span></span>';$('tools').append(b);}
function save(){slots[active]=E.clone(editor.scene);try{book.setItem(KEY,E.encode(slots,active));storageOK=true;}catch{storageOK=false;}refreshStatus();}
function refreshStatus(){$('saveState').textContent=t(storageOK?'saved':'saveOff');$('saveState').title=t(storageOK?'slotHint':'saveOff');}
function notify(key,values){clearTimeout(toastTimer);$('toast').textContent=t(key,values);toastTimer=setTimeout(()=>$('toast').textContent='',4500);}
function current(){return editor.scene.objects.find(o=>o.id===selected);}
function refresh(){document.title=t('title');for(const b of $('tools').children){const key=b.dataset.tool;b.querySelector('span').textContent=t(key);b.setAttribute('aria-label',t(key));b.setAttribute('aria-pressed',String(tool===key));}
 $('undo').disabled=!editor.past.length;$('redo').disabled=!editor.future.length;const o=current();for(const id of ['rotate','remove','edit'])$(id).disabled=!o;
 $('hint').textContent=t(tool==='select'?'hintSelect':tool==='pan'?'hintPan':tool==='path'?'bridgeTip':['house','wall','path','pond'].includes(tool)?'hintDraw':'hintPlace');$('count').textContent=t('objects',{n:editor.scene.objects.length});$('themeLabel').textContent=t('theme'+editor.scene.theme);refreshStatus();draw();}
function draw(){view.render(editor.scene,selected);}
function resize(){const b=canvas.getBoundingClientRect();view.resize(b.width,b.height,Math.min(devicePixelRatio||1,2));draw();}
new ResizeObserver(resize).observe(canvas);
function changed(){if(!current())selected=null;save();refresh();}
function coord(e){const b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top];}
function snap(p){return p.map(n=>Math.round(E.clamp(n,0,18)*20)/20);}
function start(e){if(e.button!==0||gesture||$('modal').open)return;const pos=coord(e),world=view.world(...pos);canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);
 if(tool==='pan'){gesture={id:e.pointerId,mode:'pan',start:pos,pan:{...view.pan}};return;}
 if(tool==='select'){selected=view.hit(...pos,editor.scene);refresh();if(selected)gesture={id:e.pointerId,mode:'move',start:world,before:E.clone(editor.scene),selected};return;}
 if(world.some(n=>n<0||n>18))return;if(editor.scene.objects.length>=E.LIMIT){notify('limit');return;}
 const p=snap(world),o=E.make(tool,...p,{variant:tool==='path'?1:0,w:tool==='house'?2:tool==='pond'?3:tool==='bench'?1.6:1,d:tool==='house'?2:tool==='pond'?2:tool==='bench'?.6:1,h:tool==='wall'?1.8:tool==='tree'?1.8:2,points:[[...p],[p[0]+.4,p[1]+.4]]});o.id=Math.max(0,...editor.scene.objects.map(o=>o.id))+1;const before=E.clone(editor.scene);editor.scene.objects.push(o);selected=o.id;gesture={id:e.pointerId,mode:'build',start:p,before,selected:o.id};refresh();
}
function move(e){if(!gesture||e.pointerId!==gesture.id)return;const pos=coord(e),g=gesture;if(g.mode==='pan'){view.pan.x=E.clamp(g.pan.x+pos[0]-g.start[0],-view.w*.8,view.w*.8);view.pan.y=E.clamp(g.pan.y+pos[1]-g.start[1],-view.h*.8,view.h*.8);draw();return;}
 const p=snap(view.world(...pos)),o=editor.scene.objects.find(o=>o.id===g.selected);if(!o)return;
 if(g.mode==='move'){const origin=g.before.objects.find(o=>o.id===g.selected);let dx=p[0]-g.start[0],dy=p[1]-g.start[1];if(origin.points){const xs=origin.points.map(p=>p[0]),ys=origin.points.map(p=>p[1]);dx=E.clamp(dx,-Math.min(...xs),18-Math.max(...xs));dy=E.clamp(dy,-Math.min(...ys),18-Math.max(...ys));o.points=origin.points.map(p=>[p[0]+dx,p[1]+dy]);}o.x=E.clamp(origin.x+dx,o.w/2,18-o.w/2);o.y=E.clamp(origin.y+dy,o.d/2,18-o.d/2);}
 else if(['house','pond'].includes(o.type)){if(Math.hypot(p[0]-g.start[0],p[1]-g.start[1])>.4){o.w=E.clamp(Math.abs(p[0]-g.start[0]),.6,8);o.d=E.clamp(Math.abs(p[1]-g.start[1]),.6,8);o.x=E.clamp((p[0]+g.start[0])/2,o.w/2,18-o.w/2);o.y=E.clamp((p[1]+g.start[1])/2,o.d/2,18-o.d/2);}}
 else if(o.points){if(o.type==='wall')o.points=[g.start,p];else{const last=g.drawn?o.points.at(-1):g.start;if(Math.hypot(p[0]-last[0],p[1]-last[1])>.25&&o.points.length<150){if(!g.drawn){o.points=[g.start];g.drawn=true;}o.points.push(p);}}o.x=(g.start[0]+p[0])/2;o.y=(g.start[1]+p[1])/2;}
 else{o.x=E.clamp(p[0],o.w/2,18-o.w/2);o.y=E.clamp(p[1],o.d/2,18-o.d/2);}draw();
}
function end(e){if(!gesture||e.pointerId!==gesture.id)return;if(gesture.mode==='build'&&tool==='path')move(e);const g=gesture;gesture=null;if(g.before){editor.commit(g.before);changed();}try{canvas.releasePointerCapture(e.pointerId);}catch{}}
function cancelGesture(){if(!gesture)return;const g=gesture;gesture=null;if(g.before)editor.scene=g.before;if(g.pan)view.pan=g.pan;try{canvas.releasePointerCapture(g.id);}catch{}if(!current())selected=null;refresh();}
canvas.addEventListener('pointerdown',start);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',cancelGesture);canvas.addEventListener('lostpointercapture',cancelGesture);
window.addEventListener('blur',cancelGesture);document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelGesture();});
function zoom(delta){view.zoom=E.clamp(view.zoom+delta,.65,2.6);draw();}$('minus').onclick=()=>zoom(-.2);$('plus').onclick=()=>zoom(.2);$('fit').onclick=()=>{view.zoom=1;view.pan={x:0,y:0};draw();};canvas.addEventListener('wheel',e=>{e.preventDefault();zoom(e.deltaY>0?-.1:.1);},{passive:false});
$('undo').onclick=()=>{cancelGesture();if(editor.undo())changed();};$('redo').onclick=()=>{cancelGesture();if(editor.redo())changed();};$('rotate').onclick=()=>{if(current()){editor.rotate(selected);changed();}};$('remove').onclick=()=>{if(current()){editor.remove(selected);selected=null;changed();}};
document.addEventListener('keydown',e=>{if($('modal').open||e.altKey||((e.ctrlKey||e.metaKey)&&!['z','y'].includes(e.key.toLowerCase()))||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if(e.key==='Escape'){cancelGesture();return;}if(e.ctrlKey||e.metaKey){e.preventDefault();$(e.shiftKey||e.key.toLowerCase()==='y'?'redo':'undo').click();return;}if(!current())return;if(e.key.toLowerCase()==='r')$('rotate').click();if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();$('remove').click();}const dirs={ArrowLeft:[-.25,0],ArrowRight:[.25,0],ArrowUp:[0,-.25],ArrowDown:[0,.25]};if(dirs[e.key]){e.preventDefault();editor.move(selected,...dirs[e.key]);changed();}});
function dialog(type,title){cancelGesture();modalType=type;$('modalTitle').textContent=t(title);$('modalBody').replaceChildren();if(!$('modal').open)$('modal').showModal();if(type==='help')$('modal').scrollTop=0;return $('modalBody');}
function close(){saveTitle();$('modal').close();modalType='';}$('close').onclick=close;$('modal').addEventListener('cancel',()=>{saveTitle();modalType='';});
function paragraph(body,text){const p=document.createElement('p');p.textContent=text;body.append(p);return p;}
function field(body,key,control){const l=document.createElement('label');l.className='field';const s=document.createElement('span');s.textContent=t(key);l.append(s,control);body.append(l);return control;}
function shape(){const o=current();if(!o){notify('emptySelect');return;}const body=dialog('shape','shape');paragraph(body,t('chosen',{name:t(o.type)}));paragraph(body,t('autoDetail'));
 const select=(key,prop,names)=>{const s=document.createElement('select');names.forEach((name,i)=>{const a=document.createElement('option');a.value=i;a.textContent=t(name);s.append(a);});s.value=o[prop];field(body,key,s);s.onchange=()=>{editor.update(selected,{[prop]:+s.value});changed();};};
 const range=(key,prop,min,max,step,value)=>{const s=document.createElement('input');s.type='range';s.min=min;s.max=max;s.step=step;s.value=value??o[prop];field(body,key,s);s.onchange=()=>{if(prop==='size'){const obj=current(),ratio=obj.d/obj.w;editor.update(selected,{w:+s.value,d:E.clamp(+s.value*ratio,.5,8)});}else editor.update(selected,{[prop]:+s.value});changed();};};
 if(o.type==='house'){select('roof','roof',['gable','pyramid','flat']);select('material','variant',['chalk','clay','sage']);range('height','h',.5,4,.1);range('pitch','pitch',.25,2.5,.05);}
 else if(o.type==='path'){select('bridge','variant',['noBridge','arch','stoneBridge']);paragraph(body,t('bridgeTip'));}
 else if(o.type==='wall'){select('material','variant',['stone','wood','hedge']);range('height','h',.5,4,.1);}
 else if(o.type==='tree'){select('variant','variant',['round','pine','blossom']);range('objectHeight','h',.5,3,.1);}
 else if(o.type==='flower')select('variant','variant',['rose','gold','lavender']);
 else if(o.type==='rock')select('variant','variant',['chalk','clay','sage']);
 else if(o.type==='lamp')range('objectHeight','h',.5,4,.1);
 if(!o.points)range('size','size',o.type==='house'?.6:.5,o.type==='tree'?2:o.type==='house'?8:5,.1,o.w);
 const actions=document.createElement('div');actions.className='dialog-actions';actions.append(makeButton(t('rotate'),()=>{editor.rotate(selected);changed();}),makeButton(t('close'),close));body.append(actions);
}
$('edit').onclick=shape;
function help(){const body=dialog('help','help'),list=document.createElement('ol');list.className='help-list';for(let i=1;i<=6;i++){const li=document.createElement('li');li.textContent=t('help'+i);list.append(li);}body.append(list);paragraph(body,t('bridgeTip'));body.append(makeButton(t('close'),close));}$('help').onclick=help;
function ideas(){const body=dialog('ideas','ideas');paragraph(body,t('free'));const cards=document.createElement('div');cards.className='cards';for(let i=0;i<6;i++){const card=document.createElement('article');card.className='card';const h=document.createElement('h3');h.textContent=t('theme'+i);card.append(h);paragraph(card,t('desc'+i));card.append(makeButton(t('use'),()=>{editor.transaction(s=>s.theme=i);changed();close();notify('inspiration',{name:t('theme'+i)});}));cards.append(card);}body.append(cards);}$('ideas').onclick=ideas;
function saveTitle(){
 const field=$('modalBody').querySelector('input[data-title]');
 if(!field||Number(field.dataset.title)!==active||modalType!=='gallery')return;
 const name=field.value.trim();
 if(editor.scene.name!==name&&editor.transaction(s=>{s.name=name;}))changed();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveTitle();});
window.addEventListener('pagehide',saveTitle);
function gallery(){saveTitle();readGallery();const body=dialog('gallery','gallery');paragraph(body,t('galleryHelp'));const input=document.createElement('input');input.maxLength=40;input.value=editor.scene.name;input.placeholder=t('work',{n:active+1});field(body,'name',input);input.dataset.title=String(active);input.onchange=saveTitle;const cards=document.createElement('div');cards.className='cards';slots.forEach((s,i)=>{const card=document.createElement('article');card.className='card';const h=document.createElement('h3');h.textContent=s?.name||t('work',{n:i+1});card.append(h);paragraph(card,s?t('objects',{n:s.objects.length}):t('empty'));if(i===active){input.oninput=()=>{h.textContent=input.value.trim()||t('work',{n:i+1});};const tag=document.createElement('span');tag.className='tag';tag.textContent=t('slotHint');card.append(tag);}const b=makeButton(t(s?'open':'new'),()=>{saveTitle();readGallery();active=i;editor=new E.Editor(slots[i]||{objects:[]});selected=null;save();view.zoom=1;view.pan={x:0,y:0};close();refresh();notify('restored');});b.dataset.slot=i;card.append(b);cards.append(card);});body.append(cards);const actions=document.createElement('div');actions.className='dialog-actions';const reset=makeButton(t('reset'),()=>{const b=dialog('reset','reset');paragraph(b,t('resetHelp'));const row=document.createElement('div');row.className='dialog-actions';row.append(makeButton(t('cancel'),gallery),makeButton(t('confirm'),()=>{editor.transaction(s=>s.objects=[]);selected=null;changed();close();notify('resetDone');}));b.append(row);});reset.id='clearScene';actions.append(reset);body.append(actions);}$('gallery').onclick=gallery;
function exportCard(){const c=document.createElement('canvas'),r=new DioramaRenderer(c);r.resize(1600,1000,1);r.render(editor.scene,null,true);const body=dialog('export','export');paragraph(body,t('exportHelp'));const img=document.createElement('img');img.className='postcard';img.alt=editor.scene.name||t('title');img.src=c.toDataURL('image/png');body.append(img);const link=document.createElement('a');link.className='download';link.href=img.src;link.download='paper-diorama-'+(active+1)+'.png';link.textContent=t('download');body.append(link);link.onclick=()=>notify('exportHelp');}$('export').onclick=exportCard;
window.addEventListener('boopland:languagechange',()=>{refresh();if(modalType==='shape')shape();else if(modalType==='help')help();else if(modalType==='ideas')ideas();else if(modalType==='gallery')gallery();else if(modalType==='export')exportCard();else if(modalType==='reset')gallery();});
refresh();resize();if(initialNotice)notify(initialNotice);
// Read-only hooks keep browser evidence tied to the actual scene and projection.
window.DioramaApp=Object.freeze({snapshot:()=>E.clone(editor.scene),camera:()=>({zoom:view.zoom,pan:{...view.pan}}),project:(x,y,z=0)=>view.project(x,y,z),history:()=>({undo:editor.past.length,redo:editor.future.length}),get active(){return active;},get selected(){return selected;}});
})();
