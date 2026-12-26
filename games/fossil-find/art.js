/* Draw the rock, the tools and the plates in the same 640 × 460 coordinate system. */
const FossilArt = (() => {
  'use strict';
  const TAU = 2 * Math.PI, { cos, sin, abs } = Math;
  const rocks = [
    ['#814b3c','#b66a4d','#e59c70','#f8c38e','#ffdfab','#ad6040'],
    ['#3c5054','#596c72','#83989a','#aec0bb','#d5dcd1','#4c676d'],
    ['#816a48','#b69661','#dfbd85','#f4d9a7','#fff1ce','#a58050']
  ];
  const woods = [
    ['#815337','#c07e45','#e5aa63','#f8d69b'],
    ['#324f49','#507368','#739982','#acc2a6'],
    ['#523934','#805141','#a56850','#e6a974']
  ];
  const outline = '#684835', bone = '#ffe7b5', pale = '#fff7d8', tea = '#cca26c';
  const lines = [
    'M-259 -42 Q-260 -69 -236 -84 L-183 -133 Q-162 -148 -135 -146 L-73 -154 L-42 -147 L42 -155 L118 -146 L156 -148 Q181 -139 200 -114 L247 -80 Q262 -62 258 -38 L264 20 L253 84 Q250 101 231 107 L171 144 L125 148 L98 142 L12 157 L-51 149 L-92 155 L-190 132 Q-216 121 -225 98 L-255 69 L-264 27Z',
    'M-265 -52 L-242 -92 L-218 -104 L-196 -125 L-169 -127 L-139 -148 L-65 -155 L-37 -146 L87 -156 L140 -153 L196 -130 L218 -103 L247 -92 L267 -59 L252 -12 L263 19 L257 61 L238 75 L235 102 L195 130 L101 142 L76 152 L6 147 L-97 157 L-162 150 L-201 121 L-227 114 L-263 58 L-254 11Z',
    'M-262 -11 Q-264 -37 -239 -81 L-217 -107 Q-177 -134 -111 -145 L-59 -151 L-3 -146 Q39 -163 103 -150 L174 -128 Q225 -113 235 -83 L256 -53 Q268 -19 258 8 Q271 46 242 85 L212 118 Q164 149 117 143 Q82 160 39 153 L-44 160 Q-93 163 -124 144 Q-175 148 -215 112 L-250 72 Q-271 42 -262 -11Z'
  ].map(d => new Path2D(d));
  const random = seed => () => {
    seed = Math.imul(seed,1664525) + 1013904223 | 0;
    return (seed >>> 0) / 4294967296;
  };
  function at(c,x,y,a,draw,sx=1,sy=sx) {
    c.save(); c.translate(x,y); c.rotate(a); c.scale(sx,sy); draw(); c.restore();
  }
  function path(c,p,fill,stroke,width=1) {
    if (typeof p === 'string') p = new Path2D(p);
    if (fill) { c.fillStyle=fill; c.fill(p); }
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(p); }
    return p;
  }
  function dot(c,x,y,w,h,fill,stroke,l=1,angle=0) {
    const p=new Path2D(); p.ellipse(x,y,w,h,angle,0,TAU); path(c,p,fill,stroke,l);
  }
  function line(c,p,s,w) { path(c,p,null,s,w); }
  function rect(c,x,y,w,h,r,fill,edge,l) {
    const p = new Path2D(); p.roundRect(x,y,w,h,r); return path(c,p,fill,edge,l);
  }
  function grad(c,x,y,X,Y,...cols) {
    const g=c.createLinearGradient(x,y,X,Y);
    cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col)); return g;
  }
  function surface(scale=2,w=640,h=460) {
    const el=document.createElement('canvas'); el.width=Math.round(w*scale); el.height=Math.round(h*scale);
    const c=el.getContext('2d'); c.scale(scale,scale); c.translate(w/2,h/2); c.lineJoin=c.lineCap='round'; return c;
  }
  function grain(c,r,n,w=540,h=340) {
    for (let i=0;i<n;i++) {
      const x=(r()-.5)*w,y=(r()-.5)*h,s=.3+r()**5*1.8;
      c.fillStyle=i%2?'#673e2728':'#fffbe445';
      c.fillRect(x,y,s*1.4,s);
    }
  }
  function shard(c,i,x,y,s,a) {
    const v=rocks[i];
    at(c,x,y,a,()=>{
      path(c,'M-5 0L-2 -4L3 -3L6 1L2 4L-4 3Z',v[2],v[0],.85);
      path(c,'M-5 0L1 1L3 -3L6 1L2 4L-4 3Z',v[1]);
      line(c,'M-4 0L-1 -3L2 -2',v[4],.8);
    },s);
  }
  function stone(c,i,kind,mini=false) {
    const v=rocks[i], p=lines[i], r=random(161+i*58), fresh=kind==='shell', soil=kind==='soil';
    if (!soil) {
      if (!mini) {
        for(let j=0;j<20;j++)dot(c,-5,123+j,239-j*3,43-j*.5,'#65462607');
        for(let j=0;j<28;j++){
          const a=r()*TAU,x=cos(a)*(276+r()*20),y=sin(a)*(184+r()*21)+7,s=.15+r()**3*1.45;
          if (y<-120) continue;
          dot(c,x-1,y+3*s,6*s,3*s,'#754f303a'); shard(c,i,x,y,s,r()*2-1);
        }
      }
      at(c,-2,18,0,()=>path(c,p,v[0],v[0],2));
      for(let j=3;j>0;j--)at(c,-j*.5,j*5,0,()=>path(c,p,v[1],j===1?v[2]:v[0],1.2));
    }
    c.save();
    if (soil) c.scale(.939,.881);
    path(c,p,soil?grad(c,-10,-146,6,155,'#ffe0a6','#eac182','#e2ac67'):
      grad(c,25,-154,-6,166,v[fresh?3:2],v[fresh?2:1],v[1]),soil?null:v[0],mini?6:2);
    c.clip(p);
    if (!soil) {
      at(c,-1,4,0,()=>line(c,p,v[4]+'a9',5));
      for(let j=0;j<12;j++) {
        const y=-200+j*36+r()*22, d='M-290 '+y+'q67 -42 112 -19t114 -5t124 -6t101 3t155 -20';
        at(c,r()*20,0,i===1?-.078:.09,()=>{
          line(c,d,v[j%2?0:4]+'25',1+r()*5); c.translate(0,4);
          line(c,d,v[4]+'45',.85);
        });
      }
      const facets=['M-267 -42L-176 -103L-127 -147L-277 -160Z','M-267 14L-206 88L-155 136L-92 145L-232 147Z','M-210 -115L-65 -120L-36 -161L-159 -161Z','M37 -166L133 -121L239 -91L220 -148Z','M262 -70L234 24L254 98L285 86Z','M194 132L237 71L160 112L50 154Z','M-94 154L26 158L-35 131Z'];
      facets.forEach((d,j)=>path(c,d,j===2||j===3?v[4]+'52':v[0]+'32',v[0]+'32',1.2));
      if (fresh) {
        at(c,0,-3,0,()=>path(c,p,v[3]+'5c',v[4]+'80',2),.78,.69);
        line(c,'M-215 -72l32 8 23 -7 49 15 10 -7M194 -107l-27 15 -8 20 -21 12M-73 146l19 -20 5 -21 23 -12M252 62l-37 -17 -20 5 -23 -13',v[0]+'72',1.5);
      } else {
        at(c,0,-2,0,()=>path(c,p,v[5],v[4]+'aa',3),.91,.84);
      }
    }
    if (!mini) {
      for(let j=0;j<170;j++){
        const x=(r()-.5)*540,y=(r()-.5)*340,s=1+r()**3*5;
        dot(c,x,y,s,s*.46,v[j%2?4:0]+(soil?'36':'31'),null,0,r()*.7-.25);
        if(j%4===0)line(c,'M'+x+' '+(y+1)+'l'+s+' -.3',soil?'#ffedc2':v[4]+'b0',1.1);
      }
      for(let j=0;j<50;j++){
        const x=(r()-.5)*490,y=(r()-.5)*290;
        at(c,x,y,r()-.9,()=>{
          for(let k=0;k<4;k++)line(c,'M'+(k*4)+' 0l'+(4+r()*5)+' -4',v[0]+'44',.8);
        });
      }
      if (soil) {
        for(let j=0;j<64;j++){
          const x=(r()-.5)*480,y=(r()-.5)*290,s=r()**2*1.2+.24;
          dot(c,x,y+s,6*s,3*s,'#8a613344');shard(c,2,x,y,s,r()*2);
        }
      }
      grain(c,r,soil?16000:7300);
    }
    c.restore();
  }
  function hammer(c) {
    const steel='#4d5558';
    path(c,'M5 -51Q-1 -56 0 -65L16 -75L26 -58L61 5Q76 26 93 48L121 88Q125 98 112 104Q104 110 96 104L57 41Z',grad(c,35,25,65,5,'#92613e','#df9558','#ffe2a6','#be7440'),outline,2.4);
    line(c,'M20 -39Q58 30 95 70M30 -28L56 16',outline+'75',1.4);
    path(c,'M49 31Q68 23 72 16L124 86Q126 99 102 107Q95 104 91 96Z','#537e71',outline,2.3);
    for(let i=0;i<8;i++)at(c,50+i*5.8,31+i*8.5,0,()=>{
      line(c,'M0 0Q21 -5 22 -14','#36554b',2);line(c,'M2 1Q17 -1 22 -11','#a9c6ab',1.8);
    });
    path(c,'M-25 -26L8 -55L5 -62L29 -83L36 -79Q60 -98 106 -95L109 -87Q72 -80 53 -57L56 -51L29 -30L22 -34L-6 -4Z',grad(c,23,-81,42,-39,'#707f81','#c1cdca','#899996','#596b6e'),steel,2.2);
    path(c,'M-30 -24L-21 -37L6 -9L-9 4L-23 -5Z','#68777a',steel,2);
    line(c,'M-26 -24L-10 -3M-19 -35L4 -11M-10 -35L7 -49M12 -60L30 -77L37 -73Q58 -90 94 -91','#edf1db',2.5);
    line(c,'M7 -61L29 -31M37 -77L53 -54M-1 -20L15 -35',steel,1.6);
    dot(c,31,-56,8,6,'#778581',steel,1.5,-.6);line(c,'M27 -53L34 -59',steel,1.4);
    line(c,'M63 5L103 67','#fee3b478',2);
  }
  function brush(c,i=1) {
    const w=[23,40,56][i],v=[['#d97957','#934531','#ffb687'],['#518472','#295649','#a6c8a7'],['#68849a','#395372','#bbd6db']][i];
    const r=random(148+i);
    path(c,'M-19 -81Q-10 -112 -14 -158Q-20 -223 0 -222Q22 -225 14 -158Q10 -114 19 -81Z',grad(c,-14,-149,15,-149,v[1],v[0],v[2],v[0]),outline,2.6);
    line(c,'M6 -213Q11 -205 7 -162L6 -125','#fff8ce90',2.8);
    dot(c,0,-202,5,6,'#ecdcae',outline,1.7);
    path(c,`M${-w} -64Q${-w} -35 ${-w-9} -6 Q-6 8 ${w+9} -4 L${w} -64Z`,grad(c,0,-58,0,0,'#865031','#cd8a44','#f6c56f','#ffeabb'),outline,2);
    for(let j=-w;j<=w;j+=2.4){
      const k=j*(1.04+.17*r());
      line(c,`M${j} -58Q${j} -28 ${k} ${-17+r()*18-abs(j/w)*5}`,r()>.4?'#75442395':'#fff2b7ba',.6+r()*1.2);
    }
    path(c,`M-18 -99Q-20 -84 ${-w} -80L${-w-1} -53Q0 -46 ${w+1} -53L${w} -80Q20 -85 18 -99Z`,grad(c,-w,-75,w,-75,'#966039','#f6c679','#fff0b0','#d69149','#a56d39'),outline,2.2);
    line(c,`M${-w} -59Q0 -53 ${w} -59M-18 -92Q0 -87 18 -92`,'#825232',1.5);
    line(c,`M${-w+3} -57Q0 -52 ${w-4} -57`,'#ffe7a1',1.5);
    dot(c,0,-72,3.3,3.3,'#ffdc90','#936340',1.25);
  }
  function ivory(c,d,w=2,fill=bone) {
    return path(c,d,fill,outline,w);
  }
  function rib(c,d,w,h=bone) {
    line(c,d,outline,w+2.5);line(c,d,h,w);
    at(c,0,-w*.18,0,()=>line(c,d,pale,w*.25));
  }
  function fish(c) {
    const shell=grad(c,0,-60,0,60,pale,bone,tea);
    for (const s of [1,-1])at(c,0,0,0,()=>{
      ivory(c,'M-119 2Q-151 9 -197 63Q-145 63 -97 14Z',2,shell);
      for(let i=0;i<6;i++)line(c,`M-112 8L${-188+i*7} ${57-i*4}`,outline+'aa',1.5);
      at(c,s*33,0,0,()=>{
        ivory(c,'M-49 37Q-43 62 -68 85L-53 81L-58 89Q-6 74 17 51Z',1.8,shell);
        for(let k=0;k<8;k++)line(c,`M${-44+k*7} 48l${-9-k*2} ${30-k*3}`,outline+'ad',1.4);
      });
    },1,s);
    for(let i=0;i<12;i++){
      const x=-103+i*14,y=Math.sin(i*.32)*7-4,h=12+47*Math.sin(i*.21);
      rib(c,`M${x-9} ${y-h}q27 ${h} 0 ${2*h}`,6);
      if (i%2===0)dot(c,x-9,y+h,3,3,pale,outline,1);
    }
    rib(c,'M-130 0Q-97 -7 -45 0T95 1',13);
    for(let i=0;i<13;i++){
      const x=-113+i*15;
      line(c,`M${x} ${Math.sin(x*.031)*-3-6}q-3 5 0 12`,outline,1.6);
    }
    ivory(c,'M62 -54Q118 -67 191 -9L182 -1L193 8Q149 53 86 49L64 36L74 2Z',2.6,shell);
    ivory(c,'M64 -55Q123 -5 84 50L56 50Q77 7 48 -46Z',2,bone);
    line(c,'M115 4Q151 8 182 -1M121 16Q144 24 178 9M94 -26Q106 -8 93 25M66 -38Q92 8 68 37',outline,2.3);
    dot(c,130,-18,13,12,tea,outline,2);dot(c,130,-18,8,8,outline);
    for(let i=0;i<5;i++)dot(c,104+i*6,29-i*.5,1.6,1.6,outline);
  }
  function ammonite(c) {
    const point=(t,k,a=0)=>{const r=8*Math.exp(.172*t);return [r*k*cos(t+a),r*k*sin(t+a)];};
    const n=66,tmax=15.73;
    at(c,13,-15,0,()=>{
      dot(c,0,0,15,14,tea,outline,3);
      for(let i=0;i<n;i++){
        const t=tmax*i/n,u=tmax*(i+1.03)/n;
        const d=`M${point(t,.34)}Q${point(t,.67,-.1)} ${point(t,1)}Q${point((t+u)/2,1.055)} ${point(u,1)}Q${point(u,.66,-.1)} ${point(u,.34)}Z`;
        const g=grad(c,...point(t,.36),...point(t,1),tea,bone,pale,'#e7b673');
        ivory(c,d,i<30?1:1.9,g);
        line(c,`M${point(t,.46,.05)}Q${point(t,.67,-.03)} ${point(t,.95,.045)}`,pale,1.2+i*.032);
        if (i>32) {
          const p=point(t,.87,.15);dot(c,p[0],p[1],i*.036,i*.036,tea,outline+'a0',.8);
          line(c,`M${point(t,.55,.17)}Q${point(t,.78,.045)} ${point(t,.98,.2)}`,outline+'78',1.1);
        }
      }
      let trace='M7 0';
      for(let j=0;j<360;j++)trace+='L'+point(tmax*j/359,.994);
      line(c,trace,outline,2.1);
    });
  }
  function fern(c) {
    at(c,-2,2,-.36,()=>{
      for(let j=0;j<11;j++){
        const x=-132+j*26, y=6*Math.sin(j*.4), k=.5+Math.sin(.4+j*.266)*.55;
        for(const s of [1,-1])at(c,x+(s>0?0:11),y,0,()=>{
          ivory(c,'M0 0Q-3 -9 3 -27L6 -25Q8 -43 22 -55L23 -51Q34 -68 55 -69Q46 -57 40 -43L36 -45Q37 -32 26 -23L23 -26Q23 -13 0 0Z',1.9,grad(c,2,-30,40,-6,pale,'#f3d08a',tea));
          line(c,'M0 0Q16 -39 48 -64M7 -18L13 -39M14 -32L25 -49M8 -20L20 -28M21 -41L37 -49',outline+'c0',1.25);
        },k,s*k);
      }
      rib(c,'M-189 1Q-145 -4 -66 4T170 -8',6.3);
      ivory(c,'M127 -5Q154 -22 193 -17Q155 9 127 -5Z',1.5);
      line(c,'M127 -4L180 -14',outline,1.4);
    });
  }
  function trilobite(c) {
    at(c,-3,0,-.25,()=>{
      ivory(c,'M-140 -5Q-133 -104 -5 -82Q93 -82 158 -4Q112 79 -6 83Q-123 88 -140 -5Z',2.6,tea);
      for(let j=13;j>=0;j--){
        const x=-69+j*15,k=1-j**2*.0045;
        at(c,x,0,0,()=>{
          ivory(c,'M-24 -77Q45 -79 11 1Q45 78 -24 77Q12 55 -16 1Z',1.6,grad(c,0,-70,0,70,tea,pale,tea,pale,tea));
          ivory(c,'M-24 -24Q11 -32 12 0Q12 31 -24 24Q-5 -1 -24 -24Z',1.7,grad(c,0,-30,0,21,tea,pale,tea));
          line(c,'M-3 -73Q18 -68 8 -35M-3 71Q16 64 8 32M-3 -22Q9 -13 8 10',outline+'85',1.3);
        },1,k);
      }
      ivory(c,'M-4 -97Q-87 -91 -104 -75Q-181 -19 -116 61Q-95 91 -4 97Q-71 78 -78 66Q-101 30 -72 0Q-98 -36 -78 -66Q-56 -85 -4 -97Z',2.4,grad(c,-135,0,-67,0,tea,pale,tea));
      ivory(c,'M-76 -24Q-140 -44 -136 0Q-136 41 -76 24L-68 10L-73 -10Z',2,grad(c,0,-30,0,25,tea,pale,tea));
      for(const s of [-1,1])at(c,0,0,0,()=>{
        dot(c,-110,44,15,9,'#ab7147',outline,2,.56);dot(c,-111,43,8,4,outline,null,1,.56);
        line(c,'M-128 39Q-114 69 -76 79M-93 10L-77 11M-97 17L-78 18',outline+'a1',1.4);
      },1,s);
    },1.15);
  }
  function dragonfly(c) {
    at(c,26,0,-.17,()=>{
      for(const s of [-1,1])at(c,0,0,0,()=>{
        for(const f of [-1,1])at(c,0,0,0,()=>{
          const wing=ivory(c,'M0 3Q10 -45 70 -81Q108 -104 117 -83Q128 -53 44 -24Z',2.4,grad(c,0,-65,26,-46,bone,pale,tea));
          c.clip(wing);
          line(c,'M0 -2Q52 -66 115 -80M12 3Q43 -40 77 -48M29 -47L61 -48L57 -68M74 -30L79 -81M97 -59L99 -91',outline+'b0',1.5);
          for(let q=0;q<14;q++)line(c,`M${10+q*9} -95l-17 82`,outline+'5e',.9);
        },f===1?.92:-1.2,f===1?1.06:.89);
        for(let j=0;j<3;j++)rib(c,`M${-16+j*15} 12l-13 17 11 13`,2.6);
      },1,s);
      for(let j=0;j<11;j++)at(c,-26-j*15,0,0,()=>{
        ivory(c,'M-3 -9L-22 -7L-22 8L-3 10Q6 0 -3 -9Z',1.7,grad(c,0,-6,0,8,pale,bone,tea));
      },1,1-j*.038);
      dot(c,-3,0,28,18,bone,outline,2);dot(c,31,0,17,16,bone,outline,2);
      for(const s of [1,-1])dot(c,39,10*s,9,8,tea,outline,2);
      line(c,'M-24 -9Q-7 -4 -8 15M-7 -17Q5 1 7 15',outline,1.7);
    });
  }
  function star(c) {
    at(c,0,3,-.42,()=>{
      for(let j=0;j<5;j++)at(c,0,0,j*TAU/5,()=>{
        ivory(c,'M0 -6L-36 -50Q-13 -84 -4 -113Q1 -136 10 -115Q17 -83 36 -50L0 -6Z',2,grad(c,-22,-70,20,-70,tea,'#ffd99d',pale,tea));
        line(c,'M0 -21Q-1 -81 5 -115',outline,1.8);
        for(let l=0;l<8;l++)for(const s of [-1,1])dot(c,s*(17-l*1.7)+l*.45,-43-l*9,5-l*.38,3.4,tea,outline,1.05);
      },1.09,.97);
      for(let j=0;j<5;j++)at(c,0,0,j*TAU/5,()=>{
        path(c,'M0 -21L-36 -50L36 -50Z',bone);
        dot(c,0,-32,7,8,pale,outline,1.6);
      });
      dot(c,0,0,22,21,tea,outline,1.9);dot(c,0,-1,14,14,bone,outline,1.6);
    });
  }
  function scallop(c) {
    at(c,-13,93,.12,()=>{
      ivory(c,'M-84 -43L-71 11L-17 4L0 13L22 4L74 7L83 -45Z',2,tea);
      for(let j=-8;j<=8;j++)at(c,0,0,j*.134,()=>{
        const h=201-j*j*1.2;
        ivory(c,`M0 0L-15 -${h}Q0 -${h+18} 15 -${h}L0 0Z`,1.7,grad(c,-12,-h,14,-h,tea,bone,pale,tea));
        for(let k=0;k<8;k++){
          const y=-(h-16-k*7),x=abs(y)*.069;
          line(c,`M-${x} ${y}q${x} -4 ${x*2} 0`,outline+'72',1);
        }
      });
      ivory(c,'M-27 -34Q-15 6 0 10Q14 7 27 -34Q0 -18 -27 -34Z',1.9);
      line(c,'M-18 -21Q0 -10 18 -21M-15 -12Q0 -6 15 -12',outline,1.3);
    });
  }
  function shrimp(c) {
    at(c,-29,-3,0,()=>{
      line(c,'M100 -19Q242 25 124 83M103 -32Q182 -62 230 -18',bone,3);
      for(let i=0;i<8;i++)rib(c,`M${51-i*13} -32l-5 42 22 24`,3.4);
      for(let i=0;i<9;i++)at(c,-24,22,-i*.34,()=>{
        ivory(c,'M-18 -55Q-48 -81 -24 -111L21 -112Q-3 -76 14 -50Z',1.9,grad(c,0,-110,0,-50,pale,bone,tea));
        line(c,'M-16 -105Q-34 -84 -8 -62',outline+'94',1.3);
      },1,1-i*.055);
      at(c,-49,74,.18,()=>{
        for(let j=-1;j<=1;j++)at(c,0,0,j*.41,()=>{
          ivory(c,'M0 0Q29 -25 64 -10L60 10Q26 19 0 0Z',1.6);line(c,'M8 1L55 -4',tea,1.3);
        });
      });
      ivory(c,'M-23 -89Q61 -84 137 -34Q76 -25 55 3Q20 -27 -25 -29Q-51 -46 -23 -89Z',2.1,grad(c,40,-75,37,-18,pale,bone,tea));
      dot(c,75,-45,10,10,tea,outline,2);dot(c,76,-46,5,5,outline);
      line(c,'M-20 -75Q27 -76 58 -48M5 -37Q-14 -57 -1 -66M34 -28Q14 -50 20 -61',outline+'b1',2);
    });
  }
  function ginkgo(c) {
    for(let j=0;j<2;j++)at(c,-23,95,j?.78:-.6,()=>{
      rib(c,'M0 0Q-8 -34 0 -72',5);
      const d=ivory(c,'M0 -63Q-24 -114 -116 -126Q-129 -146 -107 -157Q-115 -166 -91 -176Q-79 -188 -52 -185Q-43 -202 -16 -198L0 -161L7 -196Q43 -207 55 -185Q83 -189 89 -173Q122 -165 117 -150L108 -144Q116 -130 107 -125Q46 -124 0 -63Z',2.4,grad(c,0,-195,0,-73,pale,'#f9d287',tea));
      c.clip(d);
      for(let k=-10;k<=10;k++){
        const x=k*13;
        line(c,`M0 -66Q${x*.46} -133 ${x} -195M${x*.46} -132l${x*.54-6} -60`,outline+'82',1.2);
      }
    },j?.93:1);
  }
  const plates=[fish,ammonite,fern,trilobite,dragonfly,star,scallop,shrimp,ginkgo];
  function plate(c,species) {
    const drawing=surface(); plates[species](drawing);
    drawing.globalCompositeOperation='source-atop';grain(drawing,random(51),4300,390,220);
    c.save();c.shadowColor='#482d24ae';c.shadowOffsetY=4;c.shadowBlur=4;
    c.drawImage(drawing.canvas,-320,-230,640,460);c.restore();
  }
  function frame(c,i,rock,species,mini=false) {
    const b=woods[i],v=rocks[rock],r=random(i*13+41);
    c.save();c.shadowColor='#60452545';c.shadowBlur=18;c.shadowOffsetY=8;
    rect(c,-284,-182,568,368,9,b[0],outline,2); c.restore();
    rect(c,-284,-187,568,368,9,grad(c,-280,-187,-200,185,b[2],b[1],b[2]),outline,2);
    rect(c,-280,-183,560,360,8,null,b[3],2);
    for(let j=0;j<70;j++){
      const x=-279+r()*492,y=-174+r()*305,k=r()>.5?-1:1;
      line(c,`M${x} ${k*(165+r()*13)-3}q42 -2 ${4+r()*66} 0M${k*(263+r()*13)} ${y}q1 23 -1 ${1+r()*44}`,b[0]+'55',1);
    }
    for(const s of [1,-1])for(const t of [1,-1])at(c,0,-3,0,()=>{
      line(c,'M281 182L255 155',b[0],1.8);
      dot(c,270,171,4,4,'#ebbd72',outline,1);
      line(c,'M268 169L271 172',outline,1);
    },s,t);
    rect(c,-259,-163,518,320,5,'#fff3d3',b[0],3.4);
    rect(c,-243,-149,486,292,3,null,'#aa8c5f',1.3);
    if(mini)return;
    rect(c,-235,-141,470,276,3,grad(c,-20,-133,15,117,v[0],v[5],v[1]),outline,1.7);
    grain(c,r,4500,466,268);
    at(c,0,-3,0,()=>plate(c,species),.97);
  }
  function icon(type,i) {
    const c=surface(2,90,60);
    if(type===0)at(c,0,0,-.09,()=>stone(c,i,'shell',true),.13);
    if(type===1)at(c,-23,17,.96,()=>brush(c,i),.275);
    if(type===2)at(c,0,0,-.04,()=>frame(c,i,0,0,true),.12);
    return c.canvas;
  }
  function spark(c,x,y,s){
    at(c,x,y,0,()=>path(c,'M0 -13Q2 -2 9 0Q2 2 0 13Q-2 2 -9 0Q-2 -2 0 -13Z','#fff6b8','#cb8132',1.4),s);
  }
  return { at,path,line,dot,rect,grad,surface,grain,stone,hammer,brush,plate,frame,icon,random,shard,spark,rocks,lines,total:plates.length };
})();
