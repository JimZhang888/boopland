(() => {
  'use strict';
  const {W,H,N,tools,source}=Bay;
  const canvas=document.querySelector('canvas'),g=canvas.getContext('2d');
  const art={}, still=matchMedia('(prefers-reduced-motion: reduce)');
  const ready=Promise.all([...tools,'flag','crab','happy'].map(name=>{
    const img=art[name]=new Image();
    img.src='assets/'+name+'.webp';
    return img.decode();
  }));
  window.BooplandLoader?.waitFor(ready);
  const sheet=document.createElement('canvas'),p=sheet.getContext('2d');
  const layer=document.createElement('canvas'),l=layer.getContext('2d');
  const D=20;
  layer.width=D*W;layer.height=D*H;
  const pixels=l.createImageData(layer.width,layer.height);
  const field=[];
  for(let y=0;y<D*H;y++)for(let x=0;x<D*W;x++){
    const a=Math.max(0,Math.min(W-1.001,(x+.5)/D-.5)),b=Math.max(0,Math.min(H-1.001,(y+.5)/D-.5));
    const u=a%1,v=b%1;
    field.push([(a|0)+W*(b|0),(1-u)*(1-v),u*(1-v),(1-u)*v,u*v]);
  }
  function water(w,alpha,live){
    const data=pixels.data;
    for(let k=0,j=0;k<field.length;k++,j+=4){
      const f=field[k],i=f[0],h=w[i]*f[1]+w[i+1]*f[2]+w[i+W]*f[3]+w[i+W+1]*f[4];
      const deep=Math.min(1,h*1.9),foam=live?Math.max(0,1-Math.abs(h-.029)*32):0;
      data[j]=105-70*deep+155*foam;
      data[j+1]=212-64*deep+48*foam;
      data[j+2]=207-36*deep+48*foam;
      data[j+3]=alpha*Math.min(1,h*39)*(130+100*deep+105*foam);
    }
    l.putImageData(pixels,0,0);g.drawImage(layer,0,0,W,H);
  }
  function sprite(name,x,y,width,height=width,ctx=g){
    let img=art[name],scale=Math.min(width/img.width,height/img.height);
    let w=scale*img.width,h=scale*img.height;
    ctx.drawImage(img,x-w/2,y-h/2,w,h);
  }
  function blob(ctx,x,y,w,h,color){
    ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill();
  }
  function round(ctx,x,y,w,h,r,color,edge){
    ctx.beginPath();ctx.roundRect(x,y,w,h,r);
    if(color){ctx.fillStyle=color;ctx.fill()}
    if(edge){ctx.strokeStyle=edge;ctx.stroke()}
  }
  function stroke(ctx,color,width,...pts){
    ctx.beginPath();ctx.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i],pts[i+1]);
    ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();
  }
  let seed=51,cache='',scale=1;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function ground(s){
    const key=s.id+'/'+canvas.width;
    if(key===cache)return;
    cache=key;seed=51;sheet.width=canvas.width;sheet.height=canvas.height;
    p.scale(scale,scale);p.lineCap='round';
    const sand=p.createLinearGradient(0,0,1,9);
    sand.addColorStop(0,'#ddb781');sand.addColorStop(.25,'#f5d79e');sand.addColorStop(.72,'#f8dfae');sand.addColorStop(1,'#f9e9c5');
    p.fillStyle=sand;p.fillRect(0,0,W,H);
    for(let i=0;i<420;i++)blob(p,random()*W,random()*H,.15+random()*.54,.08+random()*.2,i%2?'#fffce410':'#cd8c4010');
    for(let i=0;i<13800;i++)blob(p,random()*W,random()*H,.005+random()*.014,.006+random()*.008,i%2?'#a66e342b':'#fffee17a');
    for(let i=0;i<N;i++){
      const x=i%W,y=i/W|0;
      if(s.mark[i]===1&&y){
        const r=x?11:0,d=x?-1:1;
        const tide=p.createLinearGradient(r,0,r+d,0);
        tide.addColorStop(0,'#7ab6b8df');tide.addColorStop(1,'#b1d8c78a');
        blob(p,r,y+.5,.89,.65,tide);
        stroke(p,'#fff5dbbe',.028,r+.24*d,y+.34,r+.41*d,y+.29,r+.57*d,y+.34);
        stroke(p,'#fff5dbbe',.018,r+.35*d,y+.7,r+.52*d,y+.65,r+.71*d,y+.7);
      }
      if(s.mark[i]===4){
        round(p,x+.04,y+.04,.92,.92,.16,'#9e7c5b43');
        for(let k=0;k<4;k++)stroke(p,'#885b3b96',.023,x+.21,y+.31+.16*k,x+.74,y+.16+.16*k);
      }
      if(random()<.19&&!s.mark[i]){
        let a=x+.2+random()*.54,b=y+.2+random()*.52;
        for(let j=0;j<3;j++){blob(p,a,b,.046,.032,'#c7975975');blob(p,a,b-.016,.032,.017,'#fff3cc');a+=.07;b+=random()*.12-.06}
      }
    }
    p.setLineDash([.05,.065]);
    for(let i=1;i<=10;i++)stroke(p,'#8f6e433c',.018,i,1,i,9);
    for(let j=1;j<=8;j++)stroke(p,'#8f6e433c',.018,0,j,11,j);
    p.setLineDash([]);
    const under=p.createLinearGradient(0,0,0,1.18);under.addColorStop(0,'#68b4bb');under.addColorStop(.82,'#9fd9cc');under.addColorStop(1,'#fffadf');
    p.fillStyle=under;p.beginPath();p.moveTo(0,0);p.lineTo(11,0);
    for(let j=110;j>=0;j--)p.lineTo(j/10,1+.065*Math.sin(j/2)+.024*Math.cos(j*.89));p.closePath();p.fill();
    p.strokeStyle='#fffde5';p.lineWidth=.047;p.stroke();
    for(let k=0;k<130;k++){
      let x=random()*11,y=random()*.85;
      stroke(p,k%3?'#fffdf890':'#307e8a42',.016,x,y,x+.04+random()*.15,y-.012);
    }
    for(let i=0;i<3;i++)round(p,s.x-1+i+.02,7.05,.96,.9,.19,'#fff8da88');
    p.setLineDash([.1,.09]);p.lineWidth=.03;round(p,s.x-.97,7.03,2.94,.95,.18,null,'#b86a4e');
    p.setLineDash([]);
  }
  function arrow(x,y,a,bright){
    g.save();g.translate(x,y);g.rotate(a);
    blob(g,0,0,.32,.34,bright?'#236d79be':'#487d7d81');
    stroke(g,'#fffdf2',.072,0,-.19,0,.18);
    stroke(g,'#fffdf2',.072,-.16,.05,0,.2,.16,.05);g.restore();
  }
  const drops=Array.from({length:520},(_,k)=>({x:0,y:0,age:k%20}));
  let lastFrame;
  function current(f){
    let elapsed=Math.min(5,Math.max(0,f.t-lastFrame||1));lastFrame=f.t;
    if(still.matches)return;
    for(let j=0;j<drops.length;j++){
      const d=drops[j];
      d.age-=elapsed;
      if(d.age<=0||d.x<0||d.x>=W||d.y<0||d.y>=H){
        d.x=random()*W;d.y=random()*H;d.age=7+random()*16;
      }
      const i=Math.floor(d.x)+W*Math.floor(d.y),h=f.water[i];
      if(h<.035){d.age=0;continue}
      const u=f.vx[i]/(.32+h),v=f.vy[i]/(.32+h);
      if(Math.abs(u)+Math.abs(v)>.025)stroke(g,'#fffef5ae',.021,d.x,d.y,d.x+u*.45,d.y+v*.45);
      if(j%3===0)blob(g,d.x,d.y,.027,.027,'#fffef7b0');
      d.x+=u*.55*elapsed;d.y+=v*.55*elapsed;
    }
  }
  function draw(s,f,preview,hover,tool,effect,now){
    const w=Math.round(canvas.clientWidth*Math.min(devicePixelRatio,2.5));
    if(!w)return;
    if(canvas.width!==w||scale===1){
      canvas.width=w;canvas.height=Math.round(w*H/W);scale=w/W;
      g.setTransform(scale,0,0,scale,0,0);g.lineCap='round';g.lineJoin='round';
    }
    ground(s);
    g.drawImage(sheet,0,0,W,H);
    const anim=still.matches?0:Math.sin(now*.004);
    for(let i=W;i<N;i++){
      const x=i%W,y=i/W|0,z=s.bed[i];
      if(z<-.08){
        const depth=Math.min(1,-z);
        const trench=g.createLinearGradient(x,y,x,y+1);
        trench.addColorStop(0,'#815b35');trench.addColorStop(.4,'#b68d59');trench.addColorStop(1,'#dab67d');
        g.lineWidth=.027;round(g,x+.045,y+.07,.91,.89,.23,trench,'#a87745');
        for(const n of Bay.near[i])if(s.bed[n]<-.08){
          if(n===i+1||n===i-1)round(g,x+(n>i?.6:-.38),y+.2,.78,.64,.12,'#bc935f');
          else round(g,x+.18,y+(n>i?.58:-.37),.64,.82,.1,'#b9905c');
        }
        stroke(g,'#f1c891',.027,x+.27,y+.76,x+.46,y+.79,x+.57,y+.77);
        blob(g,x+.46,y+.43,.24,.14,'rgba(108,73,46,'+depth*.3+')');
      }
      if(z>.022&&z<2){
        blob(g,x+.5,y+.57,.28+z*.18,.17+z*.15,'#cca05ebf');
        blob(g,x+.5,y+.5,.27+z*.18,.16+z*.15,'#f3c97f');
        stroke(g,'#ffefc6',.035,x+.37,y+.47,x+.48,y+.42,x+.64,y+.43);
      }
    }
    if(f){
      water(f.water,1,true);current(f);
      if(!still.matches)for(let i=0;i<N;i++)if(f.load[i]>.004){
        const n=Math.min(10,Math.ceil(140*f.load[i]));
        for(let a=0;a<n;a++){
          const u=(a*2.719+f.t*.013+i*.71)%1,v=(a*.437+i*.27+f.t*.025)%1;
          blob(g,i%W+.08+.84*u,(i/W|0)+.1+.8*v,.025,.016,'#deae67b3');
        }
      }
    }
    else if(preview)water(preview.trace,.88,false);
    else if(s.turn)water(s.trace,.32,false);
    if(!f&&!preview&&s.id===0&&!s.turn&&tool===0&&s.spent<5){
      g.setLineDash([.11,.07]);g.lineWidth=.04;
      round(g,3.04,5.04,4.92,.92,.18,'#fff7d277','#728354');g.setLineDash([]);
      for(let x=3;x<=7;x++)if(!s.height[55+x]){g.globalAlpha=.45;sprite('wall',x+.5,5.5,.84);g.globalAlpha=1}
    }
    const outlets=f?.drainage||Bay.drains(s);
    for(let i=W;i<N;i++){
      const x=i%W+.5,y=(i/W|0)+.5;
      if(outlets[i]){
        blob(g,x,y,.45,.34,'#458fa555');
        if(outlets[i]===4)sprite('shell',x,y,.82);
        else{
          const dest=Bay.near[i].find(j=>outlets[j]>outlets[i]);
          const dx=dest%W-i%W,dy=(dest/W|0)-(i/W|0);
          stroke(g,'#1b626e',.07,x-.15*dx-.17*dy,y-.15*dy+.17*dx,x+.12*dx,y+.12*dy,x-.15*dx+.17*dy,y-.15*dy-.17*dx);
        }
      }
      if(s.mark[i]===3)sprite('stone',x,y,.96);
      if(s.height[i]){
        let h=s.height[i],tower=s.kind[i]===2;
        blob(g,x,y+.29,.48,.14,'#92441444');
        if(tower)sprite('tower',x,y-.04,.94,Math.min(1.25,.6+h*.42));
        else{
          const size=Math.min(1,.55+h*.57);
          sprite('wall',x,y+.24-size*.12,1.03*size);
          if(h>1.18)sprite('wall',x,y-.16,.94);
        }
        if(s.armor[i])sprite(tools[s.armor[i]],x+.2,y+.14,.51);
        round(g,x-.35,y+.34,.7,.067,.03,'#925f3d');
        round(g,x-.35,y+.34,.7*Math.min(1,h/(tower?2.6:2)),.067,.03,'#80a05d');
        if(preview&&preview.height[i]<.04){
          stroke(g,'#a73c2c',.08,x-.2,y-.24,x+.2,y+.2);stroke(g,'#a73c2c',.08,x+.2,y-.24,x-.2,y+.2);
        }
      }else if(!f&&s.delta[i]<-.08){
        stroke(g,'#a75d37',.047,x-.23,y-.09,x,y+.12,x+.23,y-.09);
      }
    }
    blob(g,s.x+.5,8.14,1.09,.21,'#9f693037');
    sprite('flag',s.x+.5,7.54,1.66);
    if(s.hp<70){
      for(let j=0;j<(s.hp<35?2:1);j++){
        const x=s.x+.12+.78*j;
        stroke(g,'#8b4a2e',.033,x,7.48,x+.08,7.65,x-.015,7.72,x+.06,7.94);
      }
    }
    for(let i of source(s)||[])arrow(i%W+.5,(i/W|0)+.5+(i<W?.06*anim:0),i<W?0:i%W?Math.PI/2:-Math.PI/2,true);
    if(!f&&hover>=0){
      const x=hover%W,y=hover/W|0;
      if(tool===2||s.kind[hover]===2){
        g.setLineDash([.12,.09]);g.lineWidth=.035;round(g,x-2,y-2,5,5,.22,'#9ccc7b32','#577f50');g.setLineDash([]);
      }
      g.lineWidth=.045;round(g,x+.035,y+.035,.93,.93,.13,'#fffbe72b','#5a744f');
      if(!s.mark[hover]&&!s.height[hover]){g.globalAlpha=.65;sprite(tools[tool],x+.5,y+.5,.78);g.globalAlpha=1}
    }
    if(effect&&now-effect.time<440&&!still.matches){
      let t=(now-effect.time)/440,x=effect.i%W+.5,y=(effect.i/W|0)+.5;
      g.globalAlpha=1-t;
      for(let j=0;j<9;j++)blob(g,x+Math.cos(j*8)*(.3+t*.55),y+Math.sin(j*8)*.31-t*(1-t)*2,.048,.046,effect.bad?'#bb472b':'#fffef3');
      g.globalAlpha=1;
    }
    if(f)round(g,0,8.9,W*f.t/Bay.T,.1,.035,'#31777f');
  }
  window.BayPaint={draw,ready};
})();