(function(){'use strict';
const E=PaperDiorama,ink='#765738';
const wallColors=[['#fff0cc','#eac495'],['#ecb58e','#cb8762'],['#d8dfb0','#a4b27e']];
const roofs=['#ce603c','#437d78','#8b993f'];
// Two washes for each of the six inspiration cards, also used for export.
const lawns=[['#e6e6b1','#adbf73'],['#f1e6b8','#c1c983'],['#d5e3b4','#91ac74'],
 ['#e5dbbb','#b1b682'],['#e6d7ac','#98ac86'],['#ebe2ac','#b4be6d']];
class Renderer{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.zoom=1;this.pan={x:0,y:0};this.hits=[];this.w=1;this.h=1;}
 resize(w,h,dpr=1){this.w=w;this.h=h;this.canvas.width=Math.round(w*dpr);this.canvas.height=Math.round(h*dpr);this.dpr=dpr;}
 project(x,y,z=0){return [this.w/2+((x-y)*26*this.scale)+this.pan.x,this.h/2-190*this.scale+((x+y)*13-z*25)*this.scale+this.pan.y];}
 world(x,y){const a=(x-this.w/2-this.pan.x)/(26*this.scale),b=(y-this.h/2+190*this.scale-this.pan.y)/(13*this.scale);return [(a+b)/2,(b-a)/2];}
 poly(p,fill,stroke=ink){const c=this.ctx;c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=Math.max(.65,this.scale*.8);c.stroke();}}
 worldPoly(p,fill,stroke){this.poly(p.map(q=>this.project(...q)),fill,stroke);}
 line(p,color=ink,width=1){const c=this.ctx;c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.strokeStyle=color;c.lineWidth=width*this.scale;c.lineCap='round';c.lineJoin='round';c.stroke();}
 wl(p,color,width){this.line(p.map(q=>this.project(...q)),color,width);}
 ellipse(x,y,z,rx,ry,fill,stroke=ink){const p=this.project(x,y,z),c=this.ctx;c.beginPath();c.ellipse(...p,rx*this.scale,ry*this.scale,0,0,Math.PI*2);c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=.8*this.scale;c.stroke();}}
 footprint(o){return [[o.x-o.w/2,o.y-o.d/2,0],[o.x+o.w/2,o.y-o.d/2,0],[o.x+o.w/2,o.y+o.d/2,0],[o.x-o.w/2,o.y+o.d/2,0]];}
 house(o,scene){
 const p=this.footprint(o),q=p.map(v=>[v[0],v[1],o.h]),[a,b,c,d]=p,[A,B,C,D]=q,col=wallColors[o.variant];
 this.worldPoly([b,c,C,B],col[1]);this.worldPoly([c,d,D,C],col[0]);
 // Fine pencil masonry lines, with vertical joints offset by course.
 for(let z=.4;z<o.h;z+=.48){
  this.wl([[c[0],c[1],z],[d[0],d[1],z]],'#a99f8655',.7);
  this.wl([[b[0],b[1],z],[c[0],c[1],z]],'#a99f8655',.7);
  const offset=Math.floor(z/.48)%2*.3;
  for(let x=d[0]+.16+offset;x<c[0]-.08;x+=.59)this.wl([[x,c[1]+.007,z],[x+.018,c[1]+.007,Math.min(z+.19,o.h)]],'#a09a815a',.65);
 }
 const faceWindow=(cx,cy,z,side,door)=>{const r=door?.28:.17,h=door?.85:.38;const pts=side?[[cx,cy-r,z],[cx,cy+r,z],[cx,cy+r,z+h],[cx,cy-r,z+h]]:[[cx-r,cy,z],[cx+r,cy,z],[cx+r,cy,z+h],[cx-r,cy,z+h]];this.worldPoly(pts,door?'#6a784e':'#71a198','#845c37');if(door){
   this.ellipse(cx+(side?0:.14),cy+(side?.14:0),z+.38,1.5,1.6,'#ffd37c','#865837');
 }else{
   const edge=(u,h)=>side?[cx,cy+u,z+h]:[cx+u,cy,z+h];
   this.wl([edge(-r,.05),edge(-r,h),edge(r,h)],'#855332',1.35);
   this.wl([edge(-r-.065,0),edge(-r-.065,h)],'#527457',2.2);
   this.wl([edge(r+.065,0),edge(r+.065,h)],'#527457',2.2);
   const mid=side?[[cx,cy,z],[cx,cy,z+h]]:[[cx,cy,z],[cx,cy,z+h]];this.wl(mid,'#eee2c1',1);this.wl(side?[[cx,cy-r,z+h/2],[cx,cy+r,z+h/2]]:[[cx-r,cy,z+h/2],[cx+r,cy,z+h/2]],'#eee2c1',1);this.wl(side?[[cx+.06,cy-r-.06,z-.08],[cx+.06,cy+r+.06,z-.08]]:[[cx-r-.06,cy+.06,z-.08],[cx+r+.06,cy+.06,z-.08]],'#eee8d3',2);}};
 const frontDoor=E.nearRoad(scene,o.x,c[1],1.8),sideDoor=E.nearRoad(scene,c[0],o.y,1.8);
 for(let z=.65;z<o.h-.25;z+=1.05){for(let x=d[0]+.5;x<c[0]-.2;x+=.85)if(!(frontDoor&&Math.abs(x-o.x)<.45&&z<1))faceWindow(x,c[1]+.015,z,false,false);for(let y=b[1]+.5;y<c[1]-.2;y+=.85)if(!(sideDoor&&Math.abs(y-o.y)<.45&&z<1))faceWindow(c[0]+.015,y,z,true,false);}
 if(frontDoor)faceWindow(o.x,c[1]+.02,0,false,true);if(sideDoor)faceWindow(c[0]+.02,o.y,0,true,true);
 const r=o.pitch,roof=roofs[o.variant];
 // Thin shadows under the paper eaves.
 this.wl([B,C,D],'#98512455',4);
 if(o.roof===0){const along=o.rot%2===0;const r1=along?[o.x,a[1]-.15,o.h+r]:[a[0]-.15,o.y,o.h+r],r2=along?[o.x,c[1]+.15,o.h+r]:[c[0]+.15,o.y,o.h+r];const ext=q.map(v=>[v[0]+(v[0]>o.x?.16:-.16),v[1]+(v[1]>o.y?.16:-.16),v[2]]);
 if(along){this.worldPoly([ext[2],ext[3],r2],col[0]);this.worldPoly([ext[0],ext[3],r2,r1],'#df9160');this.worldPoly([ext[1],ext[2],r2,r1],roof);for(let t=.15;t<1;t+=.15)this.wl([[r1[0]+(ext[1][0]-r1[0])*t,r1[1],o.h+r*(1-t)],[r2[0]+(ext[2][0]-r2[0])*t,r2[1],o.h+r*(1-t)]],'#6a665755',.7);}
 else{this.worldPoly([ext[1],ext[2],r2],col[1]);this.worldPoly([ext[0],ext[1],r2,r1],'#c79d86');this.worldPoly([ext[3],ext[2],r2,r1],roof);for(let t=.15;t<1;t+=.15)this.wl([[r1[0],r1[1]+(ext[3][1]-r1[1])*t,o.h+r*(1-t)],[r2[0],r2[1]+(ext[2][1]-r2[1])*t,o.h+r*(1-t)]],'#6a665755',.7);}}
 else if(o.roof===1){const peak=[o.x,o.y,o.h+r*1.5];this.worldPoly([A,B,peak],'#c7a18b');this.worldPoly([B,C,peak],roof);this.worldPoly([C,D,peak],'#de936a');}
 else {this.worldPoly(q,'#c9c4ab');this.wl([D,C,B].map(v=>[v[0],v[1],v[2]+.15]),'#b1a78f',5);for(let i=0;i<o.w;i+=.5)this.wl([[d[0]+i,d[1],o.h],[d[0]+i,d[1],o.h+.3]],'#a29b83',3);}
 // Follow the roof pitch with staggered rows of clay tiles.
 if(o.roof===0){
   const along=o.rot%2===0, span=along?o.d:o.w, slope=along?o.w:o.d;
   const cols=Math.max(4,Math.ceil(span*3)), rows=Math.max(3,Math.ceil(slope*1.6));

   const roofPoint=(u,v)=>[o.x+(along?v*(slope/2+.15):u*span),o.y+(along?u*span:v*(slope/2+.15)),o.h+r*(1-v)];

   for(let row=0;row<rows;row++){
     for(let k=0;k<cols;k++){
       let u=k/cols-.5,v=(row+1)/rows;
       this.wl([roofPoint(u,v-.85/rows),roofPoint(u,v),roofPoint(u+.46/cols,v+.06/rows),roofPoint(u+1/cols,v)],'#883919cc',.9);
       this.wl([roofPoint(u+.06/cols,v-.7/rows),roofPoint(u+.06/cols,v-.15/rows)],'#ffe4aacc',1.25);
     }
   }
 }
 // Tiny chimney and folded paper seam.
 if(o.w>2){const x=o.x-.6,y=o.y-.4,z=o.h+o.pitch*.65;this.worldPoly([[x,y,z],[x+.32,y,z],[x+.32,y,z+.65],[x,y,z+.65]],'#e2d6bb');this.wl([[x-.04,y,z+.65],[x+.36,y,z+.65]],'#a28c77',3);}
 }
 wall(o,scene){for(let k=1;k<o.points.length;k++){const a=o.points[k-1],b=o.points[k],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.45);for(let i=0;i<n;i++){const p=[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n],q=[a[0]+(b[0]-a[0])*(i+1)/n,a[1]+(b[1]-a[1])*(i+1)/n],h=o.h*.55;const gap=E.nearRoad(scene,(p[0]+q[0])/2,(p[1]+q[1])/2,.65);const low=gap?Math.min(h*.75,.8):0;this.worldPoly([[...p,low],[...q,low],[...q,h],[...p,h]],['#d1cfba','#bba78b','#9cba8c'][o.variant]);this.wl([[...p,h],[...q,h]],['#eeead9','#e0ccb0','#b3c9a0'][o.variant],4);if(!gap&&o.variant!==2)this.wl([[...q,0],[...q,h]],'#918c7766',1);}}}
 object(o,scene){const {x,y}=o;
 if(o.type==='house'){this.house(o,scene);return;}if(o.type==='wall'){this.wall(o,scene);return;}
 this.ellipse(x+.15,y+.13,0,12*o.w,5*o.d,'#66562145',null);
 if(o.type==='tree') {const h=o.h*o.w,top=h*1.3;this.wl([[x,y,0],[x,y,top]],'#8c7c60',4);this.wl([[x,y,h*.55],[x-.25,y,h]],'#8c7c60',2);
 if(o.variant===1){for(let i=0;i<3;i++){const z=h*(.5+i*.28),p=this.project(x,y,z),peak=this.project(x,y,z+Math.max(.8,h*.5)),w=(1.6-i*.4)*o.w*12*this.scale;this.poly([[p[0]-w,p[1]+4*this.scale],p,peak],'#a8bb97');this.poly([p,[p[0]+w,p[1]+4*this.scale],peak],'#8fa88b');}}
 else{const colors=o.variant===2?['#d5b1ad','#e5c8ba','#d6b7b3']:['#afbf91','#c5cea3','#a8bb92'];for(let i=0;i<5;i++){const a=i*2.4;this.ellipse(x+Math.cos(a)*.28*o.w,y+Math.sin(a)*.28*o.w,top+Math.sin(a*2)*.23,19*o.w,21*o.w,colors[i%3]);}this.wl([[x,y,top-.55],[x+.35,y,top-.1]],'#6c7b5d85',.85);
 const tint=o.variant===2?['#c58f86','#d8978d','#e9b6a5','#f4ceba']:['#899855','#a6af5e','#bdc268','#d8d17a'];
 for(let i=0;i<58;i++){
   const a=i*2.4, radius=Math.sqrt((i+.5)/58), dx=Math.cos(a)*radius,dy=Math.sin(a)*radius;
   const [tx,ty]=this.project(x,y,top),size=this.scale*o.w;
   const px=tx+dx*24*size,py=ty+dy*22*size;
   const c=this.ctx;c.beginPath();c.ellipse(px,py,(3+(i%3))*size,3.4*size,a,0,Math.PI*2);
   c.fillStyle=tint[Math.max(0,Math.min(3,Math.round(1.6-dx-dy+Math.sin(i)*.7)))];
   c.fill();c.lineWidth=.5*this.scale;c.strokeStyle='#66572e7d';c.stroke();
   if(i%3===0)this.line([[px-size,py],[px+size,py-size]],'#faf3ba',.85);
 }
 for(let i=0;i<4;i++){const a=i*1.55+.3,xx=x+Math.cos(a)*.37*o.w,yy=y+Math.sin(a)*.37*o.w;this.wl([[xx-.1,yy,top-.2],[xx,yy+.08,top+.15],[xx+.1,yy+.15,top+.25]],'#75815e8a',.8);}
 }}
 else if(o.type==='flower'){for(let i=0;i<7;i++){const a=i*2.4,xx=x+Math.cos(a)*.45*o.w,yy=y+Math.sin(a)*.35*o.d,z=.2+(i%3)*.12;this.wl([[xx,yy,0],[xx,yy,z]],'#81926b',1.3);this.ellipse(xx,yy,z,4.6,4.2,['#dc795b','#efbc46','#9c78b4'][o.variant],'#84563088');this.ellipse(xx,yy,z+.035,1.8,1.5,'#ffe8ac',null);}}
 else if(o.type==='bench'){const s=o.rot%2===0;const a=s?[x-o.w/2,y]:[x,y-o.w/2],b=s?[x+o.w/2,y]:[x,y+o.w/2];this.wl([[...a,0],[...a,.45],[...b,.45],[...b,0]],'#857961',2);this.wl([[...a,.45],[...b,.45]],'#b89b74',9);this.wl([[...a,.85],[...b,.85]],'#bda582',7);this.wl([[...a,.35],[...a,.85]],'#857961',2);this.wl([[...b,.35],[...b,.85]],'#857961',2);}
 else if(o.type==='lamp'){this.wl([[x,y,0],[x,y,o.h]],'#7e7865',2.5);const p=this.project(x,y,o.h);this.poly([[p[0]-5*this.scale,p[1]],[p[0]+5*this.scale,p[1]],[p[0]+4*this.scale,p[1]+10*this.scale],[p[0]-4*this.scale,p[1]+10*this.scale]],'#ecd7a1');this.poly([[p[0]-7*this.scale,p[1]],[p[0]+7*this.scale,p[1]],[p[0],p[1]-6*this.scale]],'#a6a18a');}
 else if(o.type==='rock')this.worldPoly([[x-.5*o.w,y,0],[x,y-.4*o.d,.3],[x+.4*o.w,y,.45],[x+.5*o.w,y+.25*o.d,0],[x,y+.4*o.d,0]],['#c5c6b7','#c9bbaa','#b4c1b6'][o.variant]);
 }
 bridge(span,stone){
   const lengths=[0];
   for(let j=1;j<span.length;j++){
     lengths.push(lengths[j-1]+Math.hypot(span[j][0]-span[j-1][0],span[j][1]-span[j-1][1]));
   }
   const len=lengths.at(-1);
   if(len<.12)return;
   const count=Math.min(320,Math.max(2,Math.ceil(len/(stone?.41:.29))));
   const edge=[[],[]];
   let k=1;
   for(let i=0;i<=count;i++){
     const u=i/count,v=len*u;
     while(k<span.length-1&&v>lengths[k])k++;
     const p=span[k-1],q=span[k],size=lengths[k]-lengths[k-1];
     const dx=(q[0]-p[0])/size,dy=(q[1]-p[1])/size;
     const x=p[0]+dx*(v-lengths[k-1]),y=p[1]+dy*(v-lengths[k-1]);
     const z=.1+Math.min(len*.13,stone?.24:.65)*4*u*(1-u);
     for(const j of [0,1]){
       const offset=(j-.5)*.8;
       edge[j].push([x+dy*offset,y-dx*offset,z]);
     }
   }
   const [a,b]=edge;
   this.worldPoly([...a,...b.slice().reverse()].map(([x,y])=>[x+.09,y+.12,.04]),'#244b5444',null);
   for(let i=1;i<=count;i++){
     for(const e of edge)if(stone||i%4===0)
       this.wl([[e[i][0],e[i][1],.05],e[i]],stone?'#807668':'#805539',stone?6:4);
     this.worldPoly([a[i-1],a[i],b[i],b[i-1]],stone?(i%2?'#eadbc3':'#cbcbbe'):(i%2?'#f0c07f':'#e5a36e'),stone?'#8a897c':'#895034');
   }
   if(!stone&&len>.8)for(const e of edge){
     const rail=[];
     for(let i=0;i<=count;i++){
       if(i%3&&i!==count)continue;
       const [x,y,z]=e[i],top=[x,y,z+.34];
       this.wl([e[i],top],'#7d492f',3.7);
       rail.push(top);
     }
     this.wl(rail,'#8d472e',4);
     this.wl(rail.map(([x,y,z])=>[x,y,z+.03]),'#f7c176',1.35);
   }
 }
 render(scene,selected=null,postcard=false){const c=this.ctx;c.setTransform(this.dpr,0,0,this.dpr,0,0);c.clearRect(0,0,this.w,this.h);this.scale=Math.min(this.w/1030,this.h/680)*this.zoom;this.hits=[];
 if(postcard){c.fillStyle='#f8f1df';c.fillRect(0,0,this.w,this.h);}
 if(postcard){let minY=0,maxY=480,minX=-480,maxX=480;for(const o of scene.objects){const top=o.type==='tree'?o.h*o.w*1.3+o.w:o.type==='house'?o.h+o.pitch*1.5:o.type==='lamp'?o.h+.5:o.h;for(const p of this.footprint(o)){minY=Math.min(minY,(p[0]+p[1])*13-top*25);maxY=Math.max(maxY,(p[0]+p[1])*13);minX=Math.min(minX,(p[0]-p[1])*26-25);maxX=Math.max(maxX,(p[0]-p[1])*26+25);}}this.scale=Math.min((this.w-110)/(maxX-minX),(this.h-145)/(maxY-minY));this.pan.x=-(minX+maxX)/2*this.scale;this.pan.y=190*this.scale-(minY+maxY)/2*this.scale-20;}
 // Project the sheet edges, pigment and drawn marks together, including in exported postcards.
 const meadow=[[0,0,0],[18,0,0],[18,18,0],[0,18,0]];
 this.worldPoly(meadow.map(([x,y])=>[x+.22,y+.28,-.6]),'#74695332',null);
 this.worldPoly([[0,18,0],[18,18,0],[18,0,0],[18,0,-.38],[18,18,-.38],[0,18,-.38]],'#c9c09c','#8e9478');
 this.wl([[0,18,-.17],[18,18,-.18],[18,0,-.17]],'#faf0d3',1.5);
 const [topX,topY]=this.project(0,0),[,bottomY]=this.project(18,18);
 const pigment=c.createLinearGradient(topX,topY,topX,bottomY);
 const [sun,shade]=lawns[scene.theme]||lawns[0];
 pigment.addColorStop(0,sun);pigment.addColorStop(1,shade);
 this.worldPoly(meadow,pigment,'#959d7a');
 // Set soft pools of colour under the trees and at the edge of the pond.
 c.save();
 c.clip();
 for(const o of scene.objects){
   if(!['tree','house','pond'].includes(o.type))continue;
   const [x,y]=this.project(o.x,o.y),r=(22+o.w*23)*this.scale;
   const wash=c.createRadialGradient(x,y,0,x,y,r);
   wash.addColorStop(0,o.type==='pond'?'#397e734d':'#6d813951');
   wash.addColorStop(1,'#65863a00');
   c.fillStyle=wash;c.fillRect(x-r,y-r,r*2,r*2);
 }
 c.restore();
 this.wl([[0,18,-.26],[18,18,-.26],[18,0,-.26]],'#aa6f3c',2);
 for(let i=0;i<210;i++){
  const x=(i*7.19)%17.6+.2,y=(i*3.71)%17.6+.2,lean=Math.sin(i*3.1)*.09;
  this.wl([[x-.04,y,.01],[x+lean,y,.12],[x+lean+.09,y+.04,.02]],i%3===0?'#6879399c':'#87934777',1.1);
  if(i%6===0)this.ellipse(x+.15,y+.1,.015,1.8,1.1,'#f6e3a9',null);
 }
 for(const o of scene.objects.filter(o=>o.type==='path')){this.wl(o.points.map(p=>[...p,.03]),'#b9b6a1',16);this.wl(o.points.map(p=>[...p,.04]),'#e7d9b9',13);for(let i=1;i<o.points.length;i++){const a=o.points[i-1],b=o.points[i],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])*2);for(let j=0;j<n;j++){const t=j/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t;this.wl([[x-.1,y,.05],[x+.1,y,.05]],'#b6ab8d88',.8);}}}
 for(const [a,b]of E.connections(scene)){this.wl([[a.x,a.y,.05],[b.x,b.y,.05]],'#c6b899',15);this.wl([[a.x,a.y,.06],[b.x,b.y,.06]],'#eee0c4',11);}
 for(const o of scene.objects.filter(o=>o.type==='pond')){const p=[];for(let i=0;i<36;i++){const a=i/36*Math.PI*2,r=1+Math.sin(i*1.7)*.035;p.push([o.x+Math.cos(a)*o.w*.5*r,o.y+Math.sin(a)*o.d*.5*r,.02]);}this.worldPoly(p,'#479998','#557346');this.worldPoly(p.map(v=>[o.x+(v[0]-o.x)*.87,o.y+(v[1]-o.y)*.87,.03]),'#80c7c2','#fdf2cb');for(let i=0;i<4;i++){const x=o.x+(i-1.5)*o.w*.16,y=o.y+(i%2-.5)*o.d*.25;this.wl([[x-.2,y,.04],[x+.2,y,.04]],'#e6ede0',1.2);}this.ellipse(o.x+.3,o.y+.3,.05,5,2.5,'#93ad83');this.wl([[o.x+.19,o.y+.28,.053],[o.x+.31,o.y+.31,.053],[o.x+.37,o.y+.28,.053]],'#536d54',.65);}
 for(const o of scene.objects)if(o.type==='path'&&o.variant)
   for(const span of E.crossings(scene,o))this.bridge(span,o.variant===2);
 const objects=scene.objects.filter(o=>!['path','pond'].includes(o.type)).sort((a,b)=>(a.points?Math.max(...a.points.map(p=>p[0]+p[1])):a.x+a.y)-(b.points?Math.max(...b.points.map(p=>p[0]+p[1])):b.x+b.y));
 for(const o of objects){
   if(o.type==='house'){
     const footprint=this.footprint(o);
     this.worldPoly(footprint.map(([x,y])=>[x+.28,y+.09,0]),'#70542932',null);
   }
   this.object(o,scene);
 }
 for(const o of [...scene.objects.filter(o=>o.type==='pond'||o.type==='path'&&!o.variant),...scene.objects.filter(o=>o.type==='path'&&o.variant),...objects]){const footprint=o.points?o.points.map(p=>[...p,0]):this.footprint(o);let top=o.type==='house'?o.h+o.pitch*1.5:o.type==='tree'?o.h*o.w*1.3+1:o.type==='wall'?o.h*.55:o.type==='lamp'?o.h+.3:.6;const pts=[...footprint,...footprint.map(p=>[p[0],p[1],top])].map(p=>this.project(...p));const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);this.hits.push({id:o.id,minX:Math.min(...xs)-5,maxX:Math.max(...xs)+5,minY:Math.min(...ys)-5,maxY:Math.max(...ys)+5});if(o.id===selected&&!postcard){c.setLineDash([4,4]);this.worldPoly(footprint.map(p=>[p[0],p[1],.1]),null,'#58794d');c.setLineDash([]);const dot=this.project(o.x,o.y,top+.3);c.fillStyle='#5b7352';c.beginPath();c.arc(...dot,3.5,0,Math.PI*2);c.fill();}}
 if(postcard){c.strokeStyle='#d2d6c6';c.lineWidth=1;c.strokeRect(22,22,this.w-44,this.h-44);c.fillStyle='#65715c';c.font='italic 22px Georgia';c.textAlign='left';c.fillText(scene.name||BooplandI18n.t('diorama.title'),40,this.h-37);c.font='14px Georgia';c.textAlign='right';c.fillText('✦  '+BooplandI18n.t('diorama.theme'+scene.theme),this.w-40,this.h-37);}
 }
 hit(x,y,scene){const inside=(p)=>{let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++){if((p[i][1]>y)!==(p[j][1]>y)&&x<(p[j][0]-p[i][0])*(y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])yes=!yes;}return yes;};for(const h of this.hits.slice().reverse()){if(x<h.minX||x>h.maxX||y<h.minY||y>h.maxY)continue;const o=scene.objects.find(o=>o.id===h.id);if(o?.points){let near=false;for(let i=1;i<o.points.length;i++){const a=this.project(...o.points[i-1]),b=this.project(...o.points[i]);if(E.distance([x,y],a,b)<Math.max(12,this.scale*(o.type==='path'&&o.variant?21:15)))near=true;if(o.type==='wall'&&inside([a,b,this.project(...o.points[i],o.h*.55),this.project(...o.points[i-1],o.h*.55)]))near=true;}if(!near)continue;}return h.id;}return null;}
}
window.DioramaRenderer=Renderer;
})();
