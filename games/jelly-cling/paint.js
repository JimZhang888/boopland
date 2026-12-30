/* The same little watercolours are used on the board and in the guide.
   Distances below are in hundredths of a cell. */
(() => {
  'use strict';
  const TAU = Math.PI*2;
  const flavors = {
    a:['#ffc59a','#f69672','#e97559','#a74f3f','#ffe3ae','#e36055'],
    b:['#ace1d2','#74c5bc','#48a6a6','#386f70','#d2efce','#528f95'],
    c:['#ffe59a','#f6c752','#eb9e42','#aa6731','#fff2b5','#e28b38']
  };
  const surface = (w,h=w) => {
    const el = document.createElement('canvas');
    el.width = w; el.height = h;
    return el;
  };
  function random(seed) {
    return () => (seed=seed*16807%2147483647)/2147483647;
  }
  function grain() {
    const c=surface(220), ctx=c.getContext('2d');
    const im=ctx.createImageData(c.width,c.height), r=random(13539);
    for (let i=0; i<im.data.length; i+=4) {
      im.data[i]=82; im.data[i+1]=64; im.data[i+2]=49;
      im.data[i+3]=Math.pow(r(),2.8)*31;
    }
    ctx.putImageData(im,0,0);
    for (let i=0;i<800;++i) {
      const x=r()*220, y=r()*220;
      line(ctx, [[x,y],[x+r()*5, y+r()*3-1.5]],'#98785119',.7);
    }
    return c;
  }
  function stroke(g,p,c,n=1) {
    g.strokeStyle=c; g.lineWidth=n; g.lineJoin=g.lineCap='round'; g.stroke(p);
  }
  function draw(g,p,c,s,n) {
    if(typeof p==='string') p=new Path2D(p);
    if(c){g.fillStyle=c; g.fill(p)}
    if(s)stroke(g,p,s,n);
  }
  function line(g,pts,c,n) {
    const p=new Path2D();
    p.moveTo(...pts[0]);
    for(const pt of pts.slice(1)) p.lineTo(...pt);
    stroke(g,p,c,n);
  }
  function oval(g,x,y,w,h,c,angle=0,s,n) {
    const p=new Path2D();
    p.ellipse(x,y,w,h,angle,0,TAU);draw(g,p,c,s,n);
  }
  function grad(g,y1,y2,...colors) {
    const l=g.createLinearGradient(0,y1,0,y2);
    colors.forEach((c,i)=>l.addColorStop(i/(colors.length-1),c));
    return l;
  }
  function glow(g,x,y,r,c) {
    const l=g.createRadialGradient(x,y,0,x,y,r);
    l.addColorStop(0,c);l.addColorStop(1,c.slice(0,7)+'00');oval(g,x,y,r,r,l);
  }
  function rect(g,x,y,w,h,r,c,s,n) {
    const p=new Path2D();
    p.moveTo(x+r,y);
    p.quadraticCurveTo(x+w/2,y-.75,x+w-r,y+.15);p.quadraticCurveTo(x+w,y,x+w,y+r);
    p.quadraticCurveTo(x+w+.45,y+h/2,x+w,y+h-r);p.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    p.quadraticCurveTo(x+w/2,y+h+.8,x+r,y+h);p.quadraticCurveTo(x,y+h,x,y+h-r);
    p.quadraticCurveTo(x-.5,y+h*.44,x,y+r);p.quadraticCurveTo(x,y,x+r,y);
    draw(g,p,c,s,n);
    return p;
  }
  const paper=grain();
  document.documentElement.style.setProperty('--grain','url("'+paper.toDataURL()+'")');
  function wash(g,x,y,w,h,seed) {
    const r=random(seed);
    for(let i=0;i<48;i++) {
      const sx=x+r()*w,sy=y+r()*h;
      oval(g,sx,sy,2+r()*21,2+r()*7,i%3?'#fff8db0c':'#74472d08',r()*3);
    }
    g.fillStyle=g.createPattern(paper,'repeat');g.fillRect(x,y,w,h);
  }
  function pencil(g,p,c,n,seed) {
    stroke(g,p,c,n);
    g.save();
    const r=random(seed);
    for (let i=0;i<3;++i) {
      g.translate(r()*1.4-.7,r()*1.5-.68);
      g.setLineDash([2+r()*16,2+r()*4,2,3]);
      stroke(g,p,c+'66',n*.5);
    }
    g.restore();
  }
  function pebble(g,i) {
    const r=random(37+i*3739);
    g.save();
    g.rotate((r()-.5)*.22+Math.sin(i*59)*.11);
    if(i%3===1) g.transform(-.97,.02,-.05,1,0,0);
    if(i%3===2) g.transform(1,.01,.05,.94,0,2);
    oval(g,-1,27,42,16,'#64412a18');
    oval(g,-2,26,39,13,'#58382724');
    const p=new Path2D('M-39 17 Q-42 9 -34 -11 L-24 -28 Q-17 -38 -5 -37 L15 -35 Q22 -34 28 -25 L37 -7 Q44 9 38 21 L27 32 Q21 37 4 37 L-22 35 Q-36 33 -39 17Z');
    draw(g,p,grad(g,-36,39,'#d8d3c4','#b2aea4','#918881'));
    g.save();g.clip(p);
    draw(g,'M-44 10 L-24 19 -5 18 17 6 34 -16 44 21 17 44 -31 37Z','#73696145');
    draw(g,'M-33 -9 L-16 -31 -5 -37 22 -31 14 -20 5 -16 -18 -17Z','#fcf3d88c');
    draw(g,'M-25 17 L-17 -15 5 -16 16 5 -6 19Z','#afa99c85');
    draw(g,'M-5 19 L16 6 23 32 -14 39Z','#d4cbb84c');
    draw(g,'M-39 10 L-25 17 -19 -16 -36 -7Z','#f8ead42a');
    line(g,[[-23,13],[-18,-15],[4,-16],[13,-21],[17,-27]],'#fff6de95',1.7);
    line(g,[[-6,19],[16,7],[24,30]],'#6f615878',1.15);
    line(g,[[9,-15],[16,5],[33,-11]],'#ffefd84f',1.3);
    line(g,[[-18,-14],[-23,-7],[-22,-2]],'#968979',1.2);
    for(let j=0;j<32;j++) {
      const x=r()*80-40,y=r()*66-33;
      oval(g,x,y,r()*1.5+.25,r()+.15,j%2?'#65564b44':'#fff1dd70',-r());
    }
    for (let j=0;j<14;j++) {
      const x=8+j*2.6, y=39-j*1.6+r()*3;
      line(g,[[x,y],[x+7,y-12+r()*8]],'#67584e43',.9);
    }
    wash(g,-44,-44,88,88,19+i);
    g.restore();
    pencil(g,p,'#73695e',1.9,i+77);
    g.restore();
  }

  // A rounded lobe has four independent necks. An open neck extends through
  // the cell edge without a stroke, joining its neighbour into one silhouette.
  function outline(mask) {
    const fill=new Path2D(),edge=new Path2D();
    const v=(d,x,y)=>[[x,y],[-y,x],[-x,-y],[y,-x]][d%4];
    for(const path of [fill,edge]) {
      path.moveTo(-22,-43);
      for(let d=0;d<4;d++) {
        const q=(x,y)=>v(d,x,y),curve=(x,y,a,b,u,t)=>path.bezierCurveTo(...q(x,y),...q(a,b),...q(u,t));
        if (mask & (1<<d)) {
          curve(-18,-43,-18,-48,-17,-51);
          if (path===edge) path.moveTo(...q(17,-51)); else path.lineTo(...q(17,-51));
          curve(17,-46,18,-43,22,-43);
        } else {
          curve(-6,-44,8,-44.6,22,-43);
        }
        curve(37,-41.6,42,-35,43,-22);
      }
    }
    fill.closePath();
    return {fill,edge};
  }
  function mark(g,c) {
    const paths={
      a:'M0 7 C-16 -2 -6 -11 0 -5 C6 -11 16 -1 0 7Z',
      b:'M0 -9 Q-12 2 -4 6 Q2 10 6 4 Q9 0 0 -9Z',
      c:'M0 -9 L3 -3 9 -2 5 2 6 8 0 5 -6 8 -5 2 -9 -2 -3 -3Z'
    };
    g.save();g.translate(.4,-25);
    draw(g,paths[c],flavors[c][3]+'df','#fff5d7',1.45);
    g.restore();
  }
  const skins = new Map();
  function jellySkin(color,mask) {
    const key=color+mask;
    if(skins.has(key))return skins.get(key);
    const c=surface(264),g=c.getContext('2d');
    g.translate(132,132);g.scale(2.4,2.4);
    const [top,mid,low,ink,light,cheek]=flavors[color];
    const {fill,edge}=outline(mask);
    draw(g,fill,grad(g,-43,44,top,mid,low));
    g.save();g.clip(fill);
    stroke(g,edge,ink+'42',15);
    stroke(g,edge,top+'a6',7);
    glow(g,-10,-16,45,light+'a8');
    glow(g,4,32,47,cheek+'72');
    draw(g,'M-50 0 Q-38 14 -13 23 C18 29 35 13 49 1 L51 45 -49 45Z',low+'42');
    draw(g,'M-37 12 C-32 26 -21 33 -5 33 Q24 33 38 15 C39 32 34 39 5 40 Q-39 43 -37 12Z',light+'69');
    draw(g,'M-39 -9 C-36 -33 -29 -39 0 -38 C23 -38 34 -33 34 -22 C24 -29 13 -30 2 -28 C-18 -26 -31 -20 -39 -9Z',light+'8d');
    const r=random(58+color.charCodeAt(0));
    for(let i=0;i<120;i++){
      const x=r()*88-44,y=r()*88-44;
      line(g,[[x,y],[x+r()*4+.3,y-r()*4]],i%2?ink+'18':'#fffce526',r()*.9+.25);
    }
    for(let i=0;i<13;i++){
      const x=6+i*2.6,y=43-.75*i;
      line(g,[[x,y],[x+8,y-r()*5-6]],ink+'33',.85);
    }
    wash(g,-52,-52,104,104,color.charCodeAt(0)*14);
    for(let i=0;i<10;i++){
      const x=r()*58-29, y=i%3?24+r()*10:-36+r()*7;
      const rad=1.3*r()+.6;
      oval(g,x,y,rad,rad,'#fffdeb5e',0,ink+'4d',.55);
    }
    // Meet the next lobe at the same pigment, even when the lower edge
    // of this jelly touches the bright upper edge of the one below.
    for (const side of [-1,1]) if(mask & (side<0?1:4)) {
      g.fillStyle=grad(g,side*36,side*48,mid+'00',mid);
      g.fillRect(-19,side<0?-52:36,38,16);
    }
    g.restore();
    pencil(g,edge,ink,2.1,37+mask);
    draw(g,'M-34 -18 Q-32 -34 -15 -34 C-12 -34 -11 -30 -15 -29 Q-26 -27 -29 -18 C-30 -14 -35 -15 -34 -18Z','#fffcefda');
    oval(g,-35,-10,2.1,3,'#fffff1e6',.24);
    oval(g,26,-28,5.3,2.1,'#fffde9b5',.67);
    draw(g,'M-28 31 Q-23 35 -14 35M27 29Q32 26 34 19',null,light+'bb',1.7);
    for (let d=0;d<4;d++) if(mask & (1<<d)) {
      g.save();g.rotate(d*Math.PI/2);
      draw(g,'M-14 -48 Q-15 -41 -20 -38',null,'#fff9dbad',2.6);
      draw(g,'M14 -49 Q14 -43 20 -39',null,ink+'70',1.3);
      g.restore();
    }
    mark(g,color);
    skins.set(key,c);
    return c;
  }
  function face(g,color,pose,seed,dx,dy) {
    const ink='#4c3934',cheek=color==='a'?'#e65344':'#e87867';
    g.save();g.translate(dx*3,dy*3+2);
    const beam=pose==='joy', press=pose==='press', blink=pose==='blink';
    for(const side of [-1,1]) {
      const x=side*16.4, y=seed%2?-.6:.1;
      glow(g,x*1.46,10,11,cheek+'89');
      oval(g,x*1.48,10,7.4,3.8,cheek+'6a',side*-.12);
      for(let n=0;n<3;n++){
        const k=x*1.49-3+n*3;
        line(g,[[k-1,11],[k+.6,8.4]],'#a747397d',1);
      }
      if(press) line(g,[[x+side*4,y-4],[x-side*3,y],[x+side*4,y+3]],ink,3);
      else if(beam) draw(g,'M'+(x-5)+' 1 q4 -10 10 0',null,ink,3.4);
      else if(blink) draw(g,'M'+(x-4.6)+' 1 q4.6 2.5 9.4 0',null,ink,2.9);
      else {
        oval(g,x,y,4.45,6.05,ink,.06*side);
        oval(g,x-1.1,y-2.4,1.5,1.65,'#fffceb');
        oval(g,x+1.75,y+2.5,.8,1,'#dda67d');
      }
      if(!beam&&seed%3===1) draw(g,'M'+(x-3.1)+' -11 q2 -1.7 5.1 -1.1',null,ink+'c2',1.55);
    }
    if(beam || (seed%4===0&&!press)) {
      draw(g,'M-7 6 Q0 8 7 6 C7 18 -5 20 -7 6Z',ink,ink,1.8);
      draw(g,'M-4 13 Q.2 9.8 4 13 Q.6 18 -4 13Z','#f59a89');
    } else if(press) oval(g,0,9,2.7,3.3,ink);
    else if(color==='b') draw(g,'M-7 7 Q-4.2 13 0 7.4 Q4 13 7.3 7',null,ink,2.45);
    else draw(g,'M-6.1 6 Q-.3 15 6.4 6',null,ink,2.65);
    g.restore();
  }
  function jelly(g,c,mask,pose,seed,dx=0,dy=0) {
    g.drawImage(jellySkin(c,mask),-55,-55,110,110);
    face(g,c,pose,seed,dx,dy);
  }
  function shine(g,x,y,size) {
    g.save();g.translate(x,y);g.scale(size,size);
    draw(g,'M0 -11 Q1 -2 8 0 Q1 1 0 11 Q-1 1 -8 0 Q-1 -1 0 -11Z','#fff7b8','#be803a',1.4);
    g.restore();
  }
  function example(canvas,c) {
    const g=canvas.getContext('2d');
    g.clearRect(0,0,640,150);
    g.save();g.translate(70,75);
    for(const x of [0,139,351,451]){
      g.save();g.translate(x,0);g.scale(1.04,1.04);
      oval(g,-2,42,40,7,'#78544022');
      jelly(g,c,x===351?2:x===451?8:0,x>=351?'joy':'',x?1:0,x===0?1:-1);
      g.restore();
    }
    draw(g,'M210 2 Q244 -3 280 1 M260 -14 L280 1 261 16',null,'#5f8465',6);
    shine(g,401,-36,1);
    shine(g,390,-52,.6);
    g.restore();
  }
  function tray(board,scale) {
    const {w,h,start}=board, W=w*100+44, H=h*100+44;
    const c=surface(Math.ceil(W*scale),Math.ceil(H*scale)),g=c.getContext('2d');
    g.scale(scale,scale);
    for(let j=0;j<6;j++)rect(g,7-j*.9,12-j*.8,W-14+j*1.8,H-18+j*1.6,31,'#7c51350a');
    rect(g,7,10,W-14,H-17,31,'#d5b38c','#93704e',1.65);
    const rim=rect(g,7,6,W-14,H-18,30,grad(g,5,H,'#fbebc8','#edd4aa','#e6c59a'));
    g.save();g.clip(rim);
    for(let y=0;y<H;y+=100)for(let x=0;x<W;x+=100)wash(g,x,y,100,100,173+y+x*11);
    g.restore();pencil(g,rim,'#957052',1.7,43);
    rect(g,10,9,W-20,H-24,27,null,'#fff7dcd9',2.3);
    rect(g,17,16,W-34,H-36,22,'#c9ad87','#a88662',1.35);
    const r=random(987);
    for (let i=0;i<start.length;i++) {
      g.save();g.translate(72+100*(i%w),72+100*Math.floor(i/w));
      const n=r();
      rect(g,-49,-50,98,98,14,n>.7?'#f8ecd5':'#fbefda','#b79e7e',1.18);
      rect(g,-47,-47.5,94,93,12,null,'#fff9eac9',2);
      for(let t=0;t<6;t++){
        const x=r()*87-43,y=r()*87-43;line(g,[[x,y],[x+r()*3,y-1]],'#b3977440',1.1);
      }
      if (start[i]==='#') pebble(g,i);
      g.restore();
    }
    return c;
  }
  const vectors=[[0,-1],[1,0],[0,1],[-1,0]];
  function maskAt(board,state,i){
    let mask=0;
    board.near[i].forEach((j,d)=>{if(state[j]===state[i])mask |= 1<<d});
    return mask;
  }
  function createPainter(canvas,stage) {
    const g=canvas.getContext('2d');
    let board, base, scale, W, H;
    function resize(b) {
      if(!b)return;
      W=b.w*100+44;H=b.h*100+44;
      const fit=Math.max(.1,Math.min(stage.clientWidth/W,stage.clientHeight/H,1.58));
      canvas.style.width=fit*W+'px';canvas.style.height=fit*H+'px';
      const px=fit*Math.min(3,Math.max(window.devicePixelRatio||1,1.5));
      if(board===b && scale===px)return;
      scale=px;board=b;
      base=tray(board,scale);canvas.width=base.width;canvas.height=base.height;
    }
    function render(state,ids,time,anim,preview,lowMotion) {
      const {w}=board;
      g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,canvas.width,canvas.height);g.drawImage(base,0,0);
      g.setTransform(scale,0,0,scale,72*scale,72*scale);
      const pos=i=>[i%w*100,Math.floor(i/w)*100];
      if(board.ice){
        for(let i=0;i<state.length;++i)if(state[i]!== '#'){
          const [x,y]=pos(i);
          rect(g,x-45,y-45,90,90,18,'#c3e8f594','#75abbc',1.8);
          g.save();g.beginPath();
          for(let j=0;j<3;j++){g.moveTo(x-33+j*9,y-8);g.lineTo(x-12+j*9,y-29)}
          g.strokeStyle='#fffdf7c4';g.lineWidth=4;g.stroke();g.restore();
        }
      }
      const dt=anim?(time-anim.start):2000;
      const move=!!anim && dt<460 && !lowMotion;
      const u=move?Math.min(1,dt/155):1;
      const rest=move&&anim.fromPreview ? .16 : 0;
      const glide=rest+(1-rest)*u*u*(3-2*u);
      const squash=Math.sin(u*Math.PI);
      const jolt=move&&dt>145?Math.sin((dt-145)*.033)*Math.exp(-(dt-145)/105):0;
      const effect=preview||(move?anim:null);
      const [vx,vy]=effect?vectors[effect.dir]:[0,0];
      const bounce=move?Math.sin(Math.min(1,dt/195)*Math.PI):0;
      const victory=move&&anim.win;
      const tiles=[], sparks=[], joins=[];
      for(let i=0;i<state.length;i++) {
        const c=state[i];
        if (!flavors[c]) continue;
        const mask=maskAt(board,state,i), old=move?anim.source[i]:i;
        const oldMask=move?maskAt(board,anim.before,old):mask;
        const [tx,ty]=pos(i), [ox,oy]=pos(old);
        const merging=move&&mask!==oldMask&&!anim.undo;
        const pressure=preview?preview.trace[i]===i:move&&old===i;
        const arm=preview&&!pressure ? .16 : 0;
        const push=preview?1:bounce;
        let x=tx+(ox-tx)*(1-glide), y=ty+(oy-ty)*(1-glide);
        if(preview) {
          const [px,py]=pos(preview.trace[i]);
          g.save();g.translate(px,py);
          g.setLineDash([5,4]);
          rect(g,-41,-41,82,82,22,flavors[c][1]+'60',flavors[c][3],2.1);
          g.restore();
        }
        const seed=ids[i]*5+c.charCodeAt(0);
        const breathe=lowMotion||mask?0:Math.sin(time*.0024+seed)*.013;
        const stretch=pressure ? -.098*push : preview ? .04 : .108*squash-.12*jolt;
        const joy=(merging||victory)&&dt>142;
        const pulse=joy?jolt*.14:0;
        const blink=(time+seed*287)%4320<108&&!lowMotion;
        const pose=joy?'joy':pressure&&push>.46?'press':blink?'blink':'';
        const shape=move&&(anim.undo?dt<9:dt<147)?oldMask:mask;
        if (merging) for(const d of [1,2]) if ((mask&~oldMask)&(1<<d)) {
          if (dt>136) sparks.push([tx+50*vectors[d][0],ty+50*vectors[d][1],d]);
          if (dt>110 && dt<315) joins.push([i,board.near[i][d]]);
        }
        const factor=shape ? .31 : 1;
        const sx=Math.max(shape&10 ? 1 : .8,1+factor*(vx?stretch:-.66*stretch)+pulse*.55-breathe);
        const sy=Math.max(shape&5 ? 1 : .8,1+factor*(vy?stretch:-.66*stretch)+pulse*.55+breathe);
        x+=vx*(100*arm+(pressure?2*push:4*jolt));
        y+=vy*(100*arm+(pressure?2*push:4*jolt));
        g.save();g.translate(x,y);
        oval(g,-1,40,41,8,'#71513518');oval(g,-1,39,35,6,'#7043281d');
        g.restore();
        tiles[i]={x,y,sx,sy,c,shape,pose,seed};
      }
      // Stretch a thin strand across the final gap, then widen it under
      // the two shoulders. Follow the live centres through the rebound.
      for (const [i,j] of joins) {
        const a=tiles[i],b=tiles[j], fill=flavors[a.c];
        const t=Math.min(1,(dt-110)/43);
        const width=2+14*(1-(1-t)**2);
        g.save();
        g.translate((a.x+b.x)/2,(a.y+b.y)/2);
        g.rotate(Math.atan2(b.y-a.y,b.x-a.x));
        g.scale(1,width/16);
        draw(g,'M-25 -23 Q0 -8 25 -23 L25 23 Q0 8 -25 23Z',grad(g,-20,20,fill[0],fill[1],fill[2]),fill[3],1.6);
        g.restore();
      }
      for(const t of tiles) {
        if(!t)continue;
        g.save();g.translate(t.x,t.y);g.scale(t.sx,t.sy);
        jelly(g,t.c,t.shape,t.pose,t.seed,vx*(preview?1:bounce),vy*(preview?1:bounce));g.restore();
      }
      for(const [x,y,d] of sparks){
        const u=(dt-136)/324;
        g.save();g.translate(x,y);g.rotate((d-1)*1.57);
        for(let k of [-1,1]) {
          shine(g,k*3,k*(19+29*u),1.34*Math.sin(Math.PI*u));
          oval(g,-k*9,k*(20+13*u),3*(1-u),3*(1-u),'#fff5b5');
          oval(g,k*(7+15*u),k*(24+19*u),1.8*(1-u),4*(1-u),'#fcc76b',-.4,'#b66c37',.65*(1-u));
        }
        g.restore();
      }
    }
    return {resize,render};
  }
  Cling.paint={createPainter,example};
})();
