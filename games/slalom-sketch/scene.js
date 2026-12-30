(() => {
  'use strict';
  const {edges} = window.Slalom;
  const ink = '#455c59', pine = '#607e70', warm = '#da5835', blue = '#286c87';
  const TAU = Math.PI * 2;
  const noise = n => {const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v);};
  function path(ctx, points, color, fill, width = 1, closed = false) {
    ctx.beginPath();points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    if (closed) ctx.closePath();
    if (fill) {ctx.fillStyle = fill;ctx.fill();}
    if (color) {ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke();}
  }
  function oval(ctx,x,y,rx,ry,color,angle=0) {
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,TAU);ctx.fillStyle=color;ctx.fill();
  }
  const paintings = ['spruce','pines','chalet','racer'].map(name => {
    const image = new Image();
    image.src = './'+name+'.webp';
    return image;
  });
  const [spruce,pines,chalet,racer] = paintings;
  if(racer.decode)window.BooplandLoader?.waitFor(racer.decode().catch(()=>{}));
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function fir(ctx,x,y,k,variant) {
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    oval(ctx,-5,3.8,12,3.4,'#79958a50',-.18);
    const tree = variant>.61 ? pines : spruce;
    if(tree.naturalWidth) {
      if(variant<.35 || variant>.74) ctx.scale(-1,1);
      const w=tree===pines?35:31;
      ctx.drawImage(tree,-w/2,3-w*tree.height/tree.width,w,w*tree.height/tree.width);
      ctx.restore();
      return;
    }
    path(ctx,[[-1,3],[.4,-23]],'#596458',null,2.1);
    const skew=(variant-.5)*3;
    const outline=[[skew,-36],[-5,-25],[-2.8,-25.7],[-8,-16],[-5.3,-17.3],[-11,-5],[-7.2,-7],[-12.6,-.2],[-5,1],[0,-1.3],[4,1],[11.9,-1.4],[7,-8],[9,-7],[4.8,-17],[6.7,-16.3],[2,-25],[3.5,-24.5]];
    path(ctx,outline,'#526e63',variant>.48?'#698775':'#819989',.78,true);
    path(ctx,[[skew,-36],[-4.6,-25.4],[-1.6,-27],[-3.8,-21.4],[1.2,-26.1],[3,-24.7]],null,'#e5eadd',1,true);
    path(ctx,[[-3.3,-22],[-8,-16],[-5.2,-17.6],[-3.2,-16.5],[1,-21.6]],null,'#d5dfd1',1,true);
    path(ctx,[[-5.6,-12.9],[-10.8,-5],[-7.1,-6.4],[-4.5,-6.2],[1.1,-13.3]],null,'#d7dfd1',1,true);
    path(ctx,[[1,-19],[3.7,-14.6],[1.4,-16.1],[4.2,-9.6]],'#506f60',null,.7);
    path(ctx,[[-6,-3.8],[-2.5,-5.2],[.5,-8.9]],'#526f60',null,.65);
    ctx.restore();
  }
  function rocks(ctx,x,y,k) {
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);
    oval(ctx,-1,2,12,3.6,'#a8b9ad');
    path(ctx,[[-11,1],[-8,-4],[-2,-8],[6,-7],[11,-1],[7,2],[0,3]],'#788d82','#c3cec2',.7,true);
    path(ctx,[[-8,-4],[-2,-8],[6,-7],[7,-5],[1,-3],[-2,-4],[-7,-2]],null,'#f4f4e8',1,true);
    path(ctx,[[0,1],[3,-2],[7,-3]],'#8a9b8f',null,.75);ctx.restore();
  }
  function drift(ctx, d) {
    ctx.save();ctx.translate(d.x,d.y);ctx.scale(d.radius/16,d.radius/16);
    oval(ctx,-1,3,17,7,'#b9cbc5',-.1);
    ctx.beginPath();ctx.moveTo(-17,3);ctx.bezierCurveTo(-15,-2,-11,-5,-7,-5);ctx.bezierCurveTo(0,-12,11,-9,16,-1);ctx.quadraticCurveTo(17,4,11,5);ctx.quadraticCurveTo(3,11,-7,7);ctx.closePath();ctx.fillStyle='#f8f9ef';ctx.fill();ctx.strokeStyle='#899f97';ctx.lineWidth=.85;ctx.stroke();
    path(ctx,[[-9,6],[-3,5],[2,2],[7,2]],'#a0b3a9',null,.8);
    path(ctx,[[7,5],[10,3]],'#9caea4',null,.7);ctx.restore();
  }
  function hut(ctx,x,y) {
    ctx.save();ctx.translate(x,y);ctx.rotate(-.12);
    oval(ctx,-6,4,24,5,'#81988e65');
    if(chalet.naturalWidth) {
      ctx.drawImage(chalet,-25,-35,50,43);
      ctx.restore();
      return;
    }
    path(ctx,[[-15,-12],[1,-17],[16,-8],[16,3],[1,9],[-15,2]],ink,'#b39073',.85,true);
    path(ctx,[[0,-12],[16,-8],[16,3],[1,9]],ink,'#a2775d',.7,true);
    path(ctx,[[2,7],[2,-2],[7,-3],[7,5]],ink,'#586c67',.7,true);
    path(ctx,[[-13,-6],[-6,-4],[-6,0],[-13,-2]],ink,'#d7ddd0',.65,true);
    path(ctx,[[-19,-10],[-11,-25],[4,-30],[20,-11],[1,-5]],ink,'#eaf0e6',1,true);
    path(ctx,[[-11,-25],[1,-5],[-19,-10]],ink,'#d4dfd3',.85,true);
    path(ctx,[[-6,-22],[6,-10],[16,-12]],'#92a79b',null,.7);
    path(ctx,[[3,-26],[3,-33],[7,-34],[8,-28]],ink,'#899488',.7,true);ctx.restore();
  }
  function terrain(ctx,c,top,bottom,half) {
    const polygon = (pts,fill) => path(ctx,pts,null,fill,1,true);
    const snow=ctx.createLinearGradient(-177,0,177,0);
    const palette=[
      ['#dbe6df','#f4f5ed','#fffaf0','#e4ebe5','#dfe9e8','#d3e1e3','#c7d7da'],
      ['#e5e9da','#faf5e6','#fffaf1','#f2e5da','#e4e6db','#dedfd2','#d3d6c2'],
      ['#d7e3ec','#eff6f5','#fdfbf5','#dae6ee','#dae5ed','#cbdde8','#b9d2de'],
      ['#e2dfe5','#f7f2ee','#fff8f0','#e6e5ed','#e3e1e8','#dcdbe8','#cccdda']
    ][c.level];
    [0,.28,.66,1].forEach((n,i)=>snow.addColorStop(n,palette[i]));
    ctx.fillStyle=snow;ctx.fillRect(-half,top,half*2,bottom-top);
    // Blue-grey washes underneath the trees, anchored to the course.
    for (let i=Math.floor(top/67)-1; i<=Math.ceil(bottom/67)+1; i++) {
      const y=i*67, side=i%2===0?-1:1, edge=edges(c,y)[side<0?0:1];
      oval(ctx,edge,y,48+noise(i)*30,10,'#8ea7a91f',-.27);
      oval(ctx,edge,y+8,62,2,'#9cb8b722',-.27);
    }
    for(const side of [-1,1]) {
      // Each contour follows the piste, with more relief farther into the forest.
      for(let band=0;band<7;band++) {
        const pts=[];
        for(let y=Math.floor((top-15)/8)*8;y<=bottom+16;y+=8) {
          const edge=edges(c,y)[side<0?0:1];
          const undulation=Math.sin(y/38+side*.8+band*.27)*(3+band*1.8)+Math.sin(y/17+band)*1.3;
          pts.push([edge+side*(band*11+undulation),y]);
        }
        if(band===0||band===2||band===5)polygon([...pts,[side*(half+130),pts.at(-1)[1]],[side*(half+130),pts[0][1]]],palette[band===0?4:band===2?5:6]);
        path(ctx,pts,band===0?'#839fa6':'#a4b9bf',null,band===0?1.05:.56);
      }
    }
    // Flecks are seeded by world position, so every retry and camera movement agrees.
    for(let row=Math.floor(top/18)-1;row<=Math.ceil(bottom/18);row++) {
      for(let col=-Math.ceil(half/32);col<=Math.ceil(half/32);col++) {
        const seed=row*311+col*7, x=col*32+noise(seed)*29, y=row*18+noise(seed+1)*17;
        const a=noise(seed+2);
        path(ctx,[[x,y],[x+2+a*5,y-.35-a*.6]],a<.45?'#869a897a':'#fffdf5cf',null,.6);
        if(a>.88) path(ctx,[[x+2,y+2],[x+5,y+1.6]],'#9bab9b8a',null,.55);
      }
    }
    const objects=[];
    for(let row=Math.floor((top-12)/30);row<=Math.ceil((bottom+61)/30);row++) {
      for(const side of [-1,1]) for(let col=0;col<=Math.ceil(half/34);col++){
        const seed=row*219+col*11+side*717+c.id.charCodeAt(1)*13;
        const y=row*30+noise(seed+1)*25, edge=edges(c,y)[side<0?0:1];
        const x=edge+side*(12+col*29+noise(seed+2)*20);
        if(Math.abs(x)>half+20)continue;
        const a=noise(seed+3);
        if(a<.39||col>2||col===2&&a<.78)continue;
        if (side<0 && y>-77 && y<-8 && Math.abs(x+155)<30) continue;
        objects.push({x,y,k:.72+noise(seed+4)*.59,a,rock:a>[.88,.96,.64,.79][c.level]});
      }
    }
    objects.sort((a,b)=>a.y-b.y);
    for(const o of objects) o.rock?rocks(ctx,o.x,o.y,o.k):fir(ctx,o.x,o.y,o.k,o.a);
    if(top<0&&bottom>-86)hut(ctx,-145,-25);
    for(const o of c.ice){
      const {x,y,w,h}=o,l=x-w/2,r=x+w/2;
      if(y>bottom+3||y+h<top-3)continue;
      path(ctx,[[l,y+4],[x+3,y-1],[r,y+2],[r+1,y+h*.56],[r-2,y+h],[x-4,y+h+1],[l,y+h-3],[l-1,y+h*.38]],'#78a4b9','#b7dce3d9',.85,true);
      path(ctx,[[l+5,y+9],[l+8,y+4],[x,y+4],[l+5,y+h*.83]],null,'#e2f5f5',1,true);
      for(let j=0;j<4;j++)path(ctx,[[r-5-j*6,y+h*.38+j*9],[r-12-j*6,y+h*.38+j*9+14]],'#fffdf2',null,j===2?2:1);
      for(let j=0;j<2;j++)path(ctx,[[x-6,y+10+j*5],[x,y+14+j*5],[x+6,y+10+j*5]],blue,null,1.3);
    }
    for(const d of c.drifts) if(d.y>top-28&&d.y<bottom+28)drift(ctx,d);
  }
  function flag(ctx,x,y,dir,color) {
    ctx.save();ctx.translate(x,y);ctx.scale(dir,1);
    oval(ctx,4,1,8,1.7,'#69878252',.12);
    path(ctx,[[0,0],[.6,-22]],'#675849',null,1.9);
    path(ctx,[[0,-2],[.2,-7]],'#c49166',null,.85);
    ctx.beginPath();ctx.moveTo(.5,-21);
    ctx.bezierCurveTo(6,-24,11,-18,18,-21);
    ctx.lineTo(15,-16);ctx.lineTo(18,-12);
    ctx.bezierCurveTo(9,-9,7,-15,.5,-12);ctx.closePath();
    ctx.fillStyle=color;ctx.fill();ctx.lineWidth=.9;ctx.strokeStyle=ink;ctx.stroke();
    path(ctx,[[2,-19],[6,-19.6],[12,-17.9],[14,-18]],'#fff2cd',null,.95);
    path(ctx,[[2,-14.4],[6,-15],[11,-13.5]],'#ffecd9aa',null,.7);
    oval(ctx,.6,-22,1.4,1.3,'#975b37');ctx.restore();
  }
  function gate(ctx,g,i,status,next,gold=false,tookGold=false) {
    if(g.fork){
      gate(ctx,g.fork,i,tookGold?true:undefined,next,true);
      if(tookGold)status=undefined;
    }
    const left=g.x-g.width/2, right=g.x+g.width/2;
    const color=gold?'#bd791c':i%2===0?warm:blue;
    if(next)path(ctx,[[left,g.y],[left+3,g.y-12],[right-3,g.y-12],[right,g.y]],null,gold?'#f8d47099':color+'1c',1,true);
    ctx.save();ctx.setLineDash([2.4,3.1]);path(ctx,[[left,g.y],[right,g.y]],next?'#8a9d91':'#bbc8be',null,.8);ctx.restore();
    flag(ctx,left,g.y,-1,color);flag(ctx,right,g.y,1,color);
    if(next) {
      oval(ctx,left-8,g.y+8,10,7,color);
      path(ctx,[[left+1,g.y+2],[left+5,g.y+2]],color,null,1.25);
      path(ctx,[[right-1,g.y+2],[right-5,g.y+2]],color,null,1.25);
    }
    ctx.font='bold 10px Consolas, monospace';ctx.textAlign='center';ctx.fillStyle=next?'#fffbe9':ink;
    ctx.fillText(gold?'★':String(i+1).padStart(2,'0'),left-8,g.y+12);
    if(gold)path(ctx,[[g.x-4,g.y-17],[g.x+1,g.y-17],[g.x-1,g.y-13],[g.x+4,g.y-13],[g.x-3,g.y-5],[g.x-1,g.y-11],[g.x-5,g.y-11]],'#a56510','#ffda65',.75,true);
    if(next||status!==undefined){
      const x=g.x,y=g.y-2;
      if(next){if(!gold){path(ctx,[[x-3,y-6],[x,y-3],[x+3,y-6]],color,null,1.3);path(ctx,[[x-3,y-10],[x,y-7],[x+3,y-10]],color,null,1);}}
      else if(status)path(ctx,[[x-3,y-2],[x-1,y],[x+4,y-5]],pine,null,1.5);
      else{path(ctx,[[x-3,y-4],[x+3,y+2]],warm,null,1.4);path(ctx,[[x+3,y-4],[x-3,y+2]],warm,null,1.4);}
    }
  }
  function stripe(ctx,c,y,finish) {
    const [l,r]=edges(c,y), x1=l+12,x2=r-12;
    path(ctx,[[x1,y],[x2,y]],'#90a499',null,.7);
    for(let x=x1;x<x2;x+=10) {
      ctx.fillStyle=finish?'#526e65':'#95aa9e';
      ctx.fillRect(x,y,Math.min(5,x2-x),2.8);
      if(x+5<x2)ctx.fillRect(x+5,y+2.8,Math.min(5,x2-x-5),2.8);
    }
    flag(ctx,x1,y,-1,finish?ink:pine);flag(ctx,x2,y,1,finish?ink:pine);
  }
  function skier(ctx,s) {
    ctx.save();ctx.translate(s.x,s.y);
    if(s.lift){
      oval(ctx,-1,5,14,5,'#50727577',-s.angle);
      const h=reduced.matches?4:s.lift*15;
      ctx.translate(0,-h);ctx.scale(1+h/100,1+h/100);
    }
    ctx.rotate(-s.angle);
    if (racer?.naturalWidth) {
      if (!s.lift) oval(ctx,-3,9,14,5,'#536a6640',-.15);
      // Keep the skis on the track centre while giving the face room above it.
      for (const side of [-1,1]) {
        path(ctx,[[side*6,-6],[side*10,-9],[side*15,-16]],'#ffffffdc',null,3);
        oval(ctx,side*12,-8,2.2,1.2,'#fff',-.3);
      }
      const turn=Math.abs(s.angle);
      if(!s.air&&!reduced.matches&&s.elapsed&&s.velocity&&turn+s.slow+Number(s.brake)>.14){
        for(let j=0;j<15;j++){
          const f=(s.elapsed*2.2+j/15)%1;
          const side=s.brake||s.slow?(j%2?1:-1):-Math.sign(s.angle);
          const x=side*(6+f*(11+noise(j)*17)),y=3-f*(12+noise(j+11)*23);
          oval(ctx,x-1,y+1,2.1*(1-f)+.7,1.4,'#93bac477');
          oval(ctx,x,y,2.3*(1-f)+.6,1.7,'#ffffffed');
        }
      }
      if(s.angle<-.05)ctx.scale(-1,1);
      const bounce=!reduced.matches&&s.slow>1?Math.sin((s.slow-1)*12)*5:0;
      ctx.drawImage(racer,-25,-32-bounce,50,50);
      ctx.restore();
      return;
    }
    oval(ctx,-3,1.5,9.5,7.5,'#7e998c55',-.1);
    for(const side of [-1,1]){
      const x=side*3.8;
      path(ctx,[[x,-11],[x+.2,7.2],[x+side*.7,11.5]],'#405855',null,2.75);
      path(ctx,[[x,-10],[x,8],[x+side*.7,11.2]],'#e6c6a4',null,1.15);
      path(ctx,[[side*6.5,-.6],[side*10.3,-11]],'#5a6e67',null,.85);
      oval(ctx,side*10.3,-10.4,1.25,.65,'#607369');
    }
    path(ctx,[[-3.4,-3.5],[-4.1,1.2],[-3.7,4.5]],ink,null,2.8);
    path(ctx,[[3.4,-3.2],[4.1,1.4],[3.8,4.5]],ink,null,2.8);
    path(ctx,[[-4.5,-5.3],[-6.6,-2],[-7,1]],ink,null,3.2);
    path(ctx,[[3.8,-5.4],[6.8,-3.3],[7.9,-.9]],ink,null,3.2);
    path(ctx,[[-4.8,-5.5],[-6.5,-2.3]],'#be7556',null,2.7);
    path(ctx,[[3.9,-5.5],[6.9,-3]],'#be7556',null,2.7);
    oval(ctx,0,-3.8,4.5,5.6,ink);oval(ctx,.1,-3.9,4.1,5,'#b96549');
    path(ctx,[[-2.6,-5.5],[-1.6,-1.4]],'#e0a77d',null,1.15);
    oval(ctx,.3,-.1,3.6,3.6,ink);oval(ctx,.5,-.6,3,2.8,'#f0d9ac');
    path(ctx,[[-2.1,.6],[.6,1.3],[3.2,.5]],'#4c6767',null,1.05);
    ctx.restore();
  }
  function tracks(ctx,s) {
    for(const side of [-1,1]){
      const p0=s.trail[0];
      ctx.beginPath();ctx.moveTo(p0.x-78,p0.y-136);ctx.bezierCurveTo(p0.x-94,p0.y-92,p0.x+side*3.6,p0.y-62,p0.x+side*3.6,p0.y);
      for(const p of s.trail)ctx[p.lift?'moveTo':'lineTo'](p.x+side*3.6*Math.cos(p.angle),p.y-side*3.6*Math.sin(p.angle));
      if (!s.air) ctx.lineTo(s.x+side*3.6*Math.cos(s.angle),s.y-side*3.6*Math.sin(s.angle));
      ctx.strokeStyle='#879f979c';ctx.lineWidth=1.15;ctx.stroke();
    }
  }
  function createScene(canvas) {
    const ctx=canvas.getContext('2d',{alpha:false});
    let width=1,height=1,scale=1,ratio=1,tiles=new Map(),courseId='';
    // The first paint can precede image decoding, including on a paused run.
    let lastRun, lastMode;
    for(const image of paintings) image.addEventListener('load',()=>{
      tiles.clear();
      if(lastRun) draw(lastRun,lastMode);
    },{once:true});
    function resize() {
      const r=canvas.getBoundingClientRect();
      width=r.width;height=r.height;ratio=Math.min(2,window.devicePixelRatio||1);
      canvas.width=Math.max(1,Math.round(width*ratio));canvas.height=Math.max(1,Math.round(height*ratio));
      scale=Math.min(width/352,Math.max(.78,height/314));tiles.clear();
    }
    function draw(s,mode) {
      lastRun=s;lastMode=mode;
      if(!width||!height||scale<=0)return;
      const c=s.course, anchor=height*.27, top=s.y-anchor/scale, bottom=top+height/scale;
      ctx.setTransform(ratio,0,0,ratio,0,0);ctx.lineCap='round';ctx.lineJoin='round';
      if(c.id!==courseId){tiles.clear();courseId=c.id;}
      const tileSize=160, pixels=scale*ratio;
      for(let i=Math.floor(top/tileSize);i<=Math.floor(bottom/tileSize);i++) {
        let tile=tiles.get(i);
        if(!tile) {
          tile=document.createElement('canvas');tile.width=canvas.width;tile.height=Math.ceil(tileSize*pixels)+2;
          const tc=tile.getContext('2d');tc.setTransform(pixels,0,0,pixels,tile.width/2,-i*tileSize*pixels+1);tc.lineJoin='round';tc.lineCap='round';
          terrain(tc,c,i*tileSize-1/pixels,(i+1)*tileSize+2/pixels,width/(2*scale)+1);
          tiles.set(i,tile);
        }
        const y=Math.round((i*tileSize-top)*pixels), end=Math.round(((i+1)*tileSize-top)*pixels);
        ctx.drawImage(tile,0,1,tile.width,tileSize*pixels,0,y/ratio,width,(end-y)/ratio);
      }
      ctx.save();ctx.translate(width/2,anchor);ctx.scale(scale,scale);ctx.translate(0,-s.y);
      const start=s.trail[0].y;
      if(top<start-9)stripe(ctx,c,start-10,false);
      if(bottom>s.finish-20)stripe(ctx,c,s.finish,true);
      for(let i=1;i<3&&s.sector<0;i++){
        const y=c.cuts[i];
        if(y<top-5||y>bottom+15)continue;
        const [l,r]=edges(c,y);
        ctx.save();ctx.setLineDash([8,5]);
        path(ctx,[[l,y],[r,y]],'#557b787f',null,1);ctx.restore();
        for(const x of [l+10,r-10]){
          oval(ctx,x,y,9,9,pine);
          ctx.font='bold 9px Consolas,monospace';ctx.fillStyle='#fff9e5';ctx.textAlign='center';ctx.fillText('S'+i,x,y+3);
        }
      }
      if(mode==='ready'){
        ctx.save();ctx.beginPath();ctx.moveTo(0,3);let previous={x:0,y:3};
        for(const g of c.gates){if(previous.y>bottom)break;const gap=(g.y-previous.y)*.48;ctx.bezierCurveTo(previous.x,previous.y+gap,g.x,g.y-gap,g.x,g.y);previous=g;}
        ctx.setLineDash([2.1,5]);ctx.lineWidth=1.25;ctx.strokeStyle='#a2b4a6';ctx.stroke();ctx.restore();
      }
      const previous=mode==='ready'?null:Slalom.interpolate(s.ghost,s.elapsed);
      if(previous){
        ctx.save();ctx.setLineDash([2,3]);
        const line=s.ghost.filter(p=>p.time<=s.elapsed&&p.y>=top&&p.y<=bottom).map(p=>[p.x,p.y]);
        if(line.length)path(ctx,line,'#4180a5ad',null,1.7);
        ctx.restore();
        ctx.save();ctx.globalAlpha=.32;skier(ctx,previous);ctx.restore();
        oval(ctx,previous.x,previous.y-35,3,3,blue);
      }
      tracks(ctx,s);
      c.gates.forEach((g,i)=>{
        if(i>=s.first&&i<s.end&&g.y>=top-12&&g.y<bottom+24)
          gate(ctx,g,i,s.results[i],i===s.next,false,s.lines[i-s.first]?.gold);
      });
      if(mode==='running'&&s.air){
        const dy=Math.min(s.finish-s.y,s.velocity*s.air);
        const [l,r]=edges(c,s.y+dy);
        const x=Math.min(r-5,Math.max(l+5,s.x+Math.tan(s.angle)*dy));
        ctx.save();ctx.setLineDash([2,3]);
        path(ctx,[[s.x,s.y],[x,s.y+dy]],'#225971',null,1.6);
        ctx.restore();
        oval(ctx,x,s.y+dy,6,3,'#18628a');oval(ctx,x,s.y+dy,4,1.6,'#fff');
      }else if(mode==='running'){
        const g=c.gates[s.next],dy=Math.min(51,(s.next<s.end?g.y:s.finish)-s.y);
        const dx=Math.sin(s.angle)*c.speed*(s.brake?.06:s.ice?.34:.16);
        ctx.save();ctx.beginPath();ctx.moveTo(s.x,s.y);
        ctx.quadraticCurveTo(s.x+dx,s.y+dy*.29,s.x+dx,s.y+dy);
        ctx.lineWidth=1.6;ctx.strokeStyle='#486d68a8';ctx.setLineDash([1.3,4]);ctx.stroke();ctx.restore();
        oval(ctx,s.x+dx,s.y+dy,2.3,2.3,pine);
      }
      skier(ctx,s);ctx.restore();
      // A small elevation strip gives a finish reference even on the shortest viewports.
      const xx=width-12, y1=height*.16, span=height*.68, toY=y=>y1+span*(y-start)/(s.finish-start),yy=toY(s.y);
      path(ctx,[[xx,y1],[xx,y1+span]],'#fafaf0d9',null,4);
      path(ctx,[[xx,y1],[xx,y1+span]],'#58716a',null,.8);
      for(let i=s.first;i<s.end;i++){
        const y=toY(c.gates[i].y);
        path(ctx,[[xx-3,y],[xx+3,y]],s.results[i]===false?warm:'#6d8176',null,1.2);
      }
      if(previous)oval(ctx,xx-5,toY(previous.y),3.6,3.6,blue);
      path(ctx,[[xx-3,y1+span],[xx+3,y1+span]],ink,null,1.25);
      oval(ctx,xx,yy,4,4,'#fbf8e8');oval(ctx,xx,yy,2.7,2.7,warm);
    }
    return {resize,draw};
  }
  window.createSlalomScene=createScene;
})();
