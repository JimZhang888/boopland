// Shared drawings for the field, field notes and workshop. Coordinates use the
// game's 600 × 480 space. All texture variation is independent of the simulation.
window.KeepArt = (() => {
  'use strict';
  const ink = '#624d38', cream = '#fff7d6', moss = '#76854c';
  const palette = {
    ember: ['#ffbc4b','#c6542e'], frost: ['#a4deee','#4179a6'], thorn: ['#b8ce78','#497446'],
    spark: ['#fae084','#ad6a28'], sap: ['#dbd36c','#85842f'], tide: ['#8bd6cc','#287782'],
    echo: ['#d0b5de','#815598'], bloom: ['#f8b1ae','#b2536d'], mist: ['#fed08d','#6b91ae'],
    tempest: ['#b1cbf4','#645397'], wildfire: ['#f79b58','#7e8e37'], briar: ['#efaaa8','#54875a'],
    maelstrom: ['#91dedb','#64529a'], voltaic: ['#ffd266','#56844b']
  };
  const paths = new Map();
  function brush(g) {
    g.lineCap = g.lineJoin = 'round';
    function paint(p, fill, stroke, width) {
      if (fill) { g.fillStyle = fill; g.fill(p); }
      if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(p); }
    }
    function shape(d, fill, stroke = ink, width = 1.4) {
      if (!paths.has(d)) paths.set(d, new Path2D(d));
      paint(paths.get(d), fill, stroke, width);
    }
    function line(d, stroke = ink, width = 1.2) { shape(d, null, stroke, width); }
    function oval(x,y,w,h,fill,stroke,width = 1.2, angle = 0) {
      const p = new Path2D(); p.ellipse(x,y,w,h,angle,0,Math.PI*2); paint(p,fill,stroke,width);
    }
    function at(x,y,s,draw,angle = 0,sy = s) {
      g.save(); g.translate(x,y); g.rotate(angle); g.scale(s,sy); draw(); g.restore();
    }
    return { shape, line, oval, at };
  }
  // Each orb carries its own painted mark, including the six fusions.
  function orb(g, type) {
    const {shape,line,oval,at} = brush(g), [light, dark] = palette[type];
    const wash = g.createRadialGradient(-8,-10,1,-3,-4,25);
    wash.addColorStop(0, cream); wash.addColorStop(.43,light); wash.addColorStop(1,dark);
    oval(0,2,19,18,wash,'#715436',1.55);
    line('M-17-4Q-12-17 4-16M10 16Q17 11 18 4',cream,1.4);
    const marks = {
      ember: 'M-8 2Q-12 12 0 14Q13 12 8 0L4 4Q7-3-2-10Q0-4-5 3L-6-1Z',
      thorn: 'M-10 11L-6 1L-5 5L2-6L12-10L8 1L-2 8L1 3Z',
      spark: 'M3-11L-10 4L-2 4L-5 14L10-2L2-2Z',
      sap: 'M0-10C3-3 10 1 9 6C7 17-9 15-9 6Q-9 2 0-10Z',
      echo: 'M0-10L11 2L0 14L-11 2Z M0-4L-5 2L0 8L5 2Z',
      mist: 'M-12 4Q-13-2-7-2Q-3-12 5-6Q8-5 8-1Q15 0 11 5Z',
      wildfire: 'M-9 12Q-12 7-9 0L-6 4L-6-9L1-2L6-11L7 1L11-2Q13 11 3 13Z',
      voltaic: 'M5-11L-4-4L-2-3L-11 5L-2 4L-6 14L11-3L3-1Z',
      briar: 'M-8 12Q-10 7-12 5Q-5 4-3 8Q-1 1 6-3Q7 7-2 10Z'
    };
    if (marks[type]) shape(marks[type],cream,dark,1.65);
    if (type === 'frost' || type === 'tempest') {
      for (let i=0;i<6;i++) at(0,2,1,()=>line('M0 0V-12M-3-9L0-6L3-9',cream,2.3),i*Math.PI/3);
      if (type === 'tempest') at(0,2,.82,()=>shape(marks.spark,'#ffe27b',dark,1.7));
    }
    if (type === 'mist') line('M-8 9H8M-1 12H4',cream,2);
    if (type === 'tide') line('M-12 2Q-7-3-1 1T11 0M-10 9Q-7 4-1 8T10 6',cream,3);
    if (type === 'maelstrom') line('M-10 7C-14-6 4-13 10-1C17 14-9 18-6 3C-5-4 7-3 4 4Q3 7 0 5',cream,2.7);
    if (type === 'bloom' || type === 'briar') at(0,type === 'briar' ? -4 : 2,type === 'briar' ? .75 : 1,()=>{
      for(let i=0;i<5;i++) at(0,0,1,()=>oval(0,-6,4,6,cream,'#c77576',.9),i*2*Math.PI/5);
      oval(0,0,4,4,'#ffbd45',ink,1);
    });
    oval(-10,-10,4,2.3,'#fffdefed',null,0,-.7); oval(-14,-5,1.45,1.55,cream);
  }
  function emblem(g, name) {
    const {shape,line,oval,at} = brush(g);
    if (palette[name]) { orb(g,name); return; }
    if(['bell','gate','ice'].includes(name)) {
      const accent={bell:'#bb7232',gate:'#795884',ice:'#458497'}[name];
      const silk={bell:'#f8d688',gate:'#d5b9da',ice:'#a9dfe4'}[name];
      oval(1,3,19,18,'#75563833');
      oval(0,0,18,18,'#fff5d7',ink,1.4);
      oval(0,0,15,15,silk,accent,1.3);
      if(name==='bell'){
        oval(0,-10,3,4,null,ink,1.4);
        oval(0,9,3.3,3.5,accent,ink,1.2);
        shape('M-11 6Q-8 3-7-3Q-6-10 0-9Q7-9 7-2Q8 4 11 6L11 8H-11Z','#e6a248');
        line('M-6 2Q-5-6-2-6M-8 5H8',cream,1.9);
      } else if(name==='ice'){
        for(let i=0;i<6;i++) at(0,0,1,()=>{
          shape('M0-14L3-9L0-2L-3-9Z','#f5feff',accent,1);
          line('M0-8V0',accent,1);
        },i*Math.PI/3);
        oval(0,0,3,3,cream,accent,1);
      } else {
        shape('M-10 10L-8-8L0-13L9-9L11 10L1 6Z',cream,accent,1.6);
        shape('M0-12L0 6L11 10L9-9Z',accent,accent,1);
        line('M-5 0L6-2L3-6M6-2L3 3',silk,2);
      }
      return;
    }
    const gold = '#e5b369', olive = '#96aa6c', red = '#d77e53', dark = '#856442';
    const house = name === 'workshop';
    if (name === 'horn') {
      shape('M-12-8Q-22 12-7 16Q3 20 9 7L3 3Q0 14-9 10Q-13 7-8-6Z',null,dark,2);
      shape('M-20 5L-17 11Q-6 4 14 11L6-16Q0-2-20 5Z',gold);
      line('M-15 5Q-1 1 5-6',cream,2);
      oval(10,-3,6,15,'#f4d097',ink,1.6,-.32); oval(11,-3,4,12,'#a86a3e',dark,1,-.32);
      line('M-11 2L-8 7M-7 1L-4 6M18-11L21-15M19-6L23-7',dark,1.8);
    } else if (name === 'bag') {
      shape('M-7-8L-15-17L-6-15L-3-20L2-16L12-19L8-8Q25 12 11 17Q1 21-13 16Q-24 10-7-8Z','#d7a66a');
      shape('M-16 4Q-15 20 3 16Q22 12 10-4Q19 15-7 13Z','#b9814f',null);
      line('M-13 3L-8-4M-6-14L-4-10M5-15L3-11',cream,2);
      line('M-8-8L9-9L13-6L9 2M7-8L-7-6',ink,2.3);
      for(const [x,y,t] of [[-6,6,'frost'],[6,6,'ember'],[0,2,'thorn']]) at(x,y,.23,()=>orb(g,t));
    } else if (name === 'aim') {
      oval(0,0,15,15,'#fae5bf',dark,1.8); oval(0,0,9,9,cream,red,3); oval(0,0,4,4,red);
      line('M0-21V-12M0 12V21M-21 0H-12M12 0H21',ink,2);
    } else if (name === 'move') {
      oval(0,11,18,8,olive,ink,1.5); oval(0,9,18,7,'#f3d8a4',ink,1.5);
      line('M0 9L-4-6',ink,5); line('M-1 8L-5-6',gold,2);
      oval(-6,-10,9,9,red,ink,1.5); line('M-12-10Q-11-15-6-16',cream,2);
      line('M9-8L19-8L16-12M19-8L16-5',moss,2);
    } else if (name === 'garden') {
      shape('M0 13Q-15 12-19-5Q-6-5 0 5Q-8-8 0-19Q9-10 4 5Q10-5 20-4Q17 13 0 13Z',olive);
      line('M-11-1L-1 10L0-10M0 12L13 0',cream,1.8);
      shape('M-16 10Q0 13 16 10L13 18H-13Z',gold);
    } else {
      shape('M-14 17L-13-4H12L14 17Z','#e9c897');
      shape('M5-3H12L14 17H6Z','#cfac7f',null);
      if (house) shape('M-19-3L-3-18L16-6L19-2Z',red);
      else {
        line('M0-4V-21',ink,1.6);
        shape('M0-20Q5-23 14-19L11-16L14-13Q6-16 0-13Z',red);
        shape('M-16-10H-9V-6H-3V-10H4V-6H10V-10H16L15-2H-15Z','#f1d9ab');
      }
      line('M-12 5H-6M5 9H11M8 6V9M-20 17Q0 19 20 17',dark);
      shape('M-4 17V9Q0 3 4 9V17Z',dark);
      line('M-14 16L-19 11M15 16L18 9',moss,2);
    }
  }
  const icons = new Map();
  function icon(name, className = 'emblem') {
    const node = document.createElement('canvas'); node.className = className;
    node.setAttribute('aria-hidden','true'); node.width = node.height = 144;
    if (name === 'foe' || name === 'runner' || name.startsWith('boss')) {
      const paint = () => paintBeast(node, name.startsWith('boss')?'boss':name === 'foe' ? 'grub' : name, name.startsWith('boss')?Number(name.slice(-1))-1:0);
      if (beasts.naturalWidth) paint();
      else beasts.addEventListener('load', paint, {once:true});
      return node;
    }
    if (!icons.has(name)) {
      const tile = document.createElement('canvas'); tile.width = tile.height = 144;
      const g = tile.getContext('2d'); g.translate(72,72); g.scale(3,3); emblem(g,name);
      icons.set(name,tile);
    }
    node.getContext('2d').drawImage(icons.get(name),0,0); return node;
  }

  const chapters = [
    // paper, verge, foliage, stone, shade, roof, flag
    ['#fff4d9','#dfe2aa','#91a45d','#e4cd9f','#b0976a','#87966a','#dc7950'],
    ['#fdf1dd','#f1d4a1','#c78956','#efc499','#aa7c58','#af705a','#5f9994'],
    ['#f1f4e8','#b9dcd1','#729e96','#d7d7bf','#899790','#66899a','#e0995f'],
    ['#fbefe8','#e4d3df','#ad8298','#e5caca','#a38289','#867997','#de9c55']
  ];
  function courtyard(g,c) {
    const {shape,line,oval,at} = brush(g);
    const [paper,edge,leaf,stone,shade,roof,flag] = chapters[c];
    let seed = 1771;
    const rand = () => (seed = seed*16807 % 2147483647) / 2147483647;
    g.fillStyle = edge; g.fillRect(0,0,600,480);
    const wash = g.createRadialGradient(300,220,20,300,220,340);
    wash.addColorStop(0,'#fff9e9'); wash.addColorStop(.8,paper); wash.addColorStop(1,paper+'88');
    g.fillStyle = wash; g.fillRect(0,0,600,480);
    // Sparse paving, grass and chapter-specific motifs stay below the actors.
    g.globalAlpha = .27;
    for(let i=0;i<58;i++) {
      const x=rand()*548+26, y=rand()*350+32;
      if(i%4 === 0) at(x,y,.6+rand()*.55,()=>shape('M-16 0L-7-6L16-5L20-1L9 5L-12 4Z','#fffdf244',shade,.52));
      else at(x,y,.43+rand()*.5,()=>line('M-6 1L-10-3M-3 0L-4-6M0 0L4-4M6 2L9 0',leaf,1.25));
    }
    g.globalAlpha = 1;
    // Lay the inner edge exactly on the reflection planes at x=18,582 and y=16.
    function block(w,h) {
      g.fillStyle = stone; g.strokeStyle = '#877053'; g.lineWidth = 1.05;
      g.beginPath(); g.moveTo(2,1); g.lineTo(w-3,rand()); g.lineTo(w,2);
      g.lineTo(w-.4,h-2); g.lineTo(w-3,h); g.lineTo(1,h-.5); g.lineTo(0,h-2); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = shade+'aa'; g.fillRect(1,h-4,w-2,3);
      g.fillStyle = '#fff5cfb0'; g.fillRect(2,2,w*.72,1.55);
      if(rand()>.48) line('M3 7L6 4M5 8L7 6',shade,.95);
      if(rand()>.6) oval(w*.65,h*.5,2.4,1,shade+'70');
    }
    g.fillStyle = '#99673921'; g.fillRect(18,16,564,5);
    for(let i=0;i<18;i++) at(18+i*31.333,0,1,()=>block(31.3,16));
    for (const side of [1,-1]) at(side===1?0:600,0,side,()=>{
      g.fillStyle = '#80603129'; g.fillRect(17,3,5,401);
      for(let i=0;i<14;i++) at(0,i*29,1,()=>block(18,29));
      if(c===1 || c===3) {
        line('M35 16L35 45M35 61L35 81',shade,1.1);
        if(c===1) {
          shape('M25 60Q27 59 28 50Q35 36 42 50Q42 58 45 60Z','#f0c177',ink,1);
          oval(35,62,2.8,3,shade,ink,.8); line('M30 54L32 49',cream,2);
          shape('M32 71L38 70L40 94L32 97Z','#a5c4b1',shade,.9);
        } else {
          oval(35,55,12,15,'#eeb580',shade);
          line('M30 42Q24 55 30 67M40 42Q46 55 40 67M31 40H39M31 70H39M32 74V84M38 74V83',shade,1.65);
        }
      } else if (c===2) {
        for (let i=0;i<4;i++) at(16,62-i*9,1,()=>{
          shape('M0 0H30Q33 4 30 8H0Z',i%2?roof:flag,shade,.9);
          shape('M2 2H28V6H2Z',cream,shade,.7);
        },.12-i*.06);
      }
    },0,1);
    g.fillStyle = '#e6c695'; g.fillRect(0,405,600,75);
    for(let i=0;i<3;i++) for(let j=0;j<12;j++) {
      const x = (i%2?-30:0)+j*55, y = 405+i*19;
      g.fillStyle = rand()>.4?'#f0d6aa':'#f5deb7'; g.fillRect(x,y,54,18);
      at(x+3,y+3,1,()=>line('M0 10L1 0L33 0',cream,1.25));
    }
    line('M0 405Q232 404 600 405',shade,1.3);
    g.setLineDash([5,6]); line('M24 397H576','#b77b4d',1.35); g.setLineDash([]);
    for(let i=0;i<15;i++) {
      at(i*40-5,460,1,()=>block(40,20));
      at(i*40+4,448,1,()=>{
        block(25,15); shape('M24 1L29 5V15H24Z',shade,ink,.9);
      });
    }
    function tower() {
      line('M0-22V-58',ink,1.6);
      shape('M0-57Q7-60 20-54L16-51L20-47Q9-48 0-49Z',flag);
      shape('M-14 20L-12-18H13L15 20Z',stone);
      shape('M5-16H13L15 20H7Z',shade+'ab',null);
      shape('M-17-18Q-6-29 0-44Q5-30 18-18Z',roof);
      line('M-11-24Q1-22 11-24M-6-31H6M-13-13H12M-12 5H-4M7 12H14',ink,.86);
      line('M-11-21L-3-34M-9-11V0',cream,1.4);
      shape('M-3 1V-6Q0-13 3-6V1Z',ink);
    }
    at(16,458,1,tower); at(584,458,-1,tower,0,1);
    // A settled grain, rendered only when resolution or chapter changes.
    const tile = document.createElement('canvas'); tile.width = tile.height = 160;
    const tg = tile.getContext('2d'), pixels = tg.createImageData(160,160);
    for(let i=0;i<pixels.data.length;i+=4) {
      const v=rand(); pixels.data.set(v>.5?[255,251,229,v*40]:[110,76,35,v*28],i);
    }
    tg.putImageData(pixels,0,0); g.fillStyle = g.createPattern(tile,'repeat'); g.fillRect(0,0,600,480);
  }

  // Top row: regular troops. Bottom row: guardians in chapter order.
  const beasts = new Image();
  beasts.src = './paper-beasts.webp';
  const troops = {grub:0, runner:1, guard:2, archer:3};
  function paintBeast(tile,kind,c) {
    const ctx = tile.getContext('2d'), size = tile.width, cell = beasts.naturalWidth / 4;
    const boss = kind === 'boss', col = boss ? c : troops[kind];
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(beasts, col*cell, boss ? cell : 0, cell, cell, 0, 0, size, size);
    if (kind === 'grub') {
      // Keep the face warm and carry each chapter's colour on the outer folds.
      const tint = ['#849c45','#d6823e','#488f92','#b36288'][c];
      const wash = ctx.createRadialGradient(.45*size,.49*size,.2*size,.45*size,.49*size,.48*size);
      wash.addColorStop(0, tint+'00'); wash.addColorStop(1, tint+'8c');
      ctx.globalCompositeOperation = 'source-atop';
      ctx.fillStyle = wash; ctx.fillRect(0,0,size,size);
    }
  }

  // Size and vertical centre in collision radii, including ears, crests and wings.
  const poses = {
    grub:[2.3,0], runner:[2.62,-.1], guard:[2.52,-.08], archer:[2.65,-.12]
  };
  const guardians = [[2.86,-.25],[3.08,-.1],[2.76,-.2],[2.76,-.2]];
  function create(field) {
    const g=field.getContext('2d'), {shape,line,oval,at}=brush(g);
    const bg=document.createElement('canvas'), sprites = new Map(), sentinel = new Image();
    sentinel.src = './hero-boop.webp';
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let chapter = -1;
    function drawEnemy(e,c) {
      const {kind,x,y,radius:r} = e, boss = kind === 'boss', s = r/18;
      const [span,offset] = boss ? guardians[c] : poses[kind];
      const flying = boss && c === 1;
      const beat = reduced.matches || e.freeze ? 0 :
        Math.sin(e.age / (boss ? 26 : kind === 'runner' ? 8 : 13) + e.wobble);
      const lift = flying ? beat*.08 : Math.abs(beat)*.05;
      oval(x+1,y+r,r*.86,r*.21,'#785b3536');
      if (beasts.naturalWidth) {
        if (!sprites.has(kind)) {
          // Downsample once per chapter / resolution, even in crowded waves.
          const tile = document.createElement('canvas');
          const pixels = span*r*field.width/600;
          tile.width = tile.height = Math.min(beasts.naturalWidth/4, Math.ceil(pixels*1.8));
          paintBeast(tile,kind,c);
          sprites.set(kind,tile);
        }
        // Fit tall crests against the far wall without stretching the artwork.
        const foot = y + (span/2 + offset - lift)*r;
        const size = Math.min(span*r, foot-1);
        const lean = beat * (boss ? .023 : kind === 'runner' ? .09 : .055);
        at(x,foot-size/2,1,()=>g.drawImage(sprites.get(kind),-size/2,-size/2,size,size),lean);
      } else {
        oval(x,y,r,r,chapters[c][2],ink);
        oval(x-r*.3,y,r*.11,r*.16,ink); oval(x+r*.3,y,r*.11,r*.16,ink);
      }
      if(e.poison) {
        oval(x,y,r,r,'#9bb94350','#799738',1.3);
        oval(x-r,y-4,3,3,'#cddd72','#6a8035');
      }
      if(e.freeze) at(x,y,s,()=>{
        shape('M-18 9L-21-6L-8-18L7-18L20-7L17 10L6 19L-9 18Z','#98ddff45','#498aab',boss?1:1.6);
        shape('M-18 9L-21-6L-8-18L7-18L-6-13L-15-4ZM20-7L17 10L6 19L-9 18L5 13L13 6Z','#a4e3fae0',null);
        line('M-17-5L-7-15H0M10 12L15 6M-15 12L-18 5','#f3fdff',boss?1.35:2);
      });
      if(e.healMark) at(x+r,y-r,.33,()=>orb(g,'bloom'));
      if(boss || e.hp<e.maxHp) {
        const w=boss?100:2*r, h=boss?6:3;
        const barY = y-r*(span/2-offset)-h-1;
        const top = barY<2 ? y+r*1.27 : barY;
        g.fillStyle='#fff7e4'; g.fillRect(x-w/2-1,top-1,w+2,h+2);
        g.fillStyle='#d2bc98'; g.fillRect(x-w/2,top,w,h);
        g.fillStyle=boss?'#b44e38':'#638244'; g.fillRect(x-w/2,top,w*e.hp/e.maxHp,h);
      }
    }
    function hero(state,playing) {
      const {x,y,invulnerable}=state.hero, facing=state.aim.x<x?-1:1;
      const angle=Math.atan2(Math.min(-12,state.aim.y-y+15),state.aim.x-x);
      const dx=Math.cos(angle),dy=Math.sin(angle);
      oval(x,y+11,17,4,'#73523945');
      if(invulnerable && !reduced.matches && Math.floor(invulnerable/9)%2===0) g.globalAlpha=.73;
      if(sentinel.naturalWidth) {
        const h=59, w=h*sentinel.naturalWidth/sentinel.naturalHeight;
        const hop=reduced.matches?0:Math.max(0,state.shotClock-30)/11;
        at(x,y-hop*2,facing,()=>g.drawImage(sentinel,-w/2,13-h,w,h),-.04*facing*hop,1);
      } else at(x,y-15,1,()=>emblem(g,'tower'));
      const handX=x+facing*10, handY=y-15;
      at(handX,handY,1,()=>{
        line('M0 0H24',ink,3.4); line('M1-1H24','#edc488',1.15);
        oval(0,0,3,3,'#ffdfb7',ink);
        oval(24,0,3.2,3.2,'#f7b646',ink);
      },angle);
      g.globalAlpha=1;
      if(!playing) return;
      const target=RicochetEngine.intercept(state);
      if(target) {
        const linedUp=state.hero.paddle && Math.abs(target.x-x)<=31;
        at(target.x,y-48,1,()=>{
          const half=5+target.seconds*35;
          line('M-'+half+' 9L0 5L'+half+' 9',cream,5.5);
          line('M-'+half+' 9L0 5L'+half+' 9',linedUp?'#36684b':'#bd6b2d',2.8);
        });
      }
      if(state.hero.paddle){
        at(x,y-48,Math.sign(state.hero.paddle),()=>{
          shape('M-31 1Q-24-4 0-3L28-3Q34 0 29 4L-25 5Z','#f3c765',ink,1.6);
          line('M-22 0H-10M-5 0H19M15-3L20 0L15 3','#80562e',1.5);
          line('M-44-3H-36M-47 3H-39','#50735c',2);
        });
      }
      const ray=RicochetEngine.preview(state);
      for(let i=1;i<ray.length;i++) {
        const a=ray[i-1],b=ray[i];
        if(b.kind==='jump') continue;
        g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);
        g.setLineDash([3,9]);g.strokeStyle=cream;g.lineWidth=4;g.stroke();
        g.strokeStyle=b.bank?'#c7812b':'#557457';g.lineWidth=2.5;g.stroke();g.setLineDash([]);
        if(b.kind) {
          oval(b.x,b.y,6,6,cream,ink,1.2);
          oval(b.x,b.y,3,3,b.kind==='foe'?'#c5532c':'#edb54b');
        }
      }
      const next=state.equipped[state.cycle%state.equipped.length];
      at(x+dx*25,y-15+dy*25,.46,()=>orb(g,next));
      at(state.aim.x,state.aim.y,1,()=>{
        oval(0,0,8,8,null,'#ae592f',1.45);
        line('M0-13V-6M0 6V13M-13 0H-6M6 0H13','#9e5029',1.7);
      });
    }
    function render(state,playing,incoming) {
      const c=RicochetEngine.chapter(state);
      const sx=field.width/600,sy=field.height/480;
      if(bg.width!==field.width || bg.height!==field.height || chapter!==c) {
        bg.width=field.width; bg.height=field.height;
        const layer=bg.getContext('2d'); layer.scale(sx,sy); courtyard(layer,c);
        chapter=c; sprites.clear();
      }
      g.setTransform(1,0,0,1,0,0); g.drawImage(bg,0,0);
      g.setTransform(sx,0,0,sy,0,0); g.lineJoin=g.lineCap='round';
      for(const p of RicochetEngine.pins(state)) {
        if(Math.hypot(state.aim.x-p.x,state.aim.y-p.y)<36) {
          oval(p.x,p.y,22,22,'#fff4aaa0','#8d652e',1.5);
          oval(p.x,p.y,25,25,null,'#cda669',1);
        }
        at(p.x,p.y,.89,()=>emblem(g,p.kind));
      }
      for(const e of state.enemies) {
        drawEnemy(e,c);
        if(e.y>357 && e.attackClock<=120) {
          g.beginPath();g.arc(e.x,e.y,e.radius+5,-Math.PI/2,Math.PI*(1.5-e.attackClock/60));
          g.strokeStyle='#b4422c';g.lineWidth=3;g.stroke();
        }
      }
      hero(state,playing);
      for(const b of state.balls) {
        const [light,dark]=palette[b.type],r=b.radius+(b.mass>=3?1:0);
        at(b.x,b.y,r/6,()=>{
          shape('M0-5Q-10-2-21 0Q-11 2 0 5Z',dark+'66',null);
          oval(-25,0,1.3,1.3,dark+'80');
        },Math.atan2(b.vy,b.vx));
        if(b.bank) oval(b.x,b.y,r+2,r+2,'#ffdf7e','#bc7e32',1.1);
        if(!RicochetEngine.BASE_TYPES.includes(b.type)) {
          at(b.x,b.y-.5,r/17,()=>orb(g,b.type));
          continue;
        }
        oval(b.x,b.y,r,r,light,ink,1.25);
        oval(b.x+1,b.y+1,r*.74,r*.74,dark+'9e');
        oval(b.x-r*.34,b.y-r*.35,r*.35,r*.32,'#fffde5');
      }
      for(const b of state.bolts) at(b.x,b.y,1,()=>{
        shape('M8 0L-4 5L-9 0L-4-5Z','#ce5040','#74342c',1.45);
        line('M-5 0L1-1',cream,1.6);
      },Math.atan2(b.vy,b.vx));
      for(const f of state.effects) {
        g.globalAlpha=f.life/32;
        if(f.kind==='loss' || f.kind==='stamp' || f.kind==='hit') {
          const amount=f.kind==='loss'?'−'+f.radius:f.kind==='stamp'?'✦':f.radius>1?'×'+f.radius:'';
          if(f.kind==='hit'&&!reduced.matches) for(let i=0;i<5;i++) at(f.x,f.y,1,()=>{
            oval(14+(32-f.life)*.6,0,4,1.5,f.color,cream,.6);
          },i*1.257);
          if(amount) {
            g.font='bold 20px Georgia, sans-serif';g.textAlign='center';
            g.fillStyle=f.color;g.strokeStyle=cream;g.lineWidth=4;
            const y=Math.max(26,f.y-12-(reduced.matches?0:32-f.life)*.66);
            g.strokeText(amount,f.x,y);g.fillText(amount,f.x,y);
          }
        } else if(f.kind==='line') {
          g.beginPath(); g.moveTo(f.x,f.y); g.lineTo((f.x+f.x2)/2+6,(f.y+f.y2)/2-7); g.lineTo(f.x2,f.y2);
          g.strokeStyle=f.color; g.lineWidth=3; g.stroke();
        } else if(f.kind==='leaf') {
          for(let i=0;i<5;i++) at(f.x,f.y,1,()=>oval(7+(32-f.life)*.6,0,4,1.8,chapters[c][2],null,0,.45),i*1.257);
        } else {
          const r=f.radius*(1-f.life/45);
          oval(f.x,f.y,r,r,null,f.color,f.kind==='pulse'?5:2);
          oval(f.x,f.y,r*.88,r*.88,null,cream,1.5);
        }
      }
      g.globalAlpha=1;
      if (incoming) {
        g.font='bold 18px Georgia, Microsoft YaHei, sans-serif';g.textAlign='center';
        const w=Math.min(536,g.measureText(incoming).width+28);
        g.fillStyle='#fff8e7ed';g.strokeStyle='#cbb287';g.lineWidth=1;
        g.beginPath();g.roundRect(300-w/2,297,w,38,10);g.fill();g.stroke();
        g.fillStyle='#496140';g.fillText(incoming,300,322,w-16);
      }
      if (RicochetEngine.terrain(state)!=='court') {
        const label=state.route?(RicochetEngine.challenge(state)?'◇':'×'):Math.min(3,state.marks)+'/3';
        g.font='bold 18px Georgia';g.textAlign='center';g.fillStyle=cream;g.fillRect(265,456,70,23);
        g.fillStyle=RicochetEngine.challenge(state)?'#416f44':'#995132';
        g.fillText((RicochetEngine.challenge(state)?'✓ ':'')+label,300,474);
      }
    }
    return render;
  }
  return {create,icon};
})();
