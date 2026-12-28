// The alley is painted once per layout. Moving parts share the court's coordinates.
const Alley = (() => {
  const ink='#574939', iron='#425953', cream='#fff7db', tau=Math.PI*2;
  let c,seed;
  function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
  function layer(x,y,s=1,r=0){c.save(); c.translate(x,y);c.scale(s,s);c.rotate(r)}
  function end(){c.restore()}
  function paint(p,fill,line,w=1.5){
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(line){c.lineWidth=w;c.strokeStyle=line;c.stroke(p)}
  }
  function path(d,fill,line,w){paint(new Path2D(d),fill,line,w)}
  function pen(d,line=ink,w=1.4){path(d,null,line,w)}
  function oval(x,y,rx,ry,fill,line,w,r=0){
    let p=new Path2D();p.ellipse(x,y,rx,ry,r,0,tau);paint(p,fill,line,w)
  }
  function rect(x,y,a,b,fill,line,w=1.5,r=0){
    let p=new Path2D(); if(r && p.roundRect)p.roundRect(x,y,a,b,r);else p.rect(x,y,a,b);
    paint(p,fill,line,w)
  }
  function gradient(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
  }
  function set(ctx){c=ctx;c.lineJoin=c.lineCap='round'}
  function grain(){
    const t=document.createElement('canvas');t.width=t.height=200;
    const m=t.getContext('2d'),data=m.createImageData(200,200);seed=711;
    for(let i=0;i<data.data.length;i+=4){
      data.data[i]=72;data.data[i+1]=52;data.data[i+2]=32;
      data.data[i+3]=rnd()**3*45
    }
    m.putImageData(data,0,0);m.strokeStyle='#76462e24';
    for(let i=0;i<550;i++){
      let x=rnd()*200,y=rnd()*200;
      m.beginPath();m.moveTo(x,y);m.lineTo(x+rnd()*5,y+rnd()*3-2);m.stroke()
    }
    return 'url('+t.toDataURL()+')'
  }
  function cloud(x,y,s){
    layer(x,y,s);
    path('M-97 9Q-86 0 -68 2Q-62 -11 -42 -8C-31 -42 6 -40 17 -21Q39 -25 47 -5Q78 -7 74 4Q99 5 104 10C72 10 -44 14 -97 9','#fff9e9d9');
    pen('M-78 17L-35 16M54 15h21','#fffaf0',2);end()
  }
  function leaf(x,y,s,r,col){
    layer(x,y,s,r);path('M0 0Q4 -11 20 -6Q16 4 0 0',col,'#60664180',.9);
    pen('M-2 1L11 -3','#79755099',1);end()
  }
  function tree(x,y,s,pal){
    layer(x,y,s);
    path('M-23 0C-9 -22 -7 -78 -9 -140Q-9 -159 -49 -204Q-27 -193 -8 -166L-17 -251L1 -251L4 -190L41 -227Q37 -208 10 -169C4 -157 3 -45 14 -11L27 0Z','#b39570','#77664a',1.5);
    pen('M-11 -11Q0 -58 -4 -112M1 -175L-5 -227','#866947',2);
    for(let j=0;j<6;j++){
      layer([-52,35,0,-79,71,-10][j],[-226,-225,-263,-199,-195,-212][j],.66+rnd()*.65);
      path('M-39 12Q-54 7 -46 -13Q-48 -32 -27 -32C-20 -56 9 -50 14 -39Q37 -46 42 -21Q57 -13 47 0Q49 21 27 19Q22 39 1 28Q-20 42 -26 23Q-43 27 -39 12',pal[j%3],'#74714c96',1.2);
      for(let i=0;i<18;i++) oval(rnd()*73-36,rnd()*44-29,3+rnd()*5,3,rnd()>.4?'#fffade47':'#695e3824',null,0,rnd()*2-1);
      pen('M-29 5q3 6 7 1m11 -18q3 7 9 1m18 18q2 6 9 -2','#66603866');end()
    }end()
  }
  function pot(x,y,s){
    layer(x,y,s);
    for(let i=0;i<7;i++){
      let a=i*.52-3.2;leaf(0,-24,1.6+rnd(),a,i%2?'#909859':'#b7bc75');
      let u=Math.cos(a)*22,v=-32+Math.sin(a)*25;
      if(i%2){for(let k=0;k<5;k++) oval(u+Math.cos(k*1.26)*5,v+Math.sin(k*1.26)*5,4,4,'#fff9e0');oval(u,v,3,3,'#eea453')}
    }
    path('M-19 -29L-14 -1Q0 3 13 0L19 -29Z','#d68e62','#846043');rect(-21,-32,42,7,'#efb281','#846043',1.2,2);
    pen('M-13 -22l3 16','#f6c797',3);end()
  }
  function shop(x,y,s,color){
    layer(x,y,s);const line='#846848';
    rect(-350,-374,390,372,'#f5d7ab',line);
    rect(-260,-285,289,12,'#e5b78e',line);
    for(let i=-220;i<35;i+=92){
      rect(i,-263,70,72,'#fff1ce',line);
      rect(i+5,-257,60,61,'#a5b6a0',line);
      path('M'+(i+6)+' -227l34 -29h17l-51 42Z','#fbeed477');
      rect(i+32,-258,5,62,'#f5deb1',line,1)
    }
    rect(-243,-155,260,144,'#ba895d',line);
    rect(-226,-142,157,117,gradient(-142,117,'#77908b','#b4c4a4'),line);
    rect(-58,-140,65,129,'#ead1a6',line);
    rect(-51,-131,51,88,'#889d92',line);
    rect(-55,-75,5,14,'#f4c685',line,1,2);
    pen('M-193 -45l60 -62m-20 66l45 -45m66 4l27 -27','#fffce759',5);
    pen('M-138 -141v31','#625542',2);
    path('M-157 -96Q-138 -130 -120 -96Z','#e1ac62','#856744');
    oval(-138,-96,18,3,cream);oval(-138,-92,5,4,cream);
    rect(-232,-56,168,9,'#e6bb87',line);
    for(let i=0;i<4;i++)pot(-210+i*39,-56,.62+rnd()*.17);
    for(let i=0;i<10;i++){
      layer(30-i*30,-179);
      path('M-30 0L-23 -41H6L0 0V12Q-14 30 -30 12Z',i%2?color:cream,line,1.1);
      pen('M-30 0H0',line,1);end()
    }
    rect(27,-281,6,279,'#e1bc91',line);
    pot(42,0,.94);pot(7,1,.62);end()
  }
  function cat(x,y,s){
    layer(x,y,s);
    const outline='#725739';
    pen('M-12 -2Q-42 2 -35 -14T-44 -25',outline,9);
    pen('M-12 -2Q-42 2 -35 -14T-44 -25','#d99755',6);
    path('M-18 0C-30 -10 -15 -35 -2 -33Q11 -31 14 -4Q15 3 6 0Z','#e7aa65',outline);
    path('M-6 -25Q-3 -14 -4 -1H12L11 -29','#fff0d3');
    path('M-8 -39L-8 -53L2 -46Q8 -48 14 -46L23 -54L23 -41C34 -21 -15 -13 -8 -39','#efb774',outline);
    path('M0 -28Q7 -40 14 -39L23 -30Q13 -20 0 -28','#fff0d3');
    pen('M-5 -48l3 3m19 1l3 -4','#bf714f',2);
    pen('M3 -45l2 4m4 -5v4m-29 25l6 3m-4 -9l6 3','#ba7037',2.4);
    oval(6,-37,1.6,2.1,ink);oval(20,-38,1.6,2.1,ink);
    pen('M12 -34l2 1 1 -1M-4 -35l-9 -1m10 4l-10 1m35 -5l8 -2m-7 5h7M5 -11v10',outline,1.2);
    end()
  }
  function skyline(L,R,y,col){
    for(let x=L;x<R;){
      let w=40+rnd()*68,h=35+rnd()*104;
      rect(x,y-h,w,h,col);rect(x+7,y-h-9,w*.5,10,col);
      for(let a=10;a<w-13;a+=21)for(let b=11;b<h-10;b+=27)rect(x+a,y-h+b,10,14,'#fff5dd7d');
      x+=w+3
    }
  }
  function bridge(w,y){
    layer(w*.38,y);
    for(let i=-4;i<7;i++){
      let a=i*177;
      layer(a,0);path('M0 -82V0H12C23 -84 152 -84 163 0H178V-82Z','#c68d70','#aa755c',1.1);
      pen('M0 -87h178M19 -4C32 -76 145 -76 157 -4','#f3c799',4);
      for(let j=0;j<178;j+=22)rect(j,-101,5,17,'#b77b5c');
      pen('M0 -101h178','#916748',3);end()
    }
    end()
  }
  function beacon(x,y){
    layer(x,y,.91);path('M-39 0L-22 -194H22L40 0Z','#fff7dc','#736757');
    path('M-30 -113L-26 -152H26L30 -113ZM-37 -32L-33 -70H34L37 -32Z','#cf8062');
    path('M6 0L5 -194H22L40 0Z','#73675633');
    rect(-30,-200,60,8,'#577474',ink);
    rect(-17,-234,34,34,'#ffd189',ink);
    path('M-25 -234L0 -255L25 -234Z','#b4614d',ink);
    pen('M0 -255v-15M-6 -232v31M7 -232v31M-29 -200v-14h58v14M-22 -200v-13M22 -200v-13',iron,2);
    rect(-6,-102,12,21,iron,null,1,5);end()
  }
  function backdrop(ctx,W,H,L,R,T,B,scene){
    set(ctx);seed=271+scene;
    const y=H-147,road=H-112;
    const pal=[['#b4c287','#c6d092','#94ae7f'],['#db9b6b','#ebb773','#c27d60'],['#799c8c','#91b4a4','#77958e']][scene];
    rect(L,T,R-L,B-T,gradient(T,B-T,'#fcf2df',['#dce9df','#ffddc2','#d3e4ee'][scene],'#fff1d4','#e6d0ad'));
    if(scene)oval(W*.48,y-222,50,50,scene===1?'#ffb078':'#fffaf0');
    cloud(W*.23,y-260,.88);cloud(W*.68,y-180,1.1);cloud(W*.52,y-305,.4);
    c.save();c.globalAlpha=.53;
    skyline(L,R,y-29,['#b4c1af','#d4a38a','#9cbbbc'][scene]);
    if(scene){
      rect(L,y-66,R-L,93,scene===1?'#e7b69b':'#9dc3ce');
      if(scene===1)bridge(W,y-48);
      else {
        beacon(W*.13,y-49);
        for(let x of [W*.4,W*.6]){
          layer(x,y-38,x===W*.4?.7:.41);
          path('M-39 -4Q0 3 39 -5L27 7H-25ZM-26 -9L9 -87V-10ZM15 -9V-63L37 -11Z','#fffae8',iron);end()
        }
      }
      for(let i=0;i<100;i++)rect(L+rnd()*(R-L),y-60+rnd()*70,6+rnd()*49,2,'#fff9e7')
    }
    c.restore();
    if(!scene){
      c.save();c.globalAlpha=.68;
      shop(W*.08,y+8,.87,'#799786');tree(W*.22,y+15,.73,pal);
      tree(W*.99,y+9,1.18,pal);shop(W+190,y+11,.81,'#d99572');c.restore()
    }else{
      tree(W+46,y+5,1.1,pal);
      if(scene===1)tree(W*.08,y+10,1.23,pal)
    }
    c.save();c.globalAlpha=.76;
    for(let x=L;x<R;x+=100){
      rect(x,y-52,6,73,'#7d8e7b','#697663',1);
      pen('M'+x+' '+(y-46)+'h100m-100 24h100','#728477',3)
    }
    c.globalAlpha=1;
    rect(L,y+5,R-L,31,'#e3cfa9','#ae9b7c');
    rect(L,y,R-L,7,'#fff0ce','#ac9876',1.1);
    for(let x=L;x<R;x+=71)rect(x,y+7,1,28,'#bfaa8e');
    c.restore();
    rect(L,road,R-L,B-road,gradient(road,B-road,'#e4c9a3','#f2dcb6','#ecd2ac'));
    pen('M'+L+' '+road+'H'+R,'#ac926d',1.6);
    oval(W*.85,H-54,W*.48,37,null,'#fff6db',5);
    pen('M'+L+' '+(H-42)+'H'+R,'#fff7e5',5);
    for(let i=0;i<130;i++)rect(L+rnd()*(R-L),road+3+rnd()*(B-road),rnd()*18+2,1.4,i%2?'#fff3d878':'#94734328');
    for(let x of [W*.05,W*.92])for(let i=0;i<7;i++)leaf(x+rnd()*80-40,road+rnd()*104,.42+rnd()*.5,rnd()*6,pal[i%3]);
    oval(W*.47,y,36,4,'#80634340');cat(W*.47,y,1);
    pot(W*.02,road,.93);pot(W*.98,road,1.16);
    if(L< -10){tree(-100,road,1.4,pal);tree(W+109,road,1.53,pal)}
  }

  // The same 340 flecks sit above the spinning seams on every frame. Keep
  // just that transparent layer, rasterized at the largest playing scale.
  let ballGrain;
  function texture(){
    const tile=document.createElement('canvas');
    tile.width=tile.height=240;
    const brush=tile.getContext('2d');
    brush.setTransform(3,0,0,3,120,120);
    seed=807;
    for(let i=0;i<340;i++){
      const a=rnd()*tau,b=Math.sqrt(rnd())*37;
      brush.beginPath();
      brush.ellipse(Math.cos(a)*b,Math.sin(a)*b,.63,.6,0,0,tau);
      brush.fillStyle=i%3?'#93331852':'#ffe6a070';
      brush.fill();
    }
    return tile
  }
  function ball(ctx,x,y,r,spin){
    set(ctx);layer(x,y,r/40);
    const grad=c.createRadialGradient(-18,-21,6,0,0,43);
    grad.addColorStop(0,'#ffb55c');grad.addColorStop(.65,'#ed7d38');grad.addColorStop(1,'#cc542a');
    oval(0,0,40,40,grad,ink,2.5);
    path('M-39 3C-32 25 5 41 33 12Q39 5 39 -3C43 40 -26 64 -39 3','#9e42244d');
    layer(0,0,1,spin);
    const seams='M-39 5C-20 -3 16 -4 39 1M-7 -39C-21 -22 -19 20 0 40M-37 -14C-16 -14 6 -18 10 -38M-28 28C-11 9 20 7 28 27';
    layer(0,2);pen(seams,'#ffbe68',2);end();pen(seams,'#563a2c',2.7);
    end();
    pen('M-32 -13Q-25 -27 -11 -31m4 -1l3 -.4','#ffe9a8',3.1);
    pen('M13 32q10 -4 15 -13','#f6a85d',1.3);
    c.drawImage(ballGrain??=texture(),-40,-40,80,80);
    end()
  }
  function board(ctx,x,y,floor,shake){
    set(ctx);layer(x,y);const height=floor-y, edge='#494938';
    oval(108,height,61,10,'#7c562e49');
    rect(97,-67,22,height+67,'#57786b',edge,2.4,4);
    rect(99,-66,5,height+62,'#94af98');rect(114,-62,4,height+60,'#405e54');
    rect(89,height-9,38,10,'#587469',edge,2,3);
    for(let j of [-55,28,height-40])rect(94,j,28,7,'#73968a',edge,1.6,2);
    pen('M82 -40L107 17V-84H81',edge,13);pen('M82 -40L107 17V-84H81','#76958a',9);
    c.translate(shake,0);
    path('M46 -115Q46 -121 54 -124L118 -144Q128 -146 132 -140L133 16Q132 22 126 21L51 8Z','#629184',edge,2.5);
    path('M42 -114Q42 -120 49 -122L116 -141Q124 -143 124 -136L125 14Q124 20 117 18L47 8Q43 7 43 3Z',gradient(-140,160,'#fff8df','#e9dab8'),edge,2);
    path('M44 -16L122 -77V14L46 4Z','#c6b89538');
    pen('M49 -114L116 -132L117 10L50 1Z','#538273',4);
    pen('M63 -2L62 -66L99 -70L100 1Z','#bd5537',4);
    for(let [a,b] of [[55,-108],[110,-121],[56,-8],[110,2]]){
      oval(a,b,2.1,3,'#a29d81',edge,1);pen('M'+a+' '+b+'l.4 -1',cream,1)
    }
    pen('M73 -96l10 -11m-8 15l16 -19m-4 14l3 -4M65 -31v9M93 -19l2 -7','#b8ac8a96',1.2);
    path('M42 -4H80V4L58 17H49Z','#a74729',edge,2);
    rect(49,-6,34,8,'#e87743',edge,1.8,2);
    end()
  }
  // Two curved net surfaces let the ball travel behind the near strands.
  function net(ctx,x,y,front,stretch,sway){
    set(ctx);layer(x,y);
    const d=front?1:-1, len=71+stretch*26;
    function point(u,t) {
      const a=u*Math.PI,rx=54-27*t+stretch*13*Math.sin(t*2.3);
      return [Math.cos(a)*rx+sway*t,len*t+d*Math.sin(a)*(10-4*t)]
    }
    let mesh='',band='';
    for(let i=0;i<10;i++){
      let u=i/9;
      for(let k of [-1,1]){
        let row='M'+point(u,0);
        for(let j=1;j<=6;j++){
          let v=u+k*j/18;
          if(v<0||v>1)break;
          row+='L'+point(v,j/6)
        }
        mesh+=row
      }
    }
    for(let j of [1/6,1]){
      for(let i=0;i<=18;i++)band+=(i?'L':'M')+point(i/18,j)
    }
    for(let side of [0,1]) {
      for(let i=0;i<=6;i++)band+=(i?'L':'M')+point(side,i/6)
    }
    if(!front)path('M-53 1L'+(sway-27)+' '+len+'h54L53 1Z','#859d912e');
    pen(mesh+band,front?'#776951':'#8c836c',front?3.4:2.6);
    pen(mesh+band,front?'#fff9df':'#e9e5cb',front?2.15:1.6);
    const arc=front?'M-56 0C-54 13 52 14 56 0':'M-56 0C-53 -13 53 -13 56 0';
    pen(arc,ink,10);pen(arc,front?'#eb6732':'#bb492a',6.2);
    if(front)pen('M-48 4Q-40 7 -26 7M-20 8L3 9','#ffb774',1.8);
    end()
  }
  function wind(ctx,x,y,phase,scene){
    set(ctx);layer(x,y);
    for(let i=0;i<3;i++){
      layer(i*38,i===1?-18:4,.8+i*.1);
      let f=6+4*Math.sin(phase*2+i);
      pen('M-12 -'+f+'Q-4 -6 0 1Q4 -6 12 -'+f,'#80765b',1.7);end()
    }end();
    for(let i=0;i<4;i++){
      let a=(phase*.08+i*.27)%1;
      leaf((i%2?x*2.8:x*.12)+26*Math.sin(4*a+i),y-90+a*280,.58,a*7,scene===1?'#dd9a53':'#b9bd78')
    }
  }
  function guide(ctx,x,y,dx,dy,phase){
    set(ctx);layer(x,y,1,Math.atan2(dy,dx));
    const p=6*Math.sin(phase*4);
    layer(p,0);
    const arrow='M46 0Q71 -5 101 0M88 -12L102 0L86 9';
    pen(arrow,'#fff4d9',9);pen(arrow,'#ba5427',4);
    end();end()
  }
  function streak(ctx,x,y,r=1){
    set(ctx);layer(x,y,r);
    for(let i=0;i<3;i++){
      layer(-49,i*13-10,1,.15*(i-1));
      let d='M0 0Q-29 -4 '+(-49-(i===1?20:0))+' 4';
      pen(d,'#ffcf81',5);pen(d,'#c1592e',2.4);end()
    }
    end()
  }
  return {ball,board,net,backdrop,wind,guide,grain,streak}
})();
