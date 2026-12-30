(() => {
  'use strict';
  const {W,H,rad}=GlowPhysics,TAU=2*Math.PI;
  const canvas=document.getElementById('board'),ctx=canvas.getContext('2d');
  const sheet=document.getElementById('atlas'),wood=document.createElement('canvas');
  const frames={bear:0,fly:1,hog:2,snail:3,crab:4,lamp:5};
  const sizes={fly:80,hog:91,snail:77,crab:81,star:46,rain:69};
  let c=ctx,w,h,portrait,scale;
  function paperPos(p){return portrait?{x:p.y,y:W-p.x}:p}
  function logicalPos(event){
    const r=canvas.getBoundingClientRect(),x=(event.clientX-r.left)*w/r.width,y=(event.clientY-r.top)*h/r.height;
    return portrait?{x:W-y,y:x}:{x,y};
  }
  function line(x,y,X,Y,color,k=1) {
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=k;c.stroke();
  }
  function oval(x,y,rx,ry,color,ink,k=1){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);
    if(color){c.fillStyle=color;c.fill()}
    if(ink){c.strokeStyle=ink;c.lineWidth=k;c.stroke()}
  }
  function glow(x,y,R,color='#ffce42b0'){
    const g=c.createRadialGradient(x,y,0,x,y,R);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(x-R,y-R,2*R,2*R);
  }
  function gem(x,y,r,color,star=false){
    c.beginPath();
    const n=star?10:8;
    for(let j=0;j<n;j++){
      const a=TAU*j/n-TAU/4,d=j%2?r*(star?.58:.31):r;
      c.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d);
    }
    c.closePath();c.fillStyle=color;c.fill();
    if(star){
      c.strokeStyle='#ac6b2d';c.lineWidth=2.2;c.stroke();
      line(x-5,y-6,x-1,y-13,'#fff7c4',2.9);
    }
  }
  function base(){
    let seed=7729;
    const random=()=>((seed=seed*16807%2147483647)/2147483647);
    function rim(p,r,bg,ink,lw=1) {
      c.beginPath();c.roundRect(p,p,w-2*p,h-2*p,r);
      if(bg){c.fillStyle=bg;c.fill()}
      c.strokeStyle=ink;c.lineWidth=lw;c.stroke();
    }
    rim(3,37,'#ca9665','#845937',2.1);
    rim(4.5,36,'#ebc089','#fedaa4',2.6);
    rim(8,32,null,'#bd875977',1.6);
    // Fine, uneven grain along each wooden rail.
    for(let side=0;side<4;side++){
      c.save();
      c.translate([0,w,w,0][side],[0,0,h,h][side]);c.rotate(side*TAU/4);
      const l=side%2?h:w;
      for(let j=0;j<64;j++){
        const x=34+random()*(l-116),y=6+random()*12;
        c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+24,y+random()*2-1,x+random()*56,y);
        c.strokeStyle=random()<.6?'#a05c262b':'#fff7c744';c.lineWidth=.45+random();c.stroke();
      }
      for(let j=1;j<=5;j++){
        const x=l*j/6;
        gem(x,12,j===3?5.7:3.6,'#946135cf');
      }
      c.restore();
    }
    rim(19,25,'#809e82','#926942',2);
    rim(22,21,null,'#b1c497',1.4);
    const bg=c.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#fff6de');bg.addColorStop(.5,'#fffbea');bg.addColorStop(1,'#f9f2dc');
    rim(27,17,bg,'#536b56',1.8);
    rim(29,16,null,'#997f5444',3);
    rim(31,15,null,'#b9a37033',1.3);
    for(const x of [17,w-17])for(const y of [17,h-17]){
      oval(x,y,5.5,5.2,'#e4af68','#926539',1.5);
      line(x-2,y+2,x+2,y-2,'#916338',1.4);
    }
    for(let i=0;i<12000;i++){
      const x=random()*w,y=random()*h;
      if(x<7||x>w-7||y<7||y>h-7||(Math.min(x,w-x)<23&&Math.min(y,h-y)<23))continue;
      line(x,y,x+random()*2,y-random(),random()<.45?'#78422012':'#ffffff55',random()*1.15);
    }
  }
  function resize(turn){
    portrait=turn;w=turn?H:W;h=turn?W:H;
    const px=Math.round(canvas.clientWidth*Math.min(2.5,devicePixelRatio||1));
    if(wood.width===px && Math.abs(wood.height-px*h/w)<1)return;
    scale=px/w;
    canvas.width=wood.width=px;canvas.height=wood.height=Math.round(h*scale);
    c=wood.getContext('2d');c.scale(scale,scale);c.lineCap='round';base();c=ctx;
    c.setTransform(scale,0,0,scale,0,0);c.lineJoin='round';c.lineCap='round';
  }
  function sprite(k,x,y,d,a=0,flip=false){
    c.save();c.translate(x,y);c.rotate(a);if(flip)c.scale(-1,1);
    const i=frames[k];
    if(sheet.naturalWidth)c.drawImage(sheet,(i%3)*320,Math.floor(i/3)*320,320,320,-d/2,-d/2,d,d);
    c.restore();
  }
  function arrow(x,y,a,start,end,color,weight=4){
    c.save();c.translate(x,y);c.rotate(a);
    for(const [ink,lw] of [['#fffbee',weight+4],[color,weight]]){
      c.beginPath();c.moveTo(start,0);c.lineTo(end,0);
      c.moveTo(end-11,-9);c.lineTo(end,0);c.lineTo(end-11,9);
      c.lineWidth=lw;c.strokeStyle=ink;c.stroke();
    }
    c.restore();
  }
  function cloud(x,y){
    c.save();c.translate(x,y);
    c.beginPath();c.moveTo(-18,10);c.bezierCurveTo(-41,10,-37,-14,-22,-14);
    c.bezierCurveTo(-12,-42,12,-32,16,-19);c.bezierCurveTo(38,-24,42,11,23,10);
    c.quadraticCurveTo(3,13,-18,10);c.fillStyle='#9eb3c7';c.fill();c.lineWidth=2.3;c.strokeStyle='#53697f';c.stroke();
    c.beginPath();c.moveTo(-20,-11);c.quadraticCurveTo(-12,-30,-2,-25);c.strokeStyle='#dbe6e8';c.stroke();
    for(const j of [-1,1])oval(j*9,-5,2.6,3.3,'#38495b');
    line(-3,2,3,2,'#38495b',2);
    for(const j of [-1,0,1])line(j*15,17,j*15-4,26,'#517d9a',4);
    c.restore();
  }
  function thread(b){
    for(const s of b.sources){
      for(const l of s.links){
        if(l.to.kind&&l.to.i<s.i&&s.kind==='hog')continue;
        const a=paperPos(s),z=paperPos(l.to);
        const ink=s.kind==='hog'?'#b29366':'#709788';
        line(a.x,a.y,z.x,z.y,ink+'90',1.6);
        c.setLineDash([1,10]);line(a.x,a.y,z.x,z.y,ink,3.3);c.setLineDash([]);
      }
    }
  }
  function lane(shot,until,kind,t) {
    const previous=kind==='last',aim=kind==='aim';
    c.save();
    for(const p of shot.steps){
      if(p.from>=until)break;
      const a=paperPos(p),z=paperPos({x:p.x+p.u*(Math.min(until,p.end)-p.from),y:p.y+p.v*(Math.min(until,p.end)-p.from)});
      const ink=previous?'#b46d537e':p.glow?'#ce7b14':'#307570';
      if(!previous)line(a.x,a.y,z.x,z.y,p.glow?'#fbd36266':'#85b29731',aim?8:6);
      c.setLineDash(previous?[6,8]:aim?[2,12]:[4,8]);
      c.lineDashOffset=aim?-t*20:0;
      line(a.x,a.y,z.x,z.y,ink,previous?2.1:aim?4.4:3.3);c.setLineDash([]);
      if(p.end<=until&&p.event==='wall'){
        oval(z.x,z.y,6,6,'#fff5d8',ink,2.6);
        if(!previous){
          const dx=z.x===46?-1:Math.abs(z.x-w+46)<.01?1:0,dy=z.y===46?-1:Math.abs(z.y-h+46)<.01?1:0;
          line(z.x+dx*10,z.y+dy*10,z.x+dx*17,z.y+dy*17,ink,2);
        }
      }
    }
    if(previous&&!shot.win){
      const e=paperPos(shot.events.at(-1));
      for(const j of [-1,1])line(e.x-6,e.y+j*6,e.x+6,e.y-j*6,'#ac6046aa',2.6);
    }
    c.restore();
  }
  function burst(x,y,age,color,big=false){
    if(age<0||age>.46)return;
    c.save();c.globalAlpha=1-age/.46;
    const r=(big?27:14)+Math.sqrt(age)*(big?70:48);
    oval(x,y,r,r,null,color,3.2);
    for(let j=0;j<8;j++){
      const a=j*TAU/8+.18,dx=Math.cos(a),dy=Math.sin(a);
      line(x+dx*r,y+dy*r,x+dx*(r+11),y+dy*(r+11),color,big?4:2.8);
      if(j%2===0)gem(x+dx*(r+19),y+dy*(r+19),7,color);
    }
    c.restore();
  }
  // The lantern centres share the same paper and light, even while pulsing.
  const light=document.createElement('canvas');
  light.width=132;light.height=114;
  {
    const ink=light.getContext('2d');
    ink.scale(3,3);ink.translate(22,19);
    const g=ink.createRadialGradient(-3,-3,1,0,0,20);
    g.addColorStop(0,'#fffde2');g.addColorStop(.63,'#ffdd63');g.addColorStop(1,'#f7a038');
    ink.beginPath();ink.ellipse(0,-1,19,15.6,0,0,TAU);
    ink.fillStyle=g;ink.fill();ink.lineWidth=1.4;ink.strokeStyle='#b86f26';ink.stroke();
  }
  function lamp(p,age,time,reduced) {
    const on=age>=0,{x,y}=paperPos(p),pop=on?Math.sin(Math.min(1,age*3)*Math.PI):0;
    if(on)glow(x,y,65+pop*15,'#ffd042e5');
    c.save();c.translate(x,y);c.scale(1+pop*.14,1+pop*.14);
    sprite('lamp',0,0,62);
    if(on){
      c.drawImage(light,-22,-19,44,38);
      for(const offset of [-9,-4,2,8])line(-15,offset,15,offset,'#c874242f',1);
      gem(0,-1,11,'#fffde4');gem(23,-14,5+Math.sin(time*4),'#c47c18');
      if(!reduced)burst(0,0,age,'#eba11b');
    }
    c.restore();
  }
  function paint(state,now){
    const {level,preview,shot,previous,degree,hint,hintDeg,drag,mode,reduced}=state;
    const t=reduced?0:now,b=level,z=shot,show=!!z;
    const dist=show?state.distance:0,age=show?state.after:-10;
    c.drawImage(wood,0,0,w,h);
    c.save();c.beginPath();c.roundRect(27,27,w-54,h-54,17);c.clip();
    thread(b);
    const start=paperPos(b.start);
    const direction=(degree-(portrait?90:0))*rad;
    oval(start.x,start.y,41,41,'#d8e7c8','#749070',1.7);
    c.setLineDash([4,5]);oval(start.x,start.y,35,35,null,'#819473',1.6);c.setLineDash([]);
    if(!show){
      if(previous)lane(previous,Infinity,'last',0);
      if(hint&&!state.adjust){
        const d=(hintDeg-(portrait?90:0))*rad;
        c.save();c.translate(start.x,start.y);c.rotate(d);
        c.beginPath();c.moveTo(0,0);c.lineTo(300,-29);c.lineTo(300,29);c.closePath();c.fillStyle='#f4b44140';c.fill();
        line(0,0,280,0,'#d0993c9f',2);c.restore();
      }
      lane(preview,state.run?228:hint?Infinity:Math.min(610,(preview.events.find(e=>e.event==='wall')?.dist??450)+222),'aim',t);
    }else lane(z,dist,'play',t);
    if(show&&age>=0){
      for(const beam of z.beams){
        if(beam.at>age)continue;
        const a=paperPos(beam.from),e=paperPos(beam.to),r=Math.min(1,(age-beam.at)/(beam.end-beam.at));
        const x=a.x+(e.x-a.x)*r,y=a.y+(e.y-a.y)*r;
        line(a.x,a.y,x,y,'#ffc95069',12);
        line(a.x,a.y,x,y,'#f2a326',5);line(a.x,a.y,x,y,'#ffef9b',2.5);
        if(r<1){glow(x,y,28);gem(x,y,12,'#fff6ac')}
      }
    }
    for(const l of b.lamps)lamp(l,show?age-(z.arrivals.get(l)??Infinity):-1,t,reduced);
    const touched=show?z.events.filter(e=>e.dist<=dist):[];
    for(const o of b.objects){
      const {x,y}=paperPos(o),k=o.kind;
      const hit=touched.find(e=>e.o===o),lit=hit&&hit.event==='snail',used=hit&&k!=='hog'&&!lit;
      const ignite=show?z.bursts.find(e=>e.source===o):null;
      const flash=ignite?age-ignite.at:-1;
      const since=hit?(dist-hit.dist)/660+Math.max(0,age):-1;
      const pop=since>=0?Math.sin(Math.min(1,since*3.5)*Math.PI):0;
      c.save();
      if(k==='star'){
        if(!used){
          glow(x,y,35,'#f9c95182');
          gem(x,y+2*Math.sin(t*2),20,'#ffcb53',true);
          gem(x+21,y-17,4+Math.sin(t*4)*2,'#d48c32');
        }
      }else{
        if(k==='fly'||lit||flash>=0){
          glow(x,y+4,64+4*Math.sin(t*3),used?'#ffcb2a38':'#ffcb2ab5');
          if(!used)for(let j=0;j<3;j++){
            const a=t*.4+j*2.2;
            gem(x+Math.cos(a)*41,y+Math.sin(a)*36,4.7+Math.sin(3*t+j)*2,'#d29423');
          }
        }
        if(used)c.globalAlpha=.31;
        oval(x,y+(k==='fly'?33:29),k==='fly'?16:26,5,'#8c622c21');
        if(o.knob&&!used){
          const focus=!show&&state.adjust?.n===o.knob;
          if(focus)glow(x,y,67,'#fac954c0');
          c.save();c.setLineDash([10,5]);
          oval(x,y,46,46,'#f7f6bf24',focus?'#bf6b23':'#538778',focus?4.8:2.8);
          c.restore();
          oval(x-31,y-33,14,14,focus?'#ac5928':'#386f60','#fff7dd',2);
          c.fillStyle='#fffdeb';c.font='bold 20px Georgia';c.textAlign='center';c.textBaseline='middle';
          c.fillText(o.knob,x-31,y-32);
        }
        if(k==='crab'&&!used)arrow(x,y,(o.dir-(portrait?90:0))*rad,32,62,'#a84e39',4);
        if(k==='rain')cloud(x,y);
        else {
          const drift=k==='fly'?Math.sin(3*t)*4:k==='hog'?Math.sin(2*t)*1.25:0;
          sprite(k,x,y+drift-pop*4,sizes[k]*(1+.08*pop),k==='fly'?.095*Math.sin(3*t):pop*.12);
        }
      }
      c.restore();
      if(!reduced&&flash>=0)burst(x,y,flash,'#e79621',true);
    }
    if(show&&!reduced){
      for(const e of touched){
        const p=paperPos(e),elapsed=(dist-e.dist)/660+Math.max(0,age);
        burst(p.x,p.y,elapsed,e.event==='rain'?'#617da0':e.event==='wall'?'#699789':e.event==='hog'&&!z.glow?'#9b765c':'#e6a125');
      }
    }
    c.restore();
    let bx=start.x,by=start.y,a=direction,bright=false;
    if(show){
      const p=z.steps.find(v=>v.end>dist)??z.steps.at(-1),d=Math.min(dist,p.end)-p.from;
      const pos=paperPos({x:p.x+p.u*d,y:p.y+p.v*d});
      bx=pos.x;by=pos.y;bright=p.glow;a=Math.atan2(p.v,p.u)-(portrait?TAU/4:0);
      if(age>=0&&z.target){
        // Ease back after contact so the hedgehog's face and flash stay visible.
        const origin=paperPos(z.target),back=.41*(1-Math.exp(-age*18));
        bx=Math.max(36,Math.min(w-36,bx+(bx-origin.x)*back));
        by=Math.max(36,Math.min(h-36,by+(by-origin.y)*back));
      }
      if(bright){
        glow(bx,by,66,'#ffbf18dd');oval(bx,by,36,36,'#ffec6870','#e99e24',2.3);
        for(let j=0;j<4;j++)gem(bx+39*Math.cos(j*1.57+t*5),by+39*Math.sin(j*1.57+t*5),6,'#e4950c');
      }
    }else if(!drag?.cancel)arrow(bx,by,a,41,76+4*Math.sin(t*4),'#34756b');
    const flip=Math.cos(a)<-0.04;
    const size=show?67:drag?.cancel?64:80+1.1*Math.sin(t*3);
    sprite('bear',bx,by-(show?0:2),size,(flip?-1:1)*(.28*Math.sin(a)+.12),flip);
    if(mode==='win'&&!reduced&&age-z.duration<1.8){
      for(let j=0;j<34;j++){
        const v=(age-z.duration)*.77+j*.06;
        gem((j*151+Math.sin(j+v*4)*28+w)%w,((v+1)%1)*h,3+j%6,j%3===0?'#cb7956':'#f3b939');
      }
    }
  }
  window.GlowPaint={paint,resize,logicalPos};
})();
