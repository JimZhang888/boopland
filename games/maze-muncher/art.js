// All pieces share the same drawings on the board, in the margins and in the guide.
window.MazeArt = (() => {
  'use strict';
  const E = window.MazeMuncher;
  const rivals = ['nib', 'kite', 'stripe', 'loop'];
  const sprites = new Map();
  const ink = '#623d28';
  function path(c, d, fill, stroke, width = 4) {
    const p = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(p); }
  }
  function oval(c, x, y, rx, ry, fill, rotation = 0) {
    c.fillStyle = fill;
    c.beginPath(); c.ellipse(x, y, rx, ry, rotation, 0, 2 * Math.PI); c.fill();
  }
  function wash(c, light, dark) {
    const gradient = c.createLinearGradient(40, 9, 56, 92);
    gradient.addColorStop(0, light); gradient.addColorStop(1, dark);
    return gradient;
  }
  function bean(c, mood) {
    const d = 'M18 18C42 -6 89 9 92 47C96 85 50 107 15 82C2 71 28 62 23 40C22 31 11 25 18 18Z';
    path(c, d, wash(c, mood === 'power' ? '#ffff82' : '#ffdf66', '#f59824'), '#89441a', 5.6);
    path(c, 'M14 79Q36 59 26 35Q43 57 23 80Q62 98 90 56Q76 103 28 88Z', '#d96a293f');
    path(c, 'M27 35Q40 59 20 75', null, '#c57125', 3);
    path(c, 'M27 22Q37 14 51 16', null, '#fff5bf', 6);
    oval(c, 54, 55, 9, 5, '#f58349', -.12);
    if (mood === 'lost') {
      path(c, 'M60 40q6 6 12 0M65 64q6-8 12-2', null, ink, 5);
      oval(c, 81, 47, 4, 6, '#b2dded');
    } else {
      if (mood === 'happy') path(c, 'M57 41q6-11 13-1', null, ink, 5);
      else oval(c, 64, 38, 5.2, 7.4, '#482c1d');
      path(c, 'M66 54Q75 57 81 50Q78 74 66 54Z', '#f08b50', '#6d361a', 4);
    }
  }
  function rival(c, id, scared) {
    const shapes = [
      ['M18 17L66 6L94 35L85 83L37 94L6 66Z','#ffa882','#ee6246','#954535','M39 70L51 55L64 68Z'],
      ['M48 5Q54 5 94 43L55 94L8 46Z','#a5deeb','#54abc8','#315d78','M41 59L51 51L62 59L52 69Z'],
      ['M10 24Q44 2 90 17L92 88L65 80L49 92L29 83L8 91Z','#dfb5eb','#b57ace','#744678','M36 58L65 62M36 69L64 73'],
      ['M8 50C8 -9 93 -7 93 50Q91 98 50 91Q5 95 8 50Z','#b4e09e','#6abd89','#36634d','M42 63a10 10 0 1 1 20 0a10 10 0 1 1-20 0']
    ];
    const [d, light, dark, edge, mark] = shapes[id];
    path(c, d, scared ? wash(c, '#d4e9ff','#789be0') : wash(c, light, dark), scared ? '#304a86' : edge, 5);
    c.save(); c.clip(new Path2D(d));
    path(c,'M6 15L24 58L35 96L0 91ZM21 95L88 73L94 89L72 105Z','#55353222');
    path(c,'M14 19L34 23L68 5ZM13 47L31 20L10 24Z','#fff8e483');
    path(c, id === 1 ? 'M29 36L46 19' : 'M24 26Q31 20 45 19', null,'#fff8ebba',5);
    c.restore();
    if (scared) {
      path(c,'M26 34l12 8-12 5m47-13-11 8 11 5M33 64l8-6 8 6 8-6 8 6',null,'#263c67',5);
    } else {
      oval(c, 36, 41, 5, 6.7, '#382e2a'); oval(c, 65, 40, 5, 6.7, '#382e2a');
      path(c, mark, null, '#392d2b', 4.7);
    }
  }
  function tile(name) {
    if (sprites.has(name)) return sprites.get(name);
    const image = document.createElement('canvas');
    image.width = image.height = 160;
    const c = image.getContext('2d');
    c.scale(1.6, 1.6); c.lineJoin = c.lineCap = 'round';
    if (rivals.includes(name)) rival(c, rivals.indexOf(name), false);
    else if (name.startsWith('flee')) rival(c, +name.slice(-1), true);
    else if (name === 'star') {
      path(c, 'M50 5L64 33L96 38L73 60L79 91L50 76L20 92L26 61L4 38L35 33Z', wash(c,'#fff699','#ffb329'),'#b36b27',6);
      path(c, 'M21 44L42 41L50 24', null, '#fffad1',6);
    } else if (name === 'seed') {
      path(c,'M10 52C18 24 67 0 86 28C110 63 41 103 17 79Q5 69 10 52Z',wash(c,'#ffca56','#db8228'),'#9c5826',8);
      path(c,'M27 53Q37 36 54 34',null,'#fff2af',9);
    } else if (name === 'page') {
      path(c,'M13 14L85 10L89 87L18 91Z','#fff6d9','#7c744b',5);
      path(c,'M56 12L75 10L77 56L66 48L57 57Z','#ee8f6b','#9c593b',3);
      path(c,'M30 36h13M31 51h12M32 69h34',null,'#98a274',5);
    } else if (name === 'heart') {
      path(c,'M49 88C-27 43 16 -7 50 28C84 -9 130 44 49 88Z',wash(c,'#ffa48b','#dd6857'),'#99504a',6);
      path(c,'M21 39Q23 29 32 29',null,'#ffe8d0',6);
    } else if (name === 'return') {
      path(c,'M12 52L91 11L56 91L46 62Z','#fffcdf','#778372',6);
      path(c,'M46 62L90 12',null,'#778372',4);
    } else bean(c, name);
    sprites.set(name, image);
    return image;
  }
  function piece(c, name, x, y, size) {
    c.drawImage(tile(name), x-size/2, y-size/2, size, size);
  }
  function sketch(canvas, name) {
    const wide = ['trail','ready','pause','confirm','lost','won','clear','help','rivals'].includes(name);
    canvas.width = wide ? 560 : 160;
    canvas.height = 160;
    const c = canvas.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    if (!wide) { piece(c,name,80,80,160); return; }
    if (name === 'rivals') {
      rivals.forEach((r,i) => piece(c,r,72+138*i,80,132));
      return;
    }
    if (name === 'help' || name === 'ready') return;
    const success = name === 'clear' || name === 'won';
    const hero = success ? 'happy' : name === 'lost' ? 'lost' : 'bean';
    const x = name === 'trail' ? 106 : 280;
    oval(c,x,144,62,8,'#996b3525');
    piece(c,hero,x,78,153);
    if (name === 'trail') {
      path(c,'M8 59h39M25 79h16M12 99h30M170 32l10-21m7 33 16-12',null,'#db9850',5);
      [241,316,391].forEach(cx => piece(c,'seed',cx,83,52));
      piece(c,'star',492,77,119);
    } else if (success) {
      [92,166,392,470].forEach((cx,i) => piece(c,'star',cx,i===1||i===2?48:99, i===1||i===2?74:45));
    } else if (name === 'lost') {
      path(c,'M157 45q-12 23 14 17q18-12-3-17q-30-2-18 28l-12 23M382 57l16-21M395 71l27-3',null,'#9e9074',6);
    } else {
      piece(c,'page',153,89,90);
      piece(c,name==='confirm'?'return':'heart',404,84,79);
    }
  }

  // Repaint only the stationary pencil marks when the maze or pixel size changes.
  const sheet = document.createElement('canvas');
  const beans = document.createElement('canvas');
  let paintedGrid, paintedCount, powerBeans;
  function walls(grid, pixels, chapter) {
    if (grid === paintedGrid && pixels === sheet.width) return;
    paintedGrid = grid;
    paintedCount = undefined;
    sheet.width = sheet.height = pixels;
    const c = sheet.getContext('2d'), unit = pixels / E.WIDTH;
    c.scale(unit,unit); c.lineCap = 'round';
    const palettes = [
      ['#859352','#afbf71','#d3de93','#ebeeac'],
      ['#668488','#87b6b1','#b0d8ce','#d1ecdc'],
      ['#9a7856','#d3a372','#efc58c','#fbe0ac']
    ];
    const [edge,shade,face,light] = palettes[chapter-1];
    const strokes = new Path2D(), hatching = new Path2D();
    // A little variation at junctions without moving the logical cell centres.
    const point = (x,y) => [x+.5+.018*Math.sin(43*x+y), y+.5+.017*Math.cos(x+13*y)];
    grid.forEach((row,y) => {
      for (let x=0; x<row.length; x++) {
        if (row[x] !== '#') continue;
        const [cx,cy] = point(x,y);
        strokes.moveTo(cx,cy);
        strokes.lineTo(...(row[x+1]==='#' ? point(x+1,y) : [cx+.001,cy]));
        if (grid[y+1]?.[x]==='#') {
          strokes.moveTo(cx,cy); strokes.lineTo(...point(x,y+1));
        }
        if ((x*7+y*3)%6 === 0) {
          for (let i=-1;i<=1;i++) {
            hatching.moveTo(cx-.14*i-.13,cy+.24);
            hatching.lineTo(cx-.14*i+.02,cy-.05+i*.03);
          }
        }
      }
    });
    function layer(color,width,offset) {
      c.save(); c.translate(0,offset);
      c.strokeStyle=color; c.lineWidth=width; c.stroke(strokes); c.restore();
    }
    layer('#a9733628',.91,.075);
    layer(edge,.9,0); layer(shade,.81,.002);
    layer(light,.746,-.051); layer(face,.682,-.019);
    layer(light+'70',.46,-.07);
    layer('#fffadd85',.05,-.15);
    c.lineWidth=.032; c.strokeStyle=edge+'95'; c.stroke(hatching);
    // Grain belongs to the page, so its texture stays fixed while pieces move.
    const texture = c.getImageData(0,0,pixels,pixels);
    const data = texture.data;
    let noise = 73;
    for (let i=0;i<data.length;i+=4) {
      noise = (Math.imul(noise,1664525)+1013904223)>>>0;
      const tint = (noise>>>28)-7;
      if (!data[i+3]) {
        data[i]=160; data[i+1]=125; data[i+2]=67; data[i+3]=Math.max(0,tint);
      } else {
        data[i]+=tint; data[i+1]+=tint; data[i+2]+=tint;
      }
    }
    c.putImageData(texture,0,0);
    for (const x of [.19,E.WIDTH-.19]) {
      const s = x<1 ? -1 : 1;
      path(c,`M${x-s*.09} 11.23l${s*.16} .27l${-s*.16} .27`,null,'#568591',.075);
    }
  }
  function ring(c,x,y,r,color,width,dash=[]) {
    c.beginPath(); c.arc(x,y,r,0,2*Math.PI); c.strokeStyle=color;
    c.lineWidth=width; c.setLineDash(dash); c.stroke(); c.setLineDash([]);
  }
  function guide(c,cells,player) {
    const start = player ? E.position(player) : cells[0];
    c.beginPath();
    c.moveTo(start.x+.5,start.y+.5);
    let previousX = start.x;
    for (let i=1; i<cells.length; i++) {
      const {x,y} = cells[i];
      if (Math.abs(previousX-x)>E.WIDTH/2) {
        const edge = x>previousX ? 0 : E.WIDTH;
        c.lineTo(edge,y+.5);
        c.moveTo(E.WIDTH-edge,y+.5);
      }
      c.lineTo(x+.5,y+.5);
      previousX = x;
    }
    if (player) {
      const end = cells[cells.length-1];
      c.strokeStyle='#77c7aa80'; c.lineWidth=.46; c.stroke();
      c.strokeStyle='#287869'; c.lineWidth=.1; c.stroke();
      ring(c,end.x+.5,end.y+.5,.46,'#fffaf0',.21);
      ring(c,end.x+.5,end.y+.5,.46,'#216e61',.13);
      return;
    }
    c.strokeStyle='#70c5d065'; c.lineWidth=.48; c.stroke();
    c.strokeStyle='#346d88'; c.lineWidth=.095; c.setLineDash([.15,.18]); c.stroke(); c.setLineDash([]);
  }
  // The only change to the pellet set within a page is a collection.
  function collectibles(state, size) {
    if (paintedCount === state.remaining) return;
    paintedCount = state.remaining;
    powerBeans = [];
    if (beans.width !== size || beans.height !== size) beans.width = beans.height = size;
    const brush = beans.getContext('2d');
    const unit = size/E.WIDTH;
    brush.setTransform(unit,0,0,unit,0,0);
    brush.clearRect(0,0,E.WIDTH,E.HEIGHT);
    brush.imageSmoothingQuality = 'high';
    state.pellets.forEach((value,i) => {
      if (!value) return;
      const x = i%E.WIDTH+.5, y = Math.floor(i/E.WIDTH)+.5;
      if (value === 1) piece(brush,'seed',x,y,.38);
      else powerBeans.push({x,y});
    });
  }
  function draw(c,state,route,reduce) {
    const size = c.canvas.width, unit = size/E.WIDTH;
    walls(state.map.grid,size,Math.ceil(state.level/4));
    c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,size,size); c.drawImage(sheet,0,0);
    c.imageSmoothingQuality = "high";
    c.scale(unit,unit); c.lineCap = c.lineJoin = 'round';
    if (route) guide(c,route);
    if (state.path?.length > 1) guide(c,state.path,state.player);
    collectibles(state,size);
    c.drawImage(beans,0,0,E.WIDTH,E.HEIGHT);
    const pulse = reduce ? 0 : Math.sin(state.totalMs/215);
    for (const {x,y} of powerBeans) {
      oval(c,x,y,.526,.526,'#ffe47766');
      ring(c,x,y,.49,'#e2a543',.038);
      piece(c,'star',x,y,.84+pulse*.05);
    }
    if (state.lure) {
      const x=state.lure.x+.5,y=state.lure.y+.5;
      oval(c,x,y,.54,.54,'#d0f3ec');
      ring(c,x,y,.58,'#267974',.095,[.19,.14]);
      c.save();
      c.globalAlpha=.7;
      piece(c,'bean',x,y,.88);
      c.restore();
      c.beginPath();
      c.arc(x,y,.76,-Math.PI/2,Math.PI*(state.lure.ms/2000-.5));
      c.lineWidth=.12;c.strokeStyle='#166c76';c.stroke();
    }
    function actor(a,paint) {
      const {x,y} = E.position(a);
      paint(x+.5,y+.5);
      if (y===E.TUNNEL_Y && x>E.WIDTH-1) paint(x+.5-E.WIDTH,y+.5);
    }
    for (const enemy of state.enemies) actor(enemy,(x,y)=>{
      if (enemy.mode==='return') { piece(c,'return',x,y,.73); return; }
      if (enemy.releaseMs>0) c.globalAlpha=.74;
      oval(c,x,y+.424,.39,.084,'#68402a32');
      piece(c,state.powerMs ? 'flee'+enemy.id : rivals[enemy.id],x,y,1.02);
      if (E.distracted(state,enemy)) ring(c,x,y,.56,'#267974',.085,[.18,.13]);
      if (state.powerMs>0 && state.powerMs<1800) ring(c,x,y,.51,'#c16c40',.06,[.13,.14]);
      c.globalAlpha=1;
    });
    actor(state.player,(x,y)=>{
      c.save(); c.translate(x,y);
      if (state.powerMs || state.invincibleMs) {
        const color=state.powerMs?'#ed9320':'#478d82';
        ring(c,0,0,.55+pulse*.016,color,.06,state.powerMs?[]:[.115,.12]);
      }
      oval(c,0,.46,.36,.092,'#92522740');
      const dir=state.player.dir;
      if (dir==='left') c.scale(-1,1);
      if (dir==='up'||dir==='down') c.rotate(dir==='up'?-Math.PI/2:Math.PI/2);
      if (!reduce && state.player.to) {
        const stretch=Math.sin(state.player.progress*Math.PI)*.046;
        c.scale(1+stretch,1-stretch);
        path(c,'M-.62 -.13h-.18M-.59 .08h-.13',null,'#dc8b32',.065);
      }
      piece(c,state.powerMs?'power':'bean',0,0,1.14);
      c.restore();
    });
  }
  return {draw,sketch};
})();
