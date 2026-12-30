(() => {
  'use strict';
  const {V,sub,plus,dot,cross,mul,unit,add,norm,clamp,vertex,radius}=WreckPhysics;
  const {surface,tools,jar}=WreckPaint, rad=Math.PI/180;
  function hull(points) {
    const a=points.slice().sort((p,q)=>p[0]-q[0]||p[1]-q[1]);
    function half(arr) {
      const r=[];
      for(const p of arr){
        while(r.length>=2) {
          const b=r.at(-1),c=r.at(-2);
          if((b[0]-c[0])*(p[1]-c[1])>(b[1]-c[1])*(p[0]-c[0]))break;
          r.pop();
        }
        r.push(p);
      }
      r.pop();return r;
    }
    return [...half(a),...half(a.reverse())];
  }
  // Use an interior point of the intersection of two projected silhouettes.
  // A single ray through this point determines the true front-to-back order.
  function overlap(a,b){
    let poly=a;
    for(let i=0;i<b.length&&poly.length;i++){
      const l=b[i],r=b[(i+1)%b.length], out=[];
      const dist=p=>(r[0]-l[0])*(p[1]-l[1])-(r[1]-l[1])*(p[0]-l[0]);
      let p=poly.at(-1),d=dist(p);
      for(const q of poly){
        const e=dist(q);
        if((d<0)!==(e<0)){
          const t=d/(d-e);out.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])]);
        }
        if(e>=0)out.push(q);
        p=q;d=e;
      }
      poly=out;
    }
    if(poly.length<3)return null;
    return [0,1].map(i=>poly.reduce((s,p)=>s+p[i],0)/poly.length);
  }
  function depth(b,p,eye) {
    const rel=sub(b.p,p);
    let near=Infinity,far=-Infinity;
    for(let i=0;i<3;i++){
      const d=dot(eye,b.a[i]),k=dot(rel,b.a[i]),r=b.r[i];
      if(Math.abs(d)<.00001) {if(Math.abs(k)>r)return -Infinity;continue}
      near=Math.min(near,k/d+Math.abs(r/d));far=Math.max(far,k/d-Math.abs(r/d));
    }
    return near>=far-1e-6?near:-Infinity;
  }
  function order(items,eye,right,down) {
    const edges=items.map(()=>[]),drawn=new Set(),list=[];
    items.sort((a,b)=>dot(eye,sub(a.p,b.p)));
    const shapes=items.map(b=>hull(vertices(b).map(p=>[dot(p,right),dot(p,down)])));
    for(let i=0;i<items.length;i++)for(let j=0;j<i;j++){
      const q=overlap(shapes[i],shapes[j]);
      if(!q)continue;
      const p=plus(mul(right,q[0]),mul(down,q[1]));
      if(depth(items[i],p,eye)<depth(items[j],p,eye))edges[j].push(i);
      else edges[i].push(j);
    }
    function visit(i) {
      if(drawn.has(i))return;
      drawn.add(i);edges[i].forEach(visit);list.push(items[i]);
    }
    items.forEach((_,i)=>visit(i));return list;
  }
  function vertices(b) {
    const p=[];
    for(let i=0;i<8;i++)p.push(vertex(b,i&1?b.r[0]:-b.r[0],i&2?b.r[1]:-b.r[1],i&4?b.r[2]:-b.r[2]));
    return p;
  }
  // Half-size copies keep the pencil lines readable on very small faces,
  // even with Canvas implementations that sample only four texels.
  const halves=new WeakMap();
  function mip(image,x,y){
    while(image.width>2*x&&image.height>2*y&&image.height>32&&image.width>32){
      if(!halves.has(image)){
        const s=document.createElement('canvas');
        s.width=Math.round(image.width/2);s.height=Math.round(image.height/2);
        s.getContext('2d').drawImage(image,0,0,s.width,s.height);
        halves.set(image,s);
      }
      image=halves.get(image);
    }
    return image;
  }
  function view(canvas) {
    const c=canvas.getContext('2d'),{path,oval,rect,wash,paint}=tools(c);
    let width=0,height=0,dpr=1,scale=1,ox=0,oy=0,eye,right,down,base=[],floorSize=0;
    let ghosts=[],dust=[],wave=[],shake=0,world,pan=null;
    const camera={yaw:27,pitch:23,hover:-1,hint:-1,cover:null,overhead:false,selected:new Set()};
    const shadow=document.createElement('canvas'),shade=shadow.getContext('2d');
    function resize(w,h,ratio) {
      width=w;height=h;dpr=ratio;
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
      c.setTransform(ratio,0,0,ratio,0,0);c.lineJoin=c.lineCap='round';
      c.imageSmoothingQuality='high';
      shadow.width=Math.max(1,Math.round(width*.42));shadow.height=Math.max(1,Math.round(height*.42));
      pan=null;
    }
    function reset(w,keep=false) {
      base=w.blocks.filter(b=>!b.out).flatMap(vertices);
      const mats=w.mat?[w.mat]:w.blocks.filter(b=>b.pad).map(b=>b.pad);
      for(const [x,z,s,d] of mats){
        for(const a of [-1,1])for(const b of [-1,1])base.push([x+a*s/2,0,z+b*d/2]);
      }
      floorSize=Math.max(2.8,Math.min(5.5,Math.max(...base.map(p=>Math.hypot(p[0],p[2])))+.74));
      clear();
      if(!keep)pan=null;
    }
    function clear() {
      ghosts=[];dust=[];wave=[];shake=0;
      camera.hover=camera.hint=-1;
    }
    function project(p) {return [ox+dot(p,right)*scale,oy+dot(p,down)*scale]}
    function fit(w,delta) {
      const a=camera.yaw*rad,e=(camera.overhead?90:camera.pitch)*rad;
      eye=[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)];
      right=[Math.cos(a),0,-Math.sin(a)];down=cross(right,eye);
      const extent=[...base];
      for(const b of w.blocks)if(!b.out)extent.push(...vertices(b));
      // Ejected ghosts fade past the stage; their disappearance must not move aim.
      const u=extent.map(p=>dot(p,right)),v=extent.map(p=>dot(p,down));
      const l=Math.min(...u),r=Math.max(...u),t=Math.min(...v),b=Math.max(...v);
      const k=Math.min(width/(r-l+1.75),height/(b-t+1.42),180);
      let target=[(l+r)/2,(t+b)/2-.2,k];
      if(camera.cover)target=camera.cover;
      if(!pan||!delta||camera.cover)pan=target;
      else for(let i=0;i<3;i++)pan[i]+=(target[i]-pan[i])*(1-Math.exp(-delta*13));
      scale=pan[2];ox=width*.5-pan[0]*scale;oy=height*.5-pan[1]*scale;
    }
    function polygon(points) {
      c.beginPath();c.moveTo(...points[0]);
      for(const p of points.slice(1))c.lineTo(...p);
      c.closePath();
    }
    const line=()=>clamp(scale*.013,.78,2.15);
    function texture(img,p,q,r) {
      if(!camera.cover)img=mip(img,Math.hypot(q[0]-p[0],q[1]-p[1])*dpr,Math.hypot(r[0]-p[0],r[1]-p[1])*dpr);
      c.save();
      c.transform((q[0]-p[0])/img.width,(q[1]-p[1])/img.width,
        (r[0]-p[0])/img.height,(r[1]-p[1])/img.height,p[0],p[1]);
      c.drawImage(img,0,0);
      c.restore();
    }
    const pigments=['#ad512c','#356581','#764e79','#547240'];
    function badge(x,y,n,lit=false,valid=false,size=.27) {
      const r=clamp(scale*size,9.5,17),col=valid?'#497449':pigments[(n-1)%4];
      c.save();c.translate(x,y);
      oval(.5,1.8,r+1,r+1,'#63462155');
      oval(0,0,r,r,col,lit?'#fdb735':'#fff6dc',lit?3:1.7);
      if(valid)path([[-r*.45,0],[-r*.1,r*.35],[r*.48,-r*.36]],'#fffcec',2.5);
      else{
        c.font='bold '+Math.round(r*1.32)+'px "Segoe UI",sans-serif';
        c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff8e9';c.fillText(n,0,.5);
      }
      c.restore();
    }
    function ground(w) {
      c.save();
      const x=project([1,0,0]),z=project([0,0,1]);
      c.transform(x[0]-ox,x[1]-oy,z[0]-ox,z[1]-oy,ox,oy);
      const r=floorSize;
      if(!camera.cover){
        const wash=c.createRadialGradient(0,0,.4,0,0,r+.35);
        wash.addColorStop(0,'#e9cd9240');wash.addColorStop(.78,'#dfcca224');wash.addColorStop(1,'#dfcca200');
        oval(0,0,r+.4,r+.4,wash);
        c.save();
        oval(0,0,r,r);c.clip();
        c.lineWidth=.013;
        for(let i=-Math.floor(r);i<=r;i++){
          path([[-r,i],[r,i]],'#aa946d35',.012);
          path([[i,-r],[i,r]],'#aa946d35',.012);
        }
        c.restore();
        c.setLineDash([.11,.095]);
        oval(0,0,r,r,null,'#b49b6b8a',.02);
        c.setLineDash([]);
        for(let i=0;i<48;i++){
          c.rotate(Math.PI/24);
          path([[r+.055,0],[r+(i%6?.105:.21),0]],'#9e865870',.022);
        }
      }
      c.restore();
      if(!camera.cover){
        c.save();c.globalCompositeOperation='destination-in';
        const fade=wash(0,0,0,height,'#0000','#000','#000','#000','#000','#000','#0000');
        c.fillStyle=fade;c.fillRect(0,0,width,height);
        const side=wash(0,0,width,0,'#0000','#000','#000','#000','#000','#000','#000','#0000');
        c.fillStyle=side;c.fillRect(0,0,width,height);
        c.restore();
      }
      c.save();c.transform(x[0]-ox,x[1]-oy,z[0]-ox,z[1]-oy,ox,oy);
      const mats=w.mat?[{pad:w.mat}]:w.blocks.filter(b=>b.pad);
      for(const target of mats){
        const [x,z,a,b]=target.pad;
        rect(x-a/2+.03,z-b/2+.09,a,b,.2,'#67573241');
        rect(x-a/2,z-b/2,a,b,.2,null,'#55794a',.045);
        c.save();c.clip();c.drawImage(mip(surface('mat',a,b),a*scale*dpr,b*scale*dpr),x-a/2,z-b/2,a,b);c.restore();
        if(target.mark){
          const color=pigments[target.mark-1];
          rect(x-a/2,z-b/2,a,b,.16,null,color,.053);
          if(w.hit.includes(target.id))rect(x-a/2,z-b/2,a,b,.16,'#5e895950');
        }
      }
      for(const b of w.blocks)if(b.kind==='vase') {
        oval(b.p[0],b.p[2],.77,.77,'#b3cfd843','#6394a899',.022);
      }
      c.restore();
    }
    function shadows(blocks) {
      shade.setTransform(.42,0,0,.42,0,0);shade.clearRect(0,0,width+5,height+5);
      for(const b of blocks) {
        const pts=vertices(b);
        for(let i=0;i<2;i++){
          const s=hull(pts.map(([x,y,z])=>project([x+y*.39*(1-i),0,z+y*.17*(1-i)])));
          if(i&&b.p[1]-radius(b,[0,1,0])>.1)continue;
          shade.beginPath();for(const p of s)shade.lineTo(...p);
          shade.closePath();shade.fillStyle=i?'#6c462859':'#88562620';shade.fill();
        }
      }
      c.save();c.globalAlpha=.58;
      if('filter' in c)c.filter='blur('+Math.max(1,scale*dpr*.045)+'px)';
      c.drawImage(shadow,0,0,width,height);c.restore();
      c.save();c.globalAlpha=.28;c.drawImage(shadow,0,0,width,height);c.restore();
    }
    function face(b,axis,sign,active) {
      const u=axis===0?2:0, v=axis===1?2:1;
      const n=mul(b.a[axis],sign),center=add([...b.p],n,b.r[axis]);
      const w=b.r[u],h=b.r[v];
      const dx=mul(b.a[u],w*sign*(axis===0?-1:1)),dy=mul(b.a[v],h*(axis===1?-1:1));
      const p=project(plus(sub(center,dx),dy)),q=project(plus(plus(center,dx),dy));
      const s=project(sub(sub(center,dx),dy)),r=project(sub(plus(center,dx),dy));
      polygon([p,q,r,s]);
      const ink=b.kind==='wood'?'#935126':b.kind==='clock'?'#8e4630':b.kind==='arch'?'#4a6a66':'#746557';
      texture(surface(b.kind,w*2,h*2,axis),p,q,s);
      const light=dot(n,add(add(mul(right,-.56),eye,.34),down,-.65));
      const dim=clamp(.145-light*.24,0,.34);
      paint(dim>.01?'rgba(77,52,36,'+dim+')':'#fff2cc13',ink,line()*.77);
      if(active)paint('#fff6b438','#fff7c7',line()*2);
    }
    function roof(b) {
      const [w,h,d]=b.r;
      const pt=(x,y,z)=>project(vertex(b,x,y,z));
      const ink='#41595a',lw=line();
      const corners=[[-w,-d],[w,-d],[w,d],[-w,d]];
      const cornersAt=(k,y)=>corners.map(([x,z])=>pt(x*k,y,z*k));
      const low=cornersAt(1,-h),mid=cornersAt(1,-h+.12),top=cornersAt(.4,h);
      const up=dot(eye,b.a[1]);
      if(up<0){
        polygon(low);paint('#80523c',ink,lw);
        polygon(cornersAt(.82,-h));paint('#936342','#be9869',lw*.78);
        const screws=cornersAt(.7,-h);
        for(const [x,y] of screws)oval(x,y,lw*1.7,lw*1.7,'#e1aa66','#694733',.8);
      }
      for(let i=0;i<4;i++){
        const j=(i+1)%4,axis=i%2?0:2,n=mul(b.a[axis],(i===0||i===3)?-1:1);
        if(dot(eye,n)>0){
          polygon([low[i],low[j],mid[j],mid[i]]);
          paint('#c18b54',ink,lw);
          path([mid[i],mid[j]],'#ffe1a5',lw*.8);
        }
      }
      for(let i=0;i<4;i++){
        const j=(i+1)%4,axis=i%2?0:2,n=mul(b.a[axis],(i===0||i===3)?-1:1);
        if(dot(eye,n)+up*(w*.6/(h*2-.12))<=0)continue;
        const dx=(mid[j][0]-mid[i][0])*.3,dy=(mid[j][1]-mid[i][1])*.3;
        polygon([mid[i],top[i],top[j],mid[j]]);
        c.save();c.clip();
        texture(surface('roof',w*2,.7),[top[i][0]-dx,top[i][1]-dy],[top[j][0]+dx,top[j][1]+dy],mid[i]);
        c.restore();
        paint(dot(n,right)>.1?'#193b4047':'#fffaee07',ink,lw);
        path([mid[i],top[i]],'#f3e9c693',lw*.84);
      }
      if(up>0){polygon(top);paint('#7a9d95',ink,lw)}
      const base=pt(0,h,0),mast=pt(0,h+.54,0);
      if(up>.12&&b.p[1]>1.15&&b.a[1][1]>.4){
        const [x,y]=mast,s=scale;
        path([base,mast],'#664a33',lw*2.6);
        const u=mul(b.a[1],.24), v=mul(right,.52);
        const tip=add([...b.p],b.a[1],h+.51);
        const P=(a,t)=>project(add(add([...tip],v,a),u,-t));
        path([P(0,0),[...P(.42,-.3),...P(.62,.27),...P(1,.07)],P(.78,.55),P(1,1),[...P(.5,1.16),...P(.48,.71),...P(0,.91)],P(0,0)],'#9a5334',lw,'#e8794b');
        path([P(.19,.2),P(.19,.76)],'#ffd097',lw);
        oval(x,y,s*.047,s*.047,'#ffcf6a','#81542f',lw*.86);
        oval(base[0],base[1],s*.104,s*.064,'#db9850','#765331',lw);
      }
    }
    function renderBlock(b,active=false) {
      if(b.kind==='roof'){roof(b);return}
      if(b.kind==='vase'){
        const [x,y]=project([b.p[0],0,b.p[2]]);
        jar(c,x,y,scale);return;
      }
      for(let k=0;k<3;k++){
        const s=dot(b.a[k],eye);
        if(Math.abs(s)>.002)face(b,k,Math.sign(s),active);
      }
      const border=hull(vertices(b).map(project));
      polygon(border);
      const col=b.kind==='wood'?'#915527':b.kind==='clock'?'#8d492f':'#645947';
      paint(null,active?'#bd6126':col,line()*(active?2:1.13));
    }
    function ring(b) {
      const [x,y]=project(b.p),s=scale;
      const r=clamp(s*.45,14,50);
      c.save();c.translate(x,y);
      for(let i=0;i<8;i++){
        c.rotate(Math.PI/4);
        path([[r+1,0],[r+9,0]],'#fff9d3',5);
        path([[r+1,0],[r+9,0]],'#dc792e',2.4);
      }
      oval(0,0,r*.68,r*.68,'#fff9dd','#ad6224',1.6);
      path([[-r*.3,0],[r*.32,0]],'#bd6126',3);
      path([[r*.04,-r*.28],[r*.32,0],[r*.04,r*.28]],'#bd6126',3);
      c.restore();
    }
    // The plan hides the walls, retaining each support's real footprint.
    // Project in the same yaw so the player can identify it in both views.
    function blueprint(w,blocks) {
      c.save();
      c.setLineDash([4,3]);
      for(const b of blocks)if(['arch','stone','lime'].includes(b.kind)){
        polygon(hull(vertices(b).map(project)));
        paint('#9cb8af29','#6a8c87be',1.1);
      }
      c.setLineDash([]);
      const solid=blocks.filter(b=>b.kind==='wood');
      for(const b of blocks)if(b.kind==='vase'){
        const [x,y]=project(b.p);
        oval(x,y,.47*scale,.47*scale,'#fff5d8','#557c87',1.2);
        jar(c,x,y+.48*scale,scale*.79);
      }
      for(const b of solid){
        const active=camera.selected.has(b.id);
        renderBlock(b,active||camera.hover===b.id||camera.hint===b.id);
        const [x,y]=project(b.p);
        const r=clamp(scale*.18,3,9);
        if(active)badge(x,y,1,true,true);
        else for(const s of [-1,1]){
          const line=[[x+r*.32*s,y-r*.71],[x+r*s,y],[x+r*.32*s,y+r*.71]];
          path(line,'#a2522d',r*.6);path(line,'#fff4ce',r*.36);
        }
      }
      for(const b of blocks)if(b.mark&&!w.hit.includes(b.id)){
        const [x,y]=project(b.p);
        // Offset a tag which would otherwise cover a post on the floor below.
        let px=x,py=y;
        if(pick(x,y)>=0){
          for(let i=0;i<12;i++){
            const q=x+Math.sin(i*Math.PI/6)*scale*.86,h=y-Math.cos(i*Math.PI/6)*scale*.86;
            if(pick(q,h)<0){px=q;py=h;break}
          }
          path([[x,y],[px,py]],'#8c4e37',1.6);
        }
        const r=clamp(scale*.36,12,21);
        rect(px-r,py-r,2*r,2*r,4,'#e47e50','#a75c37',1.25);
        badge(px,py,b.mark,w.ordered&&b.mark===w.hit.length+1,false,.235);
      }
      if(camera.hint>=0)ring(w.blocks[camera.hint]);
      c.restore();
    }
    function pointer() {
      if(!camera.tug)return;
      const {x,y,dx,dy,reach}=camera.tug;
      const amount=Math.min(reach,Math.hypot(dx,dy));
      c.save();c.translate(x,y);
      c.setLineDash([4,4]);
      oval(0,0,reach,reach,'#ffecad24','#89552da8',1.8);
      c.setLineDash([]);
      oval(0,0,12,12,'#fffbdeac','#ad5b2a',2);
      if(amount>=13){
        c.rotate(Math.atan2(dy,dx));
        const len=Math.min(10,amount*.45);
        const arrow=[[amount-len,-len*.7],[amount,0],[amount-len,len*.7]];
        for(const [color,lw] of [['#fff8df',8],['#af4b21',4]]){
          path([[0,0],[amount,0]],color,lw);path(arrow,color,lw);
        }
      }
      c.restore();
    }
    function draw(w,delta=0) {
      world=w;
      c.clearRect(0,0,width,height);
      fit(w,delta);
      c.save();
      if(shake>0)c.translate(Math.sin(shake*2)*shake,Math.cos(shake*3)*shake*.68);
      ground(w);
      const blocks=order(w.blocks.filter(b=>!b.out),eye,right,down);
      if(!camera.overhead)shadows(blocks);
      for(const b of blocks)if(b.pad){
        const [x,z]=b.pad;
        badge(...project([x,0,z]),b.mark,false,w.hit.includes(b.id),.29);
      }
      if(camera.overhead){blueprint(w,blocks);pointer();c.restore();return}
      for(const b of blocks) {
        const selected=camera.selected.has(b.id);
        renderBlock(b,selected||b.id===camera.hover||b.id===camera.hint);
        if(selected)badge(...project(b.p),1,true,true);
        if(b.mark){
          const [x,y]=project(b.p);
          const hit=w.hit.includes(b.id);
          badge(x+scale*b.r[0]*.81,y+scale*b.r[1]*.21,b.mark,w.ordered&&!hit&&b.mark===w.hit.length+1,hit);
        }
      }
      for(const g of ghosts){
        c.save();c.globalAlpha=camera.cover?1:clamp(2.9-2.9*g.age/g.life,0,1);
        const a=g.age/g.life, p=add([...g.b.p],g.dir,a);
        p[1]+=Math.sin(a*Math.PI)*.2;
        const from=project(g.b.p),to=project(p);
        for(let i=-1;i<=1;i++){
          const y=i*scale*.19;
          path([[from[0],from[1]+y],[to[0],to[1]+y]],'#bc7039ac',line()*1.5);
        }
        const ang=a*g.spin,cs=Math.cos(ang),sn=Math.sin(ang);
        const axes=g.b.a.map(([x,y,z])=>[x*cs-y*sn,x*sn+y*cs,z]);
        renderBlock({...g.b,p,a:axes});
        c.restore();
      }
      for(const e of dust){
        const [x,y]=project(e.p),a=1-e.age/e.life,r=scale*e.r;
        c.save();c.translate(x,y);c.globalAlpha=clamp(a*2,0,1);
        if(e.cloud)oval(0,0,r*(1.6-a),r*(1.35-a),'#f5dfb477');
        else {
          c.rotate(e.spin+e.age*7);
          path([[-r,0],[0,r*.64],[r,r*.33],[r*.64,-r*.77],[-r,0]],e.ink,.75,e.color);
        }
        c.restore();
      }
      for(const e of wave) {
        const [x,y]=project(e.p),r=(.36+e.age*1.48)*scale;
        c.save();c.globalAlpha=Math.min(1,(e.life-e.age)*3);
        c.translate(x,y);
        for(let i=0;i<10;i++){c.rotate(Math.PI/5);path([[r,0],[r+scale*.23,0]],e.color,line()*2.2)}
        c.restore();
      }
      if(camera.hint>=0&&w.blocks[camera.hint]&&!w.blocks[camera.hint].out&&pick(...project(w.blocks[camera.hint].p))===camera.hint)ring(w.blocks[camera.hint]);
      pointer();
      c.restore();
    }
    function pick(x,y) {
      const p=plus(mul(right,(x-ox)/scale),mul(down,(y-oy)/scale));
      let front=-Infinity,id=-1;
      for(const b of world.blocks)if(!b.out&&(!camera.overhead||b.kind==='wood')){
        const near=depth(b,p,eye);
        if(near>front){front=near;id=b.id}
      }
      return id;
    }
    function event(e,reduced) {
      const {kind,p,b,force}=e, breaking=kind==='break',woody=kind==='wood',hit=kind==='hit';
      if(woody){
        const dir=dot(b.p,right)>=0?1:-1;
        const travel=e.tug?mul(unit([e.tug[0],0,e.tug[1]]),reduced?.36:2.24):add(mul(right,(reduced?.36:2.24)*dir),eye,.44);
        ghosts.push({age:0,life:reduced?.15:.42,b,dir:travel,spin:-.58*dir});
      }
      if(!reduced&&kind==='thud'&&force>3.6)shake=Math.min(3.5,force*.51);
      if(breaking||hit||kind==='fault')wave.push({age:0,life:.62,p:[...p],color:hit?'#dfa238':breaking?'#5585a9':'#bd4025'});
      if(reduced)return;
      const count=breaking?26:woody?17:hit?9:Math.min(9,force*1.4);
      for(let i=0;i<count;i++){
        const rand=Math.random, a=rand()*Math.PI*2,m=.7+rand()*2.8;
        const col=breaking?['#66a1c1','#abd7dd']:hit?['#ffde7b','#edb040']:['#dc9955','#fac477'];
        dust.push({p:[...p],age:0,life:.3+rand()*.58,v:[m*Math.cos(a),m+rand()*2,m*Math.sin(a)],
          cloud:!breaking&&!hit&&i%3===0,r:.03+rand()*(breaking?.11:.062),spin:a,
          color:col[i%2],ink:breaking?'#3a6f89':'#a16430'});
      }
    }
    function advance(dt) {
      shake=Math.max(0,shake-dt*23);
      for(const e of dust) {
        add(e.p,e.v,dt);e.v[1]-=13*dt;
        if(e.p[1]<0){e.p[1]=0;e.v[1]*=-.3}
      }
      const alive=e=>(e.age+=dt)<e.life;
      dust=dust.filter(alive);ghosts=ghosts.filter(alive);wave=wave.filter(alive);
      return dust.length+ghosts.length+wave.length>0||shake>0;
    }
    return {camera,draw,resize,reset,clear,event,advance,pick,project,vertices,scale:()=>scale};
  }
  globalThis.WreckView=view;
})();
