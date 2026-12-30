(() => {
  'use strict';
  if (!window.BooplandProgress) return;
  const localProgress = window.BooplandProgress({scores:{records:'min'}, levels:['trips']});
  const $ = id => document.getElementById(id);
  const {read,step,route,won,at,arrows} = SwitchRail;
  const {t}=BooplandI18n, art=TrackArt, dialog=document.querySelector('dialog');
  const routes=TrainRoutes.map(read), half=routes.length/2;
  const key='boopland:switchback-train:1';
  const icon=id=>'<svg aria-hidden="true"><use href="#i-'+id+'"/></svg>';
  const piece=name=>'<i aria-hidden="true" class="art '+name+'"></i>';
  const valid=n=>Number.isInteger(n)&&n>=0&&n<routes.length;
  const num=n=>String(n).padStart(2,'0');
  const run=i=>t(i>=half?'inbound':'outbound')+' '+num(i%half+1);
  const movesLeft=()=>b.limit-path.length;
  let index=0, path='', b, states, s, choice, escapeSteps, starSteps, blocked, solution;
  let transient, clue=0, modal='', page=0, tab=0, finishTimer, lastFocus;
  let sound=true, audio, saved=true, records={}, trips={}, lastWrite='';

  function save(setting) {
    // The loader can cancel before the artwork decodes and before load().
    if(!s) return;
    trips[index]=path;
    try {
      const data=JSON.stringify({index,trips,records,sound});
      if(data===lastWrite) return;
      (window.BooplandFeed?.storage??localProgress).setItem(key,data,setting);
      lastWrite=data;saved=true;
    } catch {saved=false}
  }
  function load() {
    try {
      const data=JSON.parse((window.BooplandFeed?.storage??localProgress).getItem(key));
      if(data) {
        if(valid(data.index))index=data.index;
        sound=data.sound!==false;
        routes.forEach((b,i)=>{
          const rec=data.records?.[i], trail=data.trips?.[i];
          if(Number.isInteger(rec)&&rec>=b.par&&rec<=b.limit) records[i]=rec;
          if(typeof trail==='string' && /^[0-3]*$/.test(trail) && trail.length<=b.limit) trips[i]=trail;
        });
      }
    } catch {saved=false}
    index=window.BooplandFeed?.pick(routes.length)??index;
  }
  // Small synthesized effects, created only after a player gesture.
  function effect(kind) {
    if(!sound || document.hidden || !window.AudioContext) return;
    try {
      audio??=new AudioContext();
      if(audio.state==='suspended') audio.resume().catch(()=>{});
      const [f,z,len,volume]={
        tick:[390,160,.078,.045],flip:[440,990,.23,.068],back:[470,240,.12,.05],
        no:[155,107,.15,.06],arrive:[740,1180,.45,.075],clue:[650,810,.13,.04]
      }[kind];
      const o=audio.createOscillator(), g=audio.createGain(),now=audio.currentTime;
      o.type=kind==='tick'||kind==='no'?'triangle':'sine';
      o.frequency.setValueAtTime(f,now);o.frequency.exponentialRampToValueAtTime(z,now+len*.75);
      g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(volume,now+.008);
      g.gain.exponentialRampToValueAtTime(.0001,now+len);
      o.connect(g).connect(audio.destination);o.start(now);o.stop(now+len+.02);
    } catch { /* Silent play remains available. */ }
  }
  function audioLabel() {
    $('audio').innerHTML=icon(sound?'sound':'off');
    $('audio').title=t(sound?'mute':'unmute');
    $('audio').setAttribute('aria-label',$('audio').title);
  }
  function inspect() {
    s=states[states.length-1];
    choice=[];
    if(!won(b,s) && movesLeft()) {
      for(let d=0;d<4;d++){
        const n=b.exits[at(s.body)][d], next=step(b,s,d);
        if(next) choice.push({d,n,s:next});
      }
    }
    // Rewind to the nearest prefix from which the ticket still covers a trip.
    solution=route(b,s);
    blocked=solution==null?'trapped':solution.length>movesLeft()?'short':'';
    escapeSteps=blocked?rewind(b.limit):0;
    starSteps=won(b,s)&&path.length>b.par?rewind(b.par):0;
  }
  function rewind(limit) {
    for(let i=Math.min(limit,path.length-1);i>0;i--){
      if(route(b,states[i],limit-i)!=null) return path.length-i;
    }
    return path.length;
  }
  function guide() {
    if(!clue||!solution||blocked) return null;
    const result={trail:[at(s.body)],trace:clue>1,first:+solution[0]};
    let cur=s;
    for(let i=0;i<solution.length;i++){
      const d=+solution[i];
      result.target=b.exits[at(cur.body)][d];result.trail.push(result.target);
      cur=step(b,cur,d);
      if(s.left!==cur.left) {
        result.land=at(cur.body);
        if(i+1<solution.length) result.exit=+solution[i+1];
        break;
      }
    }
    return result;
  }
  function message(g) {
    if(won(b,s)) return ['arrived',piece('home')];
    if(transient) return [transient.text,icon('undo')];
    if(blocked) return [movesLeft()?blocked:'empty',icon('undo')];
    if(g) return [!s.left?'homeHint':g.exit==null?'direct':'plan',icon('hint')];
    if(arrows.includes(b.layout[at(s.body)])) return ['forced',icon('route')];
    if(!s.left) return [b.layout.includes('=')?'opened':'goHome',piece('home')];
    if(path.length===0) {
      if(b.layout.includes('=') && /[<>^v]/.test(b.layout)) return ['both',piece('chick')];
      if(b.layout.includes('=')) return ['crossing',piece('chick')];
      if(/[<>^v]/.test(b.layout)) return ['oneway',piece('')];
      if(index%half<2) return ['intro',piece('chick')];
    }
    if(s.left!==states.at(-2)?.left && path.length) return ['changed',piece('')];
    if(at(s.body)===b.depot) return ['waiting',piece('chick')];
    if(choice.some(v=>v.s.left!==s.left)) return ['flag',piece('flag')];
    return [index%half<8?'aim':index%half<16?'order':'bend',piece('flag')];
  }
  function paint(anim) {
    const g=guide(), win=won(b,s);
    $('level').textContent=run(index)+' / '+half;
    const picked=b.count-s.left.toString(2).replaceAll('0','').length;
    $('picked').textContent=picked+'/'+b.count;
    $('fare').textContent=path.length+'/'+b.limit;
    $('fare').classList.toggle('last',!!blocked);
    $('goal').textContent=b.par;
    const [text,img]=message(g);
    $('cue').innerHTML=img;
    $('message').textContent=t(text,{n:escapeSteps,d:g?.exit==null?'':t('d'+g.exit),left:solution?.length});
    $('message').parentElement.classList.toggle('warn',!!blocked||!!transient);
    $('undo').disabled=!path;
    $('hint').classList.toggle('recover',!!blocked);
    $('hint').querySelector('span').textContent=t(win?'result':blocked?'recover':clue===1?'draw':clue===2?'hide':'hint',{n:escapeSteps});
    $('hint').querySelector('svg use').setAttribute('href','#i-'+(win?'star':blocked?'undo':'hint'));
    art.render({s,b,legal:choice,preview:transient?.cell,guide:g},anim);
    const focused=document.activeElement?.dataset.dir;
    $('targets').replaceChildren();
    for(const v of choice) {
      const btn=document.createElement('button');
      btn.dataset.dir=v.d;
      btn.style.cssText=art.target(v.n);
      const riding=v.s.left!==s.left;
      const label=t('d'+v.d)+(riding?' · '+t('pickup'):v.n===b.depot?' · '+t('station'):'');
      btn.setAttribute('aria-label',label);
      btn.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')art.hover(v.d)});
      btn.addEventListener('pointerleave',()=>art.hover(-1));
      $('targets').append(btn);
    }
    if(focused!=null) ($('targets').querySelector('[data-dir="'+focused+'"]')||$('targets').firstChild||$('hint')).focus({preventScroll:true});
  }
  function update(anim) {
    transient=null;clue=0;
    clearTimeout(finishTimer);
    inspect();
    if(won(b,s)) records[index]=Math.min(records[index]??Infinity,path.length);
    save();paint(anim);
    if(won(b,s)&&!modal) {
      finishTimer=setTimeout(()=>{if(!modal&&!document.hidden) show('win')},
        matchMedia('(prefers-reduced-motion:reduce)').matches?40:anim?.type==='flip'?740:440);
    }
  }
  function enter(id,resume=true) {
    index=id;b=routes[id];states=[b.start];path='';
    for(const digit of (resume?trips[id]:'')||''){
      if(won(b,states.at(-1))) break;
      const next=step(b,states.at(-1),+digit);
      if(!next) break;
      states.push(next);path+=digit;
    }
    update({type:'enter',ms:400});
  }
  function invalid(n) {
    const head=at(s.body);
    transient={cell:n>=0?n:null,text:arrows.includes(b.layout[head])?'forced':
      n>=0&&s.body.includes(String.fromCharCode(n))?'occupied':b.layout[n]==='='&&s.left?'crossing':'adjacent'};
    clue=0;effect('no');paint();
  }
  function move(d) {
    if(modal || won(b,s) || blocked && !movesLeft()) return;
    const v=choice.find(v=>v.d===d);
    if(!v){if(!blocked) invalid(b.exits[at(s.body)][d]);return}
    const from=s,pick=from.left!==v.s.left;
    path+=d;states.push(v.s);
    effect(won(b,v.s)?'arrive':pick?'flip':'tick');
    update(pick?{type:'flip',ms:530,from,pick:v.n}:{type:'roll',ms:144,from});
  }
  function undo(count=1) {
    if(!path||modal) return;
    const from=s;
    path=path.slice(0,-count);states.length=path.length+1;
    effect('back');
    update(count===1&&from.left===states.at(-1).left?{type:'roll',from,ms:130}:null);
  }
  function hint() {
    if(won(b,s))return show('win');
    if(blocked)return undo(escapeSteps);
    clue=(clue+1)%3;transient=null;effect('clue');paint();
  }
  function retry() {
    if(!path){effect('back');enter(index,false);return}
    if(won(b,s)||path.length<=2) {effect('back');enter(index,false)}
    else show('reset');
  }
  const button=(id,label,primary=false)=>'<button id="'+id+'" class="action '+(primary?'main':'')+'">'+t(label)+'</button>';
  const actions=items=>'<div class="actions">'+items+'</div>';
  const train=()=>'<div class="ticket-art">'+piece('')+piece('cart')+piece('flag')+'</div>';
  const note=()=>'<p class="note">'+(window.BooplandFeed?.saveNote??t(saved?'saved':'temporary'))+'</p>';
  function mapView() {
    const start=tab*half+page*8;
    const count=Object.keys(records).filter(n=>Math.floor(n/half)===tab);
    const gold=count.filter(n=>records[n]===routes[n].par).length;
    let out='<div class="tabs">'+[0,1].map(k=>'<button data-tab="'+k+'" class="'+(k===tab?'active':'')+'" aria-pressed="'+(k===tab)+'">'+t(k?'inbound':'outbound')+'</button>').join('')+'</div>';
    out+='<div class="pages"><button id="prev" aria-label="'+t('prev')+'">'+icon('next')+'</button><h3>'+num(page+1)+' · '+t('c'+page)+'</h3><button id="next" aria-label="'+t('next')+'">'+icon('next')+'</button></div><div class="stops">';
    for(let i=start;i<start+8;i++){
      const medal=records[i]===routes[i].par;
      const best=records[i], progress=trips[i]?.length;
      out+='<button data-index="'+i+'" class="'+(index===i?'selected ':'')+(best?'cleared':'')+'" aria-label="'+run(i)+' · '+t('par')+' '+routes[i].par+(best?' · '+t('best')+' '+best:'')+'">'+
        num(i%half+1)+'<small>'+(best?(medal?icon('star'):'✓')+best:progress?'↳ '+progress:'·')+'</small></button>';
    }
    return out+'</div><p>'+t('total',{n:count.length,m:half,g:gold})+'</p><p class="note">'+t(tab?'newRoute':'choose')+'</p>'+(window.BooplandFeed||!saved?note():'');
  }
  function dialogView() {
    let content='';
    $('heading').textContent=t(modal==='win'?(path.length===b.par?'perfect':'arrived'):modal);
    if(modal==='map')content=mapView();
    if(modal==='pause')content=train()+'<p>'+run(index)+' · '+t('moves')+' '+path.length+'/'+b.limit+'</p>'+note()+actions(button('resume','resume',true)+button('browse','map'));
    if(modal==='reset')content='<p>'+t('confirm')+'</p>'+actions(button('cancel','cancel')+button('again','restart',true));
    if(modal==='guide'){
      const row=(pic,k)=>'<p class="story"><span>'+pic+'</span>'+t(k)+'</p>';
      content='<div class="manual" tabindex="0">'+row(piece('chick'),'rule1')+row(piece('flag'),'rule2')+row(piece('home'),'rule3')+
        row(icon('route'),'drag')+
        row('<b class="arrow">➜</b>','oneway')+row('<b class="gate"></b>','crossing')+
        '<p class="keys">'+t('keys')+'</p></div>'+actions(button('resume','resume',true));
    }
    if(modal==='win'){
      content=train()+'<p>'+run(index)+'</p><p class="result">'+(path.length===b.par?icon('star'):'')+t('score',{n:path.length})+'</p>'+
        '<p>'+t('par')+' '+b.par+'　·　'+t('best')+' '+records[index]+'</p>'+
        (starSteps?'<p class="note">'+t('improve',{n:path.length-b.par})+'</p>':'')+
        (Object.keys(records).length===routes.length?'<p class="note">'+t('series',{
          n:routes.filter((r,i)=>records[i]===r.par).length,m:routes.length})+'</p>':'')+
        actions((starSteps?'<button class="action single" id="starRetry">'+icon('star')+t('retryStar',{n:starSteps})+'</button>':'')+
          button('again','restart')+button('continue',index===routes.length-1?'map':index===half-1?'inbound':'nextRun',true));
    }
    $('sheet').innerHTML=content;
  }
  function show(name) {
    clearTimeout(finishTimer);
    if(name==='map'){tab=Math.floor(index/half);page=Math.floor(index%half/8)}
    modal=name;art.stop();dialogView();
    if(!dialog.open){lastFocus=document.activeElement;dialog.showModal()}
    dialog.scrollTop=0;
    ($('sheet').querySelector('.main,.selected')||$('close')).focus({preventScroll:true});
  }
  function dismiss() {
    modal='';dialog.close();lastFocus?.focus({preventScroll:true});
  }
  dialog.addEventListener('cancel',e=>{e.preventDefault();dismiss()});
  dialog.addEventListener('click',e=>{
    const el=e.target.closest('button');
    if(!el)return;
    if(['close','resume','cancel'].includes(el.id))return dismiss();
    if(el.id==='starRetry'){dismiss();return undo(starSteps)}
    if(el.id==='again'){dismiss();effect('back');return enter(index,false)}
    if(el.id==='browse'||el.id==='continue'&&index===routes.length-1)return show('map');
    if(el.id==='continue'){dismiss();return enter(index+1)}
    if(el.dataset.index!=null){
      const id=+el.dataset.index;
      dismiss();enter(id);
      if(won(b,s))enter(id,false);
      return;
    }
    if(el.dataset.tab!=null)tab=+el.dataset.tab;
    else if(el.id==='prev'||el.id==='next')page=(page+(el.id==='prev'?5:1))%6;
    else return;
    dialogView();
    (el.id?$(el.id):$('sheet').querySelector('.active')).focus({preventScroll:true});
  });
  for(const [id,fn] of Object.entries({
    map:()=>show('map'),pause:()=>show('pause'),help:()=>show('guide'),undo:()=>undo(),
    restart:retry,hint,audio:()=>{sound=!sound;audioLabel();save('sound');effect('tick')}
  }))$(id).addEventListener('click',fn);

  let press,skipClick=false;
  const board=$('board');
  board.addEventListener('pointerdown',e=>{
    if(!s||!e.isPrimary||e.button!==0)return;
    const cell=art.hit(e.clientX,e.clientY);
    const v=choice.find(v=>cell===v.n);
    skipClick=false;
    press={x:e.clientX,y:e.clientY,id:e.pointerId,
      preview:v&&v.s.left!==s.left&&!clue,started:performance.now()};
    if(cell===at(s.body)&&!won(b,s)&&movesLeft())press.route=SwitchRail.drawRoute(b,s,movesLeft());
    if(press.route||e.pointerType!=='mouse') {
      board.setPointerCapture(e.pointerId);
      art.hover(v?.d??-1);
    }
  });
  function trace(e){
    const r=press?.route;
    if(!r||press.id!==e.pointerId||modal||r.states[0]!==s)return;
    const old=r.line.length;
    r.trace(art.hit(e.clientX,e.clientY));
    if(old===r.line.length)return;
    press.traced=true;
    const v=r.states.at(-1),legal=[];
    if(!won(b,v)&&r.dirs.length<movesLeft()){
      for(let d=0;d<4;d++){
        const to=step(b,v,d);
        if(to)legal.push({d,n:b.exits[at(v.body)][d],s:to});
      }
    }
    art.render({b,s:v,legal,line:r.line});
    $('fare').textContent=(path.length+r.dirs.length)+'/'+b.limit;
    $('message').textContent=t('draft');
  }
  function discard(){
    if(!press)return;
    const drawing=press.traced;
    press=null;
    if(drawing){skipClick=true;paint()}else art.hover(-1);
  }
  board.addEventListener('pointermove',trace);
  board.addEventListener('pointercancel',discard);
  board.addEventListener('lostpointercapture',discard);
  window.addEventListener('blur',discard);
  document.addEventListener('keydown',discard,true);
  board.addEventListener('pointerup',e=>{
    if(!press||press.id!==e.pointerId)return;
    trace(e);
    if(press.traced){
      const {dirs,states:trip}=press.route;
      press=null;skipClick=true;
      if(!dirs.length||s!==trip[0]||modal){paint();return}
      path+=dirs.slice(0,-1).join('');
      states.push(...trip.slice(1,-1));
      inspect();
      move(dirs.at(-1));
      return;
    }
    const x=e.clientX-press.x,y=e.clientY-press.y;
    const inspected=press.preview && performance.now()-press.started>430;
    press=null;
    art.hover(-1);
    if(inspected){skipClick=true;return}
    if(Math.max(Math.abs(x),Math.abs(y))>=Math.min(31,board.clientWidth/b.w*.46)) {
      skipClick=true;move(Math.abs(x)>Math.abs(y)?x>0?1:3:y>0?2:0);
    }
  });
  board.addEventListener('click',e=>{
    if(e.detail===0&&e.target.dataset.dir!=null) return move(+e.target.dataset.dir);
    if(skipClick||modal||won(b,s))return;
    const n=art.hit(e.clientX,e.clientY),v=choice.find(x=>x.n===n);
    if(v) move(v.d);else if(!blocked&&n>=0)invalid(n);
  });
  document.addEventListener('keydown',e=>{
    if(e.repeat&&e.key==='Escape'){e.preventDefault();return}
    if(!s||e.altKey||e.metaKey||e.ctrlKey||e.repeat||modal)return;
    const k=e.key.toLowerCase(), d=['arrowup','arrowright','arrowdown','arrowleft','w','d','s','a'].indexOf(k);
    if(d>=0){e.preventDefault();move(d%4)}
    else if(k==='z'||k==='backspace'){e.preventDefault();undo()}
    else if(k==='r')retry();
    else if(k==='h')hint();
    else if(k==='escape'||k==='p'){e.preventDefault();show('pause')}
  });
  window.addEventListener('boopland:languagechange',()=>{if(!s)return;audioLabel();paint();if(modal)dialogView()});
  window.addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',()=>{
    if(s&&document.hidden){
      discard();art.stop();save();
      audio?.suspend().catch(()=>{});
      if(!modal&&path)show(won(b,s)?'win':'pause');
    }
  });
  function boot() {
    load();audioLabel();enter(index);
  }
  const ready=$('art').decode?$('art').decode():new Promise((resolve,reject)=>{
    if($('art').complete) return $('art').naturalWidth?resolve():reject();
    $('art').onload=resolve;$('art').onerror=reject;
  });
  const startup=ready.then(boot);
  window.BooplandLoader?.waitFor(startup);
})();