(() => {
  'use strict';
  const E = PaperGolf;
  class Scene {
    constructor(canvas, stage) {
      this.canvas = canvas;
      this.stage = stage;
      this.ctx = canvas.getContext('2d');
      this.particles = [];
      this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.resize();
    }
    resize() {
      const r = this.stage.getBoundingClientRect();
      this.width = r.width;
      this.height = r.height;
      this.dpr = Math.min(devicePixelRatio || 1, 2);
      this.canvas.width = Math.max(1, Math.round(r.width*this.dpr));
      this.canvas.height = Math.max(1, Math.round(r.height*this.dpr));
    }
    path(points, stroke, width, fill) {
      const c = this.ctx;
      c.beginPath();
      for (const p of points) c.lineTo(...p);
      if (fill) { c.closePath(); c.fillStyle = fill; c.fill(); }
      c.strokeStyle = stroke; c.lineWidth = width; c.stroke();
    }
    oval(x,y,rx,ry,fill,stroke,width=1) {
      const c = this.ctx;
      c.beginPath(); c.ellipse(x,y,rx,ry,0,0,2*Math.PI);
      if(fill) { c.fillStyle=fill; c.fill(); }
      if(stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(); }
    }
    burst(x,y,type) {
      if(this.reduced) return;
      const win = type==='win', life = win ? 1.6 : .55;
      for(let i=0; i<(win?35:9); i++) {
        const a=i*2.4;
        this.particles.push({x,y,vx:Math.cos(a)*(40+i*3),vy:-70-Math.abs(Math.sin(a))*130,
          life,max:life,color:['#97aa60','#ecac53','#df7550','#78a9a1'][i%4],size:3+i%4});
      }
    }
    frame(game,preview) {
      // Trim unused sky on shallow screens, reserving the visible moving panel sweep.
      const l=game.level, ys=l.terrain.map(p=>p[1]), low=Math.max(...ys);
      // Keep the aiming view through release, then follow the ball past the preview.
      if(game.state==='ready' && !game.paused) {
        this.previewTop=Math.min(Infinity,...preview.map(p=>p.y-22));
      }
      const top=Math.min(Math.min(...ys)-209, (l.gate?.y ?? Infinity)-25,
        ...(l.movers||[]).map(m=>m.y-m.amplitude-24), game.ball.y-42,
        this.previewTop ?? Infinity);
      const bottom=low+88;
      // Reserve the minimum displayed ball radius at both edges on narrow screens.
      const inset=Math.min(this.width*.05,Math.max(0,7-E.RADIUS*this.width/E.WIDTH));
      this.scale=Math.min((this.width-2*inset)/E.WIDTH,this.height/(bottom-top));
      this.ox=(this.width-E.WIDTH*this.scale)/2;
      this.oy=-top*this.scale+(this.height-(bottom-top)*this.scale)*.69;
    }
    flag(x,y,number,time) {
      const c=this.ctx, wave=this.reduced ? 0 : Math.sin(time*2)*3;
      this.oval(x,y+1,20,6,'#8d5c32','#fff0b4',2);
      this.oval(x,y+2,17,4.1,'#422e21');
      c.save(); c.translate(x+5,y);
      const k=E.clamp(.52/this.scale,1,1.25);
      c.scale(k,k);
      this.path([[0,1],[.8,-115]],'#784127',5);
      this.path([[-.6,-1],[.2,-114]],'#ffcd73',2);
      this.oval(.8,-117,5,5,'#e6a43e','#774227',1.6);
      this.oval(-.8,-119,2,1.7,'#fff4b6');
      const silk=c.createLinearGradient(2,0,69,0);
      for (const [p,color] of [[0,'#c63618'],[.31,'#fa6731'],[.66,'#d9421d'],[1,'#f28039']]) silk.addColorStop(p,color);
      c.beginPath(); c.moveTo(3,-111);
      c.bezierCurveTo(27,-118,39,-95,70,-102+wave);
      c.bezierCurveTo(48,-79+wave,25,-94,3,-70);
      c.closePath(); c.fillStyle=silk; c.fill(); c.strokeStyle='#a0371f'; c.lineWidth=1.9; c.stroke();
      this.path([[8,-80],[8,-107],[16,-107],[30,-103]],'#ffb569',1.5);
      c.font='bold 23px Georgia'; c.textAlign='center'; c.fillStyle='#fff9dc';
      c.fillText(String(number),22,-86);
      c.restore();
    }
    panel(rect,gate) {
      const c=this.ctx, {x,y,w,h}=rect;
      const edge=gate?'#7a472d':'#345b52', tint=gate?'#ce8651':'#77a495';
      c.save(); c.translate(x,y);
      this.path([[0,1],[w,0],[w,h],[0,h-1]],edge,2,tint);
      this.path([[3,h-4],[3,3],[w-3,3]],'#fff1bf',1.5);
      this.path([[w-3,4],[w-3,h-3],[2,h-3]],edge,1);
      for (let i=33; i<h-25; i+=12) this.path([[5,i+5],[w-5,i-2]],edge+'99',1.3);
      for (const i of [9,h-9]) this.oval(w/2,i,3.3,3.3,'#ffdc8f',edge,1.5);
      if (!gate) {
        for(const d of [-1,1]) {
          const cy=d<0 ? 22 : h-22;
          this.path([[4,cy-d*3],[w/2,cy+d*3],[w-4,cy-d*3]],'#fffbd8',3);
        }
      }
      c.restore();
    }
    mechanisms(game) {
      const c=this.ctx,l=game.level;
      for (const m of l.movers||[]) {
        const x=m.x+m.w/2;
        // Only the exposed portion above the slope is in play.
        const left=E.groundAt(l,m.x).y, right=E.groundAt(l,m.x+m.w).y;
        c.save();
        c.beginPath(); c.moveTo(m.x-2,0); c.lineTo(m.x+m.w+2,0);
        c.lineTo(m.x+m.w+2,right); c.lineTo(m.x-2,left); c.clip();
        c.save(); c.setLineDash([4,7]);
        this.path([[x,m.y-m.amplitude],[x,m.y+m.amplitude+m.h]],'#466e61',2);
        c.restore();
        this.panel(E.moverAt(m,game.time),false);
        c.restore();
        if(m.y+m.amplitude+m.h>Math.min(left,right)) {
          this.path([[m.x-2,left],[m.x+m.w+2,right]],'#344834',4);
        }
      }
      if(!l.switch) return;
      const {x,y,r}=l.switch, open=game.switched;
      if(!open) {
        this.panel(l.gate,true);
        const a=l.hole-26,b=E.groundAt(l,l.hole).y-28;
        this.oval(a,b-5,6,9,null,'#774321',3);
        this.path([[a-10,b-5],[a+10,b-5],[a+10,b+9],[a-10,b+9]],'#744428',2,'#ffce64');
        this.oval(a,b+1,2,3,'#733c26');
      }
      this.oval(x,y+7,r+2,r*.52,'#845836','#69432d',2);
      this.oval(x,y+1,r,r*.62,open?'#6e964d':'#f3a93e',open?'#446239':'#904b1b',2.5);
      this.oval(x,y,r-4,r*.45,null,'#fff3af',1.5);
      if(open) this.path([[x-7,y],[x-2,y+5],[x+7,y-4]],'#fffdea',3);
      else this.path([[x-7,y-3],[x,y+3],[x+7,y-3]],'#8d4217',3);
    }
    trajectory(game,preview) {
      const c=this.ctx,s=this.scale;
      c.save();
      for (const trail of [game.previousTrail,game.trail]) {
        if(!trail.length) continue;
        const old=trail===game.previousTrail;
        c.setLineDash(old?[2/s,6/s]:[]);
        this.path(trail.map(p=>[p.x,p.y]),old?'#695f497f':'#fff9dcdd',old?1.3/s:2/s);
      }
      c.restore();
      const r=Math.max(3.3,1.9/s);
      let previous=game.ball;
      preview.forEach((p,i)=>{
        if(Math.hypot(p.x-previous.x,p.y-previous.y)<r*3.5) return;
        c.globalAlpha=1-.44*i/preview.length;
        this.oval(p.x,p.y,r,r,'#34432a','#fffbe5',1.2/s);
        previous=p;
      });
      c.globalAlpha=1;
    }
    golfBall(game,aim,drag) {
      const b=game.ball, c=this.ctx, s=this.scale;
      const ground=E.groundAt(game.level,b.x).y;
      const r=Math.max(E.RADIUS,5.5/s), y=b.y-Math.max(0,r-(ground-b.y));
      c.globalAlpha=Math.max(.14,1-(ground-b.y)/300);
      this.oval(b.x,ground+3,r*1.42,r*.27,'#4f46207a');
      c.globalAlpha=1;
      if(drag) {
        const a=aim.angle*Math.PI/180, d=20+aim.power*.55;
        const tx=b.x-Math.cos(a)*d, ty=y+Math.sin(a)*d;
        this.path([[b.x,y],[tx,ty]],'#a45322',2/s);
        this.oval(tx,ty,4/s,4/s,'#ffbd59','#924621',1/s);
      }
      c.save(); c.translate(b.x,y); c.scale(r,r);
      if(game.backspin) {
        c.beginPath(); c.lineWidth=.54; c.strokeStyle='#337e77'; c.lineCap='round';
        c.arc(0,0,2.55,-Math.PI/2,Math.PI*(2*game.backspin-.5)); c.stroke();
        c.rotate(-game.time*24);
        this.oval(1.68,0,.42,.42,'#dd8144');
      } else if(game.state==='ready') {
        c.setLineDash([.28,.45]);
        this.oval(0,0,1.85,1.85,null,'#5a4a28',1.25/(s*r));
        c.setLineDash([]);
      }
      const enamel=c.createRadialGradient(-.36,-.4,.08,-.08,-.1,1.08);
      enamel.addColorStop(0,'#ffffff'); enamel.addColorStop(.62,'#fff9e5'); enamel.addColorStop(1,'#d29a54');
      this.oval(0,0,1,1,enamel,'#624120',Math.max(.16,1.2/(s*r)));
      c.rotate(b.rotation);
      for(let i=0; i<7; i++) {
        c.rotate(Math.PI*2/7);
        this.oval(.56,0,.09,.12,'#a470398e');
        this.oval(.51,0,.052,.065,'#fff7e2');
      }
      this.oval(0,0,.11,.11,'#bf965c');
      c.restore();
    }
    draw(game,aim,drag,dt=0) {
      if(!this.width || !this.height) return;
      const c=this.ctx, l=game.level;
      if(this.index!==game.index) {
        this.index=game.index;
        this.fairway=paintFairway(this.index);
        this.stage.classList.toggle('mechanical',Boolean(l.gate || l.movers));
      }
      const preview=game.state==='ready'&&!game.paused ? game.preview(aim.angle,aim.power) : [];
      this.frame(game,preview);
      const s=this.scale;
      c.setTransform(this.dpr,0,0,this.dpr,0,0); c.clearRect(0,0,this.width,this.height);
      c.save(); c.translate(this.ox,this.oy); c.scale(s,s);
      c.lineCap=c.lineJoin='round';
      this.fairway(c,-this.ox/s-1,(this.width-this.ox)/s+1,(this.height-this.oy)/s+1);
      this.mechanisms(game);
      this.flag(l.hole,E.groundAt(l,l.hole).y,this.index+1,game.time);
      this.trajectory(game,preview);
      if(game.state!=='won') this.golfBall(game,aim,drag);
      for(const p of this.particles) {
        p.life-=dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=220*dt;
        c.save(); c.globalAlpha=Math.max(0,p.life/p.max);
        c.translate(p.x,p.y); c.rotate(p.life*3); c.fillStyle=p.color;
        c.fillRect(-p.size/2,-p.size/2,p.size,p.size*.65); c.restore();
      }
      this.particles=this.particles.filter(p=>p.life>0);
      c.restore();
    }
  }
  window.PaperGolfScene=Scene;
})();
