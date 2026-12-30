const Glass = (() => {
  'use strict';
  const atlas=new Image(),ready=new Promise((ok,no)=>{atlas.onload=ok;atlas.onerror=no});
  atlas.src='objects.webp';
  const W=532,H=604,S=72, X=p=>50+(p%7)*S,Y=p=>50+Math.floor(p/7)*S,TAU=2*Math.PI;
  const panel=document.createElement('canvas');
  let c,pane;
  function paint(fill,stroke,w){
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
  }
  function box(x,y,w,h,r,fill,line,l=1){c.beginPath();c.roundRect(x,y,w,h,r);paint(fill,line,l)}
  function oval(x,y,a,b,color,line,w,angle=0){c.beginPath();c.ellipse(x,y,a,b,angle,0,TAU);paint(color,line,w)}
  function line(x,y,a,b,color,w){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);paint(null,color,w)}
  function path(str,fill,stroke,w=1){
    const p=new Path2D(str);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
  }
  function gradient(g,stops){stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
  function sprite(i,x,y,size,angle=0){
    c.save();c.translate(x,y);c.rotate(angle);
    c.drawImage(atlas,(i%3)*256,Math.floor(i/3)*256,256,256,-size/2,-size/2,size,size);
    c.restore();
  }
  function split(x,y,vert){
    c.save();c.translate(x,y);if(vert)c.rotate(Math.PI/2);
    oval(0,3,27,25,'#7a624530');
    oval(0,0,25,25,'#f6d391','#97683b',1.5);
    oval(0,0,21,21,'#437486','#fff6cc',2);
    for(let n of [-1,1]){
      c.save();c.scale(n,1);
      path('M4 0L18 0M11 -7L18 0L11 7',null,'#fff8df',4);
      c.restore();
    }
    path('M0 -12L4 0L0 12L-4 0Z','#ffce68','#845531',1.2);c.restore();
  }
  function gate(x,y,i){
    c.save();c.translate(x,y);c.rotate(i*Math.PI/2);
    box(-27,-28,54,56,13,'#fce6ce','#955137',2);
    for(const dx of [-21,21]){
      line(dx,-19,dx,19,'#955137',3);
      oval(dx,0,4,4,'#fcc45d','#955137',2);
    }
    path('M-15 0L0 -20L15 0H6V18H-6V0Z','#ce583f','#8e452d',2);
    line(0,-10,0,12,'#fff8ce',3);
    c.restore();
  }
  function setup(canvas,w,h,ratio){
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    c=canvas.getContext('2d');c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    c.lineCap=c.lineJoin='round';
  }
  function background(canvas,l,ratio) {
    setup(panel,W,H,ratio);
    let seed=32;
    function rand(){seed=seed*16807%2147483647;return seed/2147483647}
    box(1,1,W-2,H-2,22,'#ffebc7','#977754',2);
    box(4,4,W-8,H-8,19,'#e0b47f','#ac8055',1.2);
    box(10,10,W-20,H-20,15,'#fff1d9','#9c764e',1.2);
    for(let i=0;i<70;i++){
      const x=rand()*435,y=rand()*514;
      for(const d of [4+rand()*5,H-5-rand()*4])line(22+x,d,32+x+43*rand(),d+rand()-.5,'#ae78454a',.8);
      for(const d of [4+rand()*5,W-5-rand()*4])line(d,y+22,d+rand()-.5,y+32+38*rand(),'#ae78454a',.8);
    }
    box(13,13,W-26,H-26,12,gradient(c.createLinearGradient(0,0,50,H),['#c4e0df','#e0f1eb','#edf4e9','#cce6e3']),'#688a83',1.5);
    c.save();c.clip();
    path('M-10 40L192 0L-10 308Z M252 0L306 0L0 428L0 375Z M550 270L550 440L408 620L306 620Z','#fffffb55');
    for(let i=0;i<64;i++){
      const x=rand()*W,y=rand()*H,r=rand()*2+.4;
      oval(x,y,r,r*1.3,'#ffffff44','#69999538',.7);
      oval(x-.4*r,y-.6*r,r*.45,r*.47,'#ffffffaa');
    }
    for(let i=0;i<85000;i++){
      c.fillStyle=i%2?'#6b887814':'#ffffff45';
      c.fillRect(rand()*W,rand()*H,rand()*1.9,.88);
    }
    c.setLineDash([1,6]);
    for(let i=1;i<8;i++){
      line(14,14+i*S,W-14,14+i*S,'#638c843b',1.2);
      if(i<7)line(14+i*S,14,14+i*S,H-14,'#638c843b',1.2);
    }
    c.setLineDash([]);
    box(17,17,W-34,H-34,10,null,'#ffffffad',2);
    c.restore();
    for(let x of [12,W-12])for(let y of [12,H-12]){
      oval(x,y,5,5,'#ecce85','#8a6036',1.2);
      line(x-2,y+2,x+2,y-2,'#996436',1.4);
    }
    [...l.tiles].forEach((v,p)=>{
      const x=X(p),y=Y(p);
      if(v==='#'||v==='*'||v==='+'){
        oval(x,y+24,26,7,'#555b3430');
        sprite(v==='#'?5:v==='*'?4:3,x,y,v==='#'?81:77,v==='+'?(rand()-.5)*1.6:0);
      }
      if(Rain.gates.includes(v))gate(x,y,Rain.gates.indexOf(v));
      if(v==='-'||v==='|')split(x,y,v==='|');
    });
    setup(canvas,W,H,ratio);pane=c;
  }
  function face(r,happy,blink){
    const ink='#224a59';
    for(let a of [-1,1]){
      oval(a*.55*r,.18*r,r*.17,.095*r,'#ffa49dcd');
      if(blink)path('M'+(a*.34*r-3)+' 0q3 -5 6 0',null,ink,2.5);
      else{
        oval(a*.34*r,-r*.04,r*.104,r*.145,ink);
        oval(a*.34*r+.7,-r*.095,r*.039,r*.042,'white');
      }
    }
    c.beginPath();c.moveTo(-.13*r,.13*r);c.bezierCurveTo(-.06*r,.28*r,.06*r,.28*r,.14*r,.13*r);
    if(happy){
      c.bezierCurveTo(.15*r,.41*r,-.14*r,.41*r,-.13*r,.13*r);paint('#e68472',ink,r*.053);
    }else paint(null,ink,r*.075);
  }
  function drop(x,y,r,active,vx=0,vy=0,pulse=0,blink=false){
    c.save();c.translate(x,y);
    const a=Math.atan2(vy,vx),speed=Math.hypot(vx,vy);
    oval(0,r*.26,r*.97,r*.92,'#30586c32');
    c.rotate(a);c.scale(1+speed*.18-pulse*.16,1-speed*.12+pulse*.14);
    // The trailing edge forms a small neck as the front slides ahead.
    c.beginPath();c.moveTo(r,0);c.bezierCurveTo(r,r*.66,r*.47,r*1.02,0,r);
    c.bezierCurveTo(-r*.7,r*.96,-r,r*.46,-r*(1+speed*.36),0);
    c.bezierCurveTo(-r,-r*.62,-r*.39,-r*1.02,0,-r);c.bezierCurveTo(.63*r,-r,r,-.68*r,r,0);
    c.rotate(-a);
    const g=c.createRadialGradient(.1*r,.4*r,.06*r,0,0,r*1.26);
    paint(gradient(g,active?['#c0f9fa','#75d6ed','#48b7de','#3384be','#c5f6ff']:['#ffffffb8','#d0f8fa99','#97dbecab','#5dabcad9','#fff']),active?'#276e93':'#448ba9',active?1.75:1.45);
    c.save();c.clip();
    c.beginPath();c.arc(0,0,r*.89,.47,2.37);paint(null,'#d6ffffda',r*.097);
    c.beginPath();c.arc(0,0,r*.89,3.14,5.44);paint(null,'#edffffd5',1.4);
    oval(-r*.43,-r*.54,r*.33,r*.143,'#fff',null,0,-.67);
    oval(-r*.04,-r*.75,r*.078,r*.069,'#fff');
    oval(.54*r,.49*r,.16*r,.071*r,'#f5ffff',null,0,-.91);
    oval(.58*r,-.39*r,.165*r,.05*r,'#e1ffffbf',null,0,.9);
    c.restore();c.restore();
    if(active){c.save();c.translate(x+vx*r*.09,y+vy*r*.08);face(r,speed>0,blink);c.restore()}
  }
  function label(x,y,n,pot=false){
    const tone=pot?'#9a4b2b':'#135778';
    oval(x+1,y+2,13,13,'#38472c30');
    oval(x,y,13,13,pot?'#ffefc6':'#f4ffff',tone,1.6);
    c.textAlign='center';c.textBaseline='middle';c.font='bold 19px "Segoe UI",sans-serif';c.fillStyle=tone;
    c.fillText(n,x,y-1);
  }
  function route(plan){
    if(!plan)return;
    const end=plan.end,points=[];
    for(const step of plan.steps){
      for(const {p,to} of step.paths){
        if(p===to)continue;
        const x=X(p),y=Y(p),dx=X(to)-x,dy=Y(to)-y;
        c.setLineDash([3,9]);line(x,y,x+dx,y+dy,'#286f85ad',4);c.setLineDash([]);
        c.save();c.translate(x+dx*.52,y+dy*.52);c.rotate(Math.atan2(dy,dx));
        path('M-3 -7L5 0L-3 7',null,'#246983',4);c.restore();
      }
      for(const e of step.events)if(['bloom','lost','water'].includes(e.type))points.push(e.p);
    }
    for(const p of points.concat(end.drops.map(d=>d.p))){
      c.setLineDash([6,6]);oval(X(p),Y(p),32,32,null,plan.result&&plan.result!=='won'?'#b54f31':'#277894',2.8);c.setLineDash([]);
    }
  }
  function draw(l,state,plan,move,time,reduced){
    c=pane;c.clearRect(0,0,W,H);c.drawImage(panel,0,0,W,H);
    const beads=[],fx=[],trails=[];
    let moving=false;
    if(move){
      const t=time-move.start;
      for(let i=0;i<move.steps.length;i++){
        const step=move.steps[i],elapsed=t-step.time,u=Math.min(1,elapsed/step.ms);
        if(elapsed<0)break;
        for(const {p,to,v} of step.paths){
          let dx=X(to)-X(p),dy=Y(to)-Y(p),x=X(p)+u*dx,y=Y(p)+u*dy;
          if(p!==to&&elapsed<850&&!reduced)trails.push({x,y,p,dx,dy,f:(1-elapsed/850)});
          if(u<1){beads.push({x,y,v,vx:dx/S,vy:dy/S});moving=true}
        }
        if(u<1)break;
        state=step.end;
        for(const e of step.events)if(elapsed-step.ms<450)fx.push({...e,age:elapsed-step.ms});
      }
    }
    for(const {p,x,y,f,dx,dy} of trails){
      c.globalAlpha=f;
      line(X(p),Y(p),x,y,'#5abacd59',14);line(X(p)-dy*.065,Y(p)+dx*.065,x-dy*.065,y+dx*.065,'#ffffffde',2);
      oval(X(p),Y(p),3,3,'#a4e5f2','#6eacba',1);
      c.globalAlpha=1;
    }
    l.pots.forEach((p,j)=>{
      const x=X(p),y=Y(p),need=state.need[j],e=fx.find(e=>e.p===p);
      oval(x,y+32,23,4,'#6b4c2f33');
      sprite(need?0:1+j%2,x,y-2,73,e&&!reduced?.19*Math.sin(e.age/48)*(1-e.age/450):0);
      if(need)label(x+21,y+19,need,true);
    });
    for(const p of state.dew){
      const x=X(p),y=Y(p);
      drop(x,y,16,false);
      line(x+10,y-19,x+10,y-9,'#fff',3);line(x+5,y-14,x+15,y-14,'#fff',3);
    }
    route(plan);
    if(!moving){
      // Keep a single face while the neck stretches. Only draw the two
      // daughters once they are far enough apart to read separately.
      const forks=fx.filter(e=>e.type==='split'&&e.age<158&&!reduced);
      for(const e of forks){
        const x=X(e.p),y=Y(e.p),vertical=e.a===7;
        if(e.age<42){
          const stretch=e.age/42;
          c.save();c.translate(x,y);
          c.scale(vertical?1-.16*stretch:1+.61*stretch,vertical?1+.61*stretch:1-.16*stretch);
          drop(0,0,22+Math.sqrt(e.v)*3.5,true);c.restore();
          label(x+21,y+20,e.v);
        }else if(e.age<115){
          const t=(e.age-42)/73,r=32+34*t;
          const waist=9*(1-t)+.6;
          c.save();c.translate(x,y);if(vertical)c.rotate(Math.PI/2);
          c.beginPath();c.moveTo(-r,-17);
          c.quadraticCurveTo(-.62*r,-waist,0,-waist);
          c.quadraticCurveTo(.62*r,-waist,r,-17);
          c.lineTo(r,17);c.quadraticCurveTo(.62*r,waist,0,waist);
          c.quadraticCurveTo(-.62*r,waist,-r,17);
          paint(gradient(c.createLinearGradient(0,-waist,0,waist),['#5cb5e4','#aaf6fe','#5ac8e8']),'#388ebb',1.3);
          c.restore();
        }
      }
      for(const d of state.drops){
        const e=forks.find(e=>Math.abs(d.p-e.p)===e.a);
        if(e&&e.age<42)continue;
        const off=e ? .56*((158-e.age)/116)**2 : 0;
        beads.push({...d,x:X(d.p)+(e?X(e.p)-X(d.p):0)*off,y:Y(d.p)+(e?Y(e.p)-Y(d.p):0)*off});
      }
    }
    for(const d of beads){
      const {x,y,v}=d,r=22+Math.sqrt(v)*3.5;
      const e=fx.find(e=>e.p===d.p),pulse=e&&!reduced?Math.sin(e.age/39)*Math.exp(-e.age/170):0;
      // Meniscus connecting a moving drop and an about-to-merge pearl.
      for(const p of state.dew){
        const dist=Math.hypot(x-X(p),y-Y(p));
        if(dist<r+29)line(x,y,X(p),Y(p),'#77cce1',Math.max(4,Math.min(24,2*(r+29-dist))));
      }
      drop(x,y,r,true,d.vx,d.vy,pulse,!reduced&&time%4200<130);
      label(x+21,y+20,v);
    }
    if(!reduced)for(const {p,age,type} of fx){
      const f=age/450;
      for(let j=0;j<7;j++){
        const a=TAU*j/7,dist=17+31*Math.sin(f*1.7);
        oval(X(p)+Math.cos(a)*dist,Y(p)+Math.sin(a)*dist+f*f*19,3*(1-f),5*(1-f),type==='lost'?'#bf603e':type==='bloom'?'#ffd365':'#63c1dd','#fffeea',1,a);
      }
    }
  }
  function icon(kind){
    const icon=document.createElement('canvas');setup(icon,72,72,2);
    if(kind==='drop')drop(36,36,29,true);
    else if(kind==='dew')drop(36,36,20,false);
    else if(kind==='gate')gate(36,36,1);
    else if(kind==='split')split(36,36,false);
    else sprite(kind,36,36,72);
    icon.setAttribute('aria-hidden','true');c=pane;return icon;
  }
  return {ready,background,draw,icon,W,H};
})();
