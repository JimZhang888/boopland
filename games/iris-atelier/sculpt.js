/* Geometry and materials for the observatory doll. Units are centimetres.
   X is viewer right, Y is up and Z points out of the face. */
'use strict';
function createStudio() {
  const T = THREE, V = T.Vector3;
  const {sin, cos, PI, pow, abs, max, min, sqrt, exp} = Math, TAU = PI*2;
  const clamp = v => max(0, min(1, v));
  const mix = (a,b,t) => a+(b-a)*t;
  const smooth = (a,b,t) => { const c = clamp((t-a)/(b-a)); return c*c*(3-2*c); };
  const rgb = hex => [hex>>16, hex>>8 & 255, hex & 255].map(c=>c/255);
  const blend = (a,b,t) => a.map((v,i) => mix(v,b[i],t));
  const scale = (a,t) => a.map(v=>v*t);
  const color = c => typeof c === 'number' ? rgb(c) : c;
  const group = (parent,x=0,y=0,z=0)=>{
    const g = new T.Group();
    if(parent)parent.add(g);
    g.position.set(x,y,z);
    return g;
  };
  const vertexShader = `
    attribute vec3 paint;
    attribute float stroke;
    varying vec3 ink;
    varying vec3 N;
    varying vec2 st;
    varying vec3 pos;
    void main(){
      N = normalize(normalMatrix * normal);
      ink = paint;
      pos = position;
      st = uv;
      vec4 p = modelViewMatrix * vec4(position,1.);
      #ifdef LINE
        p.xyz += N * stroke;
        p.z -= stroke * .32;
      #endif
      gl_Position = projectionMatrix * p;
    }`;
  const fragmentShader = `
    varying vec3 ink;
    varying vec3 N;
    varying vec3 pos;
    varying vec2 st;
    #ifdef FACE
      uniform sampler2D makeup;
    #endif
    void main(){
      vec3 n = normalize(N);
      if (!gl_FrontFacing) n = -n;
      vec3 l = normalize(vec3(-.48,.76,.52));
      float d = dot(n,l);
      float edge = 1. - max(n.z,0.);
      float rim = smoothstep(.58,1.,edge);
      vec3 c = ink;
      #if defined(LINE)
        c = mix(vec3(.094,.065,.165),c*vec3(.56,.39,.51),.76);
      #elif defined(FACE) || defined(SKIN)
        #ifdef FACE
          if(pos.z>0. && pos.y<167.) {
            c = texture2D(makeup,vec2(.5+pos.x/20.,(pos.y-146.)/22.)).rgb;
          }
        #endif
        float sh = 1.-smoothstep(-.28,-.03,d);
        #ifdef FACE
          sh *= 1.-smoothstep(.24,.76,n.z)*.91;
        #endif
        c = c * (vec3(1.)-sh*vec3(.054,.166,.157)) + max(d,0.)*vec3(.012,.021,.021);
        c += rim * vec3(.045,.026,.009);
      #elif defined(METAL)
        float f = dot(n, normalize(vec3(-.32,.82,.74)));
        c *= .64 + .29*smoothstep(-.4,.04,d) + .12*d;
        c += vec3(.25,.27,.29) * (smoothstep(.69,.8,f)+.7*smoothstep(.58,.67,-f));
        c += vec3(.34,.39,.47)*smoothstep(.965,1.,f)+rim*.16;
      #elif defined(JEWEL)
        c *= .73+.25*sin(n.y*8.)+.16*d;
        c += vec3(.12,.5,.4)*pow(max(0.,-n.y),2.)+rim*.35;
        c += .8*pow(max(0.,dot(n,normalize(vec3(-.34,.58,1.)))),32.);
      #elif defined(HAIR)
        float s = smoothstep(-.17,-.055,d);
        c *= mix(vec3(.705,.685,.857),vec3(.966,.971,.995),s)+.074*d;
        float band = abs(n.y-.24+.085*n.x);
        float streak = .61+.29*sin(34.*st.x+9.*st.y)+.16*cos(83.*st.x-12.*st.y);
        c += vec3(.23,.215,.174) * (1.-smoothstep(.018,.11,band)) * streak * smoothstep(.05,.44,d);
        c += vec3(.185,.193,.225)*rim*smoothstep(-.7,.55,n.y) + vec3(.07,.079,.08)*pow(max(0.,d),4.);
      #elif !defined(FLAT)
        float s = smoothstep(-.13,-.018,d);
        c *= mix(vec3(.69,.695,.814),vec3(.968,.966,.982),s)+.086*d;
        c += vec3(.045,.06,.071)*pow(max(.0,d),6.)+
             rim*vec3(.098,.128,.15)*smoothstep(-.9,.33,n.y);
      #endif
      gl_FragColor = vec4(c,1.);
    }`;
  const types = {}, batches = new Map();
  function material(type,map) {
    if(!types[type])types[type]=new T.ShaderMaterial({
      defines:{[type]:1}, uniforms:map ? {makeup:{value:map}}:{},
      vertexShader,fragmentShader,side:type==='LINE'?T.BackSide:T.DoubleSide
    });
    return types[type];
  }

  // Accumulate static parts in the local frame of their animated parent.
  // Each frame then needs at most one draw per material and one for contours.
  function put(parent,g,c,type,width) {
    if(!batches.has(parent))batches.set(parent,{});
    const batch=batches.get(parent);
    const {position,normal,uv}=g.attributes;
    const paint=typeof c==='function' ? c : color(c);
    const data=batch[type]??={pos:[],norm:[],uv:[],paint:[],stroke:[],idx:[]};
    const offset=data.pos.length/3;
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),y=position.getY(i),z=position.getZ(i),u=uv.getX(i),v=uv.getY(i);
      data.pos.push(x,y,z);
      data.norm.push(normal.getX(i),normal.getY(i),normal.getZ(i));
      data.uv.push(u,v);
      data.paint.push(...(typeof c==='function'?paint(u,v,x,y,z):paint));
      data.stroke.push(width);
    }
    for(let i=0;i<(g.index?.count??position.count);i++)data.idx.push(offset+(g.index?g.index.getX(i):i));
    g.dispose();
  }
  function finish(){
    function geom(d){
      const g=new T.BufferGeometry();
      for(const [attr,arr,size] of [['position',d.pos,3],['normal',d.norm,3],['uv',d.uv,2],['paint',d.paint,3],['stroke',d.stroke,1]])
        g.setAttribute(attr,new T.Float32BufferAttribute(arr,size));
      g.setIndex(d.idx);
      return g;
    }
    for(const [parent,batch] of batches){
      const lines={pos:[],norm:[],uv:[],paint:[],stroke:[],idx:[]};
      for (const [type,d] of Object.entries(batch)) {
        const mesh=new T.Mesh(geom(d),material(type));
        parent.add(mesh);
        const off=lines.stroke.length;
        for(let i=0;i<d.idx.length;i+=3){
          if(d.stroke[d.idx[i]]>0)lines.idx.push(d.idx[i]+off,d.idx[i+1]+off,d.idx[i+2]+off);
        }
        if(lines.idx.length && d.stroke.some(w=>w>0)){
          for(const k of ['pos','norm','uv','paint','stroke'])lines[k]=lines[k].concat(d[k]);
        }
      }
      if(lines.idx.length)parent.add(new T.Mesh(geom(lines),material('LINE')));
    }
    batches.clear();
  }
  function grid(parent,w,h,fn,c,type='CLOTH',width=.06,flip=true,loop=true) {
    const p=[],uv=[],idx=[];
    for(let j=0;j<=h;j++){
      for(let i=0;i<=w;i++){
        const a=j*(w+1)+i, b=a+w+1;
        p.push(...fn(i/w,j/h,j));
        uv.push(i/w,j/h);
        if(j<h && i<w){
          if(flip)idx.push(a,b,a+1,b,b+1,a+1);
          else idx.push(a,a+1,b,b,a+1,b+1);
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setIndex(idx);
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.computeVertexNormals();
    if(loop){
      const n=g.attributes.normal;
      for(let j=0;j<=h;j++){
        const a=j*(w+1),b=a+w;
        const dir=new V().fromBufferAttribute(n,a).add(new V().fromBufferAttribute(n,b)).normalize();
        for(const i of [a,b])n.setXYZ(i,dir.x,dir.y,dir.z);
      }
    }
    put(parent,g,c,type,width);
  }
  // Chord sets are interpolated in parameter space to keep seams aligned.
  function curve(rows,t){
    const q=clamp(t)*(rows.length-1), i=min(Math.floor(q),rows.length-2), v=q-i;
    const a=rows[max(i-1,0)],b=rows[i],c=rows[i+1],d=rows[min(i+2,rows.length-1)];
    return b.map((x,k)=>x+.5*v*((c[k]-a[k])+v*((2*a[k]-5*x+4*c[k]-d[k])+v*(3*(x-c[k])+d[k]-a[k]))));
  }
  function loft(parent,rows,c,type='CLOTH',width=.062,transform=null,w=38,steps=4){
    // Rows are height, horizontal radius, depth radius, x and z, top first.
    const r=rows.map(([y,rx,rz,x=0,z=0])=>[y,rx,rz,x,z]);
    const h=(rows.length-1)*steps;
    const sections=Array.from({length:h+1},(_,i)=>curve(r,i/h));
    grid(parent,w,h,(u,v,j)=>{
      const [y,rx,rz,x,z]=sections[j], a=u*TAU;
      const p=[x+max(.003,rx)*sin(a),y,z+max(.003,rz)*cos(a)];
      return transform ? transform(p,a,v,sections[j]) : p;
    },c,type,width);
  }
  function ell(parent,p,r,c,type='CLOTH',width=.04,rot=[0,0,0],segments=24){
    const g=new T.SphereGeometry(1,segments,Math.ceil(segments*.63));
    g.scale(...r);
    g.rotateX(rot[0]);g.rotateY(rot[1]);g.rotateZ(rot[2]);
    g.translate(...p);
    put(parent,g,c,type,width);
  }
  function tube(parent,pts,r,c,type='CLOTH',w=8,steps=4,closed=false){
    const path=new T.CatmullRomCurve3(pts.map(p=>new V(...p)),closed,'catmullrom',.5);
    const h=pts.length*steps;
    const g=new T.TubeGeometry(path,h,r,w,closed);
    put(parent,g,c,type,0);
  }
  function loop(parent,fn,r,c,type='METAL',n=36,w=6){
    tube(parent,Array.from({length:n},(_,i)=>fn(i*TAU/n)),r,c,type,w,2,true);
  }
  // Loft a lenticular cross-section along a spline with artist-controlled roll.
  function lock(parent,rows,c,type='HAIR',width=.048,w=16,steps=5){
    const h=steps*(rows.length-1);
    const path=Array.from({length:h+1},(_,j)=>curve(rows,j/h));
    const frames=path.map((p,i)=>{
      const t=new V(...path[min(h,i+1)]).sub(new V(...path[max(i-1,0)])).normalize();
      const a=new V(cos(p[5]||0),0,-sin(p[5]||0));
      const b=t.clone().cross(a).normalize();
      a.crossVectors(b,t).normalize();
      return [a.multiplyScalar(max(.009,p[3])),b.multiplyScalar(max(.007,p[4]))];
    });
    grid(parent,w,h,(u,v,j)=>{
      const p=path[j], [a,b]=frames[j], x=sin(TAU*u), z=cos(TAU*u);
      return [p[0]+a.x*x+b.x*z,p[1]+a.y*x+b.y*z,p[2]+a.z*x+b.z*z];
    },c,type,width);
  }
  function star(parent,p,rx,ry,c=0xfad788,spin=0,tilt=0,points=4){
    const pos=[],idx=[];
    for(let i=0;i<points*2;i++){
      const a=i*PI/points+spin,r=i%2?.34:1;
      pos.push(rx*r*sin(a),ry*r*cos(a),0);
      idx.push(points*2,(i+1)%(points*2),i);
    }
    pos.push(0,0,rx*.39);
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(pos.length/3*2),2));
    g.setIndex(idx);
    g.rotateY(tilt);g.translate(...p);
    const facets=g.toNonIndexed();
    facets.computeVertexNormals();
    put(parent,facets,c,'METAL',0);
    g.dispose();
  }
  const gold=0xeeb766, pale=0xffe09b, pearl=0xfff9f2, night=0x1d2347, blue=0x354784, ice=0xbce8fa, teal=0x32c9df, skin=0xffe3d5;
  return {T,V,TAU,clamp,mix,smooth,rgb,blend,scale,group,material,grid,loft,ell,tube,loop,lock,star,curve,finish,
          gold,pale,pearl,night,blue,ice,teal,skin};
}
