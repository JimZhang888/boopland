/* Every painted layer uses the same moving rim, including the tiny jar previews. */
const SlimeArt = (() => {
  'use strict';
  const tau = Math.PI * 2;
  const { sin, cos, abs, hypot, max } = Math;
  const colors = [
    ['#fff0cf','#ffc2ad','#f4828d','#c95876','#994f58','#ffca66'],
    ['#f9ffd5','#a6eadb','#51c6bd','#3b8e96','#407478','#95e997'],
    ['#ffebef','#d7b8f4','#a28ae3','#795ab7','#6a548c','#f79ec3'],
    ['#fffac6','#ffdf8e','#ffae4d','#d67742','#97562d','#ff8d77'],
    ['#ecfffc','#b0e3fa','#70b3ea','#4b7cc8','#506c94','#b8a2ed'],
    ['#fff0fb','#ffbed8','#ee80b8','#c55896','#965373','#f9a988']
  ];
  const candy = ['#ffde67','#ff938b','#fff6d3','#91e6d8','#c2adfa'];
  const texture = document.createElement('canvas');
  texture.width = texture.height = 256;
  const ink = texture.getContext('2d'), grains = ink.createImageData(256,256);
  for(let i=0;i<grains.data.length;i+=4){
    const light = Math.random() > .5;
    grains.data[i] = light?255:96;
    grains.data[i+1] = light?252:51;
    grains.data[i+2] = light?225:34;
    grains.data[i+3] = Math.random() * (light?32:16);
  }
  ink.putImageData(grains,0,0);
  function fill(c, paint, line, width = 1) {
    if(paint) { c.fillStyle=paint; c.fill(); }
    if(line) { c.strokeStyle=line; c.lineWidth=width; c.stroke(); }
  }
  function oval(c,x,y,w,h,paint,line,width,tilt=0) {
    c.beginPath(); c.ellipse(x,y,w,h,tilt,0,tau); fill(c,paint,line,width);
  }
  function path(c,d,paint,line,w=1) {
    const p=new Path2D(d);
    if(paint){ c.fillStyle=paint; c.fill(p); }
    if(line){ c.strokeStyle=line; c.lineWidth=w; c.stroke(p); }
  }
  function grad(g,...stops) {
    stops.forEach((color,i)=>g.addColorStop(i/(stops.length-1),color));
    return g;
  }
  function sparkle(c,x,y,s,color) {
    c.save(); c.translate(x,y); c.scale(s,s);
    path(c,'M0 -1Q.07 -.08 .82 0Q.07 .08 0 1Q-.08 .08 -.82 0Q-.08 -.08 0 -1',color);
    c.restore();
  }
  function charm(c,x,y,type,r,angle,color) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(r/10,r/10);
    const outline='#895744a8';
    if(type===0) {
      path(c,'M-1 -9Q0 -11 1 -9L4 -4 9 -3Q11 -3 9 -1L6 3 6 9Q6 10 4 9L0 7 -5 9Q-7 10 -6 7L-6 3 -10 -1Q-11 -3 -9 -3L-4 -4Z','#ffe076',outline,1.1);
      path(c,'M-6 -1 -2 -2 0 -6',null,'#fff5bb',1.7);
    } else if(type===1) {
      path(c,'M0 9C-20 -4 -6 -13 0 -6C7 -13 19 -3 0 9Z','#ff8894',outline,1.15);
      oval(c,-4,-4,2.5,1.5,'#ffe3cd',null,1,-.6);
    } else if(type===2){
      for(let i=0;i<6;i++){
        c.rotate(tau/6);
        oval(c,0,-5.8,3.35,4.7,'#fff9df',outline,.8);
      }
      oval(c,0,0,4,4,'#ffcb52',outline,1);
      oval(c,-1,-1.5,1.4,1,'#fff4aa');
    } else {
      path(c,'M-4 0L4 0',null,outline,8);
      path(c,'M-4 0L4 0',null,color,6);
      path(c,'M-4 -1.7L1 -1.7',null,'#fff9ddbb',1.5);
    }
    c.restore();
  }
  function tool(canvas,key,i){
    canvas.width=canvas.height=160;
    const c=canvas.getContext('2d'); c.scale(2.5,2.5); c.lineJoin=c.lineCap='round';
    if(key==='colors') {
      const p=colors[i];
      oval(c,32,51,18,3,'#97572f20');
      path(c,'M10 34C11 25 16 12 30 12S50 18 52 30C61 44 50 49 34 49Q5 51 10 34Z',
        grad(c.createLinearGradient(25,10,33,53),p[0],p[1],p[2],p[3]),p[4],1.3);
      path(c,'M14 39Q24 48 43 43Q55 40 51 32',null,'#fff1bd99',2);
      oval(c,23,21,6.5,3.1,'#fffef8',null,1,-.55);
      oval(c,32,17,2.3,1.8,'#fffae6');
      sparkle(c,46,32,5,'#fff9d9');
    } else {
      oval(c,32,34,23,20,'#e9dbc6','#a48a70',1.3);
      oval(c,32,31,23.3,20,'#fff3ce','#a48a70',1.3);
      oval(c,32,31,20,16.8,'#f7e4cd','#c2ad8c',.9);
      [[23,28,10,-.28],[39,36,9,.3],[27,40,5,-.7],[40,21,6,.25],[46,29,3,-.1]].forEach(([x,y,s,a],k)=>charm(c,x,y,i,s,a,candy[(k+1)%5]));
    }
  }
  // Warp a point on the gel by how close it is to the fingertip and the pulled edge.
  function map(x,y,fx) {
    const {dx,dy,gx,gy,wave}=fx;
    const length=hypot(dx,dy);
    const dot=length ? (x*dx/139 + y*dy/102)/length : 0;
    const forward=Math.pow(max(0,Math.min(dot,1)),4);
    const contact=Math.exp(-(((x-gx)/86)**2+((y-gy)/83)**2));
    const interior=max(0,1-(x/139)**2-(y/103)**2);
    const k=.06+.94*max(.21*(dot+1)+.19*contact*interior,forward);
    const lift=wave+.015*sin(2.6*fx.t);
    return [x*(1-lift*.65)+dx*k,y*(1+lift)+dy*k];
  }
  function rimPoint(t,scale,fx) {
    const r=scale*(1+.046*sin(t*3+.1)+.025*sin(5*t-1.5)+.022*cos(7*t+.2)+.014*sin(2*t+2*fx.t));
    let x=139*r*cos(t)*(1+.105*sin(t)), y=105*r*sin(t);
    if(y>30) y-=.0025*(y-30)**2;
    return map(x,y,fx);
  }
  function rim(c,fx,r,from=0,to=tau){
    c.beginPath();
    const n=Math.ceil((to-from)*20);
    for(let i=0;i<=n;i++) {
      const t=from+(to-from)*i/n;
      const [x,y]=rimPoint(t,r,fx);
      if(i===0)c.moveTo(x,y);else c.lineTo(x,y);
    }
    if(to-from>=tau-.001)c.closePath();
  }
  function shimmer(c,fx,a,b,s,w,paint) {
    c.beginPath();
    for(let j=0;j<2;j++)for(let i=0;i<=22;i++){
      const k=(j?22-i:i)/22;
      const r=s+(j?-1:1)*w*Math.pow(sin(Math.PI*k),.6);
      const [x,y]=rimPoint(a+(b-a)*k,r,fx);
      if(j===0&&i===0)c.moveTo(x,y);else c.lineTo(x,y);
    }
    c.closePath(); fill(c,paint);
  }
  function marble(c,fx,p,mix) {
    const intensity=1-mix*.83;
    c.save();
    c.globalAlpha=intensity;
    const swirl=sin(fx.t)*.18 + mix*3 + fx.dx/180;
    for(let i=0;i<4;i++){
      c.beginPath();
      for(let j=0;j<=84;j++) {
        const a=j/84, radius=.05+a*1.29, t=a*6+Math.PI*.5*i+swirl;
        const x=cos(t)*radius*130,y=sin(t)*radius*91;
        const [u,v]=map(x,y,fx);
        if(j)c.lineTo(u,v);else c.moveTo(u,v);
      }
      fill(c,null,i%2?p[5]+'9d':'#fffde787',i%2?21:16);
      fill(c,null,i%2?p[0]+'88':'#fffdf199',2);
    }
    c.restore();
  }
  function expression(c,fx) {
    const [x,y]=map(0,1,fx);
    c.save(); c.translate(x,y); c.rotate(Math.max(-.17,Math.min(.17,fx.dy*.0015+fx.dx*.0008)));
    const dark='#633e3b', closed=fx.squeeze||fx.t%4.7>.974*4.7;
    for(let side of [-1,1]) {
      c.save(); c.scale(side,1);
      oval(c,46,10,13,6,'#f2697980',null,1,-.07);
      for(let i=0;i<3;i++)path(c,'M'+(42+4*i)+' 8l-2 4',null,'#c2535f91',1.2);
      if(closed) path(c,'M24 0 Q30 -9 37 0',null,dark,3.7);
      else {
        oval(c,30,-3,5.5,7.6,dark);
        oval(c,30-1.2*side,-6.1,2,2.3,'#fff4db');
        oval(c,31,1,1.2,1,'#eba888');
      }
      c.restore();
    }
    if(hypot(fx.dx,fx.dy)>56) oval(c,0,7,5,6,'#95504e',dark,1.7);
    else if(fx.squeeze){
      path(c,'M-9 3Q0 6 9 3C8 18 -7 17 -9 3Z','#c9635b',dark,2);
      oval(c,0,11,4,1.6,'#ffa399');
    }else path(c,'M-8 4Q0 14 8 4',null,dark,2.8);
    c.restore();
  }
  function liquid(c,recipe,fx) {
    const p=colors[recipe.color];
    const x=fx.dx*.25,y=fx.dy*.19;
    const shadow=grad(c.createRadialGradient(0,0,10,0,0,163),'#a45a4980','#99533b3b','#b0734400');
    c.save(); c.translate(x*.7,74+y*.5); c.scale(1,.26);
    oval(c,0,0,163,164,shadow); c.restore();
    c.save(); c.translate(-2,7); rim(c,fx,1.01); fill(c,'#99513f12'); c.restore();
    c.save();
    rim(c,fx,1);
    fill(c,grad(c.createLinearGradient(-16,-112,15,114),p[0],p[1],p[2],p[3]));
    c.clip();
    marble(c,fx,p,recipe.mix);
    oval(c,x-17,y-31,200,198,grad(c.createRadialGradient(x-17,y-31,21,x-17,y-31,151),p[0]+'ac',p[1]+'50',p[4]+'54'));
    // Softly shaded rolled edge and reflected paper light.
    for(const [size,tint] of [[41,p[3]+'26'],[23,p[3]+'39'],[13,p[1]+'ac'],[5,'#fff9cc83']]){
      rim(c,fx,1); fill(c,null,tint,size);
    }
    shimmer(c,fx,.08,2.98,.86,.059,p[5]+'70');
    shimmer(c,fx,.2,1.12,.86,.018,'#fff4b4af');
    shimmer(c,fx,1.38,2.6,.84,.029,'#fff5c8b0');
    shimmer(c,fx,2.78,3.65,.86,.031,'#fffbed88');
    shimmer(c,fx,3.34,5.72,.875,.069,'#fff9e582');
    shimmer(c,fx,5.66,6.4,.9,.02,'#fffbe5b3');
    // Tiny air pockets stay embedded while the gel moves.
    for(let i=1;i<36;i++){
      const a=i*2.398, r=.35+.51*((i*17)%36)/36;
      const [ax,ay]=map(cos(a)*r*139,sin(a)*r*94,fx);
      const s=1+i%4;
      if(i%4)oval(c,ax,ay,s*.61,s*.61,i%3?'#fff7cfad':p[3]+'58');
      else {
        oval(c,ax,ay,4.2,4,'#fff6e24d',p[4]+'69',.75);
        oval(c,ax-1.4,ay-1.5,1.6,1.2,'#ffffe9');
      }
    }
    for(let i=0;i<recipe.bits.length;i++){
      const b=recipe.bits[i], m=recipe.mix;
      const [u,v]=map(b.x+(b.tx-b.x)*m,b.y+(b.ty-b.y)*m,fx);
      const r=b.r*(1+.025*sin(fx.t+i));
      oval(c,u+.7,v+2,r*.75,r*.77,p[4]+'4d');
      charm(c,u,v,b.type,r,b.a+m*2.7+fx.dx*.003,candy[i%5]);
      if((i%4===0))sparkle(c,u+3,v-4,3+2*sin(fx.t*3+i),'#ffffed');
    }
    const pat=c.createPattern(texture,'repeat');
    pat.setTransform(new DOMMatrix().scale(.58));
    c.fillStyle=pat; c.fillRect(-500,-500,1000,1000);
    shimmer(c,fx,3.43,4.19,.79,.067,'#fffef5ed');
    shimmer(c,fx,4.23,4.48,.79,.039,'#fffff6e6');
    shimmer(c,fx,4.77,5.28,.89,.024,'#fffff7c4');
    shimmer(c,fx,5.6,6.28,.827,.037,'#fff3e391');
    shimmer(c,fx,1.71,2.12,.934,.017,'#fff3e3e2');
    for(const [a,d,s] of [[3.19,.785,5],[3.32,.79,2.5],[4.55,.785,3.4],[5.43,.77,5],[.54,.76,3]]){
      const [hx,hy]=rimPoint(a,d,fx);
      oval(c,hx,hy,s*1.15,s,'#fffcf2ed');
    }
    expression(c,fx);
    c.restore();
    rim(c,fx,1); fill(c,null,p[4],1.35);
    rim(c,fx,1.011,1.35,2.94); fill(c,null,p[4]+'8e',.7);
    rim(c,fx,1.012,3.54,4.83); fill(c,null,p[4]+'6f',.65);
    for(const [a,d,s] of [[5.48,.92,11],[2.69,.78,8],[.68,.69,6]]){
      const [hx,hy]=rimPoint(a,d,fx);
      sparkle(c,hx,hy,s*(1+.19*sin(fx.t*4+a)),'#ffffed');
    }
  }
  function bubble(c,x,y,r,color) {
    if(r<.5)return;
    const p=colors[color];
    c.save(); c.translate(x,y); c.scale(r/20,r/20);
    oval(c,0,3,19,18,p[4]+'59');
    oval(c,0,0,19.6,19.5,grad(c.createRadialGradient(-5,-8,1,0,0,21),'#fffff2ed',p[0]+'e6',p[1]+'e9',p[2]),p[4],1.15);
    path(c,'M-16 -3Q-10 -19 4 -15',null,'#fffef4',2.2);
    path(c,'M2 16 Q12 14 14 7',null,'#fff6c9',2);
    oval(c,-6,-6,5.9,3.1,'#ffffff',null,1,-.6);
    oval(c,4,-9,2.2,2,'#fff');
    c.restore();
  }
  function dent(c,x,y,r,color,alpha) {
    c.save(); c.globalAlpha=alpha;
    const p=colors[color];
    oval(c,x,y,r,r*.78,grad(c.createLinearGradient(x,y-r*.8,x,y+r*.8),p[4]+'ba',p[3]+'4d',p[1]+'d5','#fff4cf'));
    c.restore();
  }
  function finger(c,x,y,alpha=1,angle=-.73) {
    c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=alpha;
    const edge='#895644', skin=grad(c.createLinearGradient(23,-10,25,48),'#fff2d8','#ffd8ad','#f4ae8b');
    const hand='M0 0Q-1 -9 11 -10L47 -12Q67 -17 77 -11L91 -8L94 32Q85 32 75 40C69 47 53 50 47 43Q38 42 38 33Q29 29 34 18Q28 15 31 9L10 9Q1 9 0 0Z';
    c.save(); c.translate(-2,3);path(c,hand,'#87403f23');c.restore();
    path(c,hand,skin,edge,1.55);
    path(c,'M31 9Q34 2 47 6M34 18Q39 15 49 19M38 33Q43 28 52 32M47 43Q50 40 55 41M22 -7L23 -4M26 -7L26 -5',null,'#b47058',1.15);
    path(c,'M5 -3Q7 -8 16 -6Q19 -3 16 2Q6 5 5 -3Z','#fff4e1','#c38668',.84);
    path(c,'M37 9Q45 6 49 11M40 22Q44 19 50 23M45 35Q50 32 54 35',null,'#ffefd2',2.4);
    path(c,'M86 -13Q95 -18 104 -13Q108 9 105 36Q97 42 86 36Q84 11 86 -13Z','#a6c49b','#697851',1.6);
    path(c,'M90 -9Q97 -11 101 -10M90 -4L101 -5M90 2L101 1M90 8L101 7M90 14L101 13M90 20L101 19M90 26L101 25M90 32L101 31',null,'#68895d',1);
    path(c,'M87 -12L87 21',null,'#f9f7d3',1.45);
    c.restore();
  }
  function draw(c,recipe,fx={t:0,dx:0,dy:0,gx:0,gy:0,wave:0}) {
    c.lineCap=c.lineJoin='round';
    liquid(c,recipe,fx);
    for(const d of fx.dents||[]){
      const [x,y]=map(d.x,d.y,fx);
      dent(c,x,y,d.r*(1+d.age*.48),recipe.color,max(0,1-d.age));
    }
    for(const b of fx.bubbles||[]){
      if(b.pop||!b.links)continue;
      for(const j of b.links){
        const a=fx.bubbles[j];
        if(a.pop||a.size<=0)continue;
        const d='M'+b.x+' '+b.y+'L'+a.x+' '+a.y;
        path(c,d,null,'#9c594eb3',9);
        path(c,d,null,'#ffdc78',6);
        path(c,d,null,'#fff7cf',2);
      }
    }
    for(const b of fx.bubbles||[]){
      if(b.pop)continue;
      bubble(c,b.x,b.y,b.r*b.size,recipe.color);
      if(b.links&&b.size>0)charm(c,b.x,b.y+1,recipe.bits.at(-1)?.type??0,13*b.size,.1,'#fd9986');
    }
    for(const f of fx.flecks||[]){
      const a=f.age;
      c.globalAlpha=max(0,1-a*a);
      if(f.type===-1) sparkle(c,f.x,f.y,f.r*(1-a*.6),f.tint);
      else if(f.type===-2)oval(c,f.x,f.y,f.r,f.r*.95,f.tint,'#ae7d6460',.7);
      else charm(c,f.x,f.y,f.type,f.r,a*5,f.tint);
    }
    c.globalAlpha=1;
    if(fx.guide)finger(c,...fx.guide);
  }
  return {count:colors.length,draw,tool,map};
})();
