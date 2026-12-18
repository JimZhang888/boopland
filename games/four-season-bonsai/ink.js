/* Procedural pencil and watercolour. Every mark on a branch keeps its own seed. */
const Ink=(()=>{
  const tau=Math.PI*2;
  const brown='#654d3d';
  let c,rand,grain;
  function stroke(color,w=1) { c.strokeStyle=color;c.lineWidth=w;c.stroke(); }
  function fill(color) { c.fillStyle=color;c.fill(); }
  function oval(x,y,a,b,col,edge,w=.7,angle=0) {
    c.beginPath(); c.ellipse(x,y,a,b,angle,0,tau);
    if(col) fill(col); if(edge) stroke(edge,w);
  }
  function pen(path,col,width) {
    c.strokeStyle=col;c.lineWidth=width;c.stroke(new Path2D(path));
  }
  function paint(path,color,edge,width=.8) {
    const p=new Path2D(path);c.fillStyle=color;c.fill(p);
    if(edge) {c.strokeStyle=edge;c.lineWidth=width;c.stroke(p);}
    return p;
  }
  function wash(x,y,w,h,center) {
    c.save();c.translate(x,y);c.scale(w,h);
    let g=c.createRadialGradient(0,0,.05,0,0,1);
    g.addColorStop(0,center);g.addColorStop(1,center.slice(0,7)+'00');
    oval(0,0,1,1,g); c.restore();
  }
  function texture(ctx,w,h,opacity=1) {
    if(!grain) {
      grain=document.createElement('canvas');grain.width=grain.height=204;
      let gc=grain.getContext('2d'),g=gc.createImageData(204,204),r=Bonsai.random(464);
      for(let i=0;i<g.data.length;i+=4) {
        g.data[i]=g.data[i+1]=g.data[i+2]=r()<.5?4:255;
        g.data[i+3]=Math.floor(r()*29);
      }
      gc.putImageData(g,0,0);
      for(let i=0;i<250;i++) {
        gc.fillStyle=r()>.5?'#ffffff2a':'#65371112';
        gc.fillRect(r()*204,r()*204,1+r()*4,.5);
      }
    }
    ctx.save();ctx.resetTransform();ctx.globalAlpha=opacity;
    ctx.fillStyle=ctx.createPattern(grain,'repeat');ctx.fillRect(0,0,w,h);
    ctx.restore();
  }
  function flecks(x,y,w,h,n,col,r) {
    for(let i=0;i<n;i++) {
      let k=(rand()+.2)*r;
      oval(x+w*rand(),y+h*rand(),k,k*(.5+rand()*.45),col);
    }
  }
  const glazes=[
    ['#37666b','#7fb2ad','#b2d2bf','#679795','#384f50','#f9ebbd'],
    ['#854b39','#c57653','#f0b889','#b36045','#673e31','#ffe4b3'],
    ['#555a75','#9299b3','#bbc1cf','#637b93','#424462','#f8e4c2'],
    ['#9a8164','#e2ca98','#fcf1cd','#d5b78a','#805c39','#547971']
  ];
  function spray(x,y,scale,col) {
    c.save();c.translate(x,y);c.scale(scale,Math.abs(scale));
    pen('M0 3 Q14 -10 36 -5 M19 -6 Q27 -5 30 0',col,1.2);
    for(let i=0;i<4;i++) {
      let a=i*7+9,b=-2-i*1.5;
      oval(a,b-3,4.7,1.85,col,null,0,.65);
      oval(a+2,b+3,4,1.45,col,null,0,-.5);
    }
    c.restore();
  }
  function pot(type,winter) {
    rand=Bonsai.random(1626);
    const [dark,base,light,shade,edge,pattern]=glazes[type];
    wash(-6,61,146,14,'#75502f4a');
    wash(1,60,84,6,'#653d2752');
    for(let i=0;i<70;i++){
      const x=rand()*207-112;
      c.fillStyle='#71482712';c.fillRect(x,57+rand()*8,rand()*15,.8);
    }
    for(let i of [-1,1]) {
      c.save();c.scale(i,1);
      paint('M43 47 L47 60 Q57 62 71 58 L75 45Z',dark,edge,1.4);
      pen('M51 59 L67 57',base,2);
      c.restore();
    }
    const g=c.createLinearGradient(-104,0,104,0);
    [dark,shade,base,light,base,shade,dark].forEach((color,i)=>g.addColorStop([0,.09,.4,.72,.82,.94,1][i],color));
    const bowl=paint('M-102 13 Q-99 35 -83 48 C-61 58 61 59 82 48 Q99 35 102 13Z',g,edge,1.6);
    c.save();c.clip(bowl);
    paint('M-104 36 Q2 58 102 35L101 60H-110Z','#522e273a');
    pen('M-97 39 Q-1 61 96 40',pattern,1.3);
    pen('M-92 43 Q-4 65 92 43',dark,.8);
    flecks(-102,12,204,44,340,'#42261624',.68);
    flecks(-102,16,204,44,160,'#fff3c858',.75);
    for(let i=0;i<21;i++) {
      let x=rand()*200-100;
      pen('M'+x+' 23 q-4 9 -1 12 l-3 6','#55443016',.52);
    }
    spray(10,37,.81,pattern);spray(-10,37,-.81,pattern);
    for(let k=0;k<5;k++){
      let a=k*tau/5;
      oval(4*Math.sin(a),37-4*Math.cos(a),2.4,3.3,pattern,null,0,a);
    }
    oval(0,37,2,1.9,dark);
    pen('M47 30 Q63 29 68 26 M49 33 L59 32','#ffffe583',2);
    c.restore();
    paint('M-109 5L-107 15 C-97 31 92 31 107 15L109 5Z',g,edge,1.4);
    pen('M-104 15 C-76 28 84 27 103 14',dark,.75);
    pen('M-24 21 Q62 22 97 14','#fff6d799',1.6);
    oval(0,5,109,12.5,light,edge,1.2,-.003);
    oval(0,5,103,9.6,dark,edge,1.1);
    oval(0,6.2,100,8,'#73553c','#473f2d',.8);
    for(let i=0;i<164;i++) {
      const x=rand()*186-93;
      oval(x,5+(rand()*2-1)*Math.sqrt(1-x*x/9000)*7,rand()*2.7,rand()*1.4,['#492f26','#a28a62','#c4a275','#906a4b'][i%4]);
    }
    for(let [x,y,w,h] of [[-64,5,19,14],[-37,6,13,8],[56,5,14,10]]) {
      c.save();c.translate(x,y);c.scale(w/16,h/14);
      paint('M-16 0 Q-12 -11 -4 -13 L6 -11 Q13 -10 16 0 Q13 5 -15 3Z','#9a9386',brown,1);
      paint('M-12 -4L-4 -13L6 -11 L12 -4L0 -7Z',winter?'#f8fcfd':'#dfd2b4');
      pen('M-10 -3 L0 -7 L4 0 M8 -7 L12 -3','#685a4c',.65);
      c.restore();
    }
    moss(-41,6,27,winter);
    moss(36,6,34,winter);
    moss(72,6,14,winter);
  }
  function moss(x,y,w,snow) {
    oval(x,y-1,w,6,'#566346','#52603f');
    for(let i=0;i<41;i++){
      let k=rand()*2-1,h=Math.sqrt(1-k*k);
      oval(x+k*w,y-8*h*rand(),1+rand()*3.1,2+h*rand()*2,['#627842','#93a255','#81944b','#b1b264'][i%4]);
    }
    for(let i=0;i<32;i++) {
      let k=rand()*2-1;
      oval(x+w*k,y-Math.sqrt(1-k*k)*(rand()*9+1),.84,1.28,snow?'#eaf0e1':'#e3d58c');
    }
    if(snow) oval(x,y-9,w*.85,4.4,'#fffefa','#bad0dc');
  }

  function trunk(v,winter,selected) {
    c.save(); c.translate(v.parent.x,v.parent.y);c.rotate(v.angle*Math.PI/180);
    let l=v.len,w=v.radius,b=v.bend-v.len*v.wire*.004;
    const x=t=>-2*b*t*(1-t);
    const radius=t=>w*(1-t*.57)+(!v.p?6*(1-t)**5:0);
    const path = new Path2D();
    path.moveTo(-radius(0),0);
    path.quadraticCurveTo(-b-w*.68,-l*.5,-radius(1),-l);
    path.quadraticCurveTo(0,-l-w*.68,radius(1),-l);
    path.quadraticCurveTo(-b+w*.74,-l*.5,radius(0),0);
    path.quadraticCurveTo(0,w*.56,-radius(0),0);
    let g=c.createLinearGradient(-w-b*.3,0,w-b*.3,0);
    ['#694636','#926047','#be8f64','#906349'].forEach((col,i)=>g.addColorStop([0,.25,.8,1][i],col));
    c.fillStyle=g;c.fill(path);c.strokeStyle=selected?'#a14b31':'#584234';c.lineWidth=selected?2.3:Math.min(w*.42,1.25);c.stroke(path);
    c.save();c.clip(path);
    for(let i=0;i<w*2.9;i++) {
      let a=rand()*.76,depth=.11+rand()*.5,side=rand()*1.98-.99;
      c.beginPath();
      for(let j=0;j<7;j++) {
        const t=Math.min(1,a+j*depth/6);
        c.lineTo(x(t)+side*radius(t)+(rand()-.5)*w*.13,-t*l);
      }
      stroke(i%3?'#50352767':'#f5c896ae',.26+rand()*.77);
    }
    if(w>7) {
      let px=x(.54)+w*.23;
      oval(px,-l*.54,1.8,4.3,'#81523a','#d6ab7a',.6);
      oval(px,-l*.54,1,2,'#52301d');
      flecks(-w,-l,2*w,l,54,'#3e251d38',.56);
    }
    c.restore();
    if(v.p && w>2.8) {
      // Connect the bark across a fork and leave a shallow branch collar.
      oval(0,0,w*.95,w*.66,'#9b6745');
      c.beginPath();c.moveTo(-w*.62,w*.13);c.quadraticCurveTo(-w*.52,-2,x(.22)-w*.3,-l*.22);stroke('#754934bc',w*.22);
      c.beginPath();c.moveTo(w*.33,w*.18);c.quadraticCurveTo(w*.35,-2,x(.24)+w*.44,-l*.24);stroke('#cea16fc0',.97);
    }
    if(v.wire) {
      for(let j=0;j<5;j++) {
        const t=.13+j*.168,r=radius(t);
        c.beginPath();c.moveTo(x(t)-r,-l*t+2);
        c.quadraticCurveTo(x(t),-l*t+2,x(t)+r,-l*t-2);
        stroke('#79432a',2.4);stroke('#e7a45d',1.15);
      }
    }
    if(winter) {
      let side=v.angle>0?1:-1;
      c.beginPath();
      for(let i=0;i<10;i++) {
        let t=.09+.086*i;
        c.lineTo(x(t)+side*radius(t)+rand(),-t*l);
      }
      let weight=Math.abs(Math.sin(v.angle*.01745))*3.6+1;
      stroke('#a0b3bd',weight+1.6);stroke('#faffff',weight);
    }
    if(v.bud){
      oval(0,-l,4,3,'#e6b481','#664331');
      oval(1,-l-3,2.4,4,'#c98346','#784629',.8,.5);
    }
    c.restore();
  }
  function root(w,snow){
    for(let k of [-1,1]){
      c.save();c.scale(k*w/14,1);
      paint('M11 -18 Q12 -4 36 4 Q34 6 17 3 L24 7 Q13 8 1 2 L-5 -6','#946041');
      pen('M11 -18 Q12 -4 36 4 Q34 6 17 3 L24 7 Q13 8 1 2','#50392c',1);
      pen('M9 -13 Q11 -1 25 2 M8 -7 Q11 3 19 5','#c8996a',1.35);
      c.restore();
    }
    moss(-4,7,15,snow);
  }
  const greens=['#527149','#81984c','#749456','#b4bb62','#9cb66a','#6f9166'];
  const reds=['#c63c2b','#cf6240','#b64030','#f58844','#e0673b','#da4d2c'];
  const yellow=['#c28332','#d79539','#e4b14c','#f6cb58','#ed9e32','#eec457'];
  const paths=[
    'M0 1 Q-8 -7 -1 -16 Q9 -8 0 1Z',
    'M0 0 L-7 -2 -4 -4 -10 -10 -4 -8 -4 -12 -2 -10 0 -18 2 -10 5 -14 4 -8 10 -11 5 -5 8 -4 4 -2Z',
    'M0 0 Q0 -4 -10 -9 Q-9 -14 -5 -14 Q-3 -17 -1 -13 L0 -10 L1 -15 Q6 -16 8 -12 Q11 -12 10 -8 Q3 -5 0 0Z'
  ];
  function leaf(type,autumn,col) {
    paint(paths[type],col,autumn?'#942e21b0':'#405131a6',.62);
    pen('M0 2 Q-1 -4 0 -12','#59462c98',.6);
    pen(type?'M0 -1 L5 -8 M-1 -2 L-6 -9 M0 -1 L3 -11':'M0 -5L3 -9 M-1 -7L-3 -9 M0 -1Q4 -5 1 -13','#fffdbc85',.78);
    oval(-1,-12,.6,1.4,'#fffecb87');
  }
  function blossom() {
    const pink=['#efa09c','#ffaead','#ffc6ba','#ffded1','#fff0da'][~~(rand()*5)];
    for(let i=0;i<5;i++) {
      c.rotate(tau/5);
      paint('M0 0 Q-5 -3 -4 -8 Q-3 -11 0 -9 Q5 -11 4 -5 Q3 -1 0 0Z',pink,'#b95d54bd',.52);
      paint('M0 0 Q-4 -4 -1 -7 L0 -4 L2 -6 Q3 -2 0 0','#dc52603b');
      pen('M0 0 L1 -3.7','#bd5354',.72);
      oval(1,-3.8,.88,.88,'#ebad44','#b27732',.3);
    }
    oval(0,0,1.75,1.75,'#f7ce65','#b4773f',.6);
  }
  function crown(v,tree,bare,tip) {
    const season=tree.time%4,type=tree.species;
    rand=Bonsai.random(v.id*36131+tree.seed*1749);
    c.save();c.translate(v.x,v.y);
    if(season===3) {
      if(tip) {
        c.rotate(v.angle*.01745);
        for(let s of [-1,1]) {
          pen('M0 2 Q0 -5 '+s*7+' -13',brown,1.14);
          oval(s*7,-13,1.85,3,'#9d493a',brown,.7,s*.6);
        }
        oval(0,0,5.5,2.9,'#fffefa','#b6c7d0',.9);
      }
      c.restore();return;
    }
    const autumn=season===2, flowers=season===0 && type===0;
    const colors=autumn ? type===2?yellow:reds : greens;
    const size=(tip ? 1:.68)*(tree.nodes.length<22?1.13:1);
    c.scale(size,size);
    if(bare) c.globalAlpha*=.44;
    wash(0,-7,28,22,flowers?'#e9909d6e':autumn?'#cf722261':'#73973454');
    if(!flowers) {
      for(let i=-1;i<=1;i++){
        const xx=i*(12+rand()*7),yy=-11+rand()*10;
        c.beginPath();c.moveTo(0,1);c.quadraticCurveTo(xx/2,-1,xx,yy);stroke('#765337',1.3);
        for(let j=-1;j<=1;j++){
          c.save();c.translate(xx,yy);c.rotate(j*.86+i*.69);
          let k=.78+rand()*.52;c.scale(k,k);
          leaf(type,autumn,colors[Math.floor(rand()*5)]);c.restore();
        }
      }
    }
    let count=tip?17:10;
    for(let i=0;i<count;i++){
      const a=(i/count)*tau+rand()*.35;
      let x=Math.sin(a)*(4+rand()*11),y=-8+Math.cos(a)*(3+rand()*6);
      c.save();c.translate(x,y);c.rotate(Math.PI-a+(rand()-.5)*.86);
      let s=(.62+rand()*.64)*(flowers?.82:1);
      c.scale(s,s);
      let shade=~~(rand()*3)+(y<-7?3:0);
      leaf(type,autumn,season===0&&type===1?['#ad5a3d','#e78951','#c87b3c','#ebaf5b'][i%4]:colors[shade]);
      c.restore();
    }
    if(flowers){
      for(let i=0;i<(tip?7:4);i++) {
        let a=rand()*tau,d=i===0?0:9+rand()*12;
        c.save();c.translate(Math.cos(a)*d,Math.sin(a)*d*.8-8);
        const s=.52+rand()*.72;
        c.scale(s,s);c.rotate(a);blossom();c.restore();
      }
    } else if(!type && season===1 && v.id%3===0) {
      pen('M3 3 L6 13 M3 3 L-1 10',brown,.72);
      for(let [x,y] of [[-1,10],[6,13]]){
        oval(x,y,4,4.5,'#ba503b','#814334');
        oval(x+1.4,y-1,1,1,'#ffdfa7');
      }
    }
    c.restore();
  }
  function scene(ctx,t,model,options={}) {
    c=ctx;c.save();c.lineJoin=c.lineCap='round';
    const winter=t.time%4===3;
    pot(t.pot,winter);
    const chosen=options.chosen;
    const {branches,tips}=model;
    for(let v of branches) {
      rand=Bonsai.random(t.seed+v.id*337);
      trunk(v,winter,chosen?.has(v.id));
    }
    root(branches[0].radius,winter);
    const depth=Math.max(...branches.map(v=>v.depth));
    for(let v of branches) if(v.children.length && v.depth>=depth-2 && v.depth>2) crown(v,t,options.bare,false);
    for(let v of tips) crown(v,t,options.bare,true);
    c.restore();
  }
  function frame(model,w,h) {
    const xs=model.branches.map(v=>v.x);
    const left=Math.min(-135,...xs.map(x=>x-48));
    const right=Math.max(135,...xs.map(x=>x+48));
    const top=Math.min(-214,...model.branches.map(v=>v.y-57));
    const scale=Math.min(w/(right-left),h/(84-top));
    const x=w*.5-scale*(right+left)/2;
    const y=h*.5-scale*(top+84)/2;
    return {scale,x,y};
  }
  function wallpaper(t,landscape) {
    const cv=document.createElement('canvas');
    const w=cv.width=landscape?2560:1440,h=cv.height=landscape?1440:2560;
    const ctx=cv.getContext('2d');
    ctx.fillStyle=['#fff4e9','#f2f5e8','#fff2da','#ebf1f2'][t.time%4];
    ctx.fillRect(0,0,w,h);
    const model=Bonsai.shape(t),f=frame(model,w*.91,h*.84);
    ctx.translate(f.x+w*.045,f.y+h*.08);ctx.scale(f.scale,f.scale);
    scene(ctx,t,model);texture(ctx,w,h,.36);
    return cv;
  }
  return {scene,frame,texture,wallpaper};
})();
