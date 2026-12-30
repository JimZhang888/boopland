(() => {
  'use strict';
  const E=CookieEngine, A=CookieArt, colors=['#b5452b','#246f5e'];
  const pad=15, tau=Math.PI*2;
  let c;
  function box(x,y,w,h,r,fill,edge,lw=1.5) {
    c.beginPath();c.roundRect(x,y,w,h,r);
    if(fill){c.fillStyle=fill;c.fill()}
    if(edge){c.lineWidth=lw;c.strokeStyle=edge;c.stroke()}
  }
  function stroke(d,col,w){
    c.lineWidth=w;c.strokeStyle=col;c.stroke(new Path2D(d));
  }
  function circle(x,y,r,col,edge,w=2) {
    c.beginPath();c.arc(x,y,r,0,tau);
    if(col){c.fillStyle=col;c.fill()}
    if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
  }
  function cross(x,y) {
    c.save();c.translate(x,y);
    circle(0,0,17,'#fff6da','#b43f28',2.4);
    stroke('M-7 -7L7 7M7 -7L-7 7','#b43f28',5);
    c.restore()
  }
  function arrow(x,y,a,color,scale) {
    c.save();c.translate(x,y);c.rotate(a);c.scale(scale,scale);
    const d='M-7 -9L3 0L-7 9';
    stroke(d,'#fffce9',9);stroke(d,color,5);
    c.restore()
  }
  const point=(l,i)=>E.at(l,i).map(n=>n*100+pad+50);
  function tray(l,s){
    const w=l.w*100,h=l.h*100;
    box(2,2,w+26,h+26,26,'#d9ae77','#a88255',1.5);
    box(2,1.5,w+26,h+22.5,25,'#f9dda8','#ae8a60',1.5);
    box(6,5,w+18,h+14,20,null,'#ffefce',1.5);
    box(11,11,w+8,h+8,14,'#dac295','#cca678',2);
    for(let i=0;i<l.tiles.length;i++){
      const [x,y]=point(l,i),k=l.tiles[i], r=11+Math.sin(i+6)*1.3;
      box(x-49,y-49,98,98,r,(i+Math.floor(i/l.w)*(1-l.w%2))%2?'#f9edda':'#fff6e5','#d8c19c',1.05);
      box(x-47,y-47,94,93,r,null,'#fff9e9',1.85);
      c.save();c.translate(x,y);
      if (k==='#')A.draw(c,i%2?'rock':'stone',0,0,.98,false,Math.sin(i*.9)*.11);
      if (k==='o')A.draw(c,'mat',0,0,1,false,Math.sin(i)*.03);
      if (k==='~')A.draw(c,E.hollow(l,s,i)?'broken':'frost',0,0);
      if ('^>v<'.includes(k))A.draw(c,'butter'+'^>v<'.indexOf(k),0,0);
      if (k==='!'){
        c.save();
        circle(0,0,39,'#dde5b9','#598055',3);
        c.setLineDash([4,7]);
        circle(0,0,32,null,'#6e9158',5);
        c.restore();
        for(let n=0;n<8;n++){
          c.rotate(Math.PI/4);
          stroke('M-6 -35L0 -44L6 -35','#50724b',4);
        }
      }
      if (k==='U')A.draw(c,'gate',0,0);
      if(E.fruitAt(l,s,i))A.draw(c,'berry',0,k==='U'?3:0,k==='U'?.86:1.13,false,k==='U'?0:.21);
      c.restore()
    }
  }
  function sweep(l,t,alpha=1){
    if(['switchAnt','reverse','edge'].includes(t.error))return;
    const [x,y]=point(l,t.fixed),[a,b]=point(l,t.moving),[u,v]=point(l,t.corner);
    const rad=Math.atan2(b-y,a-x),sign=t.dir,col=t.error?'#b3442e':colors[t.j];
    c.save();c.globalAlpha=alpha;
    c.fillStyle=col+'18';c.beginPath();c.moveTo(x,y);c.arc(x,y,103,rad,rad+sign*Math.PI/2,sign<0);c.fill();
    c.setLineDash([7,6]);
    box(u-42,v-42,84,84,13,t.hit===t.corner?'#cf573439':'#f1bf393b',t.hit===t.corner?col:'#b3832c',2.4);
    const q=rad+sign*1.25;
    c.beginPath();c.arc(x,y,100,rad+sign*.38,q,sign<0);
    c.strokeStyle='#fffae8';c.lineWidth=7;c.stroke();
    c.strokeStyle=col;c.lineWidth=3.9;c.stroke();c.setLineDash([]);
    arrow(x+100*Math.cos(q),y+100*Math.sin(q),q+sign*Math.PI/2,col,1.1);
    if(t.slide){
      t.slide.mid.forEach((p,j)=>{
        const [px,py]=point(l,p), {dx,dy}=t.slide;
        arrow(px+dx*49,py+dy*49,Math.atan2(dy,dx),col,1.1);
        if(t.state)box(px+dx*100-43,py+dy*100-43,86,86,16,'#ffce4d2e','#cd8328',3);
      });
    }
    c.restore()
  }
  function markers(l,t,light){
    const [x,y]=point(l,t.landing),col=colors[t.j];
    const vacant='.RG'.includes(l.tiles[t.landing]);
    if(light)box(x-44,y-44,88,88,15,col+'10',col,3.4);
    if(vacant){
      circle(x,y,light?19:16,light?col:'#fffaf0',col,2.3);
      circle(x,y,light?8:6,light?'#fff8e3':col);
    }else{
      circle(x+30,y+29,12,col,'#fff4dd',2.5);
      stroke('M'+(x+25)+' '+(y+29)+'h10m-5 -5v10','#fff6dd',2.9);
    }
  }
  const ease=t=>t*t*(3-2*t);
  function render(canvas,l,s,layer={}) {
    const w=l.w*100+pad*2,h=l.h*100+pad*2;
    canvas.style.aspectRatio=w+' / '+h;
    const bounds=canvas.getBoundingClientRect(), dpr=Math.min(3,Math.max(1.6,devicePixelRatio||1));
    const width=Math.round(bounds.width*dpr),height=Math.round(bounds.height*dpr);
    if(!width||!height)return;
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
    c=canvas.getContext('2d');
    c.setTransform(width/w,0,0,height/h,0,0);c.clearRect(0,0,w,h);
    c.lineCap=c.lineJoin='round';c.imageSmoothingQuality='high';
    const {anim,preview,selected=-1,won=false}=layer,t=anim?.move||preview;
    const old=anim?.from||s, prog=anim?anim.p:0;
    const f=anim?.reverse?1-prog:prog;
    const phase=t?.slide&&!t.error ? Math.min(1,f/.64):f;
    const display=anim&&f<.82?old:s;
    tray(l,display);
    let ends=old.ends.map(i=>point(l,i)),face=won&&!anim?1:0,lift=0;
    if (t) {
      sweep(l,t,anim&&!t.error?1-f*.6:1);
      if(anim){
        const j=t.j,[x,y]=ends[j],[a,b]=ends[1-j],start=Math.atan2(b-y,a-x);
        let r=ease(phase)*Math.PI/2;
        if(t.error){
          face=2;
          r=Math.sin(f*Math.PI)*(t.error==='edge'?.125:t.error==='corner'?.54:t.error==='rock'||t.error==='hole'?.9:t.error==='jam'?1.5:.045);
        }else lift=3.4*Math.sin(f*Math.PI);
        ends[1-j]=[x+100*Math.cos(start+t.dir*r),y+100*Math.sin(start+t.dir*r)];
        if(t.slide&&!t.error){
          const amt=ease(Math.max(0,(f-.64)/.36))*100;
          ends=ends.map(([u,v])=>[u+amt*t.slide.dx,v+amt*t.slide.dy])
        }
      }
    }
    if (!anim&&!won) {
      for(let k=0;k<4;k++){
        const m=E.turn(l,s,k);
        if (!m.state||(selected!==-1&&selected!==m.j)) continue;
        if(!t||t.error||k===t.k)markers(l,m,k===t?.k);
      }
    }
    const j=t?.j??(selected!==-1?selected:s.last>=0?1-s.last:s.back!==-1?s.back>>1:-1);
    if(!won&&j>=0&&!t?.error){
      const [x,y]=ends[j];
      circle(x,y,46,colors[j]+'15',colors[j],3.3);
    }
    if(anim?.celebrate){
      const bounce=Math.sin(anim.celebrate*Math.PI);
      lift=7*bounce;face=1;
      for(const [x,y] of ends){
        c.save();c.globalAlpha=bounce;
        for(let i=0;i<7;i++){
          const rad=1.13+i*tau/7, r=30+anim.celebrate*27;
          c.save();c.translate(x+Math.cos(rad)*r,y+Math.sin(rad)*r);c.rotate(rad);
          stroke('M-6 0H6M0 -4V4',i%2?'#f7a033':'#7c9b47',3);c.restore()
        }
        c.restore();
      }
    }
    A.pair(c,ends[0],ends[1],face,lift);
    if(t?.error) {
      if(t.hit<0){
        cross(...t.aim.map((v,i)=>Math.max(21,Math.min((i?h:w)-21,pad+50+v*100))));
      }else {
        const [x,y]=point(l,t.hit);box(x-45,y-45,90,90,14,'#bc3b3017','#ba402d',3);cross(x+16,y-17)
      }
    }
    if(anim&&!anim.reverse&&t.state&&f>.52) {
      const a=(f-.52)/.48;
      for(let i of [...l.fruit,...l.frost]){
        let berry=E.fruitAt(l,old,i)&&!E.fruitAt(l,s,i);
        if(!berry&&(E.hollow(l,old,i)||!E.hollow(l,s,i)))continue;
        let [x,y]=point(l,i);c.save();c.globalAlpha=1-a;
        if(berry)A.draw(c,'berry',x,y-a*55,.8);
        for(let m=0;m<9;m++){
          let q=m*2.4,r=15+a*(35+m*2);
          circle(x+Math.cos(q)*r,y+Math.sin(q)*r,4-a*2,berry?'#e26346':'#ec99ba','#fff2d8',1)
        }
        c.restore()
      }
    }
  }
  function cell(canvas,l,e){
    const b=canvas.getBoundingClientRect();
    return E.index(l,Math.floor(((e.clientX-b.left)/b.width*(l.w*100+30)-pad)/100),
      Math.floor(((e.clientY-b.top)/b.height*(l.h*100+30)-pad)/100))
  }
  window.CookieBoard={render,cell};
})();
