(()=>{'use strict';
const E=Rewild,$=id=>document.getElementById(id),t=(key,values)=>BooplandI18n.t('rewild.'+key,values),saveKey='wasteland-rewild-v1';
let state=E.create(window.BooplandFeed?.pick(E.maps.length) ?? 0),history=[],completed=[],tool='purify',selected=-1,paused=false,notice='select',storageOK=true,modalKind='',first=true;
if(!window.BooplandProgress)return;
const storage=window.BooplandFeed?.storage ?? window.BooplandProgress({merge(next,other){
 if(other.version===1&&Array.isArray(other.completed))next.completed=[...new Set([...other.completed.filter(i=>Number.isInteger(i)&&i>=0&&i<E.maps.length),...next.completed])];
}});
try{const raw=storage.getItem(saveKey);if(raw){const data=JSON.parse(raw);if(data.version===1&&E.valid(data.state)&&Array.isArray(data.completed)&&data.completed.every(n=>Number.isInteger(n)&&n>=0&&n<8)){state=data.state;completed=[...new Set(data.completed)];history=Array.isArray(data.history)?data.history.filter(s=>E.valid(s)&&s.level===state.level).slice(-120):[];first=false;notice='restored';}}}catch(e){try{storage.getItem(saveKey);}catch{storageOK=false;}}
let moving=-1;
const lifting=()=>tool==='recycle'&&moving<0&&state.cells[selected]?.plant;
const toolsList=['purify','pump','grass','forest','wet','flower','recycle','leave'];
function save(){try{storage.setItem(saveKey,JSON.stringify({version:1,state,history:history.slice(-120),completed}));storageOK=true;}catch{storageOK=false;}}
function push(next){history.push(E.clone(state));if(history.length>120)history.shift();state=next;save();}
const sprites=['grass','forest','wet','flower','purify','pump','recycle','leave',
  'rabbit','deer','heron','bee','water','rock','pack','journal'];
function swatch(n){
  return 'background-position:'+(n%4*100/3)+'% '+(Math.floor(n/4)*100/3)+'%';
}
function icon(type){
  return '<i aria-hidden="true" class="sprite '+type+'" style="'+swatch(sprites.indexOf(type))+'"></i>';
}
function fit(){
  if(CSS.supports('width','1cqh'))return;
  const board=$('board'),box=board.parentElement,rows=E.maps[state.level].rows;
  const size=Math.min(box.clientWidth/rows[0].length,box.clientHeight/rows.length);
  board.style.width=size*rows[0].length+'px';
  board.style.height=size*rows.length+'px';
}
function tileType(c){
  return c.machine||c.plant||(c.base==='soil'?(c.clean?'clean':'soil'):c.base);
}
function terrain(c,i,x,y){
  const tile=c.plant||c.base;
  const n=(i*13+x*y*7+y*3+state.level*19);
  const base={grass:12,forest:13,water:14,wet:14,flower:15,rock:9};
  const index=base[tile]??(c.clean?8+n%4:n%8);
  const flip=tile==='soil'&&!c.clean?'transform:rotate('+((n*17%13)%4)*90+'deg)':'';
  return '<i class="ground" style="'+swatch(index)+';'+flip+'"></i>';
}
function drawBoard(m,e,changed){
  const w=m.rows[0].length,board=$('board');
  const radius=tool==='purify'?2:tool==='pump'?3:0;
  const preview=new Set(selected>=0&&radius&&!state.won?E.range(state,selected,radius):[]);
  const after=moving<0?null:E.transplant(state,moving,selected,e).state;
  const future=after&&E.ecology(after);
  const wildlife=new Map();
  for(const [animal,group] of Object.entries(e.habitats)){
    if(group)wildlife.set(group[0],animal);
  }
  board.dataset.tool=tool;
  board.style.setProperty('--ratio',w/m.rows.length);
  board.style.gridTemplateColumns='repeat('+w+',1fr)';
  board.style.gridTemplateRows='repeat('+m.rows.length+',1fr)';
  board.innerHTML=state.cells.map((c,i)=>{
    const [x,y]=E.xy(state,i),type=tileType(c),animal=wildlife.get(i);
    const fragile=c.plant&&!e.stable.has(i),active=selected===i;
    let label=t('selected',{x:x+1,y:y+1,type:t(type)})+(animal?' · '+t(animal):'');
    let art=terrain(c,i,x,y);
    if(type!=='clean'&&type!=='soil')art+=icon(type);
    if(animal)art+='<span data-animal="'+animal+'" title="'+t(animal)+'">'+icon(animal)+'</span>';
    if(c.base==='soil'&&e.watered.has(i)){
      label+=' · '+t(e.natural.has(i)?'water':'pump');
      art+='<i class="drop '+(e.natural.has(i)?'natural':'temporary')+'"></i>';
    }
    if(moving>=0){
      if(i===moving)art+='<b class="lift-mark">↗</b>';
      else if(E.transplant(state,moving,i,e).state)art+='<i class="landing"></i>';
      if(future&&future.stable.has(i)!==e.stable.has(i))art+='<b class="sustain">'+(future.stable.has(i)?'+':'−')+'</b>';
    }
    if(fragile)art+='<i class="fragile"></i>';
    if(preview.has(i)){
      // Mark just the outside of the diamond, keeping internal grid lines quiet.
      const edges=[i-w,x===w-1?-1:i+1,i+w,x===0?-1:i-1];
      art+='<i class="range" style="border-width:'+edges.map(j=>preview.has(j)?'0':'var(--line-width)').join(' ')+'"></i>';
    }
    return '<div data-tile="'+i+'" role="gridcell" aria-selected="'+active+'" aria-label="'+label+
      '" class="tile '+type+(i===changed?' placed':'')+'">'+art+'</div>';
  }).join('');
}
function drawGoals(m,e){
  const plants=Object.entries(m.goals).map(([k,v])=>{
    const done=e.counts[k]>=v;
    return '<span style="--grown:'+Math.min(100,e.counts[k]*100/v)+'%" class="goal '+(done?'done':'')+'" title="'+t(k)+'">'+icon(k)+
      '<span class="goal-name">'+t(k)+'</span><b>'+e.counts[k]+'/'+v+'</b></span>';
  }).join('');
  $('goals').innerHTML='<div class="goal-head"><strong>'+t('needed')+'</strong>'+
    (e.dormant?'<span class="warning">'+t('dormant',{n:e.dormant})+'</span>':'')+
    '<span>'+t('facilities',{n:e.facilities})+'</span></div><div class="plants">'+plants+'</div>';
  const animals=m.animals.map(k=>'<span class="visitor '+(e.animals[k]?'found':'')+'" title="'+t(k)+'">'+icon(k)+'</span>');
  const count=m.animals.filter(k=>e.animals[k]).length+'/'+m.animals.length;
  $('habitat').innerHTML='<span>'+t('habitat')+'</span><b>'+count+'</b><span class="visitors">'+animals.join('')+'</span>';
  return count;
}
function draw(changed=-1){
  const m=E.maps[state.level],e=E.ecology(state);
  drawBoard(m,e,changed);
  $('region').textContent=String(state.level+1).padStart(2,'0')+' · '+t('map'+state.level);
  $('mapName').title=t('maps');
  $('credit').innerHTML=icon('pack')+t('credit',{n:state.credit});
  $('stable').innerHTML=icon('grass')+t('stable',{n:e.stable.size});
  const count=drawGoals(m,e);
  const focused=document.activeElement?.dataset.tool;
  $('toolbar').innerHTML=toolsList.map(k=>{
    const price=k==='leave'?count:k==='recycle'?'+2 / −1':'−'+E.costs[k];
    return '<button data-tool="'+k+'" aria-pressed="'+(k===tool)+'" title="'+t(k+'Hint')+'">'+icon(k)+
      '<span class="name">'+t(k)+'</span><small>'+price+'</small></button>';
  }).join('');
  if(focused)$('toolbar').querySelector('[data-tool="'+focused+'"]').focus({preventScroll:true});
  $('cost').textContent=t(moving>=0?'moveTo':tool==='recycle'?'moveHint':tool+'Hint');
  $('apply').textContent=t(moving===selected&&moving>=0?'cancel':lifting()||moving>=0?'lift':'apply');
  const [x,y]=E.xy(state,selected);
  $('selection').textContent=selected<0?'':t('selected',{x:x+1,y:y+1,type:t(tileType(state.cells[selected]))});
  $('apply').disabled=state.won||(tool!=='leave'&&selected<0);
  $('undo').disabled=(!history.length&&moving<0)||state.won;
  const key=!storageOK?'savedOff':moving>=0?notice:state.won?'finished':e.ready?'ready':notice;
  $('message').textContent=key===tool+'Hint'||key==='moveHint'||key==='moveTo'?'':t(key);
  $('message').className=key==='ready'?'ready':['savedOff','terrain','occupied','budget','dirty','dry','noMachine','invalid','notReady'].includes(key)?'warning':'';
  document.title=t('title');
  fit();
}
function inspect(){
  notice=moving>=0?(moving===selected?'select':E.transplant(state,moving,selected).error||'recycleHint'):lifting()?state.credit<1?'budget':'moveHint':tool==='leave'?'notReady':selected<0?'select':E.check(state,tool,selected)||tool+'Hint';
  draw();
}
function commit(){
 if(paused||state.won)return;
 if(lifting()){
   if(!state.credit){notice='budget';draw();return;}
   moving=selected;inspect();return;
 }
 if(moving>=0&&moving===selected){moving=-1;inspect();return;}
 const result=moving>=0?E.transplant(state,moving,selected):tool==='leave'?E.evacuate(state):E.act(state,tool,selected);if(result.error){notice=result.error;draw();return;}moving=-1;push(result.state);notice='placed';if(state.won){if(!completed.includes(state.level))completed.push(state.level);save();draw();win();}else draw(selected);}
function undo(){if(paused||state.won)return;if(moving>=0){moving=-1;inspect();return;}if(!history.length)return;state=history.pop();notice='undone';save();draw();}
function close(){if($('modal').open)$('modal').close();paused=false;modalKind='';$('board').focus({preventScroll:true});}
function open(kind,title,build,actions=[]){paused=true;modalKind=kind;$('modal').dataset.kind=kind;$('modal').scrollTop=0;$('modalTitle').textContent=t(title);$('modalBody').replaceChildren();$('modalActions').replaceChildren();build($('modalBody'));for(const [label,fn]of actions){const b=document.createElement('button');b.textContent=t(label);b.onclick=fn;$('modalActions').append(b);}if(!$('modal').open)$('modal').showModal();}
function paragraph(container,key,values,cls){const p=document.createElement('p');p.textContent=t(key,values);if(cls)p.className=cls;container.append(p);}
function welcome(){
  open('welcome','welcome',body=>{
    body.innerHTML='<div class="cover" aria-hidden="true"></div>';
    paragraph(body,'intro');
    paragraph(body,'keys',{},'muted');
  },[['help',help],['resume',close]]);
}
function help(){
  open('help','welcome',body=>{
    paragraph(body,'intro');
    const legend=document.createElement('div');
    legend.className='legend';
    legend.innerHTML='<i class="drop natural"></i>'+t('water')+'<i class="drop temporary"></i>'+t('pump');
    body.append(legend);
    for(const [key,sprite] of [['rules1','purify'],['rules2','wet'],['rules3','rabbit'],['rules4','recycle']]){
      const row=document.createElement('div');
      row.className='rule';
      row.innerHTML=icon(sprite);
      paragraph(row,key);
      body.append(row);
    }
    paragraph(body,'moveHint');paragraph(body,'moveTo');
    paragraph(body,'keys',{},'muted');
  },[['resume',close]]);
}
function habitats(){
  const e=E.ecology(state);
  open('habitat','habitat',body=>{
    for(const key of E.maps[state.level].animals){
      const div=document.createElement('div');
      div.className='habitat';
      div.innerHTML=icon(key)+'<strong>'+(e.animals[key]?'✓ ':'○ ')+t(key)+'</strong>';
      paragraph(div,key+'Rule');
      body.append(div);
    }
    paragraph(body,'rules4',{},'muted');
  },[['resume',close]]);
}
function start(level){moving=-1;state=E.create(level);history=[];selected=-1;tool='purify';notice='select';save();close();draw();}
// Tiny survey drawings use the same shorelines and stones as each playable map.
function survey(rows){
  const ns='http://www.w3.org/2000/svg';
  const map=document.createElementNS(ns,'svg');
  map.setAttribute('viewBox','0 0 '+rows[0].length*10+' '+rows.length*10);
  map.setAttribute('aria-hidden','true');
  rows.forEach((row,y)=>Array.from(row).forEach((c,x)=>{
    const tile=document.createElementNS(ns,'rect');
    for(const [key,value] of Object.entries({x:x*10,y:y*10,width:9.6,height:9.6,rx:1.6,fill:c==='~'?'#529da8':c==='#'?'#79614c':(x+y)%2?'#edcf97':'#f3dcae'})){
      tile.setAttribute(key,value);
    }
    map.append(tile);
  }));
  return map;
}
function atlas(){open('maps','maps',body=>{paragraph(body,'progress',{n:completed.length});const grid=document.createElement('div');grid.className='maps';for(let i=0;i<8;i++){const b=document.createElement('button');b.textContent=(completed.includes(i)?'✓ ':String(i+1).padStart(2,'0')+' ')+t('map'+i);b.prepend(survey(E.maps[i].rows));b.setAttribute('aria-current',String(i===state.level));b.disabled=i>0&&!completed.includes(i-1)&&i!==state.level;b.title=b.disabled?t('locked'):t('map'+i);b.onclick=()=>{if(i===state.level)close();else open('switch','maps',body=>paragraph(body,'retryAsk'),[['cancel',atlas],['confirm',()=>start(i)]]);};grid.append(b);}body.append(grid);},[['resume',close]]);}
function win(){
  const {animals}=E.ecology(state);
  open('win','success',body=>{
    body.innerHTML='<div class="panorama">'+Object.keys(animals).filter(k=>animals[k]).map(icon).join('')+'</div>';
    paragraph(body,'successBody',{n:state.credit,m:state.moves});
    if(completed.length===8)paragraph(body,'allDone');
  },state.level<7?[['review',close],['next',()=>start(state.level+1)]]:[['review',close],['maps',atlas]]);
}
function pause(){if($('modal').open)return;open('pause','paused',b=>{b.innerHTML=icon('journal');paragraph(b,'intro');},[['resume',close]]);}
function restart(){open('restart','restart',b=>paragraph(b,'retryAsk'),[['cancel',close],['confirm',()=>start(state.level)]]);}
function bind(){ $('toolbar').onclick=ev=>{const b=ev.target.closest('[data-tool]');if(!b||paused)return;moving=-1;tool=b.dataset.tool;inspect();};$('board').onclick=ev=>{const cell=ev.target.closest('[data-tile]');if(!cell||paused)return;selected=Number(cell.dataset.tile);inspect();$('board').focus({preventScroll:true});};$('apply').onclick=commit;$('undo').onclick=undo;$('restart').onclick=restart;$('help').onclick=help;$('habitat').onclick=habitats;$('pause').onclick=pause;$('mapName').onclick=atlas;$('close').onclick=close;$('modal').addEventListener('cancel',ev=>{ev.preventDefault();close();});
 document.addEventListener('keydown',ev=>{if(paused||ev.altKey||((ev.metaKey||ev.ctrlKey)&&(ev.shiftKey||ev.key.toLowerCase()!=='z')))return;if(ev.key==='Escape'){ev.preventDefault();pause();return;}if(ev.target.tagName==='BUTTON'||ev.target.tagName==='A'){if(ev.key==='Enter'||ev.key===' ')return;}const n=Number(ev.key);if(n>=1&&n<=7){moving=-1;tool=toolsList[n-1];inspect();return;}if(ev.key.toLowerCase()==='z'){ev.preventDefault();undo();return;}if(ev.key==='Enter'){ev.preventDefault();if(!ev.repeat)commit();return;}if(ev.key.startsWith('Arrow')){ev.preventDefault();const m=E.maps[state.level],w=m.rows[0].length;if(selected<0)selected=0;else{const [x,y]=E.xy(state,selected),nx=Math.max(0,Math.min(w-1,x+(ev.key==='ArrowRight'?1:ev.key==='ArrowLeft'?-1:0))),ny=Math.max(0,Math.min(m.rows.length-1,y+(ev.key==='ArrowDown'?1:ev.key==='ArrowUp'?-1:0)));selected=ny*w+nx;}inspect();$('board').focus({preventScroll:true});}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});window.addEventListener('blur',pause);window.addEventListener('boopland:languagechange',()=>{draw();if(modalKind==='welcome')welcome();else if(modalKind==='help')help();else if(modalKind==='habitat')habitats();else if(modalKind==='maps')atlas();else if(modalKind==='win')win();else if(modalKind==='restart')restart();else if(modalKind){close();pause();}});if(!CSS.supports('width','1cqh'))new ResizeObserver(fit).observe($('board').parentElement);
}
bind();draw();if(first)welcome();else if(state.won)win();
})();
