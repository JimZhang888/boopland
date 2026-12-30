const Art = (() => {
  'use strict';
  if(typeof Sand==='undefined')return null;
  const {W,H,S,LINE,shape,color}=Sand;
  const palette=[null,
    ['#e77d61','#ffc19c','#a14330',[230,117,88]],
    ['#549fba','#a0d6d5','#285e78',[78,154,184]],
    ['#efb440','#ffe18a','#a46c16',[239,181,64]],
    ['#9e7bb5','#d4b5dc','#654376',[152,117,177]]];
  const board=document.querySelector('#board'), next=document.querySelector('#next');
  const make=()=>document.createElement('canvas');
  const paper=make(),sand=make(), ghost=make();
  const dpr=()=>Math.min(2.5,window.devicePixelRatio||1);
  let scale,grid,tiles,grain;
  function rng(s) {
    return () => { s=(Math.imul(s,1664525)+1013904223)>>>0; return s/4294967296; };
  }
  function ctx(canvas,f=scale,dx=4,dy=4){
    const b=canvas.getContext('2d');
    b.setTransform(f,0,0,f,dx*f,dy*f);
    b.lineCap=b.lineJoin='round';return b;
  }
  function ink(b,d,stroke,w,fill) {
    const p=new Path2D(d);
    if(fill){ b.fillStyle=fill;b.fill(p); }
    if(stroke){b.lineWidth=w;b.strokeStyle=stroke;b.stroke(p);}
    return p;
  }
  function dot(b,x,y,r,c) {
    b.beginPath();b.arc(x,y,r,0,2*Math.PI);b.fillStyle=c;b.fill();
  }
  function wash(b,h,colors){
    const gradient=b.createLinearGradient(0,0,0,h);
    colors.forEach((v,i)=>gradient.addColorStop(i/(colors.length-1),v));
    return gradient;
  }
  function frame(b) {
    const random=rng(7733);
    ink(b,'M0 -3 Q45 -3.6 90 -3Q93.5 -3 93.4 .6L93.5 125.5Q93.5 129.5 90 129.4L.2 129.5Q-3.5 129.5 -3.4 126L-3.5 .5Q-3.5 -3 .2 -3Z','#866041',.27,'#e4b67b');
    ink(b,'M-3 1Q-3 -3 -1 -2.5L90 -2.6Q93 -2.6 92.7 .6M92.9 122L93 20M0 126.8L90 126.6','#f9dfab',.56);
    ink(b,'M-3.2 .5L-3 125Q-3.4 128.8 1 128.9L90 128.7Q92 128.9 93 127','#bc8852',.55);
    for(let i=0;i<128;i++){
      const x=random()*1.8+.6, y=random()*104;
      b.save();
      if(i%2){b.translate(i%4===1?-3:90,0);}
      else {b.translate(0,i%4===0?-3:H);b.rotate(-Math.PI/2);b.scale(-1,.8);b.translate(0,-y*.26);}
      b.globalAlpha=.12+random()*.3;
      ink(b,`M${x} ${y}q${random()*.8-.4} 5 0 ${5+random()*15}`,random()>.55?'#986040':'#ffefbb',.08+random()*.15);
      b.restore();
    }
    for(const x of [-1.65,W+1.65]) for(const y of [-1.32,H+1.55]) {
      dot(b,x,y,.83,'#a36a3c');dot(b,x,y-.09,.59,'#ffda89');
      ink(b,`M${x-.23} ${y+.1}l.55 -.4`,'#a36a3c',.18);
    }
    ink(b,'M0 0H90V126H0Z','#996d45',.38,wash(b,H,['#fff4dc','#fff9e9','#fff1d5']));
    ink(b,'M0 126V.35H90','#bf965856',.56);
    for(let i=0;i<14000;i++){
      b.fillStyle=i%3?'#9856280d':'#fff9ed80';
      b.fillRect(random()*W,random()*H,.09+random()*.3,.1+random()*.17);
    }
    for(let y=6;y<124;y+=5){
      const size=(y===LINE||y%10===1)?1.45:.72;
      ink(b,`M-0.4 ${y}h-${size}M90.4 ${y}h${size}`,'#8c643f99',.21);
    }
    b.setLineDash([1.3,1.6]);
    ink(b,'M0 31H90','#c16d4f80',.29);
    b.setLineDash([]);
    for(const x of [0,W]){
      b.save(); b.translate(x,LINE);b.scale(x?-1:1,1);
      ink(b,'M-3.1 -1.65L.75 0L-3.1 1.65Z','#9e4a35',.2,'#e8825f');
      b.restore();
    }
  }

  function tile(c,i) {
    const t=make(), f=Math.ceil(scale*11)/11;
    t.width=t.height=Math.ceil(scale*11);
    const b=ctx(t,f,.5,.5), [mid,high,low]=palette[c], random=rng(i*133+c*1338);
    const edge='M.3 1.5Q.25 .25 1.45 .24Q5.4 .08 8.5 .27Q9.8 .28 9.76 1.6L9.78 8.45Q9.86 9.78 8.63 9.73Q5.5 9.93 1.4 9.74Q.15 9.72 .22 8.44Z';
    const p=ink(b,edge,low,.28,wash(b,13,[high,mid,mid,low]));
    b.save();b.clip(p);
    for(let j=0;j<270;j++){
      const x=random()*10,y=random()*10;
      dot(b,x,y,.04+random()*.18,random()>.55?low+'49':'#fff9df63');
    }
    ink(b,'M.6 8Q.9 9.2 2.3 9.13L8.1 9.15Q9.5 9.1 9.5 7.9',low+'88',.37);
    ink(b,'M.75 4.2L.83 1.8Q.8 .85 1.85 .85L7.7 .79','#fffae7b0',.32);
    for(let j=1;j<9;j++)ink(b,`M${j} 9.6l.51 -.83`,low+'96',.11);
    b.restore();
    b.save();
    b.translate(5,5);
    b.rotate((random()-.5)*.13);
    const stamp=(y,s,f)=>{
      b.save();b.translate(0,y);
      if(c===1)ink(b,'M-.68 -.92 Q-.06 -4.4 .74 -.98Q4.46 -1.55 1.34 .54Q2.96 3.97 0 1.72Q-3.2 4.04 -1.34 .46Q-4.6 -1.57 -.68 -.92Z',s,.35,f);
      if(c===2)ink(b,'M-2.8 -.75 Q-1.6 .6 0 -.8T2.8 -.76M-2.8 1Q-1.6 2.34 0 .94T2.8 1',s,.7);
      if(c===3){
        dot(b,0,0,1.36,f);
        for(let j=0;j<8;j++){b.rotate(Math.PI/4);ink(b,'M0 2L0 2.67',s,.46);}
      }
      if(c===4)ink(b,'M0 -2.9Q.73 -.65 2.54 0Q.62 .62 0 2.82Q-.66 .64 -2.54 0Q-.78 -.57 0 -2.9Z',s,.42,f);
      b.restore();
    };
    stamp(.23,low+'aa',low+'aa');
    stamp(0,'#fffae5','#fff2ca');
    b.restore();return t;
  }
  function piece(b,p,x,y,f=1){
    const s=shape(p);
    s.cells.forEach(([u,v],i)=>{
      b.drawImage(tiles[color(p,i)][i%3],x+(u*S-.5)*f,y+(v*S-.5)*f,11*f,11*f);
    });
  }
  function resize(){
    board.width=Math.round(board.clientWidth*dpr());board.height=Math.round(board.width*134/98);
    next.width=Math.round(next.clientWidth*dpr());next.height=Math.round(next.width/2.3);
    scale=board.width/98;
    paper.width=board.width;paper.height=board.height;
    frame(ctx(paper));
    grid=scale>6?4:3;
    sand.width=ghost.width=grid*W;sand.height=ghost.height=grid*H;
    grain=sand.getContext('2d').createImageData(sand.width,sand.height);
    tiles=palette.map((v,c)=>v && [0,1,2].map(i=>tile(c,i)));
  }
  // Grain texture is aligned to the tray, so resting sand never shimmers.
  function paintSand(a) {
    const data=grain.data, f=grid, stride=W*f;
    data.fill(0);
    for(let i=0;i<a.length;i++) {
      const c=a[i]; if (!c) continue;
      const x=i%W,y=(i/W)|0, base=palette[c][3];
      const tint=6*Math.sin(x*.27+y*.43)+6*Math.cos(x*.12-y*.35);
      for(let v=0;v<f;v++)for(let u=0;u<f;u++) {
        const k=(y*f+v)*stride+x*f+u;
        const hash=Math.imul(k^k>>>7,0x9e3779b1)>>>24;
        let light=(hash-122)*.37+tint;
        if(!v && a[i-W]!==c) light+=a[i-W]?-37:43;
        if(v===f-1 && a[i+W]!==c) light-=34;
        const tx=(x+u/f)%4, ty=(y+v/f)%4;
        if (c===1 ? (tx-2)**2+(ty-2)**2<.41 :
            c===2 ? Math.abs(2+.55*Math.cos(tx*Math.PI/2)-ty)<.21 :
            c===3 ? (tx+ty)%3.99<.52 :
            (Math.abs(tx-2)<.23 && Math.abs(ty-2)<1 || Math.abs(ty-2)<.23 && Math.abs(tx-2)<1)) light+=60;
        for(let j=0;j<3;j++)data[k*4+j]=base[j]+light;
        data[k*4+3]=255;
      }
    }
    sand.getContext('2d').putImageData(grain,0,0);
  }
  function forecast(a,sim,ok){
    const b=ctx(ghost,grid,0,0);
    b.clearRect(0,0,W,H);
    for(let x=0;x<W;x++){
      let first=true;
      for(let i=x;i<a.length;i+=W){
        if(!sim[i]||a[i])continue;
        const y=i/W|0,c=palette[sim[i]];
        b.fillStyle=c[0]+(ok?'60':'38');
        b.fillRect(x,y,1,1);
        if(first){
          first=false;
          b.fillStyle=c[2];
          if(x%3!==2)b.fillRect(x,y,1,.45);
        }
      }
    }
  }
  function queue(q){
    const b=ctx(next,next.width/76,0,0);
    b.clearRect(0,0,76,36);
    q.slice(1,3).forEach((p,i)=>{
      const s=shape(p),f=i?.79:1;
      piece(b,p,(i?58:17)-s.w*f/2,16-s.h*f/2,f);
    });
    if(q.length>2)ink(b,'M36 14L38 16L36 18','#ab9675',.64);
    if(q.length===1)ink(b,'M32 16H44','#ab9675',1);
  }
  function render(g,view) {
    const b=ctx(board);
    b.clearRect(-4,-4,98,134);
    b.drawImage(paper,-4,-4,98,134);
    b.drawImage(sand,0,0,W,H);
    const {phase,preview,groups,time,particles,reduced}=view;
    if(phase==='aim'||phase==='drop'){
      const p=g.q[0],s=shape(p), center=g.x+s.w/2;
      if(phase==='aim'){
        b.drawImage(ghost,0,0,W,H);
        const y=g.y+s.h+1;
        if(g.tilt&&preview.y>y+8){
          b.save();b.translate(center,y+1);b.scale(g.tilt,1);
          ink(b,'M1 0Q4 3 7 4M6 1L7 4 4 5','#90562b',.65);
          b.restore();
        }
        if(preview.y>y+3){
          b.setLineDash([.75,1.7]);
          ink(b,`M${center} ${y}V${preview.y-.5}`,palette[p[0]][2]+'64',.35);
          b.setLineDash([]);
          ink(b,`M${center-1.15} ${preview.y-1.5}l1.15 1.33 1.15 -1.33`,palette[p[0]][2]+'a8',.45);
        }
        for (const group of preview.links){
          for(const index of [group.path[0],group.path.at(-1)]){
            const left=index%W===0;
            b.save();b.translate(left?0:W,Math.floor(index/W)+.5);b.scale(left?1:-1,1);
            ink(b,'M-3.3 -2.3L1.15 0L-3.3 2.3Z',palette[group.c][2],.27,palette[group.c][0]);
            dot(b,-1.98,0,.6,'#fffbdd');b.restore();
          }
        }
      }
      piece(b,p,g.x,g.y);
    }
    if(phase==='glow'){
      const t=time/440;
      for(const {path,grains,c} of groups){
        b.fillStyle='#fffce6';
        b.globalAlpha=reduced?.44:.28+.52*t;
        for(const i of grains)b.fillRect(i%W,Math.floor(i/W),1,1);
        b.globalAlpha=1;
        const end=reduced?W:t*130;
        b.beginPath();
        for(const i of path) { if(i%W>end)break; b.lineTo(i%W+.5,Math.floor(i/W)+.5); }
        b.lineWidth=1.3;b.strokeStyle=palette[c][2]+'70';b.stroke();
        b.lineWidth=.64;b.strokeStyle='#fff7be';b.stroke();
        for (let i=4;i<path.length;i+=13){
          const j=path[i];if (j%W>end)continue;
          b.save();b.translate(j%W,j/W|0);
          ink(b,'M0 -1.9L.48 -.4 1.6 0 .43 .42 0 2 -.44 .39 -1.64 0 -.42 -.36Z',palette[c][2],.11,'#fff8ce');
          b.restore();
        }
      }
    }
    for(const fleck of particles){
      const {x,y,c,t,vx,vy}=fleck;
      b.globalAlpha=1-t;
      dot(b,x+vx*t,y-vy*t+13*t*t,.27+.24*(1-t),palette[c][0]);
    }
    b.globalAlpha=1;
    if(g.a.subarray(LINE*W, (LINE+11)*W).some(Boolean)){
      b.setLineDash([1.3,1.6]);
      ink(b,'M0 31H90','#b64530',.54);b.setLineDash([]);
    }
  }
  return {resize,paintSand,forecast,queue,render};
})();
