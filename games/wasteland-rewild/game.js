(()=>{'use strict';
const E=Rewild,$=id=>document.getElementById(id),t=(key,values)=>BooplandI18n.t('rewild.'+key,values),saveKey='wasteland-rewild-v1';
let state=E.create(),history=[],completed=[],tool='purify',selected=-1,paused=false,notice='select',storageOK=true,modalKind='',first=true;
try{const raw=localStorage.getItem(saveKey);if(raw){const data=JSON.parse(raw);if(data.version===1&&E.valid(data.state)&&Array.isArray(data.completed)&&data.completed.every(n=>Number.isInteger(n)&&n>=0&&n<8)){state=data.state;completed=[...new Set(data.completed)];history=Array.isArray(data.history)?data.history.filter(s=>E.valid(s)&&s.level===state.level).slice(-120):[];first=false;notice='restored';}}}catch(e){try{localStorage.getItem(saveKey);}catch{storageOK=false;}}
const toolsList=['purify','pump','grass','forest','wet','flower','recycle','leave'];
const fills={water:'#bed3d5',rock:'#d1cec4',soil:'#e8c599',clean:'#eae7c2',grass:'#ccdbb1',forest:'#a8bf9b',wet:'#b2ceca',flower:'#e5d7bc'};
const paths={
 water:'<image href="./pond.webp" x="2" y="2" width="40" height="40" pointer-events="none"/>',
 rock:'<image x="2" y="2" width="40" height="40" preserveAspectRatio="xMidYMid meet" href="./../../assets/paper-play/stone.webp" pointer-events="none"/>',
 soil:`<path fill="#dca66e" stroke="none" opacity=".52" d="M1 34Q8 27 16 27L24 24 13 20 2 24ZM22 23L26 17 31 16 38 8 33 19 28 20 26 25 36 30Z"/>
   <path stroke="#9f6b47" stroke-width="1.05" d="M2 31l12-5 5 1 6-4 8 7 6 1M25 23l2-6 4-1 5-7M18 27l-5-7-6-2"/>
   <path stroke="#fff1c8" d="M4 32l10-4m7 0 4-3 7 6m-3-13 4-1m-17 3 3 5" opacity=".85"/>
   <path d="M7 11l3-1m-4 4 6-2m6 22 6-2m-3 4 4-1M33 23h2" stroke="#bf8758" stroke-width=".78"/>`,
 clean:`<path d="M4 26q10-6 21-4t13 0M8 32q10-4 26-4M12 16l13-1" stroke="#ab995e" opacity=".56"/>
   <path stroke="#fff8db" d="M7 27q11-4 19-3m-11 9 14-2"/>`,
 grass:'<image href="./piece.webp" x="2" y="2" width="40" height="40" pointer-events="none"/>',
 forest:'<image href="../../assets/paper-play/fir.webp" x="2" y="2" width="40" height="40" pointer-events="none"/>',
 wet:'<image x="1" y="1" width="42" height="42" preserveAspectRatio="xMidYMid meet" href="./../../assets/paper-play/pond.webp" pointer-events="none"/>',
 flower:'<image href="./field.webp" x="2" y="2" width="40" height="40" pointer-events="none"/>',
 purify:`<path fill="#acb8a4" d="M9 33V14l14-5 13 6v19l-13 5Z"/>
   <path fill="#f6e3b2" d="M9 14l14 6v19L9 33Z"/>
   <path fill="#819771" d="M9 14l14-6 13 7-13 5Z"/>
   <path fill="#cdded4" d="M17 6l8-2 4 1v8l-6 2-6-3Z"/>
   <path fill="#f0d079" d="M12 21l7 3v6l-7-3Z"/>
   <path d="M26 24l7-3m-7 7 7-3m-7 7 6-3M8 35l15 6 13-5" stroke="#74623c"/>`,
 pump:'<path d="M10 36V20h13v16zM16 20V9h16v8h-6v-3h-5v6M13 27h7" fill="#d9e2dc"/><path d="M32 22q-8 9 0 9t0-9" fill="#a6c4cc"/>',
 recycle:'<path d="M12 17l8-10 7 4m-7-4 1 7m6-3 8 12-3 6m3-6-7 1M30 34H13l-4-7m4 7 4-6M9 27l4-8"/>',
 leave:'<path d="M5 29l29-18-8 27-7-10zM19 28l15-17M7 35l7-2M12 40l9-3" fill="#eeead8"/>'};
const fauna={rabbit:'<path d="M4 12q-3-7 4-7l1-4 2 1v4q6 1 3 7zM5 6L4 1H2l1 6"/>',deer:'<path d="M3 8h8l2-4h3l-1 7h-3v5m0-5H5v5M13 4l-2-3m3 3 2-3"/>',heron:'<path d="M3 9q5 3 8-3V3l5 2-5 1M7 10v6m-2 0h5M3 9l1 4h5"/>',bee:'<ellipse cx="9" cy="10" rx="5" ry="3"/><path d="M7 7V4q-6-4-5 1l5 2m3 0V3q6-3 5 2l-5 2m-2 1v4m3-4v4"/>'};
function icon(type){return '<svg viewBox="0 0 44 44" aria-hidden="true"><g fill="none" stroke="#53634d" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+(paths[type]||paths.clean)+'</g></svg>';}
function save(){try{localStorage.setItem(saveKey,JSON.stringify({version:1,state,history:history.slice(-120),completed}));storageOK=true;}catch{storageOK=false;}}
function push(next){history.push(E.clone(state));if(history.length>120)history.shift();state=next;save();}
function fit(){const a=$('board').parentElement,r=a.getBoundingClientRect(),m=E.maps[state.level],ratio=m.rows[0].length/m.rows.length;const h=Math.max(50,Math.min(r.height-22,r.width/ratio));$('board').style.height=h+'px';$('board').style.width=h*ratio+'px';}
function tileType(c){return c.machine||c.plant||(c.base==='soil'?(c.clean?'clean':'soil'):c.base);}
function draw(){const m=E.maps[state.level],w=m.rows[0].length,h=m.rows.length,e=E.ecology(state);const preview=selected>=0?new Set(E.range(state,selected,tool==='purify'?2:tool==='pump'?3:0)):new Set();
 $('board').innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 '+(w*48+4)+' '+(h*48+4)+'">'+state.cells.map((c,i)=>{const [x,y]=E.xy(state,i),type=tileType(c),fragile=c.plant&&!e.stable.has(i),isSelected=i===selected;return '<g data-tile="'+i+'" role="gridcell" aria-selected="'+isSelected+'" aria-label="'+t('selected',{x:x+1,y:y+1,type:t(type)})+'" transform="translate('+x*48+','+y*48+')"><rect x="1" y="1" width="45" height="45" rx="'+(i%3+3)+'" fill="'+(fills[c.plant]||fills[c.base==='soil'?(c.clean?'clean':'soil'):c.base])+'" stroke="'+(isSelected?'#455e3e':fragile?'#a56d4e':'#b9bda9')+'" stroke-width="'+(isSelected?2.8:1)+'" '+(fragile?'stroke-dasharray="4 3"':'')+'/>'+(preview.has(i)?'<rect x="3" y="3" width="41" height="41" rx="3" fill="#eef5de" fill-opacity=".3" stroke="#7c976b" stroke-dasharray="3 2"/>':'')+'<path d="M5 12q2-5 6-6m21 33 7-3m-18 4 5-1M8 38l5-1" fill="none" stroke="#8b7d5f" stroke-width=".55" stroke-linecap="round" opacity=".45" pointer-events="none"/><g transform="translate(2 2)'+(type==='soil'?' rotate('+((x*13+y*3+x*y)%4)*90+' 21 21)':'')+'" fill="none"  stroke="#53634d" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round">'+paths[type]+'</g>'+(c.base==='soil'&&e.watered.has(i)?'<path d="M39 2q-8 10 0 10t0-10Z" stroke="#fffbe3" stroke-width=".95" fill="'+(e.natural.has(i)?'#578c9a':'#bd9465')+'"/>':'')+'</g>';}).join('')+'</svg>';
 for(const [animal,group]of Object.entries(e.habitats)){if(!group)continue;const cell=$('board').querySelector('[data-tile="'+group[0]+'"]');cell.insertAdjacentHTML('beforeend','<g data-animal="'+animal+'" transform="translate(27 28)"><title>'+t(animal)+'</title><rect x="-2" y="-2" width="21" height="21" rx="5" fill="#fffef7" stroke="#93a17f" stroke-width=".7"/><g fill="#ece7d3" stroke="#52634b" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">'+fauna[animal]+'</g></g>');}
 $('mapName').textContent=(state.level+1).toString().padStart(2,'0')+' / '+t('map'+state.level);$('mapName').title=t('maps');$('credit').textContent=t('credit',{n:state.credit});$('stable').textContent=t('stable',{n:e.stable.size});
 $('goals').innerHTML=Object.entries(m.goals).map(([k,v])=>'<span class="goal '+(e.counts[k]>=v?'done':'')+'">'+t(k)+' '+e.counts[k]+'/'+v+'</span>').join('')+'<span class="goal '+(e.facilities===0?'done':'')+'">'+t('facilities',{n:e.facilities})+'</span>'+(e.dormant?'<span class="goal">'+t('dormant',{n:e.dormant})+'</span>':'');
 $('toolbar').innerHTML=toolsList.map((k,i)=>'<button data-tool="'+k+'" class="'+(k===tool?'active':'')+'" aria-pressed="'+(k===tool)+'" title="'+t(k+'Hint')+'">'+icon(k)+'<span class="name">'+t(k)+'<small>'+(k==='leave'?m.animals.filter(a=>e.animals[a]).length+'/'+m.animals.length+' ✓':k==='recycle'?'+2':'−'+E.costs[k])+'</small></span></button>').join('');
 $('cost').textContent=t(tool+'Hint');$('selection').textContent=selected<0?t('select'):t('selected',{x:E.xy(state,selected)[0]+1,y:E.xy(state,selected)[1]+1,type:t(tileType(state.cells[selected]))});
 $('apply').disabled=state.won||(tool!=='leave'&&selected<0);$('undo').disabled=!history.length||state.won;
 $('message').textContent=!storageOK?t('savedOff'):e.ready&&!state.won?t('ready'):t(notice);
 document.title=t('title');fit();
}
function commit(){if(paused||state.won)return;const result=tool==='leave'?E.evacuate(state):E.act(state,tool,selected);if(result.error){notice=result.error;draw();return;}push(result.state);notice='placed';if(state.won){if(!completed.includes(state.level))completed.push(state.level);save();draw();win();}else draw();}
function undo(){if(paused||state.won||!history.length)return;state=history.pop();notice='undone';save();draw();}
function close(){if($('modal').open)$('modal').close();paused=false;modalKind='';$('board').focus({preventScroll:true});}
function open(kind,title,build,actions=[]){paused=true;modalKind=kind;$('modalTitle').textContent=t(title);$('modalBody').replaceChildren();$('modalActions').replaceChildren();build($('modalBody'));for(const [label,fn]of actions){const b=document.createElement('button');b.textContent=t(label);b.onclick=fn;$('modalActions').append(b);}if(!$('modal').open)$('modal').showModal();}
function paragraph(container,key,values,cls){const p=document.createElement('p');p.textContent=t(key,values);if(cls)p.className=cls;container.append(p);}
function help(){open('help','welcome',body=>{for(const k of ['intro','rules1','rules2','rules3','rules4','keys'])paragraph(body,k);},[['resume',close]]);}
function habitats(){const e=E.ecology(state);open('habitat','habitat',body=>{for(const key of E.maps[state.level].animals){const div=document.createElement('div');div.className='habitat';const b=document.createElement('strong');b.textContent=(e.animals[key]?'✓ ':'○ ')+t(key);div.append(b);paragraph(div,key+'Rule');body.append(div);}paragraph(body,'rules4',{},'muted');},[['resume',close]]);}
function start(level){state=E.create(level);history=[];selected=-1;tool='purify';notice='select';save();close();draw();}
function atlas(){open('maps','maps',body=>{paragraph(body,'progress',{n:completed.length});const grid=document.createElement('div');grid.className='maps';for(let i=0;i<8;i++){const b=document.createElement('button');b.textContent=(completed.includes(i)?'✓ ':String(i+1).padStart(2,'0')+' ')+t('map'+i);b.disabled=i>0&&!completed.includes(i-1)&&i!==state.level;b.title=b.disabled?t('locked'):t('map'+i);b.onclick=()=>{if(i===state.level)close();else open('switch','maps',body=>paragraph(body,'retryAsk'),[['cancel',atlas],['confirm',()=>start(i)]]);};grid.append(b);}body.append(grid);},[['resume',close]]);}
function win(){open('win','success',body=>{paragraph(body,'successBody',{n:state.credit,m:state.moves});if(completed.length===8)paragraph(body,'allDone');},state.level<7?[['review',close],['next',()=>start(state.level+1)]]:[['review',close],['maps',atlas]]);}
function pause(){if($('modal').open)return;open('pause','paused',b=>paragraph(b,'intro'),[['resume',close]]);}
function restart(){open('restart','restart',b=>paragraph(b,'retryAsk'),[['cancel',close],['confirm',()=>start(state.level)]]);}
function bind(){ $('toolbar').onclick=ev=>{const b=ev.target.closest('[data-tool]');if(!b||paused)return;tool=b.dataset.tool;notice='select';draw();};$('board').onclick=ev=>{const cell=ev.target.closest('[data-tile]');if(!cell||paused)return;selected=Number(cell.dataset.tile);notice=tool==='leave'?'leaveHint':E.check(state,tool,selected)||tool+'Hint';draw();$('board').focus({preventScroll:true});};$('apply').onclick=commit;$('undo').onclick=undo;$('restart').onclick=restart;$('help').onclick=help;$('habitat').onclick=habitats;$('pause').onclick=pause;$('mapName').onclick=atlas;$('close').onclick=close;$('modal').addEventListener('cancel',ev=>{ev.preventDefault();close();});
 document.addEventListener('keydown',ev=>{if(paused)return;if(ev.key==='Escape'){ev.preventDefault();pause();return;}if(ev.target.tagName==='BUTTON'||ev.target.tagName==='A'){if(ev.key==='Enter'||ev.key===' ')return;}const n=Number(ev.key);if(n>=1&&n<=7){tool=toolsList[n-1];draw();return;}if(ev.key.toLowerCase()==='z'){ev.preventDefault();undo();return;}if(ev.key==='Enter'){ev.preventDefault();commit();return;}if(ev.key.startsWith('Arrow')){ev.preventDefault();const m=E.maps[state.level],w=m.rows[0].length;if(selected<0)selected=0;else{const [x,y]=E.xy(state,selected),nx=Math.max(0,Math.min(w-1,x+(ev.key==='ArrowRight'?1:ev.key==='ArrowLeft'?-1:0))),ny=Math.max(0,Math.min(m.rows.length-1,y+(ev.key==='ArrowDown'?1:ev.key==='ArrowUp'?-1:0)));selected=ny*w+nx;}draw();}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('blur',pause);window.addEventListener('boopland:languagechange',()=>{draw();if(modalKind==='help')help();else if(modalKind==='habitat')habitats();else if(modalKind==='maps')atlas();else if(modalKind==='win')win();else if(modalKind==='restart')restart();else if(modalKind){close();pause();}});new ResizeObserver(fit).observe($('board').parentElement);
}
bind();draw();if(first)help();else if(state.won)win();
})();
