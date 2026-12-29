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
    if (kind === 'direction') {
      ink('M3 14Q10 9 14 2Q18 9 25 14L19 13L15 15L15 25L12 26L12 15L9 13Z','#f3e7bc','#484e34',1.35);
      ink('M5 13L14 4L13 14L9 12Z','#839664','#516044',.8);
      ink('M14 4L15 13L19 11L23 13Z','#fff4d6','#786746',.8);
      ink('M7 18L10 21M7 21L10 24M20 18L17 21M20 21L17 24',null,'#697352',1.35);
    } else if (kind === 'lantern') {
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
      ink('M3 13L20 12L25 10L25 21L20 24L3 22Z','#ba7548');
      ink('M20 14L25 11V21L20 24Z','#965e42');
      ink('M2 13Q2 6 8 5L19 4Q26 4 26 11L20 15Z','#d89658');
      ink('M2 13Q2 6 7 6L17 7Q21 8 20 15Z','#e9ac61');
      ink('M6 13Q6 8 9 6L12 6Q9 9 9 14Z M15 14Q15 9 12 6L15 6Q18 9 18 15Z','#ffe2a0','#905c37',.8);
      ink('M4 18L19 20M6 21V14M17 23V16',null,'#704634',.75);
      ink('M9 13L14 14L14 18L11 19L9 17Z','#ffe193');
      ink('M11.5 15L11.5 16',null,'#855233',1.4);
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
      grain.fillStyle = i % 3 ? '#68563a09' : '#fffdf623';
      grain.fillRect(x, y, 0.6 + next() * 1.4, 0.5 + next() * 0.85);
    }
    return ctx.createPattern(paper, 'repeat');
  }

  const { createTiles, wash } = window.DungeonTerrain;
  const mix = (a,b,t) => a + (b-a)*t;
  const smooth = t => t*t*(3-2*t);
  const between = (a,b,t) => ({x:mix(a.x,b.x,t),y:mix(a.y,b.y,t)});

  function initialCamera(state) {
    const {player,map} = state;
    // Even-sized rooms put the entry half a cell off centre.
    if (index(player.x,player.y)!==map.entry) return player;
    const open = i => map.seen[i] && map.tiles[i]===1;
    return {
      x:player.x - (open(map.entry-3) ? .5 : 0),
      y:player.y - (open(map.entry-3*W) ? .5 : 0)
    };
  }

  // Keep a short path of actual turns. Fast input speeds up playback without
  // cutting diagonally through a corner or delaying the rules and autosave.
  function createMotion() {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const path = [];
    let camera, facing = 1, lastTime = 0, progress = 0;

    function reset(state) {
      path.length = 0;
      progress = 0;
      camera = initialCamera(state);
      facing = 1;
    }

    function transition(from, to, action) {
      if (from.floor !== to.floor || to.status !== 'playing') {
        reset(to);
        return;
      }
      const last = path.at(-1);
      const start = last?.end || camera || initialCamera(from);
      // Leave a little room to walk before panning the page.
      const follow = (a,b) => Math.max(b-1,Math.min(b+1,a));
      const end = {x:follow(start.x,to.player.x),y:follow(start.y,to.player.y)};
      const walk = from.player.x !== to.player.x || from.player.y !== to.player.y;
      const bump = action.type==='move' && !walk ? action : null;
      const direction = action.dx || last?.direction || facing;
      const seen = getVisible(from);
      const actors = new Map(from.enemies.filter(e=>seen[index(e.x,e.y)]).map(e=>[e.id,e]));
      const chase = to.enemies.some(e=>{
        const old = actors.get(e.id);
        return old && (old.x!==e.x || old.y!==e.y);
      });
      if (!walk && !bump && !chase) {
        if (last) last.to = to;
        return;
      }
      if (!last) lastTime = performance.now();
      path.push({from,to,start,end,walk,bump,direction,seen,actors,vault:action.type==='vault',duration:action.type==='vault'?268:walk?192:144});
    }

    function sample(state) {
      const now = performance.now();
      if (path.length) {
        let delta = now-lastTime;
        lastTime = now;
        while (path.length) {
          const step = path[0];
          const duration = step.duration/path.length;
          const remaining = (1-progress)*duration;
          if (!reduced.matches && !document.hidden && delta<remaining) {
            progress += delta/duration;
            const t = smooth(Math.min(1,progress*1.19));
            const lift = Math.sin(t*Math.PI)*(step.vault?2.9:1);
            const hero = between(step.from.player,step.to.player,t);
            if (step.bump) {
              hero.x += .21*step.bump.dx*lift;
              hero.y += .21*step.bump.dy*lift;
            }
            return {
              state:step.to, step, hero, lift:step.walk?lift:0, facing:step.direction,
              camera:between(step.start,step.end,smooth(progress**1.6)), t
            };
          }
          delta -= remaining;
          progress = 0;
          camera = step.end;
          facing = step.direction;
          path.shift();
        }
      }
      return {state,hero:state.player,camera:camera || initialCamera(state),facing,t:1,lift:0};
    }
    return {transition,reset,sample};
  }

  function makeView(width, height, camera, overview) {
    // The origin stays fractional during a pan. Convert to cells only after
    // applying that origin when hit testing or enumerating visible tiles.
    const rows = Math.max(6.3, Math.min(8.65,height/45));
    const cell = overview ? Math.min(width/(W+.8),height/(H+.8)) : Math.min(88,width/8.45,height/rows);
    return {
      cell,
      ox: (width - (overview ? W : camera.x*2+1)*cell)/2,
      oy: (height - (overview ? H : camera.y*2+1)*cell)/2
    };
  }

  function terrain(ctx, tile, frame, visible, view, width, height, overview) {
    const {map,floor} = frame.state;
    const {cell,ox,oy} = view;
    const walls = [], paving = [];
    const xMin = Math.max(0, Math.floor(-ox/cell)-1);
    const xMax = Math.min(W, Math.ceil((width-ox)/cell)+1);
    const yMin = Math.max(0, Math.floor(-oy/cell)-1);
    const yMax = Math.min(H, Math.ceil((height-oy)/cell)+1);
    const known = (x,y,type) => x>=0 && x<W && y>=0 && y<H &&
      map.seen[index(x,y)] && map.tiles[index(x,y)]===type;
    for (let y=yMin; y<yMax; y++) {
      for (let x=xMin; x<xMax; x++) {
        const i = index(x,y), px = ox+x*cell, py = oy+y*cell;
        if (!map.seen[i]) {
          if (overview) ellipse(ctx,px+cell/2,py+cell/2,.85,.85,'#93764a77');
          continue;
        }
        const v = (Math.imul(i+floor*W,2654435761)>>>16)%13;
        const light = frame.step ? mix(+frame.step.seen[i],+visible[i],frame.t) : +visible[i];
        const alpha = frame.step && !frame.step.from.map.seen[i] ? frame.t : 1;
        let kind = 'floor';
        if (map.tiles[i]===0) {
          const across = known(x-1,y,0) || known(x+1,y,0);
          const along = known(x,y-1,0) || known(x,y+1,0);
          kind = across && along ? 'pillar' :
            known(x,y+1,1) && (x+y)%4===2 ? 'lamp' :
            v<4 ? 'vine' : 'wall';
        }
        (kind==='floor'?paving:walls).push({kind,v,px,py,light,alpha});
      }
    }
    // Foundation, then the flagstones, then the shadows of the raised walls.
    for (const group of [paving,walls]) {
      for (const {px,py,alpha} of group) {
        ctx.fillStyle = '#6c51362b';
        ctx.globalAlpha = alpha;
        ctx.fillRect(px-.025*cell,py+.068*cell,cell*1.05,cell*1.04);
        ctx.fillRect(px,py+.035*cell,cell,cell*1.015);
      }
      for (const {kind,v,px,py,light,alpha} of group) {
        ctx.globalAlpha = alpha*(.68+.32*light);
        tile(ctx,kind,v,floor,px,py,cell);
        if (light<1 && kind==='floor') {
          ctx.globalAlpha = alpha*(1-light);
          ctx.fillStyle='#747e783d';
          ctx.fillRect(px,py,cell+.3,cell+.3);
        }
      }
    }
    for (const {kind,px,py,light,alpha} of walls) {
      if (kind!=='lamp' || !light) continue;
      ctx.globalAlpha = light*alpha;
      wash(ctx,px+cell*.5,py+cell*.55,cell*1.33,'#ffc65c80');
    }
    ctx.globalAlpha = 1;
  }

  function createRenderer(canvas) {
    const ctx = canvas.getContext('2d');
    const tile = createTiles();
    const motion = createMotion();
    const grain = makeGrain(ctx);

    function paint(current, overview, aim, walk=[], landings=[]) {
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
      ctx.imageSmoothingQuality = 'medium';
      ctx.clearRect(0, 0, width, height);
      const frame = motion.sample(current);
      const {state,hero,camera,step,t,lift,facing} = frame;
      const {map} = state;
      const view = makeView(width,height,camera,overview);
      const {cell,ox,oy} = view;
      const visible = getVisible(state);
      const enemies = state.enemies.filter(enemy => visible[index(enemy.x,enemy.y)]);
      const targets = new Set(enemies.flatMap(enemy => enemy.intent?.tiles || []));
      const left = x => ox+x*cell;
      const top = y => oy+y*cell;
      const mark = (kind,x,y,scale,offset=0,flip=false) => {
        ctx.save();
        ctx.translate(left(x+.5),top(y+.5+offset));
        if (flip) ctx.scale(-1,1);
        const size = cell*scale;
        drawMark(ctx,kind,-size/2,-size/2,size);
        ctx.restore();
      };
      terrain(ctx,tile,frame,visible,view,width,height,overview);
      const px = left(hero.x+.5), py = top(hero.y+.5);
      const lampX = px+cell*.38*facing, lampY = py-cell*(.25+.12*lift);
      wash(ctx,lampX,lampY,cell*2.18,'#ffc44d87');
      ctx.save();
      ctx.translate(ox,oy);
      ctx.fillStyle = grain;
      ctx.fillRect(-ox,-oy,width,height);
      ctx.restore();

      const opacity = i => (visible[i]?1:.55)*(step && !step.from.map.seen[i]?t:1);
      for (const i of [map.exit, map.camp]) {
        if (!map.seen[i]) continue;
        const camp = i===map.camp;
        ctx.globalAlpha = opacity(i)*(camp && map.campUsed ? .46 : 1);
        mark(camp?'camp':'stairs',i%W,Math.floor(i/W),.92);
      }
      ctx.globalAlpha = 1;
      for (const i of targets) {
        if (visible[i] && map.tiles[i]===1) drawDanger(ctx,left(i%W),top(Math.floor(i/W)),cell);
      }
      for (const item of state.items) {
        const i = index(item.x,item.y);
        if (!map.seen[i]) continue;
        ctx.globalAlpha = opacity(i);
        ellipse(ctx,left(item.x+.5),top(item.y+.81),cell*.29,cell*.068,'#6f472223');
        mark(item.type,item.x,item.y,.78);
      }
      if (step && state.items.length<step.from.items.length) {
        const loot = step.from.items.find(i=>i.x===state.player.x && i.y===state.player.y);
        if (loot) {
          ctx.globalAlpha = 1-t;
          mark(loot.type,loot.x,loot.y,.78,-t*.6);
        }
      }
      ctx.globalAlpha = 1;
      if (walk.length) {
        ctx.save();
        ctx.lineWidth = Math.max(1.4,cell*.065);
        ctx.strokeStyle = '#20655c';
        ctx.beginPath();
        ctx.moveTo(left(hero.x+.5),top(hero.y+.5));
        for (const n of walk) ctx.lineTo(left(n%map.w+.5),top(Math.floor(n/map.w)+.5));
        ctx.setLineDash([cell*.12,cell*.13]);
        ctx.stroke();
        ctx.setLineDash([]);
        const n=walk.at(-1);
        ctx.beginPath();
        ctx.arc(left(n%map.w+.5),top(Math.floor(n/map.w)+.5),cell*.38,0,2*Math.PI);
        ctx.stroke();
        ctx.restore();
      }
      view.actors = [];
      for (const enemy of enemies) {
        const old = step?.actors.get(enemy.id);
        const {x,y} = old ? between(old,enemy,t) : enemy;
        if (step && !old) ctx.globalAlpha = t;
        view.actors.push({x,y,id:enemy.id});
        ellipse(ctx,left(x+.5),top(y+.81),cell*.34,cell*.095,'#67462f48');
        mark(enemy.type,x,y,1,-.05,x>hero.x);
        const hpWidth = cell*.64, hpHeight = Math.max(1.6,cell*.062);
        ctx.fillStyle = '#674438';
        ctx.fillRect(left(x+.18)-.8,top(y+.9)-.8,hpWidth+1.6,hpHeight+1.6);
        ctx.fillStyle = '#d7634d';
        ctx.fillRect(left(x+.18),top(y+.9),hpWidth*enemy.hp/enemy.maxHP,hpHeight);
        if (enemy.id===aim) {
          ctx.setLineDash([cell*.11,cell*.052]);
          ctx.strokeStyle = '#634d39';
          ctx.lineWidth = Math.max(1,cell*.038);
          ctx.strokeRect(left(x+.06),top(y+.06),cell*.88,cell*.88);
          ctx.setLineDash([]);
        }
        ctx.globalAlpha = 1;
      }
      // The feet lift away from the shadow. The pool of light travels with the lantern.
      ellipse(ctx,px,py+cell*.34,cell*(.46-.07*lift),cell*.13,'#f3bf61bc','#ab6c31');
      ellipse(ctx,px,py+cell*.33,cell*.31,cell*.076,'#71422765');
      mark('player',hero.x,hero.y,1.24,-.1-.12*lift,facing<0);
      wash(ctx,lampX,lampY,cell*.32,'#ffe17291');
      if (overview) {
        ctx.strokeStyle='#ab5a23';
        ctx.lineWidth=1.6;
        ctx.beginPath();
        ctx.arc(px,py,cell*.73,0,2*Math.PI);
        ctx.stroke();
      }
      for (const option of landings) {
        ctx.save();
        ctx.translate(left(option.x+.5),top(option.y+.5));ctx.scale(cell,cell);
        ctx.rotate(Math.atan2(option.dy,option.dx));
        ctx.beginPath();ctx.arc(0,0,.41,0,Math.PI*2);
        ctx.fillStyle=option.danger?'#9f3b27':'#1f675b';ctx.fill();
        ctx.lineWidth=.045;ctx.strokeStyle='#f8eab8';ctx.stroke();
        ctx.beginPath();ctx.moveTo(-.23,0);ctx.lineTo(.22,0);
        ctx.moveTo(.035,-.18);ctx.lineTo(.22,0);ctx.lineTo(.035,.18);
        ctx.lineWidth=.078;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();ctx.restore();
      }
      view.moving = !!step;
      return view;
    }

    return {paint,transition:motion.transition,reset:motion.reset};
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
