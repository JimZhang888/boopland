/* Tiny cut-paper and painted wood drawing kit. All coordinates are in toy space. */
const Paint = (() => {
  'use strict';
  let g,seed=0;
  const ink='#584338',dark='#453531',cream='#fff4d7',blush='#ef9277',leaf='#87ab79';
  const dyes=[
    ['#e66b60','#ab493e','#f9b5a0'],['#559ac8','#386c98','#addbf0'],
    ['#69ac82','#39795b','#bae0ad'],['#eda837','#ac6f2c','#ffdb80'],
    ['#a384ca','#755795','#d7bdee'],['#e48bb3','#a24e7b','#ffc9da'],
    ['#44b8b4','#267977','#a4e6d4']
  ];
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const socket=s=>[180+105*Math.sin(s*Math.PI/4),186-89*Math.cos(s*Math.PI/4)];
  function use(ctx){g=ctx;g.lineCap='round';g.lineJoin='round'}
  function draw(p,c,b,w=1.6){
    if(c){g.fillStyle=c;g.fill(p)}
    if(b){g.strokeStyle=b;g.lineWidth=w;g.stroke(p)}
    return p;
  }
  const path=(d,...args)=>draw(new Path2D(d),...args);
  function oval(x,y,rx,ry,c,b,w,a=0){
    const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,Math.PI*2);return draw(p,c,b,w)
  }
  function box(x,y,w,h,r,c,b,l){
    const p=new Path2D();p.roundRect(x,y,w,h,r);return draw(p,c,b,l)
  }
  function at(x,y,a,f,scale=1,sy=scale){
    g.save();g.translate(x,y);g.rotate(a);g.scale(scale,sy);f();g.restore()
  }
  function mirror(f){f();at(360,0,0,f,-1,1)}
  function specks(x,y,w,h,N){
    for(let i=0;i<N;i++){
      g.fillStyle=random()<.6?'#67381711':'#fffff636';
      g.fillRect(x+random()*w,y+random()*h,.4+random()*1.2,.4+random()*.8)
    }
  }
  function grain(){
    for(let y=-30;y<420;y+=2+random()*9){
      let x=random()*360, k=3+random()*8;
      const d='M-60 '+y+' Q'+x+' '+(y-k)+' '+(x+34)+' '+(y+2)+' T420 '+y;
      path(d,null,random()<.5?'#8a482214':'#ffffed36',.5+random()*1.5);
      if(random()<.27)oval(x,y,12+random()*34,2+random()*3,null,'#a65c321d',.9,-.03)
    }
    specks(0,0,360,360,4300);
  }
  // The contour is cut twice, with a short darker edge for the thickness.
  function wood(d,c,paint,angle=0){
    const p=new Path2D(d);
    g.save();g.shadowColor='#75412842';g.shadowBlur=9;g.shadowOffsetY=9;
    at(0,6,0,()=>draw(p,'#c28d60',ink,2));g.restore();
    at(0,4,0,()=>draw(p,'#65453222','#80563676',.9));
    draw(p,c);
    g.save();g.clip(p);paint();
    at(180,180,angle,()=>{g.translate(-180,-180);grain()});
    at(0,4,0,()=>draw(p,null,'#fffbe4a6',5));
    draw(p,null,'#743f221c',8);
    g.restore();draw(p,null,ink,2.15);
    at(.6,-.45,0,()=>draw(p,null,'#6d544570',.95))
  }
  function sprig(x,y,a,k=1,c=leaf){
    at(x,y,a,()=>{
      path('M0 0 Q5 -29 46 -22 Q34 7 0 0Z',c,ink,1.5);
      path('M0 0 Q12 -8 35 -17 M16 -9 L20 -17 M22 -11 L31 -9',null,'#526343',1.3)
    },k)
  }
  function flora(x,y,k,c=cream){
    at(x,y,0,()=>{
      for(let i=0;i<5;i++)at(0,0,i*1.2566,()=>oval(0,-8,5.5,7.5,c,'#986b47',.85));
      oval(0,0,5,5,'#ffc155',ink,1)
    },k)
  }
  function star(x,y,r,c,b,w=1.3,n=5,inner=.52){
    let p=new Path2D();
    for(let i=0;i<2*n;i++){
      const a=i*Math.PI/n,k=i%2?inner*r:r;p.lineTo(x+Math.sin(a)*k,y-Math.cos(a)*k)
    }
    p.closePath();draw(p,c,b,w)
  }
  function face(n) {
    const snout=[0,1,2,3,6,7,8,9,10,12,13,14,15,29,42].includes(n);
    const pink=[0,1,3,6,8,12,13,29].includes(n);
    mirror(()=>{
      if(n===7||n===14)oval(147,177,24,27,'#6c5951',null,0,.55);
      if(n===11)oval(147,176,31,32,cream,'#987051');
      if(n===6||n===13)oval(144,199,29,23,cream);
      if(snout)oval(170,191,17,14,cream);
      oval(133,194,11,6,blush,null,0,-.13);
      path('M128 195l3 -4 M134 195l3 -4',null,'#e6755b',1.1);
      if(n%9===5)path('M138 178 Q146 166 154 177',null,dark,4);
      else{
        oval(147,175,6,8,dark);
        oval(145.3,172.3,2.1,2.1,'#fffbe8');
        if(n===7||n===14)oval(147,175,7,9,null,cream,1.5)
      }
      if([0,6,12,14,29].includes(n))path('M121 183l-16 -4 M122 190l-17 2',null,ink,1.7)
    });
    if(n===5){oval(180,193,19,12,'#ec9682',ink);mirror(()=>oval(173,193,2.6,4,ink))}
    else if(n===11)path('M170 187 Q179 179 190 187 L180 199Z','#f5b340',ink);
    else if(snout){
      path('M180 193 Q173 202 166 194 M180 193 Q187 202 194 194 M180 186L180 193',null,ink,2);
      if(n===9||n===2||n===3)oval(180,184,9,n===9?11:6,dark);
      else path('M173 184 Q180 181 187 184 Q181 195 173 184Z',pink?'#a35545':dark,ink,1.25)
    } else if(n===28)oval(180,190,6,7,blush,ink,2);
    else path('M171 187 Q180 199 189 187',null,ink,2.8)
  }
  const dome='M40 187 C39 102 99 65 179 65 C258 63 320 106 320 188 C320 275 261 307 179 307 C97 308 39 272 40 187Z';
  const round='M40 189 Q37 68 180 61 Q321 65 320 189 C318 269 270 315 180 314 Q40 314 40 189Z';
  const animal='M39 199 Q40 176 53 144 L49 52 Q50 32 69 42 L130 80 Q174 68 230 79 L289 42 Q307 32 310 51 L307 144 Q337 222 294 267 C237 320 114 319 65 265 Q37 241 39 199Z';
  const coat=['#f5c37f','#fff0dc','#c58b5e','#f5dfa9','#b5d883','#f8b999','#e8ac66','#ffedd3',
    '#ec9350','#afc0bb','#ce925d','#c49673','#f5b959','#d77949','#ad9d94','#efb359',
    '#ec8061','#ffe087','#ee8576','#f9b051','#c3d989','#ffb29a','#efc36c','#83bd8b',
    '#7dc2cd','#80b9dc','#ee8969','#ffcf79','#efaf9d','#fff9e5','#9bbc82','#f3c9bb',
    '#f9d693','#f1ae97','#a6cdbd','#f5c47b','#ffdf95','#e59894','#eab6bf','#f7e2bf',
    '#fff8e9','#ffe196','#c7afd8','#ffcc5d','#ffe090','#ed9950','#fffae9','#f6c96d'];
  function toy(n) {
    seed=3169+n*31;
    const c=coat[n], nut='#a96b42',rose='#f19a8a',blue='#77a9b6';
    const piece=(d,col)=>path(d,col,ink,2);
    const disk=(x,y,w,h,col=c,a=0)=>oval(x,y,w,h,col,ink,2,a);
    let shape=dome;
    // Silhouettes and appendages underneath the face plate
    switch(n){
      case 0:case 8:case 12:case 14: shape=animal;break;
      case 1: mirror(()=>{disk(117,74,34,65,c,-.16);oval(116,68,18,45,'#fab7a4',null,0,-.16)});break;
      case 3: mirror(()=>{disk(65,123,40,86,nut,.3);path('M31 140q2 -26 18 -48',null,'#efbf89',2)});break;
      case 4: mirror(()=>{disk(113,93,53,48);oval(110,88,41,38,'#d7e8a1')});break;
      case 5: mirror(()=>piece('M70 131 Q10 42 53 46 Q113 48 132 91Z',rose));break;
      case 6:case 2:case 7:case 9:case 15:
        if(n===15)for(let i=0;i<14;i++)at(180,185,i*Math.PI/7,()=>disk(0,-112,47,49,'#c27748'));
        mirror(()=>{disk(89,90,n===9?61:46,n===9?63:46,n===7?'#675450':c);oval(89,90,31,31,n===7?'#917368':rose)});break;
      case 10:mirror(()=>{
        piece('M110 99 Q60 54 77 24 Q85 16 91 30 L99 52 L119 25 Q136 16 130 39 L114 73 L133 89Z',nut);
        disk(73,108,43,24,c,.55)
      });break;
      case 11:shape='M39 190 L47 59 Q48 40 65 50 L122 79 Q180 61 238 79 L294 50 Q312 41 313 58 L321 190 Q321 314 180 310 Q39 313 39 190Z';break;
      case 13:disk(258,121,83,102,nut,.43);mirror(()=>disk(100,93,30,52,c,-.4));break;
      case 16:case 17:case 18:case 19:case 20:case 21:
        if(n===17){mirror(()=>disk(59,184,41,26))}
        if(n===20)shape='M41 204 C41 153 84 136 103 87 C130 26 228 26 257 88 C275 135 319 152 319 204 C319 282 255 313 180 311 C101 314 41 282 41 204Z';
        if([16,21].includes(n))shape='M40 184 C37 92 99 42 178 73 C259 41 322 93 320 185 C318 266 263 327 180 305 C103 327 44 266 40 184Z';
        if(n===18)shape='M39 176 Q36 57 180 61 Q321 59 321 174 Q319 272 180 320 Q42 270 39 176Z';
        piece('M173 80 Q182 58 166 36 Q167 27 179 30 Q202 56 187 81Z',nut);
        sprig(183,56,-.06,1.5);
        if(n%2===0)sprig(180,62,-2.36,1.4);
        break;
      case 22:for(let i=-2;i<=2;i++)at(180,82,i*.42,()=>piece('M-13 0Q-16 -39 0 -67 Q23 -32 13 0Z',leaf));break;
      case 23:shape=round;break;
      case 24:piece('M266 176 Q363 65 342 140 Q330 178 344 225 Q358 296 265 203Z',blush);
        piece('M110 91Q147 13 235 52L253 112Z',blush);break;
      case 25:piece('M261 144 Q291 124 285 69 Q326 64 323 107 Q364 91 343 126 Q323 159 286 173Z',blue);
        mirror(()=>disk(182,60,8,21,blue,-.42));break;
      case 26:mirror(()=>{for(let i=0;i<3;i++)disk(63,187+i*35,43,12,c,-.25+i*.27);
        piece('M86 148 Q12 136 18 82 Q25 65 50 84 L49 56 Q87 47 100 118Z',c)});break;
      case 27:for(let i=0;i<18;i++)at(180,186,i*.34907,()=>piece('M-21 -105 L0 -145 L21 -105Z','#dfa64d'),1.14,1);break;
      case 28:for(let i=0;i<5;i++)disk(68+56*i,275-Math.abs(2-i)*9,32,48,c,(i-2)*-.32);break;
      case 29:mirror(()=>disk(70,270,53,22,c,-.65));break;
      case 30:mirror(()=>{disk(73,92,54,25,leaf,.72);disk(67,276,41,23,leaf,-.71)});disk(180,75,42,46,leaf);break;
      case 31:for(let i=-3;i<=3;i++)at(180,202,i*.445,()=>disk(0,-113,49,57,c));break;
      case 32:shape='M50 183 C-15 68 104 31 180 60 C284 26 368 100 310 183 L310 280 Q309 311 280 311 L79 311 Q49 311 50 280Z';break;
      case 33:case 38:disk(180,62,28,27,'#d75c52');path('M180 52Q177 30 199 19',null,ink,4);
        shape='M39 162 Q27 118 80 98 Q95 59 180 63 Q265 59 280 98 Q333 118 321 162 Q320 235 280 297 Q269 314 180 312 Q84 316 74 290 Q39 225 39 162Z';break;
      case 34:case 39:
        oval(284,181,57,60,null,ink,24);oval(284,181,57,60,null,c,20);
        if(n===34){piece('M85 209 Q14 182 14 103 L52 101 Q64 131 105 139Z',c);disk(180,63,25,26,nut)}
        else shape='M41 103 Q42 66 180 63 Q318 64 320 103 L312 226 Q302 313 180 313 Q53 313 47 223Z';
        break;
      case 35:shape='M37 181 Q33 56 180 56 Q322 56 323 181 L322 243 Q320 307 235 310 H119 Q40 308 38 243Z';break;
      case 36:disk(180,285,155,37,cream);shape='M37 242 L74 113 Q81 59 180 59 Q277 59 287 113 L323 242 Q340 313 180 313 Q19 313 37 242Z';break;
      case 37:mirror(()=>piece('M84 207 L31 260 Q14 264 19 239L29 191L15 125 Q13 110 30 118 L85 168Z',blush));break;
      case 40:for(let i=-2;i<=2;i++)at(180,190,i*.69,()=>disk(0,-104,62,63));break;
      case 41:shape=round;break;
      case 42:shape=round;break;
      case 43:for(let i=0;i<14;i++)at(180,186,i*Math.PI/7,()=>piece('M-25 -101 L0 -158 L27 -101Z','#f9ae50'));break;
      case 44:for(let i=0;i<10;i++)at(180,186,i*Math.PI/5,()=>disk(0,-115,49,48,'#f5a99d'));break;
      case 45:piece('M164 94 Q174 60 153 36L187 28 Q204 62 193 93Z',leaf);sprig(184,65,.15,1.55);break;
      case 46:disk(180,49,28,28,blush);break;
      case 47:shape='M56 273 L33 74 Q32 59 44 62 L113 104 L169 39 Q182 21 195 43 L249 104 L317 61 Q330 59 327 77 L304 273 Q302 312 180 310 Q58 312 56 273Z';
        disk(180,37,16,16,rose);mirror(()=>disk(39,67,14,14,rose))
    }
    wood(shape,c,()=>{
      oval(175,259,180,75,'#b8602d15');
      if(shape===animal)mirror(()=>piece('M67 66 Q68 59 77 65 L111 91 L69 122Z',rose));
      if([0,8,12,14].includes(n)) {
        mirror(()=>path('M39 134 Q108 131 147 169 Q177 209 200 187 L205 312 H28Z',cream));
        for(let i=-1;i<=1;i++)at(180+i*20,94,0,()=>oval(0,0,6,i?22:35,'#9956307a',null,0,i*.19))
      }
      if(n===8) {
        mirror(()=>path('M46 144 Q78 131 109 154 Q103 179 46 203Z','#ce652e'));
        path('M162 174 L180 146 L198 174 L180 185Z',cream);
      }
      if(n===12)mirror(()=>{
        path('M44 149 Q70 152 90 171 L41 164Z M39 202L78 205L43 218Z M48 236L88 222L60 249Z','#885135')
      });
      if(n===14)mirror(()=>path('M42 146 L143 149 Q160 159 135 193 L62 205Z','#735e54'));
      if(n===1||n===3||n===10||n===13) {
        oval(180,233,94,96,'#fff4d997');
        mirror(()=>{oval(98,153,6,6,cream);oval(110,143,4,4,cream)})
      }
      if(n===4)oval(180,262,127,54,cream);
      if(n===11)for(let i=-2;i<=2;i++)at(180+i*24,224,0,()=>path('M-9 0Q0 15 9 0',null,nut,3));
      if(n===15||n===2||n===7)oval(180,191,43,27,cream);
      if(n===18||n===35)for(let i=0;i<27;i++)oval(64+random()*230,70+random()*(n===18?185:60),2.6,5,cream,null,0,random()-.5);
      if(n===22)for(let i=-5;i<=5;i++)mirror(()=>path('M'+(i*44)+' 0l270 355',null,'#ae773752',3));
      if(n===23){oval(180,184,128,115,cream);oval(180,184,120,106,blush);
        mirror(()=>oval(96,148,3,7,ink,null,0,-.4))}
      if(n>=24&&n<=30)oval(180,277,153,75,'#fff5dcd9');
      if(n===30)oval(180,180,87,64,'#dfebbd',ink);
      if(n===31)for(let i=-3;i<=3;i++)at(180,330,i*.29,()=>path('M0 0V-320',null,'#c27a6738',4));
      if(n===32){draw(new Path2D(shape),null,nut,26);draw(new Path2D(shape),null,cream,33);draw(new Path2D(shape),null,'#bf7444',23)}
      if(n===33||n===38){box(0,211,360,116,2,n===33?blue:'#c18b58',ink);for(let i=-7;i<=7;i++)at(180,360,i*.14,()=>path('M0 0V-167',null,cream,3))}
      if(n===34||n===39||n===46){oval(180,76,136,44,n===46?blush:blue,ink);mirror(()=>flora(106,224,1.2))}
      if(n===35){box(23,192,315,59,21,nut,ink);box(23,207,315,21,11,leaf,ink);path('M30 226L210 253L330 226Z','#ffcf46',ink)}
      if(n===36)path('M12 133 Q98 101 119 129 T250 124 T317 117 V40 H12Z',nut,ink);
      if(n===37||n===42)for(let i=-3;i<=3;i++)at(180+i*90,177,.35,()=>box(-25,-201,50,423,5,'#fff9c744'));
      if(n===45)mirror(()=>path('M151 66 Q8 187 156 312',null,'#aa542780',3));
      if(n===47)box(23,230,310,38,12,'#e99063',ink);
      if(n===41||n===43||n===44||n===47)mirror(()=>star(104,141,10,cream,nut,1,4,.34));
      oval(103,109,25,6,'#fffde94d',null,0,-.54);
      face(n)
    },-.08);
    if(n===0||n===1||n===6||n===9||n===10||n===16||n===44||n===46){
      sprig(246,85,-.55,.74);flora(244,81,1.08)
    }
    if(n===18)for(let i=-2;i<=2;i++)sprig(180,64,2+i*.58,1.15);
    if(n===42)path('M48 190 C-81 292 405 173 301 133',null,'#e8ae73',12);
    if(n===41)star(284,86,34,'#f3aa48',ink,2);
  }

  const timber=['#f0b77c','#efce96','#90b8a4','#e6a17d','#a3bfce','#dbab77','#f1cb91'];
  function rail(n,b,slots){
    seed=n*7+b;
    const pts=slots.map(socket),color=timber[(n+7*b+b*3+6)%7];
    const p=new Path2D();
    if(pts.length===1) p.arc(...pts[0],1,0,Math.PI*2);
    else for(let i=0;i<pts.length-1;i++){
      const [x,y]=pts[i],[u,v]=pts[i+1],[a,h]=socket(+slots[i]+.5);
      p.moveTo(x,y);p.quadraticCurveTo(2*a-(x+u)/2,2*h-(y+v)/2,u,v)
    }
    const stroke=(y,c,w)=>at(0,y,0,()=>draw(p,null,c,w));
    g.save();g.shadowColor='#5e341f55';g.shadowBlur=10;g.shadowOffsetY=6;
    stroke(5,ink,61);g.restore();stroke(5,'#a97449',58);
    stroke(3,'#c38a58',58);stroke(0,ink,61);stroke(0,color,57);
    stroke(-1,'#fff3c7aa',54);stroke(1,color,53);
    g.save();g.globalCompositeOperation='source-atop';grain();g.restore();
    for(let i=1;i<pts.length;i++){
      const [x,y]=pts[i-1],[u,v]=pts[i];
      at(...socket(slots[i]-.5),Math.atan2(v-y,u-x),()=>{
        path('M-4 15 Q-4 -2 5 -14',null,'#815334',1.15);
        path('M-4 8Q-16 5 -12 -3Q-4 -2 -4 8 M-1 3Q3 -6 11 -4Q9 3 -1 3 M-1 -5 Q-11 -10 -7 -15 Q0 -12 -1 -5','#ffefbe','#865a37',1);
        oval(6,-14,2.6,2.6,'#ffedb8','#865a37',1);
      },.88)
    }
  }
  function motif(c,col){
    if(c===0)path('M0 9 C-19 -2 -6 -14 0 -6 C6 -14 19 -2 0 9Z',col);
    if(c===1)star(0,0,10.7,col,null,1,5,.55);
    if(c===2){path('M-6 7Q-13 -6 8 -9Q12 8 -6 7',col);path('M-8 9L3 -4',null,dyes[c][1],1.6)}
    if(c===3)path('M5 -9 Q-5 -3 1 2 Q5 6 10 2 A10 10 0 1 1 5 -9Z',col);
    if(c===4)path('M0 -11 L9 0 L0 11 L-9 0Z',col);
    if(c===5)for(let i=0;i<5;i++)at(0,0,i*1.257,()=>oval(0,-5,4,5,col));
    if(c===6)path('M0 -11Q11 0 7 5Q1 13 -7 5 Q-11 0 0 -11Z',col)
  }
  function button(c){
    const [base,deep,shine]=dyes[c];
    oval(0,3,21,21,'#613b2755');
    oval(0,2,20,20,deep,ink,1.7);
    oval(0,-1,20,19.6,base,ink,1.8);
    oval(0,-1.5,18.6,17.7,null,shine,1.5);
    oval(0,-1,14.7,14.5,base,deep,1.4);
    at(0,-1,0,()=>motif(c,'#fffce6'));
    for(let x of [-3.1,3.1]){oval(x,0,1.65,1.7,deep);oval(x,-.45,1.45,1.5,dark)}
    path('M-16 -8 Q-13 -14 -7 -16',null,'#fffae7',2.2);
    oval(-3.2,-17.1,1.25,1.15,cream)
  }
  function badge(type){
    oval(0,0,11,11,cream,ink,1.3);
    if(type==='key'){
      path('M-5 6 L3 -2 M-3 4l2 2 M-6 6l2 2',null,ink,2.8);
      oval(3,-3,4,4,'#f3bd52',ink,1.8);
    }else if(type==='lock'){
      box(-4,-7,8,9,4,null,ink,2.3);box(-6,-2,12,9,2,'#f9be52',ink,1.7);oval(0,2,1.5,2,ink)
    }else at(0,0,-.75,()=>{
      box(-9,-3.6,10,7.2,3.5,null,ink,1.6);
      box(-1,-3.6,10,7.2,3.5,null,ink,1.6);
      path('M-4 0H4',null,'#b35340',2.1)
    })
  }
  function tray(c){
    const [base,deep,pale]=dyes[c];
    seed=73+c;
    box(-74,-26,148,63,13,'#74412123');
    box(-74,-28,148,62,12,base,ink,1.7);
    box(-70,-39,140,47,10,pale,ink,1.6);
    box(-65,-34,130,38,7,base,deep,1);
    g.setLineDash([4,4]);path('M-61 -30H61',null,cream,1.25);g.setLineDash([]);
    box(-74,-25,148,54,11,pale,ink,1.6);
    box(-71,-22,142,48,9,'#fff7dcbe',deep,1.1);
    for(let a of [-44,0,44]){
      oval(a,2,19.8,19.8,pale,deep,1.1);
      oval(a,3.4,18,17.6,'#fff9e28c');
      at(a,2,0,()=>motif(c,deep))
    }
    path('M-18 24Q-15 22 -13 22H13Q17 22 18 25L15 34Q0 37 -15 34Z',base,ink,1.25);
    path('M-8 29H8',null,cream,2);
    specks(-68,-31,136,61,450)
  }
  function tile(size,f,quality=2){
    const prev=g,canvas=document.createElement('canvas');
    canvas.width=canvas.height=Math.ceil(size*quality);use(canvas.getContext('2d'));
    g.scale(quality,quality);f();g=prev;return canvas
  }
  return {get ctx(){return g},use,at,path,oval,box,star,flora,sprig,toy,rail,button,badge,motif,tray,dyes,socket,tile,ink,cream};
})();
