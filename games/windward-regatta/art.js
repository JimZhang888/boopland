const RegattaArt = (() => {
  'use strict';
  const {clamp,rad,wrap,air,flow,sample}=Sea;
  const tan='#665343', teal='#356460', coral='#b44f2f', white='#fffcef', pi=Math.PI;
  const hulls=[['#da7142','#f4a166','#af452b'],['#448d85','#84bfb0','#366960'],['#8576a0','#b3a7c7','#63537e'],['#9a792d','#dcc377','#896722']];
  const frac=n=>n-Math.floor(n);
  const jitter=i=>frac(Math.sin(i*232.351+52.513)*52723.52);
  let p;
  function path(data,fill,stroke,width=1){
    const line=typeof data==='string'?new Path2D(data):data;
    if(fill){p.fillStyle=fill;p.fill(line)}
    if(stroke){p.strokeStyle=stroke;p.lineWidth=width;p.stroke(line)}
  }
  function circle(x,y,r,fill,stroke,width=1,ry=r){
    const q=new Path2D();q.ellipse(x,y,r,ry,0,0,2*pi);path(q,fill,stroke,width);
  }
  function label(txt,x,y,c,size=14){
    p.fillStyle=c;p.font='600 '+size+'px "Segoe UI",sans-serif';p.textAlign='center';p.textBaseline='middle';p.fillText(txt,x,y);
  }
  function arrow(x,y,deg,colour,size=1){
    p.save();p.translate(x,y);p.rotate(deg*rad);p.scale(size,size);
    path('M0 10 L0 -10 M-6 -3 L0 -10 6 -3',null,colour,2.1);p.restore();
  }
  function craft(x,y,h,trim,style,t,v,sail=0){
    const [main,light,dark]=hulls[style];
    p.save();p.translate(x,y);p.rotate(h*rad);
    if(v>1){
      const stretch=Math.min(1.8,v/65);
      p.save();p.scale(.78+.18*stretch,stretch);p.globalAlpha*=.82;
      path('M-7 4 Q-8 12 -20 30 L-11 25 L-3 34 L4 30 L14 32 L12 24 L18 27 Q9 12 6 4Z','#fffff0bb');
      path('M-6 1 Q-10 16 -22 28 M7 3 Q10 20 20 28 M-13 28 L-16 32 M12 30 L15 36',null,white,1.5);
      for(let i=0;i<9;i++){
        const f=frac(i*.12+t*1.4);
        circle((i%2?1:-1)*(6+f*12),13+f*28,1.7*(1-f)+.1,white);
      }
      p.restore();
    }
    if(style!==0)p.scale(.86,.86);else p.scale(1.19,1.19);
    circle(-2,4,11,'#32696741',null,0,19);
    path('M0 -21 Q13 -1 9 16 L0 19 -9 16 Q-13 -1 0 -21Z',white,'#574d42',1.6);
    path('M0 -20 L7 9 L0 17 -7 9 Z',light,tan,.85);
    path('M-7 9 L0 17 7 9 L6 14 L0 17 -6 14Z',main,tan,.75);
    path('M-8 12 L0 7 8 12 M0 6 V-13',null,tan,.95);
    // A curved, folded mainsail opens on the leeward side of the mast.
    p.scale(trim<0?-1:1,1);
    if(sail===1){
      path('M0 -20 Q-33 -23 -24 11 Q-5 -1 0 -20Z','#f7be60','#8b4a27',1.5);
      path('M-7 -20 Q-24 -18 -24 8 Q-18 -10 -7 -20Z','#fff5c7');
      path('M-24 11 L-6 14',null,tan,1.1)
    }
    p.save();
    if(sail===-1)p.scale(.68,.58);
    const w=10+Math.abs(trim)*.086;
    path('M0 -16 Q-'+(w+1)+' -6 -'+w+' 10 L1 6Z',white,tan,1.25);
    path('M0 -15 Q-'+w+' -5 -'+w+' 9 L-'+(w-4)+' 5 Z',main,dark,.75);
    path('M-2 -8 Q-6 -3 -6 1 L0 -1 Z',main);
    path('M2 -14 L9 3 2 1Z','#f8ead1',tan,.85);
    p.restore();
    path('M0 -21 L0 8',null,tan,1.3);
    path('M0 -22 L-9 -19 L0 -17Z',main,dark,.7);
    p.restore();
  }
  function reef(x,y,r,seed){
    p.save();p.translate(x,y);p.scale(r/24,r/24);if(seed%2)p.scale(-1,1);
    circle(0,1,29,'#75b4ac88','#f7f6df',1.3,25);
    path('M-24 2 L-14 -16 -2 -23 14 -17 23 0 20 13 9 21 -11 19 -21 12Z','#a39988','#625849',1.6);
    path('M-23 1 L-13 -15 -2 -21 12 -17 8 -5 -6 0Z','#d8ccb3');
    path('M-22 2 L-6 0 -11 16 -20 12Z','#887e70');
    path('M-6 1 L8 -4 18 11 9 19 -9 18Z','#bdb19c');
    path('M-23 1 L-7 0 8 -5 14 -15 M-7 0 L-11 18 M8 -4 L18 11 M-17 7 L-14 3 M-18 11 L-13 5 M15 2 L19 -1 M16 6 L20 3',null,'#776859',1);
    path('M-29 -5 Q-27 -16 -17 -21 M-17 22 Q-2 29 11 25 M23 17 L27 11',null,white,1.7);p.restore();
  }
  function buoy(x,y,red,t,w){
    p.save();p.translate(x,y);
    const colour=red?'#d6613e':'#4d9680';
    circle(-1,2,11,'#62919488','#fffcefcc',1,5);
    p.translate(0,Math.sin(t*4+x)*.7);
    path('M-8 1 L-5 -9 -2 -11 3 -11 6 -8 8 1 Q2 6 -8 1Z',colour,'#645749',1.3);
    path('M-6 -6 Q-1 -4 6 -6 L7 -3 Q1 0 -7 -3Z',white);
    path('M0 -11 L0 -23',null,tan,1.6);
    p.scale(w>0?-1:1,1);
    path('M0 -24 Q5 -26 13 -22 L0 -17Z',colour,tan,.9);
    p.restore();
  }
  function gate(g,y,i,active,t,w){
    p.save();p.translate(g.x,y);if(!active)p.globalAlpha=.55;
    p.setLineDash([6,4]);
    path('M-'+g.w+' 0H'+g.w,null,'#4f817c',2.5);
    p.setLineDash([]);
    if(g.final){
      const dx=2*g.w/20;
      for(let a=0;a<20;a++)for(let b=0;b<2;b++){
        p.fillStyle=(a+b)%2?'#415952':white;p.fillRect(-g.w+a*dx,(b-1)*dx,dx+.3,dx+.2);
      }
    }
    buoy(-g.w,0,true,t,w);buoy(g.w,0,false,t,w);
    if(i>=0){
      circle(0,-18,12,active?teal:white,white,1.6);
      label(i+1,0,-18,active?white:teal);
    }else label('✓',0,-16,teal,19);
    p.restore();
  }
  function compass(canvas,wind,h){
    p=canvas.getContext('2d');p.clearRect(0,0,200,200);
    p.save();p.translate(100,100);p.scale(2,2);circle(0,0,47,'#fffbef','#948c7e',1.5);
    for(let i=0;i<24;i++){
      p.rotate(pi/12);path(i%3?'M0 -42 V-39':'M0 -43 V-35',null,i%3?'#bdbaa7':teal,1.5);
    }
    p.rotate(wind*rad);
    const q=new Path2D();q.moveTo(0,0);q.arc(0,0,42,-2.14,-1);q.closePath();path(q,'#e097675e');
    arrow(0,0,180,teal,2.8);p.rotate((h-wind)*rad);
    path('M-7 -30 L0 -45 7 -30 0 -32Z','#df764a',tan,1.3);
    p.restore();
  }
  function viewport(canvas){
    const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(window.devicePixelRatio||1,2);
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
      canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    }
    const scale=Math.min(w/400,h/314);
    return {w,h,d,scale,left:(w-scale*400)/2,base:h*.8/scale};
  }
  function draw(canvas,c,b,bots,ghost,t){
    const {w,h,d,scale,left,base}=viewport(canvas);
    if(!scale)return;
    const top=b.y+base,screen=y=>top-y,ph=h/scale;
    p=canvas.getContext('2d');p.setTransform(d,0,0,d,0,0);
    p.fillStyle='#c0dcd8';p.fillRect(0,0,w,h);
    p.translate(left,0);p.scale(scale,scale);p.lineCap='round';p.lineJoin='round';
    const water=p.createLinearGradient(0,0,400,0);
    for(const [pos,tint] of [[0,'#b9d9d7'],[.09,'#cee6e1'],[.52,'#dcece4'],[.91,'#cde4e1'],[1,'#b9d9d7']])water.addColorStop(pos,tint);
    p.fillStyle=water;p.fillRect(0,0,400,ph);
    for(let j=Math.floor((top-ph)/54);j<=Math.ceil(top/54);j++){
      for(let i=0;i<6;i++){
        const f=j*137+i*19;
        const x=i*69+jitter(f)*52,y=screen(j*54+32*jitter(f+.6));
        p.save();p.translate(x+Math.sin(t*.92+f)*1.7,y);p.scale(.8+jitter(f+2),.9);
        path('M-7 1 Q-2 3 1 0 Q4 2 8 1',null,i%3?'#75aba96b':'#fffef5da',1.2);p.restore();
      }
    }
    for(const x of [5,395]){
      p.setLineDash([2,9]);path('M'+x+' 0 V'+ph,null,'#7ca5a0',1.5);p.setLineDash([]);
    }
    for(const s of c.streams){
      const y=screen(s.y);if(y<-80||y>ph+80)continue;
      const sign=Math.sign(s.r);
      circle(s.x,y,87,'#80b4cf57','#709eb7',1,59);
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
        arrow(s.x+sign*(i*38+frac(t*.65)*26-13),y+j*23,90*sign,'#477e9e9e',.73);
    }
    for(const g of c.gusts){
      const y=screen(g.y);if(y<-120||y>ph+120)continue;
      p.setLineDash([3,6]);
      circle(g.x,y,g.r,'#f9df8a66','#ceab57',1.2,g.r*1.65);p.setLineDash([]);
      for(let j=-1;j<2;j++){
        const yy=j*34+(frac(t*.9)-.5)*16;
        p.save();p.translate(g.x,y+yy);p.rotate((air(c,g.y-yy)+180)*rad);
        path('M-9 1 L0 -7 9 1 M-9 8 L0 0 9 8',null,'#bb8a36',2);p.restore();
      }
    }
    for(let j=Math.floor((top-ph)/130);j<=Math.ceil(top/130);j++){
      for(const x of [30,370]){
        const w=air(c,j*130);
        arrow(x,screen(j*130+63),w+180,'#639997',.85);
      }
    }
    if(ghost){
      const trail=new Path2D();
      for(const [x,y] of ghost.trail)if(y<top+10&&y>top-ph-10)trail.lineTo(x,screen(y));
      p.setLineDash([2,6]);path(trail,null,'#92681fa3',2.8);p.setLineDash([]);
    }
    c.rocks.forEach((r,i)=>{const y=screen(r.y);if(y>-55&&y<ph+55)reef(r.x,y,r.r,i)});
    c.gates.forEach((g,i)=>{
      const y=screen(g.y);
      if(y>-30&&y<ph+40)gate(g,y,i<b.n?-1:i,b.n===i,t,air(c,g.y));
      if(b.n===i&&y<2)arrow(g.x,13,0,teal,.88);
    });
    const wind=air(c,b.y);
    if(!b.done){
      const ang=(wind-90)*rad,q=new Path2D();
      q.moveTo(b.x,base);q.arc(b.x,base,61,ang-.53,ang+.53);q.closePath();
      path(q,'#bd543126','#bd543139');
      if(!b.miss){
        const line=Sea.preview(c,b),q=new Path2D(),ink=line.danger?coral:teal;
        q.moveTo(b.x,base);
        for(const [x,y] of line.points)q.lineTo(x,screen(y));
        p.setLineDash([2,6]);path(q,null,ink+'9c',1.9);p.setLineDash([]);
        if(line.ok)circle(line.x,screen(line.y),5,teal,white,1.5);
        else if(line.danger)label('×',line.x,screen(line.y),coral,22);
      }
      const r=clamp(82-b.v*.28,50,78);
      const a=b.target*rad;
      p.save();p.translate(b.x,base);p.rotate(a);
      const ink=Math.abs(wrap(b.target-wind))<30?coral:teal;
      p.setLineDash([4,5]);path('M0 -32 V-'+r,null,ink,1.7);p.setLineDash([]);
      arrow(0,-r+7,0,ink,.75);p.restore();
    }
    bots.forEach((r,i)=>{
      const [x,y,h]=sample(r,b.time);
      craft(x,screen(y),h,wrap(air(c,y)-h)*.4,i+1,t,b.time>0&&b.time<r.time?64:0);
    });
    if(ghost&&b.time>0&&b.time<ghost.time){
      const [x,y,h]=sample(ghost,b.time);
      p.save();p.globalAlpha=.56;craft(x,screen(y),h,wrap(air(c,y)-h)*.4,3,t,0);p.restore();
    }
    if(b.flash)circle(b.x,base,26+(1-b.flash/.72)*34,null,'#fffdf2',2);
    if(b.stun)circle(b.x,base,22,null,coral,1.5);
    craft(b.x,base,b.h,b.trim,0,t,b.done?0:b.v,b.sail);
    if(b.frames===0)label('▼',b.x,base-39,coral,15);
  }
  function route(canvas,c,b,old){
    p=canvas.getContext('2d');p.save();p.scale(2,2);
    p.fillStyle='#e2eeea';p.fillRect(0,0,320,116);
    const x=y=>10+y/c.gates.at(-1).y*300,y=x=>7+x*.25;
    for(const g of c.gates){
      path('M'+x(g.y)+' '+y(g.x-g.w)+' V'+y(g.x+g.w),null,'#779182',1.2);
      for(const s of [-1,1])circle(x(g.y),y(g.x+s*g.w),2,s===1?teal:coral);
    }
    for(const r of c.rocks)circle(x(r.y),y(r.x),r.r*.2,'#998e76');
    for(const r of [old,b]){
      if(!r)continue;
      const q=new Path2D();
      for(const [bx,by] of r.trail)q.lineTo(x(by),y(bx));
      if(r===old)p.setLineDash([2,2]);else p.setLineDash([]);
      path(q,null,r===old?'#ac8327':coral,1.8);
    }
    p.restore();
  }
  return {compass,draw,route,viewport};
})();
