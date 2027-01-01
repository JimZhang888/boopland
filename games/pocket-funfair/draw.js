'use strict';
const FairArt=(()=>{
  const sheet=new Image(),animals=new Image();
  sheet.src='park.webp';animals.src='visitors.webp';
  const sprites=[sheet.decode(),animals.decode()];
  for(const sprite of sprites)window.BooplandLoader?.waitFor(sprite);
  const ready=Promise.all(sprites);
  const canvas=document.querySelector('canvas'),c=canvas.getContext('2d');
  const tiles=[[39,5,345,399],[454,6,337,401],[850,42,394,354],[28,423,354,379],
    [408,433,417,358],[842,432,403,361],[20,812,378,428],[410,850,413,360],[889,825,319,405]];
  const sprite=[-1,0,1,3,6,5,4,7,2,8];

  const tau=Math.PI*2;
  const xy=i=>[60+i%7*100,60+Math.floor(i/7)*100];
  const cell=(x,y)=>x>=10&&x<710&&y>=10&&y<710?Math.floor((x-10)/100)+7*Math.floor((y-10)/100):-1;
  function item(ctx,k,x,y,size){
    const r=tiles[sprite[k]],w=size*r[2]/Math.max(r[2],r[3]),h=w*r[3]/r[2];
    ctx.drawImage(sheet,...r,x-w/2,y-h/2,w,h);
  }
  function animal(ctx,type,frame,x,y,h,flip=false){
    const r=[0,352,724,1086],cols=[0,363,724,1087,1448];
    ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);
    ctx.drawImage(animals,cols[frame],r[type],cols[frame+1]-cols[frame],r[type+1]-r[type],-h/2,-h,h,h);
    ctx.restore();
  }
  function icon(k,cls=''){
    let style;
    if(k===0)style='background:repeating-linear-gradient(-8deg,#f5c88b 0 22%,#bf8146 23% 29%);clip-path:polygon(33% 14%,82% 14%,95% 88%,5% 88%)';
    else{
      const [x,y,w,h]=k<10?tiles[sprite[k]]:[1087,[0,352,724][k-10],361,360];
      const size=Math.max(w,h),a=(k<10?1254:1448)/size,b=(k<10?1254:1086)/size;
      style='background:url('+(k<10?'park':'visitors')+'.webp) '+((x+(w-size)/2)/size/(a-1)*100)+'% '+((y+(h-size)/2)/size/(b-1)*100)+'%/'+(a*100)+'% '+(b*100)+'% no-repeat';
    }
    return '<span aria-hidden="true" class="art '+cls+'" style="'+style+'"></span>';
  }  function paint(f,l,w=1.5){
    if(f){c.fillStyle=f;c.fill()}
    if(l){c.strokeStyle=l;c.lineWidth=w;c.stroke()}
  }
  function box(x,y,w,h,r,f,l,m){c.beginPath();c.roundRect(x,y,w,h,r);paint(f,l,m)}
  function dot(x,y,w,h,f,l,m){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);paint(f,l,m)}
  function line(x,y,u,v,l,w){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);paint(null,l,w)}
  function label(t,x,y,size,col){
    c.font='bold '+size+'px "Segoe UI",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(t,x,y);
  }
  function tag(x,y,t,col='#486745'){
    const w=Math.max(30,t.length*14+10);
    box(x-w/2,y-15,w,29,13,col,'#fff9dc',2);
    label(t,x,y,21,'white');
  }
  let seed;
  function random(){return (seed=seed*16807%2147483647)/2147483647}
  function field(s){
    seed=73;
    box(1,1,718,718,25,'#f4dca8','#aa8153',2);
    box(7,7,706,706,19,'#e4e8bf','#c6a67d',2);
    for(let i=0;i<49;i++){
      const [x,y]=xy(i),locked=Park.locked(s,i);
      box(x-49.5,y-49.5,99,99,10,locked?'#f2e6c9':['#e6ebc3','#e0e9b7','#e4eac0'][Math.floor(random()*3)]);
      c.setLineDash([4,7]);box(x-48,y-48,96,96,9,null,locked?'#ceba92':'#94a97885',1.45);c.setLineDash([]);
      for(let j=0;j<5;j++){
        const u=x+random()*76-38,v=y+random()*75-35;
        dot(u,v,random()*12+5,random()*5+2,locked?'#dfc38f30':'#99b0651a');
        if(j%3===0&&!locked){
          line(u-4,v-4,u,v,'#83975099',2);line(u+1,v,u+4,v-7,'#8caa5999',2);
        }
      }
      if(locked){
        if(i===21||i===27||i===3){
          line(x,y,x,y+28,'#ad7f52',7);
          box(x-26,y-20,52,39,6,'#f2ca86','#b78a5e',2);
          line(x-9,y,x+9,y,'#92633d',4);line(x,y-10,x,y+10,'#92633d',4);
        }else{
          box(x-6,y-3,12,11,3,'#c4aa7d');
          box(x-4,y-9,8,12,4,null,'#c4aa7d',2);
        }
      }
    }
    for(let layer=0;layer<2;layer++)s.grid.forEach((b,i)=>{
      if(!b||b.k!==0&&b.k!==8)return;
      const [x,y]=xy(i),w=b.up?83:64;
      const color=layer?(b.up?'#ffefca':'#f7dfb5'):'#bb9965';
      dot(x,y,w/2-layer*2,w/2-layer*2,color);
      for(const j of Park.near[i]){
        const a=s.grid[j];if(!a)continue;
        const [u,v]=xy(j),to=a.k===0||a.k===8?.52:.25;
        line(x,y,x+(u-x)*to,y+(v-y)*to,color,(a.k===0||a.k===8?w:38)-layer*4);
      }
    });
    s.grid.forEach((b,i)=>{
      if(b?.k!==0)return;
      const [x,y]=xy(i);
      for(let j=0;j<7;j++){
        const u=x+random()*42-21,v=y+random()*44-22;
        box(u-6,v-3,13,7,3,'#fff8e084','#d3a67588',1);
      }
      if(b.up)label('»',x+29,y+22,26,'#947142');
    });
    for(let j=0;j<6500;j++){
      const x=random()*692+14,y=random()*692+14;
      line(x,y,x+random()*3,y-1,j%2?'#80654012':'#ffffff40',1.2);
    }
  }
  // Draw large moving parts separately. Riders are real guests in service order.
  function wheel(x,y,riders,p){
    y-=7;
    for(const d of [-1,1]){
      line(x,y,x+24*d,y+51,'#835c35',8);line(x,y,x+24*d,y+51,'#95b992',5);
    }
    dot(x,y,38,38,null,'#946034',7);dot(x,y,38,38,null,'#f6c268',4);
    for(let j=0;j<8;j++){
      const t=tau*(j/8+p),u=x+38*Math.cos(t),v=y+38*Math.sin(t);
      line(x,y,u,v,'#ab763b',3);
      dot(u,v,12,12,['#e78264','#95bfac','#f3c15e','#81b4cf'][j%4],'#955331');
      box(u-8,v-6,16,10,4,'#fff3d9');line(u,v-6,u,v+3,'#b6814f',1);
      const r=riders[j/2];
      if(r)animal(c,r.type,3,u,v+6,27);
    }
    dot(x,y,12,12,'#d5754e','#a97641');label('★',x,y,19,'#ffe099');
  }
  function train(x,y,riders,p){
    const height=t=>y+2-27*Math.sin(t*Math.PI*1.48);
    for(let j=0;j<=5;j++){
      const u=x-43+17*j,v=height(j/5);
      line(u,y+37,u,v,'#aa7440',5);line(u+1,y+37,u+1,v,'#f8cb88',2);
      if(j)line(u-17,y+37,u,v,'#be8d55',2);
    }
    c.beginPath();
    for(let j=0;j<=50;j++)c.lineTo(x-43+86*j/50,height(j/50));
    paint(null,'#904626',9);paint(null,'#e97550',5);paint(null,'#ffd291',1);
    const cars=Math.max(3,riders.length);
    for(let j=0;j<cars;j++){
      const t=.03+j*.17+(.94-.17*(cars-1))*(1-Math.cos(tau*p*2))/2;
      const u=x-43+86*t,v=height(t);
      c.save();c.translate(u,v);c.rotate(Math.atan((height(t+.01)-v)/.86));
      if(riders[j])animal(c,riders[j].type,3,0,-10,33);
      box(-11,-15,22,13,4,'#e46948','#84402c',2);
      dot(0,-3,4,4,'#fbd078','#76503b');c.restore();
    }
  }
  let ground,layout;
  function draw(s,sel,focus,bubbles,frac){
    c.lineJoin='round';c.lineCap='round';c.clearRect(0,0,720,720);
    const key=s.land+';'+s.grid.map(b=>b?b.k+(b.up?'u':''):'').join(',');
    if(layout!==key||ground.width!==canvas.width){
      field(s);layout=key;ground=document.createElement('canvas');ground.width=ground.height=canvas.width;
      ground.getContext('2d').drawImage(canvas,0,0);
    }else c.drawImage(ground,0,0,720,720);
    const cost=Park.map(s,45).cost,load=Park.loads(s),tags=[];
    for(let i=0;i<49;i++){
      const [x,y]=xy(i),b=s.grid[i];
      if(sel>=0&&!b&&!Park.locked(s,i)&&(sel===0||Park.linked(s,i,cost))){
        box(x-45,y-45,90,90,13,'#fff9d756','#66844d',2);
        label('+',x,y,32,'#728c47');
      }
      if(!b)continue;
      if(!Park.linked(s,i,cost))tags.push([x+26,y-29,'×','#b04a32']);
      if(Park.jammed(b,load[i])){
        box(x-37,y-37,74,74,22,'#d4713745','#c65c30',4);
        tags.push([x+24,y-29,'!','#ae4426']);
      }
      if(!b.k)continue;
      const r=s.people.filter(g=>g.mode==='ride'&&g.dest===i),p=r.length?(s.tick+frac-b.start)/(b.until-b.start):0;
      const q=s.people.filter(g=>g.dest===i&&g.mode==='queue').length;
      dot(x-3,y+32,43,12,'#6c4d2e23');dot(x,y+31,35,8,'#88613336');
      if(b.k===4)wheel(x,y,r,p);
      else if(b.k===7)train(x,y,r,p);
      else{
        item(c,b.k,x,y-7,b.k===8?102:b.k===1?112:96);
        if([1,5].includes(b.k))r.forEach((g,j)=>{
          const t=tau*(p+j/r.length);
          animal(c,g.type,3,x+Math.sin(t)*28,y+16+Math.cos(t)*8+Math.sin(3*t)*3,38,Math.cos(t)<0);
        });
        else if(r.length)r.forEach((g,j)=>animal(c,g.type,1,x+24-j*44,y+37,44,j===0));
      }
      if(b.sign!=null&&Park.linked(s,i,cost)&&Park.linked(s,b.sign,cost)){
        const [u,v]=xy(b.sign);
        c.save();c.translate(x+26,y-30);c.rotate(Math.atan2(v-y,u-x));
        dot(0,0,15,15,'#386870','#fff4d6',2);
        line(-8,0,8,0,'#fff9e6',3);
        for(const dy of [-6,6])line(2,dy,8,0,'#fff9e6',3);
        c.restore();
      }
      if(q)tags.push([x-30,y+32,''+q,'#975728']);
      if(b.up)tags.push([x+32,y+32,'↑']);
      if(b.boost>s.tick)tags.push([x-25,y-32,'×2','#396e83']);
      if(p)box(x-27,y+41,54*p,6,3,'#55844e','#fff8d7');
    }
    const visitors=[];
    for(const g of s.people){
      if(g.mode==='ride')continue;
      const [x,y]=xy(g.pos),[u,v]=xy(g.route[0]??g.pos);
      const t=Math.min(1,g.step+(Park.jammed(s.grid[g.pos],load[g.pos])?.08:.2)*frac);
      const frame=g.mode==='walk'?[0,1,2,1][Math.floor((s.tick+frac)/1.65)%4]:1;
      let dx=(g.id%3-1)*14,dy=(g.id%2)*11;
      if(g.mode==='queue'){
        const [a,b]=xy(g.dest);
        dx+=(a-x)*.24;dy+=(b-y)*.24;
      }
      visitors.push([g.type,frame,x+(u-x)*t+dx,y+(v-y)*t+dy+14,48,u<x||g.mode==='queue'&&g.dest<g.pos,g.patience<24]);
    }
    if(s.phase==='plan')for(let j=0;j<3;j++)visitors.push([s.invite<0?j:s.invite,1,305+j*55,690+j%2*9,63,j===2]);
    for(const [k,f,x,y,h,l,m] of visitors.sort((a,b)=>a[3]-b[3])){
      dot(x,y-2,14,4,'#8a583b47');animal(c,k,f,x,y,h,l);if(m)label('!',x,y-h-5,22,'#aa3e22');
    }
    if(s.phase==='plan'&&s.day>=3)tag(394,616,s.invite<0?'＋':'+6');
    for(const a of tags)tag(...a);
    for(const b of bubbles.slice(-4)){
      const [x,y]=xy(b.i);
      tag(x,Math.max(24,y-30-b.age*.048),b.h?'♥ +'+b.n:'+'+b.n,b.h?'#b45444':'#806027');
    }
    if(focus>=0){const [x,y]=xy(focus);box(x-45,y-45,90,90,12,null,'#a64429',4)}
  }
  return {draw,ready,icon,xy,cell};
})();



