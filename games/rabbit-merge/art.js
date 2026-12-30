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
      const size = Math.max(10, Math.min(14, rx * .3));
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

  function bolster(ctx, p, variant) {
    ctx.save();
    ctx.translate(p.x, p.y);
    const cloth = [['#abb88b','#708453'],['#dfaa88','#a9684f'],['#a3b9bc','#637f83']][variant - 1];
    const shape = (factor) => {
      ctx.beginPath();
      ctx.ellipse(0, 0, p.rx * factor, p.ry * factor, 0, 0, Math.PI * 2);
    };
    shape(1);
    ctx.fillStyle = cloth[0]; ctx.fill();
    ctx.strokeStyle = cloth[1]; ctx.lineWidth = 2; ctx.stroke();
    ctx.clip();
    ctx.strokeStyle = '#fff6df33'; ctx.lineWidth = 5;
    for (let i = -300; i < 300; i += 18) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + 180,-180); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i - 180,-180); ctx.stroke();
    }
    shape(.93); ctx.strokeStyle = '#fff8dd'; ctx.lineWidth = 1.8; ctx.setLineDash([5,4]); ctx.stroke();
    ctx.setLineDash([]);
    const side = p.x === LEFT ? 1 : p.x === RIGHT ? -1 : 0;
    ctx.translate(side * p.rx * .37,-p.ry * .42);
    ctx.beginPath(); ctx.arc(0,0,10,0,Math.PI * 2); ctx.fillStyle = '#f5dfaf'; ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = '#896447'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-3,-3); ctx.lineTo(3,3); ctx.moveTo(3,-3); ctx.lineTo(-3,3); ctx.stroke();
    ctx.restore();
  }

  function basket(ctx, game) {
    ctx.fillStyle = '#fff5de82';
    ctx.fillRect(LEFT, DANGER, RIGHT - LEFT, FLOOR - DANGER);
    ctx.save();
    ctx.beginPath(); ctx.rect(LEFT, DANGER, RIGHT - LEFT, FLOOR - DANGER); ctx.clip();
    for (const pad of RabbitRoutes.baskets[game.route.basket]) bolster(ctx, pad, game.route.basket);
    ctx.restore();
    ctx.lineWidth = 1.7;
    ctx.strokeStyle = '#857654aa';
    for (const wall of [LEFT, RIGHT]) {
      const dir = wall === LEFT ? -1 : 1;
      ctx.fillStyle = '#f2d6a1'; ctx.fillRect(wall,127,dir*7,FLOOR - 127);
      ctx.strokeStyle = '#ab7c4b'; ctx.lineWidth = 1.3;
      for (let y = 130; y < FLOOR; y += 19) {
        ctx.beginPath(); ctx.moveTo(wall,y); ctx.quadraticCurveTo(wall+dir*6,y+2,wall+dir*9,y+11); ctx.stroke();
      }
      ctx.beginPath(); ctx.ellipse(wall+dir*4,128,9,5,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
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
    for (let row = 0; row < 2; row++) {
      for (let x = 26 + row * 13; x < 413; x += 26) {
        const y = 554 + row * 10 + Math.sin(x / 50);
        ctx.beginPath(); ctx.moveTo(x - 8, y + 3); ctx.quadraticCurveTo(x, y - 7, x + 14, y - 3);
        ctx.strokeStyle = '#a97745'; ctx.lineWidth = 8; ctx.stroke();
        ctx.strokeStyle = '#f3d399'; ctx.lineWidth = 6; ctx.stroke();
        ctx.strokeStyle = '#fff0c2'; ctx.lineWidth = 1.3; ctx.stroke();
      }
    }
  }

  function guide(ctx, game, x) {
    if (game.finalAt) return;
    const { rx, ry } = HEADS[game.current];
    const { x:end, y, path, match, blocked, contact } = RabbitMerge.trajectory(game,x,game.velocity);
    ctx.save();
    // While the last drop is still in the mouth, keep just its own silhouette.
    if (blocked && game.cooldown > 0) { ctx.restore(); return; }
    ctx.globalAlpha = game.cooldown ? .55 : 1;
    ctx.lineCap = 'round';
    ctx.lineWidth = match ? 3.2 : 2;
    ctx.strokeStyle = blocked ? '#af5037' : match ? '#507741' : '#9a794e';
    if (blocked) {
      ctx.beginPath(); ctx.moveTo(x-10,104); ctx.lineTo(x+10,124);
      ctx.moveTo(x-10,124); ctx.lineTo(x+10,104); ctx.stroke();
    } else {
      if (match) {
        ctx.beginPath(); ctx.ellipse(contact.x,contact.y,contact.rx+3,contact.ry+3,0,0,Math.PI*2); ctx.stroke();
      }
      if(path){
        ctx.setLineDash([4,7]);ctx.strokeStyle=match?'#507741':'#92502f';ctx.lineWidth=3;
        ctx.beginPath();ctx.moveTo(x,SPAWN_Y);
        for(const [u,v] of path)ctx.lineTo(u,v);
        ctx.stroke();ctx.setLineDash([]);
      } else if (y > SPAWN_Y + ry * 2) {
        ctx.setLineDash([3,8]); ctx.beginPath(); ctx.moveTo(x, SPAWN_Y + ry + 4); ctx.lineTo(end,y-ry); ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.beginPath(); ctx.ellipse(end,y,rx,ry,0,0,Math.PI*2);
      ctx.fillStyle = match ? '#c7dfaa88' : '#ead2a455'; ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(end-7,y); ctx.lineTo(end+7,y);
      if (match) { ctx.moveTo(end,y-7); ctx.lineTo(end,y+7); }
      else { ctx.moveTo(end-7,y); ctx.lineTo(end,y+6); ctx.lineTo(end+7,y); }
      ctx.stroke();
    }
    rabbit(ctx, game.current, x, SPAWN_Y, rx, ry, 0, true);
    if (game.cooldown) {
      ctx.beginPath(); ctx.arc(x,SPAWN_Y,rx+5,-Math.PI/2,Math.PI*(1.5-2*game.cooldown/RabbitMerge.DROP_DELAY));
      ctx.strokeStyle='#618158'; ctx.stroke();
    }
    ctx.restore();
  }

  function paint(ctx, game, x, sparks, reducedMotion) {
    basket(ctx, game);
    const side = game.route.orders[game.done]?.type;
    if (side === 'L' || side === 'R') {
      ctx.save();
      const x0 = side === 'L' ? LEFT : 220;
      ctx.fillStyle = '#92ab6322';
      ctx.fillRect(x0,DANGER,198,FLOOR-DANGER);
      ctx.strokeStyle = '#6d844a99'; ctx.lineWidth = 1.6;
      ctx.setLineDash([6,8]); ctx.beginPath(); ctx.moveTo(220,DANGER); ctx.lineTo(220,FLOOR); ctx.stroke();
      ctx.setLineDash([]); ctx.lineJoin = 'round'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x0+85,143); ctx.lineTo(x0+94,152); ctx.lineTo(x0+110,134); ctx.stroke();
      ctx.restore();
    }
    if (game.danger > 0) {
      ctx.fillStyle = '#ce65411f';
      ctx.fillRect(LEFT,0,RIGHT-LEFT,DANGER);
      ctx.fillStyle = '#af5037';
      ctx.fillRect(LEFT,DANGER-4,(RIGHT-LEFT)*game.danger/RabbitMerge.DANGER_TIME,4);
    }
    ctx.lineWidth = game.danger > 0 ? 2.5 : 1.4;
    ctx.strokeStyle = game.danger > 0 ? '#a65e48' : '#ad8057';
    ctx.setLineDash([6, 5]); ctx.beginPath(); ctx.moveTo(LEFT, DANGER); ctx.lineTo(RIGHT, DANGER); ctx.stroke(); ctx.setLineDash([]);
    for (const body of game.rabbits.slice().sort((a, b) => b.y - a.y)) {
      const pop = !reducedMotion && body.cascade && body.age < .25 ? Math.sin(body.age * Math.PI * 4) * .09 : 0;
      ctx.fillStyle = '#85694129';
      ctx.beginPath(); ctx.ellipse(body.x,body.y+body.ry*.88,body.rx*.82,body.ry*.16,0,0,Math.PI*2); ctx.fill();
      rabbit(ctx, body.level, body.x, body.y-pop*body.ry, body.rx*(1-pop*.55), body.ry*(1+pop), body.angle, true);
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
      const label = `+${spark.points}${spark.cascade > 1 ? ` ↗${spark.cascade}` : ''}`;
      const inset = ctx.measureText(label).width / 2 + 6;
      const labelX = Math.max(inset, Math.min(440-inset,spark.x));
      ctx.strokeText(label, labelX, y); ctx.fillText(label, labelX, y);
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
