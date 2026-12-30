// Perspective paper stadium. No GPU context, image decode or font download required.
(function () {
  'use strict';
  if(!window.CurvePitch)return;
  const E=CurvePitch, {v3,G,H,mix,clamp,wall,wallZ,wallX,lerp3}=E;
  const TAU=2*Math.PI, ink='#584737';
  function brush(g) {
    function paint(fill,line,w) {
      if(fill){g.fillStyle=fill;g.fill();}
      if(line && w>0){g.strokeStyle=line;g.lineWidth=w;g.stroke();}
    }
    function oval(x,y,a,b,fill,line,w=1,angle=0) {
      g.beginPath();g.ellipse(x,y,Math.abs(a),Math.abs(b),angle,0,TAU);paint(fill,line,w);
    }
    function path(pts,fill,line,w=1,closed=false) {
      g.beginPath();
      for(let i=0;i<pts.length;i++){
        const p=pts[i];
        if(!i)g.moveTo(p.x??p[0],p.y??p[1]);
        else if(p.length===4)g.quadraticCurveTo(...p);
        else if(p.length===6)g.bezierCurveTo(...p);
        else g.lineTo(p.x??p[0],p.y??p[1]);
      }
      if(closed)g.closePath();
      paint(fill,line,w);
    }
    const line=(a,b,color,w)=>path([a,b],null,color,w);
    function grad(x,y,xx,yy,...colors){
      const l=g.createLinearGradient(x,y,xx,yy);
      colors.forEach((v,i)=>l.addColorStop(i/(colors.length-1),v));return l;
    }
    function glow(x,y,r,...colors){
      const l=g.createRadialGradient(x,y,0,x,y,r);
      colors.forEach((v,i)=>l.addColorStop(i/(colors.length-1),v));return l;
    }
    function star(x,y,r,fill,line,w) {
      const pts=[];
      for(let i=0;i<10;i++){
        const a=i*TAU/10-Math.PI/2, d=i%2?r*.54:r;
        pts.push([x+d*Math.cos(a),y+d*Math.sin(a)]);
      }
      path(pts,fill,line,w,true);
    }
    return {paint,oval,path,line,grad,glow,star};
  }
  function sheet(w,h,draw) {
    const el=document.createElement('canvas');
    el.width=w; el.height=h;
    const ctx=el.getContext('2d');
    ctx.lineJoin=ctx.lineCap='round';
    draw(ctx);return el;
  }
  function rng(seed){
    return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  }
  function paper() {
    return sheet(192,192,g=>{
      const r=rng(56),d=g.createImageData(192,192);
      for(let i=0;i<d.data.length;i+=4) {
        const tone=r()<.45?255:49;
        d.data[i]=d.data[i+1]=d.data[i+2]=tone;
        d.data[i+3]=r()*22;
      }
      g.putImageData(d,0,0);
      for(let i=0;i<480;i++) {
        const x=r()*192,y=r()*192;
        brush(g).line([x,y],[x+1+r()*4,y-1],'#7742190c',.75);
      }
    });
  }
  // The fox and the bears have separate felt pieces for ears, cheeks and brows.
  function head(style,blink,turn) {
    return sheet(256,256,g=>{
      g.translate(128,136);
      const {path,oval,line,glow}=brush(g);
      const fox=style===0;
      const [light,mid,dark,patch]=[
        ['#ffca68','#e98a36','#b35730','#fff3d0'],
        ['#ffda98','#dc995b','#995533','#fff1c7'],
        ['#fff2d0','#f5dcb4','#c69767','#fff1d9'],
        ['#c38960','#995638','#6c3f31','#f4c88a'],
        ['#ffe2ad','#e6a467','#bb7445','#ffe8b5']
      ][style];
      const fur=glow(-27,-53,155,light,mid,dark);
      for (let s of [-1,1]) {
        g.save();g.scale(s,1);
        if(fox){
          path([[30,-58],[60,-90,87,-119,94,-112],[109,-106,104,-26,92,-7]],dark,ink,5,true);
          path([[43,-46],[64,-78,88,-97,92,-98],[98,-77,95,-43,87,-20]],'#f89d65',ink,2);
          path([[64,-55],[73,-67],[82,-63],[87,-72],[89,-36]],patch);
        }else{
          oval(72,-62,36,38,style===2?'#57433a':mid,ink,5);
          oval(73,-62,21,23,style===2?'#896958':'#965738',ink,2);
          oval(73,-57,16,13,'#f6af87');
        }
        g.restore();
      }
      path([[-102,-8],[-100,-67,-48,-90,0,-90],[64,-90,104,-51,102,6],
        [fox?114:108,34,95,78,22,86],[-75,95,-111,56,-102,-8]],fur,ink,5,true);
      const r=rng(239);
      for(let i=0;i<112;i++){
        const x=r()*171-85,y=r()*129-72;
        if(x*x+y*y<77*77)line([x,y],[x+Math.sign(x)*4,y+3],i%2?'#fffbc72e':'#6d372317',2);
      }
      if(fox){
        path([[-100,13],[-47,-2,-44,41,0,17],[43,40,59,-7,103,16],
          [100,98,-100,112,-100,13]],patch,'#a75c39',2,true);
        path([[-39,-58],[-7,-69,12,-63,31,-68],[0,-51,1,-35,0,-26],[-4,-44,-26,-45,-39,-58]],'#ffe7a9');
      }else{
        path([[-28,-79],[-7,-102,22,-98,38,-77],[16,-84,7,-74],[-4,-81,-28,-79]],mid,ink,3);
        oval(1+turn*8,38,44,32,patch,'#935a3344',2);
      }
      g.translate(12*turn,0);
      for(let s of [-1,1]){
        if(style===2)oval(41*s,1,27,33,'#574339',ink,1,-.45*s);
        oval(67*s,23,16,9,'#e9786099');
        for(let i=-1;i<=1;i++) line([s*67+i*7-2,26],[s*67+i*7+2,21],'#b2523a99',1.6);
        if(blink) path([[s*28,2],[s*39,-5,s*51,3]],null,'#402e25',6);
        else {
          oval(s*39,0,10,14,'#352b24','#422b20',2);
          oval(s*39-2,-5,3.9,4.7,'#fffced');
          oval(s*39+3,6,2,2,'#fffced88');
        }
        path([[s*30,-25],[s*40,-31,s*51,-31]],null,fox?'#69371e':ink,5);
      }
      path([[-15,21],[-14,11,14,11,15,21],[11,38,-9,38,-15,21]],'#422f29',ink,2,true);
      oval(-5,19,5,2,'#fff6dc88');
      if(fox){
        path([[-13,41],[-16,72,18,71,14,40]],'#b45646',ink,4,true);
        oval(0,54,9,6,'#f89c85');
      }
      path([[-24,38],[-17,48,-6,44,0,33],[6,44,17,48,24,38]],null,ink,4);
      path([[-74,-42],[-61,-59,-39,-62]],null,'#fff5c08c',4);
    });
  }

  // Construct the stitched pentagons and hexagons of a truncated icosahedron.
  const panels=(()=>{
    const verts=[],phi=(1+Math.sqrt(5))/2;
    for(let a of [-1,1]) for(let b of [-phi,phi])verts.push([0,a,b],[a,b,0],[b,0,a]);
    const edges=verts.map(v=>verts.map((w,j)=>Math.hypot(...v.map((n,k)=>n-w[k]))<2.01 && v!==w ? j:-1).filter(j=>j>=0));
    function corner(i,j){
      const raw=verts[i].map((v,k)=>v*2+verts[j][k]), l=Math.hypot(...raw);
      return raw.map(n=>n/l);
    }
    const out=[];
    edges.forEach((adj,i)=>{
      let seq=[adj[0]];
      while(seq.length<5)seq.push(adj.find(n=>!seq.includes(n) && edges[n].includes(seq.at(-1))));
      out.push(seq.map(j=>corner(i,j)));
      for(let j of adj)for(let k of edges[j])if(i<j && j<k && adj.includes(k))
        out.push([corner(i,j),corner(j,i),corner(j,k),corner(k,j),corner(k,i),corner(i,k)]);
    });
    return out;
  })();
  function football(ctx,x,y,r,roll,spin) {
    const {oval,path,glow}=brush(ctx);
    ctx.save();ctx.translate(x,y);ctx.scale(r,r);
    oval(0,0,1,1,'#fffae7',ink,Math.max(.039,.82/r));
    ctx.clip();
    const ca=Math.cos(roll),sa=Math.sin(roll),cb=Math.cos(spin),sb=Math.sin(spin);
    const faces=panels.map(poly=>poly.map(([a,b,c])=>{
      const vx=cb*a-sb*c, vz=sb*a+cb*c;
      return [vx,b*ca-sa*vz,b*sa+ca*vz];
    })).map(p=>({p,z:p.reduce((n,v)=>n+v[2],0)/p.length})).sort((a,b)=>a.z-b.z);
    for(const {p,z} of faces)if(z>-.24){
      path(p.map(([u,v])=>[u,v]),p.length===5?'#364854':'#fffbe7','#625444',.029,true);
      if(r>17 && z>.4) {
        const cx=p.reduce((v,pt)=>v+pt[0],0)/p.length,cy=p.reduce((v,pt)=>v+pt[1],0)/p.length;
        ctx.setLineDash([.05,.055]);
        path(p.map(([u,v])=>[mix(u,cx,.13),mix(v,cy,.13)]),null,p.length===5?'#ffefc852':'#7c614254',.014,true);
        ctx.setLineDash([]);
      }
    }
    oval(0,0,1,1,glow(-.4,-.59,1.65,'#fffce766','#fffbe500','#58463766'));
    oval(-.38,-.61,.26,.08,'#fffdea6b',null,1,-.44);
    ctx.restore();
  }

  window.CurveScene=function(canvas) {
    let g=canvas.getContext('2d'),W,Ht,dpr,S,P,c,view,bg,key,ball,half,unit;
    const grain=paper(), heads=Array.from({length:5},(_,s)=>[head(s,false,0),head(s,true,0)]);
    const get=v=>P(v.x,v.y,v.z);
    const backing=canvas.parentElement;
    backing.style.setProperty('--fibres','url("'+grain.toDataURL()+'")');
    function fit(course,angle) {
      c=course;view=angle;
      const w=canvas.clientWidth,h=canvas.clientHeight;
      dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(2450000/(w*h||1)));
      const k=[w,h,dpr,c.x,c.d,c.wind,c.gates.length,view].join('/');
      if(k===key)return;
      key=k; W=w;Ht=h;
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
      g.setTransform(dpr,0,0,dpr,0,0);g.lineJoin=g.lineCap='round';
      const D=c.d;
      if(view===1) {
        // The side camera looks across the field, following the height of the shot.
        S=Math.min(W/(D*.62+6.5),Ht/8.4);
        P=(x,y,z)=>{
          const q=1/(1+x*.021);
          return {x:W*.5+q*S*(.62*(z-D*.45)+.177*x),y:Ht*(Ht>W*.86?.342:.55)+q*S*(.32*x-y),s:q*S};
        };
      }else if(view===2){
        const wide=W>Ht;
        S=wide?Math.min(Ht/12.4,W/(D+6)):Math.min(Ht/(D+6),W/12.5);
        P=(x,y,z)=>{
          const q=1/(1-y*.018);
          return {x:W*.5+q*S*(wide?(z-D*.46):x),
            y:Ht*.51+q*S*((wide?-x:z-D*.46)*.97-y*.258),s:q*S};
        };
      }else{
        S=Math.min(W/10.45,Ht/8.8);
        const lineY=Ht*.066+S*(c.gates.length?2.7:2.34);
        const range=Ht*.824-lineY;
        P=(x,y,z)=>{
          const q=1/(1-.368*z/D-.015*y);
          return {x:W*.5+q*S*(x-.858*c.x*z/D),
            y:lineY+q*(.632*range*z/D-.92*S*y),s:q*S};
        };
      }
      ball=P(c.x,.18,c.d);
      unit=(ball.y-P(0,1.3,0).y)/.79;
      half=S*G;
      bg=sheet(canvas.width,canvas.height,b=>{
        b.scale(dpr,dpr);
        pitch(b);
      });
    }
    function pitch(b) {
      const {path,oval,line,grad}=brush(b),r=rng(3423),d=c.d;
      const L=view===0?6.15:Math.max(6.25,Math.abs(c.x)+2.3), front=d+1.72;
      const cast=(x,z,y=0)=>P(x,y,z);
      const quad=(a,z,m,n,y=0)=>[cast(a,z,y),cast(m,z,y),cast(m,n,y),cast(a,n,y)];
      const outline=y=>quad(-L,-2.76,L,front,y);
      b.save();
      b.shadowColor='#57381f59';b.shadowOffsetY=S*.128*dpr;b.shadowBlur=S*.4*dpr;
      path(outline(-.35),'#aa7643',ink,1,true);
      b.restore();
      for(let j of [0,1,2,3]){
        const i=(j+1)%4;
        const A=outline(0),B=outline(-.36);
        path([A[j],A[i],B[i],B[j]],j===1?'#b0794d':'#deaa6c','#825d3a',1.2,true);
        path([outline(-.1)[j],outline(-.1)[i]],null,'#fae8be',S*.059);
        b.setLineDash([.1*S,.12*S]);
        path([outline(-.25)[j],outline(-.25)[i]],null,'#97633b',.026*S);
        b.setLineDash([]);
      }
      b.save();
      path(outline(0),grad(0,0,W,Ht,'#c3d88b','#94bf7a','#86b680'),'#50754e',1.3,true);
      b.clip();
      const n=10,dz=(front+2.76)/n;
      for(let i=0;i<n;i+=2)path(quad(-L,-2.76+i*dz,L,-2.76+(i+1)*dz),'#f9ee993b');
      for(let i=0;i<1350;i++){
        const x=r()*L*2-L,z=r()*(front+2.76)-2.76,p=cast(x,z),t=p.s;
        const u=(r()-.45)*t*.15;
        line([p.x-u,p.y],[p.x+u,p.y-r()*t*.04],r()<.6?'#305b2a15':'#fffec82e',r()*1.55+.26);
        if(i%6===1) {
          for(let n=-1;n<=1;n++)line([p.x+.028*n*t,p.y],[p.x+.052*n*t,p.y-t*(.036+r()*.049)],'#396e343d',.96);
        }
      }
      // Ground contact at the net and turf edge.
      const wash=b.createRadialGradient(W*.48,Ht*.5,Ht*.2,W*.48,Ht*.5,Math.max(W*.62,Ht*.8));
      wash.addColorStop(0,'#fffdb70a');wash.addColorStop(1,'#426e3c3e');
      b.fillStyle=wash;b.fillRect(0,0,W,Ht);
      path([cast(-G,0),cast(-G-.44,-1.67),cast(G-.42,-1.67),cast(G,0)],'#23502a35');
      line(cast(-G-.44,-1.67),cast(G-.42,-1.67),'#4b64284d',S*.078);
      // Chalk lines and a dashed running stitch around the cut turf.
      function chalk(points,w=.067) {
        path(points,null,'#fefbe0d6',Math.max(1,w*S));
        path(points.map(p=>[p.x-.9,p.y-.85]),null,'#ffffe865',.92);
      }
      chalk([cast(-L,0),cast(L,0)],.096);
      chalk([cast(-4.51,0),cast(-4.51,4.65),cast(4.51,4.65),cast(4.51,0)]);
      chalk([cast(-L,10.3),cast(L,10.3)]);
      chalk(Array.from({length:49},(_,i)=>cast(3.41*Math.cos(Math.PI*i/48),10.3+3.41*Math.sin(Math.PI*i/48))));
      const spot=cast(0,7.56);oval(spot.x,spot.y,.109*S,.058*S,'#fffde9dc');
      for(const s of [-1,1])chalk([cast(s*(L-.55),-2.5),cast(s*(L-.55),front-.3)],.055);
      b.setLineDash([S*.14,S*.099]);
      path(quad(-L+.127,-2.51,L-.127,front-.216),null,'#ebf0b6c2',S*.031,true);
      b.restore();
      for(const s of [-1,1]) {
        const x=s*G;
        path([cast(x,0),cast(x+.52,-1.37),cast(x+.4,-2.05),cast(x,-1.53)],'#264d293e');
      }
    }
    const B=brush(g),{line,path,oval,star,grad,glow}=B;
    // Inverse of the front camera at z=0, including its vertical foreshortening.
    function targetAt(x,y){
      const u=(P(0,0,0).y-y)/S;
      const height=u/(.92+.015*u);
      return {x:(x-W*.5)*(1-.015*height)/S,y:height};
    }
    function demonstrate(time,power,reduced){
      const from={x:ball.x,y:ball.y-.249*ball.s};
      const to=P(c.tx-E.drift(c,power),c.ty,0);
      const bend=c.rule==='curl'?half*.365:0;
      const pt=f=>({x:mix(from.x,to.x,f)+4*bend*f*(1-f),y:mix(from.y,to.y,f)});
      const r=clamp(S*.36,10,18);
      const trace=Array.from({length:33},(_,i)=>pt(i/32));
      g.save();
      g.setLineDash([r*.32,r*.73]);
      path(trace,null,'#426244b0',r*.35);
      path(trace,null,'#fffde4',r*.19);
      g.setLineDash([]);
      const p=pt(.87),q=pt(.84);
      g.save();g.translate(p.x,p.y);g.rotate(Math.atan2(p.x-q.x,q.y-p.y));
      path([[-r*.62,r*.63],[0,-r*.3],[r*.62,r*.63]],null,'#46624a',r*.42);
      path([[-r*.62,r*.63],[0,-r*.3],[r*.62,r*.63]],null,'#fffbe2',r*.24);
      g.restore();
      if(!reduced){
        const t=clamp((time%3.2-.32)/1.9,0,1),pos=pt(t*t*(3-2*t));
        g.globalAlpha=Math.min(1,t*9,(1-t)*9);
        g.translate(pos.x,pos.y);g.scale(r/15,r/15);
        oval(0,0,10,10,'#ffe59790','#fffde9',2);
        // Pencil outline of a fingertip following the actual input stroke.
        g.rotate(-.32);
        path([[-4,14],[-4,1],[-4,-5,4,-5,4,1],[4,10],[8,7,11,10,11,13],
          [14,11,18,12,18,16],[25,13,25,24,21,31],[18,37],[2,37],
          [-10,27],[-17,19,-13,14,-8,18],[-4,21]],'#fff6db',ink,1.9,true);
        line([11,13],[11,17],'#a4815e',1.5);
        line([18,16],[18,19],'#a4815e',1.5);
        path([[1,35],[20,35],[20,41],[2,41]],'#6da590',ink,1.8,true);
      }
      g.restore();
    }
    function reticle(preview){
      const stop=preview.block;
      const point=stop?.p||preview.crossed;
      if(!point)return;
      const p=get(point),r=clamp(p.s*.28,9,17);
      const color=preview.warning?'#a54128':'#14604d';
      oval(p.x,p.y,r,r,'#fffce86e','#fffbe2',4.7);
      oval(p.x,p.y,r,r,null,color,2.4);
      if(stop){
        for(const sign of [-1,1])line([p.x-r*.42,p.y+sign*r*.42],[p.x+r*.42,p.y-sign*r*.42],color,2.7);
      }else{
        for(const sign of [-1,1]){
          line([p.x+sign*r*.66,p.y],[p.x+sign*r*1.38,p.y],color,2);
          line([p.x,p.y+sign*r*.66],[p.x,p.y+sign*r*1.38],color,2);
        }
        oval(p.x,p.y,r*.19,r*.19,color);
      }
    }
    function rod(a,b,r,color,edge=ink,shine=true) {
      const w=(a.s+b.s)*r;
      line(a,b,edge,w+clamp(w*.15,.83,2.35));
      line(a,b,color,w);
      if(shine)line([a.x-w*.18,a.y-w*.14],[b.x-w*.18,b.y-w*.14],'#fff8dc81',w*.32);
    }
    function shadow(v,r) {
      const a=P(v.x,0,v.z);
      g.save();
      g.translate(a.x,a.y);
      g.scale(r*a.s,r*a.s*(view===2?.72:.33));
      g.globalAlpha=clamp(1-v.y*.16,.22,.97);
      oval(.13,-.13,1.4,1.25,glow(.12,-.12,1.34,'#25492277','#3e532945','#3d532600'));
      g.restore();
    }
    function goalBack(net,clock){
      const back=(x,y)=>{
        const dist=net?Math.hypot(x-net.p.x,y-net.p.y):18;
        const wave=net ? .64*Math.sin(clamp((clock-net.t)*12-dist*1.3,0,Math.PI))*Math.exp(-dist):0;
        return P(x,y,-1.96+y*.34-wave);
      };
      for(let side of [-1,1]){
        const x=G*side;
        rod(P(x,0,0),back(x,0),.046,'#ddd2b4','#987756');
        rod(back(x,0),back(x,H),.046,'#dfd5b9','#92765c');
        rod(P(x,H,0),back(x,H),.045,'#ddd2b4','#92765c');
      }
      const l=back(-G,0),r=back(G,0);
      rod(l,r,.049,'#ede4c9','#a5906f');
      path([l,back(-G,H),back(G,H),r],'#fff7d834');
      function mesh(pts) {
        path(pts,null,'#7b70514a',clamp(.05*S,.74,2.35));
        path(pts,null,'#fffcdfc9',clamp(.027*S,.46,1.43));
      }
      for(let i=0;i<=24;i++){
        const x=-G+G*2*i/24;
        const pts=Array.from({length:9},(_,j)=>back(x,H*j/8));
        mesh([...pts,P(x,H,0)]);
      }
      for(let j=0;j<=8;j++){
        const y=H*j/8;
        const pts=Array.from({length:25},(_,i)=>back(-G+G*2*i/24,y));
        mesh([P(-G,y,0),...pts,P(G,y,0)]);
      }
      for(let i=1;i<=4;i++){
        const z=-1.96*i/5,m=-1.13*i/5;
        mesh([P(-G,0,z),P(-G,H,m),P(G,H,m),P(G,0,z)]);
      }
    }
    function goalPosts(){
      const calc=side=>P(G*side,H,0);
      for(let side of [-1,1]){
        const x=G*side;
        rod(calc(side),P(x,0,0),.098,'#f9f0d3','#645945');
        for(const h of [.21,.38,H-.3])rod(P(x,h,0),P(x,h+.065,0),.099,'#ce5d45','#ae533c');
        const p=P(x,0,0);
        oval(p.x,p.y,p.s*.148,p.s*.061,'#e6d7ac','#745f4b',.92);
      }
      rod(calc(-1),calc(1),.094,'#fff6dd','#6d5a42');
      for(let s of [-1,1])for(let j=0;j<2;j++)rod(P(s*(G-.18-j*.19),H,0),P(s*(G-.24-j*.19),H,0),.095,'#cd5a3d','#a94e36');
    }
    function flag(s,time){
      const x=s*4.47, z=-.63;
      const foot=P(x,0,z), tip=P(x,1.93,z);
      shadow(v3(x,0,z),.2);
      rod(foot,tip,.039,'#d5a064','#745232');
      const r=tip.s;
      const dir=c.wind?Math.sign(c.wind):s;
      const drift=Math.sin(time*4+s)*.058;
      const end=dir*(c.wind?.78:.54)*r;
      path([[tip.x,tip.y+.05*r],[tip.x+end*.54,tip.y+drift*r,tip.x+end,tip.y+(.24+drift)*r],
        [tip.x+end*.46,tip.y+.32*r,tip.x,tip.y+.54*r]],'#e36a48','#8d4e35',1,true);
      line([tip.x+.08*r*dir,tip.y+.12*r],[tip.x+end*.48,tip.y+.18*r+drift*r],'#ffc595',.038*r);
      oval(tip.x,tip.y,.079*r,.079*r,'#ffdd84',ink,.92);
    }
    function target(time) {
      if(view!==0)return;
      const p=P(c.tx,c.ty,0),r=p.s;
      oval(p.x,p.y,.86*r,.81*r,'#fff5a841','#fffbd4',.09*r);
      g.setLineDash([r*.14,r*.1]);oval(p.x,p.y,.86*r,.81*r,null,'#b26a28',.039*r);g.setLineDash([]);
      oval(p.x,p.y,r*.44,r*.43,'#ffef9880','#fffbd3',1.4);
      star(p.x,p.y,r*(.348+.023*Math.sin(time*3)),'#ffca48','#9a5724',.049*r);
      line([p.x-.13*r,p.y-.06*r],[p.x,p.y-.13*r],'#fff9c3',r*.055);
    }
    function hoop(arr,passed) {
      const [x,y,z,r]=arr;
      const base=P(x,0,z),a=P(x,y,z);
      line(base,P(x,Math.max(0,y-r),z),'#845b35a3',.046*S);
      const pts=Array.from({length:41},(_,j)=>P(x+r*Math.cos(j*TAU/40),y+r*Math.sin(j*TAU/40),z));
      path(pts,null,'#8e6435',a.s*.139);
      path(pts,null,passed?'#88e3ae':'#ffc448',a.s*.092);
      g.setLineDash([.19*a.s,.24*a.s]);path(pts,null,'#fff9c4',a.s*.054);g.setLineDash([]);
    }
    function person(k,id,blink,fall=0) {
      const keeper=!id;
      const face=get(k.head),neck=get(k.neck),hip=get(k.hip),scale=face.s;
      const tilt=k.dive*.94+fall;
      const shirt=keeper?'#248982':['','#507fba','#557da9','#47749d','#6397c1'][id];
      const shorts=keeper?'#265e61':'#344e74';
      for(let i=0;i<2;i++){
        const foot=get(k.feet[i]), knee=pt(foot,hip,.44);
        rod(hip,foot,.114,'#fff3ce');
        rod(knee,pt(knee,foot,.32),.116,shirt,shorts);
        rod(hip,pt(hip,knee,.55),.161,shorts);
        const offset=Math.sign(i-.5)*.04*scale;
        oval(foot.x+offset,foot.y,scale*.163,scale*.106,grad(foot.x,foot.y-.08*scale,foot.x,foot.y+.1*scale,'#765746','#3c3730'),ink,1.26,tilt);
        line([foot.x-.078*scale,foot.y+.046*scale],[foot.x+.09*scale,foot.y+.046*scale],'#fae5b4',.031*scale);
      }
      function pt(a,b,t){return {x:mix(a.x,b.x,t),y:mix(a.y,b.y,t),s:mix(a.s,b.s,t)};}
      const centre=pt(neck,hip,.56);
      rod(hip,pt(hip,neck,.24),.286,shorts);
      rod(pt(hip,neck,.292),neck,.266,shirt);
      g.save();
      g.translate(centre.x,centre.y);g.rotate(tilt);g.scale(scale,scale);
      path([[-.227,.035],[-.072,.137,.227,.035]],null,'#fff6ce',.045);
      path([[-.227,.125],[-.062,.224,.227,.125]],null,'#d9f4ea92',.026);
      path([[-.198,-.176],[0,.056,.198,-.176]],null,'#fbedbb',.052);
      star(0,-.02,.094,'#ffdf7d','#795525',.014);
      g.restore();
      for(let i=0;i<2;i++){
        const hand=get(k.hands[i]);
        const join=pt(neck,hip,.21);
        join.x+=(i?1:-1)*.156*scale*Math.cos(tilt);
        join.y+=(i?1:-1)*.156*scale*Math.sin(tilt);
        const elbow=pt(join,hand,.58);
        if(!keeper)elbow.x+=(i?1:-1)*.068*scale;
        elbow.y+=scale*(keeper?.072:.025);
        rod(join,elbow,.153,shirt);
        rod(elbow,hand,.107,keeper?'#297470':'#fff0c2');
        const p=pt(elbow,hand,.41);
        rod(elbow,p,.117,keeper?'#ffd673':'#f9fcde');
        const size=scale*(keeper?.177:.117);
        oval(hand.x,hand.y,size,size*(keeper?1.07:.89),keeper?'#fff2cf':id===2?'#62473d':'#d79056',ink,1.19);
        if(keeper){
          for(let j=-1;j<=1;j++)
            line([hand.x+size*j*.38,hand.y-size*.65],[hand.x+size*j*.38,hand.y-size*.15],'#c79059',size*.128);
          oval(hand.x+Math.sign(i-.5)*size*.62,hand.y+size*.49,size*.49,size*.36,'#fee9bb',ink,.7);
        }
      }
      g.save();g.translate(face.x,face.y);
      g.rotate(tilt);const size=scale*(keeper?1.15:1.076);
      g.drawImage(heads[id][blink?1:0],-size*.5,-size*.526,size,size);
      g.restore();
    }
    function bear(p,i,t,blink,recoil) {
      const h=p.y,lean=.038*Math.sin(t*2+i)+recoil;
      const q=(x,y)=>v3(p.x+x+lean*y*.4,y+h,p.z);
      person({head:q(0,1.47),neck:q(0,1.1),hip:q(0,.63),dive:0,
        hands:[q(-.233,.716),q(.233,.716)],feet:[q(-.154,.131),q(.154,.131)]},i+1,blink,lean);
    }
    function trail(run,t,col,width,dashed=false,limit=1) {
      const list=[],base=[];
      const frames=run.frames;
      const length=Math.min(frames.length-1,Math.ceil(t/E.DT),Math.ceil((run.events.find(e=>e.type==='goal')?.t??run.duration)*limit/E.DT));
      for(let i=0;i<=length;i+=3) {
        const v=frames[i].p;
        list.push(get(v));base.push(P(v.x,0,v.z));
      }
      if(list.length<2)return;
      const w=clamp(width*S,1.85,6);
      if(dashed){
        g.setLineDash([w*1.22,w*2.4]);
        path(base,null,'#4e653766',w*.67);
        path(list,null,'#435736a6',w*1.63);
      }
      path(list,null,col,w);
      g.setLineDash([]);
    }
    function confetti(p,t){
      const r=rng(984);
      for(let i=0;i<34;i++){
        const n=t*1.75;
        const x=p.x+(r()-.5)*S*(1+9*n),y=p.y-S*n*(1.2+r()*6-6*n);
        g.globalAlpha=clamp(1.4-n,0,1);
        if(i%4===0)star(x,y,.107*S,'#ffe280','#c87833',.72);
        else oval(x,y,S*.077,S*.038,['#ffee97','#e9875e','#fff8d3','#55a5a0'][i%4],null,0,n*i);
      }
      g.globalAlpha=1;
    }
    function profile(run,previous,v,t) {
      const floor=Ht*.887,span=Ht*.226,left=36,right=W-18;
      const peak=Math.max(H+.72,...run.frames.map(f=>f.p.y+.14));
      const x=z=>mix(left,right,clamp(z/c.d,0,1));
      const y=h=>floor-span*h/peak;
      g.save();
      g.lineWidth=1;
      g.textAlign='right';g.fillStyle='#556046';g.font='12px "Segoe UI",sans-serif';
      for(let mark of [0,H]){
        line([left,y(mark)],[right,y(mark)],'#9b9d82',1.06);
        g.fillText(String(mark),left-5,y(mark)+4);
        g.setLineDash([3,4]);
      }
      g.setLineDash([]);
      line([left,floor],[left,floor-span],'#79905d',1.13);
      g.fillText('m',left-7,y(peak));
      g.fillText(c.d+' m',right,floor+21);
      if(c.n){
        const w=wall(c,t)[0],px=x(w.z);
        line([px,y(w.y)],[px,y(w.y+1.92)],'#718db5',7);
        oval(px,y(w.y+1.82),4,4,'#c69457',ink,.72);
      }
      for(const [,cy,z,r] of c.gates){
        line([x(z),y(cy-r)],[x(z),y(cy+r)],'#df9a37',3.5);
      }
      line([left,y(H)],[left,floor],'#87745b',5);
      line([left,y(H)],[left,floor],'#fffce9',2.6);
      function plot(result,color,width){
        const points=[];
        for(const f of result.frames){
          points.push([x(f.p.z),y(f.p.y)]);
          if(f.p.z<0)break;
        }
        path(points,null,color,width);
      }
      if(previous){g.setLineDash([4,5]);plot(previous,'#b96654',1.65);g.setLineDash([]);}
      plot(run,'#396a53',2.58);
      const px=x(v.z),py=y(v.y);
      g.setLineDash([2,3]);line([px,floor],[px,py],'#87795f',1.2);g.setLineDash([]);
      football(g,px,py,7,-.51-t*13,.275);
      g.restore();
    }
    function offscreen(a) {
      if(a.x>5 && a.x<W-5 && a.y>5 && a.y<Ht-5)return;
      const x=clamp(a.x,18,W-18),y=clamp(a.y,18,Ht-18);
      g.save();g.translate(x,y);
      g.rotate(Math.atan2(a.y-y,a.x-x));
      path([[2,-10],[15,0],[2,10]],'#f8c55a','#82532f',1.25,true);
      oval(0,0,10,10,'#fff7d5','#82532f',1.2);
      football(g,0,0,7.4,-.5,.3);
      g.restore();
    }
    function draw(m) {
      fit(m.c,m.view);
      if(W<=0 || Ht<=0)return;
      g.clearRect(0,0,W,Ht);
      g.save();
      if(m.follow && m.run){
        const point=m.run.frames[clamp(Math.round(m.t/E.DT),0,m.run.frames.length-1)].p;
        const focus=get(point),u=clamp(1-point.z/c.d,0,1);
        const zoom=1+(m.reduced?.52:1.17)*u*u*(3-2*u);
        const dx=clamp(W*.5-focus.x*zoom,W-W*zoom,0),dy=clamp(Ht*.48-focus.y*zoom,Ht-Ht*zoom,0);
        g.translate(dx,dy);g.scale(zoom,zoom);
      }
      g.drawImage(bg,0,0,W,Ht);
      const run=m.run,t=m.t||0,clock=m.clock;
      const frame=run?.frames[clamp(Math.round(t/E.DT),0,run.frames.length-1)];
      const k=frame?.k||E.keeper(c,0,c.kx);
      const ballPos=frame?.p||v3(c.x,.18,c.d), a=get(ballPos);
      const persons=wall(c,t);
      const when=name=>run?.events.find(e=>e.type===name && e.t<=t);
      const scored=when('goal'),blocked=when('wall');
      flag(-1,clock);flag(1,clock);
      goalBack(when('net'),t);
      if(!scored && !m.place)target(clock);
      if(c.skill)shadow(k.hip,.77);
      persons.forEach(p=>shadow(p,.59));
      shadow(ballPos,run?.frames?.length ? .375:.56);
      if(m.ghost){
        g.globalAlpha=m.preview?.35:.73;
        trail(m.ghost,9,'#d6755d',.06,true);
        g.globalAlpha=1;
      }
      if(m.preview) {
        trail(m.preview,m.preview.block?.t??9,m.guide && m.preview.warning?'#ffb185':'#fffacc',.092,true,m.guide?1:.58);
      }
      if(run){
        if(view===1){
          const y0=P(ballPos.x,0,ballPos.z);
          g.setLineDash([3,3]);line(a,y0,'#4a5344',1.1);g.setLineDash([]);
          trail(run,9,'#497e64bb',.05,true);
          const height=Math.max(0,ballPos.y).toFixed(2)+' m';
          const x=clamp(a.x,39,W-39),y=Math.max(18,Math.min(a.y-.45*S-12,P(0,3.45,0).y-5));
          g.font='600 13px "Segoe UI",sans-serif';g.textAlign='center';
          g.lineWidth=4;g.strokeStyle='#fffdee';g.strokeText(height,x,y);
          g.fillStyle='#46634b';g.fillText(height,x,y);
        }
        trail(run,t,'#fff9bb',.061);
      }
      const actors=[];
      const item=(p,draw)=>actors.push({depth:view===1?p.x:view===2?p.y:p.z,draw});
      item(v3(0,2.25,0),goalPosts);
      c.gates.forEach((arr,i)=>item(v3(...arr),()=>{
        const ev=(run||m.preview)?.events.filter(e=>e.type==='ring'||e.type==='skip')[i];
        hoop(arr,ev?.type==='ring' && (t>ev.t || (m.guide && m.preview)));
      }));
      if(c.skill)item(k.head,()=>person(k,0,!!when('save')||clock%4.53<.109));
      if(!run && c.patrol && c.n){
        const a=P(wallX(c),0,wallZ(c)+.86),r=a.s;
        const left=a.x-E.reach*r,right=a.x+E.reach*r;
        g.save();g.setLineDash([.2*r,.16*r]);
        line([left,a.y],[right,a.y],'#fff4bf',r*.064);
        g.restore();
        for(const d of [-1,1]){
          const x=d<0?left:right;
          path([[x-d*r*.18,a.y-.13*r],[x,a.y],[x-d*r*.18,a.y+.13*r]],null,'#fffbda',r*.075);
        }
        oval(a.x+(E.sweepX(c,0)-wallX(c))*r,a.y,r*.11,r*.11,'#fff4b5','#764827',1.2);
      }
      if(!run && c.jump && c.n){
        const h=P(wallX(c),0,wallZ(c)),r=h.s;
        const dy=.12*Math.sin(clock*5);
        for(const p of persons){
          const base=get(p),y=base.y+r*(.32+dy*.5);
          line([base.x,y+r*.19],[base.x,y-r*.1],'#fff9cf',Math.max(r*.06,1.8));
          path([[base.x-r*.125,y],[base.x,y-r*.146],[base.x+r*.125,y]],null,'#fff9cf',Math.max(r*.06,1.8));
        }
      }
      if(m.place){
        const z=wallZ(c),p=P(wallX(c),0,z),r=p.s;
        const w=c.n*.53;
        oval(p.x,p.y,r*w,r*.282,'#fffab247','#fff5ae',2.5);
        for(let sign of [-1,1]){
          let x=p.x+sign*(w+.37)*r;
          path([[x-sign*r*.15,p.y-.42*r],[x+sign*r*.06,p.y-.23*r],[x-sign*r*.15,p.y-.05*r]],null,'#fff5bc',r*.09);
        }
      }
      persons.forEach((p,i)=>item(p,()=>{
        let recoil=0;
        if(blocked && Math.abs(blocked.p.x-p.x)<.65)
          recoil=Math.sin(Math.min(.36,t-blocked.t)*Math.PI/.36)*.26;
        bear(p,i,clock,!!recoil||(clock+.476*i+1.6)%5.75<.094,recoil);
      }));
      if(!run && !m.place) {
        const pulse=(Math.sin(4*clock)+1)/2;
        const p=P(c.x,0,c.d);
        oval(p.x,p.y,.66*a.s,.167*a.s,null,'#fefcdeaa',a.s*.029);
        if(m.demo)demonstrate(clock,m.power,m.reduced);
        else if(!m.preview) {
          const r=a.s*.42+1;
          const y=a.y-r*(1.48+.15*pulse);
          path([[a.x,y],[a.x,y-.95*r]],null,'#fffde7',r*.167);
          path([[a.x-r*.381,y-.64*r],[a.x,y-1.09*r],[a.x+r*.38,y-.64*r]],null,'#fffde7',r*.161);
        }
      }
      item(ballPos,()=>{
        const radius=a.s*(run?mix(.44,.195,clamp(t*5,0,1)):.44);
        const lift=run?Math.max(.02,.249-t*1.2):.249;
        football(g,a.x,a.y-lift*a.s,Math.max(radius,view?3.1:4.1),-.51-t*13,.275+(run?.shot.spin||0)*t*12);
      });
      actors.sort((a,b)=>a.depth-b.depth).forEach(o=>o.draw());
      if(scored && !view){
        const p=get(scored.p),sz=S*.268;
        const color=run.win?'#ffcd54':'#fffde4';
        oval(p.x,p.y,sz*1.14,sz*1.14,color,'#86502c',1);
        star(p.x,p.y,sz*.789,'#fffce4','#905327',.86);
        if(run.win && !m.reduced)confetti(p,t-scored.t);
      }
      if(m.drag){
        const {pts,x,y}=m.drag;
        if(pts.length>1){
          const points=pts.map(p=>[x+p.x,y-p.y]);
          path(points,null,'#36625683',2.8);
          path(points,null,'#ffc96cce',1.45);
          const p=points.at(-1);
          oval(...p,5,5,'#ffde92','#3c6852',1.5);
        }
      }
      if(m.guide && m.preview)reticle(m.preview);
      if(run && view===1 && Ht>W*.86)profile(run,m.ghost,ballPos,t);
      if(!view && !m.follow){
        if(run && !scored)offscreen(a);
        else if(m.guide && m.preview?.crossed && !m.preview.block)offscreen(get(m.preview.crossed));
      }
      g.restore();
    }
    return {draw,targetAt,get unit(){return unit;},get half(){return half;},get wallScale(){return P(wallX(c),0,wallZ(c)).s;}};
  };
})();
