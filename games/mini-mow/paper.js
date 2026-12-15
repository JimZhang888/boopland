// The same paper folds appear on the playfield, in the journal and on the route card.
(() => {
  'use strict';
  const TAU = Math.PI*2;
  const folds = [
    [['M-25 9L-9 -11L3 2L23 -9L11 10L-8 14Z','#fff9e8'],
     ['M-9 -11L-11 -19L-21 -15L-16 -14L-15 -4Z','#d68a70'],
     ['M-9 -11L-15 -4L-8 14L-4 3Z','#f7d29b'],
     ['M-8 14L-1 0L19 -23L11 10Z','#efb475'],
     ['M-8 14L7 8L19 -23Z','#fcdfac'],
     ['M-8 14L-27 -5L-3 2Z','#fffaf2']],
    [['M0 0Q-7 -10 -14 -18L-1 -25Z','#e89578'],['M0 0L-1 -25L8 -12Z','#ffdec3']],
    [['M0 0L-10 -12L3 -24L16 -20Z','#fbeac9'],['M0 0L3 -24L16 -20Z','#e1b371']]
  ].map(parts=>parts.map(([d,c])=>[new Path2D(d),c]));
  function shape(ctx,kind,time=0) {
    ctx.save();
    ctx.strokeStyle='#885938'; ctx.lineWidth=1.25; ctx.lineJoin='round';
    const id = MeadowGame.GOALS.indexOf(kind);
    if (id===0) ctx.rotate(Math.sin(time*4)*.13);
    if (id===2) {
      ctx.beginPath(); ctx.moveTo(0,0);ctx.lineTo(0,28);ctx.lineWidth=3;ctx.stroke();ctx.lineWidth=1.1;
      ctx.rotate(time*1.9);
    }
    const count = [1,6,4][id];
    for (let i=0;i<count;i++) {
      for (const [d,c] of folds[id]) {
        ctx.fillStyle=id===2 && i%2 ? (c==='#e1b371'?'#529889':'#c5e3ce') : c;
        ctx.fill(d); ctx.stroke(d);
      }
      ctx.rotate(TAU/count);
    }
    ctx.beginPath();
    if (id) { ctx.arc(0,0,id===1?8:4,0,TAU);ctx.fillStyle='#ffcf65';ctx.fill();ctx.stroke(); }
    else {ctx.arc(-12,-15.5,1,0,TAU); ctx.fillStyle='#644434';ctx.fill();}
    ctx.restore();
  }
  function badge(kind) {
    const c=document.createElement('canvas'); c.width=c.height=110;
    const ctx=c.getContext('2d');ctx.translate(55,55);ctx.scale(1.85,1.85);
    shape(ctx,kind);return c;
  }
  function terrain(ctx,game,time,w,h) {
    const g=game.goal;
    if (g) {
      if(game.chapter && g.kind==='bloom' || game.chapter>=2 && g.kind==='mill') {
        ctx.save();ctx.strokeStyle='#4e74569a';ctx.lineWidth=1.6;ctx.setLineDash([2,6]);
        ctx.beginPath();
        for(let a=0;a<=TAU;a+=.12) {
          if(g.kind==='mill')ctx.lineTo(g.cx+Math.sin(a)*65,g.cy+Math.sin(2*a)*26);
          else ctx.lineTo(g.cx+Math.cos(a)*50,g.cy+Math.sin(a)*38);
        }
        ctx.stroke();ctx.restore();
      }
      ctx.save();ctx.translate(g.x,g.y);
      const r=[40,68,53][game.scene];
      ctx.fillStyle='#fff7d299';ctx.strokeStyle='#496f60';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.setLineDash([7,5]);ctx.stroke();ctx.setLineDash([]);
      if (g.hold) {
        ctx.strokeStyle='#317f62';ctx.lineWidth=7;
        ctx.beginPath();ctx.arc(0,0,r,-TAU/4,-TAU/4+TAU*g.hold/1.6);ctx.stroke();
      }
      ctx.restore();
    }
    for (const s of game.ink) {
      ctx.save();
      ctx.translate(s.x,s.y);
      const live=s.left<=.32;
      ctx.lineWidth=2;ctx.strokeStyle='#a44e4c';
      ctx.fillStyle=live?'#b75765b5':'#ffebdb8a';
      ctx.beginPath();ctx.arc(0,0,s.r,0,TAU);ctx.fill();
      if (!live) ctx.setLineDash([4,5]);ctx.stroke();ctx.setLineDash([]);
      ctx.beginPath();ctx.arc(0,0,s.r*(live?1:(1.65-s.left)/1.33),0,TAU);
      ctx.fillStyle='#d5817a54';ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(-6,-6);ctx.lineTo(6,6);ctx.moveTo(6,-6);ctx.lineTo(-6,6);ctx.lineWidth=4;ctx.stroke();
      ctx.restore();
    }
    for (const e of game.enemies) if(e.leap>.45) {
      ctx.save();ctx.translate(e.x,e.y);ctx.rotate(Math.atan2(e.ay,e.ax));
      ctx.fillStyle='#c16e552f';ctx.fillRect(0,-e.r,171,e.r*2);
      ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(171,0);ctx.lineTo(158,-9);ctx.moveTo(171,0);ctx.lineTo(158,9);
      ctx.lineWidth=2.5;ctx.strokeStyle='#ac553b';ctx.stroke();ctx.restore();
    }
  }
  function marker(ctx,game,time,w,h) {
    const g=game.goal,p=game.player;
    if (g) {
      const dx=g.x-p.x,dy=g.y-p.y;
      // Keep the off-screen guide clear of the mission counter.
      const yRoom=dy<0 ? Math.max(65,h/2-38-45*w/ctx.canvas.width) : h/2-38;
      const scale=Math.min(1,(w/2-38)/Math.abs(dx||1),yRoom/Math.abs(dy||1));
      ctx.save();ctx.translate(p.x+dx*scale,p.y+dy*scale);
      if (scale<1) {
        ctx.save();ctx.rotate(Math.atan2(dy,dx));
        ctx.beginPath();ctx.moveTo(35,0);ctx.lineTo(20,9);ctx.lineTo(20,-9);ctx.closePath();
        ctx.fillStyle='#396a56';ctx.fill();ctx.restore();
        ctx.scale(.72,.72);
      }
      ctx.beginPath();ctx.arc(0,0,29,0,TAU);ctx.fillStyle='#fffbeace';ctx.fill();
      shape(ctx,g.kind,time);ctx.restore();
    }
    if(game.guard || game.hero===2 || game.boonTime>0) {
      ctx.save();ctx.translate(p.x,p.y);
      ctx.lineWidth=2.4;ctx.strokeStyle=game.guard?'#318574':'#739faf';
      ctx.beginPath();ctx.arc(0,0,33,-TAU/4,-TAU/4+TAU*(game.guard || (game.boonTime?game.boonTime/12:game.gather/65)));
      ctx.stroke();
      if (game.guard) {ctx.fillStyle='#c6f8ec41';ctx.fill();}
      ctx.restore();
    }
  }
  window.MeadowPaper={terrain,marker,badge};
})();
