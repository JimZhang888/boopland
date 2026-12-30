(() => {
'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const {boards,action,initial,step,solve,replay,height,shift,floor,danger}=Mender;
const t=(k,v)=>BooplandI18n.t('time-mender.'+k,v);
const icons={
  back:'M12 5 4 12l8 7M4 12l16 .3',
  help:'M21.5 12A9.5 9.5 0 1 1 2.5 12a9.5 9.5 0 0 1 19 0M9 9q.4-3.1 3.4-3t3 3c0 3-3.4 2-3.4 5m0 3v.3',
  pause:'M6 4h3l-.2 16H6zM15 4l3 .2L18 20h-3z',
  levels:'M3 4q5-2 9 1 5-3 9-1v16q-5-2-9 1-5-3-9-1zM12 5v16M6 9l3 1m6-1 3-1',
  medal:'M9 2h6m-3 0v3M4 13a8 8 0 1 1 16 .3A8 8 0 0 1 4 13M12 9v4l3 2',
  gear:'M10 2h4l.5 3 2 .8 2.5-1.4 2 3-2.2 2 .5 1.6 2.7.4v3l-3 .5-1 2 1.5 2.1-3 2-2-2-2 .4-.5 2.6H9l-.5-3-2-1-2.5 1-2-3 2-2-.2-2L1 11V8l3-.3 1-2L4 4l3-2 2 2zM9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0',
  reverse:'M12 5 2 12l10 7zM22 5l-10 7 10 7z',
  hold:'M6 5h4l-.2 14H6zM14 5h4l.2 14H14z',
  tick:'M6 4 19 12 6 20z',
  fast:'M2 5l10 7-10 7zM12 5l10 7-10 7z',
  undo:'M10 4 3 11l7 6v-4q8-1 10 7 3-12-10-12z',
  hint:'M9 16c0-3-4-4-3.6-8a6.7 6.7 0 0 1 13.3 0c.3 4-4 5-4 8zM9 19h6m-5 3h4M10 9l2 2 2-2m-2 2v5',
  reset:'M4 9A8.6 8.6 0 1 1 4 16M4 3v6h6',
  close:'M6 6l12 12M18 6 6 18'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
$$('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
if(!window.BooplandProgress)return;
const localProgress=window.BooplandProgress({
  merge(next,other){
    if(other.v!==1||!Array.isArray(other.best))return;
    for(const [i,path] of other.best.slice(0,boards.length).entries()){
      if(!Array.isArray(path)||path.length>4096)continue;
      if(next.best[i]&&next.best[i].length<=path.length)continue;
      if(replay(boards[i],path)?.at(-1).status!=='win')continue;
      next.best[i]=path;
    }
  }
});
const key='boopland:time-mender:1',dlg=$('dialog'),buttons=$$('#actions button');
const par=boards.map(b=>solve(b,initial(b)).length),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let level=0,b,s,route=[],history,best=[],sel=0,shown=false,advice=null,mode='',target=0,anim,frame,hover=null,memory=false,ready=false;
let draft=null,queue=[];
const preview=()=>draft?Mender.rehearse(b,s,draft).at(-1):s;
function plan(){
  if(locked()||s.status)return;
  shown=false;hover=null;
  if(!draft){draft=[];return paint()}
  queue=draft;draft=null;
  if(queue.length)move(queue.shift());else paint();
}
function load(){
  try{
    const raw=(window.BooplandFeed?.storage ?? localProgress).getItem(key);
    if(!raw||raw.length>250000)return;
    const data=JSON.parse(raw);
    if(!data||data.v!==1||!Array.isArray(data.best))return;
    for(const [i,r] of data.best.slice(0,boards.length).entries()){
      if(Array.isArray(r)&&r.length<=4096&&replay(boards[i],r)?.at(-1).status==='win')best[i]=r;
    }
    if(!Number.isInteger(data.level)||!boards[data.level]||data.level>best.length)return;
    level=data.level;
    const routeLog=Array.isArray(data.route)&&data.route.length<=4096&&replay(boards[level],data.route);
    if(routeLog){
      // No valid input is possible after a forced loss on the last bridge.
      if(routeLog.length>1 && !solve(boards[level],routeLog.at(-2)))return;
      route=data.route;
      if(Number.isInteger(data.sel)&&data.sel>=0&&data.sel<boards[level].n)sel=data.sel;
    }
  }catch(e){if(!(e instanceof SyntaxError))memory=true}
}
function save(){
  try{
    (window.BooplandFeed?.storage ?? localProgress).setItem(key,JSON.stringify({v:1,best,level,route,sel}));memory=false;
  }catch{memory=true}
}
const locked=()=>!!mode||!!anim||!ready;
function settle(){
  if(s.status==='win'&&(!best[level]||route.length<best[level].length))best[level]=route.slice();
  advice=s.status?null:solve(b,s);
  if(!s.status&&!advice)s.status='stuck';
  save();
}
function start(restore=false){
  draft=null;queue=[];
  if(!restore){route=[];sel=0}
  b=boards[level];history=replay(b,route);s=history.at(-1);
  shown=false;hover=null;
  $('#objects').replaceChildren();
  b.pieces.forEach((o,i)=>{
    const bt=document.createElement('button');bt.value=i;
    bt.onclick=()=>choose(i);$('#objects').append(bt);
  });
  settle();paint();
  if(s.status)open(s.status);
}
function choose(i){
  if(locked()||!b.pieces[i])return;
  sel=i;shown=false;hover=null;save();paint();
}
const aid=k=>k===2?0:1+sel*3+(k===3?2:k);
const actionIndex=a=>a?[0,1,3][(a-1)%3]:2;
function desc(i,s=preview()){
  let o=b.pieces[i],age=s.t[i],y=height(o,age),next=height(o,shift(o.kind,age,1));
  return t(o.kind)+' '+(i+1)+' · '+(o.kind==='B'?(danger(b,s,i)==='flood'?t('flood'):t('a'+age))+' · '+t('height')+' '+y:y+' → '+next);
}
function note(){
  if(shown){
    const a=advice[0],[i]=action(a);
    return (i<0?'':t(b.pieces[i].kind)+' '+(i+1)+' · ')+t(buttons[actionIndex(a)].id);
  }
  if(level===0)return s.p&&s.t[0]===2?t('ride'):!route.length?t('first'):t('jump');
  if(level===1)return t('bridge');
  if(level===2)return t('water');
  if(level===3&&!s.p&&s.t[0]===3)return t('lift');
  if(level===4&&!route.length)return t('pick');
  if(level===5&&!route.length)return t('soak');
  if(danger(b,s,s.p)==='flood')return t('soak');
  if(b.pieces[s.p-1]?.kind==='B'&&s.t[s.p-1]===1)return t('bridge');
  if(b.pieces.some((o,i)=>o.gear>=0&&!(s.got&(1<<i))))return t('collect');
  return t(b.n===1?'jump':'pick');
}
function describe(){
  for(const e of $$('button[data-icon]')){
    e.title=t(e.id);e.setAttribute('aria-label',e.title);
  }
  buttons.forEach((e,k)=>{
    
    const d=['−1','0','+1','+2'][k];
    e.innerHTML='<b>'+icon(e.id)+d+'</b><span>'+t(e.id)+'</span>';
    e.title=e.getAttribute('aria-label')+' '+d;
    e.setAttribute('aria-label',e.title);
  });
}
function paint(){
  const s=preview(),n=level+1;
  const button=$('#plan');
  button.textContent=draft?draft.length?'▶ '+draft.length:'×':t('plan');
  button.title=draft?draft.length?t('resume'):t('close'):t('plan');
  button.setAttribute('aria-pressed',!!draft);button.disabled=!!anim;
  $('#levels b').textContent=n+' / '+boards.length;
  $('#levels').setAttribute('aria-label',t('levels')+' · '+t('level',{n}));
  $('#moves').textContent=t('moves',{n:route.length});
  $('#goal b').textContent=par[level];$('#goal').title=t('goal');$('#goal').setAttribute('aria-label',t('goal')+' '+par[level]);
  const count=b.pieces.filter(o=>o.gear>=0).length;
  $('#gears').hidden=!count;
  $('#gears b').textContent=b.pieces.filter((o,i)=>s.got&(1<<i)).length+'/'+count;
  $('#gears').title=t('gears');$('#gears').setAttribute('aria-label',t('gears')+' '+$('#gears b').textContent);
  $('#scene canvas').setAttribute('aria-label',t('landing',{p:s.p+1,y:floor(b,s),end:b.n+2,home:b.end}));
  $$('#objects button').forEach((e,i)=>{
    let o=b.pieces[i],age=s.t[i],y=height(o,age),next=height(o,shift(o.kind,age,1));
    let label=desc(i,s);
    if(o.gear>=0&&!(s.got&(1<<i)))label+=' · '+t('gears')+' '+o.gear;
    e.title=label;e.setAttribute('aria-label',label);e.setAttribute('aria-pressed',sel===i);
    const value=o.kind==='B'?[y+' ✓',y+' !',y+' ×',y+' ××'][age]:y+'→'+next;
    e.innerHTML='<span>'+value+'<i>'+Array.from({length:o.kind==='W'?6:4},(_,j)=>'<em class="'+(j===age?'active':'')+'"></em>').join('')+'</i></span>';
  });
  $('#message').textContent=s.status?t(s.status):draft?t('rehearse'):note();
  $('#message').classList.toggle('warn',!!s.status&&s.status!=='win');
  const active=b.pieces[sel],phase=s.t[sel],strip=$('#detail');
  strip.classList.toggle('tape',!!draft);
  if(draft){
    strip.replaceChildren();
    for(let j=0;j<4;j++){
      const mark=document.createElement('b'),id=draft[j];
      if(id!=null){
        const [i,d]=action(id);
        mark.textContent=i<0?'+1':(i+1)+'·'+(d===2?'+2':d);
        mark.title=(i<0?'':t(b.pieces[i].kind)+' '+(i+1)+' ')+t(buttons[actionIndex(id)].id)
      }
      strip.append(mark)
    }
  }else if(active.kind==='B')strip.textContent=desc(sel);
  else{
    strip.textContent=t(active.kind)+' '+(sel+1)+'  ·  ';
    for(let n=0;n<(active.kind==='W'?6:4);n++){
      const tick=document.createElement('span');
      tick.textContent=height(active,n);tick.classList.toggle('now',n===phase);strip.append(tick);
    }
    if(active.kind!=='T')strip.append(' ↺');
  }
  $('#undo').disabled=!draft&&!route.length;
  for(const button of $$('#objects button,#levels,#hint,#reset'))button.disabled=!!anim;
  $('#hint').disabled=!!draft||!!anim;
  $('#hint').setAttribute('aria-pressed',shown);
  buttons.forEach((e,k)=>{
    e.disabled=!!anim||draft?.length===4||!step(b,s,aid(k));
    e.classList.toggle('point',!draft&&!!(advice&&(shown||level===0&&!route.length)&&advice[0]===aid(k)));
  });
  Workshop.setButtons(b);draw();
}
function draw(){
  if(anim)Workshop.scene(b,s,sel,anim.prev,anim.f,anim.id);
  else {const view=preview();Workshop.scene(b,view,sel,view,1,0,hover)}
}
function runFrame(now){
  if(mode||!anim)return;
  anim.f=Math.min(1,anim.f+Math.max(0,now-anim.time)/anim.duration);
  anim.time=now;draw();
  if(anim.f<1)frame=requestAnimationFrame(runFrame);
  else{
    anim=null;$('#scene').removeAttribute('aria-busy');paint();
    if(s.status){queue=[];open(s.status)}
    else if(queue.length)move(queue.shift());
  }
}
function move(id){
  if(locked())return;
  if(draft){
    if(Mender.rehearse(b,s,draft.concat(id))){draft.push(id);hover=null;paint()}
    return
  }
  const next=step(b,s,id);if(!next)return;
  anim={id,prev:s,f:0,time:performance.now(),duration:reduce.matches?1:next.p!==s.p||next.status?520:345};
  $('#scene').setAttribute('aria-busy','true');
  s=next;route.push(id);history.push(s);shown=false;hover=null;
  // Maintain a replayable save even after thousands of looping moves.
  if(route.length>4096){
    const seen=new Map();
    for(let j=0;j<history.length;j++){
      let code=Mender.key(history[j]);
      if(seen.has(code)){
        let i=seen.get(code);route.splice(i,j-i);history.splice(i+1,j-i);break;
      }
      seen.set(code,j);
    }
  }
  settle();paint();
  frame=requestAnimationFrame(runFrame);
}
function undo(){
  if(mode||!ready)return;
  if(draft){
    if(draft.length)draft.pop();else draft=null;
    hover=null;paint();return
  }
  if(!route.length)return;
  queue=[];
  // The move is committed at takeoff. Undo must also work before landing.
  if(anim){cancelAnimationFrame(frame);anim=null;$('#scene').removeAttribute('aria-busy')}
  const [i]=action(route.pop());if(i>=0)sel=i;
  history.pop();s=history.at(-1);shown=false;hover=null;settle();paint();
}
function hint(){
  if(locked()||!advice||draft)return;
  shown=!shown;hover=null;
  if(shown){let [i]=action(advice[0]);if(i>=0)sel=i}
  paint();
}
function close(){
  mode='';dlg.close();
  if(anim){anim.time=performance.now();frame=requestAnimationFrame(runFrame)}
}
function restart(i){
  close();level=i;start();
}
function open(name){
  if(!ready)return;
  mode=name;hover=null;
  if(anim)cancelAnimationFrame(frame);
  const info=$('#info'),opts=$('#options'),won=name==='win',lost=['stuck','miss','snap','flood'].includes(name);
  const title=won&&level===boards.length-1?'last':name;
  $('#heading').textContent=t(title);
  $('#close').hidden=won||lost;
  info.replaceChildren();opts.replaceChildren();
  const line=(text,glyph)=>{
    const p=document.createElement('p');p.textContent=text;
    if(glyph){p.className='rule';p.insertAdjacentHTML('afterbegin',icon(glyph))}
    info.append(p);
  };
  const opt=(key,fn)=>{
    const e=document.createElement('button');e.textContent=t(key);e.dataset.do=key;e.onclick=fn;opts.append(e);
  };
  if(won){
    info.append(Workshop.badge(2));
    line(t('level',{n:level+1})+' · '+t('moves',{n:route.length})+' · '+t('best')+' '+best[level].length);
    line(route.length===par[level]?t('gold'):t('goal')+' '+par[level]);
    if(level===boards.length-1)line('★ '+best.filter((r,i)=>r.length===par[i]).length+' / '+boards.length);
    opt('reset',()=>restart(level));
    if(level+1<boards.length)opt('next',()=>restart(level+1));
    else opt('levels',()=>open('levels'));
  }else if(lost){
    info.append(Workshop.badge(3));line(t(({snap:'bridge',flood:'soak',miss:'collect',stuck:'trap'})[name]));
    opt('reset',()=>restart(level));opt('undo',()=>{close();undo()});
  }else if(name==='help'){
    line(t('pick'),'levels');
    line(t('reverse')+' −1  ·  '+t('hold')+' 0  ·  '+t('tick')+' +1  ·  '+t('fast')+' +2','medal');
    line(t('rehearse'),'tick');line(t('jump'),'tick');line(t('read'),'hint');
    line(t('T')+' 0 → 3   /   '+t('L')+' 0 1 2 3 ↺   /   '+t('W')+' 0 1 2 3 2 1 ↺');
    line(t('bridge')+' ✓ → ! → × → ××','reverse');
    line(t('soak'),'hold');line(t('collect'),'gear');
    opt('resume',close);
  }else if(name==='pause'){
    line(t('level',{n:level+1})+' · '+t('moves',{n:route.length}));
    line(t('goal')+' '+par[level]+' · '+t('best')+' '+(best[level]?.length??'–'));
    opt('resume',close);
  }else if(name==='levels'){
    const map=document.createElement('div');map.id='map';info.append(map);
    boards.forEach((_,i)=>{
      const e=document.createElement('button');let done=best[i],gold=done?.length===par[i];
      e.innerHTML=(i+1)+'<small>'+(done?(gold?'★ ':'')+done.length:'–')+'</small>';
      e.setAttribute('aria-label',t('level',{n:i+1})+(done?' · '+t('best')+' '+done.length+(gold?' · '+t('gold'):''):''));
      e.classList.toggle('gold',gold);e.classList.toggle('here',level===i);
      e.disabled=!window.BooplandFeed && i>best.length;e.value=i;
      e.onclick=()=>{
        if(i===level&&!s.status)close();
        else if(route.length&&!s.status){target=i;open('confirm')}
        else restart(i);
      };
      map.append(e);
    });
    line('★ '+best.filter((r,i)=>r.length===par[i]).length+' / '+boards.length+' · '+t('best'));
    opt('resume',leave);
  }else if(name==='confirm'){
    line(t('level',{n:target+1}));opt('resume',close);opt('reset',()=>restart(target));
  }
  if(memory)line(t('memory'));
  if(!dlg.open)dlg.showModal();
  info.scrollTop=0;
  opts.lastChild.focus({preventScroll:true});
}
function leave(){
  if(s.status&&!anim){if(mode==='levels')open(s.status);return}
  close();
}
dlg.oncancel=e=>{e.preventDefault();leave()};
$('#close').onclick=leave;
buttons.forEach((e,k)=>{
  e.onclick=()=>move(aid(k));
  e.onpointerenter=ev=>{if(!locked()&&ev.pointerType==='mouse'){hover=step(b,preview(),aid(k));draw()}};
  e.onpointerleave=()=>{hover=null;if(ready)draw()};
});
$('#plan').onclick=plan;
$('#hint').onclick=hint;$('#undo').onclick=undo;
$('#reset').onclick=()=>{if(!locked()){target=level;route.length?open('confirm'):restart(level)}};
for(const key of ['levels','pause','help'])$('#'+key).onclick=()=>{if(!mode&&(key!=='levels'||!anim))open(key)};
document.addEventListener('keydown',e=>{
  if(!ready||mode||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
  const k=e.key.toLowerCase();
  if(k==='escape'){e.preventDefault();open('pause')}
  if(k==='z')undo();
  if(k==='p')plan();
  if(k==='h')hint();
  if(k==='arrowleft'||k==='arrowright')choose((sel+(k==='arrowleft'?-1:1)+b.n)%b.n);
  if(['1','2','3','4'].includes(k))move(aid(+k-1));
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ready&&!mode)open('pause')});
window.addEventListener('boopland:languagechange',()=>{if(ready){describe();paint();if(mode)open(mode)}});
new ResizeObserver(()=>{if(ready){Workshop.setButtons(b);draw()}}).observe($('#scene'));
const init=Workshop.loaded.then(()=>{load();level = window.BooplandFeed?.pick(boards.length) ?? level;ready=true;describe();start(true)});
window.BooplandLoader?.waitFor(init);
})();



