(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  function t(key, values) {
    if ((key==='steps' || key==='rewind') && values?.n===1) key+='One';
    return BooplandI18n.t('snack-shelves.'+key, values);
  }
  const board = $('#board'), stage = $('#stage'), stand = $('#stand'), dialog = $('dialog');
  const paths = {
    back:'M20 12H4m7-7-7 7 7 7', close:'M6 6l12 12M6 18 18 6',
    help:'M12 21C-1 22 0 2 12 3C24 2 25 21 12 21ZM9 9C9 5 16 6 15 10Q15 11 12 13v1m0 3v.3',
    mute:'M3 9H7L12 5V19L7 15H3ZM16 9l5 6m0-6-5 6',
    sound:'M3 9H7L12 5V19L7 15H3ZM16 8q4 4 0 8m3-11q6 7 0 14',
    grid:'M3 4L10 3V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14L21 14V21H14Z',
    foot:'M5 14C5 8 5 5 8 5Q12 5 10 14ZM5 17h5v3Q6 22 5 20ZM14 12Q12 2 16 2Q20 2 20 11ZM15 15l5-1v3Q16 20 15 18Z',
    undo:'M10 4L3 10 10 16M4 10H14Q22 10 21 18L20 20',
    reset:'M4 4v6h6M4 10C7-1 22 3 21 13C20 22 8 24 4 15',
    hint:'M9 16C9 13 5 13 5 8C5 0 19 0 19 8C19 13 15 13 15 16ZM9 19h6m-4 3h2m-1-7v-5m-2-1 2 2 2-2',
    lock:'M5 10H19V21H5ZM8 10V7C8 1 16 1 16 7V10m-4 5v2',
    star:'M12 2L15 8 22 9 17 14 18 21 12 18 5 21 7 14 2 9 9 8Z',
    down:'M4 9L12 17 20 9', prev:'M16 5L8 12 16 19', next:'M8 5L16 12 8 19'
  };
  const icon = (id,cls='') => `<svg class="icon ${cls}" aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`;
  $$('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
  $('#packages').insertAdjacentHTML('afterbegin',Art('box'));
  const sprig = `<svg viewBox="0 0 240 260" fill="none" stroke="#919767" stroke-width="1.3" aria-hidden="true">
    <path d="M-10 18Q12 48 84 55Q132 59 173 125M62 51Q85 74 92 121T138 202M92 123L57 157"/>
    <g fill="#d0d5ac">
    <path d="M44 47Q57 3 105 18Q83 51 44 47ZM84 55Q125 10 158 49Q121 67 84 55ZM125 71Q128 108 154 123Q153 81 125 71ZM147 91Q179 67 210 98Q186 112 147 91Z"/>
    <path d="M84 85Q35 54 26 81Q47 94 84 85ZM92 125Q48 102 39 125Q56 145 92 125ZM103 153Q131 134 104 104Q96 125 103 153ZM62 152Q20 156 39 195Q60 190 62 152ZM132 196Q96 165 75 184Q91 205 132 196Z"/>
    </g><path d="M51 44l35-19m3 29 48-10m19 48 34 3m-113-12-34-5m40 47-28-3m5 34-14 25"/>
    <g fill="#edbc83" stroke="#bf8856"><circle cx="173" cy="122" r="9"/><circle cx="186" cy="117" r="7"/><circle cx="137" cy="201" r="8"/></g>
    <path d="M181 181l3 9 8 3-8 2-3 9-3-9-8-2 8-3Z" stroke="#d6a254" fill="#ffe199"/></svg>`;
  for(const pos of ['first','last']) document.body.insertAdjacentHTML('afterbegin',sprig.replace('<svg','<svg class="sprig '+pos+'"'));
  const plank = `<svg class="wood" aria-hidden="true" viewBox="0 0 310 24" preserveAspectRatio="none">
    <path fill="#e9b47c" stroke="#916342" stroke-width="1.5" d="M2 4Q4 1 9 2L304 1Q309 1 309 7V20Q308 23 302 22L4 23Q1 21 2 4Z"/>
    <path d="M5 5L305 4" stroke="#ffdfab" stroke-width="3"/>
    <path fill="none" stroke="#bb8252" d="M23 11q27-3 52 0t40 0m8 0h11M36 17h47M191 17c50 0 34-12 92-7m-80 1h29m10 6q6-4 11-1t19 0"/>
    <g fill="#a77148"><circle cx="12" cy="13" r="2.8"/><circle cx="297" cy="12" r="2.8"/></g></svg>`;
  function canopy(cols) {
    const n = cols*4+1, width=n*60;
    let pieces='';
    for(let i=0;i<n;i++){
      const x=i*60, a=x+(n*.5-i)*3.3;
      pieces+=`<path d="M${a} 2h56.7L${x+60} 33q-1 24-30 24Q${x+1} 57 ${x} 33Z" fill="${i%2?'#fff2cf':'#99b599'}"/>
        <path d="M${x} 33q30 -2 60 0" fill="none" stroke="#957d5e" stroke-width=".8"/>
        <path d="M${x+8} 38q5 12 18 12" fill="none" stroke="#fffef0" opacity=".46" stroke-width="2.4"/>`;
    }
    return `<svg aria-hidden="true" viewBox="0 0 ${width} 59" preserveAspectRatio="none" stroke="#796344" stroke-width="1.45" stroke-linejoin="round">${pieces}</svg>`;
  }

  const storageKey = 'boopland.snack-shelves.1';
  if(!window.BooplandProgress||!window.BooplandBook)return;
  const book=window.BooplandBook({pages:['runs'],merge(next,other){
    for(let i=0;i<Levels.length;i++){
      const n=other.best?.[i];
      if(Number.isSafeInteger(n)&&n>0)next.best[i]=Math.min(n,next.best[i]||Infinity);
    }
  }});
  let data,unsaved=false;
  try { data=JSON.parse(book.getItem(storageKey)); } catch {unsaved=true}
  if (!data || !Array.isArray(data.best) || !Number.isInteger(data.level) ||
      !Levels[data.level] || !Array.isArray(data.log)) data={level:0,best:[],log:[],sound:true};
  let state, history, par, route, picked, hint, pointer, page, modal, winTimer, messageTimer, preview, audio;
  const slot = index => board.querySelector('[data-pos="'+index+'"]');
  const done = () => state.packed===state.total;
  const frontier = () => window.BooplandFeed ? Levels.length - 1 : Math.min(data.best.findIndex(x=>!x)<0?data.best.length:data.best.findIndex(x=>!x),47);
  const score = (n,target) => n<=target?3:n<=target+2?2:1;
  const pars = new Map();
  function target(i) {
    if (!pars.has(i)) pars.set(i,Sort.solve(Sort.start(Levels[i])).length);
    return pars.get(i);
  }
  function readShelves(){
    if(unsaved)return;
    try{
      const current=JSON.parse(book.getItem(storageKey));
      if(!current||!Array.isArray(current.best))return;
      data.best=current.best;
      data.runs=current.runs&&typeof current.runs==='object'?current.runs:{};
      // Older editions kept the shelf being played only in log.
      if(!data.runs[current.level]&&Levels[current.level]&&Array.isArray(current.log))data.runs[current.level]=current.log;
    }catch{unsaved=true;}
  }
  function save(setting){
    data.runs[data.level]=data.log.length&&!done()?data.log:[];
    try {book.setItem(storageKey,JSON.stringify(data),setting);unsaved=false;}catch{unsaved=true;}
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function sound(notes) {
    if (!data.sound || document.hidden) return;
    try {
      audio ??= new AudioContext();
      if(audio.state==='suspended') audio.resume();
      notes.forEach((hz,i)=>{
        const osc=audio.createOscillator(), gain=audio.createGain(), now=audio.currentTime+i*.076;
        osc.type='sine'; osc.frequency.setValueAtTime(hz,now);
        gain.gain.setValueAtTime(.001,now);
        gain.gain.exponentialRampToValueAtTime(.09,now+.009);
        gain.gain.exponentialRampToValueAtTime(.001,now+.23);
        osc.connect(gain).connect(audio.destination);osc.start(now);osc.stop(now+.24);
      });
    } catch {}
  }
  function soundButton() {
    const btn=$('#sound');
    btn.title=t(data.sound?'mute':'sound');
    btn.setAttribute('aria-label',btn.title);
    btn.innerHTML=icon(data.sound?'sound':'mute');
  }
  function load(i,restore=false) {
    clearTimeout(winTimer);
    clearPointer();
    dialog.close(); modal=null;
    if (!data.runs || typeof data.runs!=='object') data.runs={};
    if (!restore) {
      readShelves();
      data.log=i!==data.level && Array.isArray(data.runs[i]) ? data.runs[i] : [];
    }
    data.level=i;
    state=Sort.start(Levels[i]);
    par=target(i);
    history=[];
    for(const move of data.log) {
      const next=Array.isArray(move)&&move.every(Number.isSafeInteger)&&
        (move.length===2?Sort.move(state,...move):move.length===3&&move[2]===1&&Sort.exchange(state,move[0],move[1]));
      if(!next || done()) break;
      history.push(state);
      state=next;
    }
    data.log.length=history.length;
    setRoute();
    picked=null;
    hint=i===0 && !history.length && !data.best[0]?route[0]:null;
    save(); draw();
    if(done()) open('win');
  }
  function setRoute() {
    route = Sort.solve(state);
    if(!route && !history.length) route=Sort.solve(state,10000);
    if(!route)route=Sort.recovery(state);
  }
  function baseMessage() {
    if (done()) return t('win');
    if(picked!=null&&$('.trade'))return t('trade');
    if (!route) return t('stuck');
    if (hint && (history.length || data.level)) return t('hintMove');
    if (picked!=null) return t('place');
    if (history.length===0) {
      if(data.level===16) return t('tray');
      if(data.level===24) return t('seals');
      if([4,5,32].includes(data.level)) return t('back');
      if(data.level===1) return t('space');
    }
    return data.level<3 ? t('drag') : t('target',{n:par});
  }
  function message(key=null,values) {
    clearTimeout(messageTimer);
    $('#message').classList.toggle('notice',!!key||!route);
    $('#message').textContent=key?t(key,values):baseMessage();
    if(key) messageTimer=setTimeout(()=>message(),2150);
  }

  let cols,unit;
  function resize() {
    const count=state.shelves.length, w=stage.clientWidth, h=stage.clientHeight;
    const rh=Levels[data.level].includes('/')?2.01:1.67;
    let best=0, layout;
    for(const c of [2,3,count]) {
      if(c===3 && count===4) continue;
      const rows=Math.ceil(count/c), x=c*3.25+.28, y=rows*(rh+.13)+1.13;
      const size=Math.min((w-6)/(x*1.03),(h-4)/y,108);
      if(size>best) {best=size;layout={c,y};}
    }
    if (!layout) return;
    unit=best;
    document.documentElement.style.setProperty('--unit',unit+'px');
    stand.style.setProperty('--cols',layout.c);
    stand.style.setProperty('--rh',rh);
    if(cols!==layout.c) $('#awning').innerHTML=canopy(layout.c);
    cols=layout.c;
    board.style.gridTemplateColumns='repeat('+(cols*2)+',1fr)';
    [...board.children].forEach((s,i)=>{
      const shift=i===count-count%cols?cols-count%cols:0;
      s.style.gridColumn=(shift?1+shift:'auto')+' / span 2';
    });
    guide();
  }
  function draw() {
    $('#number').textContent=(data.level+1)+' / 48';
    $('#packages strong').textContent=state.packed+' / '+state.total;
    $('#track div').style.width=100*state.packed/state.total+'%';
    $('#steps b').textContent=t('steps',{n:history.length});
    $('#undo').disabled=!history.length || done();
    $('#hint').disabled=done();
    $('#hint span').textContent=t(route?'hint':'rescue');
    $('#hint').title=$('#hint span').textContent;
    $('#undo').title=t('undo'); $('#reset').title=t('reset');
    const names=t('names').split(' ');
    board.innerHTML=state.shelves.map(({lock,rows},i)=>{
      const locked=lock>state.packed;
      const rear=rows.length>1?'<button aria-label="'+t('preview')+'" class="rear">'+rows.slice(1).map(r=>'<span>'+[...r.replaceAll('.','')].map(Art).join('')+'</span>').join('')+icon('down')+'</button>':'';
      const front=[...rows[0]].map((c,j)=>{
        const empty=c==='.', pos=3*i+j;
        const label=t('slot',{a:i+1,b:j+1,c:empty?t('empty'):names[c.charCodeAt(0)-65]});
        return `<button class="slot${empty?' empty':''}" data-pos="${pos}" aria-label="${label}" ${locked?'disabled':''}>${empty?'':Art(c)}</button>`;
      }).join('');
      const seal=locked?`<div class="seal">${icon('lock')}${lock-state.packed}</div>`:'';
      return `<div class="shelf${locked?' locked':''}${rows[0].length===1?' tray':''}" data-index="${i}">${rear}<div class="front">${front}</div>${seal}${plank}</div>`;
    }).join('');
    stage.style.setProperty('--ratio',state.shelves.length===4 ? .74 : 1.1);
    resize(); mark(); message(); soundButton();
  }
  function mark() {
    for(const el of $$('.slot')) {
      const pos=+el.dataset.pos;
      el.classList.toggle('selected',pos===picked);
      el.classList.toggle('suggest',pos===hint?.[0]);
      el.classList.toggle('target',pos===hint?.[1]);
      el.classList.toggle('ready',picked!=null && Math.floor(pos/3)!==Math.floor(picked/3) && Sort.at(state,pos)==='.');
      const trade=picked!=null&&!!Sort.exchange(state,picked,pos);
      el.classList.toggle('trade',trade);
      el.title=trade?t('trade'):'';
      el.setAttribute('aria-pressed',String(pos===picked));
    }
    guide();
  }
  function guide() {
    const arrow=$('#guide');
    if(!hint || !slot(hint[0])) {arrow.innerHTML='';return;}
    const root=stand.getBoundingClientRect();
    const [[a,b],[c,d]]=hint.map(pos=>{
      const box=slot(pos).getBoundingClientRect();
      return [box.left-root.left+box.width/2, box.top-root.top+box.height/2];
    });
    const angle=Math.atan2(d-b,c-a),len=Math.hypot(c-a,d-b);
    const r=Math.min(unit*.48,len*.32), ex=c-r*.7*Math.cos(angle), ey=d-r*.7*Math.sin(angle);
    const sx=a+r*Math.cos(angle), sy=b+r*Math.sin(angle);
    const bend=Math.min(unit*.36,len*.16), mx=(sx+ex)/2, my=(sy+ey)/2-bend;
    const rot=Math.atan2(ey-my,ex-mx)*180/Math.PI;
    const w=Math.max(2.5,unit*.052);
    arrow.innerHTML=[['#fff9dc',w+3],['#436b52',w]].map(([color,width])=>
      `<g fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">
      <path d="M${sx} ${sy}Q${mx} ${my} ${ex} ${ey}" stroke-dasharray="${w*1.6} ${w*2}"/>
      <path transform="translate(${ex} ${ey}) rotate(${rot})" d="M-${w*2.6} -${w*2.4}L0 0 -${w*2.6} ${w*2.4}"/></g>`).join('');
  }

  function pop(to,old,item) {
    if(reduced.matches) return;
    const packed=state.packed>old.packed;
    for (const [i,el] of [...board.children].entries()) {
      if(old.shelves[i].rows.length!==state.shelves[i].rows.length || old.shelves[i].lock===state.packed && packed)
        el.querySelector('.front').animate([{opacity:.1,transform:'translateY(-25%) scale(.68)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'});
    }
    if(!packed) {
      slot(to).animate([{transform:'scale(.75)'},{transform:'scale(1.12)'},{transform:'none'}],{duration:210});
      return;
    }
    const dest=board.children[Math.floor(to/3)].querySelector('.front').getBoundingClientRect();
    const badge=$('#packages .art').getBoundingClientRect();
    const x=dest.x+dest.width/2-unit/2, y=dest.y+dest.height/2-unit/2;
    const fly=(name,frames,time)=>{
      const el=document.createElement('div');
      el.className='parcel'; el.innerHTML=Art(name);
      el.style.left=x+'px'; el.style.top=y+'px';
      document.body.append(el);
      const anim=el.animate(frames,time);
      anim.onfinish=()=>el.remove();
    };
    for(const j of [-1,0,1]) fly(item,[{transform:`translateX(${j*unit}px)`},{transform:'translateY(-30%) scale(.35)',opacity:.4}],185);
    fly('box',[{transform:'scale(0)'},{transform:'scale(1.24) translateY(-12%) rotate(-9deg)',offset:.33},{transform:'translateY(-20%)',offset:.56},
      {transform:`translate(${badge.x+badge.width/2-x-unit/2}px,${badge.y+badge.height/2-y-unit/2}px) scale(.44)`}],600);
  }
  function attempt(a,b) {
    const trade=Sort.exchange(state,a,b);
    const next=trade||Sort.move(state,a,b);
    if(!next) {message('full');sound([188]);return false;}
    const old=state;
    history.push(old);data.log.push(trade?[a,b,1]:[a,b]);
    state=next;
    if(route && route[0]?.[0]===a && route[0][1]===b) route=route.slice(1);
    else setRoute();
    picked=null;hint=null;
    if(done()) {
      data.best[data.level]=Math.min(data.best[data.level]||Infinity,history.length);
      winTimer=setTimeout(()=>{if(!dialog.open) open('win');sound([523,659,784,1047]);},reduced.matches?90:660);
    }
    save();draw();pop(b,old,Sort.at(old,a));
    if(trade&&state.packed-old.packed===2)pop(a,old,Sort.at(old,b));
    sound(old.packed===state.packed?[455,553]:[659,830,988]);
    return true;
  }
  function undo(n=1) {
    if(n>history.length || done()) return;
    state=history[history.length-n];
    history.length-=n;data.log.length-=n;
    hint=null;picked=null;setRoute();save();draw();sound([490,350]);
  }
  function tap(pos) {
    if(done()) return;
    if(picked!=null&&Sort.exchange(state,picked,pos))return attempt(picked,pos);
    if(Sort.at(state,pos)==='.') {
      if(picked!=null) attempt(picked,pos);
      else message('space');
      return;
    }
    picked=picked===pos?null:pos;
    if(picked!==hint?.[0]) hint=null;mark();message();sound([370]);
  }
  function clearPointer() {
    if(!pointer) return;
    pointer.ghost?.remove();
    slot(pointer.from)?.classList.remove('dragging');
    pointer=null;
    $('.over')?.classList.remove('over');
  }
  function landing(x,y) {
    const hit=document.elementFromPoint(x,y);
    if(hit?.closest('.trade'))return hit.closest('.trade');
    const el=hit?.closest('.shelf');
    if(!el || el.classList.contains('locked')) return;
    const i=+el.dataset.index;
    if(i===Math.floor(pointer.from/3)) return;
    let distance=Infinity, best;
    for (const dest of el.querySelectorAll('.empty')) {
      const rect=dest.getBoundingClientRect();
      const d=Math.abs(x-rect.left-rect.width*.5);
      if(d<distance) {distance=d;best=dest;}
    }
    return best;
  }
  board.addEventListener('touchmove', e=>{if(e.cancelable && e.touches.length===1) e.preventDefault();},{passive:false});
  board.onpointerdown=e=>{
    if(pointer || done() || e.button!==0 || !e.isPrimary) return;
    const shelf=e.target.closest('.shelf');
    if(!shelf) return;
    const i=+shelf.dataset.index;
    if(e.target.closest('.rear')) return;
    if(shelf.classList.contains('locked')) return message('lock',{n:state.shelves[i].lock-state.packed});
    const el=e.target.closest('.slot') || shelf.querySelector('.tray .slot');
    if(!el) return;
    e.preventDefault();
    board.setPointerCapture(e.pointerId);
    pointer={id:e.pointerId,from:+el.dataset.pos,x:e.clientX,y:e.clientY,empty:el.classList.contains('empty')};
  };
  board.onpointermove=e=>{
    if(!pointer || pointer.id!==e.pointerId || pointer.empty) return;
    const x=e.clientX, y=e.clientY, from=pointer.from;
    if(!pointer.ghost) {
      if(Math.hypot(x-pointer.x,y-pointer.y)<7) return;
      picked=from;hint=null;mark();message();
      const ghost=pointer.ghost=document.createElement('div');
      ghost.className='ghost';ghost.innerHTML=Art(Sort.at(state,from));
      document.body.append(ghost);
      slot(from).classList.add('dragging');
      sound([360]);
    }
    pointer.ghost.style.transform=`translate(${x-unit*.5}px,${y-unit*(e.pointerType==='touch'?1:.6)}px) rotate(-7deg) scale(1.09)`;
    $('.over')?.classList.remove('over');
    landing(x,y)?.classList.add('over');
  };
  board.onpointerup=e=>{
    if(!pointer || pointer.id!==e.pointerId) return;
    const {from,ghost,x,y}=pointer, target=landing(e.clientX,e.clientY);
    const drag=ghost || Math.hypot(e.clientX-x,e.clientY-y)>10;
    clearPointer();
    if(!drag) tap(from);
    else if(target && Sort.at(state,from)!=='.') attempt(from,+target.dataset.pos);
    else {
      picked=null;hint=null;mark();
      const el=document.elementFromPoint(e.clientX,e.clientY)?.closest('.locked');
      if(el) message('lock',{n:state.shelves[+el.dataset.index].lock-state.packed});
      else message('full');
      sound([188]);
    }
  };
  board.onlostpointercapture=board.onpointercancel=()=>clearPointer();
  board.onclick=e=>{
    if(e.target.closest('.rear')) {
      preview=+e.target.closest('.shelf').dataset.index;
      return open('preview');
    }
    const el=e.target.closest('.slot');
    if(el && e.detail===0) {
      const pos=+el.dataset.pos;
      tap(pos);slot(pos)?.focus({preventScroll:true});
    }
  };
  board.onkeydown=e=>{
  if (e.ctrlKey || e.altKey || e.metaKey) return;
    if(!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    const rect=e.target.getBoundingClientRect(), dx=e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0,dy=e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0;
    let best, dist=Infinity;
    for(const el of $$('.slot:enabled')) {
      const box=el.getBoundingClientRect(), x=box.x-rect.x, y=box.y-rect.y;
      if(dx*x+dy*y<2) continue;
      const d=Math.hypot(x,y)+Math.abs(dx*y+dy*x)*3;
      if(d<dist){best=el;dist=d;}
    }
    best?.focus();
  };
  function closePanel() {
    // Help or the level picker can open while the last package is in flight.
    if(done() && modal!=='win') return open('win');
    dialog.close();modal=null;
    if(done()) load(data.level);
  }
  function open(which) {
    if(which==='levels')readShelves();
    clearPointer();
    modal=which;
    const title=key=>'<h2 id="heading">'+t(key)+'</h2>';
    const action=(id,key)=>`<button id="${id}" class="go">${t(key)}</button>`;
    let html='';
    if(which==='preview') {
      const {rows,lock}=state.shelves[preview];
      html=title('preview')+rows.map((row,i)=>
        '<div class="peek"><b>'+ (i+1) +'</b>'+[...row].map(c=>c==='.'?'<i></i>':Art(c)).join('')+'</div>'
      ).join('')+'<p>'+t(lock>state.packed?'lock':'back',{n:lock-state.packed})+'</p>'+action('ok','ok');
    } else if(which==='help') {
      html=title('help')+'<div class="sample">'+Art('A').repeat(3)+icon('back')+Art('box')+'</div><ul class="rules">'+
        ['drag','space','trade','back','tray','seals','free','starRule'].map(k=>'<li>'+t(k,{n:1})+'</li>').join('')+'</ul>'+action('ok','ok');
    } else if(which==='levels') {
      const f=frontier(), types=[...new Set(Levels.slice(0,f+1).join('').replace(/[^A-Z]/g,''))].sort();
      html=title('levels')+'<div class="pages">';
      for(let i=page*12;i<(page+1)*12;i++) {
        const stars=data.best[i]?'★'.repeat(score(data.best[i],target(i))):'';
        html+=`<button data-level="${i}" class="${i===data.level?'here':''}" ${i>f?'disabled':''}>${i+1}${i>f?icon('lock'):stars?'<small>'+stars+'</small>':''}</button>`;
      }
      html+='</div><nav><button id="prev" aria-label="'+t('levels')+'" '+(!page?'disabled':'')+'>'+icon('prev')+'</button>'+(page+1)+' / 4<button id="forward" aria-label="'+t('levels')+'" '+(page===3?'disabled':'')+'>'+icon('next')+'</button></nav>';
      html+='<p>'+t('collected')+' · '+types.length+' / 12</p><div class="album">'+[...'ABCDEFGHIJKL'].map(c=>`<span class="${types.includes(c)?'':'unknown'}">${Art(c)}</span>`).join('')+'</div>';
    } else if(which==='reset' || which==='stuck') {
      html=title(which==='reset'?'resetAsk':'stuck')+'<div class="hero">'+Art('box')+'</div>';
      if (which==='reset') html+=action('again','reset');
      else {
        let count=1;
        while(count<history.length && !Sort.solve(history[history.length-count],260)) count++;
        html+='<button class="go" data-rewind="'+count+'">'+t('rewind',{n:count})+'</button>';
      }
    } else {
      const n=history.length, stars=score(n,par),last=data.level===47;
      const next=(Levels[data.level+1]||'').match(/[A-L]/g)?.find(c=>!Levels.slice(0,data.level+1).join('').includes(c));
      const extra=next && frontier()===data.level+1 ? '<div class="new">'+Art(next)+t('fresh')+' · '+t('names').split(' ')[next.charCodeAt(0)-65]+'</div>' : '';
      html=title(last?'finish':'win')+'<div class="stars">'+[1,2,3].map(i=>icon('star',i>stars?'dim':'')).join('')+'</div>'+
        '<div class="hero">'+Art('box')+'</div><p><b>'+t('steps',{n})+'</b> · '+t('target',{n:par})+'</p><p>'+t('best',{n:data.best[data.level]})+'</p>'+extra+
        '<nav><button id="again">'+t('retry')+'</button>'+action(last?'choose':'next',last?'levels':'next')+'</nav>';
    }
    const pages=$('#content');
    dialog.querySelector(':scope > h2')?.remove();
    pages.innerHTML=html;
    const heading=pages.querySelector('h2');
    if(heading)pages.before(heading);
    if(!dialog.open) dialog.showModal();
    $('#content').scrollTop=0;
    if(which==='win' && pages.scrollHeight<=pages.clientHeight) dialog.querySelector('.go').focus({preventScroll:true});
  }
  function levels() {page=Math.floor(data.level/12);open('levels');}
  dialog.onclick=e=>{
    const btn=e.target.closest('button');
    if (!btn) return;
    if(btn.dataset.level!=null) {
      const i=+btn.dataset.level;
      if(i===data.level&&!done()) closePanel(); else if(i<=frontier()) load(i);
    } else if(btn.dataset.rewind) {closePanel();undo(+btn.dataset.rewind);}
    else switch(btn.id) {
      case 'close':case 'ok':closePanel();break;
      case 'again':load(data.level);break;
      case 'next':load(data.level+1);break;
      case 'choose':levels();break;
      case 'prev':page--;open('levels');break;
      case 'forward':page++;open('levels');break;
    }
  };
  dialog.oncancel=e=>{e.preventDefault();closePanel();};
  $('#sound').onclick=()=>{data.sound=!data.sound;save('sound');soundButton();sound([440,660]);};
  $('#help').onclick=()=>open('help');
  $('#levels').onclick=levels;
  $('#undo').onclick=()=>{clearPointer();undo();};
  $('#hint').onclick=()=>{
    clearPointer();
    if(!route) return open('stuck');
    picked=null;hint=route[0];mark();message();sound([540,700]);
  };
  $('#reset').onclick=()=>history.length&&!done()?open('reset'):load(data.level);
  window.addEventListener('blur',clearPointer);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){clearPointer();audio?.suspend();}
  });
  window.addEventListener('boopland:languagechange',()=>{
    clearPointer();draw();if(modal)open(modal);
  });
  window.addEventListener('keydown',e=>{
    if(dialog.open)return;
    if(e.key==='Escape'){clearPointer();picked=null;hint=null;mark();message();}
    if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'){e.preventDefault();undo();}
  });
  load(window.BooplandFeed?.pick(Levels.length) ?? data.level,true);
  new ResizeObserver(()=>{clearPointer();resize();}).observe(stage);
})();
