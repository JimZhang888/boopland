function MagnetBoard(canvas) {
  'use strict';
  const ctx=canvas.getContext('2d'), E=MagnetRail;
  const sprites={},pi=Math.PI, tau=2*pi, reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const ready=Promise.all(['bot','pull','push','dock'].map(k=>{
    const im=sprites[k]=new Image();
    im.src='assets/'+k+'.webp';
    return im.decode();
  }));
  let scale,ox,oy,vertical,layer,points,pos,l,badges;
  function circle(x,y,r,fill,stroke,w=1.5) {
    ctx.beginPath();ctx.arc(x,y,r,0,tau);
    if (fill) {ctx.fillStyle=fill;ctx.fill();}
    if (stroke) {ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.stroke();}
  }
  function stroke(color,w) {ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();}
  function line(arr,color,w) {
    ctx.beginPath();
    arr.forEach(({x,y},i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    stroke(color,w);
  }
  function local({x,y},angle,fn) {
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);fn();ctx.restore();
  }
  function stamp(key,z,x=0,y=0) {
    const im=sprites[key], unit=z/Math.max(im.width,im.height);
    ctx.drawImage(im,x-im.width*unit/2,y-im.height*unit/2,im.width*unit,im.height*unit);
  }
  function arrow(x,y,theta,z,color) {
    local({x,y},theta,()=>{
      ctx.beginPath();ctx.moveTo(-z,-z*.72);ctx.lineTo(0,0);ctx.lineTo(-z,z*.72);stroke(color,z*.41);
    });
  }
  function tangent(s) {
    const a=pos(s-2),b=pos(s+2);
    return Math.atan2(b.y-a.y,b.x-a.x);
  }
  function star(p,z) {
    local(p,-.14,()=>{
      ctx.beginPath();
      for(let j=0;j<10;j++) {
        const a=pi*j/5,r=z*(j%2?.55:1);
        ctx.lineTo(Math.sin(a)*r,-Math.cos(a)*r);
      }
      ctx.closePath();ctx.fillStyle='#ffd267';ctx.fill();stroke('#a66324',2.1);
      ctx.beginPath();ctx.moveTo(-z*.54,-z*.19);ctx.lineTo(-z*.22,-z*.25);ctx.lineTo(0,-z*.68);stroke('#fff3bc',3);
    });
  }
  function resize(level,buttons) {
    l=level;
    const w=canvas.clientWidth,h=canvas.clientHeight;
    const d=Math.min(2.6,Math.max(1,window.devicePixelRatio||1),1800/Math.max(w,h));
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    vertical=h>w*1.04;
    const W=vertical?440:600,H=vertical?600:440;
    scale=Math.max(.01,Math.min(w/W,h/H));
    ox=(w-scale*W)/2;oy=(h-scale*H)/2;
    function rotate(p){return vertical?{x:440-p.y,y:p.x}:p;}
    pos=s=>rotate(l.rail.point(s/l.length));
    points=l.sockets.map(rotate);
    // Find free space on the rim for each index, away from the neighbouring switch.
    badges=points.map((p,i)=>{
      const q=pos(l.m[i]),theta=Math.atan2(p.y-q.y,p.x-q.x);
      for (const off of [0,.6,-.6,1.2,-1.2,1.65,-1.65]) {
        const x=p.x+Math.cos(theta+off)*38,y=p.y+Math.sin(theta+off)*38;
        if(points.every((o,j)=>i===j||Math.hypot(o.x-x,o.y-y)>65)) return {x,y};
      }
      return p;
    });
    points.forEach((p,i)=>{
      const b=buttons[i],size=Math.max(44,88*scale);
      Object.assign(b.style,{left:(ox+p.x*scale)+'px',top:(oy+p.y*scale)+'px',width:size+'px',height:size+'px'});
    });
    ctx.setTransform(d*scale,0,0,d*scale,ox*d,oy*d);
    ctx.lineCap=ctx.lineJoin='round';
    // Keep the pencil rail and its ties static. Animation only redraws moving parts.
    const rail=l.rail.path.map(rotate);
    for(let j=0;j<=l.rail.total;j+=34) {
      const s=j/l.rail.total*l.length;
      local(pos(s),tangent(s)+.045*Math.sin(j),()=>{
        ctx.beginPath();ctx.roundRect(-4,-15,9,30,3);ctx.fillStyle='#e5c594';ctx.fill();stroke('#bc905d',1);
      });
    }
    line(rail,'#ae7c49',20);
    line(rail,'#f1c782',17);
    line(rail,'#f9e1ad',12);
    line(rail,'#fff4ce',7);
    ctx.setLineDash([7,8]);line(rail,'#c29056',1.2);ctx.setLineDash([]);
    for(let j=38;j<l.rail.total-51;j+=83) {
      const s=j/l.rail.total*l.length,q=pos(s);
      arrow(q.x,q.y,tangent(s),7,'#9d6b38');
    }
    circle(pos(0).x,pos(0).y,13,'#e3b270','#9f7142',2);
    circle(pos(0).x,pos(0).y,5,'#ffeece','#97673e');
    local(pos(l.length),0,()=>stamp('dock',98,0,-8));
    layer=document.createElement('canvas');
    layer.width=canvas.width;layer.height=canvas.height;
    layer.getContext('2d').drawImage(canvas,0,0);
  }
  function draw(a,clock,busy,peek,pop) {
    const t=reduce.matches?0:clock;
    ctx.save();ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(layer,0,0);ctx.restore();
    const mask=peek?.mask??a.mask;
    points.forEach((p,i)=>{
      const red=mask & 1<<i, ink=red?'#bc4e2e':'#316ba4', soft=red?'#fde4ce':'#deedf9';
      const q=pos(l.m[i]),theta=Math.atan2(q.y-p.y,q.x-p.x),r=Math.hypot(q.x-p.x,q.y-p.y);
      const active=peek?.i===i;
      local(p,theta,()=>{
        for(const k of [-1,0,1]) {
          ctx.beginPath();ctx.moveTo(17,k*17);ctx.quadraticCurveTo(r*.62,k*31,r,k*3);
          ctx.globalAlpha=k?.54:.75;ctx.setLineDash(k?[5,4]:[8,5]);ctx.lineDashOffset=(red?-1:1)*t*24;
          stroke(ink,k?2:3);
        }
        ctx.setLineDash([]);ctx.globalAlpha=1;
        arrow(red?r-7:45,0,red?0:pi,9,ink);
        circle(r,0,6,soft,ink,2.2);
        circle(0,3,41,'#92582a26');
        circle(0,0,41,soft,ink,active?4:1.6);
        circle(0,0,37,null,'#fff9eb',2);
        ctx.rotate(pi/2);stamp(red?'push':'pull',57);
      });
      if(l.delay){
        ctx.beginPath();ctx.arc(p.x,p.y,46,-pi/2,-pi/2+pi);
        stroke('#b98535',4);
      }
      const {x,y}=badges[i];
      circle(x,y,14,ink,'#fff8e9',2);
      ctx.fillStyle='#fff';ctx.font='bold 19px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(i+1,x,y+1);
    });
    l.stars.forEach((s,i)=>{
      if (!(a.stars & 1<<i)) star(pos(s),20+1.3*Math.sin(t*3+i));
      else if (pop[i] && clock-pop[i]<.5 && !reduce.matches) {
        const f=(clock-pop[i])*2,p=pos(s);
        ctx.globalAlpha=1-f;
        for(let n=0;n<5;n++)star({x:p.x+Math.sin(tau*n/5)*f*52,y:p.y-Math.cos(tau*n/5)*f*52},7*(1-f)+2);
        ctx.globalAlpha=1;
      }
    });
    l.gates.forEach(g=>{
      const gateTime=peek?.time??a.time;
      const open=E.open(g,gateTime),ink=open?'#39816b':'#b14829';
      local(pos(g[0]),tangent(g[0]),()=>{
        circle(0,0,31,'#fff9e6dc',ink,2);
        ctx.setLineDash([2,5]);circle(0,0,27,null,ink,1.8);ctx.setLineDash([]);
        local({x:0,y:0},E.phase(g,gateTime),()=>{
          ctx.beginPath();ctx.roundRect(-31,-6,62,12,5);ctx.fillStyle=ink;ctx.fill();stroke('#795335',1.3);
          for(let j=-22;j<=23;j+=11)line([{x:j-2,y:4},{x:j+2,y:-4}],'#fff6d7',3);
          circle(0,0,7,'#f7c968','#775430',2);
        });
      });
    });
    if (peek) {
      const trace=peek.trace.map(pos);
      line(trace,'#fffdf0',10);ctx.setLineDash([6,6]);line(trace,peek.failed?'#ba583d':'#3b816d',5);ctx.setLineDash([]);
      if(l.delay&&peek.i>=0&&trace.length>l.delay){
        const m=trace[l.delay];
        circle(m.x,m.y,14,'#fbce78','#805734',2.3);
        line([{x:m.x,y:m.y-9},{x:m.x,y:m.y},{x:m.x+6,y:m.y+4}],'#5d412f',3)
      }
      const point=pos(peek.s);
      circle(point.x,point.y,23,'#fff8dfbf',peek.failed?'#ba583d':'#336850',2);
      local(point,0,()=>stamp('bot',41));
    }
    const b=pos(a.s),dir=tangent(a.s)+(a.v<0?pi:0);
    if (Math.abs(a.v)>9 && !a.end) {
      local(b,dir,()=>{
        const x=39+Math.abs(a.v)/12;
        for(const [col,w] of [['#fffaf0',8],['#276d60',4]]) line([{x:24,y:0},{x,y:0}],col,w);
        arrow(x+2,0,0,12,'#276d60');
      });
    }
    local(b,0,()=>{
      ctx.beginPath();ctx.ellipse(0,17,29,9,0,0,tau);ctx.fillStyle='#81552d33';ctx.fill();
      const heading=Math.cos(dir);
      if(heading<-.15 && Math.abs(a.v)>4)ctx.scale(-1,1);
      ctx.rotate(busy?.12:0);
      stamp('bot',l.rail.total>1000?72:86,0,-11+(busy?0:Math.sin(3*t)*2));
    });
  }
  return {ready,resize,draw};
}

