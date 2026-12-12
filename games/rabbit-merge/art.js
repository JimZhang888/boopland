(() => {
  'use strict';

  const { LEFT, RIGHT, FLOOR, DANGER, SPAWN_Y, HEADS } = RabbitMerge;
  const CELL = 256;
  const palette = ['#f5e6c9', '#dfbc83', '#ce9779', '#a8b2bd', '#a6ad7f', '#c4a194', '#b8a4bd', '#e4b673', '#a68268', '#828ca1'];
  const atlas = new Image();
  atlas.src = 'assets/rabbits.webp';

  function fallbackRabbit(ctx, level) {
    ctx.fillStyle = palette[level];
    ctx.strokeStyle = '#695744';
    ctx.lineWidth = .055;
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(side * .4, -1.03, .23, .67, side * .23, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(side * .44, -1.18, .115, .40, side * .23, 0, Math.PI * 2);
      ctx.save(); ctx.fillStyle = '#e6aa98'; ctx.fill(); ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, .973, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f4dfbf';
    ctx.beginPath(); ctx.ellipse(0, .39, .51, .35, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#594936';
    for (const side of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(side * .37, .11, .065, .081, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.beginPath(); ctx.ellipse(0, .26, .079, .043, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-.16, .38); ctx.quadraticCurveTo(-.08, .48, 0, .31);
    ctx.quadraticCurveTo(.08, .48, .16, .38); ctx.stroke();
  }

  function drawTile(ctx, level, x, y, width, height) {
    ctx.drawImage(atlas, (level % 5) * CELL, Math.floor(level / 5) * CELL, CELL, CELL, x, y, width, height);
  }

  function rabbit(ctx, level, x, y, rx, ry, angle = 0, showLevel = false) {
    ctx.save();
    ctx.translate(x, y);
    if (atlas.complete && atlas.naturalWidth) {
      const head = HEADS[level], size = CELL * head.scale;
      ctx.scale(rx / head.rx, ry / head.ry);
      ctx.rotate(angle);
      drawTile(ctx, level, -head.centerX * head.scale, -head.centerY * head.scale, size, size);
    } else {
      ctx.scale(rx, ry);
      ctx.rotate(angle);
      fallbackRabbit(ctx, level);
    }
    ctx.restore();

    if (showLevel) {
      const size = Math.max(8, Math.min(12, rx * .23));
      const badgeX = x + rx * .64, badgeY = y + ry * .55;
      ctx.beginPath(); ctx.arc(badgeX, badgeY, size, 0, Math.PI * 2);
      ctx.fillStyle = '#faf4e2'; ctx.fill(); ctx.strokeStyle = '#83745c'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#49583e'; ctx.font = `700 ${size * 1.25}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(level + 1, badgeX, badgeY + .5);
    }
  }

  function preview(canvas, level) {
    const ctx = canvas.getContext('2d'), size = canvas.width / 2;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (atlas.complete && atlas.naturalWidth) {
      drawTile(ctx, level, 1, 1, canvas.width - 2, canvas.height - 2);
    } else {
      rabbit(ctx, level, size, size * 1.24, size * .69, size * .69);
    }
  }

  function basket(ctx) {
    ctx.fillStyle = '#fff5de82';
    ctx.fillRect(LEFT, DANGER, RIGHT - LEFT, FLOOR - DANGER);
    ctx.lineWidth = 1.7;
    ctx.strokeStyle = '#857654aa';
    for (const wall of [LEFT, RIGHT]) {
      ctx.beginPath(); ctx.moveTo(wall, 127); ctx.lineTo(wall, FLOOR - 5); ctx.stroke();
      ctx.strokeStyle = '#a09272'; ctx.lineWidth = .75;
      const outer = wall + (wall === LEFT ? -5 : 5);
      ctx.beginPath(); ctx.moveTo(outer, 136); ctx.lineTo(outer, FLOOR - 4); ctx.stroke();
      ctx.strokeStyle = '#857654aa'; ctx.lineWidth = 1.7;
    }
    ctx.fillStyle = '#e7c192'; ctx.strokeStyle = '#936338';
    ctx.beginPath(); ctx.moveTo(13, FLOOR - 2); ctx.quadraticCurveTo(213, FLOOR - 6, 427, FLOOR - 2);
    ctx.lineTo(425, 559); ctx.quadraticCurveTo(421, 572, 403, 573); ctx.lineTo(39, 573);
    ctx.quadraticCurveTo(15, 571, 13, FLOOR - 2); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 1;
    for (let i = 0; i < 3; i++) {
      ctx.strokeStyle = i % 2 ? '#f2d8a8' : '#a78253';
      ctx.beginPath(); ctx.moveTo(19, 551 + 7 * i); ctx.quadraticCurveTo(220, 548 + 7 * i, 421, 551 + 7 * i); ctx.stroke();
    }
    ctx.strokeStyle = '#9d795355';
    for (let x = 29; x < 415; x += 16) {
      const y = 552 + (x % 3) * 4;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3, y + 6); ctx.stroke();
    }
  }

  function guide(ctx, game, x) {
    const { rx, ry } = HEADS[game.current];
    let end = FLOOR - ry;
    for (const body of game.rabbits) {
      const offset = (x - body.x) / (body.rx + rx);
      if (Math.abs(offset) >= 1) continue;
      end = Math.min(end, body.y - (body.ry + ry) * Math.sqrt(1 - offset ** 2));
    }
    ctx.save();
    ctx.globalAlpha = game.cooldown ? .45 : .9;
    ctx.strokeStyle = '#567347'; ctx.lineWidth = 1.65;
    if (end > SPAWN_Y + ry + 5) {
      ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(x, SPAWN_Y + ry + 5); ctx.lineTo(x, end); ctx.stroke();
      ctx.setLineDash([]);
      const tip = end;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - 5, tip - 5); ctx.lineTo(x, tip + 1); ctx.lineTo(x + 5, tip - 5); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x, end + ry - 1, rx * .63, 4, 0, 0, Math.PI * 2); ctx.stroke();
    }
    rabbit(ctx, game.current, x, SPAWN_Y, rx, ry, 0, true);
    ctx.restore();
  }

  function paint(ctx, game, x, sparks, reducedMotion) {
    basket(ctx);
    ctx.lineWidth = game.danger > 0 ? 2.5 : 1.4;
    ctx.strokeStyle = game.danger > 0 ? '#a65e48' : '#ad8057';
    ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(LEFT, DANGER); ctx.lineTo(RIGHT, DANGER); ctx.stroke(); ctx.setLineDash([]);
    for (const body of game.rabbits.slice().sort((a, b) => b.y - a.y)) {
      rabbit(ctx, body.level, body.x, body.y, body.rx, body.ry, body.angle, true);
    }
    if (game.mode === 'playing') guide(ctx, game, x);
    for (const spark of sparks) {
      const age = game.time - spark.time;
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - age / .8);
      const rise = reducedMotion ? 0 : age * 32;
      const y = Math.max(27, spark.y - 27 - rise);
      ctx.font = '700 22px sans-serif'; ctx.textAlign = 'center';
      ctx.textBaseline = 'middle'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
      ctx.strokeStyle = '#fff6db'; ctx.fillStyle = '#4d6a43';
      const label = `+${spark.points}${spark.combo > 1 ? ` ×${Math.min(spark.combo, 5)}` : ''}`;
      ctx.strokeText(label, spark.x, y); ctx.fillText(label, spark.x, y);
      if (!reducedMotion) for (let i = 0; i < 6; i++) {
        const direction = Math.PI * i / 3;
        ctx.beginPath(); ctx.ellipse(spark.x + Math.cos(direction) * (16 + age * 70),
          spark.y + Math.sin(direction) * (13 + age * 46), 3.5, 1.5, direction, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 ? '#a56d42' : '#5d774e'; ctx.fill();
      }
      ctx.restore();
    }
  }

  window.RabbitArt = { atlas, paint, preview };
})();
