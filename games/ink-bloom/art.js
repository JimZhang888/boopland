'use strict';
const Art = (() => {
  const TAU = Math.PI*2, ink = '#684b36';
  const palettes = [
    ['#f79080','#be4a39','#ffbba7'],
    ['#ffcf61','#ba7419','#ffe899'],
    ['#8fbcf2','#436fba','#c6e6fc'],
    ['#cf9ae8','#9050ab','#efd0fc'],
    ['#91c568','#478440','#c9efac']
  ];
  function random(seed) {
    return () => (seed = seed * 16807 % 2147483647) / 2147483647;
  }
  function shape(g,path,fill,line=ink,width=1) {
    if(typeof path==='string')path=new Path2D(path);
    if(fill){g.fillStyle=fill;g.fill(path)}
    if(line){g.strokeStyle=line;g.lineWidth=width;g.stroke(path)}
  }
  function oval(g,x,y,a,b,fill,line=null,width=1,angle=0) {
    const path=new Path2D();
    path.ellipse(x,y,a,b,angle,0,TAU);
    shape(g,path,fill,line,width);
  }
  function at(g,x,y,scale,angle,paint) {
    g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);
    paint(g);g.restore();
  }

  // Three rows of centred illustrations. Bake the contact shadow once per piece.
  const sheet=document.querySelector('#petals'), pieces=[];
  function piece(g,id,x,y,size) {
    if(!sheet.complete||!sheet.naturalWidth)return false;
    if(!pieces[id]) {
      const tile=sheet.naturalWidth/3, c=document.createElement('canvas');
      c.width=c.height=tile+48;
      const ctx=c.getContext('2d');
      ctx.shadowColor='#72391646';
      ctx.shadowBlur=id===5?15:9;
      ctx.shadowOffsetY=id===5?12:7;
      ctx.drawImage(sheet,id%3*tile,Math.floor(id/3)*tile,tile,tile,24,24,tile,tile);
      pieces[id]=c;
    }
    const w=size*pieces[id].width/(sheet.naturalWidth/3);
    g.drawImage(pieces[id],x-w/2,y-w/2,w,w);
    return true;
  }
  function star(g,x,y,r,fill,line=ink) {
    if(!fill&&piece(g,8,x,y,r*2.12))return;
    const path=new Path2D();
    for(let j=0;j<10;j++) {
      const angle=TAU*j/10-1.61, radius=r*(j%2?.53:1);
      path.lineTo(x+Math.cos(angle)*radius,y+Math.sin(angle)*radius);
    }
    path.closePath();shape(g,path,fill||'#ffda69',line,r*.115);
  }
  function sprig(g) {
    piece(g,7,0,-10,42);
  }
  function flower(g,k) {
    if(piece(g,k,0,0,96))return;
    // Keep all five shapes playable even while the artwork is loading.
    const n=[5,10,4,6,3][k], [base,line]=palettes[k];
    for(let j=0;j<n;j++)at(g,0,0,1,TAU*j/n,()=>{
      oval(g,0,-22,Math.min(26,97/n),22,base,line,1.5);
    });
    oval(g,0,0,10,10,'#ffdb78',ink,1.2);
  }
  function bee(g) {
    if(!piece(g,5,0,0,55))oval(g,0,0,17,11,'#ffcb48',ink,3);
  }
  function stamp(g,k) {
    if(!piece(g,6,0,0,97))oval(g,0,0,44,43,'#fffbef',ink,1.5);
    at(g,0,-6,1,-.07,()=>{
      oval(g,0,0,38,35,palettes[k][0]+'25',palettes[k][1]+'bc',1.5);
      g.scale(.73,.68);
      flower(g,k);
    });
  }
  function paper() {
    const c=document.createElement('canvas'), n=c.width=c.height=220;
    const g=c.getContext('2d'), d=g.createImageData(n,n), rand=random(362);
    for(let i=0;i<d.data.length;i+=4) {
      const color=rand()>.54?255:60;
      d.data.set([color,color-9,color-20,Math.floor(rand()*10)],i);
    }
    g.putImageData(d,0,0);
    for(let i=0;i<80;i++) oval(g,rand()*n,rand()*n,.4,rand()*4,'#6b4b2a10',null,0,rand()*TAU);
    return c.toDataURL();
  }
  return {ink,random,palettes,shape,oval,at,star,sprig,flower,bee,stamp,paper};
})();
