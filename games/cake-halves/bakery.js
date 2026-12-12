/* Hand-drawn pieces are painted once per order. The animation moves the
   two cached cut-outs, including their separate layers of sponge and jam. */
const Bakery = (() => {
  const TAU=Math.PI*2, ink='#694c3b', ivory='#fff9e9';
  const colors=[
    ['#ffe4d6','#f8b7a6','#d8776a','#f3c27f','#d66957'],
    ['#e7def0','#c8b8db','#987293','#efc991','#955574'],
    ['#cd9674','#ab7054','#794732','#cf9264','#80533c'],
    ['#e4ebbc','#bbce91','#809560','#e7c37e','#869950'],
    ['#ffedac','#f9d679','#d98b46','#f0b466','#e98c48'],
    ['#fff6de','#ffe4bd','#dba76b','#efbc7e','#b64844']
  ];
  let g;
  function local(x,y,a,k,fn){
    g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);fn();g.restore();
  }
  function paint(p,f,s=ink,w=1.7){
    if(f){g.fillStyle=f;g.fill(p)}
    if(s){g.lineWidth=w;g.strokeStyle=s;g.stroke(p)}
    return p;
  }
  function path(d,...args){return paint(new Path2D(d),...args)}
  function oval(x,y,rx,ry,f,s=ink,w=1.7,a=0){
    const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,TAU);return paint(p,f,s,w);
  }
  function gradient(x,y,u,v,...stops){
    const f=g.createLinearGradient(x,y,u,v);
    stops.forEach((s,i)=>f.addColorStop(i/(stops.length-1),s));return f;
  }
  function outline(points){
    const p=new Path2D();
    points.forEach(({x,y},i)=>i?p.lineTo(x,y):p.moveTo(x,y));
    p.closePath();return p;
  }
  function sparkle(x,y,k,tint='#edb454'){
    local(x,y,.09,k,()=>path('M0 -14 Q2 -2 10 0 Q2 2 0 14 Q-2 2 -10 0 Q-2 -2 0 -14Z',tint,'#9f7042',1.4));
  }
  function leaf(x,y,a,k){
    local(x,y,a,k,()=>{
      path('M0 0 Q-6 -10 -3 -20 Q1 -36 22 -40 Q31 -24 22 -12 Q16 -3 0 0Z',gradient(2,-7,24,-43,'#829651','#b4c878'),ink,1.55);
      path('M-3 6 Q6 -16 19 -33 M5 -12 L4 -23 M6 -14 L18 -17 M12 -22 L21 -26 M10 -21 L11 -30',null,'#607448',1.3);
      path('M1 -14 Q-1 -28 15 -35',null,'#f8f4bbac',2);
    });
  }
  function strawberry(){
    oval(3,5,34,39,'#82432135',null);
    path('M-31 -7 C-35 -32 -18 -39 -1 -36 C25 -38 38 -23 32 0 Q26 30 5 41 C-8 49 -29 17 -31 -7Z',
      gradient(-20,-34,21,35,'#ffad83','#ed695c','#c0413b'), '#703f32',2.3);
    path('M-31 -7 Q-29 13 -10 32 Q-21 12 -20 -5 Q-19 -20 4 -33 Q-26 -39 -31 -7','#fff1c732',null);
    path('M-24 -4 Q-26 -16 -17 -20 M-22 5 L-21 8',null,'#fff1dd',4.6);
    path('M6 36 Q23 25 27 4',null,'#94312e',1.4);
    for(let [x,y] of [[-8,-14],[9,-18],[22,-10],[-15,-1],[1,-3],[15,1],[-8,12],[6,10],[18,14],[0,24],[10,26]]){
      oval(x,y,2.6,3.6,'#ad3f35',null,1,x/50);
      oval(x-.6,y+.9,1.6,2.7,'#ffdfa4',null,1,x/50);
    }
    path('M-3 -34 Q-17 -45 -32 -31 L-17 -29 Q-25 -27 -26 -17 Q-9 -19 -4 -26 Q-9 -18 -2 -12 Q8 -20 6 -28 Q14 -19 25 -19 Q22 -29 15 -31 L29 -33 Q17 -41 6 -36 L6 -44 L0 -46Z','#93a85a',ink,1.8);
    path('M-17 -23 L-1 -31 L-1 -20 M6 -32 L17 -26',null,'#536740',1.45);
  }
  function blue(){
    oval(2,4,18,18,'#683c283e',null);
    oval(0,0,18,17,gradient(-8,-17,5,18,'#adb7cf','#626e93','#475274'),'#4a4150',1.85);
    path('M0 -7 L6 -9 L11 -7 L10 -2 L5 0 L-1 -4Z','#394265','#41415c',1);
    path('M-12 0 Q-11 -7 -6 -9',null,'#ebe9f4',3.5);
    oval(-10,6,1.4,1.6,'#b2bbcf',null);
  }
  function orange(){
    path('M-33 6 Q-3 14 32 -3 C41 -45 -40 -50 -33 6Z','#f4ae4e',ink,2);
    path('M-31 6 C-33 -31 21 -42 32 -3 L1 9Z','#fff3c6','#ac6638',1.25);
    for(let i=0;i<5;i++){
      local(1,6,-.15+i*.628,1,()=>path('M-4 -2 L-27 -2 Q-28 -10 -23 -15Z',i%2?'#efa24b':'#ffbe59','#d68240',.8));
    }
    path('M-20 -9 L-14 -6 M-8 -17 L-5 -11 M6 -16 L4 -12 M16 -10 L11 -7',null,'#ffeba9',2.8);
  }
  function cream(){
    oval(2,5,31,29,'#93472432',null);
    path('M-28 5 Q-36 -9 -22 -16 Q-18 -31 -3 -29 Q8 -35 17 -24 Q33 -21 30 -6 Q39 8 24 16 Q23 31 7 29 Q-5 37 -15 26 Q-31 23 -28 5Z',
      gradient(-15,-22,22,19,'#fffdf3','#fff3d9','#f6d5b1'),'#98694d',1.65);
    path('M-27 5 Q-29 -12 -5 -11 Q-1 -22 -18 -23 Q8 -25 8 -8 Q19 -6 19 -22 Q28 -7 13 5 Q22 13 29 3 Q21 21 3 14 Q-6 19 6 28 Q-12 27 -11 11 Q-23 8 -23 19 Q-27 1 -5 -2 Q-8 -12 -27 5','#e9ba895c',null);
    path('M-28 4 Q-25 -13 -5 -11 M-16 -24 Q4 -25 7 -11 M18 -22 Q23 -8 13 2 M27 12 Q18 21 3 14 M4 29 Q-10 25 -11 11 M-26 18 Q-24 4 -10 3',null,'#b1815d',1.32);
    path('M-14 -1 Q-7 -8 -7 -15 Q12 -11 10 1 Q9 10 -1 10 Q-11 9 -14 -1','#fff9e8','#d597655e',1.5);
    path('M-21 -13 Q-21 -20 -14 -22 M-10 -4 Q-5 -8 -5 -11',null,'#fff',3.3);
  }
  function chocolate(){
    path('M-21 -30 L19 -31 L24 -26 L24 29 L-18 34 L-23 29Z','#77412e',ink,1.8);
    path('M-21 -30 L19 -31 L19 26 L-23 29Z','#a26244',ink,1.55);
    for(let y of [-26,1]){
      local(-17,y,-.045,1,()=>{
        path('M0 0 H31 V22 H0Z','#74402e',ink,1.15);
        path('M2 2 H27 V18 H2Z','#995438','#d59a70',1.6);
        path('M5 8 V5 H16',null,'#fcc592',2);
      });
    }
  }
  function flower(){
    for(let i=0;i<5;i++)local(0,0,TAU*i/5,1,()=>oval(0,-10,6,9,ivory,'#ac8259',1.2));
    oval(0,0,6,6,'#f5b745','#a37742',1.4);
    oval(-1,-2,2,2,'#fff4b7',null);
  }
  function sugar(x,y,hit=false){
    local(x,y,-.14,1,()=>{
      g.setLineDash([4,4]);
      oval(0,0,31,31,hit?'#ff674c99':'#fff9eb99',hit?'#b02e28':'#97482c',2);
      g.setLineDash([]);
      const p=new Path2D();
      p.moveTo(0,-23);
      for(let i=1;i<11;i++){
        const r=i%2?13:23;
        p.lineTo(r*Math.sin(i*Math.PI/5),-r*Math.cos(i*Math.PI/5));
      }
      p.closePath();g.lineJoin='round';
      paint(p,'#ffcb48','#803f28',5);
      paint(p,null,'#ffe89c',1.6);
      path('M-11 -5 L-6 -6 L-2 -12',null,'#fffada',3.3);
    });
  }
  function topping(cake) {
    const {index,flavor,sweets}=cake;
    const fruit=[strawberry,blue,chocolate,leaf,orange,strawberry][flavor];
    const rand=Pastry.rng(252+index);
    if(!index){
      // Paired strawberry bouquets with room between them for a first swipe.
      for(let i=0;i<8;i++){
        const a=i*TAU/8+.23;
        local(Math.cos(a)*151,Math.sin(a)*151,a+.3,1.03,cream);
      }
      for(let i=0;i<2;i++)local(0,0,i*Math.PI,1,()=>{
        leaf(-68,-91,-1.49,1.08);leaf(-69,-95,-.28,1.13);
        local(-98,-52,-.42,1.11,strawberry);
        local(-39,-75,.53,1,strawberry);
        local(-120,-18,0,.95,blue);local(-56,-18,.3,.9,blue);
        local(-131,15,.15,.68,flower);
        local(-1,-127,-.3,.88,blue);
        local(14,-100,.3,.8,flower);
      });
      return;
    }
    // Fit fruit to each contour, keeping the sugar stars readable.
    const surface=outline(cake.points);
    const spots=[...sweets];
    g.save();g.resetTransform();
    for(let i=0;i<1500 && spots.length<18;i++){
      const x=rand()*342-171, y=rand()*342-171;
      const r=i<100?38:i<350?29:17;
      if(Math.hypot(x,y)<58 || spots.some(p=>Math.hypot(x-p.x,y-p.y)<r+p.r+5))continue;
      let ok=true;
      for(let j=0;j<10;j++)if(!g.isPointInPath(surface,x+r*Math.cos(j*TAU/10),y+r*Math.sin(j*TAU/10)))ok=false;
      if(ok)spots.push({x,y,r});
    }
    g.restore();
    spots.slice(sweets.length).forEach(({x,y,r},i)=>{
      const a=rand()*1.6-.8;
      local(x,y,a,1,()=>{
        if(r===17) return local(0,0,0,.87,i%3?blue:flower);
        const sweet=i%3===0 || r<38 && i%2===0;
        if(sweet && r===38){
          leaf(2,3,-.33,1);leaf(1,4,1.02,1.04);
        }
        if(sweet) return local(-4,3,0,r/35,cream);
        if(fruit===leaf){leaf(0,17,-.96,1.13);leaf(-4,18,.26,1);local(0,14,0,.91,flower)}
        else if(fruit===orange){local(0,11,0,r/36,orange)}
        else if(fruit===blue){
          leaf(-10,1,-.22,.9);local(-14,-6,.3,1.1,blue);local(11,11,0,1,blue);
        }else local(0,0,0,r/39,fruit);
      });
    });
    sweets.forEach(p=>sugar(p.x,p.y));
  }
  function glaze(cake){
    const [light,main,edge]=colors[cake.flavor], p=outline(cake.points);
    const rand=Pastry.rng(100+cake.index);
    paint(p,gradient(-100,-195,125,191,light,main,edge),ink,2.6);
    g.save();g.clip(p);
    local(0,-2,0,.973,()=>paint(p,gradient(-150,-175,128,184,light,main),'#fff6de9e',3.5));
    local(0,-5,0,.93,()=>paint(p,null,'#fffdf138',6));
    for(let i=0;i<1600;i++){
      const a=rand()*TAU,r=Math.sqrt(rand())*209;
      oval(r*Math.cos(a),r*Math.sin(a),rand()*1.9+.3,rand()+.45,i%3?'#fffad479':'#83350021',null,1,a);
    }
    for(let i=0;i<64;i++){
      const a=TAU*rand(),r=66+rand()*124;
      local(Math.sin(a)*r,Math.cos(a)*r,rand()*TAU,.6+rand()*.55,()=>{
        if(i%2)oval(0,0,3,3,'#fffbe0','#b07f51',.7);
        else path('M-4 -1 Q0 -2 4 0',null,['#de775a','#fff7cf','#bd703e','#fffbea'][i%4],3.4);
      });
    }
    topping(cake);
    g.restore();paint(p,null,ink,2.5);
  }
  function sponge(points,cake) {
    const [,,edge,crumb,jam]=colors[cake.flavor],p=outline(points);
    const rand=Pastry.rng(712);
    const full=outline(cake.points);
    local(3,36,0,1,()=>{g.clip(full);paint(p,'#79402724','#79402711',9)});
    local(0,32,0,1,()=>{g.clip(full);paint(p,'#974f35',ink,3)});
    for(let j=30;j>=1;j--){
      const f=j>21?crumb:j>17?'#fff5cf':j>14?jam:j>6?crumb:edge;
      local(0,j,0,1,()=>paint(p,f,null));
    }
    // A cut across a notch can link two separate runs of boundary.
    // Clip the speckles to the original outline to leave the notch empty.
    const transform=g.getTransform();
    for(let i=0;i<points.length;i++){
      const a=points[i],b=points[(i+1)%points.length];
      if(a.x<=b.x)continue;
      const n=Math.ceil((a.x-b.x)/4);
      for(let j=0;j<n;j++){
        const t=(j+rand())/n;
        const y=rand()<.5?8+rand()*5:23+rand()*6;
        const x=a.x+(b.x-a.x)*t,h=a.y+(b.y-a.y)*t;
        if(n>4 && !g.isPointInPath(full,x*transform.a+transform.e,h*transform.d+transform.f))continue;
        oval(x,h+y,rand()*1.6+.4,rand()+.5,rand()<.6?'#8b472e66':'#fffcddbb',null);
      }
    }
  }
  function linen(){
    local(-30,15,-.21,1,()=>{
      const cloth=path('M-237 -206 Q-242 -215 -224 -213 L215 -212 L220 -205 L221 214 Q217 225 205 224 L-237 223 Q-246 220 -242 212Z','#fff6e5','#b38666',1.6);
      g.save();g.clip(cloth);
      for(let i=-12;i<12;i++){
        g.fillStyle='#d978643f';g.fillRect(i*24,-220,12,460);g.fillRect(-245,i*24,475,12);
      }
      g.setLineDash([5,4]);
      local(0,0,0,.959,()=>paint(cloth,null,'#b46d58',1.2));
      g.restore();
    });
  }
  function china(){
    oval(4,18,266,263,'#84532816',null);
    oval(1,12,265,263,'#977a5229',null);
    oval(0,6,265,264,'#c5cbb8','#78664f',2);
    oval(0,0,266,265,gradient(-148,-240,160,190,'#fffdf3','#fff9eb','#f7ebd6'),'#72624e',2.2);
    oval(-1,0,255,254,null,'#7f9c94',3.4);
    oval(0,0,249,248,null,'#8fafa6',1.3);
    oval(0,0,228,227,gradient(-74,-243,73,215,'#e2deca','#fffbf1','#fffef5'),'#c4c2a8',1.6);
    for(let i=0;i<32;i++){
      local(0,0,TAU*i/32,1,()=>{
        if(i%4===0){
          path('M-20 -241 Q0 -234 19 -242',null,'#789688',1.35);
          for(let j of [-1,1])oval(j*10,-236,5,2.4,'#8aa998',null,1,-j*.49);
          oval(0,-241,3.3,3.3,'#d89170',null);
        }else oval(0,-239,2.4,2.2,'#86a49d',null);
      });
    }
  }
  function fork(right){
    local(right?343:-344,right?12:-4,right?.14:-.14,1,()=>{
      g.save();g.translate(4,5);
      oval(0,30,17,133,'#73543613',null);g.restore();
      const steel=gradient(-19,0,18,0,'#aeb5ac','#f6f4e6','#c6cdc6');
      if(right){
        path('M-5 52 L-7 -41 Q-35 -45 -35 -59 Q-29 -104 -8 -163 Q-4 -171 3 -166 Q28 -102 34 -61 Q36 -48 7 -41 L5 52Z',steel,'#786956',2.1);
        path('M-24 -66 Q-23 -85 -4 -148 M-25 -55 L-24 -60',null,'#fffdf2',4);
        path('M9 -126 Q21 -88 23 -64 M9 -53 Q19 -54 22 -58',null,'#848d7a',1.5);
      }else{
        path('M-5 52 L-7 -43 Q-8 -52 -20 -61 Q-30 -68 -26 -99 L-23 -160 Q-21 -165 -19 -159 L-16 -91 Q-14 -81 -11 -92 L-8 -163 Q-6 -167 -4 -161 L-2 -90 Q1 -80 4 -92 L6 -164 Q8 -167 10 -161 L12 -89 Q15 -81 18 -92 L20 -157 Q23 -163 25 -157 L27 -92 Q29 -66 19 -60 Q7 -52 6 -42 L5 52Z',steel,'#736452',2.2);
        path('M-20 -81 Q-20 -69 -12 -66 M-3 -43 L-2 0',null,'#fffdf1',3);
      }
      path('M-11 15 Q-10 9 11 13 L19 151 C22 183 -22 184 -20 150Z',gradient(-20,0,20,0,'#b9714c','#eab887','#d09468'),'#775338',2.3);
      path('M-12 14 Q-3 17 12 13 L12 27 Q3 31 -12 27Z','#e1c183',ink,1.6);
      path('M-12 35 L-15 128 M-15 140 Q-17 155 -10 162',null,'#ffdea3',2.5);
      path('M6 38 Q3 60 8 93 T9 143 M12 129 L12 148 M-6 59 L-6 99',null,'#b7754c',1.4);
      oval(0,151,4,4,'#ffdfac','#88623f',1.5);
    });
  }
  function scene(wide=true){
    if(wide){linen();fork(false);fork(true)}
    china();
    sparkle(-242,-174,.87);sparkle(-267,-141,.51);sparkle(237,179,.65);
    for(let [x,y,r] of [[225,-151,4],[236,-149,2.5],[241,-164,3],[-230,151,4],[-251,147,2.8],[-228,163,2]])
      oval(x,y,r,r*.86,'#efbe7e','#a57347',1.2,x);
  }
  function layer(width,height,k,draw){
    const sheet=document.createElement('canvas');
    sheet.width=Math.round(width*k);sheet.height=Math.round(height*k);
    const prev=g;g=sheet.getContext('2d');
    g.translate(sheet.width/2,sheet.height/2);g.scale(k,k);
    g.lineCap=g.lineJoin='round';
    draw();g=prev;return sheet;
  }
  function place(img,x,y,w,h){
    g.drawImage(img,x-w/2,y-h/2,w,h);
  }
  function bake(cake,k){
    const top=layer(440,440,k,()=>glaze(cake));
    function piece(points){
      return layer(480,520,k,()=>{
        sponge(points,cake);
        g.save();g.clip(outline(points));place(top,0,0,440,440);g.restore();
        g.save();g.clip(outline(cake.points));paint(outline(points),null,ink,2.1);g.restore();
      });
    }
    return {whole:piece(cake.points),split:cut=>cut.parts.map(p=>piece(p.points))};
  }
  function guide({x,y},end,alpha=1,warning=false,ghost=false){
    const dx=end.x-x,dy=end.y-y,len=Math.hypot(dx,dy);
    const color=warning?'#b83d36':'#526f68';
    local(x,y,Math.atan2(dy,dx),1,()=>{
      g.globalAlpha=alpha;
      const p=new Path2D();p.moveTo(0,0);p.lineTo(len,0);
      if(!ghost)paint(p,null,'#fffdf4',9);
      g.setLineDash([12,11]);paint(p,null,color,4.2);g.setLineDash([]);
      if(ghost)return;
      oval(0,0,7.5,7.5,ivory,color,3);
      local(len,0,0,1,()=>{
        path('M-17 -12 L1 0 L-17 12',null,ivory,12);
        path('M-17 -12 L1 0 L-17 12',null,color,5);
      });
    });
  }
  function motion(cut,progress){
    const t=progress, gap=29*(1-Math.pow(1-t,3))+5*Math.sin(t*Math.PI);
    return cut.parts.map(p=>({x:p.sign*gap*cut.n.x,y:p.sign*gap*cut.n.y}));
  }
  function draw(ctx,fn){g=ctx;g.lineCap=g.lineJoin='round';fn();g=null}
  function crumbs(cut,t){
    const rand=Pastry.rng(601);
    g.save();g.globalAlpha=1-t;
    for(let j=0;j<32;j++){
      const m=rand()*360-180;
      const d=cut.d+(rand()-.5)*220*t;
      oval(d*cut.n.x-m*cut.n.y,d*cut.n.y+m*cut.n.x-38*Math.sin(t*3),2+rand()*3,2+rand()*3,j%3?'#ebb367':'#fffae8','#b47e51',1);
    }
    if(cut.stars)for(let j=0;j<9;j++){
      const r=215+rand()*68*t;
      sparkle(r*Math.cos(j*.7),r*Math.sin(j*.7),rand()+.65);
    }
    g.restore();
  }
  return {layer,draw,scene,bake,place,guide,sugar,crumbs,motion};
})();
