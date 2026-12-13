(function () {
  'use strict';
  const E = window.LadderRescue, levels = window.LadderLevels, I = window.BooplandI18n, Store = window.LadderStorage;
  const $ = id => document.getElementById(id), t = (k, v) => I.t('ladder.' + k, v);
  const canvas = $('board'), ctx = canvas.getContext('2d');
  const disabledStorage = { getItem() { throw new Error('unavailable'); }, setItem() { throw new Error('unavailable'); } };
  let storage; try { storage = window.localStorage; } catch { storage = disabledStorage; }
  const progress = Store.read(storage, levels);
  let state = progress.run || E.createState(levels[Math.min(progress.completed.length,19)]);
  let modal = 'welcome', returnModal = 'pause', frameId = null, lastTime = 0, accumulator = 0, pixels = 20, dpr = 1;
  let canSave = true, hasJourney = !!progress.run, pendingAction = null, hintTrail = null, notice = { key: 'statusStart', until: 70 };
  const inputs = new Map();
  const scenery = {};
  if (typeof Image === 'function') {
    for (const key of ['keeper','bricks','granite','ranger','jewel']) {
      const image = scenery[key] = new Image();
      image.onload = draw;
      image.src = './' + key + '.webp';
    }
  }
  const formatTime = ticks => { const seconds = Math.floor(ticks / 10); return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2,'0'); };
  function save() { canSave = Store.write(storage, progress, state); }
  function setText(id, text) { if ($(id).textContent !== text) $(id).textContent = text; }
  function clearInputs() { inputs.clear(); pendingAction = null; document.querySelectorAll('[data-action]').forEach(b => b.classList.remove('pressed')); }
  function stopLoop() {
    if (frameId !== null) cancelAnimationFrame(frameId);
    frameId = null; lastTime = 0; accumulator = 0; clearInputs();
  }
  function startLoop() {
    if (frameId !== null || modal || state.status !== 'running' || document.hidden) return;
    lastTime = 0; accumulator = 0; frameId = requestAnimationFrame(frame);
  }
  function currentAction() { if (pendingAction) { const a = pendingAction; pendingAction = null; return a; } return [...inputs.values()].at(-1) || 'wait'; }
  function frame(now) {
    frameId = null;
    if (modal || document.hidden || state.status !== 'running') return;
    if (lastTime) accumulator += Math.min(250, now - lastTime);
    lastTime = now;
    while (accumulator >= E.TICK_MS && state.status === 'running' && !modal) {
      accumulator -= E.TICK_MS;
      state = E.step(state, currentAction());
      const messages = { gold:'statusCollect',exitOpen:'statusExit',trapped:'statusTrapped',dig:'statusDig',rescued:'statusRescued' };
      if (messages[state.event]) notice = { key: messages[state.event], until: state.tick + 35 };
      if (state.event === 'gold' || state.event === 'exitOpen' || state.tick % 20 === 0) save();
      if (state.status === 'won') {
        if (!progress.completed.includes(state.level.id) && state.level.id === progress.completed.length + 1) progress.completed.push(state.level.id);
        progress.best[state.level.id] = Math.min(progress.best[state.level.id] || Infinity, state.tick);
        save(); showModal(state.level.id === 20 ? 'complete' : 'won');
      } else if (state.status === 'lost') { save(); showModal('lost'); }
    }
    updateHUD(); draw();
    if (!modal && state.status === 'running') frameId = requestAnimationFrame(frame);
  }
  function updateHUD() {
    setText('chapter', t('chapter' + state.level.chapter));
    setText('level-label', t('level', { n: state.level.id, total: levels.length }));
    setText('gold-label', t('treasure', { got: state.level.gold.length - state.gold.length, total: state.level.gold.length }));
    setText('time-label', t('time', { time: formatTime(state.tick) }));
    const line = t(state.tick < notice.until ? notice.key : state.gold.length ? 'statusCollect' : 'statusExit');
    setText('status', line); $('status').title = line;
    canvas.setAttribute('aria-label', t('boardState', { n:state.level.id, got:state.level.gold.length-state.gold.length, total:state.level.gold.length, guards:state.guards.length }));
    $('tools').setAttribute('aria-label',t('controls'));
  }
  function fit() {
    const rect = $('canvas-box').getBoundingClientRect();
    pixels = Math.max(1, Math.min(rect.width / 23, rect.height / 17, 43));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = (pixels * 23) + 'px'; canvas.style.height = (pixels * 17) + 'px';
    canvas.width = Math.round(pixels * 23 * dpr); canvas.height = Math.round(pixels * 17 * dpr);
    draw();
  }
  function line(points, color, width = .055, close = false, fill = null) {
    ctx.beginPath(); points.forEach((p,i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); if(close) ctx.closePath();
    if(fill) {ctx.fillStyle=fill;ctx.fill();} ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
  }
  function circle(x,y,r,fill,stroke,width=.05) {ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}}
  function drawTile(ch,x,y) {
    ctx.save(); ctx.translate(x,y);
    if (ch === '#' || ch === 'B') {
      const rock=ch==='#', j=((x*11+y*7)%5)*.008;
      const tile = rock ? scenery.granite : scenery.bricks;
      if (tile?.naturalWidth) {
        ctx.drawImage(tile,0,0,1,1);
        ctx.restore();
        return;
      }
      line([[.03,.04+j],[.96,.03],[.98,.94],[.04,.97]],rock?'#6d604e':'#995939',.04,true,rock?'#a9b399':'#e9a36d');
      line([[.09,.17],[.88,.13]],rock?'#c4d2ad':'#ffe5ab',.022);
      if(!rock){line([[.03,.52],[.97,.49]],'#a7613e',.03);line([[.55,.05],[.54,.5]],'#a7613e',.03);line([[.31,.53],[.29,.94]],'#a7613e',.03);}
      else {line([[.18,.7],[.38,.51],[.59,.58]],'#7b8465',.025);line([[.64,.83],[.82,.69]],'#7b8465',.025);}
      line([[.08,.85],[.13,.89],[.34,.88]],'#827a595b',.029);
      line([[.58,.75],[.66,.67],[.70,.56]],'#fff5d6a4',.03);
    } else if(ch==='H') {
      line([[.29,0],[.27,1]],'#784c27',.102);line([[.71,0],[.73,1]],'#784c27',.102);
      for(const y of [.16,.46,.76]) {
        line([[.27,y+.015],[.72,y]],'#a86d2f',.092);
        line([[.34,y-.03],[.62,y-.035]],'#eddbb380',.025);
      }
    } else if(ch==='-') {
      line([[0,.21],[.48,.26],[1,.21]],'#8d8a73',.065);line([[0,.29],[1,.29]],'#b9b39c',.025);
      for(const x of [.2,.65])line([[x,.16],[x+.06,.33]],'#a49c82',.04);
    }
    ctx.restore();
  }
  function drawActor(p,guard,index=0) {
    ctx.save();ctx.translate(p.x,p.y);
    if(p.respawn)ctx.globalAlpha=.32;
    const trapped=guard&&p.trapped, bar=E.tile(state,p.x,p.y)==='-', ladder=E.tile(state,p.x,p.y)==='H';
    const shift=trapped?.16:0, ink=guard?'#655b65':'#3f5744', coat=guard?'#b67267':'#8fa487';
    if(!guard&&p.shield) {ctx.setLineDash([.1,.08]);circle(.5,.5,.47,null,'#5b8065',.045);ctx.setLineDash([]);}
    if (guard && scenery.keeper?.naturalWidth) {
      ctx.drawImage(scenery.keeper, .06, -.12+shift, .88, 1.12);
      if (trapped) {
        ctx.strokeStyle='#914b36';ctx.lineWidth=.06;ctx.beginPath();
        ctx.arc(.5,.1,.3,-Math.PI/2,-Math.PI/2+Math.PI*2*p.trapped/E.TRAP_TICKS);ctx.stroke();
      }
      ctx.restore();
      return;
    }
    if (!guard && scenery.ranger?.naturalWidth) {
      ctx.drawImage(scenery.ranger, .09, -.14, .82, 1.14);
      ctx.restore();
      return;
    }
    line([[.32,.75+shift],[.24,.94],[.12,.94]],ink,.08);line([[.64,.75+shift],[.75,.94],[.87,.94]],ink,.08);
    line([[.3,.42+shift],[.7,.41+shift],[.75,.77+shift],[.25,.78+shift]],ink,.045,true,coat);
    if(!guard){line([[.21,.46+shift],[.12,.53+shift],[.16,.74+shift],[.31,.73+shift]],ink,.04,true,'#c8ad79');}
    const hand=bar?.23:ladder?.38:.66;
    line([[.29,.49+shift],[.16,hand]],ink,.065);line([[.72,.49+shift],[.85,hand]],ink,.065);
    circle(.5,.29+shift,.19,'#ece1c8',ink,.045);
    if(guard){line([[.29,.24+shift],[.32,.08+shift],[.65,.09+shift],[.73,.25+shift]],ink,.045,true,'#aa929b');line([[.26,.25+shift],[.74,.26+shift]],ink,.05);}
    else {line([[.25,.22],[.35,.07],[.64,.08],[.78,.24]],ink,.05,true,'#7b9472');line([[.2,.24],[.82,.25]],ink,.055);}
    circle(.46,.3+shift,.025,ink);circle(.59,.3+shift,.025,ink);
    line([[.46,.36+shift],[.51,.37+shift],[.54,.35+shift]],'#7f654f',.024);
    line([[.35,.48+shift],[.40,.60+shift],[.41,.73+shift]],'#fff0cf90',.033);
    if(!guard) line([[.34,.44],[.29,.53],[.22,.56]],'#a66d57',.055);
    if(trapped) {ctx.strokeStyle='#8e767e';ctx.lineWidth=.055;ctx.beginPath();ctx.arc(.5,.1,.3,-Math.PI/2,-Math.PI/2+Math.PI*2*p.trapped/E.TRAP_TICKS);ctx.stroke();}
    ctx.restore();
  }
  function draw() {
    if(!ctx)return;
    ctx.setTransform(dpr*pixels,0,0,dpr*pixels,0,0);ctx.clearRect(0,0,23,17);ctx.lineCap='round';ctx.lineJoin='round';
    for(let y=0;y<17;y++)for(let x=0;x<23;x++) {
      drawTile(E.tile(state,x,y),x,y);
      if((x*17+y*7)%9===0){ctx.fillStyle='#7a806510';ctx.fillRect(x+.23,y+.55,.025,.025);}
    }
    const ex=state.level.exit, active=state.gold.length===0;
    line([[ex.x+.17,ex.y+.91],[ex.x+.18,ex.y+.18],[ex.x+.5,ex.y+.04],[ex.x+.83,ex.y+.17],[ex.x+.84,ex.y+.92]],active?'#5b7352':'#a8ae9b',.075,true,active?'#ccdcbc':'#edf0e3');
    if(active){line([[ex.x+.35,ex.y+.52],[ex.x+.5,ex.y+.35],[ex.x+.66,ex.y+.52]],'#5b7352',.065);line([[ex.x+.5,ex.y+.36],[ex.x+.5,ex.y+.77]],'#5b7352',.065);}
    else {circle(ex.x+.5,ex.y+.48,.08,'#a3aa94');line([[ex.x+.5,ex.y+.53],[ex.x+.5,ex.y+.67]],'#a3aa94',.07);}
    for(const h of state.holes) {
      ctx.fillStyle='#c5b296';ctx.globalAlpha=.18;ctx.fillRect(h.x+.03,h.y+.03,.94,.94);ctx.globalAlpha=1;
      line([[h.x+.06,h.y+.04],[h.x+.06,h.y+.95],[h.x+.94,h.y+.94],[h.x+.94,h.y+.04]],'#a28d72',.04);
      for(let k=0;k<4;k++){ctx.fillStyle=k<h.left/E.HOLE_TICKS*4?'#ad9b7a':'#e7dfcd';ctx.fillRect(h.x+.18+k*.17,h.y+.88,.12,.045);}
    }
    if(hintTrail&&state.tick<hintTrail.until) {
      ctx.setLineDash([.12,.16]);line(hintTrail.points,'#71917b',.045);ctx.setLineDash([]);
      const p=hintTrail.target;circle(p.x+.5,p.y+.5,.44,null,'#71917b',.055);
    }
    for(const pos of state.gold) {
      const [x,y]=pos.split(',').map(Number);
      if (scenery.jewel?.naturalWidth) {
        circle(x+.5,y+.5,.43,'#fff9daaa');
        ctx.drawImage(scenery.jewel, x + .12, y + .14, .76, .69);
        continue;
      }
      line([[x+.5,y+.25],[x+.76,y+.48],[x+.5,y+.78],[x+.24,y+.48]],'#a48348',.05,true,'#ddbf77');
      line([[x+.5,y+.29],[x+.48,y+.69]],'#f6e7b9',.035);line([[x+.25,y+.48],[x+.73,y+.48]],'#b99856',.025);
    }
    state.guards.forEach((g,i)=>drawActor(g,true,i));drawActor(state.player,false);
  }
  function begin(level) {
    stopLoop(); state=E.createState(level);hintTrail=null;notice={key:'statusStart',until:70};hasJourney=true;save();resume();
  }
  function resume() {
    if(state.status==='lost'){showModal('lost');return;}
    if(state.status==='won'){showModal(state.level.id===20?'complete':'won');return;}
    modal=null;$('overlay').hidden=true;clearInputs();updateHUD();draw();canvas.focus({preventScroll:true});startLoop();
  }
  function paragraph(key,values,cls) {const p=document.createElement('p');p.textContent=t(key,values);if(cls)p.className=cls;$('dialog-body').append(p);return p;}
  function button(key,handler,primary=false) {const b=document.createElement('button');b.textContent=t(key);b.dataset.command=key;if(primary)b.className='primary';b.addEventListener('click',handler);$('dialog-actions').append(b);return b;}
  function openHelp() {returnModal=modal || 'pause';showModal('help');}
  function makeHint() {
    const h=E.hint(state);
    if(h){let p={...state.player};const points=[[p.x+.5,p.y+.5]];for(const a of h.path){p=E.destination(state,p,a);points.push([p.x+.5,p.y+.5]);}hintTrail={points,target:h.target,until:state.tick+160,steps:h.path.length};}
    else hintTrail=null;
    showModal('hint');
  }
  function showModal(kind, keepFocus=false) {
    stopLoop(); modal=kind;save();renderModal();updateHUD();draw();
    if(!keepFocus)$('dialog').focus({preventScroll:true});
  }
  function renderModal() {
    $('overlay').hidden=false;$('dialog-body').replaceChildren();$('dialog-actions').replaceChildren();
    setText('dialog-eyebrow',t('chapter'+state.level.chapter)+' · '+t('level',{n:state.level.id,total:20}));
    const heading={welcome:'title',pause:'paused',help:'howTitle',levels:'levels',lost:'loseTitle',won:'wonTitle',complete:'finishTitle',hint:'tipTitle'};
    setText('dialog-title',t(heading[modal]));
    if(modal==='welcome') {
      paragraph('welcomeText');paragraph('goal',null,'goal');paragraph('rule2');paragraph('rule3');paragraph('campaign',null,'subtle');
      button(hasJourney?'continueJourney':'start',()=>{hasJourney=true;resume();},true);button('help',openHelp);button('levels',()=>{returnModal='welcome';showModal('levels');});
      if(progress.completed.length)paragraph('progress',{n:progress.completed.length},'subtle');
    } else if(modal==='pause') {
      paragraph('pausedText');paragraph('goal',null,'goal');
      button('resume',resume,true);button('retry',()=>begin(state.level));button('help',openHelp);button('levels',()=>{returnModal='pause';showModal('levels');});
    } else if(modal==='help') {
      const list=document.createElement('ol');list.className='rules';for(let i=1;i<=6;i++){const item=document.createElement('li');item.textContent=t('rule'+i);list.append(item);}$('dialog-body').append(list);
      paragraph('keys',null,'subtle');button('close',()=>showModal(returnModal),true);
    } else if(modal==='levels') {
      paragraph('chooseText',null,'subtle');
      for(let chapter=1;chapter<=4;chapter++) {
        const title=document.createElement('h3');title.className='level-chapter';title.textContent=t('chapter'+chapter);$('dialog-body').append(title);
        const grid=document.createElement('div');grid.className='level-grid';
        for(let i=(chapter-1)*5;i<chapter*5;i++) {
          const l=levels[i],b=document.createElement('button'),done=progress.completed.includes(l.id);b.textContent=l.id;b.dataset.level=l.id;b.disabled=l.id>progress.completed.length+1;
          b.setAttribute('aria-label',t(b.disabled?'locked':'levelChoice',{n:l.id})+(done?' · '+t('cleared'):''));if(done)b.classList.add('done');if(l.id===state.level.id)b.classList.add('current');
          if(progress.best[l.id])b.title=t('best',{time:formatTime(progress.best[l.id])});b.addEventListener('click',()=>begin(l));grid.append(b);
        }
        $('dialog-body').append(grid);
      }
      button('close',()=>returnModal==='welcome'?showModal('welcome'):resume(),true);
    } else if(modal==='lost') {
      paragraph(state.reason==='buried'?'buried':'caught');paragraph('rescueText',null,'subtle');
      button('retry',()=>begin(state.level),true);button('rescue',()=>{state=E.rescue(state);hintTrail=null;notice={key:'statusRescued',until:state.tick+35};save();resume();});button('help',openHelp);
    } else if(modal==='won'||modal==='complete') {
      paragraph('wonText',{time:formatTime(state.tick),digs:state.digs,rescues:state.rescues},'goal');
      paragraph('progress',{n:progress.completed.length});
      if(modal==='complete'){paragraph('finishText');button('levels',()=>{returnModal='pause';showModal('levels');},true);}
      else button('next',()=>begin(levels[state.level.id]),true);
      button('retry',()=>begin(state.level));
    } else if(modal==='hint') {
      if(E.mode(state,state.player)==='hole')paragraph('tipEscape');
      else paragraph(hintTrail?(state.gold.length?'tipText':'tipExit'):'tipNoPath',{steps:hintTrail?.steps||0});
      paragraph('tipWarning',null,'subtle');button('resume',resume,true);button('help',openHelp);
    }
    if(!canSave)paragraph('saveUnavailable',null,'subtle');
    I.apply($('dialog'));
  }
  $('pause').addEventListener('click',()=>modal?resume():showModal('pause'));
  $('hint').addEventListener('click',()=>{if(state.status==='running')makeHint();});
  $('book').addEventListener('click',()=>{returnModal=modal==='welcome'?'welcome':'pause';showModal('levels');});
  const keyActions={arrowleft:'left',a:'left',arrowright:'right',d:'right',arrowup:'up',w:'up',arrowdown:'down',s:'down',z:'digLeft',q:'digLeft',x:'digRight',e:'digRight'};
  window.addEventListener('keydown',event=>{
    const k=event.key.toLowerCase();
    if(k==='tab'&&modal) {
      const focusable=[...$('dialog').querySelectorAll('button:not(:disabled),a[href]')],first=focusable[0],last=focusable.at(-1);
      if(event.shiftKey&&(document.activeElement===first||document.activeElement===$('dialog'))){event.preventDefault();last?.focus();}
      else if(!event.shiftKey&&(document.activeElement===last||document.activeElement===$('dialog'))){event.preventDefault();first?.focus();}return;
    }
    if(event.ctrlKey||event.altKey||event.metaKey)return;
    if((k===' '||k==='escape')&&!event.repeat){
      if(k===' '&&event.target.tagName==='BUTTON')return;
      event.preventDefault();if(modal){if(modal==='pause')resume();else if(modal==='help')showModal(returnModal);else if(modal==='hint')resume();}else showModal('pause');return;
    }
    if(modal)return;
    const a=keyActions[k];if(a){event.preventDefault();if(!event.repeat)inputs.set('k:'+k,a);}
  });
  window.addEventListener('keyup',event=>{const k=event.key.toLowerCase();if(keyActions[k]){inputs.delete('k:'+k);event.preventDefault();}});
  document.querySelectorAll('[data-action]').forEach(b=>{
    b.addEventListener('pointerdown',event=>{if(modal)return;event.preventDefault();b.setPointerCapture(event.pointerId);inputs.set('p:'+event.pointerId,b.dataset.action);b.classList.add('pressed');});
    const release=event=>{inputs.delete('p:'+event.pointerId);b.classList.remove('pressed');};
    b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release);
    b.addEventListener('click',event=>{if(!modal&&event.detail===0)pendingAction=b.dataset.action;});
  });
  window.addEventListener('blur',()=>{clearInputs();if(!modal&&state.status==='running')showModal('pause');});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){save();if(!modal&&state.status==='running')showModal('pause');else stopLoop();}});
  window.addEventListener('pagehide',()=>{save();stopLoop();});
  window.addEventListener('pageshow',event=>{if(event.persisted){if(!modal)showModal('pause');fit();}});
  window.addEventListener('boopland:languagechange',()=>{updateHUD();if(modal)renderModal();draw();});
  if(window.ResizeObserver)new ResizeObserver(fit).observe($('canvas-box'));else window.addEventListener('resize',fit);
  // Read-only inspection helps automated browser tests check the actual running game.
  window.LadderGame=Object.freeze({inspect:()=>({state:E.snapshot(state),modal,loopActive:frameId!==null,completed:[...progress.completed],canSave})});
  I.apply();updateHUD();fit();showModal('welcome');
})();
