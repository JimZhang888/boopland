window.RainScene = (() => {
  'use strict';
  const {paint, fabrics} = RainInk;
  const {point,joined,position} = UmbrellaStreet;
  const board=document.querySelector('#board'), g=board.getContext('2d');
  const less=matchMedia('(prefers-reduced-motion: reduce)');
  let w,h,dpr,scale,portrait,sy,cx,cy;
  const TAU=Math.PI*2;
  const project=p=>portrait?{x:cx+p.y,y:cy+(520-p.x)*sy}:{x:cx+p.x-520,y:cy+p.y*sy};
  const dots=(x,y,rx,ry,fill,edge,width=1.8)=>{
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,TAU);
    if(fill){g.fillStyle=fill;g.fill()}
    if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke()}
  };
  function trail(points,color,width,dash=[]){
    g.beginPath();g.setLineDash(dash);
    for (let p of points)g.lineTo(p.x,p.y);
    g.strokeStyle=color;g.lineWidth=width;g.stroke();g.setLineDash([]);
  }
  function grain(){
    const tile=document.createElement('canvas');
    tile.width=tile.height=180;
    const pen=tile.getContext('2d'),d=pen.createImageData(180,180);
    for(let i=0;i<d.data.length;i+=4){
      const v=140+Math.random()*115;
      d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=113;
    }
    pen.putImageData(d,0,0);
    document.body.style.setProperty('--grain','url('+tile.toDataURL()+')');
  }
  function size(){
    w=board.clientWidth;h=board.clientHeight;
    if(!w||!h)return;
    portrait=h>w*1.01;
    dpr=Math.min(devicePixelRatio||1,2.5);
    board.width=Math.round(w*dpr);board.height=Math.round(h*dpr);
    sy=portrait ? Math.max(.69,Math.min(.90,(h/w*552-42)/1040))
      : Math.max(.635,Math.min(.85,(h/w*1052-93)/500));
    const width=portrait?552:1052, height=portrait?1040*sy+42:500*sy+93;
    scale=Math.min(w/width,h/height);
    cx=w/(2*scale);cy=h/(2*scale)+(portrait?4:35);
    g.setTransform(scale*dpr,0,0,scale*dpr,0,0);
    g.lineJoin=g.lineCap='round';
  }
  function arrow(x,y,angle,color,big,quick){
    g.save();g.translate(x,y);g.rotate(angle);g.scale(big?1.2:.86,big?1.2:.86);
    let p=new Path2D('M-9 -8L-1 0L-9 8M-1 0H-19');
    if(quick)p=new Path2D('M-12 -8L-4 0L-12 8M-2 -8L6 0L-2 8');
    g.lineWidth=8;g.strokeStyle='#fff9e9';g.stroke(p);g.strokeStyle=color;g.lineWidth=4.2;g.stroke(p);g.restore();
  }
  function spark(x,y,r){
    g.save();g.translate(x,y);g.scale(r,r);
    g.fillStyle='#fff7c8';g.strokeStyle='#ca8731';g.lineWidth=1.4/r;
    const p=new Path2D('M0 -1.2 Q.12 -.12 .84 0 Q.12 .12 0 1.2 Q-.16 .12 -.84 0 Q-.12 -.15 0 -1.2Z');g.fill(p);g.stroke(p);g.restore();
  }
  function badge(x,y,r,label,bg,fg){
    dots(x,y,r,r*.98,bg,fg,1.9);
    g.font='bold '+Math.round(r*1.5)+'px Georgia,serif';g.textAlign='center';g.textBaseline='middle';
    g.fillStyle=fg;g.fillText(label,x,y+1.8);
  }
  function ribbon(p,to,speed){
    const a=project(p),b=project(to);
    const mix=p.r/(p.r+to.r);
    const x=a.x+(b.x-a.x)*mix,y=a.y+(b.y-a.y)*mix;
    const angle=Math.atan2(b.y-a.y,b.x-a.x);
    dots(x,y,15,15,'#fff9da','#567954',2.4);
    arrow(x+Math.cos(angle)*7,y+Math.sin(angle)*7,angle,'#486e41',false,false);
  }
  function track(car,p,i,ride){
    const active=i===ride, color=active?'#94755996':'#a28e695c';
    const pts=Array.from({length:21},(_,j)=>project(point(car,j/20)));
    trail(pts,color,active?3.6:2.4,[5,10]);
    for(let j of [0,20]){
      const {x,y}=pts[j];dots(x,y,5,4,'#fcf5df',color,2);
      if(j===20&&car.fold){
        // Red end mark on the path indicates a folding stop.
        trail([{x:x-8,y:y-8},{x:x+8,y:y+8}],'#a35843',3);
        trail([{x:x-8,y:y+8},{x:x+8,y:y-8}],'#a35843',3);
      }
    }
  }
  function shadow(p,i,m){
    if(!p.r)return;
    const {x,y}=project(p);
    const current=m.ride===i, link=!current&&joined(p,m.p[m.ride]);
    const risk=p.warning&&current;
    const brake=current&&m.brake&&!risk;
    const color=risk?'#b25139':brake?'#3d7b98':current?'#4b7656':link?'#688863':'#8c9781';
    const light=g.createLinearGradient(x,y-p.r*sy,x,y+p.r*sy);
    light.addColorStop(0,risk?'#dfaa82cc':brake?'#7bc3d7dc':current?'#91b699dc':link?'#afc79dce':'#aeb9abbb');
    light.addColorStop(1,risk?'#f0cba4ba':current?'#abc7a6cc':link?'#c2d1afcc':'#c2c8b2bb');
    dots(x,y,p.r,p.r*sy,light);
    // Keep the entire stroke inside the measured contact ellipse.
    g.save();g.clip();
    dots(x,y,p.r,p.r*sy,null,color,current?7:link?6:4);
    for(let k=0;k<14;k++){
      const u=(k-6.5)/7.8;
      const q=y+Math.sqrt(1-u*u)*p.r*sy;
      trail([{x:x+p.r*u-3,y:q-5},{x:x+p.r*u+10,y:q-10-k%4*2}],'#5f674d40',1.3);
    }
    g.restore();
    if(current||m.target===i){
      g.setLineDash([6,6]);
      dots(x,y,p.r*.91,p.r*sy*.89,null,risk?'#fff1c5':'#f8ffe6d4',2.2);g.setLineDash([]);
    }
  }
  function hat(p,i,all){
    const {x,y}=project(p),k=all.cars[i].r/100;
    return {x:x-12*k,y:y-91*k,k};
  }
  function umbrella(p,i,m,t){
    const c=m.street.cars[i], active=i===m.ride;
    const {x,y,k}=hat(p,i,m.street);
    const sway=less.matches?0:Math.sin(t*6+i)*1.9;
    const near=m.p.some((q,j)=>{
      if(i===j)return false;
      const b=project(q);
      return Math.abs(x-b.x)<82*k+q.r*.75 && Math.abs(y-b.y)<q.r*sy*.66+26*k;
    });
    g.save();
    if(near)g.globalAlpha=.72;
    const shrink=.19+.81*p.open;
    paint(g,'u'+i,x,y+sway,k*shrink,false,1/shrink,Math.sin(t*3+i)*.022);
    g.globalAlpha=1;
    if(p.open>.46){
      const r=active?17:15;
      badge(x,y+1+sway,r,i+1,'#fff9e1',fabrics[i][4]);
    }
    if(c.fold){
      if(p.warning){
        g.globalAlpha=1;
        const sx=x+47*k,sy=y-15;
        badge(sx,sy,18,'!','#b34936','#fff7df');
        g.beginPath();g.arc(sx,sy,21.5,-Math.PI/2,TAU*p.warning-Math.PI/2);
        g.strokeStyle='#b94e34';g.lineWidth=4;g.stroke();
      }else{
        trail([{x:x+51*k,y:y+6},{x:x+39*k,y:y+18}],'#fff2db',3.6);
        trail([{x:x+39*k,y:y+6},{x:x+51*k,y:y+18}],'#fff2db',3.6);
      }
    }
    g.restore();
  }
  function clearances(m){
    const end=project(m.street.end), rod=project(m.p[m.ride]);
    const avoid=[{x:end.x,y:end.y-28,r:61},{x:rod.x,y:rod.y-10,r:68}];
    if(!m.got)avoid.push({...project(m.street.crumb),r:48});
    m.p.forEach((p,i)=>{
      if(i<m.street.cars.length){
        const b=hat(p,i,m.street);avoid.push({...b,r:39});
        if(p.warning)avoid.push({x:b.x+47*b.k,y:b.y-15,r:46});
      }
      if(i===m.ride||!joined(p,m.p[m.ride]))return;
      const q=project(p),f=m.p[m.ride].r/(p.r+m.p[m.ride].r);
      avoid.push({x:rod.x+(q.x-rod.x)*f,y:rod.y+(q.y-rod.y)*f,r:44});
    });
    return avoid;
  }
  function heading(p,i,m,avoid){
    if(p.open<.4||m.ready&&!m.index||m.arrived)return;
    const car=m.street.cars[i],dir=p.phase<1?1:-1;
    const current=project(p);
    const u=p.u+dir*.055,b=project(point(car,u));
    const theta=Math.atan2(b.y-current.y,b.x-current.x);
    const a=Math.atan2((b.y-current.y)/sy,b.x-current.x);
    const fast=car.X-car.x>345||m.boost&&m.ride===i&&!p.warning;
    // Keep the pointer facing down the path. Slide around the rim when
    // another cue such as a seam or a numbered handle is already there.
    let ahead;
    for(const offset of [0,.65,-.65,1.15,-1.15,1.57,-1.57]){
      const x=current.x+Math.cos(a+offset)*p.r*.84;
      const y=current.y+Math.sin(a+offset)*sy*p.r*.84;
      if(avoid.every(b=>(b.x-x)**2+(b.y-y)**2>b.r*b.r)){
        ahead={x,y,r:42};break;
      }
    }
    if(!ahead)return;
    avoid.push(ahead);
    // Bend the line back at the U-turn before changing direction.
    if((dir>0?p.u>.92:p.u<.08)&&!p.warning){
      g.save();g.translate(ahead.x,ahead.y);g.rotate(theta);
      const turn=new Path2D('M-11 9 C10 10 11 -9 -6 -9 L-13 -9 M-7 -15 L-14 -9 L-7 -3');
      g.lineWidth=6;g.strokeStyle='#fff9ed';g.stroke(turn);g.strokeStyle='#977359';g.lineWidth=3.2;g.stroke(turn);g.restore();
    }else arrow(ahead.x,ahead.y,theta,p.warning?'#b9563c':i===m.ride?'#406548':'#756148',true,fast);
  }
  function hit(m,x,y){
    const bounds=board.getBoundingClientRect();
    x=(x-bounds.left)/scale;y=(y-bounds.top)/scale;
    let best=Infinity,pick=-1;
    const from=project(m.p[m.ride]);
    for(let i=0;i<m.p.length;i++){
      const p=m.p[i];
      if(i===m.ride||!joined(m.p[m.ride],p))continue;
      const f=m.p[m.ride].r/(p.r+m.p[m.ride].r),to=project(p);
      if(Math.hypot(x-from.x-(to.x-from.x)*f,y-from.y-(to.y-from.y)*f)<22)return i;
    }
    m.p.forEach((p,i)=>{
      const base=project(p);
      const dx=Math.abs(x-base.x),dy=y-base.y;
      let d=Math.hypot(dx,dy/sy)/Math.max(28/scale,p.r);
      if(i<m.street.cars.length){
        const top=hat(p,i,m.street);
        const head=Math.hypot((x-top.x)/Math.max(23/scale,77*top.k),(y-top.y)/Math.max(22/scale,42*top.k));
        d=Math.min(head,d);
      }else d=Math.min(d,Math.hypot(dx/53,(dy+30)/48));
      if(d<1.13){
        if(i!==m.ride&&joined(m.p[m.ride],p))d*=.72;
        if(d<best){best=d;pick=i}
      }
    });
    return pick;
  }
  function render(m,t){
    if(!scale||!m)return;
    if(less.matches)t=0;
    g.clearRect(0,0,w/scale,h/scale);
    const {street,p,ride}=m, last=p.length-1;
    // Two rows of curb stones distinguish departure and landing.
    g.save();g.translate(cx,cy);
    if(portrait)g.rotate(-Math.PI/2);
    for(let sign of [-1,1]){
      g.save();g.scale(sign*(portrait?sy:1),portrait?1:sy);
      for(let j=-2;j<3;j++){
        const y=j*94;
        const tile=new Path2D('M439 '+(y-41)+' q-2 -4 6 -4 l73 1 v88 h-76 q-5 -1 -4 -8Z');
        g.strokeStyle='#bba67b52';g.lineWidth=1.6;g.fillStyle='#e7d5aa3d';g.fill(tile);g.stroke(tile);
        trail([{x:443,y:y+34},{x:443,y:y-37}],'#c3a17243',2.2);
      }
      g.restore();
    }
    g.restore();
    street.cars.forEach((car,i)=>track(car,p[i],i,ride));
    p.forEach((q,i)=>shadow(q,i,m));
    street.cars.forEach((car,i)=>umbrella(p[i],i,m,t));
    const end=project(street.end);
    if(!m.final||!m.arrived||m.jump)paint(g,m.final?'cheese':'shop',end.x,end.y+8,m.final?1.12:1.06);
    spark(end.x+43,end.y-54,9+1.6*Math.sin(t*4));spark(end.x+54,end.y-67,4);
    const avoid=clearances(m);
    street.cars.forEach((car,i)=>heading(p[i],i,m,avoid));
    if(!m.got){
      const {x,y}=project(street.crumb);
      dots(x,y,24,13,'#8d69352d');
      paint(g,'cookie',x,y-5+Math.sin(t*4)*3,1.08);
      spark(x-23,y-24,6);
    }
    if(m.target!=null&&p[m.target]&&m.target!==ride){
      const q=project(p[m.target]);
      dots(q.x,q.y,30,30,null,'#b3643b',3);
    }
    for(let i=0;i<p.length;i++)if(i!==ride&&joined(p[ride],p[i]))ribbon(p[ride],p[i]);
    let pos=project(p[ride]),x=pos.x,y=pos.y+18;
    let face=portrait?false:p[ride].phase>=1;
    if(m.jump){
      const from=project(m.jump.from),q=Math.min(1,(m.elapsed-m.jump.start)/.235);
      face=from.x>pos.x;
      x=from.x+(x-from.x)*q;y=from.y+18+(y-from.y-18)*q;
      y-=Math.sin(q*Math.PI)*(less.matches?12:50);
    }else if(ride<last){
      const future=project(position(street.cars[ride],m.clocks[ride]+.22));
      if(Math.abs(future.x-x)>4)face=future.x<x;
      if(m.ready||m.ride===0&&m.index===0)face=portrait?end.x<x:false;
    }
    dots(x,y-2,36,8,'#42453733');
    const fast=m.boost&&!m.brake&&!p[ride].warning;
    if(m.brake&&!p[ride].warning&&!m.jump){
      for(const side of [-1,1]){
        for(const d of [48,60])trail([{x:x+side*d,y:y-28},{x:x+side*d,y:y-6}],'#397495',5);
      }
    }
    const bob=m.ready?Math.sin(t*2)*1.3:Math.sin(t*(fast?25:14))*1.9;
    paint(g,m.jump?'m1':t%3.8>3.63?'m2':'m0',x,y+bob,.95,face,1-bob*.012,m.jump?-.09:0);
    if(m.final&&m.arrived&&!m.jump)paint(g,'cheese',x+(face?-34:34),y-5,.55);
    if(fast&&!m.jump&&!m.ready){
      const f=face?1:-1;
      for(let r=0;r<3;r++)trail([{x:x+f*52,y:y-10-r*8},{x:x+f*(74+r%2*12),y:y-10-r*8}],'#fff6df',3);
    }
    if(m.ready&&m.index===0){
      const b=hat(p[1],1,street);
      const y=b.y-48-Math.sin(t*4)*4;
      const tip=new Path2D('M-13 -6 Q-15 -13 -8 -12 L0 -6 L9 -12 Q16 -13 13 -5 L2 5 Q0 8 -3 5Z');
      g.save();g.translate(b.x,y);g.fillStyle='#d65f3b';g.fill(tip);g.restore();
    }
    const pop=m.pop;
    if(pop){
      const z=(m.elapsed-pop.start)/.56;
      const pt=project(pop.at);
      if(z<1){
        g.save();g.globalAlpha=1-z;
        if(pop.cookie)paint(g,'cookie',pt.x,pt.y-42-z*50,1+z*.24);
        for(let i=0;i<7;i++){
          const a=TAU*i/7;
          spark(pt.x+(35+36*z)*Math.cos(a),pt.y+(27+28*z)*Math.sin(a)-23,5+4*(1-z));
        }
        g.restore();
      }
    }
  }
  return {grain,size,render,hit};
})();
