/* All chart marks are drawn in logical pixels. The cached engraving stays still. */
class CaveChart {
  constructor(canvas, repaint) {
    this.wing = new Image();
    this.exitArt = new Image();
    this.rock = new Image();
    for (const art of [this.exitArt, this.wing, this.rock]) {
      art.onload = () => repaint();
    }
    this.exitArt.src = './arch.webp';
    this.wing.src = './wing.webp';
    this.rock.src = '../../assets/paper-play/stone.webp';

    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.paper = document.createElement('canvas');
  }

  size(game) {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    const key = [w, h, dpr, game.level].join('/');
    if (!w || !h || this.key === key) return;
    this.key = key;
    this.w = w; this.h = h;
    this.canvas.width = Math.round(w * dpr); this.canvas.height = Math.round(h * dpr);
    this.paper.width = this.canvas.width; this.paper.height = this.canvas.height;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cols = game.rows[0].length, rows = game.rows.length;
    const marginX = Math.max(13, Math.min(45, w * .058));
    const marginY = Math.max(13, Math.min(35, h * .09));
    this.cell = Math.min((w - 2 * marginX) / cols, (h - 2 * marginY) / rows);
    this.x = (w - cols * this.cell) / 2;
    this.y = (h - rows * this.cell) / 2;
    const p = this.paper.getContext('2d');
    p.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.engrave(p, cols, rows);
  }

  engrave(p, cols, rows) {
    const { w, h, cell, x, y } = this;
    const ink=p.createRadialGradient(w*.42,h*.36,0,w*.48,h*.45,Math.hypot(w,h)*.62);
    ink.addColorStop(0,'#365858');ink.addColorStop(1,'#163638');
    p.fillStyle=ink;
    p.fillRect(0, 0, w, h);
    // A printed survey grid indicates scale without giving away walls.
    p.fillStyle='#102934a8';p.fillRect(x,y,cols*cell,rows*cell);
    // Dry pencil flecks stay fixed across pulses.
    for(let i=0;i<w*h/65;i++) {
      p.fillStyle=i%3?'#c6d2ad18':'#0e202534';
      p.fillRect((i*6151.3)%w,((i*i*13.71)+21.5)%h,1+(i%3)*.6,.7);
    }
    p.lineWidth = .9; p.strokeStyle = '#bad4c760'; p.setLineDash([1.2,3]);
    p.beginPath();
    for (let c = 0; c <= cols; c++) { p.moveTo(x+c*cell,y); p.lineTo(x+c*cell,y+rows*cell); }
    for (let r = 0; r <= rows; r++) { p.moveTo(x,y+r*cell); p.lineTo(x+cols*cell,y+r*cell); }
    p.stroke(); p.setLineDash([]);
    p.fillStyle = '#dddbc1'; p.font = Math.max(8,Math.min(11,cell*.25))+'px monospace';
    p.textAlign = 'center'; p.textBaseline = 'bottom';
    for (let c = 0; c < cols; c += cell < 17 ? 3 : 2) p.fillText(String(c+1).padStart(2, '0'), x+(c+.5)*cell,y-3);
    p.textAlign = 'right'; p.textBaseline = 'middle';
    for (let r = 0; r < rows; r += cell < 17 ? 3 : 2) p.fillText(String.fromCharCode(65+r),x-4,y+(r+.5)*cell);
    p.strokeStyle = '#a9a88d'; p.lineWidth = 1;
    for (const [xx,dirX] of [[x,1],[x+cell*cols,-1]]) {
      for (const [yy,dirY] of [[y,1],[y+cell*rows,-1]]) {
        p.beginPath(); p.moveTo(xx+dirX*7,yy); p.lineTo(xx,yy); p.lineTo(xx,yy+dirY*7); p.stroke();
      }
    }
  }

  tile(c, r, wall, local, strength) {
    const g = this.ctx, k = this.cell;
    g.save(); g.translate(this.x+c*k,this.y+r*k); g.scale(k,k);
    g.globalAlpha = strength;
    if (wall) {
      const v = ((c*19+r*13)%7)*.009;
      g.fillStyle = local ? '#c1aa88' : '#b6ae8e';
      g.strokeStyle = local ? '#c3b399' : '#d1cfaa'; g.lineWidth = .017;
      g.beginPath(); g.moveTo(.035,.06+v); g.lineTo(.78,.035); g.lineTo(.96,.12);
      g.lineTo(.95,.82+v); g.lineTo(.86,.95); g.lineTo(.08,.94); g.lineTo(.03,.80); g.closePath(); g.fill(); g.stroke();
      g.save(); g.clip(); if (this.rock?.naturalWidth) {
      g.save();g.globalAlpha *= .71+v*3;
      g.translate(.5,.5);
      g.scale((c+r)%2?-1:1,1);
      g.rotate((((c*5+r*11)%9)-4)*.075);
      g.drawImage(this.rock,-.66-v,-.64+v,1.39,1.39);

      g.restore();
    }
      g.strokeStyle='#535d50'; g.lineWidth=.017;
      for (let i=-2;i<8;i++) {
        const a = i*.18+v, b=.18+((i+9+c+r)%4)*.09;
        g.beginPath(); g.moveTo(a,1); g.lineTo(a+b,.99-b*1.3); g.stroke();
      }
      g.strokeStyle='#ece0bf'; g.lineWidth=.014;
      g.beginPath(); g.moveTo(.11,.26); g.lineTo(.16,.17); g.lineTo(.56,.12+v); g.stroke();
      g.strokeStyle='#606957'; g.lineWidth=.016;
      g.beginPath(); g.moveTo(.64+v,.04); g.lineTo(.59+v,.2); g.lineTo(.65+v,.29); g.stroke();
      g.restore();
    } else {
      g.fillStyle = local ? '#43534a' : '#516357';
      g.fillRect(.018,.018,.964,.964);
      g.fillStyle = '#b7b698';
      for (let i=0;i<3;i++) {
        const xx=((c*17+r*31+i*37)%77+9)/100, yy=((c*23+r*13+i*21)%81+9)/100;
        g.fillRect(xx,yy,.023,.016);
      }
    }
    g.restore();
  }

  gate(x, y) {
    const g=this.ctx, k=this.cell;
    g.save(); g.translate(this.x+(x+.5)*k,this.y+(y+.5)*k); g.scale(k,k);
    if (this.exitArt.naturalWidth) {
      g.shadowColor = '#ffc767';
      g.shadowBlur = Math.min(14, k * .2);
      g.drawImage(this.exitArt,-.43,-.44,.86,.86);
      g.restore();
      return;
    }
    g.lineCap='round'; g.lineJoin='round'; g.fillStyle='#e3c38c'; g.strokeStyle='#f0d4a4'; g.lineWidth=.03;
    g.beginPath(); g.moveTo(-.27,.31); g.lineTo(-.27,-.07); g.bezierCurveTo(-.27,-.43,.27,-.43,.27,-.07);
    g.lineTo(.27,.31);g.closePath();g.fill();g.stroke();
    g.fillStyle='#344138'; g.beginPath();g.moveTo(-.13,.3);g.lineTo(-.13,-.07);g.bezierCurveTo(-.13,-.27,.13,-.27,.13,-.07);g.lineTo(.13,.3);g.fill();
    g.strokeStyle='#d2b57e';g.beginPath();g.moveTo(-.35,.35);g.lineTo(.35,.35);
    g.moveTo(-.37,-.31);g.lineTo(-.43,-.36);g.moveTo(.35,-.32);g.lineTo(.41,-.38);g.moveTo(0,-.42);g.lineTo(0,-.49);g.stroke();g.restore();
  }

  bat(x,y,facing,lift) {
    const g=this.ctx,k=this.cell;
    g.save();g.translate(this.x+(x+.5)*k,this.y+(y+.5)*k);g.scale(k,k);
    g.beginPath();g.arc(0,0,.44,0,Math.PI*2);
    if (this.wing.naturalWidth) {
      g.fillStyle='#fff1c9';g.fill();g.strokeStyle='#f8bc5b';g.lineWidth=.042;g.stroke();
      g.scale(facing,1);
      g.rotate(-lift*.16);
      g.drawImage(this.wing,-.51,-.34-lift*.05,1.02,.68+lift*.05);
      g.restore();
      return;
    }
    g.fillStyle='#2c3932';g.fill();g.strokeStyle='#d8bd88';g.lineWidth=.028;g.stroke();
    g.fillStyle='#f1dec0';g.beginPath();g.moveTo(-.40,-.12);
    g.quadraticCurveTo(-.20,-.28,-.055,-.06);g.lineTo(-.04,-.18);g.lineTo(.015,-.13);g.lineTo(.07,-.19);g.lineTo(.08,-.06);
    g.quadraticCurveTo(.25,-.30,.41,-.16);g.quadraticCurveTo(.29,-.12,.29,.025);g.quadraticCurveTo(.17,-.01,.13,.11);
    g.quadraticCurveTo(.05,.09,0,.24);g.quadraticCurveTo(-.055,.10,-.135,.12);g.quadraticCurveTo(-.18,0,-.27,.04);g.quadraticCurveTo(-.27,-.09,-.40,-.12);g.fill();
    g.strokeStyle='#b99a75'; g.lineWidth=.018; g.lineCap='round';
    g.beginPath(); g.moveTo(-.28,-.13); g.quadraticCurveTo(-.16,-.14,-.09,-.05);
    g.moveTo(.11,-.06); g.quadraticCurveTo(.19,-.16,.30,-.17); g.stroke();
    g.fillStyle='#554e41';
    for (const eye of [-.028,.037]) {
      g.beginPath(); g.arc(eye,-.04,.017,0,Math.PI*2); g.fill();
    }
    g.restore();
  }

  // Symbols use the cell as a unit, so the same strokes work on every survey.
  symbol(p,kind,active=false) {
    const g=this.ctx,k=this.cell;
    g.save();g.translate(this.x+(p.x+.5)*k,this.y+(p.y+.5)*k);
    g.scale(k,k);g.lineJoin=g.lineCap='round';
    function stroke(path,color,width,fill) {
      const shape=new Path2D(path);
      if(fill) {g.fillStyle=fill;g.fill(shape);}
      g.strokeStyle=color;g.lineWidth=width;g.stroke(shape);
    }
    const circle=(r,color)=>{
      g.fillStyle=color;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();
    };
    if(kind==='*') {
      const glow=g.createRadialGradient(0,.06,.06,0,0,.63);
      glow.addColorStop(0,'#fff4a3');glow.addColorStop(.45,'#ffcf554f');glow.addColorStop(1,'#ffc64b00');
      circle(.63,glow);
      stroke('M0 0 Q-.35 .06 -.32 -.17 Q-.18 -.39 0 0 Q.21 -.36 .32 -.16 Q.34 .05 0 0','#ffefd4',.028,'#d6e8b6');
      stroke('M0 -.19 Q-.23 .05 .01 .27 Q.22 .04 0 -.19Z','#4d462b',.032,'#ffe66f');
      stroke('M-.09 -.03 L.09 -.04 M-.08 -.14 L.06 -.16','#624931',.06);
      stroke('M-.23 .23l.01 .01 M.22 .19l.01 .01 M.02 .39l.01 .01','#fff8a6',.062);
    } else if(kind==='+') {
      if(active) circle(.42,'#6de6d636');
      stroke('M-.30 -.1 L-.09 -.36 .15 -.32 .31 -.08 .01 .36Z',active?'#fffbd7':'#c1e1fe',.048,active?'#61e1bd':'#254569');
      stroke('M-.28 -.1L.30 -.08 M-.08 -.33L-.13 -.09 .01 .34 .16 -.09 .12 -.31','#cdecff',.022);
      if(active) stroke('M-.16 -.04l.11 .12 .22 -.29','#124739',.062);
    } else if(kind==='O') {
      circle(.4,'#123556');
      stroke('M.33 .24C.52 -.21 .11 -.5 -.21 -.3 C-.55 -.08 -.29 .37 .02 .31 C.38 .22 .22 -.23 -.02 -.17 Q-.28 -.08 -.07 .1 Q.09 .15 .08 -.03','#9cdff4',.064);
      stroke('M-.4 -.14Q-.3 -.36 -.1 -.4 M.26 .32L.18 .37','#ffffde',.038);
    } else if(kind==='flag') {
      g.translate(active?.33:0,active?-.28:0);
      if(active) g.scale(.74,.74);
      stroke('M-.16 .32 L-.16 -.36 .31 -.19 -.16 .04','#22383b',.11);
      stroke('M-.16 .32 L-.16 -.36 .31 -.19 -.16 .04','#fff3bc',.048,'#fc8763');
    } else if(kind==='lock') {
      g.translate(.17,.19);
      circle(.27,'#20313b');
      stroke('M-.1 0 V-.1Q0 -.29 .1 -.1V0 M-.15 -.02H.15V.16H-.15Z','#ffda9a',.04,'#ffda9a');
    } else if(kind==='cast') {
      circle(.21,'#113736');
      stroke('M-.18 -.09Q-.27 0 -.18 .09 M.18 -.09Q.27 0 .18 .09 M0 -.02v.04','#fff6ba',.066);
    }
    g.restore();
  }

  trace(game,optimal) {
    const g=this.ctx,k=this.cell;
    const path=(p,method)=>g[method](this.x+(p.x+.5)*k,this.y+(p.y+.5)*k);
    g.save();g.lineCap=g.lineJoin='round';g.beginPath();
    path(game.entrance,'moveTo');
    for(const p of game.trail.slice(1)) {
      if(p.via) {path(p.via,'lineTo');path(p,'moveTo');}
      else path(p,'lineTo');
    }
    g.strokeStyle='#193a38';g.lineWidth=Math.max(3,k*.14);g.stroke();
    g.strokeStyle=optimal?'#ffcd73':'#a8f7dd';g.lineWidth=Math.max(1.7,k*.073);g.stroke();
    g.restore();
  }

  draw(game,age,still,bump,options={}) {
    this.size(game);
    if(!this.cell) return;
    const g=this.ctx,k=this.cell;
    g.drawImage(this.paper,0,0,this.w,this.h);
    const {aid,review,reveal,optimal,flight}=options;
    const pulse=game.pulse;
    const extent=pulse?.dir?2*EchoMaze.radius:EchoMaze.radius;
    const reach=still?extent:Math.min(1,Math.max(0,age)/620)*extent;
    this.reach=reach;
    const fade=still?1:Math.min(1,(EchoMaze.duration-age)/430);
    const {x,y}=game.player;
    const center=p=>[this.x+(p.x+.5)*k,this.y+(p.y+.5)*k];
    g.save();g.beginPath();g.rect(this.x,this.y,game.rows[0].length*k,game.rows.length*k);g.clip();
    for(let r=0;r<game.rows.length;r++) {
      for(let c=0;c<game.rows[r].length;c++) {
        const visibility=EchoMaze.sight(game,c,r,reach);
        const local=visibility===2,wall=game.rows[r][c]==='#';
        if(visibility || reveal) this.tile(c,r,wall,local,local?1:reveal?.72:fade);
        const dx=c-x,dy=r-y;
        const [xx,yy]=center({x:c,y:r});
        if(local && Math.abs(dx)+Math.abs(dy)===1 && !wall && !review) {
          g.save();g.translate(xx,yy);g.rotate(Math.atan2(dy,dx));
          g.strokeStyle=aid?'#fffde4':'#c0d6c4';g.lineWidth=aid?Math.max(1.7,k*.064):Math.max(1.2,k*.035);
          const size=k*(aid?.18:.11);
          g.beginPath();g.moveTo(-size*.52,-size);g.lineTo(size*.6,0);g.lineTo(-size*.52,size);g.stroke();g.restore();
        }
        if(aid && wall && visibility) {
          g.save();g.globalAlpha=local?1:fade;g.strokeStyle='#40352e';g.lineWidth=Math.max(1,k*.038);
          g.beginPath();g.moveTo(xx-k*.18,yy+k*.18);g.lineTo(xx+k*.18,yy-k*.18);g.stroke();g.restore();
        }
        if(!review && game.visited.has(r*game.rows[0].length+c)) {
          g.fillStyle=aid?'#fce594':'#d0cd9d';g.beginPath();g.arc(xx,yy,Math.max(1.5,k*(aid?.09:.052)),0,Math.PI*2);g.fill();
        }
      }
    }
    if(review) this.trace(game,optimal);
    else if(options.walk?.length) {
      g.save();g.strokeStyle='#9ff4d9';g.lineWidth=Math.max(1.5,k*.055);
      g.beginPath();g.moveTo(...center(game.player));
      for(const p of options.walk) g.lineTo(...center(p));
      g.setLineDash([k*.12,k*.13]);g.stroke();g.setLineDash([]);
      g.beginPath();g.arc(...center(options.walk.at(-1)),k*.38,0,Math.PI*2);g.stroke();g.restore();
    }
    const aim=options.aim||pulse?.dir;
    const [dx,dy]=EchoMaze.directions[aim]||[1,0];
    const angle=Math.atan2(dy,dx), half=aim?Math.PI/4:Math.PI;
    if(aim && !review){
      const origin=center(pulse||game.player);
      g.save();g.beginPath();g.moveTo(...origin);
      g.arc(...origin,k*EchoMaze.radius*2,angle-half,angle+half);
      g.closePath();g.fillStyle='#86fce51b';g.fill();
      g.strokeStyle='#acf7e4a4';g.lineWidth=1.6;g.stroke();g.restore();
    }
    if(EchoMaze.pending(game,'+').length && !review) {
      g.save();g.strokeStyle='#c6efee';g.lineWidth=Math.max(1,k*.034);g.setLineDash([k*.14,k*.12]);
      g.beginPath();g.arc(...center(pulse||game.player),EchoMaze.radius*k,angle-half,angle+half);g.stroke();g.restore();
    }
    if(pulse && !still && age<950) {
      for(let i=0;i<3;i++) {
        const frac=(age-i*95)/700;
        if(frac<=0 || frac>=1.05) continue;
        g.strokeStyle='rgba(145,249,226,'+Math.max(0,.8-frac*.68)+')';g.lineWidth=i===0?1.8:1;
        g.beginPath();g.arc(...center(pulse),frac*extent*k,angle-half,angle+half);g.stroke();
      }
    }
    if(bump) {
      const [xx,yy]=center(bump);
      g.strokeStyle='#452f26';g.lineWidth=Math.max(2,k*.055);g.beginPath();
      g.moveTo(xx-k*.14,yy-k*.14);g.lineTo(xx+k*.14,yy+k*.14);
      g.moveTo(xx+k*.14,yy-k*.14);g.lineTo(xx-k*.14,yy+k*.14);g.stroke();
    }
    for(const p of game.portals) this.symbol(p,'O');
    for(const p of game.items) if(p.v==='+' || !(p.bit&game.mask)) this.symbol(p,p.v,p.bit&game.mask);
    this.gate(game.exit.x,game.exit.y);
    if(game.mask!==game.all) this.symbol(game.exit,'lock');
    if(review) for(const p of game.casts) {
      this.symbol(p,'cast');
      if(p.dir){
        const [dx,dy]=EchoMaze.directions[p.dir];
        g.save();g.translate(...center(p));g.rotate(Math.atan2(dy,dx));
        g.strokeStyle='#ffedab';g.lineWidth=Math.max(1.6,k*.055);
        g.beginPath();g.moveTo(.28*k,-.15*k);g.lineTo(.5*k,0);g.lineTo(.28*k,.15*k);g.stroke();g.restore();
      }
    }
    const previous=game.trail.at(-2);
    const lift=flight?Math.sin(Math.PI*flight.t):0;
    const slide=flight && !flight.warp?(1-flight.t)**2:0;
    const px=x+((previous?.x??x)-x)*slide, py=y+((previous?.y??y)-y)*slide-.1*lift;
    const glow=g.createRadialGradient(...center({x:px,y:py}),0,...center({x:px,y:py}),k*1.4);
    glow.addColorStop(0,'#fff4b551');glow.addColorStop(1,'#f9d78600');
    g.fillStyle=glow;g.beginPath();g.arc(...center({x:px,y:py}),k*1.4,0,Math.PI*2);g.fill();
    this.bat(px,py,previous?.x>x?-1:1,lift);
    if(!review) {
      // The bat may sit directly on a crystal. Brackets stay visible around it.
      for(const p of EchoMaze.pending(game,'+')) {
        if(EchoMaze.distance(p,game.player)>EchoMaze.radius) continue;
        g.save();g.translate(...center(p));g.scale(k,k);
        g.lineWidth=Math.max(.045,1/k);g.strokeStyle='#ffecad';
        for(let i=0;i<4;i++) {
          g.rotate(Math.PI/2);g.beginPath();
          g.moveTo(-.41,-.21);g.lineTo(-.41,-.41);g.lineTo(-.21,-.41);g.stroke();
        }
        g.restore();
      }
    }
    for(const p of game.marks) this.symbol(p,'flag',!EchoMaze.distance(game.player,p));
    g.restore();
  }
}
