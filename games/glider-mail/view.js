window.MailView = function(canvas){
  'use strict';
  const c=canvas.getContext('2d',{alpha:false}), A=MailArt, {clamp}=MailFlight, tau=Math.PI*2;
  let W,H,dpr,f,fy,k,back,centre,p,level,t,finished,ready,motion;
  const tint=c.createPattern(A.grain(),'repeat');
  const vignette=document.createElement('canvas');
  vignette.width=160;vignette.height=160;
  const shadow=vignette.getContext('2d');
  const g=shadow.createRadialGradient(80,80,0,80,80,80);
  g.addColorStop(0,'#50604366');g.addColorStop(.67,'#62653835');g.addColorStop(1,'#70714400');
  shadow.fillStyle=g;shadow.fillRect(0,0,160,160);
  function resize() {
    const r=canvas.getBoundingClientRect(); W=r.width;H=r.height;
    dpr=Math.max(1,Math.min(devicePixelRatio||1,2.4,Math.sqrt(2400000/(W*H))));
    canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
    c.setTransform(dpr,0,0,dpr,0,0);c.lineJoin=c.lineCap='round';
  }
  // Pinhole camera pitched towards the ground. Both foreshortening and vertical
  // parallax depend on the courier's true height, even when banking.
  function point(x,y,z){
    const dz=z-p.z,dy=p.y-y, d=Math.max(2,back*(1+k*k)+dz+k*dy);
    const s=f*Math.sqrt(1+k*k)/d;
    return {x:W*.5+(x-p.x*.83)*s,y:centre+fy*(dy-k*dz)/d,s};
  }
  function line(pts,color,w=1,dash=[],fill){
    c.beginPath();for(const [i,a] of pts.entries()) i?c.lineTo(a.x,a.y):c.moveTo(a.x,a.y);
    if(fill){c.fillStyle=fill;c.fill()}
    if(color){c.setLineDash(dash);c.strokeStyle=color;c.lineWidth=w;c.stroke();if(dash.length)c.setLineDash([])}
  }
  function oval(x,y,w,h,color,stroke,width=1) {
    c.beginPath();c.ellipse(x,y,Math.max(.05,w),Math.max(.05,h),0,0,tau);
    if(color){c.fillStyle=color;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
  }
  function cast(x,y,z,r,strength=1) {
    const a=point(x,y,z),u=r*a.s;
    c.save();c.globalAlpha*=strength;c.drawImage(vignette,a.x-u,a.y-u*.35,2*u,u*.84);c.restore();
  }
  function gradient(y,h,...stops) {
    const g=c.createLinearGradient(0,y,0,h);
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;
  }
  function course(list) {
    const group=Math.floor(level.id/5);
    const ground=['#d6dfb5','#d3e0b9','#f0d6a2','#ccdcb6'][group];
    c.fillStyle=gradient(0,H*.88,'#fff9e9','#f8f3da',ground);c.fillRect(0,0,W,H);
    const front=p.z-18,end=Math.min(p.z+145,level.goal.z+22);
    const l=point(-12,0,front),r=point(12,0,front),u=point(12,0,end),v=point(-12,0,end);
    line([l,r,u,v,l],null,0,[],gradient(u.y,H,'#f7efd300','#f6edc8af','#f9e7b9'));
    for(const side of [-1,1]) {
      line([point(11.85*side,0,end),point(11.85*side,0,front)],'#93885065',1.6,[7,6]);
      for(let i=Math.floor(front/16);i*16<=end;i++){
        const z=i*16+side*4;
        if(z>level.goal.z+7||z<=front)continue;
        const rnd=A.rng(i*16+side*1548);
        const x=(16.2+rnd()*3.5)*side, h=11+rnd()*12;
        list.push({kind:'edge',x,y:h,z,r:4.4+rnd(),style:(Math.floor(rnd()*3)+group)%4});
      }
    }
    // Crosswise marks and footprints remain fixed to the ground as the camera moves.
    for(let i=Math.floor(front/4);i<=end/4;i++){
      const z=i*4,a=point(0,0,z);
      if(a.y>H+40)continue;
      const rnd=A.rng(i*899+42);
      for(let j=0;j<6;j++){
        const x=(rnd()-.5)*32,b=point(x,0,z+rnd()*4);
        if(b.x<-30||b.x>W+30)continue;
        const unit=b.s*.12;
        oval(b.x,b.y,unit*(2+rnd()*3),unit*.59,j%2?'#fffce489':'#ad955538');
        if(Math.abs(x)>11) {
          line([point(x-.2,0,z),point(x,.37,z),point(x+.1,0,z),point(x+.4,.27,z)],'#71804599',unit*.5)
        }
      }
      if(i%2===0){
        for(let s of [-1,1])line([point(11.85*s,0,z),point(11.1*s,0,z)],'#92834980',1.4);
        line([point(-.56,0,z),point(0,0,z+.56),point(.56,0,z)],'#fffce8b0',.105*a.s);
      }
    }
    for(const o of list)if(o.kind!=='post'){
      const r=o.kind==='goal'?8:o.kind==='arch'?10:o.r||1.7;
      cast(o.x-.18*r,0,o.z,r*1.4,o.kind==='wind'?.2:.8);
    }
    const a=point(p.x,0,p.z), b=point(p.x,p.y,p.z);
    cast(p.x,0,p.z,4.3,.95);
    oval(a.x,a.y,a.s*(2.5-.92*p.tuck),a.s*.63,'#60452d42');
    oval(a.x,a.y,a.s*2.8,a.s*.98,null,'#fff7d7b0',1.6);
    line([a,b],'#7d5f4270',1.2,[3,5]);
  }
  function tree(o) {
    const foot=point(o.x,0,o.z), crown=point(o.x,o.y,o.z), short=o.y<16;
    const w=o.r*(short?2.28:o.kind==='edge'?2.41:3.05)*point(o.x,o.y*.6,o.z).s;
    if(foot.x+w<0 || foot.x-w>W) return;
    const variant=o.style??((o.z+Math.floor(o.x)+level.id)%4);
    // Centre the trunk on its ground contact. A shear keeps tall trees vertical
    // in world space, with the canopy leaning out towards the edge of the lens.
    c.save();c.translate(foot.x,foot.y);
    c.transform(1,0,(crown.x-foot.x)/(crown.y-foot.y)*(o.kind==='edge'?.53:.8),1,0,0);
    c.drawImage(A.oak(variant,short),-w/2,crown.y-foot.y,w,foot.y-crown.y+1);
    c.restore();
    if(o.kind==='tree'&&short){
      const a=point(o.x-o.r,o.y+.05,o.z),b=point(o.x+o.r,o.y+.05,o.z);
      line([a,b],'#916637b0',3);line([a,b],'#fff4b3',2,[5,3]);
    }
  }
  function hollow(o){
    const a=point(o.x,o.y,o.z), b=point(o.x,o.y-o.h,o.z), d=point(o.x,o.y+o.h,o.z);
    const img=A.hollow(o.r,o.h,o.y), w=a.s*15, h=(b.y-d.y)/o.h*.5;
    const bottom=point(o.x,0,o.z);
    const cut=520+Math.floor(o.h*40);
    c.drawImage(img,0,0,600,cut,a.x-w*.5,a.y-13*h,w,h*cut/40);
    c.drawImage(img,0,cut,600,img.height-cut,a.x-w*.5,a.y+o.h*h-.4,w,Math.max(1,bottom.y-a.y-o.h*h+.4));
  }
  function ring(o,y,r,col,w,dash,arc=1) {
    const pts=[];
    for(let j=0;j<=36;j++){
      const angle=tau*j/36*arc;pts.push(point(o.x+r*Math.cos(angle),y,o.z+r*1.3*Math.sin(angle)));
    }
    line(pts,col,w,dash);
  }
  function thermal(o) {
    const base=point(o.x,.1,o.z), high=point(o.x,o.y,o.z),u=base.s;
    const a=point(o.x-o.r,.1,o.z),b=point(o.x+o.r,.1,o.z);
    const up=point(o.x-o.r,o.y,o.z),v=point(o.x+o.r,o.y,o.z);
    const low=o.y<17;
    line([a,b,v,up],null,0,[],gradient(base.y,high.y,'#efa33254','#ffd35142',low?'#ffc84480':'#ffe88709'));
    ring(o,.12,o.r,'#c78437',Math.max(1,u*.115));ring(o,.18,o.r-.2,'#fff6bf',Math.max(1.5,u*.16));
    ring(o,o.y,o.r,'#b8782ace',Math.max(1,u*.12),[6,5]);
    if(low)ring(o,o.y-.17,o.r,'#fffcd3',u*.16);
    for(let j=0;j<3;j++){
      const pts=[];
      for(let i=0;i<=27;i++) {
        const angle=i/27*tau+t*2.5+j*3.2;
        pts.push(point(o.x+o.r*.88*Math.cos(angle),o.y*(i/27+j)/3,o.z+o.r*Math.sin(angle)));
      }
      line(pts,'#fffce2c2',Math.max(1,u*.13));
    }
    for(let j=-1;j<=1;j++){
      const y=(.25+.46*((t*.45+j*.24+10)%1))*o.y;
      const x=o.x+2.5*j;
      const pts=[point(x-1,y,o.z-1),point(x,y+1.15,o.z-1),point(x+1,y,o.z-1)];
      line(pts,'#cb812d',u*.43);line(pts,'#fffadd',u*.23);
    }
    for(let j=0;j<13;j++){
      const a=t*2+j*3.88, h=(t*.48+j*.381)%1;
      const q=point(o.x+o.r*.87*Math.sin(a),o.y*h,o.z+o.r*Math.cos(a));
      oval(q.x,q.y,u*.13,u*.14,j%2?'#fff9bf':'#e59722');
    }
  }
  function goal(o) {
    const a=point(o.x,o.y,o.z), sx=a.s;
    const b=point(o.x,o.y-3.7,o.z),h=b.y-a.y;
    const deck=point(o.x,o.y-3.35,o.z+7);
    const s=deck.s/33;
    c.drawImage(A.building(),deck.x-s*275,deck.y-s*510,s*550,s*770);
    for(const sign of [-1,1]){
      const x=o.x+5.3*sign;
      const top=point(x,o.y+2.9,o.z);
      line([point(x,0,o.z),top],'#825337',sx*.27);
      line([top,point(x+1.9*sign,o.y+2.35,o.z),point(x,o.y+1.5,o.z)],null,0,[],'#d95637');
    }
    oval(a.x,a.y,4.35*sx,h,'#fff6df28','#97452e',sx*.5);
    oval(a.x,a.y,4.35*sx,h,null,'#fffbe0',sx*.39);
    c.setLineDash([1.1*sx,sx]);oval(a.x,a.y,4.35*sx,h,null,'#e65736',sx*.38);c.setLineDash([]);
    if(!finished){
      oval(a.x,a.y,2.05*sx,h*.47,'#fff5bf46','#fffcdd',2);
      if(o.z-p.z>20)A.letter(c,a.x,a.y,-.08,sx/23,level.heavy);
    }
  }
  function stamp(o) {
    const b=point(o.x,o.y,o.z),a=point(o.x,0,o.z),s=b.s*(1+.055*Math.sin(t*3));
    line([a,b],'#9f732b85',Math.max(1,.062*s),[3,4]);
    oval(b.x,b.y,s*1.95,s*1.95,'#fff6b54d','#fffde4db',.095*s);
    c.drawImage(A.badge(),b.x-s*1.65,b.y-s*1.65,3.3*s,3.3*s);
    for(let i=0;i<3;i++){
      const q=i*2.12+t*.7,x=b.x+Math.cos(q)*s*1.9,y=b.y+Math.sin(q)*s*1.9;
      line([{x:x-.19*s,y},{x:x+.19*s,y}],'#fff9db',2);
      line([{x,y:y-.29*s},{x,y:y+.29*s}],'#fff9db',2);
    }
  }
  function post(o) {
    line([point(-12,.1,o.z),point(12,.1,o.z)],'#408879aa',2,[6,4]);
    for(const i of [-1,1]) {
      const x=i*11.6,a=point(x,0,o.z),b=point(x,6,o.z);
      line([a,b],'#775037',a.s*.23);
      line([b,point(x-2*i,5,o.z),point(x-i*.12,4.4,o.z)],null,0,[],'#398575');
      oval(b.x,b.y,b.s*.25,b.s*.25,'#fbd481','#956237');
    }
  }
  // The projected thread answers "where will I cross that plane if I let go?"
  function lead(next) {
    const dist=next.z-p.z;
    if(dist<=1.5||dist>76||p.lift>0||finished)return;
    const pts=[],forecast={...p},glide={turn:0,dive:false};
    const end=Math.min(next.z,p.z+44);
    let mark=5;
    while(forecast.status==='fly'&&forecast.z<end) {
      MailFlight.tick(level,forecast,glide);
      if(forecast.z>=p.z+mark) {pts.push(point(forecast.x,forecast.y,forecast.z));mark+=3}
    }
    const a=point(forecast.x,forecast.y,forecast.z);
    const ok=forecast.status!=='fail';
    for(const dot of pts) {
      oval(dot.x,dot.y,Math.max(1.8,dot.s*.14),Math.max(1.8,dot.s*.14),'#fff9dc','#326c59b0',1);
    }
    if(dist<45||!ok){
      const r=Math.max(5,a.s*.48);
      oval(a.x,a.y,r,r,'#fffbe467','#fffceb',4);oval(a.x,a.y,r,r,null,ok?'#276b58':'#b4442e',2);
      if(!ok){
        line([{x:a.x-r*.42,y:a.y-r*.42},{x:a.x+r*.42,y:a.y+r*.42}],'#a73320',2);
        line([{x:a.x+r*.42,y:a.y-r*.42},{x:a.x-r*.42,y:a.y+r*.42}],'#a73320',2)
      }
    }
  }
  function render(m){
    ({level,p,t,ready,finished,motion}=m);
    if(!W||!H)return;
    const portrait=clamp((1.14-W/H)*1.65,0,1);
    k=.575+portrait*.165;back=21-portrait*5.5;
    f=Math.min(H*1.11,W*1.035);fy=f*(.91+.14*portrait)+portrait*H*.125;
    centre=H*(.525+portrait*.041-(ready&&W<=510&&H<=630?.065:0));
    const list=level.objects.filter(o=>o.z>p.z-(o.kind==='wind'?10:2.8)&&o.z-p.z<141);
    course(list);
    list.sort((a,b)=>b.z-a.z);
    const pos=point(p.x,p.y,p.z);
    for(const o of list){
      const d=o.z-p.z;
      c.globalAlpha=clamp((141-d)/(o.kind==='goal'?62:86),.04,1)*clamp(1+d/(o.kind==='wind'?10:2.8),0,1);
      if(o.kind==='edge')c.globalAlpha*=.77*clamp((97-d)/50,0,1);
      if(o.kind==='tree'||o.kind==='edge')tree(o);
      if(o.kind==='arch')hollow(o);
      if(o.kind==='wind')thermal(o);
      if(o.kind==='goal')goal(o);
      if(o.kind==='post')post(o);
      if(o.kind==='stamp'&&!(p.stamp&o.bit))stamp(o);
    }
    c.globalAlpha=1;
    c.fillStyle=gradient(0,H*.28,'#fbf6e7c9','#fcf4df00');c.fillRect(0,0,W,H*.29);
    const next=MailFlight.next(level,p);
    if(next&&p.status==='fly')lead(next);
    if(m.ghost&&m.ghost.z>p.z+3){
      const a=point(m.ghost.x,m.ghost.y,m.ghost.z);
      c.save();c.translate(a.x,a.y);c.globalAlpha=.38;
      A.pilot(c,m.ghost,t,a.s*.027,false,level.heavy,false);c.restore();
    }
    const j=clamp(finished,0,1),bob=ready?Math.sin(t*3)*2:Math.cos(t*5)*1.45;
    const x=pos.x,y=pos.y+bob+Math.sin(j*Math.PI/2)*H*.12;
    const size=(ready?(H<540&&W<510?1.06:1.19):1)*(1-j*.4)*Math.min(W*.46,Math.max(pos.s*7.9,H*.298))/226;
    if(motion&&(p.speed>13||p.lift>0||ready)){
      for(let i=0;i<10;i++){
        const q=(t*(ready?.46:1.9)+i*.372)%1,dx=(i%2?1:-1)*(61+i*10);
        const a={x:x+dx*size,y:y+size*(-56+q*121)};
        line([a,{x:a.x+dx*.058*size,y:a.y+size*22}],p.lift?'#ffe087':'#fffde9d1',1.8);
      }
    }
    c.save();c.translate(x,y);A.pilot(c,p,motion?t:.3,size,ready,level.heavy,j>0);c.restore();
    if(motion&&m.pickup>=0&&m.pickup<.58){
      const u=m.pickup/.58;
      c.save();c.globalAlpha=1-u*u;
      for(let i=0;i<11;i++){
        const a=i*2.4,d=size*(46+(i%4*13+75)*Math.sqrt(u));
        const px=x+d*Math.cos(a),py=y+d*.81*Math.sin(a)-u*49*size;
        const r=Math.max(2,size*8*(1-u*.74));
        line([{x:px-r,y:py},{x:px,y:py-r*.36},{x:px+r*.14,y:py-r*1.48},
          {x:px+r*.32,y:py-r*.36},{x:px+r,y:py},{x:px+r*.27,y:py+r*.27},
          {x:px-r*.14,y:py+r*1.33},{x:px-r*.35,y:py+r*.27},{x:px-r,y:py}],
          '#b87423',.9,[],i%2?'#fff9c5':'#ffce51');
      }
      c.restore();
    }
    if(j>0){
      const dest=point(level.goal.x,level.goal.y-3.35,level.goal.z+7);
      const u=1-(1-j)**2;
      const ax=x+(dest.x-x)*u,ay=y+(dest.y-dest.s*3.7-y)*u-H*.23*Math.sin(j*Math.PI);
      if(j>.83){
        const u=(j-.83)/.17;
        oval(dest.x,dest.y-dest.s*3.7,dest.s*1.4*u,dest.s*.63*u,'#fffbdc71','#f5cb66',1.5);
      }
      if(j<.95)A.letter(c,ax,ay,j*6.28,(1-j*.8)*size*1.4,level.heavy);
      for(let i=0;i<22;i++){
        const a=i*2.4,r=(18+i*4.5)*j;
        const xx=ax+Math.cos(a)*r,yy=ay+Math.sin(a)*r+j*j*12;
        line([{x:xx,y:yy},{x:xx+Math.cos(a+j)*5,y:yy+Math.sin(a+j)*7}],['#e86b43','#fce6a1','#508167'][i%3],3)
      }
    }
    c.fillStyle=tint;c.fillRect(0,0,W,H);
  }
  return {render,resize};
};
