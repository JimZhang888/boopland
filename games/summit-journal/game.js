(() => {
  'use strict';
  if (!window.SummitEngine || !window.SummitBook || !window.SummitLocales) return;
  const stones = Object.create(null);
  if (typeof Image === 'function') {
    for (const key of 'canvas-tent crag ledge grip flag sandstone grass'.split(' ')) {
      const image = new Image();
      image.src = './' + key + '.webp';
      stones[key] = image;
    }
  }
  const E = window.SummitEngine, I = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t('summit.' + key, values);
  const book = window.SummitBook;
  const canvas = $('landscape'), stage = $('stage'), dialog = $('dialog');
  let ctx = canvas.getContext('2d');
  const randomSeed = () => { try { return crypto.getRandomValues(new Uint32Array(1))[0] || 1; } catch { return Date.now() >>> 0 || 1; } };
  let {state,saved,corrupt,frames}=book.open(book.current(),randomSeed());
  let selectedPack=state.checkpoint.pack, selectedKit=state.kit;
  let bySupplies=false;
  let hint=[], replay=null, parentDialog='', atlasLine=state.line;
  let springTime=-10;
  let descending=false, jumpUntil=0, lastLeap=null;
  let started = false, dialogKind = '', returnDialog = '', noticeUntil = 0, noticeKey = '';
  let width = 1, height = 1, scale = 1, camera = 0, targetSignature = '';
  let framePending = false;
  let lastFrame = 0, lastUI = 0, lastSave = 0, cachedPitch = null, cachedKey = '';
  let visualHand = null, previousPitch = state.pitch;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const node = (tag, text, cls) => { const el = document.createElement(tag); if (text !== undefined) el.textContent = text; if (cls) el.className = cls; return el; };
  const setText = (id, value) => { if ($(id).textContent !== String(value)) $(id).textContent = value; };
  function getMap() {
    const key = state.line + ':' + state.seed + ':' + state.pitch;
    if (key !== cachedKey) { cachedKey = key; cachedPitch = E.map(state); }
    return cachedPitch;
  }
  function saveNotice() {
    if (state.line==='daily' && state.seed!==book.today()) return state.seed+' · '+I.t('common.sessionOnly');
    return t(book.durable ? 'savedNotice' : 'saveOff');
  }
  function persist(activate=false) {
    if(!started)return;
    book.save(state,frames,activate===true);
    setText('saveStatus', saveNotice());
  }
  function notify(key) {
    noticeKey = key; noticeUntil = performance.now() + (key === 'caught' ? 6500 : 3300);
    setText('notice', t(key)); $('notice').classList.add('show');
  }
  function resize() {
    width=stage.clientWidth;height=stage.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scale = height < 285 ? .78 : Math.max(.79,Math.min((width-58)/304, (height-140)/226, 1.52));
    targetSignature = ''; render(true); draw();
  }
  function screen(point) {
    const anchorY = height<315 ? height*.56 : Math.min(height-135,height*.58);
    return { x: width * .5 + (point.x - 230) * scale, y: anchorY - (point.y - camera) * scale };
  }
  function routeMap(container) {
    container.replaceChildren();
    if(state.line==='daily'){
      container.append(node('strong',t('daily')+' · '+state.seed),node('p',t(E.terrain(state)+'Info')));
      return;
    }
    for (let r = 0; r < 4; r++) {
      const row = node('div', undefined, 'map-row' + (r === E.region(state) ? ' current' : ''));
      row.append(node('span', t('region' + r)));
      const dots = node('div', undefined, 'map-dots');
      for (let j = 0; j < 5; j++) {
        const n = r * 5 + j, done = n < state.pitch || n === state.pitch && ['pitchEnd', 'won'].includes(state.phase);
        const dot = node('i', undefined, done ? 'done' : n === state.pitch ? 'current' : '');
        dot.title = t('route', { n: j + 1 }); dots.append(dot);
      }
      row.append(dots); container.append(row);
    }
  }
  function syncTargets() {
    let targets = started && !dialog.open ? E.targets(state) : [];
    const row=E.hand(state).row;
    const below=p=>p.row<row;
    const canDescend=!state.pending && targets.some(below);
    if (!canDescend) descending=false;
    $('descent').toggleAttribute('hidden', !canDescend);

    if(!state.pending) {
      if(hint[0] && targets.some(p=>p.id===hint[0].hold)) descending=E.hand(state,hint[0].hold).row<row;
      if(targets.length && targets.every(below)) descending=true;
      targets=targets.filter(p=>below(p)===descending);
    }
    if ($('descent').getAttribute('aria-pressed') !== String(descending))
      $('descent').setAttribute('aria-pressed',descending);
    targets.sort((a, b) => b.y - a.y || a.x - b.x);
    targets=targets.slice(0,9);
    const next=hint[0]?.[state.pending?'foot':'hold'];
    const bonus=state.pending && E.hand(state,state.pending).bonus;
    const signature = JSON.stringify([I.language,next,bonus,state.pending,descending,targets.map(p => [p.id, p.cost, p.risk, p.launch,p.leap,
      !!p.reward && !state.collected.includes(state.pitch+':'+p.id), state.stamina <= p.cost])]);
    if (signature !== targetSignature) {
      targetSignature = signature; $('holds').replaceChildren();
      targets.forEach((p, i) => {
        const button = node('button', String(i + 1), 'hold-button' + (state.pending ? ' foot' : '') +
          (state.stamina <= p.cost ? ' danger' : '') + (p.risk ? ' risky' : ''));
        button.classList.toggle('lower', p.y < E.hand(state).y);
        button.classList.toggle('marked',p.id===next);
        if (p.kind==='ledge') button.classList.add('shelf');
        if(p.leap || p.launch) {
          button.classList.add(p.leap?'leap':state.pending?'spring':'takeoff');
          button.append(node('b',p.leap?'↑2':'↑','arrow'));
        }
        const prize=p.reward && !state.collected.includes(state.pitch+':'+p.id);
        if(prize){
          const icon=node('span',undefined,'prize');
          const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
          const use=document.createElementNS(svg.namespaceURI,'use');
          use.setAttribute('href','#'+(p.reward==='pitons'?'piton':p.reward));
          svg.append(use);icon.append(svg);button.append(icon);
        }
        if (bonus && p.id.endsWith(bonus)) button.append(node('b','◆','gem'));
        if (p.risk) button.dataset.risk=Math.round(p.risk*100)+'%';
        button.dataset.target = p.id; button.dataset.number = i + 1;
        button.dataset.mode = state.pending ? 'foot' : 'hand';
        const label = t(state.pending ? 'footLabel' : 'gripLabel', { n: i + 1, kind: t(p.kind), cost: p.cost }) +
          (p.risk ? '. ' + t('risk', { n: Math.round(p.risk * 100) }) : '') +
          (p.leap ? '. '+t('jumpNow') : p.launch ? '. '+t('leapTip') : '') +
          (prize ? '. ' + t(p.reward === 'note' ? 'journal' : p.reward === 'pitons' ? 'piton' : p.reward) : '');
        button.setAttribute('aria-label', label); button.title = label;
        button.append(node('span', '−' + p.cost, 'hold-cost'));
        button.addEventListener('click', () => {
          if(button.isConnected)act(button.dataset.mode === 'foot' ? 'step' : 'grip', p.id);
        });
        $('holds').append(button);
      });
    }
    const placed=[];
    for (const button of $('holds').children) {
      const p=targets.find(p=>p.id===button.dataset.target);
      const q=position(p);
      // Maintain readable gaps even when a two-row jump and a cache line up.
      const top=height<315?32:width<620?100:38;
      const bottom=height-(height<315?76:97);
      q.y=Math.max(top,Math.min(bottom,q.y));
      for(const prev of placed) {
        if(Math.abs(q.y-prev.y)<53 && Math.abs(q.x-prev.x)<59) {
          if(q.y+53<=bottom && Math.abs(q.y-prev.y)>31) q.y=prev.y+53;
          else {
            const side=q.x>prev.x ? 1 : -1;
            let x=prev.x+side*61;
            if(x<33||x>width-34)x=prev.x-side*61;
            q.x=x;
          }
        }
      }
      placed.push(q);
      button.style.left=q.x+'px';button.style.top=q.y+'px';
    }
  }
  function position(p){
    const q=screen(p);
    // Leader lines keep the tap pads clear of the climber's face.
    if(state.pending && p.hand){
      const sign=p.id.endsWith('L')?-1:1;
      q.x+=sign*Math.max(8,61-scale*30);
      q.y+=Math.min(17,Math.max(0,height-125-q.y));
    }
    q.x=Math.max(36,Math.min(width-(height>=358?65:36),q.x));
    q.y=Math.max(29,Math.min(height-30,q.y));
    return q;
  }
  function stepCount(){
    return state.start ? state.moves-state.start.moves : book.count(frames,'step');
  }
  function taskList(container, complete) {
    const tasks=book.medals(frames,state), par=E.par(state);
    const labels=[t('flagGoal'),t('noteGoal'),t('safeGoal'),t('paceGoal',{n:par})];
    container.replaceChildren();
    tasks.forEach((won,i)=>{
      const met=won && (complete || i===1);
      const missed=!met && (complete || i>=2 && !won);
      const row=node('div',undefined,'task'+(met?' met':missed?' missed':''));
      row.append(node('b',met?'✓':missed?'–':String(i+1)),node('span',labels[i]));
      if(!complete && i===3) row.append(node('strong',stepCount()+'/'+par));
      container.append(row);
    });
  }
  function coach(){
    const here=E.hand(state);
    if (noticeUntil>performance.now() && noticeKey && noticeKey!=='ready') return t(noticeKey);
    if (state.pending) {
      const feet=E.targets(state);
      if(feet.some(f=>f.launch))return t('leapTip');
      if(E.hand(state,state.pending).bonus)return t('iceTip');
      return t('plantTip');
    }
    if(descending) return t('descent');
    if(state.stamina<31)return t(E.recovery(state)?'restNow':'low');
    if(here.landing && E.isLeap(state,here.landing))return t('jumpNow');
    if(here.row===0) return t(E.targets(state).some(p=>p.launch)?'startTip':'plantTip');
    if(!state.collected.includes(state.pitch+':b9') && (here.row===8 || here.id==='h9'))
      return t(E.risk(state,'b9')?'sketchTip':'noteGoal');
    if(here.bridge)return t('traverseTip');
    if(E.recovery(state))return t('restNow');
    return t(E.isSafe(state)?'spentRest':'exposed');
  }
  function render(force = false) {
    if(reducedMotion){camera=E.hand(state).y;previousPitch=state.pitch;}
    document.title = t('title');
    setText('staminaValue', Math.ceil(state.stamina)); setText('healthValue', Math.ceil(state.health));
    $('staminaBar').setAttribute('aria-valuenow', Math.ceil(state.stamina));
    $('staminaBar').firstElementChild.style.width = state.stamina + '%'; $('staminaBar').classList.toggle('low', state.stamina < 30);
    $('weightValue').replaceChildren(document.createTextNode(E.weight(state).toFixed(1) + ' '), node('small', 'kg'));
    setText('regionName', t('region' + E.region(state)));
    setText('routeNumber', t(state.line)+' '+(state.pitch+1)+'/'+E.length(state)+' · '+E.hand(state).row+'/14');
    const weather = E.weather(state);
    setText('weatherName', ({clear:'☀',breeze:'≈',rain:'☂',wind:'≋',snow:'❄',frost:'❅',gust:weather.direction>0?'→':'←'})[weather.id] + ' ' + t('weather_' + weather.id)+' · '+Math.ceil(weather.remaining));
    setText('weatherNext', t('forecast', { weather: t('weather_' + E.weather(state, weather.remaining + .01).id) }));
    setText('ropeStatus', t(state.anchor ? E.protectedByRope(state) ? 'protected' : 'ropeLong' : 'unprotected'));
    $('ropeStatus').className = E.protectedByRope(state) ? '' : 'unprotected';
    setText('warmthStatus', state.warmth > 0 ? t('warm', { n: Math.ceil(state.warmth) }) : '');
    const par=E.par(state), count=stepCount();
    setText('pace',t('pace',{n:count,max:par}));
    $('pace').classList.toggle('over',count>par);
    setText('modeLabel', t(state.pending ? 'footMode' : 'handMode'));
    setText('stanceLabel',coach());
    const gain=E.recovery(state);
    setText('restInfo',t(state.rested.includes(state.hold)?'spentRest':'restHint'));
    setText('restCount',gain && state.stamina<100?'+'+Math.min(gain,Math.ceil(100-state.stamina)):'');
    $('cancelButton').hidden = !state.pending;
    const boot=E.otherBoot(state);
    $('swapBoot').hidden = !boot;
    if(boot)setText('swapBoot',boot.launch?'⇄ ↑2':'⇄');
    setText('pitonCount', state.inventory.pitons); setText('foodCount', state.inventory.food); setText('teaCount', state.inventory.tea);
    setText('notesCount', t('notesCount', { n:E.notes(state),max:E.length(state) })+' · '+t(state.kit));
    const inactive = !started || state.phase !== 'climbing' || state.paused;
    $('restButton').toggleAttribute('disabled', inactive || !gain || state.stamina>=100);
    $('restButton').classList.toggle('available',!$('restButton').disabled);
    $('pitonButton').toggleAttribute('disabled', inactive || !!state.pending || !state.inventory.pitons || state.anchor?.hold===state.hold);
    $('foodButton').toggleAttribute('disabled', inactive || !state.inventory.food || (state.stamina>=100 && state.health>=100));
    $('teaButton').toggleAttribute('disabled', inactive || !state.inventory.tea);
    if (force) { taskList($('goals'),false); routeMap($('routeMap')); setText('saveStatus', saveNotice()); }
    syncTargets();
  }
  function act(action, argument) {
    if (!started || dialog.open || state.paused) return;
    const dest=state.pending;
    const leap=action==='step' && !!dest && E.isLeap(state,dest);
    const previous=E.hand(state);
    const oldPitch = state.pitch, changed = action === 'food' || action === 'tea' ? E.consume(state, action) : E[action](state, argument);
    if (changed) {
      descending=false;
      if(action==='grip' && state.pending && E.isLeap(state,state.pending))springTime=state.elapsed;
      if(leap && state.hold===dest) {
        lastLeap=[previous,E.hand(state)];jumpUntil=performance.now()+750;
      }
      book.record(state,frames,state.phase==='fallen'||state.last==='caught'?state.last:action==='pivot'?'step':action);
      if (['pitchEnd','won'].includes(state.phase)) book.finish(state,frames);
      if(hint.length) hint=hint.length>1?E.guide(state,bySupplies):hint[0].hold===state.pending?E.guide(state,bySupplies).slice(0,1):[];
      persist();
    }
    if (leap && state.hold===dest) notify('jumped');
    else if (action !== 'grip' && action !== 'step' || ['caught','found_food','found_tea','found_pitons','found_note'].includes(state.last) || !changed) notify(state.last);
    else {noticeUntil=0;noticeKey='';$('notice').classList.remove('show');}
    render(changed || oldPitch !== state.pitch); phaseDialog();
  }
  function button(textKey, fn, primary = false) {
    const el = node('button', t(textKey), primary ? 'primary' : '');
    el.dataset.action = textKey; el.addEventListener('click', fn); return el;
  }
  function addBackLink() {
    const a = node('a', I.t('common.back')); a.href = I.withLanguage('../../games.html'); $('dialogFooter').append(a);
  }
  function appendTutorial() {
    const tutorial = node('div', undefined, 'tutorial');
    for (let i = 1; i <= 4; i++) {
      const section = node('section'), body = node('div');
      section.append(node('span', i)); body.append(node('h3', t('intro' + i)), node('p', t('intro' + i + 'Body'))); section.append(body); tutorial.append(section);
    }
    $('dialogBody').append(tutorial);
  }
  function appendCover() { const img = node('img', undefined, 'dialog-cover'); img.src = './alpine.webp'; img.alt = ''; $('dialogBody').append(img); }
  function kitDrawing(name){
    const art=node('canvas',undefined,'kit-art');
    art.width=76;art.height=60;
    const pen=art.getContext('2d');pen.scale(2,2);
    pen.strokeStyle='#71533c';pen.lineWidth=1.2;pen.lineCap='round';pen.lineJoin='round';
    const paint=(d,fill,ink='#745941')=>{
      const shape=new Path2D(d);pen.strokeStyle=ink;
      if(fill){pen.fillStyle=fill;pen.fill(shape);}
      pen.stroke(shape);
    };
    paint('M5 26Q20 23 34 26Q20 29 5 26','#dfd1ad','#dfd1ad');
    if(name==='chalk'){
      paint('M10 7Q12 10 9 18L9 23Q16 28 27 24Q31 20 27 7Z','#9dad87');
      paint('M8 6Q18 2 29 6L28 10Q18 12 9 10Z','#efc88a');
      paint('M10 6Q15 3 27 6Q21 9 10 6','#fff8e5');
      paint('M12 12L10 20M26 13Q27 17 26 21M18 10Q21 12 16 16M18 11L22 14');
      paint('M13 21Q19 23 25 20',null,'#f2d791');
    }else if(name==='boots'){
      paint('M6 7L17 6Q17 16 29 16Q35 17 34 22L29 25L6 24Z','#b7804e');
      paint('M6 7L17 6 17 9 6 10Z','#e8b776');
      paint('M5 20L25 21 30 18Q36 18 34 23L30 25L5 24Z','#606357');
      paint('M13 12L19 10M15 15L21 13M18 17L24 15',null,'#fff1bc');
      paint('M9 12L9 16 12 18M8 23L11 23M14 23L17 23M20 23L24 23');
    }else{
      paint('M8 6L28 3 31 24 10 27Z','#b77e58');
      paint('M11 5L26 3 29 21 13 23Z','#fff4cd');
      paint('M14 18L18 11 21 14 23 10 27 17Z','#a2b293');
      paint('M15 4L19 2 23 3 23 7 16 8Z','#e4af60');
      paint('M16 20L24 19M9 9L11 18M28 6L30 15');
    }
    return art;
  }
  function appendPacks() {
    $('dialogBody').append(node('h3', t('pack')));
    const list = node('div', undefined, 'pack-choices'), description = node('p', undefined, 'pack-description');
    for (const name of Object.keys(E.PACKS)) {
      const trial = E.newGame(1); trial.inventory = E.PACKS[name];
      const choice = node('button', undefined, 'pack-choice'); choice.dataset.pack = name;
      choice.setAttribute('aria-pressed', selectedPack === name ? 'true' : 'false');
      choice.append(node('strong', t(name)), node('small', E.weight(trial).toFixed(1) + ' kg'));
      choice.addEventListener('click', () => {
        selectedPack = name; list.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.pack === name ? 'true' : 'false'));
        description.textContent = t('packDetail', E.PACKS[name]);
      }); list.append(choice);
    }
    description.textContent = t('packDetail', E.PACKS[selectedPack]); $('dialogBody').append(list, description);
    const kits=node('div',undefined,'pack-choices kits'), detail=node('p',t(selectedKit+'Info'),'kit-description');
    for(const name of E.KITS){
      const choice=button(name,()=>{
        selectedKit=name;
        for(const child of kits.children)child.setAttribute('aria-pressed',child===choice);
        detail.textContent=t(name+'Info');
      });
      choice.className='kit-choice';choice.setAttribute('aria-pressed',name===selectedKit);
      choice.prepend(kitDrawing(name));
      kits.append(choice);
    }
    $('dialogBody').append(kits,detail);
  }
  function statsLine() { return t('stats', { moves: state.moves, falls: state.falls, notes: E.notes(state) }); }
  function continueLine() {
    const latest=book.open(state.line,state.seed);
    if(!latest.saved) return changeLine(state.line);
    ({state,saved,corrupt,frames}=latest);
    selectedPack=state.checkpoint.pack;selectedKit=state.kit;
    camera=E.hand(state).y;visualHand=null;previousPitch=state.pitch;
    resumePlay();
  }
  function resumePlay() {
    dialog.close(); dialogKind = ''; E.pause(state, false); started = true; lastFrame = performance.now();
    persist(true); render(true); phaseDialog();
    if (!dialog.open) {
      stage.focus({ preventScroll: true });
      scheduleFrame();
    }
  }
  function beginNew() {
    state = E.newGame(state.seed,state.line); saved = null; corrupt = false; camera = 0; visualHand = null;
    E.leaveCamp(state,selectedPack,selectedKit); resetTrace();resumePlay();notify('ready');
  }
  function resetTrace(){
    frames=[]; hint=[]; springTime=-10; descending=false; noticeUntil=0; jumpUntil=0;
    $('notice').classList.remove('show'); book.record(state,frames,'ready');
  }
  function changeLine(line,keepLoadout=false){
    if(started) persist();
    ({state,saved,corrupt,frames}=book.open(line,randomSeed()));
    if(!keepLoadout || saved) { selectedPack=state.checkpoint.pack;selectedKit=state.kit; }
    started=false;hint=[];springTime=-10;bySupplies=false;noticeUntil=0;jumpUntil=0;descending=false;camera=E.hand(state).y;visualHand=null;previousPitch=state.pitch;
    showDialog('intro');
  }
  function linePicker(active,fn){
    const list=node('div',undefined,'lines');
    for(const line of E.LINES){
      const item=button(line,()=>fn(line));
      item.dataset.line=line;
      item.setAttribute('aria-pressed',active===line);
      list.append(item);
    }
    return list;
  }
  function openAtlas(){
    atlasLine=state.line; parentDialog=dialogKind;
    showDialog('map');
  }
  function replayLink(s=state,data={frames},back=dialogKind){
    return button('replay',()=>{
      replay={s:{...s,seed:data.seed||s.seed,kit:data.kit||s.kit},frames:data.frames,index:0,back};
      showDialog('replay');
    });
  }
  function stamps(data){
    return data.medals.map(x=>x?'✦':'·').join('');
  }
  // A foldout profile of the actual route, read from left (start) to right.
  function profile(s,data){
    const panel=node('canvas',undefined,'profile');
    panel.width=320;panel.height=88;
    const pen=panel.getContext('2d'), map=E.map(s);
    const dot=h=>[13+h.y/map.height*294,44+(h.x-230)*.28];
    const points=data ? data.frames.map(f=>E.hand(s,f[0])) : map.hands.filter(h=>h.bridge||h.id.startsWith('h'));
    pen.lineJoin='round';pen.lineCap='round';pen.lineWidth=4;
    pen.beginPath();
    points.forEach((h,i)=>i?pen.lineTo(...dot(h)):pen.moveTo(...dot(h)));
    pen.strokeStyle=data?'#638060':'#b6ab8f';pen.stroke();
    pen.lineTo(307,84);pen.lineTo(13,84);pen.closePath();
    pen.fillStyle=['#93a16c42','#c48d5944','#7f949347','#7795ab40'][map.stage];pen.fill();
    for(const h of points.filter(h=>h.kind==='ledge'||h.reward==='note')){
      pen.beginPath();pen.arc(...dot(h),h.bridge?8:6,0,7);pen.fillStyle=h.reward==='note'?'#b16840':'#ffefcb';pen.fill();
      pen.strokeStyle=data?'#577052':'#a49375';pen.stroke();
    }
    return panel;
  }
  function atlas(body){
    const ref=atlasLine===state.line?state:book.open(atlasLine,1).state;
    body.append(linePicker(atlasLine,line=>{atlasLine=line;showDialog('map');}),
      node('p',t('separate')),node('p',t('stamps'),'stamp-key'));
    let earned=0;
    const grid=node('div',undefined,'pages');
    for(let pitch=0;pitch<E.length(ref);pitch++){
      const s={...ref,pitch}, data=book.page(s);
      if(data)earned+=data.medals.filter(Boolean).length;
      if(!(pitch%5))grid.append(node('strong',t('region'+E.region(s))));
      const cell=data?replayLink(s,data,'map'):node('button');
      cell.disabled=!data;
      cell.dataset.pitch=pitch;
      cell.replaceChildren(node('strong',pitch+1),profile({...s,seed:data?.seed||s.seed},data),node('small',data?stamps(data):'—'));
      cell.setAttribute('aria-label',(pitch+1)+' · '+(data?t('replay')+' '+stamps(data):'—'));
      if(pitch===s.checkpoint.pitch && s.line!=='daily')cell.classList.add('camp-dot');
      if(pitch===ref.pitch)cell.classList.add('here');
      grid.append(cell);
    }
    body.append(node('strong','✦  '+earned+' / '+(4*E.length(ref)),'earned'),grid,node('p',t('notesCount',{n:E.notes(ref),max:E.length(ref)})),node('p',t('notesInfo')));
    if(!book.durable)body.append(node('p',t('saveOff'),'error-note'));
  }
  // Render saved hand and foot choices against their own seed, without ticking
  // the live expedition, simulating RNG or writing a move to its journal.
  function drawReplay(board,r,a){
    const live={ctx,width,height,camera,scale,state,visualHand};
    try{
      ctx=board.getContext('2d');width=320;height=234;scale=1;
      ctx.setTransform(2,0,0,2,0,0);
      const recorded=r.frames.slice(0,r.index+1);
      state={...r.s,hold:a[0],foot:a[1],pending:a[2],anchor:a[9]?{hold:a[9]}:null,
        collected:recorded.map(v=>r.s.pitch+':'+v[0])};
      const h=E.hand(state);camera=h.y+20;visualHand=h;
      ctx.lineCap='round';ctx.lineJoin='round';background();drawHolds();
      const linePoints=recorded.map(v=>screen(E.hand(state,v[0])));
      line(linePoints.map(p=>[p.x,p.y]),'#ab562a',2.5);
      for(const p of linePoints)circle(p.x,p.y,3,'#fff2b8','#885132');
      visualHand={x:h.x,y:h.y};climber();weatherDraw(a[4]);
    }finally{({ctx,width,height,camera,scale,state,visualHand}=live);}
  }
  let replayTimer;
  function renderReplay(body){
    const r=replay, board=node('canvas',undefined,'replay-board'), info=node('p',undefined,'frame-info');
    board.width=640;board.height=468;
    const controls=node('div',undefined,'transport'),slider=node('input');
    slider.type='range';slider.min=0;slider.max=r.frames.length-1;slider.setAttribute('aria-label',t('scrub'));
    const play=button('play',()=>{
      if(replayTimer)return stop();
      if(r.index===r.frames.length-1)r.index=0;
      update();play.textContent=t('pause');
      replayTimer=setInterval(()=>{
        if(document.hidden)return stop();
        r.index++;update();
        if(r.index===r.frames.length-1)stop();
      },490);
    });
    function stop(){clearInterval(replayTimer);replayTimer=null;play.textContent=t('play');}
    function update(){
      const a=r.frames[r.index];slider.value=r.index;
      info.replaceChildren(node('span',(r.index+1)+' / '+r.frames.length+' · '+t(a[5])+' · '+t('stamina')+' '+a[3]+' · '+t('weather_'+a[4])),
        node('small',t('packDetail',{food:a[6],tea:a[7],pitons:a[8]})));
      drawReplay(board,r,a);
    }
    slider.oninput=()=>{stop();r.index=+slider.value;update();};
    controls.append(play,slider);
    body.append(node('strong',t(r.s.line)+' · '+(r.s.pitch+1)+' · '+t(r.s.kit)),board,info,controls);
    update();
  }
  function hints(body){
    const routes=node('div',undefined,'lines');
    for(const [key,mode] of [['fewMoves',false],['viaCache',true]]){
      const choice=button(key,()=>{bySupplies=mode;showDialog('hint');});
      choice.setAttribute('aria-pressed',mode===bySupplies);
      routes.append(choice);
    }
    const goals=node('div',undefined,'goals result-goals');
    taskList(goals,false);
    body.append(routes);
    const path=E.guide(state,bySupplies);
    let cost=0;
    for(const move of path){
      cost+=move.cost;
      if(E.hand(state,move.hold).kind==='ledge' && !state.rested.includes(move.hold))break;
    }
    const weak=cost+5>=state.stamina;
    const point=path.length?E.hand(state,path[0].hold):null;
    const tip=weak?(E.recovery(state)?'restNow':'low'):state.pending?coach():point?.bridge?'traverseTip':
      point && E.isLeap(state,point.id)?'jumpNow':
      E.isSafe(state)&&state.stamina<65?'restHint':E.terrain(state)+'Info';
    body.append(node('p',t(tip),'dialog-stats'),node('p',t(state.kit+'Info')));
    if(path.length){
      const supplies=path.filter(step=>E.hand(state,step.hold).reward && !state.collected.includes(state.pitch+':'+step.hold));
      body.append(node('p',t('forecastRoute',{moves:path.length,n:supplies.length}),'route-forecast'),
        node('p',t('budget',{n:cost})));
      const choices=node('div',undefined,'quick');
      choices.append(button('mark',()=>{hint=path.slice(0,1);resumePlay();}),
        button('trace',()=>{hint=path;resumePlay();}));
      body.append(choices);
    }else body.append(node('p',t(state.pending?'cancel':'pitonHint')));
    body.append(goals);
  }
  function bootReview(body,footer) {
    const before={...state,paused:false}, boot=E.otherBoot(before);
    if(!boot) return closeExtra();
    const after={...before};
    const available=state.stamina>boot.cost;
    // Project the reach at the actual weather boundary used by the action.
    if(available)E.pivot(after,boot.id);
    setText('dialogTitle',t('swapBoot')+' · −'+boot.cost);
    body.append(node('p', t('bootTip')));
    const group=node('div',undefined,'boot-review');
    for(const s of available?[before,after]:[before]){
      const panel=node('section');
      const row=E.hand(s).row;
      panel.append(node('strong',(s.foot.endsWith('L')?'◀':'▶')+' '+t('stamina')+' '+Math.ceil(s.stamina)));
      const holds=E.targets(s).filter(p=>p.row>=row).sort((a,b)=>b.y-a.y || a.x-b.x);
      for(const p of holds){
        const dx=p.x-E.hand(s).x;
        const arrow=p.leap?'↑2':p.row===row?(dx<0?'←':'→'):Math.abs(dx)<24?'↑':dx<0?'↖':'↗';
        const fresh=p.reward&&!s.collected.includes(s.pitch+':'+p.id);
        const kind=fresh?(p.reward==='note'?'journal':p.reward==='pitons'?'piton':p.reward):p.kind;
        panel.append(node('div',arrow+' '+t(kind)+' −'+p.cost,p.leap?'boot-leap':''));
      }
      if(!holds.length)panel.append(node('div','—'));
      group.append(panel);
    }
    body.append(group);
    if(!available)body.append(node('p',t('low'),'error-note'));
    const confirm=button('swapBoot',()=>{resumePlay();act('pivot',boot.id);},true);
    confirm.disabled=!available;
    footer.append(confirm,button('close',closeExtra));
  }
  function quickLinks(body){
    const links=node('div',undefined,'quick');
    links.append(button('atlas',openAtlas));
    if(frames.length>1)links.append(replayLink());
    if(state.start && ['pause','fallen','pitchEnd','won'].includes(dialogKind)) {
      const retry=button('retryPitch',()=>{
        if(!E.retry(state))return;
        camera=0; visualHand=null; resetTrace();resumePlay();
      });
      if(dialogKind==='fallen'){
        const footer=$('dialogFooter');
        footer.querySelector('.primary').classList.remove('primary');
        retry.classList.add('primary');
        footer.prepend(retry);
        links.prepend(footer.querySelector('[data-action=restart]'));
      }else links.prepend(retry);
    }
    if(started)links.append(button('lines',()=>changeLine(state.line)));
    body.append(links);
  }
  function showDialog(kind) {
    clearInterval(replayTimer);replayTimer=null;
    if (state.phase === 'climbing') E.pause(state, true);
    dialogKind = kind; $('dialogBody').replaceChildren(); $('dialogFooter').replaceChildren();
    $('dialogClose').hidden = !['pause','help','map','restart','hint','replay','boot'].includes(kind);
    dialog.dataset.kind=kind;
    $('dialog').querySelector('.dialog-kicker').textContent=kind==='intro'?t('journey')+' · '+t('lines'):t(state.line)+' · '+(state.pitch+1)+'/'+E.length(state);
    const body = $('dialogBody'), footer = $('dialogFooter');
    if (kind === 'intro') {
      setText('dialogTitle', t('title'));
      const banner=node('div',undefined,'intro-banner');
      const image=node('img',undefined,'dialog-cover');image.src='./cover-art-v2.webp';image.alt='';
      const lesson=node('div',undefined,'lesson');
      lesson.append(node('strong',t('flagGoal')),node('p',t('fernInfo')),node('p',t('leapTip')));
      banner.append(image,lesson);body.append(banner,linePicker(state.line,changeLine));
      if (state.line==='daily')body.append(node('strong',state.seed+' · '+t('dailyInfo')));
      if (state.line!=='fern')body.append(node('p',t(E.terrain(state)+'Info'),'line-info'));
      if (corrupt) body.append(node('p', t('saveBad'), 'error-note'));
      if (!book.durable) body.append(node('p', t('saveOff'), 'error-note'));
      if (!saved) appendPacks();
      else body.append(node('p',t('region'+E.region(state))+' · '+(state.pitch+1)+'/'+E.length(state)+' · '+statsLine(),'dialog-stats'));
      const links=node('div',undefined,'quick');links.append(button('atlas',openAtlas),button('help',()=>showDialog('help')));body.append(links);
      footer.append(button(saved ? 'saved' : 'start', saved ? continueLine : beginNew, true));
      if (saved) footer.append(button('restart', () => { returnDialog = 'intro'; showDialog('restart'); }));
    } else if (kind === 'help') {
      setText('dialogTitle', t('help')); appendTutorial();
      for(const key of ['bootTip','switchInfo','glacierInfo','chalkInfo','bootsInfo','folioInfo','stamps'])body.append(node('p',t(key)));
      footer.append(button('close', closeExtra, true));
    } else if(kind==='boot'){
      bootReview(body,footer);
    } else if(kind==='hint'){
      setText('dialogTitle',t('hint'));hints(body);footer.append(button('close',closeExtra,true));
    } else if(kind==='replay'){
      setText('dialogTitle',t('replay'));renderReplay(body);footer.append(button('close',closeExtra,true));
    } else if (kind === 'map') {
      setText('dialogTitle', t('atlas'));atlas(body);
      footer.append(button('close', closeExtra, true));
      footer.append(button('lines',()=>changeLine(atlasLine)));
    } else if (kind === 'pause') {
      setText('dialogTitle', t('pause'));
      const goals=node('div',undefined,'goals result-goals');
      taskList(goals,false);body.append(goals);body.append(node('p', statsLine(), 'dialog-stats'), node('p', saveNotice()));quickLinks(body);
      footer.append(button('resume', resumePlay, true), button('restart', () => { returnDialog = 'pause'; showDialog('restart'); }));
    } else if (kind === 'restart') {
      setText('dialogTitle', t('restartTitle')); body.append(node('p', t('restartInfo'))); appendPacks();
      footer.append(button('restart', beginNew, true), button('close', () => showDialog(returnDialog || 'pause')));
    } else if (kind === 'camp') {
      setText('dialogTitle', t('camp') + ' · ' + t('region' + E.region(state))); appendCover(); body.append(node('p', t('campInfo'))); appendPacks();
      footer.append(button('start', () => { E.leaveCamp(state, selectedPack,selectedKit); resetTrace(); resumePlay(); notify('ready'); }, true));
    } else if (kind === 'pitchEnd') {
      setText('dialogTitle', t('pitchDone')); body.append(node('p', t('region' + E.region(state)) + ' · ' + t('route', { n: state.pitch % 5 + 1 })), node('p', t('nextInfo')));
      body.append(node('p',statsLine(),'stamp-key'));
      footer.append(button('next', () => { E.nextPitch(state); resetTrace(); camera = 0; visualHand = null; resumePlay(); }, true));
    } else if (kind === 'won') {
      setText('dialogTitle', t('wonTitle')); appendCover(); body.append(node('p', t(state.line==='daily'?'summit':'wonBody')), node('p', statsLine(), 'dialog-stats'));
      footer.append(button('restart', () => { returnDialog = 'won'; showDialog('restart'); }, true));
    } else if (kind === 'fallen') {
      setText('dialogTitle', t('lostTitle'));
      if(state.last!=='loaded') body.append(node('p',t(state.last)));
      body.append(node('p', t('lostBody')), node('p', statsLine(), 'dialog-stats'));
      footer.append(button('rescue', () => { E.rescue(state);resetTrace(); camera = 0; visualHand = null; persist(); showDialog('camp'); render(true); }, true),
        button('restart', () => { returnDialog = 'fallen'; showDialog('restart'); }));
    }
    if(['pitchEnd','won'].includes(kind)) {
      const sheet=node('div',undefined,'goals result-goals');
      taskList(sheet,true);
      const page=node('div',undefined,'pitch-record');
      page.append(node('strong',t('pitchStats',{moves:stepCount(),rests:state.rested.length})),
        profile(state,{frames}),sheet);
      body.prepend(page);
    }
    if(['pitchEnd','won','fallen','camp'].includes(kind))quickLinks(body);
    addBackLink();
    if (!dialog.open) dialog.showModal();
    render(true); scheduleFrame(); $('dialogBody').scrollTop = 0;
    const primary = footer.querySelector('.primary'); if (primary) primary.focus({ preventScroll: true });
  }
  function phaseDialog() { if (started && ['camp','pitchEnd','won','fallen'].includes(state.phase) && dialogKind !== state.phase) showDialog(state.phase); }
  function closeExtra() {
    if(dialogKind==='replay')return showDialog(replay.back);
    if(dialogKind==='map'&&parentDialog)return showDialog(parentDialog);
    if (dialogKind === 'restart') return showDialog(returnDialog || 'pause');
    if (!started) return showDialog('intro');
    resumePlay();
  }
  // The only renderer inputs are the actual engine state and the seeded pitch.
  function path(points, fill, stroke = '#758167', line = 1) {
    if (!points.length) return;
    ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
    if (fill) { ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = line; ctx.stroke(); }
  }
  function line(points, color = '#66735d', lineWidth = 1) { path(points, null, color, lineWidth); }
  function circle(x, y, r, fill, stroke, lineWidth = 1) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
  }
  function background() {
    const r = E.region(state), [sky, light, dark] = [
      ['#e6efe7','#fae0b9','#d9a674'],
      ['#f3e5d0','#f8cea3','#c1835c'],
      ['#e3eceb','#e2dbbf','#97aaa1'],
      ['#e8edf0','#e3e4db','#99adba']
    ][r];
    ctx.fillStyle = sky; ctx.fillRect(0, 0, width, height);
    const origin = screen({x:0,y:0});
    ctx.save(); ctx.translate(origin.x,origin.y); ctx.scale(scale,scale);
    const wall = new Path2D(), right = [], seams = [];
    const top = Math.floor(-origin.y / scale / 93)-1;
    const bottom = Math.ceil((height-origin.y) / scale / 93)+1;
    for (let n=top;n<=bottom;n++) {
      const y=n*93, a=state.pitch+n*1.84;
      const x=91+Math.sin(a)*15, b=376+Math.cos(a)*14;
      if(n===top) wall.moveTo(x,y);
      wall.lineTo(x,y); wall.lineTo(x-6,y+11); wall.lineTo(x+5,y+16);
      wall.lineTo(x+9,y+41); wall.lineTo(x-2,y+67);
      right.push([b,y+9],[b+3,y+22],[b-5,y+26],[b+5,y+64],[b-1,y+76]);
      seams.push({x,y,b,a});
    }
    for(const [x,y] of right.reverse()) wall.lineTo(x,y);
    wall.closePath();
    const stone=ctx.createLinearGradient(84,0,384,0);
    stone.addColorStop(0,dark); stone.addColorStop(.15,light);
    stone.addColorStop(.66,light); stone.addColorStop(1,dark);
    ctx.fillStyle=stone; ctx.fill(wall); ctx.strokeStyle='#876647bc'; ctx.lineWidth=1.4; ctx.stroke(wall);
    ctx.clip(wall);
    if (stones.sandstone?.naturalWidth) {
      ctx.save();
      ctx.globalAlpha = r < 2 ? .48 : .17;
      // Mirror successive sections to keep the texture continuous while panning.
      for (let n = Math.floor(top / 4); n <= Math.floor(bottom / 4); n++) {
        ctx.save();
        ctx.translate(0, (n + Math.abs(n % 2)) * 372);
        if (n % 2) ctx.scale(1, -1);
        ctx.drawImage(stones.sandstone, 48, 0, 372, 372);
        ctx.restore();
      }
      ctx.restore();
    }
    for(const {x,y,b,a} of seams) {
      const mid=155+Math.sin(a*2)*39, v=y+13+Math.cos(a)*17;
      path([[x-5,y+6],[mid,v],[mid+35,v+17],[mid-12,v+45],[x,y+79]],'#fff9e43b',null);
      path([[b-5,y-9],[b-65,v],[b-107,v+56],[b-71,v+40],[b-57,v+68],[b+10,y+37]],'#73513919',null);
      line([[x,y+10],[mid,v],[mid+20,v+12],[mid+53,v+7]],'#88623e72',1);
      line([[x,y+9],[mid,v-2],[mid+20,v+10]],'#fff6dbac',1.5);
      line([[mid+1,v],[mid-15,v+14],[mid-10,v+23],[mid-17,v+30]],'#7d604450',.9);
      line([[b+2,y+25],[b-31,y+43],[b-48,y+39],[b-66,y+74]],'#83593975',1);
      for(let k=0;k<6;k++) {
        line([[b-19-k*5,y+37+2*k],[b-27-k*5,y+64+Math.cos(k)*9]],'#76593436',.9);
        line([[x+11+k*4,y+34],[x+6+k*4,y+45-k]],'#7353362b',.8);
      }
      if(r===3) path([[x,y+7],[mid,v-5],[mid+8,v+5],[mid-10,v+3],[x,y+11]],'#fffef1','#c4cabe',.7);
    }
    ctx.restore();
    const ground=screen({x:110,y:-88});
    if(ground.y>-100&&ground.y<height+160){
      const y=ground.y, x=ground.x;
      path([[0,y+40],[x-42,y+1],[x,y+2],[x+50,y-7],[x+149,y+3],[x+179,y],[x+266,y+11],[width,y+46],[width,height+5],[0,height+5]],r===3?'#e0e4d7':'#cbd3a7','#87926b',1);
      if (stones.grass?.naturalWidth) {
        ctx.save();
        ctx.clip();
        const h = Math.max(height - y + 12, width / 6, 100);
        const w = Math.max(width, h * 4);
        ctx.globalAlpha = r === 3 ? .18 : .73;
        ctx.drawImage(stones.grass, (width - w) / 2, y - 10, w, h);
        ctx.restore();
      }
      for(let k=-16;k<28;k++) {
        const u=x+k*29, v=y+Math.max(0,Math.abs(k-4)-4)*3.7+12+6*Math.sin(k*2);
        line([[u,v-6],[u+4,v],[u+5,v-9],[u+6,v-2],[u+11,v-6]],'#798756ae',1.1);
        line([[u+8,v+9],[u+27,v+8]],'#f8f2c6',1);
      }
      ctx.save(); ctx.translate(x-35,y); ctx.scale(scale,scale);
      if(stones['canvas-tent']?.naturalWidth) ctx.drawImage(stones['canvas-tent'],-39,-55,77,65);
      ctx.restore();
    }
  }
  function supplyIcon(h,p){
    if(!h.reward||(!dialog.open && !state.pending && $('holds').querySelector('[data-target="'+h.id+'"]'))||state.collected.includes(state.pitch+':'+h.id))return;
    const sign=h.x>230?1:-1,x=p.x+sign*27,y=p.y-16;
    ctx.save();ctx.translate(x,y);ctx.scale(.85,.85);
    if(h.reward==='food'){path([[-7,-9],[5,-9],[8,9],[-8,9]],'#e0c799','#83785d',1.2);line([[-6,-5],[6,-4]],'#9c855d');line([[0,-5],[0,7]],'#9c855d');}
    else if(h.reward==='tea'){path([[-5,-10],[5,-10],[6,10],[-6,10]],'#a8bfb6','#6c8478',1.2);path([[-3,-14],[3,-14],[3,-10],[-3,-10]],'#7a9686','#6c8478',1);line([[-5,-4],[5,-4]],'#769389');}
    else if(h.reward==='pitons'){line([[-6,11],[2,-7],[8,-3]],'#64756b',3);line([[-2,-8],[7,-4]],'#aab8ac',2);}
    else{path([[-8,-10],[8,-9],[7,12],[-8,10]],'#f7efce','#a18f64',1);line([[-5,4],[0,-3],[5,5]],'#8c9d79');line([[-4,-7],[4,-6]],'#ab9b70');}
    ctx.restore();
  }
  function drawHolds(){
    const m=getMap();ctx.setLineDash([2,7]);
    const core=m.hands.filter(h=>h.id[0]==='h'||h.bridge).map(h=>{const p=screen(h);return[p.x,p.y];});line(core,'#97744b9a',1.6);
    for(const h of m.hands.filter(h=>h.id[0]==='b'&&h.reward)){
      const a=screen(m.hands.find(x=>x.id==='h'+h.row)),b=screen(h),c=screen(m.hands.find(x=>x.id==='h'+(h.row+1)));
      line([[a.x,a.y],[b.x,b.y],[c.x,c.y]],'#a2967899',1);
    }ctx.setLineDash([]);
    const current=screen(E.hand(state));
    if(started&&!dialog.open&&!state.pending){ctx.setLineDash([3,8]);circle(current.x,current.y,E.reach(state)*scale,null,'#62795325',1);ctx.setLineDash([]);}
    for(const f of m.feet){const p=screen(f);if(p.y<-15||p.y>height+15)continue;
      ctx.globalAlpha=state.pending?.82:.42;
      path([[p.x-6,p.y+3],[p.x+1,p.y-3],[p.x+7,p.y+2]],f.kind==='edge'?'#b39e7c':'#8e9f7e','#697a5d',.8);
      ctx.globalAlpha=1;
    }
    for(const h of m.hands){const p=screen(h);if(p.y<-30||p.y>height+40)continue;
      const rock = stones[h.kind==='ledge' ? 'ledge' : h.kind==='loose' ? 'grip' : 'crag'];
      if (rock?.naturalWidth) {
        const w = h.kind==='ledge' ? 55 : h.kind==='crimp' ? 18 : 25;
        const height = h.kind==='ledge' ? 25 : w*.82;
        ctx.drawImage(rock,p.x-w/2,p.y-height*.43,w,height);
        if (h.sheltered) line([[p.x-20,p.y-4],[p.x-18,p.y-14],[p.x-11,p.y-6]],'#547336',2);
      } else if(h.kind==='ledge'){
        path([[p.x-23,p.y+2],[p.x-14,p.y-5],[p.x+22,p.y-4],[p.x+29,p.y+3],[p.x+17,p.y+8],[p.x-24,p.y+7]],'#9caa85','#62755a',1.2);
        line([[p.x-18,p.y-3],[p.x+19,p.y-3]],'#edf0d9',1.5);
        if(h.sheltered){line([[p.x-19,p.y-5],[p.x-18,p.y-13],[p.x-14,p.y-8],[p.x-11,p.y-16]],'#798c68',1);}
      }else{
        const small=h.kind==='crimp',r=small?6:9;
        path([[p.x-r,p.y+3],[p.x-r+2,p.y-3],[p.x+2,p.y-6],[p.x+r,p.y-2],[p.x+r+2,p.y+4],[p.x-2,p.y+7]],h.kind==='loose'?'#c4a286':'#b9c2a3',h.kind==='loose'?'#966e52':'#69795e',1.2);
        line([[p.x-3,p.y-2],[p.x+4,p.y-3]],'#f1f0d5',1.7);
        if(h.kind==='loose')line([[p.x-2,p.y-4],[p.x+2,p.y+1],[p.x,p.y+5]],'#9c6c54',1);
      }
      if(h.bridge){
        line([[p.x-30,p.y+8],[p.x+31,p.y+8]],'#5c7457',4);
        for(let k=-27;k<31;k+=8)line([[p.x+k,p.y+9],[p.x+k+2,p.y+6]],'#fff4ce',2);
      }
      if(h.id===state.hold||h.id===state.pending)circle(p.x,p.y,15*scale,null,h.id===state.pending?'#bc8853':'#6d8760',1.5);
      supplyIcon(h,p);
    }
    if(!dialog.open && state.pending && E.hand(state,state.pending)?.landing &&
        $('holds').querySelector('.spring')) {
      const from=E.hand(state,state.pending),goal=E.hand(state,from.landing);
      const a=screen(from), b=screen(goal);
      if(b.y>20) {
        ctx.setLineDash([4,5]);
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo(a.x+(from.launch==='R'?44:-44),b.y+20,b.x,b.y);
        ctx.strokeStyle='#995520';ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([]);
        circle(b.x,b.y,14,'#fae1aa','#aa5c26',1.6);
        line([[b.x-5,b.y],[b.x,b.y-6],[b.x+5,b.y]],'#88421c',2);
        line([[b.x,b.y-6],[b.x,b.y+7]],'#88421c',2);
      }
    }
    if(!dialog.open && lastLeap && !reducedMotion && jumpUntil>performance.now()){
      const [a,b]=lastLeap.map(screen);
      ctx.save(); ctx.globalAlpha=Math.min(1,(jumpUntil-performance.now())/600);
      ctx.setLineDash([5,6]);line([[a.x,a.y],[b.x,b.y]],'#bc601d',3);ctx.setLineDash([]);
      circle(b.x,b.y,16+30*(1-ctx.globalAlpha),null,'#fff6c5',3);ctx.restore();
    }
    if(!dialog.open&&hint.length){
      const points=[E.hand(state),...hint.map(step=>E.hand(state,step.hold))].map(h=>screen(h));
      ctx.setLineDash([6,5]);line(points.map(p=>[p.x,p.y]),'#32635d',2.6);ctx.setLineDash([]);
      points.slice(1).forEach(p=>circle(p.x,p.y,5,'#f4efce','#2b6661',2));
    }
    if(!dialog.open&&state.pending)for(const button of $('holds').children){
      const f=E.foot(state,button.dataset.target);if(!f)continue;
      const a=screen(f), b={x:parseFloat(button.style.left),y:parseFloat(button.style.top)};
      line([[a.x,a.y],[b.x,b.y]],'#435c3f',1.6);
      circle(a.x,a.y,4,'#ffefc3','#43623e',1.5);
    }
    const top=screen({x:m.hands.find(h=>h.id==='h'+E.ROWS).x+25,y:m.height});
    if(top.y>-30&&top.y<height && stones.flag?.naturalWidth) ctx.drawImage(stones.flag,top.x-4,top.y-46,39,49);
    else if(top.y>-30&&top.y<height){line([[top.x,top.y],[top.x,top.y-43]],'#73836a',1.5);path([[top.x,top.y-43],[top.x+25,top.y-36],[top.x,top.y-29]],E.region(state)===3?'#b88865':'#c3aa79','#8c815e',1);}
  }
  const shapes = new Map();
  function climber(){
    const h=E.hand(state),f=E.foot(state),target=E.hand(state,state.pending||state.hold);
    if(!visualHand)visualHand={x:h.x,y:h.y};
    const launched=!!state.pending && E.isLeap(state,state.pending);
    // A push-off releases the old contacts. Tuck the trailing leg and draw
    // both hands to the new hold instead of stretching across the gap.
    const elapsed=state.elapsed-springTime;
    const t=reducedMotion||dialog.open ? 1 : Math.max(0,Math.min(1,elapsed/.32));
    const lift=launched ? 1-(1-t)**2 : 0;
    const at={x:h.x+(target.x-h.x)*lift,y:h.y+(target.y-h.y)*lift};
    const blend=launched||reducedMotion||dialog.open?1:.32;
    visualHand.x+=(at.x-visualHand.x)*blend;
    visualHand.y+=(at.y-visualHand.y)*blend;
    const sway=reducedMotion||dialog.open?0:Math.sin(state.elapsed*2.8)*1.2;
    const toward=launched ? 0 : .56;
    const hip=screen({x:visualHand.x+(target.x-h.x)*toward+4,
      y:visualHand.y-55+(target.y-h.y)*toward+sway-(launched?Math.sin(Math.PI*t)*5:0)});
    const liftOff=state.pending && !launched && target.y>h.y+40;
    const left=screen({x:visualHand.x-6,y:visualHand.y});
    const right=screen(launched?{x:at.x+9,y:at.y+4+Math.sin(Math.PI*t)*10}:
      state.pending?target:{x:visualHand.x+14,y:visualHand.y+2});
    const feet=screen(launched?{x:at.x+(f.x-h.x)*(1-lift)-13*lift,y:at.y-74-9*lift}:
      {x:f.x+visualHand.x-h.x,y:f.y+visualHand.y-h.y});
    if(liftOff) {
      feet.x=hip.x+Math.max(-scale*20,Math.min(scale*20,feet.x-hip.x));
      feet.y=hip.y+scale*35;
    }
    if(launched && t<1){
      ctx.save();ctx.globalAlpha=Math.sin(Math.PI*t)*.8;
      for(const dx of [-13,12]){
        line([[feet.x+dx,feet.y+6],[feet.x+dx-3,feet.y+24]],'#fff2bd',2);
      }
      ctx.restore();
    }
    if(state.anchor){const anchor=screen(E.hand(state,state.anchor.hold));
      ctx.beginPath();ctx.moveTo(anchor.x-10,anchor.y+3);ctx.quadraticCurveTo(Math.min(anchor.x,hip.x)-32,Math.max(anchor.y,hip.y)+38,hip.x,hip.y);
      ctx.strokeStyle=E.protectedByRope(state)?'#ac8057':'#aa7b6d';ctx.lineWidth=2.5;ctx.setLineDash(E.protectedByRope(state)?[]:[4,4]);ctx.stroke();ctx.setLineDash([]);
      line([[anchor.x-16,anchor.y-2],[anchor.x-7,anchor.y+2],[anchor.x-14,anchor.y+12]],'#596d65',3);circle(anchor.x-12,anchor.y+8,4,null,'#73857a',1.4);
    }
    // Pose around the actual planted boot and the two grip points. The free
    // knee folds in while the other arm reaches for the pending hold.
    const ink='#654b37', orange='#e77d42';
    const facing=state.pending ? (target.x<h.x?-1:1) : (f.x>h.x?-1:1);
    const s=scale;
    const joint=(x,y)=>({x:hip.x+x*s*facing,y:hip.y+y*s});
    function cloth(a,b,bend,color,w) {
      const elbow=[(a.x+b.x)/2+bend*s*facing,(a.y+b.y)/2-3*s];
      const points=[[a.x,a.y],elbow,[b.x,b.y]];
      line(points,ink,(w+2)*s); line(points,color,w*s);
      line(points.map(([x,y])=>[x-1.5*s,y-1.8*s]),'#fff3cf60',1.3*s);
    }
    function detail(p,draw) {
      ctx.save(); ctx.translate(p.x,p.y);ctx.scale(facing*s,s);
      draw((d,fill,edge=ink,w=1.05)=>{
        if (!shapes.has(d)) shapes.set(d,new Path2D(d));
        const shape=shapes.get(d);
        if(fill){ctx.fillStyle=fill;ctx.fill(shape);}
        if(edge){ctx.lineWidth=w;ctx.strokeStyle=edge;ctx.stroke(shape);}
      });
      ctx.restore();
    }
    const boot=p=>detail(p,paint=>{
      paint('M-6 -6L3 -6 5 -3Q13 -3 11 3Q5 5 -6 4Z','#865d3e');
      paint('M-6 2L11 1 11 4 -6 5Z','#524b40');
      paint('M1 -4L4 -5M3 -2L6 -3',null,'#f8d69e');
    });
    const free=joint(launched?17:21,launched?8:12);
    cloth(joint(4,0),free,12,'#52677a',9); boot(free);
    cloth(joint(-5,-2),feet,launched||liftOff?9:2,'#6f8995',10); boot(feet);
    cloth(joint(-4,-25),left,-17,'#c3663b',9);
    cloth(joint(10,-24),right,liftOff?7:14,orange,9);
    detail(hip,paint=>{
      paint('M-13 0L-12 -20Q-12 -32 0 -33Q14 -33 15 -22L12 -11 13 -3 9 2Z',orange);
      paint('M-12 -11Q1 -7 13 -11L13 0Q1 5 -13 0Z','#c75f35',null);
      paint('M-13 -5Q-2 -1 13 -6L13 -2Q0 3 -13 -1Z','#5a624e');
      paint('M4 -4Q8 -9 9 -4L8 1Q3 4 4 -4Z',null,'#f4cc73',1.5);
      paint('M-10 -26Q-10 -35 -3 -36L10 -34 11 -29Q3 -25 -10 -26Z','#b85832');
      paint('M-1 -24Q6 -22 5 -12M9 -17L8 -8',null,'#965334');
    });
    detail(joint(5,-39),paint=>{
      paint('M-9 -3Q-11 6 -6 10L3 8 0 -6Z','#674631');
      paint('M-6 -4Q5 -12 9 -4L10 0 12 2 10 3Q9 11 2 10L-4 6Q-10 6 -9 2Q-9 0 -6 1Z','#ffdbad');
      paint('M-7 0L-6 6Q-1 13 7 9M4 -2L7 -3M6 6L9 5',null,'#844f32');
      if(!reducedMotion&&!dialog.open&&state.elapsed%4>3.87)line([[5,1],[7,1]],'#4f3c2e',1.4);
      else circle(6,state.pending?.1:1.2,1.2,'#4f3c2e',null);
      circle(4,4,1.6,'#f5a076',null);
      paint('M-12 1Q-13 -12 -2 -13Q8 -15 11 -6L14 -5 14 -3Q3 -4 -10 3Z','#f8bf44');
      paint('M-11 0Q-4 -4 13 -5M-2 -12Q3 -10 3 -6M-9 -3L-6 -5',null,'#ab7032');
      paint('M-8 -6Q-7 -9 -4 -10',null,'#fff2b9',1.8);
      paint('M-6 -6L-4 -7M-2 -8L0 -9M4 -9L6 -8',null,'#935e30',1.5);
      paint('M-6 0Q-3 6 -2 1L-1 4 1 0', '#704b2f');
    });
    detail(joint(-11,-19),paint=>{
      paint('M-10 -7Q-11 -14 -4 -15L5 -16Q11 -16 11 -9L10 10Q8 15 1 15L-7 14Q-12 13 -11 7Z','#89945b');
      paint('M-10 -5L-11 -10Q-9 -15 -2 -15L6 -15Q10 -15 11 -10L9 -6Q0 -1 -10 -5Z','#b2b670');
      paint('M-7 2Q-1 4 5 1L6 10Q0 12 -7 10Z','#a3a665');
      paint('M-2 -6L2 -6 2 0 -2 0Z','#dbaf6e');
      paint('M-6 5L3 5M-7 -11L4 -12',null,'#e3d692',1.25);
      paint('M-8 1L-9 9M8 -8L8 9',null,'#717749',1.35);
      paint('M0 7L2 4 4 7Z','#f9df91','#866435',.65);
    });
    for(const p of [left,right]) detail(p,paint=>{
      paint('M-4 3Q-7 -3 -3 -5Q0 -7 4 -4L5 1 3 5Z','#fff1d2');
      paint('M-2 -4L-1 -2M1 -5L2 -2M-3 3L4 2',null,'#997653',.85);
    });
  }
  function weatherDraw(w=E.weather(state).id){
    const time=reducedMotion?0:state.elapsed;
    if(w==='frost'){
      for(const h of getMap().hands.filter(h=>!h.sheltered)){
        const p=screen(h);
        line([[p.x-8,p.y-6],[p.x-2,p.y-10],[p.x+8,p.y-7]],'#f5feff',3);
        line([[p.x-5,p.y-6],[p.x-4,p.y-1]],'#dcfcff',2);
      }
    }
    if(w==='rain'||w==='snow'){
      ctx.globalAlpha=w==='snow'?.65:.28;
      for(let i=0;i<30;i++){const x=(i*73+time*(w==='snow'?7:19))%(width+30)-15,y=(i*43+time*(w==='snow'?15:91))%(height+40)-20;
        if(w==='snow')circle(x,y,1.8,'#fffef4',null);else line([[x,y],[x-4,y+13]],'#718c8b',.8);}
      ctx.globalAlpha=1;
    }
    if(w==='wind'||w==='breeze'||w==='gust'){
      ctx.globalAlpha=.35;
      for(let i=0;i<6;i++){
        const dir=w==='gust'?E.weather(state).direction:1;
        const phase=(i*157+time*(w==='gust'?94:23))%(width+80)-40;
        const x=dir===1?phase:width-phase,y=height*.25+i*47;
        line([[x,y],[x+dir*27,y-3],[x+dir*41,y]],'#667e71',1.5);
        if(w==='gust')line([[x+dir*8,y+4],[x+dir*36,y+3]],'#758875',1.3);
      }
      ctx.globalAlpha=1;
    }
  }
  // A pitch in miniature. A flag stays in sight even far below the summit.
  function altitude(){
    if (height<358 || width<300 || dialog.open) return;
    const x=width-21, base=height-90, span=base-99;
    const y=row=>base-span*row/E.ROWS;
    const now=y(Math.min(E.ROWS,Math.max(0,camera/E.SPACING)));
    const m=getMap();
    ctx.save();
    ctx.beginPath();ctx.roundRect(x-12,y(14)-25,24,span+38,11);
    ctx.fillStyle='#fffbecdd';ctx.fill();ctx.strokeStyle='#725d393d';ctx.lineWidth=1;ctx.stroke();
    line([[x,y(14)],[x,base]],'#bbae93',2);
    line([[x,now],[x,base]],'#578060',3);
    for(const h of m.hands){
      if(h.id[0]==='h' && h.kind==='ledge'){
        line([[x-4,y(h.row)],[x+4,y(h.row)]],state.rested.includes(h.id)?'#bca88c':'#617356',2);
      }
      if(!h.reward || state.collected.includes(state.pitch+':'+h.id))continue;
      const v=y(h.row);
      if(h.reward==='note')path([[x,v-5],[x+5,v],[x,v+5],[x-5,v]],'#f2b84f','#845229');
      else circle(x,v,3,'#fff9d9','#87704c',1.4);
    }
    line([[x,y(14)],[x,y(14)-17]],'#715439',1.5);
    path([[x,y(14)-17],[x+9,y(14)-13],[x,y(14)-9]],'#dd683e','#974622');
    circle(x,now,6,'#ea8848','#724229',1.5);circle(x,now,2,'#fff6d9',null);
    ctx.restore();
  }
  function draw(){
    if(!width||!height)return;
    ctx.lineCap='round';ctx.lineJoin='round';background();drawHolds();climber();weatherDraw();altitude();
  }
  // A modal freezes the route. Paint its backdrop once, then wait for a change.
  function scheduleFrame() {
    if (framePending || document.hidden) return;
    framePending = true;
    requestAnimationFrame(frame);
  }
  function frame(now){
    framePending = false;
    if (document.hidden) return;
    if (dialog.open) { draw(); return; }
    const dt=lastFrame?Math.max(0,Math.min((now-lastFrame)/1000,.1)):0;lastFrame=now;
    if(started){
      const beforeFalls=state.falls, w=E.weather(state);
      E.tick(state,dt);
      if(hint.length && w.remaining<=dt)hint=E.guide(state,bySupplies).slice(0,hint.length>1?Infinity:1);
      if(state.falls!==beforeFalls){hint=[];book.record(state,frames,state.last);persist();if(state.last==='caught')notify('caught');phaseDialog();}
    }
    const target=E.hand(state).y;
    if(previousPitch!==state.pitch){camera=0;previousPitch=state.pitch;visualHand=null;}
    camera+=(target-camera)*(reducedMotion?1:.17);if(Math.abs(target-camera)<.05)camera=target;
    if(now-lastUI>140){render();lastUI=now;}
    else syncTargets();
    draw();
    if(now>noticeUntil)$('notice').classList.remove('show');
    if(started&&now-lastSave>2500){persist();lastSave=now;}
    if (!dialog.open) scheduleFrame();
  }
  $('swapBoot').addEventListener('click',()=>{if(E.otherBoot(state))showDialog('boot');});
  $('descent').addEventListener('click',()=>{
    descending=!descending;hint=[];noticeUntil=0;render(true);
  });
  $('restButton').addEventListener('click',()=>act('rest'));
  $('pitonButton').addEventListener('click',()=>act('piton'));
  $('foodButton').addEventListener('click',()=>act('food'));
  $('teaButton').addEventListener('click',()=>act('tea'));
  $('cancelButton').addEventListener('click',()=>act('cancel'));
  $('pauseButton').addEventListener('click',()=>{if(started)showDialog('pause');});
  $('helpButton').addEventListener('click',()=>showDialog('help'));
  $('mapButton').addEventListener('click',openAtlas);
  $('openBook').addEventListener('click',openAtlas);
  $('hintButton').addEventListener('click',()=>showDialog('hint'));
  $('dialogClose').addEventListener('click',closeExtra);
  dialog.addEventListener('cancel',event=>{event.preventDefault();if(!$('dialogClose').hidden)closeExtra();});
  window.addEventListener('keydown',event=>{
    if(event.repeat||event.ctrlKey||event.metaKey||event.altKey)return;
    if(dialog.open)return;
    const key=event.key.toLowerCase();
    if(key==='escape'){event.preventDefault();showDialog('pause');return;}
    if(key==='f'){event.preventDefault();$('swapBoot').click();return;}
    const actions={r:'rest',p:'piton',e:'food',t:'tea'};
    if(actions[key]){event.preventDefault();act(actions[key]);}
    else if(/^[1-9]$/.test(key)){const button=$('holds').querySelector('[data-number="'+key+'"]');if(button){event.preventDefault();button.click();}}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&started){if(!dialog.open&&state.phase==='climbing')showDialog('pause');persist();}lastFrame=performance.now();scheduleFrame();});
  window.addEventListener('pagehide',persist);
  window.BooplandDay?.onChange(()=>{
    if(!started && state.line==='daily' && (dialogKind==='intro'||dialogKind==='restart')){
      changeLine('daily', !saved || dialogKind==='restart');
    } else if (started && state.line==='daily') {
      setText('saveStatus', saveNotice());
      if (dialogKind==='pause') showDialog('pause');
    }
  });
  window.addEventListener('boopland:languagechange',()=>{targetSignature='';render(true);if(dialog.open)showDialog(dialogKind);if(noticeKey)setText('notice',t(noticeKey));});
  new ResizeObserver(resize).observe(stage);
  // Read-only integration surface for browser assertions. Play still goes through the visible controls.
  window.SummitJournal = Object.freeze({ getState:()=>JSON.parse(E.serialize(state)).state, get storageKey(){return book.slot(state.line)} });
  for (const image of Object.values(stones)) image.addEventListener('load', scheduleFrame, { once: true });
  render(true);showDialog('intro');
})();
