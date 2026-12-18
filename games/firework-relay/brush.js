/* The same cut-paper shapes are used by the stage, legend, studio and cover. */
window.Brush=(()=>{
 const PI=Math.PI,TAU=PI*2;
 const palette={
   ring:['#ff9872','#ca5945','#fff0bd'],
   fan:['#9de1c8','#418e88','#ffffce'],
   delay:['#ffce70','#c37736','#fff6c7'],
   seek:['#cbb1ef','#9861ac','#ffedcf'],
   match:['#ffdc87','#df8d4a','#fffbe1']
 };
 const dark='#643e36';
 function path(c,s,col,width=1,edge=dark){
   const p=new Path2D(s);
   if(col){c.fillStyle=col;c.fill(p);}
   if(width){c.lineWidth=width;c.strokeStyle=edge;c.stroke(p);}
 }
 function dot(c,x,y,r,col,edge,width=1){
   c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill();
   if(edge){c.strokeStyle=edge;c.lineWidth=width;c.stroke();}
 }
 function ray(c,x,y,dx,dy,col,lw=1){
   c.lineWidth=lw;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(dx,dy);c.stroke();
 }
 function twinkle(c,x,y,r,col){
   c.save();c.translate(x,y);c.scale(r,r);
   path(c,'M0-1 Q.13-.1 .8 0 Q.14 .15 0 1 Q-.12 .14-.8 0 Q-.12-.13 0-1Z',col,0);
   c.restore();
 }
 function token(c,k,x,y,dir=0,size=1,t=0) {
   const [col,shade,cream]=palette[k];
   c.save();c.translate(x,y);c.scale(size,size);c.lineCap='round';c.lineJoin='round';
   dot(c,0,1.8,14.8,'#151e2d4a');
   if(k==='fan')c.rotate(dir);
   else c.rotate(Math.sin(x*.07+t*1.8)*.095);
   if(k==='seek'){
     path(c,'M-2 -7Q-17 -1 -18 12L-12 9L-13 13Q-4 12 4 5Z',shade,1,'#f5d8eb');
     ray(c,-2,0,-14,8,cream,1.25);ray(c,1,3,-9,10,cream,.88);
     path(c,'M4-15 Q5-15 8-7L16-5Q18-5 12 1L12 10Q12 11 4 7L-4 10Q-6 10-4 1L-10-6L-1-7Z',col,1.5,'#ffebda');
     path(c,'M4-15L4 0 12 10 4 7-4 10 0 2-10-6-1-7Z',shade,.5,'#a675ae');
     twinkle(c,4,-2,6,cream);
     dot(c,9,-5,1,cream);
   }else if(k==='fan'){
     path(c,'M-13 2L7-12Q17-4 10 11Z',shade,1.3,'#c9f8e6');
     path(c,'M-14 0L8-13Q11-11 10-8Q14-6 13-3Q17 0 13 3Q14 7 10 8Q11 11 8 13Z',col,1.3,'#d8ffe9');
     for(let a=-2;a<=2;a++)ray(c,-12,0,14-a*a,a*4,shade,1.2);
     path(c,'M-11 0L5-3 12 0 5 3Z',cream,.4,shade);
     dot(c,-12,0,2.8,'#ffe9a1',dark,.8);
     path(c,'M17-3L20 0 17 3',null,1.6,cream);
   }else if(k==='delay'){
     path(c,'M-3-10 Q-9-18 0-18Q9-18 3-10M11-7L14-10',null,1.4,cream);
     dot(c,0,0,13.5,shade,'#fff0b9',1.2);dot(c,0,-.7,11.6,col,dark,.8);
     dot(c,0,-.5,9.7,cream,shade,.8);
     for(let i=0;i<12;i++){
       c.rotate(TAU/12);
       ray(c,0,-7.8,0,-8.6,shade,i%3?1:1.7);
     }
     path(c,'M-.2-5.7V0L5 2.3',null,1.85,dark);dot(c,0,0,1.6,shade);
   }else{
     c.rotate(.21);
     path(c,'M1-10Q0-18 7-17',null,1.7,'#ffe5ad');twinkle(c,8,-17,3.5,'#ffe5ad');
     path(c,'M-4-10L-3-15H3L4-10Z',cream,1,shade);
     dot(c,0,0,13.3,shade,'#ffd9ad',1.5);
     dot(c,-.7,-1.4,11.8,col,dark,.65);
     path(c,'M-7-7Q-5-10-1-10',null,1.7,'#ffdcad');
     path(c,'M-10-3Q-11 4-6 9M10-4Q11 3 6 9',null,.9,shade);
     for(let j=0;j<6;j++){
       c.rotate(PI/3);
       path(c,'M0 0Q-4-4-.5-7.5Q3.6-6 0 0Z',cream,.54,shade);
     }
     dot(c,0,0,2.7,'#ffcf65',shade,.8);
   }
   c.restore();
 }
 function icon(k){
   const el=document.createElement('canvas');el.width=el.height=114;el.setAttribute('aria-hidden','true');
   const c=el.getContext('2d');c.scale(3,3);token(c,k,19,19,-.35,.90,0);return el;
 }
 function sky(c){
   c.save();
   const paint=c.createLinearGradient(0,0,95,420);paint.addColorStop(0,'#253447');paint.addColorStop(.73,'#314760');paint.addColorStop(1,'#445971');c.fillStyle=paint;c.fillRect(0,0,360,420);
   let seed=19;
   const rand=()=>((seed=seed*16807%2147483647)/2147483647);
   for(let j=0;j<14500;j++){
     const x=rand()*360,y=rand()*420;
     c.fillStyle=rand()>.48?'#ede5ce11':'#111d2d15';
     c.fillRect(x,y,rand()*1.65,.65);
   }
   for(let i=0;i<58;i++){
     const x=18+324*rand(),y=18+384*rand();
     if(i%7===0)twinkle(c,x,y,rand()*2+1.4,'#e0e6ce88');
     else dot(c,x,y,.45+rand()*.65,'#c5d9df67');
   }
   // A quiet riverside village frames the active area.
   path(c,'M45 30C26 30 23 56 43 60Q59 62 63 46Q42 58 45 30Z','#efdeae',1,'#ffe9b9');
   twinkle(c,60,30,4,'#f8e4af');
   twinkle(c,69,39,2.3,'#ffd9ae');
   path(c,'M0 354Q36 336 75 359T158 367Q183 349 218 363T300 354Q332 345 360 351V393H0Z','#36495e',0);
   path(c,'M0 374Q33 365 65 372T165 379Q210 364 268 375T360 360V390H0Z','#29394b',0);
   for(let i=0;i<21;i++){
     const x=2+i*18,y=367+rand()*11;
     c.save();c.translate(x,y);c.scale(.7+rand()*.36,.69+rand()*.42);
     path(c,'M-9 18V1H-12L0-8L12 1H9V18Z','#233040',0);
     ray(c,-11,1,-.5,-8,'#637180',.7);
     for(let w=0;w<3;w++){
       if(rand()<.24)continue;
       c.fillStyle=rand()<.62?'#e5b781':'#fff1af';
       c.fillRect(-6+w*5,4,2,3.6);
     }
     c.restore();
   }
   path(c,'M0 386Q90 384 180 386T360 386V420H0Z','#30445a',0);
   for(let j=0;j<95;j++){
     const x=rand()*360,y=388+rand()*20;
     ray(c,x,y,x+rand()*10+1,y-.4,j%3?'#95a8ba63':'#ffcf8f83',.6+rand()*.6);
   }
   c.strokeStyle='#e2e0bd77';c.lineWidth=.8;c.setLineDash([2,5]);c.beginPath();c.roundRect(7,7,346,406,11);c.stroke();c.setLineDash([]);
   for(let i=0;i<4;i++){
     c.save();c.translate(i%2?360:0,i>1?420:0);c.scale(i%2?-1:1,i>1?-1:1);
     path(c,'M7 31L7 18Q7 7 18 7H31M13 24Q14 14 24 13',null,1,'#f2dfaa9a');
     twinkle(c,19,19,3.4,'#fae6acb8');c.restore();
   }
   c.restore();
 }
 function bloom(c,b,age,still=false,print=false){
   if(age<0||age>1.19)return;
   const [col,shade,cream]=palette[b.kind],fan=b.kind==='fan';
   const r=Relay.radius[b.kind],u=Math.min(age/.46,1);
   const fade=age<.47?1:Math.max(0,1-(age-.47)/.72);
   c.save();c.translate(b.x,b.y);c.lineCap='round';c.globalAlpha*=fade;
   if(b.kind==='seek'&&b.target!==undefined&&!print){
     for(let i=0;i<9;i++)twinkle(c,Math.cos(i*.698)*u*19,Math.sin(i*.698)*u*19,3,col);
   }else{
     const n=fan?17:print?31:23;
     const spin=.8*Math.sin(b.x+b.y);
     const top=print?shade:cream;
     for(let i=0;i<n;i++){
       const a=fan?b.dir+(i/(n-1)-.5)*TAU/3:TAU*i/n+spin;
       const length=(.79+.2*Math.cos(i*4.9+spin))*r*(still?.95:u);
       const dx=Math.cos(a)*length,dy=Math.sin(a)*length;
       const bend=still?0:Math.max(0,age-.25)**2*26;
       const drop=bend+Math.sin(a*.4)*4;
       const lineColor=print?(i%2?shade:col):i%2?col:cream;
       c.beginPath();
       c.moveTo(dx*.15,dy*.15);
       c.quadraticCurveTo(dx*.65,dy*.65-5,dx,dy+drop);
       c.strokeStyle=lineColor;c.lineWidth=(i%2?1.15:.8)*(print?1.5:1);c.stroke();
       if(i%3===0)twinkle(c,dx,dy+drop,print?4.2:3.2,top);
       else dot(c,dx,dy+drop,print?2.15:1.75,col,top,.7);
       if(i%2)dot(c,dx*.66,dy*.66-2,1,top);
     }
   }
   twinkle(c,0,0,9*fade+1,print?shade:cream);
   c.restore();
 }
 return {token,sky,bloom,icon,twinkle,dot,ray,palette};
})();
