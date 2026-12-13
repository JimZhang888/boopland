// Paint once per hole. All distances here are in the physics engine's course units.
(() => {
  'use strict';
  const E = PaperGolf;
  const paper = '#fff7e6';
  const palettes = [
    ['#dce887', '#8eae4d', '#627c39', '#485934'],
    ['#f6e18a', '#b8b457', '#8c853d', '#665830'],
    ['#e0de88', '#90af65', '#537d55', '#405b44']
  ];

  function paint(index) {
    const level = E.LEVELS[index], chapter = Math.floor(index / 3);
    const [light, grass, shade, ink] = palettes[chapter];
    const sheet = document.createElement('canvas');
    const margin = 350, top = 220, depth = 320;
    sheet.width = (E.WIDTH + margin * 2) * 2;
    sheet.height = depth * 2;
    const c = sheet.getContext('2d');
    c.scale(2, 2);
    c.translate(margin, -top);
    c.lineCap = c.lineJoin = 'round';
    let seed = 46 + index;
    function random() {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const height = x => E.groundAt(level, x).y;
    function line(points, color, width, fill) {
      c.beginPath();
      for (const p of points) c.lineTo(...p);
      if (fill) { c.closePath(); c.fillStyle = fill; c.fill(); }
      c.lineWidth = width; c.strokeStyle = color; c.stroke();
    }
    function dot(x, y, rx, ry, color, angle = 0) {
      c.beginPath(); c.ellipse(x, y, rx, ry, angle, 0, 2*Math.PI);
      c.fillStyle = color; c.fill();
    }
    function meadow() {
      // The wash and hatching follow the slopes. Only the rim denotes solid ground.
      const rim = [[-margin,height(0)], ...level.terrain, [E.WIDTH+margin,height(E.WIDTH)]];
      line([...rim,[E.WIDTH+margin,600],[-margin,600]],paper,.5,paper);
      for (let x = -margin; x < E.WIDTH + margin; x++) {
        const y = height(x);
        const d = 63 + Math.sin(x*.027)*7 + Math.cos(x*.08)*3 + random()*8;
        const wash = c.createLinearGradient(0,y,0,y+d);
        for (const [t,color] of [[0,light],[.1,light],[.26,grass],[.42,shade+'a0'],[.7,grass+'47'],[1,grass+'00']]) {
          wash.addColorStop(t,color);
        }
        c.fillStyle = wash; c.fillRect(x,y,1,d+1);

      }
      c.save();
      line([...rim,[E.WIDTH+margin,600],[-margin,600]],paper,.5);
      c.clip();
      for (let i=0; i<9000; i++) {
        const x = random()*sheet.width/2-margin, offset=random()**1.6*54, y=height(x)+offset;
        const color = random()<.52 ? '#ffffbf' : shade;
        c.globalAlpha = (.12 + random()*.38)*(1-offset/70);
        line([[x,y],[x+random()*9+2,y-3-random()*7]],color,.6+random()*1.6);
      }
      c.restore();
      line(rim, ink, 2.4);
      for (let x=-margin; x<E.WIDTH+margin; x+=3+random()*7) {
        const y = height(x);
        line([[x,y+2],[x+10,height(x+10)+random()*3]],'#fffcb2aa',1.6);
      }
    }
    function tuft(x,size) {
      const y = height(x);
      for (let i=0; i<9; i++) {
        const k = i/4-1, h = size*(.6+random()*.55)*(1-.54*Math.abs(k));
        const a = x+k*size*.5;
        line([[a-2,y+1],[a+k*size*.3,y-h*.63],[a+k*size*.65+2,y-h],[a+2,y+1]],
          shade,.8,i%3 ? grass : light);
      }
    }
    function daisy(x,h) {
      const y = height(x), dx=h*(random()-.45)*.5;
      line([[x,y],[x+dx*.25,y-h*.55],[x+dx,y-h]],shade,1.4);
      dot(x-3,y-h*.28,6,2,shade,.6);
      dot(x+5,y-h*.42,6,2,grass,-.78);
      c.save(); c.translate(x+dx,y-h); c.scale(h/25,h/25);
      for(let i=0; i<8; i++) {
        c.rotate(Math.PI/4);
        dot(4.5,0,4.7,2.7,'#95713f9c');
        dot(4.4,-.25,4,2.3,'#fffeed');
      }
      dot(0,0,3.3,3.1,'#bc7730'); dot(-.4,-.6,2.6,2.3,'#ffc447');
      c.restore();
    }
    function plants() {
      const clear = x => Math.abs(level.tee-x)>36 && Math.abs(level.hole-x)>41 &&
        ![...level.sand,...level.pads].some(([a,b])=>x>a-22 && x<b+22) &&
        (!level.switch || Math.abs(level.switch.x-x)>50);
      for (let x=-margin; x<E.WIDTH+margin; x+=39+random()*54) {
        if(clear(x)) tuft(x,5+random()*7);
      }
      for (const x of [-118,27,215+index*9,735-index*5,958,1130]) {
        if(!clear(x) || !clear(x+15)) continue;
        tuft(x-10,14); tuft(x+17,10);
        daisy(x,22+random()*7); daisy(x+12,14+random()*5);
      }
    }
    function bunker(a,b) {
      const y=height(a), w=b-a;
      c.save(); c.translate(a, y);
      c.beginPath(); c.moveTo(0,-1.5); c.lineTo(w,-1.5);
      c.bezierCurveTo(w*.88,37,w*.18,41,0,-1.5);
      const sand = c.createLinearGradient(0,0,0,31);
      sand.addColorStop(0,'#d88c3c'); sand.addColorStop(.35,'#f5c36b'); sand.addColorStop(1,'#ffedb2');
      c.fillStyle=sand; c.fill(); c.strokeStyle='#996639'; c.lineWidth=1.6; c.stroke(); c.clip();
      for(let i=0; i<w*1.5; i++) {
        dot(random()*w,random()*30,random()*1.8+.45,.85,i%2?'#a2642b80':'#fff6bd',-.3);
      }
      c.restore();
    }
    function spring(a,b) {
      const y = height(a);
      line([[a,y+4],[b,y+4]],'#815235',12);
      line([[a,y+3],[b,y+3]],'#d87d30',9);
      line([[a,y],[b,y]],'#ffd371',3);
      for(let x=a+8; x<b-8; x+=14) line([[x,y+1],[x-3,y+6]],'#9e502a',2);
      const mid = (a+b)/2;
      for(const dy of [12,23]) {
        const chevron=[[mid-12,y-dy],[mid,y-dy-8],[mid+12,y-dy]];
        line(chevron,'#fff9d8',8); line(chevron,'#bb6127',4);
      }
    }
    meadow();
    plants();
    level.sand.forEach(pair=>bunker(...pair));
    level.pads.forEach(pair=>spring(...pair));
    return function draw(ctx,left,right,bottom) {
      ctx.fillStyle=paper;
      ctx.fillRect(left,top+depth-1,right-left,Math.max(0,bottom-top-depth+1));
      ctx.drawImage(sheet,-margin,top,sheet.width/2,depth);
      // Extra-wide windows and very high shots can expose the outer margins.
      if(left < -margin) ctx.drawImage(sheet,0,0,1,sheet.height,left,top,-margin-left,depth);
      if(right > E.WIDTH+margin) ctx.drawImage(sheet,sheet.width-1,0,1,sheet.height,E.WIDTH+margin,top,right-E.WIDTH-margin,depth);
    };
  }
  window.paintFairway = paint;
})();
