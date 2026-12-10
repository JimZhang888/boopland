(function (root) {
  'use strict';
  const colors = ['#e9e4d7','#c7ac8d','#edcf87','#d5a393','#b4bd9b','#9cbed0','#b8acbd','#d49e82','#a7c5bd','#e2be74'];
  const ink = '#626755', atlas = new Image();
  let loaded = false;
  const ready = new Promise(resolve => {
    atlas.onload = () => { loaded = atlas.naturalWidth > 0; resolve(loaded); };
    atlas.onerror = () => resolve(false);
  });
  atlas.src = new URL('assets/paper-birds-v1.png', document.currentScript.src).href;

  function pencilBird(ctx, level) {
    ctx.fillStyle = colors[level]; ctx.strokeStyle = ink; ctx.lineWidth = .025;
    ctx.beginPath();
    for (let i=0;i<=80;i++) {
      const a=i/80*Math.PI*2, radius=.94 + .025*Math.sin(i*2.1+level);
      const x=Math.cos(a)*radius,y=Math.sin(a)*radius;
      i?ctx.lineTo(x,y):ctx.moveTo(x,y);
    }
    ctx.closePath(); ctx.fill();ctx.stroke();
    ctx.fillStyle='#fffdf4aa';ctx.beginPath();ctx.ellipse(0,.34,.59,.48,0,0,Math.PI*2);ctx.fill();
    for(const sign of [-1,1]) {
      ctx.strokeStyle='#7c806455'; ctx.lineWidth=.03;
      ctx.beginPath();ctx.ellipse(sign*.71,.19,.16,.35,sign*-.5,0,Math.PI*2);ctx.stroke();
      ctx.fillStyle=ink;ctx.beginPath();ctx.ellipse(sign*.27,-.18,.046,.07,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#ce9c7e88';ctx.beginPath();ctx.ellipse(sign*.39,.02,.12,.07,0,0,Math.PI*2);ctx.fill();
    }
    ctx.fillStyle='#c89c5f';ctx.beginPath();ctx.moveTo(-.1,-.03);ctx.lineTo(0,-.11);ctx.lineTo(.1,-.03);ctx.lineTo(0,.08);ctx.closePath();ctx.fill();
    ctx.strokeStyle='#7d816344';ctx.lineWidth=.015;
    for(let i=0;i<28;i++) {
      const a=i*2.399+level, d=.56+(i%4)*.08, x=Math.cos(a)*d,y=Math.sin(a)*d;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(a)*.09,y+Math.sin(a)*.09);ctx.stroke();
    }
    if(level===9){
      ctx.fillStyle='#d3b875';ctx.strokeStyle='#a39262';
      ctx.beginPath();ctx.moveTo(-.27,-.78);ctx.lineTo(-.34,-1.04);ctx.lineTo(-.12,-.91);
      ctx.lineTo(0,-1.13);ctx.lineTo(.12,-.91);ctx.lineTo(.34,-1.04);ctx.lineTo(.27,-.78);ctx.closePath();ctx.fill();ctx.stroke();
    }
  }

  function bird(ctx,x,y,r,level,angle=0,opacity=1,pop=1,showLevel=true){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(r*pop,r*pop);ctx.globalAlpha*=opacity;
    ctx.lineCap='round';ctx.lineJoin='round';
    if(loaded){
      const w=atlas.naturalWidth/5,h=atlas.naturalHeight/2;
      ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
      ctx.drawImage(atlas,level%5*w,Math.floor(level/5)*h,w,h,-1.12,-1.13,2.24,2.24);
    }else pencilBird(ctx,level);
    if(showLevel){
      ctx.fillStyle='#fffef7';ctx.strokeStyle='#b5bca9';ctx.lineWidth=.018;
      ctx.beginPath();ctx.arc(.63,.66,.23,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle=ink;ctx.font='600 .29px "Segoe UI", sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(level+1),.63,.675);
    }
    ctx.restore();
  }
  root.BirdMergeArt={bird,colors,ready,get loaded(){return loaded;}};
})(typeof globalThis!=='undefined'?globalThis:this);
