/* All artwork is drawn in stage coordinates. The ground is y = 0. */
const CircusArt = (() => {
  let g;
  const ink = '#604436', gold = '#f4bd53', teal = '#548881', red = '#ce5343',
    ivory = '#fff9e5', fur = '#efae51', mane = '#d87937', tau = Math.PI*2;
  const paths = new Map();
  function path(d, color, edge=ink, width=1.35) {
    let p=paths.get(d);
    if (!p) { p=new Path2D(d); paths.set(d,p); }
    paint(p,color,edge,width);
  }
  function paint(p,color,edge,width) {
    if(color){g.fillStyle=color;g.fill(p)}
    if(edge){g.strokeStyle=edge;g.lineWidth=width;g.stroke(p)}
  }
  function oval(x,y,w,h,color,edge=ink,width=1.3,angle=0) {
    const p=new Path2D();
    p.ellipse(x,y,w,h,angle,0,tau);
    paint(p,color,edge,width);
  }
  function line(x,y,X,Y,color=ink,width=1) {
    g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();
  }
  function group(x,y,scale=1,angle=0,sy=scale) {
    g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,sy);
  }
  function end(){g.restore()}
  function star(x,y,r,color=gold,edge=ink,a=.1) {
    group(x,y,r/10,a);
    path('M0 -10 L3 -3.6 10 -2.5 5 2.3 6 9 0 6 -6.4 9 -5 2 -10 -2.6 -3 -3.7Z',color,edge,Math.min(1.5,9/r));end();
  }
  function glint(x,y,s) {
    group(x,y,s/10);path('M0 -12 Q1 -1 7 0 Q1 1 0 12 Q-1 1 -7 0 Q-1 -1 0 -12',gold,'#ac7239',.85);end();
  }
  function eye(x,y,r,t){
    if(t%4.3>4.17)line(x-r,y,x+r,y,ink,1.6);
    else {oval(x,y,r,r*1.4,'#493529',null);oval(x+.45,y-r*.6,r*.32,r*.38,'white',null)}
  }
  function paw(x,y,a,back){
    group(x,y,1,a);
    path('M-8 -4 Q-12 5 -6 16 L1 24 C0 30 12 32 15 28 Q18 24 10 21 L6 15 Q10 7 7 0',back?'#da8437':fur);
    path('M1 24 Q8 20 12 22 Q18 25 15 28 Q12 32 4 29 Q0 28 1 24',back?'#f5c270':'#ffe2a0',ink,1);
    path('M12 29 l-1 -3 M8 30 l-1 -3',null,ink,.85);end();
  }
  function lion(t,air,run){
    const phase=t*13, stride=air?1:run?Math.sin(phase)*.85:0;
    group(-48,-34,1,.18*Math.sin(5*t)-.18*air);
    const tail='M0 0 C-35 2 -18 -33 -42 -26';
    path(tail,null,ink,6);path(tail,null,fur,3.5);
    path('M-38 -26 Q-43 -40 -56 -33 L-53 -32 Q-60 -31 -61 -24 Q-55 -26 -53 -22 Q-45 -17 -38 -26Z',mane);
    path('M-52 -28 q5 -3 10 1',null,'#f6b356',1.6);end();
    paw(-34,-28,air?.02:-.5*stride-.25,true);paw(27,-28,air?-.28:.54*stride+.12,true);
    path('M-55 -26 C-59 -58 -28 -54 -8 -52 L29 -53 L31 -21 C9 -10 -12 -17 -27 -15 Q-52 -8 -55 -26Z',fur);
    path('M-43 -21 Q-34 -32 -16 -26 Q7 -22 24 -28 L22 -18 Q-32 -17 -43 -16','#ffd687',null);
    paw(-44,-29,stride*.94+.04,false);paw(9,-28,air?.08:-stride*.94-.1,false);
    // The saddle blanket has a stitched border and a brass rosette.
    path('M-40 -51 Q-23 -57 6 -52 L4 -31 Q-12 -14 -36 -30Z',red);
    path('M-36 -49 L-32 -33 Q-16 -21 0 -33 L2 -49',teal,gold,2);
    path('M-29 -34 l2 1 m4 1 2 1 m10 0 3 -1 m3 -1 2 -1',null,ivory,.9);
    star(-16,-38,6);
    group(37,-51+Math.sin(t*6)*1.25,1,-.06*air+.035*Math.sin(t*5));
    path('M-29 -22 Q-30 -35 -16 -31 C-12 -46 1 -42 5 -37 Q19 -47 23 -32 C36 -35 39 -24 35 -18 Q48 -11 40 -1 Q50 12 37 16 Q38 29 24 28 C20 41 9 40 3 35 Q-10 45 -17 33 Q-32 37 -33 22 Q-46 20 -41 6 Q-52 -3 -41 -12 Q-42 -24 -29 -22Z',mane,ink,1.65);
    path('M-40 7 Q-34 18 -28 14 Q-26 30 -15 26 Q-6 36 2 30 Q16 35 21 25 Q31 26 34 17 Q37 28 23 27 Q18 39 4 34 Q-10 43 -17 32 Q-32 35 -32 21 Q-44 19 -40 7','#ba5932',null);
    path('M-35 -11 q-2 -8 5 -7 M-12 -31 q2 -8 10 -5 M11 -34 q6 -5 9 2 M-36 2 l-3 3 M-26 21 l4 3 M-30 17 l2 2 M6 29 l3 3 M-15 -24 l-3 -3 M-12 26 l-2 3 M32 -21 l-3 3',null,'#ffa956',2);
    oval(-14,-17,9,9,fur);oval(-14,-17,5,5,'#bd6538',null);
    oval(28,-20,7,8,fur);oval(28,-19,4,5,'#bc5f34',null);
    path('M-12 -9 Q-6 -26 13 -23 C30 -26 36 -9 36 2 C36 22 16 26 2 22 Q-23 17 -12 -9Z','#f7bd60');
    path('M-4 -21 Q0 -27 -5 -30 Q3 -31 8 -27 Q18 -34 23 -25 Q16 -28 13 -19 Q7 -23 3 -18',mane);
    path('M-5 -13 l5 -2 M23 -15 l4 1',null,ink,1.25);
    eye(1,-5,2.25,t+.42);eye(26,-6,2.15,t+.42);
    oval(-5,3,5,3.1,'#eb8860',null);oval(32,1,3.3,2.6,'#eb8860',null);
    path('M8 8 Q14 25 22 8',ink);oval(15,13,3.4,1.9,'#ed8271',null);
    path('M15 0 C1 -6 -3 14 8 12 Q12 12 15 9 C23 19 36 3 23 0 Q19 -2 15 0Z','#fff0c8',ink,.95);
    path('M10 1 C10 -3 21 -4 21 0 Q17 9 15 6 Q10 4 10 1Z',ink);line(15,6,15,9,ink,1.1);
    path('M4 4 l-10 -1 M5 7 l-12 2 M27 5 l10 -2 M27 8 l10 1',null,ink,.8);
    end();
  }
  function arm(x,y,a){
    group(x,y,1,a);
    path('M0 -5 L17 -4 C26 -9 30 4 22 5 L1 5',ivory);
    path('M0 -6 L12 -6 13 6 0 6',red);
    line(9,-5,10,5,gold,2);end();
  }
  function rabbit(t,air,ride,run,duck){
    const bob=Math.sin(t*6), spread=ride?.52:air?.75:.2;
    group(0,0);
    for(const side of [1,-1]){
      group(side*(duck?10:6),duck?-15:-22,1,duck?-side*.43:-side*spread+(ride?-.25:run&&!air?.6*Math.sin(13*t)*side:0),duck?.74:1);
      path('M-5 0 L-5 19 Q7 25 12 19 Q14 13 5 13 L5 0Z',ivory);
      path('M-6 9 L6 9 6 13 Q14 13 12 20 Q4 24 -6 20Z',red);
      line(-5,11,5,11,gold,1.6);end();
    }
    if(duck){g.translate(-18,8);g.rotate(.59)}
    oval(-16,-23,7,7,ivory);
    arm(11,-42,ride?-.44:-.23-.52*air+.1*bob);
    path('M-12 -48 Q-8 -55 11 -49 L17 -21 Q-2 -17 -17 -22Z',teal);
    path('M-16 -26 Q0 -21 16 -26 M5 -47 L8 -25',null,gold,2);
    oval(3,-34,1.6,1.6,gold,ink,.65);oval(2,-40,1.6,1.6,gold,ink,.65);
    arm(-10,-41,Math.PI+(ride?.58:.12+air*.58)-bob*.13);
    group(-12,-50,1,.08*bob+.13*air);
    path('M1 0 Q-10 16 -33 12 L-26 7 -33 2 Q-15 7 -5 -5Z','#b34337');
    path('M2 -3 C-16 -17 -26 -4 -49 -16 L-44 -8 -51 -4 Q-43 1 -30 0 Q-10 -2 1 5Z',red);
    line(-41,-11,-43,-3,gold,1.8);end();
    path('M-15 -56 Q0 -50 15 -55 L16 -47 Q-4 -40 -17 -48Z',red);
    group(0,-72+bob*.7,1,duck?-.44:.06*Math.sin(t*4)+.09*air);
    for(const side of [-1,1]){
      group(side*10,-14,1,(duck?-1.28:-.57)+side*.13+.1*bob-.22*air);
      path('M-6 3 C-20 -45 8 -52 8 -20 L7 4Z',ivory);
      oval(-1,-15,4,15,'#efb49c',null);end();
    }
    path('M-25 -4 Q-23 -23 -3 -24 Q22 -28 24 -6 Q31 3 25 12 C17 25 -20 23 -25 12 Q-30 5 -25 -4Z',ivory,ink,1.55);
    path('M-25 0 Q-20 18 9 18 Q-18 24 -24 11 Q-27 6 -25 0','#f5e1c4',null);
    oval(-12,6,5.8,3.6,'#f6b398',null);oval(22,5,4.4,3.2,'#f6b398',null);
    eye(-6,0,2.2,t);eye(18,-1,2.2,t);
    path('M-11 -8 q3 -3 6 -2 M15 -10 q3 -2 5 0 M3 7 q2 3 5 -1 q3 3 5 0',null,ink,1.25);
    path('M5 3 Q8 1 11 3 L8 6Z','#b66751',ink,.9);
    group(7,-23,1,duck?-.42:.14);
    path('M-10 0 L-14 -18 Q-2 -21 12 -19 L10 0', '#3c6664');
    path('M-11 -9 L10 -10 10 -3 -10 -3Z',red,ink,.9);
    oval(0,-19,13,2.7,teal);
    oval(0,-2,17,3,'#396665');star(3,-8,4.8,gold,ink);end();
    end();end();
  }
  function hero(x,y,t,air=0,ride=true,run=true,duck=false,s=1){
    group(x,y,s);
    const bounce=run&&!air?Math.abs(Math.sin(13*t))*3:0;
    if(ride){
      group(0,-bounce,1,air*-.055);
      lion(t,air,run);
      group(-18,-39, .91,air*.07);rabbit(t,air,true,run,false);end();end();
    } else {
      group(0,-bounce,1.12);rabbit(t,air,false,run,duck);end();
    }
    end();
  }
  function hoop(x,y,t,front,s=1) {
    group(x,y,s,.035);
    const side=front?1:-1;
    group(0,0,side,0,1);
    const arc='M0 -114 C51 -115 52 114 0 114';
    path(arc,null,'#994731',12);path(arc,null,'#e76d36',9);
    path(arc,null,'#ffc154',4.5);path(arc,null,'#fff0a0',1.5);
    for(let i=0;i<13;i++){
      let a=(i+.45)*Math.PI/13;
      group(Math.sin(a)*38,-Math.cos(a)*114,.75+.21*Math.sin(12*t+i*8),-.2*side+.12*Math.sin(t*10+i),1+.31*Math.sin(t*9-i*14));
      path('M-4 0 Q-10 -8 -5 -16 L-3 -12 Q-3 -22 7 -26 Q3 -16 8 -9 Q11 1 3 5','#ed7336','#b9522b',.85);
      path('M-3 1 Q-5 -3 1 -15 Q1 -9 6 -6 Q9 1 0 3','#ffce51',null);
      path('M0 1 Q-1 -3 2 -6 L4 0','#fff3b9',null);
      if(i%3===1)oval(4,-34,1.7,3,'#ed8039',null);
      end();
    }
    end();end();
  }
  function drum(x,y,s=1) {
    group(x,y,s);
    oval(0,-3,35,5,'#b35140');
    path('M-34 -3 L-30 -40 H30 L34 -3 Q0 5 -34 -3Z',red);
    path('M-30 -37 L-22 -5 -11 -34 0 -4 11 -34 22 -5 30 -37Z',ivory,ink,1);
    star(0,-25,6);
    path('M-34 -8 Q0 -2 34 -8 L35 -3 Q0 5 -35 -3Z',gold);
    path('M-32 -42 h64 v7 Q0 -28 -32 -35Z',gold);
    oval(0,-42,32,5,ivory);end();
  }
  function ball(x,y,a,color=red){
    group(x,y,1,a);
    oval(0,0,47,47,ivory,ink,1.6);
    for(let i=0;i<6;i++){
      group(0,0,1,i*tau/6);
      path('M0 0 Q-23 -24 0 -46 A46 46 0 0 1 23 -39.8 Q-11 -24 0 0',color,ink,.8);end();
    }
    group(0,0,1,-a);
    path('M-46 0 C-28 48 33 41 45 -7 A46 46 0 0 1 -46 0','#99552928',null);
    oval(-20,-26,10,4,'#ffffff99',null,-.6);end();
    oval(0,0,15,15,gold);oval(0,0,11,11,teal,ink,.8);star(0,0,8,ivory,null);end();
  }
  function bird(x,y,t,high){
    group(x,y+Math.sin(t*6)*3,1);
    path('M15 -5 L37 -9 31 -1 39 4 16 9',teal);
    path('M-23 1 C-22 -20 -2 -25 7 -12 L24 -4 Q20 16 0 17 Q-23 18 -23 1Z',high?'#7098aa':'#dc7959');
    path('M-21 4 Q-9 -3 0 6 L11 13 Q-11 22 -21 4',ivory,null);
    path('M-22 -6 L-34 0 -21 2Z',gold);
    eye(-14,-7,2,t);
    group(2,-1,1,Math.sin(t*14)*.84);
    path('M-3 0 Q4 -10 22 -12 Q21 -5 16 -4 Q20 -1 12 3 Q14 9 5 8 Q-5 7 -3 0',high?teal:red);end();
    path('M-7 17 l-3 5 m9 -6 -1 5',null,ink,1.6);end();
  }
  function cloud(x,y,s){
    group(x,y,s);
    path('M-68 9 Q-71 -4 -48 -4 C-49 -20 -34 -27 -23 -22 C-15 -55 34 -42 30 -15 C39 -23 55 -14 53 -4 Q72 -6 74 9 Q0 12 -68 9Z','#fffcee','#d9bf96',1.25);
    path('M-52 15 h41 m8 0 h14 m11 -1 h41 M-22 -20 q4 -15 19 -14',null,'#dfc8aa',1.2);end();
  }
  function tent(x,y,s,color){
    group(x,y,s);
    path('M-80 0 V-60 H80 V0Z','#fff1cc');
    for(let i=-2;i<=2;i++) {
      group(i*32,0);path('M-9 0 V-60 H9 V0Z',color,ink,.8);end();
    }
    path('M-22 0 Q-8 -17 0 -56 Q10 -16 23 0Z','#987359');
    line(0,-119,0,-159,ink,2);
    path('M0 -157 C18 -163 18 -147 43 -152 Q38 -143 25 -141 Q12 -144 0 -141Z',red);
    path('M-94 -58 Q-18 -87 0 -133 Q19 -89 94 -58Z','#fff1cc');
    for(let i=-4;i<=4;i++) {
      const p=new Path2D(),l=i*21-10.5,r=l+21;
      p.moveTo(0,-132);p.quadraticCurveTo(l*.18,-92,l,-58);p.quadraticCurveTo(l+10,-37,r,-58);p.quadraticCurveTo(r*.18,-92,0,-132);
      paint(p,i%2?'#fff5d6':color,ink,.85);
    }
    oval(0,-131,4,4,gold);end();
  }
  // This distant wash is cached separately from the performing figures.
  function backdrop(ctx,w,h,base,s,tour,home,net){
    g=ctx;g.lineJoin=g.lineCap='round';
    const palette=[['#fff6df','#fff0cd','#df8e78','#739e94'],['#dae9e5','#fff7dd','#6e96a4','#dcb064'],['#f2d7cf','#fff1d4','#ab7d87','#73989b']][tour];
    const wash=g.createLinearGradient(0,0,0,base);
    wash.addColorStop(0,palette[0]);wash.addColorStop(1,palette[1]);g.fillStyle=wash;g.fillRect(0,0,w,h);
    const u=Math.min(h/555,w/(home?630:490)), horizon=base-27*u;
    g.save();g.globalAlpha=.66;
    cloud(w*.15,base*.48,u*.98);cloud(w*.82,base*.38,u*.82);
    cloud(w*.7,base*.73,u*.65);cloud(w*.33,base*.67,u*.58);
    g.restore();
    g.save();g.globalAlpha=home?.47:.32;
    for(let i=0;i<Math.ceil(w/u/49)+1;i++){
      const j=Math.cos(i*7.9);
      oval(i*49*u,horizon,(70+j*20)*u,(45+18*j)*u,i%2?'#aec09b':'#ced2a5','#8c9e75',u);
    }
    tent(w*.23,horizon+12*u,u*.68,palette[3]);tent(w*.78,horizon+12*u,u*.59,palette[2]);
    tent(w*.09,horizon+8*u,u*1.18,palette[2]);tent(w*.92,horizon+11*u,u*1.26,palette[3]);
    g.restore();
    for(let i=0;i<w/u/26+1;i++){
      group(i*u*26,base-17*u,u,Math.sin(i*7)*.12);
      g.globalAlpha=net?.11:.53;
      const type=i%4, c=['#ce9765','#fbf1ce','#b69775','#eab880'][type];
      for (const sign of [-1,1]) {
        if(type===1) oval(sign*6,-14,3.8,12,c,ink,1,sign*.21);
        else if(type===3) {group(0,0,sign,0,1);path('M4 -10 L11 -18 12 -4Z',c);end()}
        else oval(sign*9,-10,5,5,c);
      }
      oval(0,0,13,13,c);eye(-5,-2,1.3,0);eye(5,-2,1.3,0);
      path('M-2 1 q2 3 4 0',null,ink,1);end();
    }
    const b=Math.max(u,.6);
    g.fillStyle='#e7b583';g.fillRect(0,base,w,h-base);
    g.fillStyle='#f7d6a1';g.fillRect(0,base,w,30*b);
    for(let i=-1;i<w/(70*b)+1;i++){
      const x=i*70*b;
      line(x,base,x+28*b*(x/w-.5),base+30*b,'#b88558',.9*b);
      line(x+5*b,base+12*b,x+40*b,base+11*b,'#dbb17c',.65*b);
      line(x+32*b,base+21*b,x+52*b,base+21*b,'#dbb17c',.65*b);
    }
    line(0,base,w,base,'#845d46',1.7*b);
    line(0,base+30*b,w,base+30*b,'#845d46',1.4*b);
    line(0,base+34*b,w,base+34*b,'#ffdb93',5*b);
    line(0,base+37*b,w,base+37*b,ink,1.1*b);
    g.fillStyle='#53817c';g.fillRect(0,base+38*b,w,h-base-38*b);
    for(let i=0;i<w/(52*b)+1;i++){
      group(i*52*b,base+38*b,b);path('M-26 0 L0 31 26 0', '#f7d59c',ink,1);
      path('M-19 0 L0 23 19 0',red,ink,.8);oval(0,8,2.6,2.6,gold);
      star(26,28,6,'#efc16c',null);end();
    }
  }
  function trim(ctx,w,h,base,home){
    g=ctx;g.lineJoin=g.lineCap='round';
    let u=Math.min(h/560,w/825), c=Math.min(w/500,h/540);
    // Cords and individually stitched pennants.
    for (const side of [1,-1]){
      group(side===1?0:w,0,side,0,1);
      let span=home?(w<h*1.48?w*.222:w*.365):w*.48, drop=(home?.19:.146)*base;
      let count=Math.max(5,Math.round(span/(40*c)));
      function y(p){return drop*(.55+2.33*p-3.2*p*p)}
      for(let i=0;i<count;i++){
        let p=i/count, q=p+1/count;
        line(p*span,y(p),q*span,y(q),'#795640',1.2*c);
        group((p+q)*span/2,(y(p)+y(q))/2,span/count/40,Math.atan2(y(q)-y(p),span/count));
        path('M-15 0 L14 0 1 36Z',[teal,gold,red,'#f4cf85'][(i+(side+1))%4],ink,1.1);
        path('M-11 4 H10',null,'#fff3c6',1.4);end();
      }
      const sets=home?(w<h*1.48?[[.092,.46,11],[.177,.37,7]]:[[.096,.49,13],[.19,.38,8],[.257,.30,11]]):(w<h*.8?[[.102,.53,13],[.24,.41,9]]:[[.12,.29,10],[.25,.225,7]]);
      for(const [p,l,r] of sets){
        let x=w*p,Y=base*l;
        if(!home)Y*=.85;
        line(x,0,x,Y,'#ae855c',.85*c);
        oval(x,Y-r*c*1.45,2.6*c,2.6*c,red,ink,.7*c);star(x,Y,r*c,gold,'#8f623b',side*.19);
      }
      end();
    }
    const count=2*Math.round(w/(115*c))+1, step=w/count;
    for(let i=0;i<count;i++){
      let x=i*step, depth= (home?22:12)*c+Math.pow(Math.abs((i+.5)/count-.5)*2,2)*c*57;
      group(x,depth,step/60,0,c);
      path('M0 -115 H60 V0 Q31 40 0 0Z', i%2?'#fff0c9':'#ce5948',ink,1.15);
      path('M0 -4 Q31 34 60 -4',null,'#e5a950',3.5);
      path('M6 -8 Q30 19 54 -8',null,i%2?'#e7c48a':'#faa57b',1.1);
      end();
    }
    // Tied velvet drapes at the edges.
    for (const side of [1,-1]){
      group(side===1?0:w,0,side*(home?u:u*.58),0,base/480);
      path('M-2 0 H98 Q79 161 21 268 Q61 381 50 469 Q21 492 -10 447Z','#ae4036');
      path('M-2 0 H87 Q64 178 18 260 Q49 400 35 458 Q21 477 -7 450Z','#d96953');
      path('M0 0 H53 Q55 121 9 266 Q25 367 12 456 L-4 451','#be4c41');
      path('M12 195 Q47 91 38 9 M17 253 Q56 132 62 82 M22 313 Q39 397 28 427',null,'#ed9473',3);
      path('M-6 255 Q17 267 33 246 L37 259 Q20 278 -6 269Z',gold);
      path('M28 267 Q64 291 47 328',null,ink,4);
      path('M28 267 Q64 291 47 328',null,gold,2.5);
      path('M48 322 Q54 336 53 352 L32 346 Q38 326 48 322Z',gold);
      line(47,329,40,346,'#ae6e3d',1);oval(48,323,6,6,gold);end();
    }
  }
  function poster(ctx,x,y,s,t){
    g=ctx;group(x,y,s);
    const bob=Math.sin(t*2.6)*3;
    oval(0,24,96,6,'#99531c20',null);
    for(const [X,Y,k] of [[-122,-109,12],[-77,-161,6],[109,-67,9],[82,-145,7],[-92,3,7],[131,1,6],[128,-112,5]]){
      if(k>8)star(X,Y+bob,k,gold,ink,Math.sin(t+X)*.27);
      else glint(X,Y-bob,k);
    }
    path('M-119 -63 l24 2 M-109 -54 l10 1 M-83 -16 l14 -4 M-66 -104 l-21 -5',null,'#b88350',1.35);
    hoop(50,-84,t,false,.88);
    hero(-17,bob,t,1,true,false, false,1.06);
    hoop(50,-84,t,true,.88);
    end();
  }
  // Pivot and bar share the same circular pendulum used by the landing preview.
  function trapeze(x,dx,lift,active){
    group(x,0);
    const c=active?red:teal;
    for(const sign of [-1,1]){
      const a=sign*41,b=a+dx;
      line(a,-225,a,-2600,'#957042',2);
      line(a,-225,b,-lift,ink,3.4);
      line(a,-225,b,-lift,'#edbe75',1.8);
      oval(a,-225,5,5,gold);
      oval(b,-lift,5,6,gold);
      line(b-4,-lift-7,b+4,-lift-7,ink,2);
      line(b-4,-lift-11,b+4,-lift-11,ink,2);
    }
    group(dx,-lift);
    path('M-44 5 L-34 19 -22 8 -11 22 0 10 12 22 22 8 34 19 44 5Z',c,ink,1);
    path('M-47 0 H47 V7 H-47Z','#d69b55');
    line(-43,2,43,2,'#ffe4a2',2);
    for(const side of [-1,1])oval(side*47,3,4,6,gold);
    star(0,13,7,gold,ink);end();end();
  }
  function safetyNet(left,right){
    group(0,0);
    g.globalAlpha=.67;
    for(let x=left-56;x<right+28;x+=23){
      line(x,53,x+38,88,'#96704a',1.25);
      line(x,88,x+38,53,'#96704a',1.25);
    }
    line(left,53,right,53,ink,5);line(left,53,right,53,gold,2.8);end();
  }
  function use(ctx){g=ctx;g.lineJoin=g.lineCap='round'}
  return {trapeze,safetyNet,backdrop,trim,poster,use,hero,hoop,star,glint,drum,ball,bird,oval,line,group,end};
})();
