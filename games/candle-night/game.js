(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const { board, directions, step, hint, outOfOrder } = window.CandleRoute;
  const { svg, defs, star, moon, wax, gate, lantern, candle, icon, spark } = window.CandleArt;
  const levels = window.CandleLevels, chapters = levels.length / 12;
  const flags = window.CandleDetours.length;
  const detours = window.CandleDetours.concat(window.CandleWinds);
  const gust = '<path d="M12 40h43q16 0 16-13a11 11 0 0 0-22 0M21 54h54q14 0 14-13a10 10 0 0 0-10-10M11 68h40q14 0 14 12a10 10 0 0 1-20 0" fill="none" stroke="#2f7281" stroke-width="7" stroke-linecap="round"/>';
  let windPage = false;
  const makeBoard = (n, side) => side
    ? board(levels[detours[n][0]-1],detours[n])
    : board(levels[n]);
  const t = (key, values) => BooplandI18n.t('candle-night.' + key, values);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const sheet = $('sheet'), panel = $('content');
  const saveKey = 'boopland:candle-night:v1';
  const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
    merge(next, other, before) {
      for (const key of ['records','bonus']) {
        next[key].forEach((r,i) => {
          const prev = before[key]?.[i];
          const saved = loadRecord(other[key]?.[i], key === 'records' ? levels[i][2] : detours[i][3]);
          if (r.path === (prev?.path || '') && r.assisted === !!prev?.assisted) {
            r.path = saved.path;
            r.assisted = saved.assisted;
          }
          if (saved.best) r.best = Math.min(r.best || Infinity,saved.best);
          r.star ||= saved.star;
        });
      }
    }
  });
  let saved, store;
  try {
    store = tabSave;
    saved = JSON.parse(store.getItem(saveKey));
  } catch { /* The game also runs without storage. */ }
  const validLevel = i => Number.isInteger(i) && !!levels[i];
  let index = window.BooplandFeed?.pick(levels.length) ?? (validLevel(saved?.level) ? saved.level : 0);
  let branch = !window.BooplandFeed && Number.isInteger(saved?.branch) && detours[saved.branch] ? saved.branch : -1;
  function loadRecord(r, par) {
    return {
      path: typeof r?.path === 'string' && r.path.length < 64 ? r.path : '',
      assisted: !!r?.assisted,
      best: Number.isInteger(r?.best) && r.best >= par && r.best < 64 ? r.best : 0,
      star: !!r?.star && r?.best === par
    };
  }
  const records = levels.map((level,i) => loadRecord(saved?.records?.[i],level[2]));
  const bonus = detours.map((def,i) => loadRecord(saved?.bonus?.[i],def[3]));
  const inDetour = () => branch >= 0;
  const activeIndex = () => inDetour() ? branch : index;
  const finalLevel = () => activeIndex() === (inDetour() ? detours : levels).length-1;
  let advice = null;
  let puzzle, history, current, record, cells, chapter, face = 1;
  let dialog = '', finishTimer, note = '', values, warn, suggestion = -1;
  let unit = 0;
  function save() {
    try { store?.setItem(saveKey, JSON.stringify({level:index,records,branch,bonus})); }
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
  const activeTitle = () => inDetour()?t('trial',{n:branch+1}):levelName(index);
  const orderKey = () => puzzle.flag.last ? 'flagLast' : 'flagFirst';
  const ribbon = n => `<span class="ribbon" aria-hidden="true">${n}</span>`;
  const flagNumber = () => puzzle.flag.last ? puzzle.lamps : 1;
  function objective() {
    if (!puzzle.flag) return '<span class="goal gust"><i>'+svg(gust)+'</i>'+t('wind')+' −2</span>';
    const done = current.lit & puzzle.tiles[puzzle.flag.pos].lamp;
    return `<span class="goal ${done?'met':''}">${ribbon(flagNumber())}${t(orderKey())}${done?'<i>'+icon('check')+'</i>':''}</span>`;
  }
  function recoverLabel() {
    return t('recover',{n:advice.back});
  }
  function msg(key='', args={}, bad=false) {
    note=key; values=args; warn=bad;
    updateText();
  }
  function updateText() {
    const n = record.path.length;
    $('number').textContent = activeTitle();
    $('levels').setAttribute('aria-label', t('levels')+' · '+activeTitle());
    const swap = inDetour()?t('main'):t('detours');
    $('switch').innerHTML = '<i>'+icon(inDetour()?'back':'pennant')+'</i><span>'+swap+'</span>';
    $('switch').title = swap;
    $('switch').setAttribute('aria-label',swap);
    $('legend').hidden = inDetour();
    $('objective').hidden = !inDetour();
    if (inDetour()) $('objective').innerHTML = objective()+'<span class="source">'+levelName(detours[branch][0]-1)+'</span>';
    $('moves').textContent = t('steps',{n});
    $('par').textContent = t('par',{n:puzzle.par});
    $('height').textContent = current.h;
    $('count').textContent = counter(current.lit)+' / '+puzzle.lamps;
    $('count').setAttribute('aria-label',t('lights',{n:counter(current.lit),total:puzzle.lamps}));
    const trapped = !!advice?.back && !atEnd();
    $('hint').classList.toggle('recovery',trapped);
    $('hint').querySelector('i').innerHTML = icon(trapped?'rewind':'hint');
    $('hint').querySelector('span').textContent = trapped ? recoverLabel() : t('hint');
    $('note').classList.toggle('warn', trapped || !!warn);
    const guiding = !inDetour() && index===0 && ('URDRR'.startsWith(record.path) || 'UDRRR'.startsWith(record.path));
    const orderPending = puzzle.flag && (puzzle.flag.last ? counter(current.lit)<puzzle.lamps-1 : !current.lit);
    const regular = guiding && n<5 ? ['intro','intro2','intro3','intro4','intro5'][n] : orderPending ? 'flagRule' : inDetour() && !puzzle.flag ? 'windRule' : 'play';
    if (trapped && (!warn || note==='last' || note==='tooLow')) {
      const event = current.h===1 ? 'last' : note==='lit'?'deadLight':note==='grew'?'deadWax':'rewind';
      $('note').textContent = t(event,{n:advice.back,h:current.h});
    } else $('note').textContent = t(note || regular, values);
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
      const type=hasWax?'wax':tile.max?'gate':lit?'lit':tile.min?'lamp':tile.gust?'wind':'blank';
      const preview=near ? step(puzzle,current,dir) : null;
      const height=preview?.h ?? current.h-1;
      const bad=near && (!preview || !height || (!lit && tile.min>height));
      let label=type==='blank'?t('road'):type==='lamp'?t('need',{n:tile.min}):type==='gate'?t('limit',{n:tile.max}):t(type);
      const marked=p===puzzle.flag?.pos;
      if (marked) label+=' · '+t(orderKey());
      if (active) label=t('you',{n:current.h})+' · '+label;
      if (near) label+=' · '+t('arrival',{n:height})+(bad?' · '+t(!preview?(tile.max?'blocked':'wrongOrder'):!height?'out':'short'):'');
      el.setAttribute('aria-label',label);
      el.className='cell '+type+(near?' near':'')+(active?' active':'')+(bad?' warn':'')+(suggestion===p?' suggest':'');
      if (el.dataset.kind!==type) {
        el.dataset.kind=type;
        el.querySelector('.object')?.remove();
        el.querySelector('.tag')?.remove();
        el.querySelector('.ribbon')?.remove();
        if (marked) el.insertAdjacentHTML('beforeend',ribbon(flagNumber()));
        if (type!=='blank') {
          const art=tile.gust?gust:hasWax?wax:tile.max?gate:lantern(lit);
          const tag=tile.gust?'−2':hasWax?'+3':tile.max?'≤'+tile.max:lit?'<i>'+icon('check')+'</i>':'≥'+tile.min;
          el.insertAdjacentHTML('beforeend',`<span class="object ${type}">${svg(art)}</span><span class="tag ${type}">${tag}</span>`);
        }
      }
      el.querySelector('.preview')?.remove();
      if (near) el.insertAdjacentHTML('beforeend','<span class="preview">'+height+'</span>');
    }
    const pawn=$('pawn');
    pawn.style.cssText=posStyle(current.pos)+';--facing:'+face;
    pawn.classList.toggle('onItem', !!(here.lamp || here.max || here.gust));
    pawn.innerHTML=svg(candle(current.h, finished&&current.h?'joy':'idle'));
    $('undo').disabled=history.length===1;
    $('scale').innerHTML=Array.from({length:Math.max(8,current.h)},(_,i)=>
      '<span'+(i>=current.h?' class="empty"':'')+'></span>').join('');
    updateText();
  }
  function enter(i, fresh=false, side=false) {
    clearTimeout(finishTimer);
    dismiss();
    branch=side?i:-1;
    if (!side) index=i;
    puzzle=makeBoard(i,side);
    record=(side?bonus:records)[i];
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
    advice=current.lit===puzzle.all ? null : hint(puzzle,history);
    $('fx').replaceChildren();
    buildRoad(); paint(); save();
    if (atEnd()) open(current.h?'won':'lost');
  }
  function restart() { enter(activeIndex(),true,inDetour()); }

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
      if (outOfOrder(puzzle,prev,dest)) {
        bump(cells[puzzle.flag.pos].querySelector('.ribbon'));
        msg('wrongOrder',{},true);
      } else msg('tooTall',{h:prev.h-1,n:tile.max},true);
      return;
    }
    if (d%2) face=d===1?1:-1;
    suggestion=-1; history.push(current=next); record.path+=directions[d];
    // A descendant of a dead end cannot regain a route without rewinding.
    // Keep the nearest playable prefix even if the player keeps exploring.
    advice = next.lit===puzzle.all ? null : advice?.back ? {back:advice.back+1} : hint(puzzle,history);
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
  function undo(count=1) {
    if (history.length<2 || (dialog && dialog!=='lost')) return;
    clearTimeout(finishTimer);dismiss();
    const old=current;
    history.length-=count;
    current=history[history.length-1];
    record.path=record.path.slice(0,-count);
    const horizontal=record.path.match(/[LR](?=[UD]*$)/);
    face=horizontal?.[0]==='L'?-1:1;
    advice=hint(puzzle,history);
    suggestion=-1;note='';warn=false;
    $('fx').replaceChildren();paint();save();
    if (count===1) hop(old.pos,current.pos);
    else animate($('pawn').firstChild,[{scale:'.65',opacity:.3},{scale:'1.1'},{scale:'1',opacity:1}],260);
    if (!advice?.back) msg('restored',{n:count,a:old.h,b:current.h,c:counter(old.lit),d:counter(current.lit)});
  }
  function suggest() {
    if (dialog || atEnd()) return;
    const result=advice;
    if (!result) return;
    if (result.back) return undo(result.back);
    record.assisted=true; save();
    suggestion=puzzle.tiles[current.pos].near[result.dir];
    paint();
    msg('follow',{n:step(puzzle,current,result.dir).h});
  }

  $('road').addEventListener('click', e=>{
    const cell=e.target.closest('.cell');
    if (!cell || dialog || atEnd()) return;
    const d=puzzle.tiles[current.pos].near.indexOf(+cell.dataset.p);
    if (d<0) {bump(cell);msg('adjacent',{},true);}
    else move(d);
  });
  let finger=null, swipeId=null;
  $('board').addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0) return;
    swipeId=null;
    finger={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  $('board').addEventListener('pointercancel',e=>{
    if (finger?.id===e.pointerId) finger=null;
  });
  $('board').addEventListener('pointerup',e=>{
    if (!finger || e.pointerId!==finger.id) return;
    const dx=e.clientX-finger.x, dy=e.clientY-finger.y;
    finger=null;
    if (Math.max(Math.abs(dx),Math.abs(dy))<Math.max(19,unit*.37)) return;
    swipeId=e.pointerId;
    move(Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0);
  });
  $('board').addEventListener('click',e=>{
    // A delayed click on the starting tile would spend a second step going back.
    if (swipeId!==null && e.detail && (!e.pointerId || e.pointerId===swipeId || e.sourceCapabilities?.firesTouchEvents)) {
      swipeId=null;
      e.stopPropagation();
    }
  },true);

  $('restart').onclick=restart;
  $('undo').onclick=()=>undo();
  $('hint').onclick=suggest;
  const openMap=()=>open(inDetour()?'detours':'map');
  $('levels').onclick=openMap;
  $('switch').onclick=()=>inDetour()?enter(index):open('detours');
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
    else if (dialog==='won') advance();
    else if (atEnd()) open(current.h?'won':'lost');
    else dismiss();
  }
  function advance() {
    if (finalLevel()) return openMap();
    select(activeIndex()+1,inDetour());
  }
  function button(id,label,primary=false) {
    return `<button data-do="${id}" class="${primary?'primary':''}">${t(label)}</button>`;
  }
  function open(kind) {
    if (!dialog && atEnd() && kind!=='won' && kind!=='lost') return;
    if (kind==='map') chapter=Math.floor(index/12);
    if (kind==='detours') windPage=branch>=flags;
    dialog=kind;
    renderSheet();
    if (!sheet.open) sheet.showModal();
    focusDefault();
  }
  function focusDefault() {
    const focus=dialog==='help'?$('close'):panel.querySelector('.primary,.current')||panel.querySelector('[data-level],[data-branch]');
    if (focus) focus.focus({preventScroll:true});
    sheet.scrollTop=0;
  }
  function renderSheet() {
    const won=dialog==='won';
    $('heading').textContent=t(won && inDetour()?'trialWon':dialog);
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
        <p class="small">${t('medals',{n:medals,total:levels.length})} · ${t('challenge')}</p>
        <button class="modeLink bare" data-do="detours"><i>${icon('pennant')}</i>${t('detours')} · ${bonus.filter(r=>r.best).length} / ${detours.length}</button>${feed}`;
    } else if (dialog==='detours') {
      panel.innerHTML=`
        <button class="modeLink bare gustLink" data-do="wind"><i>${windPage?icon('pennant'):svg(gust)}</i>${t(windPage?'detours':'wind')} · ${windPage?'1–'+flags:(flags+1)+'–'+detours.length}</button>
        <p class="small">${t(windPage?'windRule':'variantRule')}</p>
        <div id="list" class="variants">${detours.map(([source,pos,order,par],n)=>{
          if (windPage !== (n>=flags)) return '';
          const r=bonus[n];
          const name=levelName(source-1)+' · '+t(order==='wind'?'wind':order==='first'?'flagFirst':'flagLast');
          return `<button data-branch="${n}" class="${n===branch?'current':''}" aria-label="${t('trial',{n:n+1})} · ${name}" title="${name} · ${t('par',{n:par})}">
            <b>${n+1}</b><small>${levelName(source-1)}</small>${r.star?'<i>'+svg(star)+'</i>':r.best?'<i>'+icon('check')+'</i>':r.path?'<i>·</i>':''}</button>`;
        }).join('')}</div>
        <div class="modeRow"><button class="modeLink bare" data-do="main"><i>${icon('back')}</i>${t('main')}</button>
        <span>${t('medals',{n:bonus.filter(r=>r.star).length,total:detours.length})}</span></div>${feed}`;
    } else if (dialog==='help') {
      const rules=[['rules',candle(5)],['door',gate],['pickup',wax],['light',lantern(true)]];
      panel.innerHTML=rules.map(([k,art])=>`<p class="rule"><i>${svg(art)}</i>${t(k)}</p>`).join('')+
        (inDetour()?objective()+'<p class="small">'+t(puzzle.flag?'flagRule':'windRule')+'</p>':'')+
        '<p class="small">'+t('rescueHelp')+'</p><p class="small">'+t('controls')+'</p>'+feed+'<div class="row">'+button('retry','retry')+button('resume','resume',true)+'</div>';
    } else {
      const medal=won && !record.assisted && record.path.length===puzzle.par;
      const msg=won?(medal?'earned':'challenge'):'empty';
      const scene=won ? svg(`<g transform="translate(92 2)">${lantern(true)}</g><g transform="translate(13 0)">${candle(current.h,'joy')}</g>${spark(23,20,1.3)}${spark(107,10)}`,'0 -8 200 110') : svg(candle(0));
      panel.innerHTML=`<div class="result">${scene}</div>
        <p class="score">${activeTitle()} · ${t('steps',{n:record.path.length})}</p>
        ${inDetour()?objective():''}
        <p>${won?t('par',{n:puzzle.par})+'　'+t('best',{n:record.best}):t('lights',{n:counter(current.lit),total:puzzle.lamps})}</p>
        <p class="record">${won?'<i>'+svg(star)+'</i>':''}${t(msg)}</p>
        <div class="row">${button('retry','retry')}${won?button('advance',finalLevel()?'levels':'next',true):button('undo','undo')}</div>
        ${won && finalLevel() ? '' : '<div class="row">'+button('map','levels')+(!won && advice?.back?'<button class="primary" data-do="recover">'+recoverLabel()+'</button>':'')+'</div>'}`;
    }
  }
  panel.addEventListener('click',e=>{
    const el=e.target.closest('button');
    if (!el) return;
    if (el.dataset.level!=null) {
      const n=+el.dataset.level;
      select(n,false);
      return;
    }
    if (el.dataset.branch!=null) return select(+el.dataset.branch,true);
    switch (el.dataset.do) {
      case 'retry': restart(); break;
      case 'advance': advance(); break;
      case 'map': openMap();break;
      case 'wind':
        windPage=!windPage;
        renderSheet();focusDefault();break;
      case 'detours': open('detours');break;
      case 'main': inDetour()?enter(index):open('map');break;
      case 'recover': undo(advice.back);break;
      case 'undo': undo();break;
      case 'resume': dismiss();break;
      case 'prev':case 'nextPage':
        chapter=(chapter+(el.dataset.do==='prev'?-1:1)+chapters)%chapters;
        renderSheet();panel.querySelector('[data-do="'+el.dataset.do+'"]').focus();break;
    }
  });
  function select(n,side) {
    const b=makeBoard(n,side);
    let s=b.initial;
    for (const c of (side?bonus:records)[n].path) s=s && step(b,s,directions.indexOf(c));
    enter(n,s?.lit===b.all,side);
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
    if (cmd==='retry') {restart();return;}
    if (dialog) {
      if (typeof cmd==='number') menuDir(cmd);
      if (cmd==='back'||cmd==='help') back();
      if (cmd==='ok') (sheet.contains(document.activeElement) && document.activeElement!==sheet ? document.activeElement : panel.querySelector('.primary'))?.click();
      if (cmd==='undo' && dialog==='lost') undo();
      if (cmd==='map') dialog==='map'?open('detours'):dialog==='detours'?open('map'):openMap();
      if (dialog==='map' && (cmd==='prev'||cmd==='nextPage')) panel.querySelector('[data-do="'+cmd+'"]').click();
      return;
    }
    if (typeof cmd==='number') move(cmd);
    else if (cmd==='undo'||cmd==='back') undo();
    else if (cmd==='hint') suggest();
    else if (cmd==='ok'||cmd==='map') openMap();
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
  enter(activeIndex(),false,inDetour());
  startPad();
})();



