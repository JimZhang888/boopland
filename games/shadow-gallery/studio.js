// Orthographic software renderer. A vertex stores XYZ and a smooth unit normal.
// Both the observer and each projector draw from this same indexed mesh.
'use strict';
const Studio = (() => {
  const rad = Math.PI / 180, {sin, cos, sqrt, min, max} = Math;
  const clamp = (x,l,h) => min(h,max(l,x));
  const rotX = d => [1,0,0, 0,cos(d*rad),-sin(d*rad), 0,sin(d*rad),cos(d*rad)];
  const rotY = d => [cos(d*rad),0,sin(d*rad), 0,1,0, -sin(d*rad),0,cos(d*rad)];
  const rotZ = d => [cos(d*rad),-sin(d*rad),0, sin(d*rad),cos(d*rad),0, 0,0,1];
  const vec = (m,x,y,z) => [m[0]*x+m[1]*y+m[2]*z,m[3]*x+m[4]*y+m[5]*z,m[6]*x+m[7]*y+m[8]*z];
  const multiply = (a,b) => a.map((_,i) => {
    const j=i%3,k=i-j;
    return a[k]*b[j]+a[k+1]*b[j+3]+a[k+2]*b[j+6];
  });
  const basis = (yaw,pitch,roll=0) => multiply(rotZ(roll),multiply(rotX(pitch),rotY(yaw)));
  const normalize = v => { const s=Math.hypot(...v)||1; return v.map(a=>a/s); };
  const diff = (a,b) => a.map((x,i)=>x-b[i]);
  const cross = ([a,b,c],[x,y,z]) => [b*z-c*y,c*x-a*z,a*y-b*x];
  const rgb = color => parseInt(color.slice(1),16);

  function sculpture(make) {
    const vertices=[], tris=[], colors=[];
    function surface(color,rings,segments,fn) {
      const start=colors.length;
      const points=[], tint=rgb(color);
      for(let j=0;j<=rings;j++) for(let i=0;i<segments;i++)
        points.push(fn(2*Math.PI*i/segments,j/rings));
      const P=(i,j)=>points[clamp(j,0,rings)*segments+(i+segments)%segments];
      for(let j=0;j<=rings;j++) for(let i=0;i<segments;i++){
        let u=diff(P(i+1,j),P(i-1,j)), v=diff(P(i,j+1),P(i,j-1));
        if(Math.hypot(...u)<1e-6) { const k=j===0?1:j-1;u=diff(P(i+1,k),P(i-1,k)); }
        vertices.push(...P(i,j),...normalize(cross(u,v)));
        colors.push(tint);
        if(j<rings){
          const a=start+j*segments+i, b=start+j*segments+(i+1)%segments;
          tris.push(a,b,a+segments,b,b+segments,a+segments);
        }
      }
    }
    // Radius profiles are drawn from bottom to top. Rotations are Z, X, Y in degrees.
    function lathe(c,x,y,z,profile,rz=0,rx=0,ry=0,depth=1,segments=24){
      const m=basis(ry,rx,rz);
      surface(c,profile.length-1,segments,(a,t)=>{
        const [h,r,offset=0]=profile[Math.round(t*(profile.length-1))];
        const p=vec(m,r*sin(a)+offset,h,r*cos(a)*depth);
        return [x+p[0],y+p[1],z+p[2]];
      });
    }
    function egg(c,x,y,z,w,h=w,d=w,rz=0,rx=0,ry=0,taper=0) {
      const steps=max(w,h,d)<.105?6:max(w,h,d)<.24?9:15;
      const profile=Array.from({length:steps+1},(_,i)=>{
        const a=Math.PI*(i/steps-.5);
        return [h*sin(a),w*cos(a)*(1-taper*sin(a))];
      });
      lathe(c,x,y,z,profile,rz,rx,ry,d/w,steps*2);
    }
    // Sweep a variable-radius tube along a spatial polyline with parallel frames.
    function tube(c,points,segments=12) {
      const frames=[];
      let u;
      points.forEach((p,i)=>{
        const v=normalize(diff(points[min(i+1,points.length-1)].slice(0,3),points[max(i-1,0)]));
        if(!u) u=Math.abs(v[2])<.94?[0,0,1]:[1,0,0];
        const w=normalize(cross(v,u));
        u=normalize(cross(w,v));
        frames.push([u,w]);
      });
      surface(c,points.length-1,segments,(a,t)=>{
        const i=Math.round(t*(points.length-1)),p=points[i],[u,w]=frames[i];
        return u.map((x,k)=>p[k]+p[3]*(x*cos(a)+w[k]*sin(a)));
      });
    }
    function brick(c,x,y,z,w,h,d,rz=0,rx=0,ry=0){
      const m=basis(ry,rx,rz);
      const s=n=>Math.sign(n)*Math.abs(n)**.26;
      surface(c,12,24,(a,t)=>{
        const v=(t-.5)*Math.PI, q=s(cos(v));
        const p=vec(m,w*q*s(sin(a)),h*s(sin(v)),d*q*s(cos(a)));
        return [x+p[0],y+p[1],z+p[2]];
      });
    }
    make(egg,lathe,tube,brick);
    // Center the rotation pivot on the figurine, then fit its bounding sphere.
    const lo=[Infinity,Infinity,Infinity],hi=lo.map(x=>-x);
    vertices.forEach((v,i)=>{const k=i%6;if(k<3){lo[k]=min(lo[k],v);hi[k]=max(hi[k],v);}});
    const center=lo.map((x,i)=>(x+hi[i])/2);
    let r=0;
    for(let i=0;i<vertices.length;i+=6) {
      for(let k=0;k<3;k++) vertices[i+k]-=center[k];
      r=max(r,Math.hypot(vertices[i],vertices[i+1],vertices[i+2]));
    }
    for(let i=0;i<vertices.length;i++) if(i%6<3) vertices[i]/=r;
    return {v:new Float32Array(vertices),f:new Uint32Array(tris),c:new Uint32Array(colors),p:new Float32Array(colors.length*4)};
  }

  function raster(mesh,m,n,mask,depth,paint,light) {
    const {v,f,c,p}=mesh,scale=(n-6)*.5, mid=n*.5;
    // Flat screen masks only require XY. The observer also gets Z and diffuse illumination.
    for(let i=0,j=0;i<v.length;i+=6,j+=4) {
      const x=v[i],y=v[i+1],z=v[i+2];
      p[j]=mid+scale*(x*m[0]+y*m[1]+z*m[2]);
      p[j+1]=mid-scale*(x*m[3]+y*m[4]+z*m[5]);
      if(depth) {
        p[j+2]=scale*(x*m[6]+y*m[7]+z*m[8]);
        const a=v[i+3],b=v[i+4],d=v[i+5];
        const X=a*m[0]+b*m[1]+d*m[2],Y=a*m[3]+b*m[4]+d*m[5],Z=a*m[6]+b*m[7]+d*m[8];
        const l=-X*.51+Y*(.61+light*.12)+Z*.56;
        p[j+3]=.83+.24*l+.075*Z+.05*max(0,l-.75)*4;
      }
    }
    for(let i=0;i<f.length;i+=3) {
      const ia=f[i]*4,ib=f[i+1]*4,ic=f[i+2]*4;
      const x=p[ia],y=p[ia+1],x1=p[ib],y1=p[ib+1],x2=p[ic],y2=p[ic+1];
      const a=x1-x,b=y1-y,d=x2-x,e=y2-y,area=b*d-a*e;
      if(area<.00001) continue;
      const x0=Math.ceil(min(x,x1,x2)),xe=Math.floor(max(x,x1,x2));
      const y0=Math.ceil(min(y,y1,y2)),ye=Math.floor(max(y,y1,y2));
      const z=p[ia+2],za=(p[ib+2]-z)/area,zb=(p[ic+2]-z)/area;
      const l=p[ia+3],la=(p[ib+3]-l)/area,lb=(p[ic+3]-l)/area;
      const col=c[ia>>2];
      for(let row=y0;row<=ye;row++){
        let u=(row-y)*d-(x0-x)*e, w=(x0-x)*b-(row-y)*a;
        for(let k=row*n+x0,end=row*n+xe;k<=end;k++,u-=e,w+=b){
          if(u<-.0001||w<-.0001||u+w>area+.0001) continue;
          if(!depth) {mask[k]=1;continue;}
          const h=z+u*za+w*zb;
          if(h<=depth[k]) continue;
          depth[k]=h;mask[k]=col;paint[k]=l+u*la+w*lb;
        }
      }
    }
  }
  const buffers=new Map();
  function render(mesh,angles,n) {
    if(!buffers.has(n)){
      const canvas=document.createElement('canvas');canvas.width=canvas.height=n;
      const ctx=canvas.getContext('2d');
      const size=n*n;
      buffers.set(n,{canvas,ctx,img:ctx.createImageData(n,n),depth:new Float32Array(size),mask:new Uint32Array(size),paint:new Float32Array(size)});
    }
    const {canvas,ctx,img,depth,mask,paint}=buffers.get(n);
    mask.fill(0);depth.fill(-9999);
    raster(mesh,multiply(rotX(9),basis(angles[0],angles[1],angles[3])),n,mask,depth,paint,(angles[2]||0)/30);
    const data=img.data;
    const pen=max(1,Math.round(n/224)), gap=n*.035;
    const small=pen*n,far=Math.round(n/39),large=far*n;
    let bottom=0;
    for(let k=0;k<n*n;k++){
      const col=mask[k],idx=k*4;
      if(!col) {data[idx+3]=0;continue;}
      bottom=k;
      const z=depth[k];
      const edge=z-min(depth[k-pen],depth[k+pen],depth[k-small],depth[k+small]);
      const contact=max(depth[k-far]||0,depth[k+far]||0,depth[k-large]||0,depth[k+large]||0)-z;
      const shadow=min(.177,max(0,contact/n-.021)*2);
      const l=paint[k]-shadow;
      const grain=((Math.imul(k^(k>>>7),Math.imul(k,1739)+137)>>>24)/255-.5)*16;
      const outline=edge>gap?min(.8,.2+edge/gap*.26):0;
      const r=col>>16,g=(col>>8)&255,b=col&255;
      const lit=max(0,l-1)*.5;
      data[idx]=(r*min(1,l+.024)+lit*(255-r))*(1-outline)+min(117,r*.61)*outline+grain;
      data[idx+1]=(g*min(1,l)+lit*(255-g))*(1-outline)+min(83,g*.57)*outline+grain;
      data[idx+2]=(b*min(1,l-.02)+lit*(255-b))*(1-outline)+min(61,b*.53)*outline+grain;
      data[idx+3]=255;
    }
    ctx.putImageData(img,0,0);
    return {canvas,base:Math.floor(bottom/n)/n-.5};
  }

  // Extract all exposed pixel edges, including enclosed holes such as the teapot handle.
  // Walk and smooth the contours. Dashes follow the perimeter, never internal mesh seams.
  function trace(mask,n) {
    const edges=new Map(),stride=n+1;
    // Two diagonally touching pixels share a corner but have separate exit edges.
    const delta=[1,stride,-1,-stride];
    const link=(v,d)=>edges.set(v,(edges.get(v)||0)|(1<<d));
    for(let i=n;i<mask.length-n;i++) if(mask[i]){
      const v=i+Math.floor(i/n);
      if(!mask[i-n]) link(v,0);
      if(!mask[i+1]) link(v+1,1);
      if(!mask[i+n]) link(v+stride+1,2);
      if(!mask[i-1]) link(v+stride,3);
    }
    const path=new Path2D();
    while(edges.size) {
      const first=edges.keys().next().value;
      let v=first,points=[],direction=0;
      do {
        points.push([v%stride,Math.floor(v/stride)]);
        const bits=edges.get(v),right=(direction+1)%4;
        direction=bits&(1<<right)?right:31-Math.clz32(bits);
        const rest=bits&~(1<<direction);
        if(rest)edges.set(v,rest);else edges.delete(v);
        v+=delta[direction];
      } while(v!==first&&edges.has(v));
      const size=points.length;
      if(size<8) continue;
      const count=Math.max(4,Math.round(size/3));
      const smooth=Array.from({length:count},(_,j)=>{
        const i=Math.floor(size*j/count);
        return [0,1].map(k=>(points[(i+size-1)%size][k]+points[i][k]+points[(i+1)%size][k])/3-.5);
      });
      let last=smooth[count-1];
      path.moveTo((last[0]+smooth[0][0])/2,(last[1]+smooth[0][1])/2);
      smooth.forEach(([x,y],j)=>{
        const [a,b]=smooth[(j+1)%count];
        path.quadraticCurveTo(x,y,(a+x)/2,(b+y)/2);
      });
      path.closePath();
    }
    return path;
  }
  const N=192;
  function elevation(light,dial) {
    return typeof light==='number'?dial:light.base+light.gain*dial;
  }
  function project(mesh,angles,light) {
    const mask=new Uint8Array(N*N);
    const lamp=basis(light.yaw??light,-elevation(light,angles[2]));
    raster(mesh,multiply(lamp,basis(angles[0],angles[1],angles[3])),N,mask);
    return {mask,path:trace(mask,N)};
  }
  function overlap(a,b) {
    let intersection=0,union=0;
    for(let i=0;i<a.length;i++){intersection+=a[i]&b[i];union+=a[i]|b[i];}
    return union?intersection/union:0;
  }
  return {sculpture,render,project,elevation,N,overlap,clamp};
})();

