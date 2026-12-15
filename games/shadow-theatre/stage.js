// Compare the two unions of opaque pixels. Layer order and puppet identity play no part.
function compareShadowMasks(target, targetArea, actual) {
  let cast=0, hit=0;
  for(let i=3;i<actual.length;i+=4) {
    if(actual[i]<128) continue;
    cast++;
    if(target[i]>=128) hit++;
  }
  const coverage=hit/targetArea;
  const spill=cast ? (cast-hit)/cast : 0;
  return {coverage,spill,matched:coverage>=.86 && spill<=.14};
}

const ShadowStage = (()=>{
  'use strict';
  if(typeof ShadowPatterns==="undefined")return;
  const { parts, scenes, width: W, height: H } = ShadowPatterns;

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const rad = degrees => degrees * Math.PI / 180;
  const makeCanvas = (width, height) => Object.assign(document.createElement('canvas'), { width, height });
  const scratch = makeCanvas(320, 320).getContext('2d', {willReadFrequently:true});
  const boundsCache = new Map();
  const sampleScale = .75;
  const mask = makeCanvas(Math.ceil(W*sampleScale), Math.ceil(H*sampleScale)).getContext('2d', {willReadFrequently:true});
  function pose(kind, values) {
    const [x,y,distance,angle,flip=0] = values;
    return {kind,x,y,distance,angle,flip};
  }
  function atJoint(ctx, actor) {
    const joint = parts[actor.kind].joint;
    ctx.translate(joint[0],joint[1]);
    ctx.rotate(rad(actor.angle));
  }
  const cutHatch = new Path2D();
  for (let row = -88; row <= 88; row += 5) {
    for (let col = -85; col <= 85; col += 9) {
      const offset = Math.sin(row * 2.1 + col * .7) * 2;
      cutHatch.moveTo(col + offset, row);
      cutHatch.quadraticCurveTo(col + 3, row - 2, col + 6 + offset, row - 3);
    }
  }

  // Painted ornament is clipped inside the leather. Picking and scoring use bare silhouettes.
  function rosette(ctx,x,y,r) {
    ctx.save();
    ctx.translate(x,y);
    ctx.fillStyle='#f8cc76';
    for(let i=0;i<6;i++){
      ctx.rotate(Math.PI/3);
      ctx.beginPath();
      ctx.ellipse(r*.64,0,r*.32,r*.14,0,0,Math.PI*2);
      ctx.fill();
    }
    ctx.beginPath();ctx.arc(0,0,r*.22,0,Math.PI*2);
    ctx.fillStyle='#fff0af';ctx.fill();
    ctx.restore();
  }
  const ornaments=new Map([
    [parts.swallow.fixed[1], [[8,-3,7],[-5,3,4],[21,-7,4],[-23,13,2.8]]],
    [parts.wing.fixed[0], [[3,-24,6],[-8,-38,4],[-17,-44,2.5]]],
    [parts.flight.moving[0], [[11,-24,6],[-2,-36,3.5]]],
    [parts.fox.fixed[0], [[-12,9,8],[-23,15,4],[24,-22,5]]],
    [parts.scholar.fixed[0], [[2,28,6],[7,4,3.5]]],
    [parts.lady.fixed[0], [[0,3,5],[18,29,6]]],
    [parts.parasol.moving[0], [[-27,-54,4],[32,-54,4]]],
    [parts.leaf.fixed[0], [[-33,2,5],[18,-10,5]]],
    [parts.butterfly.fixed[0], [[-20,26,4],[-31,-5,3]]],
    [parts.butterfly.fixed[1], [[20,26,4],[31,-5,3]]]
  ]);
  const faces = new Map([
    [parts.swallow.fixed[1],[41,-20,1]], [parts.hare.fixed[0],[30,-31,1]],
    [parts.fox.fixed[0],[40,-26,1]], [parts.crane.fixed[0],[42,-76,1]],
    [parts.scholar.fixed[0],[8,-45,1]], [parts.lady.fixed[0],[-8,-43,-1]],
    [parts.frog.fixed[0],[21,-24,1]]
  ]);
  const etched=new Map([
    [parts.swallow.fixed[1],[
      ['#ffe3a4','M-12 16Q25 13 29-7Q36-4 50-11L32 12L1 23Z'],
      ['#633822','M24-21Q37-28 50-24L49-17Q37-9 24-21Z'],
      ['#e1a84f','M49-18L62-12L50-9L46-13Z']]],
    [parts.fox.fixed[0],[['#ffe1a5','M17-33Q40-13 66-18Q39-7 23 11Q31-8 17-33Z'],['#482f26','M58-23L70-22L65-14L58-14Z']]],
    [parts.tail.moving[0],[['#ffdb94','M-70-14L-62-27L-54-20L-51-32L-44-26L-38-43L-50-82L-76-73Z']]],
    [parts.crane.fixed[0],[['#e05631','M20-74Q37-83 49-77L46-88L21-85Z'],['#dfad5c','M46-77L47-70L78-70L77-75Z']]],
    [parts.lantern.fixed[0],[['#61312c','M-16 25H16V35H-16ZM-20-33H20V-28H-20Z'],['#fcda7f','M-30-16Q0-27 30-16L30-14Q0-24-30-14ZM-31 14Q0 24 31 14L31 11Q0 22-31 11Z']]],
    [parts.mail.fixed[0],[['#ffe5a6','M-38-20H36L0 4Z'],['#a33926', 'M-7 3a7 7 0 1 0 14 0a7 7 0 1 0-14 0Z']]],
    [parts.scholar.fixed[0],[['#f2be82','M-5-51L17-54L21-25L-7-24L-2-32L-7-37Z'],['#493936','M-18-68H15V-53H-7L-8-30H-17Z'],['#935543','M-26-2L20 2L20 8L-26 3Z']]],
    [parts.lady.fixed[0],[['#ffce8b','M-13-48Q-5-46 1-52Q9-46 6-32L2-24L-22-30Z'],['#543333','M-14-50Q-5-48 1-55Q9-51 8-31L28-24L33-63H-17Z'],['#e0a247','M-15 0L26-5V1L-15 6Z']]]
  ]);
  for (const layers of etched.values()) for(const item of layers) item[1]=new Path2D(item[1]);
  // Inlaid areas and engraved details never alter the matching mask.
  function detail(ctx,cut){
    ctx.setLineDash([]);
    for(const [color,path] of etched.get(cut)||[]) {ctx.fillStyle=color;ctx.fill(path);}
    if(faces.has(cut)){
      const [x,y,s]=faces.get(cut);
      ctx.save();ctx.translate(x,y);ctx.scale(s,1);
      ctx.lineWidth=.95;ctx.strokeStyle='#522c27';
      ctx.stroke(new Path2D('M-6-3Q-4-5 1-3M-4-1Q-2 2 2 1'));
      ctx.fillStyle='#d56b49ac';ctx.beginPath();ctx.ellipse(-4,4,3,1.6,-.23,0,7);ctx.fill();
      ctx.restore();
    }
    if(cut===parts.lady.fixed[0])rosette(ctx,11,-51,7);
    if(cut===parts.lantern.fixed[0])rosette(ctx,0,0,10);
    if(cut===parts.fan.moving[0])for(let j=-2;j<=2;j++)rosette(ctx,14*j,-53+j*j*2,5);
    if(cut===parts.wing.fixed[0]||cut===parts.flight.moving[0]){
      ctx.strokeStyle='#ffe9a7c4';ctx.lineWidth=1;
      ctx.stroke(new Path2D('M-26-24Q-9-24-14-37Q1-33-2-45M-16-15Q0-16-4-28Q9-26 7-36M-9-8Q5-9 3-17Q12-17 13-25'));
    }
  }

  function drawCut(ctx, cut, painted) {
    ctx.fillStyle = painted ? cut.color : '#333c32';
    ctx.fill(cut.shape, 'evenodd');
    if (!painted) return;
    ctx.save();
    ctx.clip(cut.shape,'evenodd');
    const wash = ctx.createLinearGradient(-70, -55, 61, 67);
    wash.addColorStop(0, '#fae2ae54');
    wash.addColorStop(.42, '#e6c69b10');
    wash.addColorStop(.75, '#794b2b19');
    wash.addColorStop(1, '#482e2945');
    ctx.fillStyle = wash;
    ctx.fill(cut.shape, 'evenodd');
    ctx.strokeStyle = '#53193236'; ctx.lineWidth = .48; ctx.stroke(cutHatch);
    ctx.lineCap='round'; ctx.lineJoin='round';
    ctx.lineWidth=1.5; ctx.strokeStyle='#433d35'; ctx.stroke(cut.shape);
    ctx.lineWidth=3.6; ctx.strokeStyle='#51231b6b'; ctx.stroke(cut.shape);
    ctx.strokeStyle='#fbe0a0'; ctx.lineWidth=1.05; ctx.stroke(cut.etch);
    ctx.lineWidth=.75;ctx.strokeStyle='#f4bd67';ctx.setLineDash([1,2]);
    ctx.stroke(cut.shape);
    for(const flower of ornaments.get(cut)||[]) rosette(ctx,...flower);
    detail(ctx,cut);
    ctx.restore();
    const eye=faces.get(cut);
    if(eye){
      const [x,y,side]=eye,small=cut===parts.lady.fixed[0]||cut===parts.scholar.fixed[0];
      const r=small?1.5:cut===parts.crane.fixed[0]?1.95:2.5;
      ctx.save();ctx.translate(x,y);
      ctx.fillStyle='#38261f';ctx.strokeStyle='#e7b868';ctx.lineWidth=.7;
      ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle='#fff5c5';ctx.beginPath();ctx.arc(side*r*.32,-r*.36,r*.3,0,Math.PI*2);ctx.fill();
      ctx.restore();
    }
  }
  function drawLocal(ctx, actor, painted) {
    const puppet=parts[actor.kind];
    for(const cut of puppet.fixed) drawCut(ctx,cut,painted);
    if(!puppet.moving) return;
    ctx.save();
    atJoint(ctx,actor);
    for(const cut of puppet.moving) drawCut(ctx,cut,painted);
    if(painted) {
      ctx.fillStyle='#d3b47a';ctx.strokeStyle='#65513d';ctx.lineWidth=1;
      ctx.beginPath();ctx.arc(0,0,3.6,0,2*Math.PI);ctx.fill();ctx.stroke();
      ctx.fillStyle='#6f5941';ctx.fillRect(-1.25,-.5,2.5,1);ctx.strokeStyle="#fff2bd";ctx.beginPath();ctx.arc(0,0,2.4,-3,-1);ctx.stroke();
    }
    ctx.restore();
  }
  function drawActor(ctx, actor, painted) {
    ctx.save(); ctx.translate(actor.x,actor.y);
    const scale=100/actor.distance;ctx.scale(actor.flip?-scale:scale,scale);
    drawLocal(ctx,actor,painted);ctx.restore();
  }
  function bounds(actor) {
    const key=actor.kind+'/'+actor.angle;
    if(boundsCache.has(key)) return boundsCache.get(key);
    scratch.clearRect(0,0,320,320);scratch.save();scratch.translate(160,160);
    drawLocal(scratch,actor,false);scratch.restore();
    const data=scratch.getImageData(0,0,320,320).data;
    let left=319,right=0,top=319,bottom=0;
    for(let y=0;y<320;y++) for(let x=0;x<320;x++) {
      if(data[(y*320+x)*4+3]<40) continue;
      left=Math.min(left,x);right=Math.max(right,x+1);top=Math.min(top,y);bottom=Math.max(bottom,y+1);
    }
    const box={l:left-160,r:right-160,t:top-160,b:bottom-160};
    boundsCache.set(key,box);return box;
  }
  function worldBox(actor) {
    const b=bounds(actor), s=100/actor.distance;
    return {l:actor.x+(actor.flip?-b.r:b.l)*s,r:actor.x+(actor.flip?-b.l:b.r)*s,t:actor.y+b.t*s,b:actor.y+b.b*s};
  }
  function confine(actor) {
    const b=bounds(actor),s=100/actor.distance;
    actor.x=clamp(actor.x,3-(actor.flip?-b.r:b.l)*s,W-3-(actor.flip?-b.l:b.r)*s);
    actor.y=clamp(actor.y,3-b.t*s,H-3-b.b*s);
  }
  function pixels(list) {
    mask.setTransform(1,0,0,1,0,0);
    mask.clearRect(0,0,mask.canvas.width,mask.canvas.height);
    mask.setTransform(sampleScale,0,0,sampleScale,0,0);
    list.forEach(actor=>drawActor(mask,actor,false));
    return mask.getImageData(0,0,mask.canvas.width,mask.canvas.height).data;
  }
  let targetPixels,targetCount,targetBox,stencil;
  function matches(list,goals){
    const data=pixels(goals);
    let count=0;
    for(let i=3;i<data.length;i+=4)if(data[i]>=128)count++;
    return compareShadowMasks(data,count,pixels(list)).matched;
  }
  function buildTarget(goals) {
    targetPixels=pixels(goals);targetCount=0;
    for(let i=3;i<targetPixels.length;i+=4) if(targetPixels[i]>=128) targetCount++;
    const boxes=goals.map(worldBox);
    targetBox={l:Math.min(...boxes.map(b=>b.l)),r:Math.max(...boxes.map(b=>b.r)),t:Math.min(...boxes.map(b=>b.t)),b:Math.max(...boxes.map(b=>b.b))};
    const tex=makeCanvas(W*2,H*2), t=tex.getContext('2d');
    t.scale(2,2);goals.forEach(a=>drawActor(t,a,false));
    t.globalCompositeOperation='source-in';t.fillStyle='#cabb90';t.fillRect(0,0,W,H);
    t.globalCompositeOperation='source-atop';
    t.beginPath();for(let x=-H;x<W;x+=5){t.moveTo(x,0);t.lineTo(x+H,H);}
    t.strokeStyle='#8a866a';t.lineWidth=.95;t.stroke();
    const outlined=makeCanvas(W*2,H*2),o=outlined.getContext('2d');
    o.scale(2,2);
    for(const [x,y] of [[-1,0],[1,0],[0,-1],[0,1]]) o.drawImage(tex,x,y,W,H);
    o.globalCompositeOperation='source-in';o.fillStyle='#67634f';o.fillRect(0,0,W,H);
    o.globalCompositeOperation='source-over';o.drawImage(tex,0,0,W,H);
    stencil=outlined;
  }
  function fitCanvas(canvas) {
    const box=canvas.getBoundingClientRect();
    const dpr=Math.min(2.5,window.devicePixelRatio||1);
    const w=Math.max(1,Math.round(box.width*dpr)),h=Math.max(1,Math.round(box.height*dpr));
    if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h;}
    return {w:box.width,h:box.height,dpr};
  }
  function preview(canvas, list, box, pad) {
    const {w,h,dpr}=fitCanvas(canvas);if(!w||!h)return;
    const k=Math.min((w-pad*2)/(box.r-box.l),(h-pad*2)/(box.b-box.t));
    if(k<=0)return;
    const ctx=canvas.getContext('2d');
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
    ctx.translate((w-k*(box.r+box.l))/2,(h-k*(box.b+box.t))/2);
    ctx.scale(k,k);list.forEach(a=>drawActor(ctx,a,true));
  }
  const gripOffset={flight:[-43,-42],tail:[-45,-34],scholar:[34,-9],parasol:[2,-60],maiden:[-34,-9],dancer:[-43,-42],vixen:[-45,-34],hare:[-17,-43],fan:[1,-49]};
  function grip(actor) {
    const joint=parts[actor.kind].joint;
    if(!joint)return null;
    const s=100/actor.distance,c=Math.cos(rad(actor.angle)),n=Math.sin(rad(actor.angle));
    const [dx,dy]=gripOffset[actor.kind],sx=actor.flip?-s:s,px=actor.x+joint[0]*sx,py=actor.y+joint[1]*s;
    return {px,py,x:px+sx*(dx*c-dy*n),y:py+s*(dx*n+dy*c)};
  }
  function drawHandle(ctx,actor,k) {
    const g=grip(actor);
    if(!g)return;
    ctx.save();ctx.lineWidth=1.2/k;ctx.strokeStyle='#f1dba0';ctx.setLineDash([3/k,4/k]);
    ctx.beginPath();ctx.moveTo(g.px,g.py);ctx.lineTo(g.x,g.y);ctx.stroke();
    ctx.setLineDash([]);ctx.translate(g.x,g.y);ctx.scale(1/k,1/k);
    ctx.lineWidth=1.25;ctx.fillStyle='#fffbdd';ctx.strokeStyle='#6c6652';
    ctx.beginPath();ctx.arc(0,0,11,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.arc(0,0,4,-1.7,2.4);ctx.moveTo(-4,1);ctx.lineTo(-3,3.6);ctx.lineTo(-.7,2.2);ctx.stroke();
    ctx.restore();
  }
  function hit(actor,p) {
    const scale=actor.distance/100;
    const x=(p.x-actor.x)*scale*(actor.flip?-1:1),y=(p.y-actor.y)*scale,part=parts[actor.kind];
    const on=(cuts,x,y)=>cuts.some(c=>scratch.isPointInPath(c.shape,x,y,'evenodd'));
    if(on(part.fixed,x,y))return true;
    if(!part.moving)return false;
    const dx=x-part.joint[0],dy=y-part.joint[1],ang=rad(-actor.angle);
    return on(part.moving,dx*Math.cos(ang)-dy*Math.sin(ang),dx*Math.sin(ang)+dy*Math.cos(ang));
  }

  function compare(list) { return compareShadowMasks(targetPixels,targetCount,pixels(list)); }
  return {W,H,parts,scenes,pose,clamp,rad,fitCanvas,hit,grip,drawHandle,worldBox,confine,preview,buildTarget,compare,matches,drawActor,
    get stencil(){return stencil;},get targetBox(){return targetBox;}};
})();
