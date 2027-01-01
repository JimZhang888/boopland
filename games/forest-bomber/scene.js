(function () {
  'use strict';
  const woods = Object.create(null);
  if (typeof Image === 'function') {
    for (const key of ['basalt','raccoon','rabbit','bear']) {
      const image = new Image();
      image.src = './' + key + '.webp';
      woods[key] = image;
    }
  }
  const foxArt = typeof Image === 'function' ? new Image() : null;
  if (foxArt) foxArt.src = './fox.webp';
  const woodArt = typeof Image === 'function' ? new Image() : null;
  if (woodArt) woodArt.src = './wood.webp';
  const pineArt = typeof Image === 'function' ? new Image() : null;
  if (pineArt) pineArt.src = './pine.webp';
  for (const image of [...Object.values(woods),foxArt,woodArt,pineArt]) {
    if (image) window.BooplandLoader?.waitFor(image.decode());
  }
  const E = window.ForestBomber, CELL = 56, W = E.WIDTH * CELL, H = E.HEIGHT * CELL;
  const ink = '#66735b';
  function path(c, points, fill, stroke = ink, width = 1.3) {
    c.beginPath(); points.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    if (fill) { c.closePath(); c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
  }
  function ellipse(c, x, y, rx, ry, fill, stroke) {
    c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.2; c.stroke(); }
  }
  function tree(c, x, y, scale, variant) {
    if (pineArt?.naturalWidth) {
      c.drawImage(pineArt, x - scale * 22, y - scale * 28, scale * 44, scale * 54);
      return;
    }
    c.save(); c.translate(x, y); c.scale(scale, scale);
    path(c, [[-3, 5], [-3, 22], [3, 22], [3, 5]], '#ada181', '#829170', 1);
    const color = variant ? '#b7c6a1' : '#c3d0af';
    path(c, [[0, -24], [-13, -5], [-7, -6], [-20, 13], [-7, 11], [0, 15], [20, 12], [8, -6], [14, -5]], color, '#869876');
    path(c, [[-1,-15],[0,8]], null, '#91a17e', .8);
    path(c, [[-9,-7],[-1,-1],[7,-8]], null, '#91a17e', .7);
    path(c, [[-11,3],[-2,8],[11,3]], null, '#a5b293', .8);
    path(c, [[-9,3],[-5,0],[-6,6]], null, '#9cac8b', .7);
    path(c, [[-13,15],[10,17]], null, '#dce5ca', .9); c.restore();
  }
  function rock(c, x, y, n) {
    if (woods.basalt?.naturalWidth) {
      c.drawImage(woods.basalt,x-20,y-19,40,37);
      return;
    }
    c.save(); c.translate(x, y);
    ellipse(c, 1, 17, 22, 7, '#889b7124');
    path(c, [[-22,7],[-17,-14],[-4,-21],[15,-17],[23,-3],[20,16],[5,21],[-17,18]], n > .5 ? '#bdc7b0' : '#c7cebb', '#8d9b7d');
    path(c, [[-17,-11],[-3,-17],[13,-14]], null, '#e7ebdd', 1.5);
    path(c, [[13,-13],[10,-6],[17,2]], null, '#a3af95', .8);
    path(c, [[-16,13],[-6,16],[0,12],[10,16]], null, '#91a67e', 2.6);
    path(c, [[-10,10],[-7,5],[-4,10],[1,7]], null, '#a6b794', 1);
    c.restore();
  }
  function crate(c, x, y, n) {
    if (woodArt?.naturalWidth) {
      c.drawImage(woodArt, x - 24, y - 24, 48, 48);
      return;
    }
    c.save(); c.translate(x, y); c.rotate((n-.5)*.025);
    ellipse(c, 1, 21, 23, 5, '#6e69451a');
    path(c, [[-23,-20],[20,-22],[23,21],[-22,22]], '#d9bf8d', '#9b8863');
    path(c, [[-18,-16],[16,-17],[18,16],[-17,17]], '#e3cda2', '#baa276', 1);
    path(c, [[-7,-17],[-6,16],[4,16],[3,-17]], null, '#c5ac7d', 1);
    path(c, [[-21,-17],[-17,-21],[21,17],[17,21]], '#d4b681', '#ab9369', 1);
    path(c, [[16,-21],[21,-16],[-16,22],[-21,17]], '#d9bd89', '#ab9369', 1);
    for(const [dx,dy] of [[-17,-16],[16,-16],[-16,17],[17,17]]) ellipse(c,dx,dy,1.2,1.2,'#927d58');
    path(c, [[-15,-10],[-14,-5]], null, '#f5e5c4', 1.4); c.restore();
  }
  function item(c, type, x, y, t) {
    c.save(); c.translate(x, y + Math.sin(t*2.5)*1.2);
    const colors = { capacity: ['#e4ebd5','#748467'], range: ['#f1e4b7','#aa8c45'], speed: ['#deebe7','#759493'], shield: ['#e9e1ec','#9c86a7'] };
    const [fill,line] = colors[type];
    ellipse(c,0,17,15,4,'#63725517');
    path(c,[[-17,-14],[14,-17],[18,15],[-14,18]],fill,line,1.4);
    if(type==='capacity') { ellipse(c,-2,2,8,9,'#74826a'); path(c,[[0,-7],[2,-11],[5,-12]],null,line,1.6); path(c,[[7,-3],[14,-3],[10.5,-7],[10.5,1]],null,line,1.5); }
    if(type==='range') path(c,[[0,-12],[3,-3],[12,0],[4,4],[0,13],[-4,4],[-12,0],[-3,-3]],'#d3b264',line);
    if(type==='speed') { path(c,[[-8,-9],[0,-9],[0,3],[8,6],[7,12],[-8,12]],'#9eb9b4',line); path(c,[[-13,-1],[-10,-1],[-13,4],[-11,4]],null,line,1.5); }
    if(type==='shield') { path(c,[[0,-12],[10,-8],[9,4],[0,13],[-9,4],[-10,-8]],'#c7b7d0',line); path(c,[[0,-7],[0,7],[-4,1],[0,4],[5,-2]],null,'#f9f4fa',1.4); }
    c.restore();
  }
  const rivals = [null, woods.raccoon, woods.rabbit, woods.bear];
  function animal(c, a, t, reduced) {
    const p=E.position(a), x=(p.x+.5)*CELL, y=(p.y+.5)*CELL;
    const bounce = !reduced && a.moveLeft > 0 ? Math.sin((1-a.moveLeft/a.moveDuration)*Math.PI)*3 : 0;
    c.save(); c.translate(x,y);
    ellipse(c,0,19,17,5,'#5b6d4930');
    if(!a.id){ellipse(c,0,18,20,5,'#97b15648','#738d50');}
    c.translate(0,-bounce);
    if(!reduced&&a.moveLeft>0)c.rotate((a.steps%2?1:-1)*bounce*.032);
    if(!reduced&&a.moveLeft===0)c.scale(1,1+Math.sin(t*4+a.id)*.024);
    if(a.invincibleUntil>t && (reduced||Math.floor(t*8)%2)) c.globalAlpha=.48;
    const rival = rivals[a.id];
    if (rival?.naturalWidth) {
      const w = 51 * rival.naturalWidth / rival.naturalHeight;
      c.save();
      if (a.facing === 3) c.scale(-1,1);
      c.drawImage(rival, -w/2, -29, w, 51);
      c.restore();
    } else if (a.id === 0 && foxArt?.naturalWidth) {
      c.save();
      if (a.facing === 3) c.scale(-1, 1);
      c.drawImage(foxArt, -26, -21, 52, 42);
      c.restore();
    } else {
      const fill=['#d7a678','#9fb9bb','#d9b4a7','#b8c59b'][a.id], line=['#927752','#6e898d','#a4897c','#7c906d'][a.id];
      // A soft paper body, tiny feet and a scarf keep every rival distinct.
      ellipse(c,-6,17,5,3,line); ellipse(c,7,17,5,3,line);
      path(c,[[-12,2],[-14,14],[-3,19],[12,14],[11,1]],fill,line,1.2);
      if(a.id===0) {
        path(c,[[9,7],[21,-1],[24,11],[16,17],[8,13]],fill,line);
        path(c,[[21,-1],[24,11],[19,8]],'#fff4db',null);
        path(c,[[-19,-9],[-21,-28],[-5,-18],[6,-18],[21,-28],[18,-8],[13,5],[0,12],[-13,5]],fill,line,1.3);
        path(c,[[-17,-12],[-18,-22],[-10,-17]],'#b88867',null);
        path(c,[[10,-17],[18,-22],[17,-12]],'#b88867',null);
        path(c,[[-18,-7],[-3,-2],[0,3],[4,-2],[18,-8],[12,5],[0,11],[-12,5]],'#fff2d6',null);
        path(c,[[-13,-14],[-5,-16],[1,-15],[8,-17]],null,'#ae8764',.75);
        path(c,[[11,1],[6,5],[1,6]],null,'#ddbb94',.75);
        path(c,[[17,8],[19,11]],null,'#a67b58',.85);
      } else {
        if(a.id===2) { ellipse(c,-9,-24,6,15,fill,line); ellipse(c,9,-24,6,15,fill,line); path(c,[[-9,-33],[-9,-18]],null,'#b99591',2); path(c,[[9,-33],[9,-18]],null,'#b99591',2); }
        else { ellipse(c,-14,-20,7,7,fill,line); ellipse(c,14,-20,7,7,fill,line); ellipse(c,-14,-20,3,3,'#f0efda'); ellipse(c,14,-20,3,3,'#f0efda'); }
        ellipse(c,0,-6,20,18,fill,line);
        if(a.id===1) { ellipse(c,-9,-7,8,5,'#728e91'); ellipse(c,9,-7,8,5,'#728e91'); }
        ellipse(c,0,2,11,8,'#f3efd9');
      }
      let dx= a.facing===1?1.6:a.facing===3?-1.6:0, dy=a.facing===0?-1.5:0;
      ellipse(c,-8+dx,-8+dy,1.8,2.1,'#3f4d41'); ellipse(c,8+dx,-8+dy,1.8,2.1,'#3f4d41');
      path(c,[[-2,0],[2,0],[0,3]],'#535c49',null);
      path(c,[[-4,4],[-1,5],[0,4],[2,5],[5,4]],null,'#6c6251',.7);
      path(c,[[-11,10],[0,14],[12,9],[11,16],[1,20],[-12,15]],a.id===0?'#7f9c72':'#f3ecd4',line,1);
      path(c,[[-8,13],[-1,16],[5,14]],null,a.id===0?'#c9d5b1':'#b1a487',.7);
      path(c,[[7,16],[13,17],[10,25],[5,20]],a.id===0?'#7f9c72':'#e4dabb',line,1);
    }
    if(a.shield){c.globalAlpha=.7;c.strokeStyle='#9a82b0';c.lineWidth=2;c.setLineDash([3,4]);c.beginPath();c.ellipse(0,-3,27,33,0,0,Math.PI*2);c.stroke();c.setLineDash([]);}
    if(a.id===0){path(c,[[-7,-31],[0,-24],[7,-31]],'#526f44','#fff8cb',1.3);}
    c.restore();
  }
  const T=window.FlowerTrail;
  function pen(c,d,fill,line='#806046',width=1.25){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p);}
  }
  function berry(c,x,y,label,blue=false){
    c.save();c.translate(x,y);
    ellipse(c,1,18,18,4,'#6a481829');
    const tone=blue?'#475f7f':'#954533';
    const wash=c.createRadialGradient(-6,-7,2,0,2,22);
    wash.addColorStop(0,blue?'#afcad5':'#ffca6b');
    wash.addColorStop(.65,blue?'#7093b1':'#e97648');
    wash.addColorStop(1,blue?'#456385':'#aa4935');
    pen(c,'M0 -12 C-24 -19 -23 16 -5 19 Q0 21 7 18 C25 13 22 -18 0 -12Z',wash,tone,1.7);
    pen(c,'M-2 -9 Q1 -18 6 -22',null,'#785632',2.8);
    pen(c,'M1 -14Q-2 -27 -17 -22Q-12 -10 1 -14 M4 -16 Q12 -25 19 -19 Q12 -10 4 -16','#90a55c','#566735');
    pen(c,'M-11 -20 L-1 -14 M7 -16 L14 -18',null,'#dad393',1);
    pen(c,'M-14 0 Q-14 -5 -9 -6',null,'#fff6bf',2.7);
    for(let i=0;i<5;i++)path(c,[[10+i,12-i*2],[12+i,9-i*2]],null,tone+'8c',.85);
    if(label){
      c.font='bold 21px Georgia';c.textAlign='center';c.lineWidth=3;
      c.strokeStyle=tone;c.strokeText(label,0,11);c.fillStyle='#fffdeb';c.fillText(label,0,11);
    }
    c.restore();
  }
  function flower(c,violet,open){
    const line=violet?'#734874':'#9f4e41',fill=violet?'#c095c8':'#f69679';
    ellipse(c,0,19,17,4,'#5f613526');
    pen(c,'M0 17 Q-10 21 -20 7 Q-4 5 0 17 Q7 3 21 5 Q15 19 0 18 M0 16 L1 -6','#9dad62','#607a43',1.4);
    pen(c,'M-15 10L-4 15 M5 14L14 9',null,'#e3e3a8');
    if(open){
      c.save();c.translate(0,-5);
      for(let i=0;i<6;i++){
        c.rotate(Math.PI/3);
        pen(c,'M0 2 Q-16 -12 -6 -19 Q-3 -21 1 -18 Q13 -21 8 -8 Q6 -2 0 2',i%2?'#fff5cf':'#ffebcc',line,1.2);
        pen(c,'M-4 -12 L0 -4 L3 -13',null,fill,2.4);
      }
      ellipse(c,0,0,8,8,fill,line);
      pen(c,'M-4 0 L-1 4 L5 -4',null,'#fffbe6',2.5);c.restore();
    }else{
      pen(c,'M0 9 C-17 6 -15 -11 -1 -21 C11 -11 19 3 0 9Z',fill,line,1.7);
      pen(c,'M-10 -9 Q3 -4 2 7 Q3 -6 10 -11 M-5 -12 L-2 -16',null,'#fff3d3',2);
      pen(c,'M-8 -5 Q-2 -5 0 6 M-9 0L-6 3 M6 -5L8 -8 M6 2L10 -3',null,line+'85',.75);
      pen(c,'M-11 4 Q0 12 11 4 L0 12Z','#819456','#5a7247');
    }
  }
  function cabin(c,open){
    ellipse(c,1,19,24,5,'#6a4d2930');
    pen(c,'M-18 -5 L-18 17L17 18 L18 -6 L1 -21Z',open?'#ffdfa2':'#e9cd9f');
    pen(c,'M-23 -3 L-1 -24 L24 -3 L19 1 L0 -15 L-19 2 Z',open?'#b7673d':'#8d9270','#715337',1.7);
    pen(c,'M-15 -6 L0 -20 L15 -7',null,'#f8d8a0');
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      pen(c,'M10 3L16 3 M11 9L16 9 M11 14L15 14 M5 -15L3 -12 M12 -10L10 -6 M19 -4L16 0',null,'#73543395',.82);
      c.restore();
    }
    ellipse(c,0,-7,3.8,3.7,open?'#fff5a4':'#6d563f','#8a663d');
    pen(c,'M-3 -7H3 M0 -10V-4',null,'#dfbd89',.9);
    pen(c,'M-8 17 V6 C-8 -4 8 -5 8 6 V17Z',open?'#735038':'#c0966d');
    if(open)pen(c,'M-6 13L0 7 L6 13 M0 8 V22',null,'#fff4bc',2.7);
    else pen(c,'M-9 4L9 15 M8 4 L-9 15',null,'#f3dbab',2);
  }
  function tile(c,x,y,k){
    c.save();c.translate(x,y);const n=Math.sin(k*26.2);
    const surface='M-25 -27 Q0 '+(-28+n)+' 25 -27 Q28 -26 27 23 Q28 27 23 27 L-24 27 Q-29 26 -27 -23 Z';
    c.save();c.translate(0,3);pen(c,surface,'#c9ac7d','#b6956c',1);c.restore();
    pen(c,surface,['#eee5bc','#f5e8c8','#f6edce','#efe4ba'][k%4],'#c6ad82',1);
    pen(c,'M-23 13 L-19 18 L-18 10 M16 -18 L20 -19',null,'#a4ad757a',1.2);
    pen(c,'M-24 -23 Q-7 -25 22 -23',null,'#fff9dd9e');
    pen(c,'M12 26L15 23 M17 26L20 23 M22 26L25 23',null,'#9e82444a',.85);
    c.restore();
  }
  function cross(c,x,y,urgent){
    c.save();c.translate(x,y);
    c.fillStyle=urgent?'#ec864b61':'#f1ae5936';c.fillRect(-25,-25,50,50);
    c.setLineDash(urgent?[7,3]:[3,4]);c.lineWidth=urgent?2.7:1.65;
    c.strokeStyle=urgent?'#ae4227':'#b57d37';c.strokeRect(-24,-24,48,48);
    c.restore();
  }
  function ripple(c,x,y,age){
    c.save();c.translate(x,y);c.globalAlpha=Math.min(1,2*(1-age));
    ellipse(c,0,0,25,25,'#fca65499','#bf673d');
    for(let i=0;i<2;i++){
      c.beginPath();c.arc(0,0,5+20*((age+i*.5)%1),0,Math.PI*2);
      c.strokeStyle='#fff9c5';c.lineWidth=3;c.stroke();
    }
    c.restore();
  }
  function layout(s){
    const size=CELL;
    return {size,x:-size*.58,y:-size*.58,w:(s.width-1.16)*size,h:(s.height-1.16)*size};
  }

  function drawWalk(c,width,start,walk){
    if(!walk.length)return;
    const center=k=>[(k%width+.5)*CELL,(Math.floor(k/width)+.5)*CELL];
    c.save();c.lineWidth=3.6;c.strokeStyle='#235d54';
    c.beginPath();c.moveTo(...center(start));
    for(const p of walk)c.lineTo(...center(p.cell));
    c.setLineDash([6,8]);c.stroke();c.setLineDash([]);
    c.beginPath();c.arc(...center(walk.at(-1).cell),CELL*.42,0,2*Math.PI);c.stroke();
    c.restore();
  }
  class Scene {
    jump(from,to){
      this.previous=from;if(!from)this.face=1;
      this.age=from&&to&&!this.reduced?0:1;
      this.moving=this.age<1;
    }
    cellAt(s,u,v){
      const {size,x,y}=layout(s);
      const col=Math.floor((u*layout(s).w-x)/size),row=Math.floor((v*layout(s).h-y)/size);
      if(col<0||col>=s.width||row<0||row>=s.height)return -1;
      return row*s.width+col;
    }
    drawTrail(s,dt,film,walk=[]){
      const c=this.ctx,l=layout(s);
      this.age=Math.min(1,(this.age??1)+dt*2);
      this.tick=(this.tick||0)+(this.reduced?0:dt);
      this.moving=this.age<1&&dt>0;
      c.setTransform(this.canvas.width/l.w,0,0,this.canvas.height/l.h,0,0);
      c.clearRect(0,0,l.w,l.h);c.lineJoin='round';c.lineCap='round';
      c.save();c.translate(l.x,l.y);c.scale(l.size/CELL,l.size/CELL);
      const x=k=>(k%s.width+.5)*CELL,y=k=>(Math.floor(k/s.width)+.5)*CELL;
      const ready=T.opened(s);
      const preview=s.mode==='running'&&(!ready||s.left)?T.forecast(s):null;
      s.grid.forEach((v,k)=>{if(v!==' ')tile(c,x(k),y(k),k);});
      if(preview){
        for(const k of preview.hits)cross(c,x(k),y(k),s.left>0);
        for(const [a,b,tier] of preview.segments){
          c.save();c.setLineDash([6,5]);
          c.lineDashOffset=-this.tick*10;
          path(c,[[x(a),y(a)],[x(b),y(b)]],null,tier?'#386882':'#b66137',2.6);
          c.restore();
        }
      }
      s.grid.forEach((v,k)=>{
        if(v===' '||v==='.')return;
        c.save();c.translate(x(k),y(k));
        if(v==='#')rock(c,0,0,k%2);
        if(v==='+')crate(c,0,0,.25);
        if(v==='o')berry(c,0,Math.sin(this.tick*3)*1.4,'',true);
        if(v==='E')cabin(c,ready);
        if('vV*B'.includes(v)){
          c.rotate(Math.sin(this.tick*2+k)*.045);
          if(s.wave?.hits.has(k))c.scale(1+Math.sin(this.age*Math.PI)*.13,1+Math.sin(this.age*Math.PI)*.13);
          flower(c,'vV'.includes(v),'VB'.includes(v));
        }
        if('~='.includes(v)){
          pen(c,'M-26 -24 Q0 -27 25 -25 L25 24 L-25 25Z','#a2c8c5','#759c95');
          for(let i=-15;i<20;i+=10)pen(c,'M-20 '+i+'q5 -4 10 0 t10 0 t10 0 t10 0',null,'#f2f1cd',1.5);
          if(v==='='){pen(c,'M1 1L18 -8 C4 -30 -25 -16 -18 5 S11 23 20 4 Z','#a8bf6d','#607746');pen(c,'M-14 -6L0 1L7 13 M0 1L-9 10 M0 1L-1 -12',null,'#718949');}
        }
        if(preview?.hits.has(k)&&'v*oV~+'.includes(v)){
          ellipse(c,18,-17,9,9,'#fff8db','#94522d');
          pen(c,v==='V'?'M14 -17H22':'M14 -17H22M18 -21V-13',null,'#94522d',2.2);
        }
        c.restore();
      });
      if(s.wave&&(this.age<1||film)){
        for(const k of s.wave.hits)ripple(c,x(k),y(k),Math.min(.8,this.age));
      }
      drawWalk(c,s.width,s.fox,walk);
      const f=s.fox,prev=this.age<1&&this.previous?this.previous.fox:f;
      const u=1-Math.pow(1-Math.min(1,this.age*3),2);
      const px=x(prev)+(x(f)-x(prev))*u,py=y(prev)+(y(f)-y(prev))*u;
      if(f!==prev)this.face=x(f)>x(prev)?1:x(f)<x(prev)?3:this.face;
      c.save();c.translate(px,py-Math.sin(u*Math.PI)*7-Math.sin(this.tick*2.8));
      if(s.grid[f]!=='.'){c.translate(-7,4);c.scale(.8,.8);}
      animal(c,{id:0,x:-.5,y:-.5,fromX:-.5,fromY:-.5,facing:this.face||1,moveLeft:0},0,true);
      c.restore();
      if(s.left){
        c.save();c.translate(x(s.fruit),y(s.fruit));
        if(f===s.fruit){c.translate(16,13);c.scale(.74,.74);}
        berry(c,0,0,s.left);c.restore();
      }
      c.restore();
    }

    constructor(canvas,onReady){
      if(onReady)for(const image of [...Object.values(woods),foxArt,woodArt,pineArt]){
        if(image&&!image.complete)image.addEventListener('load',onReady,{once:true});
      }
      this.canvas=canvas;this.ctx=canvas.getContext('2d');this.base=document.createElement('canvas');this.base.width=W;this.base.height=H;this.cached='';this.particles=[];this.reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
    resize(w,h){const ratio=Math.min(window.devicePixelRatio||1,2);this.canvas.width=Math.round(w*ratio);this.canvas.height=Math.round(h*ratio);}
    terrain(s){
      const signature=`${s.duel}:${s.seed}:${s.stage}:${s.boxes}:${pineArt?.naturalWidth}:${woodArt?.naturalWidth}:${woods.basalt?.naturalWidth}`;if(signature===this.cached)return;this.cached=signature;this.warnKey=null;
      const c=this.base.getContext('2d');c.lineJoin='round';c.lineCap='round';c.fillStyle='#f0e7bf';c.fillRect(0,0,W,H);
      for(let y=0;y<E.HEIGHT;y++)for(let x=0;x<E.WIDTH;x++){
        const n=((x*97+y*31+s.seed)%97)/97,cx=(x+.5)*CELL,cy=(y+.5)*CELL;
        c.fillStyle=(x+y)%2?'#fff9dd82':'#ede0b554';c.fillRect(x*CELL,y*CELL,CELL,CELL);
        c.strokeStyle='#c7d1b563';c.lineWidth=.7;c.strokeRect(x*CELL+.5,y*CELL+.5,CELL-1,CELL-1);
        if(s.tiles[y][x]===E.FLOOR){
          const gx=x*CELL+11+n*28,gy=y*CELL+13+n*25;
          path(c,[[gx-4,gy-3],[gx,gy+3],[gx+1,gy-6]],null,'#aabd955a',1);
          if((x*3+y)%11===0){ellipse(c,cx+15,cy-12,2,2,'#ded7b1');ellipse(c,cx+16,cy-15,1.5,1.5,'#faf4d5');}
        }
        if(s.duel&&s.tiles[y][x]===E.WALL){
          c.fillStyle='#d6e4d9';c.fillRect(x*CELL,y*CELL,CELL,CELL);
          if((x+3*y)%4===2)path(c,[[cx-9,cy],[cx-3,cy-1],[cx+3,cy+1],[cx+8,cy]],null,'#96b6b1',1);
        }else if(s.tiles[y][x]===E.WALL){if(!x||!y||x===E.WIDTH-1||y===E.HEIGHT-1)tree(c,cx,cy,0.85+n*.15,n>.5);else rock(c,cx,cy,n);}
        if(s.tiles[y][x]===E.CRATE)crate(c,cx,cy,n);
      }
      // Fine fixed grain gives the shapes a pencil-on-paper surface without flicker.
      c.fillStyle='#4856370b';for(let i=0;i<5000;i++){const x=(i*137.23)%W,y=(i*79.71)%H;c.fillRect(x,y,.7,.7);}
    }
    effect(event){if(this.reduced)return;const colors=event.type==='crate'?['#b79b6c','#dec799','#a8b68f']:['#c5a35b','#eed7a1','#a8b98d'];
      const count=event.type==='explode'?10:event.type==='crate'?6:0;
      for(let i=0;i<count;i++)this.particles.push({x:(event.x+.5)*CELL,y:(event.y+.5)*CELL,vx:Math.cos(i*2.4)*70,vy:Math.sin(i*2.4)*70-20,life:.5,max:.5,color:colors[i%colors.length]});}
    draw(s,dt,walk=[]){
      this.terrain(s);const c=this.ctx;c.setTransform(this.canvas.width/W,0,0,this.canvas.height/H,0,0);c.clearRect(0,0,W,H);c.lineJoin='round';c.lineCap='round';c.drawImage(this.base,0,0);

      const key=s.bombs.map(b=>[b.id,b.x,b.y,b.explodeAt].join(',')).join('/');
      if(this.warnKey!==key){
        this.warnKey=key;this.warn=E.hazards({...s,flames:[]});
      }
      for(const [k,intervals] of this.warn){
        const when=Math.min(...intervals.map(it=>it[0]));
        cross(c,(k%E.WIDTH+.5)*CELL,(Math.floor(k/E.WIDTH)+.5)*CELL,when-s.time<.85);
      }
      for(const i of s.items)if(i.readyAt<=s.time)item(c,i.type,(i.x+.5)*CELL,(i.y+.5)*CELL,this.reduced?0:s.time);
      for(const b of s.bombs){
        const left=this.warn.times.get(b.id)-s.time;
        c.save();c.translate((b.x+.5)*CELL,(b.y+.5)*CELL);
        const to = E.rollTarget(s,b);
        if (to && s.mode === 'running') {
          c.save();
          c.rotate(Math.atan2(to.y-b.y,to.x-b.x));
          const d = CELL * (Math.abs(b.x-to.x)+Math.abs(b.y-to.y));
          c.strokeStyle='#286140'; c.lineWidth=4;
          c.beginPath(); c.moveTo(25,0); c.lineTo(d,0); c.lineTo(d-12,-10);
          c.moveTo(d,0); c.lineTo(d-12,10); c.stroke();
          c.restore();
        }
        if (b.roll && !this.reduced) {
          const t = Math.max(0,1-(s.time-b.roll.time)/.18);
          c.translate((b.roll.x-b.x)*CELL*t*t,(b.roll.y-b.y)*CELL*t*t-10*Math.sin(t*Math.PI));
        }
        c.beginPath();c.arc(0,0,24,-Math.PI/2,Math.PI*2*Math.max(0,left)/E.FUSE-Math.PI/2);
        c.strokeStyle=left<.85?'#ae4026':'#6b7e44';c.lineWidth=3;c.stroke();
        if(!s.actors.some(a=>{const p=E.position(a);return a.alive&&Math.abs(p.x-b.x)+Math.abs(p.y-b.y)<.55;}))berry(c,0,0,Math.max(1,Math.ceil(left)),b.ownerId!==0);c.restore();
      }
      for(const f of s.flames)ripple(c,(f.x+.5)*CELL,(f.y+.5)*CELL,1-(f.until-s.time)/E.FLAME);
      drawWalk(c,E.WIDTH,E.key(s.actors[0].x,s.actors[0].y),walk);
      for(const a of [...s.actors].sort((a,b)=>Number(!a.id)-Number(!b.id)||E.position(a).y-E.position(b).y)){
        if(!a.alive)continue;
        animal(c,a,s.time,this.reduced);
        const p=E.position(a),fruit=s.bombs.find(b=>Math.abs(p.x-b.x)+Math.abs(p.y-b.y)<.55);
        if(fruit){
          c.save();c.translate((fruit.x+.5)*CELL+14,(fruit.y+.5)*CELL+11);c.scale(.69,.69);
          berry(c,0,0,Math.max(1,Math.ceil(this.warn.times.get(fruit.id)-s.time)),fruit.ownerId!==0);c.restore();
        }
      }
      this.particles=this.particles.filter(p=>p.life>0);for(const p of this.particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=100*dt;c.globalAlpha=Math.max(0,p.life/p.max);c.fillStyle=p.color;c.fillRect(p.x,p.y,4,2);}c.globalAlpha=1;
    }
  }
  window.ForestScene={Scene};
})();
