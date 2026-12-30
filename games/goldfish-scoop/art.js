'use strict';
const Paint = (() => {
  const icons={
    back:'<path d="M27 16Q16 15 4 16L14 6M5 16L14 26"/>',
    help:'<path d="M15 3C-2 4-1 30 17 29S33 3 15 3Z" fill="#fff7df"/><path d="M11 12C11 4 27 8 19 15Q15 17 16 20M16 24h.1" stroke-width="2.4"/>',
    close:'<path d="M8 8L24 24M23 8L8 24"/>',
    pause:'<path d="M8 6H13V26H8ZM20 6H25V26H20Z" fill="#87a396"/>',
    retry:'<path d="M6 14C10-3 35 6 25 23Q17 33 7 23M6 6L5 15L14 13"/>',
    drop:'<path d="M16 3C12 11 6 15 7 21C9 32 26 30 25 20Q25 15 16 3Z" fill="#9accd1"/><path d="M11 21Q12 24 14 24" stroke="#fff"/>',
    clock:'<path d="M14 2H19M16 3V6M24 8L26 6"/><circle cx="16" cy="17" r="11" fill="#ffedc3"/><path d="M16 10V17L21 20"/>',
    net:'<path d="M18 20L26 30Q30 30 30 27L20 17Z" fill="#eeb878"/><circle cx="12.7" cy="12.8" r="10.6" fill="#e47859"/><circle cx="12.7" cy="12.8" r="8.2" fill="#fff8e6" stroke="#ab5538" stroke-width=".9"/><path d="M7 13Q8 7 14 7" stroke="#e6d4ae"/>',
    lantern:'<path d="M16 1V5M16 25V31M13 30L14 26M19 30L18 26"/><path d="M10 4H22V26H10Z" fill="#bf9150"/><path d="M10 6C2 9 3 22 10 24H22C30 20 29 9 22 6Z" fill="#ef8960"/><path d="M7 10Q16 12 25 10M6 15Q16 17 26 15M7 20Q16 22 25 20" stroke="#b6543a" stroke-width="1"/><path d="M12 8Q8 14 12 21" stroke="#ffe3a6"/>',
    book:'<path d="M3 7Q9 5 16 9Q24 4 29 6V26Q21 24 16 28Q9 24 3 26Z" fill="#cea173"/><path d="M4 5Q10 3 16 7Q23 3 28 4V23Q21 22 16 25Q9 22 4 23Z" fill="#fff0c8"/><path d="M16 7V25M7 16Q10 11 13 16Q10 20 7 16L6 14V18Z" fill="#e98056"/><path d="M20 12L25 11M20 16L25 15M20 20L23 19" stroke="#ac9268"/>',
    tank:'<path d="M8 6C0 13 2 23 10 27H23C31 21 30 12 24 6" fill="#ecf6ef"/><path d="M5 12Q10 10 16 12T28 12Q31 22 22 27H10Q1 22 5 12Z" fill="#a8dad5" stroke="#68857e"/><path d="M7 4H25Q28 6 25 7H7Q4 6 7 4Z" fill="#ffeab7"/><path d="M10 19Q14 12 19 18L23 15V22L19 20Q14 25 10 19Z" fill="#e58454" stroke-width="1.1"/><path d="M8 12L6 16" stroke="white"/>',
    star:'<path d="M16 2L20 12L30 13L22 20L24 29L16 24L7 29L9 19L2 13L12 11Z" stroke="#a66936" fill="#ffc861"/><path d="M14 14L16 9" stroke="#fff2b3"/>',
    down:'<path d="M9 13L16 20L23 13"/>',
    check:'<circle cx="16" cy="16" r="13" fill="#ccddae"/><path d="M9 16L14 21L23 10" stroke-width="3"/>',
    kick:'<path d="M4 23Q16 14 26 23M7 28Q19 22 28 27" stroke="#68a8ac"/><path d="M6 11L12 17M16 4V13M26 9L21 16" stroke-width="3" stroke="#ca5437"/>'
  };
  const icon=name=>'<svg aria-hidden="true" viewBox="0 0 32 32" stroke-linejoin="round" stroke-linecap="round" fill="none" stroke="#64523f" stroke-width="1.6">'+icons[name]+'</svg>';
  const fish=new Image(),decor=new Image();
  fish.src='fish.webp';decor.src='decor.webp';
  const ready=Promise.all([fish.decode(),decor.decode()]);
  const b=document.createElement('canvas'),c=document.querySelector('#pond'),ctx=c.getContext('2d');
  const tau=Math.PI*2,ink='#79533d';
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  let k=1;
  function paintStyle(d,fill,stroke,w=1){
    if(fill){d.fillStyle=fill;d.fill()}
    if(stroke){d.lineWidth=w;d.strokeStyle=stroke;d.stroke()}
  }
  function line(d,path,stroke,w=1,fill){
    const p=new Path2D(path);
    if(fill){d.fillStyle=fill;d.fill(p)}
    if(stroke){d.lineWidth=w;d.strokeStyle=stroke;d.stroke(p)}
  }
  function oval(d,x,y,rx,ry,fill,stroke,w=1){
    d.beginPath();d.ellipse(x,y,rx,ry,0,0,tau);paintStyle(d,fill,stroke,w)
  }
  function rect(d,x,y,w,h,r,fill,stroke,lw){
    d.beginPath();d.roundRect(x,y,w,h,r);paintStyle(d,fill,stroke,lw)
  }
  function wash(d,x,y,ex,ey,...colors){
    const gradient=d.createLinearGradient(x,y,ex,ey);
    colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color));
    return gradient;
  }
  function lantern(d,x,y,r){
    d.save();d.translate(x,y);d.rotate(r);
    line(d,'M0 -9V1M0 29V45M-2 36L-4 46M2 36L3 46',ink,1.7);
    rect(d,-8,-1,16,33,2,'#936446',ink);
    oval(d,0,15,16,15,wash(d,-14,0,15,0,'#be5138','#ffa46a','#f47d4e','#c64e37'),ink,1.5);
    for(let i=6;i<=24;i+=4.5){
      const w=Math.sqrt(240-(15-i)**2);
      line(d,'M-'+w+' '+i+'q'+w+' 4 '+w*2+' 0','#b04c37aa',1.2);
    }
    line(d,'M-5 3Q-12 12 -9 20','#ffe5a9',2.6);
    rect(d,-4,33,8,4,1,'#e6b35e',ink);
    d.restore()
  }
  function base(h,tank){
    const d=b.getContext('2d');d.setTransform(k,0,0,k,0,0);d.lineCap='round';
    let seed=7; const rng=()=>((seed=seed*16807%2147483647)/2147483647);
    rect(d,7,14,466,h-16,36,'#79533132');
    rect(d,5,8,470,h-15,34,wash(d,0,8,0,h,tank?'#c5e0cf':'#f5ce90',tank?'#86b4aa':'#dfac6e',tank?'#83ada1':'#ca8c58'),ink,2);
    rect(d,7,10,466,h-23,32,null,'#fff1c6',2);
    rect(d,10,13,460,h-30,29,null,'#91654399',1);
    for(let i=0;i<64;i++){
      d.save();d.translate(40+rng()*370,(i%2?11:h-17)+rng()*6);
      line(d,'M0 0q14 -2 39 0',i%3?'#90582960':'#fff1c581',.85);
      d.restore();
    }
    const edge=tank?'#81aaa7':'#8a6247';
    rect(d,17,20,446,h-43,24,wash(d,0,0,0,h,'#71a39e','#99c9c4','#d3e9dc','#a4d6cf','#8dc5c4'),edge,2);
    d.save();d.clip();
    const light=d.createRadialGradient(229,h*.48,8,196,h*.44,h*.65);
    light.addColorStop(0,'#fffce69d'); light.addColorStop(1,'#fffdf200');
    d.fillStyle=light;d.fillRect(0,0,480,h);
    for(let i=0;i<76;i++){
      d.save();d.translate(rng()*480,rng()*h);d.rotate(rng()-.5);
      oval(d,0,0,10+rng()*76,rng()*25,i%2?'#fffde719':'#57a79e0a');
      d.restore()
    }
    for(let i=0;i<36;i++){
      d.save();d.translate(20+rng()*424,25+rng()*(h-45));d.scale(.5+rng(),.55+rng());
      line(d,'M0 0q5 -3 10 0t10 0','#fffef689',1.4);
      if(i%4===0)line(d,'M7 5q6 2 11 0','#fffcf494',1.3);
      d.restore();
    }
    if(tank)for(let i=0;i<130;i++)oval(d,17+rng()*446,h-23-rng()*18,5+rng()*8,3+rng()*5,['#ece0b8','#b9ab93','#e5bf98','#a9ada2'][i%4],'#88735083');
    rect(d,20,24,440,h-51,21,null,'#4b7b791e',7);
    rect(d,22,27,436,h-56,21,null,'#fff9e79e',2);
    d.restore();
    for(let x of [11,469])for(let y of [h*.3,h*.71]){
      rect(d,x-7,y-12,14,24,3,'#839992',ink,1.2);
      for(let i of [-6,6]){
        oval(d,x,y+i,3,3,'#ffd484',ink);
        line(d,'M'+(x-1.5)+' '+(y+i+1.4)+'l3 -3',ink)
      }
    }
    if(!tank){lantern(d,43,11,-.11);lantern(d,437,11,.1)}
    const grain=d.getImageData(0,0,b.width,b.height),a=grain.data;
    for(let i=0;i<a.length;i+=4){
      const z=(rng()-.5)*15;
      a[i]+=z;a[i+1]+=z;a[i+2]+=z;
    }
    d.putImageData(grain,0,0)
  }
  function layout(g,tank){
    const box=c.parentElement.getBoundingClientRect();
    const w=Math.min(box.width,box.height*1.44,820);
    if(w<2)return;
    const h=Math.min(740,Math.floor(box.height*480/w));
    k=Math.min(2.5,Math.max(1,w*devicePixelRatio/480));
    c.style.width=w+'px';c.style.height=w*h/480+'px';
    c.width=b.width=480*k;c.height=b.height=h*k;
    Scoop.resize(g,h);base(h,tank);
  }
  function tile(d,img,id,width){
    const cols=img===fish?4:3,h=width*256/280;
    d.drawImage(img,id%cols*280,Math.floor(id/cols)*256,280,256,-width/2,-h/2,width,h)
  }
  function spark(d,x,y,size){
    d.save();d.translate(x,y);d.scale(size,size);
    line(d,'M0 -9Q1 -1 6 0Q1 1 0 9Q-1 1 -6 0Q-1 -1 0 -9Z','#bd822c',1.2,'#fff0a5');
    d.restore()
  }
  function drawFish(d,f,scale,target=false){
    const size=Scoop.sizes[f.id]*scale;
    const wave=quiet.matches?0:Math.sin(f.swim);
    d.save();d.translate(f.x,f.y);
    oval(d,3,size*.25,size*.37,size*.13,'#437d7925');
    d.save();d.scale(-f.dx,1);
    d.rotate(-Scoop.clamp(f.vy*.002,-.25,.25)+wave*(f.kick?.15:.042));
    tile(d,fish,f.id,size);
    d.restore();
    if(f.id>=8)spark(d,-size*.37,-size*.27,.77+wave*.12);
    if(target){
      d.save();d.translate(0,-size*.4);
      line(d,'M-11 -11L0 1L11 -11Z','#78432c',2,'#ffb43e');
      line(d,'M-6 -9h12','#fff6d1',2);
      d.restore();
    }
    if(f.kick||f.warn){
      d.save();d.translate(f.dx*size*.29,-size*.28);d.scale(f.dx,1);
      const path=f.kick?'M2 0L7 -13M9 5L22 -4M12 12L25 11':'M4 1L7 -9M10 5L19 0';
      line(d,path,'#fffce5',6);line(d,path,f.kick?'#cd4430':'#de931c',3);
      d.restore();
    }
    d.restore();
  }
  function hoop(d,n,g,broken){
    d.save();d.translate(n.x,n.y);
    d.save();d.rotate(n.tilt);
    rect(d,-8,51,16,103,7,wash(d,-7,0,8,0,'#cf603e','#ffb068','#d05438'),ink,2);
    line(d,'M-4 70V141','#ffe2a6',1.6);
    for(let y=58;y<=70;y+=4)rect(d,-9,y,18,4,2,'#eac184',ink);
    oval(d,0,144,3,3,'#783f2b','#ffcf88');
    d.restore();
    oval(d,0,2,58,58,'#fffbe6cc',ink,8);
    oval(d,0,1,58,58,null,'#e57049',5.4);
    oval(d,0,-1,58,58,null,'#ffd291',1.6);
    if(broken){
      line(d,'M-49 -13L-25 -10L-21 -22L-14 -20L-4 -30L6 -26L22 -39L18 -22L28 -22L37 -11L31 -5L45 7L28 4L30 14L24 18L30 37L15 24L8 27L2 23L-9 29L-13 23L-32 36L-24 14L-38 11L-26 5L-31 -3Z','#9c815d',1.4,'#9fcfc4');
      line(d,'M-32 36L-21 5L-13 23Z M22 -39L6 -26L13 -11Z M28 4L18 -2L30 14Z','#aa8b67',1.3,'#f4e5bd');
      line(d,'M-21 -22l-9 -8l3 -4l-5 -6M2 23l-4 15l6 5l-1 9','#977959',1.7)
    }else{
      d.setLineDash([4,6]);oval(d,0,0,38,38,null,'#a88453aa',1.4);d.setLineDash([]);
      if(g.wet>66)line(d,'M-18 50l-5 -10l5 -4l-8 -13M49 -21l-8 10l-5 -6l-8 4','#bf7657',1.8)
    }
    d.restore()
  }

  function draw(g,tank,items,food){
    const d=ctx,h=g.h;
    d.setTransform(1,0,0,1,0,0);d.clearRect(0,0,c.width,c.height);d.drawImage(b,0,0);
    d.setTransform(k,0,0,k,0,0);d.lineCap='round';d.lineJoin='round';
    d.save();rect(d,17,20,446,h-43,24);d.clip();
    const t=quiet.matches?0:g.t;
    for(let i=0;i<22;i++){
      const x=32+(i*183.85)%416+5*Math.sin(t+i),y=h-(i*151.2+t*(6+i%6))%h,r=2+i%5;
      oval(d,x,y,r,r,'#fffcee2d','#fafff4b3',1.4);
      oval(d,x+r*.3,y-r*.45,r*.32,r*.24,'#ffffffa6')
    }
    if(g.tier)for(let i=0;i<12;i++){
      d.save();d.translate(40+(i*157)%387+24*g.tier*(1-Math.cos(t*1.32)),45+i*(h-84)/11);
      d.scale(g.flow/36,1);line(d,'M-22 0H8M4 -4L9 0L4 4','#48888373',1.5);
      d.restore()
    }
    if(tank)for(const o of items){
      d.save();d.translate(o.x*480,o.y*h);
      oval(d,0,36,39,6,'#516c562d');tile(d,decor,o.id,104);d.restore()
    }
    if(food?.active)for(let j=0;j<5;j++)oval(d,food.x+Math.sin(j*3)*15,food.y+Math.cos(j*4)*9,3,3,'#cc7f41',ink);
    if(!tank&&g.bait){
      const {x,y,id,left}=g.bait,f=g.fish.find(f=>f.id===id);
      d.save();d.setLineDash([3,6]);d.lineWidth=3;d.strokeStyle='#a7592e';
      d.beginPath();d.moveTo(f.x,f.y);d.lineTo(x,y);d.stroke();d.setLineDash([]);
      oval(d,x,y,28,28,'#ffe9a78a','#fff7ce',5);
      d.beginPath();d.arc(x,y,28,-Math.PI/2,tau*left/3.4-Math.PI/2);
      d.strokeStyle='#be6836';d.stroke();
      for(let j=0;j<7;j++)oval(d,x+Math.sin(j*4.1)*14,y+Math.cos(j*3.4)*10,4,4,'#f6ac46',ink);
      oval(d,f.x,f.y,48,44,null,'#ffe092',3);
      d.restore()
    }
    const n=g.net;
    if(n)hoop(d,n,g,false);
    for(const f of g.fish)drawFish(d,f,tank?.77:.9,!tank&&g.level>=0&&g.targets[g.haul.length]===f.id);
    d.restore();
    if(n){
      const bad=Scoop.message(g)==='wrong'||n.fish?.kick||n.speed>210||n.reverse||g.wet+(n.fish?.id>=8?16:10)>=100;
      const color=bad?'#c74c31':n.ready?'#267951':'#468a71';
      d.beginPath();d.arc(n.x,n.y,64,-Math.PI/2,tau*n.progress-Math.PI/2);
      d.strokeStyle='#fff9df';d.lineWidth=10;d.stroke();d.lineWidth=6;d.strokeStyle=color;d.stroke();
      if(n.ready||bad){
        d.save();d.translate(Scoop.clamp(n.x,40,440),n.y>91?n.y-66:n.y+66);
        oval(d,0,0,15,15,color,'#fffde6',2);
        line(d,bad?'M0 -8V2M0 8v.1':'M-7 0L-2 6L8 -6','#fffde6',3.7);d.restore()
      }
    }
    const e=g.effect;
    if(e){
      const p=e.age/.74;
      d.save();d.globalAlpha=Math.min(1,(1-p)*3);
      const bounce=quiet.matches?0:Math.sin(Math.PI*p);
      oval(d,e.x,e.y+18,58+p*33,35+p*20,null,'#fffcf5',3);
      for(let i=0;i<7;i++){
        const a=i*2.4,x=e.x+Math.cos(a)*(63+bounce*22),y=e.y+Math.sin(a)*(51+bounce*18)-bounce*14;
        oval(d,x,y,2+2*bounce,4+3*bounce,'#abd9ce','#fffde9',1.7)
      }
      d.translate(0,(e.y>130?-1:1)*bounce*28);
      hoop(d,e,g,e.kind==='tear');
      if(e.kind==='catch'){
        drawFish(d,{...e.fish,x:e.x,y:e.y},1.04);
        spark(d,e.x-58,e.y-46,1.55);spark(d,e.x+38,e.y-54,1.15)
      }
      d.restore()
    }
  }
  return {icon,ready,layout,draw};
})();
