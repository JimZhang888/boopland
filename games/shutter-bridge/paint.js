// All illustrations are drawn here, in their own local coordinates.
(() => {
  'use strict';
  const TAU=Math.PI*2, ink='#764f37', ivory='#fff8e9', warm='#edb577';
  const paths=new Map();
  let c;
  function set(ctx){c=ctx;c.lineCap=c.lineJoin='round'}
  function group(x,y,s=1,r=0,sy=s){c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy)}
  function end(){c.restore()}
  function paint(path,f,l,w){
    if(f){c.fillStyle=f;c.fill(path)}
    if(l){c.lineWidth=w;c.strokeStyle=l;c.stroke(path)}
  }
  function p(d,f=null,l=ink,w=1.8){
    if(!paths.has(d))paths.set(d,new Path2D(d));
    paint(paths.get(d),f,l,w)
  }
  function dot(x,y,a,b,f,l=null,w=1,r=0){
    const d=new Path2D();d.ellipse(x,y,a,b,r,0,TAU);paint(d,f,l,w)
  }
  function line(x,y,a,b,l,w=1.5,dash=[]){
    c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.setLineDash(dash);
    c.strokeStyle=l;c.lineWidth=w;c.stroke();c.setLineDash([])
  }
  function shade(y,z,...colors){
    const g=c.createLinearGradient(0,y,0,z);
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g
  }
  function bloom(x,y,r,color){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
    dot(x,y,r,r,g)
  }
  function star(x,y,k=1,color='#e19a31'){
    group(x,y,k);p('M0 -11 Q1 -1 8 0 Q1 1 0 11 Q-2 2 -8 0 Q-1 -2 0 -11',color,null);end()
  }
  function camera(){
    p('M-18 -8 L-17 -14 L-10 -14 L-9 -8 M-4 -8 L-2 -15 Q0 -17 9 -16 L12 -9',warm,ink,2);
    p('M-20 -9 Q-18 -12 17 -10 Q22 -10 22 -6 L21 10 Q20 14 15 14 L-16 13 Q-22 13 -22 8 L-22 -6 Z',shade(-10,14,'#ffe3a2','#e69241'),ink,2.2);
    p('M-20 -2 L-10 -2 M14 -2 L20 -2 M-19 8 L-12 8','#d08440','#aa6834',1.4);
    dot(2,1,11,11,'#fff2c9',ink,1.9);
    dot(2,1,7.7,7.7,shade(-5,9,'#403d36','#628787'),ink,1.7);
    dot(0,-2,2.9,2.1,'#fffbed',null,0,-.45);
    dot(5,5,1,1,'#fffbed');dot(-14,-6,2.5,1.6,ivory);
    p('M-18 -9 L-6 -9 M12 -8 L17 -8',null,'#fff5d4',1.4)
  }
  function carrot(){
    p('M-3 -14 Q-20 -22 -14 -28 Q-10 -32 -5 -24 Q-7 -38 0 -36 Q6 -36 3 -24 Q11 -33 15 -27 Q19 -22 4 -14',shade(-35,-14,'#b6cc67','#648347'),'#586740',1.8);
    p('M0 -14 L-2 -26 M-4 -15 L-10 -23 M3 -15 L10 -24',null,'#637c43',1.1);
    p('M-13 -9 C-12 -22 15 -21 14 -8 C14 1 6 21 2 23 Q0 25 -3 21 Q-13 4 -13 -9Z',shade(-15,20,'#ffb549','#ef7530','#df632c'),'#9b542b',1.8);
    p('M-11 -5 L-4 -5 M12 0 L4 1 M-7 8 L-1 8 M5 14 L2 15',null,'#b95f2d',1.5);
    p('M-9 -10 Q-7 -15 -1 -15 M-8 -3 L-7 0',null,'#ffe799',2)
  }
  function foot(x,y,r,back){
    group(x,y,1,r);
    p('M-9 -18 Q-5 -25 6 -20 L9 -11 Q22 -13 23 -4 Q24 0 18 0 L-3 0 Q-11 -1 -9 -18Z',
      back?'#f0ce9e':shade(-20,0,ivory,'#fff6da','#f6d3a9'),ink,2.2);
    p('M17 -1 Q17 -5 15 -6 M12 0 L11 -3',null,'#bc8d6b',1.2);end()
  }
  function ear(x,y,r,back){
    group(x,y,1,r);
    p('M-9 4 C-18 -14 -19 -55 -3 -60 C15 -66 17 -26 9 0 L5 8',
      back?shade(-55,1,'#fff8df','#f2cfa2'):shade(-44,8,'#fffdf0','#ffe3bd'),ink,2.2);
    p('M-5 -4 C-13 -24 -11 -51 -3 -51 Q9 -50 5 -11 L2 -3',shade(-51,-3,'#f19b7f','#ffccaf','#ffe2bd'),null);
    p('M-8 -29 Q-10 -50 -2 -50 M-6 -17 L-7 -22',null,'#d38a68',1.1);
    p('M-10 -46 Q-7 -58 -1 -57',null,'#fffef5',2.3);end()
  }
  // Origin at the soles. Run from 0 to 1 for one bound.
  function rabbit(x,y,s,clock,run=0,flash=0,joy=false,still=false){
    const hop=Math.sin(run*Math.PI),wind=still?0:Math.sin(clock*4);
    group(x,y,s);
    foot(7+hop*10,-hop*5,-hop*.5,true);
    group(-2,-35,1,hop*.11+wind*.013);
    dot(-25,14,12,11,shade(7,26,'#fffef4','#f5d2a7'),ink,2);
    p('M-34 12 Q-33 5 -28 7 M-36 14 L-38 13 M-32 21 L-35 20',null,'#bd926e',1.1);
    p('M-13 -15 Q-21 -6 -24 9 Q-28 26 -10 30 Q21 33 21 11 L15 -12Z',
      shade(-8,32,'#efcda4','#fff9e7','#ffe3c5'),ink,2.1);
    p('M-16 19 Q-20 17 -18 9 Q-15 2 -11 0 M-13 4 L-15 8',null,'#e0b98b',1.4);
    end();
    foot(-11-hop*9,-hop*5,hop*.83,false);
    group(-4,-47+wind*.65,1,hop*.12);
    group(-14,1,1,.16*wind+hop*.4);
    p('M0 -6 Q-15 -13 -38 0 L-33 3 L-34 9 Q-24 4 -13 5 L1 3',shade(-10,9,'#90c2ae','#437969'),'#465f4e',2);
    p('M-4 -4 Q-12 -2 -26 15 L-20 14 L-17 19 Q-8 10 4 5',shade(-3,18,'#48806b','#8ab39c'),'#465f4e',1.9);
    p('M-30 0 L-28 6 M-21 10 L-15 14',null,'#ffde91',2);end();
    p('M-17 -3 Q-27 6 -10 10 Q4 15 21 6 L23 -5',shade(-2,11,'#356656','#6eab92'),'#455b43',2);
    p('M-14 6 Q1 9 12 3',null,'#afd3b7',1.4);
    group(5,-24-flash*2,1,joy?-.19:wind*.03+hop*.075);
    ear(-3,-24,-.13-hop*.32+wind*.035,true);
    ear(-16,-18,-.52-hop*.51+wind*.07,false);
    p('M-22 -22 Q-28 -20 -31 -10 L-34 -12 Q-35 -8 -33 -4 L-36 -5 Q-37 2 -33 6 C-32 21 -12 29 8 25 Q32 23 36 11 Q40 3 33 -2 Q31 -23 9 -27 L11 -30 Q5 -30 2 -28 L3 -31 Q-2 -31 -5 -29',shade(-22,26,'#fffef4','#fff9ed','#ffefd4','#efc897'),ink,2.25);
    p('M-19 -22 Q-12 -26 -8 -26 M-31 -3 L-29 0 M-30 2 L-28 5 M-21 15 L-18 17 M-17 15 L-15 17',null,'#dcb08b',1.2);
    bloom(6,8,13,'#fc956dd9');dot(6,9,7.6,4.8,'#fcab8870');
    p('M1 9 L3 6 M6 10 L8 7 M10 10 L12 7',null,'#ea9774',1);
    if(joy||flash>.75||(!still&&clock%4.17<.13)){
      p('M10 -3 Q15 -9 20 -3',null,'#5a3827',2.8)
    }else{
      dot(15,-3,4.5,6.1,'#503324',null,0,-.12);dot(16.3,-5.5,1.6,1.7,'#fffef4');
      dot(14,.3,.8,.8,'#f2c69a')
    }
    p('M10 -14 Q14 -16 17 -14',null,'#8c674a',1.5);
    p('M31 0 Q35 -2 38 1 Q38 3 34 5 Q31 5 31 0Z','#db8867',ink,1.3);
    p('M34 5 Q33 13 26 10 M32 9 Q33 11 35 10',null,ink,1.6);
    p('M21 6 L26 5 M23 8 L26 8 M20 10 L23 11',null,'#b88868',1);end();
    group(19+hop*1,21-flash*14,1,wind*.04-hop*.12);
    p('M-36 -13 Q-35 1 -18 2 L-13 4 M-2 -14 L8 -1',null,'#906038',4);
    group(0,0,.71);camera();end();
    p('M-32 -1 Q-26 14 -16 8 Q-7 2 -15 -3 Q-21 -6 -23 -4',shade(-6,10,ivory,'#f4d3ad'),ink,1.95);
    p('M-15 0 L-13 2 M-18 3 L-16 6',null,'#bb895f',1.1);end();end();end()
  }
  const colors=[
    ['#addecf','#569e99','#357877','#355d57','#cbe9cd'],
    ['#ffbe6d','#f27742','#dc5d31','#96502c','#ffe5bd'],
    ['#ffde87','#f7ac40','#dc8535','#975933','#fff5d7'],
    ['#b7d9ed','#6ea5cc','#4d7aa0','#405b74','#e7f2f8']
  ];
  function fish(x,y,s,id,dir,q,clock,still=false){
    const [a,b,m,o,h]=colors[id%4], flap=still?0:Math.sin(clock*8+id);
    const tilt=still?0:q*.34;
    group(x,y+Math.abs(tilt)*10*s,s*dir,tilt*dir,s);
    group(-41,26,1,-q*.45+.16*flap);
    p('M5 -5 C-14 -18 -25 -24 -27 -18 Q-26 -5 -19 0 Q-28 7 -25 18 Q-18 22 6 5Z',shade(-21,19,b,a,b),o,1.9);
    p('M-5 0 Q-20 -14 -24 -15 M-7 1 L-22 12 M-9 2 L-21 4 M-12 -4 L-22 -9',null,m,1.3);end();
    p('M-18 44 Q-6 65 6 50 L6 41',b,o,1.55);
    p('M-45 21 Q-22 -1 7 0 C32 -1 48 10 51 25 Q54 30 50 31 Q51 37 43 41 Q35 52 9 53 Q-19 54 -45 31 Q-42 26 -45 21Z',
      shade(0,54,a,b,b,'#ffe8bb'),o,2.1);
    p('M-37 31 Q-18 37 3 33 Q34 29 48 35 Q34 53 7 52 Q-14 51 -37 31',shade(30,54,h,'#fff5d8','#ffdfab'),null);
    if(id%2){
      p('M-29 12 Q-21 7 -12 5 Q-8 15 -15 23 Q-21 29 -26 25 Q-22 16 -29 12 M6 1 Q14 2 20 3 C13 9 20 21 6 24 Q-3 24 2 13 Q5 7 6 1','#fff3cc',null)
    }else{
      p('M-36 17 Q-34 27 -28 30 Q-31 25 -28 12 M-18 8 Q-18 19 -12 21 L-9 5 M-2 2 Q-2 14 4 13 L9 1',m+'a6',null)
    }
    p('M-23 11 Q-5 0 15 4 M19 5 L23 6',null,'#fff3cef2',2.3);
    p('M-29 22 Q-24 29 -20 21 M-15 16 Q-11 23 -7 16 M-8 17 Q-4 23 0 16 M-18 25 Q-14 31 -10 25 M-8 25 Q-4 30 0 24',null,'#fce7b8ac',1.5);
    p('M19 18 Q10 26 17 36 M20 35 L22 37',null,m,1.3);
    group(9,31,1,-flap*.17);
    p('M0 0 Q-22 -4 -17 9 Q-12 20 -1 6Z',shade(0,15,a,m),o,1.55);
    p('M-4 3 L-14 5 M-6 6 L-12 10',null,h,1.2);end();
    dot(30,20,6.8,7.5,'#fff3cf');dot(31,20,5.1,5.6,'#4b382b');
    dot(32.5,17.6,1.85,2,'#fffef5');
    dot(27,31,6.3,3.8,'#fb9774be');
    p('M50 31 Q43 34 40 30',null,o,1.8);
    p('M28 8 Q34 8 37 12',null,'#fff4d3',1.7);end()
  }
  function land(x,y,side){
    group(x,y,side,0,1);
    const brown='#aa8961';
    p('M-122 3 L-3 5 Q-1 32 -13 53 Q-18 78 -24 127 L-34 239 L-126 233',shade(0,240,'#bc986b','#f4dcb4','#dfcba3'),brown,1.8);
    p('M-114 30 Q-81 11 -72 34 L-75 60 Q-85 65 -117 60 M-75 34 Q-51 24 -36 33 L-31 46 Q-34 55 -48 61 L-75 60 M-24 25 Q1 28 -10 52 Q-16 63 -31 49 L-36 33Z M-112 64 Q-89 59 -75 64 L-71 93 Q-82 102 -115 100 M-70 64 Q-55 55 -39 61 L-26 75 Q-28 91 -56 98 L-71 92Z M-36 61 Q-31 51 -15 59 L-17 76 L-25 76Z M-108 104 Q-62 91 -53 105 L-48 127 Q-66 140 -115 133 M-49 104 Q-32 88 -19 93 L-24 123 L-45 127Z M-112 139 L-60 135 Q-38 150 -60 169 L-115 171 M-52 135 L-27 128 L-26 167 L-53 168 M-119 173 Q-58 164 -66 200 L-113 213 M-65 174 Q-39 160 -30 175 L-34 202 L-61 200','#f5dfbc90','#ba966a',1.4);
    p('M-114 4 L-1 5 L-6 31 Q-21 42 -35 37 Q-52 48 -68 38 Q-92 47 -100 35 L-120 34','#85683b33',null);
    p('M-121 3 Q-76 0 -60 1 Q-20 -2 -4 0 Q3 1 1 17 Q-5 28 -21 23 Q-35 38 -48 28 Q-68 39 -78 27 Q-92 36 -106 26 Q-117 30 -124 25',shade(0,34,'#cdd580','#a4b565','#809750'),'#748145',2.1);
    p('M-115 6 Q-67 1 -49 4 Q-24 1 -5 4',null,'#eaf0a0',3);
    p('M-18 14 l-5 -6 m5 6 l1 -5 M-47 22 l-5 -4 m5 4 l3 -6 M-71 13 l-6 -4 m6 4 l4 -5 M-91 21 l-3 -7 m3 7 l4 -6',null,'#788b48',1.9);
    for(let j=0;j<41;j++){
      const xx=-106+((j*47)%69),yy=38+((j*71)%157);
      line(xx,yy,xx+3+j%7,yy-j%4,'#966c4438',1.6);
    }
    end()
  }
  function flag(x,y){
    group(x,y,1);
    dot(4,-3,37,5,'#926d4044');
    p('M-4 0 L-3 -100 L3 -100 L4 0Z','#daab66',ink,1.8);
    dot(0,-101,6.5,6.5,'#fbba4d',ink,1.9);dot(-1,-104,2.4,1.4,'#ffe6a2');
    p('M2 -95 C25 -104 37 -85 68 -92 L59 -71 L67 -53 C40 -43 26 -63 2 -53Z',shade(-95,-48,'#ffab68','#ef7151','#dc5b3e'),'#ad5733',2);
    p('M6 -89 Q23 -93 39 -86 M7 -59 Q28 -64 53 -57',null,'#ffe5aa',1.3);
    group(32,-73,.51,.64);carrot();end();
    end()
  }
  function water(t){
    const wave=(y,amp,k,phase,fill,stroke)=>{
      c.beginPath();c.moveTo(-10,630);
      for(let i=-10;i<=740;i+=4)c.lineTo(i,y+amp*Math.sin(i*k+phase)+.6*amp*Math.sin(i*.041-phase));
      c.lineTo(740,630);c.fillStyle=fill;c.fill();c.lineWidth=2;c.strokeStyle=stroke;c.stroke();
    };
    wave(380,4,.069,t*1.9,shade(380,550,'#87c4c4db','#c1e4dbd0','#e3eedd00'),'#63a6ae');
    wave(398,4,.075,-t*1.5,shade(398,513,'#9bd4d6c0','#b7dcd866','#b7dcd800'),'#fff7dbac');
    for(let i=0;i<33;i++){
      const x=(i*139+Math.sin(t+i)*10)%696,y=391+(i*23)%86;
      line(x,y,x+7+i%6*4,y-1,i%3?'#fffdf5ae':'#6babad66',2.4)
    }
  }
  function spray(x,y,s,q){
    group(x,y,s);const blue='#5e9eac';
    for(let i=-1;i<=1;i+=2){
      group(0,0,i,0,1);
      p('M3 -4 Q19 -18 19 -35 Q30 -33 28 -10 Q39 -26 48 -23 Q54 -20 39 -6 Q51 -10 61 -5 Q54 3 47 4',shade(-33,4,'#fffef2','#99dadc','#a9d7d9'),blue,1.6);
      p('M16 -9 L21 -20 M33 -6 L39 -12',null,ivory,2.7);
      dot(42,-39+q*5,3.9,6.7,'#a2dce2',blue,1.4,.6);
      dot(59,-19+q*6,2.7,3.7,'#a3d9dc',blue,1.1,.8);
      end()
    }
    end()
  }
  function print(f,active,bad=false){
    const w=f.w,h=Math.min(31,w*.28),edge=bad?'#bf5434':active?'#367764':'#a37145';
    group(f.x-w/2,f.y);
    const d=new Path2D();
    d.moveTo(0,0);d.lineTo(w,0);d.lineTo(w-1,h*.49);d.lineTo(w-15,h);
    d.lineTo(3,h-1);d.closePath();
    c.save();c.translate(-1,5);paint(d,'#82592e32',null);end();
    paint(d,shade(0,h,'#fffdf2',active?'#e2efce':'#fce5ad'),edge,2.1);
    line(0,1,w,1,edge,4.5);
    line(6,h-6,w-22,h-5,edge+'88',1.5,[4,5]);
    group(w-1,h*.49,1);
    p('M0 0 L-14 0 L-14 14Z',active?'#8eb392':'#edb86b',edge,1.4);end();
    group(w/2-2,h*.48,.83,0,.8);
    p('M-7 -1 Q4 -12 15 0 Q4 11 -7 2 L-15 6 L-15 -6Z',edge,null);
    dot(7,-1,1.5,1.5,ivory);end();end()
  }
  function texture(canvas,amount=1){
    const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    const im=ctx.createImageData(w,h);let n=1369;
    function rand(){n=(Math.imul(1664525,n)+1013904223)>>>0;return n/4294967296}
    for(let i=0;i<im.data.length;i+=4){
      const k=rand()-.45; im.data[i]=k<0?92:255;im.data[i+1]=k<0?58:253;
      im.data[i+2]=k<0?33:225;im.data[i+3]=Math.abs(k)*32*amount;
    }
    ctx.putImageData(im,0,0);
    for(let i=0;i<w*h/30;i++){
      const x=rand()*w,y=rand()*h;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+rand()*8,y-rand()*6);
      ctx.lineWidth=rand()*.8;ctx.strokeStyle=rand()>.5?'#a0734710':'#ffffeb41';ctx.stroke()
    }
  }
  window.ShutterPaint={set,group,end,p,dot,line,shade,bloom,star,camera,carrot,rabbit,fish,land,water,spray,flag,print,texture}
})();
