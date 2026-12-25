const Patisserie=(()=>{
  'use strict';
  const {TAU,W,H}=Dough;
  const res=150;
  const canvas=(w,h=w)=>{
    const c=document.createElement('canvas');
    c.width=w;c.height=h;return c;
  };
  const rng=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296;
  const gradient=(g,...colors)=>{
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
  };
  function stroke(c,color,width){
    c.lineWidth=width;c.strokeStyle=color;c.stroke();
  }
  function oval(c,x,y,rx,ry,fill,t=0){
    c.beginPath();c.ellipse(x,y,rx,ry,t,0,TAU);c.fillStyle=fill;c.fill();
  }
  function arc(c,r,a,b,color,w){
    c.beginPath();c.arc(0,0,r,a,b);stroke(c,color,w);
  }
  // A pencil tooth shared by the paper, wood, metal and cookie illustrations.
  function paper(size,amount=1){
    const tile=canvas(size),c=tile.getContext('2d'),rand=rng(72);
    const data=c.createImageData(size,size);
    for(let i=0;i<data.data.length;i+=4){
      const v=(rand()+rand()-1)*amount;
      data.data[i]=v<0?110:255;
      data.data[i+1]=v<0?60:252;
      data.data[i+2]=v<0?30:230;
      data.data[i+3]=Math.abs(v)*54;
    }
    c.putImageData(data,0,0);
    return tile;
  }
  const grain=paper(193,.46);
  function texture(c){
    c.save();c.globalCompositeOperation='source-atop';
    c.setTransform(1,0,0,1,0,0);
    c.fillStyle=c.createPattern(grain,'repeat');
    c.fillRect(0,0,c.canvas.width,c.canvas.height);c.restore();
  }
  const flavors=[
    ['#ffdf8d','#ffc366','#e28835','#995027','#ffe9a6','#60391e'],
    ['#e1e78e','#b4c667','#8a9a45','#665734','#f8f3b0','#444827'],
    ['#c08457','#a16044','#844329','#542f20','#edc799','#4a251b'],
    ['#ffc4a9','#f8967e','#d66d60','#a04937','#ffe0b7','#7a3e2b']
  ];
  function scatter(c,n,r,w,h,light,dark,size=1){
    for(let i=0;i<n;i++){
      const x=r()*w,y=r()*h,a=r()**3*size+.17,t=r()*TAU;
      c.globalAlpha=.23+.55*r();
      oval(c,x,y+a*.52,a,a*.65,light,t);
      oval(c,x,y,a*.84,a*.56,dark,t);
    }
    c.globalAlpha=1;
  }

  function wash(c,w,h,r,colors,n,rad){
    for(let j=0;j<n;j++){
      const x=r()*w,y=r()*h,a=r()*rad+rad*.24;
      const g=c.createRadialGradient(x,y,0,x,y,a);
      g.addColorStop(0,colors[j%colors.length]);g.addColorStop(1,colors[j%colors.length].slice(0,7)+'00');
      oval(c,x,y,a,a,g);
    }
  }
  const C=W*res,D=H*res;
  const rolled=new Path2D('M 140 43 C 265 28 392 51 515 43 Q 682 34 798 43 C 956 56 1095 12 1139 82 Q 1164 118 1156 279 C 1147 455 1167 462 1157 632 Q 1153 736 1160 844 C 1166 968 1140 1043 1030 1037 Q 860 1030 691 1036 C 549 1044 440 1026 256 1038 Q 92 1052 54 997 C 29 950 51 858 42 711 C 36 570 51 441 42 324 C 35 121 26 54 140 43Z');
  function table() {
    const art=canvas(C,D),c=art.getContext('2d'),r=rng(153);
    c.save();
    c.beginPath();c.roundRect(6,7,C-12,D-28,93);
    c.save();c.translate(0,14);
    c.fillStyle='#c49967';c.fill();
    c.restore();
    c.fillStyle=gradient(c.createLinearGradient(0,0,450,D),'#ffedc9','#f9e3bc','#f8e2bd');
    c.fill();stroke(c,'#9b704e',4);
    c.clip();
    for(let i=0;i<420;i++){
      const x=r()*1800-650,y=r()*D;
      c.beginPath();c.moveTo(x,y);
      c.bezierCurveTo(x+220,y-18+r()*36,x+365,y-19+r()*36,x+520*r()+340,y);
      stroke(c,i%3?'#b884532e':'#fff8e66b',.4+r()*2.6);
    }
    for(const y of [195,491,850]){
      const x=r()*850+150;
      for(let j=1;j<=5;j++){
        c.beginPath();c.ellipse(x,y,j*j*7,j*6,-.02,0,TAU);
        stroke(c,'#c1915a48',1.5);
      }
    }
    wash(c,C,D,r,['#fffce7a1','#fffaf38a','#bc894016'],95,181);
    for(let i=0;i<350;i++)oval(c,r()*C,r()*D,r()*4,r()*3,'#fffdf0a0',r()*3);
    c.beginPath();c.roundRect(15,16,C-30,D-49,85);stroke(c,'#fff7d6',5);
    c.beginPath();c.roundRect(22,22,C-44,D-62,82);stroke(c,'#b68a60a6',2);
    c.restore();
    // the edge of the wooden board
    c.beginPath();c.moveTo(6,D-108);c.quadraticCurveTo(6,D-10,104,D-9);
    c.lineTo(C-105,D-9);c.quadraticCurveTo(C-6,D-9,C-6,D-107);stroke(c,'#9a7150',4);
    texture(c);return art;
  }
  function roll(flavor){
    const art=canvas(C,D),c=art.getContext('2d'),r=rng(729);
    const colors=[
      ['#ffe49e','#ffdb8a','#f8c677','#efae61'],['#e7e99e','#d6db89','#ced37a','#b0ae55'],
      ['#dfac82','#cf9569','#c88a5e','#af724d'],['#ffd7b7','#ffc19e','#ffb293','#f29b76']
    ][flavor];
    c.fillStyle=gradient(c.createLinearGradient(C,0,C*.45,D*1.32),...colors);c.fill(rolled);
    c.save();c.clip(rolled);
    wash(c,C,D,r,['#fffada28','#933e000b','#fff6c72a'],260,171);
    c.strokeStyle='#9a440915';for(let i=3;i<40;i+=8){c.lineWidth=i;c.stroke(rolled);}
    c.lineWidth=8;c.strokeStyle='#fff3b982';c.translate(0,6);c.stroke(rolled);
    c.translate(0,-6);
    scatter(c,2200,r,C,D,'#fff1b6','#a04e1b80',3.5);
    for(let i=0;i<165;i++){
      const x=r()*C,y=r()*D;
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+6,y-6,x+16,y-4);
      stroke(c,'#a665392e',2);
      oval(c,x+8,y+1,6,2,'#fffbd854',-.22);
    }
    for(let i=0;i<52;i++){
      const x=r()*C,y=r()*D,s=1+r(),a=r()*TAU;
      oval(c,x,y,3*s,2*s,'#fff7d0b8',a);
      oval(c,x-6,y+4,2,1.5,'#fff7d074',a);
    }
    c.restore();texture(c);return art;
  }
  const wood=table(),rolls=[];
  function board(holes,flavor){
    const base=rolls[flavor]??(rolls[flavor]=roll(flavor));
    const sheet=canvas(C,D),s=sheet.getContext('2d');
    const art=canvas(C,D),c=art.getContext('2d');
    c.drawImage(wood,0,0);
    s.drawImage(base,0,0);
    s.globalCompositeOperation='destination-out';
    for(const p of holes)oval(s,p.x*res,p.y*res,res,res,'#fff');
    s.globalCompositeOperation='source-atop';
    s.lineWidth=3.8;s.strokeStyle='#985125b5';s.stroke(rolled);
    for(const p of holes){
      s.beginPath();s.arc(p.x*res,p.y*res,res,0,TAU);
      stroke(s,'#ad662b20',22);stroke(s,'#ffedab88',10);stroke(s,'#8c4824',4);
    }
    const side=canvas(C,D),a=side.getContext('2d');
    a.drawImage(sheet,0,0);
    a.globalCompositeOperation='source-in';
    a.fillStyle=flavors[flavor][3];a.fillRect(0,0,C,D);
    c.save();c.shadowColor='#713f2099';c.shadowBlur=11;c.shadowOffsetY=7;
    c.drawImage(side,-1,11);c.restore();
    a.fillStyle=flavors[flavor][2];a.fillRect(0,0,C,D);
    for(const dy of [8,6,4,2])c.drawImage(side,-1,dy);
    c.drawImage(sheet,0,0);
    const r=rng(96);
    for(const p of holes)for(let j=0;j<15;j++){
      const t=r()*TAU,d=(.76+r()*.22)*res;
      const x=p.x*res+Math.cos(t)*d,y=p.y*res+Math.sin(t)*d,b=1+r()**3*4;
      oval(c,x,y+1,b,b*.75,'#9950228c',t);oval(c,x,y,b,b*.75,flavors[flavor][1],t);
    }
    return art;
  }
  function trace(c,piece,color,width,includeRim=true){
    c.beginPath();
    for(const {c:p,a,b,outer} of piece.arcs){
      if(!includeRim && outer)continue;
      c.moveTo(p.x+Math.cos(a),p.y+Math.sin(a));c.arc(p.x,p.y,1,a,b);
    }
    stroke(c,color,width);
  }
  // Isolated layer for a single baked biscuit or a dark order silhouette.
  function biscuit(piece,flavor=0,size=192,ghost=false){
    const art=canvas(size),c=art.getContext('2d'),s=size*.449,r=rng(834);
    const f=flavors[flavor];
    c.save();
    c.translate(size/2,size/2);c.scale(s,s);
    oval(c,0,0,1,1,ghost?'#95785e':gradient(c.createRadialGradient(.33,-.38,.08,0,0,1),...f.slice(0,3)));
    c.globalCompositeOperation='destination-out';
    for(const p of piece.holes)oval(c,p.x,p.y,1,1,'#fff');
    c.globalCompositeOperation='source-atop';
    if(!ghost){
      c.save();c.setTransform(size/235,0,0,size/235,0,0);
      wash(c,235,235,r,['#ffe7a74a','#8439021e'],66,41);
      scatter(c,257,r,235,235,f[4],f[5]+'cf',3.1);
      for(let i=0;i<27;i++){
        const x=r()*235,y=r()*235,t=r()*TAU;
        oval(c,x,y,5.6,3.1,f[3]+'b9',t);
        oval(c,x,y-1,5.2,3,f[4],t);
      }
      for(let i=0;i<9;i++){
        const t=i*TAU/9;
        const x=117+71*Math.cos(t),y=117+71*Math.sin(t);
        oval(c,x,y+2,3.9,3.6,f[4]);oval(c,x,y,3.9,3.6,f[3]+'cf');
      }
      c.restore();
      trace(c,piece,f[3]+'62',.136);trace(c,piece,f[1],.083);
      trace(c,piece,f[3],.052);
      c.setLineDash([.066,.055]);trace(c,piece,f[4]+'c5',.103);
      c.setLineDash([]);trace(c,piece,f[3],.037);
    }else{
      trace(c,piece,'#6f5845',.055);
    }
    c.restore();texture(c);return art;
  }
  function ring(c,good=true){
    c.save();c.lineCap='round';
    const steel=good?['#336052','#a5d4b1','#538272','#e3f2c8','#477965','#c0d8a5','#336a5a']:['#8e482b','#ffdc94','#c07448','#fff4ca','#b45e45','#f5c77f','#9c533b'];
    const dark=good?'#2b584b':'#84472d';
    const g=gradient(c.createLinearGradient(-1,-.56,1,.62),...steel);
    c.translate(0,.02);
    arc(c,1,0,TAU,'#713a2188',.155);
    c.translate(0,-.034);
    arc(c,1,0,TAU,dark,.143);arc(c,1,0,TAU,g,.119);
    c.translate(0,-.045);
    arc(c,1,0,TAU,dark,.087);arc(c,1,0,TAU,g,.065);
    arc(c,.994,0,TAU,'#fffad9bb',.012);
    arc(c,1,3.57,4.19,'#fffadd',.03);arc(c,1,.18,.45,'#fffadd',.027);
    arc(c,1,3.42,3.48,'#fffadd',.026);arc(c,1,5.46,5.77,'#fffbe9',.019);
    for(const angle of [-.22,.22]){
      c.save();c.rotate(angle);
      c.beginPath();c.roundRect(-.055,-1.065,.11,.141,.023);
      c.fillStyle='#dea04c';c.fill();stroke(c,'#71432b',.016);
      oval(c,0,-1.012,.022,.022,'#fff9c2');c.restore();
    }
    c.beginPath();c.roundRect(-.267,-1.163,.534,.197,.08);
    c.fillStyle=gradient(c.createLinearGradient(0,-1.16,0,-.96),'#f4bf78','#ce763d','#a95730');c.fill();stroke(c,'#744226',.02);
    c.beginPath();c.moveTo(-.195,-1.106);c.lineTo(.1,-1.106);stroke(c,'#ffe2a4',.023);
    c.restore();
  }
  function live(c,p,m,free){
    c.save();c.translate(p.x,p.y);
    c.lineJoin='round';
    if(!m.empty){
      c.save();c.beginPath();c.arc(0,0,1,0,TAU);c.clip();
      c.beginPath();c.rect(-2,-2,4,4);
      for(const h of m.piece.holes){
        c.beginPath();c.rect(-3,-3,6,6);c.moveTo(h.x+1,h.y);c.arc(h.x,h.y,1,0,TAU);c.clip('evenodd');
      }
      oval(c,0,0,1,1,m.piece.parts>1?'#df4d344f':'#ffb22772');
      c.restore();
      trace(c,m.piece,m.hit||free?'#6a491e':'#a74f31',.035,false);
      trace(c,m.piece,'#fff8d9',.018,false);
      c.setLineDash([.088,.054]);arc(c,.862,0,TAU,'#fff8de',.027);
      c.setLineDash([]);
    }
    ring(c,!m.empty&&m.piece.parts===1&&(m.hit||free));
    c.restore();
  }
  // Draw in the same orientation as the mould. The order turns into place
  // here, whereas the biscuit itself turns on its way to the customer's tray.
  function loupe(c,m,order,sample,ok){
    const s=c.canvas.width/2;
    c.setTransform(s,0,0,s,s,s);
    c.clearRect(-1,-1,2,2);
    const ink=ok?'#2d644f':'#a34e2d';
    oval(c,0,0,.985,.985,'#fffdf3');
    arc(c,.97,0,TAU,ink,.034);
    arc(c,.914,0,TAU,'#c6b590',.015);
    oval(c,0,0,.85,.85,'#f0ebd8');
    c.save();c.scale(.836,.836);
    c.lineJoin='round';
    arc(c,1,0,TAU,'#cbb590',.016);
    if(!m.empty){
      c.drawImage(sample,-1.114,-1.114,2.228,2.228);
      trace(c,m.piece,m.piece.parts>1?'#bd472d':'#9e5f29',.023);
    }
    if(order){
      c.rotate(-m.angle);
      trace(c,order,'#fffef0',.049);
      c.setLineDash([.107,.064]);trace(c,order,ink,.031);
    }
    c.restore();
  }
  return {board,live,loupe,ring,biscuit,paper,texture,canvas,flavors,trace};
})();