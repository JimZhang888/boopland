/* Orthographic turntable. Each enamel cutout is a closed solid between
   two parallel planes. Project its wall quads first, then draw on the
   upper plane with the same camera matrix. All dimensions in model units. */
const Miniature = (() => {
  'use strict';
  const {cos,sin,PI,abs,max,min}=Math,T=PI*2;
  const ink='#795134', dark='#544238', butter='#ffcc67', gold='#edac52', cream='#ffefcf',
    teal='#70ae9e', sea='#447d79', red='#e46e49', blue='#81acc0', wood='#b77747';
  function mix(a,b,t) {
    const m=s=>parseInt(s.slice(1),16);
    a=m(a); b=m(b);
    const ch=n=>Math.round(((a>>n)&255)*(1-t)+((b>>n)&255)*t);
    return '#'+(0x1000000+65536*ch(16)+256*ch(8)+ch(0)).toString(16).slice(1);
  }
  function oval(x,y,r,h=r,n=56) {
    return Array.from({length:n},(_,i)=>[x+r*cos(T*i/n),y+h*sin(T*i/n)]);
  }
  function box(x,y,w,h,r=3) {
    const p=[];
    r=min(w/2,h/2,r);
    for(let i=0;i<4;i++) {
      const u=x+(i===0||i===3?w/2-r:r-w/2), v=y+(i<2?h/2-r:r-h/2);
      for(let j=0;j<=8;j++) {
        const a=(i+j/8)*PI/2;
        p.push([u+r*cos(a),v+r*sin(a)]);
      }
    }
    return p;
  }
  function curve(x,y,...segments) {
    const p=[[x,y]];
    for(const [a,b,c,d,e,f] of segments) {
      for(let j=1;j<=14;j++){
        const t=j/14,u=1-t;
        p.push([u**3*x+3*u*u*t*a+3*u*t*t*c+t**3*e,u**3*y+3*u*u*t*b+3*u*t*t*d+t**3*f]);
      }
      x=e; y=f;
    }
    return p;
  }
  function turn(p,x,y,a) {
    return p.map(([u,v])=>[x+u*cos(a)-v*sin(a),y+u*sin(a)+v*cos(a)]);
  }
  function star(x,y,r,n=5,a=-PI/2) {
    return Array.from({length:n*2},(_,i)=>{
      const u=a+i*PI/n, d=r*(i%2?.46:1);
      return [x+d*cos(u),y+d*sin(u)];
    });
  }
  function gearPath(x,y,n,unit,angle) {
    const p=[];
    for(let i=0;i<n;i++) for(const [f,d] of [[-.5,-1.29],[-.32,-1.27],[-.21,.86],[-.16,1.08],[.16,1.08],[.21,.86],[.32,-1.27]]) {
      const a=angle+(i+f)*T/n, r=(n+d)*unit;
      p.push([x+cos(a)*r,y+sin(a)*r]);
    }
    return p;
  }
  function tile() {
    const c=document.createElement('canvas'); c.width=c.height=240;
    const g=c.getContext('2d'), pixels=g.createImageData(240,240);
    let seed=1969;
    const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    for(let i=0;i<pixels.data.length;i+=4){
      const k=rand();
      pixels.data.set(k>.48?[255,254,226,rand()*28]:[104,62,28,rand()*20],i);
    }
    g.putImageData(pixels,0,0);
    for(let i=0;i<380;i++){
      const x=rand()*240,y=rand()*240;
      g.strokeStyle=i%2?'#9b6b3d18':'#ffffff46';g.lineWidth=.44;
      g.beginPath();g.moveTo(x,y);g.lineTo(x+rand()*5,y+rand()*2-1);g.stroke();
    }
    return c;
  }
  const paper=tile();
  function draw(canvas,l,s,view) {
    const g=canvas.getContext('2d'), {w,h,dpr,yaw,pitch,focus,phase,spin=0,run=0,fx,tm=0,cover=false,thumb=false}=view;
    const a=cos(yaw), b=sin(yaw), c=cos(pitch), d=sin(pitch);
    const targets=[];
    const bounds={
      duck:[-245,-190,204,156], watch:[-180,-262,180,180], train:[-223,-221,220,174],
      whale:[-231,-193,274,148], plane:[-260,-174,257,158], camera:[-201,-160,201,138],
      alarm:[-210,-244,210,216],sub:[-241,-171,257,153], car:[-242,-191,243,167],
      bot:[-231,-262,231,204]
    }[l.shape];
    const [left,top,right,bottom]=bounds;
    // Fit an oriented superellipse; a flat rectangle would waste the corners.
    const midX=(left+right)/2*(1-focus),midY=(top+bottom)/2*(1-focus);
    const rx=(right-left)/2*(1-focus)+163*focus,ry=(bottom-top)/2*(1-focus)+98*focus;
    const span=(u,v)=>(abs(rx*u)**1.54+abs(ry*v)**1.54)**(1/1.54)*2;
    const unit=view.scale||min(w*.92/span(a,b),h*.91/(c*span(b,a)+d*(1-focus)*56+d*26),thumb?9:2.25);
    const ox=(view.x??w/2)-unit*(midX*a-midY*b),
      oy=(view.y??h/2)+unit*((27+focus*26)*d-(midX*b+midY*a)*c);
    const proj=(x,y,z)=>[ox+(x*a-y*b)*unit,oy+((x*b+y*a)*c-z*d)*unit];
    function plane(z) {
      g.setTransform(a*unit*dpr,b*c*unit*dpr,-b*unit*dpr,a*c*unit*dpr,ox*dpr,(oy-unit*z*d)*dpr);
    }
    function screen(){g.setTransform(dpr,0,0,dpr,0,0)}
    function path(p,closed=true){
      g.beginPath();g.moveTo(...p[0]);for(let i=1;i<p.length;i++) g.lineTo(...p[i]);
      if(closed) g.closePath();
    }
    function paint(fill,line=ink,size=1.55) {
      if(fill){g.fillStyle=fill;g.fill()}
      if(line){g.lineWidth=size;g.strokeStyle=line;g.stroke()}
    }
    function flat(p,fill,line,size) {path(p);paint(fill,line,size)}
    function line(p,color=ink,width=1.5){path(p,false);paint(null,color,width)}
    function dot(x,y,r,fill,line=null,size=1,ry=r) {
      g.beginPath();g.ellipse(x,y,r,ry,0,0,T);paint(fill,line,size);
    }
    function arc(x,y,r,u,v,color=ink,size=1.5) {
      g.beginPath();g.arc(x,y,r,u,v);paint(null,color,size);
    }
    function rect(x,y,w,h,r,f,stroke=ink,sw=1.5){flat(box(x,y,w,h,r),f,stroke,sw)}
    function solid(p,z,depth,color,sw=1.7) {
      // Offset along the optical axis between back and front contours.
      plane(z);
      const dx=b*depth*d/c, dy=a*depth*d/c;
      let x0=1e4,x1=-1e4,y0=1e4,y1=-1e4,area=0;
      for(let i=0;i<p.length;i++){
        const [x,y]=p[i],q=p[(i+1)%p.length];
        area+=x*q[1]-y*q[0];x0=min(x0,x);x1=max(x1,x);y0=min(y0,y);y1=max(y1,y);
      }
      const edge=mix(color,dark,.52);
      if(depth) {
        const lower=p.map(([x,y])=>[x+dx,y+dy]);
        flat(lower,mix(color,ink,.41),edge,sw);
        const walls=[];
        for(let i=0;i<p.length;i++) {
          const j=(i+1)%p.length, u=p[i],v=p[j];
          const nx=(v[1]-u[1]),ny=(u[0]-v[0]);
          if ((nx*dx+ny*dy)*area<=0) continue;
          const light=(nx*a-ny*b)*Math.sign(area)/(Math.hypot(nx,ny)||1);
          walls.push({i,j,t:(u[0]+v[0])*b+(u[1]+v[1])*a,light});
        }
        walls.sort((u,v)=>u.t-v.t);
        for (const {i,j,light} of walls) {
          const tone=mix(color,'#603824',.31-.16*light);
          flat([p[i],p[j],lower[j],lower[i]],tone,tone,.7);
        }
        g.beginPath();
        for(const {i,j} of walls) {
          g.moveTo(...lower[i]);g.lineTo(...lower[j]);
        }
        paint(null,edge,sw*.86);
      }
      const wash=g.createLinearGradient(x1,y0,x0*.8+x1*.2,y1);
      wash.addColorStop(0,mix(color,'#fff2ce',.38));wash.addColorStop(.52,color);
      wash.addColorStop(1,mix(color,'#994726',.16));
      flat(p,wash,edge,sw);
      if(min(x1-x0,y1-y0)>18){
        g.save();g.clip();g.translate(-1.05,1.8);
        flat(p,null,'#fff5cb98',1.9);g.restore();
      }
    }
    const disc=(x,y,r,z,depth,col,sw)=>solid(oval(x,y,r),z,depth,col,sw);
    const slab=(x,y,w,h,r,z,depth,col,sw)=>solid(box(x,y,w,h,r),z,depth,col,sw);
    function rivet(x,y,r=4){
      dot(x-.3,y+1,r+1.2,'#7a422c47');dot(x,y,r,butter,ink,1.1);dot(x+1,y-1,r*.39,cream);
    }
    function glint(x,y,r){
      arc(x,y,r,-1.42,-.87,'#fffae2c7',3.1);arc(x,y,r,-.72,-.64,'#fffae29c',3);
    }
    function face(x,y,r=10,blink=false) {
      if(blink)arc(x,y+2,r,PI+.25,T-.25,dark,3.5);
      else {dot(x,y,r,dark,null,0,r*1.19);dot(x+r*.28,y-r*.43,r*.32,cream)}
      dot(x+13,y+19,r*1.46,'#f0845fac',null,0,r*.75);
      for(let i=0;i<3;i++)line([[x+7+i*5,y+21],[x+9+i*5,y+17]],'#cc603eb8',1.3);
    }
    function key(x,y,rot) {
      const tr=p=>turn(p,x,y,rot);
      solid(tr(box(0,0,17,95,5)),18,12,gold);
      for(const i of [-1,1]) {
        const [u,v]=tr([[i*19,-45]])[0];
        disc(u,v,24,22,11,butter);
        dot(u,v,12,'#ac693c',ink,1.5);
        dot(u,v-2,11,cream,null);
        glint(u,v,20);
      }
      solid(tr(box(0,-10,28,15,4)),24,10,gold);
      solid(tr(box(0,8,29,9,3)),24,10,gold);
    }
    function wheel(x,y,r,col,angle=run) {
      disc(x,y,r,27,19,dark);
      disc(x,y,r-4,30,7,col);
      dot(x,y,r*.64,mix(col,dark,.36),ink,1.4);
      for(let i=0;i<6;i++) flat(turn(box(r*.35,0,r*.57,6,3),x,y,angle+i*PI/3),mix(col,cream,.22),ink,1);
      dot(x,y,r*.26,gold,ink,1.6);rivet(x,y,r*.15);
      glint(x,y,r-9);
    }
    function ticks(r,n) {
      for(let i=0;i<n;i++){
        const major=i%(n/12)===0;
        line(turn([[0,-r],[0,-r+(major?13:6)]],0,0,i*T/n),major?dark:'#987c5c',major?3.4:1.4);
      }

    }
    function rods(r,y) {
      const u=cos(run)*r,v=sin(run)*r;
      slab(u,y+v,286,12,6,36,5,cream);
      for(const x of [-136,0,136])rivet(x+u,y+v,5);
    }
    screen();
    g.globalAlpha=1;g.clearRect(0,0,w,h);g.lineJoin='round';g.lineCap='round';
    if(cover){g.fillStyle='#fcf2df';g.fillRect(0,0,w,h)}
    // Thin contact shadow and diffuse penumbra on the bench.
    const detached=focus;
    plane(-8+detached*41);
    g.save();g.translate((left+right)/2*(1-detached)-5,(top+bottom)/2*(1-detached)+7);
    g.scale((right-left)*.565*(1-detached)+184*detached,(bottom-top)*.585*(1-detached)+109*detached);
    const shade=g.createRadialGradient(0,0,0,0,0,1);
    shade.addColorStop(0,'#7351325c');shade.addColorStop(.7,'#89502c36');shade.addColorStop(1,'#af733300');
    g.globalAlpha=cover?.52:.73;dot(0,0,1,shade);g.restore();
    let lacquer=teal;
    const live=phase==='done';
    if(detached<1){
    g.save();g.globalAlpha=1-detached;
    switch(l.shape){
      case 'duck': {
        key(96,-99,.28);
        wheel(-96,116,39,red);wheel(92,116,39,red);
        solid(curve(109,-52,[164,-56,186,-97,198,-80],[213,-63,174,11,126,37],[81,46,83,-28,109,-52]),26,26,butter);
        solid(curve(-170,-73,[-139,-101,74,-98,137,-70],[208,-39,179,70,113,101],[53,130,-111,118,-153,79],[-192,44,-209,-34,-170,-73]),38,38,butter,2.2);
        line(curve(-87,102,[-30,111,64,110,105,95]),'#d78840',1.5);
        const dy=live?sin(run*2)*4:0;
        solid(turn(curve(-176,-126,[-204,-133,-246,-125,-244,-107],[-241,-84,-201,-77,-173,-94],[-165,-104,-167,-113,-176,-126]),0,dy,0),33,20,'#f28442');
        line([[-241,-107+dy],[-212,-105+dy],[-198,-110+dy]],'#ab542c',1.8);
        const head=curve(-208,-102,[-226,-145,-186,-186,-133,-182],[-79,-181,-65,-131,-85,-96],[-102,-62,-168,-57,-192,-81],[-203,-89,-206,-96,-208,-102]);
        solid(turn(head,0,dy,0),44,43,'#ffd675',2);
        face(-175,-122+dy,9,live&&run%9>8.5);
        line(curve(-128,-82+dy,[-94,-80+dy,-74,-72,-56,-74]),'#d49a43',1);
        arc(-148,-117+dy,54,-1.46,-.92,'#fff5c1',4);
        // Tied scarf.
        solid(turn(curve(-90,-81,[-48,-134,-28,-111,-34,-97],[-44,-80,-64,-82,-90,-81]),0,dy/2,0),46,5,red);
        solid(curve(-185,-75,[-161,-62,-116,-74,-96,-87],[-85,-96,-78,-79,-86,-71],[-98,-54,-162,-42,-184,-58],[-191,-62,-192,-73,-185,-75]),48,5,red);
        line(curve(-178,-61,[-146,-53,-112,-68,-94,-77]),'#ffe5b9',2);
        disc(-90,-80,13,51,6,red);
        break;
      }
      case 'watch':
      case 'alarm':{
        const alarm=l.shape==='alarm';
        if(alarm) {
          lacquer='#c65f48';
          for(const k of [-1,1]){
            const p=shape=>turn(shape,k*126,-150,k*.64);
            solid(turn(box(0,0,34,88,12),k*98,173,-k*.47),19,16,gold);
            solid(p(box(0,0,19,141,6)),15,15,wood);
            solid(p(curve(-76,4,[-66,-91,67,-91,76,4],[74,21,-77,21,-76,4])),30,24,red);
            solid(p(box(0,6,164,17,8)),33,12,butter);
            solid(p(oval(0,-74,13)),24,14,gold);
          }
          slab(0,-191,10,79,4,16,9,wood);
          slab(live?cos(run*6)*15:0,-221,68,27,9,19,16,gold);
        } else {
          disc(0,-215,43,16,10,gold);dot(0,-215,31,'#fff1d9',ink,1.6);glint(0,-215,38);
          slab(0,-181,61,38,12,28,23,gold);
          for(let j=-3;j<=3;j++)rect(j*7,-181,4,30,2,butter,ink,.84);
        }
        disc(0,0,178,27,27,alarm?teal:gold,2.3);
        disc(0,0,168,36,11,butter);
        glint(0,0,173);dot(0,0,157,cream,ink,2);
        dot(0,0,131,null,'#c9ab77',1.2);
        flat(star(0,-115,11,4),gold,ink,1);
        for(const k of [-1,1])line([[k*15,-113],[k*38,-113]],wood,1);
        ticks(151,60);
        break;
      }
      case 'train':{
        lacquer='#d96142';
        slab(0,83,439,35,6,11,11,wood);
        for(const x of [-136,0,136]) wheel(x,123,48,red);
        rods(20,123);
        slab(-74,-23,245,167,43,24,23,sea);
        for(const x of [-149,-59])slab(x,-84,18,75,6,27,19,gold);
        solid([[-170,-183],[-92,-183],[-111,-96],[-151,-96]],23,19,red);
        slab(-131,-186,95,22,6,27,20,dark);
        slab(-131,-164,78,10,4,28,14,butter);
        slab(116,-53,175,274,20,27,27,teal);
        for(const x of [78,153]){
          rect(x,-133,59,65,16,cream,ink,2);rect(x,-134,45,51,11,'#98bcc2',ink);
          line([[x-16,-126],[x+9,-151]],'#ffeec9a8',6);
        }
        slab(115,-201,204,32,13,31,30,red);
        slab(-197,-17,28,158,12,30,22,dark);
        disc(-190,-75,26,38,18,gold);dot(-190,-75,17,cream,ink);glint(-190,-75,21);
        slab(-1,54,411,43,12,33,16,'#52897a');
        break;
      }
      case 'whale':{
        lacquer='#de8b47';
        const tilt=live?.26*sin(run*2):0;
        solid(turn(curve(-30,25,[-15,-82,38,-128,96,-123],[102,-94,82,-57,56,-40],[92,-40,112,-10,109,8],[87,21,48,14,18,-1],[6,33,-19,41,-30,25]),159,-16,tilt),21,19,blue);
        for(let i=-1;i<=1;i++){
          const lift=live?sin(run*3+i)*10:0;
          solid(turn(curve(-7,0,[-32,-36,23,-32,6,-2],[0,6,-4,7,-7,0]),-57+i*43,-152+abs(i)*13+lift,i*.71),18,8,'#9dd6d0');
          line([[-57,-108],[-57+i*31,-129+lift]],'#709599',4);
        }
        solid(curve(-224,-10,[-201,-144,-15,-150,97,-93],[170,-59,190,-56,206,-79],[223,5,153,130,14,131],[-151,132,-247,98,-224,-10]),35,33,blue);
        flat(curve(-220,55,[-170,110,43,129,151,67],[105,154,-158,155,-220,55]),cream,ink);
        line(curve(-220,55,[-205,59,-188,53,-179,42]),dark,3);
        face(-191,-6,9,live&&run%6>5.5);
        solid(curve(-59,56,[-21,161,87,170,67,125],[29,61,0,51,-59,56]),38,12,'#78a5ba');
        break;
      }
      case 'plane':{
        lacquer='#488784';
        for(const k of [-1,1]){
          solid(turn(box(0,0,110,161,25),-38,k*89,k*.24),12,14,butter);
          solid(turn(box(0,0,68,118,22),202,k*46,k*.45),14,13,red);
        }
        solid(curve(-189,-61,[-118,-119,23,-108,161,-70],[280,-38,291,44,174,68],[73,98,-114,121,-187,63],[-215,40,-215,-33,-189,-61]),35,31,red);
        slab(-191,0,45,140,20,38,31,dark);
        slab(-220,0,46,26,9,22,18,gold);
        for(const k of [-1,1]){
          const p=turn(box(0,k*64,28,133,14).map(([x,y])=>[x,y*cos(run*2)]),-233,0,.1);
          solid(p,30,16,wood);
        }
        disc(-233,0,17,39,21,butter);
        flat(star(192,0,29),cream,ink);
        for(const k of [-1,1])line([[174,34*k],[210,30*k]],cream,4);
        break;
      }
      case 'camera':{
        lacquer='#598785';
        slab(-114,-134,72,30,8,20,17,gold);
        slab(129,-130,49,29,6,22,19,red);
        slab(0,4,391,246,32,34,34,wood,2);
        rect(0,9,363,193,24,'#775649');
        slab(0,-92,393,64,14,37,33,'#e3c294');
        slab(0,110,394,49,13,37,32,'#e3c294');
        slab(0,-113,117,89,15,40,28,sea);
        rect(0,-119,78,46,9,dark);rect(0,-119,66,33,7,blue);
        line([[-19,-108],[6,-131]],'#ffeed794',7);
        for(let i=0;i<3;i++)rect(95+i*18,-95,8,28,3,dark);
        disc(-148,-95,17,42,6,dark);dot(-148,-95,11,live&&sin(run*4)>.2?cream:red);
        for(let i=-3;i<=3;i++)rect(i*13,109,6,20,3,wood);
        for(const k of [-1,1]){rivet(174*k,-94);rivet(174*k,108)}
        break;
      }
      case 'sub':{
        lacquer='#487e81';
        slab(173,0,128,32,10,14,12,wood);
        for(const k of [-1,1]){
          solid(turn(oval(0,k*44,17,51).map(([x,y])=>[x,y*cos(run*2)]),221,0,.17),22,13,red);
          solid(turn(box(0,0,57,111,16),148,k*60,k*.32),21,17,teal);
        }
        disc(222,0,19,30,17,butter);
        slab(-47,-120,26,88,10,14,13,sea);
        slab(-68,-153,71,28,11,17,14,sea);
        slab(-104,-153,20,38,6,20,15,red);
        slab(0,-87,224,69,29,24,22,wood);
        slab(0,0,403,212,106,33,33,butter,2.3);
        slab(0,103,276,19,9,30,12,red);
        for(const k of [-1,1]){disc(174*k,-6,21,38,9,wood);dot(174*k,-6,15,blue,ink);glint(174*k,-6,12)}
        solid(turn(box(0,0,122,37,17),7,112,sin(run*2)*.35),36,13,red);
        break;
      }
      case 'car':{
        lacquer='#da744c';
        slab(0,-64,274,235,75,24,23,teal);
        for(const k of [-1,1]){
          rect(62*k,-120,104,79,28,cream,ink);rect(62*k,-120,88,65,21,blue,ink);
          line([[62*k-18,-110],[62*k+13,-142]],'#fff6d5a8',7);
        }
        slab(0,-3,446,163,54,33,33,teal);
        slab(0,70,477,37,14,32,15,cream);
        for(const k of [-1,1]){
          disc(k*194,-15,25,40,11,wood);
          dot(k*194,-15,18,k===1?red:cream,ink,2);
          glint(k*194,-15,15);
          wheel(139*k,111,53,sea);
          flat(star(139*k,111,10,5,run),butter,ink);
        }
        break;
      }
      case 'bot':{
        lacquer='#c56b45';
        for(const k of [-1,1]){
          const off=live?k*sin(run*2)*9:0;
          slab(82*k,134+off,33,110,11,16,14,wood);
          slab(85*k,173+off,96,45,17,24,23,teal);
          slab(168*k,-10+off,64,25,11,16,15,wood);
          slab(202*k,18+off*2,51,113,22,23,22,butter);
          disc(202*k,66+off*2,26,26,16,sea);
          rivet(202*k,66+off*2,10);
          disc(k*128,-158,29,21,17,red);
        }
        slab(0,-228,12,65,6,17,15,wood);
        disc(0,-249,15,23,14,live?butter:red);
        slab(0,6,344,195,31,32,32,butter);
        slab(0,-157,254,129,32,36,34,teal);
        rect(0,-155,214,92,24,cream,ink,2);
        for(const k of [-1,1])face(54*k,-163,11,live&&run%6>5.25);
        arc(0,-149,15,.3,PI-.3,dark,3);
        break;
      }
    }
    g.restore();
    }else{
      lacquer=({train:'#d96142',whale:'#de8b47',plane:'#488784',camera:'#598785',alarm:'#c65f48',sub:'#487e81',car:'#da744c',bot:'#c56b45'})[l.shape]||teal;
    }
    const fast=phase==='sync',opened=s.open&&!s.lid;
    const active=(kind,i,x,y,z,r=22)=>{
      const [cx,cy]=proj(x,y,z);
      targets.push({kind,i,x:cx,y:cy,r:max(23,r*unit)});
    };
    // Recess and raised enamel flange.
    if(detached>0){
      slab(0,0,309,172,71,34,17,lacquer,1.8);
    }
    slab(0,0,306,169,70,40,6,wood,2);
    rect(0,0,292,157,67,gold,ink);
    rect(0,0,266,129,55,'#826045',ink);
    rect(0,2,259,121,53,'#976f51',null);
    for(const k of [-1,1]){
      line([[-79,52*k],[79,52*k]],'#e6be8688',1.5);
      for(const x of [-83,83])rivet(x,52*k,3.5);
    }
    if(opened){
      for(const side of [-1,1]){
        const path=curve(-97,side*39,[-57,side*48,-47,side*39,-25,side*47],[13,side*55,53,side*34,99,side*43]);
        line(path,'#684632',4.8);line(path,lacquer,3.3);
        for(const x of [-101,101]){
          rivet(x,side*40,4);
          line([[x-1,side*40+1],[x+2,side*40-1]],ink,1);
        }
      }
    }
    for(const [x,y] of l.bolts){
      dot(x,y,13,'#794633',ink);dot(x,y,7,dark);
    }
    const flash=(kind,i)=>fx?.kind===kind&&fx.i===i?fx.p:1;
    function halo(x,y,z,r,alert=false){
      plane(z);
      const grew=sin(tm*4)*1.7;
      dot(x,y,r+grew,null,'#ffffeadc',4);
      g.setLineDash([5,4]);
      dot(x,y,r+grew,null,alert?'#b53c26':'#497a63',2.4);g.setLineDash([]);
    }
    function cog(x,y,n,i,angle,z=51){
      const r=l.unit*n;
      const col=n===8?'#8ebdc1':n===12?'#f0b251':'#eb8051';
      const p=gearPath(x,y,n,l.unit,angle);
      plane(41);flat(turn(p,-1,3,0),'#4e362781',null);
      solid(p,z,8,col,1.38);
      dot(x,y,r*.72,null,mix(col,ink,.5),1.25);
      for(let j=0;j<(n===8?4:6);j++){
        const u=angle+j*T/(n===8?4:6);
        dot(x+cos(u)*r*.54,y+sin(u)*r*.54,r*.119,'#9a6446',ink,.8);
      }
      dot(x,y,r*.36,cream,ink,1.1);rivet(x,y,r*.207);
      if(!fast)dot(x+cos(angle)*r*.76,y+sin(angle)*r*.76,2.5,cream,ink,.8);
    }
    const selected=view.selected, highlight=view.highlight;
    const angleOf=i=>(i%2?PI:0)/l.teeth[i]+(i%2?-1:1)*spin/l.teeth[i]*(i<=(view.end??99)?1:0);
    for(const [i,{x,r}] of l.wheels.entries()){
      const n=s.parts[i];
      if(n===0){
        plane(41);g.setLineDash([5,4]);flat(gearPath(x,0,l.teeth[i],l.unit,angleOf(i)),null,'#ffefbf',1.6);g.setLineDash([]);
        disc(x,0,8,52,10,gold);dot(x,0,4,dark);
      }else {
        const progress=flash('fit',i);
        cog(x,0,n<0?l.teeth[i]:n,i,angleOf(i),51+44*(1-progress)**2);
        if(n<0){
          const crack=[[x-.36*r,-r],[x+3,-.4*r],[x-5,0],[x+6,.42*r],[x-3,.92*r]];
          line(crack,'#fff7df',5.5);line(crack,'#693e36',3.4);
          if(phase==='remove'){
            halo(x,0,54,r+4);active('remove',i,x,0,54,r);
          }
        }
      }
    }
    if(fx?.kind==='remove'&&fx.p<1){
      const i=fx.i,{x,r}=l.wheels[i];
      g.save();g.globalAlpha=1-fx.p;
      cog(x,0,l.teeth[i],i,angleOf(i)+fx.p*.5,51+160*fx.p);
      line([[x-.36*r,-r],[x+3,-.4*r],[x-5,0],[x+6,.42*r],[x-3,.92*r]],dark,3.2);
      g.restore();
    }
    if (phase==='fit'||fast){
      for(const [i,{x,r}] of l.wheels.entries()){
        const free=l.cracks.includes(i);
        if(fast){
          const value=s.dials[i],theta=value*PI/2-(view.changed?.includes(i)?(1-(fx?.p??1))*PI/2:0);
          const rad=min(21,max(r*.69,15));
          disc(x,0,rad,56,4,value?cream:'#b3d6ab');
          flat(turn([[0,-rad*.75],[rad*.39,rad*.32],[0,rad*.12],[-rad*.39,rad*.32]],x,0,theta),value?'#be5139':'#34655a',ink,1);
          dot(x,-rad-5,3.2,cream,ink);
          active('sync',i,x,0,56,max(r,22));
        }else{
          const n=s.parts[i];
          if(n){
            plane(55);dot(x,0,13,free?cream:sea,ink,1.25);
            g.fillStyle=free?dark:cream;g.textAlign='center';g.textBaseline='middle';
            g.font='bold 16px Georgia';g.fillText(n,x,1);
          }
          if(free)active('fit',i,x,0,55,max(r,22));
        }
        if(i===highlight||(!fast&&i===selected)) halo(x,0,58,max(18,(fast?r:s.parts[i]*l.unit||r))+6,view.error);
      }
    }
    if(opened){
      for(const [i,[x,y]] of l.dirt.entries()) {
        if(s.clean&(1<<i))continue;
        plane(60);
        for(let j=0;j<13;j++){
          const u=j*2.38,rr=j**.53*6;
          dot(x+cos(u)*rr,y+sin(u)*rr,11-j*.29,j%2?'#dac7ad':'#c5b59e','#927863',.87);
        }
        for(let j=0;j<9;j++)dot(x+sin(j*7)*22,y+cos(j*4)*23,1+j%3,'#89796a');
        active('clean',i,x,y,60,28);
        if(i===highlight)halo(x,y,61,31);
      }
    }
    const hatch=(z)=>{
      plane(z);
      const outside=box(0,0,300,161,67),glass=box(0,0,214,99,44);
      // An actual cutout, so a lifted lid reveals the whole movement.
      function ring(z,col){
        plane(z);path(outside);
        g.moveTo(...glass[0]);for(const pt of glass)g.lineTo(...pt);g.closePath();
        g.fillStyle=col;g.fill('evenodd');paint(null,ink,1.55);
      }
      ring(z-11,mix(lacquer,dark,.33));ring(z-6,mix(lacquer,dark,.25));
      const wash=g.createLinearGradient(70,-84,-70,84);
      wash.addColorStop(0,mix(lacquer,cream,.27));wash.addColorStop(.58,lacquer);wash.addColorStop(1,mix(lacquer,ink,.17));
      ring(z,wash);
      rect(0,0,291,152,62,null,'#ffeeb39c',1.8);
      rect(0,0,221,106,48,null,ink,2);
      rect(0,0,218,103,46,null,butter,2.7);
      g.save();path(glass);g.clip();
      g.fillStyle='#fff8cf1a';g.fill();
      for(const x of [-78,-49,62]){
        line([[x,-56],[x-58,57]],'#fffde643',x===-49?8:21);
      }
      arc(-63,-6,39,3.48,4.43,'#fff8dbaa',3);
      g.restore();
      for(const k of [-1,1]){
        for(const u of [-1,1]){
          line([[k*32,u*64],[k*61,u*64]],'#ffeec4',1.75);
          flat(star(k*73,u*64,6.6,4),cream,null);
          dot(k*87,u*63,1.8,cream);
        }
        if(!l.bolts.some(([x,y])=>y===k*63))flat(star(0,k*64,10,4),butter,ink,1);
      }
      for(const [i,[x,y]] of l.bolts.entries()){
        const out=(s.out&(1<<i))!==0;
        plane(z);dot(x,y,15,'#704733',ink,1.3);dot(x,y,9,dark);
        const loose=phase==='loosen'&&!out, put=phase==='tighten'&&out;
        if(!out||flash('loosen',i)<.72){
          const up=out?flash('loosen',i):1-flash('tighten',i);
          disc(x,y,13,z+4+up*18,6,butter,1.4);
          glint(x,y,10);
          flat(turn(box(0,0,20,4.5,2),x,y,(i%2?-.65:.58)-up*6.28),'#8e5838',ink,1.1);
        }
        if(loose||put){
          if(!cover&&!thumb)halo(x,y,z+6,20);
          active(phase,i,x,y,z+5,24);
        }
      }
      plane(z+5);
      if(l.shape==='watch'||l.shape==='alarm'){
        // Concentric shafts through the crystal. The hour hand turns at 1/12 speed.
        for(const [u,len,width,col] of [[-PI/6+run*.06,41,5,sea],[run*.72,52,3.5,red]]){
          flat(turn([[-width,-5],[-width*.65,-len*.8],[0,-len],[width*.65,-len*.8],[width,-5],[0,14]],0,0,u),col,dark,1.25);
          line(turn([[0,-8],[0,-len*.82]],0,0,u),cream,.9);
        }
        rivet(0,0,7);
      }
      if(l.shape==='camera'){
        disc(0,0,47,z+12,10,dark);dot(0,0,42,sea,cream,2);
        dot(0,0,35,dark,ink);glint(0,0,38);
        const opening=12+9*(1-cos(run*3));
        for(let j=0;j<8;j++){
          const u=j*PI/4+sin(run*3)*.23;
          flat(turn([[0,-opening],[opening*.707,-opening*.707],[34,0],[24,-24]],0,0,u),'#758d88',dark,1);
        }
        glint(0,0,opening-3);
      }
      if(phase==='lift')active('lift',0,0,0,z,114);
    };
    if (!opened||fx?.kind==='lift') {
      const p=fx?.kind==='lift'?fx.p:1-(fx?.kind==='seal'?fx.p:1);
      g.save();g.globalAlpha=1-p;hatch(66+p*160);g.restore();
    }
    if(phase==='seal')active('seal',0,0,0,50,124);
    if(phase==='start')active('start',0,0,0,60,127);
    if(view.error&&view.link>=0){
      const i=view.link,x=l.wheels[i].x+l.wheels[i].r;
      plane(65);dot(x,0,11,'#b7412c',cream,2);line([[x,-6],[x,1]],cream,3);dot(x,5,1.65,cream);
    }
    screen();
    function driver(x,y,angle,q){
      g.save();g.translate(x,y);g.rotate(angle);g.scale(q,q);
      flat([[-3,0],[3,-3],[5,-13],[4,-52],[-4,-52],[-5,-14]],'#bcc3ba',ink,1.6);
      line([[2,-14],[2,-48]],'#fffddd',1.6);
      rect(0,-55,22,21,4,wood);rect(0,-55,22,9,2,butter);
      flat(curve(-11,-63,[-18,-71,-23,-128,-13,-139],[-6,-146,8,-146,14,-137],[24,-121,16,-68,10,-63],[3,-60,-5,-60,-11,-63]),red,ink,2);
      rect(-6,-100,7,56,4,'#bb5336','#9f563c',1.1);
      rect(7,-101,6,56,3,'#ef9561','#bf593a',1.2);
      line([[11,-128],[12,-117]],'#fff2c9',3);
      line([[-14,-70],[13,-70]],'#ffd895',2);
      g.restore();
    }
    if(cover) {
      const p=proj(126,0,73);
      driver(p[0],p[1],.68,unit*1.25);
      g.save();g.translate(...p);g.scale(unit,unit);
      for(let i=0;i<3;i++)line(turn([[0,-26],[0,-39-i%2*7]],0,0,.99+i*.39),'#c87431',3);
      g.restore();
    }
    if(fx&&fx.p<1&&!cover){
      const {kind,i,p}=fx;
      const pos=kind==='clean'?l.dirt[i]:kind==='tighten'||kind==='loosen'?l.bolts[i]:null;
      if(pos){
        const [x,y]=proj(...pos,70);
        g.save();g.globalAlpha=min(1,(1-p)*3);
        if(kind==='clean'){
          g.translate(x,y);g.scale(unit,unit);
          for(let j=0;j<12;j++)dot(cos(j*7)*p*55,sin(j*7)*p*55,5-j%4,'#ae8861c9');
          g.rotate(.6+sin(p*T)*.36);rect(0,-63,12,86,6,wood);
          rect(0,-25,29,21,5,gold);rect(0,-5,28,23,4,cream);
          for(let j=-2;j<=2;j++) line([[j*5,-10],[j*5,6]],'#bda276',1);
        }else driver(x,y-28*p*unit,(pos[0]>0?.55:-.55)+.13*sin(p*9),unit);
        g.restore();
      }
    }
    if(cover||thumb) {
      screen();g.globalAlpha=cover?.6:.36;g.fillStyle=g.createPattern(paper,'repeat');g.fillRect(0,0,w,h);
    }
    return targets;
  }
  return {draw,paper,gearPath};
})();
