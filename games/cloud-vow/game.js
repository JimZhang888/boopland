(() => {
  'use strict';
  const E = window.CloudVow, J = window.CloudJourney, I = window.BooplandI18n;
  const $ = id => document.getElementById(id), t = (key, values) => I.t('cloudVow.' + key, values);
  const saveKey = 'boopland-cloud-vow-v1';
  let saved = null, storageAvailable = true;
  const restore = raw => J.restore(raw, E);
  try { saved = restore(localStorage.getItem(saveKey)); } catch { storageAvailable = false; }
  let state = saved || E.create(), title = true, dialogue = null, modalKind = '', target = null;
  let input = new Set(), toastTimer = 0, animationId = 0, lastTime = 0, lastSave = 0, battleBusy = false;
  let audioContext = null, sound = false, musicTimer = null, melodyStep = 0;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const world = $('world'), modal = $('modal'), canvas = $('atmosphere'), ctx = canvas.getContext('2d');
  let dimensions = { width: 1, height: 1, dpr: 1 };
  const motes = Array.from({ length: 28 }, (_, i) => ({ x: (i * 73.7) % 100, y: (i * 39.3) % 100, phase: i * 1.9, size: 1 + i % 3 }));
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const escape = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const text = (id, value) => { $(id).textContent = value; };
  function button(label, action, className = '', disabled = false) {
    return `<button type="button" data-act="${action}" class="${className}"${disabled ? ' disabled' : ''}>${escape(label)}</button>`;
  }
  const journeyUI=window.CloudJourneyUI({$,t,escape,button,save,render,showModal,showToast,speak,line,state:()=>state,isTitle:()=>title,busy:()=>battleBusy,stopWalking,fillModal,startCampaign});
  document.querySelector('.start-actions').append($('far-journey'));
  function save() {
    if (!state.started) return;
    try { localStorage.setItem(saveKey, JSON.stringify(state)); saved = restore(state); storageAvailable = true; }
    catch { storageAvailable = false; }
    text('save-state', t(storageAvailable ? 'saved' : 'notSaved'));
  }
  function showToast(key, values) {
    clearTimeout(toastTimer); text('toast', t(key, values)); $('toast').hidden = false;
    toastTimer = setTimeout(() => { $('toast').hidden = true; }, 3100);
  }
  function stopWalking() { target = null; input.clear(); $('destination').hidden = true; $('hero').classList.remove('walking'); }
  function isFree() { return !title && !dialogue && !modal.open && !state.battle && !state.defeated; }
  function setPositions() {
    $('hero').style.left = state.x + '%'; $('hero').style.top = state.y + '%';
    $('companion').style.left = clamp(state.x - 8, 6, 92) + '%'; $('companion').style.top = Math.min(91, state.y + 2) + '%';
  }
  function points() {
    if(state.journey)return journeyUI.points();
    if (state.zone === 'village') {
      const arr = [{ id: 'tea', x: 17, y: 59, type: 'rest', glyph: '茶', key: 'tea' }];
      if (!state.companion) arr.push({ id: 'ling', x: 62, y: 67, type: 'npc', glyph: '!', key: 'ling' });
      if (!state.chest) arr.push({ id: 'chest', x: 32, y: 85, type: 'chest', glyph: '◇', key: 'chest' });
      if (state.phase >= 1) [[12, 83], [78, 85], [88, 57]].forEach(([x, y], i) => { if (!state.herbs.includes(i)) arr.push({ id: 'herb' + i, x, y, type: 'herb', glyph: '✧', key: 'herb' }); });
      arr.push({ id: 'forest', x: 83, y: 40, type: 'portal', glyph: '门', key: 'forest' }); return arr;
    }
    if (state.zone === 'forest') {
      const arr = [{ id: 'village', x: 13, y: 84, type: 'portal', glyph: '归', key: 'village' }];
      if (state.phase === 2) arr.push({ id: 'wisp', x: 59, y: 63, type: 'enemy', glyph: '灵', key: 'wisp' });
      if (state.phase >= 3) arr.push({ id: 'stele', x: 79, y: 52, type: 'rune', glyph: '印', key: 'stele' });
      if (state.phase === 4) arr.push({ id: 'guardian', x: 42, y: 61, type: 'enemy', glyph: '阵', key: 'guardian' });
      if (state.phase >= 5) arr.push({ id: 'altar', x: 55, y: 41, type: 'portal', glyph: '门', key: 'altar' }); return arr;
    }
    const arr = [{ id: 'forest', x: 12, y: 84, type: 'portal', glyph: '归', key: 'forest' }];
    if (state.phase === 5) arr.push({ id: 'sovereign', x: 63, y: 59, type: 'enemy', glyph: '灵', key: 'sovereign' });
    if (state.phase >= 6) arr.push({ id: 'moonstone', x: 52, y: 47, type: 'rune', glyph: '心', key: 'moonstone' }); return arr;
  }
  function renderPoints() {
    $('hotspots').innerHTML = title || state.battle ? '' : points().map(p => `<button class="hotspot ${p.type}" style="left:${p.x}%;top:${p.y}%" data-point="${p.id}" ${p.disabled?'disabled':''} aria-label="${escape(p.label||t(p.key))}">${p.id === 'ling' ? '<span class="npc-figure" aria-hidden="true"></span>' : ''}<span class="marker" aria-hidden="true">${p.glyph}</span><span class="hot-label">${escape(p.label||t(p.key))}</span></button>`).join('');
  }
  function renderBattle() {
    const b = state.battle; $('battle-view').hidden = !b || title; $('battle-actions').hidden = !b || title; $('explore-actions').hidden = !!b;
    $('enemy-lineup').hidden=true;$('party-tactics').hidden=true;
    if(state.journey){journeyUI.renderBattle();return;}
    if (!b || title) return;
    text('enemy-name', t(b.type)); text('enemy-health', `${b.hp} / ${b.maxHp}`); $('enemy-hp').style.width = b.hp / b.maxHp * 100 + '%';
    text('enemy-intent', b.result ? t(b.result === 'won' ? 'victory' : 'defeat') : t(E.intent(state) + 'Intent', { n: b.round }));
    $('enemy-intent').classList.toggle('danger', E.intent(state) === 'heavy' && !b.result);
    $('enemy-art').className = 'enemy-art ' + b.type; $('enemy-art').style.opacity = b.result === 'won' ? '.25' : '1';
    text('battle-log', b.log.length ? b.log.map(e => t(e.key, e.values)).join(' ') : t('lingBio'));
    if (b.result) { $('battle-actions').innerHTML = button(t(b.result === 'won' ? 'next' : 'returnVillage'), 'leaveBattle', 'primary', battleBusy); return; }
    const actions = [
      ['attack', 'attackHint', {}, false], ['skill', 'skillHint', {}, state.mp < 12],
      ['guard', 'guardHint', {}, false], ['potion', 'potionHint', {n:state.potions}, state.potions < 1 || state.hp >= state.maxHp],
      ['duet', 'duetHint', {n:b.focus}, b.focus < 3]
    ];
    $('battle-actions').innerHTML = actions.map(([act, hint, values, disabled]) => `<button data-battle="${act}" class="${act}"${disabled || battleBusy ? ' disabled' : ''}><span>${escape(t(act))}</span><small>${escape(t(hint, values))}</small></button>`).join('');
  }
  function renderDialogue() {
    $('dialogue').hidden = !dialogue;
    if (!dialogue) return;
    const line = dialogue.lines[dialogue.index];
    text('speaker', t(line.speaker)); text('dialogue-text', t(line.key));
    $('dialogue-portrait').className = 'dialogue-portrait ' + line.speaker;
    $('dialogue').setAttribute('aria-label', t(line.speaker));
    $('dialogue-actions').innerHTML = dialogue.choices && dialogue.index === dialogue.lines.length - 1
      ? button(t('keep'), 'endingKeep', 'secondary') + button(t('free'), 'endingFree', 'primary')
      : button(t('next'), 'nextDialogue', 'secondary');
  }
  function render() {
    document.title = t('title');
    document.querySelector('.game-shell').classList.toggle('title-active', title);
    document.querySelector('.game-shell').classList.toggle('journey-mode',!!state.journey);
    document.querySelector('.game-shell').classList.toggle('journey-combat',!title&&!!state.journey&&!!state.battle);
    world.classList.toggle('journey-mode',!!state.journey);
    text('chapter-label',t('chapter'));$('journey-tracker').hidden=true;
    world.classList.toggle('in-battle', !!state.battle); world.dataset.zone = state.zone;
    world.setAttribute('aria-label', t(state.zone));
    $('title-screen').hidden = !title; $('world-top').hidden = title;
    $('hero').hidden = title; $('companion').hidden = title || !state.companion;
    $('continue').hidden = !saved?.started;
    text('quest-title', t('quest' + state.phase)); text('quest-detail', t('detail' + state.phase, { n: state.herbs.length }));
    text('zone-name', t(state.zone)); text('zone-subtitle', t(state.zone + 'Sub'));
    text('realm', t('realm' + state.level));
    text('hp-text', `${state.hp} / ${state.maxHp}`); text('mp-text', `${state.mp} / ${state.maxMp}`);
    $('hp-bar').style.width = state.hp / state.maxHp * 100 + '%'; $('mp-bar').style.width = state.mp / state.maxMp * 100 + '%';
    $('world-hint').hidden = title || !!state.battle || !!dialogue;
    text('world-hint', t(matchMedia('(pointer:coarse)').matches ? 'touchHint' : 'moveHint'));
    $('upgrade-dot').hidden = state.level >= 4 || state.xp < E.costs[state.level];
    text('save-state', t(storageAvailable ? 'saved' : 'notSaved'));
    $('audio').setAttribute('aria-label', t(sound ? 'soundOn' : 'soundOff')); $('audio').setAttribute('aria-pressed', String(sound));
    $('audio').style.opacity = sound ? '1' : '.55';
    if(state.journey)journeyUI.renderWorld();
    setPositions(); renderPoints(); renderBattle(); renderDialogue();
  }
  function speak(lines, done, choices = false) {
    stopWalking(); dialogue = { lines, index: 0, done, choices }; render();
    $('dialogue-actions').querySelector('button')?.focus({ preventScroll: true });
  }
  function advance() {
    if (!dialogue || dialogue.choices) return;
    dialogue.index++;
    if (dialogue.index >= dialogue.lines.length) { const done = dialogue.done; dialogue = null; done?.(); save(); render(); }
    else renderDialogue();
    $('dialogue-actions').querySelector('button')?.focus({ preventScroll: true });
  }
  function line(speaker, key) { return { speaker, key }; }
  function beginGame() {
    modal.close(); modalKind = ''; state = E.create(); E.begin(state); title = false;
    speak([line('narrator', 'prologue1'), line('hero', 'prologue2')]); save();
  }
  function continueGame() { state = restore(saved) || E.create(); title = false; stopWalking(); render(); if(state.journey){if(state.journey.finished)showModal('jEnding');else if(state.journey.trial&&!state.battle)showModal('jTrial');}else if (state.phase === 7) showModal('ending'); }
  function startCampaign(fresh=false){if(fresh)state=J.fresh(E);else if(!state.journey&&!J.enter(state))return;modal.close();title=false;dialogue=null;stopWalking();save();render();speak([line('narrator',J.chapters[state.journey.chapter].story)]);}
  function interact(id) {
    if (!isFree()) return;
    if(state.journey){journeyUI.interact(id);return;}
    if (id === 'ling') {
      speak([line('ling', 'meet1'), line('hero', 'meet2'), line('ling', 'meet3')], () => { E.recruit(state); showToast('joined'); }); return;
    }
    if (id === 'tea') { E.rest(state); speak([line('elder', 'teaStory')], () => showToast('rested')); save(); return; }
    if (id === 'chest') { if (E.chest(state)) { showToast('chestFound'); chime(523); } }
    if (id.startsWith('herb')) {
      if (E.herb(state, Number(id.slice(4)))) {
        chime(659); showToast('collected');
        if (state.herbs.length === 3) speak([line('narrator', 'herbsStory')]);
      }
    }
    if (['village', 'forest', 'altar'].includes(id)) {
      if (E.travel(state, id)) { stopWalking(); chime(392); } else showToast('locked');
    }
    if (['wisp', 'guardian', 'sovereign'].includes(id)) {
      const stories = { wisp: ['ling', 'wispStory'], guardian: ['narrator', 'guardianStory'], sovereign: ['sovereign', 'bossStory'] };
      speak([line(...stories[id])], () => { E.startBattle(state, id); chime(196); });
    }
    if (id === 'stele') showModal('runes');
    if (id === 'moonstone') {
      if (state.phase === 7) showModal('ending');
      else speak([line('narrator', 'choiceStory')], null, true);
    }
    save(); render();
  }
  function approach(id) {
    if (!isFree()) return;
    const point = points().find(p => p.id === id); if (!point) return;
    target = { x: clamp(point.x, 4, 96), y: clamp(point.y + 5, 51, 88), id };
    $('destination').style.left = target.x + '%'; $('destination').style.top = target.y + '%'; $('destination').hidden = false;
  }
  function combat(action) {
    if (battleBusy || modal.open || title || dialogue) return;
    const result = state.journey ? J.act(state,action) : E.act(state, action); if (!result.ok) return;
    const focusAction=document.activeElement?.dataset.battle;
    battleBusy = true; save(); render();
    if (result.damage) {
      text('combat-fx', '-' + result.damage); $('combat-fx').classList.remove('show');
      void $('combat-fx').offsetWidth; $('combat-fx').classList.add('show'); $('enemy-art').classList.add('hit');
    }
    chime(action === 'duet' ? 784 : action === 'guard' ? 294 : 440);
    setTimeout(() => {
      battleBusy = false; $('combat-fx').classList.remove('show'); $('enemy-art').classList.remove('hit'); renderBattle();
      if(focusAction&&!modal.open&&document.activeElement===document.body){
        ($('battle-actions').querySelector(`[data-battle="${CSS.escape(focusAction)}"]:not(:disabled)`)||$('battle-actions').querySelector('button:not(:disabled)'))?.focus({preventScroll:true});
      }
    }, reduceMotion ? 0 : 430);
  }
  function leaveBattle() {
    const battle = state.battle; if (!battle?.result || battleBusy) return;
    if(state.journey){journeyUI.leaveBattle();return;}
    E.leaveBattle(state); save(); render();
    if (battle.result === 'won') {
      if (battle.type === 'wisp') speak([line('narrator', 'afterWisp')]);
      else if (battle.type === 'guardian') speak([line('hero', 'afterGuardian')]);
      else speak([line('narrator', 'choiceStory')], null, true);
    }
  }
  function finish(ending) {
    if (!dialogue?.choices || !E.finish(state, ending)) return;
    dialogue = null; save(); render(); showModal('ending');
  }
  function showModal(kind) {
    stopWalking(); modalKind = kind; fillModal(); if (!modal.open) modal.showModal(); updateAudio();
  }
  function fillModal() {
    const focusAction=modal.contains(document.activeElement)?document.activeElement.dataset.act:null;
    const scroll=$('modal-body').scrollTop;
    const restoreFocus=()=>{
      if(!focusAction)return;
      ($('modal-body').querySelector(`[data-act="${CSS.escape(focusAction)}"]:not(:disabled)`)||$('modal-close'))?.focus({preventScroll:true});
      $('modal-body').scrollTop=scroll;
    };
    let body = '', heading = modalKind;
    const extension=journeyUI.modal(modalKind);if(extension){const label=t(extension.heading);text('modal-title',label.startsWith('cloudVow.')?extension.heading:label);$('modal-body').innerHTML=extension.body;restoreFocus();return;}
    if (modalKind === 'help') body = `<p>${escape(t('helpText'))}</p>`;
    if (modalKind === 'pause') body = `<p class="pause-lines">${escape(t('poem'))}</p><div class="modal-buttons">${button(t('resume'), 'close', 'primary')}${button(t('restart'), 'confirmRestart', 'secondary')}</div>`;
    if (modalKind === 'restart') body = `<p>${escape(t('restartText'))}</p><div class="modal-buttons">${button(t('cancel'), 'close')}${button(t('start'), 'newGame', 'primary')}</div>`;
    if (modalKind === 'journal') {
      body = Array.from({length:7}, (_, i) => `<div class="journal-entry ${i < state.phase ? 'done' : i === state.phase ? 'current' : ''}">${i < state.phase ? '✓ ' : i === state.phase ? '◇ ' : '· '}${escape(t('quest'+i))}${i === state.phase ? `<div class="muted">${escape(t('detail'+i,{n:state.herbs.length}))}</div>` : ''}</div>`).join('');
      body += '<div class="route">' + ['village', 'forest', 'altar'].map(z => button(t(z), 'travel:' + z, '', state.battle || (z === 'forest' && state.phase < 2) || (z === 'altar' && state.phase < 5))).join('') + '</div>';
      if (state.phase === 7) body += button(t('viewEnding'), 'viewEnding', 'primary');
    }
    if (modalKind === 'cultivation') {
      body = `<div class="character-card"><div class="character-art" aria-hidden="true"></div><div><h3>${escape(t('hero'))}</h3><span class="eyebrow">${escape(t('realm'+state.level))}</span><p>${escape(t('heroBio'))}</p><strong>${escape(t('xp',{n:state.xp}))}</strong></div></div>`;
      body += state.level < 4 ? button(t('breakthrough', {n:E.costs[state.level]}), 'upgrade', 'primary', state.xp < E.costs[state.level] || !!state.battle) : `<p class="ready-text">${escape(t('maxLevel'))}</p>`;
      if (state.companion) body += `<p><strong>${escape(t('ling'))}</strong><br><span class="muted">${escape(t('lingBio'))}</span></p>`;
    }
    if (modalKind === 'inventory') {
      body = `<div class="item-row"><div><strong>${escape(t('potion'))} × ${state.potions}</strong><small>${escape(t('potionDesc'))}</small></div>${button(t('use'),'usePotion','',state.potions<1||state.hp>=state.maxHp||!!state.battle)}</div><div class="item-row"><strong>${escape(t(state.sword?'newSword':'sword'))}</strong><span aria-hidden="true">⚔</span></div><div class="item-row"><strong>${escape(t('herb'))}</strong><span>${state.herbs.length} / 3</span></div>`;
    }
    if (modalKind === 'runes') {
      heading = 'stele'; body = `<p>${escape(t('runeClue'))}</p><div class="rune-track">${[0,1,2].map(i=>`<span>${escape(state.puzzle[i] ? t(state.puzzle[i]) : '◇')}</span>`).join('')}</div>`;
      if (!state.runeSolved) body += `<div class="rune-buttons">${['fire','water','wood'].map(v=>button(t(v),'rune:'+v)).join('')}</div>`;
      else body += `<p class="ready-text">${escape(t('runeSolved'))}</p>`;
    }
    if (modalKind === 'ending') {
      heading = state.ending === 'keep' ? 'endingKeep' : 'endingFree';
      body = `<div class="ending-art"></div><p>${escape(t(state.ending==='keep'?'keepText':'freeText'))}</p><p class="ending-quote">${escape(t('endQuote'))}</p>${button(t('jNextChapter'),'j:enter','primary')}<div class="modal-buttons">${button(t('journal'),'journal')}${button(t('restart'),'confirmRestart')}</div>`;
    }
    text('modal-title', t(heading)); $('modal-body').innerHTML = body;
    restoreFocus();
  }
  function handleAction(action) {
    if(journeyUI.handle(action))return;
    if (action === 'nextDialogue') advance();
    if (action === 'endingKeep') finish('keep');
    if (action === 'endingFree') finish('free');
    if (action === 'leaveBattle') leaveBattle();
    if (action === 'close') modal.close();
    if (action === 'confirmRestart') showModal('restart');
    if (action === 'newGame') beginGame();
    if (action === 'journal') showModal('journal');
    if (action === 'viewEnding') showModal('ending');
    if (action === 'upgrade' && E.cultivate(state)) { chime(880); showToast('upgraded'); save(); render(); fillModal(); }
    if (action === 'usePotion' && E.potion(state)) { showToast('logPotion'); save(); render(); fillModal(); }
    if (action.startsWith('travel:')) { if (E.travel(state,action.split(':')[1])) { modal.close(); save(); render(); } }
    if (action.startsWith('rune:')) {
      const result=E.rune(state,action.split(':')[1]);
      if (result==='wrong') { showToast('runeWrong'); chime(147); }
      if (result==='right') chime(523+state.puzzle.length*100);
      if (result==='solved') { modal.close(); showToast('runeSolved'); chime(880); }
      save(); render(); if (modal.open) fillModal();
    }
  }
  document.addEventListener('click', event => {
    const node = event.target.closest('button'); if (!node || node.disabled) return;
    if (node.dataset.point) approach(node.dataset.point);
    if (node.dataset.battle) combat(node.dataset.battle);
    if (node.dataset.act) handleAction(node.dataset.act);
  });
  $('start').addEventListener('click', () => saved?.started ? showModal('restart') : beginGame());
  $('continue').addEventListener('click', continueGame);
  $('far-journey').addEventListener('click',()=>{if(saved?.journey)continueGame();else if(saved?.phase===7){state=restore(saved);startCampaign();}else showModal('jConfirm');});
  $('help').addEventListener('click', () => showModal('help'));
  $('pause').addEventListener('click', () => { if (!title) showModal('pause'); });
  $('journal').addEventListener('click', () => { if (!title && !dialogue) showModal('journal'); });
  $('team').addEventListener('click', () => { if (!title && !dialogue) showModal('cultivation'); });
  $('inventory').addEventListener('click', () => { if (!title && !dialogue) showModal('inventory'); });
  $('modal-close').addEventListener('click', () => modal.close());
  modal.addEventListener('close', () => { modalKind=''; input.clear(); updateAudio(); });
  world.addEventListener('pointerdown', event => {
    if (!isFree() || event.target.closest('button,a,.dialogue,.quest-card')) return;
    const bounds = world.getBoundingClientRect();
    target = {x:clamp((event.clientX-bounds.left)/bounds.width*100,4,96),y:clamp((event.clientY-bounds.top)/bounds.height*100,51,90)};
    $('destination').style.left=target.x+'%';$('destination').style.top=target.y+'%';$('destination').hidden=false;
  });
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.target.matches('input,textarea,select')) return;
    const key = event.key.toLowerCase();
    if (modal.open) return;
    if (key === 'escape' && !title) { event.preventDefault(); showModal('pause'); return; }
    if (dialogue) { if (['enter',' '].includes(key) && !event.repeat && !event.target.closest('button')) {event.preventDefault();advance();} return; }
    if (state.battle && !title && /^[1-8]$/.test(key) && !event.repeat) { event.preventDefault();combat((state.journey?['attack',...state.journey.loadout,'guard','potion','duet','flee','tonic']:['attack','skill','guard','potion','duet'])[Number(key)-1]);return; }
    if (!isFree()) return;
    if (['w','a','s','d','arrowup','arrowleft','arrowdown','arrowright'].includes(key)) {event.preventDefault();target=null;$('destination').hidden=true;input.add(key);}
    if (key==='e'&&!event.repeat) {
      event.preventDefault(); const nearest=points().filter(p=>!p.disabled).sort((a,b)=>Math.hypot(a.x-state.x,a.y-state.y)-Math.hypot(b.x-state.x,b.y-state.y))[0];
      if(nearest)approach(nearest.id);
    }
  });
  document.addEventListener('keyup',event=>input.delete(event.key.toLowerCase()));
  window.addEventListener('blur',()=>{input.clear();save();});
  window.addEventListener('pagehide',save);
  window.addEventListener('boopland:languagechange',()=>{render();if(modal.open)fillModal();});
  function note(frequency,duration=.9,gain=.035) {
    if(!sound||!audioContext||audioContext.state!=='running')return;
    const osc=audioContext.createOscillator(), envelope=audioContext.createGain(),now=audioContext.currentTime;
    osc.type='sine';osc.frequency.setValueAtTime(frequency,now);envelope.gain.setValueAtTime(0,now);
    envelope.gain.linearRampToValueAtTime(gain,now+.025);envelope.gain.exponentialRampToValueAtTime(.0001,now+duration);
    osc.connect(envelope);envelope.connect(audioContext.destination);osc.start();osc.stop(now+duration+.03);
  }
  function chime(frequency){note(frequency,.6,.045);}
  function updateAudio() {
    clearInterval(musicTimer);musicTimer=null;
    if(!audioContext)return;
    if(!sound||document.hidden||modalKind==='pause'){audioContext.suspend().catch(()=>{});return;}
    audioContext.resume().catch(()=>{});
    const melody=[0,7,12,14,9,7,4,2,0,4,7,9,7,4,2,-3];
    musicTimer=setInterval(()=>{if(document.hidden)return;const step=melody[melodyStep++%melody.length];note(220*Math.pow(2,step/12),1.9,.022);if(melodyStep%4===1)note(110,3,.014);},940);
  }
  $('audio').addEventListener('click',()=>{
    try {if(!audioContext)audioContext=new (window.AudioContext||window.webkitAudioContext)();sound=!sound;updateAudio();render();if(sound)chime(440);}
    catch{sound=false;render();}
  });
  function resize() {
    const bounds=world.getBoundingClientRect();dimensions={width:bounds.width,height:bounds.height,dpr:Math.min(devicePixelRatio||1,2)};
    canvas.width=Math.round(bounds.width*dimensions.dpr);canvas.height=Math.round(bounds.height*dimensions.dpr);ctx.setTransform(dimensions.dpr,0,0,dimensions.dpr,0,0);
  }
  new ResizeObserver(resize).observe(world);
  function frame(time) {
    const dt=Math.min((time-lastTime)/1000,.045)||0;lastTime=time;
    if(isFree()) {
      let dx=(input.has('d')||input.has('arrowright')?1:0)-(input.has('a')||input.has('arrowleft')?1:0);
      let dy=(input.has('s')||input.has('arrowdown')?1:0)-(input.has('w')||input.has('arrowup')?1:0);
      if(target){dx=target.x-state.x;dy=(target.y-state.y)*dimensions.height/dimensions.width;}
      const length=Math.hypot(dx,dy),speed=24*dt;
      if(target&&length<speed+.5){const id=target.id;state.x=target.x;state.y=target.y;stopWalking();save();if(id)interact(id);}
      else if(length>0){state.x=clamp(state.x+dx/length*speed,4,96);state.y=clamp(state.y+dy/length*speed*dimensions.width/dimensions.height,51,90);state.steps++;$('hero').classList.add('walking');}
      else $('hero').classList.remove('walking');
      setPositions();
      if(time-lastSave>5000){save();lastSave=time;}
    }
    ctx.clearRect(0,0,dimensions.width,dimensions.height);
    if(!reduceMotion)for(const m of motes){const x=((m.x+time*.00045)%105-3)/100*dimensions.width,y=((m.y+time*.00085)%110-5)/100*dimensions.height;ctx.beginPath();ctx.ellipse(x+Math.sin(time*.0004+m.phase)*18,y,m.size*1.4,m.size*.6,m.phase+time*.0001,0,Math.PI*2);ctx.fillStyle=state.zone==='village'?'rgba(255,226,212,.67)':'rgba(212,241,206,.52)';ctx.fill();}
    animationId=requestAnimationFrame(frame);
  }
  document.addEventListener('visibilitychange',()=>{input.clear();updateAudio();if(document.hidden){cancelAnimationFrame(animationId);save();}else{lastTime=performance.now();animationId=requestAnimationFrame(frame);}});
  render();resize();animationId=requestAnimationFrame(frame);
})();
