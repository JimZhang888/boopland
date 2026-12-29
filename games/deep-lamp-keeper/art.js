/* All coordinates here are CSS pixels. The simulation owns the 1000 × 200 sky. */
function createLampArt(canvas, geometry) {
  'use strict';
  const E = LampEngine;
  const ctx = canvas.getContext('2d');
  const mine = document.createElement('canvas');
  const rock = mine.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let cached = null, drawn = null, playerX = 5, playerY = 0;
  function invalidate() {
    const state=drawn;
    cached=drawn=null;
    if(state) draw(state);
  }
  function load(src) {
    const image = new Image();
    image.onload = invalidate;
    image.src = src;
    return image;
  }
  const sprites = load('vigil.webp'), strata = load('strata.webp');
  // Tight source rectangles preserve each silhouette's own aspect ratio.
  const bounds = [
    [39,10,254,304], [334,34,294,271], [672,28,225,268], [965,28,267,277],
    [26,362,257,227], [343,345,245,268], [684,320,194,298], [972,321,245,296],
    [22,641,266,268], [314,653,310,226], [639,664,283,231], [955,675,277,205],
    [24,968,274,244], [328,945,285,287], [667,944,251,291], [943,961,297,269]
  ];
  function sprite(c, id, x, y, size, flip = false) {
    if (!sprites.naturalWidth) return;
    const rect = bounds[id], scale = size / Math.max(rect[2], rect[3]);
    const w = rect[2]*scale, h = rect[3]*scale;
    c.save();
    c.translate(x,y);
    if (flip) c.scale(-1,1);
    c.drawImage(sprites,...rect,-w/2,-h/2,w,h);
    c.restore();
  }
  function glow(c,x,y,r,light) {
    const g = c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,light);
    g.addColorStop(1,'#ffcd6d00');
    c.fillStyle = g;
    c.fillRect(x-r,y-r,r*2,r*2);
  }
  function stroke(c, points, color, width=1) {
    c.beginPath();
    for (const [x,y] of points) c.lineTo(x,y);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  function resize() {
    const {width:w,height:h} = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1,2);
    canvas.width = Math.round(w*dpr);
    canvas.height = Math.round(h*dpr);
    mine.width = canvas.width;
    mine.height = canvas.height;
    for (const c of [ctx,rock]) {
      c.setTransform(dpr,0,0,dpr,0,0);
      c.lineJoin = c.lineCap = 'round';
    }
    Object.assign(geometry,{w,h,dpr});
    invalidate();
  }
  function surface(a, time) {
    const {w,sky} = geometry, bx=w/2, by=sky*.87, raid=a.phase==='raid';
    ctx.save();
    ctx.beginPath();
    ctx.rect(0,0,w,sky);
    ctx.clip();
    ctx.fillStyle=raid?'#35485e':'#f8e7cb';
    ctx.fillRect(0,0,w,sky);
    const size=Math.min(sky*.64,w*.25,138), foot=sky*.95;
    const lampY=foot-size*.56;
    glow(ctx,bx,lampY,size*.83,raid?'#ffcf62ee':'#ffdf93c0');
    sprite(ctx,2,bx,foot-size*.5,size);
    if (!a.y) sprite(ctx,0,bx-size*.62,foot-size*.34,size*.69);

    // Keep the reticle and light ray collinear with the engine's hit test after scaling.
    const ray = angle => [Math.cos(angle)*w/1000,Math.sin(angle)*sky/200];
    if (!a.y && raid) {
      const [dx,dy]=ray(a.angle);
      ctx.setLineDash([2,7]);
      stroke(ctx,[[bx,by],[bx+dx*1200,by+dy*1200]],'#fff3bcba',1.7);
      ctx.setLineDash([]);
    }
    if (a.beam) {
      const [dx,dy]=ray(a.beam.angle);
      const path=[[bx,by],[bx+dx*1200,by+dy*1200]];
      stroke(ctx,path,'#ffc23780',a.upgrades.branch==='scatter'?22:10);
      stroke(ctx,path,'#fff8ca',3);
    }
    if (a.pulse>0) glow(ctx,bx,by,w*.75,'rgba(255,234,162,'+a.pulse*.8+')');
    const [dx,dy]=ray(a.angle), r=Math.max(3,size*.068);
    ctx.beginPath();
    ctx.arc(bx,by,r,0,2*Math.PI);
    ctx.fillStyle='#ffd265';
    ctx.fill();
    ctx.strokeStyle='#83562e';
    ctx.lineWidth=1.5;
    ctx.stroke();
    if(!a.y) {
      ctx.save();
      ctx.translate(bx,by);
      ctx.rotate(Math.atan2(dy,dx));
      stroke(ctx,[[r*1.4,-r*.65],[r*2.2,0],[r*1.4,r*.65]],'#60432c',3.6);
      stroke(ctx,[[r*1.4,-r*.65],[r*2.2,0],[r*1.4,r*.65]],'#fff4b7',1.9);
      ctx.restore();
    }
    for(const e of a.enemies) {
      const x=e.x*w/1000, y=e.y*sky/200;
      const span=Math.min(sky*.35,Math.max(26,Math.min(56,w*.061)));
      if(e.attackCD<.23) stroke(ctx,[[x,y],[bx,by]],'#ef9875',2);
      ctx.save();
      ctx.translate(x,y);
      if(!reduced.matches && e.type===0) ctx.scale(1,1+Math.sin(time*12+e.id)*.14);
      sprite(ctx,9+e.type,0,0,span,!!e.side);
      ctx.restore();
      if(e.hp<e.max) {
        ctx.fillStyle='#593e43';
        ctx.fillRect(x-span*.38,y-span*.5,span*.76,4);
        ctx.fillStyle='#ffe1ac';
        ctx.fillRect(x-span*.38+1,y-span*.5+1,(span*.76-2)*e.hp/e.max,2);
      }
    }
    ctx.restore();
  }

  function miniMap(a,depth) {
    const {w,h,sky,mx,rows,cam}=geometry;
    const unit=Math.min(8,Math.floor((h-sky-36)/depth),Math.floor((mx-20)/15));
    if(unit<4) return;
    const x0=w-mx/2-E.W*unit/2,y0=(sky+h-depth*unit)/2;
    rock.save();
    rock.translate(x0,y0);
    rock.fillStyle='#fff8e5ee';
    rock.strokeStyle='#896344';
    rock.lineWidth=1;
    rock.beginPath();
    rock.roundRect(-9,-10,E.W*unit+18,depth*unit+20,[6,4,7,3]);
    rock.fill();
    rock.stroke();
    for(let row=0;row<depth;row++) for(let x=0;x<E.W;x++) {
      const tile=a.map[(row+1)*E.W+x];
      rock.fillStyle=a.track[(row+1)*E.W+x]?'#69ced6':['#4f453e','#d1c4a4','#be7643','#547e8a','#e0a123'][tile];
      rock.fillRect(x*unit,row*unit,unit-.8,unit-.8);
    }
    // Mark the visible levels like a window cut through a folded field map.
    rock.fillStyle='#fffbda36';
    rock.fillRect(0,(cam-1)*unit,E.W*unit,rows*unit);
    rock.strokeStyle='#694129';
    rock.strokeRect(-2,(cam-1)*unit-2,E.W*unit+3,rows*unit+3);
    rock.fillStyle='#ad321f';
    rock.strokeStyle='#fffad7';
    rock.lineWidth=1.4;
    rock.beginPath();
    rock.arc((a.x+.5)*unit,(Math.max(1,a.y)-.5)*unit,unit*.68,0,Math.PI*2);
    rock.fill();
    rock.stroke();
    rock.restore();
  }
  function paintMine(a,depth) {
    const {w,h,sky,mx,rows,cam,cell}=geometry;
    const mh=h-sky;
    rock.fillStyle='#87735b';
    rock.fillRect(0,sky,w,mh);
    rock.fillStyle='#594838';
    rock.fillRect(mx-3,sky,cell*E.W+6,mh);
    for(let row=0;row<rows;row++) {
      const y=cam+row, py=sky+row*cell;
      const layer=Math.floor((y-1)*3/depth);
      for(let x=0;x<E.W;x++) {
        const tile=a.map[y*E.W+x], px=mx+x*cell;
        if(!tile) {
          if(a.track[y*E.W+x]){
            const center=[px+cell/2,py+cell/2];
            for(const [dx,dy] of Object.values(E.dirs)){
              const next=(y+dy)*E.W+x+dx;
              if(E.inside(a,x+dx,y+dy)&&(a.track[next]||next===E.BASE)){
                const edge=[center[0]+dx*cell/2,center[1]+dy*cell/2];
                stroke(rock,[center,edge],'#80d1d0',cell*.22);
                stroke(rock,[center,edge],'#326d70',cell*.09);
              }
            }
          }
          // Excavated tunnels retain their dark cut edges and a few loose chips.
          const edge=a.map[(y-1)*E.W+x];
          if(y>1 && edge) stroke(rock,[[px,py+2],[px+cell*.48,py+cell*.1],[px+cell,py+2]],'#35271e94',cell*.11);
          if(y===depth || a.map[(y+1)*E.W+x]){
            stroke(rock,[[px,py+cell*.92],[px+cell*.42,py+cell*.96],[px+cell,py+cell*.91]],'#c29b69',cell*.04);
            for(let i=0;i<3;i++){
              const dx=px+(.13+.24*i)*cell,dy=py+cell*.88;
              stroke(rock,[[dx,dy],[dx+cell*.05,dy-((i+y)%3+1)*.025*cell],[dx+cell*.12,dy]],'#a7825b',cell*.045);
            }
          }
          continue;
        }
        const n=(x*19+y*13+x*y*7)%23;
        rock.save();
        rock.translate(px,py);
        rock.scale(cell,cell);
        // Soft chipped corners and shallow ledges leave the grid readable at phone size.
        rock.beginPath();
        rock.moveTo(.02,.07+n*.004);
        rock.lineTo(.1,.015);
        rock.lineTo(.94-n*.004,.015);
        rock.lineTo(.993,.1);
        rock.lineTo(.993,.9);
        rock.lineTo(.88+n*.003,.99);
        rock.lineTo(.08,.99);
        rock.lineTo(.01,.91-n*.003);
        rock.closePath();
        rock.clip();
        if(strata.naturalWidth) {
          rock.drawImage(strata,x*132+12,layer*341+4+(y%3)*108,132,108,0,0,1,1);
        } else {
          rock.fillStyle=['#e2bc84','#b2baa0','#98a5b0'][layer];
          rock.fillRect(0,0,1,1);
        }
        stroke(rock,[[.04,.22],[.13,.065],[.84,.055]],'#fff4cf7a',.048);
        stroke(rock,[[0,.93],[.36,.91+n*.002],[.89,.92],[1,.76]],'#64473136',.115);
        if(tile===4) {
          glow(rock,.5,.5,.75,'#fffadd');
          sprite(rock,6+a.scene,.5,.49,.86);
        } else if(tile>1) {
          rock.fillStyle='#62433166';
          rock.beginPath();
          rock.ellipse(.49,.7,.31,.12,0,0,Math.PI*2);
          rock.fill();
          rock.translate(.5,.49);
          rock.rotate((n-11)*.021);
          sprite(rock,tile+2,0,0,tile===2?.63:.74);
        }
        rock.restore();
      }
    }
    if(cam===1) {
      // A rope ladder marks the one shaft that opens onto the surface.
      rock.save();
      rock.translate(w/2,sky);
      rock.scale(cell,cell);
      for(const x of [-.22,.22]) stroke(rock,[[x,0],[x,.87]],'#b98955',.045);
      for(let i=0;i<4;i++) {
        const y=.1+i*.23;
        stroke(rock,[[-.26,y],[.26,y+.01]],'#e6ba7d',.065);
      }
      rock.restore();
    }
    miniMap(a,depth);
  }

  function dig(a,time) {
    const {sky,cell,cam,mx}=geometry;
    const x=a.dig.idx%E.W, y=Math.floor(a.dig.idx/E.W);
    const p=Math.min(1,a.dig.progress/(.65*E.hardness(a,x,y)));
    ctx.save();
    ctx.translate(mx+x*cell,sky+(y-cam)*cell);
    ctx.scale(cell,cell);
    ctx.strokeStyle='#ffea91';
    ctx.lineWidth=.065;
    ctx.strokeRect(.04,.04,.92,.92);
    stroke(ctx,[[.21,.02],[.5,.38],[.45,.52],[.75,.55+p*.45]],'#663e29',.045);
    if(p>.4) stroke(ctx,[[.5,.38],[.66,.34],[.94,.11]],'#663e29',.035);
    stroke(ctx,[[.13,.84],[.87,.84]],'#573f31',.13);
    stroke(ctx,[[.13,.84],[.13+p*.74,.84]],'#fff2a2',.077);
    if(!reduced.matches) {
      ctx.fillStyle='#fff3ca';
      for(let i=0;i<3;i++) {
        const k=(time*3+i/3)%1;
        ctx.fillRect(.45+(i-1)*k*.43,.4-Math.sin(k*Math.PI)*.27+k*.2,.06,.07);
      }
    }
    ctx.restore();
  }
  function draw(a) {
    const {w,h,dpr}=geometry;
    if(!w||!h) return;
    const depth=E.SCENES[a.scene].depth;
    const targetSky=Math.min(h*.41,Math.max(58,w/6.45,Math.min(252,h*.33)));
    const maxCell=Math.min((w-12)/E.W,Math.max(52,w*.052));
    const rows=Math.min(depth,Math.max(h<230?3:5,Math.ceil((h-targetSky)/maxCell)));
    const cell=Math.min(maxCell,(h-targetSky)/rows);
    const sky=Math.round((h-cell*rows)*dpr)/dpr;
    const mx=(w-cell*E.W)/2;
    const cam=Math.max(1,Math.min(depth-rows+1,Math.floor(a.y-rows*.42)));
    Object.assign(geometry,{sky,cell,mx,my:sky,rows,cam});
    if(drawn!==a || reduced.matches) { playerX=a.x; playerY=a.y; }
    playerX+=(a.x-playerX)*.5;
    playerY+=(a.y-playerY)*.5;
    // The map can only change when the player moves into a freshly mined cell.
    const index=a.y*E.W+a.x;
    const changed=drawn!==a || cached!==index || lastTrack!==a.track;
    lastTrack=a.track;
    const time=a.elapsed;
    if(changed || a.phase==='raid' || a.beam || a.pulse || lastBeam || lastPhase!==a.phase || lastAngle!==a.angle) surface(a,time);
    lastBeam=!!(a.beam||a.pulse);
    lastPhase=a.phase; lastAngle=a.angle;
    if(!changed && !a.y) return;
    if(changed) {
      paintMine(a,depth);
      drawn=a;
      cached=index;
    }
    const top=Math.round(sky*dpr), height=mine.height-top;
    ctx.save();
    ctx.resetTransform();
    ctx.drawImage(mine,0,top,mine.width,height,0,top,mine.width,height);
    ctx.restore();
    if(!a.y) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0,sky,w,h-sky);
    ctx.clip();
    if(a.returning && a.route.length) {
      ctx.setLineDash([1,cell*.23]);
      const trail=[a.y*E.W+a.x,...a.route].map(n=>[mx+(n%E.W+.5)*cell,sky+(Math.floor(n/E.W)-cam+.5)*cell]);
      stroke(ctx,trail,'#ffdf88',cell*.08);
      ctx.setLineDash([]);
      ctx.beginPath();ctx.arc(...trail.at(-1),cell*.29,0,Math.PI*2);
      ctx.strokeStyle='#ffdf88';ctx.lineWidth=cell*.07;ctx.stroke();
    }
    if(a.dig) dig(a,time);
    const px=mx+(playerX+.5)*cell, py=sky+(playerY-cam+.5)*cell;
    glow(ctx,px,py,cell*1.43,'#ffe2a3bd');
    const facing=E.dirs[a.face];
    glow(ctx,px+facing[0]*cell*.7,py+facing[1]*cell*.7,cell*.76,'#fff0a4a3');
    const motion=a.dig&&!reduced.matches?Math.sin(time*19)*.048:0;
    sprite(ctx,a.dig?1:0,px+facing[0]*motion*cell,py+facing[1]*motion*cell,cell*.99,facing[0]<0);
    if(a.carrying) sprite(ctx,6+a.scene,px-cell*.32,py+cell*.2,cell*.44);
    ctx.restore();
  }
  let lastPhase, lastBeam, lastAngle, lastTrack;
  new ResizeObserver(resize).observe(canvas);
  resize();
  return draw;
}
