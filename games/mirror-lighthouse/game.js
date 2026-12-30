(() => {
  'use strict';
  const { maps, trace, hint, remaining, falls, shortest } = MirrorOptics;
  const ns = 'http://www.w3.org/2000/svg';
  const byId = id => document.getElementById(id);
  const tr = (key, values) => BooplandI18n.t("mirror-lighthouse." + key, values);
  const number = i => String(i + 1).padStart(2, '0');
  const letter = x => String.fromCharCode(65 + x);
  const coord = cell => letter(cell.x) + (cell.y + 1);
  const point = v => 90 + 96 * v;
  const log = LightLog;
  const dailyId = maps.length;
  const groups = [0,6,10,15,20,25,30,36,42];
  const art = { lamp:'lamp-art', mirror:'mirror-art', tower:'tower-art', reef:'reef-art', split:'split-art',
    link:'link-art', port:'port-art', buoy:'buoy-art', gate:'gate-art' };
  let current, map, slot, mask, result, par, paths;
  let tier = 0, planning = false, suggestion = null, future = null;
  let bearing = null;
  const controls = byId('mirror-controls');
  const pos = cell => 'translate(' + point(cell.x) + ' ' + point(cell.y) + ')';
  function svg(tag, attributes = {}) {
    const node = document.createElementNS(ns, tag);
    Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
    return node;
  }

  function symbol(id, attributes) {
    return svg('use', { href: '#' + id, ...attributes });
  }

  function smallArt(kind) {
    const node = svg('svg', { viewBox: '-34 -44 68 72', 'aria-hidden': 'true' });
    node.append(symbol(art[kind]));
    return node;
  }

  function drawMargins() {
    const layer = byId('coordinates');
    for (let i = 0; i < 6; i++) {
      const col = svg('text', { x: point(i), y: 26 });
      const row = svg('text', { x: 26, y: point(i) });
      col.textContent = letter(i);
      row.textContent = i + 1;
      layer.append(col, row);
    }
    let ticks = '';
    for (let i = 0; i <= 48; i++) {
      const p = 42 + i * 12;
      const len = i % 8 === 0 ? 10 : i % 4 === 0 ? 7 : 3;
      ticks += 'M' + p + ' 618v' + len + 'M618 ' + p + 'h' + len;
    }
    layer.append(svg('path', { d: ticks, fill: 'none', stroke: '#829487', 'stroke-width': 1 }));
  }

  // Faint depth contours stay behind the route.
  function drawWater(map) {
    const layer = byId('sea-details');
    layer.replaceChildren();
    const contour = svg('g', {
      fill: 'none', stroke: '#8aa79a', 'stroke-width': 1.4, opacity: .46,
      transform: 'rotate(' + (current % 4 * 90) + ' 330 330)'
    });
    contour.innerHTML = '<path fill="#cbdaca" stroke="none" d="M43 43h194q-8 17-35 17-25-3-46 15-14 12-44 6-22-7-36 9-10 12-33 10Z"/><path d="M43 108q19 3 36-14 12-10 34-6 31 4 49-11 17-12 39-11 30 0 43-23M43 117q24 0 42-17 10-8 28-4 32 5 54-12 16-11 37-10 30 0 49-31M43 131q28-4 46-20t29-6q32 4 55-14 14-10 35-9 34-1 56-39M617 507q-25 1-42 26-10 17-37 18-33 2-46 32-4 14-28 34m153-99q-18 1-34 22-12 17-38 19-28 1-41 28-5 14-24 30m137-87q-17 6-27 19-12 14-35 16-30 2-42 29-5 12-18 23"/><path d="M43 52q21 2 45-6m-43 16 21-4m21 11 17-6m-26 6 5-2" stroke="#839784"/>';
    layer.append(svg('rect',{x:43,y:43,width:574,height:574,fill:'url(#lagoon)'}),contour);
  }
  function kindOf(cell) {
    if (cell.index !== undefined) return cell.split ? 'split' : cell.linked ? 'link' : 'mirror';
    return ({T:'tower','#':'reef',p:'port',G:'gate',o:'buoy'})[cell.kind] || 'lamp';
  }

  function drawIslands() {
    const shores = byId('shores');
    shores.replaceChildren();
    controls.replaceChildren();
    for (const cell of map.cells) {
      if ('.#po'.includes(cell.kind)) continue;
      shores.append(symbol('isle', { transform: pos(cell) + ' translate(0 5) scale(' + (cell.id % 2 ? 1 : -1) + ' 1)' }));
      if (cell.index === undefined && cell.kind !== 'T') continue;
      const button = document.createElement('button');
      button.className = 'turn';
      button.style.left = cell.x * 100 / map.width + '%';
      button.style.top = cell.y * 100 / map.height + '%';
      button.dataset.pos = coord(cell);
      button.dataset.cell = cell.id;
      if (cell.kind==='T') {
        button.className='bearing';
        button.onclick=()=>selectTower(cell);
        controls.append(button);
        continue;
      }
      button.addEventListener('click', event => {
        if (result.complete) return;
        if (planning && suggestion !== cell) {
          suggestion = cell;
          showForecast();
          return;
        }
        const keyboard = event.detail === 0;
        slot.turns += cell.index;
        mask ^= 1 << cell.index;
        updateRoute(cell);
        if (result.complete && keyboard) byId('action').focus();
      });
      controls.append(button);
    }
  }

  function selectTower(cell) {
    if (result.complete) return;
    bearing=bearing===cell ? null : cell;
    drawRoute();
    renderText();
  }

  function rayPath(ray) {
    return ray.segments.map(([x,y,u,v]) => 'M' + point(x) + ' ' + point(y) + 'L' + point(u) + ' ' + point(v)).join(' ');
  }
  function drawRoute(changed, previous) {
    const ray = future || result, showMask = future ? mask ^ (1 << suggestion.index) : mask;
    const d = rayPath(ray);
    const rays = byId('rays');
    rays.replaceChildren();
    if (bearing && !result.complete) {
      const survey=trace(map,showMask,{tower:bearing,open:ray.open});
      const guide=rayPath(survey);
      rays.append(svg('path',{d:guide,stroke:'#fff9f2','stroke-width':8,opacity:.8}));
      rays.append(svg('path',{class:'return-path',d:guide,stroke:'#674789',
        'stroke-width':4.5,'stroke-dasharray':'10 9.2'}));
    }
    if (future) {
      rays.append(svg('path',{d:rayPath(result),stroke:'#aa6a2e','stroke-width':3,opacity:.44}));
    }
    const colors = future ? [['#e9fff7',11],['#196865',7]] :
      [['#ffec9e95',16],['#ab5b21',7],['#ffbf4e',5],['#fff9d0',2.5]];
    for (const [stroke,width] of colors) rays.append(svg('path',{d,stroke,'stroke-width':width}));
    rays.append(svg('path',{d,class:'current','stroke-width':future ? 3 : 2.5,stroke:future ? '#d6faf0' : '#fff'}));
    for (const [x,y,u,v] of ray.segments) {
      const angle = Math.atan2(v-y,u-x) * 180 / Math.PI;
      rays.append(svg('path',{d:'m-5-6 9 6-9 6',stroke:future ? '#185c58' : '#ac6823',
        'stroke-width':3,transform:'translate(' + point((x+u)/2) + ' ' + point((y+v)/2) + ') rotate(' + angle + ')'}));
    }
    const objects = byId('objects');
    objects.replaceChildren();
    for (const cell of map.cells) {
      if (cell.kind === '.') continue;
      const group = svg('g',{transform:pos(cell)});
      const kind = kindOf(cell);
      const active = ray.lit.has(cell.id) || ray.open && 'oG'.includes(cell.kind) || ray.tidal && cell.kind === 'p';
      if (active) {
        group.style.setProperty('--window','#fff9aa');
        group.style.setProperty('--lamp','#fff68b');
        group.style.setProperty('--lift','-22px');
        group.append(svg('circle',{cy:kind === 'tower' ? -22 : 0,r:38,fill:future ? '#79caba61' : '#ffda6969'}));
        if (kind === 'tower' || kind === 'buoy') group.append(symbol('flare'));
        if (kind === 'tower' && !future && !previous?.lit.has(cell.id)) group.classList.add('flash');
      }
      const piece = symbol(art[kind]);
      if (cell.index !== undefined && falls(cell,showMask)) piece.setAttribute('transform','scale(-1 1)');
      if (changed && changed.index === cell.index) piece.classList.add('turned');
      group.append(piece);
      if (kind === 'lamp') group.append(symbol('emission',{transform:'rotate('+(cell.direction-1)*90+')'}));
      if (active && kind === 'tower') {
        group.append(svg('path',{d:'M13 11l8 8 16-20',stroke:'#fffbe6','stroke-width':10,fill:'none'}));
        group.append(svg('path',{d:'M13 11l8 8 16-20',stroke:'#346544','stroke-width':5,fill:'none'}));
      }
      objects.append(group);
    }
  }

  function title(i) {
    if (i === dailyId) return tr('day');
    if (i < 6) return tr('name'+(i+1));
    const g = groups.findIndex(start=>start>i)-1;
    return tr('zone'+g)+' · '+(i-groups[g]+1);
  }
  function lesson() {
    if (current < 6) return tr('brief'+(current+1));
    if (current < 10) return tr('reverse');
    if (current < 15) return tr('portRule');
    if (current < 20) return tr('linkRule');
    if (current < 25) return tr('gateRule');
    if (map.gate && !result.open) return tr('gateRule');
    if (map.pairs.length) return tr('linkRule');
    if (map.ports.length) return tr('portRule');
    return tr('cluster');
  }
  function clue() {
    if (result.stops[0]?.kind === 'gate') return tr('shut');
    if (result.repeats) return tr('loop');
    const stop = result.stops.find(s=>s.kind === 'block') || result.stops[0];
    return stop ? tr(stop.kind, {pos:coord(stop.cell)}) : tr('reverse');
  }
  function surveying() {
    return current !== dailyId && paths.length > 1 && slot.routes.length > 0;
  }
  function report() {
    if (result.complete) {
      if (slot.assisted) return tr('assisted');
      if (slot.turns.length === par && surveying()) {
        return '★ ' + tr(slot.routes.length === paths.length ? 'found' : 'another',
          {n:slot.routes.length, total:paths.length});
      }
      if (slot.turns.length === par) return '★ ' + tr('perfect');
      return tr('extra',{n:slot.turns.length-par});
    }
    if (future) return tr('forecast',{pos:coord(suggestion),n:future.lit.size,total:map.targets.length});
    if (tier === 2) return tr('point',{pos:coord(suggestion)}) + ' ' + tr('left',{n:remaining(map,mask)});
    if (tier === 1) return clue() + ' ' + tr('left',{n:remaining(map,mask)});
    if (bearing) return coord(bearing)+' · '+tr('survey');
    if (planning) return tr('planning');
    if (slot.turns.length && (result.repeats || result.stops[0]?.kind === 'gate')) return clue();
    if (surveying() && slot.routes.length < paths.length && !slot.turns.length) return tr('pins');
    if (current === 5 && slot.turns.length) return tr('cluster');
    return lesson();
  }
  function allDone() { return maps.every((m,i)=>log.slots[i].best); }
  function renderText() {
    const daily = current === dailyId;
    byId('index').textContent = daily ? log.date : tr('index',{n:number(current)});
    byId('chart-title').textContent = title(current);
    byId('daily').setAttribute('aria-pressed',String(daily));
    byId('daily').querySelector('span').textContent = tr(daily && log.date === log.today() ? 'voyage' : 'day');
    byId('daily').setAttribute('aria-label',byId('daily').textContent.trim());
    byId('daily').title = byId('daily').getAttribute('aria-label');
    const tip = tier || planning;
    byId('brief').hidden = !!tip;
    byId('hint-text').hidden = !tip;
    byId(tip?'hint-text':'brief').textContent = (tier ? tier+'/3 · ' : '') + report();
    document.querySelector('.journal').classList.toggle('lit',result.complete);
    document.querySelector('.plate').classList.toggle('thinking',!!tip);
    byId('status').textContent = tr(result.complete ? (!daily && allDone() ? 'all' : 'ready') :
      slot.assisted ? 'helped' : map.gate ? (result.open?'open':'closed') : 'lit');
    byId('count').textContent = result.lit.size + ' / ' + map.targets.length;
    byId('moves').textContent = slot.turns.length;
    byId('par').textContent = par;
    byId('best').textContent = (slot.clean.length===par ? '★ ' : '') + (slot.best.length || '—');
    byId('storage').hidden = log.writable;
    byId('storage').title = tr('noSave');
    byId('storage').setAttribute('aria-label',tr('noSave'));
    byId('undo').disabled = !slot.turns.length;
    byId('preview').disabled = result.complete;
    byId('preview').setAttribute('aria-pressed',String(planning));
    const next = daily ? 'voyage' : current === maps.length-1 && allDone() ? 'again' : 'next';
    byId('action-label').textContent = tr(result.complete ? next : planning ? 'close' : ['hint','locate','preview','close'][tier]);
    byId('action-icon').setAttribute('href',result.complete?'#i-next':(tier === 3||planning)?'#i-close':'#i-hint');
    for (const button of controls.children) {
      const cell = map.cells[+button.dataset.cell];
      if (cell.kind==='T') {
        button.disabled=result.complete;
        button.setAttribute('aria-pressed',String(bearing===cell));
        button.title=coord(cell)+' · '+tr('survey');
        button.setAttribute('aria-label',button.title);
        continue;
      }
      const angle = tr(falls(cell,future ? mask ^ (1 << suggestion.index) : mask)?'fall':'rise');
      const marked = surveying() && slot.routes.length < paths.length && !result.complete &&
        ((slot.routes.at(-1) ^ map.start) & (1 << cell.index));
      button.classList.toggle('marked',Boolean(marked));
      button.disabled = result.complete;
      button.title = tr('piece',{pos:coord(cell),kind:tr(kindOf(cell)),angle});
      button.setAttribute('aria-label',button.title);
      button.classList.toggle('hinted',suggestion?.index === cell.index);
    }
    byId('progress').textContent = title(current)+' · '+tr('moves')+' '+slot.turns.length;
  }

  function legend() {
    const kinds = Object.keys(art);
    byId('legend').replaceChildren();
    byId('guide-list').replaceChildren();
    for (const kind of kinds) {
      if (map.cells.some(c=>c.kind!=='.' && kindOf(c)===kind)) {
        const item = document.createElement('span');
        item.className='legend-item';
        item.append(smallArt(kind),tr(kind));
        byId('legend').append(item);
      }
      const term = document.createElement('dt');
      term.append(smallArt(kind),tr(kind));
      const detail = document.createElement('dd');
      detail.textContent = tr(kind+'Rule');
      byId('guide-list').append(term,detail);
    }
  }
  function atlas() {
    const levels = byId('charts');
    levels.replaceChildren();
    let done=0, stars=0;
    maps.forEach((m,i)=>{
      const s = log.slots[i];
      const button = document.createElement('button');
      button.className='chart-choice';
      if (s.best) {
        done++;
        if (s.clean.length===remaining(m,m.start)) { button.classList.add('star'); stars++; }
        else button.classList.add('done');
      }
      const label = tr('choose',{n:number(i),name:title(i)})+
        (s.best?' · '+tr('best')+' '+s.best.length:'') + (button.classList.contains('star')?' · '+tr('perfect'):'');
      const count = shortest(m).length;
      if (count > 1) {
        button.dataset.fork = s.routes.length === count ? '◆' : s.routes.length ? '◈' : '◇';
      }
      button.title=label + (count > 1 ? ' · '+button.dataset.fork+' '+s.routes.length+'/'+count : '');
      button.setAttribute('aria-label',button.title);
      button.textContent=number(i);
      if (i===current) button.setAttribute('aria-current','step');
      button.addEventListener('click',()=>{ byId('book').close(); openChart(i); });
      levels.append(button);
    });
    byId('summary').textContent=tr('cleared')+' '+done+'/'+maps.length+'   ·   ★ '+stars;
    byId('save-note').textContent=(log.writable?'':tr('noSave')+' ') + tr('scoring')+' '+tr('forks');
  }
  function clearTip() {
    tier=0;
    suggestion=future=null;
    planning=false;
  }
  function showForecast() {
    future = trace(map,mask ^ (1 << suggestion.index));
    drawRoute();
    renderText();
  }
  function updateRoute(changed) {
    clearTip();
    const previous = changed && result;
    result=trace(map,mask);
    if (result.complete) bearing=null;
    if (current !== dailyId && result.complete && !slot.assisted && slot.turns.length === par &&
        !slot.routes.includes(mask)) slot.routes.push(mask);
    log.record(result.complete);
    drawRoute(changed,previous);
    renderText();
  }
  function openChart(i) {
    bearing=null;
    log.select(i);
    current=i;
    map=i===dailyId?log.tide:maps[i];
    slot=log.slots[i];
    par=remaining(map,map.start);
    paths=shortest(map);
    mask=map.start;
    for (const digit of slot.turns) mask^=1 << Number(digit);
    drawWater(map);
    drawIslands();
    legend();
    updateRoute();
  }
  byId('restart').onclick=()=>{
    bearing=null;
    mask=map.start;
    slot.turns='';
    slot.assisted=false;
    updateRoute();
  };
  byId('undo').onclick=()=>{
    const last=Number(slot.turns.slice(-1));
    slot.turns=slot.turns.slice(0,-1);
    mask^=1<<last;
    updateRoute(map.optics[last]);
  };
  byId('preview').onclick=()=>{
    const enabled=!planning;
    clearTip();
    planning=enabled;
    drawRoute();
    renderText();
  };
  byId('action').onclick=()=>{
    if (result.complete) {
      if (current===dailyId) openChart(log.last);
      else {
        const first=maps.findIndex((m,i)=>!log.slots[i].best);
        const next=current<maps.length-1?current+1:Math.max(first,0);
        openChart(next);
        if (result.complete) byId('restart').click();
      }
    } else {
      if (planning || tier===3) {
        clearTip();
        drawRoute();
        return renderText();
      }
      else if (++tier===2) {
        slot.assisted=true;
        suggestion=hint(map,mask);
        log.record(false);
      } else if (tier===3) return showForecast();
      renderText();
    }
  };
  byId('daily').onclick=()=>openChart(current===dailyId&&log.date===log.today()?log.last:dailyId);
  byId('atlas').onclick=()=>{ atlas(); byId('book').showModal(); };
  byId('help').onclick=()=>{ const guide=byId('guide'); guide.showModal(); guide.scrollTop=0; };
  byId('pause').onclick=()=>byId('rest').showModal();
  for (const id of ['close','close-book','resume']) {
    const button=byId(id), dialog=button.closest('dialog');
    button.onclick=()=>dialog.close();
    dialog.onclick=e=>{
      if(e.target!==dialog)return;
      const box=dialog.getBoundingClientRect();
      if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom) dialog.close();
    };
  }
  document.addEventListener('keydown',event=>{
    if (document.querySelector('dialog[open]') || event.repeat || event.altKey) return;
    if (event.ctrlKey || event.metaKey) {
      if (!event.shiftKey && event.key.toLowerCase()==='z' && !byId('undo').disabled) {
        event.preventDefault();
        byId('undo').click();
      }
      return;
    }
    if (event.key==='Escape' && (planning||tier)) { clearTip(); drawRoute(); renderText(); }
    else if (event.key==='Escape' && bearing) selectTower(null);
    else if (event.key.toLowerCase()==='t') selectTower(map.targets[map.targets.indexOf(bearing)+1] || null);
    else if (event.key.toLowerCase()==='p') byId('pause').click();
  });
  document.addEventListener('visibilitychange',()=>{
    if (document.hidden && !document.querySelector('dialog[open]') && !result.complete && slot.turns.length) byId('pause').click();
    if (!document.hidden) renderText();
  });
  window.addEventListener('boopland:languagechange',()=>{
    legend(); renderText();
    if (byId('book').open) atlas();
  });
  drawMargins();
  openChart(window.BooplandFeed?.pick(maps.length) ?? log.current);
})();
