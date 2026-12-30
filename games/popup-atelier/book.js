(function(){
 'use strict';
 const F=PaperFold,A=PaperArt,{X,Z}=F;
 const styles=[
   ['#57856e','#356353','#d3dda1','#9bb96c','#d68b44'],
   ['#528699','#3c6778','#b5dcdc','#77b2bd','#c28150'],
   ['#b05948','#854139','#f7ce9a','#e7aa77','#b56148'],
   ['#64658b','#414766','#d1d5ea','#979cc6','#b88136']
 ];
 const cache=new Map();
 function texture(theme,s,back){
   const key=theme+' '+s+' '+back;
   if(cache.has(key))return cache.get(key);
   const c=document.createElement('canvas'),w=686,h=965;
   c.width=w;c.height=h;
   const g=c.getContext('2d'),{p,r,e,grad,star,group}=A.brushes(g),rand=A.random(2645+theme+s);
   const [cloth,dark,tint,wash,accent]=styles[theme];
   if(s<0){g.translate(w,0);g.scale(-1,1);}
   g.lineCap=g.lineJoin='round';
   if(back){
     r(0,0,w,h,cloth,dark,5,10);
     r(22,21,w-44,h-42,null,'#ffe1a0',4,5);r(34,33,w-68,h-66,null,'#ffe1a0aa',2);
     r(1,1,43,h-2,dark,null);
     for(let i=0;i<4;i++)r(0,[78,110,h-111,h-79][i],53,10,'#d6a156');
     e(345,473,191,220,null,'#ffdf9d',5);
     e(345,473,180,208,null,'#ffdf9d',1.8);
     for(let j=0;j<9;j++)star(250+j*23,480+(j%2)*42,1.5,'#ffdf9d');
     const img=A.icon(theme*4,390);group(345,476,s<0?Math.PI/2:-Math.PI/2,()=>g.drawImage(img,-148,-148,296,296));
     star(345,695,2.2);star(345,245,2.2);
   }else{
     r(0,0,w,h,grad(0,0,w,0,'#c6aa84','#eddcc0','#fff2d1','#fff7df','#fff7e1','#fff8e6','#fff4d5'),'#bba27a',3,5);
     // Ink-wash road or watercourse printed through all the pasting positions.
     g.save();g.globalAlpha=.37;
     const trail='M-15 532C142 532 125 79 381 137S711 357 501 515S55 641 192 997';
     p(trail,null,tint,169);p(trail,null,tint,152);p(trail,null,tint,128);
     g.setLineDash([8,16]);p(trail,null,wash,4);
     g.restore();
     g.beginPath();g.rect(40,34,w-76,h-68);g.clip();
     for(let i=0;i<105;i++){
       const x=rand()*w,y=rand()*h;
       g.globalAlpha=.23+rand()*.26;
       group(x,y,0,()=>{
         if(theme===1){
           p('M-21 0q10 -10 21 0t21 0',null,wash,3);
           if(i%3===0)p('M-12 9q9 -6 18 0',null,wash,2);
         }else if(theme===3){
           if(i%5===0)star(0,0,1.1,accent);else e(0,0,3,3,wash,null);
         }else if(theme===2){
           for(let j=0;j<5;j++)group(0,0,j*1.257,()=>e(0,-5,3.5,5,wash,null));
         }else{
           p('M0 0q0 -10 -9 -10M5 -1l9 -11',null,wash,3);
           e(-10,4,3,2.5,accent,null);
         }
       },.5+rand());
     }
     g.globalAlpha=1;
     r(41,37,w-83,h-74,null,accent+'99',2,12);
     r(49,46,w-100,h-92,null,accent+'66',1.5,8);
     for(const y of [58,h-58]){
       star(w-61,y,1.65);star(68,y,1.36);
     }
   }
   g.fillStyle=g.createPattern(A.grain,'repeat');g.globalAlpha=.63;g.fillRect(0,0,w,h);
   cache.set(key,c);return c;
 }
 function paint(canvas,opt){
   const {pieces,theme,slots,progress:t=0,selected=-1,hit,hint,clean=false,spin=.66,hover=-1}=opt;
   const open=t<.003,clip=!clean&&open, [cloth,dark,tint,wash,accent]=styles[theme];
   const w=canvas.clientWidth||canvas.width,h=canvas.clientHeight||canvas.height;
   const dpi=opt.dpi||Math.min(2,window.devicePixelRatio||1);
   if(canvas.width!==Math.round(w*dpi)||canvas.height!==Math.round(h*dpi)){
     canvas.width=Math.round(w*dpi);canvas.height=Math.round(h*dpi);
   }
   const g=canvas.getContext('2d');
   g.setTransform(dpi,0,0,dpi,0,0);
   g.clearRect(0,0,w,h);g.lineJoin=g.lineCap='round';
   const turn=Math.max(0,(t-.69)/.31), blend=turn*turn*(3-2*turn);
   const tall=Math.min(1,Math.max(0,(h/w-.76)*1.75));
   const yaw=(opt.yaw??-.17)*(1-t)-.83*blend,tilt=((opt.tilt??.64)+(opt.tilt>1?0:.17*tall))*(1-t)+.41*t;
   const sx=Math.sin(yaw),cx=Math.cos(yaw),cy=Math.cos(tilt),sy=Math.sin(tilt);
   const look=[sx*cy,sy,cx*cy];
   const raw=([x,y,z])=>[x*cx-z*sx,(x*sx+z*cx)*sy-y*cy];
   const pages=[F.page(-1,t),F.page(1,t)];
   const cards=pieces.filter(p=>p.slot>=0).map(p=>F.pose(p,t,pages[+(F.side(p.slot)>0)],opt.flex?.piece===p?opt.flex.angle:0));
   const bounds=[];
   for(const pg of pages){
     for(const x of [0,X+.13])for(const z of [-Z-.13,Z+.13]){
       bounds.push(raw(pg.at(x,z,-.27)),raw(pg.at(x,z)));
     }
     if(t<.7) for(const x of [.52,X-.25]){
       bounds.push(raw(pg.at(x,-2.57,3.43*(1-t/.7))));
     }
   }
   for(const a of cards)for(const x of [-a.w/2,a.w/2])bounds.push(raw(a.at(x,a.h)));
   const aX=bounds.map(p=>p[0]), aY=bounds.map(p=>p[1]);
   const left=Math.min(...aX),right=Math.max(...aX),top=Math.min(...aY),bottom=Math.max(...aY);
   const k=Math.min(w/(right-left+.54),h/(bottom-top+.67));
   const project=point=>{
     const [x,y]=raw(point);
     return [w/2+(x-(left+right)/2)*k,h/2+(y-(top+bottom)/2-.052)*k];
   };
   const path=(points,f,c=null,b=1)=>{
     g.beginPath();points.forEach(([x,y])=>g.lineTo(x,y));g.closePath();
     if(f){g.fillStyle=f;g.fill();} if(c){g.lineWidth=b;g.strokeStyle=c;g.stroke();}
   };
   function draw(pg,z,extra,f,c,b){
     const poly=[[0,-Z-extra],[X+extra,-Z-extra],[X+extra,Z+extra],[0,Z+extra]].map(([x,y])=>project(pg.at(x,y,z)));
     path(poly,f,c,b);return poly;
   }
   function plane(o,a,b,fn){
     g.save();
     g.transform(a[0]-o[0],a[1]-o[1],b[0]-o[0],b[1]-o[1],...o);
     fn();g.restore();
   }
   const circle=(x,y,r,c,l,b=1)=>{
     g.beginPath();g.arc(x,y,r,0,6.2832);
     if(c){g.fillStyle=c;g.fill();}if(l){g.lineWidth=b;g.strokeStyle=l;g.stroke();}
   };
   const spots=[],bodies=[],bad=a=>hit&&(hit.a===a.p||hit.b===a.p);
   function sheet(pg,back){
     const at=(x,y,z=0)=>project(pg.at(x,y,z));
     const corners=[[0,-Z],[X,-Z],[X,Z],[0,Z]];
     corners.forEach(([x,y],i)=>{
       const [x1,y1]=corners[(i+1)%4];
       path([at(x,y,-.265),at(x1,y1,-.265),at(x1,y1),at(x,y)],'#dcc59e');
     });
     if(!back){
       draw(pg,-.27,.13,dark,dark,1.35);
       draw(pg,-.18,.13,cloth,'#544b37',1.05);
       for(let i=4;i>=0;i--)draw(pg,-i*.037,.02,i%2?'#dfc399':'#fff4d7','#b19671',.8);
     }else{
       draw(pg,0,0,'#ebd4ad','#947958',1);
       for(let i=0;i<=4;i++)draw(pg,-i*.035,.02,i%2?'#dfc399':'#fff3ce','#b19671',.8);
       draw(pg,-.18,.13,cloth,dark,1);
       draw(pg,-.27,.13,dark,dark,1);
     }
     const z=back?-.275:0,s=pg.s;
     plane(at(0,0,z),at(s,0,z),at(0,1,z),()=>{
       const img=texture(theme,s,back),u=back?.126:0;
       g.drawImage(img,s<0?-X-u:0,-Z-u,X+u,2*(Z+u));
       if(back)return;
       if(s===-1){
         path([[-.22,Z-.19],[-.57,Z-.17],[-.6,Z+.49],[-.42,Z+.36],[-.25,Z+.48]],'#c75240','#7f4539',.019);
         path([[-.34,Z-.15],[-.48,Z-.15],[-.48,Z+.2],[-.41,Z+.15],[-.34,Z+.2]],'#ffcc75');
       }
       g.save();
       g.beginPath();g.rect(s<0?-X:0,-Z,X,2*Z);g.clip();
       for(const a of cards)if(a.pg.s===s){
         const x=s*F.lane(a.p.slot),y=F.row(a.p.slot);
         const dx=(a.p.cross?-.24:.21)*a.h*Math.cos(a.b),dy=a.h*((a.p.cross?a.p.dir*Math.sin(a.b):a.v[2])+(a.p.cross?.21:.24)*Math.cos(a.b));
         // Contact and cast shadows share the moving crease.
         const shadow=[[-a.w*.48,0],[a.w*.48,0],[dx+a.w*.4,dy*.74],[dx+a.w*.18,dy],[dx-a.w*.28,dy],[dx-a.w*.4,dy*.74]].map(([u,v])=>a.p.cross?[x+v,y-u]:[x+u,y+v]);
         g.save();g.shadowColor='#442e1f4d';g.shadowBlur=9*dpi;
         path(shadow,'#67482b22');g.restore();
         g.save();g.translate(x,y);if(a.p.cross)g.rotate(Math.PI/2);g.scale(1,.38);
         const shade=g.createRadialGradient(0,0,.07,0,0,a.w*.65);
         shade.addColorStop(0,'#60351263');shade.addColorStop(1,'#93501f00');
         circle(0,0,a.w*.65,shade);g.restore();
       }
       if(clip){
         const curr=pieces[selected];
         if(curr&&!curr.lock&&curr.slot>=0&&F.side(curr.slot)===s){
           // The laid-flat die is a ruler for the next fold. It previews only
           // overhang, leaving intervening collisions for the player to test.
           const x=F.lane(curr.slot)*s,y=F.row(curr.slot),d=F.dies[curr.id];
           const end=curr.dir*d.h;
           const along=curr.cross?x:y,low=curr.cross?(s===1?0:-X):-Z,high=curr.cross?(s===1?X:0):Z;
           const unsafe=along+end<low||along+end>high;
           const atFold=(u,v)=>curr.cross?[x+v,y-u]:[x+u,y+v];
           const color=unsafe?'#bd4a37':'#98702f';
           const out=[],back=[];
           let base=0;
           for(const [top,wide] of d.strips){
             const width=d.w*wide/2;
             for(const value of [base,top]){
               out.push(atFold(width,end*value));
               back.unshift(atFold(-width,end*value));
             }
             base=top;
           }
           g.setLineDash([.105,.094]);
           path([...out,...back],unsafe?'#c7422e1f':'#e9b54824',color,Math.max(1/k,.023));
           g.setLineDash([]);
           const m=Math.max(low+.12,Math.min(high-.12,along+end))-along;
           path([atFold(-.15,m-.27*curr.dir),atFold(0,m),atFold(.15,m-.27*curr.dir)],color);
         }
         for(const key of Object.keys(slots)){
           const i=+key;
           if(F.side(i)!==s)continue;
           const id=slots[i],item=pieces.find(p=>p.slot===i);
           const x=s*F.lane(i),y=F.row(i);
           const target=hint?.slot===i||hover===i;
           const legal=curr&&!curr.lock&&(id<0||id===curr.id);
           const strong=legal&&!item;
           const color=target?'#b86223':strong?'#407451':'#9c7e58';
           spots.push({i,x:at(Math.abs(x),y)[0],y:at(Math.abs(x),y)[1],radius:k*.95});
           if(!item){
             const r=target?1.01:strong?.94:.84;
             circle(x,y,r,target?'#ffdb88':strong?'#faffec':'#fff7e0');
             g.setLineDash([.15,.1]);circle(x,y,r,null,color,Math.max(1.4/k,.038));g.setLineDash([]);
             if(id<0){
               g.strokeStyle=color;g.lineWidth=.077;g.beginPath();
               g.moveTo(x-.28,y);g.lineTo(x+.28,y);g.moveTo(x,y-.33);g.lineTo(x,y+.33);g.stroke();
             }else{
               const icon=A.icon(id);g.globalAlpha=.83;g.drawImage(icon,x-.77,y-.8,1.54,1.6);g.globalAlpha=1;
             }
           }else if((curr===item&&!item.lock)||target){
             circle(x,y,.93,'#f8d87580','#a56124',.04);
             circle(x,y,1.02,null,'#fff7cf',.05);
           }
         }
       }
       g.restore();
     });
   }
   function card(a){
     const {p,pg,w:width,h:height}=a,s=pg.s,idx=pieces.indexOf(p);
     const chosen=idx===selected&&clip&& !p.lock;
     const screen=(x,y,z=0)=>project(a.at(x,y,z));
     const base=screen(0,0);
     const view=F.dot(a.n,look);
     const shade=bad(a)?'#bf3824':chosen?'#a75d25':'#674630';
     const foot=F.lane(p.slot),z=F.row(p.slot);
     const tab=(x,y)=>project(p.cross?pg.at(foot+s*y,z-x,.03):pg.at(foot+s*x,z+y,.03));
     path([tab(-.54,0),tab(-.49,.24),tab(.49,.24),tab(.54,0)],p.fast?'#eca645':'#f6d8a4','#916842',.92);
     // A folded triangular easel along the back, with a collapsing knee.
     const on=screen(0,height*.37),tail=tab(0,-.48*Math.cos(a.b));
     path([tab(-.29,0),on,tail,tab(.29,0)],'#dbb887','#967149',.8);
     const o=screen(0,0),x=screen(1,0),y=screen(0,1);
     const poly=[screen(-width/2,0),screen(width/2,0),screen(width/2,height),screen(-width/2,height)];
     if(clip)bodies.push({i:idx,poly,base});
     if(Math.abs(view)<.012){
       path(poly,'#ddbd8a',shade,1.3);return;
     }
     const drawPlate=zOffset=>{
       const tx=screen(0,0,zOffset);
       plane(tx,screen(1,0,zOffset),screen(0,1,zOffset),()=>{
         g.scale(1,-1);
         if(!zOffset){
           if(chosen||bad(a)){g.shadowColor=shade;g.shadowBlur=dpi*7;}
           A.paint(g,p.id,-width/2,-height,width,height,spin);
         }else{
           g.shadowColor='#4e372aac';g.shadowBlur=2*dpi;g.shadowOffsetX=-.9*dpi;g.shadowOffsetY=1.2*dpi;
           g.drawImage(A.plate(p.id),-width/2,-height,width,height);
         }
       });
     };
     drawPlate(view>0?-.041:.041);drawPlate(0);
     if(bad(a)){
       g.setLineDash([6,5]);path(poly,'#e6503333','#bd3b24',2);g.setLineDash([]);
     }
   }
   g.save();g.shadowColor='#603b24'+(t<.8?'43':'20');g.shadowBlur=k*.39*dpi;
   g.shadowOffsetX=-.12*k*dpi;g.shadowOffsetY=.15*k*dpi;
   for(const pg of pages)draw(pg,-.27,.13,'#bda47c');
   g.restore();
   const front=pages.filter(pg=>F.dot(pg.n,look)>=0);
   for(const pg of front)sheet(pg,false);
   if(front.length===2){
     const [l,r]=pages;
     path([project(l.at(0,-Z)),project(l.at(0,Z)),project(r.at(0,Z)),project(r.at(0,-Z))],'#cfaf81','#8d724b',1);
   }
   cards.sort((a,b)=>F.dot(a.at(0,a.h*.43),look)-F.dot(b.at(0,b.h*.43),look));
   for(const a of cards)card(a);
   for(const pg of pages)if(!front.includes(pg)){
     if(hit){g.save();g.globalAlpha=.11;}
     sheet(pg,true);
     if(hit)g.restore();
   }
   if(clip){
     for(const a of cards){
       const p=a.p,i=pieces.indexOf(p);
       const chosen=i===selected&&!p.lock, warn=(slots[p.slot]>=0&&slots[p.slot]!==p.id);
       const [x,y]=project(a.at(0,0));
       const r=Math.max(8.5,Math.min(15,k*.265)),angle=(p.cross?Math.atan2(sx*sy,cx):Math.atan2(cx*sy,-sx))+(p.dir<0?Math.PI:0);
       const col=warn?'#bb4934':chosen?'#ae5a26':p.lock?'#6c694e':'#3e7160';
       const cy=y+r*.66;
       circle(x,cy,r+.6,'#fff6dd','#b9a077',1);
       circle(x,cy,r-.75,chosen?col:'#fff6dd',p.fast?'#e79728':col,p.fast?3:1.4);
       g.save();g.translate(x,cy);g.scale(r,r);g.lineCap='round';
       if(p.lock){
         circle(0,0,.43,'#ad8152','#76532f',.125);circle(.1,-.11,.16,ivoryColor);
       }else{
         g.rotate(angle);g.beginPath();g.moveTo(-.48,0);g.lineTo(.45,0);g.moveTo(.085,-.39);g.lineTo(.48,0);g.lineTo(.085,.39);
         g.lineWidth=.18;g.strokeStyle=chosen?'#fff5d3':col;g.stroke();
       }
       g.restore();
       if(warn){
         const size=Math.max(13,r*1.3);
         const u=x-r*2.35;
         circle(u,cy,size,'#fff7de','#b43a28',1.8);
         g.drawImage(A.icon(slots[p.slot]),u-size,cy-size,size*2,size*2);
       }
       if(p.fast){
         circle(x+r*.89,cy-r*.61,r*.53,'#ffc358','#925121',1);
         path([[x+r*.95,cy-r*.99],[x+r*.64,cy-r*.55],[x+r*.88,cy-r*.55],[x+r*.8,cy-r*.23],[x+r*1.14,cy-r*.65],[x+r*.9,cy-r*.65]],'#834512');
       }
     }
   }
   if(hit){
     const [x,y]=project(hit.point),r=Math.min(26,Math.max(16,k*.38));
     g.save();g.translate(x,y);
     circle(0,0,r,'#fffbefca','#b43f2e',2);
     for(let j=0;j<8;j++){
       g.rotate(Math.PI/4);g.beginPath();g.moveTo(0,r+4);g.lineTo(0,r+9);
       g.strokeStyle='#ad412b';g.lineWidth=2.6;g.stroke();
     }
     path([[-1,-r*.6],[r*.35,-r*.6],[0,-1],[r*.29,-1],[-r*.24,r*.63],[-r*.09,2],[-r*.34,2]],'#bf4932');
     g.restore();
   }
   return {spots,bodies,k};
 }
 const ivoryColor='#ffedbc';
 window.PaperBook={paint,styles};
})();
