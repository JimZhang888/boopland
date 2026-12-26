/* Hand-drawn blocks, ink and paper. All artwork is made here, in local face coordinates. */
const PrintArt = (() => {
  'use strict';
  const PI=Math.PI, tau=2*PI;
  const ink=['#c45138','#316f9c'], dark=['#963e2d','#304f72'], pale=['#ffddbc','#d7e9ec'];
  const cache=new Map();
  function seed(n) {return ()=> (n=n*16807%2147483647)/2147483647}
  function path(g,d,fill,stroke,w=1) {
    const p=typeof d==='string'?new Path2D(d):d;
    if(fill){g.fillStyle=fill;g.fill(p,'evenodd')}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke(p)}
  }
  function oval(g,x,y,rx,ry,c,s,w=1,tilt=0) {
    const p=new Path2D(); p.ellipse(x,y,rx,ry,tilt,0,tau);
    path(g,p,c,s,w);
  }
  function rect(g,x,y,w,h,r,c,s,l=1) {
    const p=new Path2D();p.roundRect(x,y,w,h,r);
    path(g,p,c,s,l);
  }
  function grad(g,a,b){
    const p=g.createLinearGradient(-35,-50,30,47);p.addColorStop(0,a);p.addColorStop(1,b);return p;
  }
  function raster(key,paint,size=320){
    if(cache.has(key))return cache.get(key);
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=size;
    const g=canvas.getContext('2d');
    g.translate(size/2,size/2);g.scale(size/100,size/100);
    g.lineJoin=g.lineCap='round';
    paint(g);
    cache.set(key,canvas);
    return canvas;
  }
  function grain() {
    return raster('paper',g=>{
      const data=g.createImageData(256,256),r=seed(324);
      for(let i=0;i<data.data.length;i+=4){
        const k=r()<.54?255:90;
        data.data.set([k,k-10,k-20,Math.floor(r()*14)],i);
      }
      g.putImageData(data,0,0);
      for(let i=0;i<450;i++){
        const x=100*r()-50,y=100*r()-50;
        path(g,'M'+x+' '+y+'l'+(r()*1.7)+' '+(r()-.5),null,'#845d3313',r()*.4);
      }
    },256)
  }
  function fibre(g,r,n=430){
    for(let i=0;i<n;i++){
      const x=r()*99-49.5,y=r()*99-49.5;
      oval(g,x,y,.16+r()*.7,.12+r()*.52,i%2?'#fff7d528':'#69370d11');
    }
  }
  // Icons share the same 100 x 100 design grid on the stamp, pad and targets.
  function glyph(g,id,c,cut) {
    g.save();g.lineJoin=g.lineCap='round';
    const fill=d=>path(g,d,c), line=(d,w=4)=>path(g,d,null,cut,w);
    switch(id){
      case 0: // leaf
        fill('M-23 26 Q-44 3 -22 -19 C-6 -33 19 -28 34 -41 Q43 -11 25 15 Q4 39 -23 26Z');
        line('M-25 27Q5 4 22 -19M1 4Q5 -6 2 -18M-12 17Q1 13 13 16',5);
        path(g,'M-37 39Q-29 27 -19 21',null,c,7);
        break;
      case 1: // cherry blossom
        for(let i=0;i<5;i++){
          fill('M0 1 C-16 -7 -26 -29 -9 -40 Q-4 -43 0 -34 Q6 -45 11 -39 C26 -28 15 -7 0 1');
          g.rotate(tau/5);
        }
        oval(g,0,0,9,9,cut);oval(g,0,0,4,4,c);
        for(let i=0;i<5;i++){oval(g,0,-15,2.45,2.8,cut);g.rotate(tau/5)}
        break;
      case 2: // cat
        fill('M-35 -7 C-37 -15 -38 -39 -32 -40 Q-27 -42 -13 -27 Q0 -30 13 -27 Q28 -42 32 -40 C38 -39 36 -13 35 -8 C48 19 28 35 0 35 C-26 35 -48 21 -35 -7Z');
        path(g,'M-30 -29L-20 -22L-30 -17ZM30 -29L20 -22L30 -17Z',cut);
        oval(g,-16,1,3.4,4.9,cut);oval(g,16,1,3.4,4.9,cut);
        line('M-10 12Q-6 19 0 12Q6 19 10 12M0 11L0 8M-1 8L1 8',3.6);
        line('M-36 6L-27 8M-35 16L-27 14M36 6L27 8M35 16L27 14',2.7);
        break;
      case 3: // fish
        fill('M-42 1 Q-20 -39 18 -13 L37 -28 Q45 -28 39 -5 L39 5 Q45 29 37 28 L18 13 Q-19 40 -42 1');
        fill('M-19 -15 Q-8 -36 7 -32 L9 -16ZM-13 19 Q-3 36 9 30 L10 16Z');
        oval(g,-24,-3,4.1,4.1,cut);line('M-12 -14Q-4 0 -12 14M2 -6Q8 0 2 6M15 -4Q19 0 15 4');
        break;
      case 4: // paw
        oval(g,-29,-9,9.4,13.7,c,null,0,-.44);
        oval(g,29,-9,9.4,13.7,c,null,0,.44);
        oval(g,-11,-25,9.7,14.3,c,null,0,-.16);
        oval(g,11,-25,9.7,14.3,c,null,0,.16);
        fill('M-28 22C-28 13 -11 -4 0 -4 C13 -4 29 13 28 23 Q27 39 10 34 Q0 30 -10 34 Q-28 39 -28 22');
        break;
      case 5: // star
        fill('M-5 -38Q0 -48 5 -38L15 -17L37 -14Q49 -12 40 -4L23 12L27 34Q29 44 18 39L0 29L-20 39Q-29 43 -27 32L-23 12L-40 -4Q-49 -13 -37 -14L-14 -17Z');
        line('M-5 -22L-10 -11L-20 -9',4);
    }
    g.restore();
  }
  function icon(g,id,c,cut,x=0,y=0,size=100,angle=0) {
    g.save();g.translate(x,y);g.rotate(angle);g.scale(size/100,size/100);
    glyph(g,id,c,cut);g.restore();
  }
  function badge(node,id,color) {
    if(node.dataset.print===id+'-'+color)return;
    node.dataset.print=id+'-'+color;
    node.width=node.height=120;
    const g=node.getContext('2d');
    g.translate(60,60);g.scale(1.27,1.27);
    glyph(g,id,ink[color],'#fff9e9');
  }
  function block(id,k,shade){
    return raster('stamp'+id+k+shade,g=>{
      const r=seed(1789+id*315);
      rect(g,-50,-50,100,100,5,grad(g,'#ffda92','#e19650'),'#885638',1.6);
      for(let i=0;i<50;i++){
        let y=r()*100-50, x=r()*100-60;
        path(g,'M'+x+' '+y+'q12 -2 '+(15+r()*38)+' '+(r()*5-2.5),null,i%2?'#96503242':'#fff7ca7c',r()*.85);
      }
      rect(g,-48,-48,96,96,5,null,'#fff1bb',1.4);
      rect(g,-44,-44,88,88,13,'#aa5f3666','#a36738',1);
      rect(g,-43,-44,86,85,12,grad(g,'#ffefc2','#ffdc97'),'#ffecb6',1.2);
      for(let i=0;i<4;i++) {
        oval(g,-35,-36,2.1,2.1,'#b5793f','#945c3a',.65);
        oval(g,-35.4,-36.5,1.2,1.2,'#ffe395');
        g.rotate(PI/2);
      }
      oval(g,0,2,38.7,38.1,'#85462880');
      oval(g,0,.3,38,38,dark[k],dark[k],1);
      oval(g,0,-1.8,37.4,37,grad(g,k?'#6d9fc0':'#f2885f',ink[k]),dark[k],.85);
      oval(g,0,-1.8,33.2,33.2,grad(g,'#fff9db','#ffedc6'),dark[k],.8);
      path(g,'M-32 -16 Q-24 -33 -7 -36',null,'#ffedd1',1.3);
      icon(g,id,dark[k],'#ffe7be',0,-.3,67);
      icon(g,id,ink[k],'#fff6d6',0,-1.9,67);
      fibre(g,r,750);
      rect(g,-50,-50,100,100,5,['#fff8d912','#b9683210','#823d1e25','#66381940'][shade]);
    },416)
  }
  function special(g,type){
    if(type==='x'){
      rect(g,-43,-42,86,84,7,'#eed2aa','#ba8557',1);
      g.setLineDash([4,4]);rect(g,-38,-37,76,74,5,null,'#fff3cc',2);g.setLineDash([]);
      const line='M-19 -46L-9 -21L-21 -7L6 3L-4 19L17 46M-21 -7L-35 -13M6 3L24 -6L37 -1';
      g.translate(1,2);path(g,line,null,'#fff3d6',5);g.translate(-1,-2);path(g,line,null,'#9b603a',4.1);
    }else if(type==='r'){
      oval(g,0,0,40,40,'#af7641','#8c5b32',1);
      oval(g,0,-2,39,39,grad(g,'#ffec9c','#eeb769'),'#99713f',1.6);
      oval(g,0,-2,35,35,null,'#ffface',1.5);
      path(g,'M22 9A23 23 0 1 1 19 -16',null,'#874b2a',7);
      path(g,'M7 -12L28 -27L27 -4Z','#874b2a');
      oval(g,0,-2,4.5,4.5,'#99502d');
    }else{
      const blue=type==='b', c=blue?'#294e70':'#37827f';
      rect(g,-41,-38,82,78,12,c,'#645442',2);
      rect(g,-41,-41,82,78,12,blue?'#bbd5dd':'#ccece2',c,1.5);
      rect(g,-35,-35,70,66,8,blue?grad(g,'#316992','#639fc3'):grad(g,'#76bfba','#ade2cc'),c,1.4);
      if(blue){
        path(g,'M0 -28 C-4 -16 -19 -4 -16 8 C-12 26 12 26 16 8 Q19 -3 0 -28','#fffae4');
        path(g,'M-10 3Q-12 10 -5 13',null,'#71a7c6',3.5);
      }else{
        for(let i=-1;i<2;i++) {
          g.save();g.translate(0,i*13-2);
          path(g,'M-24 0 Q-18 -8 -12 0Q-6 8 0 0Q6 -8 12 0Q18 8 24 0',null,'#227676',5);g.restore()
        }
      }
      path(g,'M-27 -27L-20 -27M-15 -27L-13 -27M27 21L22 21',null,'#fffceb9e',3);
    }
  }
  function tile(t,done) {
    const type=t.type==='@'?'.':t.type,k=t.ink;
    return raster('tile'+type+!!done,g=>{
      const r=seed(2131+type.charCodeAt(0));
      rect(g,-49,-49,98,98,8,grad(g,'#fffef1','#f6e5c6'),'#98775a',1.25);
      rect(g,-47,-47,94,93.5,6.5,null,'#fffcee',1.6);
      path(g,'M-41 44 Q-4 43 39 44',null,'#bd986248',.7);
      if(t.flag) {
        rect(g,-43,-43,86,86,10,done?'#e0ebcc':pale[k]);
        g.setLineDash(done?[]:[5,4]);
        rect(g,-41,-41,82,82,10,null,done?'#739467':ink[k],2.2);
        g.setLineDash([]);
        if(!done) {
          g.save();g.globalAlpha=.67;
          icon(g,t.face,ink[k],pale[k],0,0,74);g.restore()
        }
      }else if(type!=='.')special(g,type);
      fibre(g,r);
    },256)
  }
  function print(id,k,done){
    return raster('print'+id+k+done,g=>{
      icon(g,id,ink[k],done?'#e0ebcc':'#fff6dc',0,0,done?75:66);
      const r=seed(1907+id);
      g.globalCompositeOperation='destination-out';
      for(let i=0;i<390;i++)oval(g,r()*60-30,r()*60-30,r()*.85,r()*.75,'#0009');
    },224);
  }
  return {grain,block,badge,ink,dark,tile,print,path,oval,rect,special,glyph};
})();
