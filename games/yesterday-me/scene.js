(() => {
  'use strict';
  const yesterdayArt = typeof Image === 'function' ? new Image() : null;
  if (yesterdayArt) yesterdayArt.src = './yesterday.webp';
  const { W, H } = YesterdayEngine;
  const C = { ink: '#69745f', soft: '#aab39a', sage: '#d5dfc8', green: '#6c865d', blue: '#7295a3', rose: '#b08c96', paper: '#fffdf4' };
  class Scene {
    constructor(canvas, translate) { this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.t = translate; this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; this.resize(); }
    resize() { const r = this.canvas.getBoundingClientRect(); this.width = r.width; this.height = r.height; const dpr = Math.min(devicePixelRatio || 1, 2); this.canvas.width = Math.round(r.width * dpr); this.canvas.height = Math.round(r.height * dpr); this.dpr = dpr; }
    line(points, color = C.ink, width = 1.3, dash = []) { const c = this.ctx; c.beginPath(); c.strokeStyle = color; c.lineWidth = width; c.setLineDash(dash); points.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.stroke(); c.setLineDash([]); }
    shape(points, fill, stroke = C.ink, width = 1.2) { const c = this.ctx; c.beginPath(); points.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); } }
    ellipse(x, y, rx, ry, fill, stroke) { const c = this.ctx; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.2; c.stroke(); } }
    text(text, x, y, size = 12, color = C.ink, align = 'center') { const c = this.ctx; c.fillStyle = color; c.font = `${size}px "Segoe UI","Microsoft YaHei",sans-serif`; c.textAlign = align; c.fillText(text, x, y); }
    cloud(x, y, scale) { const c = this.ctx; c.save(); c.translate(x, y); c.scale(scale, scale); c.beginPath(); c.moveTo(-52, 13); c.bezierCurveTo(-71, 9, -65, -8, -42, -5); c.bezierCurveTo(-36, -35, 4, -36, 13, -12); c.bezierCurveTo(37, -25, 62, -6, 47, 11); c.bezierCurveTo(14, 19, -23, 13, -52, 13); c.fillStyle = '#fdfbf2'; c.fill(); c.strokeStyle = '#c5ccb5'; c.lineWidth = 1.2; c.stroke(); this.line([[-43,18],[-20,20],[12,19]], '#d9dec9', 1); c.restore(); }
    grass(x, y, size = 1) { this.line([[x-5*size,y],[x-9*size,y-12*size],[x-2*size,y-7*size],[x,y],[x+4*size,y-16*size],[x+5*size,y],[x+11*size,y-9*size]], '#94a17e', 1.1); }
    landscape(game, time) {
      const c = this.ctx;
      const drift = this.reduced ? 0 : Math.sin(time / 11000) * 5;
      // Continue the landscape through the margins without stretching the level.
      const left = -this.side, right = W+this.side;
      const floor = H + this.tail;
      const sky = c.createLinearGradient(0,-this.headroom,0,390);
      sky.addColorStop(0,'#e2ebdf'); sky.addColorStop(.53,'#fff3db'); sky.addColorStop(1,'#fff3db');
      c.fillStyle=sky; c.fillRect(left,-this.headroom,right-left,410+this.headroom);
      const sunY = 157 - this.headroom*.36;
      this.ellipse(584,sunY,43,43,'#f9db9a70');
      this.ellipse(584,sunY,34,33,'#f8c978','#dca562');
      for(let i=0;i<10;i++){
        const a=i*Math.PI/5, dx=Math.cos(a), dy=Math.sin(a);
        this.line([[584+dx*47,sunY+dy*47],[584+dx*54,sunY+dy*54]],'#e3bb75',2);
      }
      this.cloud(232+drift,147-this.headroom*.24,.85);
      this.cloud(428-drift,92-this.headroom*.42,.55);
      this.cloud(867+drift,205-this.headroom*.28,.55);
      for(const [x,y] of [[352,177],[384,160],[410,181]]){
        this.line([[x-11,y-5],[x-3,y-3],[x,y],[x+4,y-4],[x+10,y-6]],'#999779',1.6);
      }
      const ridge=(y,amp,phase,fill,edge)=>{
        const height=x=>y+amp*(Math.cos(x/112+phase)+.42*Math.sin(x/46+phase));
        c.beginPath(); c.moveTo(left,height(left));
        for(let x=left+12;x<right+12;x+=12)c.lineTo(x,height(x));
        c.lineTo(right,floor); c.lineTo(left,floor); c.fillStyle=fill;c.fill();
        c.strokeStyle=edge; c.lineWidth=1.3; c.stroke();
      };
      ridge(394,11,.1,'#d1c780','#a3985e');
      for(let i=0;i<36;i++){
        const x=(i*139)%960, y=407+Math.sin(i*4)*12;
        this.line([[x,y],[x+5,y-1],[x+9,y]],'#e7dfad',1.8);
      }
      // Fade the ends of the landscape into the page beyond the playable bounds.
      if(this.side>0){
        for(const [x,direction] of [[0,-1],[W,1]]){
          const wash=c.createLinearGradient(x,0,x+direction*this.side,0);
          wash.addColorStop(0,'#fff5df00');wash.addColorStop(1,'#fff5dfef');
          c.fillStyle=wash; c.fillRect(x,-this.headroom,direction*this.side,floor+this.headroom);
        }
      }
      const groundWash=c.createLinearGradient(0,430,0,floor);
      groundWash.addColorStop(0,'#f2dfb8');
      groundWash.addColorStop(1,'#fff5df');
      for (const r of game.level.terrain) {
        // Outside the walkable area, let the soil taper back into the paper.
        if(this.side>0 && (r.x===0 || r.x+r.w===W)){
          for(const x of [0,W]){
            if(x!==r.x && x!==r.x+r.w)continue;
            const end=x+(x===0?-1:1)*this.side;
            const fade=c.createLinearGradient(x,0,end,0);
            fade.addColorStop(0,'#f2dfb8');fade.addColorStop(1,'#fff5df');
            c.fillStyle=fade; c.fillRect(x,r.y,end-x,floor-r.y);
            this.line([[x,r.y],[x+(end-x)*.4,r.y+1],[end,r.y-1]],'#87966180',1.6);
          }
        }
        this.shape([[r.x,r.y+2],[r.x+24,r.y],[r.x+r.w*.46,r.y+1],[r.x+r.w,r.y],[r.x+r.w,floor],[r.x,floor]], groundWash, '#bfa374', 1.2);
        this.shape([[r.x,r.y+1],[r.x+r.w,r.y],[r.x+r.w,r.y+12],[r.x+r.w*.63,r.y+15],[r.x+r.w*.22,r.y+12],[r.x,r.y+15]], '#aeb66b', null);
        this.line([[r.x,r.y+1],[r.x+r.w*.37,r.y-1],[r.x+r.w*.71,r.y+1],[r.x+r.w,r.y]], '#677644', 2.7);
        for (let x = r.x + 12; x < r.x + r.w - 6; x += 23) { const yy = r.y + 25 + Math.sin(x * .19) * 5; this.line([[x,yy+6],[x+7,yy]], '#cbc7b14f', 1); }
        this.line([[r.x + 7,r.y + 17],[r.x + r.w * .37,r.y + 19],[r.x + r.w * .65,r.y + 16],[r.x + r.w - 6,r.y + 18]], '#b6a586a0', .88);
        for (let x = r.x + 14; x < r.x+r.w-14; x+=31) {
          const y = r.y+6+Math.sin(x*.15)*3;
          this.line([[x,y],[x+5,y-1],[x+10,y+1]], '#fff2ac', 1.4);
          this.line([[x-4,y+3],[x,y+5]], '#748045', 1);
          this.ellipse(x,r.y+38+12*Math.cos(x),2.8,1.3,'#cfb481');
        }
        for (let x = r.x + 36; x < r.x + r.w - 10; x += 109) this.grass(x, r.y - 1, .65 + (Math.sin(x) + 1) * .17);
      }
      for (const p of game.plates) {
        const gates = game.gates.filter(g => g.requires.includes(p.id));
        for (const g of gates) this.line([[p.x+p.w/2,p.y+20],[p.x+p.w/2,p.y+36],[g.x+g.w/2,p.y+36],[g.x+g.w/2,g.y+g.h]], p.active ? '#478565' : '#879ca0', 2.6, [6,6]);
      }
      // The little departure flag makes every rewind's common origin legible.
      const [sx,sy] = game.level.spawn;
      this.line([[sx-22,sy+41],[sx-22,sy+8]], '#718d42', 1.2);
      this.shape([[sx-22,sy+8],[sx-5,sy+11],[sx-22,sy+20]], '#e4e8d8', '#718d42', 1);
    }
    drawGate(g) {
      const c=this.ctx, x=g.x+g.w/2;
      const rim=g.open?'#4e7851':'#876039';
      if(g.open){
        this.line([[x,g.y+20],[x,g.y+g.h]],'#72937288',2,[5,9]);
      }
      const length=g.open?17:g.h;
      this.shape([[g.x,g.y],[g.x+g.w,g.y],[g.x+g.w,g.y+length],[g.x,g.y+length]],
        g.open?'#bbcd88':'#eabc75',rim,2);
      for(let y=g.y+12;y<g.y+length-2;y+=24){
        this.line([[g.x+2,y+1],[g.x+g.w-2,y-8]],'#a6733f',2);
      }
      this.line([[g.x+4,g.y+2],[g.x+4,g.y+length-3]],'#ffe5a7',2);
      for(const y of [g.y+6,g.y+length-6]) {
        this.ellipse(x,y,2.6,2.6,'#fff0b9',rim);
      }
      const label=g.requires.join('·'), width=g.open?42:Math.max(42,label.length*14+12);
      c.beginPath();c.roundRect(x-width/2,g.y-36,width,39,14);
      c.fillStyle=g.open?'#619066':'#fffae5';c.fill();c.strokeStyle=rim;c.lineWidth=2.3;c.stroke();
      if(g.open)this.line([[x-10,g.y-16],[x-3,g.y-8],[x+10,g.y-25]],'#fff9df',4);
      else this.text(label,x,g.y-8,23,'#754c28');
    }
    drawBridge(b, game) {
      this.line([[b.x+15, b.top-58],[b.x+15,b.y]], '#bbc4af', 1.5, [4,3]);
      this.line([[b.x+b.w-15,b.top-58],[b.x+b.w-15,b.y]], '#bbc4af', 1.5, [4,3]);
      this.line([[b.x+2,b.top-58],[b.x+b.w-2,b.top-58]], '#788f52', 1.5);
      this.ellipse(b.x+15,b.top-58,5,5,'#f1efdf','#788f52'); this.ellipse(b.x+b.w-15,b.top-58,5,5,'#f1efdf','#788f52');
      if (b.y < b.catchY-5) this.line([[b.x+b.w/2,b.y+34],[b.x+b.w/2,b.y+57],[b.x+b.w/2-6,b.y+51],[b.x+b.w/2,b.y+57],[b.x+b.w/2+6,b.y+51]], '#afbaa0', 1.3);
      this.shape([[b.x,b.y+2],[b.x+b.w,b.y],[b.x+b.w-2,b.y+b.h],[b.x+1,b.y+b.h+1]], '#e0cfaa', '#8f9578', 1.6);
      for (let x = b.x+26; x < b.x+b.w; x += 27) this.line([[x,b.y+3],[x-1,b.y+b.h-2]], '#b2a789', 1);
      this.line([[b.x+5,b.y+5],[b.x+b.w-4,b.y+4]], '#f7edcf', 1.5);
      for (const id of b.requires) { const p = game.plates.find(p => p.id === id); if (p.active) this.line([[p.x+32,p.y-49],[p.x+32,b.y+b.h]], '#99a783', 2); }
    }
    drawPlate(p, game) {
      const support = game.bridges.some(b => b.requires.includes(p.id));
      const color = p.active ? '#417351' : '#3e687d';
      this.ellipse(p.x+p.w/2,p.y+6,p.w*.65,5,'#b8c5a023');
      this.shape([[p.x,p.y-3],[p.x+7,p.y-(p.active?5:10)],[p.x+p.w-6,p.y-(p.active?5:10)],[p.x+p.w,p.y-3],[p.x+p.w,p.y+2],[p.x,p.y+2]], p.active?'#87b771':'#97c9da',color,2.5);
      this.line([[p.x+8,p.y-2],[p.x+p.w-8,p.y-2]],p.active?'#edf3df':'#dcf3ef',2);
      this.text(p.id+(p.boxOnly?' ◇':''),p.x+p.w/2,p.y+27,24,p.active?'#315c33':'#284f67');
      if (support) {
        this.line([[p.x+19,p.y-55],[p.x+19,p.y-64],[p.x+45,p.y-64],[p.x+45,p.y-55]], '#a6b597',1.4,[3,3]);
        this.text(this.t('bridge'), p.x+p.w/2,p.y+55,17,'#645735');
      }
    }
    drawBox(b) {
      if (b.y > H+30) return;
      const {x,y,w,h} = b;
      this.shape([[x+1,y+1],[x+w-1,y],[x+w,y+h-1],[x,y+h]], '#e2cfaa', '#9b8c6a', 1.5);
      this.shape([[x+5,y+5],[x+w-5,y+5],[x+w-5,y+h-5],[x+5,y+h-5]], '#e9dabb', '#b4a381', .9);
      this.line([[x+6,y+6],[x+w-6,y+h-6]], '#905734', 1.2); this.line([[x+w-6,y+6],[x+6,y+h-6]], '#905734', 1.2);
      this.line([[x+3,y+2],[x+w-3,y+2]], '#f5e9ca', 1.2);
    }
    actorLabel(label, x, y, color, isPlayer) {
      const c=this.ctx, size=Math.max(14,Math.min(24,10/this.scale));
      c.font='600 '+size+'px "Segoe UI","Microsoft YaHei",sans-serif';
      const w=Math.min(c.measureText(label).width+18,174);
      x=Math.max(w/2+3,Math.min(W-w/2-3,x));
      const top=y-size-6;
      if(!isPlayer && this.labels.some(r=>Math.abs(r.x-x)<(r.w+w)/2 && Math.abs(r.y-y)<size+10))return;
      this.labels.push({x,y,w});
      c.beginPath();c.roundRect(x-w/2,top,w,size+9,7);
      c.fillStyle=isPlayer?'#fffbeb':color;c.fill();
      c.strokeStyle=isPlayer?'#926335':color;c.lineWidth=1.5;c.stroke();
      c.fillStyle=isPlayer?'#684326':'#fffefa';c.textAlign='center';
      c.fillText(label,x,y-2,w-12);
    }
    drawActor(a, isPlayer, frame, color, label) {
      if (!a.alive) return;
      const c = this.ctx, x = a.x + a.w/2, y = a.y;
      const walk = a.grounded && a.vx ? Math.sin(frame*.4)*4 : 0;
      this.ellipse(x,y+a.h+2,17,3,isPlayer?'#8e9a7c26':'#8e9a7c16');
      c.save(); c.globalAlpha = isPlayer ? 1 : .78;
      if (yesterdayArt?.naturalWidth) {
        c.save();
        c.translate(x, y + 41 - Math.abs(walk) * .45);
        c.scale(a.face < 0 ? -1 : 1, 1);
        if (!isPlayer) {
          c.globalAlpha = .68;
          c.shadowColor = '#fff9ed';
          c.shadowBlur = 4;
        }
        const height=a.carrying!==null || a.holding ? 46 : Math.min(64,Math.max(53,26/this.scale));
        c.drawImage(yesterdayArt,-height*.51,-height,height*.8,height);
        if (a.carrying !== null || a.holding) {
          for (const hand of [-1, 1]) {
            const arm = [[hand*8,-22], [hand*16,-28], [hand*14,-43]];
            this.line(arm, '#735335', 5);
            this.line(arm, '#b6bc78', 3.2);
            this.ellipse(hand*14,-44,2,2,'#f3d3a5','#735335');
          }
        }
        c.restore();
        c.restore();
        if(label)this.actorLabel(label,x,y-(a.carrying!==null?46:height-31),color,isPlayer);

        return;
      }
      if (!isPlayer) c.setLineDash([3,2]);
      this.shape([[x-10,y+21],[x+10,y+21],[x+13,y+35],[x-12,y+35]], isPlayer?'#a9bd90':color+'42', color,1.6);
      c.setLineDash([]);
      this.ellipse(x,y+11,11.5,12,isPlayer?'#fff9e7':'#faf9ed',color);
      this.line([[x-8,y+2],[x-3,y-1],[x+5,y+1]],color,1.2);
      this.ellipse(x+a.face*4,y+11,1.25,1.6,'#627054');
      this.line([[x-5,y+35],[x-6+walk,y+41],[x-9+walk,y+41]],color,1.7);
      this.line([[x+5,y+35],[x+6-walk,y+41],[x+9-walk,y+41]],color,1.7);
      if (a.carrying !== null || a.holding) {
        this.line([[x-10,y+25],[x-16,y+15],[x-14,y-4]],color,1.7); this.line([[x+10,y+25],[x+16,y+15],[x+14,y-4]],color,1.7);
      } else {
        this.line([[x-10,y+25],[x-14-walk*.3,y+31]],color,1.7); this.line([[x+10,y+25],[x+14+walk*.3,y+30]],color,1.7);
      }
      this.shape([[x-10,y+21],[x+9,y+20],[x+8,y+24],[x-9,y+25]],isPlayer?'#b59d78':color,null);
      this.shape([[x-7,y+23],[x-18,y+24+walk*.2],[x-14,y+29],[x-5,y+25]],isPlayer?'#c8b18b':color+'99',null);
      c.restore();
      this.text(label,x,y-(a.carrying!==null?44:14),11,color);
      if (isPlayer) this.line([[x-3,y-8],[x,y-5],[x+3,y-8]],'#71845e',1.3);
    }
    goal(g, won) {
      const c = this.ctx;
      this.ellipse(g.x+g.w/2,g.y+g.h+2,37,5,'#bbc9a82b');
      c.beginPath(); c.moveTo(g.x,g.y+g.h); c.lineTo(g.x,g.y+22); c.bezierCurveTo(g.x,g.y-9,g.x+g.w,g.y-9,g.x+g.w,g.y+22); c.lineTo(g.x+g.w,g.y+g.h); c.closePath(); c.fillStyle = won?'#b8d475':'#eff4c2'; c.fill(); c.strokeStyle = '#536d3a'; c.lineWidth = 2.6; c.stroke();
      c.beginPath(); c.moveTo(g.x+7,g.y+g.h-1); c.lineTo(g.x+7,g.y+23); c.bezierCurveTo(g.x+7,g.y+3,g.x+g.w-7,g.y+3,g.x+g.w-7,g.y+23); c.strokeStyle = '#b5c4a2'; c.lineWidth = 1; c.stroke();
      this.ellipse(g.x+g.w-6,g.y+46,2.6,2.6,'#d39e4c','#755a35');
      this.line([[g.x+12,g.y+38],[g.x+30,g.y+38],[g.x+24,g.y+32],[g.x+30,g.y+38],[g.x+24,g.y+44]],'#50692d',3.6);
      const x=g.x+g.w/2;
      c.font='600 20px "Segoe UI","Microsoft YaHei",sans-serif';
      c.textAlign='center'; c.strokeStyle='#fff6df'; c.lineWidth=5;
      c.strokeText(this.t('exit'),x,g.y-12,94);
      c.fillStyle='#475a31'; c.fillText(this.t('exit'),x,g.y-12,94);
      this.grass(g.x-12,g.y+g.h,.8); this.grass(g.x+g.w+15,g.y+g.h,.65);
    }
    draw(game, time = 0) {
      const c = this.ctx; if (!this.width || !this.height) return;
      c.setTransform(this.dpr,0,0,this.dpr,0,0); c.clearRect(0,0,this.width,this.height);
      const scale = Math.min(this.width / W, this.height / H);
      this.scale=scale;this.side=Math.max(0,(this.width/scale-W)/2);
      this.headroom=Math.max(0,(this.height/scale-H)*.72);
      this.tail=Math.max(0,this.height/scale-H-this.headroom);
      this.labels=[];
      c.translate(this.side*scale,this.headroom*scale); c.scale(scale,scale); c.lineCap='round'; c.lineJoin='round';
      this.landscape(game,time); this.goal(game.level.goal,game.phase==='won');
      game.gates.forEach(g=>this.drawGate(g)); game.bridges.forEach(b=>this.drawBridge(b,game)); game.plates.forEach(p=>this.drawPlate(p,game));
      // Paint the present last. Keep both silhouettes even when paths coincide.
      game.actors.forEach((a,i)=>{
        const player=a===game.player;
        const nearPlayer=!player && Math.abs(a.x-game.player.x)*scale<48 && Math.abs(a.y-game.player.y)*scale<36;
        const label=player?this.t('now'):nearPlayer?'':this.t('ghost',{n:i+1});
        this.drawActor(a,player,game.frame,player?C.green:i===0?'#476d88':'#935f72',label);
      });
      game.boxes.forEach(b=>this.drawBox(b));
      if (game.phase==='won') { for(let i=0;i<16;i++){const x=game.player.x+Math.cos(i*2.4)* (28+i*3);const y=game.player.y-20-Math.sin(i*1.7)*30;this.shape([[x,y-3],[x+2,y],[x,y+3],[x-2,y]],['#c1cda8','#e0cd9a','#b5c9c9'][i%3],null);} }
    }
  }
  window.YesterdayScene = Scene;
})();
