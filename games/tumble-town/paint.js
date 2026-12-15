/* Small watercolour cut-outs. All paths are in hundredths of a block.
   A texture is baked once per shape and never changes while it moves. */
const ToyPaint = (() => {
  let g, seed;
  const cache=new Map(), ink="#805536", bright="#fff8df";
  const colors=[
    ["#ffb69b","#ed8061","#ce6049","#984936"],
    ["#abdcd6","#69b3b4","#498c97","#456e71"],
    ["#c9dce9","#86a9d0","#738eb7","#5d6a8d"],
    ["#f9c3c1","#e98c9e","#c46478","#a15563"],
    ["#d7df9a","#a2bc76","#799955","#667742"],
    ["#e8cff0","#b7a1ce","#987eb3","#765984"],
    ["#fdc997","#ed9963","#cb7745","#985532"]
  ];
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  function style(fill,stroke,width){
    if(fill){g.fillStyle=fill;g.fill()}
    if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}
  }
  function path(points,fill=null,stroke=ink,width=1.65){
    g.beginPath();g.moveTo(...points[0]);
    for(const p of points.slice(1)){
      if(!p.length)g.closePath();
      else if(p.length===2)g.lineTo(...p);
      else if(p.length===4)g.quadraticCurveTo(...p);
      else g.bezierCurveTo(...p);
    }
    style(fill,stroke,width);
  }
  function oval(x,y,rx,ry,fill,stroke=null,width=1.5,angle=0){
    g.beginPath();g.ellipse(x,y,rx,ry,angle,0,Math.PI*2);style(fill,stroke,width);
  }
  function box(x,y,w,h,r,fill,stroke=ink,width=1.6){
    const fuzz=()=>rnd()*.94-.47;
    path([[x+r,y],[x+w*.55,y+fuzz(),x+w-r,y],[x+w,y,x+w,y+r],[x+w+fuzz(),y+h*.5,x+w,y+h-r],
      [x+w,y+h,x+w-r,y+h],[x+w*.45,y+h+fuzz(),x+r,y+h],[x,y+h,x,y+h-r],
      [x+fuzz(),y+h*.5,x,y+r],[x,y,x+r,y],[]],fill,stroke,width);
  }
  function wash(y,h,...colors){
    const gradient=g.createLinearGradient(0,y,0,y+h);
    colors.forEach((c,i)=>gradient.addColorStop(i/(colors.length-1),c));
    return gradient;
  }
  function blush(x,y,w,h,color){
    g.save();g.translate(x,y);g.scale(w,h);
    const a=g.createRadialGradient(0,0,.13,0,0,1);a.addColorStop(0,color);a.addColorStop(1,color.slice(0,7)+"00");
    oval(0,0,1,1,a);g.restore();
  }
  function star(x,y,r,fill="#ffcc51",border="#a86131",sw=1.65){
    const v=Array.from({length:10},(_,i)=>{
      const a=i*Math.PI/5-.5*Math.PI,d=i%2?r*.53:r;
      return [x+Math.cos(a)*d,y+Math.sin(a)*d];
    });
    const mid=(i,j)=>v[i].map((n,k)=>n*.76+v[j][k]*.24);
    const p=[mid(0,9)];
    for(let i=0;i<10;i++)p.push([...v[i],...mid(i,(i+1)%10)],mid((i+1)%10,i));
    path([...p,[]],fill,border,sw);
    path([[x-.28*r,y-.19*r],[x-.08*r,y-.52*r]],null,"#ffffe0b8",r*.1);
  }
  function hatch(x,y,len,color){
    for(let j=0;j<len;j+=3+rnd()*2) path([[x+j,y],[x+j+3+rnd()*3,y-rnd()*4-4]],null,color,.65+rnd()*.45);
  }
  function cardboard(w,h,palette,tape=true){
    const [light,mid,dark,edge]=palette;
    const x=-w/2+1,y=-h/2+1;
    box(x,y,w-2,h-2,7,wash(y,h,mid,dark),edge,1.95);
    box(x+1,y+1,w-4,h-9,6,wash(y,h,light,mid,mid,dark),edge,1.16);
    g.save();g.clip();
    for(let i=0;i<w*h/580;i++)blush((rnd()-.5)*w,(rnd()-.5)*h,rnd()*40+12,rnd()*25+10,rnd()<.52?"#fffce62a":"#8a482511");
    for(let i=0;i<w*h/130;i++){
      const u=(rnd()-.5)*w,v=(rnd()-.5)*h;
      path([[u,v],[u+2+rnd()*4,v-rnd()*1.8]],null,rnd()<.5?"#fff7d549":"#6d34231f",.72);
    }
    g.restore();
    path([[x+4,y+19],[x+3,y+4,x+9,y+4],[-x-8,y+4]],null,"#fffbe6a6",2.5);
    path([[x+6,-y-10],[-x-10,-y-10,-x-5,-y-11]],null,"#78412344",1);
    hatch(x+6,-y-8,Math.min(34,w*.3),"#8b53304d");
    for(let i=x+8;i<-x-5;i+=6)path([[i,-y-2],[i+1,-y-5]],null,"#6a452944",1);
    if(tape){
      for(const side of [-1,1]){
        const k=side<0?y+1:-y-7;
        path([[-10,k],[-10,k-side*12],[-6,k-side*10],[-2,k-side*13],[2,k-side*10],[6,k-side*12],[10,k-side*10],[10,k]],"#fff2cb76","#84582b45",.92);
      }
    }
  }
  function tile(w,h,p){
    const palette=colors[(p.id.charCodeAt(0)-65)%colors.length];
    cardboard(w,h,palette);
    const r=Math.min(21,Math.min(w,h)*.26);
    oval(0,-3,r,r,"#55372958",palette[3]+"ba",1.25);
    oval(0,-3,r-2,r-2,null,"#fff6de80",1.2);
    box(-r*.63,-3-r*.17,r*1.26,r*.36,3,bright,"#65442c5c",1);
  }
  function chick(w,h,p){
    const round=p.kind==="wheel";
    g.save();g.scale(w/110,h/110);
    const honey=["#fff1a8","#ffd56c","#e39836","#ac6327"];
    if(round){
      oval(0,0,54,54,wash(-54,108,...honey),ink,1.9);
      oval(0,-3,52,50,wash(-48,96,"#fff6b7","#ffdb69","#ffc34d"),"#b3762b",1.25);
    }else{
      cardboard(110,110,honey,false);
      for(const i of [-1,1]){
        oval(i*43,36,6,4,"#efa33f",ink,1.2);
        path([[i*39,36],[i*40,39]],null,"#bc732e",1);
      }
    }
    blush(0,-1,52,48,"#fff7c596");
    path([[-8,-37],[-17,-46,-11,-53,-4,-44],[-5,-56,6,-54,3,-43],[12,-52,18,-45,9,-38]],"#ee8d3e","#9f5628",1.65);
    path([[-6,-46],[-10,-50,-10,-47]],null,"#fff0ad",1.55);
    path([[-40,16],[-44,2,-40,-23,-28,-30],[-13,-42,11,-42,25,-33],[38,-26,44,-5,39,14],[35,29,-36,31,-40,16]],wash(-38,62,"#fff6b7","#ffdf7a","#ffd063"),"#bb7a33",1.45);
    path([[-34,-16],[-30,-28,-17,-31]],null,"#fff9da",3);
    for(const side of [-1,1]){
      blush(side*27,4,11,7,"#f16f4baf");
      oval(side*26,4,6,3,"#f4865d73");
      for(let i=0;i<3;i++)path([[side*26-4+i*3,5],[side*26-3+i*3,3]],null,"#d3754a99",.86);
      oval(side*18,-7,3.6,5.1,"#603824","#814925",1);
      oval(side*18-.9,-9,1.1,1.45,"#fffceb");
    }
    path([[-9,2],[-7,-3,8,-4,9,2],[6,11,-6,11,-9,2]],"#f48c31","#a85423",1.45);
    path([[-7,3],[0,5,7,3]],null,"#a95625",1);
    path([[-4,1],[-2,0,1,0]],null,"#ffe291",1.5);
    path([[-32,18],[-11,25,13,25,32,18],[36,16,36,24,32,26],[16,34,-16,34,-32,26],[-35,25,-37,17,-32,18]],"#d96543","#9a532c",1.5);
    path([[-31,21],[-12,27,14,27,31,21]],null,"#ffb582",1.4);
    for(const side of [-1,1]){
      oval(side*25,31,10,6,"#ffe790","#b77932",1.45,-side*.23);
      path([[side*27,31],[side*30,35]],null,"#d78f40",1);
    }
    star(0,31,18.2,"#fff7cb","#a95c29",1.8);
    g.restore();
  }
  function wood(w,h,p){
    if(p.kind==="rail"){
      cardboard(w,h,["#f1ede1","#d7d4c2","#b0afa0","#716c5a"],false);
      for(const x of w<88?[0]:[14-w/2,w/2-14]){
        oval(x,-2,6,6,"#aaa99a","#776958");
        path([[x-3,1],[x+3,-5]],null,"#766857",1.6);
      }
      return;
    }
    cardboard(w,h,["#ffebc8","#e4bc88","#cb9360","#906444"],false);
    for(let i=0;i<12;i++){
      const x=(rnd()*.78-.4)*w,y=(rnd()*.5-.32)*h;
      path([[x,y],[x+w*.07,y-2,x+w*.12,y+2]],null,"#ae6e3c5a",.9);
    }
    for(const x of [18-w/2,w/2-18]){
      oval(x,-3,4,4,"#e0ae77","#935c36",1.1);
      oval(x,-3,1.8,2.3,"#916346");
    }
    oval(w*.16,-3,15,5,null,"#ac70495a",.8);
    oval(w*.16,-3,7,2,"#98623e52");
  }
  function ball(w){
    const r=w*.5-1;
    oval(0,0,r,r,wash(-r,w,"#cbb79a","#ab8769","#795b47"),"#6a4d3d",2);
    oval(0,0,r*.72,r*.72,"#d7c2a2","#795039",1.6);
    oval(0,0,r*.63,r*.63,"#b3987a","#795039",1.2);
    for(let i=0;i<4;i++) oval((i%2-.5)*20,(Math.floor(i/2)-.5)*20,5,5,"#654734");
    path([[-10,-10],[10,10],[-10,10],[10,-10]],null,"#fff2d4",4.4);
  }
  function house(){
    box(-58,-4,116,78,5,wash(0,75,"#d6b38b","#ffe6ba","#f5d6a5"));
    box(-63,65,126,10,4,"#bc9065");
    box(-50,51,100,15,2,"#d4ba85","#c19b67",1);
    path([[-56,7],[-55,-9],[0,-67],[56,-10],[56,8]],"#f9e0b3",null);
    for(const side of [-1,1]){
      g.save();g.scale(side,1);
      for(let i=0;i<4;i++){
        const u=i*14;
        path([[u,-73+u*1.03],[u+17,-57+u*1.03],[u+10,-36+u*1.03],[u+3,-34+u*1.03,u-5,-43+u*1.03],[]],wash(-70+u,32,"#bfcfc1","#7caa9a","#628779"),"#516e60",1.6);
      }
      path([[0,-71],[64,-4],[69,7,58,6],[0,-53]],"#8cb3a3","#526f63",2);
      path([[4,-63],[59,-5]],null,"#c4d9bc",1.65);
      box(27,13,21,25,3,"#fff0ca");
      box(30,16,15,19,2,"#98bbb4");
      path([[37.5,17],[37.5,34],[37.5,26],[30,26],[45,26]],null,bright,2);
      box(25,38,25,5,1.8,"#c6956a");
      g.restore();
    }
    path([[-17,66],[-17,31],[-17,7,17,7,17,31],[17,66],[]],wash(16,58,"#c98459","#b46c48"));
    path([[0,18],[0,65]],null,"#a46039");
    oval(10,44,3,3,"#ffdb71",ink,1);
    oval(0,-15,16,16,"#fff5d6",ink,1.5);
    path([[0,-8],[-17,-18,-6,-26,0,-19],[6,-26,17,-18,0,-8]],"#d87b62","#a14e36",1);
    hatch(-55,63,20,"#ad6c3d87");
  }
  function mat(w){
    const a=w*.5-1;
    path([[-a,-3],[-a+12,-16],[a-12,-16],[a,-3]],"#789161","#546b44",1.8);
    box(-a,-4,w-2,42,9,wash(-5,46,"#cadc99","#94b679","#769b67"),"#526742",2);
    box(-a,-5,w-2,10,5,"#c5d696","#66854f",1.5);
    g.setLineDash([6,5]);box(-a+6,10,w-14,22,4,null,"#fff6c8",1.8);g.setLineDash([]);
    oval(0,15,25,24,"#87ac72","#557749",1.5);
    star(0,15,21,"#fff5c1","#665b34",1.65);
    hatch(-a+9,30,28,"#4a66496b");
  }
  function sprite(p){
    const key=p.kind+(p.kind==="tile"?p.id:"")+":"+p.w+":"+p.h;
    if(cache.has(key))return cache.get(key);
    const w=100*p.w,h=100*p.h,scale=2;
    const canvas=document.createElement("canvas");
    canvas.width=Math.ceil((w+16)*scale);canvas.height=Math.ceil((h+16)*scale);
    g=canvas.getContext("2d");g.translate(canvas.width/2,canvas.height/2);g.scale(scale,scale);
    g.lineJoin=g.lineCap="round";seed=Math.floor(89*w+37*h);
    if(p.kind==="tile")tile(w,h,p);
    else if(ToyPhysics.target(p))chick(w,h,p);
    else if(p.kind==="house")house();
    else if(p.kind==="mat")mat(w);
    else if(p.kind==="ball")ball(w);
    else wood(w,h,p);
    const data=g.getImageData(0,0,canvas.width,canvas.height),buf=data.data;
    for(let k=0;k<buf.length;k+=4){
      if(!buf[k+3])continue;
      const grit=(rnd()+rnd()-1)*19+(rnd()>.97?15:0);
      for(let c=k;c<k+3;c++)buf[c]+=grit;
    }
    g.putImageData(data,0,0);
    cache.set(key,canvas);
    return canvas;
  }
  function draw(ctx,p,x,y,size,angle=0){
    const img=sprite(p);
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    ctx.scale(size/200,size/200);
    ctx.drawImage(img,-img.width/2,-img.height/2);ctx.restore();
  }
  return {draw,colors,clear:()=>cache.clear()};
})();
