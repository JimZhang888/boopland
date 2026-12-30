// All dimensions in a 1000-unit square. Keep the grain, pin heads and
// the moving silk separate so changing a single stride is inexpensive.
const Ink=(()=>{
  'use strict';
  const {TAU,N,boards,route}=Loom;
  const dyes=[
    ['#205d5f','#258681','#59bcb0','#c6f3d9'],
    ['#a4452a','#e56939','#ff9c5c','#ffe1ad'],
    ['#af6c1c','#e5a52b','#ffc859','#fff0bd'],
    ['#9e394c','#d94f69','#f78b92','#ffdbc4'],
    ['#664274','#9165a4','#bc92c9','#f4dbff'],
    ['#315079','#456fa6','#76a6d9','#cfebff'],
    ['#485f28','#739347','#a4c165','#e2f2b8']
  ];
  function random(seed) {
    return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  }
  function surface(size){
    const c=document.createElement('canvas');
    c.width=c.height=size;
    return c;
  }
  function ctx(canvas,units=1000) {
    const c=canvas.getContext('2d');
    c.setTransform(canvas.width/units,0,0,canvas.height/units,0,0);
    c.lineCap='round'; c.lineJoin='round';
    return c;
  }
  function stops(g,colors) { colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g; }
  function wash(c,x,y,w,h,...colors) {return stops(c.createLinearGradient(x,y,w,h),colors);}
  function stroke(c,p,color,width) {
    c.strokeStyle=color;c.lineWidth=width;c.stroke(p);
  }
  function fill(c,p,color){
    c.fillStyle=color;c.fill(p);
  }
  function oval(x,y,w,h=w,tilt=0) {
    const p=new Path2D();p.ellipse(x,y,w,h,tilt,0,TAU);return p;
  }
  function segment(x,y,u,v){
    const p=new Path2D();p.moveTo(x,y);p.lineTo(u,v);return p;
  }
  function curve(p,q,r,s) {
    const path=new Path2D(); path.moveTo(...p);path.bezierCurveTo(...q,...r,...s);return path;
  }
  function pencil(c,p,color,width) {
    stroke(c,p,color,width);
    c.save();c.translate(-.75,.9);c.globalAlpha*=.5;
    stroke(c,p,color,width*.43);c.restore();
  }
  let fibers;
  function texture(c,alpha=.10) {
    if(!fibers) {
      fibers=surface(210);
      const k=fibers.getContext('2d'), rand=random(334);
      const image=k.createImageData(210,210), d=image.data;
      for(let i=0;i<d.length;i+=4) {
        const v=rand()>.48?35:255;
        d[i]=v;d[i+1]=v;d[i+2]=v;d[i+3]=rand()*158;
      }
      k.putImageData(image,0,0);
    }
    c.save();
    c.globalAlpha*=alpha;c.fillStyle=c.createPattern(fibers,'repeat');
    c.fillRect(-1100,-1100,2400,2400);
    c.restore();
  }
  function outline(square,r,dy=0,seed=46) {
    const p=new Path2D(), rand=random(seed);
    // Gentle irregularities along the rim, smaller than the pencil stroke.
    for(let i=0;i<540;i++){
      const a=i/540*TAU;
      let u=Math.sin(a),v=-Math.cos(a);
      if(square){
        const k=(u**12+v**12)**(-1/12);
        u*=k;v*=k;
      }
      const scale=r+Math.sin(13*a)*.42+Math.sin(5*a)*.7+(rand()-.5)*1.08;
      p.lineTo(500+u*scale,490+v*scale+dy);
    }
    p.closePath();
    return p;
  }
  function maple(c,seed){
    const rand=random(seed);
    c.save();c.translate(500,490);c.rotate(-.11);
    // Uneven washes follow the grain around a pair of small eyes.
    for(let k=0;k<244;k++){
      const y=rand()*1200-600, x=rand()*1450-880;
      const p=new Path2D(), phase=rand()*.8;
      const len=35+rand()**2*800;
      for(let j=0;j<=len;j+=5) {
        const u=x+j;
        let h=y+2.8*Math.sin(u*.02+y*.01+phase)+4*Math.cos(u*.007-y*.02)+rand()*.86;
        for(const [nx,ny] of [[-221,92],[165,-313],[346,210]]){
          const d=y-ny;
          h+=Math.sign(d)*13*Math.exp(-((d/30)**2+((u-nx)/89)**2));
        }
        p.lineTo(u,h);
      }
      stroke(c,p,k%3?'#bd7e3b1c':'#fffff594',rand()>.88?rand()*7+.8:rand()*1.65+.3);
    }
    for(const [x,y] of [[-221,92],[165,-313],[346,210]]){
      for(let i=0;i<5;i++) stroke(c,oval(x+i*1.6,y,8+i*i*2.8,2+i*2,.024),'#b97d3c30',1.3);
    }
    c.restore();
  }
  function pin(c,x,y,s){
    c.save(); c.translate(x,y); c.scale(s,s);
    fill(c,oval(-3,8,12,8,-.25),'#87562128');
    fill(c,oval(-2,6,8,7),'#6d431e6b');
    fill(c,oval(0,4,6,7),'#8a592c');
    stroke(c,segment(2,3,2,7),'#f0bf77',2);
    fill(c,oval(0,.8,9.8,9.6),'#a16a34');
    const p=oval(0,-1.6,9.4,9.1);
    fill(c,p,wash(c,-2,-10,2,8,'#fff3bd','#f4bc66','#c68037'));
    stroke(c,p,'#86542f',1.8);
    stroke(c,curve([-6,-4],[-4,-9],[3,-10],[6,-6]),'#fff5cb',2.3);
    fill(c,oval(3,-2,1.4,1.3),'#fff6da');
    c.restore();
  }
  function timber(c,shape,withShadow=true){
    const square=shape===1,r=square?442:467;
    const rand=random(48);
    if(withShadow){
      for(let i=1;i<=14;i++){
        c.save();c.translate(-4-i*.48,0); fill(c,outline(square,r+i*.89,21+i*.49),'#75421e04');c.restore();
      }
    }
    const base=outline(square,r,17);
    fill(c,base,wash(c,36,0,964,0,'#c99964','#e8b375','#ce8e4d','#e5b37b','#f2c58a'));
    pencil(c,base,'#99663e',2.8);
    c.save();c.clip(base);
    for(let i=0;i<370;i++){
      let x=rand()*990, y=rand()*960+35;
      stroke(c,segment(x,y,x+rand()*3-1,y+24),i%2?'#84503038':'#ffffdd70',.6+rand()*1.8);
    }
    stroke(c,outline(square,r,12),'#fff1b971',2.2); c.restore();
    const rim=outline(square,r);
    fill(c,rim,wash(c,55,955,792,155,'#dfa960','#f7ce8e','#ffdea1','#ffe6ba'));
    pencil(c,rim,'#9f6c43',2.8);
    stroke(c,outline(square,r-5,0,3),'#fff0bb',4);
    const face=outline(square,r-14,0,51);
    fill(c,face,stops(c.createRadialGradient(562,374,140,500,490,r*1.17),['#fff2d7','#ffedce','#fbe4ba','#ebbc83']));
    pencil(c,face,'#b77e42',2);
    stroke(c,outline(square,r-18),'#fff4d6',3);
    c.save(); c.clip(rim);maple(c,421); texture(c,.126);
    for(let i=0;i<140;i++){
      const a=rand()*TAU, k=square?(Math.sin(a)**12+Math.cos(a)**12)**(-1/12):1;
      const l=(r-13)*k,x=500+Math.sin(a)*l, y=490+Math.cos(a)*l;
      stroke(c,segment(x,y,x+Math.sin(a)*7+3,y+Math.cos(a)*7),'#90522439',.7+rand());
    }
    c.restore();
    if(shape===2||shape===3||shape===4){
      const border=new Path2D();
      boards[shape].slice(shape===4?N:0).forEach(p=>border.lineTo(...p));border.closePath();
      c.save();c.setLineDash([7,8]);stroke(c,border,'#b476404b',2.1);c.restore();
    }
  }
  function heads(c,shape) {
    boards[shape].forEach(([x,y],i)=>pin(c,x,y,(i>=N?.78:1)+Math.sin(i*11)*.045));
  }
  function silk(c,shape,layer,count=Infinity,zoom=1) {
    const path=route(shape,layer.step,layer.knots),color=dyes[layer.color];
    const w=[3.1,4.75,7.3][layer.width]*zoom;
    const list=[];
    for(let j=0;j<Math.min(count,path.length-1);j++) {
      const [x,y]=path[j],[u,v]=path[j+1], f=Math.min(count-j,1);
      list.push(segment(x,y,x+(u-x)*f,y+(v-y)*f));
    }
    c.save();
    c.translate(-1,3.4);
    const shadow=new Path2D();list.forEach(p=>shadow.addPath(p));
    stroke(c,shadow,'#7a4d2238',w+1);
    c.translate(1,-3.4);
    const light=wash(c,170,780,795,178,color[1],color[2],color[1],color[2],color[1]);
    for(let i=0;i<list.length;i++){
      const p=list[i], [x,y]=path[i], [u,v]=path[i+1];
      stroke(c,p,color[0],w);
      stroke(c,p,light,w*.68);
      const d=Math.hypot(u-x,v-y), k=(u-x>v-y?1:-1)*w*.105/d;
      c.translate((v-y)*k,(x-u)*k);
      stroke(c,p,color[3]+'b0',w*.182);
      c.translate((y-v)*k,(u-x)*k);
    }
    c.restore();
  }
  function trace(c,shape,layer,level,reveal,zoom){
    const {step,color}=layer, dye=dyes[color][0];
    const mark=(p,dash=true)=>{
      c.setLineDash(dash?[11*zoom,8*zoom]:[]);
      stroke(c,p,'#fffbedf5',9*zoom);stroke(c,p,dye,4.9*zoom);
      c.setLineDash([]);
    };
    const path=route(shape,step);
    c.save();
    if(shape===0) mark(oval(500,490,412*Math.cos(step*Math.PI/N)));
    else {
      const part=new Path2D(), half=level<36?.34:.17;
      for(let i=0;i<7;i++){
        const n=Math.round(N*i/7), a=boards[shape][n],b=boards[shape][(n+step)%N+(shape===4?N:0)];
        const pt=t=>[a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t];
        part.moveTo(...pt(.5-half));part.lineTo(...pt(.5+half));
      }
      mark(part);
    }
    if(level<4||reveal||(shape!==0&&level<36)){
      mark(segment(...path[0],...path[1]));
      mark(oval(...path[1],17*zoom),false);
    }
    c.restore();
  }
  // A small tied bow marks the starting nail.
  function tie(c,x,y,dye,s=1){
    c.save(); c.translate(x,y);c.scale(s,s);
    const ribbon=new Path2D('M0 1 Q-15 -12 -33 -5 C-47 1 -19 23 0 1 C24 -26 50 -4 26 5 Q14 9 1 2 M-4 1 Q-12 19 -28 19 M3 1 Q9 14 23 17');
    stroke(c,ribbon,dye[0],6.1);stroke(c,ribbon,dye[2],3.6);
    fill(c,oval(-1,1,7,6),dye[1]);stroke(c,oval(-1,1,7,6),dye[0],1.8);
    stroke(c,segment(0,-3,-2,4),dye[3],2);
    c.restore();
  }
  function focus(c,shape,layer,z) {
    const path=route(shape,layer.step,layer.knots), color=dyes[layer.color];
    c.save();c.globalAlpha=.9;const single=segment(...path[0],...path[1]);
    stroke(c,single,'#fff8e5ee',10*z);stroke(c,single,color[0],6*z);stroke(c,single,color[2],3*z);
    c.restore();
    stroke(c,oval(...path[1],18*z),color[0],4*z);
  }
  let cache;
  function draw(canvas,piece,opt={}) {
    const c=ctx(canvas),{shape,layers,active}=piece,size=canvas.width;
    const z=Math.max(1,Math.min(1.55,520/(opt.cssWidth||size)));
    c.clearRect(0,0,1000,1000);
    if(opt.paper){
      c.fillStyle='#fcf2df';c.fillRect(0,0,1000,1000);texture(c,.09);
    }
    if(!opt.simple){
      if(!cache||cache.size!==size||cache.shape!==shape){
        cache={shape,size,wood:surface(size),pins:surface(size)};
        timber(ctx(cache.wood),shape);heads(ctx(cache.pins),shape);
      }
      c.drawImage(cache.wood,0,0,1000,1000);
    }else timber(c,shape);
    const n=boards[shape].length, count=opt.count??n*layers.length;
    layers.forEach((layer,i)=>{
      if(i*n>=count)return;
      c.save();
      if(opt.target && i<active) c.globalAlpha=.38;
      if(opt.hand) c.globalAlpha=.32;
      silk(c,shape,layer,count-i*n,opt.bold||Math.min(1.36,z**.64));
      c.restore();
    });
    if(opt.hand){
      const layer=layers[active], used=layer.knots?.length||0, color=dyes[layer.color];
      const points=route(shape,layer.step,layer.knots);
      silk(c,shape,layer,used,z*1.35);
      for(let i=1;i<=used;i++){
        stroke(c,oval(...points[i],17*z),i===used?'#fffdf0':color[0],5*z);
        if(i===used)stroke(c,oval(...points[i],22*z),color[0],5*z);
      }
    }
    if(opt.target) trace(c,shape,opt.target,opt.level,opt.reveal,z);
    if(opt.focus) focus(c,shape,layers[active],z);
    if(opt.simple)heads(c,shape);else c.drawImage(cache.pins,0,0,1000,1000);
    if(opt.count!=null && opt.shine==null && count<n*layers.length){
      const layer=layers[Math.floor(count/n)], f=count%1, j=Math.floor(count%n);
      const path=route(shape,layer.step,layer.knots);
      const x=(1-f)*path[j][0]+f*path[j+1][0], y=(1-f)*path[j][1]+f*path[j+1][1];
      stroke(c,oval(...path[j+1],17*z),dyes[layer.color][0],3*z);
      // Leave a small, fading ring at the last contact point.
      if(opt.moving){
        stroke(c,oval(...path[j],(12+17*f)*z),dyes[layer.color][1]+Math.floor(200*(1-f)).toString(16).padStart(2,'0'),3.8*z);
      }
      fill(c,oval(x,y,10*z),dyes[layer.color][1]);
      stroke(c,oval(x,y,10*z),'#fff9df',3*z);
    }
    if(opt.bow!==false){
      const idx=opt.count==null?active:Math.min(Math.floor((count-(opt.shine==null?0:.01))/n),layers.length-1);
      const color=dyes[layers[idx].color];
      tie(c,...boards[shape][0],color,z);
      if(opt.shine!=null){
        const [x,y]=boards[shape][0];
        const t=opt.shine;
        c.save();c.globalAlpha=Math.sin(Math.PI*t);
        for(let j=0;j<7;j++){
          const a=(j+1)*Math.PI/8;
          const ray=r=>[x+Math.cos(a)*r*z,y-Math.sin(a)*r];
          const r=26+26*t;
          stroke(c,segment(...ray(r),...ray(r+10+j%2*6)),j%2?color[1]:'#d99431',4*z);
        }
        c.restore();
      }
    }
  }
  // Turned wooden bobbins with cross-wound thread and a loose end.
  function bobbin(c,i,tilt=0,tail=true) {
    const rand=random(92+i),dye=dyes[i];
    c.save(); c.rotate(tilt);
    const ink='#855330', wood=wash(c,-34,0,35,0,'#cb8e50','#fed18e','#ffe3ad','#efbb73','#c5884d');
    function end(y){
      const disk=new Path2D();
      disk.moveTo(-33,y);disk.bezierCurveTo(-30,y-14,31,y-15,33,y);
      disk.lineTo(33,y+6);disk.bezierCurveTo(31,y+21,-32,y+21,-33,y+6);disk.closePath();
      fill(c,disk,wood);stroke(c,disk,ink,1.9);
      const lip=oval(0,y,33,10);
      fill(c,lip,'#ffe3ad');stroke(c,lip,'#9d6233',1.3);
      const arc=new Path2D();arc.ellipse(0,y,29,7,0,.55,2.74);
      stroke(c,arc,'#fff5c2',1.6);
      for(let k=0;k<16;k++){
        const a=rand()*2.6+.3, x=Math.cos(a)*32.3, v=Math.sin(a)*10+y;
        stroke(c,segment(x,v+1,x+rand(),v+3.6),'#8e481c64',.7);
      }
    }
    end(30);
    const core=new Path2D('M-21 -32 L-21 31 Q0 42 21 31 L21 -32Z');
    fill(c,core,wood);stroke(c,core,ink,1.7);
    const bundle=new Path2D('M-28 -22 Q-31 -14 -29 25 Q-27 34 2 34 Q29 34 29 24 Q31 -9 28 -21 Q27 -27 18 -29 L-19 -30 Q-26 -29 -28 -22Z');
    fill(c,bundle,wash(c,-30,0,30,0,dye[0],dye[1],dye[2],dye[2],dye[1],dye[0]));
    c.save(); c.clip(bundle);
    for(let k=0;k<28;k++){
      const y=k*2.35-35;
      stroke(c,curve([-31,y],[0,y+12],[28,y+6],[31,y+1]),k%2?dye[0]+'a8':dye[3]+'94',1.35);
    }
    for(let k=0;k<14;k++){
      const y=rand()*40-26;
      const p=curve([-32,y],[-18,y+10],[12,y+12],[33,y+22]);
      stroke(c,p,dye[0]+'8c',2.7);stroke(c,p,dye[2],1.4);
    }
    for(let k=0;k<4;k++){
      const y=k*4.6+8;
      const p=curve([-29,y],[-10,y+1],[8,y-9],[31,y-21]);
      stroke(c,p,dye[0],3.8);stroke(c,p,dye[2],2.5);
      stroke(c,p,dye[3]+'90',.9);
    }
    texture(c,.09);
    c.restore();stroke(c,bundle,dye[0],1.8);
    end(-36);
    fill(c,oval(0,-36,10,4.5),ink);stroke(c,oval(0,-36,13,5.8),'#dfa160',1.1);
    stroke(c,segment(-5,-34,4,-34),'#be8140',1.1);
    if(tail){
      const p=new Path2D('M-24 14 C-46 30 -32 50 -11 49 Q22 50 33 43');
      stroke(c,p,dye[0],3.1);stroke(c,p,dye[2],1.6);
    }
    c.restore();
  }
  function spool(canvas,i) {
    const c=ctx(canvas,122);
    c.translate(61,60);
    fill(c,oval(-1,46,39,7),'#70482317');
    bobbin(c,i,[.14,-.09,.05,-.17,.08,-.11,.12][i]);
  }
  return {draw,spool,dyes,ctx,surface,bobbin,timber,heads,silk,tie,texture,stroke,fill,oval,curve,random};
})();
