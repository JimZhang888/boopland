/* Hand-drawn side elevations. One drawing unit = one centimetre.
   The front tyre touches the timing plane at local x = 91. */
(() => {
  'use strict';
  const tau=Math.PI*2, ink='#594536', cream='#fff6df', moss='#426b53';
  // jersey, shadow, piping, fur, fur shadow, muzzle
  const team=[
    ['#f28b40','#c75327','#ffcf6e','#f6ab52','#da702f','#fff2cf'],
    ['#659cc3','#396792','#b3e1ec','#fff9e9','#e7c8a6','#fffdf3'],
    ['#80aa73','#497657','#d7e995','#bf885c','#85543c','#ffe2b9'],
    ['#b493c7','#734e8a','#f8d6ef','#96899a','#625a69','#fff2df']
  ];
  const cache=new Map();
  let ctx;
  const start=c=>{ctx=c;ctx.lineCap='round';ctx.lineJoin='round'};
  function path(d,fill,stroke=ink,w=2){
    let p=cache.get(d);
    if(!p){p=new Path2D(d);cache.set(d,p)}
    if(fill){ctx.fillStyle=fill;ctx.fill(p)}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke(p)}
  }
  function oval(x,y,rx,ry,fill,stroke,w=1.6,r=0){
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,r,0,tau);
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(stroke){ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.stroke()}
  }
  function line(col,width,...xy){
    ctx.beginPath();ctx.moveTo(xy[0],xy[1]);
    for(let i=2;i<xy.length;i+=2)ctx.lineTo(xy[i],xy[i+1]);
    ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke();
  }
  function at(x,y,a=0){ctx.save();ctx.translate(x,y);if(a)ctx.rotate(a)}
  function done(){ctx.restore()}
  function label(str,x,y,size,col=ink,align='center'){
    ctx.font='bold '+size+'px "Trebuchet MS", "Segoe UI", sans-serif';
    ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=col;ctx.fillText(str,x,y);
  }
  function head(id,effort,blink){
    const [coat,shade,trim,fur,lo,hi]=team[id];
    if(id===1){
      path('M-21 -9 C-45 -9 -74 -27 -71 -36 Q-65 -51 -18 -23Z',fur);
      path('M-34 -17Q-57 -25 -63 -34Q-49 -34 -29 -22','#efc3ab',null);
      path('M-16 -14C-34 -22 -56 -48 -45 -51 Q-35 -57 -9 -24Z',fur);
      path('M-17 -20Q-38 -39 -40 -46Q-31 -44 -12 -21','#facab2',null);
    }
    if(id===2)oval(15,-18,10,12,lo,ink);
    path('M-28 -11Q-19 -34 9 -24Q24 -18 25 -2 Q24 2 31 3 Q33 10 23 16 Q18 24 2 24 Q-18 24 -27 11 L-33 10L-30 5 L-35 2Q-32 -3 -28 -11',fur);
    path('M-31 3Q-21 5 -13 3Q-9 16 3 19 Q16 23 24 14Q18 25 0 23Q-20 22 -27 9L-31 9L-28 6Z',lo,null);
    if(id===0||id===3){
      path('M-26 6 Q-8 -1 4 10 Q12 3 19 6 Q24 6 28 4L30 7Q29 12 23 14 Q14 28 -7 20 Q-17 17 -26 6',hi,null);
      path('M-22 7l6 1m-3 2l5 1m-2 3l6 2',null,lo,.9);
    }else oval(20,10,10.4,7.6,hi,null);
    path('M-21 -16 Q-18 -6 -10 -2 L-14 -7 Q-6 -4 -2 -7Q-6 -11 -1 -13L-1 -17Z',lo,null);
    oval(6,8,6,3.4,'#ef937096',null);
    line('#bd604d',.75,3,7,2,9);line('#bd604d',.75,6,7,5,9);
    if(blink)path('M10 2Q13 5 17 1',null,ink,2);
    else{
      oval(14,1,2.8,4.3,'#432d23',null,0,-.1);oval(15,-.8,.86,1.04,'white');
      if(effort>.45)path('M9 -7L17 -5',null,ink,2);
      else path('M9 -6Q12 -9 16 -7',null,ink,1.45);
    }
    path('M25 4Q29 1 32 4 Q32 8 28 8Q25 7 25 4','#50382b',ink,.9);
    path('M19 12Q23 15 26 10',null,ink,1.45);
    if(id===3)path('M15 12l-9 1m9 1l-7 3',null,ink,1);
    path('M-18 -6Q-16 13 0 22 L4 21 Q-12 9 -12 -9Z','#715345',ink,.9);
    line(cream,1,-15,4,-10,12);oval(-7,15,2.8,2.6,trim,ink,1);
    // Vented helmet, stitched brim and ear openings
    path('M-35 -8 Q-33 -32 -9 -36 C9 -40 24 -31 29 -16 L32 -10Q17 -13 0 -9 Q-18 0 -35 -8Z',coat);
    path('M-32 -11 Q-29 -28 -9 -34 C2 -36 14 -32 19 -27 Q-10 -34 -32 -11Z',trim,null);
    path('M-34 -10Q-11 -7 -5 -14Q14 -21 28 -16L29 -12Q12 -14 2 -10Q-20 3 -34 -10Z',shade,null);
    path('M-11 -35 Q6 -36 18 -16 L24 -15Q15 -36 -5 -36Z',cream,null);
    path('M-7 -28Q3 -26 6 -20Q-3 -21 -7 -28Z M-14 -24Q-4 -23 -2 -17Q-12 -18 -14 -24Z',shade,ink,1);
    path('M-6 -9Q9 -16 29 -15Q39 -13 34 -10Q30 -8 20 -10 Q12 -11 0 -7Z',trim,ink,1.6);
    path('M-29 -21Q-25 -28 -16 -30M0 -31l5 3',null,'#fff1c5',1.9);
    path('M-7 -13l5 -2m2 -2l5 -1M5 -26l6 5M-4 -31l3 .5',null,trim,1.3);
    if(id===0||id===3){
      path('M-28 -8Q-37 -23 -36 -34Q-19 -31 -12 -13Q-18 -7 -28 -8Z',fur);
      path('M-27 -12L-32 -28 Q-23 -23 -19 -14Z',id?'#e59185':'#934331',null);
      path('M-29 -12l4 3l-1 -5l6 4',null,hi,1.5);
      path('M-36 -34Q-29 -33 -26 -29L-34 -25Z',ink,null);
    }
    if(id===2){
      oval(-25,-15,11,10,fur,ink);oval(-25,-15,6,6,lo);oval(-25,-14,4,4,'#d99279');
    }
  }
  function wheel(x,angle,accent){
    at(x,-4,angle);
    oval(0,0,30.35,30.35,null,'#474441',5.3);
    oval(0,0,30.4,30.4,null,'#8a7863',1.2);
    oval(0,0,27.6,27.6,null,'#e6d5b0',1.8);
    for(let j=0;j<6;j++){
      ctx.rotate(Math.PI/6);
      line('#71675299',1.05,-26.5,0,26.5,0);
    }
    path('M-27 8 Q-23 22 -9 26 M27 -8 Q23 -22 9 -26',null,accent,2.35);
    line(ink,1.8,0,27,0,23);oval(0,0,4.3,4.3,cream,ink);
    done();
  }
  function frame(id){
    const [coat,shade,trim]=team[id];
    const bars='M-55 -4L-22 -40L37 -42 L0 0L-55 -4M0 0L-28 -54M33 -51Q42 -22 58 -4';
    path(bars,null,ink,7.1);path(bars,null,coat,4.45);
    path('M-51 -11L-24 -39L28 -41M7 -10L26 -32M38 -40L42 -30',null,trim,1.45);
    path('M12 -13L28 -32M-23 -44L-29 -55',null,cream,3.4);
    path('M-38 -55 Q-41 -60 -33 -60L-13 -58 Q-8 -58 -10 -55 Q-19 -54 -27 -51Q-35 -50 -38 -55Z','#77503a');
    path('M34 -49L47 -53C61 -56 62 -41 52 -40L48 -40',null,ink,6.4);
    path('M34 -49L47 -53C61 -56 62 -41 52 -40L48 -40',null,cream,3.4);
    path('M52 -53 Q62 -49 55 -43',null,shade,3.4);
    // chain, sprocket and bottom bracket
    path('M-55 -10L-1 -10A10 10 0 0 1 0 10L-55 2A6 6 0 0 1 -55 -10',null,ink,2.1);
    oval(0,0,9.3,9.3,cream,ink,2.4);oval(0,0,5.4,5.4,shade,ink,1.3);
    oval(-55,-4,2.6,2.6,ink);oval(58,-4,2.8,2.8,ink);
  }
  function leg(hipX,hipY,a,near,id){
    const x=Math.cos(a)*14,y=Math.sin(a)*14;
    let dx=x-3-hipX,dy=y-6-hipY;
    const dist=Math.hypot(dx,dy),lift=Math.sqrt(Math.max(0,34**2-dist**2/4));
    const kx=hipX+dx/2+dy/dist*lift,ky=hipY+dy/2-dx/dist*lift;
    const pants=near?'#535765':'#4d4545',sock=near?cream:'#dac9b7';
    line(ink,4,0,0,x,y);
    line(ink,14.7,kx,ky,x-3,y-6);
    line(near?team[id][3]:team[id][4],10.6,kx,ky,x-3,y-6);
    line(sock,10.8,x-3,y-6,x-3+(kx-x+3)*.45,y-6+(ky-y+6)*.45);
    line(ink,20,hipX,hipY,kx,ky);line(pants,16.2,hipX,hipY,kx,ky);
    at(kx,ky,Math.atan2(ky-hipY,kx-hipX));
    line(team[id][2],3.5,-5,-7,-5,7);
    line('#ffffff70',1,-19,-5,-9,-5);
    path('M-25 5l3 0m2 0l3 0m2 0l3 0',null,'#f8d696a1',1);
    done();
    at(x,y,.15*Math.cos(a));
    path('M-12 -6L-9 -11L0 -10L11 -5Q13 -1 9 0H-10Z',sock,ink,1.8);
    line(team[id][1],2,-10,-4,9,-3);line(ink,3,-7,1,7,1);done();
  }
  function rider(b,x,y,k,t,options={}){
    const id=b.id,[coat,shade,trim,fur,lo,hi]=team[id];
    const effort=b.pose,phase=b.phase,rock=Math.sin(phase*2),tilt=b.throw||0;
    at(x,y);ctx.scale(k,k);ctx.translate(-91,-29);
    if(!options.noShadow){
      oval(-2,29,98,6,'#71573521');oval(-2,29,76,3,'#775c3c2a');
      oval(58,29,22,2,'#724e4140');oval(-55,29,22,2,'#724e4140');
    }
    const a=b.tip/.33;
    wheel(-55,a,coat);wheel(58,a+.7,coat);
    const hx=-22+effort*6-tilt*43;
    const hy=-60-effort*5+rock*(1.5+effort);
    leg(hx,hy,phase+Math.PI,false,id);
    frame(id);
    at(hx,hy,Math.sin(t*11)*.065-effort*.24);
    if(!id){
      path('M-3 6C-27 12 -56 6 -65 -22 Q-57 -18 -54 -21Q-35 -28 -18 -15Q-9 -13 -3 -7Z',fur);
      path('M-59 -16Q-46 3 -7 -4L-7 6Q-44 13 -59 -16Z',lo,null);
      path('M-64 -21 Q-50 -19 -37 -21L-42 -14L-35 -14L-44 -8L-41 -4L-48 -2Q-59 -9 -64 -21Z',hi,null);
      path('M-53 -16l8 1m9 1l8 1m-11 6l7 2',null,'#a56437',1.1);
    }else if(id===3){
      path('M-6 -3Q-43 -19 -53 -4Q-59 4 -52 6',null,ink,13);
      path('M-6 -3Q-43 -19 -53 -4Q-59 4 -52 6',null,fur,9);
    }else oval(-14,-1,11,10,fur,ink);
    done();
    oval(hx,hy,16,12,'#535765',ink);
    const lean=.35*effort+.16*(options.hill||0);
    const sx=hx+31*Math.cos(lean)+19*Math.sin(lean);
    const sy=hy-23*Math.cos(lean)+31*Math.sin(lean);
    line(ink,13,sx+3,sy,34,-58,47,-54);line(lo,9,sx+3,sy,34,-58,47,-54);
    at(hx,hy,lean);
    path('M-16 -3Q-11 -25 12 -35 Q21 -39 33 -33 Q47 -28 39 -19 Q28 -13 16 3 Q0 -8 -16 -3Z',coat);
    path('M-12 -6 Q9 -17 30 -24 L36 -18L16 1Q0 -8 -12 -6Z',shade,null);
    path('M-10 -16Q4 -19 19 -6L15 0Q3 -10 -13 -10Z',cream,null);
    path('M-5 -19Q1 -27 12 -30M-10 -7l9 -1',null,trim,2);
    path('M-10 -14l8 2m-3 4l6 1M5 -27l6 -3m-10 5l2 -1',null,shade,1);
    path('M-6 -12l4 -3M-1 -10l7 -5m-4 6l9 -5M6 -6l8 -5',null,'#fff4ce65',1.35);
    path('M18 -34L32 -38L38 -28L25 -24Z',shade);
    // A wind-swept neckerchief
    at(21,-32,Math.sin(t*14+id)*(.065+.018*effort)-lean-(options.side||0)*.22);
    ctx.scale(1-(options.wind||0)*.09,1);
    path('M2 -3Q-14 -12 -29 -6Q-40 -2 -52 -7L-46 0L-51 4Q-31 9 -19 3 Q-13 0 3 3Z',id?trim:'#d34e37',ink,1.65);
    path('M-37 2Q-29 1 -25 -1M-19 -4L-8 -3',null,cream,1.25);done();
    done();
    leg(hx,hy,phase,true,id);
    line(ink,14,sx,sy,27,-57,48,-52);
    line(fur,10,sx,sy,27,-57,48,-52);
    at(sx,sy,Math.atan2(-57-sy,27-sx));
    path('M-4 -10Q3 -15 17 -10L18 10Q-5 14 -8 4Q-12 -5 -4 -10Z',coat,ink);
    line(cream,4,13,-9,13,9);
    path('M-6 5Q0 9 9 7',null,shade,2);
    done();
    oval(48,-52,7,6,shade,ink);line(trim,2,45,-54,49,-55);
    at(sx+12,sy-25+effort*4+rock*.85,effort*.12-.035);
    head(id,effort,!!options.blink);done();
    done();
  }
  window.VeloArt={start,rider,head,oval,path,line,label,at,done,team,cream,moss,ink};
})();