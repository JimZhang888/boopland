/* Eight little botanical portraits. Layer the washes and pencil work once
   at print resolution, then move the cutouts independently on the field. */
const Orchard = (() => {
  'use strict';
  const tau = Math.PI * 2, cocoa = '#603f29', ink = '#4f3427';
  const cache = new Map();
  const bodices = [
    ['M-4-18 C-12-23-30-18-33-3 C-38 18-24 36-5 38 C11 41 31 31 33 12 C37-7 29-22 13-22 C6-23 3-17-4-18Z', '#ffd698','#f57352','#d2443f','#9b3837','#863d31'],
    ['M-2-24 C-11-26-28-23-36-10 C-45 4-41 24-29 34 C-16 45 12 46 27 37 C43 27 46 7 39-9 C34-19 19-26 10-24 L3-23Z', '#fff09b','#ffc151','#ee8f30','#ba602b','#9b5e28'],
    ['M-3-28 C-16-35-33-29-40-17 C-50 0-39 39-19 44 C-10 47-4 43 0 42 C7 42 11 48 21 44 C37 40 48 8 43-12 C39-29 22-36 9-30 C4-28 2-26-3-28Z','#fff5aa','#cae16e','#88bb56','#63944e','#566d36'],
    ['M1-42 C23-42 42-29 46-6 C52 24 36 45 10 48 C-24 53-45 37-47 10 C-51-21-31-41 1-42Z','#e3ec97','#a7ce6c','#6cac67','#438968','#486f41'],
    ['M-1-18 C-21-21-33-9-31 7 C-30 24-19 30-6 33 Q-1 35 1 41 Q2 43 5 42 L4 36 Q5 32 10 31 C27 28 34 13 31-4 C29-16 15-22-1-18Z','#ffd3b3','#f58680','#de575d','#b0434f','#984448'],
    ['M-2-23 C-19-25-31-20-30-3 C-29 13-13 41-3 48 Q1 51 5 47 C16 34 33-1 29-14 C27-22 13-27-2-23Z','#ffe99c','#ffae47','#ee7734','#c9582d','#a75926'],
    ['M-1-25 C-23-26-36-19-35-1 C-34 17-22 36-7 43 Q-2 45 0 49 Q4 53 6 50 Q4 47 10 43 C25 35 35 11 34-9 C33-25 18-28-1-25Z','#fcfff0','#fffae3','#ede5c3','#cbba99','#816644'],
    ['M-20-24 C-10-24-5-30 0-32 Q3-34 3-30 Q3-25 8-24 C36-21 46 1 38 21 C32 35 19 41 5 42 Q-2 43-6 49 Q-10 51-11 47 C-12 40-25 40-34 31 C-47 17-44-12-20-24Z','#f4c8cc','#ce86ad','#aa5f8a','#80486c','#754359']
  ];
  function paper(w, h) {
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    return canvas;
  }
  function texture(c, rand, amount = 1) {
    const {width:w, height:h} = c.canvas;
    const img = c.getImageData(0, 0, w, h);
    const d = img.data;
    const warp = Array.from({length:h}, () => rand(7)-3);
    for (let i = 0, j = 0; i < d.length; i += 4, j++) {
      if (!d[i+3]) continue;
      const variation = (rand(23)+rand(16)-18.5 + warp[Math.floor(j/w)] + (rand(36) === 0 ? 16 : 0))*amount;
      d[i] += variation; d[i+1] += variation; d[i+2] += variation;
    }
    c.putImageData(img, 0, 0);
  }
  function painter(c, rand) {
    c.lineJoin = c.lineCap = 'round';
    function draw(d, color, stroke, width = 1.55) {
      const p = typeof d === 'string' ? new Path2D(d) : d;
      if (color) { c.fillStyle = color; c.fill(p); }
      if (stroke) {
        c.lineWidth = width; c.strokeStyle = stroke; c.stroke(p);
        c.save(); c.translate(rand(2) ? .58 : -.6, .55);
        c.lineWidth = width * .57; c.globalAlpha *= .37; c.stroke(p); c.restore();
      }
      return p;
    }
    function line(d, color = cocoa, width = 1.6) { draw(d, null, color, width); }
    function oval(x,y,rx,ry,color,rotation=0) {
      c.beginPath(); c.ellipse(x,y,rx,ry,rotation,0,tau); c.fillStyle = color; c.fill();
    }
    function grad(x,y,x2,y2,...colors) {
      const g = c.createLinearGradient(x,y,x2,y2);
      colors.forEach((color,i) => g.addColorStop(i/(colors.length-1),color));
      return g;
    }
    function leaf(x,y,r,z=1,kind=0) {
      c.save(); c.translate(x,y); c.rotate(r); c.scale(z,z);
      const color = grad(-6,-22,5,0,...(kind%2 ? ['#a6c751','#7ead56','#528051'] : ['#c9dc65','#96ba50','#598344']));
      const shape = kind > 1 ? 'M0 0 C-4-3-11-5-7-10 C-14-17-8-19-6-19 C-8-27 3-29 4-23 Q12-24 8-16 C13-11 7-8 6-8 Q8-4 0 0Z'
        : 'M0 0 Q-12-11-1-24 C4-22 15-7 0 0Z';
      draw(shape,color,'#53703c',1.5);
      line('M0 1 Q-2-7 0-17 M-1-8L4-13 M0-12L-4-16','#375b32ad',1.15);
      line('M-4-8 Q-6-14-2-19','#eff2999c',1.45);
      c.restore();
    }
    return {draw, line, oval, grad, leaf};
  }
  function portrait(i, happy) {
    const canvas = paper(336,336), c = canvas.getContext('2d', {willReadFrequently:true});
    c.scale(3,3); c.translate(56,56);
    const rand = Sprout.rng(7416 + i*918), {draw,line,oval,grad,leaf} = painter(c,rand);
    const [silhouette,a,b,m,d,outline] = bodices[i];
    const radial = c.createRadialGradient(-15,-15,2,-8,-12,65);
    for (const [pos,col] of [[0,a],[.36,b],[.79,m],[1,d]]) radial.addColorStop(pos,col);
    if (i > 3) {
      if (i === 7) {
        line('M-10-19Q-27-30-21-37Q-17-42-12-39Q-9-35-15-35','#586b3c',2);
        leaf(-12,-21,-1.08,.8,1); leaf(-11,-23,-.08,1.04,0);
      } else {
        line('M-2-15L-7-32 M0-16L3-36 M2-16L12-26','#57743e',3);
        leaf(-4,-20,-1.05,.94,2); leaf(4,-20,1.08,.94,3);
        leaf(-2,-23,-.45,1.12,3); leaf(2,-24,.43,1.08,2);
        leaf(0,-19,.08,.87,0);
      }
    }
    const p = draw(silhouette, radial);
    c.save(); c.clip(p);
    oval(8,41,51,11,'#86402710',-.18);
    // Fine broken strokes and colour blooms give each coat a different wash.
    for (let n=0;n<300;n++) {
      const x = rand(98)-49, y = rand(92)-41;
      const col = [a,b,m,d][rand(4)];
      oval(x,y,rand(65)/10+.4,rand(33)/10+.2,col+(n%3?'11':'19'),-1+rand(100)*.014);
    }
    if (i === 1) {
      for (let n=0;n<65;n++) {
        const x=rand(74)-38,y=rand(54)-17;
        if(Math.abs(x)<24 && y<22) continue;
        oval(x,y,.8,1.2,'#b4552461',.25); oval(x-.4,y-1,.7,.5,'#fffcaf94');
      }
      line('M-6-21q6 4 12 0','#b47124',1.6);
    }
    if (i === 2) {
      for(let n=0;n<32;n++) oval(rand(82)-40,rand(69)-27,.77,.85,'#fffcbaad');
      line('M-10-22Q-3-18 8-22','#678437a6');
    }
    if (i === 3) {
      const stripe = '#3f8349b8';
      draw('M-4-42 Q-26-32-26-4 L-22-11 Q-27 10-21 27 L-22 20 Q-17 40-4 49 Q-20 43-26 28 L-26 34 Q-36 15-31-8 L-35-3 Q-30-38-4-42',stripe);
      draw('M5-42 Q29-34 32-2 L29-7 Q35 16 26 30 L27 24 Q18 44 6 48 Q18 35 19 20 L21 25 Q26 10 21-10 L24-6 Q20-30 5-42',stripe);
      draw('M-3-44 Q-11-29-3-18 L-1-23 L3-16 Q6-28 2-45 M-2 50Q-9 33-3 27L1 33L4 27Q8 38 3 51M-45-14Q-50 12-38 31Q-44 11-38-19Z M40-21Q43 1 37 28Q48 15 40-21','#3c7c47ac');
      line('M-18-29 Q-26-17-24-10 M18 31Q24 23 25 12','#f2f3967d',1.45);
    }
    if (i===4) {
      draw('M-37 13 Q-22 22-10 19 Q7 15 15 21 Q24 24 37 11 L36 45L-32 45Z', grad(0,17,0,36,'#ffd7bb','#fff5dc','#ead1ac'));
      line('M-21 22l7 1 M14 26l5-1','#ab5b456e',1.15);
    }
    if (i===5 || i===6) {
      const tone = i===5?'#a65127ba':'#a4926f';
      if(i===6) draw('M-40-34 H40V0Q0-8-40 2Z',grad(0,-25,0,0,'#9abc6d','#d0df93','#d8eab100'));
      line('M-36-11q8 3 16 3 M-26-4l4 1 M-27 18l11 2 M5 29l12-2 M18-13l17-3 M22-7l5-1 M-13 35l7 1',tone,1.7);
      line('M-23 13l3 1 M-23 24l5 .5 M12 24l6-.8 M8-15l4-.7',tone,1.1);
      if (i===6) line('M-12-21l-2 9 M1-23l-1 9 M10-22l2 5','#66945d5e',1.6);
    }
    if (i===7) {
      for(let n=0;n<50;n++) {
        const x = rand(78)-38, y = rand(64)-22;
        if(Math.abs(x)<25&&y>-8&&y<20) continue;
        oval(x,y,.85+rand(3)/3,1.2+rand(3)/3,'#7b385884',.9);
        oval(x-.8,y-1,.9,.75,'#ffe0bdad');
      }
      line('M-27 20l-6 3 M26-13l-3 2 M1 35l-7 2','#73394fb8',1.55);
    }
    const [hx,hy] = [[-20,-6],[-24,-8],[-27,-15],[-19,-23],[-21,-7],[-16,-15],[-19,-12],[-25,-9]][i];
    oval(hx,hy,6.8,3.25,'#fff9d394',-.72);
    oval(hx-6,hy+7,1.55,2.1,'#ffffe3ce',.27);
    oval(hx+2,hy-1,2.9,1.45,'#fffae6db',-.75);
    for(let j = 0; j < 7; j++) {
      const x = 5+rand(29),y = 21+rand(17);
      line(`M${x} ${y}l-3 3`,outline+'4d',.83);
    }
    // Small eyes, offset highlights and cheeks stay readable at thumbnail size.
    const [y,space] = [[10,11],[10,12.4],[8,13],[6,12.5],[6,10],[3,9.7],[5,11],[6,12.4]][i];
    c.save(); c.translate(0,y);
    for(const side of [-1,1]){
      const x = side * space, xx = x*1.44;
      oval(xx,5,5.7,3.4,[0,4,7].includes(i)?'#ffaf9db0':'#f6816388',side*.08);
      oval(xx,4.8,3.7,2.35,[0,4,7].includes(i)?'#ff8c818a':'#f16b576b');
      if (happy || (i === 1 && side === 1)) {
        c.save(); c.translate(x,.5); line('M-3 1 Q-.25-4 3 1',ink,2.25); c.restore();
      } else {
        oval(x,0,2.65,3.6,ink,-side*.04);
        oval(x-.68,-1.25,.86,1.07,'#fff9df');
      }
    }
    if(happy || i===2 || i===5) {
      draw('M-3.6 3 Q0 4 3.6 3 C3.6 10-3.2 10-3.6 3Z',ink,ink,1.3);
      oval(.1,6.4,1.8,1.15,'#f6957c');
    } else if(i===4 || i===3) line('M-4 3Q-2 6 0 3 Q2 6 4 3',ink,1.55);
    else if (i===7) oval(0,4,1.8,2,ink);
    else line('M-3.1 3 Q0 7.4 3.1 3',ink,1.8);
    c.restore(); c.restore();
    draw(p,null,outline,1.92);
    if (i === 0) {
      line('M-4-15Q-1-33 17-46',cocoa,3.2); line('M-4-16Q-1-33 17-46','#9b864d',1.25);
      leaf(4,-34,-1.24,1.15,1);
    } else if (i===1) {
      line('M-1-21Q-4-26 0-34',cocoa,3); leaf(-1,-28,1.3,1.06,1);
    } else if (i===2) {
      line('M-1-21Q0-37-10-44',cocoa,3.8); line('M-2-22Q-1-34-9-43','#b7985e',1.25);
      leaf(-4,-33,1.1,1.16);
    } else if(i===3) {
      line('M-3-40Q-2-52 9-50Q15-47 10-45Q7-44 8-47','#486b32',2.75);
    } else if (i===4) {
      line('M4 40 Q8 45 2 47 T0 52','#9c6042',1.2);
    } else if (i===6) {
      line('M-29 18q-5 4-7 3 M23 26l5 4 M4 50l4 3','#966949',1.2);
    }
    texture(c,rand,1.18);
    return canvas;
  }
  function sprite(side, value, happy=false) {
    const i = 4*side+value, key=i+(happy?8:0);
    if (!cache.has(key)) cache.set(key,portrait(i,happy));
    return cache.get(key);
  }
  function crop(c,side,value,x,y,size,angle=0,stretch=1,happy=false) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(1/stretch,stretch);
    c.drawImage(sprite(side,value,happy),-size/2,-size/2,size,size); c.restore();
  }
  function star(c,x,y,r,filled=true) {
    c.save(); c.translate(x,y); c.scale(r/10,r/10);
    const {draw,line}=painter(c,Sprout.rng(32));
    draw('M-.8-9.4 Q0-11 1.2-9.1 L3.7-4 L9-3 Q11-3 9.7-1 L5.6 3 L6.4 8.5 Q6.5 10 4.8 9 L0 6 L-5 9 Q-7 10-6.5 8 L-5.7 3 L-9.8-1 Q-11-3-9-3.3 L-3.5-4Z',
      filled?'#ffcb60':'#f1e8cf',filled?'#ad7029':'#bdac86',1.15);
    if(filled) line('M-6-1L-2-2L0-6','#fff4b6',1.32);
    c.restore();
  }
  return {paper,texture,painter,sprite,crop,star};
})();
