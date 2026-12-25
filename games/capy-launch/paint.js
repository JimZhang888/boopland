/* Little watercolours. Coordinates are in pencil units, with the feet at 0.
   The same drawings serve as the cast, the controls and the moving sprites. */
(() => {
  'use strict';
  let ctx;
  const ink = '#73472f', eyeInk = '#503325', warm = '#9d6345', white = '#fff8dc';
  const cache = new Map();
  function rand(seed) {
    return () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296;
  }
  function set(c) { ctx = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; }
  function page(w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h; return canvas;
  }
  function group(x, y, angle, sx, sy, draw) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(sx, sy);
    draw(); ctx.restore();
  }
  function wash(x, y, r, ...colors) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function tint(y, h, ...colors) {
    const g = ctx.createLinearGradient(0, y, 0, y+h);
    colors.forEach((c,i) => g.addColorStop(i/(colors.length-1), c)); return g;
  }
  function paint(path, color, edge = ink, width = 1.55) {
    if (color) { ctx.fillStyle = color; ctx.fill(path); }
    if (!edge) return;
    ctx.lineWidth = width*.9; ctx.strokeStyle = edge; ctx.stroke(path);
    if (width >= 1.3) {
      ctx.save(); ctx.translate(-.47,.48);
      ctx.globalAlpha *= .26; ctx.lineWidth = width * .86;
      ctx.stroke(path); ctx.restore();
    }
  }
  function shape(d, ...args) { paint(new Path2D(d), ...args); }
  function line(d, color = ink, w = 1.4) { shape(d, null, color, w); }
  function oval(x, y, rx, ry, color, edge = null, w, a=0) {
    const p = new Path2D(); p.ellipse(x,y,rx,ry,a,0,Math.PI*2);
    paint(p,color,edge,w);
  }
  function blush(x,y,r=11) {
    group(x,y,-.15,1,.7,()=>oval(0,0,r,r,wash(0,0,r,'#ec77699f','#f98f7875','#fa816400')));
    line('M'+(x-4)+' '+(y+1)+'l1 -3m3 3l1 -3m3 3l1 -3','#c464507d',1);
  }
  function fur(x,y,dx,dy,n,shade='#8754367a',seed=43) {
    const next = rand(seed);
    for (let i=0; i<n; i++) {
      const px=x+next()*dx, py=y+next()*dy;
      const s=1+next()*2;
      line('M'+px+' '+py+'q-1 '+s+' -2 '+(1.7*s),i%3 ? shade : '#fff4c97d',.6+next()*.6);
    }
  }
  function eye(x,y,pose,slit=false) {
    group(x,y,0,1,1,()=>{
      if (pose==='blink'||pose==='squash') line('M-5 -1 Q0 4 5 -1', eyeInk,2.4);
      else if (pose==='oops') line('M-4 -4L4 0L-4 3',eyeInk,2.5);
      else if (pose==='fly'||pose==='cheer') line('M-5 2 Q-1 -5 4 1',eyeInk,2.6);
      else if (slit) {
        line('M-6 0 Q0 1 5 -1',eyeInk,2.6);
        oval(1,1,2.1,1.5,eyeInk);
      } else {
        oval(0,0,3.4,4.6,eyeInk);
        oval(1,-1.9,1.25,1.35,'#fffce4');
      }
    });
  }
  function scarf(x,y,tilt,w,colors,fly) {
    const [light,mid,dark] = colors;
    group(x,y,tilt,w,w,()=>{
      group(-23,0,fly?.55:0,1,1,()=>{
        shape('M1 -1C-12 -10 -24 3 -38 -7Q-35 -1 -31 2L-35 7Q-21 10 -12 4L0 6Z',
          tint(-6,14,light,mid,dark),ink,1.35);
        shape('M0 2C-11 1 -15 15 -30 12L-26 17L-29 21C-9 24 -9 8 3 7Z',mid,ink,1.35);
        line('M-28 -2l2 7m4 10l1 4M-11 3Q-18 2 -23 5',light,1.6);
        line('M-12 13Q-8 6 -3 6',dark,1);
      });
      shape('M-25 -5Q-17 -2 -4 -4Q18 -8 27 -11Q32 -7 28 0C22 5 -3 9 -21 6Z',
        tint(-9,17,light,mid,mid,dark));
      line('M-17 3Q7 3 23 -3',dark,1.15);
      line('M-8 -1L-3 -1M2 -2L6 -2M10 -3L14 -4M18 -5L21 -6','#fff2c5be',1.1);
      oval(-21,0,6.7,7.4,wash(-19,-4,12,light,mid,dark),ink,1.3);
      line('M-24 -3L-25 0',light,1.6);
    });
  }
  const sage=['#c5d891','#839f61','#4b673e'], lake=['#b6e6d4','#54a39f','#357677'],
    brick=['#ffb580','#df644b','#af4a3d'], sun=['#ffdf82','#efa737','#c27824'];
  function capy(pose,fly) {
    const tan = wash(-15,-55,62,'#f8cb86','#e5a156','#bd7441');
    const honey = wash(28,-82,60,'#ffd993','#edb268','#c78349');
    if (fly) shape('M27 -32Q47 -30 53 -24C57 -20 52 -13 46 -14L29 -18', '#ae673e');
    shape('M-32 -10Q-25 5 -9 -2L-7 -12M11 -17L12 -5Q22 1 32 -5L30 -21','#975735');
    shape('M19 -61C-1 -70 -39 -66 -54 -45L-52 -45L-59 -38L-56 -38C-66 -15 -54 -5 -40 -4Q-10 -1 21 -8C40 -11 39 -40 19 -61Z',tan);
    shape('M-32 -13Q-18 -27 0 -24Q19 -21 26 -35Q29 -14 11 -10Q-15 -5 -32 -13','#ffdb9991',null);
    line('M-53 -38Q-44 -55 -26 -56M-44 -50l1 -2','#ffda8f',2.4);
    fur(-45,-47,32,18,23);
    group(-28,-17,fly?.48:0,1,1,()=>{
      shape('M-9 -10Q-24 0 -19 10Q-17 16 -10 16L6 16Q13 16 10 10Q8 7 3 7Q8 -3 -2 -8',tint(-9,25,'#db9147','#d98c4e','#945633'));
      line('M0 15L1 12M5 15L6 12M-13 -5l-3 5',ink,1.2);
    });
    scarf(4,-47,.42,.99,sage,fly);
    group(8,-53,fly?-.07:0,1,1,()=>{
      oval(25,-32,7.8,8.3,'#9b5c39',ink);
      shape('M-23 -7Q-23 -20 -13 -30L-15 -33L-6 -33L-6 -36L1 -35Q15 -40 27 -35Q40 -31 46 -21C55 -19 59 -10 57 1C57 14 51 19 36 19L14 16Q-4 17 -14 10L-17 11L-16 8L-21 8L-20 5Q-25 2 -23 -7Z',honey);
      shape('M-15 -23C-28 -21 -31 -35 -23 -40C-16 -45 -7 -38 -8 -30',wash(-18,-38,17,'#da9b56','#9b5b34'));
      shape('M-19 -29Q-24 -33 -20 -36Q-15 -37 -14 -30','#82482e','#6a3f30',1);
      line('M-6 -30Q3 -35 14 -34M20 -33L26 -31','#ffe3a7',2.2);
      fur(-17,-20,12,14,10); fur(0,-32,18,5,8);
      shape('M32 -18C43 -21 55 -18 57 -4C59 8 55 17 46 18Q36 20 23 15C17 9 17 -13 32 -18Z',
        wash(42,-7,32,'#b57a54','#965d3e','#865035'),'#925631',1.05);
      line('M31 -11Q35 -14 40 -14','#e3aa78',1.65);
      oval(49,-11,3.3,2,eyeInk,null,1,.56);
      oval(38,-10,2.5,1.75,eyeInk,null,1,-.42);
      line('M44 -2Q44 2 46 4Q41 9 34 5M46 4Q49 7 53 4',eyeInk,1.9);
      for(let i=0;i<3;i++)oval(26+3*i,1+(i%2)*3,1,.85,'#6b422f');
      eye(9,-12,pose,true);
      line('M3 -19q4 -2 7 -1','#90522d',1.6);
      blush(3,-1,12);
    });
    group(17,-25,fly?-1.15:-.18,1,1,()=>{
      shape('M-10 -2Q-13 10 -9 20C-4 26 9 24 10 20L9 5',tint(-2,26,'#e8a85b00','#d98c4a','#9a5c38'));
      line('M0 23l1 -4M5 22l1 -4',ink,1.25);fur(-6,0,9,6,4);
    });
  }
  function rabbit(pose,fly) {
    const cream = wash(17,-71,48,'#fffef1','#fff8e4','#e7c397');
    const oat = wash(-9,-40,41,'#fff9ee','#fff1d7','#e2c29f');
    shape('M-29 -25C-43 -36 -54 -19 -47 -14C-48 -9 -41 -6 -37 -9C-33 -5 -25 -9 -24 -14',oat);
    shape('M7 -10Q10 -21 27 -15Q42 -12 34 -4Q31 -2 7 -4', '#e7c89f');
    shape('M26 -30C26 -48 4 -59 -13 -48Q-35 -41 -35 -18Q-35 -1 -12 -4Q23 -2 26 -30',oat);
    group(-15,-14,fly?.67:0,1,1,()=>{
      shape('M-8 -12Q-20 -6 -14 9Q-12 14 -5 14H14Q20 10 15 5Q11 2 4 3Q7 -7 0 -10',oat);
      line('M7 13l1 -4m4 4v-3',warm,1.1);
    });
    scarf(3,-42,.27,.81,lake,fly);
    group(6,-59,fly?-.12:0,1,1,()=>{
      group(-5,-14,fly?-.41:-.21,1,1,()=>{
        shape('M4 -4C4 -27 -8 -51 -18 -48C-31 -47 -23 -10 -7 3','#f7e6c7');
        shape('M-4 -6Q-8 -31 -18 -39Q-22 -25 -11 -7','#efa68b',null);
      });
      group(-13,-11,fly?-.52:-.03,1,1,()=>{
        shape('M5 -8C-1 -30 -24 -46 -32 -37C-42 -26 -16 -1 -3 2',tint(-37,43,'#fffce8','#fbeaca','#fff7de'));
        shape('M-2 -6C-8 -23 -26 -36 -28 -31Q-30 -21 -7 -5',wash(-16,-20,19,'#ffb4a2','#f3a084','#ffe1bb'),null);
        line('M-28 -28Q-22 -29 -12 -17','#dc9172',1);
      });
      shape('M-24 -2Q-24 -13 -10 -20L-11 -23L-3 -21Q18 -26 26 -13Q31 -8 31 -4Q39 -1 35 7Q32 18 12 19Q-7 19 -17 11L-21 12L-20 8L-24 9L-22 6L-26 5Z',cream);
      eye(15,-4,pose);blush(6,6,10);
      shape('M28 -2Q38 -5 34 1Q30 6 28 -2','#d97a69',ink,1.1);
      line('M32 3Q31 10 25 6M32 4Q34 6 36 5M-2 5l-10 -3M-3 8l-12 1',ink,1.1);
      fur(-14,-10,10,7,6,'#b07a5280');
    });
    group(14,-26,fly?-1.27:-.48,1,1,()=>{
      shape('M-9 -3C-11 13 -6 22 3 21Q13 20 8 7L7 0',tint(-5,29,'#fff2d4','#fffef0','#e0bc94'));
      line('M5 20L5 17M1 20L1 17',warm,1);
    });
  }
  function bear(pose,fly) {
    const coat = wash(-4,-56,69,'#db9e71','#b7754a','#895039');
    const furColor = wash(16,-96,60,'#dfa56d','#c88757','#a5613e');
    shape('M8 -20L9 -5Q30 0 48 -6Q54 -20 29 -25','#804330');
    if(fly)shape('M24 -50 Q67 -57 66 -37Q62 -26 38 -33','#a76741');
    shape('M-7 -74Q-39 -72 -50 -49L-54 -50L-53 -44Q-75 -5 -35 -3L18 -5C55 -10 46 -51 19 -71Z',coat);
    shape('M-6 -41C-21 -32 -18 -10 4 -8C27 -5 39 -22 33 -34Q15 -43 -6 -41',wash(8,-26,26,'#ffe7bb','#e7b880','#c17b4a'),null);
    fur(-45,-41,26,13,19,'#7c4c327d');
    group(-31,-21,fly?.5:0,1,1,()=>{
      shape('M-11 -11C-23 -4 -22 19 -10 20L11 20Q21 17 17 10Q14 4 7 4Q9 -5 1 -8',tint(-14,36,'#bc774a','#b16a42','#80452e'));
      line('M10 19L10 14M4 19L4 14M-14 -5L-17 3','#6a392b',1.6);
    });
    scarf(0,-56,.26,1.24,sun,fly);
    group(5,-77,fly?-.08:0,1,1,()=>{
      oval(27,-22,14,14,'#ba774a',ink,1.6); oval(28,-22,8,8,'#905334');
      shape('M-39 2Q-39 -19 -17 -26L-19 -29L-11 -28L-10 -31L-4 -29Q36 -34 43 -2C54 21 29 27 6 27Q-26 28 -36 15L-40 16L-37 11L-42 10Z',furColor);
      shape('M-33 -9C-59 -17 -41 -46 -25 -36Q-15 -32 -17 -23',furColor);
      oval(-30,-24,7.2,7.8,'#874933',ink,1);
      line('M-42 -25Q-41 -36 -30 -35M-11 -24Q0 -28 10 -26','#e8b581',2);
      fur(-31,-12,14,16,9,'#844d3478'); fur(-8,-25,18,7,8,'#81442980');
      oval(28,9,20,14,wash(28,5,25,'#fff2ce','#f5cd91','#df9d61'),'#9b623f',1.05);
      eye(2,-4,pose);
      if (pose==='fly')line('M30 -4q4 -5 8 0',eyeInk,2.3);
      else if(pose==='sit')oval(34,-6,2.4,3.1,eyeInk);
      blush(-7,7,12);
      shape('M20 3C20 -3 39 -5 39 2C38 10 22 11 20 3',eyeInk,eyeInk);
      line('M24 2Q26 0 30 1','#ba8873',1.7);
      line('M30 8V11Q25 18 19 12M30 11Q34 16 39 12',eyeInk,1.95);
      line('M-7 -13q4 -3 8 -2',ink,1.7);
    });
    group(1,-33,fly?-1.38:-.58,1,1,()=>{
      shape('M-12 -6C-20 6 -16 18 -7 23C7 33 19 24 14 11Q11 1 7 -3',tint(-7,34,'#bb774900','#b06b42','#804531'));
      line('M3 26L4 21M9 24L9 19',eyeInk,1.6);
      fur(-7,-1,12,7,6,'#77422e8a');
    });
  }
  function fox(pose,fly) {
    const red=wash(0,-50,48,'#ffc978','#ed8a3e','#be5930');
    group(-23,-18,fly?-0.55:0,1,1,()=>{
      shape('M7 -5C-39 1 -12 -38 -56 -48Q-64 16 -16 12L6 9Z',wash(-29,-22,43,'#ffcd7c','#e9863e','#b95733'));
      shape('M-55 -47Q-36 -42 -32 -26L-39 -28L-36 -21L-44 -23L-43 -15Q-48 -21 -53 -18Q-59 -29 -55 -47Z', '#fff0cd',null);
      line('M-52 -36q2 7 1 12m5 7q3 6 8 9','#ffd794',1.75);
    });
    shape('M6 -13Q41 -13 30 -3H4','#794033');
    shape('M8 -54C-38 -57 -51 -8 -21 -5C17 0 35 -16 23 -38Z',red);
    shape('M16 -44Q-4 -39 -9 -13Q24 1 26 -34','#fff2d6',null);
    fur(-30,-36,17,9,12);
    group(-20,-13,fly?.65:0,1,1,()=>{
      shape('M-6 -11C-18 -7 -17 13 -9 13L7 13Q18 8 6 4Q8 -6 1 -9',tint(-11,24,'#df7135','#d16a34','#753e2f'));
      line('M7 12l1 -3M3 12l1 -3',ink,1.25);
    });
    scarf(7,-41,.21,.84,brick,fly);
    group(12,-62,fly?-.12:0,1,1,()=>{
      shape('M6 -15L28 -33Q34 -28 29 -5','#ec893e');
      shape('M-31 -3Q-32 -12 -34 -32Q-26 -35 -10 -21Q22 -27 32 -5L44 0L38 10Q10 29 -28 15L-36 15L-31 11L-38 10L-33 7L-38 4Z',wash(4,-17,44,'#ffd394','#ee914a','#bb522d'));
      shape('M-29 -12L-30 -26Q-23 -25 -17 -17L-22 -15L-22 -12Z','#995038','#823c2b',1.1);
      shape('M-27 -17L-27 -23L-21 -19Z','#ffb29b',null);
      shape('M-34 6Q-21 0 -11 5L-13 2Q-2 4 8 12Q22 0 41 2Q42 13 22 16Q7 23 -25 14L-33 14L-29 10L-35 10L-30 7', '#fff0ca',null);
      line('M-9 -16q8 -4 14 -3','#ffda94',1.7);
      eye(13,-4,pose);blush(2,5);
      oval(41,1,5,4,eyeInk);
      line('M39 6q-9 6 -14 1',ink,1.7);
      fur(-22,-8,15,6,8);
    });
    group(10,-26,fly?-1.29:-.5,1,1,()=>{
      shape('M-8 -1Q-11 17 -3 21C9 25 12 17 9 10L6 -1',tint(-1,24,'#df7f3a00','#dc7638','#7c4230'));
      line('M3 21l1 -3m3 2l1 -3',ink,1.25);
    });
  }
  function chick(pose,fly) {
    line('M-12 -16L-16 -3L-8 -2M6 -10L10 -3H17','#b3682a',4);
    shape('M-35 -22L-41 -32L-31 -31Q-29 -53 -9 -56Q-21 -65 -8 -65L0 -60Q5 -69 11 -63L8 -57C33 -54 43 -21 21 -9C11 -2 -22 -3 -30 -12Q-33 -15 -35 -22Z',wash(9,-48,50,'#fff7bc','#ffd963','#e7a33b'),'#975a2b');
    shape('M-8 -12Q8 -33 29 -29Q29 -10 6 -9Z','#fff8ce98',null);
    shape('M26 -33Q28 -39 42 -32Q35 -26 27 -27Z','#ec853c',warm,1.25);
    line('M30 -31L38 -32',warm,1.2);
    eye(14,-37,pose);blush(8,-27,9);
    line('M-24 -39Q-21 -49 -12 -51','#fffacf',2);
    group(-15,-28,fly?1.42:0,1,1,()=>{
      shape('M7 -4Q-1 -12 -14 -1Q-22 6 -12 6Q-16 12 -7 10Q0 15 9 5',tint(-8,22,'#ffdf63','#ffd360','#dd9333'),warm,1.25);
      line('M-6 -2l-4 4M-1 -1l-3 4','#fff3ad',1.4);
    });
  }
  const painters = {c:capy, r:rabbit, b:bear, f:fox, p:chick};
  function tooth(c, intensity=1) {
    const w = c.canvas.width, h = c.canvas.height;
    const img = c.getImageData(0,0,w,h), data = img.data;
    const r = rand(1825);
    for (let i=0; i<data.length; i+=4) {
      if(!data[i+3])continue;
      const v = intensity * (r()+r()+r()-1.5);
      for (let k=0;k<3;k++)data[i+k] += v;
    }
    c.putImageData(img,0,0);
  }
  function sprite(id,pose) {
    const key = id+pose;
    if (!cache.has(key)) {
      const buffer = page(390,300), previous=ctx;
      const c = buffer.getContext('2d');
      set(c);
      c.scale(2,2); c.translate(105,133);
      painters[id](pose,pose==='fly'||pose==='oops');
      // A soft broken edge, pigment blooms and short pencil fibres.
      c.globalCompositeOperation='source-atop';
      const random = rand(111);
      for(let i=0;i<380;i++){
        const x=140*random()-70, y=-random()*115;
        const r = 1+random()*8;
        const color=i%2?'#692f1a10':'#ffffdf22';
        oval(x,y,r,r,wash(x,y,r,color,color.slice(0,7)+'00'));
      }
      for(let i=0;i<1200;i++){
        const x=140*random()-70, y=-random()*112;
        oval(x,y,.28,.3+random()*1.7,i%3?'#ffe9bf38':'#4d241b29',null,1,random()*3);
      }
      tooth(c,14);
      set(previous); cache.set(key,buffer);
    }
    return cache.get(key);
  }
  function pet(id,pose='sit',x=0,y=0,side=1,scale=1,rotation=0,stretch=1) {
    group(x,y,rotation,side*scale/stretch,scale*stretch,()=>{
      ctx.drawImage(sprite(id,pose),-105,-133,195,150);
    });
  }
  function fruit(x,y,s=1) {
    group(x,y,0,s,s,()=>{
      shape('M-18 -1C-16 -12 -8 -17 0 -14C16 -17 22 -2 16 10Q8 20 -7 16Q-21 11 -18 -1',wash(-5,-8,28,'#ffe77e','#ffac36','#dd6426'),'#9c5628',1.7);
      line('M-6 -11Q-2 -8 5 -11M1 -10Q-3 -17 -1 -21','#9d5c28',1.7);
      shape('M0 -14Q4 -25 19 -22Q13 -11 0 -14','#88a851','#536537',1.4);
      line('M5 -17l6 -2','#ced876',1);
      line('M-13 -2Q-12 -7 -9 -7','#fff0ad',2.35);
      oval(12,3,1.2,1.1,'#d87432');oval(8,7,1.1,.95,'#c6652a');
    });
  }
  window.Art = { set, pet, fruit, group, page, tooth, line, shape, oval, paint, wash, tint, rand };
})();
