(() => {
  'use strict';
  if(!window.HareField||!window.HareArt)return;
  const {W,H,gear,clamp}=HareField, {art}=HareArt, PI=Math.PI, tau=2*PI;
  const spot=(x,y,wide)=>wide?{x:H-y,y:x}:{x,y};
  function sprite(c,key,x,y,size,angle=0,flip=false,v=1){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(flip?-1:1,v);
    c.drawImage(art[key],-size/2,-size/2,size,size);c.restore();
  }
  function disc(c,x,y,r,color,stroke='',width=1){
    c.beginPath();c.arc(x,y,r,0,tau);
    if(color){c.fillStyle=color;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function line(c,x,y,X,Y,color,w){
    c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
  }
  function shadow(c,x,y,r){
    c.save();c.translate(x,y);c.scale(1,.29);
    let g=c.createRadialGradient(0,0,0,0,0,r);
    g.addColorStop(0,'#95634442');g.addColorStop(.63,'#99613525');g.addColorStop(1,'#aa6f4400');
    disc(c,0,0,r,g);c.restore();
  }
  function gleam(c,x,y,r,col){
    c.save();c.translate(x,y);c.scale(r,r);
    c.fillStyle=col;c.fill(new Path2D('M0 -1.35 Q.12 -.11 1 0 Q.14 .07 0 1.35 Q-.14 .07 -1 0 Q-.12 -.11 0 -1.35'));
    c.restore();
  }
  function chain(c,p,q,len,hot){
    const dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);
    const slack=clamp((len-d)*.5,2,24);
    const n=Math.ceil(Math.max(d,len*.5)/10);
    let x=p.x,y=p.y;
    for(let i=1;i<=n;i++){
      const t=i/n,X=p.x+dx*t,Y=p.y+dy*t+slack*4*t*(1-t);
      c.save();c.translate((x+X)/2,(y+Y)/2);c.rotate(Math.atan2(Y-y,X-x));
      const l=Math.hypot(X-x,Y-y)/2;
      c.lineWidth=2;c.strokeStyle=hot?'#985127':'#745744';
      c.beginPath();c.ellipse(0,0,l+1.1,i%2?2.9:1.3,0,0,tau);c.stroke();
      line(c,-l+1,-1,l-1,-1,hot?'#ffdf78':'#e0b575',1.3);
      c.restore();x=X;y=Y;
    }
  }
  function fieldPaper(canvas,wide){
    const w=wide?H:W,h=wide?W:H;
    let layer=document.createElement('canvas');layer.width=canvas.width;layer.height=canvas.height;
    const c=layer.getContext('2d');c.scale(layer.width/w,layer.height/h);
    c.fillStyle='#fff8e9';c.fillRect(0,0,w,h);
    let seed=288;
    function rand(){seed=(Math.imul(seed,48271)>>>0);return seed/4294967296}
    for(let i=0;i<9200;i++){
      let x=w*rand(),y=h*rand();
      line(c,x,y,x+rand()*2,y+.3,'#b18b5230',.2+rand()*.45);
    }
    c.lineWidth=1.7;c.strokeStyle='#b0926b';
    c.beginPath();c.roundRect(1,1,w-2,h-2,[18,15,17,16]);c.stroke();
    c.strokeStyle='#d3b78d';c.lineWidth=.95;c.setLineDash([4,5]);
    c.beginPath();c.roundRect(7,7,w-14,h-14,12);c.stroke();
    for(const x of [13,w-13])for(const y of [13,h-13])gleam(c,x,y,4,'#c29967');
    return layer;
  }
  function streak(c,trail,wide,r){
    if(trail.length<2)return;
    let prev;
    for(let i=0;i<trail.length;i++){
      const t=trail[i],p=spot(t.x,t.y,wide);
      if(prev&&t.hot){
        const k=i/trail.length;
        c.globalAlpha=k*.35;
        line(c,prev.x,prev.y,p.x,p.y,'#ffb23c',r*1.5*k);
        c.globalAlpha=k*.75;
        line(c,prev.x,prev.y,p.x,p.y,'#f9ac36',r*.49*k);
        line(c,prev.x,prev.y,p.x,p.y,'#fff09e',r*.26*k);
        if(i%3===0)gleam(c,p.x+11*Math.sin(i*7),p.y+16*Math.cos(i*3),5*k,'#f5a434');
        c.globalAlpha=1;
      }
      prev=p;
    }
  }
  function drawMob(c,e,s,wide,now,reduced){
    const {x,y}=spot(e.x,e.y,wide), bob=reduced?0:Math.sin(now*4+e.phase);
    const guard=e.k==='G'||e.k==='A';
    const size=e.k==='K'?65:guard?51:49;
    c.save();
    if(s.spawn>0){
      c.setLineDash([3,4]);disc(c,x,y,24+16*s.spawn,'','#b66744',2);
      c.setLineDash([]);c.globalAlpha=1-.66*s.spawn;
    }
    shadow(c,x,y+size*.38,size*.52);
    if(guard){
      disc(c,x,y,26,'#e0796319','#b34f3c',1.8);
      line(c,x-10,y+26,x+10,y+26,'#b34f3c',4.2);
      line(c,x-9,y+25,x+5,y+25,'#eb8a60',1.3);
    }
    if(e.mode===1){
      const distance=e.range;
      const end=spot(e.x+distance*e.ux,e.y+distance*e.uy,wide);
      const dx=end.x-x,dy=end.y-y,tx=clamp(end.x,9,(wide?H:W)-9),ty=clamp(end.y,9,(wide?W:H)-9);
      line(c,x,y,end.x,end.y,'#dc563224',18);
      c.setLineDash([7,6]);line(c,x,y,end.x,end.y,'#b4442e',2.2);c.setLineDash([]);
      disc(c,x,y,25+e.clock*10,'','#bc4937',2.5);
      c.save();c.translate(tx,ty);c.rotate(Math.atan2(dy,dx));
      line(c,-8,-5,0,0,'#b4442e',2);line(c,-8,5,0,0,'#b4442e',2);c.restore();
    }
    if(e.wait>.15)c.globalAlpha*=.44;
    sprite(c,e.k,x,y-(guard?1:2+2*bob),size,guard?0:bob*.06,false,1+bob*.025);
    if(e.k==='A'||e.k==='K'){
      const dots=e.k==='K'?3:2;
      for(let j=0;j<dots;j++)disc(c,x+(j-(dots-1)/2)*10,y+size*.4,4.05,j<e.hp?'#ffbc53':'#fff7dc','#874335',1.6);
    }
    c.restore();
  }
  function effects(c,fx,wide,time){
    for(const e of fx){
      const t=clamp((time-e.at)/e.life,0,1);
      if(t>=1||t<0)continue;
      let {x,y}=spot(e.x,e.y,wide);
      c.save();c.translate(x,y);c.globalAlpha=Math.min(1,(1-t)*2);
      if(e.kind==='hit'||e.kind==='crack'){
        if(e.kind==='hit'){
          sprite(c,e.k,Math.cos(e.a)*t*39,-t*56-12*Math.sin(t*PI),45*(1-t),e.a*t);
        }
        for(let i=0;i<8;i++){
          const a=i*PI/4+.26,l=(23+34*Math.sqrt(t))*(i%2 ? 0.9:1.12);
          let dx=Math.cos(a),dy=Math.sin(a);
          if(i%2)gleam(c,dx*l,dy*l,11*(1-t),'#eb8f36');
          else line(c,dx*(l-12),dy*(l-12),dx*l,dy*l,i%4?'#f4a433':'#db7442',3*(1-t));
        }
        if(e.n>1&&e.kind==='hit'){
          c.textAlign='center';c.font='bold 25px Georgia';c.lineWidth=4;
          let X=clamp(x,24,(wide?H:W)-24)-x,Y=clamp(y-27-t*27,29,(wide?W:H)-12)-y;
          c.strokeStyle='#fffbdf';c.strokeText('×'+e.n,X,Y);c.fillStyle='#a5462a';c.fillText('×'+e.n,X,Y);
        }
      }else{
        sprite(c,'heart',0,-t*44,24*(1-t),t*.6);
        disc(c,0,0,19+t*32,'','#c04e3b',3*(1-t));
      }
      c.restore();
    }
  }
  function gesture(c,p,now,reduced){
    const f=reduced ? 0.48:(now*.56)%1;
    const x=p.x-50,y=p.y+83;
    c.save();c.translate(x,y);
    const route=new Path2D('M-16 2 Q47 15 61 -34 Q65 -45 85 -49');
    c.setLineDash([4,6]);c.strokeStyle='#8c7056';c.lineWidth=2.25;c.stroke(route);
    c.setLineDash([]);line(c,85,-49,74,-54,'#8c7056',2.2);line(c,85,-49,79,-39,'#8c7056',2.2);
    const t=Math.min(1,f*1.3);
    c.globalAlpha=f>.78?(1-f)/.22:1;
    let dx=-16+101*t,dy=2+Math.sin(t*5)*6-51*t*t;
    disc(c,dx,dy,10,'#edab5755','#ac7041',1.6);
    sprite(c,'hand',dx+8,dy+14,45,-.14);c.restore();
  }
  function paint(c,s,opt={}){
    const {wide=false,trail=[],fx=[],reduced=false,now=s.t,guide=false}=opt;
    const a=s.rabbit,b=s.ball,p=spot(a.x,a.y,wide),q=spot(b.x,b.y,wide),g=gear[s.tool];
    const speed=Math.hypot(a.vx,a.vy);
    c.save();c.lineJoin=c.lineCap='round';
    if(s.inv>1.28){
      c.globalAlpha=(s.inv-1.28)*.44;c.fillStyle='#e1613e';c.fillRect(0,0,H,H);c.globalAlpha=1;
    }
    for(const e of s.mobs)drawMob(c,e,s,wide,now,reduced);
    streak(c,trail,wide,g.radius);
    const run=speed>35;
    const hop=reduced?0:run?Math.abs(Math.sin(s.walk/26))*4:Math.sin(now*3)*1.25;
    shadow(c,p.x,p.y+23,30);
    shadow(c,q.x,q.y+g.radius*.93,g.radius*1.07);
    chain(c,p,q,g.length,b.hot);
    if(s.t-b.reelAt<.21){
      const u=1-(s.t-b.reelAt)/.21;
      line(c,p.x,p.y,q.x,q.y,'rgba(25,141,130,'+u+')',5);
      disc(c,q.x,q.y,g.radius+7,'','#358d84',3);
    }else if(HareField.canReel(s)){
      c.save();c.setLineDash([7,5]);disc(c,q.x,q.y,g.radius+11,'','#398d86',2.8);c.restore();
    }
    if(s.inv>0){
      c.globalAlpha=s.inv<.45 ? 0.62+Math.sin(s.t*42)*.29:.98;
      disc(c,p.x,p.y,32,'#bde7df5e','#4e978a',2);
      gleam(c,p.x-23,p.y-22,6,'#5aa9a0');
    }
    const flip=opt.flip??(wide?a.vy>0:a.vx<0);
    const lean=clamp((wide?a.vx:a.vy)*.00034,-.16,.16)*(flip?-1:1);
    const faceX=clamp(p.x,33,(wide?H:W)-33),faceY=clamp(p.y-hop-3,33,(wide?W:H)-31);
    sprite(c,s.inv>1.22?'hurt':run?'hop':'hare',faceX,faceY,68,lean,flip,run?1-hop*.012:1);
    c.globalAlpha=1;
    // Let the rabbit show through when the chain folds across its body.
    const clear=clamp((Math.hypot(faceX-q.x,faceY-q.y)-5)/37,0,1);
    c.globalAlpha=.24+.76*clear;
    if(b.hot){
      const r=g.radius*1.8;
      const glow=c.createRadialGradient(q.x,q.y,4,q.x,q.y,r);
      glow.addColorStop(0,'#fff8c3');glow.addColorStop(.61,'#ffda55dc');glow.addColorStop(1,'#ffc44e00');
      disc(c,q.x,q.y,r,glow);
      for(let i=0;i<3;i++){
        let k=i*tau/3+b.spin*.4;
        gleam(c,q.x+Math.cos(k)*g.radius*1.38,q.y+Math.sin(k)*g.radius*1.38,5.6,'#ed992e');
      }
    }
    c.globalAlpha=.46+clear*.54;
    sprite(c,b.hot?'hot':'cold',q.x,q.y,g.radius*2.25,b.spin);
    c.globalAlpha=1;
    if(clear<.65)disc(c,q.x,q.y,g.radius+1,'',b.hot?'#bd6a23':'#6b7276',1.5);
    effects(c,fx,wide,s.t);
    if(guide)gesture(c,p,now,reduced);
    c.restore();
  }
  window.HarePaint={paint,fieldPaper,spot,sprite};
})();
