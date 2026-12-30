const Paper = (() => {
  'use strict';
  const E=Shade, sheet=document.getElementById('sheet');
  const {pos,dist,mix}=E, tau=Math.PI*2;
  let c;
  function ink(color,width=2,dash=[]){
    c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke();c.setLineDash([]);
  }
  function wash(fill){
    if(fill){c.fillStyle=fill;c.fill()}
  }
  function spot(x,y,r,fill,line,w,dash,h=r){
    c.beginPath();c.ellipse(x,y,r,h,0,0,tau);wash(fill);
    if(line)ink(line,w,dash);
  }
  function trace(ps,fill,line,w,dash){
    c.beginPath();ps.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(fill)c.closePath();
    wash(fill);if(line)ink(line,w,dash);
  }
  function halo(x,y,r,rgb){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,rgb+'aa');g.addColorStop(.55,rgb+'33');g.addColorStop(1,rgb+'00');spot(x,y,r,g);
  }
  function sprite(n,x,y,w,flip=false){
    c.save();c.translate(x,y);if(flip)c.scale(-1,1);
    c.drawImage(sheet,n%4*320,Math.floor(n/4)*320,320,320,-w/2,-w/2,w,w);
    c.restore();
  }
  function star(x,y,r){
    const ps=Array.from({length:10},(_,i)=>{const p=pos(i*1.2,(i%2?.58:1)*r);return [p[0]+x,p[1]+y]});
    trace(ps,'#ffce56','#a85c25',2.3);
    trace([ps[0],[x,y],ps[8],ps[9]],'#ffeba2');
    trace([ps[4],ps[5],ps[6],[x,y]],'#ee9639');
    spot(x-3,y-2,r*.13,'#fff6ce');
  }
  function crystal(x,y,r){
    for(let i=0;i<6;i++){
      c.save();c.translate(x,y);c.rotate(tau*i/6);
      trace([[0,0],[0,-r]],null,'#3983ad',3);
      trace([[-r*.25,-r*.72],[0,-r*.47],[r*.25,-r*.72]],null,'#3983ad',3);c.restore();
    }
  }
  function toggle(x,y){
    spot(x,y+3,19,'#704034','#6a4230',2,[],15);
    spot(x,y-1,19,'#ef8761','#924831',2,[],15);
    spot(x-2,y-5,13,'#fa9b72',null,0,[],9);
    trace([[x-10,y],[x,y-10],[x+10,y],[x,y+8]],'#fff3ce','#9a4d33',1.7);
  }
  function crack(x,y){
    trace([[x+3,y-31],[x-9,y-8],[x+5,y-5],[x-6,y+17],[x+3,y+15],[x,y+31]],null,'#fce7cf',4);
    trace([[x-2,y+8],[x+14,y+4],[x+21,y+10]],null,'#fce7cf',2.5);
  }
  function pad(p,i,s,open,focus,glow){
    const [x,y,k]=p,yes=!!glow,ice=k.includes('i'),fragile=k.includes('x');
    if(s.broken&(1<<i)){
      spot(x,y,31,null,'#997a62',2,[5,8]);
      trace([[x-18,y-9],[x-3,y-11],[x-7,y+2]],'#b9896a');trace([[x+3,y+13],[x+11,y-4],[x+19,y+9]],'#aa826b');return;
    }
    if(focus) halo(x,y,78,'#ffb645');
    spot(x,y+6,34,'#55494044');
    spot(x,y+3,34,'#776756','#756550',1.6);
    trace(E.ring(p,E.pad),ice?'#dbf2f7':fragile?'#a06c59':'#536687','#443f48',2);
    spot(x,y,28,null,ice?'#4782a7':'#dadbd8',1.7,[5,5]);
    if(ice)crystal(x,y,24);
    if(fragile)crack(x,y);
    if(i===0||!k&&i>1||k==='*'&&(s.taken&(1<<i))){
      spot(x,y,13,'#455675');spot(x,y,7,'#bac6d4');
    }
    if(yes||focus){
      spot(x,y,38,null,'#fff8d9',9);
      spot(x,y,38,null,focus?'#df7337':'#168277',5,focus?[12,5]:[]);
      if(focus){
        trace([[x-11,y+53],[x,y+42],[x+11,y+53]],null,'#fff9dc',9);
        trace([[x-11,y+53],[x,y+42],[x+11,y+53]],null,'#ae5028',5);
      }
      for(const d of [-1,1]){
        const a=x+d*44;
        trace([[a+d*9,y-7],[a,y],[a+d*9,y+7]],null,'#fff7d8',8);
        trace([[a+d*9,y-7],[a,y],[a+d*9,y+7]],null,focus?'#bd571c':'#195d52',4);
      }
    }
    if(i===1){
      if(open)halo(x,y-19,59,'#ffc44a');
      sprite(5,x,y-24,85);
      if(!open){
        spot(x,y+7,18,'#654c39','#fff3c8',2);
        trace([[x-7,y+3],[x-6,y-5],[x,y-9],[x+6,y-5],[x+7,y+3]],null,'#f9df9d',3);
        c.fillStyle='#ffcd64';c.fillRect(x-9,y+2,18,13);
        spot(x,y+8,2.4,'#604b3e');
      }
    }
    if(k==='s')toggle(x,y);
    if(k.includes('*')&&!(s.taken&(1<<i))){
      halo(x,y-7,42,'#ffcf59');star(x,y-7,22);
      if(ice)crystal(x+18,y+19,12);
    }
  }
  function tree([x,y,f,flag],active){
    let tall=f>.7;
    if(flag!=null)spot(x,y,32,null,'#bb5339',3,[4,5]);
    if(active){
      spot(x,y+3,31,'#34425355',null,0,[],13);
      sprite(tall?6:7,x,y-(tall?24:14),tall?96:87);
    }else{
      spot(x,y+4,24,'#bca68a','#8e7856',1.8,[],15);
      trace([[x-27,y],[x-8,y-10],[x+27,y+6],[x,y+14]],'#9fb080','#72744e',2);
      trace([[x-27,y],[x+13,y-14],[x,y+14]],'#c1c99c','#72744e',2);
    }
    if(flag!=null) trace([[x-10,y+14],[x,y+4],[x+10,y+14],[x,y+24]],'#ef8057','#fff3ce',2.5);
  }
  function path(ps,focus){
    trace(ps,null,'#30415a99',8);
    trace(ps,null,focus?'#ffd469':'#fffbdd',4.8,[2,11]);
  }
  function scene(canvas,l,s,view){
    c=canvas.getContext('2d');
    const {angle,targets,shades,walking,at,tip,t,guide,blink,flash}=view;
    c.setTransform(canvas.width/640,0,0,canvas.height/640,canvas.width/2,canvas.height/2);
    c.clearRect(-320,-320,640,640);c.lineCap=c.lineJoin='round';
    const [lx,ly]=pos(angle),open=E.starMask(l)===s.taken;
    // Eight layers of paper, wire, light, projected silhouettes, stitches and cutouts.
    spot(-1,7,286,'#916c4140');
    spot(0,3,285,'#deca9f','#b09a70',1.7);
    spot(0,0,285,'#f5e7c7','#a28b60',2);
    spot(0,0,279,null,'#fff7d8',2.5);
    spot(0,0,268,null,'#a9814b',3.5);
    spot(0,0,265,null,'#fff8e0',2.5);
    spot(0,0,246,null,'#bea780',1.8,[5,5]);
    let g=c.createRadialGradient(lx,ly,6,lx,ly,507);
    g.addColorStop(0,'#ffdf86');g.addColorStop(.53,'#fff3ce');g.addColorStop(1,'#ebe2d4');
    spot(0,0,E.radius,g,'#b4976f',2);
    c.save();c.beginPath();c.arc(0,0,E.radius,0,tau);c.clip();
    for(let i=-2;i<=2;i++){
      const p=pos(angle+6+i*1.04,240);
      trace([[lx,ly],p],null,'#fffef452',i===0?9:3);
    }
    for(const poly of shades)if(poly){
      const tint=c.createLinearGradient(lx,ly,-lx,-ly);
      tint.addColorStop(0,'#4b5677ef');tint.addColorStop(1,'#7b89abed');
      trace(poly,tint,'#586487',1.4);
      c.save();c.clip();
      for(let h=-460;h<460;h+=7)trace([[h-145,238],[h+145,-238]],null,'#e5eaff21',1.2);
      c.restore();
    }
    c.restore();
    for(let i=0;i<12;i++){
      const [x,y]=pos(i);
      const focus=tip===i||guide&&i===9;
      if(focus){
        spot(x,y,29+3*Math.sin(t/220),'#fff5b6','#d16f37',4,[9,5]);
        spot(x,y,19,'#ffcb58','#a56331',2);
      }else{
        spot(x,y,15,'#e2cb9f','#9c7956',2);
        spot(x,y-2,12,'#fff7da','#b69a6e',1.5);
      }
      spot(x,y,5,focus?'#a75530':'#b79768');
    }
    if(guide){
      c.beginPath();c.arc(0,0,302,-Math.PI*.57,-Math.PI*.92,true);ink('#c48345',3,[6,8]);
      trace([[-297,-96],[-293,-66],[-271,-87]],null,'#bd7836',4);
    }
    const actors=[];
    l.trees.forEach((treePos,j)=>actors.push([treePos[1],()=>tree(treePos,!!shades[j])]));
    l.pads.forEach((p,i)=>actors.push([p[1],()=>pad(p,i,s,open,tip===12+i,targets[i])]));
    actors.sort((a,b)=>a[0]-b[0]).forEach(([,paint])=>paint());
    targets.forEach((r,i)=>{
      if(!r||walking)return;
      const ps=r.map(p=>p.slice());
      const adjust=(a,b)=>mix(a,b,Math.min(.8,35/dist(a,b)));
      ps[0]=adjust(r[0],r[1]);ps[ps.length-1]=adjust(r.at(-1),r.at(-2));
      path(ps,tip===12+i);
    });
    if(view.aim){
      for(const [i,route] of view.aim.exits.entries()){
        if(!route||i===s.at)continue;
        const [x,y]=l.pads[i];
        const trail=route.map(p=>p.slice());
        const inset=(a,b)=>mix(a,b,Math.min(.8,37/dist(a,b)));
        trail[0]=inset(route[0],route[1]);
        trail[trail.length-1]=inset(route.at(-1),route.at(-2));
        trace(trail,null,'#fff5d1',6);
        trace(trail,null,'#bf632c',4,[9,7]);
        spot(x,y,39,null,'#fffbe1',7);spot(x,y,39,null,'#bd602b',4,[8,7]);
      }
    }
    const [x,y]=at,leap=walking?Math.abs(Math.sin(t/74)):0;
    if(!E.won(s)){
      spot(x,y+4,19-leap*3,'#29344a88',null,0,[],7);
      sprite(walking?1:blink?2:0,x,y-25-leap*7,walking?89:80,walking?view.left:l.pads[1][0]<x);
    }
    if(view.denied>=0){
      const [u,v]=l.pads[view.denied];
      spot(u,v,37,null,'#fff2d3',7);
      spot(u,v,37,null,'#b24e39',4,[5,4]);
      spot(u+23,v-22,14,'#ba503e','#fff4db',3);
      for(const d of [-1,1])trace([[u+23-5*d,v-27],[u+23+5*d,v-17]],null,'#fff7df',3);
    }
    if(flash){
      const [a,b,f]=flash;
      for(let i=0;i<7;i++){
        const [dx,dy]=pos(i*12/7,36+f*39);
        if(f<1)star(a+dx,b+dy-18,8*(1-f)+2);
      }
    }
    halo(lx,ly,51,'#ffbe38');spot(lx,ly,33,'#fff1b8','#b37a39',2.4);
    sprite(4,lx,ly-3,92);
    if(E.ice(l,s)){spot(lx+21,ly+19,18,'#e1f6ff','#4f81a0',2);crystal(lx+21,ly+19,14)}
  }
  function detail(canvas,type){
    c=canvas.getContext('2d');
    const w=canvas.width,h=canvas.height;
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
    c.translate(w/2,h/2);c.scale(h/100,h/100);c.lineJoin=c.lineCap='round';
    if(typeof type==='number') sprite(type,0,0,99);
    else if(type==='badge')star(0,0,39);
    else if(type==='switch'){c.scale(2,2);toggle(0,0)}
    else if(type==='ice')crystal(0,0,34);
    else if(type==='fragile'){spot(0,0,35,'#9e7160');crack(0,0)}
    else{
      trace([[-40,9],[90,3],[98,31],[-42,22]],'#7c89a4');
      sprite(4,-87,-9,74);sprite(6,-42,-5,57);
      path([[-15,16],[74,16]],true);
      sprite(1,9,-4,65);
      if(type==='star')star(78,6,21);
      else sprite(5,78,-7,66);
    }
  }
  return {scene,detail};
})();
