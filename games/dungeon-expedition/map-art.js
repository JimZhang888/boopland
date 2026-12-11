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
    const slot = sprites.get(kind);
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
    if (kind === 'gold') {
      ellipse(ctx, 12, 16, 7, 6, '#be9862', '#816547');
      ellipse(ctx, 16, 12, 7, 6, '#dfbb78', '#816547');
      ellipse(ctx, 16, 12, 3.8, 3, '#ecd198', '#a78253');
    } else if (kind === 'chest') {
      pencil(ctx, [[3, 12], [5, 7], [17, 5], [24, 9], [25, 20], [20, 23], [4, 21]], '#806345', 1.3, '#c2996c');
      pencil(ctx, [[3, 12], [20, 13], [24, 9], [17, 5], [5, 7]], '#806345', 1, '#e4c89b');
      pencil(ctx, [[20, 13], [20, 23]], '#806345', 1);
      pencil(ctx, [[10, 11], [15, 12], [15, 17], [10, 16]], '#806345', 0.9, '#efd499');
    } else if (kind === 'guard') {
      pencil(ctx, [[5, 7], [14, 4], [23, 7], [21, 17], [14, 24], [7, 17]], '#586a56', 1.35, '#c8d4b7');
      pencil(ctx, [[14, 8], [14, 19]], '#78876b', 1.15);
    } else if (kind === 'sweep') {
      pencil(ctx, [[7, 21], [19, 6], [23, 5], [23, 9], [11, 23]], '#6e796e', 1.15, '#d2dad4');
      pencil(ctx, [[5, 17], [13, 24]], '#94754e', 2);
      pencil(ctx, [[3, 13], [6, 8], [11, 5]], '#8a9b8d', 1.2);
    } else {
      ctx.fillStyle = '#5f5545';
      ctx.font = '22px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(fallback[kind], 14, 14);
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

  function drawWall(ctx, x, y, cell, visible, variant) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(cell, cell);
    const is = 0.035, fold = 0.57 + variant * 0.045;
    const edge = visible ? '#6c725b' : '#9b9d88';
    const caps = visible ? ['#a5ad92', '#afb299', '#a8af99', '#b4b5a0'] : ['#c8c8b3', '#c9c8b4', '#c3c7b3', '#cbcab6'];
    pencil(ctx, [[is, 0.11], [0.91, is], [0.98, 0.18], [0.95, 0.92], [0.08, 0.98], [is, 0.82]], edge, 0.022, visible ? '#898f75' : '#b4b6a0');
    pencil(ctx, [[is, 0.11], [0.91, is], [0.98, 0.18], [0.95, fold], [0.45, fold + 0.055], [is, fold]], edge, 0.02, caps[variant]);
    if (cell >= 18) {
      pencil(ctx, [[0.12, 0.17], [0.58, 0.12], [0.83, 0.13]], '#fff7df99', 0.023);
      pencil(ctx, [[0.35 + variant * 0.10, 0.14], [0.39 + variant * 0.10, fold]], '#626b574e', 0.019);
      pencil(ctx, [[0.15, 0.81], [0.38, 0.79], [0.56, 0.81]], '#5f674946', 0.023);
    }
    ctx.restore();
  }

  function drawFloor(ctx, x, y, cell, visible, distance, variant) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(cell, cell);
    const lit = ['#fff6dd', '#faf0d8', '#fff7e3', '#f9f0da'];
    const ambient = ['#f7efd8', '#f0e8d2', '#f8f1de', '#f3ead5'];
    const remembered = ['#e3ddc9', '#e8e0ce', '#e6dfcf', '#e9e3d3'];
    const colors = !visible ? remembered : distance <= 2 ? lit : ambient;
    const nudge = variant * 0.014;
    pencil(ctx, [[0.03, 0.04 + nudge], [0.66, 0.03], [0.97, 0.06], [0.96, 0.97], [0.32, 0.94], [0.035, 0.98 - nudge]], '#b4a18a78', 0.016, colors[variant]);
    if (cell >= 22 && variant === 2) {
      pencil(ctx, [[0.08, 0.77], [0.20, 0.78], [0.25, 0.71], [0.39, 0.70]], '#9f8a694d', 0.015);
    }
    ctx.restore();
  }

  function makeView(width, height, player, overview) {
    const fit = (length, min, max) => {
      const nearestOdd = 2 * Math.floor(length / 88) + 1;
      return Math.min(max, Math.max(min, nearestOdd));
    };
    const cols = overview ? W : fit(width, 7, W);
    const rows = overview ? H : fit(height, 5, H);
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
      ctx.fillStyle = '#f1e9d7';
      ctx.fillRect(0, 0, width, height);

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
          const px = left(x), py = top(y), variation = (x * 11 + y * 7 + x * y) % 4;
          if (!map.seen[i]) {
            ellipse(ctx, px + cell / 2, py + cell / 2, 0.7, 0.7, '#a9957166');
          } else if (map.tiles[i] === 1) {
            drawFloor(ctx, px, py, cell, visible[i], Math.hypot(x - player.x, y - player.y), variation);
          } else {
            drawWall(ctx, px, py, cell, visible[i], variation);
          }
        }
      }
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
        markOnTile(item.type, item.x, item.y, 0.72);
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
      const playerX = left(player.x), playerY = top(player.y);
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
