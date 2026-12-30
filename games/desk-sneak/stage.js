function Stage(canvas) {
  "use strict";
  const g=canvas.getContext("2d"), art=Toys(g);
  const {poly,oval,path,star,shine,box,shadow,blend}=art;
  const pi=Math.PI, tau=2*pi;
  let width,height,ratio,scale,co,si,p,k,cx,cy,ox,oy,angle,hits=[];
  const depth=(x,y)=>si*(x-cx)+co*(y-cy);
  const project=(x,y,z=0)=>[ox+scale*(co*(x-cx)-si*(y-cy)),oy+scale*(depth(x,y)*p-z*k)];
  function flat(x,y,z,draw) {
    g.save();g.translate(...project(x,y,z));
    g.transform(co*scale/100,p*si*scale/100,-si*scale/100,p*co*scale/100,0,0);
    draw();g.restore();
  }
  function upright(x,y,z,draw,zoom=1) {
    g.save();g.translate(...project(x,y,z));g.scale(scale*zoom/100,scale*zoom/100);draw();g.restore();
  }
  function line(a,b,color,weight) {poly([a,b],null,color,weight*scale/100)}
  function fit(b,a) {
    width=canvas.clientWidth;height=canvas.clientHeight;
    ratio=Math.min(2.4,Math.max(1.35,devicePixelRatio||1),2100/Math.max(1,width));
    const W=Math.round(width*ratio),H=Math.round(height*ratio);
    if(canvas.width!==W || canvas.height!==H) {canvas.width=W;canvas.height=H}
    g.setTransform(ratio,0,0,ratio,0,0);g.lineCap="round";g.lineJoin="round";g.clearRect(0,0,width,height);
    angle=a;co=Math.cos(a);si=Math.sin(a);
    p=Math.min(.82,Math.max(.64,.93-.126*width/height));k=Math.sqrt(1-p*p);
    cx=(b.w-1)/2;cy=(b.h-1)/2;
    const dx=(b.w+.38)*Math.abs(co)+(b.h+.38)*Math.abs(si);
    const dy=(b.h+.38)*Math.abs(co)+(b.w+.38)*Math.abs(si);
    let top=-dy*p/2;
    for (const c of b.cells) {
      const up=c.cup ? 1.18*k+.44*p : c.z*k+(c.walk?1:.2);
      top=Math.min(top,depth(c.x,c.y)*p-up);
    }
    const bottom=dy*p/2+.46*k;
    scale=Math.min((width-6)/(dx+.13),(height-4)/(bottom-top+.19),188);
    ox=width/2;oy=height/2-(bottom+top)*scale/2;
  }
  // Extrude a rectangle and send only camera-facing walls to the painter.
  function walls(x,y,w,h,z1,z2,fill,edge="#846349",weight=1) {
    const pairs=[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]];
    for(let i=0;i<4;i++){
      const l=pairs[i],r=pairs[(i+1)%4];
      if((r[0]-l[0])*co-(r[1]-l[1])*si>0)continue;
      poly([project(...l,z1),project(...r,z1),project(...r,z2),project(...l,z2)],
        Array.isArray(fill)?fill[i%2]:fill,edge,weight*scale/100);
    }
  }
  function table(b) {
    const w=b.w*100,h=b.h*100;
    flat(cx,cy,-.46,()=>{
      for(let j=0;j<9;j++)box(-w/2-13-j*2-8,-h/2-8-j*2,w+26+j*4,h+29+4*j,23,"#82583107");
    });
    for(let n=34;n>=0;n-=2){
      flat(cx,cy,-n/100,()=>{
        const edge=n>=32||n===16||!n;
        box(-w/2-16,-h/2-16,w+32,h+32,15,n>26?"#c49064":n>6?"#deb283":"#e7bc8e",edge?"#95683e":"#cf9f6b",edge?1.7:.8);
      });
    }
    // The drawer front is attached to the positive Y side of the desk.
    if(co>.05) {
      g.save();g.translate(...project(cx,b.h-.34,-.185));
      g.transform(scale*co/100,scale*p*si/100,0,scale*k/100,0,0);
      const len=w*.52;
      box(-len/2,-12,len,24,4,"#e7b787","#996d49",1.45);
      box(-len/2+5,-8,len-10,16,3,null,"#fad3a1",1);
      for(const f of [-1,1])oval(f*len*.43,0,2.4,2.4,"#a47d4f");
      box(-26,-4,52,11,5,"#ad7847","#845c38",1.5);
      box(-26,-6,52,9,4,"#e6ac5b","#926639",1.2);box(-21,-4,42,2,1,"#ffe5a6");
      g.restore();
    }
    flat(cx,cy,0,()=>{
      box(-w/2-16,-h/2-16,w+32,h+32,15,blend(-w/2,h/2,90,-h/2,"#f1cb96","#ffe7bb","#f9daaa"),"#88603e",1.6);
      box(-w/2-13,-h/2-13,w+26,h+26,12,null,"#fff0c5",1.8);
      let seed=51;
      function roll(){seed=seed*16807%2147483647;return seed/2147483647}
      for(let i=0;i<w*h/700;i++){
        const y=(roll()-.5)*h,x=(roll()-.5)*(w-55),l=roll()*54+8;
        g.beginPath();g.moveTo(x-l/2,y);
        g.bezierCurveTo(x-l/4,y-2,x+l/3,y+2,x+l/2,y-1);
        art.paint(null,i%2?"#bc77431c":"#fffcec51",roll()*1.3+.45);
      }
      for(const x of [-1,1])for(const y of [-1,1]){
        const a=x*(w/2+6.5),b=y*(h/2+6.5);
        oval(a,b,3.7,3.7,"#e7b773","#9a754a",.95);poly([[a-1.7,b+1.7],[a+1.7,b-1.7]],null,"#92653e",1.1);
      }
      g.setLineDash([4.8,3.5]);
      for(let y=-h/2;y<=h/2;y+=100)poly([[-w/2,y],[w/2,y+.4]],null,"#9d74488c",1.25);
      for(let x=-w/2;x<=w/2;x+=100)poly([[x,-h/2],[x+.35,h/2]],null,"#9d74488c",1.25);
      g.setLineDash([]);
    });
    for(const c of b.cells) if (c.gap||c.bridge) {
      flat(c.x,c.y,0,()=>{
        box(-49,-50,98,100,3,"#b68a69","#996a48",1.4);
        box(-48,-41,96,91,3,blend(-50,-50,-50,50,"#b98968","#cba17c","#d3ab87"));
        for(let i=-2;i<=2;i++)poly([[i*16-6,-12],[i*16+6,-1]],null,"#f7d19e68",1.4);
      });
    }
  }
  function book(c,tier) {
    const {x,y}=c, z=tier*Desk.lift;
    const tint=tier===1?["#a5c7b6","#81afa2","#62877f"]:["#eda689","#d48470","#ab6458"];
    walls(x,y,.99,.99,z-.44,z-.38,tint[1],tint[2],1.35);
    walls(x,y,.94,.94,z-.38,z-.055,["#fcedc7","#e9d7af"],"#987959");
    for (let n=1;n<=3;n++)walls(x,y,.94,.94,z-.06-n*.08,z-.06-n*.08,"#bd9f79","#c7ac82",.65);
    walls(x,y,.99,.99,z-.06,z,tint[1],tint[2],1.45);
    if(co>0) {
      poly([project(x+.19,y+.476,z-.14),project(x+.35,y+.476,z-.14),
        project(x+.35,y+.52,z-.37),project(x+.27,y+.52,z-.29),project(x+.19,y+.52,z-.37)],"#d86b49","#955540",scale*.009);
    }
    flat(x,y,z,()=>{
      box(-49.5,-49.5,99,99,3,blend(-50,34,40,-50,tint[1],tint[0]),tint[2],1.55);
      box(-49,-49,11,98,2,tint[1],tint[2],1.25);
      for (const y of [-37,33])box(-49,y,10,4,0,"#f4ce82");
      box(-34,-43,77,86,4,null,"#fff2c073",1.35);
      poly([[-32,38],[-32,-39],[39,-39]],null,tint[1],1.15);
    });
  }
  function ruler(c) {
    walls(c.x,c.y,c.vertical?.78:1,c.vertical?1:.78,c.z-.085,c.z,"#d79746");
    flat(c.x,c.y,c.z,()=>{
      if(c.vertical)g.rotate(pi/2);
      box(-50,-39,100,78,1,"#fbd177","#a56b36",1.5);
      box(-50,-36,100,8,0,"#ffe399");
      for(let n=-4;n<=5;n++){
        poly([[n*10,-38],[n*10,n%5?-24:-13]],null,"#955936",1.4);
        poly([[n*10,38],[n*10,n%5?31:26]],null,"#b3743d",1);
      }
      oval(-25,10,6,6,"#c99555","#865b32",1.25);
      oval(-25,11,4.7,4.7,"#b9956d");
    });
  }
  function drawer(c) {
    flat(c.x,c.y,0,()=>{
      box(-45,-44,90,91,7,"#bc9275","#825c47",2);
      box(-40,-39,80,80,5,"#735e67","#ffdfa9",2);
      box(-35,-30,70,72,4,"#aa9dcd","#65577f",1.85);
      box(-31,-26,62,60,3,null,"#dfd5f3",1.7);
      for(const f of [-1,1]){
        const tri=[[4,12],[15,1],[4,-10]];
        poly(tri.map(([x,y])=>[(x-11)*f, y+f*10]),null,"#665483",13);
        poly(tri.map(([x,y])=>[(x-11)*f, y+f*10]),null,"#fff6dc",7);
      }
      box(-44,31,88,16,4,"#d89e65","#815737",2);
      box(-18,33,36,9,4,"#ffcf7a","#966235",1.65);
    });
  }
  function pad(c,ready) {
    flat(c.x,c.y,c.z,()=>{
      box(-43,-40,86,85,14,"#608055","#486542",1.8);
      box(-43,-44,86,84,14,ready?"#8fc55e":"#9ebe7c","#4e7344",1.8);
      g.setLineDash([4,4]);box(-38,-39,76,74,10,null,"#fcf9c3",1.6);g.setLineDash([]);
      path("M-24 -1 L0 -23 L24 -1 M-16 -4 V18 H16 V-4",null,"#fffbe1",7);
      box(-5,6,10,14,1,"#fffbe1");
    });
    upright(c.x+.29,c.y-.28,c.z,()=>{
      poly([[0,0],[0,-54]],null,"#786442",3.2);
      path("M0 -52 Q11 -56 30 -45 L19 -39 L26 -31 Q18 -35 0 -33Z",ready?"#6aaf46":"#87ae5f","#4a673e",1.75);
      oval(0,-54,3.7,3.7,"#eaae51","#815932",1.35);
      if(ready)shine(9,-40,6);
    });
  }
  function warning(c) {
    flat(c.x,c.y,c.z,()=>{
      const r=c.bridge?36:46;
      box(-r,-r,2*r,r*2,8,"#f57b5b93","#c34d36",2);
      g.save();g.clip();
      for(let i=-90;i<95;i+=15) poly([[i-48,48],[i+48,-48]],null,"#c3493759",3);
      g.restore();
      for(const s of [-1,1])poly([[s*(r-19),r-7],[s*(r-7),r-7],[s*(r-7),r-19]],null,"#ac352a",2.65);
    });
  }
  function guard(gd,mobile,x,y,z) {
    const a=angle+(gd.face-1)*pi/2;
    flat(x,y,z,()=>shadow(3,3,51,43));
    upright(x,y,z,()=>art.guard(p,a,mobile));
    const [dx,dy]=Desk.dir[gd.face];
    if(!mobile && gd.beam.length) {
      const start=project(x+dx*.36,y+dy*.36,z+.52);
      const aim=gd.beam.find(c=>Math.abs(c.x-x)+Math.abs(c.y-y)===1);
      if(aim) {
        const end=project(aim.x,aim.y,aim.z);
        const beam=blend(...start,...end,"#fff7b8e6","#ffd05c61","#ffac3d10");
        const lip=[-Math.sin(a)*scale*.11,Math.cos(a)*scale*.11];
        const edge=f=>[start[0]+lip[0]*f,start[1]+lip[1]*f];
        const border=f=>project(aim.x+dy*f,aim.y-dx*f,aim.z);
        poly([edge(-1),border(.44),border(-.44),edge(1)],beam);
        for(const sign of [-1,1])line(edge(sign),border(-.44*sign),"#fffbb391",1.45);
      }
    }
    flat(gd.next.x+dx*.48,gd.next.y+dy*.48,gd.next.z,()=>{
      g.rotate((gd.face-1)*pi/2);
      poly([[-10,-13],[12,0],[-10,13],[-5,0]],"#bd4228","#fff3ce",2.2);
    });
  }
  function marker(x,y,d,risk,hinted,hover) {
    const [dx,dy]=Desk.dir[d];
    const size=Math.min(23,Math.max(10,scale*.171))*(hover||hinted?1.14:1);
    g.save();g.translate(x,y);g.scale(size/18,size/18);
    const color=risk?"#ad392c":hinted?"#a45f19":"#386a57";
    if(hinted)oval(0,0,25,25,"#ffd75988","#b77027",2);
    oval(0,1,17,17,"#5f442d5c");
    oval(0,-1,17,17,hinted?"#ffe69a":hover?color:"#fffbee",color,2.25);
    const stroke=hover&&!hinted?"#fffefa":color;
    if(risk) {
      poly([[-6,-7],[6,5]],null,stroke,3.3);
      poly([[-6,5],[6,-7]],null,stroke,3.3);
    } else {
      g.rotate(Math.atan2((si*dx+co*dy)*p,co*dx-si*dy));
      poly([[-6,-1],[7,-1]],null,stroke,3.2);
      poly([[1,-7],[7,-1],[1,5]],null,stroke,3.2);
    }
    g.restore();
  }
  // The robot and the arrows are the position *after* a safe departure.
  // A broken line ties the forecast to the real departure cell.
  function forecast({origin,slots,choice,cancel,dir}) {
    const spot=slots[choice],goal=origin.moves[dir];
    const [x,y]=project(origin.x,origin.y,origin.z);
    const [u,v]=project(goal.x,goal.y,goal.z);
    const safe=spot.safe&&!cancel,ink=safe?"#286957":"#ac3b28";
    g.save();
    g.setLineDash([4,4]);
    poly([[x,y],[u,v]],null,"#fff7d9",5);
    poly([[x,y],[u,v]],null,ink,2.8);
    g.setLineDash([]);
    if(spot.safe)oval(x,y,6,6,"#fff6d5",ink,2);
    else marker(u,v,dir,true,false,true);
    const unit=Math.min(39,(width-12)/slots.length);
    const top=y>height*.5?22:height-22;
    g.translate(width/2,top);
    box(-unit*slots.length/2,-19,unit*slots.length,38,18,"#fff8e9ed","#9d7749",1.5);
    g.font="bold 14px system-ui,sans-serif";
    g.textAlign="center";g.textBaseline="middle";
    for(const s of slots){
      const x=(s.delay-(slots.length-1)*.5)*unit;
      const selected=s.delay===choice;
      const color=s.safe&&(!selected||!cancel)?"#316658":"#b04330";
      oval(x,0,14,14,selected?color:"#fff9e7",color,1.45);
      g.fillStyle=selected?"#fff9e7":color;
      g.fillText(s.delay,x,-2);
      const mark=s.safe&&(!selected||!cancel)?[[-3,6],[-1,8],[3,5]]:[[-3,6],[3,6]];
      poly(mark.map(([u,v])=>[x+u,v]),null,g.fillStyle,1.9);
    }
    g.restore();
  }
  function draw(b,s,a,opts) {
    const {time,prev,fraction,hint,hover,look}=opts;
    if(!canvas.clientWidth||!canvas.clientHeight)return;
    fit(b,a);hits=[];
    table(b);
    const t=fraction, anim=t<1 && prev, f=t*t*(3-2*t), hop=anim?Math.sin(pi*t):0;
    const v=b.view(s.hit?prev:s),old=prev?b.view(prev):v;
    const current=s.cell,from=prev?.cell||current, warp=current.drawer && from!==current;
    const lerp=(x,y)=>x+(y-x)*f;
    const here=warp && t<.5?from:current;
    const bx=warp?here.x:lerp(from.x,current.x),by=warp?here.y:lerp(from.y,current.y);
    const bz=warp?here.z:lerp(from.z,current.z);
    const [px,py]=project(bx,by,bz);
    const stack=[],behind=[...b.stars.filter(c=>!(s.mask&c.bit)),b.exit,...v.guards.map(g=>g.pos)];
    const points=[[px,py],...behind.map(c=>project(c.x,c.y,c.z))];
    const obscured=new Set();
    const put=(x,y,fn,offset=0)=>stack.push({d:depth(x,y)+offset,fn});
    for(const c of b.cells) {
      const {x,y,z}=c;
      if(c.gap)continue;
      put(x,y,()=>{
        if(c.floor && !c.bridge){
          flat(x,y,0,()=>shadow(-12,10,87,75,.2));
          for(let i=1;i<=c.floor;i++)book(c,i);
        }
        if(c.bridge)ruler(c);
        if(c.cup){
          flat(x,y,0,()=>shadow(-8,4,74,59,.4));
          upright(x,y,0,()=>{
            g.save();
            const [x0,y0]=project(x,y);
            if(points.some(([u,r])=>Math.abs(u-x0)<.61*scale && r<y0-.3*scale && r>y0-1.15*scale)){
              g.globalAlpha=.38;
              for(const t of b.stars){
                const [u,r]=project(t.x,t.y,t.z);
                if(!(s.mask&t.bit) && Math.abs(u-x0)<.61*scale && r<y0-.3*scale && r>y0-1.15*scale)obscured.add(t);
              }
            }
            art.mug(p,co>=0?1:-1);g.restore();
          });
        }
        if(c.drawer)drawer(c);
        if(c===b.exit)pad(c,s.mask===b.all);
        if(v.danger.has(c))warning(c);
        if(c.bit && !(s.mask&c.bit)) {
          flat(x,y,z,()=>shadow(0,0,34,26));
          upright(x,y,z,()=>{
            const bob=Math.sin(time*.0035+c.id)*3;
            star(0,-33+bob,27,.09+Math.sin(time*.002+c.id)*.07);
            shine(-30,-50-bob,7,"#fffbdc","#de9635");shine(27,-28+bob,6);
          });
        }
      });
    }
    v.guards.forEach((gd,i)=>{
      const {pos,next}=gd, last=old.guards[i].pos;
      const target=s.hit?next:pos;
      const x=lerp(last.x,target.x),y=lerp(last.y,target.y),z=lerp(last.z,target.z);
      const mobile=pos!==next;
      put(x,y,()=>guard(gd,mobile,x,y,z),.02);
      if(mobile&&!s.hit)put(next.x,next.y,()=>{
        flat(next.x,next.y,next.z,()=>{
          g.rotate(Math.atan2(next.y-pos.y,next.x-pos.x));
          poly([[-58,0],[-10,0]],null,"#fff5d7",10);
          poly([[-58,0],[-10,0]],null,"#c04633",5.5);
          poly([[-18,-13],[4,0],[-18,13]],null,"#fff5d7",10);
          poly([[-18,-13],[4,0],[-18,13]],null,"#c04633",5.5);
        });
      },.01);
    });
    stack.sort((a,b)=>a.d-b.d).forEach(item=>item.fn());
    for(const c of obscured)upright(c.x,c.y,c.z,()=>{
      g.globalAlpha=.88;
      star(0,-33+Math.sin(time*.0035+c.id)*3,27,.09+Math.sin(time*.002+c.id)*.07);
    });
    const danger=v.danger.has(current), mood=s.hit?"caught":s.win?"win":danger?"alert":"";
    flat(bx,by,bz,()=>{
      if(!anim)oval(0,0,41,39,null,s.hit?"#b6402e":hint===4?"#ea9521":"#408e7a",3.5);
      shadow(0,4,50,29,.47);
    });
    upright(bx,by,bz+(warp?0:hop*.46),()=>{
      const walk=anim?hop*(s.t%2?-1:1):0;
      const lean=(bx-from.x)*co-(by-from.y)*si;
      const blink=(time%3650>3510);
      art.bot({walk,lean:lean*hop,mood,blink,bob:Math.sin(time*.003)*1.8,look});
    },(warp?1-.93*hop:1)*.87);
    if(!anim && !s.win && !s.hit) {
      for(let d=0;d<4;d++){
        const c=current.moves[d];
        if(!b.move(s,d)) continue;
        const [u,r]=project(c.x,c.y,c.z);
        const object=(c.bit && !(s.mask&c.bit)) || c===b.exit || c.drawer;
        let x=u,y=r+(object?.248:0)*scale*p;
        if(Math.abs(x-px)<.46*scale && y<py && py-y<scale*.95){
          x+=Math.sign(x-px||1)*.26*scale;y-=.12*scale;
        }
        const risk=v.danger.has(c);
        hits.push({x,y,u,r,d});marker(x,y,d,risk,hint===d,hover===d);
      }
      hits.push({x:px,y:py-scale*.42,u:px,r:py,d:4});
    }
    if(danger && !anim && !s.hit && !s.win)upright(bx,by,bz,()=>{
      oval(-33,-77,11,12,"#bf472d","#fff9da",1.7);
      poly([[-33,-84],[-33,-76]],null,"#fffbea",3.7);oval(-33,-71,1.9,1.9,"#fffbea");
    });
    if(opts.preview)forecast(opts.preview);
    if(anim && s.mask!==prev.mask) {
      upright(current.x,current.y,current.z,()=>{
        for(let i=0;i<8;i++){
          const a=i*pi/4;
          shine(Math.cos(a)*f*64,Math.sin(a)*f*57-45,hop*10,"#ffde6a","#bc7d27");
        }
      });
    }
  }
  function pick(x,y) {
    let nearest=Infinity,d=-1;
    for(const h of hits) {
      const dist=Math.min(Math.hypot(x-h.x,y-h.y),Math.hypot(x-h.u,(y-h.r)/p));
      if(dist<nearest && dist<Math.max(20,scale*.5)){nearest=dist;d=h.d}
    }
    return d;
  }
  return {draw,pick};
}
