(() => {
  'use strict';

  const { W, H, index, visible: getVisible } = window.DungeonEngine;
  const atlas = new Image();
  const spriteSize = 128;
  const sprites = new Map([
    'player', 'rat', 'brute', 'archer', 'warden', 'boss', 'camp', 'stairs',
    'potion', 'bomb', 'weapon', 'armor'
  ].map((kind, index) => [kind, index]));
  const fallback = {
    player: '♟', rat: '●', brute: '■', archer: '➶', warden: '♜', boss: '♛',
    camp: '♨', stairs: '≋', potion: '♥', bomb: '✷', weapon: '†', armor: '◆'
  };

  function pencil(ctx, points, stroke, width, fill) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function ellipse(ctx, x, y, width, height, fill, stroke) {
    ctx.beginPath();
    ctx.ellipse(x, y, width, height, 0, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }
  }

  function drawMark(ctx, kind, x, y, size) {
    const sprite = kind === 'guard' ? 'armor' : kind === 'sweep' ? 'weapon' : kind;
    const slot = sprites.get(sprite);
    if (slot !== undefined && atlas.naturalWidth) {
      const sx = slot % 4 * spriteSize;
      const sy = Math.floor(slot / 4) * spriteSize;
      ctx.drawImage(atlas, sx, sy, spriteSize, spriteSize, x, y, size, size);
      return;
    }
    if (kind === 'danger') {
      drawDanger(ctx, x, y, size);
      return;
    }

    // The small HUD marks share the map's pencil outline and earthy pigments.
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 28, size / 28);
    function ink(d, fill, stroke = '#705b41', width = 1.2) {
      const path = new Path2D(d);
      ctx.lineCap = ctx.lineJoin = 'round';
      if (fill) { ctx.fillStyle = fill; ctx.fill(path); }
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke(path);
    }
    if (kind === 'lantern') {
      ink('M10 7C7 0 21 0 18 7');
      ink('M6 10Q13 0 22 10L21 23Q14 25 7 23Z','#cba262');
      ink('M7 11L21 10.8L20 22H8Z','#ffe5a2');
      ink('M9 21L19 11M19 21L9 11', null,'#bf8647',1);
      ink('M14 12Q8 19 14 20Q19 19 14 12Z','#fffbea','#f7c973',.8);
      ink('M5 11L23 10.5M6 23Q13 22 22 23L22 25Q14 26 6 25Z','#cda562');
    } else if (kind === 'heart') {
      ink('M14 8C6 -2 -4 10 14 24C32 11 22 -2 14 8Z','#c87d68','#925447',1.6);
      ink('M6 12Q5 9 9 8',null,'#ffe2c5',2);
    } else if (kind === 'focus' || kind === 'seal') {
      if (kind === 'seal') ellipse(ctx,14,14,12,12,'#b66a51','#724735');
      ink('M14 2L18 10L25 14L18 17L14 26L10 18L3 14L10 10Z',
        kind === 'seal' ? '#f6d592' : '#91acb0', '#54676b');
      ink('M14 7L13 14L9 14', null,'#fdf8e8',1.6);
    } else if (kind === 'leaf') {
      ink('M5 21Q3 9 24 4Q22 23 5 21Z','#a7b47d','#68784f');
      ink('M3 24L17 12M11 17L11 13M14 15L18 15',null,'#68784f');
    } else if (kind === 'book') {
      ink('M3 7L19 4L24 21L8 25Q5 25 5 22Z','#f7e7c2');
      ink('M6 22Q5 20 8 20L23 17L19 3L4 5Q2 6 3 9Z','#bf895b');
      ink('M6 6L9 19M17 4L21 17M11 9L15 8',null,'#80583e');
      ink('M14 20L15 26L17 24L19 25L18 19Z','#819566');
    } else if (kind === 'map') {
      ink('M2 6L10 3L18 6L26 4L25 22L17 25L10 22L2 24Z','#f2dfb7');
      ink('M10 3L10 22M18 6L17 25',null,'#b89869',.9);
      ink('M4 18L6 11L10 16L13 12L15 16Z','#91a081','#617455');
      ink('M19 12L23 16M23 12L19 16',null,'#b15e41',1.6);
    } else if (kind === 'gold') {
      ellipse(ctx, 12, 16, 7, 6, '#be9862', '#816547');
      ellipse(ctx, 16, 12, 7, 6, '#dfbb78', '#816547');
      ellipse(ctx, 16, 12, 3.8, 3, '#ecd198', '#a78253');
    } else if (kind === 'chest') {
      pencil(ctx, [[3, 12], [5, 7], [17, 5], [24, 9], [25, 20], [20, 23], [4, 21]], '#806345', 1.3, '#c2996c');
      pencil(ctx, [[3, 12], [20, 13], [24, 9], [17, 5], [5, 7]], '#806345', 1, '#e4c89b');
      pencil(ctx, [[20, 13], [20, 23]], '#806345', 1);
      pencil(ctx, [[10, 11], [15, 12], [15, 17], [10, 16]], '#806345', 0.9, '#efd499');
    } else {
      ctx.fillStyle = '#5f5545';
      ctx.font = '22px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(fallback[sprite] || '·', 14, 14);
    }
    ctx.restore();
  }

  function drawDanger(ctx, x, y, cell) {
    const inset = Math.max(0.6, cell * 0.037);
    ctx.save();
    ctx.beginPath();
    ctx.rect(x + inset, y + inset, cell - 2 * inset, cell - 2 * inset);
    ctx.clip();
    ctx.fillStyle = '#ce84724a';
    ctx.fillRect(x, y, cell, cell);
    for (let shade = -3; shade <= 3; shade++) {
      const dx = shade * cell * 0.31;
      pencil(ctx, [[x + dx, y + cell], [x + dx + cell, y]], '#a45747c7', Math.max(0.9, cell * 0.032));
    }
    ctx.restore();
    ctx.strokeStyle = '#a55d4c';
    ctx.lineWidth = inset;
    ctx.strokeRect(x + inset, y + inset, cell - 2 * inset, cell - 2 * inset);
  }

  function makeGrain(ctx) {
    const paper = document.createElement('canvas');
    paper.width = paper.height = 144;
    const grain = paper.getContext('2d');
    let seed = 842;
    const next = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32;
    for (let i = 0; i < 2300; i++) {
      const x = next() * paper.width;
      const y = next() * paper.height;
      grain.fillStyle = i % 3 ? '#68563a0b' : '#fffdf63d';
      grain.fillRect(x, y, 0.6 + next() * 1.4, 0.5 + next() * 0.85);
    }
    return ctx.createPattern(paper, 'repeat');
  }

  // Tile variants depend on world coordinates so the pencil marks stay put as the camera moves.
  function drawWall(ctx, x, y, cell, visible, variant) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(cell, cell);
    const edge = visible ? '#78745e' : '#a9a48d';
    const top = ['#c4c5a7','#d4cbb0','#c1c3a6','#cfc9ac'][variant % 4];
    const chip = .07 + .018 * (variant % 4);
    pencil(ctx, [[.04,.18],[.95,.18],[.98,.82],[.91,.95],[.18,.97],[.03,.88]],
      edge,.022,visible ? '#a39f83' : '#c2bfaa');
    pencil(ctx, [[.025,.13],[chip,.04],[.83,.025],[.96,.11],[.98,.58],[1-chip,.72],
      [.12,.74],[.02,.65]], edge,.021,visible ? top : '#d8d4c0');
    if (cell >= 22) {
      pencil(ctx, [[.075,.39],[.08,.15],[chip+.045,.085],[.62,.07]],'#fff9dbb3',.03);
      pencil(ctx, [[.15,.78],[.77,.765],[.91,.71]],'#68634f66',.024);
      for(let n=0;n<3;n++){
        const u = .58 + n*.082;
        pencil(ctx,[[u,.895],[u+.057,.804]],'#655b464d',.019);
      }
      if (variant % 3 === 0) {
        pencil(ctx, [[.56,.03],[.48,.22],[.53,.29],[.39,.38]],'#776c547e',.02);
      } else {
        ellipse(ctx,.23,.55,.056,.021,'#7e724938');
        ellipse(ctx,.33,.49,.025,.018,'#7e724942');
      }
      if (variant === 5 || variant === 8) {
        pencil(ctx, [[.13,.20],[.21,.4],[.36,.58],[.36,.83]],'#596543',.026);
        for (const [a,b,angle] of [[.18,.32,-1],[.28,.48,1],[.36,.68,-1]]) {
          ctx.save();
          ctx.translate(a,b);
          ctx.scale(angle,1);
          pencil(ctx,[[0,0],[.08,-.065],[.22,-.03],[.15,.075],[.05,.084],[0,0]],'#65704e',.018,visible?'#8c9e68':'#b1b597');
          ctx.restore();
        }
      }
    }
    ctx.restore();
  }

  function drawFloor(ctx, x, y, cell, visible, distance, variant) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(cell, cell);
    const paper = visible ? (distance <= 1 ? '#fff1c9' : distance <= 3 ? '#fff9e7' : '#f9efd9') : '#e5dfce';
    ctx.fillStyle = '#c8b998';
    ctx.fillRect(0,0,1,1);
    const shift = .005 * variant;
    pencil(ctx, [[.016,.06],[.07,.017],[.95,.01],[.987,.05+shift],[.98,.92],[.93,.973],
      [.32,.975-shift/3],[.012,.98]],'#bba78099',.014,paper);
    if (cell >= 25 && variant % 4 === 1) {
      pencil(ctx, [[.1, .85], [.21, .73]], '#b0966266', .017);
      pencil(ctx, [[.19, .85], [.27, .77]], '#b0966266', .017);
    } else if (cell >= 25 && variant === 2) {
      pencil(ctx, [[.74,.04],[.73,.16],[.64,.18],[.56,.28]], '#9f8a6966', .017);
    }
    ctx.restore();
  }

  function makeView(width, height, player, overview) {
    // Follow at room scale. A portrait view should not shrink the player's tile to fit the whole floor.
    const target = Math.max(36, Math.min(78, height / 9, width / 9));
    const fit = (length, min, max) => Math.min(max, Math.max(min, 2 * Math.floor(length / (target * 2)) + 1));
    const cols = overview ? W : fit(width, 7, 17);
    const rows = overview ? H : fit(height, 5, 13);
    const cell = Math.min(width / cols, height / rows);
    return {
      x0: overview ? 0 : player.x - Math.floor(cols / 2),
      y0: overview ? 0 : player.y - Math.floor(rows / 2),
      cols, rows, cell,
      ox: (width - cols * cell) / 2, oy: (height - rows * cell) / 2
    };
  }

  function createRenderer(canvas) {
    const ctx = canvas.getContext('2d');
    const grain = makeGrain(ctx);

    return function paint(state, overview, aim) {
      const { width, height } = canvas.getBoundingClientRect();
      if (width < 1 || height < 1) return null;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.max(1, Math.round(width * dpr));
      const pixelHeight = Math.max(1, Math.round(height * dpr));
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      ctx.setTransform(pixelWidth / width, 0, 0, pixelHeight / height, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const { player, map } = state;
      const view = makeView(width, height, player, overview);
      const { x0, y0, cols, rows, cell, ox, oy } = view;
      const visible = getVisible(state);
      const enemies = state.enemies.filter(enemy => visible[index(enemy.x, enemy.y)]);
      const targets = new Set(enemies.flatMap(enemy => enemy.intent?.tiles || []));
      const inView = (x, y) => x >= x0 && y >= y0 && x < x0 + cols && y < y0 + rows;
      const left = x => ox + (x - x0) * cell;
      const top = y => oy + (y - y0) * cell;
      const markOnTile = (kind, x, y, scale = 0.9) => {
        const gap = (1 - scale) * cell / 2;
        drawMark(ctx, kind, left(x) + gap, top(y) + gap, scale * cell);
      };

      for (let y = Math.max(0, y0); y < Math.min(H, y0 + rows); y++) {
        for (let x = Math.max(0, x0); x < Math.min(W, x0 + cols); x++) {
          const i = index(x, y);
          const px = left(x), py = top(y), variation = (x * 17 + y * 29 + x * y * 3) % 11;
          if (!map.seen[i]) {
            if (overview) ellipse(ctx, px + cell / 2, py + cell / 2, 0.85, 0.85, '#93764a77');
          } else if (map.tiles[i] === 1) {
            drawFloor(ctx, px, py, cell, visible[i], Math.hypot(x - player.x, y - player.y), variation);
          } else {
            drawWall(ctx, px, py, cell, visible[i], variation);
          }
        }
      }
      // The lamp and ochre line locate the player even in a cleared room.
      const playerX = left(player.x), playerY = top(player.y);
      const glow = ctx.createRadialGradient(playerX+cell*.75, playerY+cell*.36,0,
        playerX+cell*.75, playerY+cell*.36,cell*1.7);
      glow.addColorStop(0,'#ffcb5480');
      glow.addColorStop(1,'#ffce5800');
      ctx.fillStyle = glow;
      ctx.fillRect(playerX-cell,playerY-1.4*cell,3.5*cell,3.5*cell);
      ctx.strokeStyle = '#ba8434';
      ctx.lineWidth = Math.max(1,cell*.04);
      ctx.strokeRect(playerX+.04*cell,playerY+.04*cell,.92*cell,.92*cell);
      ctx.fillStyle = grain;
      ctx.fillRect(0, 0, width, height);

      for (const i of [map.exit, map.camp]) {
        const x = i % W, y = Math.floor(i / W);
        if (!map.seen[i] || !inView(x, y)) continue;
        const camp = i === map.camp;
        ctx.globalAlpha = (visible[i] ? 1 : 0.55) * (camp && map.campUsed ? 0.46 : 1);
        markOnTile(camp ? 'camp' : 'stairs', x, y, 0.92);
      }
      ctx.globalAlpha = 1;
      for (const i of targets) {
        const x = i % W, y = Math.floor(i / W);
        if (visible[i] && inView(x, y) && map.tiles[i] === 1) drawDanger(ctx, left(x), top(y), cell);
      }
      for (const item of state.items) {
        const i = index(item.x, item.y);
        if (!map.seen[i] || !inView(item.x, item.y)) continue;
        ctx.globalAlpha = visible[i] ? 1 : 0.55;
        markOnTile(item.type, item.x, item.y, 0.8);
      }
      ctx.globalAlpha = 1;
      for (const enemy of enemies) {
        if (!inView(enemy.x, enemy.y)) continue;
        const px = left(enemy.x), py = top(enemy.y);
        ellipse(ctx, px + cell * 0.5, py + cell * 0.79, cell * 0.30, cell * 0.095, '#70534026');
        markOnTile(enemy.type, enemy.x, enemy.y, 0.95);
        const hpWidth = cell * 0.58, hpHeight = Math.max(1.5, cell * 0.055);
        ctx.fillStyle = '#c5ad9e';
        ctx.fillRect(px + cell * 0.21, py + cell * 0.91, hpWidth, hpHeight);
        ctx.fillStyle = '#9b554c';
        ctx.fillRect(px + cell * 0.21, py + cell * 0.91, hpWidth * enemy.hp / enemy.maxHP, hpHeight);
        if (enemy.id === aim) {
          ctx.setLineDash([cell * 0.11, cell * 0.052]);
          ctx.strokeStyle = '#634d39';
          ctx.lineWidth = Math.max(1, cell * 0.038);
          ctx.strokeRect(px + cell * 0.06, py + cell * 0.06, cell * 0.88, cell * 0.88);
          ctx.setLineDash([]);
        }
      }
      ellipse(ctx, playerX + cell * 0.5, playerY + cell * 0.79, cell * 0.34, cell * 0.12, '#ead096', '#937542');
      markOnTile('player', player.x, player.y, 1);
      return view;
    };
  }

  function paintMarks(root = document) {
    for (const canvas of root.querySelectorAll('canvas[data-mark]')) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const size = Math.min(canvas.width, canvas.height);
      drawMark(ctx, canvas.dataset.mark, (canvas.width - size) / 2, (canvas.height - size) / 2, size);
    }
  }

  function load(redraw) {
    paintMarks();
    atlas.addEventListener('load', () => {
      paintMarks();
      redraw();
    }, { once: true });
    atlas.src = './assets/expedition-sprites.webp';
  }

  window.DungeonMapArt = { createRenderer, load, paintMarks };
})();
