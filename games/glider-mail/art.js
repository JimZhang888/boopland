/* Hand-drawn pieces for the miniature forest. Only the fixed scenery is baked.
   The courier's patagia, tail, satchel and paws articulate independently. */
window.MailArt = (() => {
  'use strict';
  const PI=Math.PI, tau=2*PI, ink='#69432d';
  let c;
  function sheet(w,h,paint) {
    const old=c, a=document.createElement('canvas');
    a.width=w;a.height=h;c=a.getContext('2d');
    c.lineCap=c.lineJoin='round';paint();c=old;return a;
  }
  function wash(x,y,u,v,...colors) {
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g;
  }
  function paint(p,f,s,w=1.45) {
    if(f){c.fillStyle=f;c.fill(p)}
    if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}
  }
  function path(d,f,s,w){paint(new Path2D(d),f,s,w)}
  function oval(x,y,a,b,f,s,w,t=0) {
    const p=new Path2D();p.ellipse(x,y,a,b,t,0,tau);paint(p,f,s,w);
  }
  function box(x,y,a,b,r,f,s,w) {
    const p=new Path2D();p.roundRect(x,y,a,b,r);paint(p,f,s,w)
  }
  function group(x,y,angle,scale,fn){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);fn();c.restore();
  }
  function rng(seed) {return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
  function note() {
    box(-26,-16,52,34,3,wash(0,-14,0,18,'#fff9df','#ffe2ae'),ink,1.6);
    path('M-25 16L-4 -1Q0 -4 5 -1L25 16 M-24 -13L-3 7Q0 10 4 7L25 -12',null,'#b58052',1.3);
    path('M-25 -14L-2 3Q0 5 3 3L25 -14','#fff7d8','#996738',1.2);
    oval(0,4,5.5,5.5,'#cd4733','#903e28',1);
    path('M-3 4Q-1 0 2 2',null,'#ffbd7e',1.2);
  }
  function parcel(){
    path('M-30 -16L-22 -24L28 -24L32 10L25 21L-29 20Z','#b67337',ink,1.7);
    box(-30,-22,56,37,3,wash(-16,-23,-20,15,'#ffe1a3','#edb067','#dc9148'),ink,1.5);
    path('M-29 -7L26 -8 M-4 -22L-3 15L-2 20',null,'#996032',4);
    path('M-29 -8L26 -9 M-3 -22L-2 14L-1 20',null,'#fff0b3',2.6);
    path('M-2 -8C-23 -7 -14 -23 -2 -8C8 -26 18 -10 -2 -8L-10 2 M-2 -8L9 0',null,'#99502e',3);
    path('M-2 -9C-23 -8 -14 -24 -2 -9C8 -27 18 -11 -2 -9',null,'#ffedb3',1.6);
    box(11,0,11,9,1,'#fff4d3','#c88136',.9);
    oval(16,5,2.5,2.5,'#d35d43');
  }
  function tail() {
    path('M-10 34C-6 60 -32 75 -59 58L-54 64Q-64 61 -70 52C-62 94 -19 100 5 80Q33 60 14 31Z',
      wash(-8,39,-20,90,'#8e4928','#da8750','#ac5d35'),ink,2);
    path('M10 50Q6 89 -48 79L-39 84Q-55 80 -62 72C-43 97 5 96 17 57Z','#f5bf7c');
    path('M-40 66L-29 70L-34 71Q-25 76 -29 82Q-37 86 -31 90Q-59 87 -70 52Q-61 64 -54 64L-59 58Q-50 64 -40 66','#ffe8b5',ink,1.1);
    path('M-53 68Q-40 79 -21 77 M-39 70Q-19 79 -6 66 M-45 82Q-19 95 6 73 M-34 85Q-16 89 5 74 M-27 69Q-5 69 3 51 M0 67Q12 54 10 44',null,'#ffe19f94',1.1);
    path('M-23 86Q2 82 8 66 M-18 73Q-9 71 -4 64 M-56 74L-50 78 M-47 80L-42 81 M-51 67L-43 72',null,'#a7613b',1);
  }
  function paw(x,y,a){
    group(x,y,a,1,()=>{
      path('M-8 3Q-7 -9 -3 -9Q0 -9 0 -6Q4 -13 6 -7Q12 -10 10 -1L6 7Q1 12 -8 3',
        '#fff0c8',ink,1.55);
      path('M0 -6L-1 -3 M6 -7L5 -3',null,'#a46341',1.2);
    })
  }
  function wing(fold,ripple){
    const x=107-fold*65,y=-35+fold*32+ripple, r=65-fold*33,b=43-fold*3;
    const border='M12 -27 Q'+(x*.74)+' '+(y+5)+' '+x+' '+y+
      ' Q'+(x-21)+' 0 '+r+' '+b+' Q44 31 12 41Z';
    path(border,wash(28,-23,63,43,'#d27a41','#f2aa61','#e99950','#c5683a'),ink,1.9);
    path('M20 -17 Q'+(x*.8)+' '+(y+12)+' '+(x-5)+' '+(y+5)+' Q'+(x*.70)+' 1 '+r+' '+b+' Q39 13 20 32',
      wash(x-12,y,38,37,'#ffdf9c','#ffc386','#ec8d5f'),'#aa623e',1);
    path('M21 -12 Q52 -2 '+(x-6)+' '+(y+5)+' Q52 10 23 9 M23 12Q47 17 '+r+' '+b,
      null,'#ca7643',1.15);
    path('M21 -10 Q54 -1 '+(x-8)+' '+(y+8)+' M26 14Q42 18 '+(r-3)+' '+(b-4),null,'#ffe5b0',1.65);
    path('M22 -25Q'+(x*.7)+' '+(y+3)+' '+(x-3)+' '+(y-3),null,'#ffdfa2',4.8);
    path('M19 31Q41 31 '+r+' '+b,null,'#ffc677',4);
    for(let i=0;i<6;i++){
      const u=x-10-i*2.6;
      path('M'+u+' '+(y+2+i*.7)+'l'+(-5-i%3*1.4)+' '+(2+i%4),null,i%2?'#ffe4a4':'#a5532b87',.93);
    }
    paw(r+1,b+.3,2.2);paw(x,y-2,.77);
  }
  function head(sign,look,blink){
    c.save();c.scale(sign,1);
    for(let i of [-1,1]){
      oval(25*i,-50,11,15,'#a75b34',ink,2,.45*i);
      oval(26*i,-51,6.5,9,'#ffb091','#87442e',1,i*.5);
    }
    path('M-34 -29Q-29 -59 0 -58C24 -59 36 -45 35 -31L39 -28L36 -27Q40 -14 14 -11Q-25 -8 -35 -22L-39 -25L-36 -25L-39 -31Z',
      wash(-6,-57,-7,-10,'#ec9b51','#d68140','#aa5c31'),ink,1.9);
    path('M-36 -26Q-32 -42 -21 -37Q-15 -31 -14 -23L-8 -23Q-14 -15 -3 -12Q-27 -11 -35 -22L-39 -25Z','#ffdfab');
    path('M-26 -43L-23 -40 M-20 -43L-18 -40 M-13 -28L-9 -24 M-10 -30L-6 -26 M-26 -29L-23 -26',null,'#fbc47f',1.4);
    group(0,0,0,1,()=>{
      c.translate(4*(1-look),0);c.scale(.76+.24*look,1);c.translate(8*(1-look),0);
      path('M4 -14Q8 -23 9 -30C13 -49 34 -46 36 -34Q49 -31 41 -22Q37 -14 23 -13L8 -12',
        '#fff0c9','#75452c',1.5);
      if(blink)path('M17 -30Q22 -26 27 -30',null,ink,2);
      else{
        oval(22,-31,6.2,7.8,'#542e21','#6c3522',1,-.03);
        oval(23,-33.5,2.55,2.5,'#fffef1');oval(20,-27.5,1,1,'#f8cf8e');
      }
      oval(16,-22,5.5,3,'#f7ae82');
      oval(42,-31,3.4,2.6,'#8a422e');
      path('M39 -25Q48 -27 52 -24 M38 -23Q44 -22 48 -19',null,'#9b5c3e',.92);
      path('M42 -30Q41 -23 35 -25 M32 -15L38 -18',null,ink,1.4);
    })
    // Vermilion postman's cap with a brass wing badge
    group(3,-50,.08,1,()=>{
      path('M-23 -2C-31 -20 -3 -29 17 -21Q32 -15 30 -2L25 3L-20 4Z',
        wash(-15,-21,-14,1,'#ffac77','#e95638','#c53827'),ink,1.8);
      path('M-7 -22Q-20 -17 -18 -8 M-4 -21Q10 -19 14 -5',null,'#ffae78',1.25);
      oval(0,-23,4,2.5,'#fdaf6e',ink,1.2);
      path('M-23 -4Q-5 -10 30 -4L31 2L-21 4Z','#843c28',ink,1.45);
      path('M-3 2Q25 -2 40 3Q51 9 29 10L2 7Z','#e95636',ink,1.6);
      path('M3 5L40 6',null,'#ffa168',1.2);
      oval(18,-8,6.2,6.2,'#ffc65f','#7c3b26',1.35);
      path('M14 -8L19 -6L22 -10 M9 -11L6 -12 M10 -8L4 -9',null,'#fff5b1',1.35);
    })
    c.restore();
  }
  function pilot(ctx,p,t,size,ready,heavy,sent){
    c=ctx;
    const bank=p.vx/10, dir=bank<-.05?-1:1, fold=p.tuck;
    group(0,0,bank*.35,size,()=>{
      group(0,33,-.13*Math.sin(t*6)+bank*.27,1,()=>{c.translate(0,-33);tail()});
      for(let sign of [-1,1]){
        c.save();c.scale(sign,1);wing(fold,2.6*Math.sin(t*4)+p.lift*10);c.restore();
      }
      oval(0,9,29,43,wash(-30,5,27,5,'#ac592e','#eca360','#ffce89','#b26132'),ink,1.9);
      path('M-18 29L-15 35M-11 35L-9 40 M6 37L3 43 M21 33L16 38',null,'#955336',1.3);
      path('M-24 -16L19 40 M24 -16L-18 40',null,'#77422c',8);
      path('M-24 -16L19 40 M24 -16L-18 40',null,'#c1793e',4.5);
      path('M-29 -21Q-23 -31 23 -21Q36 -11 24 -5Q-11 3 -29 -12Z',
        '#3f8c78','#3c5d4c',1.8);
      group(-22,-14,.14*Math.sin(t*8),1,()=>{
        path('M3 -3Q-11 17 -25 15T-53 23L-43 30L-54 36C-36 28 -16 48 3 6Z',
          wash(-16,7,-18,40,'#76bb90','#3a927b','#3b746c'),'#395f4a',1.7);
        path('M-35 17L-30 31 M-39 18L-34 30',null,'#f8edbc',2.4);
      })
      group(0,2+3*fold,.05*dir,1,()=>head(dir,ready?1:Math.min(1,.38+Math.abs(bank)),t%3.9<.095));
      if(!sent)group(0,16,-.115-.05*Math.sin(t*3),1,()=>{
        box(-29,-16,59,39,7,'#98552b',ink,1.7);
        if(heavy)parcel();
        else {
          note();
          for(let i of [-19,19]) {
            box(i-2.8,-17,5.6,37,2,'#ad6434',ink,.95);
            path('M'+(i-1)+' -15v23',null,'#f4bc7c',.9);
            box(i-3.6,7,7.2,6,1.5,null,'#ffcf68',1.8);
          }
        }
      });
    })
    c=null;
  }
  function canopy(x,y,r,bases,seed) {
    const rand=rng(seed);
    group(x,y,rand()*.5-.25,r/100,()=>{
      const p=new Path2D();p.moveTo(-93,0);
      for(let i=0;i<13;i++){
        const a=PI+i*tau/13,u=a+tau/26,v=a+tau/13,l=103+rand()*22;
        p.quadraticCurveTo(Math.cos(u)*l,Math.sin(u)*l,Math.cos(v)*93,Math.sin(v)*93);
      }
      p.closePath();paint(p,wash(35,-84,-28,90,...bases),'#59603fb3',2.2);
      c.save();c.clip(p);
      for(let i=0;i<32;i++){
        const x=rand()*202-101,y=rand()*194-105;
        oval(x,y,9+rand()*20,10+rand()*12,y>20?'#425c3910':'#fff2a625',null,0,rand()*2);
        if(i%2===0)group(x,y,rand()*3,1,()=>{
          path('M0 0Q1 -11 13 -10Q12 -1 0 0 M-4 0Q-1 -15 -11 -16Q-15 -9 -4 0',
            i%4===0?'#45542630':'#ffeda365');
        });
      }
      path('M-24 -73Q-6 -87 6 -76Q32 -95 39 -72 M-82 -19Q-80 -46 -69 -39',null,'#fff6bd70',3.5);
      c.restore();
    })
  }
  const palettes=[
    ['#e6df8a','#b6c379','#75965b'],['#c5db9b','#89b582','#4b8268'],
    ['#f5db86','#dca356','#af7150'],['#bbd4a3','#76a886','#507962']
  ];
  function bark(x,y,w,h,seed) {
    const rand=rng(seed);
    group(x,y,0,1,()=>{
      c.scale(w/200,h/640);
      const outline=new Path2D('M-78 0Q-44 38 -59 179Q-55 284 -68 463C-76 548 -58 554 -103 618L-100 630L-66 623Q-32 652 -18 630Q14 627 24 637L61 617L87 627L105 613Q65 569 63 446C42 282 80 62 71 0Z');
      paint(outline,wash(-78,0,73,2,'#815538','#a87350','#cd9561','#e3af72','#bf804d'),ink,2.8);
      c.save();c.clip(outline);
      for(let i=0;i<42;i++){
        const x=rand()*155-80,y=rand()*730-100;
        const length=rand()*130+44;
        group(x,y,0,1,()=>{
          path('M0 0q-9 25 -4 52t-3 '+length,null,i%2?'#7442245e':'#ffdf9568',rand()*4+.65);
          path('M4 3q-5 28 -5 37',null,'#6f452355',1.35);
        })
      }
      for(let i=0;i<2;i++){
        const u=rand()*65-32,v=180+rand()*360;
        for(let n=0;n<3;n++)oval(u,v,6+6*n,10+8.2*n,'#98553252','#77432688',1.6,.1);
      }
      path('M-72 635Q-26 593 -31 528 M28 604Q49 554 31 506',null,'#70463688',4);
      c.restore();
    })
  }
  const cache=new Map();
  function cached(id,draw){if(!cache.has(id))cache.set(id,draw());return cache.get(id)}
  function oak(style,short){
    return cached('oak'+style+short,()=>sheet(460,short?426:900,()=>{
      const bottom=c.canvas.height, seed=style*13+5;
      if(!short){
        path('M142 530C143 379 72 422 30 294L56 265Q79 347 164 365L293 289Q385 262 371 188L414 182Q423 321 305 361L198 490',
          wash(60,280,70,400,'#845133','#cc8c57','#99623f'),ink,3);
      }
      bark(230,short?81:157,short?253:295,bottom-(short?84:160),seed);
      canopy(155,short?205:230,152,palettes[(style+1)%4],seed+2);
      canopy(325,short?161:183,130,palettes[style%4],seed);
      canopy(212,122,124,palettes[style%4],seed+6);
      if(!short){
        canopy(68,316,64,palettes[style%4],seed+4);
        canopy(363,290,73,palettes[style%4],seed+7);
        if(seed%3!==0)for(let i=0;i<3;i++)group(146+i*5,616-i*24,.22,.9-i*.13,()=>{
          path('M-20 0Q-12 -15 34 -15Q58 4 20 14Q-20 19 -20 0','#ffcc7d',ink,2.4);
          oval(10,2,29,9,'#fff1c4',ink,1.5);
        })
      }
    }))
  }
  function hollow(r,h,y){
    // Transparent carved opening. Centre is (300, 520) at 40 px/m.
    return cached('cavity'+r+'x'+h+'y'+y,()=>sheet(600,520+Math.ceil(y*40),()=>{
      const height=c.canvas.height;
      bark(300,137,762,height-138,18);
      const a=r*40,b=h*40;
      for(const [d,color] of [[41,'#a0633a'],[32,'#e4a96b'],[20,'#f5c789'],[10,'#774029'],[2,'#482f24']])
        oval(300,520,a+d,b+d,color,'#754329',2.8);
      c.globalCompositeOperation='destination-out';
      oval(300,520,a,b,'black');c.globalCompositeOperation='source-over';
      c.setLineDash([13,9]);oval(300,520,a+4,b+4,null,'#fff1ac',5);c.setLineDash([]);
      for(let i=0;i<7;i++){
        const x=300+(i-3)*38;
        group(x,520-b-62+(i-3)**2*3.5,i*.11-.32,1,()=>{
          path('M-17 0L0 29L17 0Z',i%2?'#f9da90':'#459283','#6c5637',2)
        })
      }
      canopy(155,148,141,palettes[1],75);canopy(442,156,141,palettes[0],71);
      canopy(293,128,121,palettes[1],73);
    }))
  }
  function building() {
    return cached('home',()=>sheet(550,770,()=>{
      bark(275,50,355,736,29);
      canopy(118,160,116,palettes[0],37);canopy(423,137,120,palettes[1],54);
      box(91,254,373,281,11,wash(99,350,440,370,'#bf7b49','#f8c982','#e9ad66'),ink,3);
      for(let i=0;i<8;i++)path('M93 '+(290+i*32)+'h368',null,'#9257319c',2.5);
      path('M66 321Q164 246 275 125Q348 225 492 310L460 333L272 185L94 341Z','#824c2e',ink,4);
      path('M51 304C117 259 208 172 265 99Q274 88 286 98Q355 192 509 293Q511 326 478 324Q354 238 275 155Q170 278 82 329Q52 330 51 304Z',
        wash(65,260,464,260,'#b73f2e','#e27249','#f59356','#c3422f'),ink,4);
      path('M72 301Q171 241 273 116Q362 218 483 302',null,'#ffbc6f',6);
      oval(275,252,38,38,'#fff0b8',ink,6);
      path('M275 218V284 M242 252H308',null,'#985531',6);
      for(const x of [150,398]){
        box(x-36,353,72,98,18,'#f2cd78',ink,5);
        path('M'+x+' 354v92m-36 -46h72',null,'#966240',5);
        box(x-44,441,88,18,4,'#559478',ink,3);
      }
      box(39,517,470,47,15,'#b36b42',ink,4);
      box(28,510,488,31,12,'#f8c781',ink,4);
      for(let x=76;x<=480;x+=84)path('M'+x+' 514l-7 23',null,'#73442e',2.2);
      group(275,444,0,1,()=>{
        box(-64,-116,128,181,12,wash(-64,0,63,0,'#a93027','#f45538','#d8402a'),ink,4);
        box(-80,-126,160,36,13,'#ed6942',ink,4);
        path('M-71 -126Q0 -207 71 -126Z','#ef633d',ink,4);
        oval(0,-163,13,9,'#f7b951',ink,3);
        path('M-60 -108H50',null,'#ffaf6d',5);
        box(-50,-71,100,26,5,'#ffc862',ink,3);box(-40,-64,80,13,4,'#563126');
        group(0,2,0,1.32,note);
        box(-72,45,144,22,8,'#fb744b',ink,3);
      })
    }))
  }
  function badge(){
    return cached('stamp',()=>sheet(160,160,()=>{
      group(80,80,.12,1,()=>{
        box(-57,-62,114,124,10,'#fff1c9','#934e29',4);
        c.setLineDash([2,10]);box(-50,-54,100,108,7,null,'#af6a2c',3.6);c.setLineDash([]);
        box(-43,-47,86,94,4,wash(0,-42,0,47,'#ffdc65','#fda137'),'#a45528',2);
        path('M-25 24Q19 16 23 -31M-15 19Q-36 -20 22 -31Q30 15 -15 19Z','#fff7c6','#9d582e',3);
        path('M-22 27L13 -18 M-6 5L-6 -9 M-9 11L7 9',null,'#b36a31',3.5)
      });
    }))
  }
  function letter(ctx,x,y,a,s,heavy){
    c=ctx;group(x,y,a,s,heavy?parcel:note);c=null;
  }
  function grain() {
    return cached('paper',()=>sheet(192,192,()=>{
      const rand=rng(9),img=c.createImageData(192,192);
      for(let i=0;i<img.data.length;i+=4){
        const grey=rand()>.49?255:60;
        img.data.set([grey,grey,grey,Math.floor(rand()*10)],i)
      }
      c.putImageData(img,0,0);
      for(let i=0;i<1100;i++){
        const x=rand()*192,y=rand()*192;
        path('M'+x+' '+y+'l'+(rand()*7-3)+' '+(rand()*7-4),null,'#8764400d',.65)
      }
    }))
  }
  return {pilot,oak,hollow,building,badge,letter,grain,rng};
})();
