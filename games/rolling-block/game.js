(function () {
  'use strict';
  const E = window.RollingBlock, S = window.RollingBlockStorage, levels = window.RollingBlockLevels, i18n = window.BooplandI18n;
  const t = (key, values) => i18n.t('rolling-block.' + key, values);
  const $ = id => document.getElementById(id);
  const canvas = $('board'), ctx = canvas.getContext('2d');
  const surfaces = {};
  if (typeof Image === 'function') {
    for (const material of ['sandstone', 'moss']) {
      const image = surfaces[material] = new Image();
      image.onload = draw;
      image.src = './' + material + '.webp';
    }
  }
  const modal = $('modal');
  let storage;
  try { storage = window.localStorage; } catch { storage = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } }; }
  const loaded = S.loadSave(storage, levels);
  let run = loaded.run, best = loaded.best, saveAvailable = loaded.available;
  let level = levels.find(l => l.id === run.levelId);
  let notice = loaded.recovered ? { key: 'recovered' } : run.path.length ? { key: 'resumed' } : null;
  let hintedDirection = null, modalMode = 'help', opener = null, pointer = null;
  let layout = null, preview = null;
  const poseName = () => t({ U: 'standing', X: 'horizontal', Y: 'vertical' }[run.state.o]);
  const starCount = () => run.hinted ? 1 : run.state.moves <= level.par ? 3 : run.state.moves <= level.par + 4 ? 2 : 1;
  const finished = () => Object.keys(best).length;
  function persist() { saveAvailable = S.writeSave(storage, run, best); }
  function bridgeWords() { return { a: t(run.state.mask & 1 ? 'on' : 'off'), b: t(run.state.mask & 2 ? 'on' : 'off') }; }
  function statusText() {
    if (run.state.status === 'failed') return t(run.state.reason);
    if (run.state.status === 'won') return t('won');
    if (notice) return t(notice.key, notice.values || {});
    if (run.state.moves === 0) return t('tip' + level.chapter);
    return t(level.switches.length ? 'state' : 'simpleState', { pose: poseName(), ...bridgeWords() });
  }
  function render() {
    preview = null;
    canvas.style.cursor = '';
    document.title = t('title');
    $('chapter').textContent = t('chapter' + level.chapter);
    $('levels').textContent = t('level', { n: level.id, total: levels.length }) + ' ↗';
    $('moves').textContent = run.state.moves;
    $('par').textContent = level.par;
    $('best').textContent = best[level.id]?.moves ?? '—';
    $('completed').textContent = `${finished()} / ${levels.length}`;
    $('paper-note').textContent = t('page', { n: String(level.id).padStart(2, '0') });
    $('status').textContent = statusText();
    $('status').dataset.tone = run.state.status === 'failed' ? 'error' : run.state.status === 'won' ? 'success' : '';
    $('orientation').textContent = { U: '▯', X: '▭', Y: '▯' }[run.state.o];
    $('undo').disabled = !run.history.length;
    $('hint').disabled = run.state.status !== 'playing';
    document.querySelectorAll('[data-direction]').forEach(b => { b.disabled = run.state.status !== 'playing'; });
    const won = run.state.status === 'won';
    $('result').hidden = !won;
    const all = finished() === levels.length;
    $('result-title').textContent = t(all ? 'allWon' : 'won');
    $('result-detail').textContent = all ? t('allDetail') : t('winDetail', { moves: run.state.moves, par: level.par, stars: '★'.repeat(starCount()) + '☆'.repeat(3 - starCount()) });
    $('next').textContent = t(all || level.id === levels.length ? 'review' : 'next');
    $('tip').textContent = t('footer');
    $('save-status').textContent = t(saveAvailable ? 'saved' : 'noSave');
    const description = t('description', { pose: poseName(), row: run.state.y + 1, col: run.state.x + 1, goalRow: level.goal[1] + 1, goalCol: level.goal[0] + 1, bridgeState: level.switches.length ? t('bridgeDescription', bridgeWords()) : t('noBridges'), status: t({playing:'playing',failed:'failed',won:'complete'}[run.state.status]) });
    canvas.setAttribute('aria-label', description);
    $('board-description').textContent = description;
    if (modal.open) refreshModal();
    draw();
  }
  function advance(direction) {
    if (modal.open || run.state.status !== 'playing') return;
    const next = E.move(level, run, direction);
    if (next === run) return;
    run = next; notice = null; hintedDirection = null;
    if (run.state.status === 'won') {
      const old = best[level.id];
      best[level.id] = { moves: Math.min(old?.moves ?? Infinity, run.state.moves), stars: Math.max(old?.stars || 0, starCount()) };
    }
    persist(); render();
  }
  function undo() {
    if (modal.open) return;
    run = E.undo(run); notice = { key: 'undoMessage' }; hintedDirection = null; persist(); render();
  }
  function restart() {
    if (modal.open) return;
    run = E.restart(level); notice = { key: 'restartMessage' }; hintedDirection = null; persist(); render();
  }
  function choose(id) {
    const selected = levels.find(l => l.id === id);
    if (!selected) return;
    level = selected; run = E.createRun(level); notice = null; hintedDirection = null;
    persist(); closeModal(); render();
  }
  function hint() {
    if (modal.open || run.state.status !== 'playing') return;
    const solution = E.solve(level, run.state);
    if (!solution?.length) { notice = { key: 'hintDead' }; }
    else {
      run = { ...run, hinted: true }; hintedDirection = solution[0];
      notice = { key: 'hintMove', values: { direction: t(hintedDirection) } }; persist();
    }
    render();
  }
  function refreshModal() {
    $('modal-title').textContent = t(modalMode === 'help' ? 'help' : 'chooseLevel');
    $('help-content').hidden = modalMode !== 'help';
    $('level-content').hidden = modalMode !== 'levels';
    if (modalMode !== 'levels') return;
    const content = $('level-content'); content.replaceChildren();
    const summary = document.createElement('p'); summary.className = 'level-summary';
    summary.textContent = t('levelSummary', { done: finished(), total: levels.length }); content.append(summary);
    for (let c = 0; c < 6; c++) {
      const title = document.createElement('h3'); title.className = 'level-chapter'; title.textContent = t('chapter' + c); content.append(title);
      const grid = document.createElement('div'); grid.className = 'level-grid';
      for (const l of levels.filter(item => item.chapter === c)) {
        const b = document.createElement('button'); b.dataset.level = l.id;
        b.setAttribute('aria-label', t('levelButton', { n: l.id, stars: best[l.id]?.stars || 0 }));
        b.setAttribute('aria-current', l.id === level.id ? 'true' : 'false');
        const n = document.createElement('b'); n.textContent = String(l.id).padStart(2, '0');
        const stars = document.createElement('small'); stars.textContent = '★'.repeat(best[l.id]?.stars || 0) + '☆'.repeat(3 - (best[l.id]?.stars || 0)); stars.setAttribute('aria-hidden','true');
        b.append(n, stars); b.addEventListener('click', () => choose(l.id)); grid.append(b);
      }
      content.append(grid);
    }
  }
  function openModal(mode, source) { modalMode = mode; opener = source; refreshModal(); modal.showModal(); $('close').focus(); }
  function closeModal() { if (modal.open) modal.close(); }
  modal.addEventListener('close', () => { if (opener?.isConnected) opener.focus(); else canvas.focus(); });
  $('help').addEventListener('click', e => openModal('help', e.currentTarget));
  $('levels').addEventListener('click', e => openModal('levels', e.currentTarget));
  $('close').addEventListener('click', closeModal); $('begin').addEventListener('click', closeModal);
  $('undo').addEventListener('click', undo); $('restart').addEventListener('click', restart); $('hint').addEventListener('click', hint);
  $('next').addEventListener('click', e => { if (finished() === levels.length || level.id === levels.length) openModal('levels', e.currentTarget); else choose(level.id + 1); });
  document.querySelectorAll('[data-direction]').forEach(b => b.addEventListener('click', () => advance(b.dataset.direction)));
  const keys = { ArrowUp:'up', w:'up', ArrowDown:'down', s:'down', ArrowLeft:'left', a:'left', ArrowRight:'right', d:'right' };
  document.addEventListener('keydown', event => {
    if (modal.open || event.ctrlKey || event.altKey || event.metaKey || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (keys[key] || ['z','Backspace','r','h'].includes(key)) {
      event.preventDefault(); if (event.repeat) return;
      if (keys[key]) advance(keys[key]); else if (key === 'z' || key === 'Backspace') undo(); else if (key === 'r') restart(); else hint();
    }
  });
  function landingTiles(direction) {
    return E.footprint(E.roll(run.state, direction)).filter(([x,y]) => {
      const tile = E.tile(level,x,y);
      return tile !== '.' && tile !== ' ';
    });
  }
  function boardTarget(e) {
    if (!layout || modal.open || run.state.status !== 'playing') return null;
    const bounds = canvas.getBoundingClientRect();
    const u = (e.clientX - bounds.left - layout.ox) / layout.size;
    const v = (e.clientY - bounds.top - layout.oy) / layout.size;
    const x = Math.floor(u), y = Math.floor(v), p = run.state;
    const hit = ([col,row]) => col === x && row === y;
    // The standing stone projects over part of the tile above its base.
    if (E.footprint(p).some(hit) || (p.o === 'U' && u > p.x+.19 && u < p.x+.91 && v > p.y-.45 && v < p.y)) return 'block';
    return E.DIRECTIONS.find(d => landingTiles(d).some(hit)) || null;
  }
  function showPreview(target) {
    if (target === preview) return;
    preview = target;
    canvas.style.cursor = target === 'block' ? 'grab' : target ? 'pointer' : '';
    draw();
  }
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse') showPreview(pointer ? null : boardTarget(e));
  });
  canvas.addEventListener('pointerleave', e => {
    if (e.pointerType === 'mouse') showPreview(null);
  });
  canvas.addEventListener('pointerdown', e => {
    if (modal.open || !e.isPrimary || e.button !== 0 || run.state.status !== 'playing') return;
    pointer = { id:e.pointerId, x:e.clientX, y:e.clientY, target:boardTarget(e) };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointerup', e => {
    if (!pointer || pointer.id !== e.pointerId) return;
    const { x, y, target } = pointer; pointer = null;
    const dx = e.clientX - x, dy = e.clientY - y;
    if (Math.max(Math.abs(dx),Math.abs(dy)) < 22) {
      if (target !== boardTarget(e)) return;
      if (target && target !== 'block') advance(target);
      else showPreview(target);
      return;
    }
    advance(Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up');
  });
  canvas.addEventListener('pointercancel', e => {
    if (pointer?.id === e.pointerId) { pointer = null; showPreview(null); }
  });
  window.addEventListener('boopland:languagechange', () => {
    if (hintedDirection) notice = { key: 'hintMove', values: { direction: t(hintedDirection) } };
    render();
  });
  window.addEventListener('pagehide', persist);
  function polygon(points, fill, stroke = '#6c735f', width = 1) {
    ctx.beginPath(); points.forEach((p,i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath();
    if (fill) { ctx.fillStyle=fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle=stroke; ctx.lineWidth=width; ctx.stroke(); }
  }
  function line(x1,y1,x2,y2,color='#777d67',width=1) { ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.strokeStyle=color; ctx.lineWidth=width; ctx.stroke(); }
  function tileAt(x,y,type) {
    const {size:s,ox,oy}=layout, px=ox+x*s, py=oy+y*s, gap=s*.012, depth=s*.145;
    const x0=px+gap,y0=py+gap,x1=px+s-gap,y1=py+s-gap;
    const bridge=type==='a'||type==='b', bit=type==='a'?1:2, open=!bridge||!!(run.state.mask&bit);
    if (!open) {
      ctx.save(); ctx.setLineDash([s*.12,s*.09]);
      polygon([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],'#ecede329','#a3ad93',1.1); ctx.restore();
      ctx.font=`${Math.max(10,s*.22)}px Georgia`; ctx.fillStyle='#7e8b73';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(type.toUpperCase(),px+s/2,py+s/2); return;
    }
    const below=E.tile(level,x,y+1);
    const ledge=below==='.' || below===' ' || (below==='a' && !(run.state.mask&1)) || (below==='b' && !(run.state.mask&2));
    if(ledge) {
      polygon([[x0,y1],[x1,y1],[x1-.7,y1+depth],[x0+.7,y1+depth]],bridge?'#a6a967':'#e1ad71','#9b6940',.95);
      for(let i=0;i<3;i++) {
        const u=x0+s*(.13+.08*i+.39*((x+y)%2));
        line(u,y1+1,u-s*.055,y1+depth-1,'#97643e70',.8);
      }
    }
    const color=type==='~'?'#dcad7e':bridge?'#b6cd8c':['#ffe7ba','#ffebc4','#ffebbf','#ffe6b7'][(x*7+y*3)%4];
    const skew=((x*17+y*11)%5-2)*.16;
    const bevel=s*.055;
    polygon([[x0+bevel,y0+skew],[x1-bevel,y0],[x1,y0+bevel],[x1+skew,y1-bevel],[x1-bevel,y1],[x0+bevel,y1],[x0,y1-bevel],[x0,y0+bevel]],color,bridge?'#758354':'#b78956',1);
    if (!bridge && type !== '~' && surfaces.sandstone?.naturalWidth) {
      ctx.save();
      ctx.clip();
      ctx.globalAlpha = .58;
      ctx.drawImage(surfaces.sandstone,x0,y0,x1-x0,y1-y0);
      ctx.restore();
    }
    line(x0+3,y1-2,x1-3,y1-2,'#d49f565c',1.3);
    line(x0+2,y0+3,x0+2,y1-4,'#fffbddab',1.4);
    for(let n=0;n<7;n++) {
      const u=x0+s*(.1+((x*17+y*11+n*13)%37)/47),v=y0+s*(.16+((y*13+x*7+n*19)%31)/42);
      line(u,v,u+s*.045,v-.7,'#9d683326',.75);
    }
    line(x0+2,y0+3,x1-3,y0+2,'#fffef799',.7);
    line(x0+s*.11,y0+s*.18,x0+s*.22,y0+s*.13,'#88937170',.75);
    line(x1-s*.22,y1-s*.11,x1-s*.12,y1-s*.17,'#88937170',.75);
    if (type==='~') {
      for (let k=0;k<3;k++) { const d=s*.16*k; line(x0+s*.1+d,y1-s*.12,x1-s*.12,y0+s*.12+d,'#b49866aa',.8); }
      line(x0+s*.2,y0+s*.2,x1-s*.2,y1-s*.2,'#b49866aa',.8);
    } else if(bridge) {
      line(x0+s*.15,y0+s*.25,x1-s*.15,y0+s*.25,'#689141',.8);
      line(x0+s*.15,y1-s*.25,x1-s*.15,y1-s*.25,'#689141',.8);
      ctx.font=`${Math.max(10,s*.22)}px Georgia`; ctx.fillStyle='#5d7350';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(type.toUpperCase(),px+s/2,py+s/2);
    } else { line(x0+s*.12,y1-s*.13,x0+s*.3,y1-s*.15,'#a9b09388',.7); }
    if (x===level.goal[0]&&y===level.goal[1]) {
      ctx.beginPath();ctx.ellipse(px+s*.5,py+s*.52,s*.365,s*.35,0,0,Math.PI*2);ctx.fillStyle='#344e3e';ctx.fill();ctx.lineWidth=1.4;ctx.strokeStyle='#3e4b36';ctx.stroke();
      ctx.beginPath();ctx.ellipse(px+s*.5,py+s*.54,s*.303,s*.28,0,0,Math.PI*2);ctx.strokeStyle='#a08862';ctx.lineWidth=.8;ctx.stroke();
      line(px+s*.42,py+s*.49,px+s*.5,py+s*.57,'#fff1b3',2);line(px+s*.5,py+s*.57,px+s*.58,py+s*.49,'#fff1b3',2);
    }
    if(x===level.start[0]&&y===level.start[1]) {
      ctx.beginPath();ctx.arc(px+s*.5,py+s*.5,s*.13,0,Math.PI*2);ctx.strokeStyle='#8a987b';ctx.lineWidth=.9;ctx.stroke();
    }
    for (const sw of level.switches) if (sw.x===x&&sw.y===y) {
      const cx=px+s/2,cy=py+s/2,sz=s*.53;
      const active=E.activeSwitches(level,run.state).includes(sw);
      ctx.fillStyle=active?'#97ad69':sw.hard?'#bbcdd0':'#c5d5b5';ctx.strokeStyle='#596e50';ctx.lineWidth=1.5;
      ctx.beginPath(); if(sw.hard)ctx.rect(cx-sz/2,cy-sz/2,sz,sz);else ctx.arc(cx,cy,sz/2,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.font=`600 ${s*(sw.mask===3?.23:.3)}px Georgia`;ctx.fillStyle='#394f35';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(sw.mask===3?'AB':sw.mask===1?'A':'B',cx,cy+1);
    }
  }
  function drawBlock() {
    const p=run.state,{size:s,ox,oy}=layout;
    const cx=Math.max(-.5,Math.min(level.rows[0].length-.5,p.x)),cy=Math.max(-.5,Math.min(level.rows.length-.5,p.y));
    const px=ox+cx*s,py=oy+cy*s, fw=(p.o==='X'?2:1)*s,fh=(p.o==='Y'?2:1)*s;
    const x=px+s*.09, y=py+s*.12, w=fw-s*.21, h=fh-s*.2;
    const failed=p.status==='failed',won=p.status==='won';
    const z=s*(p.o==='U'?.56:.22)*(won?.4:1), slant=s*.08;
    ctx.save();
    ctx.lineJoin='round';
    if(failed||won)ctx.globalAlpha=failed?.57:.76;
    // The front face ends at the footprint. Only the upper rim projects over the next row.
    const top=y-z, front=y+h-z, right=x+w, ink='#526034';
    polygon([[x-s*.06,y],[right,y],[right,y+h+s*.04],[x-s*.06,y+h+s*.04]],'#70481940',null);
    polygon([[x,front],[right,front],[right,y+h],[x,y+h]],'#91a455',ink,1.3);
    polygon([[right,front],[right+slant,front-slant],[right+slant,y+h-slant],[right,y+h]],'#708348',ink,1.1);
    polygon([[x,top],[right,top],[right+slant,top-slant],[right+slant,front-slant],[right,front],[x,front]],'#b4c86f',ink,1.3);
    polygon([[x,top],[x+slant,top-slant],[right+slant,top-slant],[right,top]],'#e4eaac',ink,.9);
    polygon([[right,top],[right+slant,top-slant],[right+slant,front-slant],[right,front]],'#798e44',ink,1);
    if (surfaces.moss?.naturalWidth) {
      ctx.save();
      ctx.globalAlpha *= .65;
      ctx.drawImage(surfaces.moss,x+1,top+1,w-2,h-2);
      ctx.restore();
    }
    line(x+2,top+2,right-2,top+2,'#f6f5bd',1.3);
    line(x+2,top+3,x+2,front-2,'#eaf0a8',1.2);
    line(x+2,front-2,right-3,front-2,'#eff3bd',1.1);
    for(let k=0;k<5;k++){
      const u=x+s*(.09+k*.052);
      line(u,front+z*.78,u+s*.08,front+z*(k%2?.41:.21),'#526130ad',1);
      line(right-s*(.17+k*.05),top+s*.21,right-s*(.09+k*.05),top+s*.12,'#7e944875',.85);
    }
    if(p.o==='U') {
      ctx.beginPath();ctx.arc(x+w*.5,top+h*.5,s*.08,0,Math.PI*2);ctx.fillStyle='#68803f';ctx.fill();
      line(x+s*.05,front+z*.5,right-s*.04,front+z*.5,'#65793e',.8);
    }
    ctx.restore();
    if(failed) {
      line(px+fw*.5-s*.12,py+fh*.5-s*.12,px+fw*.5+s*.12,py+fh*.5+s*.12,'#a96550',2.5);
      line(px+fw*.5+s*.12,py+fh*.5-s*.12,px+fw*.5-s*.12,py+fh*.5+s*.12,'#a96550',2.5);
    }
    if(hintedDirection) {
      const vectors={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]},[dx,dy]=vectors[hintedDirection];
      const tx=px+fw/2+dx*(fw/2+s*.45),ty=py+fh/2+dy*(fh/2+s*.45);
      ctx.font=`bold ${s*.48}px Arial`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#547249';ctx.fillText({up:'↑',down:'↓',left:'←',right:'→'}[hintedDirection],tx,ty);
    }
  }
  function draw() {
    const bounds=canvas.getBoundingClientRect(); if(!bounds.width||!bounds.height)return;
    const dpr=Math.min(window.devicePixelRatio||1,2),width=bounds.width,height=bounds.height;
    if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);}
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
    ctx.lineCap='round';ctx.lineJoin='round';
    const cols=level.rows[0].length,rows=level.rows.length;
    const size=Math.min((width-16)/(cols+.55),(height-20)/(rows+1.06),92);
    layout={size,ox:(width-cols*size)/2,oy:(height-rows*size)/2+size*.26};
    // A fixed, faint pencil grid anchors the floating fragments without suggesting support.
    ctx.fillStyle='#9b855c55';
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){ctx.beginPath();ctx.arc(layout.ox+(x+.5)*size,layout.oy+(y+.5)*size,.8,0,Math.PI*2);ctx.fill();}
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const type=E.tile(level,x,y);if(type!=='.'&&type!==' ')tileAt(x,y,type);}
    if (preview) {
      ctx.save();
      ctx.lineWidth = Math.max(1.5, size*.04);
      for (const direction of preview === 'block' ? E.DIRECTIONS : [preview]) {
        const unsafe = E.step(level, run.state, direction).status === 'failed';
        ctx.strokeStyle = unsafe ? '#a14d35' : '#547249';
        ctx.setLineDash(unsafe ? [size*.12, size*.08] : []);
        for (const [x,y] of landingTiles(direction)) {
          ctx.strokeRect(layout.ox+(x+.1)*size, layout.oy+(y+.1)*size, size*.8, size*.8);
        }
      }
      ctx.restore();
    }
    drawBlock();
  }
  new ResizeObserver(draw).observe($('board-wrap'));
  i18n.apply(); render();
  if (!run.path.length && !finished() && !loaded.recovered) openModal('help', $('help'));
})();
