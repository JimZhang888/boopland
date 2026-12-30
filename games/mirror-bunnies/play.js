(() => {
  'use strict';
  const L=window.MirrorLake, A=window.LakeArt, $=id=>document.getElementById(id);
  const t=(key,values)=>window.BooplandI18n.t('lake.'+key,values);
  const board=$('board'), sheet=$('sheet'), inside=$('inside');
  if(!window.BooplandProgress)return;
  const localProgress=window.BooplandProgress({
    levels:['paths'],
    merge(next,other,before){
      const current=idFor(0);
      if(next.day!==current&&other.day===current){
        next.day=current;
        const path=other.paths?.[current];
        if(typeof path==='string'&&/^[0123]*$/.test(path))next.paths[current]=path;
        else delete next.paths[current];
      }
      if(!next.own&&!before.own&&other.own&&L.valid(other.own))next.own=other.own;
      for(const [id,r] of Object.entries(other.best||{})){
        const custom=id==='-1'&&next.own&&JSON.stringify(next.own)===JSON.stringify(other.own);
        if(!custom&&!/^f(?:[1-9]\d?|100)$/.test(id)&&!validIndex(Number(id))&&id!==idFor(0))continue;
        if(!Number.isSafeInteger(r?.moves)||r.moves<1||![1,2,3].includes(r.stars))continue;
        if(!next.best[id]||r.moves<next.best[id].moves)next.best[id]=r;
      }
    }
  });
  const key='mirror-bunnies-v1', symbols=['↑','→','↓','←'], chapterNames=['wall','I','P','G','M'];
  const keyName=tile=>tile==='#'?'wall':tile==='.'?'eraser':tile;
  const color=['#b45034','#286960'], reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  let keep=true, saveData={};
  try {saveData=JSON.parse((window.BooplandFeed?.storage ?? localProgress).getItem(key)||'{}')||{}} catch {}
  if(typeof saveData!=='object' || Array.isArray(saveData))saveData={};
  if(!saveData.best || typeof saveData.best!=='object')saveData.best={};
  if(!saveData.paths || typeof saveData.paths!=='object')saveData.paths={};
  const dateKey=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
  const idFor=k=>k===0?'d'+dateKey():String(k);
  const validIndex=k=>Number.isInteger(k) && k>=1 && k<=100;
  let browseFlowers=false;
  let mode,level,par,stageID,history,route,dialogType='',chapter=0,tool='#',draft=null,action=null,preview=null;
  let timer=0,playTimer=0,replaying=false;
  function persist(){
    try{
      (window.BooplandFeed?.storage ?? localProgress).setItem(key,JSON.stringify(saveData));
      if(!keep && $('message').textContent===t('temp'))$('message').textContent='';
      keep=true;
    }
    catch{ keep=false; $('message').textContent=t('temp') }
  }
  function record() {
    if (draft || replaying) return;
    saveData.paths[stageID]=route;
    saveData.last=mode;
    if(mode>0) {
      saveData.lastMain=mode;
      saveData.flowers=!!level.flowers;
    }
    if(mode===0) {
      saveData.day=stageID;
      if(stageID===idFor(0)){
        for(const k of Object.keys(saveData.paths)) if(k.startsWith('d')&&k!==stageID)delete saveData.paths[k];
      }
    }
    persist();
  }
  function cancelTimers(){clearTimeout(timer);clearTimeout(playTimer);replaying=false}
  function openLevel(k,resume=true,flowers=!!level?.flowers) {
    cancelTimers();closeSheet();draft=null;action=null;
    if(k===-1 && !L.valid(saveData.own))k=1;
    if(k!==-1 && k!==0 && !validIndex(k))k=1;
    mode=k;
    // Retry keeps the current board even when its calendar date has passed.
    if(k!==0||resume)stageID=k>0&&flowers?'f'+k:idFor(k);
    level=k===0?L.daily(Number(stageID.slice(1))):k===-1?saveData.own:L.campaign(k);
    if(k>0 && flowers) level=L.garden(k,level);
    par=L.search(level)?.length;
    if(!par && k===-1){delete saveData.own;openLevel(1);return}
    route='';history=[L.start(level)];
    if(k===0&&resume&&stageID!==saveData.day&&!window.BooplandFeed){
      try{
        const latest=JSON.parse(localProgress.getItem(key));
        if(latest?.day===stageID)saveData.paths[stageID]=latest.paths?.[stageID];
      }catch{}
    }
    const saved=saveData.paths[stageID];
    if(resume && typeof saved==='string' && /^[0123]+$/.test(saved)) {
      for(const ch of saved) {
        const next=L.step(level,current(),+ch);
        if(!next||L.won(level,next))break;
        history.push(next);route+=ch;
      }
      if(route!==saved){route='';history=[L.start(level)]}
    }
    paint();record();
  }
  const current=()=>history[history.length-1];
  const stars=(moves,min)=>moves===min?3:moves<=min+2?2:1;
  const isWin=()=>!draft&&L.won(level,current());
  function position(i,p){return [p%6*100,Math.floor(p/6)*100+i*449]}
  function at(i,p,content,attr=''){const [x,y]=position(i,p);return `<g transform="translate(${x} ${y})" ${attr}>${content}</g>`}
  const icon=(piece,i=0,joy=false)=>`<svg viewBox="0 0 100 100" aria-hidden="true">${A.part(piece,i,joy)}</svg>`;
  const flower=i=>`<g class="bloom" transform="translate(50 49)" stroke-linejoin="round">
    <path d="M0 5Q-10 27 3 37M-2 28Q-28 35-30 13Q-9 11-2 28M0 34Q29 30 27 13Q3 10 0 34" stroke="#467144" stroke-width="3" fill="#81a35a"/>
    <g transform="translate(0 -9)" stroke="${i?'#986325':'#a55147'}" stroke-width="3" fill="${i?'#ffcf66':'#f19281'}">
      ${Array.from({length:5},(_,k)=>'<ellipse cy="-17" rx="13" ry="18" transform="rotate('+k*72+')"/>').join('')}
      <circle r="10" fill="#fff3b6"/>
    </g></g>`;
  function boardBase() {
    const l=draft||level, s=draft?L.start(draft):current();
    const screen=[];
    for(let i=0;i<2;i++){
      const tiles=[];
      const fill=i?'#dbebe6':'#f7e8ce',edge=i?'#a2b9b3':'#cab392';
      for(let p=0;p<L.n;p++){
        const kind=l.tiles[i][p], home=p===l.home[i];
        const r=((p*53+i*13)%7-3)*.28;
        const ground=`<g transform="rotate(${r} 50 50)"><path d="M4 15 Q4 5 17 5 L81 4 Q96 4 96 16 L95 84 Q95 96 84 96 L16 96 Q3 96 4 83Z" stroke="${edge}" stroke-width="1.65" fill="${fill}"/><path d="M9 18 Q9 10 18 10L79 9" fill="none" stroke="#fffbef" stroke-width="3" opacity=".72"/><path d="M82 93L16 93Q9 93 8 87" fill="none" stroke="${edge}" stroke-width="3" opacity=".45"/></g>`;
        const item=home?'H':kind==='G'&&s.open?'O':kind;
        const detail=item==='.'?'':`<g transform="translate(3 2) scale(.94)">${A.part(item,i)}</g>`;
        const bloom=l.flowers?.[i]===p && !(s.picked&(1<<i))?flower(i):'';
        tiles.push(at(i,p,ground+detail+bloom));
      }
      screen.push(tiles.join(''));
    }
    const lines=['M9 422q21-13 42 0t42 0t42 0t42 0','M398 422q22-13 44 0t44 0t44 0t44 0','M39 432q13-7 26 0t26 0m63-5q13-7 26 0t26 0m237 6q12-8 24 0t24 0m24-3q12-7 24 0t24 0'];
    screen.push(`<g stroke="#76a8a5" fill="none" stroke-linecap="round" stroke-width="3">${lines.map(d=>'<path d="'+d+'"/>').join('')}</g>
      <g fill="${s.flip?'#d6e4f4':'#fff9ed'}" stroke="#8c9f94" stroke-width="1.6"><rect x="212" y="403" width="176" height="43" rx="21"/></g>
      <g font-family="Arial,sans-serif" font-size="33" font-weight="bold" text-anchor="middle">
      <text x="251" y="435" fill="${color[0]}">→ ↑</text><text x="300" y="433" fill="#6e8275" font-size="24">∥</text><text x="349" y="435" fill="${color[1]}">${s.flip?'← ↑':'→ ↓'}</text></g>`);
    board.innerHTML=screen.join('')+'<g id="trail"></g><g id="rabbits"></g><g id="aim"></g>';
    drawBunnies();
  }
  function drawBunnies(prev,d){
    const data=draft||level,s=draft?L.start(draft):current();
    // A pair of prints shows which body was held back by an edge, even with reduced motion.
    const prior=!draft&&history.at(-2);
    $('trail').innerHTML=prior?[prior.a,prior.b].map((p,i)=>{
      if((i?s.b:s.a)===p || level.tiles[i][p]!=='.' || p===level.home[i])return '';
      return at(i,p,`<g fill="${color[i]}" opacity=".36" transform="rotate(${(i?L.reflect(+route.at(-1),prior.flip):+route.at(-1))*90} 50 50)"><ellipse cx="37" cy="36" rx="6" ry="14"/><ellipse cx="61" cy="36" rx="6" ry="14"/><ellipse cx="41" cy="62" rx="5" ry="7"/><ellipse cx="58" cy="62" rx="5" ry="7"/></g>`);
    }).join(''):'';
    $('rabbits').innerHTML=[s.a,s.b].map((p,i)=>{
      const joy=p===data.home[i] && (!data.flowers || (s.picked&(1<<i)));
      const face=joy||data.home[i]%6>=p%6?'':'translate(100 0) scale(-1 1)';
      const bunny=`<ellipse cx="50" cy="91" rx="37" ry="6" fill="#493322" opacity=".18"/><g id="jump${i}"><g transform="${face}"><g transform="translate(1 1) scale(.97)">${A.part('B',i,joy)}</g></g></g>`;
      const heart=joy?`<path d="M75 21C55 8 70 0 75 8C81 0 96 7 75 21Z" fill="${color[i]}" stroke="#fff7df" stroke-width="2.2"/>`:'';
      return at(i,p,bunny+heart);
    }).join('');
    if(!prev || reduce())return;
    for(let i=0;i<2;i++){
      const from=i?prev.b:prev.a,p=i?s.b:s.a,[x,y]=position(i,p);
      const obj=$('jump'+i);
      const make=(q,j=0,scale=1,opacity=1)=>{
        const [u,v]=position(i,q);return {transform:`translate(${u-x}px,${v-y-j}px) scale(${scale})`,opacity};
      };
      const f=make(from), last=make(p);
      const a=s.paths[i];
      if(!a.length) {
        const m=i?L.reflect(d,prev.flip):d;
        obj.animate([last,{transform:'translate('+[0,6,0,-6][m]+'px,'+[-5,0,5,0][m]+'px)'},last],{duration:135});
      }else if(level.tiles[i][p]==='P'){
        obj.animate([f,make(a[a.length-2],0,.85,.35),make(p,0,.85,.15),last],{duration:220});
      }else{
        const [u,v]=position(i,from);
        obj.animate([f,{transform:`translate(${(u-x)/2}px,${(v-y)/2-11}px) rotate(${x>u?4:-4}deg)`},last],{duration:Math.min(240,112+a.length*28),easing:'ease-out'});
      }
    }
  }
  function aim(d){
    preview=d;
    for(const b of document.querySelectorAll('.dir'))b.classList.toggle('lit',d===+b.dataset.d);
    const el=$('aim');if(!el)return;
    if(d===null || draft){el.innerHTML='';return}
    const s=current(), next=L.step(level,s,d)||s;
    el.innerHTML=[next.a,next.b].map((p,i)=>{
      const stop=p===(i?s.b:s.a);
      const sign=stop?'×':symbols[i?L.reflect(d,s.flip):d];
      return at(i,p,`<rect x="3" y="3" width="94" height="94" rx="15" stroke="${color[i]}" stroke-width="4.5" stroke-dasharray="8 4" fill="${color[i]}" fill-opacity=".12"/><circle cx="78" cy="77" r="20" fill="${color[i]}"/><text text-anchor="middle" x="78" y="88" font-family="Arial" font-weight="bold" font-size="36" fill="#fff">${sign}</text>`);
    }).join('');
  }
  function instruction(){
    if(draft)return t('draw')+' · '+t(keyName(tool));
    if(replaying)return t('replay');
    if(isWin())return t('done');
    if(level.flowers){
      const count=Number(!!(current().picked&1))+Number(!!(current().picked&2));
      return '✿ '+count+'/2 · '+t(count===2?(current().flip?'flipped':'mirror'):'flowerRule');
    }
    if(mode===0&&!route.length) {
      const day=stageID.slice(1);
      return day.slice(0,4)+' · '+day.slice(4,6)+' · '+day.slice(6)+'    '+t(current().flip?'flipped':'mirror');
    }
    if(!route.length){
      if(mode===1)return t('swipe');
      if(mode===2)return t('rock');
      if(mode===3)return t('mirror');
      if(mode>20&&mode%20<=3&&mode%20!==0)return t(['rock','ice','portal','gate','turn'][Math.floor((mode-1)/20)]);
    }
    if(current().flip)return t('flipped');
    if(level.tiles.join('').includes('M'))return t('mirror');
    const best=saveData.best[stageID]?.moves;
    return best?t('best')+'  '+best+'   ·   '+t('mirror'):t('mirror');
  }
  function paint(prev,d){
    aim(null);
    if(!prev||current().open!==prev.open||current().flip!==prev.flip||current().picked!==prev.picked)boardBase();
    if(prev)drawBunnies(prev,d);
    $('message').textContent=instruction();
    $('stats').textContent=draft?t('edit'):t('stats',{x:route.length,y:par});
    $('badge').textContent=draft?t('custom'):mode>0?(level.flowers?'✿ ':'')+String(mode).padStart(2,'0')+' / 100':mode===0?t('today'):t('custom');
    $('levels').disabled=!!draft;
    $('pad').hidden=$('bar').hidden=!!draft;$('tools').hidden=!draft;
    $('undo').disabled=!route.length||replaying;
    $('hint').disabled=replaying||isWin();
    $('today').textContent=isWin()&&!replaying?(mode>0&&mode<100?t('next'):t('levels')):mode===0?t('levels'):t('today');
    $('today').classList.toggle('primary',isWin()&&!replaying);
    $('levels').setAttribute('aria-label',t('levels')+' · '+$('badge').textContent);
    if(draft)editTools();
  }
  function move(d){
    if(draft||sheet.open||replaying||isWin())return;
    const prev=current(),next=L.step(level,prev,d);
    if(!next){
      aim(d);$('message').textContent=t('bump');
      return
    }
    route+=d;history.push(next);paint(prev,d);record();
    if(isWin()){
      const old=saveData.best[stageID];
      if(!old||old.moves>route.length)saveData.best[stageID]={moves:route.length,stars:stars(route.length,par)};
      delete saveData.paths[stageID];persist();
      timer=setTimeout(()=>openSheet('win'),reduce()?0:320);
    }
  }
  function undo(){
    if(draft||replaying||!route.length)return;
    cancelTimers();history.pop();route=route.slice(0,-1);paint();record();
  }
  function hint(){
    if(replaying||draft||isWin())return;
    const path=L.search(level,current());
    if(!path){$('message').textContent=t('trapped');return}
    aim(+path[0]);$('message').textContent=symbols[+path[0]]+'  '+t('leftN',{n:path.length});
  }
  function closeSheet(){
    if(sheet.open)sheet.close();
    dialogType='';
  }
  function replay(){
    const path=route;
    closeSheet();cancelTimers();replaying=true;
    route='';history=[L.start(level)];paint();
    const tick=()=>{
      if(!replaying)return;
      if(document.hidden||sheet.open){playTimer=setTimeout(tick,320);return}
      if(route.length===path.length){replaying=false;paint();openSheet('win');return}
      const d=+path[route.length],prev=current();
      history.push(L.step(level,prev,d));route+=d;paint(prev,d);aim(d);
      playTimer=setTimeout(tick,480);
    };
    playTimer=setTimeout(tick,450);
  }
  function openSheet(type){
    if(!sheet.open){sheet.showModal();sheet.scrollTop=0}
    clearTimeout(timer);action=null;aim(null);
    dialogType=type;
    inside.replaceChildren();
    const button=(text,fn,target=inside,primary=false)=>{
      const b=document.createElement('button');b.textContent=text;b.onclick=fn;
      if(primary)b.classList.add('primary');target.append(b);return b;
    };
    const group=(cls='line')=>{const el=document.createElement('div');el.className=cls;inside.append(el);return el};
    const picking=type==='levels'?browseFlowers:!!level.flowers;
    const entry=n=>saveData.best[picking?'f'+n:n];
    const completed=Array.from({length:100},(_,k)=>entry(k+1)).filter(Boolean);
    if(type==='win'){
      $('caption').textContent=(picking?'✿ ':'')+t(mode===100&&completed.length===100?'all':'done');
      const rating=stars(route.length,par);
      inside.innerHTML=`<svg class="portraits" viewBox="0 0 200 100">${A.part('B',0,true)}<g transform="translate(200 0) scale(-1 1)">${A.part('B',1,true)}</g></svg><div id="stars">${'★'.repeat(rating)+'☆'.repeat(3-rating)}</div><div id="score">${t('stats',{x:route.length,y:par})}<br>${t('best')} &nbsp;${saveData.best[stageID]?.moves||route.length}</div>`;
      const row=group();
      button(t('reset'),()=>openLevel(mode,false),row);
      button(t('replay'),replay,row);
      if(mode>0 && mode<100)button(t('next'),()=>openLevel(mode+1),row,true);
      else if(mode===-1)button(t('edit'),()=>{closeSheet();enterEditor()},row,true);
      else button(t('levels'),pages,row,true);
      return;
    }
    if(type==='help'){
      $('caption').textContent=t('help');
      const items=[['B','swipe'],['H','mirror'],['#','rock'],['I','ice'],['P','portal'],['S','gate'],['M','turn']];
      inside.innerHTML=items.map(([tile,k])=>`<div class="legend">${icon(tile)}<span>${t(k)}</span></div>`).join('')+'<p>✿ '+t('flowerRule')+'</p><p>'+t('controls')+'</p>'+(keep?'':'<p>'+t('temp')+'</p>');
      if(!draft)button(t('levels'),pages);
      return
    }
    $('caption').textContent=t('levels')+'  ·  '+completed.length+' / 100    ★ '+completed.reduce((n,r)=>n+(Number(r.stars)||0),0);
    const bar=group();
    const left=button('‹',()=>{chapter--;openSheet('levels')},bar);
    left.disabled=!chapter;left.setAttribute('aria-label',t('prev'));
    const name=document.createElement('strong');name.textContent=(chapter+1)+'  ·  '+t(chapterNames[chapter]);bar.append(name);
    const right=button('›',()=>{chapter++;openSheet('levels')},bar);
    right.disabled=chapter===4;right.setAttribute('aria-label',t('more'));
    const variants=group('variants');
    for(const enabled of [false,true]){
      const tab=button(enabled?'✿ '+t('flowers'):t('classic'),()=>{
        browseFlowers=enabled;
        openSheet('levels');
        $(enabled?'flowers':'classic').focus({preventScroll:true});
      },variants);
      tab.id=enabled?'flowers':'classic';
      tab.setAttribute('aria-pressed',String(picking===enabled));
    }
    const pagesGrid=group('');pagesGrid.id='pages';
    for(let j=1;j<=20;j++){
      const n=chapter*20+j,r=entry(n);
      const b=button(n,()=>openLevel(n,true,picking),pagesGrid);
      b.dataset.level=n;
      if(n===mode&&picking===!!level.flowers)b.classList.add('current');
      if(r){
        const small=document.createElement('small');
        small.textContent='★'.repeat(Math.min(3,Math.max(0,Number(r.stars)||0)));b.append(small);
        b.title=t('best')+' '+r.moves;
      }
    }
    const row=group();
    button(dailyLabel(),()=>openLevel(0),row).id='dailyEntry';
    if(L.valid(saveData.own))button(t('custom'),()=>openLevel(-1),row);
    button(t('edit'),()=>{closeSheet();enterEditor()},row);
  }
  function pages(){
    browseFlowers=mode>0?!!level.flowers:saveData.flowers===true;
    chapter=Math.floor(((mode>0?mode:saveData.lastMain||1)-1)/20);
    if(!Number.isInteger(chapter)||chapter<0||chapter>4)chapter=0;
    openSheet('levels');
  }
  function enterEditor(){
    if(replaying)openLevel(mode,false);
    cancelTimers();
    draft=JSON.parse(JSON.stringify(L.valid(saveData.own)?saveData.own:L.blank()));
    tool='#';action=null;paint();
  }
  function editTools(){
    const area=$('tools');area.replaceChildren();
    for(const k of ['B','H','#','I','P','S','G','M','.']){
      const b=document.createElement('button');b.innerHTML=icon(k);
      b.title=t(keyName(k));b.setAttribute('aria-label',b.title);
      b.classList.toggle('chosen',k===tool);b.setAttribute('aria-pressed',String(k===tool));b.dataset.tool=k;
      b.onclick=()=>{tool=k;paint()};area.append(b);
    }
    const b=document.createElement('button');b.textContent='↶';b.title=t('undo');b.setAttribute('aria-label',b.title);b.disabled=!editHistory.length;
    b.onclick=()=>{draft=editHistory.pop();paint()};area.append(b);
    const line=document.createElement('div');line.className='actions line';area.append(line);
    for(const [name,fn] of [['cancel',()=>{draft=null;editHistory=[];paint()}],['clear',()=>{remember();draft=L.blank();paint()}],['save',playDraft]]){
      const btn=document.createElement('button');btn.textContent=t(name);btn.onclick=fn;btn.classList.toggle('primary',name==='save');line.append(btn);
    }
  }
  let editHistory=[];
  function remember(){editHistory.push(JSON.parse(JSON.stringify(draft)));if(editHistory.length>80)editHistory.shift()}
  function setCell(e){
    const pt=board.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;
    const loc=pt.matrixTransform(board.getScreenCTM().inverse());
    const i=loc.y>=449?1:0,y=loc.y-i*449;
    if(loc.x<0||loc.x>=600||y<0||y>=400)return;
    const p=Math.floor(y/100)*6+Math.floor(loc.x/100);
    if(p===draft.start[i]||p===draft.home[i]){$('message').textContent=t('lock');return}
    remember();
    if(tool==='B')draft.start[i]=p;
    if(tool==='H')draft.home[i]=p;
    const g=[...draft.tiles[i]];
    g[p]=tool==='H'||tool==='B'||g[p]===tool?'.':tool;draft.tiles[i]=g.join('');
    paint();
  }
  function playDraft(){
    const combined=draft.tiles.join('');
    if(!L.valid(draft)||combined.includes('G')!==combined.includes('S')){$('message').textContent=t('invalid');return}
    if(!L.search(draft)){$('message').textContent=t('bad');return}
    if(JSON.stringify(saveData.own)!==JSON.stringify(draft))delete saveData.best[-1];
    saveData.own=draft;editHistory=[];openLevel(-1,false);
  }
  $('stage').addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||sheet.open||replaying)return;
    action={id:e.pointerId,x:e.clientX,y:e.clientY};
    $('stage').setPointerCapture(e.pointerId);
  });
  function direction(e){
    const x=e.clientX-action.x,y=e.clientY-action.y;
    if(Math.max(Math.abs(x),Math.abs(y))<12)return null;
    return Math.abs(x)>Math.abs(y)?(x>0?1:3):(y>0?2:0);
  }
  $('stage').addEventListener('pointermove',e=>{
    if(action?.id!==e.pointerId||draft||isWin())return;
    const d=direction(e);if(d!==preview)aim(d);
  });
  $('stage').addEventListener('pointerup',e=>{
    if(action?.id!==e.pointerId)return;
    const d=direction(e);action=null;aim(null);
    if(draft){if(d===null)setCell(e)}
    else if(isWin())openSheet('win');
    else if(d!==null)move(d);
  });
  $('stage').addEventListener('pointercancel',()=>{action=null;aim(null)});
  for(const b of document.querySelectorAll('.dir')){
    const d=+b.dataset.d;
    b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true" style="transform:rotate(${d*90}deg)"><path d="M4 12 12 4 20 12M12 5V21"/></svg>`;
    b.onpointerdown=e=>{if(e.isPrimary&&!isWin()&&!replaying)aim(d)};
    b.onpointercancel=b.onpointerleave=()=>{if(preview===d)aim(null)};
    b.onclick=()=>{if(isWin()&&!replaying)openSheet('win');else move(d)};
  }
  $('reset').onclick=()=>openLevel(mode,false);
  $('undo').onclick=undo;$('hint').onclick=hint;
  $('help').onclick=()=>openSheet('help');$('close').onclick=closeSheet;
  $('today').onclick=()=>{
    if(isWin()&&!replaying) return mode>0&&mode<100?openLevel(mode+1):pages();
    mode===0?pages():openLevel(0);
  };
  $('levels').onclick=pages;$('edit').onclick=enterEditor;
  sheet.addEventListener('cancel',()=>{dialogType=''});
  document.addEventListener('keydown',e=>{
    if(sheet.open||e.ctrlKey||e.altKey||e.metaKey||draft)return;
    const k=e.key.toLowerCase(),d=['arrowup','arrowright','arrowdown','arrowleft','w','d','s','a'].indexOf(k);
    if(d>=0){e.preventDefault();if(!e.repeat)move(d%4)}
    else if(k==='z')undo();
    else if(k==='r')openLevel(mode,false);
    else if(k==='h')hint();
  });
  const dailyLabel=()=>t('today')+(saveData.best[idFor(0)]?' ★':'');
  window.BooplandDay?.onChange(()=>{
    const entry=$('dailyEntry');
    if(entry)entry.textContent=dailyLabel();
  });
  window.addEventListener('boopland:languagechange',()=>{paint();if(sheet.open)openSheet(dialogType)});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){action=null;aim(null)}});
  if(saveData.last===0&&saveData.day!==idFor(0))saveData.last=saveData.lastMain||1;
  openLevel(window.BooplandFeed ? window.BooplandFeed.pick(100) + 1 : (saveData.last??1),true,!window.BooplandFeed && saveData.flowers===true);
})();
