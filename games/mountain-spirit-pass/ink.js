// Original character and architecture plates. Local origin near the chest,
// facing right, ground at y=35. Used at map, portrait and manual scales.
(function(root){
'use strict';
let c;
const ink='#604638',deep='#433630',gold='#ffcf6e',cream='#fff3cf',red='#bc4936',hair='#423838';
const paths=new Map();
function use(ctx){c=ctx;c.lineCap=c.lineJoin='round';}
function at(x,y,k,fn,angle=0,flip=1){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(k*flip,k);fn();c.restore();
}
function shade(a,b,y=-30,h=65){
  const g=c.createLinearGradient(-12,y,8,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g;
}
function draw(p,f,s,w){
  if(f){c.fillStyle=f;c.fill(p);}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p);}
}
function P(d,f,s=ink,w=2.1){
  if(!paths.has(d))paths.set(d,new Path2D(d));
  draw(paths.get(d),f,s,w);
}
function L(d,s=ink,w=1.55){P(d,null,s,w);}
function oval(x,y,rx,ry,f,s,w=2){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  if(f){c.fillStyle=f;c.fill();}
  if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke();}
}
function disc(x,y,r,f,s,w){oval(x,y,r,r,f,s,w);}
function shadow(x=0,y=34,r=36){
  oval(x,y,r+5,r*.24,'#67391d0c');oval(x,y,r,r*.19,'#67391d18');oval(x,y,r*.76,r*.13,'#67391d27');
}
function eye(x,y,r=1){
  oval(x,y,3*r,4.8*r,deep);disc(x+.7*r,y-1.8*r,.95*r,'#fff6df');
}
function diamond(x,y,k,col=gold){
  at(x,y,k,()=>P('M0 -9 L6 0 0 9 -6 0Z',col,ink,1.4));
}
function tuft(){
  P('M-9 -29Q-15 -45 -32 -34 Q-24 -46 -9 -41 Q-16 -51 -35 -46 Q-16 -61 -3 -47 Q5 -40 -1 -29Z',shade('#ed8556','#ab392d',-49,19));
  L('M-6 -39Q-14 -49 -23 -47','#ffc66d',1.7);
  P('M-11 -30 L-10 -38 0 -38 4 -30Z',gold);
}
function blade(){
  P('M-2 7L-4 -33L0 -45L4 -34L2 7Z',shade('#fffbe2','#95c4cb'),ink,1.7);
  L('M0 -37L0 1','#53818b',1);
  P('M-9 -2Q-4 1 0 -3 Q6 1 10 -2 L9 4Q0 7 -9 4Z',gold,ink,1.5);
  P('M-2 5V19 H2V5Z','#8f4630');disc(0,20,3,gold,ink,1.4);
}
function warrior(type=1,beat=0){
  const guard=type===1,hero=type===4, arch=type===0;
  const dress=guard?'#487382':hero?'#268579':arch?'#758250':'#be4d36';
  const light=guard?'#92bdc4':hero?'#83c7a1':arch?'#b5c386':'#f38a56';
  const trim=hero?'#d74935':guard?'#e55c43':'#385c63';
  P('M-11 0 Q-21 4 -26 18 L-40 22 Q-34 25 -31 30Q-18 32 -8 25Z',shade(light,dress));
  P('M-15 21 Q-23 26 -20 32Q-11 36 -5 32L-3 21 M2 21L5 33 Q15 36 21 31 Q20 27 14 26 L13 18Z',hair);
  L('M-18 31L-9 31 M9 31L17 30','#d4975b');
  if(!guard&&!arch)at(24,8,1,blade,.78+beat*.85);
  P('M-13 1L11 1 Q19 10 15 15L21 26Q1 32 -21 25L-16 12Z',shade(light,dress,2,22));
  P('M-7 4L9 19L12 8 M-1 13L9 4',cream,ink,1.2);
  P('M-17 14Q-4 17 15 14L16 20Q-4 22 -17 19Z',trim,ink,1.4);diamond(4,17,.55);
  P('M-13 5Q-22 4 -22 16 Q-18 21 -11 18 L-6 9',dress);
  disc(-16,18,4,'#ffdbb1',ink,1.4);
  P('M10 4L23 5L25 14Q21 19 11 14',light);
  disc(24,10,5,'#ffe3b8',ink,1.6);
  if(arch) {
    L('M23 -11L13 10L24 30',ink,1.25);
    L('M23 -11Q45 9 24 30','#693c24',4);
    L('M23 -11Q45 9 24 30','#f3b858',1.9);
    L('M12 9L44 9',ink,1.8);P('M40 6L48 9L40 12Z',cream,ink,1);
  }
  at(-12,3,1,()=>P('M0 1Q-10 -6 -25 0L-36 -7L-32 4Q-27 10 -13 6L-3 10Z',shade('#f7874e',trim,-8,12)),.12*beat);
  P('M-16 1Q-19 9 6 10 Q19 8 15 1Z',trim);
  if(!guard){
    if(hero)P('M-14 -25Q-46 -39 -39 -11Q-37 -4 -46 0Q-24 3 -25 -11 L-13 -17',shade('#72605a',hair));
    disc(-8,-32,11,hair,ink,2);L('M-15 -30 Q-12 -40 -4 -39','#967969');
    P('M-19 -33L3 -37L5 -29L-15 -26Z',hero?gold:trim);
    if(hero)L('M-24 -31L9 -37',gold,3);
  }
  P('M-21 -8 Q-33 -32 -5 -35 Q22 -36 24 -14 L20 0 Q13 7 -13 4 L-22 9Z',shade('#735b4e',hair));
  P('M-14 -14 Q-9 -30 11 -27 Q23 -26 22 -11 Q25 2 10 5 Q-4 8 -13 -1 Q-23 0 -21 -8 Q-20 -12 -14 -10Z',shade('#ffe4b1','#fff0cf',-25,22));
  oval(0,-3.3,5.8,3,'#f19477aa');oval(20,-5,3,2.5,'#f19477aa');
  eye(5,-9,.82);eye(18,-10,.77);L('M10 -2Q13 0 15 -3',deep,1.4);
  L('M0 -16L7 -14M16 -15L20 -17',deep,1.65);
  if(guard){
    tuft();
    P('M-26 -13 Q-26 -36 -4 -35 Q19 -36 24 -20 L25 -16Q1 -19 -15 -9L-14 3L-26 4Z',shade('#8db6be','#3e6577',-36,18));
    L('M-22 -20Q-19 -29 -13 -29 M-20 -3L-20 -6','#daeddd',2.5);
    P('M-24 -15Q4 -25 26 -19L27 -14Q5 -18 -24 -10Z',gold,ink,1.5);
    diamond(8,-22,1);
    at(27-beat*3,15,1,()=>{
      P('M-15 -15 L2 -23 17 -16 Q19 9 4 20Q-14 13 -15 -15Z',shade('#ffe285','#c4772c',-18,38));
      P('M-11 -12L2 -18L13 -13 Q14 8 4 14Q-8 7 -11 -12Z',shade('#6e99a0','#305971',-15,30),ink,1.4);
      L('M3 -13 L4 11 M-8 -7L4 -2 12 -7','#ffca68',2);
      diamond(3,0,.8);disc(2,-18,1.7,cream);
    });
  }else{
    P('M-22 -12Q-25 -32 -4 -32Q13 -35 23 -22L24 -13Q13 -15 10 -23Q6 -16 -5 -14L-2 -19Q-11 -16 -13 -5Z',shade('#6c5447',hair,-33,19),deep,1.6);
    L('M-17 -18Q-16 -24 -10 -27M-9 -23Q-4 -25 1 -28 M13 -26L17 -22','#95776a',1.35);
    P('M-23 -15 Q-6 -27 22 -24L21 -20Q-1 -22 -21 -10Z',hero?'#5eb6a2':dress,ink,1.35);
    diamond(7,-22,.59);
    if(hero)disc(-15,-1,2.5,gold,ink,1.3);
  }
}
function roof(y,k,color='#416d70',light='#87aba1'){
  at(0,y,k,()=>{
    P('M-42 0Q-22 7 -12 -15 L11 -15Q24 6 42 -1 Q40 11 24 12L-22 12Q-40 10 -42 0Z',shade(light,color,-14,24));
    for(let n=-2;n<=2;n++)at(n*8,0,.95,()=>L('M0 -12L0 6','#254c54',1.3),-n*.2);
    L('M-41 0Q-28 10 0 7Q32 10 41 0','#ffe2a1',2);
    L('M-13 -15Q-3 -13 13 -15',ink,4);L('M-13 -16Q-3 -14 13 -16',gold,2);
    for(const x of [-34,34]){L(x<0?'M-34 8V15':'M34 8V15',ink,1.5);oval(x,15,3.6,5.5,'#e56a42',ink,1.3);disc(x,20,1.7,gold);}
  });
}
function stoneBase(){
  P('M-31 26L-19 19L20 19L31 26L29 34Q2 39 -30 34Z',shade('#f7dfb7','#a58c74',18,18));
  L('M-30 27Q1 31 30 27 M-15 29V34 M6 30V35 M20 30V34','#886c55',1.3);
}
function flag(x,y,col=red){
  at(x,y,1,()=>{
    L('M0 0L0 -34','#6d4b32',3);
    P('M1 -31Q15 -35 29 -28L22 -23L29 -15Q15 -22 1 -17Z',col,ink,1.6);disc(0,-34,2.7,gold,ink,1.4);
    L('M6 -27L6 -21 M10 -27L10 -22',cream,1.7);
  });
}
function gate(){
  P('M-38 12L36 12L40 35 Q0 41 -41 35Z','#bf9774');
  P('M-29 -12H29L33 32Q5 39 -33 32Z',shade('#fdca7e','#c65c39'));
  P('M-13 35L-13 15C-11 -5 11 -5 13 15L14 35Z','#5e4034');
  L('M-7 35V15 Q-6 5 2 6','#9d5a3a',2);
  P('M-22 -18H22V-38H-22Z','#db6944');
  L('M-12 -22V-35 M0 -22V-35 M11 -22V-35',cream,4);
  roof(-36,.8);roof(-12,1.09);diamond(0,-2,.9);
  L('M-23 8V26M23 8V25','#ffe296',3);
  P('M-15 35L16 35L22 41L-21 41Z','#edd6a8');
}
function tower(t,beat=0){
  const {type,level=1,branch=0}=t;
  const hue=branch===1?'#c55034':branch===2?'#4e678b':'#347772';
  stoneBase();
  if(type===0){
    P('M-23 25L-17 -13L18 -13L24 25Q1 32 -23 25Z',shade('#da8750','#994028'));
    L('M-17 23L-15 -11M17 23L15 -11 M-10 23L10 4M10 23L-10 4','#f3ba67',3);
    P('M-27 -16H26L25 5Q1 10 -26 5Z','#704539');
    at(1,-9,.55,()=>warrior(0),0,t.facing||-1);
    P('M-28 -5Q0 1 28 -5L28 5Q0 13 -28 5Z','#cd633b');
    L('M-27 -2 Q0 4 27 -2',cream,1.7);
    roof(-32,.95,hue);diamond(0,3,.85);
    if(level>1)flag(1,-46,hue);
    if(level===3){
      L('M-25 11Q-27 19 -20 26M25 11Q27 19 20 26',gold,4);
      if(branch===1)at(-3,-44,.84,()=>flag(0,0,hue),0,-1);
      else diamond(0,19,.7);
    }
  }else if(type===1){
    flag(-6,-10,hue);
    P('M-34 16Q-14 3 -7 -18H6Q15 0 33 16L29 27Q6 33 -28 26Z',shade('#d0e2c7',hue,-17,41));
    P('M-9 26L1 3L12 27Z','#503d36');L('M-30 15Q0 26 31 15',gold,2.5);
    diamond(1,3,.79);
    for(const x of [-20,20])at(x,19,.65,()=>{P('M-9 -10L0 -15L10 -10Q10 4 0 13Q-10 5 -9 -10Z','#466b7b');diamond(0,-2,.75);});
  }else if(type===2){
    at(0,-2,1,()=>warrior(2,beat),0,t.facing||-1);
  }else{
    P('M-22 27L-15 4H16L22 27Z','#bd7251');
    P('M-29 3Q0 9 28 3L25 14Q0 20 -25 14Z',shade('#fad583','#c95137',0,20));
    L('M-23 7Q0 13 23 7',cream);
    const magic=branch===1?'#f06a37':'#418e9a';
    at(0,-12-beat*4,1,()=>{
      P('M-1 -36 Q-1 -21 -14 -15Q-31 7 -1 13Q26 10 18 -8Q16 -16 9 -17 Q12 -11 6 -9Q10 -25 -1 -36Z',shade('#fff6c2',magic,-26,34));
      P('M1 -11 Q-2 -5 -7 -1Q-10 7 1 9Q14 6 1 -11Z','#fffbd6',null);
      L('M-19 -5C-42 -1 -21 8 7 5Q41 3 21 -4','#9b5936',3);
      L('M-19 -6C-42 -2 -21 7 7 4Q41 2 21 -5',gold,1.8);
    });
    diamond(0,18,.85);
    for(const x of [-21,21])at(x,12,.8,()=>{
      P('M-4 0H5L5 15L-4 20Z',cream,ink,1.4);L('M0 4L2 7L-1 11',red,1.7);
    },-x*.012);
  }
  if(level>1)at(21,25,1,()=>{
    disc(0,0,12,hue,cream,1.7);
    for(let i=0;i<level;i++)oval((i-(level-1)/2)*5,0,1.5,5,cream);
  });
}
function horn(){
  P('M-6 2 Q-13 -6 -6 -20 Q-3 -9 6 -5 L5 2Z',shade('#fff4ba','#ec9d39',-16,19));
  L('M-7 -8L-4 -9','#b57937');
}
function beast(key,step=0){
  const rock=key==='s',boss=key==='k',hog=key==='b',fox=key==='f',bunny=key==='r';
  if(key==='w'){
    P('M-16 1L-42 -16L-27 4L-43 11Q-22 12 -12 9Z',cream);
    at(-6,-3,1,()=>P('M0 9 Q-33 -3 -23 -37L-15 -28L-12 -36L7 5Z','#94b4c0'),.28*step);
    P('M-24 1Q-10 -9 6 -3Q5 -26 26 -22Q33 -21 34 -11L41 -6L31 -4Q23 24 -6 17Z',shade('#fff9de','#d1d6dd'));
    P('M15 -20Q25 -32 33 -20Q30 -19 28 -15Z','#e76342');
    eye(26,-12,.72);
    P('M31 -9L47 -5L30 -2Z',gold);
    at(-5,5,1,()=>{
      P('M7 2 Q-9 14 -41 -14Q-44 1 -35 5L-40 6L-34 14L-39 16Q-13 36 7 2Z',shade('#fffbe2','#7da2bb',-8,33));
      L('M-34 5Q-22 14 -13 12 M-34 14L-20 18','#5b7097',1.7);
    },-.38*step);diamond(12,8,.6);return;
  }
  if(key==='h'){
    P('M-24 -13C-35 8 -10 12 -34 25Q-20 38 -3 22Q25 35 31 11Q19 16 24 -10Z',shade('#d7cce0','#937498'));
    P('M-25 4Q-31 -27 -6 -32Q19 -38 26 -4L35 1Q4 19 -35 3Z',shade('#c59eca','#664a77'));
    L('M-26 0Q5 9 28 -2',gold,2.6);diamond(0,-28,.95);
    L('M-9 -8L-2 -6M13 -7L18 -10',cream,3.5);
    disc(4,15,6,gold,ink);
    L('M-17 12Q-29 4 -39 17Q-46 26 -38 29 M10 26Q23 28 25 21','#ad97b5',3);return;
  }
  if(key==='m'){
    P('M-20 -12Q-13 2 -24 19Q-25 31 -6 31L12 32Q28 26 18 8L19 -16Z',shade('#eff4c7','#8db576'));
    L('M-13 30L-11 26M6 31V27',ink,2.5);eye(-3,9);eye(12,8);disc(5,15,2,ink);
    P('M-37 -8Q-32 -40 -2 -40Q27 -41 36 -9Q32 5 -24 0Q-38 -1 -37 -8Z',shade('#c0d87d','#49896c',-40,39));
    L('M-30 -8Q1 2 32 -9',cream,2);
    L('M5 -30V-13M-4 -22H13',cream,5);
    disc(-18,-19,4,'#fbf0a2');disc(22,-14,3,'#fbf0a2');return;
  }
  const body=rock?'#758594':fox?'#ed8040':bunny?'#6eb2a1':hog?'#a34839':'#317581';
  const sun=rock?'#aec0c9':fox?'#ffbd65':bunny?'#bfebc2':hog?'#e88151':'#9ed3c9';
  const fur=shade(sun,body);
  for(const x of [-15,12])at(x+step*(x<0?-3:3),26,1,()=>{
    P('M-6 -9Q-10 7 -5 8Q10 12 9 4L5 -7Z',body);
    L('M0 8V5 M5 8V6',ink,1.25);
  });
  if(fox||boss){
    at(-18,11,1,()=>{
      P('M1 15Q-34 12 -31 -12Q-29 -26 -36 -30Q-15 -29 -6 -14L6 1Z',fur);
      P('M-30 -9Q-28 -23 -36 -30Q-15 -29 -12 -21L-21 -19L-19 -12Z',cream,ink,1.4);
      L('M-25 -6L-22 3M-21 -5L-18 1','#ffe4a3',1.3);
    },step*.09);
  }
  P('M-29 10Q-29 -11 -10 -12Q19 -19 26 11Q27 30 4 30L-10 29Q-30 28 -29 10Z',fur);
  if(rock){
    P('M-26 21L-41 8L-38 -15L-29 -18L-20 -32L-6 -28L9 -15L-2 19Z',shade('#b0bbb9','#516477'));
    L('M-36 -12L-25 -6L-25 8L-35 9M-26 -7L-15 -19L-19 -29','#45505a',2);
    L('M-35 -14L-27 -11L-19 -22','#eee3ca',2);
  }
  if(bunny){
    for(const x of [-11,12])at(x,-11,1,()=>{
      P('M-4 0Q-23 -38 -6 -43Q4 -46 6 -8L5 4Z',sun);
      L('M-4 -28L0 -12','#dd9171',4);
    },x<0?-.98+step*.15:-.38);
    P('M-17 10L-43 3L-31 13L-47 17Q-30 24 -14 18Z',red);
  }
  if(fox||hog||boss){
    for(const x of [-16,19])at(x,-13,x<0?1:.83,()=>{
      P('M-7 10Q-16 -5 -14 -21Q2 -17 11 -4Z',body);
      P('M-7 0L-10 -14L3 -5Z','#913e31',null);
    },x<0?-.14:.97);
  }
  P('M-21 -4Q-22 -29 5 -28 Q34 -29 34 -1L40 6L33 7L35 10Q25 21 6 20Q-15 20 -24 8 L-18 5L-25 0Z',fur);
  P('M-17 3 Q-2 2 9 7Q17 -6 32 3L37 8Q26 20 6 19Q-14 18 -20 8L-13 8Z',rock?'#d0d3c6':cream,null);
  if(rock){
    P('M-25 -6L-22 -20L-9 -31L20 -31L31 -18L36 -9L18 -13L6 -6L-10 -14Z',shade('#c7ccbe','#607484',-32,27));
    L('M-20 -18L-7 -23L8 -20L20 -29M8 -20L6 -8M20 -13L26 -20','#505965',1.8);
    L('M-17 -22L-9 -28L4 -27','#fff2d0',2.7);
    at(13,-24,.8,horn,.6);
  }
  if(hog){
    for(const x of [-16,-8,0])at(x,-21,1,()=>P('M0 4L-8 -19L12 0Z','#6c3631'));
    for(const x of [2,32])at(x,15,.92,horn,x===2?-.2:.65);
    oval(19,12,12,8,'#ffac79',ink);disc(15,11,2,ink);disc(23,11,2,ink);
  }
  if(boss){
    P('M-25 1 Q-44 -7 -36 -26L-23 -20L-23 -38L-10 -31L4 -42L26 -30L37 -13L26 -16L23 -10L8 -19L-5 -11L-7 -1L-16 -5L-11 12L-24 11L-19 18Q-42 16 -34 3Z',shade('#fff6d7','#bcd8d4'));
    for(const x of [-14,18])at(x,-26,1,()=>{
      P('M0 3 Q-17 -4 -18 -23L-10 -16L-9 -29L-4 -15L3 -20L-2 -8L6 -4Z',gold);
    },x>0?.86:-.22);
    diamond(13,-20,1.28,'#e8693e');
    L('M22 9C26 21 50 7 42 24Q38 28 37 24M12 10C6 28 -23 16 -17 32','#895926',3.5);
    L('M22 9C26 21 50 7 42 24Q38 28 37 24M12 10C6 28 -23 16 -17 32',gold,1.8);
  }
  if(rock){
    P('M-21 0L-8 -5L-3 9L-9 15L-20 10Z','#66747e',ink,1.7);
    L('M-15 1L-9 -1L-7 6','#bacfd1',2.2);
    L('M-32 -2L-27 1M-24 -13L-17 -9','#ffd784',2.3);
  }
  if(fox){at(8,-22,.88,horn,.33);L('M-9 -15L-4 -11M24 -15L22 -12',red,2.6);}
  eye(5,0);eye(26,-1,.9);
  L('M-1 -7L8 -4M23 -5L29 -9',deep,2.8);
  if(!hog){
    P('M12 6Q16 4 21 5Q20 10 16 10Z',deep,null);
    L('M10 12Q14 14 16 10Q19 14 23 10',ink,1.3);
    P('M9 12L11 17L13 13Z',cream,ink,1);
  }
  if(fox||bunny){oval(-4,5,4,2,'#ef9168');oval(30,3,2.5,1.7,'#ef9168');}
}
function arrow(boost=false){
  L('M-28 0L21 0',ink,3.8);L('M-28 -1L21 -1',boost?gold:cream,1.45);
  P('M15 -5L31 0L15 5L18 0Z',boost?gold:'#a1bac2',ink,1.65);
  P('M-21 -1L-30 -7L-20 -7L-14 -1M-21 1L-30 7L-20 7L-14 1',red,ink,1.1);
}
function portrait(canvas,id){
  const ctx=canvas.getContext('2d');use(ctx);ctx.clearRect(0,0,canvas.width,canvas.height);
  at(canvas.width*.5,canvas.height*.55,canvas.width/(id==='k'?124:id==='f'?112:104),()=>{
    if(typeof id==='string')beast(id);
    else if(id===4||id===1)warrior(id);
    else if(id===5){
      disc(0,-3,34,'#b95735',ink);
      disc(0,-3,29,null,'#f9bb66',2);
      P('M1 -32L-23 2H-3L-13 31L24 -11H5L15 -32Z',gold,ink);
    }else tower({type:id});
  },0,typeof id==='number'&&[1,4].includes(id)?-1:1);
}
root.SpiritInk={use,at,P,L,disc,oval,shadow,tower,gate,flag,beast,warrior,arrow,portrait,shade,diamond};
})(globalThis);
