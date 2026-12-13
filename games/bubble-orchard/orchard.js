// Each fruit has one pencil study, shared by the board, launcher and field notes.
const OrchardArt = (() => {
  'use strict';
  const skins = [
    ['#f59c70','#d94e41','#933f32','M0 -7 C-11 -13 -15 1 -7 9 Q-4 12 0 10 Q5 13 9 6 C14 -4 8 -11 0 -7Z'],
    ['#ffe780','#f5bd3d','#977030','M-10 4 C-12 -3 -5 -10 4 -9 Q6 -9 8 -11 Q11 -11 10 -8 C15 0 6 10 -3 9 L-9 10 Q-12 10 -10 4Z'],
    ['#d9a6cf','#a66bb1','#70457e'],
    ['#9dcfe5','#528dc3','#385c84'],
    ['#ffce99','#f59583','#ac6045','M0 -7 C10 -13 15 1 7 7 Q5 9 0 12 C-6 9 -13 5 -11 -3 Q-8 -11 0 -7Z'],
    ['#d9e985','#9aba4e','#567234','M-4 -7 C-2 -12 4 -11 5 -6 C6 -2 12 1 10 7 C8 13 -8 13 -10 6 C-11 1 -6 -1 -4 -7Z']
  ];
  const outlines = skins.map(s => s[2]);
  function path(c, d, fill, stroke, weight = .8) {
    const p = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.lineWidth = weight; c.strokeStyle = stroke; c.stroke(p); }
  }
  function wash(c, x, y, r, colors) {
    const g = c.createRadialGradient(x, y, .1, x, y, r);
    colors.forEach((v,i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function paper(size, zoom) {
    const sheet = document.createElement('canvas');
    sheet.width = sheet.height = size * zoom;
    const c = sheet.getContext('2d');
    c.scale(zoom, zoom);
    c.lineCap = c.lineJoin = 'round';
    return c;
  }
  function study([light, mid, dark, shape], i) {
    const c = paper(36, 4);
    c.translate(18,18);
    const rim = 'M0 -16.8 C10 -17 17 -9 16.8 .5 C16.6 10 9 16.7 -.2 16.9 C-10 17 -17 9 -16.8 -.3 C-16.4 -10 -10 -16.5 0 -16.8Z';
    path(c, rim, wash(c,-4,-5,23,['#fffdf4',light+'66',mid+'85']),dark+'bb',.78);
    path(c,'M-14 5 Q-9 18 6 14 M8 13 Q14 10 15 1',null,dark+'62',.62);
    path(c,'M-13 -6 Q-10 -12 -5 -13 M-14 -3 L-14 -2',null,'#fffef8',1.75);
    path(c,'M-7 10 Q1 13 8 8 Q4 15 -7 10','#70412d29');
    if (shape) {
      path(c,shape,wash(c,-5,-4,17,[light,mid,dark]),dark,.88);
      path(c,'M-8 1 Q-8 -2 -6 -3 M-8 3 L-7.7 3.6',null,'#fff7d9bd',1.25);
      if (i === 4) path(c,'M1 -7 Q8 -2 2 9',null,dark+'bd',1);
      if (i === 1 || i === 5) path(c,'M4 4 l.3 .1 M6 2 l.2 .2 M2 6 l.3 0 M-.5 5 l.2 0',null,dark+'ad',.85);
    } else {
      const grapes = [[0,8],[-3.4,2],[4.3,2],[-7,-4],[7,-5],[-.3,-5]];
      const berries = [[-5,-3],[6,-3],[0,5]];
      for (const [x,y] of i === 2 ? grapes : berries) {
        c.save(); c.translate(x,y);
        if (i === 3) c.scale(1.42,1.42);
        path(c,'M0 -4.2 C5 -4.4 5.8 4 0 4.3 C-5.4 4.4 -5.8 -4 0 -4.2Z',wash(c,-1.6,-2,6,[light,mid,dark]),dark,.64);
        if (i === 3) path(c,'M-.8 -2 L0 -1 L1 -2 L1 -.6 L2 .2 L.4 .5 L-.5 1.6 L-.6 .5 L-2 -.4 L-.8 -.6Z',dark);
        path(c,'M-3 -.5 Q-2.9 -1.4 -2 -2',null,'#fff9dfa8',.8);
        c.restore();
      }
    }
    c.save();
    if (i === 1) { c.translate(12,-5); c.rotate(-.66); }
    path(c,'M0 -7 Q1 -11 -2 -13',null,'#76543c',1.35);
    path(c,'M0 -10 Q2 -15 8 -13 Q6 -8 0 -10Z','#88ae52','#566934',.72);
    path(c,'M1 -10.4 L5 -12',null,'#e2eaa5',.55);
    c.restore();
    for (let n=1;n<=270;n++) {
      const x = Math.sin(n*43)*16, y = Math.cos(n*19)*16;
      if (x*x+y*y<268) {
        c.fillStyle = n%2 ? '#753a241c' : '#fffbe03d';
        c.fillRect(x,y,.45,.3);
      }
    }
    return c.canvas;
  }
  const studies = skins.map(study);
  function fruit(c, x, y, color, r, alpha=1) {
    c.save(); c.globalAlpha *= alpha;
    c.drawImage(studies[color], x-r, y-r, r*2, r*2);
    c.restore();
  }
  function icon(i) {
    const c = paper(36, 2);
    fruit(c,18,18,i,18);
    c.canvas.setAttribute('aria-hidden','true');
    return c.canvas;
  }
  function basket(c) {
    c.save(); c.translate(180,501);
    const ink='#886042';
    path(c,'M-46 25 Q-8 20 42 26 Q4 36 -46 25','#b9753629');
    path(c,'M-33 -6 Q-30 11 -26 24 Q0 29 26 24 L33 -6Z','#dba15b',ink,1.3);
    for(let j=0;j<5;j++){
      c.save(); c.translate(0,-3+j*5.6); c.scale(1-j*.048,1);
      path(c,'M-31 0 Q-1 5 31 0 L30 4 Q2 10 -30 4Z',j%2?'#ecb970':'#f3cb83','#a97544',.8);
      for(let x=-25+j%2*8;x<29;x+=16){
        path(c,'M'+x+' 1 l-.6 5',null,ink+'aa',1);
      }
      c.restore();
    }
    path(c,'M-34 -8 Q-32 -23 0 -21 Q32 -22 34 -8 L32 -4 Q1 4 -33 -4Z','#9c633f',ink,1.5);
    path(c,'M-34 -8 Q0 0 34 -8 L33 -2 Q1 6 -34 -2Z','#ffce82',ink,1.2);
    for(let x=-31;x<=31;x+=7) path(c,'M'+x+' '+(-4+(1-x*x/1024)*4)+' l2 -5',null,'#b37643',1);
    path(c,'M-29 -10 Q-40 -10 -42 -20 Q-32 -21 -29 -10 M-30 -9 Q-39 -12 -44 -7 Q-38 -2 -30 -9','#9fb96a','#6f7745',1);
    c.restore();
  }
  return {fruit,icon,basket,outlines};
})();
