'use strict';
const Art=(()=>{
  const {point,path,shape,punch,clamp}=Lace;
  const pi=Math.PI,tau=2*pi, ink='#534e42';
  const colors=['#d84b41','#e58b36','#429986','#477ab0','#9460a2','#cf627d'];
  function random(seed){
    return ()=>{seed=seed*16807%2147483647;return seed/2147483647};
  }
  function surface(w,h=w){
    const c=document.createElement('canvas');c.width=w;c.height=h;return c;
  }
  function fit(canvas){
    const {width:w,height:h}=canvas.getBoundingClientRect();
    const ratio=Math.min(2.5,devicePixelRatio||1);
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    }
    const ctx=canvas.getContext('2d');
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
    return {ctx,w,h};
  }
  function draw(c,d,fill,stroke=ink,width=1.35){
    const p=typeof d==='string'?new Path2D(d):d;
    c.lineJoin=c.lineCap='round';
    if(fill){c.fillStyle=fill;c.fill(p,'evenodd');}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p);}
  }
  function dot(c,x,y,r,color,stroke,width){
    const p=new Path2D();p.arc(x,y,r,0,tau);draw(c,p,color,stroke||null,width);
  }
  function shadow(c,k=1){
    c.shadowColor='#663d2240';c.shadowOffsetX=2*k;c.shadowOffsetY=4*k;c.shadowBlur=5*k;
  }
  function grain(){
    const g=surface(440),c=g.getContext('2d'),rng=random(31415);
    const pixels=c.createImageData(440,440);
    for(let i=0;i<pixels.data.length;i+=4){
      const dark=rng()>.48;
      pixels.data[i]=dark?97:255;pixels.data[i+1]=dark?59:252;pixels.data[i+2]=dark?32:229;
      pixels.data[i+3]=rng()*37;
    }
    c.putImageData(pixels,0,0);
    for(let i=0;i<2700;i++){
      const x=rng()*440,y=rng()*440,dx=rng()*22-11,dy=rng()*17-8;
      draw(c,'M'+x+' '+y+'q'+dx*.6+' '+(dy*.4+1)+' '+dx+' '+dy,null,rng()>.52?'#78412823':'#fff8dc47',rng()*.9+.28);
    }
    return g;
  }
  const texture=grain(),soft=surface(440);
  const bg=soft.getContext("2d");bg.globalAlpha=.38;bg.drawImage(texture,0,0);
  document.body.style.setProperty('--grain','url('+soft.toDataURL()+')');
  function fibers(c,w,h,scale){
    c.save();c.globalCompositeOperation='source-atop';c.scale(scale,scale);
    c.fillStyle=c.createPattern(texture,'repeat');c.fillRect(-w/scale,-h/scale,2*w/scale,2*h/scale);
    c.restore();
  }
  function sparkle(c,x,y,s){
    c.save();c.translate(x,y);c.scale(s,s);
    draw(c,'M0 -12 Q1 -2 8 0 Q1 1 0 12 Q-2 1 -8 0 Q-1 -2 0 -12','#f6c955','#ae702b',1);c.restore();
  }
  function scissors(c,x,y,size,a,snip=0){
    c.save();c.translate(x,y);c.rotate(a);c.scale(size/182,size/182);
    // The pivot is the local origin, blades face right.
    c.translate(-88,0);
    for(const side of [-1,1]){
      c.save();c.scale(1,side);c.rotate(-.115+snip*.097);
      c.save();shadow(c,size/240);
      draw(c,'M-31 19 Q-17 16 -9 1 Q-6 -7 6 -6 L89 -2 Q92 0 86 2 Q59 9 7 10 Q0 10 -4 14 L-25 29Z','#a6b5b2',ink,1.9);
      c.restore();
      draw(c,'M1 4 L88 -1 Q72 6 22 7 L3 8Z','#eef2e9',null);
      draw(c,'M14 -3 L70 -2 M26 1 L45 0',null,'#ffffff',1.45);
      draw(c,'M-14 12 L-22 20 M-10 13 L-19 22 M-8 15 L-16 24',null,'#52635f',1);
      const ring='M-13 19 Q-18 26 -23 35 C-31 53 -64 58 -80 44 C-101 26 -84 4 -63 3 Q-48 1 -38 10 Q-28 17 -23 10 Z M-39 21 C-51 8 -79 15 -76 31 C-73 46 -46 43 -38 32 Q-34 26 -39 21Z';
      c.save();shadow(c,size/245);draw(c,ring,'#458479',ink,2.1);c.restore();
      draw(c,'M-82 37 C-97 13 -57 -3 -38 15 Q-30 21 -23 15 L-19 18 L-28 30 Q-39 48 -62 46 Q-36 44 -33 28 Q-35 10 -59 11 Q-84 13 -82 37','#82b8a6',null);
      draw(c,'M-81 19 Q-69 4 -49 9 M-45 11 L-40 14 M-66 44 Q-46 48 -34 35',null,'#d2e2c9',2.2);
      draw(c,'M-28 13 L-16 23 L-12 18 L-24 8Z','#e9b95e',ink,1.4);
      draw(c,'M-22 11 L-15 17',null,'#fff0ab',1.6);
      c.restore();
    }
    dot(c,0,1,8,'#815f3e',ink,1.6);dot(c,0,-.6,7,'#eeb955',ink,1.4);
    draw(c,'M-3 -4 Q-1 -6 2 -5',null,'#ffeb9b',1.7);
    draw(c,'M-3 2 L3 -2',null,'#7c593a',2.1);c.restore();
  }
  function blossom(c,x,y,s,rot){
    c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);
    for(let j=0;j<5;j++){
      c.rotate(tau/5);
      draw(c,'M-2 2 C-13 -7 -11 -19 -3 -18 Q-1 -18 0 -16 Q6 -22 9 -13 Q11 -5 2 2','#f8c6a5','#a7674f',1);
      draw(c,'M-3 -3 Q-7 -8 -6 -12 M2 -4 L4 -9',null,'#e18b68',1.2);
    }
    dot(c,0,0,5,'#e89a41','#ac6434',1);
    for(let j=0;j<8;j++){
      c.rotate(.8);draw(c,'M0 0 L1 -7',null,'#9d6041',.85);dot(c,1,-7,1.5,'#ffe193','#ac754a',.7);
    }
    c.restore();
  }
  function sprig(c,x,y,k,rot){
    c.save();c.translate(x,y);c.rotate(rot);c.scale(k,k);
    draw(c,'M-12 152 Q53 82 183 28 M52 97 Q66 67 73 39 M104 66 L148 69 M143 45 L160 17',null,'#87734d',2);
    for(const [x,y,a,s] of [[14,123,-1,.96],[26,116,.22,1.2],[58,91,-1.82,.95],[66,65,-.85,.83],[76,80,.47,.73],[113,63,-1.35,1.1],[137,69,.1,.92],[157,39,.08,.8],[177,31,-.53,.92]]){
      c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
      draw(c,'M0 0Q14 -19 44 -5 Q24 10 0 0',a>0?'#9bb798':'#779e84','#536c52',1.1);
      draw(c,'M2 0 Q17 -5 39 -5 M12 -2 L19 -8 M20 -4 L29 0',null,'#e1dfb6',1);
      c.restore();
    }
    blossom(c,49,106,1.07,.2);blossom(c,73,42,.76,-.5);blossom(c,142,62,1.29,-.2);
    blossom(c,161,18,.57,.6);blossom(c,93,84,.58,.42);
    c.restore();
  }
  function desk(canvas){
    const {ctx:c,w,h}=fit(canvas);
    const k=Math.min(1.38,w/1100,h/730);
    if(w<480||h<415)return;
    c.save();c.globalAlpha=.82;
    sprig(c,-50*k,h-140*k,k,-.08);
    sprig(c,w+64*k,Math.max(116,168*k),k,pi+.08);
    c.restore();
  }
  function scrap(c,x,y,k,a,color){
    c.save();c.translate(x,y);c.rotate(a);c.scale(k,k);shadow(c,k*.6);
    draw(c,'M-15 -6 Q0 1 14 -10 L7 10 Q-8 8 -15 -6',color,'#73372277',.85);
    draw(c,'M-14 -5 Q1 3 12 -8',null,'#ffddd086',1.3);c.restore();
  }
  // Reflections alternate on every fold. Each pass removes material directly
  // from the disk, avoiding anti-aliased seams between adjacent paper tiles.
  function disk(n,color,lines,r=380,fraction=1){
    const pad=5,g=surface(2*(r+pad)),c=g.getContext('2d'),step=tau/n;
    c.translate(r+pad,r+pad);c.scale(r,r);
    const start=-pi/2-step/2,end=start+tau*fraction;
    c.beginPath();if(fraction<1)c.moveTo(0,0);
    c.arc(0,0,1,start,end);c.closePath();c.fillStyle=color;c.fill();
    c.globalCompositeOperation='source-atop';
    for(let j=0;j<n;j++){
      c.save();c.rotate(step*j);
      const p=new Path2D();p.moveTo(0,0);p.arc(0,0,1.01,start,start+step);p.closePath();
      const grad=c.createLinearGradient(-Math.sin(step/2),0,Math.sin(step/2),0);
      grad.addColorStop(0,j%2?'#71211835':'#ffedc837');
      grad.addColorStop(1,j%2?'#7a252307':'#fff1d704');
      draw(c,p,grad,null);
      draw(c,path([[0,0],point(n,1,0)]),null,j%2?'#661d1535':'#fff3cc55',.004);
      c.restore();
    }
    const grad=c.createRadialGradient(-.19,-.3,.04,0,0,1);
    grad.addColorStop(0,'#fff7de18');grad.addColorStop(.91,'#a7301900');grad.addColorStop(1,'#75171714');
    c.fillStyle=grad;c.fillRect(-1,-1,2,2);
    fibers(c,1,1,1/380);
    c.globalCompositeOperation='destination-out';
    const cuts=lines.map(l=>shape(l,n));
    for(let j=0;j<n;j++){
      c.save();c.rotate(step*j);if(j%2)c.scale(-1,1);
      cuts.forEach(p=>punch(c,p));c.restore();
    }
    return g;
  }
  function show(c,img,x,y,r,k=1){
    c.save();shadow(c,k);
    c.drawImage(img,x-r,y-r,2*r,2*r);c.restore();
  }
  function swatch(canvas,n,color,lines){
    const w=canvas.width,c=canvas.getContext('2d');
    c.clearRect(0,0,w,w);c.save();c.translate(w/2,w/2);c.rotate(pi/n);
    show(c,disk(n,color,lines,w/2),0,0,w*.475,w/300);c.restore();
  }
  function folded(n,color,lines,res=820){
    const width=Math.sin(pi/n),pad=.055;
    const g=surface(Math.ceil(res*2*(width+pad)),Math.ceil(res*(1+2*pad))),c=g.getContext('2d');
    c.translate(g.width/2,res*(1+pad));c.scale(res,res);
    const wedge=new Path2D();wedge.moveTo(0,0);wedge.arc(0,0,1,-pi/2-pi/n,-pi/2+pi/n);wedge.closePath();
    const grad=c.createLinearGradient(-width,-.89,width,-.3);
    grad.addColorStop(0,'#fff1c633');grad.addColorStop(.43,'#ffebca0b');grad.addColorStop(.83,'#80232120');grad.addColorStop(1,'#530e1813');
    draw(c,wedge,color,null);draw(c,wedge,grad,'#78252266',.004);
    c.save();c.clip(wedge);
    for(const t of [.035,.965,.50,.25,.75]){
      const p=point(n,1,t);
      const a=t===.5?.073:t===.035||t===.965?.027:.014;
      const fold=c.createLinearGradient(-a,0,a,0);
      fold.addColorStop(0,'#6f281600');fold.addColorStop(.46,'#71251e24');fold.addColorStop(.5,'#5c212333');fold.addColorStop(.515,'#ffeabc3c');fold.addColorStop(1,'#fff1d400');
      c.save();c.rotate(Math.atan2(p[0],-p[1]));c.globalAlpha=t===.5?1:.39;
      draw(c,path([[0,0],[-a,-1.01],[a,-1.01]],true),fold,null);c.restore();
    }
    const edge=new Path2D();edge.arc(0,0,.995,-pi/2-pi/n,-pi/2+pi/n);
    draw(c,edge,null,'#ffe1ba73',.004);
    const rng=random(3366);
    for(let j=0;j<190;j++){
      const x=(rng()-.5)*width*2,y=-rng();
      const s=rng()*.0035;
      draw(c,path([[x-s,y],[x,y-s*2.3],[x+s,y],[x,y+s*2.3]],true),'#ffdb884e',null);
    }
    c.restore();fibers(c,1,1,1/560);
    c.globalCompositeOperation='destination-out';
    lines.forEach(l=>punch(c,shape(l,n,true)));
    return g;
  }
  function stack(c,img,x,y,r){
    const w=img.width/img.height*r*1.11, h=r*1.11;
    c.save();c.translate(x,y);
    for(let i=3;i>=0;i--){
      c.save();c.rotate(i*.008);c.translate(0,i*r*.005);
      if(i===3)shadow(c,r/190);
      c.drawImage(img,-w/2,-r*1.055,w,h);
      c.restore();
    }
    c.restore();
  }
  return {fit,colors,texture,surface,show,draw,dot,scissors,blossom,sprig,desk,sparkle,scrap,disk,folded,swatch,stack};
})();
