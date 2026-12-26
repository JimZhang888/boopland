/* Painted surfaces, cached once per shape at print resolution. */
(() => {
  'use strict';
  const cache=new Map(), pi=Math.PI;
  let seed=92;
  function random(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  function tools(c){
    c.lineCap=c.lineJoin='round';
    function paint(f,s,l=1){
      if(f){c.fillStyle=f;c.fill()}
      if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}
    }
    function path(p,s,l,f) {
      c.beginPath();c.moveTo(...p[0]);
      for(let i=1;i<p.length;i++){
        const t=p[i];if(t.length===2)c.lineTo(...t);else if(t.length===4)c.quadraticCurveTo(...t);else c.bezierCurveTo(...t);
      }
      paint(f,s,l);
    }
    function rect(x,y,w,h,r,f,s,l) {
      c.beginPath();c.roundRect(x,y,w,h,r);paint(f,s,l);
    }
    function oval(x,y,r,t,f,s,l) {
      c.beginPath();c.ellipse(x,y,r,t,0,0,2*pi);paint(f,s,l);
    }
    function wash(x,y,X,Y,...colors){
      const g=c.createLinearGradient(x,y,X,Y);
      colors.forEach((z,i)=>g.addColorStop(i/(colors.length-1),z));return g;
    }
    return {path,rect,oval,wash,paint};
  }
  function paper(c,strength=1) {
    const w=c.canvas.width,h=c.canvas.height;
    const img=c.getImageData(0,0,w,h),data=img.data;
    let f=0;
    for(let i=0;i<data.length;i+=4) {
      f=f*.72+(random()-.5)*5;
      const v=(random()+random()-1)*15+f;
      for(let j=i;j<i+3;j++)data[j]+=v*strength;
    }
    c.putImageData(img,0,0);
  }
  const palette={
    wood:['#fac170','#f3a54e','#dc8138'],clock:['#ec8662','#e7774d','#cb573f'],
    arch:['#b6d4c9','#91b9b2','#79a59d'],lime:['#ffe7ba','#f6d7a4','#e0ba82'],
    stone:['#c6cbc6','#abb8b3','#949f9c'],roof:['#779a94','#638a87','#426868'],
    mat:['#b5cc85','#a9c67b','#92b765']
  };
  function dial(c,x,y,s) {
    const {oval,path,wash}=tools(c);
    const ink='#704d37';
    c.save();c.translate(x,y);c.scale(s/100,s/100);
    oval(1,4,46,46,'#872e1e66');
    oval(0,0,46,46,wash(-36,-30,20,38,'#fff3b7','#e8ab5a','#bc7740'),ink,1.6);
    oval(0,0,42,42,'#f7cf7b','#966333',1);
    oval(0,0,39,39,wash(0,-40,0,40,'#edd5a6','#fff8de','#fff0c7'),ink,1.6);
    for(let i=0;i<12;i++){
      c.rotate(pi/6);
      path([[0,-34],[0,i%3===2?-27:-31]],ink,i%3===2?3.3:2);
    }
    path([[-16,-11],[0,0],[18,-18]],'#54483c',5);
    oval(0,0,4.7,4.7,'#dc8450',ink,1.6);
    oval(-1,-1,1.6,1.5,'#ffe3a1');
    path([[-38,-18],[-28,-38,-9,-41]],'#fff9d4',1.8);
    c.restore();
  }
  function windows(c,w,h,clock) {
    const {path,oval,rect,wash}=tools(c);
    const ink=clock?'#994b35':'#776150', trim=clock?'#ffd99e':'#fff1c6';
    let rows=Math.max(1,Math.floor(h/100)),cols=Math.max(1,Math.floor(w/58));
    const W=Math.min(38,w/cols*.56,h/rows*.49),H=W*1.53;
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
      const x=(j+.5)*w/cols-W/2,y=(i+.5)*h/rows-H/2;
      rect(x-2,y+1,W+5,H+4,[W/2,W/2,2,2],'#84462544');
      rect(x-2,y-2,W+4,H+2,[W/2,W/2,2,2],trim,ink,1.3);
      rect(x+2,y+2,W-4,H-5,[W/2,W/2,1,1],wash(x,y,x+W,y+H,'#476164','#6a8989','#9ab0a9'),ink,1.1);
      path([[x+W*.29,y+H*.46],[x+W*.7,y+H*.2]],'#faedd799',2);
      path([[x+W*.5,y+3],[x+W*.5,y+H-3]],trim,2);
      path([[x+2,y+H*.5],[x+W-2,y+H*.5]],trim,2);
      rect(x-4,y+H-2,W+8,5,1.5,trim,ink,1);
    }
  }
  function surface(kind,width,height,side=2) {
    const w=Math.round(width*100),h=Math.round(height*100),key=[kind,w,h,side].join('/');
    if(cache.has(key))return cache.get(key);
    const t=document.createElement('canvas');t.width=w*2;t.height=h*2;
    const c=t.getContext('2d',{willReadFrequently:true});c.scale(2,2);
    seed=w*1000+h;
    const {path,rect,oval,wash}=tools(c);
    const colors=palette[kind],ink=kind==='wood'?'#995227':kind==='roof'?'#355556':'#74604b';
    const rnd=random;
    c.fillStyle=wash(0,0,w*.32,h,...colors);c.fillRect(0,0,w,h);
    for(let i=0;i<w*h/130;i++){
      const x=rnd()*w,y=rnd()*h;
      oval(x,y,4+10*rnd(),5+10*rnd(),rnd()>.33?'#fffbdf0b':'#64381b06');
    }
    if(kind==='wood'){
      for(let i=0;i<w/3;i++){
        const x=rnd()*w,y=rnd()*h;
        path([[x,y],[x+rnd()*5-2,y+23,x+.6,y+rnd()*50+20]],rnd()<.6?'#a8542538':'#ffeba86e',rnd()+.3);
      }
      for(let x=24;x<w;x+=74){
        const y=h*(.18+.64*rnd());
        oval(x,y,3,8,'#ad62232a','#a65e2844',.8);
        oval(x,y,1,4,'#af5f2938');
        path([[x-4,y-21],[x-8,y,x-4,y+22]],'#99572c55',.8);
      }
      if(side===1){
        for(let i=5;i<h;i+=8)oval(w*.5,h*.5,i*.6,i,'','#99491a33',1);
      }else{
        for(const y of [6,h-15]){
          rect(0,y,w,9,0,'#d1752b69','#b46731',1);
          path([[1,y+10],[w,y+10]],'#ffe5a1',1.3);
          for(const x of w>56?[11,w-11]:[w/2]){
            oval(x,y+4,2.6,2.6,'#b27037','#8e4e2d',1);
            oval(x-.5,y+3.5,1.3,1,'#fff0b6');
          }
        }
        // Two enamel chevrons identify every removable face.
        const a=Math.min(.97,w/61,h/92);
        c.save();c.translate(w/2,h/2);c.scale(a,a);
        for(let j=-1;j<=1;j+=2){
          const p=[[j*4,-14],[j*17,0],[j*4,14]];
          path(p,'#b45d29',10);path(p,'#fff3cb',6.6);
        }
        c.restore();
      }
    }else if(kind==='mat'){
      rect(6,6,w-12,h-12,18,'#aacc7811','#edf3ca',3.4);
      c.setLineDash([9,7]);rect(15,15,w-30,h-30,12,null,'#fffde6',3);c.setLineDash([]);
      const r=Math.min(w,h)*.22;
      oval(w/2,h/2,r,r,null,'#fffde2',5);
      oval(w/2,h/2,r*.76,r*.76,null,'#f8ffe0',2);
      path([[w/2,h/2-r*.47],[w/2,h/2],[w/2+r*.32,h/2+r*.19]],'#fffeeb',10);
    }else if(kind==='roof'){
      for(let j=0;j<h;j+=18){
        for(let i=(j%36)?0:-12;i<w;i+=24){
          path([[i,j],[i,j+9],[i+11,j+18,i+24,j+9],[i+24,j]],'#345554aa',1.3);
          path([[i+3,j+11],[i+12,j+17,i+21,j+12]],'#c9debf7a',1.6);
        }
      }
    }else if(kind==='clock'){
      for(let i=0;i<w;i+=20)path([[i,0],[i+.6,h]],'#863e2c33',1);
      if(side!==0)dial(c,w/2,h/2,w*.85);
      else windows(c,w,h,true);
      for(const y of [1,h-10]){
        rect(-1,y,w+2,9,0,'#f5b16c','#a15c36',1.4);
        path([[1,y+1.3],[w,y+1.3]],'#ffdc8d',1.8);
      }
    }else if(kind==='arch'&&side!==1){
      rect(-1,0,w+2,8,0,'#65958d','#526e68',1);
      rect(-1,h-7,w+2,8,0,'#84a59a','#526e68',1);
      for(let n=Math.round(w/39),i=0;i<n;i++){
        const x=(i+.5)*w/n;
        rect(x-8,h/2-11,16,23,8,'#527571','#ffe9ba',1.8);
        path([[x-5,h/2+4],[x+4,h/2-5]],'#efedd253',2);
      }
    }else{
      for(let i=0;i<h;i+=23){
        path([[0,i],[w,i]],'#79583240',1.4);
        path([[0,i+1.6],[w,i+1.6]],'#fff6d37f',1);
        for(let j=(i%46===0?0:23);j<w;j+=46){
          path([[j,i],[j+.6,i+22]],'#785d4d4d',1.3);
          if(rnd()<.55)rect(j+2,i+2,42,18,3,'#fff6cf24');
        }
      }
      if(kind==='lime'&&side!==1)windows(c,w,h,false);
    }
    if(kind!=='mat') {
      // Worn bevel, an uneven reflected line and soft edge occlusion.
      rect(1,1,w-2,h-2,3,null,'#79543244',4);
      path([[3,h-4],[3,3],[w-3,3]],'#fff8cf99',2);
      for(let i=0;i<w/2;i++){
        let x=rnd()*w;
        path([[x,h-2],[x+2,h-3-rnd()*6]],'#794e3631',.76);
      }
      for(const [x,y] of [[0,0],[w,0],[0,h],[w,h]])oval(x,y,4,4,'#ffe8b897');
    }
    paper(c);
    cache.set(key,t);
    return t;
  }
  function jar(c,x,y,s) {
    const {path,rect,oval,wash}=tools(c);
    c.save();c.translate(x,y);c.scale(s/100,s/100);
    const ink='#456077';
    path([[-19,-114],[-18,-85,-47,-92,-45,-52],[-43,-15,-26,-16,-25,-6],[-5,0,17,0,25,-6],[29,-18,45,-24,45,-55],[45,-85,20,-85,19,-114],[-19,-114]],ink,1.8,wash(-45,0,45,5,'#6e9cb7','#b1d5e0','#89b6d0','#4e80ad'));
    for(let j=-1;j<=1;j++){
      const a=27*j,b=-56+Math.abs(j)*6;
      for(let i=0;i<6;i++){
        const t=i*pi/3;
        oval(a+Math.cos(t)*9,b+Math.sin(t)*10,4,6,'#fff9df');
      }
      oval(a,b,5,5,'#edb05b');
    }
    path([[-32,-80],[0,-66,32,-80]],'#fff0b1',3);
    path([[-29,-21],[0,-10,29,-21]],'#f3d499',3);
    rect(-28,-12,56,10,4,'#5984a5',ink,2);
    rect(-26,-119,52,11,4,'#5895b8',ink,2);
    oval(0,-119,26,6,'#ffdd98',ink,1.5);oval(0,-119,19,4,'#385773');
    path([[-28,-74],[-37,-66,-37,-53]],'#fffdeeac',4);
    c.restore();
  }
  globalThis.WreckPaint={surface,tools,jar,paper,dial};
})();
