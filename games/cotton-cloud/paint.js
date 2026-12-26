/* All illustrations are drawn locally. The candy and bowl are cached separately
   so a pointer move only transforms the current layers and the loose strands. */
const CottonPaint = (() => {
  'use strict';
  const tau = 2 * Math.PI, sin = Math.sin, cos = Math.cos;
  const ink='#795346', cocoa='#59352c', cream='#fff7e3';
  const colors=['#fff2cc','#ff9caa','#ffc262','#87d6b1','#83cfe8','#bda3e9'];
  const rainbow=[1,2,3,4,5,1];
  let c;
  function random(seed) {
    return () => ((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  }
  function surface(w,h=w,k=2) {
    const el=document.createElement('canvas');
    el.width=Math.round(w*k); el.height=Math.round(h*k);
    const ctx=el.getContext('2d');
    ctx.scale(k,k);
    ctx.lineJoin=ctx.lineCap='round';
    return ctx;
  }
  function at(x,y,angle,draw,sx=1,sy=sx) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(sx,sy); draw(); c.restore();
  }
  function fade(a,draw) {
    c.save(); c.globalAlpha*=a; draw(); c.restore();
  }
  function shape(path,fill,stroke,width=1.6) {
    if(typeof path==='string')path=new Path2D(path);
    if(fill){c.fillStyle=fill;c.fill(path)}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(path)}
    return path;
  }
  function oval(x,y,rx,ry,fill,stroke,width,angle=0) {
    const p=new Path2D(); p.ellipse(x,y,rx,ry,angle,0,tau);
    return shape(p,fill,stroke,width);
  }
  const dot=(x,y,r,...args)=>oval(x,y,r,r,...args);
  function line(path,color=ink,w=1.5){shape(path,null,color,w)}
  function stops(g,arr){arr.forEach((col,i)=>g.addColorStop(i/(arr.length-1),col));return g}
  function grad(y1,y2,...list){return stops(c.createLinearGradient(0,y1,0,y2),list)}
  function wash(x,y,rx,ry,col,a=1,angle=0){
    at(x,y,angle,()=>{
      const g=stops(c.createRadialGradient(0,0,0,0,0,1),[col,col+'aa',col+'00']);
      fade(a,()=>dot(0,0,1,g));
    },rx,ry)
  }
  function paper(){
    const r=random(1379);
    const p=surface(170,170,1),data=p.createImageData(170,170);
    for(let i=0;i<data.data.length;i+=4){
      const dark=r()<.61;
      data.data[i]=dark?117:255;data.data[i+1]=dark?81:251;data.data[i+2]=dark?47:235;
      data.data[i+3]=dark?r()*7:r()*66;
    }
    p.putImageData(data,0,0);
    p.strokeStyle='#7043170d';p.lineWidth=.55;
    for(let i=0;i<400;i++){
      const x=r()*170,y=r()*170; p.beginPath();p.moveTo(x,y);p.lineTo(x+r()*4,y+r()*2-1);p.stroke();
    }
    return p.canvas;
  }
  const tooth=paper();
  function grain(x,y,w,h,a=.6){
    fade(a,()=>{c.fillStyle=c.createPattern(tooth,'repeat');c.fillRect(x,y,w,h)})
  }
  function spark(x,y,size,col='#ffce66',rot=0){
    at(x,y,rot,()=>shape('M0-12 Q1-2 9 0 Q1 1 0 12 Q-2 2-9 0 Q-1-1 0-12Z',col,'#b87840',1.25),size/11)
  }
  function heart(x,y,size,col,angle=0){
    at(x,y,angle,()=>{
      shape('M0-4 C-10-17-20-2 0 10 C18-4 9-17 0-4Z',col,'#a3584a');
      oval(-6,-4,2,1,'#fff8eb',null,0,-.65)
    },size/10);
  }
  function leaf(x,y,ag,k=1){
    at(x,y,ag,()=>{
      shape('M0 0 Q-12-13 5-23 Q17-8 0 0Z','#9fbd79','#728053');
      line('M0-1L4-17','#6d875b',1.1)
    },k)
  }
  function bow(x,y,a,k){
    at(x,y,a,()=>{
      for(const s of [-1,1])at(0,0,0,()=>{
        shape('M0 1Q13 6 25 29L14 27L11 35Q8 15-4 9Z','#dd7e7a','#974f46');
        shape('M0 0C23-22 39-27 38 1Q40 25 5 9Z',grad(-19,18,'#ffcbc3','#fb9e94','#e88984'),'#9d5047',1.9);
        line('M8 2Q20-6 24-4M7 5L20 9','#b45c52',1.4);
        line('M15-7Q29-16 32-12','#ffe5d0',2);
        dot(31,6,1.6,'#ffddc7');
      },s,1);
      oval(0,1,9,10,'#ffb19c','#984d42',1.8);
      line('M-5-2Q-2-7 3-5','#ffded1',2)
    },k)
  }
  function stick(k=1){
    const p=shape(k?'M-6-58Q0-63 6-58L8 184Q8 194-2 193Q-9 192-8 184Z':'M-6-20L6-20L8 222L-8 222Z','#ffefd0');
    c.save();c.clip(p);
    for(let y=-90;y<224;y+=24)shape('M-12 '+y+'l25 13v10l-25-13Z','#ec9584');
    shape('M-8-72L-4-72L-2 195L-9 195Z','#84462226');
    line('M4-57L5 188','#fff6d7a0',2.6);grain(-10,-60,20,260);c.restore();
    shape(p,null,'#9a6954',1.5);
    if(k)bow(0,126,-.12,.84)
  }

  // The same seeded contour is used for every stage and album reproduction.
  function outline(a,phase){
    const f=1+.034*sin(a*11+phase)+.023*sin(a*7+2.1)+.011*cos(a*17+phase)+.018*sin(a*4);
    return [147*cos(a)*f*(1+.12*sin(a)),113*sin(a)*f];
  }
  function contour(phase,spread,r){
    const p=new Path2D();
    for(let i=0;i<510;i++){
      const a=i*tau/510, [x,y]=outline(a,phase),k=spread*(1+(r()-.5)*.021);
      if(i)p.lineTo(x*k,y*k); else p.moveTo(x*k,y*k);
    }
    p.closePath();return p;
  }
  function strand(x,y,angle,len,bend,col,width){
    const dx=cos(angle)*len,dy=sin(angle)*len;
    c.beginPath();c.moveTo(x-dx,y-dy);
    c.quadraticCurveTo(x+sin(angle)*bend,y-cos(angle)*bend,x+dx,y+dy);
    c.strokeStyle=col;c.lineWidth=width;c.stroke();
  }
  function fluff(seed) {
    c=surface(340,280);c.translate(170,140);
    const r=random(seed),phase=r()*tau;
    const edge=contour(phase,1,r);
    c.save();c.clip(edge);
    // Underside shade, fluffy lit rims, fine sugar threads.
    shape(edge,stops(c.createRadialGradient(-24,-32,8,0,0,148),
      ['#fff8ea29','#fff8ea00','#ffeedc05','#a747441b','#913b393f']));
    wash(9,121,160,55,'#a94c55',.22);wash(-21,-99,139,50,'#fffdf7',.57);
    for(let i=0;i<100;i++){
      const a=r()*tau,rho=.49+r()*.45,[x,y]=outline(a,phase);
      wash(x*rho,y*rho,16+r()*45,11+r()*25,'#fffaf1',.08+r()*.17,a+1.57);
    }
    for(let i=0;i<1750;i++){
      const a=r()*tau,rho=Math.pow(r(),.44),[x,y]=outline(a,phase);
      const t=rho>.81?a+1.57+(r()-.5)*.84:sin(a+x*.012)*.45-.18+(r()-.5)*.9;
      const len=5+r()*24;
      strand(x*rho,y*rho,t,len,(r()-.22)*len*.85,r()>.21?'#fffcf527':'#b26a5d17',.33+r()*.8);
    }
    for(let i=0;i<52;i++){
      const [x,y]=outline(r()*tau,phase),k=r()*.91;
      dot(x*k,y*k,.5+r()*1.6,'#fffef4b8')
    }
    grain(-160,-123,320,246,.95); c.restore();
    shape(edge,null,'#a3625470',1.45);
    shape(contour(phase,.987,r),null,'#fff9eead',1.4);
    for(let i=0;i<440;i++){
      const a=r()*tau,[x,y]=outline(a,phase),rho=.94+r()*.097;
      strand(x*rho,y*rho,a+1.57+(r()-.5)*.68,3+r()*11,r()*9,r()<.34?'#ad6c534b':'#fffcf09c',.5+r()*.84);
    }
    // Break the outline in small groups like colored pencil.
    for(let j=0;j<15;j++){
      const a=tau*(j+.45)/15,[x,y]=outline(a,phase);
      at(x,y,a,()=>{
        for(let i=0;i<3;i++)strand(2+r()*4,i*4,1.28,5+r()*7,3,'#ad715d66',1.12);
      });
    }
    return c.canvas;
  }
  function body(state,texture,k=2) {
    c=surface(340,280,k);c.translate(170,140);
    const r=random(state.seed),phase=r()*tau;
    const edge=contour(phase,1,r);
    c.save();c.clip(edge);
    const base=state.layers[0]?.[0]??state.flavor;
    shape(edge,base?colors[base]:'#ffbed1');
    if(!base){
      [1,5,4,3,2].forEach((col,i)=>{
        const a=i*tau/5-1.82;
        wash(95*cos(a),70*sin(a),163,133,colors[col],1)
      });
    }
    // Lay the flavors in a spiral. Later turns leave earlier colors visible.
    const start=(state.layers[0]?.[1]||0)/100;
    state.layers.forEach(([col,a],i)=>{
      const angle=start+i*tau/24+.21*sin(a/100);
      const radius=.62+.08*cos(a/100);
      const color=col||rainbow[Math.floor(i/4)%6];
      wash(147*radius*cos(angle),115*radius*sin(angle),115,76,colors[color],.95,angle);
    });
    wash(-24,-30,165,131,'#fff7db',.40);wash(-68,-60,83,47,'#fff9ee',.28);
    c.restore();
    c.drawImage(texture,-170,-140,340,280);
    return c.canvas;
  }

  // Ears pivot near the base. Height and tilt belong to the recipe.
  const ears=[
    ['M-26 13C-39-14-43-121 1-119C47-116 34-23 28 13Z','M-14-6C-25-33-19-102-1-100C19-101 22-39 11-8Z',-119,63,.18],
    ['M-31 14C-69-20-42-69 0-68C53-68 61 1 26 18Z','M-25 0C-38-31-16-52 3-50C32-48 37-15 20 6Z',-68,87,.41],
    ['M-47 12Q-30-36 10-78Q25-94 33-70Q47-29 37 20Z','M-26 2Q-4-40 16-58Q28-35 25 10Z',-82,85,.09],
    ['M-38 0C-38-46 11-54 42-8C78 35 71 100 27 91C-5 89-25 46-38 0Z','M11-12C49 1 68 70 31 73Q9 74 8 36Z',-45,116,-.08],
    ['M-44 12C-67 6-74-30-55-41C-60-62-23-79-11-71C6-89 46-73 46-56C71-47 73-12 56-2Q57 27 30 32Z','M-30 5C-56-23-30-56 0-51C30-54 54-15 28 14Z',-76,113,.44],
    ['M-34 9Q-60-38-29-65Q8-95 39-59Q63-28 32 14Z','M-15-41Q0-68 26-45Q1-52-15-41Z',-74,94,.44]
  ];
  function ear(state,i,ghost=false){
    const e=state.ears[i]||[0,1],s=i?1:-1,j=state.animal;
    const [outer,inner,y,x,angle]=ears[j],py=[-83,-73,-73,-64,-65,-69][j];
    at(s*x,py,s*(angle+e[0]),()=>{
      if(ghost){
        c.setLineDash([6,6]);shape(outer,'#fff9e684','#b48565',2.4);c.setLineDash([]);
        return;
      }
      const col=state.layers[i?state.layers.length-1:0]?.[0]||state.flavor||(i?5:1);
      const shade=j===5?'#76534c':j===3?'#d79260':colors[col];
      const p=shape(outer,grad(y,j===3?95:17,j===5?'#9c7565':'#fff1df',shade,shade),'#996752',1.8);
      c.save();c.clip(p);
      if(j!==5)shape(inner,grad(y,-5,'#e98c86','#ffc6b5','#ffe2cc'),'#b675626b',1.7);
      else shape(inner,'#ffe5c956');
      const r=random(300+j*19+i);
      for(let q=0;q<215;q++){
        const px=r()*133-65,py=y+r()*(j===3?140:16-y);
        strand(px,py,1.2+r()*.9,2+r()*10,r()*8-4,r()>.28?'#fff8ec42':'#ac635421',.55+r());
      }
      grain(-70,-125,145,230,.84);c.restore();
      at(-1.6,1.5,0,()=>line(outer,'#ae695277',.86));
      if(j!==3)line('M-18 '+(y+19)+'l7-8m-2 8l7-7','#fffee9ad',2)
    },s,e[1]);
  }
  function eye(index,s){
    if(index===2||(index===1&&s>0)){
      line('M-13 2 Q-1-15 13 2',cocoa,5);return;
    }
    if(index===4){
      line('M-13-4 Q-2 8 11-3M8 0l4 4',cocoa,4.5);return;
    }
    if(index===3){
      heart(0,0,14,'#df665e',-.13*s);return;
    }
    oval(.6,2,9,13,'#b55f482d');
    oval(0,0,9,12,grad(-10,12,'#472923','#663929','#91553c'),cocoa,1.4);
    dot(-3,-5,3.2,'#fffbf0');dot(3.7,5,1.5,'#ffe1b5')
  }
  function mouth(j,exp){
    if(j===4){
      oval(0,1,14,21,grad(-19,20,'#815644','#4b332d'),cocoa,1.8);oval(-4,-8,4,6,'#ffebd183');
    }else{
      shape('M-9-5 C-8-11 9-11 9-5Q8 2 0 3Q-10 1-9-5Z',j===2||j===0?'#b65858':cocoa,'#773931',1.45);
      oval(-3,-5,3,1.5,'#ffe2ba99')
    }
    const y=j===4?18:1;
    at(0,y,0,()=>{
      if(exp===5){oval(0,14,6,8,'#995142',cocoa,2.7);return}
      if([1,2].includes(exp)||j===3){
        shape('M-9 11Q-9 27 0 27Q11 27 10 12Z','#ea847d',cocoa,3);
        line('M0 20L0 15','#bd5f54',1.8)
      }
      line('M0 0V7M-18 9Q-10 20 0 7Q10 20 18 8',cocoa,3.8);
    })
  }
  const defaults=[[-53,-1],[53,-1],[0,15]];
  function face(state,ghost=false){
    const {animal:j,expression:exp,parts}=state;
    if(parts.some(Boolean)){
      for(const s of [-1,1]){
        wash(78*s,24,29,17,'#f57170',.57);
        for(let z=-1;z<=1;z++)line('M'+(s*79+z*8-2)+' 27l4-6','#cf645c9e',1.9);
        if(j===2)at(0,0,0,()=>line('M92 14l30-8M96 24l30 4M93 34l25 12','#8d5944',2.6),s,1);
      }
      if(j===2)for(let s=-1;s<=1;s++)at(s*25,-86+s*s*6,.16*s,()=>{
        shape('M-8-1Q-6 27 0 28Q7 29 9-1Q1-9-8-1','#ab5e414d')
      });
      if(j===3)shape('M-125-21Q-101-86-48-59Q13-28-39 9Q-119 43-125-21','#c678475c');
    }
    for(let i=0;i<3;i++){
      const pt=parts[i];
      if(!pt){
        if(ghost){c.setLineDash([4,5]);dot(...defaults[i],16,'#fffaf28f','#9a735b',2);c.setLineDash([])}
        continue;
      }
      at(...pt,0,()=>{
        if(i<2){
          if(j===5)oval(0,1,28,35,'#785653','#765345',1.6,i?.61:-.61);
          if(j===5&&![0,5].includes(exp))oval(0,0,19,16,cream);
          eye(exp,i?1:-1);
        }else{
          if(j!==4)oval(0,6,[30,40,31,42,28,38][j],j===3?34:28,'#fff3dfd9');
          mouth(j,exp)
        }
      })
    }
  }
  function sweet(n,x,y,k=1,a=0,seed=13){
    at(x,y,a,()=>{
      if(n===0){
        const r=random(seed);
        for(let i=0;i<17;i++){
          const t=r()*tau,d=Math.sqrt(r())*28;
          at(d*cos(t),d*sin(t),r()*tau,()=>{
            oval(0,1,5.3,2.3,'#a7675a73');
            oval(0,0,5.1,2.3,['#f27268','#faeea0','#f2fdf8','#96c9b1','#9a83d7'][i%5],'#8f554d70',.7);
            line('M-3-1H1','#fff9eca8',1.1)
          });
        }
      }else if(n===1){
        for(let i=0;i<7;i++)at(0,0,i*tau/7,()=>oval(0,-14,8,13,'#fff8ea','#bb795b',1.45));
        dot(0,0,10,'#ffc14f','#ab6b39',1.4);dot(-3,-3,3,'#fff0af')
      }else if(n===2){
        shape('M-4-24Q0-34 6-23L12-11L24-8Q34-6 26 3L16 11L17 24Q17 33 6 26L-3 20L-15 25Q-26 30-22 16L-19 6L-28-4Q-34-13-21-13L-10-13Z','#ffd15f','#b06c44',1.8);
        line('M-15-8Q-2-6 0-21','#fff3b6',3.8);dot(10,7,2,'#fff3b6')
      }else if(n===3)bow(0,-2,0,.92);
      else if(n===4){
        line('M-12 6Q-1-6 4-22Q3-10 14 8','#69834f',3.6);
        leaf(5,-19,1.4,.88);
        for(const s of [-1,1]){
          dot(14*s,9+s*2,14,'#e87168','#934739',1.8);
          oval(14*s-5,4+s*2,5,3,'#ffe1c9',null,0,-.71);
        }
      }else heart(0,0,25,'#f6818a');
    },k)
  }
  function candy(state,base,ghost=false,k=2){
    c=surface(408,394,k);c.translate(204,233);
    if(state.phase>=1){
      for(let i=0;i<2;i++)if(state.ears[i]||ghost)ear(state,i,!state.ears[i]);
    }
    c.drawImage(base,-170,-140,340,280);
    if(state.phase>=2)face(state,ghost&&state.phase===2);
    for(const s of state.sweets)sweet(...s);
    return c.canvas;
  }

  // Small scallops give every bite a soft torn edge at the point of contact.
  function bite(ctx,x,y,r,index){
    c=ctx;const p=new Path2D();
    for(let i=0;i<110;i++){
      const a=i*tau/110,rad=r*(1+.063*sin(8*a+index)+.024*sin(16*a)+.018*sin(27*a));
      p.lineTo(x+cos(a)*rad,y+sin(a)*rad)
    }
    p.closePath();c.save();
    c.globalCompositeOperation='source-atop';shape(p,null,'#fff8e9ca',8);
    shape(p,null,'#b4746182',2.5);
    c.globalCompositeOperation='destination-out';shape(p,'black');
    c.restore()
  }
  function jar(j) {
    const col=colors[j];
    oval(0,29,21,4,'#b8875e33');
    const p=shape('M-16-22L-16-15Q-25-12-25-5L-24 19Q-24 28-14 28L14 28Q24 28 24 20L25-6Q25-13 16-16L16-22Z','#f8efdf');
    c.save();c.clip(p);
    shape('M-26-7C-14 0 3-14 25-7L25 29H-26Z',j?grad(-9,25,col,'#fff4d1',col):grad(-9,28,colors[1],colors[2],colors[3],colors[4],colors[5]));
    const r=random(414);
    for(let i=0;i<152;i++)dot(r()*50-25,r()*33-5,r()*1+.41,r()>.5?'#fff8e7a6':'#97604329');
    grain(-25,-23,50,54);c.restore();
    shape(p,null,'#8e6149',1.8);
    shape('M-19-27Q-16-32 17-29Q22-29 20-21Q16-18-20-20Z',grad(-30,-19,'#ffda99','#c3854f'),'#885937',1.7);
    line('M-14-25h21M11-25h2','#ffe1af',2);
    line('M-19-5L-19 12M-19 16v2','#fff9eddd',3.9);
    dot(0,8,12,'#fff8e7e6','#bc8159',1.2);
    if(!j)spark(0,8,10,'#ffc960');
    if(j===1)heart(0,8,8,'#f47b75');
    if(j===2)dot(0,8,7,'#ffb746','#ce833d',1.2);
    if(j===3)leaf(-5,15,.41,.75);
    if(j===4){
      dot(-2,10,6,'#94d8e5','#6197b4',1.2);dot(4,3,3,'#94d8e5','#6197b4',1.2)
    }
    if(j===5)for(const [x,y] of [[-4,5],[4,6],[0,13]])dot(x,y,4.5,'#bf9dde','#8f6b97',1);
  }
  function icon(type,i){
    c=surface(84,84,2);c.translate(42,42);
    if(type===0)at(0,0,0,()=>jar(i),1.05);
    if(type===1){
      const data={animal:i,expression:0,flavor:0,layers:[[0],[0]],parts:defaults,ears:[[0,1],[0,1]]};
      at(0,i===0?11:7,0,()=>{
        ear(data,0);ear(data,1);
        oval(0,0,146,110,grad(-110,109,'#fff8e6',['#ffc5bc','#f5ba80','#f9bc85','#ffe4b9','#d5c6ed','#fff9e8'][i]),'#9b6551',7);
        at(0,-9,0,()=>face(data),1.27)
      },.201);
    }
    if(type===2){
      dot(0,0,31,'#fff1d6','#b77d59',1.6);
      at(0,-3,0,()=>face({animal:0,expression:i,parts:defaults}),.27);
    }
    if(type===3)sweet(i,0,0,.87,-.09);
    return c.canvas;
  }
  function machine(front){
    c=surface(480,274); c.translate(240,89);
    if(!front){
      wash(0,153,202,25,'#ad6c40',.25);
      for(const s of [-1,1])at(s*105,144,0,()=>{
        shape('M-21-14H22V8Q21 14 13 14H-11Q-20 14-20 10Z','#b37c58',ink,2);
        line('M-15 9L16 8','#efbb7f',2)
      });
      const shell=shape('M-149 77L-155 125Q-158 145-136 146Q-7 157 140 144Q155 143 154 128L149 69Z',
        grad(76,153,'#739988','#9dceb3','#bbdfc4','#8fba9e'),'#79574a',2);
      c.save();c.clip(shell);grain(-160,70,320,83);c.restore();
      line('M-148 135 Q-16 147 148 134','#f7ffe19c',2.5);
      for(const s of [-1,1])at(s*118,125,0,()=>{
        dot(0,0,5,'#d8bc8a',ink,1.3);line('M-2 2l4-4',ink,1.2);
      });
      oval(0,0,213,73,'#f9dcc0',ink,2.4);
      oval(0,0,201,62,grad(-62,59,'#9e8267','#cab192','#ffdfb5','#fff2d4'),ink,1.9);
      oval(0,23,80,30,'#dbc19d','#a27860');
      oval(0,17,58,22,'#8f6f59','#855740');
      oval(0,11,58,22,'#eab773','#835639');oval(0,9,45,14,'#f9dfae','#b58256');
      for(let i=0;i<24;i++)dot(39*cos(tau*i/24),10+11*sin(tau*i/24),1.8,'#916447');
      line('M-185-25Q-147-51-56-56 M-36-58L-15-59','#fff2dc',3.1)
    }else{
      const shell=shape('M-212 0C-210 64-143 116 0 116C140 116 204 67 213 0Q205 17 193 21C123 70-146 79-212 0Z',grad(17,116,'#699386','#9ecbb0','#bfe2c5','#9dc4ae'),ink,2.1);
      c.save();c.clip(shell);
      line('M-200 21 Q0 175 200 21','#789c83',5.2);
      line('M-200 18 Q0 172 200 18','#fff2c5',4.7);
      grain(-218,0,440,125,.9);c.restore();
      shape('M-213-1 C-202 79 183 89 213-2Q220-1 216 13C172 107-182 99-216 10Q-219 1-213-1Z',
        grad(0,83,'#ffcec1','#f89787','#f5a78c','#ec8779'),'#976052',2);
      line('M-207 11Q-185 40-108 55 M-94 58L-81 61M162 42Q197 26 204 15','#ffe3be',2.7);
      at(0,105,0,()=>{
        oval(0,4,48,37,'#a26a4b44');
        oval(0,0,47,37,'#eeba73',ink,2);
        oval(0,-2,41,31,'#fff4d6','#ac744f');
        for(const s of [-1,1]){
          oval(9*s,-14,6,13,'#ffcfba','#ac6f59',1.5,s*.32);
          oval(9*s,-14,2,9,'#e98c79',null,0,s*.32);
        }
        oval(0,4,22,16,'#fffdf0','#985d46',1.7);
        for(const s of [-1,1]){
          oval(9*s,3,1.8,2.4,ink);oval(13*s,8,4,2.3,'#ffad94')
        }
        line('M-4 8Q-1 10 0 6Q1 10 4 8',ink,1.4);dot(0,6,1.7,ink);
      });
      for(const s of [-1,1])at(s*75,118,0,()=>{
        dot(0,2,13,'#876a4f');dot(0,0,13,'#ffe9b1',ink,1.5);
        dot(0,-1,8.4,s===1?'#ec856c':'#f5c45f','#805c42',1.35);
        oval(-3,-4,3,1.7,'#ffefd4',null,0,-.6)
      });
    }
    return c.canvas;
  }
  const bowlBack=machine(false),bowlFront=machine(true);
  function spin(ctx,state,pic,time,drag,lift){
    c=ctx;
    const q=state.turn/100, off=lift*290, move=drag&&!lift;
    const x=240+(move?Math.max(-41,Math.min(41,(drag.x-240)*.26)):0);
    const y=142+(move?Math.max(-24,Math.min(24,(drag.y-142)*.18)):0)+lift*82;
    const k=.44+.56*q+.07*lift;
    c.drawImage(bowlBack,0,178+off,480,274);
    at(240,267+off,0,()=>{
      const pal=state.flavor;
      for(let i=0;i<28;i++){
        const a=i*2.4+time*(move?2:.52),rx=80+3.65*i,ry=16+13*sin(i*3.18)+i*.7;
        oval(0,-5+sin(a)*6,rx,ry,null,(colors[pal||rainbow[Math.floor(i/5)]])+'aa',.83,.1*cos(a));
      }
      for(let i=0;i<50;i++){
        const a=i*2.3+time*(move?1.85:.65),rx=64+(i*53)%117;
        dot(cos(a)*rx,32*sin(a)-6,(i%5)*.52+.6,i%3?colors[pal||rainbow[i%6]]:'#fff9df');
      }
    });
    at(x,y,(x-240)*.004,()=>{
      stick(lift>.5?1:0);
      at(0,0,sin(q*15)*.09,()=>c.drawImage(pic,-170,-140,340,280),k);
    });
    if(lift<.7){
      fade(1-lift,()=>{
        for(let i=0;i<15;i++){
          const a=time*(move?4.8:1.21)+i*.41,s=i%2?1:-1;
          const col=colors[state.flavor||rainbow[Math.floor(i/4)]];
          c.beginPath();c.moveTo(240+s*(64+i*4),266+off+sin(a)*10);
          c.bezierCurveTo(240+s*(220+i*2),256+off+sin(a)*30,x+s*(144*k+26+cos(a)*17),y+36+sin(a)*56,x+s*77*k,y+62*k+sin(a)*18);
          c.strokeStyle=col+'bc';c.lineWidth=i%3===0?1.7:.8;c.stroke();
        }
        for(let i=0;i<10;i++){
          oval(x,y+12+sin(time*1.3+i)*18,161*k+i*.6,26+i*2,null,i%2?'#fff9eba3':colors[state.flavor||rainbow[i%5]]+'8f',.96,.13*sin(i+time));
        }
      });
    }
    if(!state.turn){
      at(x,y,-.25,()=>{
        c.setLineDash([6,10]);line('M71 61C-67 145-174 14-89-69C-24-127 95-87 105-17','#ab7753',2.9);c.setLineDash([]);
        line('M88-31L105-12L118-35','#ab7753',3.7);
        const a=time*1.3;
        spark(106*cos(a),86*sin(a),11);
      });
      spark(x-122,y-64,14);spark(x+86,y+57,8)
    }
    c.drawImage(bowlFront,0,178+off,480,274);
    if(state.turn&&lift===0){
      at(240,370,0,()=>{
        c.beginPath();c.ellipse(0,2,50,41,0,-Math.PI/2,q*tau-Math.PI/2);
        c.lineWidth=6;c.strokeStyle='#e68662';c.stroke();
        dot(50*sin(q*tau),2-41*cos(q*tau),5,'#ffce64','#9e7040',1.2)
      });
    }
  }
  function render(ctx,pic,pose,stage,guide,time){
    c=ctx;
    wash(240,447,104,11,'#ac7653',.21);
    at(pose.x,pose.y,0,()=>{
      stick(1);
      c.drawImage(pic,-204,-233,408,394);
      if(guide>=0){
        const [x,y]=stage===1?[(guide?1:-1)*88,-108]:defaults[guide];
        const v=.5+.5*sin(time*3);
        dot(x,y,18+6*v,'#fff7d95e','#aa694b',1.8);
        dot(x,y,7,'#fff6e2','#965738',1.8);
        if(stage===1)line('M'+(x-9)+' '+(y-26)+'l9-10 9 10','#9d6043',3.5);
      }
      if(stage===3||stage===4){
        spark(-175,-26,12+sin(2*time)*2);spark(162,-104,10);spark(174,41,7,'#ffad9a')
      }
    },pose.kx,pose.ky)
  }
  function burst(ctx,particles,time){
    c=ctx;
    for(const p of particles){
      const v=(time-p.t)/p.life;
      if(v<0||v>1)continue;
      const x=p.x+p.vx*v,y=p.y+p.vy*v+v*v*72;
      fade(1-v*v,()=>{
        if(p.n===1)spark(x,y,p.r,p.col,v*4);
        else if(p.n===2)heart(x,y,p.r,p.col,v);
        else oval(x,y,p.r,p.r*.74,p.col,'#ab784044',.8,v*4);
      })
    }
  }
  function portrait(data,width) {
    const base=body(data,fluff(data.seed),1);
    const image=candy(data,base,false,1);
    c=surface(460,460,width/460);
    at(230,240,-.09,()=>{
      stick();
      c.drawImage(image,-204,-233,408,394);
      spark(-174,-50,14);spark(173,0,9)
    },1.04);
    return c.canvas;
  }
  function complete(ctx,photo){
    c=ctx;
    at(240,231,-.064,()=>{
      shape('M-189-207L192-205L190 209L-192 206Z','#a1734821');
      shape('M-188-213L192-210L190 201L-193 199Z','#fffaf0','#d3b591',1.7);
      shape('M-172-197L176-194L173 151L-173 152Z','#fae8cb');
      c.drawImage(photo,-173,-194,346,346);
      heart(0,174,15,'#ee8d82',.15);line('M-60 175H-25M25 175H60','#caa283',1.8)
    })
  }
  return {surface,tooth,fluff,body,candy,bite,icon,spin,render,burst,portrait,complete,colors,defaults};

})();
