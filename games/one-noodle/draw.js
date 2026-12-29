'use strict';
const Painter = (() => {
 const canvas=document.querySelector('#game'), ctx=canvas.getContext('2d');
 const atlas=document.querySelector('#food'),bowl=document.querySelector('#bowl');
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const pi=Math.PI, {clamp,top}=Noodle;
 const sprites=[];
 function prepare(){
   for(let i=0;i<9;i++){
     const tile=document.createElement('canvas');tile.width=tile.height=418;
     const c=tile.getContext('2d');
     c.drawImage(atlas,i%3*418,Math.floor(i/3)*418,418,418,0,0,418,418);
     // Feather the margins of each translucent watercolour tile, including whiskers.
     c.globalCompositeOperation='destination-in';
     for(let k=0;k<2;k++)c.drawImage(atlas,i%3*418,Math.floor(i/3)*418,418,418,0,0,418,418);
     for(const dim of [0,1]){
       const g=c.createLinearGradient(0,0,dim?418:0,dim?0:418);
       for(const [p,a] of [[0,0],[.025,.82],[.07,1],[.93,1],[.985,.64],[1,0]])
         g.addColorStop(p,'rgba(0,0,0,'+a+')');
       c.fillStyle=g;c.fillRect(0,0,418,418)
     }
     sprites[i]=tile;
   }
 }
 function line(path,color,w,x=0,y=0){
   ctx.save();ctx.translate(x,y);ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke(path);ctx.restore()
 }
 function oval(x,y,rx,ry,fill,stroke,w=1){
   ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,pi*2);
   if(fill){ctx.fillStyle=fill;ctx.fill()}
   if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke()}
 }
 function spline(points){
   const path=new Path2D();path.moveTo(...points[0]);
   for(let i=1;i<points.length;i++){
     const a=points[i-2]||points[0],b=points[i-1],c=points[i],d=points[i+1]||c;
     path.bezierCurveTo(b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,
       c[0]-(d[0]-b[0])/6,c[1]-(d[1]-b[1])/6,...c)
   }
   return path;
 }
 function strand(path,w=13,pale=false){
   line(path,'#98522242',w+3,-1,4);
   line(path,pale?'#a16e3d':'#925126',w+1);
   line(path,pale?'#f3c38b':'#f6b74a',w-2);
   line(path,pale?'#ffe6b9':'#ffe68b',w-4,0,-1);
   line(path,'#fff9d2',w*.24,-.5,-w*.25);
 }
 function stick(x,y,angle,len,back){
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);
   const p=new Path2D();
   p.moveTo(-3,-3);p.lineTo(len,-7);p.quadraticCurveTo(len+5,-1,len,7);
   p.lineTo(-3,3);p.quadraticCurveTo(-6,.3,-3,-3);
   line(p,'#7748253d',3,-2,5);line(p,'#6f3925',3);
   ctx.clip(p);
   const grad=ctx.createLinearGradient(0,-6,0,8);
   for(const [a,c] of [[0,'#bb652e'],[.28,'#ffe3a1'],[.67,'#ce8243'],[1,'#915332']])grad.addColorStop(a,c);
   ctx.fillStyle=grad;ctx.fillRect(-6,-8,len+10,16);
   for(let i=0;i<6;i++)line(new Path2D('M5 '+(i-3)+'q58 -1 125 '+Math.sin(i)*3),'#8841226e',.6);
   ctx.fillStyle='#b9462a';ctx.fillRect(len*.62,-8,len,16);
   ctx.fillStyle='#f5c577';
   for(const v of [.63,.66,.9,.92])ctx.fillRect(len*v,-8,2,16);
   line(new Path2D('M'+len*.63+' -3L'+len+' -4'),'#ffad7b',1.7);
   if(back){ctx.fillStyle='#79372230';ctx.fillRect(-6,-8,len+10,16)}
   ctx.restore();
 }
 function arrow(x,y,angle,size=1){
   ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(size,size);
   const a=new Path2D('M0 13Q-1 2 0 -12M-10 -3L0 -14L10 -3');
   line(a,'#fff7d8',9);line(a,'#426f5b',5);ctx.restore();
 }
 function tail(s,t){
   const side=s.level%2?-1:1,coil=s.level%3;
   const points=[[0,0],[1,27],[-23,51],[-63,49],[-73,23],[-48,18],[-47,40],[-90,26],
     [-121,-5],[-127,-42],[-111,-65],[-89,-49],[-115,-28],[-155,-52],[-164,-99],
     [-145,-148],[-109,-126],[-124,-93],[-104,-83],[-69,-116],[-33,-100]];
   const count=(points.length-1)*(1-s.draw/top), list=[];
   for(let i=0;i<=Math.ceil(count);i++){
     const k=Math.max(i-1,0),f=Math.min(1,count-k);
     const x=points[k][0]*(1-f)+points[i][0]*f,y=points[k][1]*(1-f)+points[i][1]*f;
     list.push([side*(x*(1-.04*coil)+Math.sin(i*1.6+t)*Math.min(1,i*.5)*1.4),y]);
   }
   if(count>.01)strand(spline(list),13);
   // A slipknot travels towards the pickup point as the tail is fed through.
   const until=Noodle.bowls[s.level].knots[s.knot]-s.draw;
   if(until<=60){
     const r=s.lock===2?11+s.loose*40:20;
     const x=-side*clamp(until*.45,0,28);
     strand(spline([[0,0],[x+r,9],[x+r,28],[x,35],[x-r,22],[x,4],[0,0]]),10);
   }
 }
 function draw(s,now,ending=0){
   if(!sprites.length)return;
   const t=motion.matches?0:now/1000, lost=s.status==='lost',win=s.status==='won';
   const end=motion.matches?1:clamp(ending/.48,0,1);
   const heat=s.tension>.84, held=s.held||win||lost;
   ctx.setTransform(canvas.width/480,0,0,canvas.height/536,0,0);
   ctx.clearRect(0,0,480,536);ctx.lineCap='round';ctx.lineJoin='round';
   const cat=win?8:heat||s.lock||lost?7:6;
   
   for(let i=1;i<=6;i++)oval(234,300,215+i*2,213+i*2,'#74563608');
   ctx.drawImage(bowl,12,62,460,460);
   ctx.save();
   ctx.translate(98+clamp(s.x*.065,-6,6),74+Math.sin(t*2)*1.5);
   ctx.rotate(-.48);
   ctx.drawImage(sprites[cat],-63,-63,126,126);
   ctx.restore();
   ctx.save();ctx.translate(240,383);
   for(const [ax,ay,r] of [[-72,-221,6],[-62,-225,4],[136,-138,5],[145,-130,6],[60,24,6],[-119,-6,4],[-133,-11,6],[-141,-118,5],[58,-224,5]]){
     ctx.save();ctx.translate(ax,ay);ctx.rotate(ax/10);
     oval(0,1,r,r*.69,null,'#6c7737',3.4);
     oval(0,0,r,r*.69,null,'#b5be58',2.4);
     oval(3*r/2,-r,1.6,1.2,'#fff9c8');ctx.restore();
   }
   const x=s.x, y=-s.h-(win?end*15:0)-(lost?end*34:0);
   if(!win)tail(s,t);
   if(s.status==='play'&&s.speed>1){
     for(let i=0;i<2;i++){
       const a=(s.ticks/115+i/2)%1;
       ctx.globalAlpha=1-a;oval(0,3,13+a*29,5+a*11,null,'#fffde1',2);
     }
     ctx.globalAlpha=1;
   }
   // The submerged crossing strands terminate in curled, slightly pink tips.
   for(const [i,o] of s.items.entries()){
     const px=o.cx,py=-o.h;
     if(o.kind===6){
       const d=o.side,dist=Math.sqrt(173**2-(py+93)**2);
       const pts=[[d*(dist-26),py-20],[d*(dist-15),py+5],[(d*dist+px)/2,py-2],
         [px+29*d,py+3],[px+13*d,py-2],[px+13*d,py-15],[px+23*d,py-14],[px+18*d,py-4]];
       strand(spline(pts),12,true);
     }else{
       const size=o.r*2.08;
       oval(px,py+5,o.r*.89,o.r*.86,'#894c2640');
       ctx.save();ctx.translate(px,py);ctx.rotate((i%2?1:-1)*.28+Math.sin(t+o.h)*.035);
       ctx.drawImage(sprites[o.kind],-size/2,-size/2,size,size);ctx.restore();
     }
     if(s.hit===i&&!s.lock)arrow(px+(x<px?-1:1)*(o.kind===6?12:o.r+15),py+14,x<px?-pi/2:pi/2,.89);
   }
   const n=Math.max(2,Math.ceil(s.h/6)),points=[];
   for(let i=0;i<=n;i++){
     const f=i/n;
     const vx=s.nodes[i].x+(win?end*(1-f)*(x-s.nodes[i].x+16*Math.sin(11*f)):0);
     points.push([vx,-s.h*f-(win?end*(92-77*f):0)+Math.sin(f*pi)*Math.sin(t*5)*Math.min(3,s.h*.06)]);
   }
   if(lost){
     const k=Math.floor(n*.65),q=points[k],gap=end*26;
     const cut=[q[0]-end*4,q[1]+gap],stub=[q[0]+end*10,q[1]-gap];
     strand(spline([...points.slice(0,k),cut]));
     strand(spline([stub,[x-4,y+13],[x,y]]));
     for(const p of [cut,stub]){
       oval(...p,6.6,3.8,'#fff8cb','#a8532b',1.5);
       oval(p[0]-1,p[1],2.8,1.5,'#f6be65');
     }
     for(let j=0;j<6;j++){
       const a=pi*j/3;ctx.save();ctx.translate(...q);ctx.rotate(a);
       line(new Path2D('M16 0l11 0'),'#c44426',3);ctx.restore();
     }
   }else if(s.h>1||Math.abs(s.x)>1){
     strand(spline(points),heat?10:13);
   }
   if(s.lock){
     const r=10+s.loose*26;
     strand(spline([[x,y],[x-r,y-9],[x-r-7,y+4],[x,y+13],[x+r,y+2],[x+r,y-13],[x,y]]),10);
   }
   const next=Noodle.guide(s);
   if(!held){
     oval(x,y,25+Math.sin(t*3)*2,25+Math.sin(t*3)*2,'#fffde238','#fff8d6',3);
     if(!s.lock&&!next&&s.hit===-1)arrow(x,y-48-Math.sin(t*3)*5,0);
   }
   if(heat||s.lock){
     const p=new Path2D('M-24 -13l-8 -7M-16 -23l-3 -11M-28 -3l-11 -2');
     line(p,'#fffce3',7,x,y);line(p,'#b3371e',4,x,y);
   }
   // Rotate the pair around a shared grip; open when resting.
   const rot=clamp(-.42+x*.002+s.h*.0013,-.58+Math.max(0,s.h-180)*.0043,.36);
   const len=clamp(223-x,76,218);
   const gap=held?4:13;
   stick(x,y-gap,rot-.09,len,true);
   oval(x,y,7,7,'#fff0a6','#975229',1.7);
   stick(x+1,y+gap,rot+.06,len+6,false);
   if(!win&&!lost&&s.held&&s.speed<0) {
     arrow(x,y+37,pi,.95);
   }else if(!win&&!lost&&!s.lock&&s.hit===-1&&next){
       const dir=-next.side||Math.sign(x-next.cx)||1;
       const ax=clamp(next.cx+dir*(next.side?25:next.r+20),-145,145);
       arrow(ax,-next.h+12,dir*.52,held?.84:1);
   }
   if(s.held&&!lost&&!win&&s.th-s.draw>22){
     ctx.setLineDash([3,6]);const a=new Path2D();a.moveTo(x,y);a.lineTo(s.tx,-Math.min(360,s.th));
     line(a,heat?'#bc4021':'#fffee3',3);ctx.setLineDash([]);
     oval(s.tx,-Math.min(360,s.th),7,7,'#fff8dd',heat?'#bc4021':'#697352',2);
   }
   if(win)for(let i=0;i<7;i++){
     const a=i*2.4,l=20+end*55;
     const p=new Path2D('M0 -8Q1 -1 6 0Q1 0 0 9Q-1 0 -6 0Q-1 0 0 -8');
     line(p,'#fff8d9',2,x+Math.sin(a)*l,y+44+Math.cos(a)*l);
   }
   ctx.restore();
 }
 function portrait(canvas,frame){canvas.width=canvas.height=192;canvas.getContext('2d').drawImage(sprites[frame],0,0,192,192)}
 return {prepare,draw,portrait};
})();




