/* Small pencil drawings in 100-unit cells. Cache at drawing resolution so the
   texture stays on the instrument, including while the cookie is turning. */
(() => {
  'use strict';
  const cache=new Map(), ink='#664331',crumb='#a3642d';
  let c, seed=394;
  function rand() {seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function wash(a,b,y1=-30,y2=28) {
    const g=c.createLinearGradient(6,y1,-6,y2);g.addColorStop(0,a);g.addColorStop(1,b);return g;
  }
  function paint(fill,edge=ink,w=1.65) {
    if(fill){c.fillStyle=fill;c.fill()}
    if(!edge)return;
    c.strokeStyle=edge;c.lineWidth=w;c.stroke();
    c.save();c.globalAlpha*=.23;c.translate(.57,-.38);c.lineWidth=w*.7;c.stroke();c.restore();
  }
  function path(d,fill,edge=ink,w=1.6) {
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(edge) {
      c.strokeStyle=edge;c.lineWidth=w;c.stroke(p);
      c.save();c.globalAlpha*=.24;c.translate(-.58,.36);c.lineWidth=w*.72;c.stroke(p);c.restore();
    }
  }
  function line(d,col=ink,w=1.5){path(d,null,col,w)}
  function oval(x,y,rx,ry,color,stroke=null,w=1.5,a=0){
    c.beginPath();c.ellipse(x,y,rx,ry,a,0,Math.PI*2);paint(color,stroke,w)
  }
  function rect(x,y,w,h,r,col,edge,lw) {
    c.beginPath();c.roundRect(x,y,w,h,r);paint(col,edge,lw)
  }
  function shade(x,y,w,h){for(let i=0;i<6;i++)oval(x-1,y,w-i*1.7,h-i*.7,'rgba(95,57,27,.047)')}
  function flecks(n,x,y,w,h,col='#8a411728'){
    for(let i=0;i<n;i++)oval(x+rand()*w,y+rand()*h,.3+rand()*.8,.3+rand()*.6,i%2?col:'#fffadb4a')
  }
  function mirror(fn){
    c.save();fn(1);c.scale(-1,1);fn(-1);c.restore();
  }
  function sewing(d,col='#fff7d8',w=1.8) {
    c.setLineDash([4.8,4]);line(d,col,w);c.setLineDash([])
  }
  function scratch(d,col){line(d,col,1)}
  function ant(g,face) {
    const light=g?'#8bc7a6':'#ff9b6e', mid=g?'#388975':'#e76c4e',
      deep=g?'#25665e':'#b44d39', foot=g?'#387362':'#c15640', silk=g?'#e3a63a':'#589697';
    shade(1,36,30,6);
    oval(-18,20,14,11,wash(mid,deep,9,27),ink,1.9,.26);
    scratch('M-28 13Q-23 18 -25 25 M-23 11Q-17 18 -20 28','#ffc67aa8');
    path('M-11 16Q-18 20 -12 29Q-2 37 10 28Q14 22 9 13Z',wash(mid,deep,16,31),ink,1.9);
    oval(1,23,7,6,'#ffcf80');
    mirror(()=>{
      line('M6 28Q10 32 13 35 M12 20Q19 17 23 23L27 28',ink,2.3);
      oval(14,35,5.2,3.2,'#714733',ink,1,-.22);
      oval(27,28,3.7,2.5,foot,ink,1.5,.4);
      line('M11 -24 Q11 -37 21 -42',ink,2.3);
      oval(22,-42,4.4,3.9,mid,ink,1.8,-.48);
      oval(22,-43.4,1.8,1.1,'#fff3c5');
    });
    path('M-10 11Q-23 9 -28 15L-23 16L-26 21Q-20 23 -10 17Z',silk,ink,1.4);
    path('M-15 12Q0 19 15 12L14 18Q3 23 -13 18Z',silk,ink,1.5);
    line('M-11 16Q-1 21 9 17','#fff5c5',1);
    path('M-27 -5C-28 -22 -18 -31 -2 -31C15 -32 26 -23 27 -8C30 9 17 17 2 17C-13 18 -26 11 -27 -5Z',wash(light,mid,-30,12),ink,2);
    path('M-25 -10Q-23 -26 -5 -29Q-26 -19 -21 3Q-24 0 -25 -10Z','#fff3ca44',null);
    path('M-23 5Q-7 22 18 8Q5 23 -16 12Z',deep+'96',null);
    flecks(32,-20,-22,39,20);
    line('M-18 -20Q-14 -25 -7 -25','#fff4d3aa',2.8);oval(-20,-16,1.6,2.4,'#fff1cf9c',null,1,.45);
    if(g){
      path('M1 -30Q8 -43 17 -35Q13 -26 1 -30Z','#b0c865',ink,1.35);
      line('M2 -30L11 -34','#73874d',1.25);
    }else{
      path('M-6 -28Q-5 -34 0 -35L-1 -31Q4 -34 7 -33L4 -29',light,ink,1.45);
    }
    c.save();c.translate(3,0);
    mirror(sign=>{
      oval(15,3,6.6,4,'#ffb791ba',null,1,-.1);
      scratch('M13 4l1 -3 M16 4l1 -3','#ba554b');
      if(face===1)line('M5 -3 Q9 -10 13 -4','#452f25',2.7);
      else if(face===2)line('M6 -7L12 -3L6 -1','#432e23',2.3);
      else{
        oval(9,-5,3.4,5.2,'#3c2d26');
        oval(9-sign,-7.2,1.45,1.65,'#fff5d9');
        oval(10,-2.7,.86,.83,'#ffa465');
      }
      if (g)line('M5 -13Q8 -16 12 -14',ink,1.55);
      else line('M6 -13Q9 -12 12 -15',ink,1.55);
    });
    if(face===2)oval(0,5,2.7,3.1,'#64392e');
    else if(g||face===1){
      path('M-4 3Q1 5 5 2Q4 10 0 9Q-3 9 -4 3Z','#5b342d',ink,1.1);oval(1,7,2.4,1.45,'#ffb08e')
    }else line('M-4 4Q0 9 5 3',ink,2.1);
    c.restore();
    path('M11 20Q17 15 20 10Q25 9 24 14Q20 23 12 25Z',mid,ink,1.5);
    oval(21,12,4.8,4.6,'#fff0c6',ink,1.6);
    path('M-12 20Q-19 24 -20 16',null,ink,2);
    oval(-20,16,4.2,4,'#ffebbd',ink,1.6);
  }
  function bear() {
    const ear='#e79a47',pale='#ffe6a0';
    mirror(()=>{oval(11,-9,6.1,5.9,ear,crumb,1.2);oval(11,-9,3,3,'#ae5b32')});
    path('M-16 1Q-15 -12 0 -12Q15 -12 16 2Q16 14 0 14Q-17 13 -16 1Z',wash(pale,'#f7bd61',-12,10),crumb,1.4);
    mirror(()=>{oval(7,-1,1.7,2.15,'#713c24');oval(10,4,2.6,1.35,'#ef945b')});
    oval(0,5,6.5,5,'#fff1bd');
    path('M-2.5 2Q0 0 2.5 2Q2 5 0 5Q-2 5 -2.5 2Z','#774224',null);
    line('M-3 6Q-2 8 0 5Q2 8 3 6','#754021',1.1);
  }
  function cookie() {
    shade(0,14,57,11);
    const rim='M-48 -19 Q-42 -25 -35 -20 Q-29 -25 -22 -20 Q-16 -25 -9 -20 Q-3 -25 4 -20 Q10 -25 17 -20 Q23 -25 30 -20 Q36 -25 43 -20 Q56 -22 56 -12Q62 -7 57 -1Q62 5 56 11Q57 22 45 19Q39 24 32 19Q26 24 19 19Q13 24 6 19Q0 24 -7 19Q-13 24 -20 19Q-26 24 -33 19Q-40 24 -46 19Q-57 21 -56 11Q-62 5 -57 -1Q-62 -8 -56 -12Q-57 -20 -48 -19Z';
    c.save();c.translate(0,4);path(rim,'#ca7335','#7e4629',1.8);c.restore();
    path(rim,wash('#ffdd7f','#e79740',-19,20),'#9a5726',1.45);
    rect(-52,-16.5,104,33,10,wash('#ffe8a0','#ffc361',-18,15),'#ca7c32',1.4);
    sewing('M-43 -14Q-5 -16 44 -14M-46 14Q-4 15 46 14','#fff3c2',1.45);
    flecks(160,-49,-16,98,32);
    mirror(()=>{
      for(let i=0;i<4;i++)for(let y of [-8,7]){
        let x=23+i*8;
        oval(x,y+1.45,2.2,1.9,'#ffe197');oval(x,y,1.95,1.84,'#b76728');
      }
    });
    bear()
  }
  function rock(variant) {
    shade(-1,27,41,10);
    c.save();if(variant)c.scale(-1,1);
    const edge='#796858';
    path('M-39 15L-32 -11Q-29 -18 -24 -20L-8 -31Q-3 -34 4 -32L23 -26Q27 -24 30 -19L39 7Q41 17 34 21L17 30L-19 29Q-29 28 -39 19Z',wash('#d9d0bb','#a69d91'),edge,1.9);
    path('M-37 17L-24 -4L-21 9L-6 18L-15 28L-23 27Z','#a1998c',null);
    path('M-29 -16L-7 -30L3 -31L20 -25L8 -15L-12 -14L-22 -4Z','#f0e7d2',null);
    path('M23 -24L29 -16L38 7L35 18L16 28L-12 28L-6 18L12 13Z','#928780ad',null);
    line('M-31 -12L-23 -5L-13 -14L8 -15L16 -21 M-22 -3L-20 8L-7 17L1 16 M10 14L15 12L23 -17 M-6 17L-11 25','#8d7e70',1.2);
    line('M-16 -22L-4 -29L3 -29M-18 7L-10 12','#fffcec',1.9);
    for(let i=0;i<6;i++)scratch('M'+(25-i*1.6)+' '+(-9+i*5)+'l7 -6','#79685888');
    flecks(74,-24,-14,50,30,'#57433236');c.restore();
  }
  function berry(){
    shade(0,26,21,6);
    path('M-23 -3Q-24 -22 1 -19Q28 -21 23 1Q16 24 -1 28Q-18 19 -23 -3Z',wash('#ff997f','#d54641',-20,23),'#873f2c',1.8);
    path('M9 -14Q25 -7 14 13L3 24Q27 8 21 -9Z','#ae39362e',null);
    for(let j=0;j<4;j++)for(let i=0;i<4-j;i++){
      let x=i*10-15+j*5,y=-5+j*8+rand()*2;
      oval(x,y,1.6,2.5,'#ffdb88','#b54c28',.62,.22);
    }
    line('M-17 -4Q-16 -11 -11 -12','#ffe8c9',3);
    path('M-1 -18Q-7 -28 -20 -25Q-16 -18 -7 -17Q-14 -15 -15 -9Q-8 -9 -2 -14L1 -8L5 -15Q13 -11 17 -12Q15 -18 8 -19Q15 -22 16 -27Q6 -27 1 -20Z','#81a459','#435c38',1.55);
    line('M0 -18Q-2 -26 4 -31','#4c7238',3.1);
    line('M-4 -19L-14 -23M4 -19L12 -24','#d0d984',1.4)
  }
  function mat() {
    shade(0,34,43,9);
    const edge='#58724c';
    rect(-44,-40,88,85,14,'#76935c',edge,1.9);
    rect(-44,-43,88,85,14,wash('#c1d68b','#96b772'),edge,1.8);
    flecks(200,-40,-39,80,78,'#52613221');
    c.setLineDash([6,5]);rect(-38,-37,76,74,10,null,'#fffbe1',2);c.setLineDash([]);
    path('M-25 -2L-1 -23Q0 -24 3 -22L25 -2L19 0L18 19Q1 21 -19 19L-19 0Z','#fff9d9','#708e55',1.6);
    path('M-9 4C-11 -3 -3 -5 0 1C5 -6 13 -1 9 5L0 13Z','#8da968',null);
    line('M-25 -1L0 -23L25 -2','#608751',2.7);
  }
  function frost(broken){
    if(broken){
      rect(-40,-40,80,80,16,'#c8aea0','#a78779',1.4);
      rect(-39,-37,78,76,15,'#e6d3c2',null);
      for(let y=-25;y<=25;y+=10)scratch('M'+(-27+Math.max(-y,0))+' '+(-27+Math.max(y,0))+'l'+(54-Math.abs(y))+' '+(54-Math.abs(y)),'#b99989');
      path('M-37 -7L-31 -28L-15 -24L-23 -18L-17 -10L-27 -12Z M18 34L30 23L34 33Z','#fff0f0','#a57b8b',1.4);
      return;
    }
    rect(-41,-37,82,79,16,'#bb90a2','#955e74',1.6);
    rect(-41,-41,82,79,15,wash('#ffeff2','#edbed4'),'#a46580',1.8);
    path('M-37 -6L-35 -27Q-33 -37 -24 -36L30 -35Q16 -30 7 -33Q-8 -26 -16 -30Q-25 -29 -28 -20Z','#fffcf6',null);
    line('M4 -39L-6 -18L8 -7L-9 9L0 18L-6 37M-7 8L-18 6L-25 13M8 -7L18 -12L24 -8','#935a73',2.3);
    line('M8 -36L-2 -19L12 -7 M-4 9L5 17L-1 33','#fff6f7',2.7);
    flecks(70,-32,-32,64,63,'#b3678238');
  }
  function butter(d){
    shade(0,31,38,8);
    path('M-28 -34Q13 -41 31 -34Q42 -22 35 -5Q43 15 36 30Q24 40 9 34Q-17 45 -34 30Q-41 15 -36 -2Q-43 -31 -28 -34Z','#f6d272','#bb873a',1.5);
    rect(-31,-31,62,60,10,'#dda04c','#b37831',1.3);
    rect(-31,-34,62,57,10,wash('#fff7bd','#ffdf73'),'#c68e41',1.3);
    line('M-26 -22Q-26 -29 -20 -29L10 -29 M-22 32L-17 33','#fffce7',2.6);
    c.save();c.rotate(d*Math.PI/2);line('M0 15L0 -19M-14 -5L0 -20L14 -5','#935220',6);c.restore()
  }
  function gate(){
    shade(0,30,38,9);
    path('M-38 32V-11C-38 -52 38 -52 38 -11V32Z','#94705f',ink);
    path('M-38 32V-11C-38 -52 38 -52 38 -11V32H28V-12C28 -40 -28 -40 -28 -12V32Z','#f1b77b','#865331',2);
    mirror(()=>{for(let i=0;i<4;i++)line('M30 '+(-6+i*11)+'l6 -6','#bf6e43',2)});
    line('M-27 -27Q-11 -44 13 -34','#ffedbb',2);
    line('M-13 34H12M6 29L12 34L6 39','#fff3cd',2.5)
  }
  function make(key) {
    const sheet=document.createElement('canvas');
    sheet.width=sheet.height=360;c=sheet.getContext('2d',{willReadFrequently:true});
    c.translate(180,180);c.scale(2.7,2.7);
    c.lineJoin=c.lineCap='round';
    seed=394+[...key].reduce((a,v)=>a*7+v.charCodeAt(0),0);
    if (key.startsWith('ant')) ant(+key[3],+key[4]||0);
    else if (key.startsWith('butter'))butter(+key[6]);
    else ({cookie,bear,rock,stone:()=>rock(1),berry,mat,frost,broken:()=>frost(true),gate})[key]();
    let p=c.getImageData(0,0,360,360), bytes=p.data;
    for(let i=0;i<bytes.length;i+=4)if(bytes[i+3]){
      let n=(rand()+rand()-1)*14+Math.sin(i*.57)*1.7;
      bytes[i]+=n;bytes[i+1]+=n;bytes[i+2]+=n;
      if(bytes[i+3]>220)bytes[i+3]-=rand()*11;
    }
    c.putImageData(p,0,0);cache.set(key,sheet);
    return sheet;
  }
  function draw(ctx,key,x,y,scale=1,flip=false,angle=0){
    const a=cache.get(key)||make(key);
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(flip?-scale:scale,scale);
    ctx.drawImage(a,-200/3,-200/3,400/3,400/3);ctx.restore()
  }
  function pair(ctx,a,b,face=0,lift=0) {
    const [x,y]=a,[u,v]=b,angle=Math.atan2(v-y,u-x);
    const dx=(u-x)*.105,dy=(v-y)*.105;
    const tilt=Math.sin(angle)*.13;
    draw(ctx,'cookie',(x+u)/2,(y+v)/2-lift,1,false,Math.cos(angle)<-.001?angle-Math.PI:angle);
    draw(ctx,'ant0'+face,x-dx,y-dy-lift,1.01,dx<-.1,tilt);
    draw(ctx,'ant1'+face,u+dx,v+dy-lift,1.01,dx>=-.1,-tilt);
  }
  function paper(){
    const cn=document.createElement('canvas');cn.width=cn.height=180;
    const ctx=cn.getContext('2d'), p=ctx.createImageData(180,180);
    for(let i=0;i<p.data.length;i+=4){
      p.data[i]=104;p.data[i+1]=69;p.data[i+2]=17;p.data[i+3]=rand()*8;
    }
    ctx.putImageData(p,0,0);
    return cn.toDataURL();
  }
  window.CookieArt={draw,pair,paper};
})();
