(function () {
  'use strict';
  const { directionIndex, muzzle } = window.PaperTD;
  const sheet = new Image(), poses = new Image();
  sheet.src = 'assets/scouts.webp';
  poses.src = 'assets/poses.webp';

  // Measured crown-to-sole bounds. Give every pose the same frame proportions
  // so that a ponytail or a wide hood never changes the figure's scale.
  function scoutFrame(x, y, width, height) {
    const frameWidth = height * .98;
    return [x + (width - frameWidth) / 2, y - height * .02, frameWidth, height * 1.04];
  }
  const tiles = {
    rifle: scoutFrame(96, 50, 233, 308), sniper: scoutFrame(421, 56, 249, 302),
    rocket: scoutFrame(751, 41, 272, 317), disruptor: scoutFrame(1107, 64, 276, 293),
    wall: [62, 473, 276, 180], small: [440, 456, 216, 187],
    big: [776, 456, 246, 191], home: [1108, 391, 269, 272],
    damage: [31, 757, 323, 273], speed: [400, 724, 283, 307],
    slow: [760, 746, 273, 287], entry: [1154, 784, 240, 242]
  };
  const turns = {
    rifle: [scoutFrame(112, 35, 260, 381), scoutFrame(88, 476, 278, 379)],
    sniper: [scoutFrame(533, 34, 270, 380), scoutFrame(529, 482, 270, 374)],
    rocket: [scoutFrame(949, 23, 287, 391), scoutFrame(935, 464, 307, 392)],
    disruptor: [scoutFrame(1378, 52, 301, 362), scoutFrame(1373, 475, 324, 381)]
  };
  function portrait(type) {
    const [x, y, w, h] = tiles[type];
    return `<svg class="portrait" aria-hidden="true" viewBox="0 0 ${w} ${h}"><svg width="${w}" height="${h}" overflow="hidden"><image x="-${x}" y="-${y}" width="1448" height="1086" href="assets/scouts.webp"/></svg></svg>`;
  }

  const lineArt = {
    back: '<path d="M21 11.5Q12 12 3 12m7-7L3 12l7 6"/>',
    flag: '<path d="M5 21 4 3" stroke-width="2"/><path d="M5 4c5-4 10 4 16 0l-3 5 2 4c-5 4-10-4-15-1Z" fill="#a1b277"/><path d="M7 5v5m-5 11 6-1" stroke-width="1"/><path d="M10 6q3 2 6 1" stroke="#e4e8bc"/>',
    coin: '<path d="M21 10c2 14-17 16-18 3L3 9" fill="#d99a44"/><path d="M21 10c0 12-18 13-18 0C3 0 20-2 21 10Z" fill="#f5cb6c"/><path d="M6 10a6 6 0 0 1 9-5" stroke="#fff1ba"/><path d="m12 6 1.3 2.7 3 .5-2.2 2.2.5 3-2.6-1.5-2.7 1.4.6-3L8 9l2.8-.3Z" fill="#cc8b38" stroke-width=".8"/>',
    heart: '<path fill="#df8369" d="M12 21C9 18 1 14 2 8 3 2 9 2 12 7c3-5 11-5 10 2-.6 5-7 10-10 12Z"/><path d="M5 9q0-3 3-3" stroke="#ffe5c9"/><path d="m14 17 3-3" stroke="#bb6553"/>',
    trophy: '<path d="M7 6H2q0 8 6 7m9-7 5-1q0 8-6 8M12 15v4"/><path fill="#efc36d" d="M6 3q6 1 12 0 0 13-6 13T6 3Zm3 16h6l2 2H7Z"/><path d="M9 6q0 4 1 5" stroke="#fff1bd"/>',
    tools: '<path d="m3 17 1 4 4-1L21 6l-4-3Z" fill="#f1c17a"/><path d="m14 6 4 4M4 16l5 4m-2-4 8-8"/><path d="m2 4 6-1 1 3-6 2Zm13 13 6-1 1 4-6 1Z" fill="#b8c6a4"/>',
    book: '<path d="M12 6Q8 3 2 4l.6 15Q7 18 12 21q5-3 10-2L21 4q-4-1-9 2Z" fill="#f2d9ad"/><path d="M12 6v15m-7-13 4 1m-4 3 3 1m7-4 3-1m-3 5 3-1" stroke-width="1.2"/><path fill="#b57f57" d="M16 3v5l1-1 1 1V3Z"/>',
    sound: '<path fill="#bfcea9" d="m3 9 5-1 5-5v18l-5-5-5-1ZM17 7q6 5 0 10m3-14q9 9 0 18"/>',
    muted: '<path fill="#e1dec8" d="m3 9 5-1 5-5v18l-5-5-5-1ZM17 9l5 6m0-6-5 6"/>',
    play: '<path d="M6 4q0-2 2-1l12 8q2 1 0 2L8 21q-2 1-2-1Z" fill="currentColor"/>',
    pause: '<path d="M8 5v14M16 5v14" stroke-width="4"/>',
    path: '<path stroke-dasharray="3 3" d="M3 18h4q2 0 2-3V9q0-3 3-3h7"/><path d="m17 2 4 4-4 4"/><circle cx="4" cy="18" r="2"/>',
    arrow: '<path d="M3 12h17m-6-6 6 6-6 6"/>',
    close: '<path d="m5 5 14 14M5 19 19 5"/>',
    upgrade: '<path d="m5 14 7-8 7 8m-14 6 7-8 7 8"/>',
    sell: '<path d="m3 7 5-4h13v12l-6 6-12-12ZM16 7h1"/>',
    replay: '<path d="M18 4.8Q11-.7 4.5 5.6C-1 11.4 2.8 22 12 22q7.5-.2 9.5-8.1l-3.2-.7c-2.6 9.2-15.1 6-13-2.6Q8 3 15.5 7.2l-1.9 1.6 7.5.6-.4-7.3Z" fill="#b8c6a4"/><path d="M9.6 9 15 12.5l-5.4 3.3Z" fill="#f1c17a" stroke-width="1.2"/>',
    restart: '<path d="M4 9a9 9 0 1 1 0 8M4 3v6h6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v1"/>',
    sprig: '<path d="M3 20Q11 17 17 6"/><path fill="#a9b57b" d="M12 13q-1-10 9-11-1 10-9 11ZM8 17q-8-4-5-12 6 3 5 12Zm1 0q5-6 13-3-5 6-13 3Z"/>'
  };
  function icon(name, cls = '') {
    return `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${lineArt[name]}</svg>`;
  }
  function paint(ctx, rect, width, height, source = sheet) {
    if (!source.naturalWidth) return;
    const scale = Math.min(width / rect[2], height / rect[3]);
    const w = rect[2] * scale, h = rect[3] * scale;
    ctx.drawImage(source, ...rect, -w / 2, -h / 2, w, h);
  }
  function oval(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2); ctx.fill();
  }
  function shadow(ctx, width) {
    oval(ctx, -2, 19, width, 5, '#97652c20');
    oval(ctx, 0, 19, width * .73, 3.1, '#73492a33');
  }
  function endpoint(ctx, cell, type, preparing, size) {
    ctx.save(); ctx.translate((cell.x + .5) * size, (cell.y + .5) * size);
    shadow(ctx, 26);
    if (type === 'home') {
      ctx.translate(-2, -5); paint(ctx, tiles.home, 53, 54);
    } else {
      ctx.translate(-4, preparing ? -9 : 0); paint(ctx, tiles.entry, 39, 39);
      if (preparing) { ctx.translate(11, 18); paint(ctx, tiles.small, 34, 29); }
    }
    ctx.restore();
  }

  // A small rolled-paper prop joins the illustrated hands to the game's effect origin.
  function prop(ctx, type, facing, tipX, tipY) {
    const left = facing >= 3 && facing <= 5;
    const startX = (left || facing === 2 ? -1 : 1) * 7, startY = 5;
    const length = Math.hypot(tipX - startX, tipY - startY);
    const width = { rifle: 5, sniper: 4, rocket: 9, disruptor: 7 }[type];
    ctx.save();
    ctx.translate(startX, startY);
    ctx.rotate(Math.atan2(tipY - startY, tipX - startX));
    ctx.strokeStyle = '#70492d'; ctx.lineWidth = 1.4;
    ctx.fillStyle = type === 'disruptor' ? '#8ca89a' : '#daa15a';
    ctx.beginPath(); ctx.roundRect(-3, -width / 2, length + 3, width, 1.8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe2a4'; ctx.fillRect(0, -width / 2 + 1, length - 1, 1.4);
    oval(ctx, length, 0, 2, width * .55, '#805436');
    oval(ctx, length, 0, 1, width * .31, type === 'disruptor' ? '#e1cbf8' : '#ffe2a4');
    if (type === 'disruptor') {
      ctx.beginPath(); ctx.moveTo(1, -3); ctx.lineTo(1, -9); ctx.stroke();
      oval(ctx, 1, -9, 1.7, 1.7, '#945477');
    }
    ctx.restore();
  }

  function facility(ctx, type, phase) {
    paint(ctx, tiles[type], 49, 49);
    ctx.lineWidth = 1.6;
    if (type === 'damage') {
      ctx.strokeStyle = '#a48a72';
      ctx.globalAlpha *= 1 - phase;
      ctx.beginPath(); ctx.moveTo(11, -21); ctx.quadraticCurveTo(6, -24 - phase * 6, 14, -25 - phase * 10); ctx.stroke();
    } else if (type === 'speed') {
      ctx.strokeStyle = '#587f77'; ctx.globalAlpha *= 1 - phase;
      ctx.beginPath(); ctx.arc(12, -17, 6 + phase * 12, -1.9, -.15); ctx.stroke();
    } else {
      ctx.strokeStyle = '#9272ab'; ctx.globalAlpha *= 1 - phase;
      ctx.beginPath(); ctx.ellipse(0, 20, 14 + phase * 17, 4 + phase * 4, 0, 0, Math.PI * 2); ctx.stroke();
    }
  }

  function tower(ctx, b, cell, preview = false, time = 0, reduced = false) {
    const { type } = b, facing = b.facing ?? directionIndex(b.angle || 0);
    const angle = facing * Math.PI / 4;
    ctx.save(); ctx.translate((b.x + .5) * cell, (b.y + .5) * cell);
    if (preview) ctx.globalAlpha = .72;
    ctx.lineCap = 'round';
    shadow(ctx, turns[type] ? 19 : 25);
    ctx.save();
    if (type === 'wall') {
      ctx.translate(0, 2); paint(ctx, tiles.wall, 51, 41);
    } else if (turns[type]) {
      const back = facing >= 5, front = facing === 2;
      const recoil = reduced ? 0 : b.flash * 20;
      const tip = muzzle({ ...b, facing });
      const drawProp = () => prop(ctx, type, facing, (tip.x - b.x - .5) * cell, (tip.y - b.y - .5) * cell);
      ctx.translate(-Math.cos(angle) * recoil, -Math.sin(angle) * recoil);
      if (back) drawProp();
      ctx.save();
      ctx.translate(0, b.y === 0 ? 0 : -3);
      if (facing >= 3 && facing <= 5) ctx.scale(-1, 1);
      // Keep feet upright while shifting the head towards the target.
      ctx.rotate([0, .09, 0, .09, 0, -.09, 0, -.09][facing]);
      paint(ctx, back || front ? turns[type][front ? 1 : 0] : tiles[type], 48, 51, back || front ? poses : sheet);
      ctx.restore();
      if (!back) drawProp();
    } else {
      ctx.translate(0, -2);
      facility(ctx, type, reduced || preview ? 0 : (time * .8 + b.id * .21) % 1);
    }
    ctx.restore();
    if (b.level > 1) {
      for (let i = 0; i < b.level - 1; i++) {
        const x = (i - (b.level - 2) / 2) * 10;
        oval(ctx, x, 19, 5, 5, '#815735'); oval(ctx, x, 19, 3.6, 3.6, '#ffd46a');
        oval(ctx, x - 1, 18, 1.3, 1, '#fff7ce');
      }
    }
    if (b.flash > 0) {
      const tip = muzzle(b);
      ctx.translate((tip.x - b.x - .5) * cell, (tip.y - b.y - .5) * cell); ctx.rotate(angle);
      ctx.fillStyle = type === 'disruptor' ? '#a083be' : '#ed9f31';
      ctx.strokeStyle = '#fff6d2'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(4, -7); ctx.lineTo(3, -2); ctx.lineTo(13, 0); ctx.lineTo(3, 2); ctx.lineTo(4, 7); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  function enemy(ctx, e, cell, time, reduced) {
    const big = e.type === 'big', w = big ? 50 : 38;
    const step = reduced ? 0 : Math.sin(time * 15 + e.phase);
    const dx = e.toX + .5 - e.x, dy = e.toY + .5 - e.y;
    ctx.save(); ctx.translate(e.x * cell, e.y * cell);
    shadow(ctx, w * .47);
    ctx.save();
    if (dx < 0) ctx.scale(-1, 1);
    ctx.rotate(Math.sign(dy) * .42 + step * .045);
    ctx.translate(0, 1 + step * 1.5);
    if (e.hit > 0) ctx.globalAlpha = .68;
    paint(ctx, tiles[e.type], w, w);
    ctx.restore();
    if (e.slowTime > 0) {
      ctx.strokeStyle = '#8864ad'; ctx.lineWidth = 2.5; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.ellipse(0, 0, w * .58, w * .49, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    }
    if (e.hp < e.maxHp && e.hp > 0) {
      const y = Math.max(-w / 2 - 4, 14 - e.y * cell), ratio = e.hp / e.maxHp;
      ctx.lineCap = 'round';
      for (const [width, color, end] of [[7, '#fff8e5', 1], [5, '#c9bca5', 1], [5, ratio > .5 ? '#678756' : ratio > .25 ? '#d49636' : '#c65338', ratio]]) {
        ctx.lineWidth = width; ctx.strokeStyle = color;
        ctx.beginPath(); ctx.moveTo(-15, y); ctx.lineTo(-15 + 30 * end, y); ctx.stroke();
      }
      const label = Math.ceil(100 * ratio) + '%';
      ctx.font = 'bold 12px "Segoe UI", sans-serif'; ctx.textAlign = 'center';
      ctx.strokeStyle = '#fff8e7'; ctx.lineWidth = 3; ctx.strokeText(label, 0, y - 5);
      ctx.fillStyle = '#57402e'; ctx.fillText(label, 0, y - 5);
    }
    ctx.restore();
  }
  window.PaperArt = { portrait, icon, tower, enemy, endpoint };
})();
