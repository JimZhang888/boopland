(function () {
  'use strict';
  const E = window.PaperBeast, I = window.BooplandI18n, A = window.BeastArt;
  const $ = id => document.getElementById(id);
  const t = (key, vars) => I.t('paper-beast.' + key, vars);
  const esc = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SAVE_KEY = 'boopland-paper-beast-v1';
  const { icon } = A;
  $('family').insertAdjacentHTML('afterbegin', icon('tree'));
  $('help').innerHTML = icon('help');
  $('restart').innerHTML = icon('reset');
  document.querySelector('h1').insertAdjacentHTML('afterbegin', icon('sprig'));
  let saved = null, badSave = false, storageOK = true;
  try { const raw = (window.BooplandStorage ?? localStorage).getItem(SAVE_KEY); if (raw) { saved = E.restore(raw); badSave = !saved; } } catch { storageOK = false; }
  let state = saved || E.newGame(20261201), selected = state.roster[0], mode = 'move', chosenSkill = '', rewardChoice = '', pairing = 1;
  let modalKind = '', modalData = null, modalCallback = null, notice = badSave ? t('corrupt') : '';
  const name = b => b ? t('job_' + (b.job || b.kind)) + (b.id > 0 ? ' · ' + String(b.id).padStart(2, '0') : '') : '';
  const current = () => state.phase === 'battle' ? E.unitById(state, selected) : E.beastById(state, selected);
  const activeBeasts = () => state.roster.map(id => E.beastById(state, id));
  const terrainName = k => t(({ '.': 'terrainPlain', '#': 'terrainWall', 'i': 'terrainInk', 'c': 'terrainCover', 'n': 'terrainNest' })[k]);
  function persist() {
    try { (window.BooplandStorage ?? localStorage).setItem(SAVE_KEY, E.serialize(state)); storageOK = true; } catch { storageOK = false; }
  }
  function description(k, beast, compact = false) {
    const sk = E.SKILLS[k], st = beast.maxAp ? beast : { ...beast, ...E.stats(beast) };
    const bits = [t('costRange', { ap: sk.cost, range: E.effectiveRange(st, sk) })];
    if (sk.type === 'hit') bits.push(t('hitEffect', { n: Math.max(1, st.attack + sk.power) }));
    else if (sk.type === 'heal') bits.push(t('healEffect', { n: sk.power + st.heal }));
    else if (sk.type === 'shield') bits.push(t('shieldEffect', { n: sk.power + st.heal }));
    else bits.push(t('jumpEffect'));
    if (sk.area) bits.push(t('areaEffect', { n: sk.area }));
    if (sk.root) bits.push(t('rootEffect'));
    if (sk.stun) bits.push(t('stunEffect'));
    if (sk.push) bits.push(t('pushEffect', { n: sk.push }));
    if (sk.pull) bits.push(t('pullEffect', { n: sk.pull }));
    return bits.join(compact ? ' · ' : ' / ');
  }
  function announce(message, error = false) {
    notice = message; $('notice').textContent = message; $('notice').classList.toggle('error', error);
  }
  function act(fn) {
    const phase = state.phase, result = fn();
    if (!result?.ok) { const key = 'err_' + result?.error; announce(t(key) === 'paper-beast.' + key ? t('err_generic') : t(key), true); return; }
    if (phase !== state.phase) { rewardChoice = ''; mode = 'move'; selected = state.roster[0]; pairing = 1; }
    notice = '';
    persist(); render();
  }
  function portrait(u, tactical = true) {
    const alive = u.hp === undefined || u.hp > 0;
    const st = u.maxHp ? u : E.stats(u);
    const ap = tactical ? `${t('ap')} ${u.ap}/${u.maxAp}` : '';
    const label = [name(u), t('hp') + ' ' + (u.hp ?? st.maxHp), ap].filter(Boolean).join(' · ');
    return `<button class="portrait ${u.id === selected ? 'active' : ''} ${alive ? '' : 'fallen'}" data-select="${u.id}" aria-label="${esc(label)}" aria-pressed="${u.id === selected}" ${alive ? '' : 'disabled'}>${A.svg(u.job)}<strong>${icon('heart')}${u.hp ?? st.maxHp}</strong><span class="p-ap">${ap || '№ ' + String(u.id).padStart(2, '0')}</span></button>`;
  }
  function legend() {
    return `<div class="legend">
      <p><i class="warning-sample"></i>${t('danger')}</p>
      <p><i class="destination"></i>${t('enemyMove')}</p>
      ${['#', 'c', 'n', 'i'].map(k => `<p>${A.terrain(k)}${terrainName(k)}</p>`).join('')}
    </div>`;
  }
  function renderBoard() {
    const b = state.battle, u = current();
    let cells = '';
    for (let y = 0; y < E.H; y++) for (let x = 0; x < E.W; x++) {
      const unit = E.occupied(b, x, y), kind = b.map[y][x];
      const threats = b.intents.filter(i => { const e = E.unitById(state, i.id); return e.hp > 0 && !e.stun && i.tiles.some(p => p.x === x && p.y === y); });
      const destination = b.intents.some(i => { const e = E.unitById(state, i.id); return e.hp > 0 && !e.stun && !e.root && i.dest.x === x && i.dest.y === y && (e.x !== x || e.y !== y); });
      const reachable = mode === 'move' && u && u.ap > 0 && !unit && E.pathTo(b, u, x, y, u.speed);
      const swapping = chosenSkill === 'relay';
      const targetable = mode === 'skill' && u && chosenSkill &&
        !(swapping ? E.canRelay(state, u.id, x, y) : E.canUse(state, u.id, chosenSkill, x, y));
      let impact = '';
      if (targetable && unit && swapping) {
        impact = '+' + Math.min(18 - unit.shield, E.relayGuard(state, u.id, unit.id));
      } else if (targetable && unit && E.SKILLS[chosenSkill].type === 'hit') {
        // Use the battle rules on a copy so cover, armor, shields, pushes
        // and terrain damage are all reflected in the target's HP preview.
        const trial = E.clone(state);
        E.useSkill(trial, u.id, chosenSkill, x, y);
        const remaining = E.unitById(trial, unit.id)?.hp ?? 0;
        impact = '−' + (unit.hp - remaining);
      }
      const danger = threats.reduce((n, i) => n + i.power, 0);
      const label = [t('tile', { x: x + 1, y: y + 1 }), terrainName(kind), unit ? name(unit) + ' ' + t('hp') + ' ' + unit.hp + '/' + unit.maxHp : '', danger ? t('intent', { n: danger }) : '', destination ? t('enemyMove') : '', impact ? t(swapping?'shield':'hp')+' '+impact : ''].filter(Boolean).join(' · ');
      cells += `<button class="cell ${unit?.team || ''} ${unit?.id === selected ? 'selected' : ''} ${reachable ? 'reachable' : ''} ${targetable ? 'targetable' : ''} ${danger ? 'danger' : ''}" data-x="${x}" data-y="${y}" data-terrain="${kind}" aria-label="${esc(label)}" title="${esc(label)}">${A.terrain(kind)}${impact ? `<span class="impact${swapping ? ' relay' : ''}">${impact}</span>` : ''}${destination ? '<span class="destination" aria-hidden="true"></span>' : ''}${unit ? A.svg(unit.job || unit.kind) + `<span class="unit-id">${unit.id > 0 ? unit.id : unit.stun ? '×' : unit.root ? '⌘' : ''}</span><span class="hp-track"><i style="width:${unit.hp / unit.maxHp * 100}%"></i></span>` : ''}${danger ? `<span class="intent-damage">!${danger}</span>` : ''}</button>`;
    }
    const skills = u.skills.map(k => `<option value="${k}" ${chosenSkill === k && mode === 'skill' ? 'selected' : ''}>${esc(t('skill_' + k))} · ${E.SKILLS[k].cost} ${t('ap')}</option>`).join('');
    $('stage').innerHTML = `
      <div class="board-area"><div class="board" role="group" aria-label="${esc(t('chapter' + state.generation))}">${cells}</div></div>
      <aside class="command">
        <div class="roster">${b.units.filter(v => v.team === 'ally').map(v => portrait(v)).join('')}</div>
        <div class="unit-heading"><h2>${esc(name(u))}</h2><button data-details="${u.id}">${t('details')} ›</button></div>
        <div class="unit-stats">
          <span>${icon('heart')}${t('hp')} ${u.hp}/${u.maxHp}</span>
          <span>${icon('shield')}${t('shield')} ${u.shield}</span>
          <span>${icon('steps')}${t('speed')} ${u.speed}</span>
        </div>
        <div class="mode-row">
          <button id="move-mode" class="move-button ${mode === 'move' ? 'mode-active' : ''}" aria-pressed="${mode === 'move'}">${icon('steps')}${t('move')}</button>
          <select id="skill-select" class="${mode === 'skill' ? 'mode-active' : ''}" aria-label="${esc(t('cast'))}"><option value="" ${mode === 'move' ? 'selected' : ''}>${t('cast')}</option>${skills}<option value="relay" ${chosenSkill === 'relay' && mode === 'skill' ? 'selected' : ''} ${b.relayUsed ? 'disabled' : ''}>${esc(t('relay'))} · 1 ${t('ap')}${b.relayUsed ? ' ✓' : ''}</option></select>
        </div>
        <p class="skill-info" id="skill-info">${esc(mode === 'move' ? t('moveTip', { n: u.speed }) : chosenSkill === 'relay' ? t('relayTip') : description(chosenSkill, u))}</p>
        ${legend()}
      </aside>`;
    $('skill-select').onchange = event => { chosenSkill = event.target.value; mode = chosenSkill ? 'skill' : 'move'; notice = ''; render(); };
    $('move-mode').onclick = () => { mode = 'move'; notice = ''; render(); };
    $('primary').textContent = t('endTurn'); $('primary').disabled = false;
    requestAnimationFrame(sizeBoard);
  }
  function picture(title, preview) {
    const scene = preview ? pairDiagram(preview) :
      '<div class="scene" aria-hidden="true"></div>';
    return `<div class="camp-picture">
      <h2>${esc(title)}</h2>${scene}<p>${icon('sprig')}${t('tagline')}</p>
    </div>`;
  }
  function pairDiagram(preview) {
    return `<div class="pair-diagram">${preview.pairs.map((pair, i) => {
      const parents = pair.map(id => E.beastById(state, id));
      const children = preview.children.slice(2 * i, 2 * i + 2);
      return `<div class="pair" role="img" aria-label="${esc(t('pairLabel', { a: name(parents[0]), b: name(parents[1]) }))}">
        <svg viewBox="0 0 220 190" aria-hidden="true">
          <g stroke="#a87840" fill="none" stroke-linecap="round" stroke-width="2">
            <path d="M55 54H165M110 54V108M55 130V119Q55 108 66 108H154Q165 108 165 119V130M50 125L55 130L60 125M160 125L165 130L170 125"/>
            <circle cx="110" cy="54" r="6" fill="#efbe69"/>
          </g>
          ${parents.map((u, j) => A.svg(u.job, `x="${5 + j * 110}" width="100" height="100"`)).join('')}
          ${children.map((u, j) => A.svg(u.job, `x="${26 + j * 110}" y="132" width="58" height="58"`)).join('')}
        </svg>
      </div>`;
    }).join('')}</div>`;
  }
  function campCard(u, child = false) {
    const st = E.stats(u);
    return `<button class="camp-unit" ${child ? 'data-child' : 'data-details'}="${u.id}" aria-label="${esc(name(u))}">${A.svg(u.job)}<strong>${esc(name(u))}</strong><small>${t('hp')} ${st.maxHp} · ${t('attack')} ${st.attack}</small>${child ? '' : `<small>${u.traits.map(k => esc(t('trait_' + k))).join(' / ')}</small>`}</button>`;
  }
  function renderCamp() {
    $('stage').innerHTML = picture(t('location' + state.cleared % 4)) + `<aside class="command camp-command"><h2>${t('camp')}</h2><p>${t('rested')}</p><div class="camp-list">${activeBeasts().map(u => campCard(u)).join('')}</div></aside>`;
    $('primary').textContent = t('start'); $('primary').disabled = false;
  }
  function renderReward() {
    const u = current();
    if (!rewardChoice || u.skills.includes(rewardChoice)) rewardChoice = state.rewards.find(k => !u.skills.includes(k)) || '';
    $('stage').classList.add('reward-stage');
    $('stage').innerHTML = picture(t('location' + ((state.cleared - 1) % 4))) + `<aside class="command camp-command reward-command"><h2>${t('battleWon')}</h2><p>${t('rewardHint')}</p><div class="roster">${activeBeasts().map(v => portrait(v, false)).join('')}</div><div class="reward-options">${state.rewards.map(k => `<button class="reward-option ${k === rewardChoice ? 'chosen' : ''}" data-reward="${k}" ${u.skills.includes(k) ? 'disabled' : ''}><strong>${t('skill_' + k)} ${u.skills.includes(k) ? '· ' + t('known') : ''}</strong><span>${esc(description(k, u, true))}</span></button>`).join('')}</div></aside>`;
    $('primary').textContent = t('learn'); $('primary').disabled = !rewardChoice;
  }
  function renderBreed() {
    const preview = E.offspring(state, pairing), first = E.beastById(state, state.roster[0]);
    $('stage').classList.add('breed-stage');
    $('stage').innerHTML = picture(t('breed'), preview) + `<aside class="command camp-command breed-command"><h2>${t('preview')}</h2><p>${t('breedHint')}</p><label class="partner-select">${esc(t('partner', { name: name(first) }))}<select id="partner-select">${[1, 2, 3].map(i => `<option value="${i}" ${pairing === i ? 'selected' : ''}>${esc(name(E.beastById(state, state.roster[i])))}</option>`).join('')}</select></label><div class="offspring-grid">${preview.children.map(u => campCard(u, true)).join('')}</div><button class="preview-button" id="preview-details">${t('traits')} · ${t('skills')}</button></aside>`;
    $('partner-select').onchange = event => { pairing = Number(event.target.value); render(); };
    $('preview-details').onclick = () => openModal('preview');
    $('primary').textContent = t('confirmBreed'); $('primary').disabled = false;
  }
  function renderResult() {
    const won = state.phase === 'victory';
    $('stage').innerHTML = picture(t('chapter' + state.generation)) + `<aside class="command camp-command result-command"><h2>${t(won ? 'victory' : 'defeat')}</h2><p>${t(won ? 'victoryText' : 'defeatText')}</p><div class="big-stat">${state.cleared} / 12</div><div class="completion-stats"><span>${t('generation', { n: state.generation })}</span><span>${t('family')} · ${state.archive.length}</span></div></aside>`;
    $('primary').textContent = t(won ? 'restart' : 'retry'); $('primary').disabled = false;
  }
  function render() {
    document.title = t('title');
    if (!state.roster.includes(selected)) selected = state.roster[0];
    if (state.phase === 'battle' && !E.unitById(state, selected)?.hp) selected = state.battle.units.find(u => u.team === 'ally' && u.hp > 0)?.id || selected;
    const u = current(); if (u && chosenSkill !== 'relay' && !u.skills.includes(chosenSkill)) chosenSkill = u.skills[0];
    document.body.dataset.phase = state.phase;
    $('chapter').innerHTML = icon('leaf') + esc(t('chapter' + state.generation)) +
      (state.phase === 'battle' ? `<small> · ${esc(t('location' + (state.cleared % 4)))}</small>` : '');
    document.querySelector('.trail').innerHTML = Array.from({ length: 12 }, (_, i) =>
      `<i class="${i < state.cleared ? 'done' : i === state.cleared ? 'next' : ''}"></i>`).join('');
    $('progress').textContent = t('progress', { n: Math.min(12, state.cleared + (state.phase === 'battle' ? 1 : 0)) });
    $('round').innerHTML = state.phase === 'battle' ? icon('time') + esc(t('round', { n: state.battle.round })) : icon('book') + esc(t('generation', { n: state.generation }));
    $('stage').className = 'stage' + (state.phase === 'battle' ? '' : ' nonbattle');
    $('stage').setAttribute('aria-label', t('title'));
    if (state.phase === 'battle') renderBoard();
    else if (state.phase === 'camp') renderCamp();
    else if (state.phase === 'reward') renderReward();
    else if (state.phase === 'breed') renderBreed();
    else renderResult();
    if (!notice && state.phase === 'battle') {
      const last = state.battle.log.at(-1);
      if (last) notice = t('log' + last.kind[0].toUpperCase() + last.kind.slice(1), { a: name(E.unitById(state, last.source)), b: name(E.unitById(state, last.target)), n: last.value });
      else notice = t(mode === 'skill' ? 'targetTip' : 'selectUnit');
    }
    $('notice').textContent = !storageOK ? t('storageFail') : notice || t('saved'); $('notice').classList.remove('error');
    I.apply();
  }
  function sizeBoard() {
    const holder = document.querySelector('.board-area'), board = document.querySelector('.board'); if (!holder || !board) return;
    const style = getComputedStyle(holder), width = holder.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight), height = holder.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
    const cell = Math.min(width / E.W, height / E.H, 133);
    board.style.width = Math.max(0, Math.floor(cell * E.W)) + 'px'; board.style.height = Math.max(0, Math.floor(cell * E.H)) + 'px';
  }
  function detailed(u) {
    const st = E.stats(u);
    return `<div class="detail-hero">${A.svg(u.job)}<div><h3>${esc(name(u))}</h3><p>${t('generation', { n: u.generation })}<br>${t('hp')} ${st.maxHp} · ${t('attack')} ${st.attack} · ${t('speed')} ${st.speed} · ${t('ap')} ${st.maxAp}</p></div></div><p>${t('parents')}: ${u.parents.length ? u.parents.map(id => esc(name(E.beastById(state, id)))).join(' + ') : t('founder')}</p><h3>${t('traits')}</h3>${u.traits.map(k => `<div class="trait-entry"><strong>${t('trait_' + k)}</strong><span>${t('traitDesc_' + k)}</span></div>`).join('')}<h3>${t('genes')} · ${u.genes.join(' / ')}</h3><p class="muted">${t('geneNames')}<br>${t('genesHelp')}</p><h3>${t('skills')}</h3><div class="detail-skills">${u.skills.map(k => `<div><strong>${t('skill_' + k)}</strong>${esc(description(k, u))}</div>`).join('')}</div>`;
  }
  function linksBetween(parents, children) {
    // Each pair has two children. Merge their paths at a single brass pin.
    const paths = [0, 2].map((first, i) => {
      const joint = i * 200 + 100;
      const from = children[first].parents.map(id => 50 + 100 * parents.findIndex(p => p.id === id));
      return `<g stroke="${i ? '#698778' : '#ad7545'}">
        ${from.map(x => `<path d="M${x} 0 C${x} 18 ${joint} 12 ${joint} 32"/>`).join('')}
        <path d="M${joint - 50} 64 Q${joint - 50} 48 ${joint - 28} 48 H${joint + 28} Q${joint + 50} 48 ${joint + 50} 64 M${joint} 32V48"/>
        <circle cx="${joint}" cy="32" r="4" fill="#f6ce81"/>
      </g>`;
    });
    return `<svg class="family-links" preserveAspectRatio="none" viewBox="0 0 400 64" fill="none" stroke-width="1.6" aria-hidden="true">${paths.join('')}</svg>`;
  }
  function familyHTML() {
    const rows = Array.from({ length: state.generation }, (_, i) => state.archive.filter(u => u.generation === i + 1));
    return `<p class="motto">${t('tagline')}</p><div class="family-chart">${rows.map((row, i) => {
      const status = t(i + 1 === state.generation ? 'active' : 'retired');
      return `${i ? linksBetween(rows[i - 1], row) : ''}
        <h3 title="${esc(status)}">${t('generation', { n: i + 1 })}<small>${status}</small></h3>
        <div class="family-cards">${row.map(u => `<button data-details="${u.id}" aria-label="${esc(name(u))}" title="${esc(name(u))}">
          ${A.svg(u.job)}<span>${esc(name(u))}</span><b>№ ${String(u.id).padStart(2, '0')}</b><small>${u.parents.length ? u.parents.join(' + ') : t('founder')}</small>
        </button>`).join('')}</div>`;
    }).join('')}</div>`;
  }
  function guide() {
    const marks = [A.svg('boss'), icon('steps'), icon('star'), '<i class="warning-sample"></i>', icon('book'), icon('tree')];
    return marks.map((mark, i) => `<div class="tutorial-row"><b>${mark}</b><p>${t('tut' + (i + 1))}</p></div>`).join('') + '<div class="tutorial-row"><b>⇄</b><p>' + t('relay') + ' · ' + t('relayTip') + '</p></div>' + legend();
  }
  function openModal(kind, data) {
    $('modal').dataset.kind = kind;
    modalKind = kind; modalData = data;
    let title = '', html = '', actionLabel = t('close'); modalCallback = () => $('modal').close();
    if (kind === 'intro' || kind === 'help') {
      const intro = kind === 'intro';
      title = t(intro ? 'title' : 'tutTitle');
      html = intro ? `
        <p class="motto">${t('tagline')}</p>
        <img class="welcome-art" src="./assets/journey.webp" alt="">
        ${badSave ? `<p class="error">${t('corrupt')}</p>` : ''}
        <div class="intro-tools">
          <label class="seed-field">${icon('leaf')}${t('seed')}<input id="seed-input" value="20261201" maxlength="32" inputmode="text"></label>
          <button id="guide-toggle" aria-expanded="false" aria-controls="intro-guide">${icon('book')}${t('help')}</button>
        </div>
        <div id="intro-guide" hidden>${guide()}</div>` : guide();
      if (intro) {
        actionLabel = t('start'); modalCallback = () => { const seed = $('seed-input').value || '20261201'; state = E.newGame(/^\d+$/.test(seed) ? Number(seed) : seed); selected = 1; $('modal').close(); act(() => E.startBattle(state)); };
      } else actionLabel = t('resume');
    } else if (kind === 'restart') {
      title = t('restart'); html = `<p>${t('restartText')}</p><label class="seed-field">${t('seed')}<input id="seed-input" value="${state.seed}" maxlength="32"></label>`;
      actionLabel = t('restart'); modalCallback = () => { const raw = $('seed-input').value || '20261201'; state = E.newGame(/^\d+$/.test(raw) ? Number(raw) : raw); selected = 1; mode = 'move'; $('modal').close(); act(() => E.startBattle(state)); };
    } else if (kind === 'family') { title = t('family'); html = familyHTML(); }
    else if (kind === 'preview') {
      title = t('preview'); const p = E.offspring(state, pairing);
      html = `<p>${t('breedHint')}</p>${p.pairs.map(pair => `<p>${esc(t('pairLabel', { a: name(E.beastById(state, pair[0])), b: name(E.beastById(state, pair[1])) }))}</p>`).join('')}${p.children.map(u => `<section class="child-detail">${detailed(u)}</section>`).join('')}<p>${t('tut6')}</p>`;
    } else if (kind === 'details') {
      const u = typeof data === 'object' ? data : E.beastById(state, data);
      title = name(u); html = detailed(u);
    } else if (kind === 'enemy') {
      const u = E.unitById(state, data), intent = state.battle.intents.find(i => i.id === data);
      title = name(u); html = `<div class="detail-hero">${A.svg(u.kind)}<p>${t('hp')} ${u.hp}/${u.maxHp}<br>${t('attack')} ${u.attack}<br>${t('speed')} ${u.speed}</p></div><p>${t('costRange', { ap: 0, range: u.range })}</p><p>${u.stun ? t('stunEffect') : u.root ? t('rootEffect') : t('danger')}</p>${intent ? `<p>${t('enemyMove')}: ${intent.dest.x + 1}, ${intent.dest.y + 1}<br>${t('intent', { n: intent.power })}</p>` : ''}`;
    }
    $('modal-title').textContent = title; $('modal-content').innerHTML = html; $('modal-action').textContent = actionLabel; $('modal-content').scrollTop = 0;
    if (kind === 'intro') {
      $('guide-toggle').onclick = () => {
        const rules = $('intro-guide');
        rules.hidden = !rules.hidden;
        $('guide-toggle').setAttribute('aria-expanded', String(!rules.hidden));
        $('modal-content').scrollTop = rules.hidden ? 0 : $('guide-toggle').offsetTop - $('modal-content').offsetTop;
      };
    }
    I.apply($('modal')); if (!$('modal').open) $('modal').showModal();
  }
  $('stage').addEventListener('click', event => {
    const select = event.target.closest('[data-select]');
    if (select) { selected = Number(select.dataset.select); mode = 'move'; rewardChoice = ''; notice = ''; render(); return; }
    const details = event.target.closest('[data-details]'); if (details) { openModal('details', Number(details.dataset.details)); return; }
    const child = event.target.closest('[data-child]'); if (child) { openModal('details', E.offspring(state, pairing).children.find(u => u.id === Number(child.dataset.child))); return; }
    const reward = event.target.closest('[data-reward]'); if (reward) { rewardChoice = reward.dataset.reward; render(); return; }
    const cell = event.target.closest('[data-x]'); if (!cell || state.phase !== 'battle') return;
    const x = Number(cell.dataset.x), y = Number(cell.dataset.y), u = E.occupied(state.battle, x, y);
    if (mode === 'move') {
      if (u?.team === 'ally') { selected = u.id; notice = ''; render(); }
      else if (u) openModal('enemy', u.id);
      else act(() => E.move(state, selected, x, y));
    } else {
      if (chosenSkill === 'relay') {
        act(() => {
          const r = E.relay(state, selected, x, y);
          if (r.ok) { chosenSkill = ''; mode = 'move'; }
          return r;
        });
      } else if (u?.team === 'ally' && E.SKILLS[chosenSkill]?.type === 'hit') { selected = u.id; mode = 'move'; render(); }
      else act(() => E.useSkill(state, selected, chosenSkill, x, y));
    }
  });
  $('modal-content').addEventListener('click', event => { const button = event.target.closest('[data-details]'); if (button) openModal('details', Number(button.dataset.details)); });
  $('primary').onclick = () => {
    if (state.phase === 'battle') act(() => E.endTurn(state));
    else if (state.phase === 'camp') act(() => E.startBattle(state));
    else if (state.phase === 'reward') act(() => E.chooseReward(state, selected, rewardChoice));
    else if (state.phase === 'breed') act(() => E.breed(state, pairing));
    else if (state.phase === 'defeat') { act(() => E.retry(state)); act(() => E.startBattle(state)); }
    else openModal('restart');
  };
  $('help').onclick = () => openModal('help'); $('family').onclick = () => openModal('family'); $('restart').onclick = () => openModal('restart');
  $('modal-close').onclick = () => $('modal').close(); $('modal-action').onclick = () => modalCallback?.();
  $('modal').addEventListener('close', () => { modalKind = ''; modalData = null; });
  window.addEventListener('resize', sizeBoard); new ResizeObserver(sizeBoard).observe($('stage'));
  window.addEventListener('boopland:languagechange', () => { notice = ''; render(); if ($('modal').open) openModal(modalKind, modalData); });
  window.addEventListener('keydown', event => {
    if (event.ctrlKey || event.altKey || event.metaKey || event.repeat) return;
    if ($('modal').open || /INPUT|SELECT|TEXTAREA/.test(event.target.tagName)) return;
    if (/^[1-4]$/.test(event.key)) { const id = state.roster[Number(event.key) - 1]; if (state.phase !== 'battle' || E.unitById(state, id)?.hp) { selected = id; mode = 'move'; render(); } }
    if (event.key.toLowerCase() === 'm' && state.phase === 'battle') { mode = 'move'; render(); }
    if (event.code === 'Space' && state.phase === 'battle' && event.target === document.body) { event.preventDefault(); act(() => E.endTurn(state)); }
  });
  render(); if (!saved) openModal('intro');
  // Read-only snapshots are useful for accessibility inspection and rule/UI verification.
  Object.defineProperty(window, 'PaperBeastGame', { value: Object.freeze({ snapshot: () => E.clone(state), saveKey: SAVE_KEY }) });
})();
