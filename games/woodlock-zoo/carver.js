/* A small orthographic renderer for carved toys. The same depth and piece
   buffers serve painting and picking, including when WebGL is unavailable. */
(() => {
  'use strict';
  const {sin,cos,hypot,PI}=Math, TAU=PI*2;
  const cache=new Map();
  function shape(key,make){
    if(cache.has(key))return cache.get(key);
    const points=[],faces=[];
    const vertex=(x,y,z,a,b,c)=>{
      const length=hypot(a,b,c)||1;
      points.push(x,y,z,a/length,b/length,c/length);
    };
    const patch=(nx,ny,point)=>{
      for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
        let k=points.length/6;
        point(i,j);
        if(i&&j)faces.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1);
      }
    };
    make(patch,vertex);
    const result={v:new Float32Array(points),f:new Uint16Array(faces)};
    cache.set(key,result);
    return result;
  }
  function bevel(w,h,d,r){
    const halves=[w/2,h/2,d/2];
    r=Math.min(r,...halves);
    return shape('b'+[w,h,d,r],(patch,point)=>{
      const band = r>.23 ? [-1,-.4142,0,0,.4142,1] : [-1,0,0,1];
      const n=band.length-1;
      for(let i=0;i<3;i++)for(const sign of [-1,1]){
        const j=(i+1)%3,k=(i+2)%3;
        patch(n,n,(a,b)=>{
          let dir=[0,0,0],side=[0,0,0];
          dir[i]=side[i]=sign;
          dir[j]=sign*band[a];dir[k]=band[b];
          side[j]=sign*(a>n/2?1:-1);side[k]=b>n/2?1:-1;
          const length=hypot(...dir);
          const pos=side.map((s,t)=>s*(halves[t]-r)+r*dir[t]/length);
          point(...pos,...dir);
        });
      }
    });
  }
  function oval(w,h,d){
    return shape('o'+[w,h,d],(patch,point)=>{
      const m=Math.max(w,h,d)>.75?20:12;
      patch(m,m/2,(i,j)=>{
        let t=i*TAU/m,p=j*TAU/m-PI/2;
        const x=cos(p)*cos(t),y=sin(p),z=-cos(p)*sin(t);
        point(w*x/2,h*y/2,d*z/2,x/w,y/h,z/d);
      });
    });
  }
  function medallion(size){
    return shape('s'+size,(patch,point)=>{
      // Folded, bevelled five-point star. Polar order is counter-clockwise.
      patch(10,4,(i,j)=>{
        const a=i*PI/5,x=-sin(a),y=cos(a),r=(i%2?.225:.468)*size;
        if(j===0)point(0,0,-.04,0,0,-1);
        else if(j===1)point(x*r,y*r,-.04,x,y,-.1);
        else if(j===2)point(x*r,y*r,.047,x,y,.18);
        else if(j===3)point(x*r*.86,y*r*.86,.079,x*.25,y*.25,.9);
        else point(0,0,.11,0,0,1);
      });
    });
  }
  // Rounded turned edge, axis along y.
  function disk(w,h,d,r){
    return shape('d'+[w,h,d,r],(patch,point)=>{
      r=Math.min(r,h/2,w/2,d/2);
      const m=w>5?72:24;
      const contour=[[0,-h/2,0,-1],[-r,-h/2,0,-1],[-.293*r,-h/2+.293*r,.707,-.707],[0,-h/2+r,1,0],
        [0,h/2-r,1,0],[-.293*r,h/2-.293*r,.707,.707],[-r,h/2,0,1],[0,h/2,0,1]];
      patch(m,7,(i,j)=>{
        let t=i*TAU/m,[s,y,a,b]=contour[j],x=cos(t),z=-sin(t);
        if(j===0||j===7)x=z=0;
        point(x*(w/2+s),y,z*(d/2+s),a*x,b,a*z);
      });
    });
  }
  function rot(rx=0,ry=0,rz=0){
    const a=cos(rx),b=sin(rx),c=cos(ry),d=sin(ry),e=cos(rz),f=sin(rz);
    return [c*e,b*d*e-a*f,a*d*e+b*f,c*f,b*d*f+a*e,a*d*f-b*e,-d,b*c,a*c];
  }
  function transform(matrix,x,y,z){
    return [matrix[0]*x+matrix[1]*y+matrix[2]*z,matrix[3]*x+matrix[4]*y+matrix[5]*z,matrix[6]*x+matrix[7]*y+matrix[8]*z];
  }
  class Sculpture {
    constructor(){this.objects=[];this.group=-1;this.tag=''}
    add({v,f},colour,x,y,z,rotation=[],grain=0){
      const rgb=parseInt(colour.slice(1),16), m=rot(...rotation);
      const data=new Float32Array(v.length/6*8);
      for(let k=0,p=0;k<v.length;k+=6,p+=8){
        data.set(transform(m,v[k],v[k+1],v[k+2]),p);
        data.set(transform(m,v[k+3],v[k+4],v[k+5]),p+3);
        const a=v[k+grain%3],b=v[k+(grain+1)%3],c=v[k+(grain+2)%3];
        data[p+6]=(a+.08*c)*64;
        data[p+7]=(b+1.08*c)*91;
      }
      this.objects.push({x,y,z,data,f,grain:grain<3,r:rgb>>16,g:rgb>>8&255,b:rgb&255,
        id:this.group,tag:this.tag,off:(127*this.objects.length)%509});
    }
    box(c,x,y,z,w,h,d,r=.08,m,g){this.add(bevel(w,h,d,r),c,x,y,z,m,g)}
    star(c,x,y,z,s){this.add(medallion(s),c,x,y,z,[],3)}
    egg(c,x,y,z,w,h,d,m,g){this.add(oval(w,h,d),c,x,y,z,m,g)}
    wheel(c,x,y,z,w,h,d,r=.06,m,g){this.add(disk(w,h,d,r),c,x,y,z,m,g)}
  }
  // Tapered annual rings, figured grain and scattered graphite flecks.
  const grain=new Int8Array(512*512);
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    const u=x*TAU/512,v=y*TAU/512;
    const knot=sin(v*4+sin(u*2)*.6)+.43*cos(u*3-v*5)+.6*cos(3*u+v);
    const t=33*v+knot*1.25+sin(u)*2+sin(8*u+.18*v)*.25;
    const vein=Math.max(0,cos(t+.72*sin(t*.63)))**16;
    grain[y*512+x]=Math.round(3.4*sin(.39*t)+2.1*sin(2.4*t)+2*sin(4.7*t)-vein*(10+4*cos(2*u+v))+3*sin(3*v+u)+5*Math.sin(231*x+179*y)*sin(x*70+y*31));
  }
  class View {
    constructor(){
      this.image=document.createElement('canvas');
      this.ctx=this.image.getContext('2d');
      this.projected=new Float32Array(7*700);
    }
    setCamera(yaw,pitch,focus){
      const a=cos(yaw),b=sin(yaw),c=cos(pitch),d=sin(pitch);
      this.camera=[a,0,-b,b*d,-c,a*d,c*b,d,c*a];this.focus=focus;
    }
    project(x,y,z){
      const [a,b]=transform(this.camera,x,y-this.focus,z);
      return [a,b];
    }
    pick(x,y){
      const u=Math.floor(x*this.scale+this.w/2),v=Math.floor(y*this.scale+this.h/2);
      return (u>=0&&v>=0&&u<this.w&&v<this.h)?this.id[v*this.w+u]:-1;
    }
    paint(objects,span,pixels,offsets,options={}){
      const {camera:M,focus}=this;
      const shadowPass=!!options.shadowPass;
      if(!shadowPass){
        this.shadow??=new View();
        this.shadow.setCamera(Math.atan2(-M[2],M[0])-.84,1.01,focus);
        this.shadow.paint(objects,[19,19],Math.min(pixels*.85,options.fast?20:47),offsets,{...options,shadowPass:true});
      }
      let w=Math.ceil(span[0]*pixels),h=Math.ceil(span[1]*pixels);
      if(w!==this.w||h!==this.h){
        this.w=this.image.width=w;this.h=this.image.height=h;
        this.depth=new Float32Array(w*h);
        this.id=new Int8Array(w*h);
        this.data=this.ctx.createImageData(w,h);
        this.colours=new Uint32Array(this.data.data.buffer);
      }
      this.scale=pixels;
      const {depth,id,colours,projected:t}=this;
      depth.fill(-1000);id.fill(-2);colours.fill(0);
      for(let index=0;index<objects.length;index++){
        const part=objects[index],key=part.id;
        if(options.cut ? (key===-1 || part.tag==='cap') : part.tag==='tooth') continue;
        const {data:v,f,off}=part;
        let x=part.x,y=part.y,z=part.z;
        if(key>=0){
          if(key%3===0)x+=offsets[key];
          if(key%3===1)y+=offsets[key];
          if(key%3===2)z+=offsets[key];
        }
        const anim=options.pose?.(part);
        const R=anim&&rot(...anim.r);
        if(anim){
          const p=anim.p;
          const delta=transform(R,x-p[0],y-p[1],z-p[2]);
          x=delta[0]+p[0];y=delta[1]+p[1];z=delta[2]+p[2];
        }
        if(key!==-3)y+=options.hop||0;
        y-=focus;
        const ox=w*.5+pixels*(x*M[0]+z*M[2]);
        const oy=h*.5+pixels*(x*M[3]+y*M[4]+z*M[5]);
        const oz=x*M[6]+y*M[7]+z*M[8];
        for(let i=0,p=0;i<v.length;i+=8,p+=6){
          let a=v[i],b=v[i+1],c=v[i+2],d=v[i+3],e=v[i+4],g=v[i+5];
          if(R){
            [a,b,c]=transform(R,a,b,c); [d,e,g]=transform(R,d,e,g);
          }
          t[p]=ox+pixels*(M[0]*a+M[2]*c);
          t[p+1]=oy+pixels*(M[3]*a+M[4]*b+M[5]*c);
          t[p+2]=oz+M[6]*a+M[7]*b+M[8]*c;
          if(shadowPass)continue;
          const nx=M[0]*d+M[2]*g,nz=M[6]*d+M[7]*e+M[8]*g;
          const light=-.43*nx+.77*e+.45*nz, sheen=-.31*nx+.48*e+.84*nz;
          t[p+3]=.85+.157*light+.037*e+.04*Math.max(0,light)+.074*Math.max(0,1-nz*3)
            +.066*Math.max(0,sheen*7-6);
          t[p+4]=v[i+6];t[p+5]=v[i+7];
        }
        let {r,g,b}=part;
        if(options.cut&&key>=0&&options.focusPair&&!options.focusPair.includes(key)){
          r=154+r*.32;g=146+g*.32;b=136+b*.32;
        }
        if(options.hit===key){r=252;g=g*.43+22;b=b*.49+34}
        const textured=part.grain;
        for(let i=0;i<f.length;i+=3){
          const a=6*f[i],j=6*f[i+1],k=6*f[i+2];
          const ax=t[a],ay=t[a+1],bx=t[j],by=t[j+1],cx=t[k],cy=t[k+1];
          const dx=bx-ax,dy=by-ay,ex=cx-ax,ey=cy-ay,det=dx*ey-dy*ex;
          if(det>=-.00001)continue;
          const x1=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),x2=Math.min(w-1,Math.floor(Math.max(ax,bx,cx)));
          const y1=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y2=Math.min(h-1,Math.floor(Math.max(ay,by,cy)));
          const du=ey/det,dv=-dy/det,su=-ex/det,sv=dx/det;
          const za=t[a+2],zu=t[j+2]-za,zv=t[k+2]-za,la=t[a+3],lu=t[j+3]-la,lv=t[k+3]-la;
          const ua=t[a+4]+off,uu=t[j+4]-t[a+4],uv=t[k+4]-t[a+4];
          const va=t[a+5]+off,vu=t[j+5]-t[a+5],vv=t[k+5]-t[a+5];
          for(let py=y1;py<=y2;py++){
            let u=(x1-ax)*du+(py-ay)*su,vv1=(x1-ax)*dv+(py-ay)*sv;
            let adr=py*w+x1;
            for(let px=x1;px<=x2;px++,adr++,u+=du,vv1+=dv){
              if(u<-.00005||vv1<-.00005||u+vv1>1.00005)continue;
              const z0=za+zu*u+zv*vv1;
              if(depth[adr]>=z0)continue;
              depth[adr]=z0;id[adr]=key;
              if(shadowPass)continue;
              const value=la+lu*u+lv*vv1;
              const pattern=textured?grain[(((va+vu*u+vv*vv1)&511)<<9)+((ua+uu*u+uv*vv1)&511)]:0;
              const shine=Math.max(0,(value-1.03)*49),tone=shine+pattern;
              colours[adr]=0xff000000|Math.min(255,Math.max(0,r*value+tone+9*(1-value)))|
                Math.min(255,Math.max(0,g*value+tone))<<8|Math.min(255,Math.max(0,b*value+tone-9*(1-value)))<<16;
            }
          }
        }
      }
      if(shadowPass)return;
      this.finish(options);
      this.ctx.putImageData(this.data,0,0);
      return this.image;
    }
    finish({selected=-10,hit=-10,fast=false}){
      // Short-range ambient shadow and pencil lines at the seams.
      const {id,depth:z,w,scale:s,data:{data:c}}=this;
      const ring=Math.max(1,Math.round(.034*s)),edge=Math.max(1,Math.round(s*.012));
      const dists=[],heights=[];
      const sm=this.shadow;
      let a,b,g,points,ratio;
      if(sm){
        const basis=i=>{
          const L=sm.camera,M=this.camera;
          return [0,3,6].map(j=>L[i]*M[j]+L[i+1]*M[j+1]+L[i+2]*M[j+2]);
        }
        a=basis(0);b=basis(3);g=basis(6);ratio=sm.scale;
        points=[];
        for(let j=0;j<(fast?5:17);j++){
          const phi=j*2.4,r=Math.sqrt(j)*.038*ratio;
          points.push(Math.round(cos(phi)*r)+Math.round(sin(phi)*r)*sm.w);
        }
      }
      const count=fast?6:16;
      for(let j=0;j<count;j++){
        const angle=j*2.39996,len=(.035+.42*(j/count)**1.5);
        dists.push(Math.round(cos(angle)*len*s)+w*Math.round(sin(angle)*len*s));
        heights.push(len*1.25);
      }
      for(let n=0;n<z.length;n++){
        const key=id[n];if(key===-2)continue;
        const p=n*4,d=z[n];
        if((key===selected||key===hit) && key>=0 && (id[n-ring]!==key||id[n+ring]!==key||id[n-ring*w]!==key||id[n+ring*w]!==key)){
          c[p]=255;c[p+1]=key===hit?130:239;c[p+2]=key===hit?95:146;
          continue;
        }
        let dark=0;
        for(let j=0;j<count;j++){
          const h=z[n+dists[j]]-d-heights[j];
          if(h>0&&h<3.2)dark+=(1-h*.26);
        }
        const contour=d-z[n-edge]>.38||d-z[n+edge]>.38||d-z[n-w*edge]>.38||d-z[n+w*edge]>.38;
        let cast=0;
        if(sm){
          const x=(n%w-w/2)/s,y=(Math.floor(n/w)-this.h/2)/s;
          const qx=Math.round(sm.w*.5+ratio*(a[0]*x+a[1]*y+a[2]*d));
          const qy=Math.round(sm.h*.5+ratio*(b[0]*x+b[1]*y+b[2]*d));
          const q=qx+qy*sm.w, zd=g[0]*x+g[1]*y+g[2]*d+.115;
          for(let j=0;j<points.length;j++){
            const delta=sm.depth[q+points[j]]-zd;
            if(delta>0)cast+=1/(1+.19*delta);
          }
          cast=cast/points.length;
        }
        const shade=1-.69*dark/count-.24*cast;
        const mul=contour?.61*shade:shade;
        const ink=contour?1-mul:0;
        c[p]=c[p]*mul+ink*89+cast*14;c[p+1]=c[p+1]*mul+ink*52;c[p+2]=c[p+2]*mul+ink*32-cast*5;
      }
    }
  }
  window.Carver={Sculpture,View};
})();
