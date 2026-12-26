/* Small orthographic renderer. The same depth buffer drives the pen pass
   (silhouette and contact wash) and picking, even on file:// without WebGL. */
const Paper3D=(()=>{
  'use strict';
  const {unit,transform,mul,turn}=Packing;
  const tau=2*Math.PI;
  function mesh(draw) {
    const vertices=[],faces=[];
    let mat=unit,dx=0,dy=0,dz=0,colour=0;
    function group(x,y,z,m,fn) {
      const prior=[dx,dy,dz,mat], t=transform(mat,x,y,z);
      dx+=t[0];dy+=t[1];dz+=t[2];mat=mul(mat,m);
      fn();
      [dx,dy,dz,mat]=prior;
    }
    function vert(x,y,z,a,b,c) {
      const idx=vertices.length/7, m=mat;
      vertices.push(dx+m[0]*x+m[1]*y+m[2]*z,dy+m[3]*x+m[4]*y+m[5]*z,dz+m[6]*x+m[7]*y+m[8]*z,
        m[0]*a+m[1]*b+m[2]*c,m[3]*a+m[4]*b+m[5]*c,m[6]*a+m[7]*b+m[8]*c,colour);
      return idx;
    }
    function tile(a,b,c,d) { faces.push(a,b,c,a,c,d); }
    function box(x,y,z,w,d,h,col,r=0) {
      colour=parseInt(col,16);
      const radii=[w/2,d/2,h/2];
      r=Math.min(r,...radii);
      const grids=radii.map(a=>r>0?[-a,-a+r*.42,-a+r,a-r,a-r*.42,a]:[-a,a]);
      const len=grids[0].length;
      for(let i=0;i<3;i++) for(const dir of [-1,1]){
        const j=(i+1)%3,k=(i+2)%3;
        for(let v=0;v<len;v++) for(let u=0;u<len;u++){
          let p=[0,0,0],n=[0,0,0];
          p[i]=radii[i]*dir;p[j]=grids[j][u];p[k]=grids[k][v];
          if(r){
            for(let a=0;a<3;a++) n[a]=Math.sign(p[a])*Math.max(0,Math.abs(p[a])-radii[a]+r);
            const mag=Math.hypot(...n);
            for(let a=0;a<3;a++) {p[a]+=n[a]*(r/mag-1);n[a]/=mag;}
          }else n[i]=dir;
          const a=vert(p[0]+x,p[1]+y,p[2]+z,...n);
          if(u&&v) tile(a-len-1,a-len,a,a-1);
        }
      }
    }
    function lathe(x,y,z,profile,col,n=16) {
      colour=parseInt(col,16);
      for(let i=0;i<=n;i++){
        const a=i*tau/n,c=Math.cos(a),s=Math.sin(a);
        for(let j=0;j<profile.length;j++){
          const [w,d,h,nx,ny,nz]=profile[j];
          const mag=Math.hypot(nx*c,ny*s,nz)||1;
          const b=vert(x+w*c,y+d*s,z+h,nx*c/mag,ny*s/mag,nz/mag);
          if(i&&j)tile(b-profile.length-1,b-profile.length,b,b-1);
        }
      }
    }
    function oval(x,y,z,w,d,h,col,n=16) {
      const profile=[];
      for(let i=0;i<=n/2;i++){
        const a=i*tau/n, s=Math.sin(a),c=Math.cos(a);
        profile.push([w*s,d*s,h*c,s/w,s/d,c/h]);
      }
      lathe(x,y,z,profile,col,n);
    }
    function drum(x,y,z,r,h,col,bevel=.012,n=20) {
      const b=Math.min(bevel,h*.48,r*.73),q=h/2;
      lathe(x,y,z,[[0,0,-q,0,0,-1],[r-b,r-b,-q,0,0,-1],[r,r,b-q,1,1,0],
        [r,r,q-b,1,1,0],[r-b,r-b,q,0,0,1],[0,0,q,0,0,1]],col,n);
    }
    function rod(p,q,r,col,n=8) {
      const [x,y,z]=p, [u,v,w]=q, l=Math.hypot(u-x,v-y,w-z);
      if(l<1e-6) return;
      const m=mul(turn('z',Math.atan2(v-y,u-x)),turn('y',Math.acos(Math.min(1,(w-z)/l))));
      group((x+u)/2,(y+v)/2,(z+w)/2,m,()=>drum(0,0,0,r,l+r*.52,col,r*.42,n));
    }
    draw({group,box,drum,oval,rod,turn,unit,lathe});
    return {v:Float32Array.from(vertices),f:Uint32Array.from(faces)};
  }

  class Renderer{
    constructor(){
      this.layer=document.createElement('canvas');
      this.pen=this.layer.getContext('2d');
    }
    size(width,height){
      if(this.w===width&&this.h===height) return;
      this.w=this.layer.width=width;this.h=this.layer.height=height;
      this.buffer=this.pen.createImageData(width,height);
      const n=width*height;
      this.z=new Float32Array(n);this.tag=new Int16Array(n);
      this.ink=new Uint32Array(n);
    }
    begin(w,h,angle,elev,k,cx,cy){
      this.size(w,h);
      this.k=k;this.cx=cx;this.cy=cy;
      const c=Math.cos(angle),s=Math.sin(angle),a=Math.cos(elev),b=Math.sin(elev);
      this.cam=[c,-s,0, s*b,c*b,-a, s*a,c*a,b];
      this.z.fill(-1e5);
      this.tag.fill(0);
    }
    project(x,y,z){
      const q=transform(this.cam,x,y,z);
      return [q[0]*this.k+this.cx,q[1]*this.k+this.cy,q[2]*this.k];
    }
    add(model,tag,x=0,y=0,z=0,m=unit){
      const [cx,cy,cz]=this.project(x,y,z), k=this.k;
      const mat=mul(this.cam,m), {v,f}=model;
      if(!this.scratch||this.scratch.length<v.length) this.scratch=new Float32Array(v.length);
      const a=this.scratch;
      for(let i=0;i<v.length;i+=7){
        const u=v[i],v0=v[i+1],w=v[i+2], nx=v[i+3],ny=v[i+4],nz=v[i+5];
        a[i]=cx+k*(mat[0]*u+mat[1]*v0+mat[2]*w);
        a[i+1]=cy+k*(mat[3]*u+mat[4]*v0+mat[5]*w);
        a[i+2]=cz+k*(mat[6]*u+mat[7]*v0+mat[8]*w);
        const right=mat[0]*nx+mat[1]*ny+mat[2]*nz;
        const down=mat[3]*nx+mat[4]*ny+mat[5]*nz;
        const forward=mat[6]*nx+mat[7]*ny+mat[8]*nz;
        const light=.34*right-.69*down+.63*forward;
        a[i+3]=.84+.23*light+.065*forward;
        a[i+4]=forward;
      }
      const W=this.w,H=this.h,depth=this.z,ink=this.ink,tags=this.tag;
      for(let i=0;i<f.length;i+=3){
        const p=f[i]*7,q=f[i+1]*7,t=f[i+2]*7;
        if(a[p+4]<0&&a[q+4]<0&&a[t+4]<0)continue;
        const x0=a[p],y0=a[p+1],x1=a[q],y1=a[q+1],x2=a[t],y2=a[t+1];
        const xMin=Math.max(0,Math.ceil(Math.min(x0,x1,x2))), xMax=Math.min(W-1,Math.floor(Math.max(x0,x1,x2)));
        const yMin=Math.max(0,Math.ceil(Math.min(y0,y1,y2))), yMax=Math.min(H-1,Math.floor(Math.max(y0,y1,y2)));
        if(xMax<xMin||yMax<yMin)continue;
        const d=(x1-x0)*(y2-y0)-(y1-y0)*(x2-x0);
        if(Math.abs(d)<.00001)continue;
        const ux=(y2-y0)/d,uy=(x0-x2)/d,vx=(y0-y1)/d,vy=(x1-x0)/d;
        const z0=a[p+2],zu=a[q+2]-z0,zv=a[t+2]-z0;
        const l0=a[p+3],lu=a[q+3]-l0,lv=a[t+3]-l0;
        const col=v[p+6],r=col>>16,g=(col>>8)&255,b=col&255;
        for(let y=yMin;y<=yMax;y++){
          let u=(xMin-x0)*ux+(y-y0)*uy, vv=(xMin-x0)*vx+(y-y0)*vy;
          let j=y*W+xMin;
          for(let x=xMin;x<=xMax;x++,j++,u+=ux,vv+=vx){
            if(u<-.0001||vv<-.0001||u+vv>1.0001)continue;
            const z=z0+zu*u+zv*vv;
            if(z<depth[j])continue;
            depth[j]=z;
            const l=l0+lu*u+lv*vv;
            const highlight=Math.max(0,l-1.01)*82;
            ink[j]=(Math.min(255,r*l+highlight+4)<<16)|(Math.min(255,g*l+highlight+1)<<8)|Math.min(255,b*l+highlight);
            tags[j]=tag;
          }
        }
      }
    }
    finish(fast=false,focus=0){
      const {w,h,z,tag,ink,k}=this, out=this.buffer.data;
      const step=Math.max(1,Math.round(k*.009)),a=step*w, reach=Math.max(3,Math.round(k*.085));
      const far=reach*w, edge=step*4+.006*k;
      for(let j=0,i=0;j<w*h;j++,i+=4){
        const id=tag[j];
        if(!id){out[i+3]=0;continue;}
        const n=z[j],l=n-z[j-step],r=n-z[j+step],t=n-z[j-a],b=n-z[j+a];
        const dif=Math.max(l,r,t,b);
        const seam=id!==tag[j-step]||id!==tag[j-a];
        let pen=dif>edge?.62:(seam?.38:0);
        if(!fast){
          if(dif>edge*2.8) pen=.78;
          else if(Math.max(l+r,t+b)>step*1.45)pen=Math.max(pen,.28);
        }
        let shade=0;
        if(!fast){
          const D=k*.48;
          const S=z[j-reach]-n,E=z[j+reach]-n,N=z[j-far]-n,B=z[j+far]-n;
          shade=((S>reach&&S<D?1:0)+(E>reach&&E<D?1:0)+(N>reach&&N<D?1:0)+(B>reach&&B<D?1:0))*.055;
        }
        const fade=focus&&id>1&&id!==focus?.52:0;
        const color=ink[j],val=(1-pen)*(1-shade)*(1-fade);
        out[i]=(color>>16)*val+pen*92+fade*231*(1-pen);
        out[i+1]=((color>>8)&255)*val+pen*64+fade*227*(1-pen);
        out[i+2]=(color&255)*val+pen*46+fade*210*(1-pen);
        out[i+3]=255;
      }
      this.pen.putImageData(this.buffer,0,0);
      return this.layer;
    }
    pick(x,y){
      return this.tag[Math.floor(y)*this.w+Math.floor(x)]||0;
    }
  }
  return {mesh,Renderer};
})();
