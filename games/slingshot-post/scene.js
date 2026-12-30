(() => {
  'use strict';
  const E = SlingshotPost;
  const ink = '#725736';
  const parcelSprite = new Image();
  parcelSprite.src = './box.webp';
  const slingSprite = new Image();
  slingSprite.src = './assets/slingshot.webp';
  class Scene {
    constructor(canvas, stage) {
      this.canvas = canvas; this.stage = stage; this.ctx = canvas.getContext('2d'); this.particles = [];
      this.badge=document.getElementById("courier"); this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.observer = new ResizeObserver(() => this.resize()); this.observer.observe(stage); this.resize();
    }
    resize() {
      const box = this.stage.getBoundingClientRect(), scale = Math.max(.01, Math.min(box.width / E.WIDTH, box.height / E.HEIGHT));
      this.scale = scale; this.dpr = Math.min(devicePixelRatio || 1, 2);
      this.canvas.style.width = E.WIDTH * scale + 'px'; this.canvas.style.height = E.HEIGHT * scale + 'px';
      this.canvas.width = Math.round(E.WIDTH * scale * this.dpr); this.canvas.height = Math.round(E.HEIGHT * scale * this.dpr);
      if (this.last) this.draw(...this.last, 0);
    }
    point(event) {
      const box = this.canvas.getBoundingClientRect();
      return { x: (event.clientX - box.left) * E.WIDTH / box.width, y: (event.clientY - box.top) * E.HEIGHT / box.height };
    }
    path(points, color = ink, width = 1.5, fill = null, close = false) {
      const c = this.ctx; c.beginPath(); points.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
      if (close) c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); }
      if (color) { c.strokeStyle = color; c.lineWidth = width; c.stroke(); }
    }
    circle(x, y, r, fill, stroke = ink, width = 1.5) {
      const c = this.ctx; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
      if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
    }
    round(x, y, w, h, r, fill, stroke = ink, width = 1.5) {
      const c = this.ctx; c.beginPath(); c.roundRect(x, y, w, h, r);
      if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
    }
    paint(d,fill,stroke=ink,width=2) {
      const c=this.ctx, path=new Path2D(d);
      if(fill){c.fillStyle=fill; c.fill(path);}
      if(stroke){c.strokeStyle=stroke; c.lineWidth=width; c.stroke(path);}
    }
    // The little postmaster follows the parcel and raises a wing on delivery.
    bird(x,y,size,game,aim,dragging) {
      const c=this.ctx, win=game.state==='won', t=this.reduced?0:game.time;
      c.save(); c.translate(x,y); c.scale(size,size);
      const paint=(...args)=>this.paint(...args);
      paint('M-52 0Q-2 -10 45 0Q20 9 -52 0','#89603526',null);
      paint('M-12 -21L-14 -4L-23 -1M-15 -5L-7 -2M13 -22L14 -4L22 -2M14 -4L8 -2',null,ink,3);
      c.translate(0,-(win?6:0));
      c.rotate(dragging?-.12:win?-.19:.018*Math.sin(t*3));
      paint('M-24 -33Q-60 -60 -61 -48L-54 -35L-64 -36Q-56 -17 -27 -21Z','#587379');
      paint('M-22 -55Q-45 -52 -65 -68L-59 -51L-69 -48Q-54 -39 -28 -44Z','#c06543');
      paint('M-33 -25C-45 -63 -28 -90 3 -89C34 -89 41 -60 37 -33C32 -2 -18 0 -33 -25Z','#88a098');
      paint('M-25 -20C-22 -52 -5 -38 2 -63Q10 -83 33 -67Q46 -32 24 -18Q0 -2 -25 -20','#fff1cf',null);
      paint('M-32 -24Q-16 0 19 -12L27 -21Q-6 -10 -32 -24','#7e59361c',null);
      paint('M-33 -55Q-11 -39 33 -48L31 -40Q-7 -31 -36 -45Z','#bd573c');
      paint('M-29 -49Q-9 -41 6 -43',null,'#fed392',1.4);
      paint('M-36 -74C-54 -98 -13 -111 16 -100Q28 -99 28 -85L-36 -74Z','#587863');
      paint('M-35 -80Q-8 -91 29 -88L31 -81Q-2 -81 -34 -72Z','#d0a463');
      paint('M-5 -80Q34 -88 47 -81Q30 -69 -5 -80Z','#374b41');
      paint('M-33 -90Q-19 -99 -5 -98M-15 -91L-9 -92',null,'#b5c9a3',2);
      this.circle(4,-91,6,'#f4cf81',ink,1.7);
      paint('M0 -93L4 -90L8 -94',null,ink,1.2);
      paint('M34 -61L49 -55L35 -51Z','#e7ac52');
      paint('M13 -50Q19 -46 24 -50',null,'#df9874',4);
      if(win || (t%4>3.86)) paint('M13 -59Q19 -67 25 -60',null,'#413426',3.6);
      else {
        const gaze=game.ball?Math.atan2(game.ball.y-430,game.ball.x-75):-aim.angle*.017;
        this.circle(19+2*Math.cos(gaze),-62+2*Math.sin(gaze),4.7,'#413426',null);
        this.circle(20,-65,1.4,'#fffbe8',null);
      }
      c.save(); c.translate(-14,-38); c.rotate(win?1.26:dragging?.48:game.ball?.22*Math.sin(t*17):0);
      paint('M4 -2C2 -17 -23 -15 -32 6Q-37 15 -25 12Q-24 19 -13 13Q-2 18 4 -2Z','#618384');
      paint('M-20 2L-26 7M-11 4L-15 9M-20 -3Q-15 -8 -7 -7',null,'#c1d1b6',2);
      c.restore(); c.restore();
    }
    feather(x,y,done) {
      const c=this.ctx; c.save(); c.translate(x,y); c.rotate(-.15);
      this.circle(0,0,24,done?'#deead2':'#fff2ca',done?'#759055':'#bd7439',2.4);
      c.setLineDash([2,4]);this.circle(0,0,20,null,'#a97a4c',1);c.setLineDash([]);
      this.paint('M-10 10Q-14 -12 14 -16L11 -3L5 1L10 0Q6 12 -10 10Z',done?'#82a46b':'#e69e51','#86522c',1.7);
      this.paint('M-14 15L6 -7',null,'#744c37',2.3);
      c.restore();
    }
    scenery(game) {
      const c=this.ctx,l=game.level,time=this.reduced?0:game.time;
      c.clearRect(0,0,E.WIDTH,E.HEIGHT);
      // Paper baseline marks the actual end of a flight.
      this.paint('M19 502Q241 499 494 502T983 502',null,'#b89c74',2.2);
      for(let i=1;i<40;i++){
        const x=i*25;
        this.path([[x,505],[x-1,i%4?511:518]],'#baa57f',1.3);
      }
      for(const f of l.flows||[]){
        const mult=E.flowAt(f,game.time,game.active),down=f.ay*mult>0;
        const tint=down?'#af6943':'#397d7a',h=434;
        const wash=c.createLinearGradient(0,54,0,490);
        wash.addColorStop(0,tint+'00');wash.addColorStop(.42,tint+'1c');wash.addColorStop(1,tint+'06');
        c.fillStyle=wash;c.fillRect(f.x,54,f.w,h);
        c.save();c.beginPath();c.rect(f.x,54,f.w,h);c.clip();
        c.globalAlpha=.27+Math.abs(mult)*.58;
        for(let i=0;i<9;i++){
          const drift=time*82*(f.period?0:Math.sign(mult));
          const x=f.x+(f.ax?((i*79+drift)%f.w+f.w)%f.w:(i%3+.55)*f.w/3);
          const y=64+((i*92+drift)%h+h)%h;
          c.save();c.translate(x,y);c.rotate(Math.atan2(f.ay*mult,f.ax*mult));
          this.paint('M-29 2Q-16 -4 16 0M7 -6L17 0L7 6M-15 6L-4 5',null,tint,2.5);c.restore();
        }
        c.restore();
        const x=f.x+f.w/2;
        this.round(x-34,478,68,17,7,'#f4dbad',ink,2);
        for(let i=-2;i<=2;i++)this.path([[x+i*11,482],[x+i*11-3,490]],tint,3);
        if(f.powered&&!game.active)this.circle(x,485,8,'#b26439');
      }
      if(l.wind)for(let i=0;i<4;i++){
        c.save(); c.translate(184+((i*181+time*Math.sign(l.wind)*40)%610+610)%610,74+i%2*51);
        c.scale(Math.sign(l.wind),1);this.paint('M0 0Q28 -7 66 0M55 -8L67 0L54 6M14 5L30 5',null,'#90a99b',2);c.restore();
      }
      if(!game.picked)this.feather(l.feather.x,l.feather.y,this.collected);
    }
    parcel(x, y, rotation = 0, size = 27) {
      const c=this.ctx; c.save(); c.translate(x,y); c.rotate(rotation); const s=size/2;
      if (parcelSprite.naturalWidth) {
        c.drawImage(parcelSprite, -s, -s*.84, size, size*.84);
        c.restore();
        return;
      }
      this.round(-s,-s,size,size,2,'#d9bd91','#8c795c',1.6);
      this.path([[-s+3,-s+3],[s-2,-s+2],[s-3,s-3]],'#b79a70',.6);
      c.fillStyle='#f3e6c4'; c.fillRect(-3,-s,6,size); this.path([[-3,-s],[-3,s]],'#bbab85',.6);
      this.round(3,-5,8,8,1,'#faf5e8',null); this.path([[5,-2],[9,-2]],'#b1aa94',.7);
      this.path([[-s+1,-s+1],[-5,-5],[-s+3,s-2]],'#836b4f',.7);
      this.path([[-s+3,s-3],[-9,s-3],[-6,s-6]],'#f8e9bf',.9);
      c.restore();
    }
    sling(aim, dragging, phase) {
      const c=this.ctx, o=E.ORIGIN;
      c.save(); c.beginPath(); c.ellipse(o.x,501,47,8,0,0,Math.PI*2); c.fillStyle='#d6dcc6'; c.fill();
      const illustratedSling = slingSprite.naturalWidth > 0;
      if (illustratedSling) c.drawImage(slingSprite, o.x - 51, 376, 102, 123);
      else this.slingOutline(o);
      const rad=aim.angle*Math.PI/180, stretch=dragging?aim.power*.92:0;
      const p={x:o.x-Math.cos(rad)*stretch,y:o.y+Math.sin(rad)*stretch};
      this.path([[o.x-38,397],[p.x,p.y]],'#8d7965',4);
      if(phase==='ready') this.parcel(p.x,p.y,-.12,this.scale<.45?70:58);
      this.path([[p.x+9,p.y+7],[o.x+38,392]],'#a48b70',3);
      this.path([[p.x-11,p.y+10],[p.x,p.y+15],[p.x+10,p.y+10]],'#7f7159',4); c.restore();
    }
    slingOutline(o) {
      this.path([[o.x,495],[o.x+1,430],[o.x-24,394]],'#81775b',15); this.path([[o.x+1,432],[o.x+28,388]],'#81775b',13);
      this.path([[o.x-2,493],[o.x-2,430],[o.x-26,394]],'#b7a37c',10); this.path([[o.x+2,431],[o.x+28,388]],'#c0ab83',8);
      this.path([[o.x-4,482],[o.x-3,439]],'#8f8266',.8); this.path([[o.x+10,419],[o.x+21,401]],'#8f8266',.7);
      for(let i=0;i<4;i++){this.path([[o.x-30,396+i*3],[o.x-19,392+i*3]],'#a09373',1);this.path([[o.x+21,390+i*3],[o.x+32,392+i*3]],'#96876a',1);}
      this.path([[o.x-5,480],[o.x-4,460],[o.x-1,449]],'#e3cda0',1.3);
      this.path([[o.x+1,476],[o.x-3,469],[o.x-4,462],[o.x+1,459],[o.x+3,468]],'#947656',.8);
      this.path([[o.x-11,413],[o.x-18,400],[o.x-23,397]],'#ead5aa',1.2);
    }
    obstacle(r, shutter = false) {
      const c=this.ctx;
      this.round(r.x,r.y,r.w,r.h,3,shutter?'#dca67a':'#d9d4ba',shutter?'#794728':'#6a614e',2.4);
      if(shutter){
        for(let y=r.y+12;y<r.y+r.h;y+=20)this.path([[r.x+4,y],[r.x+r.w-4,y-7]],'#b49278',1.2);
        this.circle(r.x+r.w/2,r.y+r.h/2,4,'#f2e9d4','#a08067',1);
      }else{
        for(let y=r.y+18;y<r.y+r.h;y+=23){this.path([[r.x+2,y],[r.x+r.w-2,y-1]],'#b4b89e',1); const x=r.x+(Math.round(y)%2?r.w*.35:r.w*.65);this.path([[x,y],[x+1,Math.min(y+23,r.y+r.h)]],'#b4b89e',.8);}
        this.path([[r.x-3,r.y+1],[r.x+r.w+3,r.y]],'#8f9b7d',3);
      }
    }
    board(pad) {
      const c=this.ctx; c.save(); c.translate(pad.x1,pad.y1); const angle=Math.atan2(pad.y2-pad.y1,pad.x2-pad.x1),w=Math.hypot(pad.x2-pad.x1,pad.y2-pad.y1); c.rotate(angle);
      for(const x of [23,w-23])this.path([[x,4],[x-9,11],[x+8,17],[x-8,23],[x+7,29],[x,36]],'#9ca58b',1.5);
      this.round(-3,-3,w+6,9,3,'#91a880','#6b825c',1.5); this.path([[3,0],[w-6,-1]],'#c2d2ac',1.2);
      this.path([[w/2-12,-15],[w/2,-25],[w/2+12,-15]],'#94a382',1.6); this.path([[w/2,-25],[w/2,-10]],'#94a382',1.6); c.restore();
    }
    postBox(t, target, eligible) {
      // The mouth follows targetAt on the travelling route, including its inset.
      const c=this.ctx, foot=E.GROUND-t.y, w=t.w/2-5, h=t.h/2-4;
      c.save(); c.translate(t.x,t.y);
      const paint=(d,fill,stroke=ink,width=1.8)=>{
        const path=new Path2D(d);
        if(fill){c.fillStyle=fill;c.fill(path);}
        if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(path);}
      };
      c.beginPath(); c.ellipse(19,foot+3,56,6,-.03,0,Math.PI*2);
      c.fillStyle='#90734432'; c.fill();
      this.path([[4,32],[27,31],[25,foot],[6,foot+1]],ink,2,'#be8854',true);
      this.path([[20,38],[26,36],[25,foot],[19,foot]],null,0,'#936541',true);
      this.path([[9,foot-13],[8,foot*.64],[11,60]],'#f0c389',2);
      this.path([[14,foot-18],[13,foot-39],[16,foot-48]],'#825338',1);
      paint('M-24 42L4 72L5 58L-12 43Z','#ae7249');
      paint('M-38 34L60 32L60 43L-38 45Z','#d7a66b');
      paint('M-32 39L12 38M36 37L54 37',null,'#f8d39c',1.3);
      if(target.dx){
        c.setLineDash([6,7]);
        this.path([[target.x-target.dx-t.x,foot-8],[target.x+target.dx-t.x,foot-8]],'#9a7049',3);
        c.setLineDash([]);
        this.circle(16,foot-6,10,'#e7c084',ink,2);this.circle(16,foot-6,4,ink);
      }
      if(target.amplitude){
        c.setLineDash([4,6]);
        this.path([[78,target.y-target.amplitude-t.y],[78,target.y+target.amplitude-t.y]],'#8b9875',2);
        c.setLineDash([]);
      }
      // Rounded enamel hood, folded lip, and red semaphore on the side.
      paint('M-4 -44L34 -45Q70 -45 70 -8L69 31L32 36Z','#82945c','#596042',2.2);
      paint('M23 -37Q56 -42 62 -20L34 -18Z','#aeb973',null);
      paint('M-43 36L-44 -6C-44 -56 41 -60 43 -8L43 36Z','#a5ae6e','#57613a',2.2);
      paint('M-39 4C-43 -30 -23 -40 -4 -40',null,'#f2e0a5',2.5);
      this.round(-w,-h,w*2,h*2,[21,20,3,3],eligible?'#4d5135':'#7d7c63','#47432e',2);
      paint('M-29 17L-20 10L24 10L32 20L31 25L-31 25Z','#968555',null);
      paint('M-43 30L41 30L36 36L-48 37Z','#e7c084');
      paint('M47 1L53 -63Q54 -68 60 -67L79 -66L78 -47L61 -48L56 3Z','#c95938','#863f2d',2);
      paint('M55 -55L56 -63L74 -62',null,'#ffd1a0',1.8);
      this.circle(52,2,7,'#d68648',ink,1.5);this.circle(52,2,2,'#f9d99c',ink,1);
      for(const x of [-37,37])this.circle(x,20,2,'#f4e0b9',ink,1);
      c.restore();
    }
    mailbox(game) {
      const c=this.ctx,t=E.targetAt(game.level,game.time),l=game.level,eligible=game.eligible();
      this.postBox(t, l.target, eligible);
      if(!eligible){this.circle(t.x,t.y,13,'#d8d9b8','#b7bea1',1); this.path([[t.x-5,t.y-2],[t.x-5,t.y-7],[t.x+5,t.y-7],[t.x+5,t.y-2]],'#858d70',2);this.round(t.x-7,t.y-2,14,10,2,'#9aa384',null);}
      else if(game.state!=='won'){this.path([[t.x-13,t.y+3],[t.x-2,t.y+3],[t.x-2,t.y-7],[t.x+11,t.y],[t.x-2,t.y+8]],'#c4d4b5',2);}
      let ix=t.x-18;
      if(l.bounce && !l.window){this.circle(ix,t.y-61,10,(l.double?game.boards===3:game.bounces)?'#94aa7c':'#f2efdc','#9ba88c',1); this.path([[ix-4,t.y-59],[ix,t.y-64],[ix+4,t.y-59]],game.bounces?'#fffdf0':'#9ba88c',1.5);ix+=26;}
      if(l.switch && !l.window){this.circle(ix,t.y-61,10,game.switched?'#94aa7c':'#f2efdc','#9ba88c',1);this.circle(ix,t.y-61,3,game.switched?'#fffdf0':'#c0a26a',null);}
      if(l.window){
        const p=game.time%l.window/l.window;
        this.dial(t.x-9,t.y-85,p,.52);
        if(!E.openAt(l,game.time)){
          this.round(t.x-35,t.y-25,70,52,7,'#ae5841',ink,2);
          this.path([[t.x-19,t.y],[t.x+19,t.y]],'#fff3c9',7);
        }
      }
      if(game.state==='won')this.parcel(t.x,t.y,.1,48);
    }
    mechanism(game) {
      const c=this.ctx,l=game.level;
      if(l.switch){
        const s=l.switch, x=l.gate.x+11, open=game.gateOpen();
        c.save();c.setLineDash([4,7]);
        this.path([[s.x,s.y],[s.x,494],[x,494],[x,l.gate.y]],open?'#809660':'#bc9977',2);
        if(l.relay)this.path([[l.relay.x,l.relay.y],[l.relay.x,494]],'#bc9977',2);
        c.restore();
        [s,l.relay].forEach((p,i)=>{
          if(!p)return;
          const done=game.active>i;
          this.circle(p.x,p.y,p.r+5,'#f3da9f','#997142',2);
          this.circle(p.x,p.y,p.r,done?'#6e9258':i>game.active?'#b7ad95':'#ce7244',ink,2);
          c.save();c.translate(p.x,p.y);
          this.paint('M-19 -8Q-16 -18 -5 -20',null,'#ffdb94',3);
          if(done)this.path([[-12,0],[-3,10],[14,-10]],'#fffbdb',5);
          else if(l.relay){c.fillStyle='#fffbed';c.font='bold 32px Georgia';c.textAlign='center';c.fillText(i+1,0,10);}
          else this.circle(0,0,9,'#fff0ca',ink,2);
          c.restore();
        });
        if(!open)this.obstacle(l.gate,true);
        else {
          this.round(x-12,l.gate.y-5,25,25,3,'#cbd6b8','#96a584');
          this.path([[x-7,l.gate.y+5],[x-2,l.gate.y+12],[x+7,l.gate.y+2]],'#587641',3);
        }
        if(l.timer)this.dial(x,l.gate.y-28,open?1-(game.until-game.time)/l.timer:game.switched?1:0,1);
      }
      if(l.shutter){
        const r=E.shutterAt(l,game.time),x=r.x+r.w/2,y=l.shutter.y-r.amplitude-15;
        c.save();c.setLineDash([4,7]);this.path([[x,y],[x,502]],'#bd976f',2);c.restore();
        this.obstacle(r,true);this.circle(x,y,8,'#eee8d2','#897852');
        const sign=Math.sign(Math.cos(game.time*Math.PI*2/r.period));
        this.path([[x-7,r.y+38-sign*8],[x,r.y+38],[x+7,r.y+38-sign*8]],ink,3);
      }
    }
    dial(x,y,phase,open) {
      const c=this.ctx;
      this.circle(x,y,22,'#fff7df','#866648',2);
      c.beginPath();c.arc(x,y,16,-Math.PI/2,Math.PI*2*open-Math.PI/2);c.strokeStyle='#699161';c.lineWidth=6;c.stroke();
      c.save();c.translate(x,y);c.rotate(phase*Math.PI*2);this.path([[0,3],[0,-18]],'#a94d32',4);c.restore();
    }
    dotPath(game,aim) {
      const c=this.ctx;
      const cacheKey=[game.index,aim.angle,aim.power,E.cycle(game.level)?game.time:0,game.practice].join(':');
      if(this.previewKey!==cacheKey){
        this.previewKey=cacheKey;
        this.forecast=E.simulate(game.index,{...aim,time:game.time}).last;
      }
      const g=this.forecast, full=game.practice;
      const path=g.trail, count=full?path.length:Math.min(path.length,43);
      c.save();
      for(let i=2;i<count;i+=2){
        const p=path[i];
        c.globalAlpha=1-.45*i/count;
        this.circle(p.x,p.y,Math.max(4.2,Math.min(6,2/this.scale)),i%4?'#754625':'#8d6644','#fff6d9',1.5);
      }
      c.restore();
      const x=Math.min(979,Math.max(21,g.x)), y=Math.max(22,Math.min(g.y,490));
      if(full || (!game.index && count===path.length)){
        if(g.reason==='win'){
          this.circle(x,y,18,'#edf4d8','#557345',3);
          this.path([[x-9,y],[x-2,y+7],[x+10,y-8]],'#557345',4);
        }else this.circle(x,y,12,null,'#ad6138',3);
      }
      if(full)for(const p of g.marks)this.circle(p.x,p.y,8,'#fffae0','#95623c',2.5);
      // The small envelope below the ruler forecasts horizontal reach.
      this.round(x-13,521,26,17,2,'#fff5d7','#965c38',2);
      this.path([[x-12,523],[x,531],[x+12,523]],'#965c38',2);
    }
    trace(g) {
      const c=this.ctx, final=g.state!=='flying', a=g.trail;
      if(a.length<2)return;
      c.save();
      this.path(a.map(p=>[p.x,p.y]),final?'#be825c96':'#947047ad',final?3:4);
      const bend = g.marks?.find(m => m.kind === 'dive');
      if (bend) {
        const {x,y} = bend;
        this.circle(x,y,16,'#fdf0d1','#8d5030',3);
        this.path([[x-8,y-2],[x,y+6],[x+8,y-2]],'#a24625',4);
      }
      if(final && g.last && g.last.reason!=='win'){
        const {x,y,closest}=g.last, X=Math.max(15,Math.min(985,x)),Y=Math.max(18,Math.min(489,y));
        this.circle(X,Y,15,'#fff5e1','#b55736',2);
        this.path([[X-6,Y-6],[X+6,Y+6]],'#ae593a',3);
        this.path([[X+6,Y-6],[X-6,Y+6]],'#ae593a',3);
        if(closest && closest.distance<90000){
          c.setLineDash([6,6]);
          this.path([[closest.x,closest.y],[closest.t.x,closest.t.y]],'#b55736',3);
          this.circle(closest.x,closest.y,8,'#f9e2c8','#b55736',2);
        }
      }
      c.restore();
    }
    burst(x,y,type) {
      const count=this.reduced?5:type==='win'?36:10;
      for(let i=0;i<count;i++){const a=i*2.39996,s=30+(i*37)%120;this.particles.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-65,life:1.2+(i%4)*.1,max:1.6,color:['#9caa80','#d5b97c','#ba927e','#b1beb2'][i%4],spin:i});}
    }
    draw(game, aim, dragging, delta = 0) {
      this.last=[game,aim,dragging];const c=this.ctx;
      c.setTransform(this.canvas.width/E.WIDTH,0,0,this.canvas.height/E.HEIGHT,0,0);c.lineCap='round';c.lineJoin='round';
      this.scenery(game);
      this.trace(game);
      if(!dragging)this.bird(62,501,.86,game,aim,dragging);
      if(this.badge.offsetParent){
        this.ctx=this.badge.getContext('2d');const stamp=this.ctx;
        stamp.setTransform(2,0,0,2,0,0);stamp.lineJoin='round';stamp.lineCap='round';
        stamp.clearRect(0,0,200,110);
        this.circle(95,55,48,'#eed39745','#cdae7a',1.2);
        stamp.setLineDash([2,4]);this.circle(95,55,44,null,'#cdae7a',1.2);stamp.setLineDash([]);
        for(let j=0;j<3;j++)this.path([[127,25+6*j],[137,24+6*j],[146,27+6*j],[158,26+6*j],[172,21+6*j]],'#bc9968',1.25);
        this.bird(94,99,.81,game,aim,dragging); this.parcel(140,84,.09,44);
        this.ctx=c;
      }
      for(const r of game.level.obstacles)this.obstacle(r);
      for(const p of game.level.pads)this.board(p);
      this.mechanism(game);this.mailbox(game);
      if(game.state==='ready' && !game.paused && !this.replaying)this.dotPath(game,aim);
      this.sling(aim,dragging,this.replaying?'flying':game.state);
      if(game.ball && game.state==='flying'){
        const b=game.ball;
        this.parcel(b.x,Math.max(b.y,20),b.rotation,38);
        if(b.y<0)this.path([[b.x-19,29],[b.x,6],[b.x+19,29]],'#aa6741',3);
      }
      for(const p of this.particles){p.life-=delta;p.x+=p.vx*delta;p.y+=p.vy*delta;p.vy+=120*delta;c.save();c.globalAlpha=Math.max(0,p.life/p.max);c.translate(p.x,p.y);c.rotate(p.spin+p.life*2);c.fillStyle=p.color;c.fillRect(-3,-2,6,4);c.restore();}
      this.particles=this.particles.filter(p=>p.life>0);
    }
  }
  window.SlingshotScene=Scene;
})();
