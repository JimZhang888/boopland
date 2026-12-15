'use strict';
const Paper = (() => {
  const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
  const sheet=new Image();
  sheet.src='actors.webp';
  const ready=sheet.decode();
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const {W,H}=Shelter, pi=Math.PI;
  function resize() {
    const host=canvas.parentElement;
    const scale=Math.min(host.clientWidth/W,host.clientHeight/H);
    const px=Math.min(3,Math.max(1.35,devicePixelRatio));
    canvas.style.width=W*scale+'px';canvas.style.height=H*scale+'px';
    canvas.width=Math.round(W*scale*px);canvas.height=Math.round(H*scale*px);
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    ctx.lineCap='round';ctx.lineJoin='round';ctx.imageSmoothingQuality='high';
  }
  function path(pts,color,width,fill) {
    ctx.beginPath();
    pts.forEach(({x,y},i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
    if(fill) {ctx.fillStyle=fill;ctx.fill()}
    if(color) {ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()}
  }
  function line(x,y,u,v,c,d) {path([{x,y},{x:u,y:v}],c,d)}
  function circle(x,y,r,fill,stroke,width=1.5,ry=r) {
    ctx.beginPath();ctx.ellipse(x,y,r,ry,0,0,2*pi);
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}
  }
  function gradient(a,b,c,d,colors) {
    const g=ctx.createLinearGradient(a,b,c,d);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function stamp(id,x,y,height,flip=false,angle=0) {
    if(!sheet.naturalWidth)return;
    const [sx,sy,sw,sh]=[[74,32,365,441],[550,83,391,386],[1073,35,372,444],
      [46,538,431,404],[534,535,442,450],[1025,554,479,428]][id];
    const s=sheet.width/1536,w=height*sw/sh;
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);if(flip)ctx.scale(-1,1);
    ctx.drawImage(sheet,sx*s,sy*s,sw*s,sh*s,-w/2,-height/2,w,height);ctx.restore();
  }
  function wood({a,b}) {
    const length=Shelter.distance(a,b);
    ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));
    line(0,4,length,4,'#91653b21',30);
    line(0,0,length,0,'#93613d',29);
    line(0,0,length,0,gradient(0,-14,0,14,['#ffe3ae','#eec188','#d9995e']),26);
    line(0,-10,length,-10,'#fff0c2',2.3);
    line(0,10,length,10,'#a75c353b',1.5);
    for(let i=0;i<length/7;i++) {
      const x=((i*71.65+27)%length),y=Math.sin(i*13.3)*10;
      ctx.beginPath();ctx.moveTo(x,y);
      ctx.quadraticCurveTo(x+8,y+Math.cos(i)*3,Math.min(x+8+(i*11)%44,length+3),y+.3);
      ctx.lineWidth=.6+(i%3)*.28;ctx.strokeStyle=i%3?'#98553150':'#fff1c582';ctx.stroke();
    }
    for(const x of [0,length]) {
      circle(x,0,5.7,'#bd804d','#9d633f',1.1);
      circle(x,-1,4,'#f7dba3','#ae7244',1);
      line(x-2,.2,x+2,-1.8,'#a56b40',1.1);
    }
    ctx.restore();
  }
  function pencil(x,y,angle=.57,size=1) {
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(size,size);
    path([{x:0,y:0},{x:-8,y:-24},{x:-8,y:-99},{x:8,y:-99},{x:8,y:-24},{x:0,y:0}],'#775438',1.65,'#ffe0ab');
    line(0,-2,0,-7,'#365d56',4);
    ctx.fillStyle=gradient(-8,0,8,0,['#42766b','#77b9a7','#4c8e82','#37685f']);
    ctx.fillRect(-7.5,-92,15,68);
    line(-3,-26,-3,-89,'#d6f7d6aa',1.3);
    line(-7,-92,7,-92,'#ab7849',6);line(-7,-93,7,-93,'#fadc8c',3);
    line(-5,-100,5,-100,'#d78966',7);
    ctx.restore();
  }
  function stroke(pts) {
    if(pts.length<2)return;
    ctx.save();ctx.translate(1,3);path(pts,'#65503125',13);ctx.restore();
    path(pts,'#284e48',12);
    path(pts,'#467c70',9);
    ctx.save();ctx.translate(-1,-1.6);path(pts,'#75ad94',2.5);
    ctx.setLineDash([3,4,8,14,5,16]);path(pts,'#bad2a8',1.2);ctx.restore();
  }
  function pin({x,y},active) {
    circle(x+1,y+2,16,'#8d55202e');
    circle(x,y,15,active?'#ffc357':'#f8e4b4','#995c2b',2);
    circle(x,y,10,gradient(0,y-10,0,y+10,['#ffdf86','#e9a040','#c77030']),'#ae6934');
    circle(x-3,y-4,3.3,'#fff8ce');
    if(active)path([{x:x-5,y},{x:x-1,y:y+4},{x:x+7,y:y-5}],'#75421e',3);
  }
  function nozzle(j) {
    ctx.save();ctx.translate(j.x,j.y);ctx.rotate(Math.atan2(j.vy,j.vx));
    const g=gradient(0,-17,0,17,['#81adb6','#d8e8df','#72949c','#4f737c']);
    line(-32,0,-4,0,'#4f686a',35);line(-32,0,-4,0,g,32);
    line(-8,-18,-8,18,'#48656a',11);line(-8,-18,-8,18,'#a5c6c3',8);
    circle(-2,0,5,'#568a9e','#4d6e76',1,16);ctx.restore();
  }
  function water(x,y,r) {
    circle(x,y,r,'#89c4d8c9','#478ca787',1);
    circle(x-r*.27,y-r*.35,r*.26,'#efffffec');
  }
  function guide(pts,t,drawing) {
    const len=Shelter.length(pts);
    const progress=reduce.matches?.6:Math.min(1,(t*.00032)%1.38);
    ctx.save();ctx.setLineDash([8,10]);path(pts,'#648a78ad',4);ctx.restore();
    if(drawing)return;
    const p=pts[0];circle(p.x,p.y,10,'#fff8df','#688e79',2);
    circle(p.x,p.y,5,'#64907b');
    let d=len*progress;
    for(let i=1;i<pts.length;i++) {
      const a=pts[i-1],b=pts[i],k=Shelter.distance(a,b);
      if(d<=k||i===pts.length-1) {
        const x=a.x+(b.x-a.x)*d/k,y=a.y+(b.y-a.y)*d/k;
        pencil(x,y,x>420?-.55:.56,.96);break;
      }
      d-=k;
    }
  }
  function bee(x,y,flip,angle,h) {
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);if(flip)ctx.scale(-1,1);
    line(-h*.55,-1,-h*.78,0,'#9863379c',1.5);
    line(-h*.48,5,-h*.63,6,'#9863379c',1.5);
    stamp(3,0,-h*.13,h);ctx.restore();
  }
  function draw({level:l,world:w,pts,preview,cursor,block},t) {
    ctx.clearRect(0,0,W,H);
    if(reduce.matches)t=0;
    const phase=Math.sin(t*.003),result=w?.result;
    l.beams.forEach(wood);
    for(const h of l.hives) {
      circle(h.x,h.y+38,38,'#9b6c3914',null,0,7);
      stamp(4,h.x,h.y-8,91,false,w?Math.sin(w.step*.25)*.04:phase*.028);
      if(!w) {
        const sign=h.x>270?-1:1;
        ctx.save();ctx.setLineDash([3,6]);ctx.strokeStyle='#ba833c96';ctx.lineWidth=2;ctx.beginPath();
        ctx.moveTo(h.x,h.y+16);ctx.bezierCurveTo(h.x+sign*16,h.y+69,h.x+sign*45,h.y+10,h.x+sign*68,h.y+40);ctx.stroke();ctx.restore();
        bee(h.x+sign*65+phase*4,h.y+37+phase*6,sign<0,sign*.29,42);
        bee(h.x+sign*15,h.y+56-phase*4,sign<0,sign*.19,31);
      }
    }
    l.jets.forEach(j=>{
      nozzle(j);
      if(!w) for(let k=1;k<9;k++) {
        const s=k*.047;const x=j.x+j.vx*s,y=j.y+j.vy*s+375*s*s;
        if(l.beams.some(b=>Shelter.nearest({x,y},b.a,b.b).d2<21*21))break;
        ctx.globalAlpha=1-k*.078;water(x,y,8-k*.57);
      }
      ctx.globalAlpha=1;
    });
    const all=w?w.objects:l.stones;
    for(const o of all) {
      if(o.kind==='bee')bee(o.x,o.y,o.vx<0,Shelter.clamp(o.vy*.001,-.55,.55)*Math.sign(o.vx),36);
      else if(o.kind==='water')water(o.x,o.y,o.r);
      else {
        stamp(5,o.x,o.y,2.05*o.r,false,o.angle);
        if(!w||o.delay>w.step) {
          const x=o.x,y=o.y+o.r+9+phase*2;
          path([{x:x-6,y},{x,y:y+6},{x:x+6,y}],'#bb6d3c',3);
          if(o.delay)path([{x:x-6,y:y+8},{x,y:y+14},{x:x+6,y:y+8}],'#bb6d3c',2);
        }
      }
    }
    for(const dog of l.dogs) {
      const {x,y}=dog,flip=(l.hives[0]||l.jets[0]||l.stones[0]).x>x;
      const worried=(result&&result.kind!=='safe')||(!result&&w&&all.some(o=>Math.hypot(o.x-x,o.y-y+54)<97));
      const happy=result?.kind==='safe';
      const h=(worried?89:106)+1.3*phase;
      circle(x,y-2,43,'#905d3430',null,0,7);
      stamp(happy?2:worried?1:0,x,y-h/2+1,h,flip,phase*.012);
      if(happy) {
        ctx.save();ctx.translate(x+(flip?-40:40),y-111+phase*4);
        ctx.beginPath();ctx.moveTo(0,10);ctx.bezierCurveTo(-28,-5,-9,-20,0,-10);
        ctx.bezierCurveTo(10,-22,26,-5,0,10);ctx.fillStyle='#df805c';ctx.fill();ctx.restore();
      }
    }
    if(preview)guide(preview,t,pts.length>0);
    const linePts=w?w.body.points:pts;
    if(linePts.length>1) {
      stroke(linePts);
      // Short ochre marks show where the line actually bears on the wood.
      if(w)for(const b of l.beams) {
        let last=null;
        for(const p of linePts) {
          const q=Shelter.nearest(p,b.a,b.b);
          if(q.d2>21*21||last&&Shelter.distance(p,last)<46)continue;
          circle(q.x+(p.x-q.x)*.71,q.y+(p.y-q.y)*.71,3.5,'#efb754','#9b612c',1);
          last=p;
        }
      }
    }
    const fixed=w?w.body.pins:Shelter.attached(l,pts);
    for(const p of l.pins)pin(p,fixed.includes(p));
    if(pts.length&&!w) {
      const end=pts[pts.length-1];
      circle(end.x,end.y,8,block?'#cc6644':'#3d756b','#fff8dd',2);
      if(!block)pencil(end.x,end.y,end.x>420?-.52:.65,.76);
    }
    if(cursor)circle(cursor.x,cursor.y,10,'#ffffff66','#314e47',2);
    if(w) for(const m of w.marks) {
      const d=(w.step-m.t)/20;
      ctx.globalAlpha=1-d;
      for(let i=0;i<4;i++) {
        const a=i*pi/2+.38,x=Math.cos(a),y=Math.sin(a);
        line(m.x+x*(7+d*12),m.y+y*(7+d*12),m.x+x*(13+d*15),m.y+y*(13+d*15),m.kind==='water'?'#559ab6':'#da8937',2.8);
      }
      ctx.globalAlpha=1;
    }
    if(result&&result.kind!=='safe') {
      circle(result.x,result.y,19+phase*2,'#e37a4530','#b75031',3);
      circle(result.x,result.y,4,'#ac4929');
    }
  }
  return {canvas,resize,draw,ready};
})();
