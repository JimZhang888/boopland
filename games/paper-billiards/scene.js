(() => {
  'use strict';
  const E=PaperBilliards;
  const rail = { x: 28, y: 38, width: 984, height: 544, radius: 36 };
  const COLORS=['#fffae9','#f2b735','#487ab6','#d54e39','#8d71ac','#e08036','#318067','#9c484b','#253b38','#f2b735','#487ab6','#d54e39','#8d71ac','#e08036','#318067','#9c484b'];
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
      if(!capPath(c,sign*zx,sign*zy,sign*zz,.79)) continue;
      c.fill();
      if(sign*zz<=.04) continue;
      c.save();c.clip();
      c.transform(sign*xx,sign*xy,yx,yy,sign*zx,sign*zy);
      c.scale(.05,.05);c.font='bold '+(b.n>9?17:20)+'px Arial';c.textAlign='center';c.textBaseline='middle';
      c.fillStyle='#202d29';c.fillText(b.n,0,1);c.restore();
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
      c.save(); c.shadowColor='#51351657';c.shadowOffsetY=9;c.shadowBlur=16;
      box(rail.x,rail.y,rail.width,rail.height,rail.radius,'#996443','#664532',2.3);
      c.restore();
      box(30,40,980,538,35,'#ca8757','#885733',1);
      const maple=c.createLinearGradient(60,38,360,570);
      maple.addColorStop(0,'#edb674');maple.addColorStop(.21,'#f5cd8e');
      maple.addColorStop(.75,'#d89b5e');maple.addColorStop(1,'#edb677');
      box(29, 37, 982, 537, 35, maple, ink, 1.8);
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
      rounded(c, 33, 41, 974, 527, 30); c.strokeStyle = '#fff0c5b3'; c.lineWidth = 2; c.stroke();
      rounded(c, 52, 62, 936, 496, 28); c.strokeStyle = '#8759388a'; c.lineWidth = 1; c.stroke();
      box(58, 67, 924, 486, 21, '#375e50', '#765432', 3);
      const wash=c.createRadialGradient(486,295,35,520,310,492);
      wash.addColorStop(0,'#82b59a');wash.addColorStop(.6,'#71a98d');wash.addColorStop(1,'#578e77');
      box(68, 76, 904, 468, 16, wash);
      c.save();c.clip();
      for(let i=0;i<390;i++) {
        const x=75+random()*890,y=82+random()*455;
        const bloom=c.createRadialGradient(x,y,0,x,y,24+random()*50);
        bloom.addColorStop(0,i%2?'#d2e3b509':'#27544d08');bloom.addColorStop(1,'#61936c00');
        c.fillStyle=bloom;c.fillRect(x-75,y-75,150,150);
      }
      c.restore();
      path('M280 93q1 214 0 434M280 238a72 72 0 0 0 0 144',null,'#fffae34a',1.25);
      for (const x of [280,695]) { circle(c,x,310,3); c.fillStyle='#37614f97'; c.fill(); }
      // The club crest is printed into the cloth, under all sight lines.
      c.save();c.translate(520,234);c.globalAlpha=.24;
      const stamp='#245742';
      path('M-17-17 18 16l3 2-2 2-2-2-35-34ZM18-17-17 18l-2 2-2-2 3-2L17-17Z',stamp,stamp,.7);
      circle(c,0,-2,14);c.fillStyle='#83b197';c.fill();c.strokeStyle=stamp;c.lineWidth=1.3;c.stroke();
      circle(c,0,-2,11);c.stroke();
      c.font='bold 17px Georgia';c.fillStyle=stamp;c.textAlign='center';c.fillText('8',0,4);
      path('M-25-2q-18 0-37 1m37 4h-20m70-5q18 0 37 1M25 3h20',null,stamp,1.3);
      path('M0-26l2 4-2 4-2-4ZM-29-1l-3-3-3 3 3 3Zm58 0 3-3 3 3-3 3Z',stamp);
      c.restore();

      // The inside seams coincide with the engine's playable cushion segments.
      function cushion(innerA, innerB, outerB, outerA) {
        const outline = `M${innerA} L${innerB} ${outerB} ${outerA}Z`;
        const grad=c.createLinearGradient(...innerA,
          innerA[0]===innerB[0]?outerA[0]:innerA[0],innerA[1]===innerB[1]?outerA[1]:innerA[1]);
        grad.addColorStop(0,'#326556');grad.addColorStop(.23,'#447d69');
        grad.addColorStop(.85,'#6a9e80');grad.addColorStop(1,'#92b287');
        c.save();c.shadowBlur=10;c.shadowOffsetY=6;c.shadowColor='#133d32ab';
        path(outline,grad,'#345849',1.5);c.restore();
        path(`M${outerA} L${outerB}`,null,'#f5dab0',1.6);
        path(`M${innerA} L${innerB}`,null,'#294f43',2.2);
        path(`M${innerA} L${outerA} M${innerB} L${outerB}`,null,'#345748',2.1);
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
        const hide=c.createLinearGradient(-32,-36,8,6);
        hide.addColorStop(0,'#b56942');hide.addColorStop(.5,'#cc8150');hide.addColorStop(1,'#82452e');
        path(guard,hide,'#704630',1.8);
        c.setLineDash([3.1,3]);
        const stitches = middle ? 'M-26-34q25-2 52 0l-3 18' : 'M-46 5v-19q1-31 28-32H9';
        path(stitches, null, '#fae0b3', 1.5); c.setLineDash([]);
        for(const [x,y] of middle?[[-20,-27],[20,-27]]:[[-39,1],[2,-39],[-31,-31]]) {
          circle(c,x,y,3.1);c.fillStyle='#e8b75d';c.fill();c.lineWidth=1;c.strokeStyle='#714525';c.stroke();
          circle(c,x-.8,y-1,1.1);c.fillStyle='#fff2c4';c.fill();
        }
        circle(c,0,0,25);c.fillStyle='#975435';c.fill();c.strokeStyle='#613f30';c.lineWidth=1.8;c.stroke();
        path('M-22-6Q-15-29 7-22',null,'#f0b670',1.6);
        const well=c.createRadialGradient(2,6,1,2,6,26);
        well.addColorStop(0,'#182b28');well.addColorStop(.74,'#21322e');well.addColorStop(1,'#101e1d');
        circle(c,0,0,21.5); c.fillStyle=well;c.fill();c.lineWidth=1.7;c.strokeStyle='#573c2e';c.stroke();
        path('M-16 9q14 16 31 1',null,'#587060',1.4);
        c.restore();
      }
      const diamond = (x,y) => path(`M${x} ${y-5}l4.4 5-4.4 5-4.4-5Z`, '#fff4d6', '#805d44', 1);
      for (const x of [190,300,410,630,740,850]) { diamond(x,53); diamond(x,562); }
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
      for (let i=0; i<370; i++) {
        const x=random()*160, y=random()*160;
        tc.beginPath(); tc.moveTo(x,y); tc.lineTo(x+2+random()*4,y-1);
        tc.strokeStyle=i%2 ? '#f9efcf1b' : '#2948391a'; tc.lineWidth=.65; tc.stroke();
      }
      rounded(c,rail.x,rail.y,rail.width,rail.height,rail.radius);
      c.fillStyle=c.createPattern(tile,'repeat'); c.fill();
    }
    drawBall(c,b,alpha=1,scale=1,readable=false) {
      const r=E.R*scale;
      c.save();c.globalAlpha=alpha;c.translate(b.x,b.y);
      if(this.rotated) c.rotate(-Math.PI/2);
      c.scale(r,r);
      const shade=c.createRadialGradient(.12,.39,.22,.12,.39,1.26);
      shade.addColorStop(0,'#153b32ae');shade.addColorStop(.57,'#16352d77');shade.addColorStop(1,'#16352d00');
      c.fillStyle=shade;c.fillRect(-1.25,-.9,2.8,2.6);
      circle(c,0,0,1); c.fillStyle=COLORS[b.n];c.fill();
      c.save();c.clip();
      // Rolling markings stay in world space. At rest use an upright face for
      // identification, without changing the stored orientation of the ball.
      if(readable&&b.n) ballMarkings(c,{...b,orientation:[1,0,0,0]});
      else {
        c.save();if(this.rotated)c.rotate(Math.PI/2);ballMarkings(c,b);c.restore();
      }
      const glaze=c.createRadialGradient(-.32,-.41,.11,-.13,-.17,1.14);
      glaze.addColorStop(0,'#fffde840');glaze.addColorStop(.47,'#ffffef00');
      glaze.addColorStop(.86,'#552c214f');glaze.addColorStop(1,'#fac57a36');
      c.fillStyle=glaze;c.fillRect(-1,-1,2,2);
      c.beginPath();c.ellipse(-.49,-.54,.27,.125,-.66,0,TAU);
      c.fillStyle='#fffdf0db';c.fill();
      circle(c,-.13,-.79,.075);c.fill();
      c.beginPath();c.arc(0,0,.83,.53,1.9);c.strokeStyle='#ffdd9777';c.lineWidth=.066;c.stroke();
      c.restore();
      circle(c,0,0,.96);c.strokeStyle=b.n?'#443d32':'#805a39';c.lineWidth=.093;c.stroke();
      c.restore();
    }
    sight(c,s,g,selection) {
      const cue=s.balls[0],{path,stop,lines,out,bank}=g;
      const width=Math.max(1.6,1.22/this.scale),dash=Math.max(6,3.2/this.scale);
      const ivory='#fffce9',gold='#ffdb79',red='#ff9a7c',shadow='#234c4088';
      const legal=!path.hit||E.legalTarget(s,path.hit.n);
      const ink=legal&&path.pocket===null?ivory:red;
      c.save();c.lineCap='round';c.lineJoin='round';
      const ring=(p,r,color,w=width)=>{
        circle(c,p.x,p.y,r);c.strokeStyle=shadow;c.lineWidth=w*2;c.stroke();
        c.strokeStyle=color;c.lineWidth=w;c.stroke();
      };
      const route=(points,color,dashes=[],arrow=false)=>{
        if(!points||points.length<2)return;
        c.setLineDash(dashes);c.beginPath();c.moveTo(points[0].x,points[0].y);
        for(const p of points.slice(1))c.lineTo(p.x,p.y);
        c.strokeStyle=shadow;c.lineWidth=width*2.1;c.stroke();
        c.strokeStyle=color;c.lineWidth=width;c.stroke();c.setLineDash([]);
        if(!arrow)return;
        const end=points.at(-1),start=points[0];
        if(Math.hypot(end.x-start.x,end.y-start.y)<25) return;
        c.save();c.translate(end.x,end.y);c.rotate(Math.atan2(end.y-start.y,end.x-start.x));
        const u=width*3.5;
        c.beginPath();c.moveTo(-u,-u*.68);c.lineTo(0,0);c.lineTo(-u,u*.68);
        c.lineWidth=width*1.4;c.stroke();c.restore();
      };
      if(selection) {
        ring(selection.ball,E.R+5,E.legalTarget(s,selection.ball.n)?gold:red,width*1.45);
        for(const plan of selection.choices) {
          if(!plan) continue;
          const p=E.POCKETS[plan.index],active=selection.index===plan.index;
          if(selection.index!==null&&!active) continue;
          ring(p,active?27:23,gold,width*1.7);
          if(!active) {
            c.beginPath();c.moveTo(p.x,p.y-6);c.lineTo(p.x+5,p.y);c.lineTo(p.x,p.y+6);c.lineTo(p.x-5,p.y);
            c.fillStyle=gold;c.fill();
          }
        }
      }
      route([cue,stop||path],stop?gold:ink,[dash,dash*.93]);
      if(stop) {
        ring(stop,E.R,gold);
        route([stop,path],'#fffbe597',[1,dash]);
      } else {
        circle(c,path.x,path.y,E.R);c.fillStyle='#fffeeb27';c.fill();
        ring(path,E.R,ink);
        if(bank)route([path,bank],ivory,[2,dash],true);
        if(path.hit) {
          const color=legal?gold:red;
          if(out) {
            const target=path.hit,dx=out.x-target.x,dy=out.y-target.y;
            const d=Math.hypot(dx,dy);
            const toPocket=out.pocket!==null;
            const f=toPocket?1:Math.min(1,175/d);
            const tail={x:target.x+dx*f,y:target.y+dy*f};
            if(toPocket&&!g.short)ring(E.POCKETS[out.pocket],22,color,width*1.45);
            route([target,tail],color,toPocket?[dash*1.3,dash*.72]:[],true);
            if(toPocket&&g.short)ring(out,5,gold);
          } else route(lines[1],color,[],true);
          route(lines[0],ivory,[],true);
        }
      }
      c.restore();
    }
    drawCue(c,cue,angle,power,{tip,dragging,stroke}) {
      c.save();c.translate(cue.x,cue.y);
      if(dragging) {
        const r=22,w=Math.max(2.4,2.6/this.scale);
        circle(c,0,0,r);c.strokeStyle='#36534088';c.lineWidth=w*1.6;c.stroke();
        c.beginPath();c.arc(0,0,r,-Math.PI/2,TAU*power-Math.PI/2);
        c.lineWidth=w;c.lineCap='round';c.strokeStyle='#ffda78';c.stroke();
      }
      c.rotate(angle);c.translate(0,(tip?.side||0)*E.MAX_TIP_OFFSET*E.R);
      let back=18+power*(dragging||stroke?.pulled?88:14);
      if(stroke) {
        const u=stroke.progress;
        back=12+(back-12)*(1-u*u)+Math.sin(u*Math.PI)*(stroke.pulled?0:power*28);
      }
      c.translate(-back,0);c.lineJoin='round';
      const shaft=new Path2D('M0-2.5-219-6q-4 0-4 3v6q0 3 4 3L0 2.5Z');
      c.save();c.translate(1.5,3.5);c.fillStyle='#293c3459';c.fill(shaft);c.restore();
      const wood=c.createLinearGradient(0,-5,0,5);
      wood.addColorStop(0,'#c39056');wood.addColorStop(.36,'#ffe2a9');wood.addColorStop(1,'#c78644');
      c.fillStyle=wood;c.strokeStyle='#654731';c.lineWidth=1.45;c.fill(shaft);c.stroke(shaft);
      c.save();c.clip(shaft);
      c.fillStyle='#754935';c.fillRect(-223,-6,73,12);
      c.strokeStyle='#cf9b62';c.lineWidth=.85;
      for(let x=-216;x<-160;x+=4.5){c.beginPath();c.moveTo(x,-5);c.lineTo(x+4.5,5);c.stroke();}
      c.fillStyle='#284c42';c.fillRect(-223,-6,8,12);c.fillRect(-160,-6,10,12);
      c.fillStyle='#e8c274';for(const x of [-217,-160,-153,-149]) c.fillRect(x,-6,2,12);
      c.fillStyle='#7d432f';c.beginPath();c.moveTo(-148,-4.8);c.lineTo(-96,0);c.lineTo(-148,4.8);c.fill();
      c.fillStyle='#fff4d4';c.fillRect(-12,-3,9,6);c.fillStyle='#3d7078';c.fillRect(-3,-3,4,6);
      c.restore();c.restore();
    }
    drawEffect(c,e) {
      const t=e.age/e.duration;
      c.save();c.lineCap='round';
      if(e.type==='pocket') {
        const p=E.POCKETS[e.pocket],u=Math.min(1,e.age/.22);
        if(u<1) this.drawBall(c,{...e,x:e.x+(p.x-e.x)*u,y:e.y+(p.y-e.y)*u},1-u*u,1-.75*u);
        if(e.duration>.2) {
          c.translate(p.x,p.y);c.globalAlpha=1-t;
          circle(c,0,0,21+12*t);c.strokeStyle=e.n?'#ffda79':'#ff9c7a';c.lineWidth=3;c.stroke();
          for(let i=0;i<9;i++) {
            c.rotate(TAU/9);const r=26+(i%2?24:14)*t;
            c.beginPath();c.moveTo(r,0);c.lineTo(r+(1-t)*9,0);c.lineWidth=2.5;c.stroke();
          }
          if(e.n) {
            c.save();if(this.rotated)c.rotate(-Math.PI/2);
            c.globalAlpha=Math.min(1,4*t,3*(1-t));c.scale(1/this.scale,1/this.scale);
            c.font='bold 15px Georgia';c.fillStyle='#ffdd8e';c.textAlign='center';c.textBaseline='middle';
            c.fillText('+1',0,0);c.restore();
          }
        }
      } else {
        c.translate(e.x,e.y);c.rotate(Math.atan2(e.ny,e.nx));
        c.globalAlpha=1-t;c.strokeStyle='#ffefb5';c.lineWidth=1.9;
        for(const side of [-1,1])for(let i=-1;i<=1;i++){
          const length=8+e.strength*9;
          c.save();c.rotate(i*.43);c.beginPath();c.moveTo(0,side*length*t);
          c.lineTo(0,side*(length*t+8*(1-t)));c.stroke();c.restore();
        }
      }
      c.restore();
    }
    drawLens(c,s,{lens,focus,placement}) {
      const dx=(lens.x-E.W/2)*this.scale,dy=(lens.y-E.H/2)*this.scale;
      const x=this.w/2+(this.rotated?-dy:dx),y=this.h/2+(this.rotated?dx:dy);
      const radius=Math.min(53,this.h*.21,this.w*.19);
      const cx=E.clamp(x,radius+5,this.w-radius-5);
      const cy=y<this.h/2?y+radius+37:y-radius-37;
      c.save();c.translate(cx,E.clamp(cy,radius+4,this.h-radius-4));
      circle(c,0,0,radius);c.fillStyle='#fcf2da';c.fill();
      c.lineWidth=5;c.strokeStyle='#604d35';c.stroke();
      c.lineWidth=3;c.strokeStyle='#f5d698';c.stroke();c.clip();
      const zoom=Math.max(1.38,this.scale*2);
      c.scale(zoom,zoom);if(this.rotated)c.rotate(Math.PI/2);
      c.translate(-lens.x,-lens.y);
      c.drawImage(this.table,0,0,E.W,E.H);
      for(const b of s.balls) {
        if(b.active&&Math.hypot(b.x-lens.x,b.y-lens.y)<radius/zoom+18) this.drawBall(c,b,1,1,true);
      }
      if(placement) this.drawBall(c,{...s.balls[0],...placement},.8);
      const aim=focus||lens;
      circle(c,aim.x,aim.y,15);c.lineWidth=1.7;
      c.strokeStyle=placement&&!E.canPlace(s,lens.x,lens.y)?'#ff7957':'#ffdf86';c.stroke();
      c.restore();
    }
    draw(s,angle,power,options={}) {
      const c=this.ctx;
      c.setTransform(this.dpr,0,0,this.dpr,0,0);c.clearRect(0,0,this.w,this.h);
      c.save();c.translate(this.w/2,this.h/2);c.scale(this.scale,this.scale);
      if(this.rotated)c.rotate(Math.PI/2);
      c.translate(-E.W/2,-E.H/2);c.drawImage(this.table,0,0,E.W,E.H);
      const cue=s.balls[0];
      if(!options.paused) {
        if(s.phase==='aim'&&options.guide) this.sight(c,s,options.guide,options.selection);
        if(s.phase==='aim'||options.stroke) this.drawCue(c,cue,angle,power,options);
      }
      for(const b of s.balls) if(b.active) this.drawBall(c,b,1,1,s.phase!=='moving'||!!options.stroke);
      for(const effect of options.effects||[]) this.drawEffect(c,effect);
      if(s.phase==='placing') {
        const p=options.placement||cue,valid=E.canPlace(s,p.x,p.y);
        this.drawBall(c,{...cue,x:p.x,y:p.y},.76);
        circle(c,p.x,p.y,21);c.setLineDash([5,4]);c.strokeStyle=valid?'#ffeba6':'#ff9171';c.lineWidth=3;c.stroke();
      }
      c.restore();
      if(options.lens) this.drawLens(c,s,options);
    }
  }
  window.BilliardsScene={Scene,COLORS};
})();
