/* The water is a stack of overlapping closed films. Full films (not adjacent
   annuli) keep the compressed edges covered even at a new drop's singularity. */
const Marbling = (() => {
  'use strict';
  const W = 400, H = 210, LIMIT = 160, STEPS = 288, radii = [13,24,39];
  // The sixth tone is the unpainted bath. Pigments in a stroke retain their
  // palette, so switching the paint box doesn't recolour existing work.
  const palettes = [
    ['#216c70','#df6446','#efb03e','#fff0cd','#81b8a5','#fae2b8'],
    ['#335787','#66b7ba','#eda451','#fff5dc','#97d4cc','#c9e7dc'],
    ['#923c50','#d9817b','#f3bc73','#fff2dc','#689386','#ffe3d8'],
    ['#304b6e','#805e93','#df975c','#fff3c9','#8aafcb','#acc5cd'],
    ['#365f54','#89a367','#ef9c41','#f9efbf','#c4ce84','#e6e5bf'],
    ['#653954','#cb5b49','#f19865','#ffecc1','#379294','#fdd9ac']
  ];
  const starters = [0,1,2,3,4,5,1,0,0];
  const blank = starters.length - 1;
  const curve = new Float32Array(1025);
  for(let i=0;i<=1024;i++) {
    curve[i]=Math.exp(-i/190)*(1-i/1024);
  }
  const sq = a => a*a;
  const paint = (p,c) => palettes[p][c];
  function circle(x,y,r,color,distort) {
    const n = Math.max(48, Math.ceil(5.6*r)), points = new Float32Array(n*2);
    for(let i=0;i<n;i++) {
      const a=i*2*Math.PI/n;
      let u=x+r*Math.cos(a), v=y+r*Math.sin(a);
      if(distort) [u,v]=distort(u,v);
      points[2*i]=u; points[2*i+1]=v;
    }
    const film={points,color};
    refine(film,3400);
    return film;
  }
  // Refine stretched contours, collapse redundant samples in compressed lines.
  // Bound both per-layer and overall work. Reuse the temporary buffer.
  const scratch = new Float32Array(3600*2);
  function refine(film,max) {
    const a=film.points;
    let count=0, x=a[a.length-2], y=a[a.length-1], length=0;
    for(let i=0;i<a.length;i+=2) {
      length+=Math.sqrt(sq(a[i]-x)+sq(a[i+1]-y)); x=a[i];y=a[i+1];
    }
    const step=Math.max(1.75,length*1.66/max);
    let minX=Infinity,maxX=-Infinity,minY=Infinity,maxY=-Infinity;
    for(let i=0;i<a.length;i+=2) {
      const dx=a[i]-x,dy=a[i+1]-y,d=Math.sqrt(dx*dx+dy*dy);
      if (d<step*.43 && i+2<a.length) continue;
      const n=Math.ceil(d/step);
      for(let j=1;j<=n;j++){
        if(count>=scratch.length) break;
        scratch[count++]=x+dx*j/n; scratch[count++]=y+dy*j/n;
      }
      x=a[i];y=a[i+1];
      if(x<minX) minX=x;if(x>maxX) maxX=x;
      if(y<minY) minY=y;if(y>maxY) maxY=y;
    }
    if(count>=6 && count<=max*2) {
      film.points=scratch.slice(0,count);
    } else if(count>max*2) {
      // Use the entire original contour when there are too many short edges.
      const m=Math.min(a.length/2,max);
      const b=new Float32Array(m*2);
      for(let j=0;j<m;j++){
        const k=Math.floor(j/m*a.length*.5)*2;
        b[2*j]=a[k]; b[2*j+1]=a[k+1];
      }
      film.points=b;
    }
    Object.assign(film,{minX,maxX,minY,maxY});
  }
  function copy(bath) {
    return {paper:bath.paper, films:bath.films.map(f=>({...f,points:f.points.slice()}))};
  }
  function budget(bath) { return Math.min(3400,Math.floor(110000/Math.max(1,bath.films.length))); }

  // Conservation of area: every old radius d is pushed to sqrt(d²+r²).
  function drop(bath,x,y,r,color) {
    const max=budget(bath);
    for (const film of bath.films) {
      const a=film.points;
      for(let i=0;i<a.length;i+=2){
        const dx=a[i]-x,dy=a[i+1]-y,d2=dx*dx+dy*dy;
        const k=Math.sqrt(1+r*r/Math.max(.000001,d2));
        a[i]=x+dx*k; a[i+1]=y+dy*k;
      }
      refine(film,max);
    }
    bath.films.push(circle(x,y,r,color));
  }
  // A series of local smooth displacements; each step travels at most 6 units.
  // Five narrow currents on the rake draw parallel feather barbs.
  function sweep(bath,mode,size,x,y,u,v,dir,refit=true,counter=false) {
    const dx=u-x,dy=v-y,d=Math.sqrt(dx*dx+dy*dy);
    const scale=[.72,1,1.38][size], pitch=21*scale;
    const spin=mode===2, rake=mode===1;
    if(!spin && !d) return;
    const reach=(spin?97:rake?80:78)*scale, norm=1024/(reach*reach);
    const max=budget(bath);
    const strength=(d>0 ? d*.028 : 3.48)*dir;
    for(const film of bath.films){
      if(film.maxX<x-reach || film.minX>x+reach || film.maxY<y-reach || film.minY>y+reach) continue;
      const a=film.points;
      let touched=false;
      for(let i=0;i<a.length;i+=2) {
        const rx=a[i]-x, ry=a[i+1]-y;
        const d2=(rx*rx+ry*ry)*norm;
        if(d2>=1024) continue;
        const index=d2|0;
        let k=curve[index]+(d2-index)*(curve[index+1]-curve[index]);
        if(spin){
          const angle=k*strength, sin=Math.sin(angle),cos=Math.cos(angle);
          a[i]=x+rx*cos-ry*sin;
          a[i+1]=y+rx*sin+ry*cos;
        } else {
          if(rake) {
            const cross=(rx*dy-ry*dx)/d/pitch, along=(rx*dx+ry*dy)/d/pitch;
            const tooth=Math.round(cross);
            if(Math.abs(tooth)>2) continue;
            const t=along*along*91+sq(cross-tooth)*4000;
            if(t>=1024) continue;
            const j=t|0;
            // In the weaving rake the two inner tines drive a countercurrent.
            // The broad background drift stays continuous across tooth edges.
            const sign=counter&&Math.abs(tooth)===1?-1:1;
            k=(.08*k+sign*.68*(curve[j]+(t-j)*(curve[j+1]-curve[j])))*(1-Math.abs(tooth)*.062);
          } else k*=.90;
          a[i]+=dx*k; a[i+1]+=dy*k;
        }
        touched=true;
      }
      if(touched && refit) refine(film,max);
      else if(touched){
        film.minX-=6;film.maxX+=6;film.minY-=6;film.maxY+=6;
      }
    }
  }
  function segment(bath,act,i) {
    const p=act.p;
    sweep(bath,act.m,act.s,p[i-2],p[i-1],p[i],p[i+1],act.d,i%6===0,act.counter);
  }
  function apply(bath,a,amount=1) {
    const [x,y]=a.p;
    if(a.p.length===2) {
      if(a.m===2) sweep(bath,2,a.s,x,y,x,y,amount*a.d);
      else drop(bath,x,y,radii[a.s]*amount,paint(a.b,a.c));
    } else {
      for(let i=2;i<a.p.length;i+=2) segment(bath,a,i);
    }
    return bath;
  }

  // Artist's proofs. These are ordinary films, editable with every tool.
  function base(id) {
    const palette=starters[id], color=c=>paint(palette,c);
    const bath={paper:color(5),films:[]};
    const {sin,cos}=Math;
    let warp;
    function bloom(x,y,r,cs,dx=0,dy=0){
      for(let j=0;j<cs.length;j++){
        const k=(cs.length-j)/cs.length;
        bath.films.push(circle(x+j*dx,y+j*dy,r*(k+.021*sin(j*3+x)),color(+cs[j]),warp));
      }
    }
    switch(id){
      case 0:
        warp=(x,y)=>{
          y+=sin(.077*x)*13+cos(.048*x-.015*y)*14;
          x+=sin(.033*y+.01*x)*14+cos(.061*y)*7;
          return [x,y];
        };
        bloom(4,13,70,'12');bloom(20,210,85,'031');
        bloom(388,15,102,'03210',2,-1);bloom(388,218,77,'12');
        bloom(105,92,99,'03213021',3,-1.5);
        bloom(276,145,107,'12303120',-2.6,-1.6);
        bloom(232,3,45,'01');bloom(176,211,51,'2130',2,-1);
        break;
      case 1:
        warp=(x,y)=>[x+sin(y*.048)*7, y+sin(x*.041)*19+sin(x*.085)*6];
        for(let j=-1;j<6;j++){
          bloom(16+j*81,-20,92,'0134',0,3);
          bloom(56+j*81,219,96,'0431',-2,-2);
        }
        bloom(200,92,88,'1034230',-2,1);
        break;
      case 2:
        warp=(x,y)=>[x+sin(y*.05+x*.012)*8,y+sin(x*.045)*10];
        bloom(0,187,140,'4313');bloom(410,29,141,'434');
        for(const [x,y,r] of [[90,70,58],[302,146,62],[192,103,80]]) {
          for(let i=0;i<5;i++) {
            const a=1.257*i+1;
            bloom(x+cos(a)*r*.65,y+sin(a)*r*.65,r*.43,'103',-cos(a)*2,-sin(a)*2);
          }
          bloom(x,y,r*.39,'1232');
        }
        break;
      case 3:
        warp=(x,y)=>[x+sin(y*.032)*12,y+sin(x*.044+y*.006)*10];
        bloom(199,110,289,'010410314013');bloom(95,120,78,'01341');
        bloom(256,90,104,'04103123',1,-2);bloom(379,201,58,'1230');
        sweep(bath,2,2,164,90,164,90,-.83);
        break;
      case 4:
        warp=(x,y)=>[x+sin(y*.023)*11,y+cos(x*.027)*12+sin(x*.09)*3];
        for(let x=-5;x<=430;x+=105){
          bloom(x,31,74,'0143',1,-2);bloom(x+49,197,76,'0413',1,2);
        }
        bloom(202,108,74,'0341023',1,2);
        break;
      case 5:
        warp=(x,y)=>[x+cos(y*.049+x*.03)*7, y+sin(x*.028+y*.005)*22+sin(x*.067)*8];
        bloom(198,286,301,'03121231043',2,-2);
        bloom(58,171,80,'032103',1,-4);bloom(377,148,100,'430132',-2,2);
        bloom(206,64,51,'32123',1,-1);
        break;
      case 6:
        warp=(x,y)=>[x+sin(.024*y)*22,y+sin(x*.06+y*.023)*9];
        for(const [x,y,r] of [[40,5,88],[310,19,88],[212,220,76],[396,183,80],[34,149,84],[160,64,90],[285,139,70]]) bloom(x,y,r,'04130231',2,-1);
        sweep(bath,2,2,220,118,220,118,.65);
        break;
      case 7:
        warp=(x,y)=>[x+sin(y*.036)*10,y+cos(x*.065)*12+cos(.021*x)*11];
        for(let j=-2;j<=2;j++){
          bloom(200+j*105,10,99,'0123',0,-3);
          bloom(200+j*105,212,99,'0123',0,3);
          bloom(200+j*105,116,59,'03210',1,-1);
        }
        break;
    }
    return bath;
  }
  function draw(ctx,bath) {
    ctx.fillStyle=bath.paper;
    ctx.fillRect(-1,-1,W+2,H+2);
    for (const f of bath.films) {
      if(f.maxX<0 || f.minX>W || f.maxY<0 || f.minY>H) continue;
      const a=f.points;
      ctx.beginPath();ctx.moveTo(a[0],a[1]);
      for(let i=2;i<a.length;i+=2) ctx.lineTo(a[i],a[i+1]);
      ctx.closePath();
      ctx.fillStyle=f.color;
      ctx.fill();
    }
  }
  return {W,H,LIMIT,STEPS,palettes,starters,blank,radii,base,copy,apply,segment,draw};
})();
