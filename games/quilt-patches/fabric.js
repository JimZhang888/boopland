const Fabric=(()=>{
  const ink='#695843',cream='#fff6d9';
  const swatches=[null,
    ['#dd7970','#b85750','#8e4843'],['#edbb58','#d39538','#925e28'],
    ['#88b59a','#659479','#446d57'],['#7eaac3','#5e8ca8','#45677f'],
    ['#c699bc','#a8779d','#805273'],['#e99960','#c97740','#924f31']];
  const surface=(w,h=w)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
  function setup(ctx,x,y,scale=1,rotation=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.scale(scale,scale);
    ctx.lineCap=ctx.lineJoin='round';
  }
  function paint(c,p,fill,stroke=ink,width=1.5){
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p)}
  }
  function path(c,d,...style){paint(c,new Path2D(d),...style)}
  function oval(c,x,y,w,h,fill,stroke=null,width=1.5,rot=0){
    const p=new Path2D();p.ellipse(x,y,w,h,rot,0,Math.PI*2);paint(c,p,fill,stroke,width);
  }
  function box(c,x,y,w,h,r,...style){
    const p=new Path2D();p.roundRect(x,y,w,h,r);paint(c,p,...style);
  }
  function wash(c,x,y,w,h,...colors){
    const g=c.createLinearGradient(x,y,w,h);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function seeded(n){return ()=>((n=(n*1664525+1013904223)>>>0)/4294967296)}
  function grain(canvas,strength,linen=false){
    const c=canvas.getContext('2d'),{width:w,height:h}=canvas;
    const im=c.getImageData(0,0,w,h),rand=seeded(w);
    for(let i=0;i<w*h;i++){
      let v=(rand()-.5)*strength;
      if(linen)v+=((i%w%4===0?1:0)+(Math.floor(i/w)%5===0?1:0)-.45)*6;
      for(let j=i*4;j<i*4+3;j++)im.data[j]+=v;
    }
    c.putImageData(im,0,0);
  }
  function paper(){
    const a=surface(360),c=a.getContext('2d'),r=seeded(18);
    c.fillStyle='#fcf2df';c.fillRect(0,0,360,360);
    for(let i=0;i<1000;i++)oval(c,r()*360,r()*360,r()*3+.3,r()*.6,'#91744110',null,1,r()*4);
    grain(a,8);return a;
  }
  function flower(c,x,y,size,tilt){
    setup(c,x,y,size,tilt);
    for(let i=0;i<8;i++){
      c.rotate(Math.PI/4);
      oval(c,0,-13,6,12,'#fff7d9','#976d45',1.1);
      path(c,'M0 -9Q-1 -13 0 -18',null,'#e3c599',1);
    }
    oval(c,0,0,8,8,'#f9bd4d','#995c39');
    for(let i=0;i<5;i++){
      oval(c,-3,2,1.3,1.3,'#af743a');c.rotate(1.256);
    }
    c.restore();
  }
  function motif(c,id){
    if(id===1){
      path(c,'M34 35Q33 23 49 27Q69 25 70 44C71 59 57 76 49 75Q24 64 27 45Q28 37 34 35Z','#bd413c','#fff2ca',3.4);
      path(c,'M47 39L32 39Q34 32 43 31L37 22Q44 20 51 27Q57 17 65 23L60 30Q70 32 70 39L56 37L50 46Z','#608052','#fff1c1',2);
      for(const [x,y] of [[36,46],[45,50],[59,45],[64,51],[38,56],[54,55],[47,61],[55,64]])
        oval(c,x,y,1.6,2.5,'#ffe4a0',null,1,.2);
    }else if(id===2){
      path(c,'M47 24Q50 17 54 26L61 39L77 42Q82 43 77 50L65 60L68 75L50 66L34 74L36 57L23 43L40 40Z',cream,'#ac6a30',2);
      path(c,'M36 46L44 45L50 34',null,'#ebba67',2.6);
    }else if(id===3)flower(c,50,50,1.08,.2);
    else if(id===4){
      path(c,'M37 69Q52 52 55 23M47 52Q52 31 77 38Q68 54 47 52M42 61Q31 59 28 42Q46 45 42 61M52 40Q38 36 40 21Q54 23 52 40M39 67Q51 52 68 62Q55 73 39 67','#fff1ca','#f9f7df',2.6);
      path(c,'M54 47L67 41M48 64L60 62M47 32L43 26M38 55L32 48',null,'#bc9e60',1.7);
    }else if(id===5){
      path(c,'M49 73L52 46M49 69Q36 67 30 51Q42 50 49 69M50 71Q70 66 71 52Q55 52 50 71','#607c58',cream,2.6);
      path(c,'M33 27L43 35L51 22L59 34L69 26Q73 55 52 55Q31 55 33 27Z','#f3a29d',cream,2.6);
      path(c,'M43 37Q40 47 51 50',null,'#bd6469',2);
    }else{
      path(c,'M47 71Q13 45 29 31Q40 20 51 36Q63 20 73 34Q84 49 47 71Z','#bb4f42',cream,3);
      path(c,'M34 41Q34 35 41 35',null,'#ffc593',3);
    }
  }
  const patches=new Map();
  const contour='M15 3Q48 1 84 3Q96 3 97 15Q99 51 97 86Q96 97 84 97Q45 99 14 97Q3 96 3 85Q1 51 3 14Q4 4 15 3Z';
  function swatch(id,print){
    const key=id*2+Number(print);
    if(patches.has(key))return patches.get(key);
    const a=surface(192),c=a.getContext('2d'),[base,mid,deep]=swatches[id];
    setup(c,0,0,1.92);
    path(c,contour,wash(c,0,0,10,100,mid,base,base,base,mid),deep,2.5);
    c.save();c.clip(new Path2D(contour));
    if(id===1||id===4){
      for(let j=-9;j<100;j+=23){
        c.fillStyle='#fff1d03b';c.fillRect(j,0,11,100);c.fillRect(0,j,100,11);
        c.fillStyle=deep+'30';c.fillRect(j+13,0,1,100);c.fillRect(0,j+13,100,1);
      }
    }else if(id===3||id===6){
      for(let y=0;y<6;y++)for(let x=0;x<6;x++)oval(c,x*20+10*(y%2),y*20+2,3.7,3.7,'#fff4d778');
    }else{
      for(let j=-100;j<100;j+=16)path(c,'M'+j+' 0l100 100',null,'#fff8d941',6);
    }
    c.restore();
    setup(c,3,3,.94);path(c,contour,null,'#fff6cd86',2.8);c.restore();
    setup(c,8,8,.84);c.setLineDash([5,5]);
    path(c,contour,null,deep+'b0',3.6);c.translate(0,-1);path(c,contour,null,'#fff3cd',2.3);
    c.restore();
    if(print)motif(c,id);
    c.restore();grain(a,31,true);patches.set(key,a);return a;
  }
  function tile(c,x,y,size,id,print,scale=1){
    const d=size*scale;
    c.save();c.translate(x+size/2,y+size/2);
    box(c,-d*.47,-d*.43,d*.96,d*.95,d*.14,'#69412253',null);
    c.drawImage(swatch(id,print),-d/2,-d/2,d,d);
    c.restore();
  }
  function button(c,x,y,size,g=1,angle=0){
    setup(c,x,y,size/100,angle);
    const col=g===2?'#ed9275':g>2?'#9cd6cf':'#ffda77';
    oval(c,2,5,46,46,'#75513966');
    oval(c,0,0,46,46,col,'#714935',5);
    oval(c,0,-2,39,39,null,'#fff3c9',4);
    oval(c,0,0,31,31,null,'#855432aa',3);
    if(g>2){
      if(g===4)c.rotate(Math.PI/2);
      path(c,'M-22 0H22M-11 -10L-22 0L-11 10M11 -10L22 0L11 10',null,'#354c46',7);
    }else{
      for(let j of [-11,11])for(let k of [-11,11])oval(c,j,k,6.5,6.5,'#714935');
      if(g===2)path(c,'M-13 -13L13 13M13 -13L-13 13',null,'#7b392c',8);
    }
    c.restore();
  }
  function backing(){
    const a=surface(1400),c=a.getContext('2d'),rand=seeded(227);
    setup(c,0,0,1400/864);
    const edge='M34 5Q233 2 426 5Q659 1 829 6Q856 6 858 32Q862 276 859 441Q862 718 858 830Q858 857 831 859Q564 863 430 859Q188 861 33 858Q6 858 5 833Q2 618 5 412Q1 157 6 32Q6 7 34 5Z';
    path(c,edge,'#8fa78a','#58684e',2.5);
    c.save();c.clip(new Path2D(edge));
    for(let j=0;j<864;j+=17){
      c.fillStyle='#fff6cf30';c.fillRect(0,j,864,8);c.fillRect(j,0,8,864);
    }
    c.restore();
    c.setLineDash([8,7]);box(c,16,16,832,832,21,null,cream,2.6);c.setLineDash([]);
    box(c,29,29,806,806,6,'#eadcc4','#6b7254',2.8);
    box(c,32,32,800,800,5,'#f7ecd4',null);
    for(let y=0;y<8;y++)for(let x=0;x<8;x++){
      c.fillStyle=(x+y)%2?'#b7905d0c':'#fffafa19';c.fillRect(x*100+32,y*100+32,100,100);
    }
    for(let k=1;k<8;k++){
      const v=k*100+32;
      for(let j=0;j<2;j++){
        c.save();if(j)c.transform(0,1,1,0,0,0);
        c.setLineDash([5,5]);
        path(c,'M32 '+v+' q200 '+(rand()*3-2)+' 400 0 t400 0',null,'#ac9273',1.55);
        c.restore();
      }
      for(let j=1;j<8;j++){
        const x=32+j*100;path(c,'M'+(x-4)+' '+(v-4)+'l8 8m0 -8l-8 8',null,'#a58a6e',2.5);
      }
    }
    for(let i=0;i<7100;i++)oval(c,rand()*864,rand()*864,rand()*4,.55,'#96795412',null,1,rand()*3);
    c.restore();grain(a,13);return a;
  }
  function spool(c,x,y,scale,angle){
    setup(c,x,y,scale,angle);
    path(c,'M-21 -24V24Q-31 27 -27 34Q0 47 27 34Q32 24 21 24V-24Z','#d9a56d',ink,1.8);
    oval(c,0,25,27,8,'#eebe85',ink);
    path(c,'M-22 -27Q-27 -11 -24 4Q-27 12 -23 23Q-2 36 23 23Q28 10 24 5Q28 -3 23 -27Z',wash(c,-24,0,23,0,'#b9564c','#ed9080','#cc5a50'),ink);
    const r=seeded(9);
    for(let j=0;j<20;j++){
      const z=-25+j*2.4;
      path(c,'M-23 '+z+'q22 '+(r()*12+5)+' 46 '+(r()*6-3),null,j%2?'#ffca99a0':'#833d3782',1);
    }
    oval(c,0,-24,28,9,'#d2a16f',ink);
    oval(c,0,-29,28,9,'#f1cc90',ink);
    oval(c,0,-30,7,3,'#926445',ink,1);
    path(c,'M-20 -29Q-18 -34 -5 -35M-22 32Q-18 35 -12 35',null,'#fff1c0',1.4);
    c.restore();
  }
  function logo(c){
    path(c,'M45 58C68 55 102 47 94 64C88 80 52 65 87 47L128 28',null,'#bb5749',2);
    path(c,'M120 32L76 52L134 22Q143 19 139 24Q135 27 120 32Z','#e9e4cf',ink,1.4);
    oval(c,131,26,4,1,'#8d755f',null,1,-.45);
    spool(c,38,43,.96,-.24);
  }
  function sewing(c){
    setup(c,0,0);
    oval(c,111,94,90,8,'#9d774924');
    path(c,'M91 56Q47 22 92 15C113 12 116 37 135 32S157 6 170 21C181 36 154 41 167 61C185 89 236 58 259 76S318 116 359 80',null,'#ba6757',1.6);
    spool(c,80,61,.91,-.33);
    // brass dressmaker's scissors
    setup(c,269,61,.89,-.17);
    path(c,'M6 3L-101 22Q-94 9 -61 6L0 -5L25 -26L34 -17Z','#c4c4b3',ink,1.6);
    path(c,'M0 5L-106 -22Q-101 -9 -62 0L0 -4L35 19L26 27Z','#dadace',ink,1.6);
    path(c,'M-96 -16L-14 -1M-88 17L-29 8',null,'#fff9e8',1.8);
    for(let j of [-1,1]){
      setup(c,0,0);c.scale(1,j);
      path(c,'M-3 -4C18 -4 15 -25 37 -34Q65 -43 66 -22Q65 2 35 -6Q19 -10 5 2Z','#dba956',ink,1.7);
      oval(c,45,-20,15,9,'#fcf2df',ink,1.4,-.24);
      path(c,'M30 -26Q41 -37 57 -32',null,'#ffe5a3',2);
      c.restore();
    }
    oval(c,0,0,5,5,'#ebc877',ink,1.5);
    path(c,'M-2 1L2 -1',null,ink);
    c.restore();
    // pincushion
    setup(c,135,76,1,-.12);
    path(c,'M-34 9C-47 -13 -23 -29 -4 -20Q28 -29 35 -10Q45 12 19 21Q-18 29 -34 9Z',
      wash(c,0,-20,1,26,'#e69284','#cf6659','#ae534c'),ink);
    path(c,'M-3 -18C-23 -15 -25 10 -12 21M0 -17C17 -12 17 8 8 22M5 -19Q41 -12 22 16',null,'#894b3d',1.4);
    path(c,'M-19 -16L-10 -22L-11 -28L-2 -25L5 -29L9 -23L18 -22L11 -15L1 -17L-4 -11L-8 -17Z','#879460',ink,1.2);
    for(const [x,y,z,color] of [[-18,-60,-8,'#e3b550'],[8,-56,1,'#6dafa2'],[31,-43,11,'#e38277'],[-39,-37,-23,'#ffeed2']]){
      path(c,'M'+x+' '+y+'L'+z+' -12',null,ink,1.3);
      oval(c,x,y,4,4,color,ink,1.3);oval(c,x-1,y-1,1.4,1.4,'#fff9db');
    }
    c.restore();
    button(c,344,76,25,1,.54);button(c,178,91,19,2,-.2);
    c.restore();
  }
  function sample(c,index,goals){
    const p=Loom.patterns[index],used=p.pixels.map((v,i)=>v?i:-1).filter(i=>i>=0);
    const xs=used.map(i=>i%8),ys=used.map(i=>i>>3);
    const dx=4-(Math.min(...xs)+Math.max(...xs)+1)/2,dy=4-(Math.min(...ys)+Math.max(...ys)+1)/2;
    for(const i of used){
      const x=(i%8+dx)*10,y=((i>>3)+dy)*10;
      const color=goals&&goals[i]?'#cfbda0':swatches[p.pixels[i]][1];
      path(c,'M'+(x+2)+' '+(y+2)+'l6 6m0 -6l-6 6',null,color,3.3);
    }
  }
  return {surface,setup,box,path,oval,paper,grain,tile,button,backing,logo,sewing,sample,swatches,flower,spool};
})();
