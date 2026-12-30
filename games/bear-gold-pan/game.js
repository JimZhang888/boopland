(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const { clamp, restore, fresh, total, thresholds, finds, wash, unlocked } = Prospect;
  const { icon, draw } = BearArt;
  const t = (key, values) => BooplandI18n.t('bear-gold-pan.' + key, values);
  const stars = (n) => '★'.repeat(n) + '☆'.repeat(3 - n);
  const weight = (n) => (n / 100).toFixed(2);
  const canvas = $('#pan'),
    dialog = $('dialog'),
    content = $('.content'),
    foot = $('.foot');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const key = 'boopland:bear-gold-pan:1';
  const tabSave = window.BooplandProgress({
    merge(next, other, before) {
      const latest = restore(other);
      const same = (a,b) => JSON.stringify(a) === JSON.stringify(b);
      const change = (a,b,c) => b + Math.max(0, a - (c || 0));
      const keptZone = next.zone === before.zone && same(next.pans, before.pans) && same(next.visits, before.visits);
      next.grams = change(next.grams, latest.grams, before.grams);
      next.best = Math.max(next.best, latest.best);
      next.count = next.count.map((n,i) => change(n, latest.count[i], before.count?.[i]));
      next.stars = next.stars.map((n,i) => Math.max(n, latest.stars[i]));
      next.visits = next.visits.map((n,i) => change(n, latest.visits[i], before.visits?.[i]));
      if (same(next.shelf,before.shelf)) next.shelf = latest.shelf;
      next.count.forEach((n,i) => {
        if (n && !next.shelf.includes(i)) next.shelf[next.shelf.indexOf(null)] = i;
      });
      next.pans.forEach((pan,i) => {
        if (same(pan,before.pans?.[i])) next.pans[i] = latest.pans[i];
      });
      if (keptZone) next.zone = latest.zone;
    }
  });
  function load() {
    try {
      return restore(JSON.parse(tabSave.getItem(key)));
    } catch {
      return restore();
    }
  }
  const state = load();
  let p = state.pans[state.zone],
    pieces = finds(p),
    mode = '',
    chosen = -1,
    popup = '',
    lastHint = '';
  const world = {},
    flow = { x: 0, y: 0, energy: 0, spin: 0, spill: 0, pour: 0, rough: false };
  let finger,
    timer,
    flash,
    dirty = false,
    clock = 0,
    last = 0,
    frame,
    idle = 0;
  function save() {
    clearTimeout(timer);
    try {
      tabSave.setItem(key, JSON.stringify(state));
      $('#offline').hidden = true;
    } catch {
      $('#offline').hidden = false;
    }
    dirty = false;
  }
  function changed() {
    if (!dirty) timer = setTimeout(save, 650);
    dirty = true;
  }

  // Non-musical effects: short filtered noise bursts for gravel, splashes and clinks.
  let audio,
    buffer,
    lastWash = -Infinity;
  function fx(kind) {
    if (!state.sound || document.hidden || !window.AudioContext) return;
    try {
      if (!audio) {
        audio = new AudioContext();
        buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.42), audio.sampleRate);
        const samples = buffer.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      }
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      const now = audio.currentTime,
        hit = kind === 'hit',
        pour = kind === 'pour';
      if (!hit && !pour && now - lastWash < 0.125) return;
      lastWash = now;
      const src = audio.createBufferSource(),
        filter = audio.createBiquadFilter(),
        volume = audio.createGain();
      src.buffer = buffer;
      filter.type = 'bandpass';
      filter.frequency.value = hit ? 3650 : pour ? 730 : 460 + Math.random() * 260;
      filter.Q.value = hit ? 28 : 1.6;
      const duration = hit ? 0.12 : pour ? 0.4 : 0.19;
      if (!hit) filter.frequency.linearRampToValueAtTime(pour ? 1700 : 280, now + duration);
      volume.gain.value = 0;
      volume.gain.linearRampToValueAtTime(hit ? 0.74 : pour ? 0.19 : 0.085, now + (hit ? 0.004 : 0.038));
      volume.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      src.connect(filter).connect(volume).connect(audio.destination);
      src.start();
      src.stop(now + duration);
    } catch {
      /* Play silently on browsers without audio output. */
    }
  }
  function size() {
    const { width: w, height: h } = $('#stage').getBoundingClientRect();
    if (!w || !h) return;
    world.h = clamp((660 * h) / w, 720, 882);
    world.ry = 204 + (world.h - 720) / 2;
    world.cy = 450 + (world.h - 720) / 2;
    const scale = Math.min(w / 660, h / world.h);
    const dpr = Math.min(2.5, devicePixelRatio || 1);
    canvas.style.width = 660 * scale + 'px';
    canvas.style.height = world.h * scale + 'px';
    canvas.width = Math.ceil(660 * scale * dpr);
    canvas.height = Math.ceil(world.h * scale * dpr);
    paint();
  }
  function paint() {
    if (world.h) draw(canvas, world, p, state.zone, pieces, flow, clock, finger);
  }
  function picture(id, width = 94) {
    const el = document.createElement('canvas');
    el.width = el.height = width;
    icon(el, id);
    return el;
  }
  function button(label, action, style) {
    const el = document.createElement('button');
    if (style) el.className = style;
    el.textContent = label;
    el.onclick = action;
    return el;
  }
  const signs = {
    start: 'M17 16q-4-3-6 1t5 5c10 0 10-14 0-15C-1 6-2 29 16 29q9 0 13-10m-6 3 6-3 1 6',
    tip: 'M4 25 26 5M14 6l12-1-1 12M11 29l18-16',
    shake: 'M3 16h26M10 9l-7 7 7 7m12-14 7 7-7 7',
    dry: 'M16 3C4 16 3 27 16 29 29 28 29 17 16 3ZM10 19q0 4 4 5',
    nice: 'm4 17 8 8L28 7',
    rough: 'M16 5v14m0 7v1'
  };
  function hint() {
    if (p.water <= Prospect.lowWater) return 'dry';
    if (finger) {
      if (Math.abs(finger.turn) >= Math.PI) return 'flush';
      if (finger.r > .16 && finger.r < Prospect.band(state.zone).inner) return 'swirl';
      if (finger.r >= Prospect.band(state.zone).outer) return 'rough';
      if (!Prospect.onTarget(p, state.zone, finger.r)) return 'wider';
      return 'nice';
    }
    if (flow.pour > 0.28) return 'full';
    if (p.loose >= 8) return 'tip';
    if (p.clean >= 72) return 'last';
    if ((state.zone === 1 || p.clean > 2) && p.loose < 3) return 'shake';
    return 'start';
  }

  // Rounding up could show a reached goal while the actual award is one star lower.
  function quality(done, force) {
    const el = $(done ? '#grade' : '#quality');
    const n = Math.floor(p.finesse);
    if (!force && el.dataset.value === String(n)) return;
    el.dataset.value = n;
    const grade = Prospect.rating(p);
    el.querySelector('b').textContent = t('quality', { n });
    el.querySelector('span').textContent = grade === 3 ? t('master') :
      t('target', { n: Prospect.goals[grade - 1], stars: '★'.repeat(grade + 1) });
    el.classList.toggle('master', grade === 3);
  }
  function meters(force = false) {
    quality(false, force);
    const k = hint();
    if (k !== lastHint || force) {
      $('.prompt path').setAttribute('d', signs[k] || signs.start);
      $('.prompt b').textContent = t(k);
      lastHint = k;
    }
    const percent = Math.floor(p.clean) + '%';
    if (force || $('#percent').textContent !== percent) {
      $('#layer').textContent = t('layer' + (p.clean < 35 ? 0 : p.clean < 72 ? 1 : 2));
      $('#percent').textContent = percent;
    }
    $('.track i').style.width = p.clean + p.loose + '%';
    $('.track em').style.width = p.clean + '%';
    $('#fill').style.setProperty('--amount', p.water + '%');
    $('#fill').classList.toggle('low', p.water <= Prospect.lowWater);
    $('#fill').setAttribute('aria-label', t('fill') + ' ' + Math.ceil(p.water) + '%');
  }
  function displayFinds() {
    $('.finds').replaceChildren(
      ...pieces.map((f) => {
        const slot = document.createElement('span');
        if (f.at <= p.clean) {
          slot.append(picture(f.id));
          slot.title = t('item' + f.id);
          slot.setAttribute('aria-label', slot.title);
        } else slot.textContent = '?';
        return slot;
      })
    );
  }
  function refresh() {
    const done = p.clean === 100;
    $('#gold strong').textContent = weight(state.grams) + ' g';
    $('#gold').title = t('best') + ' ' + weight(state.best) + ' g';
    $('#cabinet b').textContent = state.count.filter(Boolean).length + '/18';
    $('#cabinet').setAttribute('aria-label', t('cabinet') + ' ' + $('#cabinet b').textContent);
    $('#map b').textContent = t('zone' + state.zone);
    $('#map').setAttribute('aria-label', t('map') + ' · ' + t('zone' + state.zone));
    icon($('#map canvas'), 'z' + state.zone);
    $('#sound').setAttribute('aria-pressed', state.sound);
    $('#sound').title = t(state.sound ? 'mute' : 'sound');
    $('#sound').setAttribute('aria-label', $('#sound').title);
    $('#play').hidden = done;
    $('#reward').hidden = !done;
    canvas.style.cursor = done ? 'default' : '';
    if (!done) {
      meters(true);
      displayFinds();
    } else {
      quality(true, true);
      const earned = pieces.reduce((sum, f) => sum + f.gold, p.bonus);
      $('.prize small').textContent =
        stars(Prospect.rating(p)) + ' · ' + t(p.novel ? 'new' : p.best ? 'record' : 'found');
      $('.prize h2').textContent = t('item' + p.item);
      icon($('.prize canvas'), p.item);
      $('#reward p').textContent =
        '+' +
        weight(earned) +
        ' g · ' +
        t('bonus', { g: weight(p.bonus) }) +
        (p.crab ? ' · ' + t('item2') : '');
      const z = thresholds.indexOf(total(state));
      $('#unlock').hidden = z < 1 || state.zone === z;
      if (z > 0) {
        $('#unlock').textContent = t('zone' + z) + ' →';
        $('#unlock').onclick = () => go(z);
      }
    }
    paint();
  }
  function float(f) {
    const label = $('#float');
    clearTimeout(flash);
    popup = f;
    label.textContent = f.gold ? '+' + weight(f.gold) + ' g' : t('item' + f.id);
    if (!reduce.matches)
      label.animate?.(
        [
          { transform: 'translateY(10px)', opacity: 0 },
          { offset: 0.18, opacity: 1 },
          { transform: 'translateY(-8px)', opacity: 1 }
        ],
        { duration: 470 }
      );
    flash = setTimeout(() => {
      label.textContent = '';
      popup = '';
    }, 950);
  }
  function go(z, action) {
    if (!unlocked(state, z)) return;
    release();
    close();
    state.zone = z;
    if (action === 'again' || !state.pans[z]) state.pans[z] = fresh(state, z);
    else if (action === 'reset' && p.clean < 100)
      Object.assign(p, { loose: 0, water: 100, clean: 0, finesse: 0 });
    p = state.pans[z];
    pieces = finds(p);
    Object.assign(flow, { x: 0, y: 0, energy: 0, spin: 0, spill: 0, pour: 0, rough: false });
    popup = '';
    $('#float').textContent = '';
    save();
    refresh();
    start();
  }

  function step(distance, arc, reversal, seconds, rinse) {
    const r = finger.r;
    const res = wash(state, pieces, distance, arc, r, reversal, seconds, rinse);
    flow.rough = r >= Prospect.band(state.zone).outer;
    flow.energy = clamp(flow.energy + distance * 0.66);
    if (res.spill > 0) {
      flow.spill = clamp(flow.spill + res.spill * (r > 0.61 ? 0.25 : 0.032));
      if (distance > 0 || flow.spill > 0.3) fx('water');
    }
    if (res.gained.length) {
      float(res.gained[res.gained.length - 1]);
      fx('hit');
      displayFinds();
    }
    changed();
    if (p.clean === 100) {
      release();
      save();
      refresh();
      fx('hit');
    }
  }
  function point(e) {
    const b = canvas.getBoundingClientRect();
    const x = (((e.clientX - b.left) / b.width) * 660 - 330) / 299;
    const y = (((e.clientY - b.top) / b.height) * world.h - world.cy) / world.ry;
    return { x, y, r: Math.hypot(x, y) };
  }
  // Keep a fast flick inside the bowl from swallowing the next tap as a fling stop.
  canvas.addEventListener(
    'touchmove',
    (e) => {
      if (finger && e.cancelable) e.preventDefault();
    },
    { passive: false }
  );
  canvas.onpointerdown = (e) => {
    if (finger?.id === -1) release();
    if (finger || p.clean === 100 || e.button !== 0 || mode) return;
    const pos = point(e);
    if (pos.r > 1.15) return;
    canvas.setPointerCapture(e.pointerId);
    finger = { id: e.pointerId, ...pos, vx: 0, vy: 0, run: 0, hold: 0, turn: 0 };
    start();
  };
  canvas.onpointermove = (e) => {
    if (!finger || e.pointerId !== finger.id) return;
    stir(point(e));
  };
  function stir(q) {
    const f = finger;
    const ax = q.x - f.x,
      ay = q.y - f.y;
    const d = Math.hypot(ax, ay);
    if (d < 0.004) return;
    const turn = Math.atan2(f.x * q.y - f.y * q.x, f.x * q.x + f.y * q.y);
    const angle = Math.min(q.r, f.r) > 0.13 && Math.abs(turn) < 1.55 ? turn : 0;
    const reverse = f.run > 0.21 && ax * f.vx + ay * f.vy < -0.45 * d;
    f.vx = ax / d;
    f.vy = ay / d;
    f.run = (reverse ? 0 : f.run) + d;
    // A fast swipe can cross the centre without sampling the central disc.
    const u = clamp(-(f.x * ax + f.y * ay) / (d * d));
    if (Math.hypot(f.x + ax * u, f.y + ay * u) < .16) f.turn = 0;
    const rinse = Prospect.swirl(f, state.zone, angle, q.r);
    Object.assign(f, q, { hold: 0 });
    flow.spin += angle * 0.16;
    step(Math.min(d, 0.68), Math.abs(angle), reverse, 0, rinse);
  }
  canvas.addEventListener('keydown', e => {
    if (mode || p.clean === 100 || finger && finger.id !== -1 || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key)) return;
    e.preventDefault();
    if (e.key === ' ') return release();
    finger ||= {id:-1,x:.38,y:0,r:.38,vx:0,vy:0,run:0,hold:0,turn:0};
    const a = Math.atan2(finger.y, finger.x) + (e.key === 'ArrowRight' ? .46 : e.key === 'ArrowLeft' ? -.46 : 0);
    const r = e.key === 'ArrowUp' ? .8 : e.key === 'ArrowDown' ? .38 : finger.r;
    stir({x:Math.cos(a)*r, y:Math.sin(a)*r, r});
    start();
  });
  canvas.addEventListener('blur', () => { if (finger?.id === -1) release() });
  function release(e) {
    if (!finger || (e && e.pointerId !== finger.id)) return;
    const id = finger.id;
    finger = null;
    flow.rough = false;
    flow.spill = 0;
    if (id !== -1 && canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    if (dirty) save();
    if (p.clean < 100) {
      meters();
      paint();
    }
  }
  canvas.onpointerup = e => {
    if (finger?.id === e.pointerId) stir(point(e));
    release(e);
  };
  canvas.onpointercancel = canvas.onlostpointercapture = release;
  function animate(now) {
    frame = null;
    if (document.hidden || mode) return;
    const seconds = last ? Math.min(0.05, (now - last) / 1000) : 0;
    const active =
      finger ||
      flow.pour > 0 ||
      flow.energy > 0.02 ||
      Math.abs(flow.x) + Math.abs(flow.y) > 0.01 ||
      flow.spill > 0.01;
    if (!active && last && now - idle < 80) {
      frame = requestAnimationFrame(animate);
      return;
    }
    if (!active) idle = now;
    last = now;
    if (!reduce.matches) clock += active ? seconds : 0.08;
    if (finger && p.water > 0) {
      finger.hold += seconds;
      if (finger.r > 0.5 && finger.hold < 1.65 && p.loose > 0.001) step(0, 0, false, seconds);
    }
    const strength = finger ? 1 / Math.max(1, finger.r) : 0;
    const ease = 1 - Math.exp(-seconds * 16);
    flow.x += ((finger?.x || 0) * strength - flow.x) * ease;
    flow.y += ((finger?.y || 0) * strength - flow.y) * ease;
    flow.spill *= Math.exp(-seconds * 5);
    flow.energy *= Math.exp(-seconds * 4);
    flow.pour = Math.max(0, flow.pour - seconds * 1.25);
    if (active && p.clean < 100) meters();
    paint();
    if (!reduce.matches || active) frame = requestAnimationFrame(animate);
  }
  function start() {
    if (!frame && !mode && !document.hidden) {
      last = 0;
      frame = requestAnimationFrame(animate);
    }
  }
  function stop() {
    release();
    cancelAnimationFrame(frame);
    frame = null;
    last = 0;
    if (dirty) save();
    audio?.suspend().catch(() => {});
  }
  function show(which) {
    stop();
    mode = which;
    chosen = -1;
    renderModal();
    dialog.showModal();
    content.scrollTop = 0;
  }
  function close() {
    if (dialog.open) dialog.close();
    mode = '';
    start();
  }
  function renderModal() {
    $('#heading').textContent = t(mode);
    content.replaceChildren();
    foot.replaceChildren();
    if (mode === 'help') {
      ['start', 'tip', 'dry', 'nice'].forEach((k, i) => {
        const row = document.createElement('div');
        row.className = 'tip';
        const sign = $('.prompt svg').cloneNode(true);
        sign.querySelector('path').setAttribute('d', signs[k]);
        row.append(sign, t(i === 3 ? 'stars' : 'guide' + (i + 1)));
        content.append(row);
      });
      const inner = document.createElement('p');
      inner.textContent = t('swirlRule');
      content.append(inner);
      if (p.clean !== 100) foot.append(button(t('restart'), () => go(state.zone, 'reset'), 'outline'));
      foot.append(button(t('resume'), close, 'primary'));
    }
    if (mode === 'map') {
      thresholds.forEach((count, z) => {
        const b = button('', () => go(z), 'place');
        const words = document.createElement('div'),
          name = document.createElement('b'),
          n = document.createElement('small');
        name.textContent = t('zone' + z);
        words.append(name, t('note' + z));
        b.disabled = !unlocked(state, z);
        b.setAttribute('aria-current', z === state.zone);
        const saved = state.pans[z];
        const rank = state.stars.slice(3 + 3 * z, 6 + 3 * z).reduce((a, b) => a + b, 0);
        n.textContent = b.disabled ? total(state) + ' / ' + count : '★ ' + rank + '/9';
        if (!b.disabled && saved && saved.clean < 100) n.textContent += '\n' + Math.floor(saved.clean) + '%';
        b.append(picture('z' + z), words, n);
        content.append(b);
      });
      const info = document.createElement('p');
      info.textContent = t(unlocked(state, 4) ? 'stars' : 'goal');
      foot.append(info);
    }
    if (mode === 'cabinet') {
      $('#heading').textContent += ' · ' + $('#cabinet b').textContent;
      const shelf = document.createElement('div');
      shelf.className = 'shelf';
      state.shelf.forEach((id, i) => {
        const b = button('', () => {
          if (chosen >= 0) {
            [state.shelf[chosen], state.shelf[i]] = [state.shelf[i], state.shelf[chosen]];
            chosen = -1;
            save();
          } else if (id !== null) chosen = i;
          else return;
          renderModal();
          $('.shelf').children[i].focus({ preventScroll: true });
        });
        const name = id === null ? t('empty') : t('item' + id) + ' × ' + state.count[id];
        if (id !== null) b.append(picture(id, 120));
        if (id >= 3) {
          const mark = document.createElement('small');
          mark.textContent = stars(state.stars[id]);
          b.append(mark);
        }
        b.title = name;
        b.setAttribute('aria-label', name);
        b.setAttribute('aria-pressed', chosen === i);
        shelf.append(b);
      });
      content.append(shelf);
      const info = document.createElement('p');
      if (chosen >= 0) {
        const id = state.shelf[chosen];
        info.textContent =
          t('item' + id) +
          ' × ' +
          state.count[id] +
          (id >= 3 ? ' · ' + t('zone' + Math.floor((id - 3) / 3)) + ' · ' + stars(state.stars[id]) : '');
      } else info.textContent = t('arrange');
      info.setAttribute('role', 'status');
      foot.append(info);
    }
  }
  $('#help').onclick = () => show('help');
  $('#map').onclick = () => show('map');
  $('#cabinet').onclick = () => show('cabinet');
  $('#close').onclick = close;
  dialog.oncancel = (e) => {
    e.preventDefault();
    close();
  };
  dialog.onclick = (e) => {
    if (e.target === dialog) close();
  };
  $('#again').onclick = () => go(state.zone, 'again');
  $('#fill').onclick = () => {
    release();
    p.water = 100;
    flow.pour = 1;
    fx('pour');
    save();
    meters();
    start();
  };
  $('#sound').onclick = () => {
    state.sound = !state.sound;
    if (state.sound) {
      // A fresh or just resumed audio clock can still be at zero.
      lastWash = -Infinity;
      fx('water');
    } else audio?.suspend().catch(() => {});
    save();
    refresh();
  };
  window.addEventListener('boopland:languagechange', () => {
    refresh();
    if (mode) renderModal();
    if (popup && !popup.gold) $('#float').textContent = t('item' + popup.id);
  });
  window.addEventListener('pagehide', stop);
  window.addEventListener('pageshow', start);
  window.addEventListener('blur', () => release());
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  window.addEventListener('resize', () => {
    release();
    size();
  });
  new ResizeObserver(size).observe($('#stage'));
  reduce.addEventListener?.('change', start);
  icon($('#gold canvas'), 'purse');
  icon($('#cabinet canvas'), 'box');
  icon($('#fill canvas'), 'water');
  save();
  size();
  refresh();
  start();
})();
