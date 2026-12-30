/* The studio, the stamp palette and saved pieces share one illustration. */
const ChimePaint = (() => {
 'use strict';
 const tau=2*Math.PI;
 const tints=[
  ['#dbf4ed','#72bab8','#426e6d'],['#fff1d2','#e9b36c','#935c37'],
  ['#ffe9e3','#e69b9a','#915656'],['#ede9ff','#b2a4d6','#6c6389'],
  ['#e2f2fc','#84b2d9','#516e8a'],['#eff6d3','#9fbd73','#577550'],
  ['#ffebd0','#e79256','#935634'],['#fff9ed','#c4c6af','#807261']
 ];
 const paper=['#d65839','#508d73','#d79539','#7371a7','#447f9c','#ce7a8a','#6da7aa','#b2754d'];
 const ink='#704b34',gold='#ae7433',cream='#fff4cf';
 let c;
 function at(x,y,r,k,fn,ky=k){
  c.save();c.translate(x,y);c.rotate(r);c.scale(k,ky);fn();c.restore();
 }
 function setup(ctx){c=ctx;c.lineCap='round';c.lineJoin='round'}
 function paint(p,fill,stroke,width=1.8){
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
 }
 const path=(d,f,l,w)=>paint(new Path2D(d),f,l,w);
 const line=(d,l,w)=>path(d,null,l,w);
 function dot(x,y,a,b,f,l,w=1.4,r=0){let p=new Path2D();p.ellipse(x,y,a,b,r,0,tau);paint(p,f,l,w)}
 function gradient(x,y,u,v,...colors){let g=c.createLinearGradient(x,y,u,v);colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));return g}
 function glint(x,y,z,color=cream){at(x,y,0,z,()=>path('M0 -17Q2 -2 12 0Q1 1 0 16Q-2 2 -12 0Q-2 -2 0 -17',color,'#b78a44',1.3))}
 function leaf(x,y,r,k,col='#79a35c'){
  at(x,y,r,k,()=>{
   path('M0 0C-16 -11 -13 -33 6 -45Q25 -17 0 0',col,'#517448',1.25);
   line('M0 2L6 -38M3 -17l-7 -11M3 -14l9 -10','#415f3a',1.4);
   line('M-4 -11Q-11 -25 3 -39','#c9da89',1.9)
  })
 }
 function flower(x,y,k,n=5,f='#ffb0a0'){
  at(x,y,0,k,()=>{
   for(let i=0;i<n;i++)at(0,0,tau*i/n,1,()=>{
    path('M0 2C-9 -1 -16 -18 -5 -21L-1 -18L2 -22C15 -24 13 -2 0 2Z',f,'#ae634e',1.2);
    line('M0 -4L-3 -13M2 -6l2 -6','#ffdbbd',1.9)
   });
   for(let i=0;i<7;i++)dot(5*Math.cos(i*.91),5*Math.sin(i*.91),2,2,'#ffda69','#c67834',.6);
   dot(0,0,3,3,'#df8832')
  })
 }
 function koi(){
  path('M-19 1Q-37 -17 -60 -10Q-56 0 -65 11Q-47 20 -30 11L-47 30Q-17 28 -12 9',gradient(-60,0,-22,20,'#ffd1a0','#ef703b','#c63f27'),'#a34224');
  line('M-24 8Q-44 11 -57 5M-30 3Q-46 -4 -56 -5M-24 15L-38 26','#ffc179',1.6);
  path('M-9 -14Q-21 -40 18 -26L28 -15L0 3M17 7Q28 29 -7 36Q-9 24 0 16',gradient(-4,-27,11,36,'#dc532a','#fc8141','#ffc079'),'#ae482d');
  path('M-30 6C-8 -24 19 -31 44 -20Q61 -13 62 0C54 20 22 26 -6 12Q-17 5 -30 6Z',gradient(19,-22,19,23,'#ffb877','#eb592d','#ca4324'),'#a5422b',1.8);
  path('M-26 4Q-9 -6 2 -4C21 4 18 -22 34 -23Q44 -20 46 -19C31 -16 47 -7 36 3Q16 14 21 19Q10 18 -4 11Q-11 6 -26 4','#ffefc7');
  path('M-3 3Q-3 19 -21 19Q-25 12 -16 7','#f79955','#b3462b',1.3);
  dot(49,-8,5.5,5.8,'#ffefcf','#ae593a');dot(50,-8,3.7,4.3,'#472b23');dot(51,-10,1.3,1.3,'white');
  line('M52 5Q56 7 60 2M15 -16Q4 -13 0 -10','#ffdb9c',2);
  for(let i=0;i<3;i++)at(20-i*9,-6+i,0,1,()=>line('M0 0q-6 3 0 6','#cb7338',1.1))
 }
 function rabbit(){
  for(let s of [-1,1])at(s*13,-17,s*.24,1,()=>{
   dot(0,-12,10,28,'#fff8dc','#86593a');dot(0,-14,5,18,'#f4b3a1')
  });
  dot(0,7,34,27,'#fff5db',ink,1.8);for(let s of [-1,1]){
   dot(14*s,5,3.2,4.5,'#664128');dot(21*s,12,6,3,'#efa791')
  }
  dot(0,11,3,2.4,'#ba7659');line('M0 12q0 10 -7 4M0 12q0 10 7 4',ink,1.6);
  flower(-24,-10,.62)
 }
 function motif(i){
  switch(i){
   case 0:koi();break;
   case 1:
    line('M-56 27Q-30 18 -18 8Q11 -7 48 -21M-22 12Q-7 -8 -17 -30M10 -6Q32 -9 40 10','#7e583f',3);
    leaf(11,-6,.15,.74);leaf(-29,15,-1.7,.56);leaf(28,-14,1.8,.6);
    flower(-19,-4,1.18);flower(16,2,.86);flower(44,-22,.78);flower(-41,24,.6);
    break;
   case 2:
    line('M-37 30Q4 10 36 -29','#648449',3);leaf(-20,19,-.45,1.1);leaf(-4,7,1.91,.99);leaf(13,-5,-.26,.83);leaf(27,-18,1.17,.83);
    dot(0,-21,6,6,'#f2ac38','#af672f');dot(13,16,5,5,'#e76d40','#aa4c28');
    break;
   case 3:
    path('M-24 14Q-28 -5 -7 -13Q14 -31 33 -9Q52 -14 56 -29Q59 -5 46 0Q67 1 60 17Q45 7 33 6Q11 26 -24 14',gradient(-10,-17,2,17,'#609aa8','#365e77'),'#30546a');
    path('M-22 5Q0 16 26 8Q-2 27 -24 14','#fff3cf');dot(-10,-3,3,3,'#252d3a');
    line('M-13 -19Q-14 -39 -35 -32M-11 -21Q-2 -40 6 -35','#398e9e',3);
    for(let j=0;j<3;j++)at(-50+j*34,24,0,1,()=>line('M0 0q9 7 17 0t17 0','#4e8fa6',3));
    break;
   case 4:at(0,5,0,.85,rabbit);break;
   case 5:
    path('M0 -30Q-38 -17 -19 13Q-42 20 -42 -13Q-46 28 -14 29Q22 33 27 6Q2 20 -9 -1Q-13 -13 0 -30','#f4bf55','#bd762e');
    glint(28,-19,1.3,'#ffdc86');glint(49,7,.6);glint(8,-10,.53);glint(-42,-24,.48);break;
   case 6:
    for(let j=0;j<6;j++)at(0,0,j*tau/6,1,()=>{
     line('M0 0L0 -38M-11 -31L0 -19L11 -31M-7 -16L0 -10L7 -16','#438591',4.5);
     line('M0 0L0 -38M-11 -31L0 -19L11 -31M-7 -16L0 -10L7 -16','#fff9ed',2.3);
     dot(0,-40,4,4,'#fff9ed','#438591')
    });dot(0,0,7,7,'#ffd98c',gold);break;
   case 7:
    path('M-52 24L-17 -28Q-13 -37 -5 -31L35 24Z','#56878b','#335e6e');
    path('M-32 -5L-16 -29Q-13 -34 -6 -29L12 -5L0 -10L-10 -3L-16 -12Z','#fffbea');
    dot(29,-17,16,16,'#f68b52','#b4612a');
    path('M-60 23Q-32 8 -9 23Q23 -3 59 23Z','#86ad72','#4d764b');line('M-58 27h117','#3f7470',2);
    break
  }
 }
 function brass(x,y,z){
  dot(x,y,z,z,gradient(x-z,y-z,x+z,y+z,'#fff9cc','#eaa545','#9b5527','#efbf54'),ink,1.4);
  dot(x-z*.29,y-z*.38,z*.28,z*.21,'#fff7cd')
 }
 // Marks remember the face seen by the artist. Project onto the curved wall.
 function projection(x,delta){
  if(!delta)return {x,scale:1,back:false};
  const a=Math.asin(Math.max(-1,Math.min(1,x/166)));
  const b=a+delta*Math.PI/180;
  const scale=Math.cos(b)/Math.max(.45,Math.cos(a));
  return {x:166*Math.sin(b),scale:Math.max(-1.3,Math.min(1.3,scale)),back:scale<0};
 }
 // Surface coordinates stay normalized so a resized bell keeps the whole drawing.
 function shell(piece,show,t,ghost){
  const [wash,hue,edge]=tints[piece.glass];
  const body=new Path2D('M-157 213C-193 72 -120 4 1 3C121 4 193 75 157 213Q-2 270 -157 213Z');
  const g=gradient(-160,0,160,0,hue+'de',wash+'b5',wash+'44',hue+'6b',hue+'c7');
  paint(body,g,edge,2.4);
  c.save();c.clip(body);
  dot(0,213,155,35,hue+'63',edge+'a2',1.5);
  line('M-159 202Q0 132 158 202','#fffdf0ad',3);
  for(let i=0;i<42;i++){
   const x=161*Math.sin(489*i+17),y=124+108*Math.cos(i*72.5);
   dot(x,y,2+i%3,1.6+i%3,'#fffee853',edge+'44',.9);
   dot(x+.3,y-1,1,1,'#fffcea')
  }
  if(show){
   brass(0,33,6)
  }
  function decal(item,back){
   const delta=(item.face||0)-(piece.face||0);
   if(item.dots){
    const trace=new Path2D(),p=item.dots;
    let active=false;
    for(const [x,y] of p){
     const q=projection(x,delta);
     if(q.back!==back){active=false;continue}
     if(active)trace.lineTo(q.x,y);
     else{trace.moveTo(q.x,y);dot(q.x,y,2.6,2.6,paper[item.m]);active=true}
    }
    paint(trace,null,paper[item.m],5);
    return
   }
   const {x,y,m,z,r}=item,q=projection(x,delta);
   if(q.back!==back)return;
   at(q.x,y,q.back?-r:r,q.scale*z*(1-.23*Math.abs(x/144))*(item.flip?-1:1),()=>motif(m),z);
  }
  c.save();c.globalAlpha=.19;piece.marks.forEach(item=>decal(item,true));c.restore();
  piece.marks.forEach(item=>decal(item,false));
  if(ghost){c.save();c.globalAlpha=.74;decal(ghost,false);c.restore()}
  line('M-151 161C-162 94 -126 38 -59 24','#fffbe88e',21);
  line('M-147 131Q-141 79 -112 60M-104 52Q-87 39 -68 36','#fffef4ee',7);
  line('M114 44Q167 97 146 175M-143 181l4 15','#fffbd5ca',5);
  line('M-165 171Q-147 259 34 231',hue+'b0',9);
  const h=95+Math.cos(t)*15;
  glint(126,h,.79,'#fffde8');dot(113,h-16,3,3,'#fffdec');
  c.restore();
  line('M-158 212Q-68 178 0 180Q87 179 157 212',edge+'62',1.5);
  line('M-156 214Q-6 268 156 214',edge,4.5);
  line('M-155 211Q0 264 155 211','#fff6dc',3);
  line('M-151 217Q0 273 151 217',edge+'99',1.5);
  for(let j=0;j<18;j++)at(103+j*2.2,214-j*.8,-.22,1,()=>line('M0 0l3 -6',edge+'61',1));
  dot(0,6,24,6,hue,edge);dot(0,3,15,4,'#fff9e499',edge);
 }
 function ribbon(piece){
  const tone=paper[piece.tag];
  const tab='M-30 1Q-6 -2 31 0Q26 52 32 123L-27 126Q-36 53 -30 1Z';
  path(tab,gradient(-29,0,31,113,tone,tone+'c9',tone),ink,1.7);
  line('M-24 6Q0 3 25 5Q20 49 26 117L-21 120Q-29 34 -24 6Z',cream,1.2);
  dot(0,12,4.6,4.6,cream,gold);line('M0 12V-7',ink,2.6);
  at(0,63,-Math.PI*.48,.61,()=>{dot(0,0,46,32,cream+'df');at(0,0,0,.74,()=>motif(piece.tag))});
  for(let j=0;j<3;j++){glint(11*j-11,103,j===1?.37:.25)}
 }
 function bell(piece,x,y,scale,swing=.06,clapper=-.26,t=0,phase=3,ghost=null){
  const done=phase>=2,width=.83+piece.size*.23,height=.82+piece.size*.2;
  line('M'+x+' -800V'+(y+3),ink,2.8);
  at(x,y,swing,scale,()=>{
   dot(0,-4,8,14,null,ink,3);brass(0,3,9);
   at(0,7,0,width,()=>shell(piece,done,t,ghost),height);
   if(done){
    at(0,10,clapper,1,()=>{
     const cy=height*208;
     line('M0 3V'+(cy+49),ink,2.6);
     brass(0,cy-13,15);brass(0,cy+16,6);
     at(0,cy+48,-clapper*.52,1,()=>ribbon(piece));
    });
   }
  })
 }
 function scene(ctx,piece,state){
  setup(ctx);
  const {phase,power,t,swing,clapper,ghost,ringAge}=state;
  if(phase<2){
   const size=phase===0?1.01+.33*power:1.55;
   const y=phase===0?250-size*114:57;
   if(!phase){
    path('M300 -800H340V'+y+'H300Z',gradient(300,0,340,0,'#ad7743','#f2c979','#fff1b2','#b57539'),ink,2);
    for(let i=0;i<3;i++)dot(320,y-34+i*8,24,6,'#a76132',ink);
    for(let i=0;i<7;i++){
     const u=(i/7+t*.18)%1;
     const x=320+Math.sin(i*44+u*2)*(143+power*141);
     dot(x,421-u*300,4+i*1.6,4+i*1.6,'#f6ffff5f','#74aba989',1.6);
     dot(x-2,419-u*300,2.6,2,'#fffef5')
    }
    if(power<.99){
     c.setLineDash([6,12]);dot(320,249,228,175,null,'#c4925b72',2);c.setLineDash([])
    }
   }
   bell(piece,320,y,size,0,0,t,phase,ghost);
  } else {
   bell(piece,320,39,1.1,swing,clapper,t);
   if(ringAge<.74){
    c.save();c.globalAlpha=1-ringAge/.74;
    for(let k of [-1,1])at(320+k*(218+ringAge*62),210,.04,k,()=>{
     line('M0 -25q12 20 3 43M17 -39q19 33 8 59','#bd7d39',3);
     glint(21,-60,.63)
    },1);
    c.restore()
   }
  }
 }
 function chip(ctx,index,phase){
  setup(ctx);
  if(!phase){
   const [a,b,d]=tints[index];dot(36,36,25,25,gradient(12,10,55,64,a,b),d,1.8);
   line('M18 34Q20 23 30 19','#fffbeedd',5);dot(44,44,3,3,cream)
  }else if(phase===4){
   const col=paper[index];
   line('M12 50Q45 -6 36 35T61 20',col,8);
   dot(13,50,4,4,col)
  }else if(phase===1){at(36,36,0,.51,()=>motif(index))}
  else at(36,3,.08,.52,()=>ribbon({tag:index}))
 }
 return {scene,chip,setup,bell,motif,projection};
})();
