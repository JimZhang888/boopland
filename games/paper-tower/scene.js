(() => {
  'use strict';
  const canvas=document.querySelector('canvas'),c=canvas.getContext('2d');
  const tau=2*Math.PI;
  let W,H,S,X,Y,rows;
  const px=x=>X+x*S, py=y=>Y-y*S;
  const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
  function path(points,fill,stroke,w=1,closed=true) {
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    if(closed)c.closePath();
    paint(fill,stroke,w);
  }
  function paint(fill,stroke,w) {
    if(fill){c.fillStyle=fill;c.fill();}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke();}
  }
  const line=(a,b,x,y,color,w=1)=>path([[a,b],[x,y]],null,color,w,false);
  function circle(x,y,r,fill,stroke,w=1) {
    c.beginPath();c.arc(x,y,r,0,tau);paint(fill,stroke,w);
  }
  function rect(x,y,w,h,r,fill,stroke,lineWidth=1) {
    c.beginPath();c.roundRect(x,y,w,h,r);paint(fill,stroke,lineWidth);
  }
  function gradient(y,h,...colors) {
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
  }
  function text(str,x,y,size,color,bold=false) {
    c.fillStyle=color;c.font=(bold?'bold ':'')+size+'px Georgia,serif';c.textAlign='center';
    c.textBaseline='middle';c.fillText(str,x,y);
  }
  function layout(v) {
    const {width,height}=canvas.getBoundingClientRect();
    const ratio=Math.min(devicePixelRatio||1,2);
    if(canvas.width!==Math.round(width*ratio)||canvas.height!==Math.round(height*ratio)){
      canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    }
    W=width;H=height;
    c.setTransform(ratio,0,0,ratio,0,0);
    c.lineCap=c.lineJoin='round';
    const span=Math.min((W-43)/11,96);
    const filled=Math.max(0,...v.edges.map(e=>Math.max(e[1],e[3])));
    rows=Math.min(v.L.max,Math.max(8,v.L.h/2+2,filled+2,Math.floor((H-22)/span-2.1)));
    S=Math.min(span,(H-22)/(rows+2.1),(H-55)/rows);
    X=W/2;
    Y=H-Math.max(16,(H-(rows+.64)*S)/2);
  }
  function nearest(x,y,L) {
    const r=canvas.getBoundingClientRect();
    const a=(x-r.left-X)/S,b=(Y-y+r.top)/S;
    if(a<-5.8 || a>5.8 || b<-.85 || b>rows+.8) return null;
    let i=clamp(Math.round(a),-5,5),j=clamp(Math.round(b),0,rows);
    if(!j) {
      const near=L.anchors.reduce((p,q)=>Math.abs(p-a)<Math.abs(q-a)?p:q);
      if(Math.abs(near-a)>1.1)return null;
      i=near;
    }
    return [i,j];
  }
  function hit(clientX,clientY,edges) {
    const r=canvas.getBoundingClientRect(),x=clientX-r.left,y=clientY-r.top;
    let best=-1,d=clamp(.4*S,8,20);
    edges.forEach(([a,b,A,B],i)=>{
      const dx=px(A)-px(a),dy=py(B)-py(b);
      const t=clamp(((x-px(a))*dx+(y-py(b))*dy)/(dx*dx+dy*dy),0,1);
      const dist=Math.hypot(x-px(a)-dx*t,y-py(b)-dy*t);
      if(dist<=d){d=dist;best=i;}
    });
    return best;
  }
  function foundation(L) {
    const s=S,half=Math.min(W*.475,5.5*S);
    c.save();c.translate(X,Y);
    const h=clamp(S*.42,9,28);
    rect(-half,4,2*half,h,3,gradient(4,h,'#d4b99399','#e3cfac55','#f6ead600'));
    for(let j=-half+9;j<half-7;j+=9){
      line(j,6,j-5,6+h*(.39+.16*Math.sin(j)),'#b0916060',.9);
    }
    line(-half,4,half,4,'#957957',1.5);
    line(-half+6,1,half-7,1,'#b8956480',1);
    for(const i of L.anchors) {
      c.save();c.translate(i*s,0);const k=clamp(s/53,.37,1.48);c.scale(k,k);
      rect(-21,6,42,9,2,'#998e75','#665e4f',1.3);
      path([[-20,5],[-16,-3],[15,-3],[20,5],[20,10],[-20,10]],'#e7cc8a','#695742',1.25);
      for(let j=-18;j<=10;j+=10) path([[j+5,3],[j+10,3],[j+5,10],[j,10]],'#6d6752');
      rect(-17,-3,34,5,1,'#f1e2bb','#806e56',1.25);
      c.restore();
    }
    c.restore();
  }
  function sheet(L,cover) {
    const goal=L.h/2;
    const margin=clamp((W-10*S)/2-22,9,42);
    const ruler=clamp(px(-5)-27,15,W*.11);
    const top=py(rows);
    for(let i=1;i<=rows;i++) {
      const y=py(i);
      if(!cover){
        line(margin,y,W-margin,y,'#839c9929',.8);
        if(i<rows && S>23)line(margin,y-S/2,W-margin,y-S/2,'#839c9915',.7);
      }
      if(!cover && (S>20 || !(i%2)) && i!==goal)
        text(String(i*2),ruler,y,clamp(S*.28,10,14),'#747d73');
    }
    if(!cover) {
      for(let i=-5;i<=5;i++){
        line(px(i),top,px(i),Y,'#839c992f',.8);
        if(i<5&&S>23)line(px(i+.5),top,px(i+.5),Y,'#839c9915',.7);
        for(let j=1;j<=rows;j++)circle(px(i),py(j),clamp(S*.041,1.25,2.45),'#7589819c');
      }
      if(S>=22)text('m',ruler,top-17,13,'#797d6b',true);
      if(goal) {
        const y=py(goal);
        c.setLineDash([6,6]);line(ruler+11,y,W-ruler-4,y,'#5d9178',1.75);c.setLineDash([]);
        const k=clamp(S/44,.67,1.2);
        c.save();c.translate(Math.max(21,ruler),y);c.scale(k,k);
        path([[-20,-12],[12,-12],[21,0],[12,12],[-20,12]],'#52826b','#3f7058');
        text(L.h+' m',-2,1,13,'#fffcec',true);
        c.restore();
        c.save();c.translate(Math.min(W-26,W-ruler-14),y);c.scale(k,k);
        line(0,5,0,-33,'#765c42',2);circle(0,-34,2.6,'#d1a451','#82572b');
        path([[1,-32],[24,-28],[17,-21],[23,-14],[1,-17]],'#6a9977','#457057',1.3);
        line(4,-29,17,-27,'#def0c67d',1.4);c.restore();
      }
    }
    foundation(L);
  }
  function joint(x,y,pin=false) {
    const r=clamp(S*(pin ? .186 : .126),pin?4:2.8,pin?14:10);
    circle(x+.6,y+1.7,r+.8,'#5d412333');
    circle(x,y,r,pin?'#65786c':'#dca556','#714e2e',Math.max(.95,r*.165));
    circle(x,y-.2,r*.69,pin?'#f4d59f':'#fff0c5','#85603b',Math.max(.65,r*.11));
    if(pin)circle(x,y,r*.37,'#805d3c');
    else line(x-r*.24,y+r*.2,x+r*.24,y-r*.2,'#ab875a',Math.max(.7,r*.13));
    circle(x-r*.34,y-r*.37,r*.15,'#fffcef');
  }
  const heat=r=>r<.52?'#579774':r<.8?'#e1ad47':'#d75639';
  function beam(a,b,m,stress=null,broken=false,select=false) {
    const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy);
    if(d<1)return;
    const w=clamp(S*(m===3 ? .27 : m===1 ? .226 : .19),3,17);
    c.save();c.translate(...a);c.rotate(Math.atan2(dy,dx));
    if(select)line(0,0,d,0,'#d44e3966',w+8);
    const shade=stress===null?null:heat(stress);
    if(broken) {
      c.setLineDash([4,5]);line(0,0,d,0,'#cc60478a',1.75);c.setLineDash([]);
    } else if(m===2) {
      line(0,1,d,1,'#53482b',w*.51);
      line(0,0,d,0,shade||'#9b9b58',w*.38);
      c.setLineDash([2,4]);line(0,-.4,d,-.4,'#fff3be',w*.15);c.setLineDash([]);
    } else if(m===3){
      rect(1,2-w/2,d,w,2,'#65584932');
      rect(0,-w/2,d,w,1,shade||gradient(-w/2,w,'#e5ded3','#c2b9ab','#a2988b'),'#655e54',clamp(w*.13,.85,2));
      line(2,-.32*w,d-2,-.32*w,'#fff9e595',w*.14);
      for(let i=5;i<d-3;i+=7){
        circle(i,w*.23*Math.sin(i*17),clamp(w*(.06+.029*Math.sin(i)),.45,1.6),'#5c574d99');
        circle(i+2.4,w*.24*Math.cos(i),w*.056,'#faf3dea0');
      }
    } else {
      const rim=m?'#435662':'#855535';
      rect(1,2-w/2,d,w,2,'#75513230');
      rect(0,-w/2,d,w,1.5,shade||gradient(-w/2,w,...(m?['#b6d1d5','#82a2ae','#678390']:['#ffdf94','#f2bb68','#db944c'])),rim,clamp(w*.126,.85,1.9));
      line(2,-.28*w,d-2,-.28*w,'#fff5cf99',w*.13);
      if(m)line(2,w*.28,d-2,w*.28,'#425e7390',w*.16);
      else if(!shade) {
        for(let i=0;i<3;i++) {
          const q=.07+.25*i,h=w*(i%2?.17:-.02);
          line(q*d,h,(q+.19)*d,h+.46,'#a764345e',Math.max(.62,w*.072));
        }
        if(d>w*5) {
          c.beginPath();c.ellipse(d*.38,0,w*.44,w*.121,0,0,tau);paint(null,'#ac6c3988',.7);
        }
      }
    }
    c.restore();
  }
  function weight(x,y,angle,span,amount,travel) {
    const k=clamp(S/52,.36,1.58),u=span/2;
    c.save();c.translate(x,y);c.rotate(angle);
    rect(-u,-13*k,2*u,10*k,2,'#6a8b82','#435f57',1.35);
    line(-u+2,-10*k,u-2,-10*k,'#b7ccb2',k*1.8);
    c.translate(0,-14*k-travel);c.scale(k,k);
    c.save();c.scale(.99,.99);
    c.beginPath();c.arc(0,-38,13,0,tau);paint(null,'#8e432e',10);
    c.beginPath();c.arc(0,-38,13,0,tau);paint(null,'#da7950',6.6);
    c.beginPath();c.arc(0,-38,14,3.4,4.95);paint(null,'#ffbd8b',1.9);
    c.restore();
    const outline=[[-31,-5],[-24,-32],[-20,-35],[21,-35],[25,-32],[32,-5],[30,-1],[-29,-1]];
    path(outline,gradient(-36,36,'#f69762','#df6c47','#c05339'),'#884831',1.8);
    path([[-29,-5],[-22,-31],[-18,-33],[2,-33]],null,'#ffd5a5',1.9,false);
    for(let i=0;i<5;i++)line(23+i*.8,-22+i*3,17+i*1.55,-16+i*3,'#a7473370',1.15);
    rect(-33,-6,66,6,2.2,'#ad5138','#81402c',1.5);
    text(amount+' t',0,-18,amount.toString().length>=5?12:amount.toString().length>3?14:18,'#fffbe1',true);
    c.restore();
  }
  function loadedBeam(b,m) {
    const a=[px(b.a.x),py(b.a.y)],z=[px(b.b.x),py(b.b.y)];
    if(b.broken||!b.patch||!b.pressure||Math.abs(Tower.beamSag(b,.5))*S<.65)
      return beam(a,z,m,b.stress,b.broken);
    const pts=[];
    for(let i=0;i<=24;i++){
      const f=i/24;
      pts.push([a[0]+(z[0]-a[0])*f,a[1]+(z[1]-a[1])*f-Tower.beamSag(b,f)*S]);
    }
    const w=clamp(S*(m===3 ? .27 : m===1 ? .226 : .19),3,17);
    path(pts,null,'#585645',w,false);
    path(pts,null,heat(b.stress),w*.76,false);
    path(pts.map(([x,y])=>[x,y-w*.23]),null,'#fffbd580',w*.13,false);
  }
  function arrows(s){
    const k=clamp(S/46,.53,1.25);
    for(const p of s.contacts){
      const h=8+29*p.share;
      c.save();c.translate(px(p.x),py(p.y)+8*k);c.scale(k,k);
      path([[-2,0],[2,0],[2,h-6],[6,h-6],[0,h+1],[-6,h-6],[-2,h-6]],'#ac4424','#fff8e7',1.25);
      c.restore();
    }
  }
  function pencil(x,y) {
    c.save();c.translate(x,y);c.rotate(-.89);const k=clamp(S/51,.45,1.6);c.scale(k,k);
    path([[0,0],[19,-7],[84,-7],[84,7],[18,7]],'#f9d397','#905134',1.3);
    path([[0,0],[7,-2.7],[7,2.7]],'#494439','#514337');
    path([[18,-7],[76,-7],[76,7],[18,7],[21,3],[17,0],[21,-3]],'#de6d4c','#955438');
    line(23,-4,75,-4,'#ffb18a',2.8);line(23,4,75,4,'#ab4731',2);
    rect(81,-6.8,11,13.6,3,'#e69178','#915239');rect(75,-7.3,10,14.6,1,'#c1b590','#756442');
    line(78,-7,78,7,'#eee1be',1.6);c.restore();
  }
  // Copy the actual drawn area so the touch lens and the hit test agree,
  // even after the grid expands to fit a tall structure.
  function loupe([x,y]){
    if(S>45 || x<0 || y<0 || x>W || y>H)return;
    const r=clamp(H*.15,29,46),ratio=canvas.width/W;
    const zoom=clamp(36/S,1.65,4);
    const cx=clamp(x+(x<W/2?1:-1)*(r+43),r+3,W-r-3);
    const cy=clamp(y-58,r+3,H-r-3);
    c.save();
    circle(cx,cy,r,'#fffcf4','#816c4e',2);c.clip();
    c.drawImage(canvas,(x-r/zoom)*ratio,(y-r/zoom)*ratio,2*r/zoom*ratio,2*r/zoom*ratio,cx-r,cy-r,2*r,2*r);
    circle(cx,cy,3,'#b65e30','#fff8e2',1);
    c.restore();
  }
  function draw(v,cover=false) {
    layout(v);
    if(S<=0)return;
    if(cover) { S=H/7.6;Y=H*.831; }
    c.clearRect(0,0,W,H);
    if(cover)rect(0,0,W,H,0,'#fcf2df');
    sheet(v.L,cover);
    if(v.preview)v={...v,edges:v.preview,mark:null};
    const sim=v.sim,live=sim && !sim.stop,rail=live?sim.rail:Tower.deck(v.edges);
    const pts=Tower.nodes(v.edges,v.L);
    if(live) {
      for(const b of sim.bars)loadedBeam(b,v.edges[b.i][4]);
      for(const p of sim.joints)if(!p.pin)joint(px(p.x),py(p.y));
    } else {
      v.edges.forEach(([x,y,X,Y,m],i)=>beam([px(x),py(y)],[px(X),py(Y)],m,null,false,i===v.erase));
      for(const [x,y] of pts.values())if(y)joint(px(x),py(y));
    }
    for(const x of v.L.anchors)joint(px(x),Y,true);
    if(rail) {
      const shoe=sim?sim.plate.shoe:Tower.footprint(rail,v.L.offset);
      const a=live?sim.left:{x:shoe.lo,y:rail.y},b=live?sim.right:{x:shoe.hi,y:rail.y};
      const dy=a.y-b.y,dx=b.x-a.x;
      c.save();
      if(!sim && (v.from || (v.hover && v.hover[1]>rail.y && v.hover[0]>=rail.l && v.hover[0]<=rail.r)))c.globalAlpha=.26;
      const value=sim?(sim.stop?sim.held:v.L.free?sim.load.toFixed(1):sim.goal):v.L.free?0:v.L.load;
      const fall=live&&sim.failed?.reason==='deckBreak'?Math.min(a.y,b.y,8*((sim.tick-sim.failed.tick)*Tower.dt)**2):0;
      weight(px((a.x+b.x)/2),py((a.y+b.y)/2-fall),Math.atan2(dy,dx),Math.hypot(dx,dy)*S,value,
        live && !v.L.free ? Math.max(0,1-sim.age*Tower.dt/.48)**2*.53*S:0);
      c.restore();
      if(live&&!sim.failed&&sim.load>0)arrows(sim);
    }
    const ghost=v.guide;
    if(ghost&&!sim&&!v.from&&v.tool!==Tower.types.length){
      const [a,b,x,y]=ghost;
      c.setLineDash([S*.14,S*.12]);line(px(a),py(b),px(x),py(y),'#d46a37',clamp(S*.068,2,5));c.setLineDash([]);
      for(const [i,j] of [[a,b],[x,y]])circle(px(i),py(j),clamp(S*.205,7,17),'#ef8f2a19','#d2672f',1.75);
      const [i,j]=a>x?[a,b]:[x,y];
      if(px(i)+S*1.34<W&&py(j)>S*1.45)pencil(px(i)+3,py(j)-3);
    }
    if(!sim && v.tool!==Tower.types.length) {
      if(v.from && v.hover) {
        const a=v.from,b=v.hover;
        c.save();c.globalAlpha=.69;
        beam([px(a[0]),py(a[1])],[px(b[0]),py(b[1])],v.tool,null,false,v.invalid);c.restore();
      }
      for(const p of [v.from,v.hover]) if(p)circle(px(p[0]),py(p[1]),clamp(S*.2,6,15),'#5f986636',v.invalid?'#be5639':'#40775c',2);
    }
    if(!sim && v.tool===Tower.types.length && v.hover){
      const [x,y]=v.hover;
      circle(px(x),py(y),clamp(S*.25,6,16),'#5f986636',v.invalid?'#be5639':'#40775c',2);
    }
    if(sim?.stop || v.mark!=null) {
      const marks=sim?.firstBreak?.bars.map(b=>b.i)??v.mark??[];
      for(const i of marks) {
        const [x,y,a,b]=v.edges[i],h=px((x+a)/2),k=py((y+b)/2);
        line(px(x),py(y),px(a),py(b),'#be3c28bb',clamp(S*.1,2.7,6));
        circle(h,k,clamp(S*.38,10,24),'#ffeee59c','#c04f32',2.6);
        const r=clamp(S*.15,4,11);
        line(h-r,k-r,h+r,k+r,'#c04f32',2.6);line(h+r,k-r,h-r,k+r,'#c04f32',2.6);
      }
    }
    if(!sim && v.lens)loupe(v.lens);
  }
  window.TowerScene={draw,nearest,hit};
})();
