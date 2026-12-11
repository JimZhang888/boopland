(function () {
  'use strict';
  const ink = '#554c3b', skin = '#f1cda2';
  const wrap = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 90" fill="none" stroke="${ink}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  const shadow = '<ellipse cx="50" cy="79" rx="29" ry="4" fill="#484b36" stroke="none" opacity=".12"/>';
  const scratch = '<path d="m22 83 10-1m32 1 12-2" opacity=".25" stroke-width="1"/>';
  const bodies = {
    wall: `<path d="M8 70q0-19 12-23 12-6 28 1 6 5 7 23l-5 5q-21 5-40-1l-4 2Z" fill="#cfab78"/>
      <path d="M47 70q1-19 12-23 13-5 26 2 6 6 8 22l2 4-7 1q-20 4-40-1l-4 1Z" fill="#dfbc86"/>
      <path d="M23 50q3-22 16-26 16-5 29 1 8 5 11 23l4 4-7 1q-25 6-50 0l-5 1Z" fill="#e7c998"/>
      <g stroke-width="1.4" stroke="#947347" stroke-dasharray="3 3"><path d="M28 46q22 5 47 1M12 68q16 5 36 1m7 1q15 4 33 0"/></g>
      <path d="m28 44 5-6m38-6 2 7M14 65l5-6m62-5 4 6" stroke="#a28358" stroke-width="1.3"/>`,
    damage: '<path d="m16 75 3-39 51-2 9 40Z" fill="#c6a182"/><path d="m12 40 7-14 50-1 14 13Z" fill="#9b7359"/><path d="m29 25-1-14 10-1 2 15m24 0 1-9 8 1-1 15" fill="#b6a38b"/><path d="m25 76 2-23 15-1 1 24" fill="#666e5a"/><path d="m51 48 17-1 1 15-17 1Z" fill="#e7d4a1"/><path d="m59 49 1 12m-8-6 16-1" stroke="#887854"/><path d="m19 69 5 1m23-2 29-1m-32-23 5-1m-27-9 40-1" opacity=".5"/><path d="m32 9-3-7m40 11 4-8" stroke="#9c9e8f"/><path d="m74 77 12-1-2-14-10 1Z" fill="#8b926c"/><path d="m33 57 1 7m-3-4 6-1" stroke="#d1bc87"/>',
    speed: '<path d="m19 75 1-35 58-1 4 42Z" fill="#a1ad90"/><path d="m15 39 17-18 36-1 16 18Z" fill="#6d8169"/><path d="m34 23 9 13m3-14 8 14m3-14 9 13" stroke="#93aa8e"/><path d="m29 75 1-23 14-1 2 25" fill="#5c7264"/><path d="m53 49 20-1 1 15-21 1Z" fill="#d8d8b4"/><path d="m62 49 1 14m-9-7 19-1" stroke="#6e8270"/><path d="m72 28 1-21m-8 3 16-1m-12 8 9-1"/><path d="m23 68 4 1m23 0 27-1" opacity=".4"/><path d="m51 22 8-10-1 8 8-1-9 12 2-9Z" fill="#ddbd73" stroke-width="1.3"/>',
    slow: '<path d="m18 76 2-24 57-1 5 25Z" fill="#afacbb"/><path d="M23 49q-3-28 24-29 26-1 27 30Z" fill="#9793a9"/><path d="M46 22q-11 15-8 28m12-28q12 11 13 28M27 36l41-1" stroke="#c4bece"/><path d="m16 50 62-1 3 6-65 2Z" fill="#c9c2ca"/><path d="m38 76 1-17 18-1 1 19" fill="#6a7180"/><path d="m47 63 1 10m-5-5 10-1" stroke="#d7d1b8"/><path d="m63 26 9-13 12-3 3 10-13 6-9 8Z" fill="#c3b8bc"/><path d="m81 11 5 9m-68 44 11-1 1 7-11 1m47-8 7-1 1 8-7 1"/><path d="m34 13 2-4m-7 8-4-1m26-4 2-4" stroke="#a59cb0"/>'
  };
  const { directionIndex, weaponPose, muzzle } = window.PaperTD;
  const fighters = ['rifle', 'sniper', 'rocket', 'disruptor'];
  const facilities = ['damage', 'speed', 'slow'];
  const animationFrames = 16;

  // Upright front, profile and back poses, with separately aimed arms and weapons.
  // Only the weapon rotates: faces, helmets, packs and feet retain their perspective.
  function directionalBody(type, facing) {
    const a = facing * Math.PI / 4, dx = Math.cos(a), dy = Math.sin(a);
    const back = dy < -.4, profile = Math.abs(dx) > .9, turn = dx * 4;
    const coat = { rifle: '#92a078', sniper: '#799493', rocket: '#bb9670', disruptor: '#b48f99' }[type];
    const helmet = { rifle: '#a7a780', sniper: '#74918c', rocket: '#8c684b', disruptor: '#785741' }[type];
    const half = profile ? 12 : 16, hx = 50 + turn, foot = profile ? 8 : 12;
    const legs = `<path d="M${50 - foot} 64l-3 13 11 1 2-14m5 0 2 14 12-1-5-13" fill="#465044"/><path d="m${48 - foot} 73 8 1m11 0 8-1" stroke="#a8af96" stroke-width="1"/>`;
    const torso = `<path d="M${50 - half} 44q${half} -6 ${half * 2} 0l5 24q-20 7-${half * 2 + 8} 0Z" fill="${coat}"/><path d="M${50 - half + 5} 49l2 16m${half * 2 - 12} -16-1 17m-${half * 2 - 9} -5 ${half * 2 - 6} 1" stroke="${ink}" opacity=".45" stroke-width="1.4"/>`;
    const vest = back ? `<path d="m38 46 23-1 3 18-25 1Z" fill="${type === 'disruptor' ? '#687c6c' : '#69745c'}"/><path d="m42 49 15-1m-14 5 14-1m-6-7 1 17" opacity=".55"/>${type === 'disruptor' ? '<path d="M60 47V31m-3 4 6-2"/><circle cx="54" cy="55" r="3" fill="#c7d5b4"/>' : ''}` : `<path d="m39 46 3 22m16-22-1 22" stroke="${type === 'rocket' ? '#dfbc8c' : '#bbc1a3'}" stroke-width="3"/><path d="m42 59 14-1v8H42Z" fill="${coat}"/>`;
    const face = back ? `<path d="M${hx - 13} 26q13-7 26 0l-2 15q-12 8-22-1Z" fill="${helmet}"/><path d="M${hx - 10} 38q10 5 20 0" stroke="#b4b89e"/>` : profile ? `<path d="M${hx - dx * 11} 24q${dx * 24}-7 ${dx * 24} 6l${dx * 5} 5 ${-dx * 5} 3-2 6q${-dx * 11} 7 ${-dx * 21}-5Z" fill="${skin}"/><path d="M${hx + dx * 10} 31h${dx * 3}m${-dx * 3} 10h${dx * 4}"/>` : `<path d="M${hx - 14} 24q14-10 28 0l-2 17q-12 12-23-1Z" fill="${skin}"/><path d="m${hx - 7 + dx * 3} 32 2 1m9-1 2-1m-10 10 6 1"/><path d="m${hx + dx * 3} 34-1 4 3 1" opacity=".5" stroke-width="1"/>`;
    let hat = `<path d="M${hx - 19} 27q-1-23 19-22 20 1 19 22l-17-3Z" fill="${helmet}"/><path d="m${hx - 19} 25 38-2-1 5-36 2Z" fill="${type === 'rocket' ? '#ba774e' : '#52664f'}"/><path d="m${hx - 7} 9-2 9m15-8 2 8" opacity=".4" stroke-width="1.3"/>`;
    if (type === 'rifle') hat += `<path d="M${hx - 15} 21q15-5 31-1" stroke="#e1cf9f" stroke-width="1.6"/><path d="m36 44 12 3 12-4-6 9-8 2-8-6-9 6 2-8Z" fill="#92a078"/>`;
    if (type === 'sniper') {
      hat = `<path d="M${hx - 17} 37q-7-12-3-22 5-15 23-13 18 1 19 23l-5 18-5-7 3-10-8-9-12 2-7 9 2 9Z" fill="${helmet}"/>`;
      if (!back) hat += `<path d="m${hx - 17} 16 34-5" stroke="#8e714f" stroke-width="4"/><g fill="#a9c1ba" stroke="#6e604c"><ellipse cx="${hx - 5}" cy="15" rx="5" ry="4"/><ellipse cx="${hx + 7}" cy="13" rx="5" ry="4"/></g>`;
    }
    if (type === 'rocket') hat = `<path d="M${hx - 17} 29q-6-5-3-14l6-8 1 5 7-7 1 4 9-6-2 6q17-5 19 11l-2 9-6-7-7-5-8 6-5-2Z" fill="${helmet}"/><path d="M${hx - 18} 22q15-8 36-6l1 6q-21-3-37 7l-9 5 4-10Z" fill="#c98b58"/>`;
    if (type === 'disruptor') hat = `<path d="M${hx - 17} 27q-3-25 19-22 19 2 17 24l-11-8-6-7-9 12Z" fill="${helmet}"/><path d="M${hx - 20} 29q-2-27 22-26 22 3 20 29" stroke="#768572" stroke-width="5"/><path d="m${hx - 18} 27 1 10m34-10-1 10" stroke="#586f62" stroke-width="7"/>${back ? '' : `<path d="m${hx + 17} 36-3 7-9 1" stroke="#526353"/>`}<path d="M${hx - 17} 14q-12 2-11 22l-7 14 13-4 5-19" fill="${helmet}"/>`;
    const pose = weaponPose(type, facing), n = value => Number(value.toFixed(2));
    const point = (along, across = 0) => `${n(pose.x + dx * along - dy * across)} ${n(pose.y + dy * along + dx * across)}`;
    const arm = `<path d="M${50 - half + 2} 48Q${50 - half - 6} 60 ${point(4, 4)}M${50 + half - 2} 48Q${50 + half + 5} 58 ${point(14, 4)}" stroke="${coat}" stroke-width="8"/><path d="M${point(2, 4)} ${point(6, 3)}M${point(12, 4)} ${point(16, 3)}" stroke="${skin}" stroke-width="5"/>`;
    const widths = { rifle: 3.5, sniper: 3, rocket: 7, disruptor: 6 }, w = widths[type], len = pose.length;
    let weapon = `<path d="M${point(-9, -w)}L${point(len - 6, -w)} ${point(len - 6, w)} ${point(-9, w)}Z" fill="${type === 'disruptor' ? '#75836a' : '#b99061'}"/><path d="M${point(len - 7)}L${point(len)}" stroke="#716647" stroke-width="${type === 'rocket' ? 12 : type === 'disruptor' ? 7 : 3}"/><path d="M${point(-2, -1)}L${point(11, -1)}" stroke="#e3cda3" stroke-width="1.5"/>`;
    if (type === 'sniper') weapon += `<path d="M${point(4, -6)}L${point(15, -6)}" stroke="#35423e" stroke-width="4"/><path d="M${point(22, 3)}L${point(19, 10)}M${point(22, -3)}L${point(19, -10)}" stroke-width="1.3"/>`;
    if (type === 'rocket') weapon += `<path d="M${point(-9, -8)}L${point(-9, 8)}" stroke="#394b3b" stroke-width="4"/><path d="M${point(3, -4)}L${point(12, -4)}" stroke="#d3c799" stroke-width="2"/>`;
    if (type === 'disruptor') weapon += `<path d="M${point(0, -4)}L${point(12, -4)} ${point(12, 4)} ${point(0, 4)}Z" fill="#c7d5b4"/><path d="M${point(3)}L${point(5, -2)} ${point(8, 2)} ${point(10, -1)}" stroke="#76886b" stroke-width="1"/><path d="M${point(-6, -5)}L${point(-6, -13)}"/>`;
    return legs + torso + vest + (back ? arm + weapon + face + hat : face + hat + arm + weapon);
  }

  function facilityEffects(type, phase = 0) {
    const p = phase % 1, pulse = (1 + Math.sin(p * Math.PI * 2)) / 2;
    if (type === 'damage') return `<g class="factory-smoke" stroke="#969b8a" stroke-width="1.4" opacity="${(.65 - p * .4).toFixed(2)}"><path d="M33 ${12 - p * 8}q-8-3-2-7m40 ${11 - p * 6}q7-4 2-8"/></g><g class="factory-fire" opacity="${.4 + pulse * .6}"><path d="m29 72 3-12 4 7 4-6 1 11Z" fill="#e3b260" stroke="#c38d50" stroke-width="1"/><path d="m48 79 3-4m5 5 1-4m6 2 3-3" stroke="#c9a668" stroke-width="1.3"/></g>`;
    if (type === 'speed') return `<g class="radar-sweep" transform="rotate(${p * 360} 73 16)"><ellipse cx="73" cy="16" rx="12" ry="5" fill="#d5ddc6" stroke="#70896c" stroke-width="1.3"/><path d="M73 16l10-3" stroke="#70896c"/></g><g class="signal-pulse" fill="none" stroke="#91a783" stroke-width="1.2" opacity="${.8 - p * .65}"><path d="M${84 + p * 6} ${11 - p * 4}q7 6 0 12M${88 + p * 6} ${7 - p * 4}q12 10 0 20"/></g><circle cx="63" cy="56" r="${2 + pulse * 2}" fill="#b6c995" stroke="none"/>`;
    return `<g class="science-orbit" transform="rotate(${p * 360} 48 38)" stroke="#d7cedf" stroke-width="1.3"><ellipse cx="48" cy="38" rx="17" ry="8"/><circle cx="65" cy="38" r="2.5" fill="#e5d7ed"/></g><g class="signal-pulse" opacity="${.8 - p * .65}"><ellipse cx="49" cy="78" rx="${21 + p * 23}" ry="${3 + p * 6}" stroke="#a396b7" stroke-width="1.3"/><path d="M${85 + p * 4} ${8 - p * 4}q8 5 4 13" stroke="#a396b7" stroke-width="1.4"/></g><circle cx="48" cy="67" r="${2 + pulse * 2}" fill="#d4c4e2" stroke="none"/>`;
  }
  const guideTiles = [...fighters, 'wall', ...facilities];
  const guideDetails = {
    damage: '<path class="factory-smoke" d="M66 12q-3-4 0-7m3 4q2-4 0-6" stroke="#8d8777"/>',
    speed: '<path class="signal-pulse" d="M53 9q6 1 8 6m-6-11q8 2 11 10" stroke="#718e79"/>',
    slow: '<path class="signal-pulse" d="m83 12 2-5m1 9 5-2" stroke="#947995"/>'
  };
  function portrait(type) {
    const tile = Math.max(0, guideTiles.indexOf(type));
    const position = (tile % 4) * 100 / 3 + '% ' + (tile >= 4 ? 100 : 0) + '%';
    const detail = guideDetails[type];
    return `<span class="guide-portrait" aria-hidden="true" style="background-position:${position}">${detail ? `<svg viewBox="0 0 100 100" fill="none" stroke-width="1.4" stroke-linecap="round">${detail}</svg>` : ''}</span>`;
  }
  function directionSprite(type, facing) { return wrap(shadow + directionalBody(type, facing) + scratch); }
  function facilitySprite(type, frame) { return wrap(shadow + bodies[type] + facilityEffects(type, frame / animationFrames) + scratch); }
  function loadImage(svg) { const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); return img; }
  const markers = {
    entry: loadImage(wrap(shadow + `<path d="m23 77 2-57 6-1-1 58Z" fill="#b18d63"/>
      <path d="m11 26 48-2 1-11 29 23-26 25-2-11-49 1Z" fill="#cd9061"/>
      <path d="m15 29 43-2m11 22 14-13" stroke="#e9c997"/><path d="m33 36 31-1m-8-7 9 7-8 8" stroke="#fff2d6" stroke-width="4"/>
      <circle cx="26" cy="33" r="2" fill="#6f6049" stroke="none"/><circle cx="26" cy="45" r="2" fill="#6f6049" stroke="none"/>`)),
    home: loadImage(wrap(shadow + `<path d="M55 34V2" stroke-width="3"/><path d="M56 3q12-5 30 0l-6 6 5 5q-16-4-29 0Z" fill="#c88c54"/>
      <path d="m17 47 44-10 23 9-1 29-42 8-23-8Z" fill="#e4cba4"/><path d="m60 46 24-1-1 30-23 5Z" fill="#c5ae86"/>
      <path d="m9 49 23-25 33-5 26 26-30 7-18-13-9 16Z" fill="#9aa576"/><path d="m32 25 10 14 22-19m-1 4 18 19" stroke="#cbd0a4"/>
      <path d="m34 76-1-17 15-1 1 21" fill="#766f53"/><path d="m65 55 11-2v10l-11 2Z" fill="#f4db91"/><path d="m70 55 1 8" stroke-width="1.2"/>
      <path d="m15 77 11 3m18 4 12-2m24-4 8-2" stroke="#9b9375" stroke-width="1.4"/>`))
  };
  const images = { wall: loadImage(wrap(shadow + bodies.wall + scratch)) };
  const directionalImages = {}, facilityImages = {};
  for (const type of fighters) {
    directionalImages[type] = Array.from({ length: 8 }, (_, facing) => loadImage(directionSprite(type, facing)));
    images[type] = directionalImages[type][0];
  }
  for (const type of facilities) {
    facilityImages[type] = Array.from({ length: animationFrames }, (_, frame) => loadImage(facilitySprite(type, frame)));
    images[type] = facilityImages[type][0];
  }

  const iconPaths = {
    globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 6h14M5 18h14"/>',
    coin: '<circle cx="12" cy="12" r="8"/><path d="M14.5 8.5h-4a2 2 0 0 0 0 4h3a2 2 0 0 1 0 4h-4M12 6v12"/>',
    heart: '<path d="M12 20 4 12C-2 5 8 0 12 7 16 0 26 5 20 12Z"/>',
    flag: '<path d="M5 22V3m0 1 13-1-2 5 3 5-14 1"/>',
    play: '<path d="m8 4 12 8-12 8Z"/>',
    pause: '<path d="M8 4v16M16 4v16" stroke-width="4"/>',
    sound: '<path d="m3 9 5-1 5-5v18l-5-5-5-1ZM17 7q6 5 0 10m3-14q9 9 0 18"/>',
    muted: '<path d="m3 9 5-1 5-5v18l-5-5-5-1ZM17 9l5 6m0-6-5 6"/>',
    book: '<path d="M12 5Q8 2 2 4v15q6-2 10 1 4-3 10-1V4q-6-2-10 1v15M5 8l4 1M5 12l4 1m6-4 4-1m-4 5 4-1"/>',
    trophy: '<path d="M7 3h10v7q0 6-5 6t-5-6ZM7 5H3v4q0 4 5 4m9-8h4v4q0 4-5 4m-4 3v5m-5 1h10"/>',
    path: '<path d="M3 19h6V5h7v14h5m-3-3 3 3-3 3"/>',
    arrow: '<path d="M3 12h17m-6-6 6 6-6 6"/>',
    close: '<path d="m5 5 14 14M5 19 19 5"/>',
    upgrade: '<path d="m5 14 7-8 7 8m-14 6 7-8 7 8"/>',
    sell: '<path d="m3 7 5-4h13v12l-6 6-12-12ZM16 7h1"/>',
    restart: '<path d="M4 9a9 9 0 1 1 0 8M4 3v6h6"/>',
    target: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v5m0 12v5M1 12h5m12 0h5"/>',
    check: '<path d="m5 12 4 5L20 6"/>',
    spark: '<path d="m14 2-9 12h7l-2 8 10-13h-8Z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
    chevron: '<path d="m9 5 7 7-7 7"/>',
    shield: '<path d="m12 2 9 4-1 9-8 7-8-7-1-9Z"/><path d="m8 11 3 3 5-6"/>'
  };
  function icon(name, cls = '') { return `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${iconPaths[name] || iconPaths.target}</svg>`; }

  function tower(ctx, b, cell, preview = false, time = 0, reducedMotion = false) {
    const x = (b.x + 0.5) * cell, y = (b.y + 0.5) * cell;
    ctx.save(); ctx.translate(x, y);
    if (preview) ctx.globalAlpha = 0.65;
    if (b.type !== 'wall') {
      ctx.fillStyle = '#eeebdb'; ctx.strokeStyle = '#8a917a'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-cell * .42, -cell * .34); ctx.lineTo(cell * .39, -cell * .38); ctx.lineTo(cell * .4, cell * .39); ctx.lineTo(-cell * .38, cell * .4); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    const facing = b.facing ?? directionIndex(b.angle || 0);
    const frame = reducedMotion || preview ? 0 : Math.floor((time * 8 + (b.id || 0) * 3) % animationFrames);
    const img = directionalImages[b.type]?.[facing] || facilityImages[b.type]?.[frame] || images[b.type];
    const size = b.type === 'wall' ? cell * 1.03 : cell * 1.32;
    ctx.save();
    if (b.flash > 0 && !reducedMotion) { const recoil = b.flash / .12 * cell * .035; ctx.translate(-Math.cos(facing * Math.PI / 4) * recoil, -Math.sin(facing * Math.PI / 4) * recoil); }
    if (img && img.complete && img.naturalWidth) ctx.drawImage(img, -size / 2, -size * .58, size, size * .9);
    ctx.restore();
    if (b.level > 1) {
      ctx.fillStyle = '#dfb36b'; ctx.strokeStyle = ink; ctx.lineWidth = .8;
      for (let i = 0; i < b.level - 1; i++) { ctx.beginPath(); ctx.arc(-3 + i * 6, cell * .32, 2, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    }
    if (b.flash > 0) {
      const tip = muzzle(b); ctx.translate((tip.x - b.x - .5) * cell, (tip.y - b.y - .5) * cell); ctx.rotate(facing * Math.PI / 4);
      ctx.fillStyle = b.type === 'disruptor' ? '#c4b2dc' : '#efc96d'; ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(11, -2); ctx.lineTo(7, 1); ctx.lineTo(12, 4); ctx.lineTo(0, 3); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }
  function enemy(ctx, e, cell, time) {
    const big = e.type === 'big', r = cell * (big ? .33 : .22), bob = Math.sin(time * 15 + e.phase) * 1.3;
    const angle = Math.atan2(e.toY + .5 - e.y, e.toX + .5 - e.x);
    ctx.save(); ctx.translate(e.x * cell, e.y * cell);
    ctx.fillStyle = '#423b3020'; ctx.beginPath(); ctx.ellipse(0, r * .7, r * 1.2, r * .47, 0, 0, Math.PI * 2); ctx.fill();
    ctx.save(); ctx.rotate(angle); ctx.strokeStyle = '#66513f'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = big ? 2.2 : 1.8;
    for (const side of [-1, 1]) for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * r * .5, side * r * .6); ctx.lineTo(i * r * .7 + bob * side, side * r * 1.3); ctx.lineTo(i * r * .7 - r * .3 + bob * side, side * r * 1.35); ctx.stroke(); }
    ctx.fillStyle = e.hit > 0 ? '#f4e3ce' : big ? '#b29467' : '#d79a72';
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.1, r * .84, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = big ? '#8a916c' : '#bd8060';
    ctx.beginPath(); ctx.moveTo(r * .16, -r * .8); ctx.quadraticCurveTo(r * .6, 0, r * .16, r * .8); ctx.quadraticCurveTo(-r * 1.9, r * .8, -r * .8, -r * .55); ctx.quadraticCurveTo(-r * .44, -r * .89, r * .16, -r * .8); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(-r * .3, -r * .1, r * .36, 0); ctx.stroke();
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(r * .85, r * .45 * side); ctx.quadraticCurveTo(r * 1.2, r * .5 * side, r * 1.27, r * .84 * side); ctx.stroke();
      ctx.fillStyle = '#67553d'; ctx.beginPath(); ctx.arc(r * 1.27, r * .84 * side, r * .13, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ede7c8';
    for (const y of [-.37, .37]) { ctx.beginPath(); ctx.arc(r * .7, y * r, big ? 3 : 2.3, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#3c3d31'; ctx.beginPath(); ctx.arc(r * .8, y * r, 1.2, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ede7c8'; }
    if (big) { ctx.strokeStyle = '#d8c39c'; ctx.beginPath(); ctx.moveTo(-r * .2, -r * .4); ctx.lineTo(r * .08, r * .35); ctx.stroke(); }
    ctx.restore();
    if (e.slowTime > 0) { ctx.strokeStyle = '#9984b0'; ctx.lineWidth = 1.7; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.ellipse(0, 0, r + 5, r + 2, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
    if (e.hp < e.maxHp && e.hp > 0) {
      const w = big ? 31 : 24, y = -r - 11, percent = Math.ceil(100 * e.hp / e.maxHp);
      ctx.fillStyle = '#e8deca'; ctx.strokeStyle = '#66684f'; ctx.lineWidth = .8; ctx.fillRect(-w / 2, y, w, 4); ctx.strokeRect(-w / 2, y, w, 4);
      ctx.fillStyle = percent > 50 ? '#7f946f' : percent > 25 ? '#bd945a' : '#bd735b'; ctx.fillRect(-w / 2 + .5, y + .5, (w - 1) * e.hp / e.maxHp, 3);
      ctx.font = 'bold 8px "Segoe UI", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#4b4b3d'; ctx.fillText(percent + '%', 0, y - 3);
    }
    ctx.restore();
  }
  window.PaperArt = { portrait, icon, tower, enemy, markers, images, directionalImages, facilityImages, directionSprite, facilitySprite };
})();
