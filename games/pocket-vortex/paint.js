const StreetArt = typeof City === "undefined" ? null : (() => {
  const {clamp} = City, TAU=Math.PI*2, tilt=.82;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const sheet=new Image();
  sheet.src='street.webp';
  const canvas=document.querySelector('#street'),ctx=canvas.getContext('2d');
  let w,h,dpr,scale,cx,cy,clock=0,pulse=0,drop=[],puffs=[],tag=null;
  let eye={x:0,y:0,r:0};
  function size() {
    w=canvas.clientWidth;h=canvas.clientHeight;
    dpr=Math.min(2,window.devicePixelRatio||1);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    return {w,h};
  }
  function reset(g) {
    pulse=clock=0;tag=null;drop=[];puffs=[];
    cx=g.x;cy=g.y;eye.r=g.r;
    size();
    camera(g,0);
  }
  function camera(g,dt) {
    const ease=1-Math.exp(-dt*(reduced.matches?14:5));
    eye.r+=(g.r-eye.r)*ease;
    scale=clamp(Math.min(w/373,h/310),.82,2.65)*Math.pow(18/eye.r,.64);
    // Ease the centre toward the interior near the city edge. Never pin the hole
    // under a HUD control, even on a very wide or tall display.
    function tether(p,lo,hi,r) {
      const border=Math.min((hi-lo)/2,r*.56);
      return p+clamp((clamp(p,lo+border,hi-border)-p)*.7,-r*.4,r*.4);
    }
    const k=dt?1-Math.exp(-dt*15):1;
    cx+=(tether(g.x,g.left,g.right,w/2/scale)-cx)*k;
    cy+=(tether(g.y,g.top,g.bottom,h/2/scale/tilt)-cy)*k;
    eye.x=w/2+(g.x-cx)*scale;
    eye.y=h/2+(g.y-cy)*scale*tilt;
  }
  // Scale from the nearest larger atlas, avoiding shimmer on distant shopfronts.
  const atlases=[sheet];
  const ready=sheet.decode().then(()=>{
    for(const width of [512,256,128,64]){
      const tile=document.createElement('canvas');
      tile.width=tile.height=width;
      const c=tile.getContext('2d');c.imageSmoothingQuality='high';
      c.drawImage(atlases.at(-1),0,0,width,width);atlases.push(tile);
    }
  });
  function sprite(c,i,x,y,s) {
    const level=clamp(Math.floor(Math.log2(256/(s*dpr))),0,4);
    const src=atlases[level],cell=src.width/4;
    c.drawImage(src,i%4*cell,Math.floor(i/4)*cell,cell,cell,x-s/2,y-s/2,s,s);
  }
  function oval(x,y,rx,ry,fill,line,width=1) {
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(line){ctx.strokeStyle=line;ctx.lineWidth=width;ctx.stroke()}
  }
  function path(points,color,width=1) {
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();
    for(const [x,y] of points)ctx.lineTo(x,y);
    ctx.stroke();
  }
  function terrain(g) {
    ctx.fillStyle='#f7efdf';ctx.fillRect(0,0,w,h);
    ctx.save();
    ctx.translate(w/2-cx*scale,h/2-cy*scale*tilt);ctx.scale(scale,scale*tilt);
    const {left:l,right:r,top:t,bottom:b}=g;
    ctx.beginPath();ctx.roundRect(l-20,t-20,r-l+40,b-t+40,32);
    ctx.fillStyle=g.map.floor;ctx.fill();ctx.clip();
    // Street markings, crossings and curb stones.
    ctx.setLineDash([22,24]);
    for(const y of g.map.y)path([[l,y],[r,y]],'#fffcf0',4);
    for(const x of g.map.x)path([[x,t],[x,b]],'#fffcf0',4);
    ctx.setLineDash([]);
    for(const x of g.map.x)for(const y of g.map.y){
      if(Math.abs(x-cx)*scale>w/2+150*scale||Math.abs(y-cy)*tilt*scale>h/2+150*scale)continue;
      ctx.fillStyle=g.map.floor;ctx.fillRect(x-85,y-85,170,170);
      ctx.fillStyle='#fffdf0a0';
      for(let k=-3;k<=3;k++){
        ctx.fillRect(x-83,y+k*19-5,23,10);
        ctx.fillRect(x+60,y+k*19-5,23,10);
      }
    }
    for(const {x,y,w:bw,h:bh} of g.blocks){
      if((Math.abs(x-cx)-bw/2)*scale>w/2+15||(Math.abs(y-cy)-bh/2)*tilt*scale>h/2+15)continue;
      const a=x-bw/2,z=y-bh/2;
      ctx.beginPath();ctx.roundRect(a,z+4,bw,bh,27);ctx.fillStyle='#b3a4877a';ctx.fill();
      ctx.beginPath();ctx.roundRect(a,z,bw,bh,27);
      ctx.fillStyle='#f9efd9';ctx.fill();ctx.lineWidth=1.3;ctx.strokeStyle='#c5b99c';ctx.stroke();
      ctx.beginPath();ctx.roundRect(a+13,z+13,bw-26,bh-26,16);
      ctx.fillStyle='#fbf3e3';ctx.fill();ctx.lineWidth=1;ctx.strokeStyle='#e2d1b2';ctx.stroke();
      if(scale>.55) {
        for(let j=28;j<bw-24;j+=36)for(const yy of [z,z+bh-13])path([[a+j,yy],[a+j+1,yy+13]],'#d4c4a6');
        for(let j=28;j<bh-24;j+=36)for(const xx of [a,a+bw-13])path([[xx,z+j],[xx+13,z+j+.5]],'#d4c4a6');
      }
    }
    ctx.beginPath();ctx.roundRect(l,t,r-l,b-t,22);ctx.setLineDash([10,7]);ctx.strokeStyle='#b78562';ctx.lineWidth=3;ctx.stroke();
    ctx.restore();
  }
  function hole(g,r) {
    const time=reduced.matches?0:clock;
    ctx.save();ctx.translate(eye.x,eye.y);ctx.scale(1,tilt);
    const gold=g.boost>0;
    if(gold){
      ctx.setLineDash([6,7]);ctx.lineDashOffset=-time*20;
      oval(0,0,r*1.83,r*1.83,'#ffd26430','#d8982f',2);ctx.setLineDash([]);
    }
    if(g.level===0) {
      ctx.setLineDash([3,6]);ctx.lineDashOffset=-time*8;
      oval(0,0,r+16*scale,r+16*scale,null,'#628e7580',1.25);ctx.setLineDash([]);
    }
    if(pulse>0&&!reduced.matches){
      ctx.save();ctx.globalAlpha=pulse;
      oval(0,0,r*(2-pulse),r*(2-pulse),null,'#f7b449',2.5);ctx.restore();
    }
    oval(0,1,r+4,r+4,'#ffeec8','#685042',1);
    oval(0,0,r+2,r+2,gold?'#ffc254':'#88bcb0');
    const grad=ctx.createRadialGradient(0,r*.08,r*.2,0,0,r);
    grad.addColorStop(0,'#171927');grad.addColorStop(.7,'#2e2c41');grad.addColorStop(1,'#494860');
    oval(0,0,r,r,grad,'#342f38',1.6);
    for(let i=0;i<7;i++) {
      const a=i*2.4-time*(i%2?.7:1.1),s=(.38+i*.085)*r;
      ctx.beginPath();ctx.arc(0,0,s,a,a+1.7);
      ctx.strokeStyle=i%3?'#9592ab77':'#ece0d491';ctx.lineWidth=Math.max(.9,r*.027);ctx.stroke();
    }
    ctx.beginPath();ctx.arc(0,0,r+3,time*.9,time*.9+1.2);ctx.strokeStyle='#fff9dd';ctx.lineWidth=2.4;ctx.stroke();
    ctx.restore();
  }
  function bite(o) {
    const time=reduced.matches?.15:.32+o.level*.05;
    drop.push({...o,life:time,time});
    if(!reduced.matches)for(let j=0;j<3;j++)puffs.push({life:.45,a:Math.random()*TAU,r:.9+Math.random()*.45});
    if(o.i===3||o.level===6)pulse=1;
  }
  function announce(key){tag={key,life:1.25};pulse=1}
  function side(o){return o.i<=3?0:o.i>=9&&o.i<=11?.19:.32}
  function tapTarget(g,p) {
    let hit=null;
    for (const o of g.objects) {
      if(o.gone||o.level>g.level)continue;
      const dx=o.x-g.x-p.x,dy=(o.y-g.y-p.y)*tilt-o.size*side(o);
      if(Math.abs(dx)<o.size*(o.i===15?.25:.45)&&Math.abs(dy)<o.size*.47&&(!hit||o.y>hit.y))hit=o;
    }
    return hit||{x:g.x+p.x,y:g.y+p.y};
  }
  function drawItem(o,x,y,s,turn=0) {
    ctx.save();ctx.translate(x,y);ctx.rotate(o.angle+turn);ctx.scale(o.flip?-1:1,1);
    sprite(ctx,o.i,0,-s*side(o),s);ctx.restore();
  }
  function sinking(dt,r) {
    for(const o of drop) {
      o.life-=dt;
      if(o.life<=0)continue;
      const t=1-o.life/o.time,k=(1-t)**2;
      const x=eye.x+(o.x-cx)*scale*k+(w/2-eye.x)*k;
      const y=eye.y+((o.y-cy)*scale*tilt+h/2-eye.y)*k;
      ctx.save();
      // The front lip occludes the base while the top tips towards the centre.
      if(t>.28){
        ctx.beginPath();
        ctx.rect(eye.x-r*3,eye.y-r*4,r*6,r*4);
        ctx.moveTo(eye.x+r,eye.y);ctx.ellipse(eye.x,eye.y,r,r*tilt,0,0,Math.PI);
        ctx.clip();
      }
      ctx.globalAlpha=Math.min(1,(1-t)*4);
      drawItem(o,x,y+t*t*r*1.25,o.size*scale*(1-.65*t*t),reduced.matches?0:(o.flip?1:-1)*t*1.06);
      ctx.restore();
    }
    drop=drop.filter(o=>o.life>0);
    for(const p of puffs){
      p.life-=dt;
      if(p.life<=0)continue;
      const s=p.life/.45,dist=r*p.r+(1-s)*22;
      oval(eye.x+Math.sin(p.a)*dist,eye.y+Math.cos(p.a)*dist*tilt-12*(1-s),s*2.8,s*2.8,'#f4bc50','#93582d',.6);
    }
    puffs=puffs.filter(p=>p.life>0);
  }
  function label(str,x,y,color='#354934',font=14) {
    ctx.font='bold '+font+'px "Segoe UI",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    const width=ctx.measureText(str).width+16;
    x=clamp(x,width/2+3,w-width/2-3);
    ctx.beginPath();ctx.roundRect(x-width/2,y-12,width,24,12);
    ctx.fillStyle='#fffbedf5';ctx.fill();ctx.strokeStyle='#bcb095';ctx.lineWidth=1;ctx.stroke();
    ctx.fillStyle=color;ctx.fillText(str,x,y);
  }
  function draw(g,dt,t,ready) {
    clock+=dt; pulse=Math.max(0,pulse-dt*2);
    if(tag)tag.life-=dt;
    camera(g,dt);
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineCap='round';
    terrain(g);
    const r=eye.r*scale,near=[],seekTowers=g.timed&&g.level===6;
    let closest=null,d0=Infinity,blocking=null;
    for(const o of g.objects){
      if(o.gone)continue;
      const x=(o.x-cx)*scale+w/2,y=(o.y-cy)*scale*tilt+h/2,s=o.size*scale;
      const ok=g.level>=o.level,dist=Math.hypot(o.x-g.x,o.y-g.y);
      if(ok&&(!seekTowers||o.i===15)&&dist<d0){closest={x,y};d0=dist}
      if(x<-s||y<-s*.6||x>w+s||y>h+s)continue;
      const marked=dist<g.r*2+Math.max(40,o.size*.65);
      if(!ok&&dist<g.r+o.size*.36&&(!blocking||blocking.dist>dist))blocking={x,y,s,dist,o};
      near.push({o,x,y,s,ok,marked,dist});
      oval(x,y+s*(o.i<3?.16:.065),s*.38,s*.105,'#71522a24');
      if(o.i===3){
        const rad=s*(.63+.08*Math.sin(reduced.matches?0:clock*4));
        oval(x,y,rad,rad,'#fff0af99','#da9529',1.5);
      } else if(ok&&(marked||g.objects.length-g.count<12||o.i===15)){
        const rad=Math.max(7,s*(o.i<3?.63:o.i===15?.29:.51));
        oval(x,y,rad,rad*(o.i<3?.75:.47),'#a3cd9130','#538160',1.5);
      }
    }
    if(g.anchor){
      const x=(g.anchor.x-cx)*scale+w/2,y=(g.anchor.y-cy)*scale*tilt+h/2;
      const radius=r*1.44;
      ctx.save();ctx.setLineDash([7,5]);
      oval(x,y,radius,radius*tilt,'#5ebae22d','#1d7397',3);
      ctx.setLineDash([]);
      ctx.beginPath();ctx.ellipse(x,y,radius+5,(radius+5)*tilt,0,-TAU/4,TAU*(g.anchor.left/6-.25));
      ctx.strokeStyle='#245b86';ctx.lineWidth=3;ctx.stroke();ctx.restore();
    }
    hole(g,r);
    near.sort((a,b)=>a.y-b.y);
    for(const {o,x,y,s,ok,dist} of near) {
      if(!ok&&dist<g.r+o.size*.41)ctx.globalAlpha=.4;
      drawItem(o,x,y,s);
      ctx.globalAlpha=1;
    }
    sinking(dt,r);

    if(closest&&!ready&&(closest.x<14||closest.y<57||closest.x>w-14||closest.y>h-55||seekTowers||g.objects.length-g.count<=10)){
      const dx=closest.x-eye.x,dy=closest.y-eye.y,angle=Math.atan2(dy,dx);
      const d=Math.min(r+42,Math.hypot(dx,dy)-8);
      ctx.save();ctx.translate(eye.x+Math.cos(angle)*d,eye.y+Math.sin(angle)*d);ctx.rotate(angle);
      ctx.beginPath();ctx.moveTo(10,0);ctx.lineTo(-6,-8);ctx.lineTo(-3,0);ctx.lineTo(-6,8);ctx.closePath();
      ctx.fillStyle=seekTowers?'#c86b38':'#477452';ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#fff7d8';ctx.stroke();ctx.restore();
    }
    if(!ready){
      const y=Math.max(74,eye.y-r*tilt-22);
      if(blocking) {
        const ly=clamp(blocking.y-blocking.s*.65,72,h-60);
        const lx=Math.abs(y-ly)<25&&(tag?.life>0||g.chain>1)?eye.x+(eye.x>w/2?-1:1)*(r+65):blocking.x;
        label(t('need',{n:blocking.o.level+1}),lx,ly,'#984429',13);
      }
      if(tag?.life>0) label(t(tag.key,{n:g.level+1}),eye.x,y,'#925022',16);
      else if(g.chain>1){
        label(t('combo',{n:g.chain})+(g.chain>=8?'  ·  '+Math.min(4,1+Math.floor(g.chain/8))+'×':''),eye.x,y,'#805424');
        const len=20*g.chainTime/1.65;
        path([[eye.x-len,y+12],[eye.x+len,y+12]],'#cf852d',3);
      }
      if(g.boost>0)label('★ '+g.boost.toFixed(1),eye.x,Math.min(h-63,eye.y+r*tilt+20),'#a8610c');
    }
  }
  function mini(g,node,preview=false) {
    const width=node.clientWidth,height=node.clientHeight;
    if(!width||!height)return;
    if(node.width!==width*2||node.height!==height*2){node.width=width*2;node.height=height*2}
    const c=node.getContext('2d');
    c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,width,height);
    const s=Math.min((width-10)/(g.right-g.left),(height-10)/(g.bottom-g.top));
    const x=p=>width/2+(p-(g.right+g.left)/2)*s,y=p=>height/2+(p-(g.top+g.bottom)/2)*s;
    if(g.timed&&!preview){
      c.save();
      for(let i=0;i<4;i++){
        const a=i%2?x(0):0,b=i<2?0:y(0);
        const w=i%2?width-a:x(0),h=i<2?y(0):height-b;
        const fraction=g.zones[i]/City.zoneGoal[g.id];
        c.fillStyle=fraction===1?'#f8ce6699':'#48795f0c';
        c.fillRect(a,b,w,h);
        c.fillStyle='#38664f';c.fillRect(a+3,i<2?2:height-5,(w-6)*fraction,3);
      }
      c.setLineDash([3,3]);c.strokeStyle='#85674e';c.lineWidth=1;
      c.beginPath();c.moveTo(x(0),0);c.lineTo(x(0),height);c.moveTo(0,y(0));c.lineTo(width,y(0));c.stroke();c.restore();
    }
    c.fillStyle='#dbd3bd';
    for(const p of g.map.x)c.fillRect(x(p)-1,y(g.top),2,y(g.bottom)-y(g.top));
    for(const p of g.map.y)c.fillRect(x(g.left),y(p)-1,x(g.right)-x(g.left),2);
    function dot(a,b,r,color){
      c.beginPath();c.arc(x(a),y(b),r,0,TAU);c.fillStyle=color;c.fill();
    }
    if(!preview)for(const o of g.objects)if(!o.gone&&o.level<=g.level&&o.i!==15)
      dot(o.x,o.y,o.i===3?2.4:g.objects.length-g.count<=16?2.5:1.45,o.i===3?'#e29817':'#52835a');
    for(const o of g.objects)if(o.i===15&&!o.gone) {
      dot(o.x,o.y,4.1,'#a54528');dot(o.x,o.y,2.3,'#ffdf81');
    }
    if(g.anchor){dot(g.anchor.x,g.anchor.y,6.5,'#1d6999');dot(g.anchor.x,g.anchor.y,4.4,'#e2f7fc')}
    dot(g.x,g.y,4.5,'#fffdf5');dot(g.x,g.y,3.25,'#202133');
  }
  return {size,reset,draw,bite,announce,mini,tapTarget,eye,ready,
    vector:(x,y)=>({x:(x-eye.x)/scale,y:(y-eye.y)/(tilt*scale)})};
})();
