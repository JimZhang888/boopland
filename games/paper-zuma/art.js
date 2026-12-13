// Shared artwork for the board, the field guide and the title illustration.
window.PaperZumaArt = function (onLoad) {
  'use strict';
  const E = window.PaperZuma, tau = Math.PI * 2;
  const colors = [
    { light:'#ffb893', fill:'#f38468', edge:'#a33e2b' },
    { light:'#dbe990', fill:'#a5c964', edge:'#4c702d' },
    { light:'#aee1f8', fill:'#72b7e1', edge:'#2b607e' },
    { light:'#ffe79a', fill:'#ffc74c', edge:'#9c5c12' },
    { light:'#e3c3f4', fill:'#b591d8', edge:'#704888' }
  ];
  const images = {};
  for (const name of ['frog', 'lily', 'hollow', 'daisies', 'cosmos', 'snail']) {
    const img = images[name] = new Image();
    img.onload = onLoad;
    img.src = 'assets/' + name + '.webp';
  }

  function sprite(c, name, x, y, width, angle = 0, alpha = 1) {
    const img = images[name];
    if (!img.complete || !img.naturalWidth) return;
    const h = width * img.naturalHeight / img.naturalWidth;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.globalAlpha *= alpha;
    c.drawImage(img, -width / 2, -h / 2, width, h);
    c.restore();
  }
  function stroke(c, color, width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  function oval(c, x, y, rx, ry, color) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, tau);
    c.fillStyle = color;
    c.fill();
  }
  // Fixed seed keeps grain still on resize and independent of the level RNG.
  function pencil(seed) {
    return () => (seed = seed * 16807 % 2147483647) / 2147483647;
  }
  function paintBall(paint, id) {
    const tile = document.createElement('canvas');
    tile.width = tile.height = 132;
    const c = tile.getContext('2d'), rand = pencil(97 + id);
    c.scale(3, 3);
    c.translate(22, 22);
    c.lineCap = c.lineJoin = 'round';
    oval(c, 0, 2.2, 18.2, 18.2, '#74421c32');
    const wash = c.createRadialGradient(-6, -9, 1, 0, 0, 19);
    wash.addColorStop(0, paint.light);
    wash.addColorStop(.68, paint.fill);
    wash.addColorStop(.95, paint.edge + 'ce');
    wash.addColorStop(1, paint.edge);
    oval(c, 0, 0, 17.55, 17.55, paint.fill);
    c.fillStyle = wash;
    c.fill();
    stroke(c, paint.edge, 1.05);
    for (let i = 0; i < 1300; i++) {
      const a = rand() * tau, r = Math.sqrt(rand()) * 17;
      c.fillStyle = rand() < .5 ? '#fffdea32' : paint.edge + '27';
      c.fillRect(Math.cos(a) * r, Math.sin(a) * r, .3 + rand() * .65, .4);
    }
    c.beginPath();
    c.arc(.1, .4, 14.8, .49, 1.69);
    stroke(c, paint.light + '8f', 1.2);
    c.beginPath();
    c.arc(0, 0, 14.6, -2.88, -2.11);
    stroke(c, '#fffbe3ef', 2.15);
    oval(c, -4.4, -14, 1.1, 1, '#fffbe7');
    c.beginPath();
    switch (id) {
      case 0: c.moveTo(0,-8.4); c.lineTo(7,0); c.lineTo(0,8.1); c.lineTo(-7,0); c.closePath(); break;
      case 1: c.ellipse(0,0,6.7,6.9,-.22,0,tau); break;
      case 2: c.moveTo(0,-7.9); c.lineTo(7.7,6); c.lineTo(-7.8,6); c.closePath(); break;
      case 3: c.moveTo(-7,0); c.lineTo(7,.2); c.moveTo(.1,-7); c.lineTo(0,7.2); break;
      case 4: c.rect(-6,-6,12,12); break;
    }
    stroke(c, paint.light + '98', 3.9);
    stroke(c, paint.edge, 2.65);
    return tile;
  }
  const tiles = colors.map(paintBall);
  function marble(c, x, y, color, radius = E.RADIUS, alpha = 1) {
    const r = radius * 22 / 18, previous = c.globalAlpha;
    c.globalAlpha = alpha;
    c.drawImage(tiles[color], x - r, y - r, 2*r, 2*r);
    c.globalAlpha = previous;
  }

  // Build the inset channel off the same centreline used for swept collisions.
  function rail(c, path) {
    const rand = pencil(328);
    c.save();
    c.lineJoin = c.lineCap = 'round';
    c.beginPath();
    for (const p of path.samples) c.lineTo(p.x, p.y);
    c.shadowColor = '#8c5a3540';
    c.shadowBlur = 6;
    c.shadowOffsetY = 4;
    stroke(c, '#a7784d', 54);
    c.shadowColor = 'transparent';
    stroke(c, '#ffedbf', 51);
    stroke(c, '#efd19c', 48);
    stroke(c, '#ae793f', 41);
    stroke(c, '#cf9d63', 38);
    stroke(c, '#e6bd83', 33);
    stroke(c, '#f2d29c', 26);
    // Break up the pencil edges and draw fine wood fibres that follow each bend.
    for (let i = 0; i < path.length * 1.25; i++) {
      const s = path.length * rand(), side = rand() < .5 ? -1 : 1;
      const d = (i % 3 ? 19 + rand()*7 : rand()*18) * side;
      const length = 2 + rand() * 32;
      c.beginPath();
      for (let j = 0; j <= 4; j++) {
        const p = path.at(s + j * length / 4);
        const offset = d + Math.sin(j * .9 + i) * .45;
        c.lineTo(p.x - p.ty * offset, p.y + p.tx * offset);
      }
      stroke(c, rand() < .5 ? '#fff4cc50' : '#975d3026', rand() + .35);
    }
    c.restore();
  }
  function water(c, x, y, r, depth = .6) {
    c.save();
    c.translate(x, y);
    c.scale(r, r * depth);
    const wash = c.createRadialGradient(0, 0, 0, 0, 0, 1);
    wash.addColorStop(0, '#8ac9bcaa');
    wash.addColorStop(.6, '#b6ded083');
    wash.addColorStop(1, '#d5e8d900');
    oval(c, 0, 0, 1, 1, wash);
    for (let i = 0; i < 11; i++) {
      const a = .3 + i * 2.9;
      c.beginPath();
      c.ellipse(0, .06, .45+i*.038, .48+i*.039, 0, a, a+.42+i*.04);
      stroke(c, i%3 ? '#fffff4dd' : '#73aea15c', .012);
    }
    c.restore();
  }
  function background(game, scale, t) {
    const sheet = document.createElement('canvas');
    sheet.width = Math.round(E.WIDTH * scale);
    sheet.height = Math.round(E.HEIGHT * scale);
    const c = sheet.getContext('2d');
    c.scale(sheet.width / E.WIDTH, sheet.height / E.HEIGHT);
    const {path, origin, level} = game;
    const start = path.at(0), end = path.at(path.length);
    const flip = level % 3 === 2;
    water(c, origin.x, origin.y, 191);
    sprite(c, 'lily', origin.x, origin.y+3, 156, -.18);
    rail(c, path);
    // The recess at the start and the hollow both sit on the actual endpoints.
    oval(c, start.x, start.y, 20, 20, '#845831');
    oval(c, start.x, start.y, 17, 17, '#614329');
    sprite(c, 'hollow', end.x+1, end.y+5, 89);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '23px KaiTi, Georgia, "Microsoft YaHei", serif';
    c.lineJoin = 'round';
    c.strokeStyle = '#fff5df';
    c.lineWidth = 5;
    c.fillStyle = '#684929';
    for (const [label, x, y] of [[t('entry'), start.x, start.y+(flip ? -46 : 47)],
                                 [t('exit'), end.x, end.y+(flip ? -61 : 63)]]) {
      c.strokeText(label, x, y, 115);
      c.fillText(label, x, y, 115);
    }
    return sheet;
  }

  function frog(c, game, angle, recoil) {
    c.save();
    c.translate(game.origin.x, game.origin.y);
    c.rotate(angle + Math.PI / 2);
    // The frog recoils behind the loaded marble. Its centre stays on Game.fire().
    sprite(c, 'frog', 0, 20 + recoil*4, 105);
    marble(c, 0, 48 + recoil*4, game.next, 13.5);
    c.restore();
    marble(c, game.origin.x+48*Math.cos(angle), game.origin.y+48*Math.sin(angle), game.current);
  }

  function accents(c, x, y, color) {
    c.save();
    c.translate(x, y);
    c.lineCap = 'round';
    for (const side of [1, -1]) {
      c.beginPath();
      c.moveTo(side*44, 1); c.lineTo(side*62, -5);
      c.moveTo(side*36, -13); c.lineTo(side*49, -28);
      c.moveTo(side*21, -23); c.lineTo(side*26, -33);
      stroke(c, color, 3.8);
    }
    c.restore();
  }
  function titleScene(c) {
    water(c, 330, 274, 247, .4);
    sprite(c, 'daisies', 133, 202, 121, -.47);
    sprite(c, 'cosmos', 523, 197, 122, .5);
    sprite(c, 'lily', 324, 282, 178, .05);
    sprite(c, 'frog', 330, 285, 151);
    marble(c, 330, 331, 3, 21);
    c.save();
    c.translate(330, 56);
    c.scale(1.52, 1.52);
    const length = 358, radius = 492;
    const at = s => {
      const a = (s-length/2)/radius;
      return {x:radius*Math.sin(a), y:radius*(1-Math.cos(a)), tx:Math.cos(a), ty:Math.sin(a)};
    };
    rail(c, {length, at, samples:Array.from({length:length+1}, (_,i)=>at(i))});
    [1,3,2,1,0,0,3,2,2,1].forEach((color,i) => {
      const p = at(17+i*36);
      marble(c, p.x, p.y, color);
    });
    c.restore();
    c.beginPath();
    c.lineCap = 'round';
    c.moveTo(319,110); c.lineTo(330,96); c.lineTo(341,110);
    stroke(c, '#c5623f', 5);
    for (let y = 112; y <= 138; y += 12) oval(c, 330, y, 2.7, 3.6, '#c5623f');
    accents(c, 330, 171, '#d99c37');
    marble(c, 330, 177, 0, 30);
  }
  function vignette(canvas, phase) {
    const c = canvas.getContext('2d');
    c.setTransform(2,0,0,2,0,0);
    c.clearRect(0, 0, 660, 376);
    if (phase === 'ready') return titleScene(c);
    water(c, 330, 236, 300, .45);
    if (phase === 'lost') {
      sprite(c, 'hollow', 335, 236, 281);
      marble(c, 333, 160, 0, 49);
      marble(c, 272, 65, 2, 49);
    } else if (phase === 'paused') {
      sprite(c, 'daisies', 445, 137, 246, .2);
      sprite(c, 'snail', 302, 224, 395);
    } else {
      sprite(c, 'daisies', 199, 182, 261, -.4);
      sprite(c, 'cosmos', 456, 185, 265, .42);
      sprite(c, 'lily', 333, 232, 280);
      sprite(c, 'frog', 331, 213, 211);
      accents(c, 331, 82, '#dc9439');
    }
  }
  function example(canvas) {
    const c = canvas.getContext('2d');
    c.setTransform(2,0,0,2,0,0);
    c.clearRect(0,0,360,72);
    [0,0,0].forEach((id,i)=>marble(c, 50+36*i, 36, id));
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(163,36); c.quadraticCurveTo(182,33,204,36);
    c.lineTo(194,28); c.moveTo(204,36); c.lineTo(194,43);
    stroke(c,'#8d805f',2);
    sprite(c, 'daisies', 272, 36, 68);
  }
  return { colors, background, marble, frog, vignette, example };
};
