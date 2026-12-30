(function () {
  'use strict';
  const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  const extraText = {
    repair: ["危桥抢修","Bridge rescue","橋の応急修理","다리 긴급 수리","Dépannage","Brückenrettung","Reparaciones","Reparos", "Sửa cầu khẩn", "Köprü onarımı", "Perbaikan darurat", "危橋搶修", "Срочный ремонт", "Riparazione urgente"],
    rule: ["仅可补一根{item}，换位置先撤销。","Add one {item}. Undo to reposition.","{item}を1本だけ追加。戻して再配置。","{item} 하나만 추가. 취소 후 재배치.","Ajoutez 1 {item}. Annulez pour déplacer.","Nur 1 × {item}. Zum Versetzen rückgängig machen.","Añade 1 {item}. Deshaz para mover.","Adicione 1 {item}. Desfaça para mover.", "Chỉ thêm 1 phần ({item}). Hoàn tác trước khi đổi chỗ.", "Tek parça ekle ({item}). Yerini değiştirmeden önce geri al.", "Pasang satu bagian ({item}). Urungkan untuk memindahkannya.", "僅可補一根{item}，換位置先復原。", "Добавьте одну деталь «{item}». Чтобы перенести её, отмените шаг.", "Aggiungi un solo pezzo ({item}). Per spostarlo, annulla il passo."],
    heavy: ["极限试载","Load test","限界試験","한계 시험","Surcharge","Lasttest","Sobrecarga","Sobrecarga", "Thử tải", "Yük testi", "Uji beban", "極限試載", "Перегрузка", "Prova di carico"]
  };
  BooplandI18n.register('paper-bridgePlus', Object.fromEntries(BooplandI18n.languages.map(({code}, i) =>
    [code, Object.fromEntries(Object.entries(extraText).map(([key, values]) => [key, values[i]]))])));
  const plus = (key, args) => BooplandI18n.t('paper-bridgePlus.' + key, args);

  const E = window.PaperBridge, I = window.BooplandI18n, $ = id => document.getElementById(id);
  const t = (key, values) => key==='onePatch'?plus('rule',values):I.t(`paperBridge.${key}`, values);
  const canvas = $('game'), scene = window.PaperBridgeScene.create(canvas, t, () => draw(performance.now())), dialog = $('dialog');
  const storageKey = 'boopland-paper-bridge-v1';
  const today = () => {
    const date = new Date();
    return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
  };
  const dailyIndex=E.LEVELS.length;
  const levels=[...E.LEVELS,E.daily(today())];
  // Keep the existing daily index and every original blueprint slot stable.
  const repairIndex=levels.length;
  levels.push(...E.REPAIRS);
  function validRepair(rules,edges){
    if(!rules.parts)return true;
    const n=rules.parts.length;
    return edges.length>=n && edges.length<=n+1 &&
      rules.parts.every((e,i)=>e.type===edges[i].type&&!E.distance(e.a,edges[i].a)&&!E.distance(e.b,edges[i].b)) &&
      (!edges[n]||edges[n].type===rules.patch.type);
  }
  function readDesign(rules, savedEdges) {
    const edges = E.sanitizeDesign(rules, savedEdges);
    if (!rules.parts || rules.index !== 20 || !edges.length || validRepair(rules, edges)) return edges;
    // The original rescue on route 21 relied on previous crossings for damage.
    // Translate its old fixed frame and completed repair in saves and undo history.
    const parts = E.example(rules), [patch] = parts.splice(9, 1);
    if (!validRepair({ parts, patch }, edges)) return edges;
    const extra = edges[parts.length];
    if (!extra) return rules.parts.slice();
    const fits = (a, b) => !E.distance(extra.a, a) && !E.distance(extra.b, b);
    const replacement = fits(patch.a, patch.b) || fits(patch.b, patch.a) ? rules.patch : extra;
    return E.sanitizeDesign(rules, rules.parts.concat(replacement));
  }
  const pages=()=>({free:levels.map(()=>[]),challenge:levels.map(()=>[])});
  const histories=pages(), futures=pages(), books=pages();
  const saveData = { level:0, designs:{}, freeDesigns:{}, stars:{}, best:{}, cleared:{}, mode:'free', day:levels[dailyIndex].day, books, history:histories, redo:futures };
  let storageAvailable=true, recovered=false, saved;
  try { saved=pageStorage().getItem(storageKey); } catch { storageAvailable=false; }
  try { saved=JSON.parse(saved); } catch { saved=null; recovered=true; }
  if(saved && typeof saved==='object') {
    saveData.level=Number.isInteger(saved.level)&&levels[saved.level]?saved.level:0;
    saveData.mode=saved.mode==='challenge'?'challenge':'free';
    levels.forEach((rules,i)=>restoreLevel(rules,i,saved));
  }
  function restoreLevel(rules,i,saved){
      if(rules.day && rules.day!==saved.day)return;
      for(const mode of ['free','challenge']){
        const policy=!rules.parts&&mode==='free'?E.freeLevel(rules):rules;
        const key=mode==='free'?'freeDesigns':'designs';
        const existing=saveData[key][i]=readDesign(policy,saved[key]?.[i]);
        if(saved[key]?.[i]?.length && !existing.length) recovered=true;
        if(!validRepair(rules,existing))delete saveData[key][i];
        for(const [field,store] of [['history',histories],['redo',futures]]) {
          const list=saved[field]?.[mode]?.[i];
          if(Array.isArray(list)) {
            store[mode][i]=list.slice(-20).flatMap(snapshot=>{
              const valid=readDesign(policy,snapshot);
              return Array.isArray(snapshot)&&validRepair(rules,valid)&&valid.length===snapshot.length?[valid]:[];
            });
          } else if(field==='history'&&existing.length&&!rules.parts)store[mode][i]=[existing.slice(0,-1)];
        }
        for(let slot=0;slot<3;slot++){
          const plan=E.sanitizeDesign(policy,saved.books?.[mode]?.[i]?.[slot]);
          if(plan.length && (slot<2||E.connected(policy,plan)))books[mode][i][slot]=plan;
        }
      }
      saveData.cleared[i]=saved.cleared?.[i]===true;
      const stars=saved.stars?.[i], best=saved.best?.[i];
      saveData.stars[i]=Number.isInteger(stars)&&stars>=1&&stars<=3?stars:0;
      if(Number.isInteger(best)&&best>=(rules.right-rules.left)*1.5&&best<=rules.budget)saveData.best[i]=best;
  }
  saved=null;
  let coaching=false, hint=null, diagnosis=null, search=null;
  const clone = value => JSON.parse(JSON.stringify(value));
  let buildMode = saveData.mode;
  const designStore = () => buildMode === 'free' ? saveData.freeDesigns : saveData.designs;
  const activeLevel = index => levels[index].parts ? levels[index] : buildMode === 'free' ? E.freeLevel(levels[index]) : levels[index];
  let levelIndex = window.BooplandFeed?.pick(E.LEVELS.length) ?? saveData.level, level = activeLevel(levelIndex), design = clone(designStore()[levelIndex] || level.parts || []);
  let tool = level.patch?.type || 'road', selected = null, cursor = null, hoverEdge = -1, movePreview = null;
  let simulation = null, speed = 1, press = null, toastTimer = null, toastMessage = null, dialogMode = null;
  let lastTime = 0, animation = 0, resultShown = false, uiTime = 0, keyboard = false;
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = motionQuery.matches;
  motionQuery.addEventListener?.('change', e => { reduced = e.matches; wake(); });

  function currentSave(day){
    try {
      const data=JSON.parse(pageStorage().getItem(storageKey));
      return data?.day===day ? data : null;
    } catch { return null; }
  }
  function resetDaily(day,data){
    levels[dailyIndex]=E.daily(day);saveData.day=day;
    for(const store of [histories,futures,books]) for(const mode of ['free','challenge'])store[mode][dailyIndex]=[];
    for(const store of ['designs','freeDesigns','stars','best','cleared'])delete saveData[store][dailyIndex];
    if(data)restoreLevel(levels[dailyIndex],dailyIndex,data);
  }
  function persist() {
    const day=today();
    if(saveData.day!==day){
      const newer=currentSave(day);
      if(newer){
        // Keep yesterday's loaded bridge playable without replacing the new blueprint.
        if(levelIndex===dailyIndex)return;
        resetDaily(day,newer);
      }
    }
    saveData.level = levelIndex; designStore()[levelIndex] = clone(design); saveData.mode = buildMode; saveData.history = histories;
    try { pageStorage().setItem(storageKey, JSON.stringify(saveData)); storageAvailable=true; }
    catch {
      // In a full store retain current work, plans and scores ahead of history.
      try {
        const trim=store=>Object.fromEntries(Object.entries(store).map(([mode,list])=>[mode,list.map((arr,i)=>arr.slice(i===levelIndex?-20:-2))]));
        pageStorage().setItem(storageKey,JSON.stringify({...saveData, history:trim(histories),redo:trim(futures)}));
      } catch { if(storageAvailable)toast('noStorage'); storageAvailable=false; }
    }
  }
  function remember() {
    diagnosis=null;
    futures[buildMode][levelIndex]=[];
    histories[buildMode][levelIndex].push(clone(design));
    if (histories[buildMode][levelIndex].length > 20) histories[buildMode][levelIndex].shift();
  }
  function toast(key, values) {
    clearTimeout(toastTimer); toastMessage = { key, values };
    $('toast').textContent = t(key, values); $('toast').hidden = false;
    toastTimer = setTimeout(() => { $('toast').hidden = true; toastMessage = null; }, 2600);
  }
  function setInstruction() {
    wake();
    $('instruction').textContent = t(simulation ? 'testHint' : tool === 'move' ? selected ? 'moveEnd' : 'moveHint' : tool === 'erase' ? 'eraseHint' : selected ? 'drawEnd' : 'drawStart');
    if(!simulation&&!selected&&tool==='road'&&!design.length)$('instruction').textContent=t('firstStroke');
    if(!simulation&&!selected&&design.length&&tool==='road'&&level.zones)$('instruction').textContent=t('rules'+level.district);
    if(!simulation&&!selected&&coaching&&hint)$('instruction').textContent=hintText();
    if(level.parts&&!simulation&&!selected&&!coaching)$('instruction').textContent=plus('rule',{item:t(level.patch.type)});
    $('redo').disabled=!futures[buildMode][levelIndex].length;
    $('undo').disabled = !selected && !histories[buildMode][levelIndex].length;
    $('clear').disabled = !design.length && !selected && !simulation;
  }
  const book=()=>books[buildMode][levelIndex];
  const nameOf=()=>t('level'+(level.index??levelIndex));
  function hintText() {
    return t(hint.remove?'takeOut':'putIn',{material:t(hint.edge.type),cost:E.cost(hint.edge),count:hint.count});
  }
  function refreshGuide(){
    hint=coaching&&!simulation?E.repair(level,design):null;
    if(level.parts&&coaching&&!simulation){
      const extra=design[level.parts.length];
      hint=extra ? (extra.type===level.patch.type && ((!E.distance(extra.a,level.patch.a)&&!E.distance(extra.b,level.patch.b))||
        (!E.distance(extra.b,level.patch.a)&&!E.distance(extra.a,level.patch.b)))?null:{remove:true,edge:extra,count:2}) :
        {edge:level.patch,count:1};
    }
    $('coach').hidden=!!simulation;
    $('guide').setAttribute('aria-pressed',String(coaching));
    $('guide').querySelector('span').textContent=t(coaching?'endGuide':'guide');
    $('apply').hidden=!hint;
    if(hint)$('apply').textContent=t('apply')+' · '+hint.count;
    if(coaching&&!hint&&!simulation){coaching=false;$('guide').setAttribute('aria-pressed','false');$('guide').querySelector('span').textContent=t('guide');toast('ready');}
  }
  function toggleGuide(){
    cancelPointer();selected=null;cursor=null;movePreview=null;coaching=!coaching;
    if(coaching){tool=level.patch?.type||'road';$('toast').hidden=true;toastMessage=null;}
    sync();
  }
  function applyStep(){
    if(!hint||simulation)return;
    const {edge,remove}=hint;
    if(!remove&&E.validate(level,design,edge))return;
    cancelPointer();selected=null;cursor=null;movePreview=null;hoverEdge=-1;
    remember(); design=remove?design.filter(e=>e!==edge):design.concat(edge);
    persist();sync();
  }
  function sync() {
    refreshGuide();
    $('daily').setAttribute('aria-pressed',String(!!level.day));
    $('daily').disabled=!!simulation;
    $('plans').disabled=!!simulation||!!level.parts;
    const used = E.usage(design), testing = !!simulation;
    document.title = t('pageTitle');
    $('level-number').textContent = level.parts?'⚒':level.day?'☼':String(levelIndex + 1).padStart(2, '0');
    $('chapter').textContent = level.parts?plus('repair')+' '+(levelIndex-repairIndex+1):level.day?level.day:t('chapter', { n: levelIndex + 1, total: E.LEVELS.length });
    $('level-name').textContent = nameOf();
    $('mission').textContent = mission(simulation?.level ?? level) + (level.share?' · '+loadInfo(level):'');
    $('mode').textContent = t(testing ? simulation.status === 'running' ? 'testing' : 'finished' : level.sandbox ? 'freeBuild' : 'challenge');
    $('spent').textContent = used.spent.toLocaleString(I.language);
    $('budget-total').textContent = level.sandbox ? '' : ` / ${level.budget.toLocaleString(I.language)}`;
    $('build-mode').textContent = `${t(level.sandbox ? 'freeBuild' : 'challenge')} ⇄`;
    $('build-mode').setAttribute('aria-label', t(level.sandbox ? 'toChallenge' : 'toFree'));
    $('build-mode').disabled = testing||!!level.parts;
    if(level.parts){
      $('build-mode').textContent=plus('repair');
      $('build-mode').setAttribute('aria-label',plus('repair'));
    }
    document.querySelector('.budget-track').hidden = !!level.sandbox;
    $('budget-fill').style.width = `${used.spent / level.budget * 100}%`;
    $('budget-fill').style.background = used.spent > level.budget * .85 ? '#b39b67' : '#8c9b76';
    $('budget-note').textContent = level.sandbox ? t('freeBudget') : t('budgetNote', { value: (level.budget - used.spent).toLocaleString(I.language) })+' · ★ ≤ '+Math.floor(level.budget*.85);
    document.querySelectorAll('[data-tool]').forEach(button => {
      const material = button.dataset.tool, remaining = level.limits[material] - used.counts[material];
      button.classList.toggle('selected', tool === material); button.setAttribute('aria-pressed', String(tool === material));
      button.disabled = testing || !!level.parts && material!==level.patch.type; button.setAttribute('aria-label', t(level.sandbox ? 'unlimitedMaterial' : 'remaining', { material: t(material), count: remaining }));
      $(`stock-${material}`).textContent = level.parts?Number(material===level.patch.type&&design.length===level.parts.length):level.sandbox ? '∞' : remaining;
      button.classList.toggle('empty', remaining === 0);
    });
    $('material-info').textContent = t(tool === 'move' ? 'moveHint' : tool === 'erase' ? 'eraseHint' : `${tool}Info`);
    $('level-tip').textContent = level.zones?t('rules'+level.district):t(levelIndex < 6 ? `tip${levelIndex}` : level.style === 'cable' ? 'tipWind' : level.style === 'hybrid' ? 'tipHeavy' : 'tipTruss');
    $('erase').disabled = testing;
    $('erase').setAttribute('aria-pressed', String(tool === 'erase'));
    $('move').disabled = testing||!!level.parts; $('move').setAttribute('aria-pressed', String(tool === 'move'));
    $('test').querySelector('span').textContent = t(testing ? 'edit' : 'test');
    $('test').querySelector('use').setAttribute('href', testing ? '#i-pencil' : '#i-play');
    $('running-controls').hidden = !testing || simulation.status !== 'running';
    $('test-hud').hidden = !testing;
    $('paused-banner').hidden = !testing || !simulation.paused || simulation.status !== 'running';
    $('pause').setAttribute('aria-label', t(testing && simulation.paused ? 'resume' : 'pause'));
    $('pause').querySelector('use').setAttribute('href', testing && simulation.paused ? '#i-play' : '#i-pause');
    $('speed').textContent = `${speed}×`; $('speed').setAttribute('aria-pressed', String(speed > 1));
    setInstruction(); updateTestHud(); wake();
  }
  function updateTestHud() {
    if (!simulation) return;
    $('test-caption').textContent = simulation.paused ? t('paused') : simulation.status === 'running' ? t('load', { value: simulation.level.mass }) : t('finished');
    $('car-progress').style.width = `${simulation.progress * 100}%`;
    $('stress-value').textContent = t('stress', { value: Math.round(simulation.maxStress * 100) });
    $('stress-value').style.color = simulation.maxStress > .85 ? '#a36751' : '';
  }
  function loadInfo(rules) {
    return [rules.freight.length?t('cargo')+' +'+rules.freight.reduce((n,f)=>n+f.weight,0)+' t':'',
      rules.share!==.5?t('axles')+' '+Math.round((1-rules.share)*100)+'/'+Math.round(rules.share*100)+'%':''].filter(Boolean).join(' · ')||t('blockedShort');
  }
  function mission(rules) {
    return t('mission', { span: (rules.right - rules.left) / E.GRID, mass: rules.mass, wind: t(!rules.wind ? 'windCalm' : rules.wind < 30 ? 'windBreeze' : 'windGust') });
  }
  function chooseTool(next) {
    if(level.parts&&next!=='erase'&&next!==level.patch.type)next=level.patch.type;
    if (simulation) return;
    if (next === 'rope' && level.limits.rope === 0) { toast('unavailable'); return; }
    cancelPointer(); tool = next; selected = null; movePreview = null; hoverEdge = -1; sync();
  }
  function allowedPoint(p) { return E.allowedPoint(level, p); }
  function pointAt(event) {
    const world = scene.toWorld(event.clientX, event.clientY);
    const point = E.snap(world);
    const candidates = E.anchors(level).concat(design.flatMap(e => [e.a, e.b]));
    let nearest = null, best = Math.min(26, Math.max(16,(event.pointerType==='touch'?16:12)/scene.scale));
    // Give fixed pins a larger target from outside the drawing area while
    // keeping every adjacent grid position individually selectable.
    if(!allowedPoint(point))best=Math.min(44,20/scene.scale);
    for (const candidate of candidates) {
      const distance = E.distance(world, candidate);
      if (distance < best) { best = distance; nearest = candidate; }
    }
    if(nearest)return {x:nearest.x,y:nearest.y};
    if(cursor&&press&&E.distance(cursor,world)<23)return {...cursor};
    return point;
  }
  function distanceToEdge(p, e) {
    const dx = e.b.x - e.a.x, dy = e.b.y - e.a.y;
    const u = Math.max(0, Math.min(1, ((p.x - e.a.x) * dx + (p.y - e.a.y) * dy) / (dx * dx + dy * dy)));
    return Math.hypot(p.x - e.a.x - u * dx, p.y - e.a.y - u * dy);
  }
  function edgeAt(world) {
    let nearest = -1, best = Math.min(24, Math.max(10, 9 / scene.scale));
    design.forEach((e, i) => { const distance = distanceToEdge(world, e); if (distance < best) { best = distance; nearest = i; } });
    return nearest;
  }
  function removeAt(world) {
    const index = edgeAt(world);
    if (index < 0) return;
    if(level.parts&&index<level.parts.length){toast('fixed');return;}
    remember(); const refund = E.cost(design[index]); design.splice(index, 1);
    hoverEdge = -1; persist(); sync(); toast('memberRemoved', { cost: refund });
  }
  function reportError(error) { toast(error === 'budget' ? 'overBudget' : error === 'invalid' ? 'bounds' : error); }
  function movablePoint(p) {
    if (E.anchors(level).some(a => E.distance(a, p) < 1)) { toast('fixed'); return null; }
    return design.flatMap(e => [e.a, e.b]).find(a => E.distance(a, p) < 1) || null;
  }
  function previewMove() {
    movePreview = tool === 'move' && selected && cursor ? E.moveNode(level, design, selected, cursor) : null;
  }
  function finishMove(p) {
    if (E.distance(selected, p) < 1) { selected = null; movePreview = null; setInstruction(); return; }
    const moved = E.moveNode(level, design, selected, p);
    if (moved.error) { reportError(moved.error); return; }
    remember(); design = moved.design; selected = null; movePreview = null; persist(); sync();
  }
  function join(a, b) {
    if (E.distance(a, b) < 1) { selected = null; setInstruction(); return; }
    const edge = { type: tool, a: { ...a }, b: { ...b } };
    const planned = E.planConnection(level, design, edge);
    if (planned.error || !validRepair(level, planned.design)) {
      selected = null; setInstruction();
      if (planned.error && planned.error !== 'onePatch') reportError(planned.error);
      else toast('onePatch', { item: t(level.patch.type) });
      return;
    }
    remember(); design = planned.design; selected = null; persist(); sync();
    if(coaching)return;
    if(level.zones&&tool==='road'&&E.connected(level,design)){$('instruction').textContent=t('rules'+level.district);return;}
    if(tool==='road'&&E.connected(level,design)&&design.every(e=>e.type==='road')){
      $('instruction').textContent=t(level.limits.wood===0?'tip2':'braceNow');return;
    }
    $('instruction').textContent = t(planned.pieces.length > 1 ? 'membersAdded' : 'memberAdded', { material: t(tool), count: planned.pieces.length, cost: planned.cost });
  }
  function selectPoint(p) {
    if (tool === 'erase') { removeAt(p); return; }
    if (tool === 'move') {
      if (selected) finishMove(p);
      else { selected = movablePoint(p); setInstruction(); }
      return;
    }
    if (E.obstructed(level,p,p)) { toast('blocked');return; }
    if (!allowedPoint(p)) { toast('bounds'); return; }
    if (selected) join(selected, p);
    else { selected = p; setInstruction(); }
  }
  function undo() {
    if (selected || press) { cancelPointer(); selected = null; movePreview = null; sync(); return; }
    if (!histories[buildMode][levelIndex].length) return;
    if (simulation) returnToBuild();
    diagnosis=null; futures[buildMode][levelIndex].push(clone(design));
    design = histories[buildMode][levelIndex].pop(); cursor = null; hoverEdge = -1; persist(); sync();
    toast('undone');
  }
  function redo(){
    if(!futures[buildMode][levelIndex].length)return;
    if(simulation)returnToBuild();
    cancelPointer();selected=null;movePreview=null;diagnosis=null;
    histories[buildMode][levelIndex].push(clone(design));
    if(histories[buildMode][levelIndex].length>20)histories[buildMode][levelIndex].shift();
    design=futures[buildMode][levelIndex].pop();cursor=null;hoverEdge=-1;
    persist();sync();toast('redone');
  }
  function restart() {
    coaching=false;diagnosis=null;
    cancelPointer();
    if (design.length) remember();
    simulation = null; resultShown = false; selected = null; cursor = null; movePreview = null; hoverEdge = -1; speed = 1; tool = 'road';
    design = clone(level.parts||[]); tool=level.patch?.type||'road'; closeDialog(); persist(); sync(); toast('restarted');
  }
  function startTest(mass = level.mass) {
    if (simulation) { returnToBuild(); return; }
    if (!E.connected(level, design)) { toast('checkRoad'); return; }
    selected = null; movePreview = null; cursor = null; hoverEdge = -1; press = null; speed = 1; resultShown = false;
    coaching=false;diagnosis=null;$('toast').hidden=true;toastMessage=null; persist();
    simulation = E.createSimulation({ ...level, mass }, design);
    simulation.overload = mass > level.mass;
    if (simulation.overload) speed = 4;
    lastTime = 0; sync();
  }
  function returnToBuild() {
    diagnosis=simulation?.firstBreak?.index??null;
    simulation = null; resultShown = false; selected = null; cursor = null; speed = 1;
    closeDialog(); sync();
  }
  function pause(force) {
    if (!simulation || simulation.status !== 'running') return;
    simulation.paused = force === undefined ? !simulation.paused : force;
    lastTime = 0; sync();
  }
  function enterDaily(){
    if(simulation)return;
    persist();
    const day=today();
    if(day!==levels[dailyIndex].day)resetDaily(day,currentSave(day));
    buildMode='challenge';
    loadLevel(dailyIndex,false);
    toast('dailyNote');
  }
  function loadLevel(index,save=true) {
    coaching=false;diagnosis=null;cancelPointer();
    if(save)persist(); levelIndex = index; level = activeLevel(index); design = clone(designStore()[index] || level.parts || []);
    simulation = null; resultShown = false; selected = null; movePreview = null; cursor = null; hoverEdge = -1; tool = level.patch?.type||'road'; press = null;
    closeDialog(); $('toast').hidden = true; toastMessage = null; persist(); sync();
  }
  function switchBuildMode() {
    if(level.parts)return;
    if (simulation) return;
    coaching=false;diagnosis=null; persist(); buildMode = buildMode === 'free' ? 'challenge' : 'free';
    level = activeLevel(levelIndex); design = clone(designStore()[levelIndex] || level.parts || []);
    cancelPointer(); selected = null; movePreview = null; cursor = null; hoverEdge = -1; tool = 'road';
    persist(); sync(); toast(level.sandbox ? 'freeModeNote' : 'challengeModeNote');
  }
  function create(tag, className, content) {
    const element = document.createElement(tag); if (className) element.className = className;
    if (content !== undefined) element.textContent = content;
    return element;
  }
  function action(label, callback, primary = false) {
    const button = create('button', primary ? 'primary' : 'secondary', label); button.type = 'button';
    if (callback === restart) bindRecovery(button, callback); else button.addEventListener('click', callback);
    return button;
  }
  function bindRecovery(button, callback) {
    let gesture = null, handledTouch = false;
    button.addEventListener('pointerdown', event => {
      if (!event.isPrimary || button.disabled) return;
      handledTouch = false;
      if (event.pointerType !== 'mouse') gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    });
    button.addEventListener('pointermove', event => {
      if (gesture?.id === event.pointerId && Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 10) gesture.moved = true;
    });
    button.addEventListener('pointercancel', event => { if (event.pointerId === gesture?.id) gesture = null; });
    button.addEventListener('pointerup', event => {
      if (gesture?.id !== event.pointerId) return;
      const tap = gesture, r = button.getBoundingClientRect(); gesture = null; handledTouch = true;
      if (button.disabled || tap.moved || event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) return;
      // Touch browsers can omit the synthesized click after a canvas drag.
      // Handle a deliberate tap once, while retaining native keyboard clicks.
      event.preventDefault(); callback();
    });
    button.addEventListener('click', event => {
      // WebKit may report a touch-generated click as a mouse event.
      // A real mouse press starts a new pointer sequence above.
      if (event.detail && handledTouch) { handledTouch = false; return; }
      callback();
    });
  }
  function title(content, className) { const h = create('h2', className, content); h.id = 'dialog-title'; return h; }
  function openDialog(mode) {
    cancelPointer(); search=null; dialogMode = mode; dialog.dataset.mode=mode;
    if (simulation?.status === 'running') pause(true);
    renderDialog(); if (!dialog.open) dialog.showModal(); dialog.scrollTop=0;
  }
  function closeDialog() { search=null; if (dialog.open) dialog.close(); dialogMode = null; }
  // A miniature always uses undeformed coordinates so that a failed joint
  // can be located again in the editor, even if its pieces have fallen away.
  function miniature(edges,focus=-1,sim=null,added=null) {
    const sheet=create('canvas','miniature');
    sheet.width=780;sheet.height=258;
    const c=sheet.getContext('2d'), k=Math.min(710/(level.right-level.left),added?2.15:.94);
    const ys=edges.flatMap(e=>[e.a.y,e.b.y]).concat(E.DECK);
    const sy=Math.min(k,210/(Math.max(...ys)-Math.min(...ys)||1));
    c.translate(390-k*480,129-sy*(Math.max(...ys)+Math.min(...ys))/2);
    c.lineCap='round';
    for(const [i,e] of edges.entries()){
      const stress=sim?.edges[i].peak;
      c.strokeStyle=sim?(stress>.83?'#bf6550':stress>.56?'#d3a348':'#68855a'):e.type==='road'?'#97632c':e.type==='wood'?'#bc905b':'#567d82';
      c.lineWidth=e.type==='road'?8:4;
      if(added){
        c.lineWidth*=1.6;
        if(added.includes(e)){
          c.strokeStyle='#27796e';
          c.setLineDash([22,26]);
        }
      }
      c.beginPath();c.moveTo(k*e.a.x,sy*e.a.y);c.lineTo(k*e.b.x,sy*e.b.y);c.stroke();
      if(added)c.setLineDash([]);
    }
    for(const a of E.anchors(level)){
      c.beginPath();c.arc(k*a.x,sy*a.y,8,0,Math.PI*2);c.fillStyle='#f8da96';c.fill();c.lineWidth=3;c.strokeStyle='#67533e';c.stroke();
    }
    if(edges[focus]){
      const {a,b}=edges[focus];
      c.beginPath();c.arc(k*(a.x+b.x)/2,sy*(a.y+b.y)/2,20,0,Math.PI*2);
      c.fillStyle='#d8734125';c.fill();c.strokeStyle='#af442c';c.lineWidth=4;c.stroke();
    }
    return sheet;
  }
  function restore(edges) {
    remember();design=clone(edges);
    coaching=false;selected=null;cursor=null;movePreview=null;hoverEdge=-1;tool='road';
    closeDialog();persist();sync();
  }
  function renderPlans(content){
    content.append(title(t('plans')+' · '+nameOf()),create('p','',t(storageAvailable?'planNote':'noStorage')));
    const mirror=E.mirrorPlan(level,design);
    if(mirror){
      const item=create('section','plan mirror-plan'), info=create('div','plan-detail');
      info.append(create('strong','',t('mirror')));
      if(mirror.error){
        info.append(create('span','',t(mirror.error==='budget'?'overBudget':mirror.error)));
      }else{
        const row=create('div','plan-actions');
        const apply=action(t('mirror'),()=>restore(mirror.design));
        apply.id='mirror-bridge';
        row.append(apply);
        info.append(create('span','',t('spent')+' '+E.usage(mirror.design).spent+' ('+(mirror.cost>=0?'+':'')+mirror.cost+')'),row);
      }
      item.append(miniature(mirror.design || design,-1,null,mirror.pieces),info);
      content.append(item,create('p','',t('mirrorNote')));
    }
    const list=create('section','album');
    ['A','B',t('bestPlan')].forEach((label,i)=>{
      const item=create('div','plan');
      const edges=book()[i], val=edges?E.usage(edges).spent:0, diff=E.usage(design).spent-val;
      const info=create('div','plan-detail');
      info.append(create('strong','',label),create('span','',edges?t('spent')+' '+val+'  ('+(diff>0?'−':diff<0?'+':'')+Math.abs(diff)+')':'—'));
      const row=create('div','plan-actions');
      if(i<2){
        const save=action(t(edges?'replace':'savePlan'),()=>{
          if(edges && save.dataset.confirm!=='yes'){save.dataset.confirm='yes';save.textContent=t('confirmPlan');return;}
          book()[i]=clone(design);persist();renderDialog();
        });
        save.disabled=!design.length;row.append(save);
      }
      if(edges)row.append(action(t('restore'),()=>restore(edges)));
      info.append(row);item.append(edges?miniature(edges):create('div','empty-plan','✎'),info);list.append(item);
    });
    content.append(list);
    const other=level.sandbox?saveData.designs[levelIndex]:saveData.freeDesigns[levelIndex];
    if(other?.length){
      const valid=E.sanitizeDesign(level,other);
      const transfer=action(t('copyOther'),()=>restore(valid));
      transfer.disabled=!valid.length;transfer.className='daily-card';content.append(transfer);
      if(!valid.length)content.append(create('p','',t('cannotFit')));
    }
  }
  function report(content,won){
    const sim=simulation, mark=sim.firstBreak||sim.critical;
    if(!mark)return;
    const edge=design[mark.index], mass=sim.level.mass;
    const report=create('div','report');
    report.append(miniature(design,mark.index,sim));
    const values={material:t(edge.type),mass,span:((edge.a.x+edge.b.x-2*level.left)/80).toFixed(1),stress:Math.round(mark.stress*100)};
    report.append(create('b','',t(sim.firstBreak?'fracture':'peakAt',values)));
    if (sim.firstBreak) report.append(create('span','',t('stress',{value:Math.round(sim.maxStress*100)})));
    content.append(report);
    if(!won){
      const key=level.zones?'rules'+level.district:level.style==='cable'?'tip2':edge.type==='wood'?'tip1':edge.type==='rope'?'tipHeavy':'braceNow';
      content.append(create('p','',t(key)));
      return;
    }
    const best=level.sandbox?E.usage(book()[2]).spent:saveData.best[levelIndex];
    content.append(create('p','best-line',t('bestCost',{value:best})+(level.sandbox?'':' · ★ ≤ '+Math.floor(level.budget*.85))));
    if(!level.parts&&design.some(e=>e.type!=='road')){
      const economy=action(t('trim'),()=>economize(report,economy));
      economy.className='economy'; report.append(economy);
    }
  }
  // Recheck candidate cuts under the same load, including an optional overload.
  // Yield after short physics slices so the notebook stays interactive.
  function economize(report,button) {
    const candidates=simulation.edges.map((e,i)=>({i,e})).filter(o=>o.e.type!=='road')
      .sort((a,b)=>a.e.peak-b.e.peak).slice(0,4);
    const run=search={};
    button.disabled=true;button.textContent=t('checking');
    let trial, bridge, index=0;
    function batch(){
      if(search!==run||!button.isConnected||!dialog.open)return;
      const start=performance.now();
      do {
        if(!trial){
          if(index===candidates.length){button.textContent=t('noTrim');return;}
          const cut=candidates[index++].i;
          bridge=design.filter((_,i)=>i!==cut);trial=E.createSimulation(simulation.level,bridge);
        }
        E.advance(trial,.1);
        if(trial.status!=='running'){
          if(trial.status==='won'&&trial.broken<=simulation.broken){
            const saved=E.usage(design).spent-E.usage(bridge).spent;
            report.querySelector('canvas').replaceWith(miniature(design,candidates[index-1].i));
            button.replaceWith(action(t('useTrim',{cost:saved}),()=>{returnToBuild();restore(bridge);toast('ready');}));
            return;
          }
          trial=null;
        }
      } while(performance.now()-start<8);
      requestAnimationFrame(batch);
    }
    requestAnimationFrame(batch);
  }
  function renderDialog() {
    const content = $('dialog-content'); content.replaceChildren();
    if(dialogMode==='plans'){renderPlans(content);return;}
    if (dialogMode === 'help') {
      content.append(title(t('helpTitle')));
      const illustration = create('img', 'handbook-cover');
      illustration.src = 'cover-play.webp';
      illustration.alt = '';
      content.append(illustration);
      const steps = create('div', 'help-steps');
      ['Build','Support','Test'].forEach((name,i) => {
        const row = create('div','help-step'), copy = create('p');
        copy.append(create('b','',t(`help${name}`)),document.createTextNode(t(`help${name}Text`)));
        row.append(create('span','',`0${i+1}`),copy);steps.append(row);
      });
      content.append(steps,create('p','',t('features')),create('p','',t('guideNote')),create('p','',t('campaignHelp',{total:E.LEVELS.length,chapters:Math.ceil(E.LEVELS.length/6),stars:E.LEVELS.length*3})),create('p','help-foot',t('helpKeys')),create('p','star-rules',t(level.sandbox?'freeModeNote':'starRules')));
      if(window.BooplandFeed)content.append(create('p','help-foot',window.BooplandFeed.saveNote));
      const actions=create('div','dialog-actions');actions.append(action(t('gotIt'),closeDialog,true));content.append(actions);
    } else if (dialogMode === 'levels') {
      const cleared = E.LEVELS.filter((_, i) => level.sandbox ? saveData.cleared[i] : saveData.stars[i] > 0).length;
      content.append(title(t('levels')),create('p','campaign-summary',t('campaignProgress',{value:cleared,total:E.LEVELS.length})),create('p','',level.sandbox?t('freeModeNote'):t('totalStars',{value:E.LEVELS.reduce((n,_,i)=>n+(saveData.stars[i]||0),0),total:E.LEVELS.length*3})));
      const jumps=create('div','chapter-jump');
      for(let i=0;i<E.LEVELS.length;i+=6)jumps.append(action(String(i+1),()=>content.querySelectorAll('.chapter-heading')[i/6].scrollIntoView({block:'start'})));
      content.append(jumps);
      const fixes=create('details','fix-list'),summary=create('summary','daily-card','⚒ '+plus('repair')+' · '+E.REPAIRS.filter((_,i)=>saveData.stars[repairIndex+i]).length+'/'+E.REPAIRS.length);
      const options=create('div','level-grid');
      E.REPAIRS.forEach(({index:n},k)=>{
        const i=repairIndex+k, item=t(levels[i].patch.type);
        const button=action((k+1)+' · '+t('level'+n)+' · '+item+' '+('★'.repeat(saveData.stars[i]||0)),()=>{
          persist();buildMode='challenge';loadLevel(i,false);
        });
        button.dataset.repair=k; options.append(button);
      });
      fixes.append(summary,options); fixes.open=!!level.parts;content.append(fixes);
      const daily=action(t('daily')+' · '+today()+'  '+(saveData.day===today()?'★'.repeat(saveData.stars[dailyIndex]||0):''),()=>{if(simulation)returnToBuild();enterDaily();});
      daily.className='daily-card';content.append(daily);
      let grid;
      E.LEVELS.forEach((rules,i)=>{
        if(i%6===0) {
          content.append(create('h3','chapter-heading',t(`chapterGroup${Math.floor(i/6)}`)));
          grid=create('div','level-grid');content.append(grid);
        }
        const button=create('button',`level-card${i===levelIndex?' current':''}`);
        button.type='button';button.setAttribute('aria-current',String(i===levelIndex));
        button.append(create('span','',String(i+1).padStart(2,'0')),create('strong','',t(`level${i}`)),create('small','level-mission',mission(rules)),create('small','',level.sandbox?t(saveData.cleared[i]?'cleared':'untried'):'★'.repeat(saveData.stars[i]||0)+'☆'.repeat(3-(saveData.stars[i]||0))));
        if(!level.sandbox&&saveData.best[i]!==undefined)button.append(create('small','',t('bestCost',{value:saveData.best[i]})));
        button.addEventListener('click',()=>loadLevel(i));grid.append(button);
      });
      content.append(create('p','help-foot',(window.BooplandFeed?.saveNote ?? t(storageAvailable?'saveNote':'noStorage'))));
    } else if (dialogMode === 'result' && simulation) {
      const won=simulation.status==='won', stars=E.stars(level,design,simulation);
      content.append(create('div',`result-art${won?'':' result-fail'}`,won?level.sandbox?'✓':'★'.repeat(stars)+'☆'.repeat(3-stars):'⌁'),title(t(won?'won':'lost'),'result-title'));
      const allCleared=!level.parts&&!level.day&&E.LEVELS.every((_,i)=>level.sandbox?saveData.cleared[i]:saveData.stars[i]>0);
      const message=won&&allCleared&&!level.sandbox
        ? t('campaignProgress',{value:E.LEVELS.length,total:E.LEVELS.length})+' · '+t('totalStars',{value:E.LEVELS.reduce((n,_,i)=>n+(saveData.stars[i]||0),0),total:E.LEVELS.length*3})
        : t(won?allCleared?'allDone':level.sandbox?'freeWon':'wonText':simulation.reason,{total:E.LEVELS.length});
      content.append(create('p','result-message',message));
      const stats=create('div','result-stat');
      for(const [label,value] of [['spent',E.usage(design).spent],['breakCount',simulation.broken]]) {
        const stat=create('span');stat.append(document.createTextNode(`${t(label)}  `),create('b','',String(value)));stats.append(stat);
      }
      report(content,won);
      content.append(stats,create('p','star-rules',t(level.sandbox?'freeModeNote':'starRules')));
      const actions=create('div','dialog-actions');
      actions.append(action(t(won?'improve':'edit'),returnToBuild));
      actions.append(action(t('restart'),restart));
      if(!won)actions.append(action(t('guide'),()=>{returnToBuild();toggleGuide();},true));
      if(won){
        const more=action(plus('heavy')+' +1 t',()=>{
          const mass=simulation.level.mass+1;
          returnToBuild();startTest(mass);
        });
        actions.append(more);
        if(simulation.overload)content.append(create('p','best-line',plus('heavy')+' · '+simulation.level.mass+' t ✓'));
      }
      if(won&&level.parts&&levelIndex+1<levels.length)actions.append(action(t('next'),()=>loadLevel(levelIndex+1),true));
      else if(won) actions.append(action(t(levelIndex<E.LEVELS.length-1?'next':'levels'),()=>levelIndex<E.LEVELS.length-1?loadLevel(levelIndex+1):openDialog('levels'),true));
      content.append(actions);
    }
  }
  function complete() {
    if(resultShown||!simulation)return;resultShown=true;
    if(simulation.status==='won'&&!simulation.overload) {
      if(!book()[2]||E.usage(design).spent<E.usage(book()[2]).spent)book()[2]=clone(design);
      if(level.sandbox)saveData.cleared[levelIndex]=true;
      else {
        saveData.stars[levelIndex]=Math.max(saveData.stars[levelIndex]||0,E.stars(level,design,simulation));
        saveData.best[levelIndex]=Math.min(saveData.best[levelIndex]??Infinity,E.usage(design).spent);
      }
      persist();
    }
    sync();openDialog('result');
  }
  canvas.addEventListener('pointerdown',event=>{
    if(event.button!==0||simulation||press||!event.isPrimary)return;
    event.preventDefault();canvas.focus({preventScroll:true});keyboard=false;
    cursor=pointAt(event);press={touch:event.pointerType==='touch',id:event.pointerId,p:{...cursor},x:event.clientX,y:event.clientY,dragged:false,hadSelection:!!selected};
    canvas.setPointerCapture(event.pointerId);wake();
  });
  canvas.addEventListener('pointermove',event=>{
    if(simulation||(press&&press.id!==event.pointerId)||!event.isPrimary)return;
    cursor=pointAt(event);keyboard=false;wake();
    if(tool==='erase')hoverEdge=edgeAt(scene.toWorld(event.clientX,event.clientY));
    if(press&&press.id===event.pointerId&&Math.hypot(event.clientX-press.x,event.clientY-press.y)>7){
      press.dragged=true;
      if(!press.hadSelection&&tool!=='erase'&&allowedPoint(press.p)) {
        if(tool==='move') { if(!press.checked){press.node=movablePoint(press.p);press.checked=true;} selected=press.node; }
        else selected=press.p;
      }
    }
    previewMove();
    if(selected||press)setInstruction();
  });
  canvas.addEventListener('pointerup',event=>{
    if(!press||press.id!==event.pointerId)return;
    const gesture=press;press=null;wake();
    if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);
    if(simulation)return;
    cursor=pointAt(event);
    if(!gesture.dragged && Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)>7){
      gesture.dragged=true;
      if(tool==='move'&&!gesture.hadSelection&&allowedPoint(gesture.p))selected=movablePoint(gesture.p);
    }
    if(tool==='erase')removeAt(scene.toWorld(event.clientX,event.clientY));
    else if(tool==='move') { if(gesture.dragged&&!gesture.hadSelection){if(selected)finishMove(cursor);}else selectPoint(cursor); }
    else if(gesture.dragged&&!gesture.hadSelection){if(allowedPoint(gesture.p))join(gesture.p,cursor);else toast('bounds');}
    else selectPoint(cursor);
  });
  function cancelPointer(){if(press){wake();const id=press.id;press=null;selected=null;movePreview=null;if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);setInstruction();}}
  function cancelActive(event){if(event.pointerId===press?.id)cancelPointer();}
  canvas.addEventListener('pointercancel',cancelActive);
  canvas.addEventListener('lostpointercapture',cancelActive);
  canvas.addEventListener('pointerleave',()=>{if(!press){cursor=null;movePreview=null;hoverEdge=-1;wake();}});
  canvas.addEventListener('contextmenu',event=>{event.preventDefault();cancelPointer();selected=null;movePreview=null;setInstruction();});
  document.querySelectorAll('[data-tool]').forEach(button=>button.addEventListener('click',()=>chooseTool(button.dataset.tool)));
  $('erase').addEventListener('click',()=>chooseTool(tool==='erase'?'road':'erase'));
  $('move').addEventListener('click',()=>chooseTool(tool==='move'?'road':'move'));
  bindRecovery($('undo'),undo);bindRecovery($('redo'),redo);
  $('guide').addEventListener('click',toggleGuide);
  $('apply').addEventListener('click',applyStep);
  $('plans').addEventListener('click',()=>openDialog('plans'));
  $('daily').addEventListener('click',enterDaily);
  bindRecovery($('clear'),restart);
  $('build-mode').addEventListener('click',switchBuildMode);
  $('test').addEventListener('click',()=>startTest());
  $('pause').addEventListener('click',()=>pause());$('resume').addEventListener('click',()=>pause(false));
  $('speed').addEventListener('click',()=>{speed=speed===16?1:speed*2;sync();});
  $('levels').addEventListener('click',()=>openDialog('levels'));
  $('help').addEventListener('click',()=>openDialog('help'));
  $('close-dialog').addEventListener('click',closeDialog);
  dialog.addEventListener('close',()=>{if(!dialog.open){dialogMode=null;search=null;wake();}});
  dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)closeDialog();}});
  window.addEventListener('keydown',event=>{
    if(dialog.open||event.altKey||event.repeat)return;
    const interactive=event.target.closest('button,a,input,select,textarea');
    if(event.key==='Escape'&&!event.ctrlKey&&!event.metaKey) {event.preventDefault();if(selected||press){cancelPointer();selected=null;movePreview=null;setInstruction();}else if(simulation)pause();return;}
    if((event.ctrlKey||event.metaKey)&&['y','z'].includes(event.key.toLowerCase())){event.preventDefault();if(event.shiftKey||event.key.toLowerCase()==='y')redo();else undo();return;}
    if(event.ctrlKey||event.metaKey)return;
    if(event.code==='Space'&&!interactive){event.preventDefault();if(simulation?.status==='running')pause();else if(simulation)returnToBuild();else startTest();return;}
    if(simulation)return;
    const key=event.key.toLowerCase();
    if(['1','2','3'].includes(key)){event.preventDefault();chooseTool(['road','wood','rope'][Number(key)-1]);return;}
    if(key==='x'){event.preventDefault();chooseTool(tool==='erase'?'road':'erase');return;}
    if(key==='m'){event.preventDefault();chooseTool(tool==='move'?'road':'move');return;}
    if(!interactive&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','Backspace','Delete'].includes(event.key)){
      event.preventDefault();keyboard=true;if(!cursor)cursor={x:level.left,y:E.DECK};
      if(event.key==='Enter')selectPoint(cursor);
      else if(event.key==='Backspace'||event.key==='Delete')removeAt(cursor);
      else {
        const step=E.GRID;
        cursor=E.snap(cursor);
        cursor={x:Math.max(level.left,Math.min(level.right,cursor.x+(event.key==='ArrowLeft'?-step:event.key==='ArrowRight'?step:0))),y:Math.max(80,Math.min(440,cursor.y+(event.key==='ArrowUp'?-step:event.key==='ArrowDown'?step:0)))};
        previewMove(); setInstruction();
      }
    }
  });
  window.addEventListener('blur',()=>{cancelPointer();pause(true);});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelPointer();pause(true);cancelAnimationFrame(animation);animation=0;if(!storageAvailable)persist();}
    else {lastTime=0;if(!animation)animation=requestAnimationFrame(frame);}
  });
  window.addEventListener('pagehide',()=>{if(!storageAvailable)persist();cancelAnimationFrame(animation);animation=0;});
  window.addEventListener('pageshow',()=>{lastTime=0;if(!animation&&!document.hidden)animation=requestAnimationFrame(frame);});
  window.BooplandDay?.onChange(()=>{
    const entry=dialog.querySelector('button.daily-card');
    if(dialog.open && dialogMode==='levels' && entry)entry.textContent=t('daily')+' · '+today();
  });
  window.addEventListener('boopland:languagechange',()=>{sync();if(dialogMode)renderDialog();if(toastMessage)$('toast').textContent=t(toastMessage.key,toastMessage.values);});
  function wake(){
    if(!animation&&!document.hidden&&!dialog.open&&!simulation?.paused){lastTime=0;animation=requestAnimationFrame(frame);}
  }
  function frame(now){
    const dt=lastTime?Math.min((now-lastTime)/1000,.05):0;lastTime=now;
    if(simulation?.status==='running'&&!simulation.paused){
      for(let i=0;i<speed&&simulation.status==='running';i++)E.advance(simulation,dt);uiTime+=dt;
      if(uiTime>.08){updateTestHud();uiTime=0;}
      if(simulation.status!=='running')complete();
    }
    draw(now);
    const live=simulation?.status==='running'&&!simulation.paused;
    animation=!document.hidden&&!dialog.open&&(live||(!simulation&&!reduced)) ? requestAnimationFrame(frame) : 0;
  }
  function draw(now){
    scene.draw({level,hint,diagnosis,touch:press?.touch,design:movePreview?.design||design,simulation,selected,cursor,tool,hoverEdge,moveError:movePreview?.error,time:now/1000,reduced,keyboard});
  }
  new ResizeObserver(()=>draw(performance.now())).observe(canvas);
  sync();if(!storageAvailable||recovered)toast(storageAvailable?'recovered':'noStorage');
})();
