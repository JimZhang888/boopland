(() => {
  'use strict';
  const levels = Burrows.levels.concat(Burrows.patrol);
  const {bits,challenge,history,witness,hint} = Burrows;
  const $ = id => document.getElementById(id);
  const t = (key,values) => BooplandI18n.t('burrows.'+key,values);
  const icon = key => '<svg aria-hidden="true"><use href="#'+key+'"/></svg>';
  const number = i => String(i+1).padStart(2,'0');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'boopland:fox-burrows:v1';
  const tabSave = window.BooplandFeed?.storage ?? window.BooplandProgress({
    merge(next, other, before) {
      next.rounds.forEach((round,i) => {
        const b = loadRound(levels[i],other.rounds?.[i]);
        if (JSON.stringify(round) === JSON.stringify(before.rounds?.[i]) || !round.checks.length && !before.rounds?.[i])
          next.rounds[i] = b;
        next.rounds[i].grade = Math.max(round.grade,b.grade);
      });
      if (JSON.stringify(next.series) === JSON.stringify(before.series ?? null) && other.series)
        next.series = other.series;
      for (const k of ['wins','perfect']) if (Number.isSafeInteger(other[k]) && other[k] >= 0)
        next[k] = other[k] + Math.max(0, next[k] - (before[k] || 0));
    }
  });
  let saved, sessionOnly=false;
  try {
    saved = JSON.parse(tabSave.getItem(key));
  } catch { /* A blocked or damaged save never prevents play. */ }

  function loadRound(g, data) {
    const a = data?.checks;
    const checks = Array.isArray(a) && a.length <= g.cap &&
      a.every(k => Number.isInteger(k) && k >= 0 && k < g.n) ? a : [];
    const grade = data?.grade === 2 ? 2 : data?.grade === 1 ? 1 : 0;
    return {checks, used:!!data?.used, grade};
  }
  const rounds = levels.map((g,i) => loadRound(g,saved?.rounds?.[i]));
  const feed = window.BooplandFeed?.pick(levels.length);
  let current = feed ?? (levels[saved?.current] && Number.isInteger(saved.current) ? saved.current : 0);
  let series = null;
  const old = saved?.series;
  if (Number.isInteger(old?.seed) && old.seed >= 0 && old.seed < 2**32 && [0,1,2].includes(old.round)) {
    series = {seed:old.seed, round:old.round, assisted:!!old.assisted,
      data:loadRound(challenge(old.seed,old.round),old.data)};
  }
  let inSeries = !!(series && saved?.inSeries);
  let wins = Number.isSafeInteger(saved?.wins) && saved.wins > 0 ? saved.wins : 0;
  let perfect = Number.isSafeInteger(saved?.perfect) && saved.perfect > 0 && saved.perfect <= wins ? saved.perfect : 0;
  function save() {
    try {
      tabSave.setItem(key,JSON.stringify({current,rounds,series,inSeries,wins,perfect}));
      sessionOnly=false;
    } catch { sessionOnly=true; }
  }

  let g, round, mask, mode, advice, escape, pos = 0, playing = false, timer;
  let holes, points, size, panel = '', walkAnimation, faceTimer;
  let trailsInMotion = [];
  const chain = () => round.checks;
  const complete = () => rounds.filter(r=>r.grade).length;
  const condition = () => !mask ? 'won' : chain().length >= g.cap ? 'lost' : 'play';
  function refresh() {
    mask = history(g,chain()).at(-1);
    mode = condition();
    $('page').dataset.mode = mode;
    escape = mode === 'lost' ? witness(g,chain()) : null;
    advice = null;
    pos = 0;
  }
  function stopAnimation() {
    clearPrints();
    clearTimeout(faceTimer);
    clearTimeout(timer);
    playing = false;
    walkAnimation?.cancel();
    walkAnimation=null;
    $('portrait').className = '';
    $('track').className = '';
    $('track').firstElementChild.src = 'scout.webp';
    $('track').firstElementChild.style.transform = '';
    $('dens').querySelectorAll('.pressed').forEach(node => node.classList.remove('pressed'));
  }

  function enter() {
    stopAnimation();
    g = inSeries ? challenge(series.seed,series.round) : levels[current];
    round = inSeries ? series.data : rounds[current];
    refresh();
    holes = g.points.map((_,k) => {
      const btn = document.createElement('button');
      btn.className = 'hole';
      btn.dataset.hole = k+1;
      btn.innerHTML = '<span class="mound"><img class="den" src="den.webp" draggable="false" alt="">'+
        '<svg class="mark" viewBox="0 0 24 32"><path/></svg>'+
        '<svg class="fence" viewBox="0 0 44 32">'+
        '<path fill="#ad7544" stroke="#725035" d="M5 2l6-1 1 30H6zM33 1l6 1-1 29h-6z"/>'+
        '<path d="M2 6h40v16H2z" fill="#fce3b9" stroke="#805c38"/>'+
        '<path d="M6 19 12 9m3 10 6-10m3 10 6-10m3 10 5-9" stroke="#b45336" stroke-width="5"/></svg></span><b>'+(k+1)+'</b>';
      btn.addEventListener('click',()=>check(k));
      return btn;
    });
    $('dens').replaceChildren(...holes);
    render();
    layout();
    save();
  }
  function startSeries() {
    series = {seed:Math.floor(Math.random()*2**32),round:0,assisted:false,data:loadRound({})};
    inSeries = true;
    enter();
  }

  // Each road is drawn from the same endpoints that position the hit areas.
  // Compact arrangements fold long paths at the corners without adding edges.
  function layout() {
    const map = $('map');
    const w = map.clientWidth, h = map.clientHeight;
    if (!w || !h) return;
    const coords = g.compact && w/h < 1.56 ? g.compact : g.points;
    const xs = coords.map(p=>p[0]), ys = coords.map(p=>p[1]);
    const xmin = Math.min(...xs), ymin = Math.min(...ys);
    const dx = Math.max(...xs)-xmin, dy = Math.max(...ys)-ymin;
    const base = Math.min(w,h);
    const gutter = g.n <= 4 ? .10 : .06;
    const wide = w/h > 2.25;
    const blend = g.n > 6 && !wide ? 1.03 : 1;
    function positions(s) {
      const bx = Math.min(w-s*(1+gutter),dx*s*(wide ? 3.1 : 2.25));
      const by = Math.min(h-s*1.13,dy*s*1.65);
      return coords.map(([x,y]) => [
        w/2+bx*((x-xmin)/dx-.5),h/2+by*((y-ymin)/dy-.5)-s*.025
      ]);
    }
    function fits(s) {
      const locs = positions(s);
      for (let a=0;a<locs.length;a++) {
        for (let b=0;b<a;b++) {
          const x=Math.abs(locs[a][0]-locs[b][0]), y=Math.abs(locs[a][1]-locs[b][1]);
          if (x<s*.94 && y<s*.82) return false;
          const d = Math.hypot(x,y*.96);
          if (d < s*1.16*blend) return false;
        }
      }
      return true;
    }
    size = Math.floor(Math.min(base*.71,g.n <= 4 ? 145 : g.n <= 6 ? 118 : 104,w/(g.n<=3 ? 2.48 : 2.95)));
    while (size>44 && !fits(size)) size--;
    points = positions(size);
    map.style.setProperty('--den',size+'px');
    points.forEach(([x,y],i) => {
      holes[i].style.left=x+'px';
      holes[i].style.top=y+'px';
    });
    let paths = '', dashes = '', signs = '';
    const width = Math.max(8,size*.15);
    const isLost = mode === 'lost';
    for (const {a,b,one} of g.edges) {
      const [x,y]=points[a], [u,v]=points[b];
      const ex=u-x, ey=v-y, len = Math.hypot(ex,ey);
      const bend = ((a+b)%3-1)*Math.min(12,len*.09);
      const mx=x+ex/2-ey*bend/len, my=y+ey/2+ex*bend/len;
      const road = 'M'+x+' '+y+' Q'+mx+' '+my+' '+u+' '+v;
      const live = isLost && (a===escape[pos] && b===escape[pos+1] || b===escape[pos] && a===escape[pos+1]);
      paths += '<path d="'+road+'" stroke="'+(live?'#e9ad57':'#ddc59a')+'" stroke-width="'+(width+2)+'"/>'+
        '<path d="'+road+'" stroke="'+(live?'#f9cd83':'#f5e4be')+'" stroke-width="'+width+'"/>';
      dashes+='<path d="'+road+'" stroke="'+(live?'#aa4a1c':'#b89767')+'" stroke-width="'+(live?2.5:1.6)+'" stroke-dasharray="4 6"/>';
      if (one) {
        const angle = Math.atan2(ey,ex)*180/Math.PI;
        const s = Math.max(.78,Math.min(1.35,size/84));
        signs+='<g transform="translate('+(mx+x+ex/2)/2+' '+(my+y+ey/2)/2+') rotate('+angle+') scale('+s+')">'+
          '<path d="M-9 -7 0 0-9 7M0-7 9 0 0 7" stroke="#fff2d3" stroke-width="7"/>'+
          '<path d="M-9 -7 0 0-9 7M0-7 9 0 0 7" stroke="#a74922" stroke-width="3.6"/></g>';
      }
    }
    $('trails').innerHTML = paths+'<g id="centerlines">'+dashes+'</g>'+signs;
    clearPrints();
    locateFox();
  }
  function clearPrints() {
    trailsInMotion.forEach(el=>el.remove());
    trailsInMotion=[];
  }
  // A paw moves along each legal escape when only a few routes remain.
  // Keep the full belief set visible, including returns to the checked den.
  function showPrints(old, checked) {
    const row=Burrows.exitsFor(g,chain().length-1,checked);
    const paths=$('centerlines').children, moves=[];
    for (const a of bits(old & ~(1<<checked))) {
      for (const b of bits(row[a])) {
        if (a===b) continue;
        const edge=g.edges.findIndex(e=>e.a===a && e.b===b || e.a===b && e.b===a);
        moves.push({path:paths[edge],reverse:g.edges[edge].a!==a});
      }
    }
    if (moves.length>4 || !Element.prototype.animate) return;
    const width = Math.min(24,Math.max(14,size*.18));
    for (const {path,reverse} of moves) {
      const length=path.getTotalLength();
      if(length < size*1.24) continue;
      const where=f=>path.getPointAtLength((reverse?1-f:f)*length);
      const start=where(.19),end=where(.81),middle=where(.5);
      const angle=Math.atan2(end.y-start.y,end.x-start.x)*180/Math.PI+90;
      const dot=document.createElement('span');
      dot.className='footstep';
      dot.style.width=width+'px';
      dot.innerHTML=icon('paw');
      $('map').appendChild(dot);
      trailsInMotion.push(dot);
      const pose=p=>'translate('+(p.x-width/2)+'px,'+(p.y-width/2)+'px) rotate('+angle+'deg)';
      const a=dot.animate([{transform:pose(start),opacity:0},{transform:pose(middle),opacity:1},{transform:pose(end),opacity:0}],
        {duration:560,easing:'ease-in-out'});
      a.onfinish=()=>dot.remove();
    }
  }
  function locateFox() {
    const k = mode === 'lost' ? escape[pos+1] : mode === 'won' ? chain().at(-1) : null;
    if (k == null || !points?.[k]) return;
    $('track').style.left = points[k][0]+'px';
    $('track').style.top = points[k][1]+'px';
  }
  function showJump() {
    if (mode !== 'lost') return;
    layout();
    walkAnimation?.cancel();
    const fox = $('track'), sprite = fox.firstElementChild;
    sprite.src='scout.webp';
    if (reduced.matches || !fox.animate) return;
    const [x,y] = points[escape[pos]], [tx,ty] = points[escape[pos+1]];
    const move = (f,lift) => 'translate('+(x-tx)*(1-f)+'px,'+((y-ty)*(1-f)-lift)+'px)';
    const lift = Math.min(size*.4,Math.min(y,ty)*.38);
    sprite.src = 'dash.webp';
    sprite.style.transform = x>tx?'scaleX(-1)':'';
    const jump = fox.animate([
      {transform:move(0,0),offset:0},{transform:move(0,0),offset:.22},
      {transform:move(.48,lift),offset:.6},{transform:move(1,0),offset:1}
    ],{duration:700,easing:'ease-in-out'});
    walkAnimation = jump;
    jump.onfinish = () => {sprite.src='scout.webp';sprite.style.transform=''};
  }

  function check(k) {
    if (mode !== 'play' || $('sheet').open || document.hidden || !holes[k]) return;
    const old = mask;
    chain().push(k);
    stopAnimation();
    refresh();
    if (mode === 'won') {
      if (inSeries && series.round === 2 && !round.grade) {
        wins++;
        if (!series.assisted && !round.used) perfect++;
      }
      round.grade = Math.max(round.grade, round.used ? 1 : 2);
    }
    save();
    if (mode === 'lost') playing = !reduced.matches;
    render();
    $('trace').children[chain().length-1].classList.add('fresh');
    if (mode === 'lost') {
      showJump();
      schedule();
    } else if (mode === 'won') {
      $('track').classList.add('arrive');
      $('portrait').className = 'happy';
    } else {
      const hole = holes[k];
      void hole.offsetWidth;
      hole.classList.add('pressed');
      if (!reduced.matches) {
        showPrints(old,k);
        $('mascot').src='dash.webp';
        $('portrait').className='hop';
        faceTimer=setTimeout(()=>{
          $('mascot').src='scout.webp';
          $('portrait').className='';
        },530);
        // Highlight all newly reachable locations, never a guessed identity.
        const targets = bits(mask & ~old);
        for (const j of targets) holes[j].querySelector('.mark').animate?.(
          [{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:400});
      }
    }
  }
  function rewind(length) {
    if (length < 0) return;
    stopAnimation();
    chain().length = length;
    refresh();
    render();
    layout();
    save();
  }
  function retry() {
    round.used=false;
    rewind(0);
  }
  function suggest() {
    if (mode !== 'play') return;
    if (advice && advice.at < chain().length) rewind(advice.at);
    advice = hint(g,chain());
    round.used = true;
    if (inSeries) series.assisted = true;
    save();
    render();
  }
  function next() {
    if (mode !== 'won') return;
    if (inSeries) {
      if (series.round === 2) return startSeries();
      series.round++;
      series.data=loadRound({});
    } else {
      if (current+1===levels.length) return open('pick');
      current++;
    }
    enter();
  }

  function schedule() {
    clearTimeout(timer);
    if (!playing || document.hidden || $('sheet').open || mode !== 'lost') return;
    timer = setTimeout(()=>{
      if (pos+1 === chain().length) playing=false;
      else pos++;
      render();
      if (playing) showJump();
      schedule();
    },1520);
  }
  function playback() {
    if (mode !== 'lost') return;
    playing = !playing;
    if (playing && pos === chain().length-1) {
      pos=0;
      showJump();
    } else if (!playing) {
      walkAnimation?.finish();
    }
    render();
    schedule();
  }
  function seek(i) {
    playing=false;
    pos=i;
    render();
    showJump();
    schedule();
  }

  function tell() {
    const num = bits(mask).length, n = chain().length, last = chain().at(-1)+1;
    let title, line;
    if (mode === 'won') {
      title=t('won');
      line=t('winLine',{n});
      if (inSeries && series.round===2) line=t('finishRun',{n:wins});
      if (!inSeries && complete()===levels.length) line=t('finishAll');
    } else if (mode === 'lost') {
      title=t('lost');
      line=t(escape[pos]===escape[pos+1]?'stay':'walk',{a:chain()[pos]+1,b:escape[pos]+1,c:escape[pos+1]+1});
    } else if (advice) {
      const k=advice.next+1;
      if (advice.at<n) {
        title=t('rewind',{n:n-advice.at});
        line=t('short');
      } else {
        title=t('suggest',{k});
        const left=advice.remaining;
        line=left ? t('prediction',{n:left}) : t('last',{k});
      }
    } else if (num === 1) {
      title=t('one',{k:bits(mask)[0]+1});
      line=t('last',{k:bits(mask)[0]+1});
    } else if (n) {
      title=t('miss',{k:last});
      line=t(g.seal?'patrol':g.gates?'fenced':g.arrows?'direction':n===1?'again':'possible');
    } else {
      title=t('start');
      line=t(g.seal?'patrol':g.gates?'gateIntro':g.arrows?'arrowIntro':'intro',{n:g.cap});
    }
    $('headline').textContent=title;
    $('message').textContent=line;
  }
  function render() {
    const lost = mode==='lost', won = mode==='won', n=chain().length;
    const turn = lost ? pos : n;
    const visible = lost ? history(g,chain())[pos+1] : mask;
    const gate = g.closed[turn%g.closed.length];
    $('place').textContent=inSeries?t('round',{n:series.round+1}):t('level',{n:number(current)});
    $('pick').setAttribute('aria-label',t('levels')+' · '+$('place').textContent);
    $('count').textContent=lost?t('frame',{n:pos+1,m:n}):won?t('cleared'):t('left',{n:bits(mask).length});
    $('mascot').src=(won?'oops':lost?'dash':'scout')+'.webp';
    $('gate').hidden=!g.gates;
    if (g.gates) {
      $('gateLabel').textContent=t('gate');
      $('cycle').innerHTML=g.closed.map((k,i)=>(i?'<i></i>':'')+'<b class="'+(i===turn%g.closed.length?'on':'')+'">'+(k+1)+'</b>').join('');
    }
    tell();
    holes.forEach((btn,k)=>{
      const on=!!(visible & (1<<k));
      const found=won && k===chain().at(-1) || lost && k===escape[pos+1];
      const closed=gate===k && !won;
      btn.disabled=mode!=='play';
      btn.classList.toggle('off',!on&&!found);
      btn.classList.toggle('closed',closed);
      btn.classList.toggle('seal',!!g.seal && !won && k===chain()[lost?turn:turn-1]);
      btn.classList.toggle('advice',advice?.at===n && advice.next===k);
      btn.classList.toggle('found',found);
      btn.classList.toggle('checked',lost&&k===chain()[pos]);
      btn.querySelector('.mark path').setAttribute('d',on ?
        'M4 9Q5 2 12 2C22 2 22 12 16 15Q11 18 11 21M11 28v.4':'M5 8 19 23M19 8 5 23');
      const destinations=bits(g.moves[turn%g.moves.length][k]).map(i=>i+1).join(', ');
      btn.setAttribute('aria-label',t('hole',{k:k+1})+' · '+t(found?'fox':on?'maybe':'empty')+
        (closed?' · '+t('gate'):'')+' · '+t('to',{n:destinations}));
    });
    $('track').classList.toggle('show',lost || won);
    locateFox();
    $('logtitle').textContent=t(lost?'review':'record');
    $('budget').textContent=n+' / '+g.cap;
    $('trace').classList.toggle('long',g.cap>7);
    if ($('trace').childElementCount!==g.cap || ($('trace').firstElementChild?.tagName==='BUTTON')!==lost) {
      $('trace').replaceChildren(...Array.from({length:g.cap},(_,i)=>{
        const token=document.createElement(lost?'button':'span');
        if(lost) token.onclick=()=>seek(i);
        return token;
      }));
    }
    Array.from($('trace').children).forEach((el,i)=>{
      el.className=(i<n?'filled':'')+(lost && i===pos?' now':'');
      el.textContent=i<n ? chain()[i]+1 : '·';
      if (lost) el.setAttribute('aria-label',t('review')+' '+(i+1)+' · '+t('hole',{k:chain()[i]+1}));
    });
    $('undo').hidden=won;
    $('undo').disabled=!n;
    $('restart').disabled=!n&&!round.used;
    $('hint').hidden=won||lost;
    $('hint').querySelector('span').textContent=t(advice && advice.at<n?'goBack':'hint');
    $('next').hidden=!won;
    $('next').querySelector('span').textContent=t(inSeries && series.round===2?'newRun':!inSeries && current===levels.length-1?'levels':'next');
    $('replay').hidden=!lost;
    $('replay').querySelector('span').textContent=t(playing?'pause':pos+1===n?'replay':'play');
    $('replay').querySelector('use').setAttribute('href',playing?'#pause':'#play');
  }

  function populate() {
    $('sheetTitle').textContent=t(panel==='help'?'help':'levels');
    if (panel==='help') {
      $('content').innerHTML='<img class="helpArt" src="dash.webp" alt="">'+
        ['aim','rules','special','patrolRule','tips'].map(s=>'<h3>'+t(s)+'</h3><p>'+t(s==='patrolRule'?'patrol':s+'Text')+'</p>').join('')+
        '<button class="start">'+t('ok')+'</button>';
      $('content').querySelector('.start').onclick=()=>$('sheet').close();
    } else {
      const live = series && !(series.round===2 && series.data.grade);
      $('content').innerHTML='<div class="countline"><b>'+t('done',{n:complete()})+'</b><span>'+t('solo',{n:rounds.filter(r=>r.grade===2).length})+'</span></div>'+
        Array.from({length:levels.length/4},(_,j)=>'<h3>'+t('group'+j)+'</h3><div class="group">'+
          rounds.slice(j*4,j*4+4).map((r,i)=>{
            const idx=j*4+i;
            const label=t('level',{n:number(idx)})+(r.grade?' · '+t('cleared'):'');
            return '<button aria-label="'+label+'" data-level="'+(idx+1)+'" class="'+
              (r.grade?'passed ':'')+(r.grade===2?'solo ':'')+(!inSeries&&idx===current?'current':'')+'">'+
              number(idx)+(r.grade?icon(r.grade===2?'paw':'tick'):'')+'</button>';
          }).join('')+'</div>').join('')+
          '<button id="challenge">'+icon('flag')+t(live?'resume':'run')+'</button><small>'+t('runLine',{n:wins,p:perfect})+'</small>'+
          (window.BooplandFeed||sessionOnly?'<small>'+ (window.BooplandFeed?.saveNote ?? t('temporary'))+'</small>':'');
      $('content').querySelectorAll('[data-level]').forEach(btn=>{
        btn.onclick=()=>{
          current=Number(btn.dataset.level)-1;
          inSeries=false;
          $('sheet').close();
          enter();
        };
      });
      $('challenge').onclick=()=>{
        $('sheet').close();
        if (live) {
          inSeries=true;
          enter();
        } else startSeries();
      };
    }
  }
  function open(which) {
    panel=which;
    clearTimeout(timer);
    walkAnimation?.finish();
    populate();
    $('sheet').showModal();
    $('content').scrollTop=0;
  }
  $('sheet').addEventListener('close',()=>{
    panel='';
    schedule();
  });
  $('sheet').addEventListener('click',e=>{
    if (e.target!==$('sheet')) return;
    const r=$('sheet').getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('sheet').close();
  });
  $('pick').onclick=()=>open('pick');
  $('help').onclick=()=>open('help');
  $('close').onclick=()=>$('sheet').close();
  $('undo').onclick=()=>rewind(chain().length-1);
  $('restart').onclick=retry;
  $('hint').onclick=suggest;
  $('next').onclick=next;
  $('replay').onclick=playback;
  document.addEventListener('keydown',e=>{
    if (e.repeat && e.key==='Enter') { e.preventDefault(); return; }
    if ($('sheet').open || e.altKey || e.ctrlKey || e.metaKey || e.repeat || document.hidden) return;
    const k=e.key.toLowerCase();
    if (/^[1-9]$/.test(k)) check(Number(k)-1);
    else if (k==='z'||k==='backspace') $('undo').hidden || $('undo').click();
    else if (k==='r') retry();
    else if (k==='h') suggest();
    else if (k==='?'||k==='f1') open('help');
    else if (mode==='lost' && ['arrowright','arrowleft'].includes(k)) seek((pos+chain().length+(k==='arrowright'?1:-1))%chain().length);
    else if (k==='enter' && mode==='won' && !e.target.closest('button,a')) next();
    else return;
    e.preventDefault();
  });
  function activity() {
    document.body.classList.toggle('still',document.hidden);
    if (document.hidden) {
      clearPrints();
      clearTimeout(timer);
      clearTimeout(faceTimer);
      walkAnimation?.pause();
    } else {
      if (walkAnimation?.playState==='paused') walkAnimation.play();
      render();
      layout();
      schedule();
    }
  }
  document.addEventListener('visibilitychange',activity);
  window.addEventListener('boopland:languagechange',()=>{
    render();
    if($('sheet').open) populate();
    layout();
  });
  enter();
  new ResizeObserver(layout).observe($('map'));
})();
