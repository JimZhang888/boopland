/* Orthographic camera, in board units. World y increases towards the player. */
const PrintScene = (() => {
  'use strict';
  const {path,oval,rect}=PrintArt;
  const PI=Math.PI, angle=24*PI/180, elevation=48*PI/180;
  const ca=Math.cos(angle), sa=Math.sin(angle), ce=Math.cos(elevation), se=Math.sin(elevation);
  const add=(a,b,k=1)=>a.map((n,i)=>n+k*b[i]);
  const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
  const project=([x,y,z=0])=>[ca*x-sa*y, se*(sa*x+ca*y)-ce*z];
  const eye=[sa*ce,ca*ce,se], normals=[[0,-1,0],[1,0,0],[0,1,0],[-1,0,0],[0,0,1],[0,0,-1]];
  const U=[3,0,1,2,1,1], V=[5,5,5,5,2,0];
  const px=project(normals[1]),py=project(normals[2]);
  const arrows=Press.dirs.map(v=>Math.atan2(...project(v).reverse()));
  const placed=(t,z=0)=>project([t.x,t.y,z]);
  function pigment(g,c,u,v,img,scale=1,turn=0){
    g.save();g.transform(...u,...v,...c);g.rotate(turn);
    g.drawImage(img,-scale/2,-scale/2,scale,scale);
    g.restore();
  }
  function hull(points) {
    points.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    function half(p){
      const out=[];
      for(const c of p){
        while(out.length>=2) {
          const [a,b]=out.slice(-2);
          if((b[0]-a[0])*(c[1]-a[1])>(b[1]-a[1])*(c[0]-a[0]))break;
          out.pop();
        }
        out.push(c);
      }
      return out.slice(0,-1);
    }
    return half(points).concat(half(points.reverse()));
  }
  function poly(g,vs,c,s,w){
    const p=new Path2D();p.moveTo(...vs[0]);
    for(const v of vs.slice(1))p.lineTo(...v);
    p.closePath();path(g,p,c,s,w);
  }
  function basis(r) {
    const f=Press.faces[r];
    return normals.map((_,face)=>normals[f.indexOf(face)]);
  }
  function printAngle(r){
    const id=Press.faces[r][5], [x,y]=basis(r)[U[id]];
    return Math.atan2(y,x);
  }
  function rotate(v,dir,theta,spin){
    const [dx,dy]=Press.dirs[dir], [x,y,z]=v, h=x*dx+y*dy;
    const a=h*(Math.cos(theta)-1)+z*Math.sin(theta);
    const u=x+dx*a,w=y+dy*a;
    return [u*Math.cos(spin)-w*Math.sin(spin),u*Math.sin(spin)+w*Math.cos(spin),z*Math.cos(theta)-h*Math.sin(theta)];
  }
  function shadow(g,x,y,rx,ry,k){
    g.save();g.translate(x,y);g.scale(rx,ry);
    const grad=g.createRadialGradient(0,0,0,0,0,1);
    grad.addColorStop(0,'rgba(85,47,17,'+k+')');grad.addColorStop(.57,'rgba(101,60,25,'+k*.55+')');
    grad.addColorStop(1,'rgba(101,60,25,0)');
    oval(g,0,0,1,1,grad);g.restore();
  }
  // Rotate the physical cube around the contact edge. Build the six planes
  // with the same rotation, then cull back faces and fill the bevel between them.
  function cube(g,t,s,dir=0,progress=0,spin=0,press=0,ghost=false,wobble=0){
    const [dx,dy]=Press.dirs[dir];
    const theta=progress*PI/2, a=Math.sin(theta),b=Math.cos(theta);
    const offset=(1-b+a)*.5, h=(a+b)*.467;
    const origin=[t.x+dx*offset,t.y+dy*offset,h];
    const c=project(origin);
    const axes=basis(s.r).map(v=>rotate(v,dir,theta+wobble,spin*PI/2));
    const planes=[];
    for(let id=0;id<6;id++){
      const n=axes[id], u=axes[U[id]], v=axes[V[id]], depth=dot(eye,n);
      const center=project(add(origin,n,.467));
      const p=project(u),q=project(v);
      const corners=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([i,j])=>add(add(center,p,.415*i),q,.415*j));
      const light=dot(n,[.35,-.32,.87]);
      planes.push({id,depth,center,p,q,corners,shade:light>.64?0:light>.12?1:light>-.42?2:3});
    }
    g.save();
    if(ghost)g.globalAlpha=.2;
    const [cx,cy]=c;
    shadow(g,cx-.12,cy+ce*h+.015,.98,.62,.30);
    shadow(g,cx,cy+ce*h,.70,.46,.35*(1-.4*a*b));
    g.translate(cx,cy+ce*h);g.scale(1+press*.018,1-press*.049);g.translate(-cx,-cy-ce*h);
    const border=hull(planes.flatMap(f=>f.corners));
    poly(g,border,'#c97742','#784328',.038);
    poly(g,border,'#ca8146','#efb46e',.016);
    for(const f of planes.filter(f=>f.depth>.001).sort((a,b)=>a.depth-b.depth)){
      poly(g,f.corners,'#f9c385','#985627',.012);
      pigment(g,f.center,f.p,f.q,PrintArt.block(f.id,s.ink,f.shade),.84);
    }
    poly(g,border,null,'#835130',.012);
    g.restore();
  }
  function boardShadow(g,tiles){
    for(const t of tiles){
      const [x,y]=placed(t,-.22);
      shadow(g,x-.08,y+.05,.89,.56,.17);
    }
  }
  function tile(g,t,state,mark,hover,hint,dir,scale=1){
    const done=!!(t.flag&state.done), pt=placed(t);
    g.save();g.translate(...pt);g.scale(scale,scale);
    g.save();g.transform(...px,...py,0,0);
    const side=(z,fill,line,width=.009)=>{
      const d=z*ce/se;
      rect(g,-.49+d*sa,-.49+d*ca,.98,.98,.075,fill,line,width);
    };
    side(.208,'#c69b69','#997754',.014);
    side(.175,'#dab78a','#ad895c');
    side(.14,'#e8c99a','#c99f71');
    side(.107,'#f7dfb2','#fff2c8',.01);
    side(.081,'#e6c696','#cda978');
    side(.05,'#fff2ce','#ae936e');
    g.drawImage(PrintArt.tile(t,done),-.5,-.5,1,1);
    if(mark && (!t.flag||done)){
      g.save();g.globalAlpha=done?.93:.42;
      g.rotate(mark.angle);
      g.drawImage(PrintArt.print(mark.face,mark.ink,done),-.5,-.5,1,1);
      g.restore();
    }
    if(hover||hint) {
      rect(g,-.46,-.46,.92,.92,.09,hint?'#ffdc5325':'#87af751c',hint?'#ce8b28':'#739263',.037);
    }
    g.restore();
    if(done){
      g.save();g.translate(...project([.32,.27]));g.scale(.01,.01);
      oval(g,0,0,10,10,'#65845b','#fffdee',1.4);
      path(g,'M-4 0L-1 3L5 -4',null,'#fffef0',2.2);g.restore();
    }
    if(dir>=0 && !hint && t.type.match(/[.@]/)){
      g.save();g.rotate(arrows[dir]);g.translate(mark?.304:0,0);g.scale(.009,.009);
      path(g,'M-5 -9L4 0L-5 9',null,hover?'#4e7045':'#997f56aa',4.6);g.restore();
    }
    g.restore();
  }
  function pointer(g,t,dir,match=false){
    const p=placed(t);
    g.save();g.translate(...p);g.rotate(arrows[dir]);
    g.translate(.28,-.17);g.scale(.01,.01);
    oval(g,0,0,14,14,match?'#638156':'#c67a1f','#fffdef',2.3);
    path(g,'M-4 -7L4 0L-4 7',null,'#fffdf0',3.8);g.restore();
  }
  function burst(g,t,v,ink,match){
    const [x,y]=placed(t), color=PrintArt.ink[ink];
    for(let i=0;i<14;i++){
      const a=i*PI/7, r=.52+(1-(1-v)**2)*(.25+(i%3)*.12);
      const xx=x+Math.cos(a)*r,yy=y+Math.sin(a)*r*.76-v*(1-v);
      g.save();g.translate(xx,yy);g.rotate(a+v*2);g.scale(1-v,1-v);
      if(match&&i%2)path(g,'M0 -.116Q.013 -.016 .09 0Q.013 .016 0 .116Q-.013 .016 -.09 0Q-.013 -.016 0 -.116','#edb349','#aa6e22',.008);
      else oval(g,0,0,.023+i%3*.009,.047,color);
      g.restore();
    }
    if(match){
      g.save();g.globalAlpha=Math.min(1,(1-v)*4);
      g.translate(x+.39,y-.54-.39*v);g.scale(.012,.012);
      oval(g,0,0,15,15,'#668a5a','#fff9e3',2);
      path(g,'M-6 0L-1 5L7 -6',null,'#fffef4',3.3);
      g.restore();
    }
  }
  function create(canvas) {
    const g=canvas.getContext('2d');
    let W,H,z,left,top,ordered;
    function fit(level){
      const dom=canvas.getBoundingClientRect(),dpr=Math.max(2,Math.min(devicePixelRatio||1,2.5));
      W=dom.width;H=dom.height;
      if(!W||!H)return;
      canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);
      const points=level.list.map(t=>placed(t));
      const xx=points.map(p=>p[0]),yy=points.map(p=>p[1]);
      const minX=Math.min(...xx)-.76,maxX=Math.max(...xx)+.72;
      const minY=Math.min(...yy)-1.22,maxY=Math.max(...yy)+.79;
      z=Math.min(W/(maxX-minX),H/(maxY-minY),193);
      left=(W-(minX+maxX)*z)*.5;top=(H-(minY+maxY)*z)*.5;
      ordered=level.list.slice().sort((a,b)=>placed(a)[1]-placed(b)[1]);
    }
    function world(point){
      const [x,y]=point,u=x*ca+y*sa/se,v=-x*sa+y*ca/se;
      return [u,v];
    }
    function direction(x,y){
      const [u,v]=world([x,y]);
      return Math.abs(u)>Math.abs(v)?(u>0?1:3):(v>0?2:0);
    }
    function hit(x,y,t){
      const [u,v]=world([(x-left)/z,(y-top)/z]);
      const dx=u-t.x,dy=v-t.y;
      const ax=Math.abs(dx),ay=Math.abs(dy);
      if(Math.max(ax,ay)<.52)return -1;
      if(Math.max(ax,ay)>1.53 || Math.min(ax,ay)>.54)return -2;
      return Math.abs(dx)>Math.abs(dy)?(dx>0?1:3):(dy>0?2:0);
    }
    function overCube(x,y,t) {
      const center=placed(t,.43);
      return Math.hypot((x-left)/z-center[0],(y-top)/z-center[1])<.61;
    }
    function trail(g,L,draft) {
      g.save();
      g.lineWidth=.045;g.lineCap='round';g.setLineDash([.095,.083]);
      for(let j=1;j<draft.length;j++){
        const [x,y]=placed(L.tiles[draft[j-1].id]), [a,b]=placed(L.tiles[draft[j].id]);
        g.strokeStyle=draft[j].ink?'#38638e':'#b94a32';
        g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke();
      }
      g.setLineDash([]);
      for(let j=1;j<draft.length;j++){
        const point=draft[j], [x,y]=placed(L.tiles[point.id]);
        g.save();g.translate(x+.3,y-.17);
        oval(g,0,0,.165,.165,point.done!==draft[j-1].done?'#e0f6d6':'#fff6dd','#785438',.016);
        g.scale(.0034,.0034);
        PrintArt.glyph(g,Press.faces[point.r][5],PrintArt.ink[point.ink],'#fffaf0');
        g.restore();
      }
      g.restore();
    }
    function paint(L,s,marks,fx,now,hover,hint,ghost,draft) {
      if(!z)return;
      g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height);
      g.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
      g.translate(left,top);g.scale(z,z);g.lineJoin=g.lineCap='round';
      const t=L.tiles[s.id], elapsed=fx?Math.max(0,now-fx.time):1e4;
      const rolling=fx&&fx.from && elapsed<fx.land;
      const spinning=fx?.from&&t.type==='r'&&elapsed<fx.land+225;
      const k=rolling?elapsed/fx.land:1, progress=k*k*(2-k);
      const old=rolling?L.tiles[fx.from.id]:null;
      const tiles=ordered.filter(a=>!(a.bridge&s.lost)||a===old);
      boardShadow(g,tiles);
      for(const a of tiles) {
        const d=t.adj.indexOf(a);
        const scale=a===old && a.bridge ? 1-Math.max(0,(progress-.42)/.58)**2 : 1;
        const marker=rolling&&t===a?fx.lastMark:marks[a.id];
        tile(g,a,rolling?fx.from:s,marker,d>=0&&d===hover,d>=0&&d===hint,d,scale);
      }
      if(draft)trail(g,L,draft);
      if(rolling){
        cube(g,old,fx.from,fx.dir,progress);
      }else{
        let source=s,spin=0;
        if(spinning){
          source={...s,r:Press.rotations[fx.from.r][fx.dir]};
          const a=(elapsed-fx.land)/225;
          spin=a*a*(3-2*a);
        }
        const impact=fx?.from?(elapsed-fx.land):1e4;
        const squash=impact<144?Math.sin(impact*PI/144):0;
        const wobble=fx?.bump&&elapsed<215?.12*Math.sin(elapsed*PI*2/215)*(1-elapsed/215):0;
        cube(g,t,source,fx?.dir||0,0,spin,squash,ghost,wobble);
        if(impact<425)burst(g,t,impact/425,s.ink,s.done!==fx.from.done);
      }
      // Show the face that will land on each reachable tile, next to its target.
      if(!rolling&&!spinning&&!ghost){
        t.adj.forEach((to,d)=>{
          const next=Press.roll(L,s,d);
          if(!next)return;
          const [x,y]=placed(to), a=arrows[d], face=Press.faces[next.r][5];
          g.save();
          g.translate(x+.33*Math.cos(a)-.17*Math.sin(a),y+.33*Math.sin(a)+.17*Math.cos(a));
          oval(g,0,0,.185,.185,'#fffaf0',hint===d?'#c67a1f':'#947653',.018);
          g.scale(.0039,.0039);
          PrintArt.glyph(g,face,PrintArt.ink[next.ink],'#fff9e9');
          g.restore();
          if(hint<0 && next.done!==s.done){
            pointer(g,to,d,true);
          }
        });
      }
      if(hint>=0)pointer(g,t.adj[hint],hint);
    }
    return {fit,paint,hit,direction,overCube};
  }
  return {create,printAngle,arrows};
})();
