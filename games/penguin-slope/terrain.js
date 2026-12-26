/* The snow is lit in world space and projected into a cached colour buffer.
   Mobile and desktop use the same height field, including the rolled edges. */
(function(root){
  'use strict';
  const {clamp,slope}=Snow, width=5.85, length=11.25, middle=9.5;
  const mix=(a,b,w)=>a+(b-a)*w;
  function seed(v) {
    return ()=>{ v=(Math.imul(v,1664525)+1013904223)>>>0; return v/4294967296; };
  }
  function lens(w,h,high) {
    const wide=w/h>1.06 && innerWidth>innerHeight;
    const angle=wide?(high?Math.PI/2:1.35):(high?0:.055);
    const A=Math.cos(angle),B=Math.sin(angle);
    const E=(high?72:wide?41:clamp(47-18*(w/h-.5),32,47))*Math.PI/180;
    const C=Math.sin(E),D=Math.cos(E);
    const extentW=width*A+length*B, extentH=(length*A+width*B)*C+length*slope*D;
    const scale=Math.min(w/(extentW*2+.96),h/(extentH*2+2.35));
    function p(x,s,y=-s*slope) {
      return [w/2+scale*(A*x+B*(s-middle)),h/2+scale*(C*(A*(s-middle)-B*x)-D*(y+middle*slope)-.15)];
    }
    return {w,h,A,B,C,D,p,scale,wide,high};
  }
  function texture(){
    const c=document.createElement('canvas');
    c.width=c.height=193;
    const ctx=c.getContext('2d'),im=ctx.createImageData(c.width,c.height),r=seed(481);
    for(let a=0;a<im.data.length;a+=4) {
      const v=r()>.54?255:61;
      im.data[a]=v; im.data[a+1]=v;im.data[a+2]=v;
      im.data[a+3]=r()*14;
    }
    ctx.putImageData(im,0,0);
    return c;
  }
  const grain=texture();

  function shape(x,s) {
    // Soft, slightly uneven cut around the edge of the block.
    const dx=Math.max(0,Math.abs(x)-width+1.32),dz=Math.max(0,Math.abs(s-middle)-length+1.32);
    const k=1.32/Math.max(1.32,Math.hypot(dx,dz));
    return [x+Math.sign(x)*(k-1)*dx+.045*Math.sin(s*2.7)*dx,
            s+Math.sign(s-middle)*(k-1)*dz+.027*Math.cos(x*3.1)*dz];
  }
  function surface(world,x,s){
    const roll=Math.max(0,Math.abs(x)-width+.55,Math.abs(s-middle)-length+.55);
    return world.field(x,s)-1.03*roll**2;
  }
  function slab(ctx,cam,world){
    const {p,scale,D}=cam;
    const edge=[],base=[];
    const add=(x,s)=>{
      [x,s]=shape(x,s);
      let top=p(x,s,surface(world,x,s)),bottom=p(x,s,-s*slope-1.27+.045*Math.cos(x*3+s*2));
      bottom[0]+=Math.sign(cam.w/2-bottom[0])*.07*scale;
      edge.push(top);
      base.push(bottom);
    };
    for(let i=0;i<90;i++)add(-width,middle-length+length*2*i/90);
    for(let i=0;i<54;i++)add(-width+width*2*i/54,middle+length);
    const front=edge.length;
    for(let i=0;i<90;i++)add(width,middle+length-length*2*i/90);
    for(let i=0;i<54;i++)add(width-width*2*i/54,middle-length);
    function path(list){
      ctx.beginPath();for(let q of list)ctx.lineTo(...q);ctx.closePath();
    }
    ctx.save();
    path(base);
    ctx.shadowOffsetY=scale*.24;ctx.shadowOffsetX=scale*-.18;
    ctx.shadowBlur=scale*.72;ctx.shadowColor='#795f4b55';
    ctx.fillStyle='#bbcfd4';ctx.fill();
    ctx.shadowBlur=scale*.24;ctx.shadowOffsetY=scale*.085;ctx.fill();
    ctx.restore();
    const rim=(w)=>edge.slice(0,front+1).map(([x,y],i)=>[mix(x,base[i][0],w),
      mix(y,base[i][1],w)+.045*scale*Math.sin(i*.82+w*2.5)*Math.sin(w*Math.PI)]);
    let prev=rim(1);
    for(let [t,c] of [[.9,'#88a9bc'],[.63,'#accdda'],[.59,'#daebec'],[.49,'#afcbda'],[.34,'#bcd7df'],[.26,'#91b4c9'],[.13,'#c7dfe7'],[0,'#e3f2f6']]){
      let a=rim(t);
      path(prev.concat(a.slice().reverse()));ctx.fillStyle=c;ctx.fill();
      ctx.strokeStyle=c;ctx.lineWidth=1;ctx.stroke();prev=a;
    }
    ctx.beginPath();
    for(let q of base.slice(0,front+1))ctx.lineTo(...q);
    ctx.strokeStyle='#627e8cba';ctx.lineWidth=Math.max(.8,scale*.034);ctx.stroke();
    const rng=seed(161);
    for(let i=1;i<front;i++){
      const a=rng(),b=a*.4+.3;
      if(edge[i][1]>base[i][1])continue;
      const x=edge[i][0],y=mix(edge[i][1],base[i][1],b);
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-scale*.08,y+.17*scale);
      ctx.strokeStyle=a>.55?'#5c899f52':'#f5ffff96';ctx.lineWidth=scale*.026;ctx.stroke();
    }
  }

  // Scan convert the height mesh back to front. A vertex carries a warm
  // highlight term and a cool shadow term; interpolation hides polygon edges.
  function raster(cam,world,dpr){
    const {p,scale}=cam;
    const tex=document.createElement('canvas');
    const r=Math.min(dpr,58/scale);
    const W=tex.width=Math.ceil(cam.w*r),H=tex.height=Math.ceil(cam.h*r);
    const ctx=tex.getContext('2d'),buf=ctx.createImageData(W,H),data=buf.data;
    const n=100,m=192,points=[];
    for(let j=0;j<=m;j++){
      for(let i=0;i<=n;i++){
        const [x,s]=shape(-width+2*width*i/n,middle-length+2*length*j/m);
        const y=surface(world,x,s);
        const [u,v]=p(x,s,y);
        points.push({u:u*r,v:v*r,x,s,y,dark:0,glow:0});
      }
    }
    for(let j=0,k=0;j<=m;j++){
      for(let i=0;i<=n;i++,k++){
        const a=points[k],{x,s,y}=a;
        const dx=(points[i<n?k+1:k].y-points[i>0?k-1:k].y)*n/(4*width);
        const ds=(points[j<m?k+n+1:k].y-points[j>0?k-n-1:k].y)*m/(4*length)+slope;
        const extra=y+s*slope;
        const q=cam.A*dx+cam.B*ds,v=cam.A*ds-cam.B*dx;
        const light=(.84-.52*q+.48*v)/Math.sqrt(1+dx*dx+ds*ds);
        const rim=clamp((x/width)**10+((s-middle)/length)**20,0,1);
        const ripple=.028*Math.sin(s*.86-x*.9)+.016*Math.cos(x*2+s*1.5)+.012*Math.cos(s*3+x);
        a.dark=clamp(.095+ripple+1.14*(.84-light)+.25*rim-.34*Math.min(0,extra),0,1.18);
        a.glow=clamp(.06+extra*.42+1.8*(light-.84)-ripple,0,1);
      }
    }
    function tri(a,b,c) {
      let t;
      if(a.v>b.v){ t=a;a=b;b=t; }
      if(b.v>c.v){ t=b;b=c;c=t; }
      if(a.v>b.v){ t=a;a=b;b=t; }
      for(let row=Math.max(0,Math.ceil(a.v));row<Math.min(H,c.v);row++){
        const i=row<b.v?a:b,j=row<b.v?b:c;
        const f=(row-a.v)/(c.v-a.v),g=(row-i.v)/(j.v-i.v);
        let l=mix(a.u,c.u,f),h=mix(i.u,j.u,g),d=mix(a.dark,c.dark,f),
            e=mix(i.dark,j.dark,g),o=mix(a.glow,c.glow,f),z=mix(i.glow,j.glow,g);
        if(l>h){t=l;l=h;h=t;t=d;d=e;e=t;t=o;o=z;z=t;}
        const span=1/(h-l);
        for(let col=Math.max(0,Math.ceil(l));col<Math.min(W,h);col++){
          const at=(row*W+col)*4,frac=(col-l)*span;
          const k=mix(d,e,frac), glow=mix(o,z,frac);
          data[at]=244-111*k+23*glow;
          data[at+1]=251-64*k+7*glow;
          data[at+2]=253-35*k-13*glow;
          data[at+3]=255;
        }
      }
    }
    for(let j=0;j<m;j++){
      for(let i=n-1;i>=0;i--){
        const k=j*(n+1)+i;
        tri(points[k],points[k+1],points[k+n+1]);
        tri(points[k+1],points[k+n+1],points[k+n+2]);
      }
    }
    ctx.putImageData(buf,0,0);
    return {tex,r};
  }
  function bake(cam,world,dpr) {
    const cv=document.createElement('canvas');
    const {scale:l,w,h,p}=cam;
    cv.width=Math.ceil(w*dpr);cv.height=Math.ceil(h*dpr);
    const ctx=cv.getContext('2d');
    ctx.scale(dpr,dpr);
    ctx.lineJoin=ctx.lineCap='round';
    slab(ctx,cam,world);
    const {tex,r}=raster(cam,world,dpr);
    ctx.drawImage(tex,0,0,tex.width/r,tex.height/r);
    function stroke(style,size) {
      ctx.lineWidth=Math.max(.6,l*size);ctx.strokeStyle=style;ctx.stroke();
    }
    function pt(x,s,z=0) {
      return p(x,s,surface(world,x,s)+z);
    }
    function trace(x,s,dx,ds,n) {
      ctx.beginPath();
      for(let i=0;i<=n;i++)ctx.lineTo(...pt(x+dx*i/n,s+ds*i/n));
    }
    const outline=[];
    const add=(x,s)=>outline.push(pt(...shape(x,s)));
    for(let i=0;i<110;i++)add(-width,middle-length+length*i/55);
    for(let i=0;i<60;i++)add(-width+width*i/30,middle+length);
    for(let i=0;i<110;i++)add(width,middle+length-length*i/55);
    for(let i=0;i<60;i++)add(width-width*i/30,middle-length);
    ctx.beginPath();for(let v of outline)ctx.lineTo(...v);ctx.closePath();
    stroke('#7794a9',.036);
    ctx.save();ctx.clip();
    const rng=seed(360);
    for(let i=0;i<540;i++){
      const a=rng()*11-5.5,b=rng()*22-1.5,t=rng();
      const [x,y]=pt(a,b);
      ctx.beginPath();ctx.ellipse(x,y,(.02+t*.075)*l,l*.026,-.4,0,7);
      ctx.fillStyle=t>.38?'#ffffffaf':'#669ac058';ctx.fill();
    }
    for(const sign of [-1,1]){
      for(let i=0;i<32;i++) {
        const a=rng()*.13+4.93,b=i*.64-.57;
        trace(sign*a,b,.05*sign,.35+rng()*.65,6);
        stroke('#ffffffc0',.053);
        trace(sign*(a-.45),b,0,.2+rng()*.6,5);stroke('#5280a54a',.027);
      }
    }
    // Fine pencil contours on relief, aligned to the level sets.
    for(let i=0;i<570;i++){
      const x=10.4*rng()-5.2,s=20*rng()-.5;
      const a=world.field(x,s);
      const dx=world.field(x+.04,s)-a,ds=world.field(x,s+.04)-a+.04*slope;
      if(Math.hypot(dx,ds)<.012)continue;
      trace(x,s,ds*6,-dx*6,4);stroke(i%3?'#587c982c':'#ffffff8f',.029);
    }
    for(let [x,s,w,h] of world.pools) {
      const pts=(f,z=0)=>{
        ctx.beginPath();
        for(let i=0;i<=120;i++){
          const a=i/120*Math.PI*2;
          const q=f+.014*Math.cos(7*a)+.01*Math.cos(12*a);
          ctx.lineTo(...pt(x+w*Math.cos(a)*q,s+h*Math.sin(a)*q,z));
        }
        ctx.closePath();
      };
      pts(1.055);ctx.fillStyle='#fff';ctx.fill();stroke('#7299adad',.029);
      pts(1);
      let grad=ctx.createLinearGradient(0,pt(x,s)[1]-l,0,pt(x,s)[1]+l);
      grad.addColorStop(0,'#528298');grad.addColorStop(.48,'#62b5c5');grad.addColorStop(1,'#8ed7d9');
      ctx.fillStyle=grad;ctx.fill();stroke('#487790',.045);
      ctx.save();ctx.clip();
      pts(.963,-.16);stroke('#b8edf2',.044);
      for(let i=0;i<16*w;i++){
        const [u,v]=pt(x+w*(rng()*2-1),s+h*(rng()*2-1));
        ctx.beginPath();ctx.moveTo(u,v);ctx.lineTo(u+l*(.05+rng()*.56),v-l*.035);
        stroke(i%4?'#efeecf98':'#235d8a80',.027);
      }
      ctx.restore();
    }
    // Finish ribbon follows the actual snow, including edits near the flags.
    const g=world.course.width||1.35;
    for(let i=0;i<10;i++)for(let j=0;j<2;j++){
      const a=world.end-g+i*g*.2,b=19+(j-1)*.26;
      ctx.beginPath();
      for(let [x,s] of [[a,b],[a+g*.2,b],[a+g*.2,b+.26],[a,b+.26]])ctx.lineTo(...pt(x,s));
      ctx.closePath();ctx.fillStyle=(i+j)%2?'#d76a54':'#ffffec';ctx.fill();
      ctx.strokeStyle=ctx.fillStyle;ctx.lineWidth=.48;ctx.stroke();
    }
    // Short paired ski grooves pressed in the snow at the starting point.
    for(let n of [-1,1]){
      trace((world.course.start||0)+n*.3,-1.22,0,1.29,8);stroke('#6692aa66',.085);
    }
    ctx.restore();
    ctx.globalCompositeOperation='source-atop';
    ctx.fillStyle=ctx.createPattern(grain,'repeat');ctx.fillRect(0,0,w,h);
    return cv;
  }
  root.Terrain={lens,bake,grain,seed};
})(globalThis);