/* Coloured pencil drawings. Each bird faces in local coordinates so the
   same anatomy can run, turn, brace, blink and open its wings. */
(() => {
'use strict';
const ink='#785240', warm='#a46934', light='#fffdf1', dark='#4d382e';
const paths=new Map();
function path(d){
  if(!paths.has(d))paths.set(d,new Path2D(d));
  return paths.get(d);
}
function tools(c) {
  c.lineCap=c.lineJoin='round';
  const paint=(p,f,s,w)=>{
    if(f){ c.fillStyle=f;c.fill(p) }
    if(s){
      c.strokeStyle=s;c.lineWidth=w;c.stroke(p);
      if(w>1.4){
        c.save();c.translate(-.55,.7);c.lineWidth=w*.61;c.globalAlpha*=.32;c.stroke(p);c.restore();
      }
    }
  };
  function draw(d,f,s=ink,w=2.1){paint(path(d),f,s,w)}
  function line(d,s=ink,w=1.55){paint(path(d),null,s,w)}
  function oval(x,y,rx,ry,f,s,w=1.7,r=0){
    const p=new Path2D();p.ellipse(x,y,rx,ry,r,0,Math.PI*2);paint(p,f,s,w);
  }
  function shade(x,y,X,Y,...colors){
    const g=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function blush(x,y,r,color='#ef8c76'){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color+'b0');g.addColorStop(.6,color+'66');g.addColorStop(1,color+'00');
    oval(x,y,r,r*.73,g);
  }
  function eye(x,y,size,closed=false){
    if(closed){
      c.save();c.translate(x,y);c.scale(size/5,size/5);
      line('M-5 1Q0 -5 5 1',dark,2.6);c.restore();
    }else{
      oval(x,y,size*.79,size,dark);
      oval(x-size*.24,y-size*.44,size*.23,size*.24,light);
    }
  }
  return {draw,line,oval,shade,blush,eye};
}
function foot(c,x,y,angle,scale=1){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
  const {draw,line}=tools(c);
  draw('M-3 0Q-2 10 -4 14Q-17 11 -19 16Q-20 19 -14 19Q-17 21 -15 23Q-14 25 -8 23L0 20Q5 20 4 15L3 0','#edab4f','#a56233',2);
  line('M-14 19L-9 18M-3 9L2 9','#bf7c38',1.3);c.restore();
}
function hen(c,wing=0,step=0,blink=false,flap=0){
  const {draw,line,oval,shade,eye,blush}=tools(c);
  const white=shade(7,-49,-12,55,light,'#fff9e9','#f9ead2','#e6c29e');
  foot(c,12,46,-.36-step*.49,1.09);
  foot(c,-17,44,.24+step*.63,1.09);
  // Far wing, tail fan and under-down.
  c.save();c.translate(-24,12);c.rotate(-.55+wing*.78+flap*.1);c.scale(.32+.68*wing,.38+.62*wing);
  draw('M-3 20C-30 22 -53 -5 -61 -32Q-67 -50 -56 -49Q-50 -47 -44 -37Q-48 -52 -38 -50Q-32 -48 -27 -36C-25 -49 -16 -47 -13 -36L-5 -10Z',
    shade(-44,-39,-30,14,'#fff8e8','#e0bd9d'));
  line('M-44 -37Q-40 -27 -35 -24M-27 -36L-24 -28M-49 -20Q-45 -13 -41 -12','#b88865');
  c.restore();
  draw('M20 5Q47 -42 61 -36Q69 -31 56 -17Q72 -25 74 -18Q76 -12 62 0Q76 -2 72 6Q67 18 42 27L21 22Z',
    shade(58,-33,38,24,'#fffdf2','#f9ead5','#d7ae8d'));
  line('M56 -17L42 -6M62 0Q57 4 53 5M49 -23L47 -19M64 -12L60 -9','#b28a6b');
  // Comb with three rosé lobes.
  draw('M-45 -32Q-63 -55 -51 -61Q-44 -64 -39 -53Q-42 -73 -30 -73Q-21 -73 -22 -56Q-13 -70 -6 -64Q2 -57 -12 -43L-20 -37Z',
    shade(-30,-73,-33,-42,'#f79276','#df574a','#be4639'),'#98483b',2.3);
  line('M-33 -66Q-32 -69 -29 -68M-50 -56L-49 -54M-14 -58L-11 -60','#ffd1ac',2.6);
  draw('M-51 -12C-57 -33 -44 -48 -26 -49C-8 -51 2 -39 7 -24Q15 -14 27 -9C47 -5 55 7 52 21L55 19Q53 30 47 34L50 34Q40 51 20 53Q-10 59 -31 47L-30 50Q-58 35 -51 9Q-57 6 -58 -2L-53 0Q-56 -9 -51 -12Z',white);
  draw('M-38 28Q-9 50 17 41C38 35 42 6 34 -5Q54 6 48 24L50 23Q43 41 22 47Q-9 56 -32 42Z','#ca855125',null);
  line('M-42 24Q-40 31 -37 31M-31 31Q-30 36 -26 36M-18 38Q-14 42 -11 39M18 42Q21 43 23 39M29 37L33 32','#bc936c',1.4);
  line('M-1 47L1 49M5 45L8 47M10 45L12 46M-43 31L-40 35M-36 37L-34 39','#cca583',1.15);
  // Kerchief tails, seam and knot.
  c.save();c.translate(13,-10);c.rotate(flap*.11);
  draw('M0 0Q19 -10 37 -2Q28 8 11 6Q28 10 26 21Q10 20 0 6Z','#779a80','#546c55',1.8);
  line('M6 3L21 0M7 6L18 13','#506e5c',1.5);c.restore();
  draw('M-44 -2Q-14 7 6 -19L15 -8Q-2 14 -29 20Q-36 19 -44 -2Z',shade(-20,-6,-10,17,'#98b392','#719784','#608773'),'#546c55',1.9);
  line('M-37 6L-34 6M-29 8L-26 8M-21 7L-18 6M-12 4L-10 3M-6 0L-4 -2M0 -5L3 -8','#f2e6bc',1.5);
  draw('M7 -16Q13 -20 18 -16Q22 -10 17 -5Q7 -3 7 -16Z','#8ba486','#566a52',1.6);
  // Face.
  blush(-21,-11,13);
  line('M-27 -12L-29 -9M-22 -12L-24 -9M-18 -12L-20 -9','#db8e76',1.2);
  draw('M-51 -10Q-62 7 -51 9Q-41 10 -42 -9Z','#dd6351','#9e4a36',1.9);
  draw('M-49 -20Q-60 -20 -67 -13Q-60 -6 -48 -7L-42 -12Z','#ffc15b','#9a572c',1.9);
  line('M-65 -13Q-51 -11 -45 -14','#99552e',1.7);
  eye(-36,-21,5.6,blink);
  if(wing>.55)line('M-43 -32Q-39 -29 -34 -30',ink,2.3);
  else line('M-40 -32Q-37 -35 -33 -33',ink,1.8);
  line('M-20 -43L-17 -41M-12 -38L-10 -36','#ddbb93');
  // Near wing. A continuous arc into overlapping flight feathers.
  c.save();c.translate(6,12);c.rotate(.54-.87*wing+flap*.11);
  c.scale(.76+wing*.28,.88+.12*wing);
  draw('M-12 9Q-15 -8 8 -11C31 -14 49 -22 66 -40Q76 -51 79 -41Q82 -35 68 -20Q81 -29 83 -21Q85 -16 68 -3Q80 -8 79 0Q77 6 60 14Q69 13 67 19Q65 26 47 28L50 31Q38 37 20 31Q-1 28 -12 9Z',
     shade(26,-22,40,34,'#fffef3','#fff8e8','#efd4b3'));
  draw('M-6 16Q14 28 42 15L40 18Q52 16 60 12Q54 22 46 23L48 25Q23 36 -6 16Z','#ce966033',null);
  line('M68 -20L56 -12M68 -3L55 3M60 14L51 16M6 1Q15 7 26 0Q22 10 37 4Q35 12 46 10M24 19Q32 24 42 20M37 -9L47 -13','#b88e6a',1.6);
  line('M61 -23L68 -31M70 -12L75 -16M54 9L61 6M16 24L23 26','#d3ab82',1.15);
  c.restore();
}
function chick(c,id=0,step=0,blink=false,alert=false){
  const {draw,line,oval,shade,eye,blush}=tools(c);
  foot(c,9,27,-.39-step*.54,.82);foot(c,-10,27,.26+step*.63,.82);
  const p=id%3;
  const tone=shade(2,-35,0,35,p===2?'#fff1ae':'#fff6bb',p===1?'#ffda73':'#ffdf77',p===1?'#f2a24d':'#efb04e');
  draw('M-31 -6Q-34 -25 -12 -29Q-16 -40 -10 -41Q-5 -42 -2 -35Q4 -46 11 -40Q13 -37 7 -31Q14 -35 17 -32L15 -26Q30 -19 29 -2Q42 -8 40 -2Q39 5 34 7Q40 8 36 12Q34 15 31 15Q31 26 17 31Q-4 38 -23 27Q-39 17 -31 -6Z',tone,'#a76730',2.55);
  draw('M-28 9Q-22 4 -10 7Q10 12 13 29Q-15 39 -28 19Z','#fff0ab',null);
  line('M-16 -22Q-22 -20 -23 -15M-10 -24L-8 -24','#fffbd4',3.3);
  if(p===1)line('M9 -22L12 -19M14 -21L17 -17','#eda553',2.7);
  c.save();c.translate(10,7);c.rotate(step*.36-(alert?.5:0));
  draw('M-6 1Q-3 -6 8 -6Q15 -6 22 -12Q26 -5 19 1Q25 1 21 6Q10 16 -3 8',shade(0,-8,2,8,'#fff09c','#f5bd51'),warm,2.1);
  line('M15 -2L11 0M13 5L10 6','#d2943b',1.8);c.restore();
  blush(-6,1,10);
  eye(-18,-6,5,blink);
  if(alert)line('M-24 -14L-19 -18',ink,2.2);
  draw(alert?'M-31 -5Q-39 -5 -42 0Q-41 8 -31 8L-27 1Z':'M-31 -5Q-40 -3 -42 0Q-35 6 -29 3L-27 0Z','#f39843','#a05b2c',2.15);
  if(alert)line('M-41 0L-31 1','#ad5329',2);
}
function eagle(c,wing=0,dive=0,blink=false){
  const {draw,line,oval,shade,eye,blush}=tools(c);
  // Left to right flight. A small fan of cream-tipped rectrices.
  draw('M-34 -6Q-67 -9 -88 -27Q-93 -20 -86 -13Q-95 -13 -94 -5Q-94 1 -85 3Q-92 5 -89 11Q-86 18 -74 15Q-79 24 -69 24L-30 15Z',shade(-80,5,-47,3,'#fff1cf','#bc8252','#81533f'));
  line('M-86 -13Q-74 -6 -65 -5M-85 3L-69 4M-74 15L-64 12','#976444');
  // Far raised wing.
  c.save();c.translate(5,3);c.rotate(.15+wing*.37);
  draw('M-20 0Q-5 -27 35 -44Q63 -57 72 -76Q80 -74 74 -56Q86 -67 87 -58Q87 -49 77 -41Q90 -47 88 -38Q88 -29 73 -22Q85 -24 81 -16Q78 -9 66 -5Q73 -2 65 5Q41 22 -7 22Z',shade(71,-58,39,5,'#785041','#a47351','#d19961'));
  line('M74 -56L61 -45M77 -41L63 -33M73 -22L60 -18M66 -5L57 -6','#674338',2.2);
  line('M54 -40Q67 -38 55 -29Q65 -28 51 -19Q58 -17 49 -13','#e5b87f',4);
  c.restore();
  // Round body and speckled bib.
  draw('M-56 -3Q-49 -31 -15 -34Q13 -37 29 -10L24 27Q11 46 -21 40Q-39 37 -48 22Q-57 22 -53 16Q-62 13 -56 7L-62 4Z',
    shade(-10,-21,-13,39,'#b77b52','#905943','#674337'));
  draw('M33 -9Q43 18 24 33Q3 44 -15 28Q-27 21 -27 6Z',shade(0,1,0,35,'#b67448','#dca972','#efca91'),null);
  line('M-15 19L-10 23M-6 23L-4 26M3 25L6 29M-23 28L-19 31','#9a6542',2.3);
  for(let i=0;i<2;i++){
    c.save();c.translate(18-i*25,29+i*4);c.rotate(-.22-dive*.78);
    draw('M-6 -5Q-10 3 -3 11L4 17Q4 25 10 25L10 19Q17 26 20 20Q17 18 15 16Q23 18 23 12Q20 6 9 9L4 -3Z','#efac4e','#87502f',2);
    line('M10 20L9 16M15 16L13 13M23 12L24 15M10 25L12 22','#724637',2.2);c.restore();
  }
  // White hood and hooked beak.
  draw('M-13 -13C-9 -36 14 -51 35 -43Q58 -38 60 -12Q62 5 49 13Q45 17 37 18L39 22Q34 27 24 22L22 27Q13 27 7 20L5 25Q-4 24 -7 14L-12 17Q-23 9 -19 1L-25 2Q-23 -6 -13 -13Z',
    shade(31,-38,19,24,'#fffef1','#fff7e3','#e6caab'));
  line('M2 -26L6 -29M5 -22L9 -25M9 10L12 14M17 13L19 17M28 13L28 16','#cca278',1.6);
  blush(15,0,12,'#de9273');
  oval(49,-14,3,5,dark);
  eye(27,-12,6,blink);
  line('M13 -26Q23 -20 33 -19M45 -20L51 -25','#614239',3.8);
  draw('M39 -10Q60 -16 66 -5Q70 2 62 10Q60 3 56 2Q45 4 36 -2Z',shade(53,-11,54,6,'#ffda74','#ed913c'),'#924f30',2.2);
  line('M46 -7Q49 -9 51 -7M38 -2Q42 5 50 3','#aa662e',1.6);
  // Near wing. Dark primaries, two bands of warm coverts and shaft marks.
  c.save();c.translate(-20,7);c.rotate(wing*.48-dive*.48);
  draw('M-6 14Q-41 23 -62 -3Q-71 -15 -63 -14Q-81 -26 -78 -34Q-77 -38 -69 -35Q-85 -52 -80 -59Q-78 -62 -70 -57Q-81 -77 -73 -80Q-70 -82 -63 -73Q-68 -94 -59 -93Q-56 -93 -48 -77Q-36 -53 -13 -41C8 -30 14 -9 6 5Q4 10 -6 14Z',
    shade(-63,-72,-24,17,'#6c473b','#8e5c44','#ad7954'));
  line('M-63 -73L-53 -51M-70 -57L-55 -40M-69 -35L-52 -23M-63 -14L-44 -11','#5f3c32',2);
  draw('M-49 -68Q-44 -64 -29 -47Q-14 -31 -7 -7Q-16 11 -40 3Q-53 -1 -52 -8Q-52 -10 -44 -10Q-62 -16 -60 -24Q-59 -27 -51 -23Q-64 -35 -61 -42Q-59 -45 -52 -39Q-60 -52 -56 -56L-50 -53Z',
    shade(-47,-55,-28,2,'#ca8e59','#e1ae75','#b97e52'),'#7d513b',1.7);
  draw('M-10 9Q-31 10 -34 -2Q-35 -5 -29 -5Q-43 -13 -41 -19L-35 -18Q-48 -28 -44 -35L-40 -34Q-48 -48 -44 -55Q-32 -43 -17 -39Q4 -30 7 -10Q8 6 -10 9Z',
    shade(-26,-42,-17,12,'#d4945b','#ad6e4a','#935c42'),'#82503b',1.9);
  line('M-48 -32L-43 -27M-45 -19L-40 -16M-39 -8L-34 -6M-25 -29L-20 -24M-29 -20L-23 -16M-21 -11L-17 -9','#f0c38a',2.6);
  line('M-72 -48L-67 -42M-71 -68L-65 -58M-59 -82L-55 -70M-64 -26L-59 -22M-33 -43L-26 -38','#c6956e',1.45);
  c.restore();
}
function feather(c,color='#fffdf1',edge='#b4815c'){
  const {draw,line}=tools(c);
  draw('M-16 10Q-20 0 -10 -9L-9 -4Q-5 -17 19 -19Q19 -10 13 -4L10 -4L12 -2Q-1 14 -16 10Z',color,edge,1.75);
  line('M-23 16Q-10 6 10 -11M-9 5L-10 0M-3 1L3 0',edge,1.35);
}
function shadow(c,x,y,r,alpha=.25){
  c.save();c.translate(x,y);c.scale(r,r*.22);
  const s=c.createRadialGradient(0,0,0,0,0,1);
  s.addColorStop(0,'rgba(118,76,31,'+alpha+')');s.addColorStop(.67,'rgba(131,86,38,'+alpha*.47+')');s.addColorStop(1,'rgba(142,94,46,0)');
  tools(c).oval(0,0,1,1,s);c.restore();
}
function grain(ctx,w,h,amount=1){
  let seed=1593;
  const rand=()=>{seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296};
  const tex=document.createElement('canvas');tex.width=tex.height=180;
  const g=tex.getContext('2d'), data=g.createImageData(180,180);
  for(let i=0;i<data.data.length;i+=4){
    const a=rand();
    data.data[i]=data.data[i+1]=data.data[i+2]=a<.42?61:255;
    data.data[i+3]=rand()*(a<.42?12:23)*amount;
  }
  g.putImageData(data,0,0);
  for(let i=0;i<700;i++){
    g.strokeStyle=i%2?'#7e55340b':'#fffcec38';g.beginPath();
    let x=rand()*180,y=rand()*180;
    g.moveTo(x,y);g.lineTo(x+rand()*5,y-rand()*4);g.stroke();
  }
  ctx.fillStyle=ctx.createPattern(tex,'repeat');ctx.fillRect(0,0,w,h);
}
globalThis.Birds={hen,chick,eagle,feather,shadow,grain,tools};
})();