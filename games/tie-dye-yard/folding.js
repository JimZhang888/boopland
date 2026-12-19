/* Fabric is drawn in table coordinates. Each panel carries the same dye swatch,
   reflected at its hinges. Editing always addresses the uppermost layer. */
const Cloth = (()=>{
 'use strict';
 const pi=Math.PI, mix=(a,b,t)=>a+(b-a)*t;
 function ease(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
 const flat=[.03,.03,.94,.94];
 // [left, top, width, height] of the tying surface, including room for the loose edges.
 const faces=[
   [.063,.056,.838,.838], [.186,.05,.38,.867], [.112,.112,.827,.827],
   [.069,.064,.597,.597], [.15,.072,.70,.854], [.13,.11,.74,.78], flat
 ];
 function line(c,color,w,dash=[]){
   c.strokeStyle=color;c.lineWidth=w;c.setLineDash(dash);c.stroke();c.setLineDash([]);
 }
 function shade(c,x,y,u,v,stops){
   const g=c.createLinearGradient(x,y,u,v);
   for(const [at,color] of stops)g.addColorStop(at,color);
   c.fillStyle=g;c.fillRect(0,0,1,1);
 }
 function hem(c,light){
   line(c,'#58432c49',.043);
   line(c,'#ffefd6a6',.035);
   line(c,light?'#44758caa':'#fff3cdcc',.025);
   line(c,'#fff7e8cd',.018);
   line(c,'#785f4599',.005,[.012,.012]);
 }
 // The two basis vectors can turn independently. A flap disappears edge-on
 // and reveals its reverse once it has crossed the fold.
 function panel(c,image,o,a,b,triangle,edges,depth,lift,light){
   const ux=a[0]-o[0],uy=a[1]-o[1],vx=b[0]-o[0],vy=b[1]-o[1];
   if(Math.abs(ux*vy-uy*vx)<.0001)return;
   c.save();
   c.transform(ux,uy,vx,vy,...o);
   c.beginPath();c.moveTo(0,0);
   c.quadraticCurveTo(.5,edges.top?-.012:0,1,0);
   if(triangle)c.lineTo(0,1);
   else{
     c.bezierCurveTo(1.012,.32,.989,.7,1,1);
     c.bezierCurveTo(.69,1.018,.34,.988,0,1);
   }
   c.quadraticCurveTo(edges.left?-.012:0,.5,0,0);
   c.closePath();
   if(depth+lift>0){
     c.shadowColor='#462f2580';c.shadowBlur=c.canvas.width*(.005+.023*lift);
     c.shadowOffsetY=c.canvas.width*(.004+.018*lift);
   }
   c.fillStyle=light?'#efe4ce':'#5e5a4e';c.fill();
   c.shadowColor='transparent';
   c.clip();c.drawImage(image,0,0,1,1);
   if(depth||lift){
     c.fillStyle='rgba(42,62,75,'+Math.min(.43,depth+.24*lift)+')';
     c.fillRect(0,0,1,1);
   }
   // Rounded fold at the hinge and shallow puckers at the selvage.
   const roll=[[0,'#58412a50'],[.022,'#fff9e976'],[.087,'#fff9e900'],[.84,'#87675000'],[.965,'#78583414'],[1,'#5b473322']];
   shade(c,0,0,1,.008,roll);shade(c,0,0,.008,1,roll);
   line(c,'#6e59437d',.006);
   c.beginPath();
   if(triangle){c.moveTo(1,0);c.lineTo(0,1)}
   else{
     if(edges.right){c.moveTo(1,0);c.bezierCurveTo(1.012,.32,.989,.7,1,1)}
     if(edges.bottom){c.moveTo(1,1);c.bezierCurveTo(.69,1.018,.34,.988,0,1)}
     if(edges.top){c.moveTo(0,0);c.quadraticCurveTo(.5,-.012,1,0)}
     if(edges.left){c.moveTo(0,1);c.quadraticCurveTo(-.012,.5,0,0)}
   }
   hem(c,light);
   c.restore();
 }
 function arrow(c,x,y,angle,opacity){
   if(opacity<=0)return;
   c.save();c.globalAlpha=opacity;c.translate(x,y);c.rotate(angle);
   c.beginPath();c.moveTo(-.14,.032);c.bezierCurveTo(-.08,-.085,.075,-.083,.14,.028);
   c.lineTo(.087,.008);c.moveTo(.14,.028);c.lineTo(.145,-.03);
   line(c,'#fff9e8ed',.022);line(c,'#ac522d',.011);
   c.restore();
 }
 function hinge(c,a,b,alpha){
   if(alpha<=0)return;
   c.save();c.globalAlpha=alpha;c.beginPath();c.moveTo(...a);c.lineTo(...b);
   line(c,'#fffaebd9',.011);line(c,'#315f74',.005,[.022,.018]);c.restore();
 }
 function strips(c,img,f,t,guide,light){
   const [x,y,w,h]=faces[f],cols=f===0?2:f===6?1:4,rows=f===1?1:cols;
   const tx=rows===1?ease(t/.86):ease(t*2.45),ty=rows===1?0:ease(t*2.45-1.085);
   const zoom=ease((t-.865)/.135);
   // First panel turns onto the second. The next pair concertinas under it.
   function axis(i,n,start,size,p){
     if(n===1)return mix(flat[0]+i*flat[2],start+i*size,zoom);
     const orig=flat[0]+i*flat[2]/n;
     const offset=Math.floor(i/2)*(n===2?.038:.131);
     const width=mix(.94/n,size,zoom),edge=mix(.5-.47/n-(n===2?.019:.09),start,zoom);
     return mix(orig,edge+(i%2?0:width)+offset*mix(.67,1,zoom),(1-Math.cos(p*pi))/2);
   }
   function corner(i,j){
     const up=cols>1?(i%2?.009:-.018)*Math.sin(pi*tx):0;
     const over=rows>1?(j%2?.018:-.018)*Math.sin(pi*ty):0;
     return [axis(i,cols,x,w,tx)+over+(j>1?.014*ty:0),
             axis(j,rows,y,h,ty)+up+(i>1?.009*tx:0)];
   }
   for(let j=rows-1;j>=0;j--)for(let i=cols-1;i>=0;i--){
     const u=cols>1&&i%2===0?i+1:i,v=rows>1&&j%2===0?j+1:j;
     const a=2*i+1-u,b=2*j+1-v;
     const depth=(i===0?0:i%2?.22:.06)*tx+(j===0?0:j%2?.22:.06)*ty;
     const lift=(i%2===0?Math.sin(tx*pi):0)+(j%2===0?Math.sin(ty*pi):0);
     panel(c,img,corner(u,v),corner(a,v),corner(u,b),false,
       {top:rows===1,bottom:b===0||b===rows,left:cols===1,right:a===0||a===cols},depth,f===6?0:lift,light);
   }
   if(!guide||cols===1)return;
   const first=1-ease(tx*2.7),next=ease((tx-.8)*5)*(1-ease(ty*2.7));
   for(let i=1;i<cols;i++)hinge(c,corner(i,0),corner(i,rows),first);
   for(let i=1;i<rows;i++)hinge(c,corner(0,i),corner(cols,i),next);
   arrow(c,cols===2?.5:.265,.47,0,first);
   if(cols===4)arrow(c,.735,.55,pi,first);
   if(rows>1)arrow(c,.54,rows===2?.5:.265,pi/2,next);
   if(rows===4)arrow(c,.56,.735,-pi/2,next);
 }
 function diagonal(c,img,t,guide,light){
   const a=ease(t*2.15),b=ease(t*2.15-1.15),turn=ease((t-.56)/.44);
   const angle=-turn*pi/4,co=Math.cos(angle),si=Math.sin(angle);
   // Fold the two opposite corners across the diagonals, then square up the tip.
   const [x,,w]=faces[2],radius=mix(.455,w/Math.SQRT2,turn)-.054*Math.sin(pi*turn);
   const origin=mix(.5,x,turn),o=[origin,origin];
   const vertex=(u,v)=>[origin+(u*co-v*si)*radius,origin+(u*si+v*co)*radius];
   const p=[vertex(-Math.cos(pi*b),-Math.cos(pi*b)-.11*Math.sin(pi*b)),
     vertex(Math.cos(pi*a),-Math.cos(pi*a)-.12*Math.sin(pi*a)),vertex(1,1),vertex(-1,1)];
   for(const [i,j] of [[2,3],[2,1],[0,3],[0,1]]){
     const lift=(i===0?Math.sin(pi*b):0)+(j===1?Math.sin(pi*a):0);
     const offset=[(i===2?.032*b:0)-(j===3?.018*a:0),(i===2?.032*b:0)+(j===3?.018*a:0)];
     const layer=q=>q.map((s,k)=>s+offset[k]);
     panel(c,img,layer(o),layer(p[i]),layer(p[j]),true,{},offset[1]*4,lift,light);
   }
   if(!guide)return;
   const first=1-ease(3*a),second=ease((a-.75)*4)*(1-ease(3*b));
   hinge(c,p[0],p[2],first);arrow(c,.51,.49,pi*.75,first);
   hinge(c,o,p[3],second);arrow(c,.28,.72,pi*.25,second);
 }
 // Eight gores pivot about the same point. Keep the square's original corners
 // longer than the mid-edge pleats as they gather into a fan.
 function fan(c,img,t,guide){
   const o=[.5,.5];
   const rays=Array.from({length:9},(_,i)=>{
     const angle=1.5*pi+(i-4)*mix(pi/4,.218,t);
     const r=i%2?mix(.47*Math.SQRT2,.885,t):mix(.47,.72,t);
     return [Math.cos(angle)*r,Math.sin(angle)*r];
   });
   const top=Math.min(...rays.map(p=>p[1])),bottom=Math.max(0,...rays.map(p=>p[1]));
   const scale=.94/Math.max(2*Math.max(...rays.map(p=>p[0])),bottom-top);
   o[1]-=(bottom+top)*scale/2;
   for(const p of rays){p[0]=o[0]+p[0]*scale;p[1]=o[1]+p[1]*scale}
   for(let i=0;i<8;i++){
     const a=rays[i+i%2],b=rays[i+1-i%2];
     c.save();c.transform(a[0]-o[0],a[1]-o[1],b[0]-a[0],b[1]-a[1],...o);
     c.beginPath();c.moveTo(0,0);c.lineTo(1,0);c.quadraticCurveTo(1.012,.55,1,1);c.closePath();c.clip();
     c.drawImage(img,-1,-1,2,2);
     c.globalAlpha=t;
     shade(c,0,0,0,.66,[[0,'#503e3277'],[.36,'#60788b20'],[1,'#fff7e252']]);
     if(i%2){c.fillStyle='#405d7930';c.fillRect(0,0,1,1)}
     line(c,'#70593c7d',.009);
     c.globalAlpha=1;c.beginPath();c.moveTo(1,0);c.quadraticCurveTo(1.012,.55,1,1);hem(c,true);
     c.restore();
     if(guide)hinge(c,o,b,1-ease(t*3));
   }
   if(guide){
     arrow(c,.225,.41,.36,1-ease(t*3));arrow(c,.775,.41,pi-.36,1-ease(t*3));
   }
 }
 // Pull the centre around before the hem. Sample the actual opened print,
 // compressing the four corners into a fluted rim as the cloth winds up.
 function spiral(c,img,t,guide){
   const n=c.canvas.width,size=img.width;
   if(!img.pixels)img.pixels=img.getContext('2d').getImageData(0,0,size,size).data;
   const out=c.createImageData(n,n),src=img.pixels,dst=out.data;
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
     const x=(i+.5)/n*2-1,y=(j+.5)/n*2-1,r=Math.sqrt(x*x+y*y);
     const turn=t*(1.97-1.62*r),co=Math.cos(turn),si=Math.sin(turn);
     const u=x*co+y*si,v=y*co-x*si,m=Math.max(Math.abs(u),Math.abs(v));
     const phase=12*Math.atan2(v,u)+10*r,pleat=Math.cos(phase);
     const edge=mix(m/.94,r*(1.28+.043*pleat+.04*pleat*pleat),t);
     if(edge>=1)continue;
     const scale=edge/(m||1);
     const a=Math.floor((u*scale+1)*size/2),b=Math.floor((v*scale+1)*size/2);
     const idx=4*(j*n+i),s=4*(b*size+a);
     const fold=.5+.5*pleat,sq=fold*fold;
     const light=1+t*(.065*Math.sin(phase)-.34*sq*sq*fold-.115*fold-.1*Math.max(0,1-6*r));
     const hem=edge>.987?.62:edge>.954&&edge<.971?.79:1;
     for(let k=0;k<3;k++)dst[idx+k]=src[s+k]*light*hem;
     dst[idx+3]=255;
   }
   c.putImageData(out,0,0);
   if(guide)arrow(c,.5,.24,.12,1-ease(3*t));
 }
 const masks=[];
 function mask(f){
   if(masks[f])return masks[f];
   const path=new Path2D();
   path.moveTo(0,0);path.lineTo(1,0);
   if(f===2)path.lineTo(0,1);
   else if(f===4||f===5){
     for(let i=120;i>=0;i--){
       const x=i/120;
       path.lineTo(x,Dye.place(f,x,1,false).y);
     }
   }else{path.lineTo(1,1);path.lineTo(0,1)}
   path.closePath();
   masks[f]=path;
   return path;
 }
 // A close-up of the working layer keeps the narrow radial folds editable.
 function radialFace(c,img,f){
   const path=mask(f),[x,y,w,h]=faces[f];
   for(let i=4;i>=0;i--){
     const pivot=f===4?0:.5;
     c.save();c.translate(x+w/2,y+pivot*h+i*.006);
     c.rotate((i%2?1:-1)*i*(f===4?.037:.065));
     c.scale(w,h);c.translate(-.5,-pivot);c.clip(path);
     c.drawImage(img,0,0,1,1);
     if(i){c.fillStyle=i%2?'#3653704d':'#6c573d33';c.fillRect(0,0,1,1)}
     else for(const a of [.12,.36,.64,.88]){
       c.beginPath();c.moveTo(.5+(a-.5)*.58,0);
       if(f===4)c.quadraticCurveTo(a,.63,1.4*a-.2,1);
       else c.bezierCurveTo(a-.39,.31,a+.38,.47,a,.99);
       line(c,'#765c3f0a',.09);line(c,'#765c3f14',.04);line(c,'#fffef47a',.012);
     }
     c.strokeStyle='#715a4773';c.lineWidth=.023;c.stroke(path);
     c.strokeStyle='#fff5d9cc';c.lineWidth=.012;c.setLineDash([.012,.009]);c.stroke(path);
     c.restore();
   }
 }
 function draw(canvas,img,obj,t,guide=false,closeup=false){
   // Limit the per-pixel twist during playback; both endpoints use the full print.
   const f=obj.fold,n=f===5&&!closeup?(t>0&&t<1?320:img.width):Math.max(400,Math.min(1024,Math.round(canvas.clientWidth*devicePixelRatio)));
   if(canvas.width!==n)canvas.width=canvas.height=n;
   const c=canvas.getContext('2d');
   c.setTransform(n,0,0,n,0,0);c.clearRect(0,0,1,1);c.lineJoin=c.lineCap='round';
   if(closeup&&(f===4||f===5))radialFace(c,img,f);
   else if(f===2)diagonal(c,img,t,guide,obj.base<0);
   else if(f===4)fan(c,img,t,guide);
   else if(f===5)spiral(c,img,t,guide);
   else strips(c,img,f,t,guide,obj.base<0);
 }
 return {faces,mask,draw};
})();
