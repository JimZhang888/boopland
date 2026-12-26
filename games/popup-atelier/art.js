/* Original cut-paper plates, drawn in printer's coordinates. All artwork is
   local. The same plates are used for pieces, sockets, the tray and album. */
(function(){
  'use strict';
  const {dies}=PaperFold;
  const ink='#78513c',ivory='#fff2ce',gold='#f5b64c',red='#d76647',
    mint='#73ab98',sky='#79acc0',blue='#4d7990',deep='#365965',leaf='#77934c';
  const cache=new Map();
  function random(seed){
    return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  }
  function paperTexture(w,h,seed,amount){
    const c=document.createElement('canvas'); c.width=w;c.height=h;
    const g=c.getContext('2d'), img=g.createImageData(w,h),r=random(seed);
    for(let i=0;i<img.data.length;i+=4){
      const n=(r()+r()+r()-1.5)*amount;
      img.data[i]=img.data[i+1]=img.data[i+2]=n<0?0:255;img.data[i+3]=Math.abs(n);
    }
    g.putImageData(img,0,0);return c;
  }
  const grain=paperTexture(184,207,173,30);
  function brushes(g){
    function stroke(d,f=null,c=ink,w=2){
      if(f){g.fillStyle=f;g.fill(d);}
      if(c){g.strokeStyle=c;g.lineWidth=w;g.stroke(d);}
    }
    function p(d,...args){stroke(new Path2D(d),...args);}
    function r(x,y,w,h,f,s=ink,b=1.9,k=1.5){
      const d=new Path2D();d.roundRect(x,y,w,h,k);stroke(d,f,s,b);
    }
    function e(x,y,rx,ry,f,s=ink,b=1.8,a=0){
      const d=new Path2D();d.ellipse(x,y,rx,ry,a,0,Math.PI*2);stroke(d,f,s,b);
    }
    function grad(x,y,x2,y2,...cols){
      const f=g.createLinearGradient(x,y,x2,y2);
      cols.forEach((c,i)=>f.addColorStop(i/(cols.length-1),c));return f;
    }
    function group(x,y,a,f,scale=1){g.save();g.translate(x,y);g.rotate(a);g.scale(scale,scale);f();g.restore();}
    function star(x,y,scale,f=gold){
      group(x,y,0,()=>p('M0 -11 Q2 -2 8 0 Q2 2 0 11 Q-2 2 -8 0 Q-2 -2 0 -11Z',f,ink,1.1),scale);
    }
    function face(x,y,w,s=1){
      group(x,y,0,()=>{
        for(const d of [-1,1]){
          e(d*w,0,2.6,3.7,'#4e3c32',null); e(d*w-1,-1,1,1,ivory,null);
          e(d*(w+6),5,5,2.9,'#f69e7c',null);
        }
        p('M-4 3 Q0 8 4 3',null,ink,1.7);
      },s);
    }
    function flag(x,y,k=1,c=red){
      group(x,y,0,()=>{
        p('M0 44V0',null,ink,3);p('M0 4 C14 -3 24 14 41 6 Q28 28 0 20Z',c);
        p('M3 6 Q15 4 22 11',null,'#ffdfaa',2);
        e(0,0,3.8,4,gold);
      },k);
    }
    function sprig(x,y,k=1){
      group(x,y,0,()=>{
        p('M0 0 Q-16 -4 -18 -17 Q-6 -16 0 -5 Q-2 -23 6 -25 Q12 -19 6 -8 Q18 -20 22 -12 Q19 -1 0 0',leaf,'#61653e',1.7);
        p('M5 -19L2 -4 M-12 -12L-4 -4',null,'#c8d480',2);
        for(let i=0;i<5;i++)e(-9+Math.cos(i*1.26)*5,-16+Math.sin(i*1.26)*5,3.6,3.9,ivory,null);
        e(-9,-16,3,3,gold,'#915c32',1);
      },k);
    }
    function windowAt(x,y,s=1,f=deep){
      group(x,y,0,()=>{
        p('M-10 13V-3 C-10 -21 10 -21 10 -3 V13Z',f,ink,2);
        p('M0 -12V13M-10 1H10',null,ivory,2);
        r(-13,12,26,4,'#d3945c',ink,1.5);
      },s);
    }
    function door(x,y,s=1){
      group(x,y,0,()=>{
        p('M-17 0V-29 C-16 -51 16 -51 17 -29V0Z','#9c6044');
        p('M-13 0V-27 C-12 -43 12 -43 13 -27V0Z','#bd8051',ink,1);
        for(let i=-8;i<=9;i+=8)p('M'+i+' -33v31',null,'#865433',1.4);
        e(6,-16,3.5,3.5,gold);
      },s);
    }
    function cloud(x,y,s,f=ivory){
      group(x,y,0,()=>{
        p('M-34 0C-49 0 -50 -22 -32 -20 C-32 -41 -10 -42 -4 -35 C10 -59 34 -36 30 -22 C54 -23 53 0 39 0Z',f);
        p('M-37 -5L35 -5',null,'#cdac8250',4);
      },s);
    }
    return {p,r,e,grad,group,star,face,flag,sprig,windowAt,door,cloud};
  }

  function plate(id){
    if(cache.has(id))return cache.get(id);
    const scale=2,c=document.createElement('canvas'), h=Math.round(200*dies[id].h/dies[id].w);
    c.width=200*scale;c.height=h*scale;
    const g=c.getContext('2d'),rand=random(123+id);
    const {p,r,e,grad,group,star,face,flag,sprig,windowAt,door,cloud}=brushes(g);
    g.scale(scale,scale);g.lineJoin=g.lineCap='round';
    g.translate(100,h/2);g.scale(.93,.955);g.translate(-100,-h/2);
    const roof=grad(5,0,192,0,'#b34531','#d96242','#f59060','#cc523d');
    const wall=grad(20,0,175,0,'#d8a677','#fee3aa','#fff2cf','#f1c382');
    const green=grad(21,0,180,0,'#3c7164','#64977e','#95b589','#5d866a');
    const brass=grad(12,0,158,15,'#c98035','#efaa48','#ffd783','#e29b3d');
    function fit(y){g.scale(1,h/y);}
    switch(id){
      case 0: { // Bell tower with a swallow-tail pennant
        fit(330);flag(99,7,.98);
        p('M32 319L41 127H157L167 319Z',wall);
        p('M32 319L41 127H70L66 319Z','#99532d29',null);
        for(let j=0;j<16;j++){
          const x=44+rand()*99,y=161+rand()*135;
          r(x,y,rand()*9+8,4.6,'#b76f442d',null);
        }
        r(26,120,148,27,'#f5c183',ink,2,5);
        r(22,142,156,8,'#cd8561',ink,2,3);
        for(let j=0;j<7;j++)r(29+j*21,116,13,17,ivory);
        p('M19 117 Q69 88 97 30 Q134 90 181 117 Q97 127 19 117Z',roof,ink,3);
        p('M100 37 Q123 92 148 118 L177 117Q124 82 100 37','#a940363f',null);
        p('M57 89Q100 99 143 89M79 67Q100 72 120 67M43 105Q99 113 155 105',null,'#993b31',1.5);
        p('M74 106L98 43',null,'#ffbc83',3.4);
        e(100,181,29,29,'#be8150',ink,2.5);e(100,181,24,24,ivory);
        for(let j=0;j<12;j++)group(100,181,j*Math.PI/6,()=>p('M0 -21V-18',null,ink,2));
        p('M87 173L100 181L105 164',null,deep,3);e(100,181,3,3,gold);
        windowAt(67,235,.86);windowAt(133,235,.86);
        r(27,256,147,8,'#d08158');r(20,311,160,13,'#d79865');
        door(100,322,1.17);
        sprig(41,323,1.65);sprig(165,322,1.35);
        break;
      }
      case 1:{
        fit(236);
        p('M31 227L61 77H141L167 227Z',wall);
        p('M31 227L61 77H83L62 227Z','#b66f4138',null);
        for(let j=0;j<16;j++)r(54+rand()*75,118+rand()*94,11,4,'#b66b4535',null);
        p('M41 90Q72 52 100 27Q130 49 159 90Z',roof,ink,2.4);
        r(39,86,123,9,'#b84b34');
        p('M57 76Q99 68 141 76 M74 57Q99 54 126 57',null,'#9c4531',1.5);
        windowAt(100,143,.77);r(30,164,141,8,'#a56543');
        for(let j=0;j<=10;j++)r(33+13*j,149,4,16,'#d19252',ink,1);
        r(27,147,146,5,'#f0bb75',ink,1);
        r(26,218,147,10,'#b66640');door(101,229,1.18);
        sprig(46,228,1.2);sprig(158,227,1.26);e(100,92,15,15,brass);
        break;
      }
      case 2:{
        fit(210);p('M79 204Q96 153 58 121L74 113L94 136L91 68L107 71L109 137L141 110L148 122Q105 147 122 204Z','#b5794e');
        p('M95 194L100 151 M105 182V195',null,'#e9aa74',3);
        p('M48 149Q10 147 14 114Q-6 79 25 66Q18 26 64 29Q90 -10 121 15Q162 5 173 47Q211 66 184 105Q198 138 161 141Q129 169 98 146Q61 170 48 149Z',green,'#516039',2.7);
        for(let j=0;j<68;j++){
          const a=rand()*6.28,d=Math.sqrt(rand());
          e(100+d*78*Math.cos(a),84+d*67*Math.sin(a),rand()*3+3,rand()*3+4,['#d9df7b77','#b4c46980','#51753e55'][j%3],null,1,a);
        }
        for(const [x,y] of [[103,38],[53,72],[144,66],[84,114],[157,117]]){
          e(x,y,11,12,red,ink);p('M'+x+' '+(y-7)+'q0 -7 5 -11',null,ink,2.5);
          e(x+7,y-14,6,3,leaf,ink,1,-.4);e(x+4,y-4,2.7,2.8,ivory,null);
        }
        sprig(70,204,1.17);sprig(133,204,.9);break;
      }
      case 3:{
        fit(145);r(21,64,159,74,wall); r(134,20,22,40,'#b9754c');r(130,16,30,9,'#cb8a5b');
        p('M5 77L80 8L151 14L195 75Z',roof,ink,2.5);
        p('M12 78L80 14L145 78L140 137H17Z',ivory);
        p('M5 77L80 6L151 79L140 82L80 21L15 83Z',red);
        p('M120 31L163 34 M140 54L178 55',null,'#983c2b',1.6);
        e(80,55,12,12,blue);p('M69 55H91 M80 44V66',null,ivory);
        door(82,138,1.32);windowAt(39,100,.87);windowAt(121,100,.87);windowAt(161,104,.72);
        sprig(24,137,1.02);sprig(162,137,1.2);break;
      }
      case 4:{
        fit(405);flag(100,6);p('M39 389L70 110H132L162 389Z',wall,ink,2.8);
        p('M65 154L137 154L145 221L58 221Z M51 285H150L158 349H44Z',roof);
        p('M55 389L80 110H94L79 389Z','#ffffff48',null);
        for(const y of [183,248,315])windowAt(105,y,.8);
        r(54,52,94,69,brass,ink,3);r(67,58,66,55,ivory);
        e(100,86,19,22,'#fff5a1','#db9a38',3);star(100,86,1.5);
        p('M39 59Q100 -5 161 59Z',roof);r(38,56,124,8,red);
        r(32,112,136,15,deep);
        for(let x=39;x<=162;x+=20)p('M'+x+' 95v17',null,deep,3);
        p('M32 95H169',null,deep,4);
        door(100,396);p('M4 394L27 359L53 355L79 397L150 359L180 370L196 396Z',blue);
        p('M9 385Q29 376 47 389T85 389T123 389T166 389L194 381',null,ivory,4);break;
      }
      case 5:{
        fit(201);flag(98,6,.94);p('M97 32V157',null,ink,5);
        p('M90 34Q47 92 16 128Q46 120 90 129Z',wall);
        p('M106 48Q156 93 175 127Q133 122 105 134Z',red);
        p('M108 68Q132 88 144 110L108 116Z',ivory,null);
        p('M78 56L43 120',null,'#bc8459',1.3);
        star(64,98,1.3);r(50,132,90,22,ivory);
        p('M5 145Q96 157 195 141L166 183Q100 194 39 184Z',blue,ink,2.6);
        p('M16 151Q104 164 188 148',null,ivory,4);
        for(let x=56;x<165;x+=29)e(x,169,6,6,brass);
        for(let x=12;x<=180;x+=36)p('M'+x+' 186q18 -9 35 -1l-7 9h-22Z',mint,deep,1.6);
        break;
      }
      case 6:{
        fit(118);
        p('M149 76Q162 73 164 53Q140 54 139 29Q162 27 170 40Q174 20 195 22Q199 50 181 59Q174 112 86 113C-24 122 -14 22 73 22Q126 21 149 76Z',grad(0,20,0,105,'#89c9d4','#599db7','#447b9b'),deep,2.4);
        p('M12 80Q66 109 149 82Q179 79 181 59Q174 112 86 113Q28 116 12 80Z',ivory,deep,1.7);
        for(let x=42;x<146;x+=16)p('M'+x+' 94l6 12',null,'#b19165',1.2);
        face(54,65,19,1.15);p('M102 73Q133 68 129 92Q110 99 102 73',sky,deep);
        p('M83 22Q76 2 68 9 M87 21Q99 -2 110 11',null,sky,5);e(57,13,4,6,sky,deep,1);
        e(62,34,16,4,'#fff8df65',null,1,-.16);break;
      }
      case 7:{
        fit(193);flag(100,6,.94);p('M100 42V96',null,ink,5);r(67,84,66,59,ivory);
        r(61,78,78,16,red);e(100,114,18,17,sky);star(100,113,1.25);
        p('M5 137H195Q187 190 100 187T5 137Z',roof,ink,3);
        p('M13 151H187',null,ivory,9);p('M12 173Q32 162 54 175T100 175T146 175T192 175',null,blue,6);break;
      }
      case 8:{
        fit(303);p('M100 11V53',null,ink,5);
        for(const y of [6,16,26])e(100,y,8,5,gold);
        for(let j=0;j<3;j++){
          const w=69+j*13;
          group(100,37+j*82,0,()=>{
            r(-w+19,32,2*w-38,62,roof);
            r(-w+25,43,2*w-50,33,brass);
            for(let x=0;x<7;x++)r((w-28)*(x/3-1)-2,42,4,37,'#85402d',null);
            r(-w+12,74,2*w-24,7,ivory);
            group(0,0,0,()=>{
              p('M-93 27Q-33 21 0 0Q33 21 93 27L101 18Q94 51 0 43Q-94 51 -101 18Z',green,ink,3);
              for(let i=-3;i<=3;i++)p('M'+i*15+' '+(8+Math.abs(i)*5)+'l'+i*9+' 17',null,'#efe4af',1.6);
              p('M-98 25Q-92 42 0 39T98 25',null,gold,3);
            },w/96);
          });
        }
        r(19,282,162,10,red);door(100,293,.94);sprig(33,294,1.4);sprig(163,295,1.4);break;
      }
      case 9:{
        fit(165);r(22,41,156,104,wall);r(16,94,169,63,'#c67848');
        for(let x=24;x<179;x+=16)p('M'+x+' 101v51',null,'#854433',1.3);
        for(const x of [57,98,135]){
          p('M'+x+' 55v40',null,ink,2);
          for(let j=0;j<3;j++)e(x,64+j*11,9,7,[leaf,ivory,'#ec9072'][j]);
        }
        r(9,92,182,12,brass);r(12,147,177,10,red);
        p('M8 33L30 9H169L193 33Z',roof);
        for(let j=0;j<7;j++){
          const x=j*27+5;
          p('M'+x+' 33h27v14q-14 24 -27 0Z',j%2?ivory:red);
        }
        e(98,24,18,18,brass);star(98,24,1,ivory);
        r(77,105,42,40,ivory);p('M84 123Q99 101 112 123L110 136H86Z',red);break;
      }
      case 10:{
        fit(197);e(95,132,69,56,wall);e(96,144,48,40,ivory);
        p('M47 98Q16 76 38 14Q42 -4 84 28L120 26Q154 -1 160 14L167 61Q185 112 103 116Q62 117 47 98Z',ivory,ink,3);
        p('M45 48L47 22L66 34Z M132 34L153 22L155 48Z','#ec9270');
        p('M78 28Q101 58 118 26Z',gold,null);face(99,70,29,1.35);
        p('M53 108Q100 123 145 106V119Q94 135 53 119Z',red);
        e(100,125,12,12,brass);p('M100 127V137',null,ink,2);
        p('M49 149Q28 153 15 118T27 82Q53 81 49 111L68 133Z',wall);
        e(137,148,29,37,brass,ink,2,-.45);star(139,145,2,ivory);
        e(64,177,28,12,ivory);e(130,177,25,12,ivory);
        p('M52 70L22 65M49 78L24 82M146 70L181 65M147 78L180 82',null,ink,2.5);break;
      }
      case 11:{
        fit(367);p('M100 18V351',null,ink,12);p('M103 20V351',null,'#c88850',4);
        e(100,18,12,12,gold);r(50,45,100,30,deep,ink,3,6);
        e(100,145,91,98,roof,ink,3);
        e(100,145,61,98,'#ea7348','#a84d35',2.5);
        e(100,145,29,96,'#ffab56','#b95533',2.5);
        for(let y=84;y<211;y+=21)p('M'+(15+Math.abs(y-144)*.36)+' '+y+' Q100 '+(y+11)+' '+(185-Math.abs(y-144)*.36)+' '+y,null,'#963c2c99',2);
        star(100,145,3.9,ivory);r(45,224,110,24,deep);r(52,250,96,10,brass);
        for(const x of [58,142]){p('M'+x+' 261v49',null,red,7);e(x,276,8,9,gold);}
        r(62,330,76,16,red);r(44,345,112,14,deep);break;
      }
      case 12:{
        fit(290);
        p('M56 180L83 261M144 180L117 261 M99 208V255',null,ink,3);
        p('M75 217C45 175 -5 128 10 72C29 -15 169 -20 190 72C206 130 149 186 125 217Z',roof,ink,2.5);
        p('M83 216C51 132 1 63 89 8Q41 74 96 215Z M117 216C151 132 199 63 111 8Q159 74 104 215Z',ivory,ink,1.6);
        p('M9 100Q105 124 191 100Q189 112 184 132Q170 148 151 131Q124 158 100 136Q69 161 46 130Q19 149 15 125Z',brass);
        e(100,124,15,16,deep);star(100,124,1.03,ivory);
        r(72,208,55,10,brass);r(76,250,48,32,'#b07547',ink,2.5,6);r(71,245,58,10,brass);
        p('M81 261l12 13l12 -13l12 13',null,ivory,2);break;
      }
      case 13:{
        fit(193);r(20,91,160,90,wall);
        p('M20 95C20 -11 180 -11 180 95Z',grad(20,0,172,0,deep,blue,sky),'#344c56',2.6);
        p('M59 91Q54 26 106 16M141 94Q145 33 103 16',null,ivory,2.2);
        star(61,65,1.22);star(143,78,.82);
        group(93,68,-.64,()=>{
          r(-5,-13,94,26,brass);r(60,-18,36,36,deep);r(88,-21,10,42,gold);
          p('M6 -7H55',null,ivory,3);e(0,0,16,16,brass);e(0,0,8,8,deep);
        });
        r(9,90,182,13,brass);r(10,172,180,15,blue);
        door(100,184,1.44);windowAt(51,133,1.08);windowAt(150,133,1.08);break;
      }
      case 14:{
        fit(196);p('M122 10 C11 75 128 188 190 97C171 204 4 210 10 94Q24 -5 122 10Z',brass,ink,2.7);
        p('M44 67Q51 75 59 67 M32 77Q38 89 45 78',null,ink,2.9);e(43,85,7,4,red,null);
        star(152,53,2.54);star(105,78,1.4);
        cloud(118,182,1.48);cloud(56,185,.89);break;
      }
      case 15:{
        fit(114);cloud(97,99,2.02,'#9abccb');cloud(112,105,1.77);
        face(111,77,17,1.2);star(39,46,1.27);star(163,24,1);break;
      }
    }
    // Press an ivory cut edge around each silhouette, then add paper fibres.
    g.setTransform(1,0,0,1,0,0);
    const mask=document.createElement('canvas');mask.width=c.width;mask.height=c.height;
    const m=mask.getContext('2d');
    for(let j=0;j<18;j++)m.drawImage(c,5*Math.cos(j*.35),5*Math.sin(j*.35));
    m.globalCompositeOperation='source-in';m.fillStyle='#fff4d9';m.fillRect(0,0,c.width,c.height);
    g.globalCompositeOperation='destination-over';g.drawImage(mask,0,0);
    g.globalCompositeOperation='source-atop';g.fillStyle=g.createPattern(grain,'repeat');g.fillRect(0,0,c.width,c.height);
    for(let i=0;i<600;i++){
      const x=rand()*c.width,y=rand()*c.height;
      p('M'+x+' '+y+'l-9 15',null,i%3===0?'#fffce318':'#8051250b',1);
    }
    cache.set(id,c);return c;
  }
  function rotor(){
    if(cache.has('wheel'))return cache.get('wheel');
    const c=document.createElement('canvas');c.width=c.height=420;
    const g=c.getContext('2d'),{p,r,e,grad,group}=brushes(g);g.scale(2,2);
    g.lineJoin=g.lineCap='round';
    g.translate(105,105);
    for(let i=0;i<4;i++)group(0,0,i*Math.PI/2,()=>{
      r(-3,-96,6,96,'#a8764b',ink,1.5);
      p('M-2 -97L27 -97L15 -20L-2 -22Z',grad(0,0,24,0,'#eab76c','#fff1bc'),ink,2);
      for(let y=-87;y<-24;y+=13)p('M0 '+y+'h'+(11-y*.15),null,'#a87648',1.3);
      p('M1 -93H26L25 -84H1Z',red,null);p('M1 -32H16L15 -22H1Z',red,null);
    });
    e(0,0,13,13,red);e(0,0,8,8,gold);e(0,0,3,3,ivory);cache.set('wheel',c);return c;
  }
  function paint(g,id,x,y,w,h,spin=.66){
    g.drawImage(plate(id),x,y,w,h);
    if(id===1){
      g.save();g.translate(x+w*.5,y+h*.395);g.rotate(spin);
      g.drawImage(rotor(),-w*.48,-w*.48,w*.96,w*.96);g.restore();
    }
  }
  function icon(id,w=140){
    const key='icon'+id+'-'+w;
    if(cache.has(key))return cache.get(key);
    const c=document.createElement('canvas');c.width=c.height=w;
    const g=c.getContext('2d'),d=dies[id],s=w*.95/Math.max(d.w,d.h);
    paint(g,id,(w-d.w*s)/2,(w-d.h*s)/2,d.w*s,d.h*s);cache.set(key,c);return c;
  }
  window.PaperArt={plate,rotor,paint,icon,grain,brushes,random};
})();
