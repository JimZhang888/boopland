(() => {
  'use strict';
  const E = window.YarnUntangle, I = window.BooplandI18n;
  if (!E || !I) return; // Shared loader owns script failures and retry.
  const $ = id => document.getElementById(id), t = (key, values) => I.t('yarn.' + key, values);
  const board = $('board'), dialog = $('dialog'), palette = ['#db7959', '#8b9656', '#6788a6', '#db9d38'];
  const skeins = ['peach', 'moss', 'lake', 'honey'];
  const STORAGE = 'boopland-yarn-untangle-v1', NS = 'http://www.w3.org/2000/svg';
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let levelIndex = 0, level, nodes = [], history = [], moves = 0, won = false, drag = null, hint = null;
  let completed = {}, result, initialCrossings = 1, animation = null, frame = 0, renderPending = false, mode = 'help';
  let edgeElements = [], nodeElements = [], saved = null;
  function svg(tag, attributes = {}) {
    const el = document.createElementNS(NS, tag);
    Object.entries(attributes).forEach(([key, value]) => el.setAttribute(key, value));
    return el;
  }
  let solo = {}, revealed = false;
  let drafts = {}, today = E.daily(), dailyBest, inDaily = false, storageOK = true, selected = -1;
  let focusIndex = -1, notice = '', target;
  const goals = new Map();
  function goal(l) {
    if (!goals.has(l.id)) {
      let n = l.initial, steps = 0;
      while (!E.analyze(l,n).solved && steps++ < n.length+2) {
        const h = E.hint(l,n);
        n = E.move(l,n,h.id,h.point);
      }
      goals.set(l.id,steps);
    }
    return goals.get(l.id);
  }
  const countOK = n => Number.isSafeInteger(n) && n >= 0 && n < 1e8;
  function accept(l,s) {
    if (!countOK(s?.moves) || !E.validNodes(l,s.nodes)) return;
    if (!s.moves && s.nodes.some((p,i)=>E.distance(p,l.initial[i])>.001)) return;
    drafts[l.id] = { nodes:E.clone(s.nodes), moves:s.moves, revealed:s.revealed === true };
  }
  function readProgress() {
    let data;
    try { data = JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(STORAGE)); }
    catch (e) { storageOK = e.name === 'SyntaxError'; }
    if (!data || typeof data !== 'object') return;
    for (const l of E.levels) {
      const value = data.completed?.[l.id];
      if (countOK(value) && value) completed[l.id] = value;
      if (completed[l.id] && data.solo?.[l.id] === true) solo[l.id] = true;
      accept(l,data.drafts?.[l.id]);
    }
    if (Number.isInteger(data.level) && E.levels[data.level]) {
      levelIndex = data.level;
      if (!data.daily) accept(E.levels[levelIndex],data);
    }
    if (today.date === data.date) {
      inDaily = !!data.daily;
      if (countOK(data.dailyBest) && data.dailyBest) dailyBest = data.dailyBest;
      accept(today,data.drafts?.[today.id]);
    }
    saved = drafts[inDaily ? today.id : levelIndex+1];
  }
  function refreshDay() {
    const d=E.daily();
    if (today.date===d.date) return;
    let data;
    try { data=JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(STORAGE)); } catch {}
    delete drafts[today.id]; dailyBest=undefined; today=d;
    if(data?.date===today.date){
      if (countOK(data.dailyBest) && data.dailyBest) dailyBest=data.dailyBest;
      accept(today,data.drafts?.[today.id]);
    }
  }
  window.BooplandDay?.onChange(()=>{ if(!inDaily){ refreshDay(); refresh(); } });
  function save() {
    drafts[level.id] = snapshot();
    if(!inDaily)refreshDay();
    else if(today.date!==E.daily().date){
      try { if(JSON.parse((window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(STORAGE))?.date===E.daily().date)return; } catch {}
    }
    try {
      (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(STORAGE,JSON.stringify({ level:levelIndex, ...(drafts[levelIndex+1] || {}),
        completed, drafts, solo, daily:inDaily, date:today.date, dailyBest }));
      storageOK = true;
    } catch { storageOK = false; }
  }
  function record() {
    if (inDaily) dailyBest = Math.min(dailyBest ?? Infinity,moves);
    else {
      completed[level.id] = Math.min(completed[level.id] ?? Infinity,moves);
      if (!revealed) solo[level.id] = true;
    }
  }
  const chapter = id => Math.max(0,Math.ceil((id - 12) / 6));
  const title = id => id<=12 ? t('level'+id) : t('chapter'+chapter(id)) + ' · ' + (1+(id-13)%6);
  const rule = g => g.fixed ? 'fixed' : g.sign===1 ? 'pair' : g.sign===-1 ? 'mirror' : g.axis ? 'rail' : '';
  const badge = g => (g.sign===1?'⇉':'⇄') + String.fromCharCode(65+level.pieces.filter(o=>o.sign).indexOf(g));
  function nodeLabel(id) {
    const color = level.strands.findIndex(s=>s.includes(id)), g = E.piece(level,id);
    return [t('node',{color:t('color'+color), number:level.strands[color].indexOf(id)+1}),
      g.sign ? badge(g) : '',rule(g) ? t(rule(g)) : '', g.sign&&g.axis ? t('rail') : ''].filter(Boolean).join(' · ');
  }

  function buildBoard() {
    $('yarn-layer').replaceChildren(); $('node-layer').replaceChildren(); $('petal-layer').replaceChildren();
    edgeElements = level.edges.map(edge => {
      const group = svg('g');
      const paths = ['yarn-outline', 'yarn-body', 'yarn-stitch', 'yarn-fiber'].map(className => {
        const path = svg('path', { class: className });
        if (className === 'yarn-body') path.setAttribute('stroke', palette[edge.color]);
        group.append(path); return path;
      });
      $('yarn-layer').append(group);
      return paths;
    });
    nodeElements = nodes.map((_, id) => {
      const color = level.strands.findIndex(strand => strand.includes(id));
      const group = svg('g', { class: 'yarn-node', 'data-node': id, tabindex: 0, role: 'button', 'aria-label': nodeLabel(id) });
      const hit = svg('circle', { class: 'node-hit' });
      const halo = svg('circle', { class: 'node-halo' });
      const face = svg('circle', { class: 'node-face', fill: palette[color] });
      const stitches = svg('path', { class: 'node-thread' });
      const yarn = svg('image', { href: skeins[color] + '.webp', x:-1, y:-1, width:2, height:2, 'pointer-events':'none' });
      const g = E.piece(level,id), token = svg('g',{class:'token'});
      if (g.fixed) {
        token.append(svg('path',{d:'M-12 9L4 -11',stroke:'#583f32','stroke-width':4}),
          svg('circle',{cx:6,cy:-10,r:10,fill:'url(#pearl)',stroke:'#63432b','stroke-width':2}),
          svg('circle',{cx:3,cy:-14,r:2.8,fill:'#fff8e3'}));
        group.classList.add('fixed');
      } else if (g.sign) {
        const text = svg('text',{'text-anchor':'middle',y:6});
        text.textContent = badge(g);
        token.append(svg('rect',{x:-21,y:-11,width:42,height:22,rx:8,fill:g.sign===1?'#fff4cd':'#e0edfa',stroke:'#624736','stroke-width':1.5}),text);
      }
      group.append(hit, halo, face, yarn, stitches,token);
      $('node-layer').append(group);
      return { group, hit, halo, face, yarn, stitches, color,token };
    });
  }


  function loadLevel(index, resume = null) {
    cancelDrag(); stopAnimation();
    inDaily = index === -1;
    if (!inDaily) levelIndex = index;
    level = inDaily ? today : E.levels[levelIndex];
    nodes = E.clone(resume ? resume.nodes : level.initial);
    revealed = resume?.revealed === true;
    moves = resume ? resume.moves : 0; history = []; hint = null;
    selected = focusIndex = -1; notice = '';
    result = E.analyze(level,nodes); won = result.solved;
    initialCrossings = E.analyze(level,level.initial).crossings.length;
    target = goal(level);
    if (won && !(inDaily ? dailyBest : completed[level.id])) record();
    buildBoard(); drawRails(); save(); refresh(); render();
  }
  function drawRails() {
    $('rails').replaceChildren();
    for (const g of level.pieces || []) if (g.axis) for (const i of g.ids) {
      const [a,b] = E.railEnds(level,i);
      const track = svg('g',{'data-rail':i});
      for (const cls of ['groove','rail']) track.append(svg('path',{d:`M${a.x} ${a.y}L${b.x} ${b.y}`,class:cls}));
      for (const p of [a,b]) track.append(svg('circle',{cx:p.x,cy:p.y,r:10,class:'stop'}));
      $('rails').append(track);
    }
  }
  function updateStats() {
    $('cross-count').textContent = result.crossings.length;
    $('move-count').textContent = moves;
    $('thread-meter').style.width = Math.max(0,Math.min(100,(1-result.crossings.length/initialCrossings)*100))+'%';
  }
  function message() {
    if (won) {
      if (!inDaily && Object.keys(completed).length===E.levels.length && level.id===48) return t('allDone');
      if (moves<=target) return (solo[level.id] && !revealed ? '♥ ' : '') + t(moves===1?'one':'gold',{moves});
      return t(!inDaily && solo[level.id] && !revealed ? 'alone' : 'success',{moves});
    }
    if (notice) return t(notice);
    if (hint) return hint.show ? t('hintStatus') : t('hintFirst');
    if (focusIndex >= 0) return t('inspect',{n:focusIndex+1,total:result.crossings.length});
    if (drag?.swap !== undefined) return t('swapReady');
    if (selected>=0) return t(rule(E.piece(level,selected)) ||
      (nodes.some((_,i)=>E.exchange(level,nodes,selected,i)) ? 'swapTip' : 'tap'));
    if (result.crowded.length) return t('crowded');
    if (level.pieces) {
      const c = chapter(inDaily ? level.pattern + 13 : level.id);
      return t(['','fixed','rail','pair','mirror','mix','mix'][c]);
    }
    return moves ? t('playing',{count:result.crossings.length}) : t('ready');
  }
  function refresh() {
    updateStats();
    $('page-number').textContent = inDaily ? today.date.slice(5) : String(level.id).padStart(2,'0')+' / 48';
    $('level-title').textContent = inDaily ? t('daily') : title(level.id);
    $('target').textContent = '★ ≤ '+target;
    $('target').setAttribute('aria-label',t('goldRule')+' '+target);
    $('best').textContent = (inDaily ? dailyBest : completed[level.id]) ?? '—';
    $('collection-count').textContent = t('collection',{count:Object.keys(completed).length});
    $('gold-count').textContent = '★ '+Object.keys(completed).filter(id=>completed[id]<=goal(E.levels[id-1])).length;
    $('undo').disabled = !history.length || !!drag;
    $('locate').disabled = !result.crossings.length || !!drag;
    $('locate').setAttribute('aria-label',t('locate')+' '+result.crossings.length);
    $('locate').setAttribute('aria-pressed',String(focusIndex>=0));
    $('hint').disabled = won || !!drag;
    $('hint').setAttribute('aria-pressed', String(!!hint));
    $('hint-label').textContent = t(!hint ? 'hint' : hint.show?'close':'reveal');
    $('next').hidden = !won;
    $('next').textContent = t(inDaily?'resume':levelIndex===E.levels.length-1?'album':'next')+' →';
    $('notebook').classList.toggle('is-won',won);
    $('notebook').classList.toggle('last',!inDaily && levelIndex===E.levels.length-1);
    $('daily').setAttribute('aria-pressed',String(inDaily));
    $('daily').lastElementChild.textContent = t(inDaily?'resume':'daily') + (dailyBest && !inDaily?' ✓':'');
    $('complete-stamp').hidden = !won || !!animation;
    $('status').textContent = message();
    nodeElements.forEach(({group},id)=>{
      group.setAttribute('aria-label',nodeLabel(id));
      group.setAttribute('aria-disabled',String(won || !!E.piece(level,id).fixed));
      group.setAttribute('tabindex',won ? '-1':'0');
    });
  }
  const finishPose = () => level.pieces ? E.clone(nodes) : E.spread(nodes);

  function scale() { return Math.abs(board.getScreenCTM()?.a || .5); }
  function hitSize(k) { return Math.max(nodes.length<=4?83:nodes.length<=8?63:46, 23 / k); }
  function render() {
    renderPending = false;
    const k = scale(), radius = Math.max(nodes.length<=4?78:nodes.length<=8?59:42, 19 / k), hitRadius = hitSize(k);
    const positions = animation ? animation.positions : won ? finishPose() : nodes;
    const width = Math.max(nodes.length<=4?26:nodes.length<=8?22:15, 5.7 / k);
    board.style.setProperty('--yarn-width', width);
    const focused = result.crossings[focusIndex];
    const lead = drag?.id ?? hint?.id ?? selected;
    const lit = lead >= 0 ? E.piece(level,lead).ids : [];
    const traced = focused ? focused.edges.flatMap(i=>[level.edges[i].a,level.edges[i].b]) : [];
    for (const el of $('rails').children) el.classList.toggle('active',lit.includes(+el.dataset.rail));
    edgeElements.forEach((paths, i) => {
      const edge = level.edges[i], a = positions[edge.a], b = positions[edge.b];
      paths[0].parentNode.style.opacity = (focused && !focused.edges.includes(i)) ? '.14' :
        (lit.length && !lit.includes(edge.a) && !lit.includes(edge.b)) ? '.48' : '1';
      const d = `M${a.x},${a.y} L${b.x},${b.y}`;
      const [outline, body, stitches, fiber] = paths;
      outline.setAttribute('d', d);
      body.setAttribute('d', d);
      const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      const ux = (b.x - a.x) / length, uy = (b.y - a.y) / length;
      fiber.setAttribute('d', `M${a.x - uy * width * .23},${a.y + ux * width * .23} L${b.x - uy * width * .23},${b.y + ux * width * .23}`);
      let stitchPath = '';
      for (let step = radius * .8; step < length - radius * .8; step += width * .84) {
        const x = a.x + ux * step, y = a.y + uy * step;
        const side = width * .29;
        stitchPath += `M${x - uy * side},${y + ux * side}q${ux * side},${uy * side} ${ux * side + uy * width * .54},${uy * side - ux * width * .54}`;
      }
      stitches.setAttribute('d', stitchPath);
    });
    const crowded = new Set(result.crowded.flat());
    nodeElements.forEach(({ group, hit, halo, face, yarn, stitches, color, token }, id) => {
      const p = positions[id]; group.setAttribute('transform', `translate(${p.x} ${p.y})`);
      const nearest = Math.min(...positions.filter((_, other) => other !== id).map(q => E.distance(p, q)));
      // Keep neighboring knots visually separate on a small screen. The generous
      // pointer target stays unchanged, and nearest-node picking resolves overlaps.
      const knotRadius = Math.min(radius, Math.max(12, nearest * .4));
      hit.setAttribute('r', hitRadius); face.setAttribute('r', knotRadius); halo.setAttribute('r', knotRadius + 9 / k);
      const r = knotRadius;
      yarn.setAttribute('transform', 'scale(' + r + ')');
      group.classList.toggle('selected',lit.includes(id)||traced.includes(id)||drag?.swap===id);
      group.classList.toggle('leader',id===lead);
      const g = E.piece(level,id);
      const badgeScale = g.fixed ? Math.min(2,Math.max(.87/k,r/18)) : Math.max(.68/k,1.3);
      token.setAttribute('transform','translate(0 '+(g.sign?r*.7:0)+') scale('+badgeScale+')');
      group.classList.toggle('crowded', crowded.has(id) && !won);
      group.style.opacity = focused && !traced.includes(id) ? '.33' : '1';
      // One to four little stitches identify yarns without relying on color alone.
      let d = '';
      for (let i = 0; i <= color; i++) {
        const x = (i - color / 2) * knotRadius * .39;
        d += `M${x - knotRadius * .18},${-knotRadius * .48}Q${x + knotRadius * .28},0 ${x - knotRadius * .03},${knotRadius * .48}`;
      }
      stitches.setAttribute('d', d);
    });


    const crossLayer = $('cross-layer'); crossLayer.replaceChildren();
    const targetLayer = $('target-layer'); targetLayer.replaceChildren();
    $('hint-layer').replaceChildren();
    if (won) return;
    const seen = [];
    result.crossings.forEach((p,i)=>{
      if (focused ? focusIndex!==i : seen.some(q=>E.distance(p,q)<13/k)) return;
      seen.push(p);
      const r = focused ? 12/k : Math.max(13,7/k);
      const mark = svg('g',{transform:`translate(${p.x} ${p.y}) scale(${r/10})`});
      if (focused) mark.append(svg('circle',{r:16,fill:'none',stroke:'#a44625','stroke-width':1.4,'stroke-dasharray':'4 3'}));
      mark.append(svg('circle',{class:'cross-mark',r:10}),svg('path',{class:'cross-x',d:'M-4 -4L4 4M-4 4L4 -4'}));
      (focused?targetLayer:crossLayer).append(mark);
    });
    if (hint?.show) {
      const after = E.move(level,nodes,hint.id,hint.point);
      for (const id of E.piece(level,hint.id).ids) {
        const p = nodes[id], q = after[id];
        $('hint-layer').append(svg('path',{class:'hint-line',d:`M${p.x} ${p.y}L${q.x} ${q.y}`}));
        const r = id===hint.id ? 16/k : 11/k;
        targetLayer.append(svg('circle',{class:'hint-target',cx:q.x,cy:q.y,r,'data-for':id}));
        targetLayer.append(svg('path',{class:'hint-center',d:`M${q.x-r/2} ${q.y}h${r}M${q.x} ${q.y-r/2}v${r}`}));
      }
    }
  }

  function requestRender() {
    if (!renderPending) { renderPending = true; requestAnimationFrame(render); }
  }
  function stopAnimation() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0; animation = null;
    $('petal-layer').replaceChildren();
  }
  function celebrate() {
    const from = E.clone(nodes), to = finishPose();
    if (reducedMotion.matches || document.hidden) { refresh(); render(); return; }
    animation = { positions: from };
    const petals = Array.from({ length: 16 }, (_, i) => {
      const el = svg('path', { class: 'petal', stroke: palette[i % 4], d: 'M-6 0Q0-9 6 0Q0 9-6 0' });
      $('petal-layer').append(el); return el;
    });
    refresh();
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / 850), ease = 1 - (1 - p) ** 3;
      animation.positions = from.map((a, i) => ({ x: a.x + (to[i].x - a.x) * ease, y: a.y + (to[i].y - a.y) * ease }));
      petals.forEach((petal, i) => {
        const angle = i * Math.PI * 2 / petals.length + .2;
        const radius = 270 + ease * 175;
        petal.setAttribute('transform', `translate(${500 + Math.cos(angle) * radius},${500 + Math.sin(angle) * radius}) rotate(${i * 36 + ease * 50})`);
        petal.style.opacity = Math.sin(p * Math.PI) * .7;
      });
      render();
      if (p < 1) frame = requestAnimationFrame(tick);
      else { stopAnimation(); refresh(); render(); }
    }
    frame = requestAnimationFrame(tick);
  }
  function snapshot() { return { nodes: E.clone(nodes), moves, revealed }; }
  function finishMove(before, cost=1) {
    if (!nodes.some((p, id) => E.distance(p, before.nodes[id]) > E.MOVE_EPS)) { nodes = before.nodes; result = E.analyze(level,nodes); refresh(); render(); return; }
    history.push(before); if (history.length > 150) history.shift();
    moves+=cost; clearSelection(); result = E.analyze(level, nodes);
    won = result.solved;
    if (won) record();
    save(); refresh();
    if (won) celebrate(); else render();
  }
  function pointFromEvent(event) {
    const matrix = board.getScreenCTM(); if (!matrix) return null;
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse());
    return { x: point.x, y: point.y };
  }
  function releaseDrag() {
    const active = drag; drag = null; board.classList.remove('dragging'); eyes.removeAttribute('transform');
    if (active && board.hasPointerCapture(active.pointerId)) board.releasePointerCapture(active.pointerId);
    return active;
  }
  function cancelDrag() {
    const active = releaseDrag();
    if (!active) return;
    nodes = active.before.nodes; moves = active.before.moves; selected = -1;
    result = E.analyze(level, nodes); refresh(); render();
  }


  // A fling followed by a quick tap can suppress Chrome's compatibility
  // click. Handle short, single-finger taps on the fixed controls directly.
  const shell = document.querySelector('.game-shell');
  let tap = null;
  shell.addEventListener('touchstart',e=>{
    const button = e.target.closest('button:enabled');
    tap = button && e.touches.length===1 ? {button,start:e.touches[0]} : null;
  },{passive:true});
  shell.addEventListener('touchcancel',()=>{ tap=null; },{passive:true});
  shell.addEventListener('touchend',e=>{
    const pending=tap; tap=null;
    if (!pending || !e.cancelable || e.touches.length || drag || dialog.open) return;
    const {button,start}=pending, end=e.changedTouches[0];
    if (end.identifier!==start.identifier || Math.hypot(end.clientX-start.clientX,end.clientY-start.clientY)>10) return;
    if (document.elementFromPoint(end.clientX,end.clientY)?.closest('button')!==button) return;
    e.preventDefault();
    button.click();
  },{passive:false});
  function clearSelection() {
    selected = focusIndex = -1; hint = null; notice = '';
  }
  function inspect(i) {
    clearSelection(); focusIndex = i; refresh(); render();
  }
  function aim(id, point) {
    if (hint?.show && hint.id===id && E.distance(hint.point,point)<22/scale()) return hint.point;
    return point;
  }
  board.addEventListener('pointerdown',event=>{
    if (won || drag || dialog.open || event.button!==0 || event.isPrimary===false) return;
    const p = pointFromEvent(event); if (!p) return;
    event.preventDefault();
    let id = -1, nearest = hitSize(scale());
    if (hint?.show && E.piece(level,hint.id).ids.some(i=>
      E.distance(p,E.move(level,nodes,hint.id,hint.point)[i])<16/scale())) {
      const before = snapshot();
      nodes = E.move(level,nodes,hint.id,hint.point);
      finishMove(before); return;
    }
    nodes.forEach((node,i)=>{
      const d = E.distance(node,p);
      const canLift = id>=0 && E.piece(level,id).fixed && !E.piece(level,i).fixed;
      if (d<nearest || (i===hint?.id && d<=nearest) || (canLift && d<=nearest+.01)) { nearest=d; id=i; }
    });
    if (id<0) {
      const i = result.crossings.findIndex(q=>E.distance(p,q)<17/scale());
      if (selected>=0) {
        const before = snapshot();
        nodes = E.move(level,nodes,selected,aim(selected,p)); finishMove(before);
      } else inspect(i===focusIndex ? -1 : i);
      return;
    }
    if (E.piece(level,id).fixed) {
      clearSelection(); notice = 'fixed'; refresh(); render(); return;
    }
    if (hint && E.piece(level,hint.id).ids.includes(id)) {
      hint.point=E.move(level,nodes,hint.id,hint.point)[id];hint.id=id;
    } else hint=null;
    focusIndex=-1; notice='';
    drag={id,pointerId:event.pointerId,before:snapshot(),start:p,offset:{x:nodes[id].x-p.x,y:nodes[id].y-p.y}};
    board.setPointerCapture(event.pointerId);board.classList.add('dragging');
    nodeElements[id].group.focus({preventScroll:true});
    selected=id; refresh();render();
  });
  function shift(event) {
    const p = pointFromEvent(event);
    if (!p || (!drag.moved && E.distance(drag.start,p)*scale()<3)) return;
    drag.moved=true;
    const q = aim(drag.id,{x:p.x+drag.offset.x,y:p.y+drag.offset.y});
    const start=drag.before.nodes, oldSwap=drag.swap;
    let closest=Math.min(E.GAP,13/scale()), preview;
    drag.swap=undefined;
    if (!hint?.show) start.forEach((p,i)=>{
      const d=E.distance(p,q);
      if (d>=closest) return;
      const swapped=E.exchange(level,start,drag.id,i);
      if (swapped) { drag.swap=i; preview=swapped; closest=d; }
    });
    nodes = preview || E.move(level,start,drag.id,q);
    if (drag.swap!==oldSwap) $('status').textContent=message();
    result = E.analyze(level,nodes); updateStats();
    if (!reducedMotion.matches) $('eyes').setAttribute('transform',`translate(${(q.x-500)/160} ${(q.y-500)/180})`);
    requestRender();
  }
  board.addEventListener('pointermove',event=>{
    if (drag?.pointerId!==event.pointerId) return;
    event.preventDefault(); shift(event);
  });
  board.addEventListener('pointerup',event=>{
    if (drag?.pointerId!==event.pointerId) return;
    shift(event);
    const active = releaseDrag();
    if (active.moved) finishMove(active.before,active.swap===undefined?1:2);
    else { refresh(); render(); }
  });
  for (const type of ['pointercancel','lostpointercapture']) board.addEventListener(type,event=>{
    if (drag?.pointerId===event.pointerId) cancelDrag();
  });
  board.addEventListener('keydown',event=>{
    const group=event.target.closest('[data-node]');
    if (won || drag || !group || event.ctrlKey || event.metaKey || event.altKey) return;
    const id=+group.dataset.node, g=E.piece(level,id);
    const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
    if (!dir && event.key!=='Enter' && event.key!==' ') return;
    event.preventDefault();
    if (g.fixed) { clearSelection(); notice='fixed'; refresh();render();return; }
    const before=snapshot();
    if (!dir) {
      if (event.shiftKey && selected>=0) {
        const next=E.exchange(level,nodes,selected,id);
        if (next) { nodes=next; finishMove(before,2); }
        return;
      }
      if (hint?.show && hint.id===id) nodes=E.move(level,nodes,id,hint.point);
      else { selected=id; notice='';focusIndex=-1;hint=null;refresh();render();return; }
    } else {
      const step=event.shiftKey?45:12;
      nodes=E.move(level,nodes,id,{x:nodes[id].x+dir[0]*step,y:nodes[id].y+dir[1]*step});
    }
    finishMove(before);
  });
  document.addEventListener('keydown',event=>{
    if (dialog.open || event.altKey) return;
    if (event.key==='Escape' && !event.ctrlKey && !event.metaKey) {
      if (drag) cancelDrag();
      clearSelection(); refresh();render();
    }
    if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase()==='z') {event.preventDefault();$('undo').click();}
  });
  $('undo').onclick=()=>{
    if (!history.length || drag) return;
    stopAnimation();clearSelection();
    const before=history.pop();
    nodes=before.nodes; moves=before.moves; won=false;
    result=E.analyze(level,nodes); refresh();render();save();
  };
  $('reset').onclick=()=>loadLevel(inDaily?-1:levelIndex);
  $('locate').onclick=()=>inspect(focusIndex+1>=result.crossings.length?-1:focusIndex+1);
  $('hint').onclick=()=>{
    if (won || drag) return;
    selected=focusIndex=-1;notice='';
    if (!hint) hint=E.hint(level,nodes);
    else if (!hint.show) { hint.show=true; revealed=true;save(); }
    else hint=null;
    refresh();render();

  };
  function choose(index) {
    const s=drafts[index+1];
    loadLevel(index,s && !E.analyze(E.levels[index],s.nodes).solved ? s : null);
  }
  $('daily').onclick=()=>{
    if (inDaily) {loadLevel(levelIndex,drafts[levelIndex+1]);return;}
    refreshDay();
    loadLevel(-1,drafts[today.id]);
  };
  $('next').onclick=()=>{
    if (!won) return;
    if (inDaily) $('daily').click();
    else if (levelIndex<E.levels.length-1) choose(levelIndex+1);
    else openDialog('levels');
  };
  function make(tag,cls,text) {
    const el=document.createElement(tag);
    el.className=cls;
    if (text!=null) el.textContent=text;
    return el;
  }
  // Each row is a line of V stitches in the chapter's six-row swatch.
  function swatch(chapterIndex,count) {
    const patterns = [
      [0,54,127,62,28,8], [8,28,62,107,8,12], [8,28,54,99,28,28], [65,34,20,8,20,34],
      [99,119,62,28,54,99], [34,119,93,42,119,34], [8,20,42,85,42,20], [73,42,127,62,107,73]
    ];
    const patch=svg('svg',{viewBox:'0 0 90 30',width:69,height:23,'aria-hidden':true});
    patterns[chapterIndex].forEach((mask,y)=>{
      let d='';
      for(let i=0;i<14;i++) {
        if(mask & (1<<(i%7))) d+='M'+(3+6*i)+' '+(1+y*5)+'l2 3 2-3';
      }
      patch.append(svg('path',{d,stroke:y>=6-count ? palette[chapterIndex%4] : '#d5cbb5',fill:'none','stroke-width':1.85,'stroke-linecap':'round','stroke-linejoin':'round'}));
    });
    return patch;
  }
  function fillDialog() {
    $('dialog-title').textContent = t(mode);
    const content=$('dialog-content');content.replaceChildren();
    if (mode==='pause') {
      const resume=make('button','primary',t('resume'));
      resume.onclick=()=>dialog.close();
      const img=make('img','rest'); img.src='mittens.webp';img.alt='';
      const back=document.querySelector('.back').cloneNode(true);
      content.append(img,make('p','',t('moves')+' · '+moves),resume,back);
    } else if (mode==='help') {
      const list=make('ul','rules');
      for (const [icon,key] of [['×','help2'],['↗','tap'],['⇄','swapTip'],['●','fixed'],['↔','rail'],['⇉ A','pair'],['⇄ B','mirror'],['✧','hintFirst'],['★','goldRule'],['↶','help3'],['⌨','help4']]) {
        const li=make('li','');li.append(make('b','',icon),make('span','',t(key)+(key==='swapTip'?'   ↵ → Tab → Shift + ↵':'')));list.append(li);
      }
      content.append(list);
    } else {
      content.append(make('p','atlas-note',t(storageOK?'atlasNote':'storage')+' ♥ '+t('knit')));
      for(let i=0;i<E.levels.length;i+=6) {
        const row=make('section','album-row'), grid=make('div','level-grid');
        const header=make('h3','',t('chapter'+chapter(i+1))+(i<12?' '+(i===0?'I':'II'):''));
        const count=E.levels.slice(i,i+6).filter(l=>solo[l.id]).length;
        header.append(swatch(i/6,count),make('small','',count+'/6'));
        row.append(header,grid);
        E.levels.slice(i,i+6).forEach((l,j)=>{
          const best=completed[l.id], state=t(best?'completed':'unplayed');
          const label=t('levelChoice',{number:l.id,name:title(l.id),state})+' · '+t('best')+' '+(best||'—');
          const btn=make('button','level-tile');
          btn.setAttribute('aria-label',label+(solo[l.id]?' · '+t('solo'):''));btn.title=btn.getAttribute('aria-label');
          if (solo[l.id]) btn.classList.add('solo');
          if (!inDaily && i+j===levelIndex) btn.setAttribute('aria-current','true');
          const medal=best ? best<=goal(l)?'★':'✓':drafts[l.id]?.moves?'…':'';
          btn.append(make('b','',String(l.id).padStart(2,'0')),make('small','',medal+(best||'')));
          btn.onclick=()=>{dialog.close();if (inDaily||i+j!==levelIndex||won) choose(i+j);};
          grid.append(btn);
        });
        content.append(row);
      }
    }
  }
  function openDialog(nextMode) {
    cancelDrag();mode=nextMode;dialog.dataset.mode=mode;
    if (animation) {stopAnimation();refresh();render();}
    fillDialog();dialog.showModal();$('dialog-content').scrollTop=0;
    if(mode==='levels') dialog.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
  }
  for(const id of ['help','levels','pause']) $(id).onclick=()=>openDialog(id);
  $('close-dialog').onclick=()=>dialog.close();
  dialog.addEventListener('click',event=>{
    const r=dialog.getBoundingClientRect();
    if(event.target===dialog && (event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)) dialog.close();
  });
  window.addEventListener('boopland:languagechange',()=>{refresh();if(dialog.open)fillDialog();});
  function suspend() {
    cancelDrag();
    if(animation){stopAnimation();refresh();render();}
    if(!storageOK)save();
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();});
  window.addEventListener('blur',cancelDrag);
  window.addEventListener('pagehide',suspend);
  new ResizeObserver(()=>{if(drag)cancelDrag();requestRender();}).observe($('board-space'));
  readProgress();loadLevel(window.BooplandFeed?.pick(E.levels.length) ?? (inDaily?-1:levelIndex),saved);
})();
