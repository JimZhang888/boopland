'use strict';
const ink='#554a40', cream='#fff8df', dark='#484a43', brass='#edba5f';
const paints={
  R:['#dc6954','#a54d3f','#f9aa78'],
  B:['#578db4','#436686','#9ec9d6'],
  Y:['#e9a738','#b77938','#ffda77'],
  G:['#5c9e79','#417b62','#a1c89a']
};
const PI=Math.PI;
function brush(c){
  c.lineCap=c.lineJoin='round';
  function path(d,f=null,s=ink,w=1.3){
    const p=new Path2D(d);
    if(f){c.fillStyle=f;c.fill(p)}
    if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
  }
  function shape(f,s,w){
    if(f){ c.fillStyle=f;c.fill(); }
    if(s){ c.strokeStyle=s;c.lineWidth=w;c.stroke(); }
  }
  function oval(x,y,a,b,f,s=null,w=1.2){
    c.beginPath();c.ellipse(x,y,a,b,0,0,2*PI);shape(f,s,w);
  }
  function rect(x,y,a,b,r,f,s=ink,w=1.3){
    c.beginPath(); c.roundRect(x,y,a,b,r); shape(f,s,w);
  }
  function place(x,y,scale,angle=0){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
  }
  function shade(x,y,w,h){oval(x,y,w,h,'#8e663525')}
  function emblem(sym,x,y,r){
    const [base,deep,tint]=paints[sym];
    place(x,y,r/20);
    oval(.6,1,20,20,deep,ink,1.6);
    oval(0,-1,19,19,base,cream,2.5);
    switch(sym){
      case 'R':
        for(let i=0;i<5;i++){
          oval(0,-8,5.5,6,cream);c.rotate(PI*.4);
        }
        oval(0,0,4.1,4.1,brass,deep,1);break;
      case 'B':
        path('M0 -15 Q-11 -3 -10 4 C-8 17 10 15 10 3 Q10 -3 0 -15Z',cream,null);
        path('M-5 2 Q-6 6 -2 8',null,tint,2.6);break;
      case 'Y':
        path('M0 -15 L4.8 -6 15 -4 8 3 9 13 0 8 -10 13 -8 3 -15 -4 -5 -6Z',cream,deep,1);break;
      case 'G':
        path('M-7 8 Q-15 -8 11 -13 Q16 12 -5 10Z',cream,null);
        path('M-10 13 L5 -5',null,deep,2.3);break;
    }
    c.restore();
  }
  function wheel(x,y,r,turn){
    place(x,y,r/10,turn);
    oval(0,0,10,10,dark,ink,1.6);
    oval(0,0,7.6,7.6,'#8f8b76','#f4d799',1.3);
    path('M0 -7V7 M-7 0H7 M-5 -5L5 5 M-5 5L5 -5',null,dark,1.4);
    oval(0,0,3.4,3.4,brass,ink,1.1);c.restore();
  }
  function pane(x,y,w,h){
    rect(x,y,w,h,2.6,'#6e8684',ink,1.1);
    path('M'+(x+.6)+' '+(y+h-1)+'v-'+(h-4)+'l'+(w-1)+' -2 v'+(h-6)+'Z','#b6d6cd',null);
    path('M'+(x+2)+' '+(y+6)+'l3 -3',null,'#fff6d5',1.3);
  }
  function engine(sym,turn=0){
    const [base,deep,tint]=paints[sym];
    shade(0,10,43,7);
    rect(-42,0,78,5,2,dark);
    path('M25 -1L33 0 40 10 25 10Z',base);
    path('M29 2L32 9 M33 3L36 9',null,deep,1.6);
    for(const x of [-25,-5,16]) wheel(x,4,x===16?7.5:10,turn);
    place(4*Math.cos(turn),4*Math.sin(turn)+4,1);
    rect(-28,-2,26,4,2,'#e2c38a',ink,1);
    oval(-25,0,1,1,dark);oval(-5,0,1,1,dark);c.restore();
    rect(-34,-29,27,26,2,base);
    path('M-33 -28H-8V-23H-33Z',deep,null);
    pane(-30,-23,8,12); pane(-19,-23,8,12);
    path('M-38 -28Q-40 -34 -33 -35 Q-20 -38 -7 -35 Q-3 -34 -3 -29Z',dark);
    path('M-34 -33 Q-23 -36 -9 -34',null,'#bdb795',1.4);
    rect(-3,-27,11,10,5,brass);
    path('M14 -16 L12 -30 24 -30 22 -15Z',dark);
    path('M15 -29L16 -20',null,'#aba68c',1.8);
    path('M12 -28 L9 -34 Q17 -36 27 -34 L24 -28Z',dark);
    rect(11,-30,14,3,1,brass,ink,1);
    rect(-10,-20,37,18,5,base);
    path('M-9 -10 Q12 -6 26 -11 L25 -3H-9Z',deep,null);
    path('M-7 -17H20',null,tint,2.5);
    for(const x of [-5,11]) rect(x,-20,3,17,1,brass,ink,.85);
    rect(22,-20,7,17,3,dark);
    oval(29,-14,4.8,5.2,brass,ink);
    oval(30,-15,2.6,3.4,cream);
    rect(-37,-5,70,5,1.6,base);
    path('M-35 -4H30',null,tint,1);
    for(let i=-32;i<30;i+=9)oval(i,-2,1,1,cream);
    rect(32,-6,4,6,1.5,dark);
  }
  function coach(sym,turn=0){
    const [base,deep,tint]=paints[sym];
    shade(0,10,34,6);
    rect(-32,0,69,4,1.5,dark);
    for(const x of [-18,18])wheel(x,5,8.5,turn);
    rect(-28,-25,56,26,3,base);
    rect(-26,-23,52,14,2,cream,deep,1);
    for(let x of [-24,-12,3,15])pane(x,-21,9,10);
    path('M-31 -24Q-30 -31 -25 -31 Q-4 -33 24 -31 Q30 -31 31 -24Z',dark);
    path('M-27 -28Q0 -32 25 -28',null,'#a6ab99',1.4);
    path('M-26 -6H26',null,tint,2);path('M-25 -2H25',null,deep,2);
  }
  function steam(x,y,size,opacity){
    place(x,y,size);c.globalAlpha*=opacity;
    path('M-13 3 C-23 1 -18 -11 -10 -9 C-11 -19 6 -19 6 -11 C19 -13 22 2 13 4 Q8 13 2 7 Q-9 14 -13 3Z','#fffdf0','#bcab92',1);
    path('M-11 2 Q-9 8 -3 5 M8 2Q13 0 12 -4',null,'#e9ddc0',1.5);
    c.restore();
  }
  function station(sym){
    const [base,deep,tint]=paints[sym];
    shade(1,42,52,8);
    rect(-49,32,98,10,2,'#cfa778');
    rect(-51,29,102,6,2,'#f7dca6');
    rect(-39,-19,78,48,2,'#ffe7b8');
    path('M-38 -9L38 -12V4L-38 1Z','#d7ac7559',null);
    for(let i=-36;i<37;i+=8)path('M'+i+' 2v26',null,'#e2c796',.8);
    rect(-38,22,76,7,1,'#bb865d',ink,1);
    rect(-10,4,20,25,2,deep);
    pane(-7,7,14,12);
    path('M0 7V29',null,ink,1);oval(3,21,1,1,cream);
    for(const x of [-32,16]){
      pane(x,4,16,14);
      path('M'+(x+8)+' 5V18',null,ink,1);
      rect(x-2,18,20,3,1,cream,ink,1);
    }
    rect(23,-42,10,24,1,'#bf8560');
    rect(21,-43,14,5,1,'#f2c398');
    path('M-48 -7L-37 -31 Q-10 -33 37 -31L48 -7Z',base);
    for(let x=-36;x<=36;x+=8)path('M'+x+' -30l'+x*.27+' 20',null,deep,1.1);
    path('M-43 -14H44M-40 -22H41',null,deep,.8);
    path('M-38 -30Q-12 -32 36 -30',null,tint,2.5);
    rect(-49,-10,98,6,1.8,deep);
    for(let i=0;i<10;i++){
      const x=-45+i*9;
      path('M'+x+' -4h9v3q-4 6 -9 0Z',i%2?base:cream,ink,.75);
    }
    path('M-25 -10L-24 -29 0 -48 24 -30 25 -10Z',cream);
    path('M-29 -28L-1 -51 Q1 -52 3 -50 L29 -28L26 -24 0 -45 -26 -24Z',deep);
    emblem(sym,0,-21,21);
    for(const x of [-39,39]){
      path('M'+(x-5)+' 21h10l-2 8h-6Z','#c57955',ink,1);
      oval(x,17,6,6,'#89a071',ink,1);
      oval(x-1,15,3,2,'#b5c57e');
    }
  }
  function lever(angle,lit=false){
    shade(0,5,33,30);
    oval(0,3,30,30,'#a56739',ink,1.8);
    oval(0,-1,30,30,lit?'#ffe49a':'#f8c866',ink,2);
    oval(0,-1,25,25,null,'#fff0b8',2.5);
    place(0,-1,1,angle);
    path('M-16 -5H2L1 -14 18 0 1 14 2 5H-16Z',dark,ink,2.5);c.restore();
  }
  return {place,path,rect,oval,shade,emblem,engine,coach,steam,station,lever};
}
