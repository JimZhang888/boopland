/* The workshop, swatches and album use the same drawn sweets. */
const CandyArt = (() => {
  'use strict';
  const pi=Math.PI, tau=2*pi, cream='#fff8da', ink='#765138';
  const coats = [
    ['#f28a8e','#e85a67','#ffc9ab','#aa544d'],
    ['#ffc564','#ef8b36','#ffe799','#b37036'],
    ['#94c685','#51a27d','#d6eb92','#557f58'],
    ['#80c6d6','#519dbf','#bce7e1','#496f8b'],
    ['#bfa4d9','#966fba','#f6bbd3','#765886'],
    ['#f08b8b','#f9c353','#8ac896','#77bad8','#bc8acb','#96614b']
  ];
  const random = n => Math.abs(Math.sin(n*163.3+3.71)*15153.7)%1;
  const clamp = x => Math.min(1,Math.max(0,x));
  const mix = (a,b,t) => a+(b-a)*t;
  let g;
  function set(canvas) {
    g=canvas.getContext('2d');g.lineCap=g.lineJoin='round';
  }
  function offscreen(width,height,draw) {
    const old=g, canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;set(canvas);draw();g=old;
    return canvas;
  }
  function at(x,y,angle,draw,sx=1,sy=sx) {
    g.save();g.translate(x,y);g.rotate(angle);g.scale(sx,sy);draw();g.restore();
  }
  function path(p,fill,edge,width=1.8) {
    if (typeof p==='string') p=new Path2D(p);
    if (fill) {g.fillStyle=fill;g.fill(p)}
    if (edge) {g.strokeStyle=edge;g.lineWidth=width;g.stroke(p)}
    return p;
  }
  function oval(x,y,a,b,fill,edge,w,angle=0) {
    const p=new Path2D();p.ellipse(x,y,a,b,angle,0,tau);return path(p,fill,edge,w);
  }
  const dot = (x,y,r,fill,edge,w) => oval(x,y,r,r,fill,edge,w);
  const line = (p,color=ink,w) => path(p,null,color,w);
  function grad(y1,y2,...stops) {
    const grad=g.createLinearGradient(0,y1,0,y2);
    stops.forEach((col,i)=>grad.addColorStop(i/(stops.length-1),col));return grad;
  }
  function shade(x,y,w,h,a=.21) {
    at(x,y,0,()=>{
      const fill=g.createRadialGradient(0,0,0,0,0,1);
      fill.addColorStop(0,'#764124');fill.addColorStop(.6,'#975538a8');fill.addColorStop(1,'#87543a00');
      g.globalAlpha*=a;dot(0,0,1,fill);
    },w,h);
  }
  const texture=offscreen(244,244,()=>{
    const data=g.createImageData(244,244);
    for(let i=0;i<data.data.length;i+=4){
      const value=random(i);
      data.data[i]=value>.54?255:65;
      data.data[i+1]=value>.54?253:31;
      data.data[i+2]=value>.54?235:22;
      data.data[i+3]=Math.floor(Math.abs(value-.54)*47);
    }
    g.putImageData(data,0,0);
    for(let i=0;i<330;i++)oval(random(i)*244,random(i+88)*244,1+random(i+8)*2,.55,i%3?'#fffdf332':'#75371318',null,0,i);
  });
  function textureOn(p,x,y,width,height,alpha=1) {
    g.save();g.clip(p);g.globalAlpha*=alpha;
    g.fillStyle=g.createPattern(texture,'repeat');g.fillRect(x,y,width,height);g.restore();
  }
  function spark(x,y,s,angle=0,c='#ffe080'){
    at(x,y,angle,()=>path('M0 -15Q2 -2 11 0Q2 2 0 15Q-2 2 -11 0Q-2 -2 0 -15Z',c,'#c77a31',1.4),s);
  }
  function glint(x,y,r) {
    oval(x,y,r,r*.48,'#fffce9d8',null,0,-.67);
    dot(x+r*1.45,y-r*.86,r*.34,'#fffde6f0');
  }
  function leaf(x,y,angle,s=1) {
    at(x,y,angle,()=>{
      path('M0 1Q-14 -18 2 -35Q20 -18 0 1Z','#9dbf63','#698742',2.1);
      line('M0 0Q3 -10 1 -26M2 -12l-6 -7M2 -17l5 -6','#6e914c',1.7);
    },s);
  }
  function eyes(d,y,s,flip,beak=false) {
    at(0,y,0,()=>{
      for(const k of [-1,1]){
        oval(k*(d+9),11,10,5,'#ec8475c7');
        if(flip&&k===1)line('M'+(d-6)+' 3q6 -9 12 -1','#5f3b2b',3.7);
        else{oval(k*d,0,4.8,6.3,'#543629');dot(k*d-1.2,-2,1.9,'#fffce1')}
      }
      if(beak)path('M-10 4Q0 -4 10 4Q5 16 0 14Q-6 14 -10 4Z','#f8a149','#b67237');
      else {
        path('M-5 4Q0 0 5 4Q0 13 -5 4Z','#67412f','#67412f');
        line('M-9 11Q-5 17 0 8Q5 17 9 11','#66412f',2.4);
      }
    },s);
  }
  function picture(n,flip) {
    const dark='#493d39', white='#fffbe8',gold='#f2aa53';
    switch(n) {
    case 0:
      for(const k of [-1,1]){
        dot(k*36,-35,17,dark);dot(k*36,-35,10,'#77584f');
      }
      path('M-55 1C-51 -32 -30 -46 0 -46C39 -46 54 -21 55 3C64 62 -62 60 -55 1Z',white,'#b88762',2.2);
      for(const k of [-1,1]){
        oval(k*24,-2,13.6,18,dark,null,0,-k*.57);
        if(flip&&k>0)line('M17 0Q23 -8 29 -1',white,3.2);
        else {dot(k*21,-4,5.3,white);dot(k*21,-2,3.6,'#311f1b');dot(k*21-2,-5,1.6,white)}
        oval(k*35,15,8,4,'#f29a8a');
      }
      path('M-7 5Q0 1 7 5Q0 16 -7 5Z',dark,dark);
      line('M-10 15Q-5 21 0 11Q5 21 10 15',dark,2.9);
      break;
    case 1:
      for(const k of [-1,1]){
        oval(k*20,-32,14,31,white,'#bb896f',2.4,k*.2);
        oval(k*21,-35,7,21,'#ffb09e',null,0,k*.2);
      }
      oval(0,11,49,39,white,'#b78765',2.3);
      eyes(18,9,1,flip);
      break;
    case 2:
      path('M-49 -7Q-54 -50 -42 -50L-18 -35Q1 -41 17 -35L39 -49Q52 -55 49 -7C86 70 -81 67 -49 -7Z','#f8bf73','#ad7140',2.6);
      for(const k of [-1,1]){
        at(0,0,0,()=>{
          path('M-42 -17L-41 -42L-25 -29Z','#ed8c74');
          line('M-54 -2l12 4M-54 9l9 2','#b87241',5);
          line('M-36 14l-21 5M-35 20l-17 8','#915e37',2);
        },k,1);
      }
      for(let i=-1;i<=1;i++)oval(i*13,-26,3.6,i?7:11,'#cf7537',null,0,i*.19);
      oval(0,16,20,12,white);eyes(20,5,1,flip);
      break;
    case 3:
      path('M-54 5C-55 -25 -29 -45 -10 -42Q-25 -63 1 -51Q19 -65 16 -42C38 -41 55 -18 54 7C50 67 -52 66 -54 5Z','#ffda66','#c38b33',2.2);
      eyes(19,-2,1.12,flip,true);glint(-29,-24,9);
      break;
    case 4:
      for(let i=0;i<7;i++)at(0,0,tau*i/7,()=>{
        path('M0 -8C-21 -14 -30 -57 -2 -59C24 -60 22 -21 0 -8Z','#ffe883','#dc9f3e',2);
        line('M-12 -39Q-14 -50 -4 -52','#fff9c0',4);
      });
      dot(0,0,24,'#f8b74b','#db8736',2.4);eyes(11,-3,.69,flip);
      break;
    case 5:
      path('M0 52C-16 45 -58 13 -56 -16C-55 -45 -18 -54 0 -33C17 -55 55 -47 55 -15Q55 17 0 52Z','#ed6d6c','#b54f42',2.5);
      for(let i=-1;i<=1;i++){
        oval(i*21,-15,2.6,5,cream,null,0,i*.24);
        oval(i*16,6,2.6,5,cream,null,0,i*.22);
      }
      oval(0,25,2.6,5,cream);glint(-31,-28,9);
      leaf(0,-33,.92,1);leaf(1,-33,-.57,.85);
      break;
    case 6:
      path('M-59 -19Q0 -26 59 -19C59 69 -58 69 -59 -19Z','#86ba6f','#5e8b4f',2.4);
      path('M-51 -17Q0 -22 51 -17C47 56 -48 56 -51 -17Z','#fbf4bd');
      path('M-46 -18Q0 -24 46 -18C39 47 -41 47 -46 -18Z','#f67e78');
      for(let i=-1;i<=1;i++)oval(i*22,-4,3.4,5.5,dark,null,0,-i*.31);
      for(let i of [-1,1])oval(i*11,12,3,5,dark,null,0,-i*.18);
      dot(32,-40,5,'#ed7562');dot(15,-49,4,'#ed7562');glint(-30,-10,6);
      break;
    case 7:
      dot(0,0,56,'#ffbb49','#be7931',2);dot(0,0,49,white);
      for(let i=0;i<8;i++)at(0,0,tau*i/8,()=>{
        path('M-2 -8 -15 -38Q-17 -46 0 -46Q18 -46 15 -38L3 -8Z',i%2?'#ffb445':'#ff9841');
        line('M1 -38L0 -28','#ffd284',3);
      });dot(0,0,4,'#f6a137');break;
    case 8:
      path('M-47 -2Q-49 -49 -39 -51L-16 -32Q0 -38 16 -32L38 -51Q48 -48 47 -2L60 14Q16 50 0 48Q-17 48 -60 14Z','#f59251','#a85b3b',2.5);
      path('M-56 14Q-20 -2 0 26Q21 -3 56 14Q1 79 -56 14Z',white);
      for(const k of [-1,1])at(0,0,0,()=>path('M-41 -17L-39 -43L-24 -28Z','#844b37'),k,1);
      eyes(21,5,1.1,flip);
      break;
    case 9:
      path('M-19 -25Q10 -57 34 -27L14 -7 30 9Q17 49 -12 34Z','#efad4b','#b67138',2);
      path('M17 0Q41 -37 55 -22L47 0Q65 35 37 27L17 9Z','#faac50','#bd7031',2);
      oval(-11,0,44,34,'#f68855','#c3623b',2.4);
      path('M-1 -7Q35 -12 13 12Q2 21 -1 -7Z','#ffcc71','#cc6e34');
      dot(-33,-5,9,white);dot(-35,-5,5,dark);dot(-36,-7,2,white);
      line('M-50 8Q-45 13 -39 8','#ad5535',2.5);
      dot(-41,-37,6,'#b3e2e4','#74b2b6');dot(-26,-49,4,'#b3e2e4');
      break;
    case 10:
      path('M0 -59Q8 -59 21 -25L54 -21Q66 -18 37 10L39 42Q39 56 0 35Q-44 56 -39 40L-34 10Q-71 -21 -53 -21L-18 -25Q-9 -59 0 -59Z','#ffda64','#c88a39',2.3);
      eyes(14,-1,1,flip);glint(-36,-15,6);break;
    case 11:
      line('M-28 15Q-2 -9 8 -49Q11 -1 27 24','#62834c',5);
      leaf(7,-44,-1.96,1.24);
      for(let i of [-1,1]){dot(i*26,i*7+18,24,'#e96164','#b74e41',2.4);glint(i*26-9,9+i*7,8)}
      break;
    default:
      line('M-20 -15C-17 -47 29 -42 21 -10C19 0 0 2 0 16','#bd8055',11);
      dot(0,34,6.5,'#bd8055');
    }
    if(flip){spark(41,-37,1.45,-.13,'#fffbe6');spark(-42,34,1.15,.05,'#fffbe6');spark(-56,15,.67)}
  }
  const faces=new Map();
  function face(core,coat,flip=false) {
    const key=core+'-'+coat+'-'+Number(flip);
    if(!faces.has(key))faces.set(key,offscreen(256,256,()=>{
      g.translate(128,128);g.scale(1.2,1.2);
      const colors=coats[coat], edge=colors.at(-1);
      const disk=dot(0,0,99,grad(-100,100,colors[2],colors[0],colors[1]),edge,2.4);
      for(let j=0;j<18;j++)at(0,0,j*tau/18,()=>{
        path('M-8 -97Q-5 -91 -1 -79L8 -79L3 -97Z',coat===5?colors[j%5]:(j%2?'#fff8dcce':colors[1]));
        line('M7 -95L11 -84','#fffce58f',2.3);
      });
      dot(0,0,82,'#ffefd2',edge,1.9);
      dot(0,0,76,flip?grad(-76,76,'#ffbf5a','#ffeaa1','#ffca5b'):grad(-76,76,'#ffe7bb','#fffce5','#fff5d7'),'#e5bc7a',1.8);
      if(flip)dot(0,0,68,null,'#fff6bb',3.6);
      picture(core,flip);
      for(let i=0;i<50;i++){
        const a=i*7.23,r=64+random(i)*28;
        dot(Math.cos(a)*r,Math.sin(a)*r,random(i+7)*1.9+.4,i%3?'#fffdebae':'#aa6b4537');
      }
      line('M-78 -40Q-67 -67 -42 -77M-33 -80L-26 -83','#fffde7ea',4.4);
      textureOn(disk,-110,-110,220,220,1.3);
    }));
    return faces.get(key);
  }
  function slice(x,y,r,angle,core,coat,flip=false,sy=.94,thickness=0) {
    const colors=coats[coat];
    at(x,y,angle,()=>{
      const depth=.17+.12*thickness+.3*(1-sy);
      oval(0,depth,1,sy,colors[1],colors.at(-1),.027);
      for(let j=0;j<9;j++) {
        const t=.32+j*.316;
        line('M'+Math.cos(t)+' '+(sy*Math.sin(t))+'l-.02 '+(depth*.8),'#fff2ca81',.056);
      }
      g.drawImage(face(core,coat,flip),-1.07,-1.07*sy,2.14,2.14*sy);
    },r);
  }
  // A stripe follows the curvature of the log. Its phase is tied to finger travel.
  function stripes(length,r,coat,turn,flat=false) {
    const p=coats[coat], pitch=(r<40?30:flat?72:Math.max(54,Math.min(111,1.04*r+28)))*(coat===5?.82:1);
    const twist=flat?.13:.58;
    const curve=(x,dx) => flat ? 'M'+x+' '+(-r)+'l'+dx+' '+(2*r) :
      'M'+x+' '+(-r)+'c'+(.72*dx)+' '+(.4*r)+' '+(-.04*dx)+' '+(1.4*r)+' '+dx+' '+(2*r);
    for(let j=-12;j<=12;j++){
      const x=j*pitch+(turn%5)*pitch-r*twist/2;
      if(x < -length/2-pitch*2-r || x > length/2+pitch*2+r)continue;
      const swatch=coat===5?p[(j+15)%5]:p[1];
      line(curve(x,r*twist),swatch,pitch*(coat===5?.83:.55));
      line(curve(x+pitch*.1,r*twist),p[2]+'65',pitch*.14);
      line(curve(x+pitch*.4,r*twist),cream,pitch*.25);
      line(curve(x+pitch*.64,r*twist),'#fffbe4d0',pitch*.055);
    }
  }
  function sheet(length,r,coat,f) {
    const p=coats[coat], w=length*.5+r*.52, h=r*(.76+.55*(1-f));
    const body=new Path2D('M'+(-w)+' 0Q-4 -37 '+w+' 0l39 '+(h-18)+'q5 13 -20 17Q0 '+(h+6)+' '+(-w+58)+' '+h+'q-16 0 -18 -15Z');
    at(-3,8,0,()=>path(body,p[3]+'be','#876044',1.7));
    path(body,p[0],p.at(-1),2);
    g.save();g.clip(body);at(0,h/2,0,()=>stripes(length+r*2.4,h*.8,coat,0,true));
    path(body,grad(0,h,'#63232368','#ffd6a10d','#fff6b736'));
    textureOn(body,-w-2,-60,w*2+100,h+72);
    line('M'+(-w+48)+' '+(h-8)+'Q0 '+h+' '+(w+29)+' '+(h-8),'#fffceb9c',4);
    g.restore();
  }
  function rod(length,r,coat,turn,wrapped=1,core=-1,spin=turn*1.25) {
    const w=length/2, p=coats[coat], edge=p.at(-1), rx=r*.57;
    const body=new Path2D('M'+(-w)+' '+(-r)+'Q0 '+(-1.035*r)+' '+w+' '+(-r)+'V'+r+'Q0 '+(1.024*r)+' '+(-w)+' '+r+'C'+(-w-1.36*rx)+' '+r+' '+(-w-1.31*rx)+' '+(-r)+' '+(-w)+' '+(-r)+'Z');
    const coverY=(1-wrapped*2.12)*r;
    path(body,grad(-r,r,'#ffe0a0','#fffce5','#ffecc4','#e2af70'),wrapped>.97?edge:'#be854b',2.4);
    g.save();g.clip(body);
    const stretch=w+rx+22;
    for(let j=0;j<24;j++){
      const yy=(random(j)-.5)*r*2,x=(random(j+13)-.7)*length;
      line('M'+x+' '+yy+'q'+r+' '+(random(j+4)*15-8)+' '+(r*1.75)+' -3',j%2?'#a5502625':'#fffdf07e',.8+random(j+7)*3);
    }
    if(wrapped>0) {
      const seam='M'+(-stretch)+' '+(coverY-5)+'Q0 '+(coverY+r*.12)+' '+stretch+' '+(coverY-3);
      const cover=path(seam+'V'+(r+1)+'H'+(-stretch)+'Z',p[0]);
      g.save();g.clip(cover);stripes(length+r*2,r,coat,turn);
      g.restore();
      if(wrapped<1){
        line(seam,edge,3);
        at(0,5,0,()=>line(seam,'#fff7ccbd',4));
      }
    }
    path(body,grad(-r,r,'#68291926','#fffadd57','#fffdec12','#bc63301c','#79352755'));
    line('M'+(-w-r*.3)+' '+(-r*.65)+'Q'+(-w*.4)+' '+(-r*.79)+' '+(w-r*.1)+' '+(-r*.72),'#fffbd8a1',Math.max(3,r*.085));
    line('M'+(-w+r*.05)+' '+(-r*.52)+'l'+(length*.31)+' -2','#fffce5ad',r*.035);
    line('M'+(-w-r*.2)+' '+(r*.79)+'Q0 '+(.94*r)+' '+w+' '+(.84*r),'#a5513348',2.3);
    for(let i=0;i<74;i++){
      const x=(random(i+234)-.55)*length,y=(random(i+988)-.5)*2*r;
      oval(x,y,1+random(i)*3.8,1,i%3?'#fffdeaa9':'#9a4b2d55',null,0,-.21);
    }
    textureOn(body,-stretch,-r-5,2*stretch,2*r+10,1.15);
    g.restore();
    path(body,null,wrapped>.98?edge:'#b77f46',2.2);
    if(core>=0) {
      g.drawImage(face(core,coat),w-rx*1.08,-r*1.08,rx*2.16,r*2.16);
    } else {
      const cap=oval(w,0,rx,r,grad(-r,r,'#fff6ce','#ffdda0','#eeb675'),'#ae7044',2);
      g.save();g.clip(cap);
      if(wrapped>0) {
        const layer=g.createLinearGradient(0,-r,0,r);layer.addColorStop(0,p[2]);layer.addColorStop(1,p[1]);
        g.fillStyle=layer;g.fillRect(w-rx,coverY,rx*2,r*2.3);
      }
      g.restore();
      oval(w,0,rx*.84,r*.85,grad(-r,r,'#ffdf9d','#fffae4','#ffdc9c'),'#bf8051',1.8);
      at(w,0,0,()=>{
        for(let i=0;i<21;i++)at(0,0,i*tau/21,()=>oval(0,69,2.9,4.5,'#ce855e9e'));
        at(0,0,spin,()=>picture(-1,false),1.04);
      },rx*.01,r*.01);
      at(w,0,0,()=>line('M-74 -16 Q-66 -69 -17 -74','#fffce6b0',6),rx*.01,r*.01);
      textureOn(cap,w-rx,-r,rx*2,2*r);
    }
  }
  function icon(canvas,coat,core) {
    const old=g;set(canvas);g.clearRect(0,0,canvas.width,canvas.height);
    if(core===undefined) at(64,61,.37,()=>{shade(0,27,52,19);rod(54,33,coat,.05,1,-1);oval(27,0,13.5,25,cream);oval(28,0,9,17,coats[coat][0]);oval(28,0,4,9,cream)});
    else at(canvas.width/2,canvas.height/2,0,()=>slice(0,-5,91,-.06,core,coat),canvas.width/210);
    g=old;
  }
  function blade(x,y,angle,size) {
    at(x,y,angle,()=>{
      const steel=path('M-69 -58Q-65 -69 -55 -69L61 -69Q73 -68 72 -58L69 -15Q63 -3 51 -3Q-2 3 -69 -2Z',grad(-70,0,'#fffef4','#b6cfce','#e6eeea','#fafdf0'),'#647676',2.2);
      path('M-51 -66L-8 -66L-46 -11L-65 -11L-65 -40Z','#faf9e9a0');
      path('M10 -65L18 -65L-19 -10L-25 -10Z','#fffdecae');
      path('M-67 -12Q5 -9 66 -14L57 -6Q8 0 -67 -4Z','#fffff5');
      line('M-68 -12Q2 -8 68 -15','#869da0',1.7);
      line('M-59 -63Q-8 -62 62 -63','#fffdea',3.1);
      dot(-56,-55,5,'#a4aca7','#69817c',1.5);
      line('M-59 -56q2 -4 6 -2','#f5fcf5',1.6);
      textureOn(steel,-70,-70,150,74);
      at(60,-56,-.07,()=>{
        const handle=path('M7 -13Q46 -11 93 -16Q110 -16 110 -1Q111 15 94 16Q68 11 7 13Z',grad(-15,16,'#eeb476','#d28d53','#bb6e41','#924930'),'#77442d',2.2);
        line('M18 -7Q54 -4 91 -10M50 -3l31 -2','#f9cc8b8c',2);
        line('M55 7Q76 3 94 8','#713c2f68',1.8);
        path('M-5 -13Q4 -17 15 -14V14L-5 13Z',grad(-14,14,'#fff8bd','#edb965','#ac6c39'),'#825b38',2);
        textureOn(handle,0,-16,120,32);
        for(let j of [32,89]){dot(j,0,5,'#f4d595','#81563c',1.9);dot(j-1,-1.4,2,'#fff9d5')}
      });
    },size);
  }
  let boardCache;
  function wood(h) {
    if(!boardCache || boardCache.height!==2*(h+66)){
      boardCache=offscreen(1600,2*(h+66),()=>{
        g.scale(2,2);g.translate(400,h/2+28);
        const b=h/2;
        const plank=new Path2D('M-304 '+(-b)+'Q5 '+(-b-5)+' 307 '+(-b)+'Q369 '+(-b)+' 370 '+(-b+63)+'L371 '+(b-60)+'Q374 '+b+' 310 '+b+'Q0 '+(b+3)+' -311 '+b+'Q-370 '+b+' -370 '+(b-60)+'Q-373 3 -369 '+(-b+61)+'Q-369 '+(-b)+' -304 '+(-b)+'Z');
        g.save();g.shadowColor='#81512c42';g.shadowBlur=23;g.shadowOffsetY=15;g.translate(0,13);path(plank,'#ce9762','#ae794c',2.2);g.restore();
        path(plank,grad(-b,b,'#f9e4bd','#fff0ca','#f8d8a7'),'#ad7c50',2.4);
        g.save();g.clip(plank);
        for(let j=0;j<h*.48;j++){
          const y=h*(random(j)-.5),x=random(j+77)*1050-680,l=26+random(j+31)*420;
          line('M'+x+' '+y+'q'+l*.65+' '+(random(j+113)-.5)*16+' '+l+' '+(random(j+20)-.5)*8,j%3?'#ba713018':'#fffdf56b',.65+random(j+100)*2);
        }
        for(let k=0;k<5;k++)at(random(k+18)*620-320,h*(random(k)-.5),-.04,()=>{
          for(let j=1;j<4;j++)oval(0,0,24*j+4,3*j,null,'#bd7f3a26',1.5);
        });
        g.restore();
        at(0,1,0,()=>line(plank,'#fffbe197',5),.985,.982);
        at(0,0,0,()=>line(plank,'#bf864e80',2.5),.93,1-49/h);
        at(0,3,0,()=>line(plank,'#fff9d986',2.5),.93,1-49/h);
        for(let j=0;j<20;j++) {
          const x=-272+j*28.6;
          line('M'+x+' '+(b-29)+'v'+(j%5?-7:-14),'#b579426e',1.7);
        }
        textureOn(plank,-375,-b-10,750,h+20,1.05);
      });
    }
    g.drawImage(boardCache,0,-28,800,h+66);
  }
  function platter(w,h) {
    const rim=new Path2D();rim.roundRect(-w/2,-h/2,w,h,Math.min(w,h)*.3);
    at(0,9,0,()=>path(rim,'#96b7ab','#708e81',2.3));
    path(rim,grad(-h/2,h/2,'#fffef7','#edf8ef','#dbe9e2'),'#6c948c',2.6);
    at(0,0,0,()=>line(rim,'#e4a451',3),1-16/w,1-16/h);
    at(0,0,0,()=>line(rim,'#58988b',3.5),1-36/w,1-36/h);
    at(0,0,0,()=>path(rim,grad(-h/2,h/2,'#cbded9','#fffbea','#fff9e6'),'#adc9bc',2),1-70/w,1-70/h);
    for(let i of [-1,1])for(let j=-1;j<=1;j++)at(j*98,(h/2-23)*i,.3,()=>{
      dot(0,0,15,'#f5f8ea');
      for(let k=0;k<5;k++)at(0,0,k*tau/5,()=>oval(0,7,3.8,5.5,'#80ad9e'));
      dot(0,0,4,'#e8ac51');
      for(let j of [-1,1])oval(j*23,-2,7,3,'#88ae9a',null,0,j*.2);
    });
    textureOn(rim,-w/2,-h/2,w,h,.78);
  }
  return {set,at,path,line,oval,dot,spark,glint,shade,wood,rod,blade,sheet,slice,icon,platter,coats,textureOn,random,clamp,mix};
})();
