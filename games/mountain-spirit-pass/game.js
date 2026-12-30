(() => {
'use strict';
const {Battle,dt,maps,stats,dist,beasts,prices,costs}=SpiritPass;
const $=q=>document.querySelector(q),t=BooplandI18n.t;
const canvas=$('#board'),scene=new SpiritScene(canvas),dialog=$('#dialog'),sheet=$('#sheet');
const glyphs={
  mark:'<path fill="#af4431" stroke="#9f4232" d="M3 2Q8 1 21 2L22 21Q14 22 2 21Z"/><path stroke="#fff0c7" stroke-width="1.4" d="M6 10L11 5 18 10M6 12H18M8 13V18M16 13V18M12 14V18"/>',
  life:'<path stroke="#8a3829" fill="#d86648" d="M12 21Q-2 11 3 5Q7 1 12 7Q18 1 21 6Q24 12 12 21Z"/><path d="M6 9Q6 7 8 7" stroke="#ffe9c2"/>',
  coin:'<circle cx="12" cy="12" r="9.8" fill="#efb34f" stroke="#98632b"/><path d="M9 9H15V15H9Z" fill="#fff1c7" stroke="#a06a32"/><path d="M5 9Q7 5 11 5" stroke="#ffe5a2"/>',
  flag:'<path d="M5 22V3M6 4Q10 1 16 4L21 3L18 8L21 13Q17 15 13 13Q10 11 6 13Z" fill="#c85c3c" stroke="#8f432d"/><path d="M9 6v4M12 6V9" stroke="#f9d9a0"/>',
  down:'<path d="M5 9L12 16L19 9"/>',back:'<path d="M20 12H4L11 5M4 12L11 19"/>',
  play:'<path d="M6 4L20 12L6 20Z" fill="currentColor"/>',pause:'<path d="M8 5V19M16 5V19" stroke-width="4"/>',
  close:'<path d="M6 6L18 18M18 6L6 18"/>',next:'<path d="M9 5L16 12L9 19"/>',
  help:'<circle cx="12" cy="12" r="9.3"/><path d="M9 9C9 5 16 5 15 9Q15 11 12 12V13M12 17V17.2"/>',
  reset:'<path d="M4 10A8 8 0 1 1 5 17M4 4V10H10"/>',
  on:'<path d="M3 9H7L12 5V19L7 15H3ZM16 9Q19 12 16 15M19 6Q25 12 19 18"/>',
  off:'<path d="M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15"/>'
};
function icon(key,svg=document.createElementNS('http://www.w3.org/2000/svg','svg')){
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  svg.innerHTML=glyphs[key];return svg;
}
document.querySelectorAll('[data-icon]').forEach(el=>icon(el.dataset.icon,el));
function node(tag,text='',cls=''){
  const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el;
}
function btn(text,fn,cls){
  const a=node('button',text,cls);a.onclick=fn;return a;
}
function pic(k){
  const el=node('canvas');el.height=el.width=160;
  el.setAttribute('aria-hidden','true');SpiritInk.portrait(el,k);return el;
}
const key='boopland.mountain-spirit-pass.v1';
const feed=window.BooplandFeed;
let mem={},storage,saveOK=true;
try{
  storage=feed?.storage??window.BooplandStorage??localStorage;
  const data=JSON.parse(storage.getItem(key));
  if(data&&typeof data==='object'&&!Array.isArray(data))mem=data;
}catch{saveOK=!!storage;}
function scores(list){
  return maps.map((_,i)=>[1,2,3].includes(list?.[i])?list[i]:0);
}
const marks=[scores(mem.stars),scores(mem.elite)];
let speed=[1,2,3].includes(mem.speed)?mem.speed:1,sound=mem.sound!==false;
const start=feed?.pick(maps.length)??(maps[mem.run?.id]?.id??0);
function restore(){
  try{
    const s=mem.run,map=maps[start];
    if(s&&s.id===start&&typeof s.hard==='boolean'&&s.hp>=0&&s.hp<=10&&s.hero&&Number.isFinite(s.hero.x)&&
      ['active','ready','lost','won'].includes(s.phase)&&Number.isInteger(s.wave)&&s.wave>=0&&
      s.wave<=map.waves.length&&(s.phase!=='ready'||s.wave<map.waves.length)&&Number.isFinite(s.gold)&&
      Array.isArray(s.towers)&&s.towers.length===map.pads.length&&s.towers.every(a=>!a||prices[a.type]&&a.level>=1&&a.level<=3&&(a.type!==1||a.rally))&&
      Array.isArray(s.queue)&&Array.isArray(s.enemies)&&[...s.queue,...s.enemies].every(e=>beasts[e.key]&&map.paths[e.lane])){
      return new Battle(start,s.hard,s);
    }
  }catch{}
  return new Battle(start);
}
let b=restore(),s=b.s,paused=s.phase==='active',view='',mode=+s.hard,pending=null;
let dirty=true,selection='',lastHint='',lastScout='',lastWave='',lastDisplay='',lastNotice='',noticeTimer=0;
const ui={site:-1,card:-1,mode:'',aim:null};
// A dormant tab must never roll back another tab's run or sound setting.
// Compare with this tab's own checkpoint first. Merge independent settings
// and the best stars; only a player action can take over a newer battle.
let checkpoint=JSON.stringify(s),seenRun=JSON.stringify(mem.run),seenSpeed=speed,seenSound=sound;
function save(passive=false){
  if(!storage)return;
  const run=JSON.stringify(s);
  if(run===checkpoint&&seenSpeed===speed&&seenSound===sound)return;
  try{
    let latest;
    try{latest=JSON.parse(storage.getItem(key));}catch{}
    const other=latest?.run,external=other&&JSON.stringify(other)!==seenRun;
    if(passive&&external)return;
    for(const [i,k] of ['stars','elite'].entries()){
      const best=scores(latest?.[k]);
      marks[i]=marks[i].map((v,j)=>Math.max(v,best[j]));
    }
    const next={run:external&&run===checkpoint?other:s,stars:marks[0],elite:marks[1],
      sound:seenSound===sound&&typeof latest?.sound==='boolean'?latest.sound:sound,
      speed:seenSpeed===speed&&[1,2,3].includes(latest?.speed)?latest.speed:speed};
    storage.setItem(key,JSON.stringify(next));
    checkpoint=run;seenRun=JSON.stringify(next.run);seenSpeed=speed;seenSound=sound;saveOK=true;
  }catch{saveOK=false;}
}
let audioCtx,lastSound=0;
function ping(k){
  if(!sound||document.hidden)return;
  try{
    const ctx=audioCtx;if(!ctx||ctx.state!=='running')return;
    const freq={tap:580,build:330,arrow:1180,slash:225,bolt:108,wind:550,clang:370,loss:138,coin:740,won:890,lost:127}[k];
    if(!freq)return;
    if(['arrow','coin','slash','clang'].includes(k)&&ctx.currentTime-lastSound<.12)return;
    lastSound=ctx.currentTime;
    const osc=ctx.createOscillator(),vol=ctx.createGain(),n=ctx.currentTime;
    const len=['bolt','won','lost'].includes(k)?.36:k==='arrow'?.05:.092;
    osc.type=k==='bolt'||k==='slash'?'triangle':'sine';
    osc.frequency.setValueAtTime(freq,n);osc.frequency.exponentialRampToValueAtTime(freq*(['won','build','coin'].includes(k)?1.65:.42),n+len);
    vol.gain.setValueAtTime(.0001,n);vol.gain.exponentialRampToValueAtTime(.055,n+.006);vol.gain.exponentialRampToValueAtTime(.0001,n+len);
    osc.connect(vol);vol.connect(ctx.destination);osc.start();osc.stop(n+len+.01);
  }catch{}
}
function unlockAudio(){
  if(!sound)return;
  try{audioCtx??=new (window.AudioContext||window.webkitAudioContext)();if(audioCtx.state==='suspended')audioCtx.resume().catch(()=>{});}catch{}
}
window.addEventListener('pointerdown',unlockAudio);
function fit(){
  const box=$('#field').getBoundingClientRect(),w=Math.max(1,Math.min(box.width,box.height*640/560)),h=w*560/640;
  $('#paper').style.width=w+'px';$('#paper').style.height=h+'px';
  const density=Math.min(3,Math.max(1.6,window.devicePixelRatio||1));
  const width=Math.round(density*w),height=Math.round(density*h);
  if(canvas.width!==width||canvas.height!==height){
    canvas.width=width;canvas.height=height;
    scene.paint(b,ui,0);
  }
  invalidate();
}
new ResizeObserver(fit).observe($('#field'));window.addEventListener('resize',fit);
function resetSelection(){Object.assign(ui,{site:-1,card:-1,mode:'',aim:null});invalidate();}
function note(k){
  lastNotice=k;
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>{$('#notice').hidden=true},1800);
  $('#notice').hidden=false;$('#notice').textContent=t(k);
}
function change(){
  invalidate();render();save();
}
function selectCard(i){
  if(ended())return show('result');
  if(s.gold<prices[i])return note('poor');
  ui.mode='';
  if(ui.site>=0&&!s.towers[ui.site]){
    b.construct(ui.site,i);resetSelection();
  }else{
    ui.site=-1;ui.card=ui.card===i?-1:i;
  }
  change();
}
function selectSite(i){
  if(ended())return show('result');
  if(i<0)return;
  if(ui.card>=0&&!s.towers[i]){
    if(!b.construct(i,ui.card))note('poor');
    resetSelection();
  }else{
    resetSelection();ui.site=i;
  }
  change();
}
function action(name){
  if(ended())return show('result');
  if(name==='move'&&s.hero.cool||name==='cast'&&(s.phase!=='active'||s.storm>0))return;
  const prev=ui.mode,old=ui.site;
  resetSelection();
  if(prev!==name){ui.mode=name;if(name==='rally')ui.site=old;}
  change();
}
function coords(e){
  const r=canvas.getBoundingClientRect();
  return {x:(e.clientX-r.left)*640/r.width,y:(e.clientY-r.top)*560/r.height};
}
function tap(p){
  if(ended()){show('result');return;}
  if(ui.mode){
    const ok=ui.mode==='rally'?b.rally(ui.site,p):ui.mode==='move'?b.move(p):b.cast(p);
    if(!ok){note(ui.mode==='move'?'road':'rally');return;}
    resetSelection();change();return;
  }
  let near=-1,best=Math.min(53,Math.max(41,24*640/canvas.clientWidth));
  b.map.pads.forEach((a,i)=>{
    const d=dist(p,{x:a.x,y:a.y-(s.towers[i]?9:0)});
    if(d<best){best=d;near=i;}
  });
  if(near>=0)selectSite(near);
  else if(dist(p,s.hero)<40)action('move');
  else {resetSelection();change();}
}
canvas.addEventListener('click',e=>tap(coords(e)));
canvas.addEventListener('pointermove',e=>{if(ui.mode){ui.aim=coords(e);invalidate();}});
canvas.addEventListener('pointerleave',()=>{ui.aim=null;invalidate();});
function ended(){return ['won','lost'].includes(s.phase);}
function go(){
  if(ended())return show('result');
  if(s.phase==='ready'){
    b.launch();resetSelection();paused=false;
  }else paused=!paused;
  last=0;ping('tap');change();
}
function getHint(){
  const u=s.towers[ui.site];
  if(ui.mode)return t(({rally:'rally',move:'road',cast:'thunder'})[ui.mode]);
  if(u){
    const caption=t('unit'+u.type)+'  '+['','I','II','III'][u.level]+'  ·  ';
    if(u.type!==1&&u.priority&&u.priority!=='smart'&&b.priorities(u).includes(u.priority)){
      return caption+'↻ '+t(u.priority)+(u.branch?'  ·  '+t((u.branch===1?'a':'b')+u.type):'');
    }
    return caption+(u.level===1?t('info'+u.type):t((u.branch===1?'a':'b')+u.type)+'  ·  '+t((u.branch===1?'aa':'bb')+u.type));
  }
  if(ui.card>=0)return t('info'+ui.card)+'  → ＋';
  if(ui.site>=0)return t('place');
  if(ended())return t(s.phase);
  if(s.enemies.some(e=>e.warn))return t('change');
  if(s.fog&&!s.storm)return t('mist');
  if(s.phase==='active'){
    if(!s.hero.cool)return t('active');
    if(!s.storm)return t('cast')+' → '+t('thunder');
    return t('kills')+' '+s.kills+'  ·  '+t('health')+' '+s.hp+'/10';
  }
  if(s.wave)return t('clear');
  if(!s.id&&s.towers.filter(Boolean).length<3)return t('intro');
  if(s.id>0&&s.gold===b.map.gold)return t('note'+['f','r','w','m','b','h','k','w','k','k'][s.id]);
  if(s.gold<65)return t('ready');
  return t('build');
}
function cardButton(text,price,fn,cls=''){
  const button=btn('',fn,cls);button.append(node('b',text));
  if(price!==null){
    const cost=node('small',String(price));cost.prepend(icon('coin'));button.append(cost);
    if(price>s.gold)button.setAttribute('aria-disabled','true');
  }
  return button;
}
function cards(){
  const grid=$('#cards'),u=s.towers[ui.site];
  const state=[ui.site,ui.card,u?.level,u?.branch,u?.priority,prices.map(v=>Number(v<=s.gold)),u&&costs[u.type][u.level-1]<=s.gold].join('|');
  if(selection===state)return;
  selection=state;grid.replaceChildren();grid.className=u?'up':'';
  if(!u){
    prices.forEach((cost,i)=>{
      const a=cardButton(t('unit'+i),cost,()=>selectCard(i));
      a.prepend(pic(i));a.dataset.unit=i;a.title=t('info'+i);a.setAttribute('aria-pressed',String(ui.card===i));
      grid.append(a);
    });
  }else{
    if(u.level===3){
      const full=btn(t('max'),null,'wide maxed');full.disabled=true;grid.append(full);
    }else{
      for(const branch of (u.level===2?[u.branch]:[1,2])){
        const which=branch===1?'a':'b';
        const button=cardButton(t(which+u.type)+(u.level===2?' III':''),costs[u.type][u.level-1],()=>{
          if(!b.upgrade(ui.site,branch))return note('poor');
          change();
        },u.level===2?'wide':'');
        button.dataset.branch=branch;
        button.insertBefore(node('span',t(which+which+u.type)),button.lastChild);
        grid.append(button);
      }
    }
    if(u.type===1){
      const post=btn(t('repost'),()=>action('rally'),'half');post.id='post';grid.append(post);
    }else{
      const mode=b.priorities(u).includes(u.priority)?u.priority:'smart';
      const target=btn('↻ '+t(mode),()=>{
        if(b.retarget(ui.site)){change();$('#priority')?.focus({preventScroll:true});}
      },'half');
      target.id='priority';target.title=t('priorityHelp');grid.append(target);
    }
    const sell=cardButton(t('sell'),'+ '+Math.floor(u.cost*.75),()=>show('sell'),'sell half');
    sell.id='sell';grid.append(sell);
  }
}
function waveIndex(){return Math.min(b.map.waves.length-1,s.phase==='ready'?s.wave:s.wave-1);}
function scouting(){
  const id=s.id+':'+waveIndex();
  if(id===lastScout)return;
  lastScout=id;
  const wave=b.map.waves[waveIndex()],all=wave.join('').replaceAll('.','');
  $('#lineup').replaceChildren();
  for(const key of new Set(all)){
    const part=node('div');part.append(pic(key),node('small',String(all.split(key).length-1)));
    $('#lineup').append(part);
  }
  $('#wave strong').textContent=t('wave',{n:(waveIndex()+1)+' / '+b.map.waves.length});
}
function render(){
  cards();scouting();
  for(const id of ['gold','hp'])if($('#'+id).textContent!==String(s[id]))$('#'+id).textContent=s[id];
  const hint=getHint();
  if(hint!==lastHint){lastHint=hint;$('#hint').textContent=hint;}
  $('#cancel').hidden=ui.card===-1&&ui.site===-1&&!ui.mode;
  const state=[s.id,s.hard,s.phase,paused,speed,sound].join();
  if(lastWave!==state){
    lastWave=state;
    $('#pause').hidden=!paused;
    $('#speed').textContent=speed+'×';
    $('#chapter span').textContent=(s.hard?'✦ ':'')+(s.id+1)+' · '+t('map'+s.id);
    $('#chapter').title=t('campaign');
    $('#go').classList.toggle('running',s.phase==='active'&&!paused);
    const label=ended()?s.phase:s.phase==='ready'?'go':paused?'resume':'pause';
    $('#go').replaceChildren(icon(label==='pause'?'pause':'play'),node('span',t(label)));
    $('#audio').replaceChildren(icon(sound?'on':'off'));
    $('#audio').title=t(sound?'mute':'sound');$('#audio').setAttribute('aria-label',$('#audio').title);
  }
  const display=[ui.mode,Math.ceil(s.hero.cool),Math.ceil(s.storm),s.phase].join();
  if(lastDisplay!==display){
    lastDisplay=display;
    for(const [name,delay] of [['move',s.hero.cool],['cast',s.storm]]){
      const button=$('#'+name);
      button.setAttribute('aria-pressed',String(ui.mode===name));
      button.setAttribute('aria-disabled',String(delay>0||name==='cast'&&s.phase!=='active'));
      button.querySelector('span').textContent=t(name)+(delay?' '+Math.ceil(delay):'');
    }
  }
}
function close(){
  if(dialog.open)dialog.close();
  view='';invalidate();
}
function restart(id,hard){
  close();b=new Battle(id,!!hard);s=b.s;
  scene.fx=[];paused=false;resetSelection();
  $('#notice').hidden=true;selection=lastScout=lastDisplay=lastWave='';
  change();
}
function header(msg){sheet.append(node('h2',msg));}
function para(msg){sheet.append(node('p',msg));}
function unit(k,name,desc){
  const el=node('div','','unit'),words=node('div');
  words.append(node('b',name),document.createTextNode(desc));el.append(pic(k),words);sheet.append(el);
}
function stars(n){return '★'.repeat(n)+'☆'.repeat(3-n);}
function show(name){
  view=name;sheet.replaceChildren();sheet.className='';sheet.scrollTop=0;
  if(view==='guide'){
    header(t('guide'));para(t('goal'));para(t('build'));para(t('rules'));para(t('priorityHelp'));
    for(let i=0;i<4;i++){
      unit(i,t('unit'+i),t('info'+i));
      const details=node('details');
      details.append(node('summary',t('a'+i)+'  /  '+t('b'+i)));
      const table=node('table'),head=node('tr');
      head.append(node('th',t('unit'+i)),...['power','interval','reach',...(i===1?['stamina','block']:[])].map(k=>node('th',t(k))));
      table.append(head);
      for(const [branch,level] of [[0,1],[1,2],[1,3],[2,2],[2,3]]){
        const data=stats({type:i,level,branch}),tr=node('tr');
        tr.append(node('td',(branch?t((branch===1?'a':'b')+i)+' ':'')+['','I','II','III'][level]));
        for(const value of [data.dmg,data.delay+'″',data.range,...(i===1?[data.guard,data.cap]:[])]){
          const cell=node('td',String(value));
          cell.dataset.label=head.children[tr.childElementCount].textContent;
          tr.append(cell);
        }
        table.append(tr);
      }
      details.append(table,node('p',t('a'+i)+' · '+t('aa'+i)),node('p',t('b'+i)+' · '+t('bb'+i)));
      sheet.append(details);
    }
    unit(4,t('move')+' · 8″',t('road'));unit(5,t('cast')+' · 19″',t('thunder'));
    para(t('stars'));para(t('keys'));
  }else if(view==='scout'){
    header($('#wave strong').textContent+' · '+t('scout'));
    const wave=b.map.waves[waveIndex()];
    para(t('order'));
    for(const [i,list] of wave.entries()){
      const line=node('div','','sequence');
      line.append(node('b','ABC'[i]));
      for(const k of list){
        const token=k==='.'?node('span','·'):pic(k);
        if(k!=='.'){token.title=t('mob'+k);token.removeAttribute('aria-hidden');token.setAttribute('aria-label',token.title);}
        line.append(token);
      }
      sheet.append(line);
    }
    for(const k of new Set(wave.join('').replaceAll('.',''))){
      unit(k,t('mob'+k)+'   ·   −'+beasts[k][3]+' ♥',t('note'+k));
    }
  }else if(view==='campaign'){
    header(t('campaign')+'  ·  '+marks[mode].reduce((a,v)=>a+v,0)+'/30 ★');
    const row=node('div','','row');sheet.append(row);
    for(let i=0;i<2;i++)row.append(btn(t(i?'elite':'normal'),()=>{mode=i;show(view);},i===mode?'selected':''));
    para(t(mode?'hardHint':'stars'));
    const grid=node('div','','chapters');sheet.append(grid);
    for(const {id} of maps){
      const selected=s.id===id&&Number(s.hard)===mode;
      const a=btn((id+1)+' · '+t('map'+id),()=>{
        if(selected&&!ended()){close();return;}
        if(!ended()&&(s.wave||s.gold!==b.map.gold)){
          pending={id,hard:mode};show('switch');
        }else restart(id,mode);
      },selected?'selected':'');
      a.dataset.map=id;
      a.disabled=mode?!marks[0][id]:!!(id&&!marks[0][id-1]&&!marks[0][id]&&id!==s.id&&!(feed&&id===start));
      const mini=node('canvas');mini.width=112;mini.height=88;
      const c=mini.getContext('2d');c.scale(.17,.15);c.lineJoin='round';c.lineCap='round';
      for(const path of maps[id].paths){
        c.beginPath();for(const p of path.nodes)c.lineTo(p.x,p.y);
        c.lineWidth=29;c.strokeStyle=a.disabled?'#bcaf97':'#c08a55';c.stroke();
        c.fillStyle=a.disabled?'#90836e':'#bb4934';c.beginPath();c.arc(path.nodes[0].x,path.nodes[0].y,29,0,Math.PI*2);c.fill();
      }
      c.fillStyle=a.disabled?'#90836e':'#306853';c.fillRect(550,230,88,93);
      a.prepend(mini);
      a.append(node('span',a.disabled?'—':stars(marks[mode][id]),'stars'));
      if(a.disabled)a.title=t('locked');
      grid.append(a);
    }
    para(feed?.saveNote||t(saveOK?'save':'noSave'));
  }else if(view==='result'){
    sheet.className='result';
    const win=s.phase==='won',last=s.id===maps.length-1;
    sheet.append(pic(win?4:'k'));
    header(t(win&&last&&marks[+s.hard].every(Boolean)?'complete':s.phase));
    if(win)sheet.append(node('div',stars(award()),'stars'));
    para((s.id+1)+' · '+t('map'+s.id)+'  ·  '+t('wave',{n:s.wave+'/'+b.map.waves.length}));
    para(t('health')+' '+s.hp+'/10    ·    '+t('kills')+' '+s.kills);
    if(!win)para(t('rules'));
    const pick=()=>{mode=+s.hard;show('campaign');};
    if(win&&!last&&(!s.hard||marks[0][s.id+1]))sheet.append(btn(t('next'),()=>restart(s.id+1,s.hard),'primary'));
    else if(win)sheet.append(btn(t('campaign'),pick,'primary'));
    else sheet.append(btn(t('retry'),()=>restart(s.id,s.hard),'primary'));
    const row=node('div','','row');
    if(win)row.append(btn(t('retry'),()=>restart(s.id,s.hard)));
    else row.append(btn(t('guide'),()=>show('guide')));
    if(win&&last)row.append(btn(t(s.hard?'normal':'elite'),()=>restart(s.id,!s.hard)));
    else row.append(btn(t('campaign'),pick));
    sheet.append(row);
  }else{
    const sale=view==='sell';
    header(sale?t('sell')+' · '+t('unit'+s.towers[ui.site].type)+'  +'+Math.floor(s.towers[ui.site].cost*.75):t(view==='reset'?'resetAsk':'switchAsk'));
    const row=node('div','','row');
    row.append(btn(t('close'),close),btn(sale?t('sell'):view==='reset'?t('retry'):t('go'),()=>{
      if(sale){b.sell(ui.site);resetSelection();close();change();}
      else if(view==='reset')restart(s.id,s.hard);
      else restart(pending.id,pending.hard);
    },'primary'));sheet.append(row);
  }
  const back=node('a',t('common.back'));back.href=BooplandI18n.withLanguage('../../games.html');sheet.append(back);
  if(!dialog.open)dialog.showModal();
  if(view==='guide'){
    $('#close').focus({preventScroll:true});
    sheet.scrollTop=0;
  }
}
function award(){return s.hp===10?3:s.hp>=7?2:1;}
function settle(){
  resetSelection();paused=false;
  if(s.phase==='won')marks[+s.hard][s.id]=Math.max(marks[+s.hard][s.id],award());
  if(ended()){ping(s.phase);show('result');}
  change();
}
$('#close').onclick=close;
dialog.oncancel=e=>{e.preventDefault();close();};
$('#reset').onclick=()=>show('reset');
$('#chapter').onclick=()=>{mode=+s.hard;show('campaign');};
$('#help').onclick=()=>show('guide');
$('#wave').onclick=()=>show('scout');
$('#go').onclick=go;
$('#speed').onclick=()=>{speed=speed%3+1;change();};
$('#audio').onclick=()=>{sound=!sound;unlockAudio();if(sound)ping('tap');change();};
$('#cancel').onclick=()=>{resetSelection();change();};
$('#move').onclick=()=>action('move');
$('#cast').onclick=()=>action('cast');
SpiritInk.portrait($('#move canvas'),4);SpiritInk.portrait($('#cast canvas'),5);
window.addEventListener('keydown',e=>{
    if(e.key===' '&&e.target.closest?.('a,button'))return;
  if(view||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
  const k=e.key.toLowerCase();
  unlockAudio();
  if(k===' ')go();
  else if(k==='escape'){resetSelection();change();}
  else if(k==='q'||k==='e')action(k==='q'?'move':'cast');
  else if(['1','2','3','4'].includes(k))selectCard(Number(k)-1);
  else if(k.startsWith('arrow')){
    const step=k==='arrowleft'||k==='arrowup'?-1:1;
    const origin=ui.site<0&&step<0?0:ui.site;
    ui.site=(origin+step+s.towers.length)%s.towers.length;
    ui.mode='';canvas.focus();change();
  }else if(k==='enter'&&e.target===canvas&&ui.site>=0)selectSite(ui.site);
  else return;
  e.preventDefault();
});
window.addEventListener('boopland:languagechange',()=>{
  lastScout=selection=lastWave=lastDisplay=lastHint='';
  render();if(view)show(view);
  if(lastNotice)$('#notice').textContent=t(lastNotice);
  fit();
});
let last=0,acc=0,lastSave=0,painted=0;
function leave(){
  if(s.phase==='active')paused=true;
  save(true);last=0;render();invalidate();
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)leave();else{last=0;invalidate();}
});
window.addEventListener('blur',leave);
window.addEventListener('pagehide',leave);
window.addEventListener('pageshow',()=>{last=0;invalidate();});
let scheduled=false,idleTimer=0;
function wake(){
  if(scheduled||document.hidden)return;
  if(idleTimer){clearTimeout(idleTimer);idleTimer=0;}
  scheduled=true;
  requestAnimationFrame(frame);
}
function invalidate(){dirty=true;wake();}
function frame(now){
  scheduled=false;
  if(document.hidden)return;
  const delta=last?Math.min(.15,(now-last)/1000):0;last=now;
  const running=!view&&!paused&&s.phase==='active';
  if(running){
    acc+=delta*speed;
    while(acc>=dt){
      b.step();acc-=dt;
      if(s.phase!=='active'){acc=0;settle();break;}
    }
    if(now-lastSave>1800){save(true);lastSave=now;}
    render();
  }
  if(dirty||running||(!view&&!paused&&(scene.fx.length||!scene.reduced.matches&&now-painted>65))){
    for(const ev of b.events)ping(ev.kind);
    scene.paint(b,ui,paused||view?0:Math.min(.11,(now-painted)/1000));
    dirty=false;painted=now;
  }
  if(view||paused)return;
  if(s.phase==='active'||scene.fx.length)wake();
  else if(!scene.reduced.matches)idleTimer=setTimeout(wake,60);
}
scene.reduced.addEventListener('change',invalidate);
fit();render();if(ended())show('result');
})();
