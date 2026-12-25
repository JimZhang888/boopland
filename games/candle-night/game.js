(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const { board, directions, step, hint } = window.CandleRoute;
  const { svg, defs, star, moon, wax, gate, lantern, candle, icon, spark } = window.CandleArt;
  const levels = window.CandleLevels, chapters = levels.length / 12;
  const t = (key, values) => BooplandI18n.t('candle-night.' + key, values);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const sheet = $('sheet'), panel = $('content');
  const saveKey = 'boopland:candle-night:v1';
  let saved, store;
  try {
    store = window.BooplandFeed?.storage ?? localStorage;
    saved = JSON.parse(store.getItem(saveKey));
  } catch { /* The game also runs without storage. */ }
  const validLevel = i => Number.isInteger(i) && !!levels[i];
  let index = window.BooplandFeed?.pick(levels.length) ?? (validLevel(saved?.level) ? saved.level : 0);
  const records = levels.map((level,i) => {
    const r = saved?.records?.[i];
    return {
      path: typeof r?.path === 'string' && r.path.length < 64 ? r.path : '',
      assisted: !!r?.assisted,
      best: Number.isInteger(r?.best) && r.best >= level[2] && r.best < 64 ? r.best : 0,
      star: !!r?.star && r?.best === level[2]
    };
  });
  let puzzle, history, current, record, cells, chapter, face = 1;
  let dialog = '', finishTimer, note = '', values, warn, suggestion = -1;
  let unit = 0;
  function save() {
    try { store?.setItem(saveKey, JSON.stringify({level:index,records})); }
    catch { /* Keep the in-memory records if persistence is blocked. */ }
  }
  document.body.insertAdjacentHTML('afterbegin', defs);
  document.querySelectorAll('[data-icon]').forEach(i => { i.innerHTML = icon(i.dataset.icon); });
  $('moon').innerHTML = svg(moon);
  $('smallLamp').innerHTML = svg(lantern(true));
  $('smallGate').innerHTML = svg(gate);
  $('smallWax').innerHTML = svg(wax,'11 10 78 78');
  $('unlit').innerHTML = svg(lantern(false));
  function resize() {
    if (!puzzle) return;
    unit = Math.min($('stage').clientWidth / (puzzle.width + .43),
      ($('stage').clientHeight - 5) / (puzzle.rows + .43));
    $('board').style.setProperty('--u', Math.max(1, unit) + 'px');
  }
  new ResizeObserver(resize).observe($('stage'));
  const counter = n => n.toString(2).split('1').length-1;
  const atEnd = () => !current.h || current.lit === puzzle.all;
  const posStyle = p => '--x:' + (p % puzzle.width) + ';--y:' + Math.floor(p / puzzle.width);
  const chapterName = n => t('chapters').split('|')[n];
  const levelName = n => t('level',{n:n+1});
  function msg(key='', args={}, bad=false) {
    note=key; values=args; warn=bad;
    updateText();
  }
  function updateText() {
    const n = record.path.length;
    $('number').textContent = levelName(index);
    $('levels').setAttribute('aria-label', t('levels')+' · '+levelName(index));
    $('moves').textContent = t('steps',{n});
    $('par').textContent = t('par',{n:puzzle.par});
    $('height').textContent = current.h;
    $('count').textContent = counter(current.lit)+' / '+puzzle.lamps;
    $('count').setAttribute('aria-label',t('lights',{n:counter(current.lit),total:puzzle.lamps}));
    $('note').classList.toggle('warn', !!warn);
    const guiding = index===0 && ('URDRR'.startsWith(record.path) || 'UDRRR'.startsWith(record.path));
    const regular = current.h===1 ? 'last' : guiding && n<5 ? ['intro','intro2','intro3','intro4','intro5'][n] : 'play';
    $('note').textContent = t(note || regular, values);
  }

  function buildRoad() {
    $('board').style.setProperty('--cols',puzzle.width);
    $('board').style.setProperty('--rows',puzzle.rows);
    resize();
    $('road').innerHTML = puzzle.tiles.map((tile,p) => {
      const style = posStyle(p);
      const v = p*7%13;
      if (!tile) {
        const dots = spark(30+v*3,30+v*2,.63+(p%3)*.18,'#b8c7bb') +
          '<circle cx="'+(78-v*3)+'" cy="'+(68+v)+'" r="2" fill="#ddce9e" stroke="none"/>';
        return '<div class="void" style="'+style+'">'+svg(dots)+'</div>';
      }
      const scuff = svg(`<path d="M${13+v} 76l-4 6m9-6-3 5M${64+v} 16l8 1" stroke="#ba976c" opacity=".55"/>`);
      return `<button type="button" tabindex="-1" class="cell" data-p="${p}" style="${style};--angle:${(v-6)*.18}deg"><span class="scuff">${scuff}</span></button>`;
    }).join('');
    cells = Array.from($('road').children);
  }
  function paint() {
    const here = puzzle.tiles[current.pos];
    const finished = atEnd();
    for (let p=0; p<cells.length; p++) {
      const tile=puzzle.tiles[p], el=cells[p];
      if (!tile) continue;
      const active=p===current.pos;
      const dir=here.near.indexOf(p);
      const near=dir>=0 && !finished;
      const hasWax=tile.pickup && !(current.taken & tile.pickup);
      const lit=!!(tile.lamp & current.lit);
      const type=hasWax?'wax':tile.max?'gate':lit?'lit':tile.min?'lamp':'blank';
      const preview=near ? step(puzzle,current,dir) : null;
      const height=preview?.h ?? current.h-1;
      const bad=near && (!preview || !height || (!lit && tile.min>height));
      let label=type==='blank'?t('road'):type==='lamp'?t('need',{n:tile.min}):type==='gate'?t('limit',{n:tile.max}):t(type);
      if (active) label=t('you',{n:current.h})+' · '+label;
      if (near) label+=' · '+t('arrival',{n:height})+(bad?' · '+t(!preview?'blocked':!height?'out':'short'):'');
      el.setAttribute('aria-label',label);
      el.className='cell '+type+(near?' near':'')+(active?' active':'')+(bad?' warn':'')+(suggestion===p?' suggest':'');
      if (el.dataset.kind!==type) {
        el.dataset.kind=type;
        el.querySelector('.object')?.remove();
        el.querySelector('.tag')?.remove();
        if (type!=='blank') {
          const art=hasWax?wax:tile.max?gate:lantern(lit);
          const tag=hasWax?'+3':tile.max?'≤'+tile.max:lit?'<i>'+icon('check')+'</i>':'≥'+tile.min;
          el.insertAdjacentHTML('beforeend',`<span class="object ${type}">${svg(art)}</span><span class="tag ${type}">${tag}</span>`);
        }
      }
      el.querySelector('.preview')?.remove();
      if (near) el.insertAdjacentHTML('beforeend','<span class="preview">'+height+'</span>');
    }
    const pawn=$('pawn');
    pawn.style.cssText=posStyle(current.pos)+';--facing:'+face;
    pawn.classList.toggle('onItem', !!(here.lamp || here.max));
    pawn.innerHTML=svg(candle(current.h, finished&&current.h?'joy':'idle'));
    $('undo').disabled=history.length===1;
    $('scale').innerHTML=Array.from({length:Math.max(8,current.h)},(_,i)=>
      '<span'+(i>=current.h?' class="empty"':'')+'></span>').join('');
    updateText();
  }
  function enter(i, fresh=false) {
    clearTimeout(finishTimer);
    dismiss();
    index=i; puzzle=board(levels[i]); record=records[i];
    history=[puzzle.initial]; current=puzzle.initial;
    if (fresh) {record.path=''; record.assisted=false;}
    face=1;
    for (const c of record.path) {
      const d=directions.indexOf(c);
      const next=d>=0 && step(puzzle,current,d);
      if (!next) {
        record.path=''; record.assisted=false; history=[puzzle.initial]; current=puzzle.initial;
        break;
      }
      if (d%2) face=d===1?1:-1;
      history.push(current=next);
    }
    suggestion=-1; note=''; warn=false;
    $('fx').replaceChildren();
    buildRoad(); paint(); save();
    if (atEnd()) open(current.h?'won':'lost');
  }

  function animate(el,frames,ms) {
    if (motion.matches || !el.animate) return;
    return el.animate(frames,{duration:ms,easing:'ease-out'});
  }
  function hop(from,to) {
    const dx=(from%puzzle.width-to%puzzle.width)*unit;
    const dy=(Math.floor(from/puzzle.width)-Math.floor(to/puzzle.width))*unit;
    animate($('pawn').firstChild,[
      {translate:dx*face+'px '+dy+'px', rotate:'-5deg'},
      {translate:dx*face/2+'px '+(dy/2-unit*.16)+'px', rotate:'5deg'},
      {translate:'0 0',rotate:'0deg'}],185);
  }
  function burst(p,kind) {
    if (motion.matches) return;
    const el=document.createElement('div');
    el.className='burst';el.style.cssText=posStyle(p);
    el.innerHTML=kind==='wax'?'+3':svg(spark(15,42,1.7)+spark(80,32,2.1)+spark(50,22,1.4,'#fff6b8'));
    $('fx').append(el);
    const a=animate(el,[{translate:'0 15%',opacity:0},{opacity:1,offset:.26},{translate:'0 -30%',opacity:0}],660);
    if (a) a.onfinish=()=>el.remove(); else el.remove();
  }
  function bump(el) {
    animate(el,[{translate:'0 0'},{translate:'-5% 0'},{translate:'6% 0'},{translate:'0 0'}],210);
  }
  function move(d) {
    if (dialog || atEnd() || d<0) return;
    const prev=current, dest=puzzle.tiles[prev.pos].near[d];
    if (dest<0) {bump($('pawn'));msg('adjacent',{},true);return;}
    const next=step(puzzle,current,d);
    const tile=puzzle.tiles[dest];
    if (!next) {
      bump(cells[dest]);bump($('pawn'));
      msg('tooTall',{h:prev.h-1,n:tile.max},true);
      return;
    }
    if (d%2) face=d===1?1:-1;
    suggestion=-1; history.push(current=next); record.path+=directions[d];
    if (next.lit===puzzle.all) {
      if (!record.best || record.path.length<record.best) record.best=record.path.length;
      if (!record.assisted && record.path.length===puzzle.par) record.star=true;
    }
    note='';warn=false;paint();save();hop(prev.pos,dest);
    if (!next.h) msg('out',{},true);
    else if (next.lit!==prev.lit) {burst(dest,'lit');msg(next.lit===puzzle.all?'won':'lit');}
    else if (next.taken!==prev.taken) {burst(dest,'wax');msg('grew',{a:prev.h-1,b:next.h});}
    else if (tile.min>next.h && !(tile.lamp&next.lit)) msg('tooLow',{n:tile.min,h:next.h},true);
    else if (next.h===1) msg('last',{},true);
    else if (tile.max) msg('passed',{h:next.h,n:tile.max});
    if (atEnd()) finishTimer=setTimeout(()=>open(next.h?'won':'lost'),motion.matches?0:460);
  }
  function undo() {
    if (history.length<2 || (dialog && dialog!=='lost')) return;
    clearTimeout(finishTimer);dismiss();
    const old=history.pop();
    current=history[history.length-1];
    record.path=record.path.slice(0,-1);
    suggestion=-1;note='';warn=false;
    $('fx').replaceChildren();paint();save();hop(old.pos,current.pos);
  }
  function suggest() {
    if (dialog || atEnd()) return;
    const result=hint(puzzle,history);
    if (!result) return;
    record.assisted=true; save();
    suggestion=result.back?-1:puzzle.tiles[current.pos].near[result.dir];
    paint();
    if (result.back) {bump($('undo'));msg('rewind',{n:result.back},true);}
    else msg('follow',{n:step(puzzle,current,result.dir).h});
  }

  $('road').addEventListener('click', e=>{
    const cell=e.target.closest('.cell');
    if (!cell || dialog || atEnd()) return;
    const d=puzzle.tiles[current.pos].near.indexOf(+cell.dataset.p);
    if (d<0) {bump(cell);msg('adjacent',{},true);}
    else move(d);
  });
  let finger=null;
  $('board').addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0) return;
    blockClickUntil=0;
    finger={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  $('board').addEventListener('pointercancel',()=>{finger=null;});
  $('board').addEventListener('pointerup',e=>{
    if (!finger || e.pointerId!==finger.id) return;
    const dx=e.clientX-finger.x, dy=e.clientY-finger.y;
    finger=null;
    if (Math.max(Math.abs(dx),Math.abs(dy))<Math.max(19,unit*.37)) return;
    blockClickUntil=performance.now()+120;
    move(Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0);
  });
  let blockClickUntil=0;
  $('board').addEventListener('click',e=>{
    if (performance.now()<blockClickUntil) e.stopPropagation();
  },true);

  $('restart').onclick=()=>enter(index,true);
  $('undo').onclick=undo;
  $('hint').onclick=suggest;
  $('levels').onclick=()=>open('map');
  $('help').onclick=()=>open('help');
  $('close').onclick=back;
  sheet.addEventListener('cancel',e=>{e.preventDefault(); back();});
  function dismiss() {
    if (sheet.open) sheet.close();
    dialog='';
    clearPadFocus();
  }
  function back() {
    if (dialog==='lost') undo();
    else if (dialog==='won') index===levels.length-1?open('map'):advance();
    else if (atEnd()) open(current.h?'won':'lost');
    else dismiss();
  }
  function advance() {
    const next=index+1;
    if (next>=levels.length) open('map'); else enter(next,solved(next));
  }
  function button(id,label,primary=false) {
    return `<button data-do="${id}" class="${primary?'primary':''}">${t(label)}</button>`;
  }
  function open(kind) {
    if (!dialog && atEnd() && kind!=='won' && kind!=='lost') return;
    if (kind==='map') chapter=Math.floor(index/12);
    dialog=kind;
    renderSheet();
    if (!sheet.open) sheet.showModal();
    focusDefault();
  }
  function focusDefault() {
    const focus=panel.querySelector('.primary,.current')||panel.querySelector('[data-level]');
    if (focus) focus.focus({preventScroll:true});
    sheet.scrollTop=0;
  }
  function renderSheet() {
    const won=dialog==='won';
    $('heading').textContent=t(dialog);
    $('close').hidden=won||dialog==='lost';
    const feed=window.BooplandFeed ? '<p class="small">'+BooplandFeed.saveNote+'</p>':'';
    if (dialog==='map') {
      const medals=records.filter(r=>r.star).length;
      panel.innerHTML=`
        <div class="row chapter"><button class="bare" data-do="prev" aria-label="${t('prev')}">${'<i>'+icon('left')+'</i>'}</button>
        <b>${chapter+1} / ${chapters}　${chapterName(chapter)}</b>
        <button class="bare" data-do="nextPage" aria-label="${t('nextPage')}"><i>${icon('right')}</i></button></div>
        <div id="list">${Array.from({length:12},(_,j)=>{
          const n=chapter*12+j, r=records[n];
          return `<button data-level="${n}" class="${n===index?'current':''}" aria-label="${levelName(n)+(r.best?' · '+t('best',{n:r.best}):'')}" title="${t('par',{n:levels[n][2]})}">${n+1}${r.star?'<i>'+svg(star)+'</i>':r.best?'<i>'+icon('check')+'</i>':r.path?'·':''}</button>`;
        }).join('')}</div>
        <p class="small">${t('medals',{n:medals,total:levels.length})} · ${t('challenge')}</p>${feed}`;
    } else if (dialog==='help') {
      const rules=[['rules',candle(5)],['door',gate],['pickup',wax],['light',lantern(true)]];
      panel.innerHTML=rules.map(([k,art])=>`<p class="rule"><i>${svg(art)}</i>${t(k)}</p>`).join('')+
        '<p class="small">'+t('controls')+'</p>'+feed+'<div class="row">'+button('retry','retry')+button('resume','resume',true)+'</div>';
    } else {
      const medal=won && !record.assisted && record.path.length===puzzle.par;
      const msg=won?(medal?'earned':'challenge'):'empty';
      const scene=won ? svg(`<g transform="translate(92 2)">${lantern(true)}</g><g transform="translate(13 0)">${candle(current.h,'joy')}</g>${spark(23,20,1.3)}${spark(107,10)}`,'0 -8 200 110') : svg(candle(0));
      panel.innerHTML=`<div class="result">${scene}</div>
        <p class="score">${levelName(index)} · ${t('steps',{n:record.path.length})}</p>
        <p>${won?t('par',{n:puzzle.par})+'　'+t('best',{n:record.best}):t('lights',{n:counter(current.lit),total:puzzle.lamps})}</p>
        <p class="record">${won?'<i>'+svg(star)+'</i>':''}${t(msg)}</p>
        <div class="row">${button('retry','retry')}${won?button('advance',index===levels.length-1?'map':'next',true):button('undo','undo',true)}</div>
        ${won && index===levels.length-1 ? '' : '<div class="row">'+button('map','levels')+'</div>'}`;
    }
  }
  panel.addEventListener('click',e=>{
    const el=e.target.closest('button');
    if (!el) return;
    if (el.dataset.level!=null) {
      const n=+el.dataset.level;
      enter(n, solved(n));
      return;
    }
    switch (el.dataset.do) {
      case 'retry': enter(index,true); break;
      case 'advance': index===levels.length-1?open('map'):advance(); break;
      case 'map': open('map');break;
      case 'undo': undo();break;
      case 'resume': dismiss();break;
      case 'prev':case 'nextPage':
        chapter=(chapter+(el.dataset.do==='prev'?-1:1)+chapters)%chapters;
        renderSheet();panel.querySelector('[data-do="'+el.dataset.do+'"]').focus();break;
    }
  });
  function solved(n) {
    const b=board(levels[n]);
    let s=b.initial;
    for (const c of records[n].path) s=s && step(b,s,directions.indexOf(c));
    return s?.lit===b.all;
  }
  // Keyboard and standard pads share the same menu navigation.
  let padFocus=null;
  function clearPadFocus() { padFocus?.classList.remove('padFocus'); padFocus=null; }
  function menuDir(d) {
    const list=[...sheet.querySelectorAll('button,a')].filter(el=>el.offsetWidth && !el.disabled);
    let from=document.activeElement;
    if (!list.includes(from)) from=list[0];
    const center=el=>{
      const r=el.getBoundingClientRect();
      return [r.x+r.width/2,r.y+r.height/2];
    };
    const [x,y]=center(from);
    let next=null, min=Infinity;
    for (const el of list) {
      const [xx,yy]=center(el);
      const dx=xx-x,dy=yy-y;
      const distance=[-dy,dx,dy,-dx][d];
      if (distance<4) continue;
      const score=distance+2*Math.abs(d%2?dy:dx);
      if (score<min) {min=score;next=el;}
    }
    if (!next) next=list[(list.indexOf(from)+(d===1 || d===2?1:-1)+list.length)%list.length];
    clearPadFocus();
    next.classList.add('padFocus');padFocus=next;
    next.focus();next.scrollIntoView({block:'nearest'});
  }
  function action(cmd) {
    if (cmd==='retry') {enter(index,true);return;}
    if (dialog) {
      if (typeof cmd==='number') menuDir(cmd);
      if (cmd==='back'||cmd==='help') back();
      if (cmd==='ok') (sheet.contains(document.activeElement) && document.activeElement!==sheet ? document.activeElement : panel.querySelector('.primary'))?.click();
      if (cmd==='undo' && dialog==='lost') undo();
      if (cmd==='map' && dialog!=='map') open('map');
      if (dialog==='map' && (cmd==='prev'||cmd==='nextPage')) panel.querySelector('[data-do="'+cmd+'"]').click();
      return;
    }
    if (typeof cmd==='number') move(cmd);
    else if (cmd==='undo'||cmd==='back') undo();
    else if (cmd==='hint') suggest();
    else if (cmd==='ok'||cmd==='map') open('map');
    else if (cmd==='help') open('help');
  }
  const keys={arrowup:0,w:0,arrowright:1,d:1,arrowdown:2,s:2,arrowleft:3,a:3,
    z:'undo',u:'undo',r:'retry',h:'hint',m:'map',escape:'help',p:'help','?':'help',
    pageup:'prev',pagedown:'nextPage'};
  window.addEventListener('keydown',e=>{
    if (e.altKey||e.ctrlKey||e.metaKey) return;
    const k=e.key.toLowerCase(), cmd=keys[k];
    if (e.repeat && (k==='enter'||k===' ')) {e.preventDefault();return;}
    if (cmd===undefined) return;
    e.preventDefault();
    if (!e.repeat) action(cmd);
  });
  document.addEventListener('pointerdown',clearPadFocus);
  const buttons=['ok','back','undo','hint','prev','nextPage',null,null,'map','help','', '',0,2,3,1];
  let frame=0, lastKeys=new Set();
  function poll() {
    frame=0;
    if (document.hidden) return;
    let pads;
    try {pads=navigator.getGamepads?.();} catch {return;}
    const pad=pads && Array.from(pads).find(p=>p?.connected && p.mapping==='standard');
    if (!pad) {lastKeys.clear();return;}
    const active=new Set();
    buttons.forEach((cmd,i)=>{if (cmd!==null && cmd!=='' && pad.buttons[i]?.pressed) active.add(cmd);});
    if (pad.buttons[7]?.pressed) active.add('retry');
    const x=pad.axes[0],y=pad.axes[1];
    if (Math.max(Math.abs(x),Math.abs(y))>.55) active.add(Math.abs(x)>Math.abs(y)?x>0?1:3:y>0?2:0);
    else if (Math.max(Math.abs(x),Math.abs(y))>.32) {
      for (const k of lastKeys) if (typeof k==='number') active.add(k);
    }
    for (const k of active) if (!lastKeys.has(k)) {action(k);break;}
    lastKeys=active;
    frame=requestAnimationFrame(poll);
  }
  function startPad() {if (!frame) frame=requestAnimationFrame(poll);}
  window.addEventListener('gamepadconnected',startPad);
  window.addEventListener('pageshow',startPad);
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden) {cancelAnimationFrame(frame);frame=0;save();}
    else startPad();
  });
  window.addEventListener('pagehide',save);
  window.addEventListener('boopland:languagechange',()=>{
    paint();
    if (dialog) {renderSheet(); focusDefault();}
  });
  enter(index);
  startPad();
})();



