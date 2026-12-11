(function () {
  'use strict';
  const E = window.PaperBridge;
  const INK = '#59614e', GREEN = '#6c805d';
  function create(canvas, translate) {
    const ctx = canvas.getContext('2d');
    const bankArt = new Image(), vanArt = new Image();
    bankArt.src = 'riverbank.webp';
    vanArt.src = 'mail-van.webp';
    let view = { scale: 1, x: 0, y: 0, width: 960, height: 560, dpr: 1 };
    const line = (points, color = INK, width = 1.3, dash = []) => {
      ctx.beginPath(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash);
      points.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]);
    };
    function polygon(points, fill, stroke = INK, width = 1.2) {
      ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
      ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
    }
    function circle(x, y, r, fill, stroke = INK, width = 1.2) {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
    }
    function text(value, x, y, size = 13, color = INK, align = 'center', hand = false) {
      ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
      ctx.font = `${hand ? 'italic ' : ''}${size}px ${hand ? '"KaiTi", Georgia, serif' : '"Segoe UI", "Microsoft YaHei", sans-serif'}`;
      ctx.fillText(value, x, y);
    }
    const DECK = E.DECK;
    function bank(edge, right) {
      const outside = right ? (view.width - view.x) / view.scale - edge : edge + view.x / view.scale;
      ctx.save();
      ctx.translate(edge, DECK);
      if (right) ctx.scale(-1, 1);
      if (bankArt.complete && bankArt.naturalWidth) {
        // Keep the masonry at the anchor undistorted. Extend only the outer earth bank.
        const split = Math.round(bankArt.naturalWidth * .57);
        const h = bankArt.naturalHeight;
        const cap = 180, reach = Math.max(cap + 2, outside + 4);
        ctx.drawImage(bankArt, 0, 0, split, h, -reach, -24, reach - cap + .5, 188);
        ctx.drawImage(bankArt, split, 0, bankArt.naturalWidth - split, h, -cap, -24, cap + 1, 188);
      } else {
        polygon([[-outside-4,0],[1,0],[-1,126],[-22,145],[-outside-4,154]], '#ded0af', '#91836c');
        line([[-outside-4,1],[0,1]], '#7a735b', 3);
      }
      ctx.restore();
    }
    function pier(x, top, atBank) {
      const bottom = atBank ? DECK : 466;
      polygon([[x-11,bottom],[x-5,top-5],[x+5,top-5],[x+12,bottom]], '#d1c6ad', '#8c836f');
      polygon([[x+2,top],[x+5,top],[x+12,bottom],[x+4,bottom]], '#b9b29a', null);
      for (let y=top+15, row=0; y<bottom-10; y+=18, row++) {
        const width = 5 + (y-top)/(bottom-top)*6;
        line([[x-width,y],[x+width,y+1]],'#9a907a',.9);
        const joint=x+(row%2?2:-2);
        line([[joint,y+1],[joint-.5,y+16]],'#a19981',.8);
      }
      polygon([[x-9,top-7],[x+8,top-7],[x+9,top+2],[x-9,top+3]], '#e8d9b9', '#8c836f');
      polygon([[x-15,bottom-3],[x+14,bottom-4],[x+17,bottom+3],[x-17,bottom+4]], '#c6b99b', '#91856c');
    }
    function terrain(level) {
      bank(level.left, false);
      bank(level.right, true);
      for (const [x,y] of level.anchors) {
        if (y < DECK) pier(x,y,x === level.left || x === level.right);
      }
      const low = level.anchors.filter(a => a[1] > DECK);
      if (low.length) {
        const left = Math.min(...low.map(a=>a[0]))-12, right = Math.max(...low.map(a=>a[0]))+12;
        const y = low[0][1];
        polygon([[left,y],[left+15,y-4],[right-11,y-3],[right,y],[right+11,y+43],[right-3,y+56],[left+8,y+57],[left-10,y+46]], '#c9bf9f','#878470');
        polygon([[left,y],[left+12,y-6],[right-8,y-5],[right,y],[right-6,y+4],[left+2,y+4]], '#c3c59a','#92987c');
        line([[left+5,y+25],[left+22,y+22],[left+29,y+27],[right-2,y+19]],'#9e997e');
        line([[left+22,y+22],[left+24,y+9]],'#a29d83');
      }
      const l = level.left, r = level.right, mid = (l+r)/2, y = 515;
      line([[l,y],[r,y]], '#636e63', 1, [3,4]);
      for (const x of [l,r]) line([[x-2,y+5],[x+2,y-5]], '#5f6859', 1.5);
      const size = Math.max(14, 10/view.scale);
      ctx.fillStyle='#fcf5df';ctx.fillRect(mid-size*1.8,y-size*.7,size*3.6,size*1.4);
      text(`${(r-l)/E.GRID} m`,mid,y,size,'#526755','center',true);
      flag(r+62,DECK,translate('finishFlag'),true);
      flag(l-95,DECK,translate('startFlag'),false);
    }
    function flag(x,y,label,end) {
      const mast = end ? 69 : 78;
      line([[x,y-1],[x-1,y-mast-3]],'#655e4c',2.6);
      const top = y-mast;
      polygon([[x,top],[x+13,top+1],[x+29,top+6],[x+20,top+13],[x+26,top+20],[x+13,top+16],[x,top+16]],end?'#738862':'#c68a61','#695e48',1.1);
      line([[x+2,top+2],[x+2,top+14]],'#eee1bd',1);
      if(end) line([[x+5,top+8],[x+9,top+12],[x+16,top+6]],'#fff7dd',1.7);
      circle(x-1,top-3,2.4,'#bbaa7e','#625c49',.9);
      const size = Math.max(12,9/view.scale);
      ctx.font = `italic ${size}px "KaiTi", Georgia, serif`;
      const w = ctx.measureText(label).width + 9;
      ctx.fillStyle = '#fff7e6e8';ctx.fillRect(x-w/2+3,top-size*1.9,w,size*1.25);
      text(label,x+3,top-size*1.27,size,'#515e4d','center',true);
    }
    function member(a,b,type,options={}) {
      const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy)||1;
      const normal={x:-dy/length,y:dx/length};
      let color=type==='rope'?'#698783':type==='road'?'#cb9b68':'#d7b67d';
      if(options.stress!==undefined) color=options.stress>.83?'#b56b55':options.stress>.56?'#b6a161':'#82956d';
      if(options.broken) {
        const m={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
        ctx.globalAlpha=.65;
        line([[a.x,a.y],[m.x-dx*.1+normal.x*6,m.y-dy*.1+normal.y*6]],'#b4816b',type==='road'?6:3);
        line([[m.x+dx*.1-normal.x*4,m.y+dy*.1-normal.y*4],[b.x,b.y]],'#b4816b',type==='road'?6:3);
        ctx.globalAlpha=1;return;
      }
      if(type==='rope') {
        const slack=options.rest?Math.max(0,options.rest-length):0;
        ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.quadraticCurveTo((a.x+b.x)/2,(a.y+b.y)/2+Math.min(35,Math.sqrt(slack)*3)+2,b.x,b.y);ctx.strokeStyle='#4e615b';ctx.lineWidth=4;ctx.stroke();
        ctx.strokeStyle=color;ctx.lineWidth=2.6;ctx.stroke();
        ctx.strokeStyle='#f5e1b6';ctx.lineWidth=1;ctx.setLineDash([1.4,5]);ctx.stroke();ctx.setLineDash([]);
      } else {
        const w=type==='road'?9:6;
        line([[a.x,a.y],[b.x,b.y]],'#655642',w+2);
        line([[a.x,a.y],[b.x,b.y]],color,w);
        line([[a.x+normal.x*1.5,a.y+normal.y*1.5],[b.x+normal.x*1.5,b.y+normal.y*1.5]],'#fff9e68c',.8);
        if (length > 26) {
          const centerX = a.x + dx * .59 + normal.x * .55;
          const centerY = a.y + dy * .59 + normal.y * .55;
          ctx.beginPath(); ctx.ellipse(centerX, centerY, type === 'road' ? 3.7 : 2.7, 1.05, Math.atan2(dy, dx), 0, Math.PI * 1.7);
          ctx.strokeStyle = '#78644573'; ctx.lineWidth = .6; ctx.stroke();
        }
        if(type==='road') for(let t=.2;t<.95;t+=.2) {
          const x=a.x+dx*t,y=a.y+dy*t;
          line([[x-normal.x*2.7,y-normal.y*2.7],[x+normal.x*3,y+normal.y*3]],'#7d715c',.7);
        }
      }
      if(options.hover) line([[a.x,a.y],[b.x,b.y]],'#b76e56',2,[4,5]);
    }
    function car(x,y,angle,heavy,time) {
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);
      if (vanArt.complete && vanArt.naturalWidth) {
        // The two painted tyres line up with the solver's contacts at x ± 20.
        ctx.drawImage(vanArt,-35,-36,73,49);
        const rotation=x/7;
        for (const hub of [-20, 20]) {
          line([[hub,6],[hub+Math.cos(rotation)*2.2,6+Math.sin(rotation)*2.2]],'#998363',.8);
        }
        if (heavy) {
          polygon([[-4,-38],[6,-38],[7,-30],[-4,-30]],'#c89f6c','#726148',.9);
          line([[1,-38],[1,-30]],'#f3ddb0',1.3);
        }
        ctx.restore(); return;
      }
      ctx.fillStyle='#6b775916';ctx.beginPath();ctx.ellipse(1,15,34,4,0,0,Math.PI*2);ctx.fill();
      const fill=heavy?'#c1cba9':'#b6c8ac';
      polygon([[-33,4],[-34,-11],[-27,-12],[-22,-27],[7,-28],[18,-13],[29,-10],[32,3]],fill,INK,1.4);
      polygon([[-21,-24],[-25,-13],[-7,-13],[-6,-24]],'#edf1e3','#7e8e70',1);
      polygon([[-2,-24],[-3,-13],[14,-13],[5,-24]],'#edf1e3','#7e8e70',1);
      line([[-5,-10],[-5,3]],'#8b9c7d',.9);line([[-1,-8],[4,-8]],INK,.9);
      polygon([[-26,-8],[-12,-8],[-12,0],[-26,0]],'#f0eedc','#88977b',.7);
      line([[-26,-8],[-19,-3],[-12,-8]],'#8b9377',.7);
      if(heavy) {polygon([[-24,-29],[-24,-40],[-4,-40],[-4,-29]],'#d9c69f','#9c8d70',1);line([[-14,-40],[-14,-29]],'#ad9a76',1);}
      circle(-20,5,8,'#5e6557','#535b4a',1);circle(20,5,8,'#5e6557','#535b4a',1);
      circle(-20,5,3.5,'#dddcc8',null);circle(20,5,3.5,'#dddcc8',null);
      for(const wx of [-20,20]) line([[wx+Math.cos(time*7)*2,5+Math.sin(time*7)*2],[wx-Math.cos(time*7)*2,5-Math.sin(time*7)*2]],'#839076',1);
      line([[28,-7],[32,-6]],'#f7efc6',3);line([[-31,-6],[-33,-6]],'#b58364',2);
      line([[-28,8],[-24,10]],'#6e755e',.7);ctx.restore();
    }
    function draw(model) {
      const bounds=canvas.getBoundingClientRect(), dpr=Math.min(window.devicePixelRatio||1,2);
      const width=Math.max(1,bounds.width),height=Math.max(1,bounds.height);
      if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);}
      const {level,design,simulation,selected,cursor,tool}=model;
      const narrow=width<600;
      const frame=narrow?{left:level.left-145,top:60,width:level.right-level.left+290,height:480}:{left:0,top:0,width:E.WIDTH,height:E.HEIGHT};
      const scale=Math.min(width/frame.width,height/frame.height);
      view={width,height,scale,x:(width-frame.width*scale)/2-frame.left*scale,y:(height-frame.height*scale)/2-frame.top*scale,dpr};
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);ctx.save();ctx.translate(view.x,view.y);ctx.scale(scale,scale);ctx.lineCap='round';ctx.lineJoin='round';
      terrain(level);
      if(!simulation) {
        for(let x=level.left;x<=level.right;x+=40)for(let y=80;y<=440;y+=40){if((x===level.left||x===level.right)&&y>320)continue;circle(x,y,Math.max(2.4,1.6/scale),'#73806c','#fff6e2',Math.max(1,1/scale));}
        design.forEach((e,i)=>member(e.a,e.b,e.type,{hover:i===model.hoverEdge&&tool==='erase'}));
        const unique=new Map();design.forEach(e=>[e.a,e.b].forEach(p=>unique.set(`${p.x},${p.y}`,p)));
        unique.forEach(p=>circle(p.x,p.y,tool==='move'?7:4,'#fffaf0',tool==='move'?'#6d8d98':'#737d62',1.3));
      } else {
        simulation.edges.forEach(e=>member(simulation.nodes[e.a],simulation.nodes[e.b],e.type,{stress:e.stress,broken:e.broken,rest:e.length}));
        simulation.nodes.forEach(p=>circle(p.x,p.y,3.4,'#fffaf0','#7c876f',1));
      }
      for(const a of E.anchors(level)) {
        const radius=Math.max(8.5,4.8/scale);
        circle(a.x,a.y,radius+1,'#fff8e7','#5b594a',1.6);
        circle(a.x,a.y,radius*.68,'#d6b57e','#746446',1);
        circle(a.x,a.y,radius*.28,'#554e40',null);
      }
      if(!simulation&&!design.length) {
        const label=translate('anchor'), size=Math.max(12,9/scale);
        const x=level.left-62, y=362;
        line([[level.left-6,330],[level.left-19,y],[x,y]],'#675b46',1.3);
        ctx.font=`${size}px "Segoe UI", "Microsoft YaHei", sans-serif`;
        const w=ctx.measureText(label).width+10;
        ctx.fillStyle='#fff6df';ctx.fillRect(x-w/2,y-size*.72,w,size*1.44);
        text(label,x,y,size,'#5c523e');
      }
      if(simulation)car(simulation.car.x,simulation.car.y,simulation.car.angle,simulation.loads[simulation.wave]>=5,simulation.time);
      else car(level.left-90,E.DECK-13,0,E.testLoads(level)[0]>=5,0);
      if(level.wind) {
        const gust=simulation?simulation.wind:E.windAt(level,model.reduced?1:model.time);
        const direction=gust<0?-1:1;
        for(let i=0;i<3;i++) {
          const x=430+i*32,y=92+i*12,end=x+direction*(18+Math.abs(gust)*.35);
          line([[x,y],[end,y]],'#91a8a2',1.2);
          line([[end-direction*5,y-3],[end,y],[end-direction*5,y+3]],'#91a8a2',1.2);
        }
      }
      if(!simulation&&cursor) {
        if(selected&&tool!=='erase'&&tool!=='move'&&E.distance(selected,cursor)>1) {
          const e={a:selected,b:cursor,type:tool}, planned=E.planConnection(level,design,e), error=planned.error;
          const pieces=error?[e]:planned.pieces;
          for(const piece of pieces){
            line([[piece.a.x,piece.a.y],[piece.b.x,piece.b.y]],error?'#b77660':'#71835c',2.5,[5,4]);
            if(!error)circle(piece.b.x,piece.b.y,4,'#eef2e3','#71835c',1.2);
          }
          const mx=(selected.x+cursor.x)/2,my=(selected.y+cursor.y)/2-18;
          const label=translate(pieces.length>1?'previewSegments':'previewCost',{length:(pieces.reduce((sum,p)=>sum+E.distance(p.a,p.b),0)/40).toFixed(1),count:pieces.length,cost:E.usage(pieces).spent});
          ctx.font='12px "Segoe UI", "Microsoft YaHei", sans-serif';
          const labelWidth=ctx.measureText(label).width+18;
          ctx.fillStyle='#fffdf5ed';ctx.fillRect(mx-labelWidth/2,my-12,labelWidth,24);
          text(label,mx,my,12,error?'#a76450':GREEN);
        }
        if(tool==='move'&&selected)line([[selected.x,selected.y],[cursor.x,cursor.y]],model.moveError?'#b77660':'#6d8d98',1.5,[3,4]);
        circle(cursor.x,cursor.y,tool==='erase'?12:8,tool==='erase'?'#d4a68c33':'#adc49333',tool==='erase'?'#b37c63':'#809768',1.2);
        line([[cursor.x-4,cursor.y],[cursor.x+4,cursor.y]],tool==='erase'?'#b37c63':GREEN,1);
        if(tool!=='erase')line([[cursor.x,cursor.y-4],[cursor.x,cursor.y+4]],GREEN,1);
      }
      if(selected&&!simulation)circle(selected.x,selected.y,10,'#a4b98b33','#668351',1.7);
      ctx.restore();
    }
    return { draw, toWorld(clientX,clientY){const r=canvas.getBoundingClientRect();return{x:(clientX-r.left-view.x)/view.scale,y:(clientY-r.top-view.y)/view.scale};}, get scale(){return view.scale;} };
  }
  window.PaperBridgeScene={create};
})();
