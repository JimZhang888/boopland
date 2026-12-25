/* Hand-drawn paper parts. Each drawing is made once, on its own transparent
   sheet. Local coordinates use the centre of the two standing tabs as origin. */
(() => {
  'use strict';
  const TAU=Math.PI*2;
  const brown='#765644', crease='#ad8360', white='#fff7de';
  const blue=['#467f9c','#9bc6d1','#2e526b','#5b94b1','#325967'];
  const red=[
    ['#d46048','#ffb182','#9e4237','#e37a57','#993e34'],
    ['#c45449','#fda886','#8e393d','#d36952','#873939'],
    ['#cc5940','#f8b27b','#a43b29','#e47c53','#92402d'],
    ['#bf5252','#f1a694','#8b3d48','#d56559','#883d40']
  ];
  let c,seed;
  function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0; return seed/4294967296;}
  const grad=(x,y,ex,ey,...colors)=>{
    const g=c.createLinearGradient(x,y,ex,ey);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  };
  function paint(path,fill,stroke,w=1.55){
    if(fill){c.fillStyle=fill;c.fill(path);}
    if(!stroke)return;
    c.strokeStyle=stroke;c.lineWidth=w;c.stroke(path);
    if(w>=1){
      c.save();c.globalAlpha*=.32;c.lineWidth=.72;
      c.translate(-.72+rand()*1.44,rand()-.5);c.stroke(path);c.restore();
    }
  }
  function shape(d,fill,stroke=brown,w){paint(new Path2D(d),fill,stroke,w);}
  function line(d,col=brown,w=1.15){shape(d,null,col,w);}
  function oval(x,y,r,h,fill,col,w=1,ang=0){
    const p=new Path2D();p.ellipse(x,y,r,h,ang,0,TAU);paint(p,fill,col,w);
  }
  function shadow(ctx,x,y,w,h,opacity,ink='92,54,28'){
    ctx.save();ctx.translate(x,y);ctx.scale(w,h);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba('+ink+','+opacity+')');g.addColorStop(.6,'rgba('+ink+','+opacity*.45+')');
    g.addColorStop(1,'rgba('+ink+',0)');
    ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  const flecks=new Map();
  function grain(ctx,amount){
    const {width:w,height:h}=ctx.canvas;
    const map=ctx.getImageData(0,0,w,h), p=map.data;
    // Mottled pigment in several scales, with a fine tooth along the fibres.
    const tag=w+'x'+h;
    if(!flecks.has(tag)){
    const fields=[6,23,66].map(step=>{
      const stride=Math.ceil(w/step)+2;
      const values=Float32Array.from({length:stride*(Math.ceil(h/step)+2)},()=>rand()-.5);
      return (x,y)=>{
        x/=step;y/=step;
        const i=(y|0)*stride+(x|0), fx=x%1,fy=y%1;
        return (values[i]*(1-fx)+values[i+1]*fx)*(1-fy)+(values[i+stride]*(1-fx)+values[i+stride+1]*fx)*fy;
      };
    });
    const sheet=new Int8Array(w*h);
    for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){
      sheet[i]=Math.round((rand()+rand()-1)*16+fields[0](x,y)*9+fields[1](x,y)*10+fields[2](x,y)*11);
    }
    flecks.set(tag,sheet);
    }
    const fleck=flecks.get(tag);
    for(let i=0;i<p.length;i+=4){
      if(!p[i+3])continue;
      const value=fleck[i>>2]*amount;
      p[i]+=value;p[i+1]+=value;p[i+2]+=value*.9;
    }
    ctx.putImageData(map,0,0);
  }
  function sheet(w,h,x,y,s,draw,amount=1) {
    const el=document.createElement('canvas');
    el.width=Math.ceil(w*s);el.height=Math.ceil(h*s);
    c=el.getContext('2d',{willReadFrequently:true});
    c.lineCap=c.lineJoin='round';c.scale(s,s);c.translate(x,y);
    seed=215737;
    draw();
    grain(c,amount);
    return (ctx)=>ctx.drawImage(el,-x,-y,w,h);
  }
  function table(){
    // Mitred folds, a thin compressed front edge, and a washed maple top.
    shape('M-465 107 L-462 150 Q-460 158 -443 158 Q23 162 446 156 Q462 156 463 145 L466 107Z',
      grad(0,116,0,159,'#b87e4f','#e3ac71','#eec58f'),'#a47952',1.7);
    shape('M-464 128 L-426 157 L-453 157 L-462 151Z','#d39a60','#b8885c',1);
    shape('M463 126 L431 156 L454 155 L462 149Z','#d5a46d','#b8885c',1);
    for(let j=0;j<22;j++){
      let x=rand()*811-421,y=133+rand()*21;
      line('M'+x+' '+y+'q23 -1 42 0t35 0','#b677433b',.9);
    }
    shape('M-465 116 Q-458 -8 -413 -119 Q-410 -128 -391 -128 Q-2 -134 393 -128 Q409 -128 415 -119 Q451 -13 466 110 Q468 127 443 129 Q15 135 -447 130 Q-465 128 -465 116Z',
      grad(-40,-141,0,134,'#edc68e','#f7dba6','#f4cf99'),'#af7a4c',2);
    line('M-460 114 Q-456 -2 -410 -118 M-446 124 Q80 130 444 124 Q458 123 461 114','#ffedc4',2);
    for(let j=0;j<59;j++){
      let x=rand()*780-410,y=rand()*237-120,w=rand()*135+10;
      w=Math.min(w,405-x);
      line('M'+x+' '+y+'q'+w*.35+' '+(rand()*8-4)+' '+w+' 0',j%3?'#bf834839':'#ffedc49c',.7+rand()*1.3);
    }
    line('M-395 78 q22 -3 51 -1 t47 -1 M-390 82 q38 -5 94 1 M278 -93 q33 3 78 -1','#cb8e555e',1.4);
    oval(-303,-98,21,3,null,'#c389574e',1);
    oval(-306,-98,9,1.5,'#c3895735');
    // A separate sheet of heavy washi is tucked under the four corner tabs.
    shape('M-382 -112 Q-20 -116 383 -112 L418 111 Q2 116 -417 112Z','#a375464f',null);
    shape('M-383 -116 Q-6 -119 382 -115 L416 106 Q30 111 -418 107Z',
      grad(-100,-130,0,125,'#f8e3bd','#fff1d3','#f9e3be'),'#cda374',1.35);
    line('M-411 103 Q30 106 412 102','#fff7e1',1.4);
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      shape('M354 -123 L379 -122 L403 -98 L399 -79Z','#edc995','#b98954',1);
      line('M357 -121 L398 -81','#fff0c4',1.5);
      shape('M358 120 L425 66 L430 89 L392 120Z','#efc489','#b98954',1.25);
      line('M363 119 L425 70','#fff1c0',1.7);
      line('M404 95 l-21 17 M414 91 l-10 9','#cf965d',.95);
      c.restore();
    }
    oval(0,0,375,97,'#fff0d02e','#c1875c',2);
    oval(0,.7,369,94,null,'#af6243',5);
    oval(1,-.6,367,94.3,null,'#dd8861',1.6);
    oval(-1,.3,360,88,null,'#d79b6a',1.35);
    // Short bindings divide the rice-straw rim into bales.
    for(let j=0;j<32;j++){
      const a=(j+.5)*TAU/32,x=369*Math.cos(a),y=94*Math.sin(a);
      c.save();c.translate(x,y);c.rotate(Math.atan2(94*Math.cos(a),-369*Math.sin(a)));
      shape('M-3 -5 L2 -5 L3 5 L-2 5Z','#ecc58a','#aa7952',.92);
      c.restore();
    }
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      shape('M40 -40 L49 -41 L51 42 L41 42Z','#fffaf0','#e1b78a',1);
      line('M38 -17 L38 24','#d3a57160',1.2);
      c.restore();
    }
    for(let j=0;j<118;j++){
      let x=rand()*745-372,y=rand()*198-99;
      line('M'+x+' '+y+'l'+(2+rand()*6)+' -1','#b1825227',.65);
    }
    // A small ribbon tie marks the centre of the front edge.
    for(const d of [-1,1]){
      c.save();c.scale(d,1);
      shape('M0 142 L24 135 L39 139 L27 146 L31 151 L5 147Z','#b75d43','#97543b',1);
      line('M6 143 L28 140','#f8b176',1);
      c.restore();
    }
    shape('M-7 137 L5 136 L8 146 L-3 150 L-8 145Z','#d17553','#9d5537',1.2);
  }
  function beltMark(n,x,y,size,color){
    c.save();c.translate(x,y);c.scale(size,size);
    if(n===0){
      for(let i=-1;i<2;i++)line('M-11 '+(i*5)+'q5 -5 11 0t10 0',color,2.25);
    }else if(n===1){
      oval(0,0,6,6,color);
      for(let i=0;i<8;i++){line('M0 8 L0 11',color,1.7);c.rotate(TAU/8);}
    }else if(n===2){
      shape('M-12 7 L-4 -9 L1 -1 L6 -7 L13 7Z',color,null);
    }else if(n===3){
      shape('M4 -11 Q-13 1 5 7 L10 6 Q-3 16 -9 2 Q-10 -9 4 -11Z',color,null);
    }else if(n===4){
      line('M-10 -4 H4 Q13 -4 8 -9 M-11 1 H9 M-9 6 H3 Q10 6 6 10',color,2);
    }else if(n===5){
      shape('M4 -11 L-7 1 H-1 L-4 12 L9 -4 H3Z',color,null);
    }else if(n===6){
      for(let j=0;j<5;j++){oval(0,6,3.3,5,color);c.rotate(TAU/5);}
    }else if(n===7){
      shape('M-2 -12 L10 -1 L0 11 L-11 0Z',null,color,2);
      oval(0,0,4,4,color);
    }else {
      shape('M0 -12 L4 -4 L12 -3 L6 3 L7 11 L0 7 L-8 11 L-6 2 L-12 -3 L-4 -4Z',color,null);
    }
    c.restore();
  }
  function wrestler(n,mood){
    const pal=n?red[(n-1)%4]:blue;
    const [base,lit,dark,mid,ink]=pal;
    const skin=grad(-13,-209,4,-121,'#ffecc4','#ffe0b4','#f2bf92');
    const hair=grad(-39,-235,25,-161,['#655047','#815441','#564849','#774b3a','#60453c','#594e48','#764b45','#504443','#4c413e'][n],'#433937','#544038');
    const robe=grad(-22,-114,-7,-51,mid,base,dark);
    const suit=(d,fill=base,w=1.6)=>shape(d,fill,ink,w);
    // An ivory scissor-cut edge surrounds the printed figure. The triangular
    // brown return is the second ply, visible between and behind the legs.
    shape('M-82 -3 L-98 -13 L-69 -102 L-58 -141 L-70 -201 L-25 -229 L-6 -117 L-9 -20 L-22 -8 L-51 -14 L-70 -2Z',
      grad(-98,-110,-42,-100,'#f1d0a2','#cdaa80','#ae8461'),crease,1.7);
    line('M-96 -14 L-75 -17 L-69 -69 M-65 -144 L-61 -177','#ffe7bc',1.8);
    for(let i=0;i<7;i++)line('M'+(-86+i*2)+' '+(-23-i*6)+'l10 -8','#9f77558b',.95);
    shape('M-82 -5 L-70 -55 L-75 -64 L-65 -80 L-52 -118 L-67 -137 L-73 -160 L-100 -158 L-89 -174 L-109 -190 L-69 -191 L-64 -216 L-44 -239 L-25 -243 L-32 -259 L-12 -269 L18 -266 L13 -243 L42 -232 L60 -214 L65 -172 L74 -158 L64 -130 L58 -125 L84 -122 L103 -133 L114 -117 L111 -90 L73 -78 L66 -61 L62 -43 L75 -14 L56 -5 L13 -6 L2 -30 L-18 -5 L-53 -3Z',
      grad(-60,-147,54,-141,'#f8e3bc','#fff9e6','#fffaed'),'#977052',1.8);
    // Headband tails and topknot.
    suit('M-54 -187 Q-72 -193 -102 -186 L-89 -178 L-93 -173 Q-74 -182 -55 -178Z',mid);
    suit('M-51 -180 Q-84 -178 -95 -160 L-77 -166 L-72 -159 L-50 -170Z',base);
    line('M-88 -183 Q-77 -186 -63 -182 M-83 -168 L-69 -174',lit,1.2);
    shape('M-13 -226 Q-11 -238 -26 -251 Q-29 -258 -20 -259 Q-11 -270 -4 -260 Q7 -268 11 -259 Q17 -253 6 -245 L-1 -227Z',hair,brown,1.8);
    line('M-18 -256 L-9 -245 M-7 -256 L-4 -247 M5 -256 L1 -249','#ac856a',1.4);
    shape('M-14 -245 Q-4 -248 4 -245 L4 -239 L-13 -238Z','#e8ac53',brown,1.35);
    // Wide stance and two bent, folded tabs.
    shape('M0 -66 L48 -65 L70 -20 L46 -9 L18 -10 L6 -35 L-15 -12 L-74 -6 L-57 -61Z',
      grad(-8,-56,-11,-9,'#eab78f','#ffdeb4','#ffe6bc'));
    shape('M-13 -56 L35 -58 L48 -39 L17 -30 L8 -41 L-13 -24 L-48 -34Z','#cb82563b',null);
    line('M-56 -25 Q-46 -32 -38 -29 M25 -28 Q34 -33 42 -29','#ca8a68',1.35);
    suit('M-63 -63 Q-10 -70 55 -64 L62 -42 Q45 -29 21 -31 L6 -39 L-19 -28 Q-36 -27 -61 -40Z',dark);
    line('M-60 -44 Q-42 -31 -21 -33 L4 -43 M18 -36 Q40 -30 58 -44',lit,1.6);
    // Robe, crossed collar, folded sleeves and mawashi.
    suit('M-64 -68 Q-62 -112 -38 -130 L20 -133 Q63 -122 60 -68 L41 -52 L-35 -53Z',robe);
    shape('M-19 -130 L13 -92 L37 -129Z',skin);
    suit('M-32 -124 L-18 -130 L17 -92 L12 -79Z',lit,1.2);
    suit('M29 -122 L47 -119 L12 -72 L-6 -74Z',lit,1.2);
    line('M34 -112 L9 -82 M-22 -121 L10 -89',white,2);
    suit('M-65 -76 Q-14 -63 59 -78 L63 -58 Q12 -44 -66 -55Z',grad(-54,-67,68,-64,dark,base,mid));
    line('M-60 -71 Q-12 -62 57 -73 M-60 -59 Q-7 -49 60 -62',lit,1.5);
    suit('M-70 -75 L-47 -67 L-47 -58 L-70 -49 L-65 -61Z',mid);
    suit('M-56 -72 L-43 -71 L-40 -58 L-53 -56Z');
    suit('M17 -70 L49 -74 L56 -31 L22 -25Z',base);
    line('M20 -65 L27 -30 L51 -34 L46 -70 M26 -38 L48 -42','#f4cc87',1.4);
    for(let j=0;j<6;j++)line('M'+(26+j*5)+' '+(-27-j)+'l1 4','#dca85d',2);
    beltMark(n,36,-52,.84,white);
    // Far palm.
    shape('M48 -103 L75 -119 L89 -123 L90 -103 L69 -92Z','#efba8b');
    // Head, ears and locks, with an asymmetrical three-quarter gaze.
    shape('M-47 -186 Q-45 -220 5 -218 Q53 -218 57 -187 Q56 -170 64 -161 Q73 -149 60 -136 Q47 -118 12 -118 Q-25 -118 -42 -138 Q-65 -149 -47 -186Z',skin,brown,1.9);
    shape('M-36 -144 Q-11 -104 51 -130 Q30 -111 -6 -119 Q-32 -125 -36 -144Z','#ae613435',null);
    shape('M-24 -149 Q-33 -161 -44 -160 Q-46 -144 -55 -146 Q-74 -171 -63 -202 Q-53 -235 -15 -237 Q31 -243 53 -215 Q66 -200 58 -175 Q51 -185 48 -195 Q36 -185 18 -186 L25 -193 Q7 -185 -11 -186 Q-25 -180 -24 -149Z',hair,brown,2);
    line('M-55 -195 Q-46 -223 -18 -231 M-47 -197 Q-38 -220 -14 -229 M-32 -199 Q-26 -217 -10 -226 M-12 -206 Q-11 -219 -3 -227 M2 -229 Q13 -223 18 -210 M11 -230 Q33 -222 38 -209','#ad856a',1.5);
    line('M-62 -185 Q-57 -195 -54 -196 M-50 -170 Q-49 -176 -44 -183 M-32 -161 L-30 -178 M-3 -193 Q7 -195 11 -202','#ac8b70',1.1);
    shape('M-28 -162 Q-40 -179 -51 -162 Q-60 -148 -43 -137 Q-35 -132 -26 -141',skin);
    line('M-43 -151 Q-46 -162 -37 -157 Q-33 -155 -35 -148','#bc7b5c',1.65);
    suit('M-64 -201 Q-12 -217 55 -202 L59 -188 Q3 -202 -65 -185Z',grad(-51,-194,41,-202,base,mid,lit));
    line('M-61 -197 Q-16 -211 54 -199 M-61 -189 Q-6 -204 53 -192',white,1.4);
    oval(21,-200,10.5,10.3,white,ink,1.2);
    beltMark(n,21,-200,.63,base);
    suit('M-68 -193 L-59 -198 L-54 -185 L-64 -181Z',mid);
    if([2,5,7].includes(n)){
      shape('M-17 -190 Q-11 -177 1 -176 L-2 -185 Q6 -179 9 -180 L3 -193Z','#554038',brown,1);
      line('M-14 -189 Q-10 -183 -5 -182','#97765d',1);
    }
    if([4,7,8].includes(n)){
      shape('M-28 -179 Q-24 -166 -28 -155 L-19 -161 L-17 -176Z','#503c33',brown,1);
      line('M-24 -160 L-21 -169','#9a7356',1.1);
    }
    shadow(c,-1,-148,22,15,.74,'231,110,79');
    shadow(c,54,-148,10,8,.56,'231,110,79');
    line('M-8 -146 l2 -4 M-3 -145 l3 -5 M3 -146 l2 -4','#d17e65',1.15);
    const eye='#513a30';
    if(mood===1){
      line('M5 -166 L16 -160 L5 -156 M52 -167 L45 -162 L53 -158',eye,3.1);
      oval(34,-139,6,7,'#8d493a',eye,1.6);oval(34,-136,4,2,'#f5a987');
    } else if(mood===2){
      line('M5 -159 Q10 -170 17 -160 M43 -161 Q48 -170 52 -161',eye,3.2);
      shape('M23 -142 Q33 -138 43 -143 Q37 -125 23 -142Z','#a55244',eye,1.6);
    } else {
      shape('M-2 -180 Q4 -183 20 -173 Q19 -167 12 -171Z',eye,eye,1.2);
      shape('M42 -174 L55 -181 Q56 -176 45 -171Z',eye,eye,1.3);
      oval(14,-161,4.4,6,eye);oval(49,-162,3.7,5.5,eye);
      oval(15,-163,1.5,1.6,white);oval(50,-164,1.15,1.5,white);
      line(n%3===2?'M25 -136 Q34 -132 42 -141':'M23 -136 Q31 -143 41 -139',eye,2.45);
    }
    line('M32 -159 Q33 -154 37 -153 Q38 -150 32 -150','#bf7854',1.55);
    if(n===3 || n===8){
      shape('M32 -146 Q20 -149 14 -140 Q22 -138 33 -144 Q40 -140 48 -142 Q43 -149 32 -146Z','#624435',brown,1.3);
    }
    if(n===5 || n===6){
      for(let j=0;j<3;j++) oval(-5+j*6,-150+j%2*2,.92,.9,'#995738');
    }
    // Near sleeve, fingers and the flat striking palm.
    suit('M-43 -113 Q-19 -127 -4 -104 L31 -104 L38 -80 Q-2 -68 -33 -79 Q-62 -84 -43 -113Z',
      grad(-20,-117,-18,-76,lit,mid,base));
    line('M-43 -100 Q-38 -114 -23 -112 M-23 -85 Q-16 -81 -3 -84 M-21 -90 L-12 -88',lit,1.75);
    line('M-11 -101 Q-7 -96 -9 -93 M-10 -97 L-4 -97',ink,1.45);
    shape('M13 -101 L65 -106 Q71 -107 72 -113 L75 -122 Q81 -128 86 -120 L88 -116 L94 -125 Q101 -129 102 -121 Q110 -121 108 -112 Q113 -108 108 -101 Q110 -94 100 -89 L83 -86 Q78 -85 73 -88 L25 -79Z',
      grad(70,-120,73,-84,'#ffebc1','#ffdbab','#f2b587'),brown,1.8);
    line('M102 -121 L98 -112 M108 -112 L102 -107 M108 -101 L102 -99 M86 -116 Q86 -109 81 -106 M79 -104 Q87 -101 87 -94','#b57758',1.35);
    suit('M10 -106 L27 -109 L34 -78 L16 -75Z',base);
    line('M22 -106 L28 -80 M14 -104 L19 -78',lit,1.8);
    shape('M56 -107 L69 -110 L73 -87 L60 -85Z',white,brown,1.3);
    line('M59 -104 L70 -100 M60 -99 L71 -94','#cda885',1.1);
    // Creased paper facets, a sliver of reflected light and pencil score marks.
    shape('M-48 -225 L-23 -238 L-34 -73 L-55 -10 L-78 -7 L-60 -72 L-41 -135 L-55 -143Z','#8f57251f',null);
    line('M-22 -234 L-34 -73 L-55 -11','#fff3cb8f',1.67);
    line('M-24 -233 L-36 -75 L-57 -12','#76503665',.93);
    line('M-52 -213 L-29 -181 L-57 -153 M-35 -73 L-66 -57','#f4daae75',1.2);
    // Horizontal folded feet are the actual contact surface.
    shape('M16 -17 L68 -21 L80 -11 L63 -3 L12 -6Z',grad(34,-20,34,-6,'#fff6de','#f3cd91'),crease,1.65);
    shape('M-73 -16 L-15 -18 L-4 -7 L-17 -1 L-86 -1Z',grad(-48,-14,-48,0,'#fff8df','#eeca8e'),crease,1.65);
    line('M-70 -14 L-17 -16 M20 -15 L66 -19','#fffefa',1.75);
    line('M-64 -11 l-4 5 M-53 -11 l-4 5 M-42 -11 l-4 5 M35 -12 l5 4 M46 -13 l4 4','#cca879',1);
    line('M-84 -3 L-18 -3 L-7 -7 M16 -7 L61 -5 L77 -11',ink,1.9);
  }
  function crest(canvas,id){
    c=canvas.getContext('2d');seed=8372;c.save();
    c.scale(canvas.width/40,canvas.height/40);c.translate(20,20);c.lineCap=c.lineJoin='round';
    const colors=red[(id-1)%4];
    oval(0,0,17.3,17.5,'#ffeed6',colors[2],1.6);
    oval(-.1,0,15.3,15.6,colors[0]);
    beltMark(id,0,0,1.05,white);
    c.restore();
  }
  const sprites=new Map();
  const figure=(id,mood=0)=>{
    const key=id*3+mood;
    if(!sprites.has(key)){
      if(sprites.size>10)sprites.clear();
      sprites.set(key,sheet(236,280,115,274,2.3,()=>wrestler(id,mood),1.3));
    }
    return sprites.get(key);
  };
  const board=sheet(950,304,475,137,1.65,table,.73);
  globalThis.PaperInk={board,figure,shadow,grain,crest};
})();
