(() => {
  'use strict';
  const E=PaperBilliards;
  const rail = { x: 28, y: 38, width: 984, height: 544, radius: 36 };
  const COLORS=['#fff7dd','#e8b84e','#6389b6','#cc6047','#9682a4','#d68e59','#4f8066','#995e58','#384239','#e8b84e','#6389b6','#be6654','#9682a4','#d68e59','#4f8066','#995e58'];
  const circle=(c,x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);};
  const rounded=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r);};
  const TAU=2*Math.PI;
  const cueDots=[[Math.sqrt(3)/2,0,.5],[-.25,Math.sqrt(3)/2,Math.sqrt(3)/4],[-Math.sqrt(3)/4,-.5,.75]];

  // Outline of a circular decal on the visible hemisphere of a unit sphere.
  // The rim projects to an ellipse; a decal crossing the silhouette ends at the limb.
  function capPath(c,x,y,z,height) {
    const radius=Math.sqrt(1-height*height);
    if(z<=-radius) return false;
    const horizontal=Math.hypot(x,y);
    c.save();c.rotate(Math.atan2(y,x));c.beginPath();
    const cx=height*horizontal;
    if(z>=radius) {
      c.ellipse(cx,0,radius*z,radius,0,0,TAU);
    } else {
      const angle=Math.acos(E.clamp(height*z/(radius*horizontal),-1,1));
      if(Math.abs(z)<1e-7) {
        c.moveTo(cx,radius*Math.sin(angle));c.lineTo(cx,-radius*Math.sin(angle));
      } else if(z>0) {
        c.ellipse(cx,0,radius*z,radius,0,angle,TAU-angle);
      } else {
        c.ellipse(cx,0,-radius*z,radius,0,Math.PI-angle,angle-Math.PI,true);
      }
      const limb=Math.acos(E.clamp(height/horizontal,-1,1));
      c.arc(0,0,1,-limb,limb);
    }
    c.closePath();c.restore();return true;
  }

  function ballMarkings(c,b) {
    const [w,x,y,z]=b.orientation;
    // Local basis vectors in table space, shared by the stripe, numbers and cue dots.
    const xx=1-2*(y*y+z*z), xy=2*(x*y+w*z), xz=2*(x*z-w*y);
    const yx=2*(x*y-w*z), yy=1-2*(x*x+z*z), yz=2*(y*z+w*x);
    const zx=2*(x*z+w*y), zy=2*(y*z-w*x), zz=1-2*(x*x+y*y);
    if(!b.n) {
      c.fillStyle='#aa4b40';
      for(const [u,v,t] of cueDots) {
        const dx=u*xx+v*yx+t*zx,dy=u*xy+v*yy+t*zy,dz=u*xz+v*yz+t*zz;
        for(const sign of [-1,1]) if(capPath(c,sign*dx,sign*dy,sign*dz,.979)) c.fill();
      }
      return;
    }
    c.fillStyle='#f7f4e7';
    for(const sign of [1,-1]) {
      if(b.n>8&&capPath(c,sign*yx,sign*yy,sign*yz,.55)) c.fill();
      if(!capPath(c,sign*zx,sign*zy,sign*zz,.83)) continue;
      c.fill();
      if(sign*zz<=.04) continue;
      c.save();c.clip();
      c.transform(sign*xx,sign*xy,yx,yy,sign*zx,sign*zy);
      c.scale(.05,.05);c.font='bold 17px Georgia';c.textAlign='center';c.textBaseline='middle';
      c.fillStyle='#233129';c.fillText(b.n,0,.5);c.restore();
    }
  }
  class Scene {
    constructor(canvas) {
      this.canvas=canvas;this.ctx=canvas.getContext('2d');this.w=0;this.h=0;this.scale=1;this.rotated=false;
      this.table=document.createElement('canvas');this.table.width=E.W*2;this.table.height=E.H*2;
      const c=this.table.getContext('2d');c.scale(2,2);this.paintTable(c);
    }
    resize() {
      const box=this.canvas.getBoundingClientRect(),dpr=Math.min(window.devicePixelRatio||1,2);
      this.w=box.width;this.h=box.height;this.canvas.width=Math.round(this.w*dpr);this.canvas.height=Math.round(this.h*dpr);
      const closeFit = getComputedStyle(this.canvas).getPropertyValue('--table-framing').trim() === 'close';
      // Fit the wood frame with a small margin on phones. Both frames share the world center.
      const width = closeFit ? rail.width + 12 : E.W;
      const height = closeFit ? rail.height + 12 : E.H;
      this.dpr = dpr;
      this.rotated = this.h > this.w * (closeFit ? 1 : 1.05);
      this.scale = Math.min(this.w / (this.rotated ? height : width), this.h / (this.rotated ? width : height));
    }
    point(clientX,clientY) {
      const r=this.canvas.getBoundingClientRect(),x=(clientX-r.left-this.w/2)/this.scale,y=(clientY-r.top-this.h/2)/this.scale;
      return this.rotated?{x:y+E.W/2,y:-x+E.H/2}:{x:x+E.W/2,y:y+E.H/2};
    }
    paintTable(c) {
      const ink = '#665a46';
      const path = (d, fill, stroke, width = 1) => {
        const shape = new Path2D(d);
        if (fill) { c.fillStyle = fill; c.fill(shape); }
        if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(shape); }
      };
      const box = (x, y, w, h, r, fill, stroke, width = 1) => {
        rounded(c, x, y, w, h, r);
        c.fillStyle = fill; c.fill();
        if (stroke) { c.lineWidth = width; c.strokeStyle = stroke; c.stroke(); }
      };
      c.lineJoin = 'round'; c.lineCap = 'round';
      box(30, 44, 984, 543, 36, '#5c503822');
      box(rail.x, rail.y, rail.width, rail.height, rail.radius, '#bf9568', ink, 2.4);
      box(29, 37, 982, 537, 35, '#e0ba88', ink, 1.8);
      c.save(); c.clip();
      // Short, irregular pencil strokes follow the grain around all four rails.
      let seed = 314;
      const random = () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296; };
      function grain(length) {
        for (let row = 0; row < 12; row++) {
          const y = 3 + row * 2.7;
          for (let x = random() * 45; x < length; ) {
            const w = 14 + random() * 84;
            const bend = random() * 4 - 2;
            path(`M${x} ${y}q${w * .45} ${bend} ${w} ${random() * 1.6 - .8}`,
              null, row % 3 ? '#976c464d' : '#fff2c98a', .7);
            x += w + 6 + random() * 34;
          }
        }
      }
      for (const y of [38, 542]) { c.save(); c.translate(45, y); grain(962); c.restore(); }
      for (const x of [62, 1008]) { c.save(); c.translate(x, 65); c.rotate(Math.PI / 2); grain(490); c.restore(); }
      c.restore();
      rounded(c, 34, 43, 972, 526, 30); c.strokeStyle = '#fff0c588'; c.lineWidth = 1.4; c.stroke();

      box(59, 67, 922, 486, 21, '#637d68', '#6f6a4b', 2);
      const wash = c.createLinearGradient(130, 80, 810, 590);
      wash.addColorStop(0, '#afd0af'); wash.addColorStop(.55, '#a0c0a2'); wash.addColorStop(1, '#93b697');
      box(68, 76, 904, 468, 16, wash);
      path('M280 93q1 214 0 434', null, '#f4edd345', 1);
      for (const x of [280, 695]) { circle(c,x,310,2.5); c.fillStyle='#536f5780'; c.fill(); }

      // A small printed rack on the baize, well clear of the opening sight line.
      c.save(); c.translate(520, 246);
      path('M-20 11 -3-16q3-5 6 0l17 27q2 4-3 4h-34q-5 0-3-4Z', null, '#57785c48', 1.7);
      for (const [x,y] of [[0,-3],[-5,6],[5,6]]) { circle(c,x,y,4); c.lineWidth=1.2; c.stroke(); }
      path('M-30 7h-28m27 4h-15m76-4h28m-27 4h15', null, '#57785c40');
      c.restore();

      // The inside seams coincide with the engine's playable cushion segments.
      function cushion(innerA, innerB, outerB, outerA) {
        const outline = `M${innerA} L${innerB} ${outerB} ${outerA}Z`;
        path(outline, '#82a786', '#526f58', 1.5);
        path(`M${outerA} L${outerB}`, null, '#d2d8b2', 1.8);
        path(`M${innerA} L${innerB}`, null, '#57775e', 2.8);
      }
      for (const y of [90,530]) {
        const d = y === 90 ? -1 : 1;
        cushion([116,y], [492,y], [503,y+17*d], [96,y+20*d]);
        cushion([548,y], [924,y], [944,y+20*d], [537,y+17*d]);
      }
      for (const x of [80,960]) {
        const d = x === 80 ? -1 : 1;
        cushion([x,126], [x,494], [x+20*d,514], [x+20*d,106]);
      }

      // Saddle-leather pocket guards, mirrored with their stitching at each corner.
      for (const pocket of E.POCKETS) {
        c.save(); c.translate(pocket.x, pocket.y);
        c.scale(pocket.x === 960 ? -1 : 1, pocket.y > 310 ? -1 : 1);
        const middle = pocket.x === 520;
        const guard = middle
          ? 'M-31-38q31-3 62 0l-3 24q-3 14-14 22h-28q-12-7-14-21Z'
          : 'M-51 10v-25q1-35 33-36h31l1 19q-24 5-28 30l-9 15Z';
        path(guard, '#be8057', ink, 1.6);
        c.setLineDash([3.1,3]);
        const stitches = middle ? 'M-26-34q25-2 52 0l-3 18' : 'M-46 5v-19q1-31 28-32H9';
        path(stitches, null, '#fae0b3', 1.5); c.setLineDash([]);
        circle(c,0,0,24.3); c.fillStyle='#a87c59'; c.fill(); c.strokeStyle=ink; c.lineWidth=1.6; c.stroke();
        circle(c,0,0,21); c.fillStyle='#354339'; c.fill(); c.lineWidth=1.6; c.strokeStyle='#4c4c3b'; c.stroke();
        path('M-15 9q13 15 29 1', null, '#68735d', 1.4);
        c.restore();
      }
      const diamond = (x,y) => path(`M${x} ${y-4}l3.7 4-3.7 4-3.7-4Z`, '#fff0ce', '#947754', 1);
      for (const x of [190,300,410,630,740,850]) { diamond(x,55); diamond(x,558); }
      for (const y of [200,310,420]) { diamond(46,y); diamond(994,y); }
      box(640,553,90,15,5,'#e9d3a4','#967956');
      for (const x of [646,724]) { circle(c,x,560.5,1.4); c.fillStyle='#826c50'; c.fill(); }
      c.textAlign='center'; c.fillStyle='#5f5b45'; c.font='bold 9px Georgia';
      c.fillText('B O O P L A N D',685,564);

      // Deposit a single, repeatable grain layer into the cached painting.
      const tile = document.createElement('canvas');
      tile.width = tile.height = 160;
      const tc = tile.getContext('2d'), pixels = tc.createImageData(160,160);
      for (let i=0; i<pixels.data.length; i+=4) {
        const n = random() > .45 ? 253 : 57;
        pixels.data[i]=n; pixels.data[i+1]=n; pixels.data[i+2]=n-9;
        pixels.data[i+3]=Math.floor(random()*18);
      }
      tc.putImageData(pixels,0,0);
      for (let i=0; i<120; i++) {
        const x=random()*160, y=random()*160;
        tc.beginPath(); tc.moveTo(x,y); tc.lineTo(x+2+random()*4,y-1);
        tc.strokeStyle=i%2 ? '#f9efcf24' : '#4b634316'; tc.lineWidth=.7; tc.stroke();
      }
      rounded(c,rail.x,rail.y,rail.width,rail.height,rail.radius);
      c.fillStyle=c.createPattern(tile,'repeat'); c.fill();
    }
    drawBall(c,b,alpha=1,scale=1) {
      const r=E.R*scale;
      c.save(); c.globalAlpha=alpha;
      c.beginPath(); c.ellipse(b.x+1.8,b.y+r*.47,r*.98,r*.66,.05,0,TAU);
      c.fillStyle='#3e4c374a'; c.fill();
      c.translate(b.x,b.y);
      circle(c,0,0,r); c.fillStyle=COLORS[b.n]; c.fill();
      c.save(); c.clip(); c.scale(r,r); ballMarkings(c,b);
      // One crescent of soft pigment and a broken pencil highlight keep faces clear.
      c.beginPath(); c.arc(0,0,1,.04,2.75); c.quadraticCurveTo(.35,1.03,.99,-.1);
      c.fillStyle='#4e493323'; c.fill();
      c.beginPath(); c.arc(0,0,.76,3.56,4.15); c.moveTo(-.28,-.7); c.lineTo(-.19,-.73);
      c.lineWidth=.105; c.lineCap='round'; c.strokeStyle='#fffae2b3'; c.stroke();
      c.restore();
      circle(c,0,0,r-.45*scale); c.strokeStyle='#574e3e'; c.lineWidth=1.15*scale; c.stroke();
      c.restore();
    }
    draw(s,angle,power,options={}) {
      const c=this.ctx;c.setTransform(this.dpr,0,0,this.dpr,0,0);c.clearRect(0,0,this.w,this.h);c.save();c.translate(this.w/2,this.h/2);c.scale(this.scale,this.scale);if(this.rotated)c.rotate(Math.PI/2);c.translate(-E.W/2,-E.H/2);
      c.drawImage(this.table,0,0,E.W,E.H);
      const cue=s.balls[0];
      if(s.phase==='aim'&&!options.paused) {
        const path=E.aim(s,angle),dx=Math.cos(angle),dy=Math.sin(angle);
        c.save();c.beginPath();c.rect(80,90,880,440);c.clip();
        // Set a minimum screen weight so the two pencil lines survive downsampling.
        const guideWidth = Math.max(1.45, 1.35 / this.scale);
        const dash = Math.max(6, 3.5 / this.scale);
        c.lineCap='round'; c.setLineDash([dash,dash]);
        c.beginPath(); c.moveTo(cue.x+dx*16,cue.y+dy*16); c.lineTo(path.x,path.y);
        c.strokeStyle='#fff9e1'; c.lineWidth=guideWidth*1.75; c.stroke();
        c.strokeStyle='#526e55'; c.lineWidth=guideWidth; c.stroke(); c.setLineDash([]);
        circle(c,path.x,path.y,E.R);
        c.strokeStyle='#526e55'; c.lineWidth=guideWidth*1.85; c.stroke();
        c.strokeStyle='#fff7d8'; c.lineWidth=guideWidth; c.stroke();
        if(path.hit) {
          const guides=E.contactGuide(s,angle,power,options.tip,path);
          for(const [index,points] of guides.entries()) {
            const legal = E.legalTarget(s,path.hit.n);
            c.strokeStyle=index===0?'#fdf5da':legal?'#566b50':'#944e43';
            c.setLineDash(index===1 && !legal ? [3,3] : []);
            c.lineWidth=guideWidth;c.beginPath();c.moveTo(points[0].x,points[0].y);
            for(const p of points.slice(1)) c.lineTo(p.x,p.y);
            c.stroke();
          }
        }
        c.restore();
        // Maple, a linen wrap, an ivory ferrule and a spot of blue chalk.
        c.save(); c.translate(cue.x,cue.y); c.rotate(angle);
        c.translate(0,(options.tip?.side||0)*E.MAX_TIP_OFFSET*E.R);
        const back=22+(options.dragging?power*75:power*15);
        c.translate(-back, 0); c.lineJoin='round';
        const shaft = new Path2D('M0-2.3-201-5q-4 0-4 3v4q0 3 4 3L0 2.3Z');
        c.save(); c.translate(1.3,2.7); c.fillStyle='#49523d38'; c.fill(shaft); c.restore();
        c.fillStyle='#e5bf87'; c.strokeStyle='#655744'; c.lineWidth=1.35; c.fill(shaft); c.stroke(shaft);
        c.save(); c.clip(shaft);
        c.fillStyle='#876651'; c.fillRect(-205,-6,56,12);
        c.strokeStyle='#d6b284'; c.lineWidth=.85;
        for (let x=-206; x<-150; x+=4.5) { c.beginPath(); c.moveTo(x,-5); c.lineTo(x+4.5,5); c.stroke(); }
        c.fillStyle='#536857'; c.fillRect(-151,-5,6,10);
        c.beginPath(); c.moveTo(-138,-1.7); c.quadraticCurveTo(-78,-.6,-18,-1.1);
        c.strokeStyle='#fff0c6'; c.stroke();
        c.fillStyle='#fbefd3'; c.fillRect(-9,-3,7,6); c.fillStyle='#577d85'; c.fillRect(-2,-3,3,6);
        c.restore(); c.restore();
      }
      for(const b of s.balls) if(b.active) this.drawBall(c,b);
      for(const p of options.effects||[]) {const t=p.age/.32;if(t<1){const dest=E.POCKETS[p.pocket];this.drawBall(c,{...p,x:p.x+(dest.x-p.x)*t,y:p.y+(dest.y-p.y)*t},1-t,1-t*.6);}}
      if(s.phase==='placing') {const p=options.placement||cue,valid=E.canPlace(s,p.x,p.y);this.drawBall(c,{...cue,x:p.x,y:p.y},.6);circle(c,p.x,p.y,18);c.setLineDash([3,4]);c.strokeStyle=valid?'#fff9c5':'#ed8a72';c.lineWidth=1.5;c.stroke();c.setLineDash([]);}
      c.restore();
    }
  }
  window.BilliardsScene={Scene,COLORS};
})();
