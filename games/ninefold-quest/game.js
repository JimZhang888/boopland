(() => {
  'use strict';
  const E = NineGrid, I = BooplandI18n, $ = id => document.getElementById(id);
  const SAVE = 'boopland-ninefold-quest-v1', BEST = 'boopland-ninefold-quest-best';
  let writable = true;
  const pendingWrites = new Set();
  const read = key => { try { return (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).getItem(key); } catch { writable = false; return null; } };
  const write = (key, value) => { try { (window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage).setItem(key, value); pendingWrites.delete(key); } catch { pendingWrites.add(key); } writable = !pendingWrites.size; };
  const seed = () => { try { return crypto.getRandomValues(new Uint32Array(1))[0]; } catch { return Date.now() >>> 0; } };
  let s = E.restore(read(SAVE)) || E.start(seed());
  let best = Math.max(0, Math.min(100000, Number(read(BEST)) || 0));
  let mode, draft, frames, step;
  const t = (key, values) => I.t('nine.' + key, values);
  const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tr = (key, values) => escape(t(key, values));
  const art = (name, cls = 'event-art') => `<svg class="${cls}" viewBox="0 0 80 80" aria-hidden="true"><use href="#art-${name}"/></svg>`;
  const role = () => s.role || 'classic';
  const ended = () => ['won', 'lost'].includes(s.status);
  const rune = ['◆', '●', '▲'];
  const glyph = { wick: '☀', shell: '◉', amber: '◆', echo: '◎', prism: '△', scale: '◇', home: '⌂', beacon: '☀', sky: '✦', brook:'≈', spire:'★' };


  // Illustrated inventory stamps share a 40-unit drawing grid.
  const stamps = {
    wick: '<path fill="#eca349" d="M21 4C15 14 8 14 11 23Q20 35 29 22Q34 16 21 4Z"/><path fill="#ffe594" d="M20 14Q14 23 20 25Q26 23 20 14Z"/><path fill="#ab6c43" d="M8 26L33 25L30 33Q18 37 10 33Z"/><path d="M6 17l-4-2m30-3 4-3m-3 10 5 2"/>',
    shell: '<path fill="#ebae90" d="M14 32Q1 21 4 15Q4 10 10 11Q10 5 16 7Q20 1 24 7Q31 5 31 12Q38 10 37 18L26 32Z"/><path fill="#fff0cc" d="M13 34L17 29L24 29L29 34Z"/><path d="M10 12l7 15m-1-19 3 17m6-17-3 17m9-13-7 15" stroke="#a76553"/>',
    amber: '<path fill="#d78b3f" d="M6 18L14 6L27 4L34 14L32 27L21 36L11 32Z"/><path fill="#ffca60" d="M7 18L18 12L28 13L30 24L21 29L13 27Z"/><path d="M16 8l2 4m10-7v8m-7 16v6M7 18l6 9" /><path stroke="#fff6c6" stroke-width="3" d="M13 19l6-3"/>',
    echo: '<circle cx="19" cy="8" r="5" fill="#ecc575"/><circle cx="20" cy="31" r="5" fill="#ba7d47"/><path fill="#e6ae56" d="M5 30Q11 23 10 18C12 6 29 7 30 17Q29 24 35 28Q24 32 5 30Z"/><path d="M10 25Q20 28 31 24M4 20q-2-7 2-10m28 2 3 6"/><path stroke="#fff6d0" stroke-width="3" d="M15 19q0-4 4-5"/>',
    prism: '<path fill="#afced0" d="M3 30L18 5L24 5L37 29L32 34L4 34Z"/><path fill="#deede6" d="M4 29L18 5L30 29Z"/><path d="M31 29L24 5m6 24 2 5"/><path stroke="#e39c5a" stroke-width="2.5" d="M2 19l14 2 22-9"/><path stroke="#719e9d" stroke-width="2" d="M17 22l21-1"/>',
    scale: '<path fill="#dfae57" d="M20 4L35 16Q35 32 20 36Q4 30 5 16Z"/><path d="M7 14Q20 32 34 15M9 12Q21 25 31 13M11 27L17 22M15 31L22 23M21 33L31 20" stroke="#a87543"/><path d="M15 13l5-5" stroke="#fff1bc" stroke-width="3"/>',
    brook: '<path fill="#91bdbe" d="M12 4Q-4 26 12 27Q26 27 12 4ZM29 12Q18 28 29 30Q42 29 29 12Z"/><path d="M8 18l2-4m17 9 1-3" stroke="white" stroke-width="3"/><path d="M3 31Q14 35 22 32M14 36Q26 38 36 33" stroke="#517f86"/>',
    spire: '<path fill="#d1ae86" d="M9 35L13 16H27L31 35Z"/><path fill="#7b9ea7" d="M7 17L20 5L33 17Z"/><path fill="#ffce62" d="M20 1L22 5L27 6L23 9L24 14L20 11L16 13L17 9L13 6L18 5Z"/><path d="M17 35V27Q20 20 23 27V35M12 21H27"/>',
    home: '<path fill="#f3d593" d="M8 17H32V34H8Z"/><path fill="#c57850" d="M3 19L19 4L37 18L33 21L19 10L6 22Z"/><path fill="#af8356" d="M16 34V24Q20 18 24 24V34Z"/>',
    sky: '<path fill="#7794a5" d="M3 9L14 5L28 9L37 6V31L27 35L13 31L3 34Z"/><path d="M13 7V31M28 9V34" opacity=".5"/><path d="M7 26L16 16L24 23L33 14" stroke="#fff4be" stroke-dasharray="2 2"/><g fill="#ffe08f"><circle cx="7" cy="26" r="3"/><circle cx="16" cy="16" r="3"/><circle cx="24" cy="23" r="3"/><circle cx="33" cy="14" r="3"/></g>'
  };
  function stamp(key) {
    if (key === 'beacon') return art('lamp','stamp');
    return Object.hasOwn(stamps,key) ? '<svg class="stamp" viewBox="0 0 40 40" aria-hidden="true">'+stamps[key]+'</svg>' : '';
  }
  // A little owl wearing the chosen guild's scarf and hat.
  function owl(job, mood = '') {
    const colors = { scout: '#507e8b', herbalist: '#64834f', keeper: '#b75e41', classic: '#987044' };
    const hat = {
      scout: '<path fill="#608398" d="M20 30Q36 15 40 3L51 15L65 22L59 31Q39 23 20 30Z"/><path fill="#ffdb83" d="M42 11l2 5 6 1-5 3 1 5-5-3-4 2 1-5-4-3 6-1Z"/>',
      herbalist: '<path fill="#91a875" d="M21 30Q19 18 31 16Q39 6 52 15Q65 13 60 26Z"/><path fill="#9bac5a" d="M45 16Q42 4 56 2Q56 14 45 16Z"/><path fill="#e69d61" d="M32 16q-9-4-4-9q5-5 9 2q8-2 6 4q0 5-11 3"/>',
      keeper: '<path fill="#d98e59" d="M18 27Q19 11 35 10Q56 5 61 24L60 29Z"/><path fill="#edc485" d="M19 21Q43 15 60 21L64 29Q41 23 15 31Z"/><circle cx="42" cy="20" r="8" fill="#ffe6a2"/><path d="M38 19l4-4" stroke="white"/>',
      classic: ''
    };
    return `<svg class="owl ${mood}" viewBox="0 0 86 88" aria-hidden="true">
      <ellipse cx="41" cy="80" rx="31" ry="4" fill="#94622c" opacity=".16" stroke="none"/>
      <g stroke="#694a37" stroke-width="1.45" fill="#da9f68">
        <path d="M22 46C4 75 22 79 38 79Q68 79 61 49" fill="#edbd7e"/>
        <path fill="#ffe8bb" d="M27 72Q25 48 46 53Q59 57 57 74Q40 84 27 72Z"/>
        <path d="M33 63l3 3 3-3m5 4 3 3 3-4m-14 4 3 3 3-2" fill="none" stroke="#b28560"/>
        <path fill="#e6a34e" d="M24 80q2-11 10-2l-2 5-4-2-4 2Zm22 1q3-11 10-3l-1 5-5-2-4 2Z"/>
        <path fill="${colors[job]}" d="M27 52L9 64L7 56L2 52L21 43M18 44Q38 54 61 43L61 53Q41 66 17 54Z"/>
        <path d="M22 52Q42 58 57 51" fill="none" stroke="#ffe8bd" stroke-dasharray="3 3"/>
        <path d="M21 54Q5 60 17 74L22 72L25 70Q34 62 21 54Z"/>
        <path d="M55 55Q60 49 67 52L78 43Q83 51 78 57Q64 75 55 60Z" class="wing"/>
        <path d="M17 68l4-6m0 7 3-4m-7-10-2 4M21 76l4-2" fill="none" stroke="#98613d" stroke-width="1"/><g class="face">
          <path d="M14 25L10 10Q19 12 27 20Q41 15 54 20L70 10L67 27Q78 53 43 55Q9 55 14 25Z"/>
          <path d="M15 16l3 7 3-3m41 0 5-5-2 8" stroke="#945331"/>
          <path fill="#fff0cc" d="M42 51C8 58 12 11 42 31C70 11 78 55 42 51Z" stroke="#af7146"/>
          <path d="M18 33l3-3m-4 7 2-2m44-4 3 2m-4-6 4 3M27 48l4 2m20 0 5-2" fill="none" stroke="#c28657" stroke-width=".9"/><g class="eyes" fill="#473830"><ellipse cx="32" cy="37" rx="4.1" ry="5"/><ellipse cx="55" cy="37" rx="4" ry="5"/>
            <g fill="white" stroke="none"><circle cx="33" cy="35" r="1.8"/><circle cx="56" cy="35" r="1.8"/></g>
          </g>
          <path class="lids" fill="none" d="M27 39q4-6 9 0M50 39q4-6 9 0"/>
          <path fill="#eba547" d="M39 41Q43 37 47 41L43 46Z"/>
          <path d="M24 44h4m30 0h4" stroke="#e49c7c" stroke-width="3"/>
          ${hat[job]}
        </g>
      </g>
    </svg>`;
  }
  const hero = (icon, title, eyebrow = t('notes')) => `<div class="event-hero">${icon.startsWith('<') ? icon : art(icon)}<div><div class="event-eyebrow">${escape(eyebrow)}</div><h2 class="event-title">${escape(title)}</h2></div></div>`;
  const desc = text => `<p class="event-desc">${escape(text)}</p>`;
  const choice = (action, label, detail = '', primary = false, enabled = true, risky = false) =>
    `<button class="choice${primary ? ' primary' : ''}${risky ? ' danger' : ''}" data-action="${action}" ${enabled ? '' : 'disabled'}><span>${stamp(action)}${risky ? '⚠ ' : ''}${escape(label)}</span>${detail ? `<small>${escape(detail)}</small>` : ''}</button>`;
  const actions = (items, cls = '') => `<div class="actions ${cls}">${items.join('')}</div>`;
  const requirements = () => `${t('beacon')} · ${t('light')} ≥5 + ${t('potion', {n:2})}　 ${t('sky')} · ★ ≥3`;
  const names = (state, i) => E.clue(state, i).map(k => t(k)).join(' / ');
  const current = () => s.tiles[s.pending];
  function details() {
    if (ended()) {
      const outcome = s.ending || s.status;
      const last = s.moves?.at(-1);
      const why = s.status === 'lost' && last ? `#${last[0]+1} · ${t(s.tiles[last[0]].type)} · ${t(last[1])} → ♥ 0` : t(outcome + (s.ending ? 'Info' : 'Desc'));
      return hero(owl(role(), s.status)+stamp(outcome), t(outcome), s.moves ? t('seed')+' '+s.origin : t('classic')) + desc(why) +
        `<div class="result"><strong>${E.score(s)}</strong> ${tr('resultFloors',{n:s.cleared})} · ${tr('resultTiles',{n:s.explored})}</div>` +
        actions([s.version === 2 ? choice('retry',t('retry'),'',true) : '', choice('setup',t('setup'))]);
    }
    if (s.status === 'upgrade') return hero('flag', t('upgrade')) + desc(t('upgradeDesc')) +
      actions(E.choices(s).map((a, i) => choice(a, t(a), t(a+'Bonus'), !i)));
    if (s.status !== 'playing') {
      const ending = s.status === 'ending';
      const head = hero(owl(role(),'won'), t(s.status), `★ ${E.stars(s)} · ${t('floor',{n:s.floor})}`);
      return head + (s.status === 'relic' ? '' : desc(requirements()+' · ★ '+E.stars(s))) +
        actions(E.choices(s).map(a => choice(a, t(a), ending ? '' : t(a+'Info'))), s.status);
    }
    const tile = current();
    if (!tile) {
      const ready = E.resolved(s) >= E.goal(s);
      const msg = ready ? t('guardianReady') + (E.journey(s) ? ' '+t('soften') : '') : E.journey(s) ? t('first',{n:E.goal(s)}) : t('idleDesc');
      return hero(owl(role()), t(role()),t('floor',{n:s.floor})) + desc(msg) +
        `<div class="idle-hint">${tr(role()+'Info')}</div>`;
    }
    let title = t(tile.type), icon = tile.type, text = '', extra = '', tips = {}, danger = {};
    if (!tile.open) {
      const cost = E.fogCost(s,s.pending);
      title = names(s, s.pending);
      icon = tile.known ? tile.type : 'fog';
      text = tile.known ? t('known') : t('pairHint',{n:tile.twin+1});
      tips.open = cost.dark ? t('damage',{n:4}) : t('light')+' −1';
      tips.scan = t('free');
      if (E.can(s,'relay')) {
        tips.relay = t('power') + ' −1';
        text = t('carryHint',{n:tile.twin+1});
      }
      danger.open = s.hp <= cost.dark + cost.risk;
    } else if (tile.type === 'enemy' || tile.type === 'boss') {
      const normal = E.combat(s,tile), power = E.combat(s,tile,true);
      text = t(tile.type === 'boss' && E.journey(s) ? 'soften' : 'fightDesc');
      extra = `<div class="combat-preview"><span>${tr('foeStats',normal)}</span><span>+${normal.gold} ${tr('gold')}</span></div>`;
      tips.fight = t('damage',{n:normal.damage});
      tips.power = s.focus ? t('damage',{n:power.damage}) : t('spent');
      danger.fight = normal.damage >= s.hp;
      danger.power = s.focus && power.damage >= s.hp;
    } else if (tile.type === 'camp') {
      text = t(E.journey(s) ? 'campInfo' : 'restDesc');
      tips.rest = t('heal7') + (s.relics?.includes('wick') ? ' · '+ t('light')+' +2' : '');
      tips.refill = t('light')+' +2';
    } else if (tile.type === 'spring') {
      text = s.role === 'herbalist' ? t('herbalistInfo') : t('springDesc');
      tips = { drink:t('heal16'), bottle:t(s.role === 'herbalist' ? 'twoBottles' : 'plusPotion') };
    } else if (tile.type === 'trap') {
      const n = E.thornCost(s);
      text = t('trapDesc',{n});
      tips = { risk:t('gold15'), careful:t('gold4') };
      danger.risk = n >= s.hp;
    } else if (tile.type === 'event') {
      title = t('event'+tile.variant);
      text = t('eventDesc'+tile.variant);
      tips.accept = t(tile.variant === 1 ? 'price8' : 'offer'+tile.variant);
      danger.accept = [0,2].includes(tile.variant) && s.hp <= 4;
    } else if (tile.type === 'merchant') {
      text = t('merchantDesc');
      tips = { buyPotion:t('price7'), buyBlade:t('price10') };
    }
    return hero(icon,title,'#'+(s.pending+1)+' · '+t('floor',{n:s.floor})) + desc(text) + extra + actions(E.choices(s).map((a,i) =>
      choice(a,t(a)+(a === 'power' && s.focus > 1 ? ' ×2' : ''),tips[a],!i,E.can(s,a),danger[a])));
  }
  function board(state, mini = false) {
    return state.tiles.map((tile,i) => {
      const locked = tile.type === 'boss' && E.resolved(state) < E.goal(state);
      const name = tile.open && tile.type === 'event' ? t('event'+tile.variant) : names(state,i);
      const hint = !tile.open && E.journey(state);
      const pair = hint && !tile.known;
      const selected = state.pending === i;
      const twin = state.tiles[state.pending]?.twin === i;
      const artName = tile.open || tile.known ? tile.type : 'fog';
      const stateName = tile.done ? t('cleared') : locked ? t('lockedBadge') : tile.open ? t('readyBadge') : pair ? t('pairHint',{n:tile.twin+1}) : t('fog');
      const badge = tile.type === 'boss' && !tile.done ? locked ? E.resolved(state)+'/'+E.goal(state) : '✓' : '';
      const label = pair ? E.clue(state,i).map(k => art(k,'clue-icon')).join('<i>/</i>') : (tile.open || tile.known) ? `<span class="long">${escape(name)}</span><span class="short">${tr("short"+tile.type)}</span>` : escape(name);
      if (mini) return `<span class="mini-tile ${tile.done?'done':''} ${selected?'marked':''}">${art(artName)}${pair?rune[tile.rune]:''}</span>`;
      return `<button class="tile ${tile.open?'open '+tile.type:''} ${tile.known&&!tile.open?'known':''} ${tile.done?'done':''} ${selected?'selected':''} ${twin?'twin':''}"
          data-tile="${i}" ${tile.done || state.status !== 'playing' ? 'disabled':''}
          aria-label="${tr('tileLabel',{n:i+1,name,state:stateName})}" aria-pressed="${selected}">
        <span class="tile-number">${i+1}</span>
        ${art(artName,'tile-art')}
        <span class="tile-label ${pair?'pair':''}">${label}</span>
        ${badge ? `<span class="tile-badge ${locked?'':'ready'}">${badge}</span>` : ''}
        ${pair ? `<b class="rune r${tile.rune}">${rune[tile.rune]}</b>` : hint ? '<b class="rune">✧</b>' : ''}
      </button>`;
    }).join('');
  }
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function animate(node, keyframes) {
    if (!motion.matches) node?.animate(keyframes,{duration:310,easing:'ease-out'});
  }
  function render() {
    const active = document.activeElement?.dataset || {};
    const field = document.querySelector('.field-notes');
    field.classList.toggle('combat',!!current()?.open && ['enemy','boss'].includes(current().type));
    field.classList.toggle('idle', !current() && s.status === 'playing');
    field.classList.toggle('result-view', ended());
    field.scrollTop = 0;
    document.title = t('title') + ' · Boopland';
    $('lamp').hidden = !E.journey(s);
    $('health-value').textContent = s.hp + '/' + s.maxHp;
    $('health-fill').style.width = s.hp/s.maxHp*100 + '%';
    $('health-fill').style.background = s.hp/s.maxHp < .3 ? '#b45d44' : '#859969';
    for (const [key,n] of Object.entries({'attack-value':E.strength(s),'armor-value':E.armor(s),'gold-value':s.gold,light:s.light || 0})) {
      $(key).textContent = n;
    }
    $('floor-number').textContent = String(s.floor).padStart(2,'0');
    $('biome').textContent = t('biome'+s.floor) + (s.routes?.length ? ' · '+glyph[s.route] : '');
    $('weather').textContent = t(s.weather);
    $('weather').title = t(s.weather+'Desc');
    $('floor-label').textContent = t('floor',{n:s.floor});
    $('exploration').textContent = t('exploration',{n:E.resolved(s)});
    $('journey').innerHTML = Array.from({length:5},(_,i) => `<i class="${i<s.cleared?'passed':i===s.floor-1?'current':''}"></i>`).join('');
    $('gear').textContent = [s.pending !== null ? t(role()) : '',...(s.relics||[]).map(k=>glyph[k]+' '+t(k))].filter(Boolean).join(' · ');
    $('board').innerHTML = board(s);
    $('event-panel').innerHTML = details();
    $('recent-note').textContent = s.message.key === 'first' ? t(s.weather+'Desc') : t(s.message.key,s.message.values);
    $('potion-label').textContent = t('potion',{n:s.potions});
    $('potion').title = t('potionHint');
    $('potion').setAttribute('aria-label',$('potion-label').textContent+' · '+t('potionHint'));
    $('potion').disabled = s.status !== 'playing' || !s.potions || s.hp === s.maxHp;
    if (ended()) {
      best = Math.max(best,E.score(s));
      write(BEST,String(best));
      if (s.ending) write(SAVE+'-'+s.ending,'1');
    }
    write(SAVE,JSON.stringify(s));
    $('best').textContent = writable ? t('best',{n:best}) : t('stored');
    $('journal').textContent = (writable?'':'! ')+t('journal');
    if ($('modal').open) renderModal();
    else if (active.tile !== undefined || active.action) {
      const button = active.tile !== undefined ? document.querySelector(`[data-tile="${active.tile}"]:enabled`) :
        document.querySelector(`#event-panel [data-action="${active.action}"]:enabled`);
      (button || document.querySelector('#event-panel button:enabled, #board button:enabled'))?.focus({preventScroll:true});
    }
  }
  function commit(key, index) {
    const old = { hp:s.hp, gold:s.gold, light:s.light, potions:s.potions, index:s.pending };
    E.command(s,key,index);
    if (s.message.key === 'locked' && key === 'select' && index === 1) s.pending = null;
    render();
    if (key === 'open' || key === 'scan' || key === 'relay' || key === 'select') {
      const i = key === 'select' ? index : old.index;
      animate(document.querySelector(`[data-tile="${i}"] .tile-art`),[
        {transform:'scale(.65) translateY(5px)',opacity:.4},{transform:'scale(1.1)'},{transform:'none',opacity:1}]);
    }
    for (const [k,id] of Object.entries({hp:'health-value',gold:'gold-value',light:'light',potions:'potion-label'})) {
      if (old[k] !== s[k]) {
        const diff = s[k]-old[k];
        const node = $(id);
        animate(node,[{transform:'translateY(3px)',color:diff<0?'#ac3f23':'#46763b'},{transform:'none'}]);
        if (!motion.matches) {
          const num = document.createElement('i');
          num.className = 'delta'+(diff<0?' minus':'');
          num.textContent = (diff>0?'+':'')+diff;
          node.append(num);
          setTimeout(()=>num.remove(),850);
        }
      }
    }
  }
  const title = key => `<h2 id="dialog-title">${tr(key)}</h2>`;
  const paragraph = key => `<p>${tr(key)}</p>`;
  function logbook() {
    const intro = title('journal') + `<p>${writable?'':tr('stored')+' · '}${tr('best',{n:best})} · ${tr('score')} ${E.score(s)}</p>`;
    if (!s.moves) return intro + paragraph('classicInfo') + choice('close',t('resume'));
    const {state,key,index} = frames[step];
    const info = [role(),...s.relics].map(k=>`<p><b>${stamp(k)} ${tr(k)}</b> · ${tr(k+'Info')}</p>`).join('');
    const endings = E.journey(s) ? `<p>${['home','beacon','sky'].map(k=>(read(SAVE+'-'+k)?'✓ ':'○ ')+tr(k)).join(' · ')}<br>${escape(requirements())} · ★ ${E.stars(s)}</p>` : '';
    const what = key ? (index !== null ? `#${index+1} · ${tr(state.tiles[index].type)} · ` : '')+
      (key === 'potion' ? tr('potionHint') : tr(key==='select'?'open':key)) : tr(role());
    return intro + `<div class="replay">
      <div class="snapshot">${board(state,true)}</div>
      <div><b>${tr('floor',{n:state.floor})} ${glyph[state.route]||''}</b>
      <p>${what}</p>♥ ${state.hp}/${state.maxHp} · ${tr('gold')} ${state.gold}<br>
      ${tr('potion',{n:state.potions})} ${E.journey(state)?' · '+tr('light')+' '+state.light:''}
      <br>${tr('attack')} ${E.strength(state)} · ${tr('armor')} ${E.armor(state)}</div>
    </div>
    <div class="scrub">${choice('previous','← '+t('previous'),'',false,step>0)}
      <strong>${step} / ${s.moves.length}</strong>${choice('next',t('next')+' →','',false,step<s.moves.length)}</div>
    <input type="range" id="step" aria-label="${tr('journal')}" min="0" max="${s.moves.length}" value="${step}">
    <p>${tr('seed')} <b>${s.origin}</b> · ${s.routes.map(k=>tr(k)).join(' → ')}</p>
    ${info}${endings}${choice('setup',t('setup'),'',true)}${choice('close',t('resume'))}`;
  }
  function renderModal() {
    let html;
    const prev = document.activeElement;
    if (mode === 'help') {
      const rules = E.journey(s) ? ['pairRule','relayRule','campInfo','rule2','soften','finishRule','brookInfo','spireInfo','points'] : ['rule1','rule2','rule3'];
      html = title('help') + (E.journey(s) ? desc(t('first',{n:E.goal(s)}))+desc(requirements()) : '') +
        rules.map((k,i)=>`<div class="help-step"><strong>0${i+1}</strong>${paragraph(k)}${k.endsWith("Info")?stamp(k.slice(0,-4)):""}</div>`).join('') +
        paragraph(s.weather+'Desc')+paragraph('keyboard')+choice('close',t('resume'),'',true);
    } else if (mode === 'pause') {
      html = title('pause') + hero(owl(role(),'lost'), t('biome'+s.floor), t('floor',{n:s.floor})) +
        paragraph(writable?'keyboard':'stored') + choice('close',t('resume'),'',true);
    } else if (mode === 'setup') {
      html = title('setup')+`<div class="jobs">${E.roles.map(k=>`<button class="job" data-job="${k}" aria-pressed="${k===draft.job}">${owl(k)}${tr(k)}</button>`).join('')}</div>
        <p id="job-info">${tr(draft.job+'Info')}</p>
        <label for="seed">${tr('seed')}</label>
        <div class="seed-row"><input id="seed" type="text" inputmode="numeric" value="${escape(draft.seed)}">
        ${choice('random',t('random'))}</div><p id="invalid" role="alert"></p>` +
        (ended() ? '' : paragraph('restartDesc')) + choice('new',t('restart'),'',true)+choice('close',t('cancel'));
    } else if (mode === 'lethal') {
      html = title(draft.damage == null ? 'confirmRisk' : 'lethal') + choice('close',t('cancel'),'',true) + choice('confirm',t(draft.key),draft.damage == null ? '' : t('damage',{n:draft.damage}),false,true,true);
    } else if (mode === 'journal') html = logbook();
    $('modal-content').innerHTML = html;
    if (prev?.id === 'step') $('step')?.focus({preventScroll:true});
    else if (prev?.dataset.action) $('modal-content').querySelector(`[data-action="${prev.dataset.action}"]:enabled`)?.focus({preventScroll:true});
  }
  function show(kind) {
    mode = kind;
    if (kind === 'setup') draft = {job:role(),seed:ended()?seed():s.origin??seed()};
    if (kind === 'journal' && s.moves) {
      frames = [];
      E.replay(s,(state,key,index)=>frames.push({state:JSON.parse(JSON.stringify(state)),key,index}));
      step = frames.length-1;
    }
    renderModal();
    if (!$('modal').open) $('modal').showModal();
    $('modal').scrollTop = 0;
  }
  function newGame(origin,job) {
    s = E.start(origin,job);
    $('modal').close();
    render();
  }
  function action(e) {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const key = b.dataset.action;
    if (b.dataset.job) {
      draft.job = b.dataset.job;
      renderModal();
      document.querySelector('[aria-pressed="true"].job').focus({preventScroll:true});
    } else if (key === 'new') {
      const value = $('seed').value.trim();
      if (!/^\d{1,10}$/.test(value) || Number(value)>4294967295) {
        $('invalid').textContent = t('invalid');
        $('seed').focus();
        return;
      }
      newGame(Number(value),draft.job);
    } else if (key === 'random') {
      draft.seed = seed();
      renderModal();
    } else if (key === 'setup') show('setup');
    else if (key === 'close') $('modal').close();
    else if (key === 'retry') newGame(s.origin,role());
    else if (key === 'previous' || key === 'next') {
      step += key === 'next' ? 1 : -1;
      renderModal();
    } else if (key === 'confirm') {
      $('modal').close();
      commit(draft.key);
    } else if (b.classList.contains('danger') ) {
      draft = {key,damage:['fight','power'].includes(key) ? E.combat(s,current(),key==='power').damage : null};
      show('lethal');
    } else commit(key);
  }
  $('board').addEventListener('click', e => {
    const b = e.target.closest('[data-tile]');
    if (b && !b.disabled) commit('select',Number(b.dataset.tile));
  });
  $('event-panel').addEventListener('click',action);
  $('modal-content').addEventListener('click',action);
  $('modal-content').addEventListener('input',e=>{ if(e.target.id==='seed') draft.seed = e.target.value; });
  $('modal-content').addEventListener('change',e=>{ if(e.target.id==='step') { step = Number(e.target.value); renderModal(); } });
  $('help').onclick = () => show('help');
  $('pause').onclick = () => show('pause');
  $('restart').onclick = () => show('setup');
  $('journal').onclick = () => show('journal');
  $('potion').onclick = () => commit('potion');
  document.addEventListener('keydown',e=>{
    if ($('modal').open || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    if (/^[1-9]$/.test(e.key)) { e.preventDefault(); commit('select',Number(e.key)-1); }
    if (e.key.toLowerCase() === 'h') { e.preventDefault(); commit('potion'); }
    if (e.key.toLowerCase() === 'p') show('pause');
    if (e.key === 'Escape') { s.pending = null; render(); }
  });
  window.addEventListener('boopland:languagechange',render);
  // Every action saves immediately. A closing tab must not overwrite a newer run.
  render();
})();
