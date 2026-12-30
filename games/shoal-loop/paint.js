(() => {
  'use strict';
  const {W,H,TAU}=Shoal;
  const canvas=document.querySelector('canvas');
  const g=canvas.getContext('2d');
  const water=document.createElement('canvas');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let portrait=false, width=W, height=H, night=false, dpr=1;
  const ink='#775331', cream='#fffcef';
  const sprites={};
  const ready=Promise.all(['blue','gold','star','crab'].map(name=>{
    const img=sprites[name]=new Image();
    img.src=name+'.webp';
    return img.decode();
  }));
  function view(p) {
    return portrait ? {x:H-p.y,y:p.x} : p;
  }
  function point(event) {
    const box=canvas.getBoundingClientRect();
    const u=width*(event.clientX-box.left)/box.width;
    const v=height*(event.clientY-box.top)/box.height;
    const p=portrait ? {x:v,y:H-u} : {x:u,y:v};
    p.out=p.x<0 || p.x>W || p.y<0 || p.y>H;
    p.x=Math.max(0,Math.min(W,p.x)); p.y=Math.max(0,Math.min(H,p.y));
    return p;
  }
  function wash(){
    let seed=1776;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const w=water.getContext('2d');
    w.setTransform(dpr,0,0,dpr,0,0);
    const r=27;
    const path=new Path2D();
    path.moveTo(r,5);path.bezierCurveTo(width*.34,7,width*.66,1,width-r,5);
    path.quadraticCurveTo(width-6,6,width-5,r);
    path.bezierCurveTo(width-2,height*.4,width-8,height*.84,width-5,height-r);
    path.quadraticCurveTo(width-5,height-6,width-r,height-5);
    path.bezierCurveTo(width*.72,height-2,width*.3,height-8,r,height-4);
    path.quadraticCurveTo(4,height-4,5,height-r);
    path.bezierCurveTo(7,height*.65,2,height*.34,5,r);path.quadraticCurveTo(6,5,r,5);
    path.closePath();
    w.save();w.clip(path);
    const bg=w.createLinearGradient(0,0,width*.28,height);
    bg.addColorStop(0,night?'#adcbd4':'#d4ece3');
    bg.addColorStop(.63,night?'#9bbfce':'#c0e5de');
    bg.addColorStop(1,night?'#86acbf':'#abd8d3');
    w.fillStyle=bg;w.fillRect(0,0,width,height);
    for(let i=0;i<54;i++){
      const x=rand()*width,y=rand()*height,r=rand()*91+23;
      const gradient=w.createRadialGradient(x,y,0,x,y,r);
      gradient.addColorStop(0,i%3===0?'#5f978e1a':'#fbffeb39');
      gradient.addColorStop(1,'#f5faed00');
      w.fillStyle=gradient;w.fillRect(x-r,y-r,r*2,r*2);
    }
    w.lineCap='round';
    for(let i=0;i<29;i++){
      w.save();
      w.translate(rand()*width,rand()*height);
      w.rotate(.08*rand()-.05);
      w.strokeStyle=i%5===0?'#5c999638':'#fffef2a1';
      w.lineWidth=1.8+rand()*1.8;
      w.beginPath();w.moveTo(-12,0);w.quadraticCurveTo(3,2,12+rand()*14,-1);w.stroke();
      if(i%3===1){w.beginPath();w.moveTo(2,7);w.lineTo(15,6);w.stroke()}
      w.restore();
    }
    w.restore();
    w.strokeStyle='#779e94';w.lineWidth=1.4;w.stroke(path);
    w.translate(-1.7,1.8);w.strokeStyle='#7eaba888';w.lineWidth=.9;w.stroke(path);
    const pixels=w.getImageData(0,0,water.width,water.height);
    for(let i=0;i<pixels.data.length;i+=4){
      const v=(rand()+rand()-1)*10;
      for(let c=0;c<3;c++)pixels.data[i+c]+=v;
    }
    w.putImageData(pixels,0,0);
  }
  function resize(vertical,dark) {
    portrait=vertical;
    width=vertical?H:W; height=vertical?W:H;
    const size=Math.round(canvas.getBoundingClientRect().width*Math.min(2.5,devicePixelRatio));
    if(canvas.width===size && dark===night && water.height===Math.round(size*height/width))return;
    night=dark;dpr=size/width;
    canvas.width=water.width=size;canvas.height=water.height=Math.round(dpr*height);
    g.setTransform(dpr,0,0,dpr,0,0);
    g.lineCap='round';g.lineJoin='round';
    wash();
  }
  function dot(x,y,r,fill,stroke,line=1.5) {
    g.beginPath();g.arc(x,y,r,0,TAU);
    if(fill){g.fillStyle=fill;g.fill()}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=line;g.stroke()}
  }
  function stroke(colour,w){
    g.strokeStyle=colour;g.lineWidth=w;g.stroke();
  }
  function rope(shape,bad) {
    const path=shape.poly.map(view);
    const first=path[0];
    if(!first)return;
    g.beginPath();g.moveTo(first.x,first.y);
    for(let i=1; i<path.length;i++)g.lineTo(path[i].x,path[i].y);
    if(!shape.knot && shape.issue!=='long' && shape.issue!=='outside'){
      g.fillStyle=bad?'#f8ab9259':'#fff5ae74';
      g.fill();
    }
    stroke('#fff6d8c9',8);
    stroke(bad?'#9d3724':ink,6.3);
    stroke(bad?'#f1784d':'#ebbd6d',3.6);
    g.setLineDash([1,6]);
    stroke(bad?'#a63724':'#a47442',3);
    g.setLineDash([]);
    const last=path[path.length-1];
    g.beginPath();g.moveTo(last.x,last.y);g.lineTo(first.x,first.y);
    g.setLineDash([7,7]);stroke(bad?'#bb432b':ink,3.5);g.setLineDash([]);
    dot(last.x,last.y,5,bad?'#a13625':ink,cream,2);
    g.save();g.translate(first.x,first.y);g.rotate(.44);
    g.beginPath();g.moveTo(0,-14);g.lineTo(0,12);stroke(ink,4);
    dot(0,0,9,cream,ink,1.7);
    g.beginPath();g.arc(0,0,8.7,Math.PI,TAU);g.fillStyle='#e95d39';g.fill();
    dot(-3,-4,1.9,cream);g.restore();
  }
  function mark(x,y,red){
    const colour=red?'#b53221':'#17674f';
    dot(x,y,11,colour,cream,2.3);
    g.beginPath();
    if(red){g.moveTo(x-4,y-4);g.lineTo(x+4,y+4);g.moveTo(x+4,y-4);g.lineTo(x-4,y+4)}
    else{g.moveTo(x-5,y);g.lineTo(x-1,y+4);g.lineTo(x+5,y-4)}
    stroke(cream,2.5);
  }
  function draw(school,previous,time,shape,fx=0,bait) {
    g.clearRect(0,0,width,height);
    g.drawImage(water,0,0,width,height);
    const anim=reduced.matches ? 0 : time;
    const bad=shape && !['','short','tiny'].includes(shape.issue);
    if(bait){
      const p=view(bait),r=47+6*Math.sin(anim*4);
      g.save();g.setLineDash([6,7]);
      dot(p.x,p.y,r,'#ffea7a42',time-bait.at<2.4?'#fff9bf':'#c85233',3);
      g.restore();

    }
    if(shape)rope(shape,bad);
    for(const a of school){
      const {x,y}=view(a);
      const was=view(previous[a.id]);
      const beat=anim*5.6+a.id*2.3;
      const left=was.x>x;
      const crab=a.kind===0;
      const img=[sprites.crab,sprites.blue,sprites.gold,sprites.star][a.kind];
      const size=crab?79:a.small?57:82;
      const hit=shape && (shape.caught.includes(a.id)||shape.crabs.includes(a.id));
      const r=a.small?29:39;
      if(hit) {
        dot(x,y,r,crab?'#ffb9a880':'#f8ffd490',cream,5);
        dot(x,y,r,null,crab?'#bd3824':'#287a5f',2.6);
        if(fx && !bad && !reduced.matches) {
          g.globalAlpha=1-fx;dot(x,y,r+fx*23,null,cream,3);g.globalAlpha=1;
        }
      }
      g.save();g.translate(x,y);
      g.fillStyle='#33686924';
      g.beginPath();g.ellipse(0,size*.23,size*.37,8,0,0,TAU);g.fill();
      if(!crab){
        if(left)g.scale(-1,1);
        g.rotate(Math.atan2(y-was.y,Math.abs(x-was.x)+.1)*.25+Math.sin(beat)*.044);
        if (!hit) {
          g.beginPath();g.moveTo(-size*.4,-3);g.quadraticCurveTo(-size*.54,-7,-size*.63,-4);
          g.moveTo(-size*.43,5);g.lineTo(-size*.54,7);stroke('#fffdf2a8',2);
        }
        if(a.kind===3){
          g.globalAlpha=.27+.16*Math.sin(beat*.73);
          dot(3,0,34,'#fff6bf');g.globalAlpha=1;
        }
      }else g.rotate(.075*Math.sin(beat*.6));
      const h=size*img.height/img.width;
      g.drawImage(img,-size*.5,-h*.5,size,h);
      g.restore();
    }
    if(bait){
      const p=view(bait);
      dot(p.x,p.y,13,'#ffd76b',ink,2);
      for(const [x,y]of [[-5,2],[0,-5],[5,4]])dot(p.x+x,p.y+y,3.6,'#a44b23',cream,1.2);
    }
    // Draw all hit centres last. A fin, rope, or neighbouring animal never
    // obscures the actual test point.
    for(const a of school){
      const {x,y}=view(a);
      const hit=shape && (shape.caught.includes(a.id)||shape.crabs.includes(a.id));
      if(hit)mark(x,y,!a.kind);
      else dot(x,y,5.5,a.kind?'#145554':'#b12c21',cream,2.4);
    }
    if(shape?.knot){const p=view(shape.knot);mark(p.x,p.y,true)}
  }
  window.TideArt={ready,resize,draw,point};
})();