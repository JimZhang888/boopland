(function () {
  'use strict';
  const E = window.PaperBridge;
  const INK = '#59614e', GREEN = '#6c805d';
  function create(canvas, translate, redraw) {
    const ctx = canvas.getContext('2d');
    const bankArt = new Image(), vanArt = new Image();
    if (redraw) for (const image of [bankArt, vanArt]) image.addEventListener('load', redraw, { once: true });
    bankArt.src = 'riverbank.webp';
    vanArt.src = 'van.webp';
    window.BooplandLoader?.waitFor(Promise.all([bankArt,vanArt].map(img=>img.decode())));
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
    const palettes = [
      ['#d2e6df','#648787','#e7cda2'], ['#f3dfbd','#a67751','#bccebe'],
      ['#dae4ef','#627e94','#dec3b4'], ['#ead9d6','#996453','#c6d5bc']
    ];
    function cutouts(level) {
      const [paper,edge]=palettes[level.district];
      for(const z of level.zones){
        const {x,y,w,h}=z,low=y>320;
        ctx.save();
        ctx.translate(x,y);ctx.globalAlpha=.78;
        polygon([[0,2],[w*.45,0],[w,1],[w-1,h],[w*.3,h-1],[1,h]],paper,edge,1.4);
        ctx.clip();
        for(let i=-h;i<w;i+=18)line([[i,0],[i+h+1,h]],edge+'45',1.4);
        ctx.globalAlpha=1;
        const rim=low?2:h-2;
        line([[1,rim],[w,rim]],edge,2.2,[7,5]);
        const cy=low?h*.6:h*.45;
        ctx.translate(w/2,cy);
        // Folded registration label on the no-build stencil.
        polygon([[-16,-11],[8,-12],[16,-4],[16,11],[-16,12]],'#fff7e6',edge,1.2);
        polygon([[8,-12],[8,-4],[16,-4]],paper,edge,1);
        line([[-6,-5],[4,5]],edge,2.6);line([[-6,5],[4,-5]],edge,2.6);
        ctx.restore();
      }
    }
    function parcel(x,y,weight,offset) {
      ctx.save();ctx.translate(x+offset,y);
      line([[-2-offset,1],[-13,28],[13,28],[2-offset,1]],'#865b40',2);
      polygon([[-20,28],[19,27],[19,56],[-19,57]],'#e1ab70','#75543b',2);
      polygon([[12,27],[20,27],[20,56],[13,57]],'#c48d58','#75543b',1);
      polygon([[-20,28],[19,27],[19,35],[-20,36]],'#f2ce98','#75543b',1);
      line([[-4,29],[-4,35]],'#fff1c9',5);
      text('+'+weight,-3,46,17,'#583320');
      ctx.restore();
    }
    function force(a,b,e,sim,still){
      const dx=b.x-a.x, dy=b.y-a.y, len=Math.hypot(dx,dy);
      if(e.broken){
        const age=sim.time-e.brokeAt;
        if(age<.6&&!still){
          ctx.save();ctx.translate((a.x+b.x)/2,(a.y+b.y)/2);
          for(let i=0;i<7;i++){
            ctx.rotate(.91);
            line([[6+age*34,0],[15+age*34,0]],'#c06c44',3*(1-age/.6));
          }
          ctx.restore();
        }
        return;
      }
      if(e.stress<.12||len<30)return;
      ctx.save();ctx.translate((a.x+b.x)/2,(a.y+b.y)/2);ctx.rotate(Math.atan2(dy,dx));
      const sign=e.lambda>0?-1:1, phase=still ? .5 : sim.time*1.6%1;
      const span=4+(sign===1?phase:1-phase)*Math.min(18,len*.22);
      const col=e.stress>.83?'#bf472e':e.stress>.56?'#996225':'#405c4b';
      for(const dir of [-1,1]){
        const x=span*dir;
        const points=[[x-5*dir*sign,-4],[x,0],[x-5*dir*sign,4]];
        line(points,'#fff9e3',4);line(points,col,2.3);
      }
      ctx.restore();
    }
    function pencil(a,b,remove,time) {
      const x=b.x,y=b.y;
      line([[a.x,a.y],[x,y]],'#fff9df',9);
      line([[a.x,a.y],[x,y]],remove?'#af4936':'#b26c44',3.4,[8,6]);
      for(const p of [a,b]){
        circle(p.x,p.y,12+Math.sin(time*4)*2,'#edbc5626','#a05b36',2);
        circle(p.x,p.y,4,'#ac5b38',null);
      }
      ctx.save();ctx.translate(x,y);ctx.scale(x>=650?-1:1,y<180?-1:1);ctx.rotate(-.94);
      polygon([[2,0],[25,-8],[102,-7],[108,0],[102,7],[25,8]],'#efc997','#764c37',1.5);
      polygon([[24,-8],[102,-7],[106,1],[24,2]],'#d9674d','#9e5036',1);
      polygon([[24,2],[106,1],[102,7],[24,8],[28,4]],'#bb4b32','#8e4634',.9);
      polygon([[2,0],[11,-3],[11,3]],'#4e4939',null);
      line([[30,-5],[95,-5]],'#ffd2a1',1.4);
      line([[92,-6],[92,6]],'#f6d495',4);
      ctx.restore();
    }
    function courier(time,heavy) {
      // The little dog sits inside the front window of the original postal van.
      const y=-10+Math.sin(time*8)*.5;
      ctx.save();ctx.translate(14,y);
      polygon([[-6,1],[-6,-5],[-5,-9],[-2,-6],[2,-6],[4,-9],[6,-3],[8,0],[6,3],[1,4],[-5,3]],'#efd2a2','#61523b',.9);
      polygon([[-6,-6],[-8,-3],[-7,2],[-5,1],[-3,-6]],'#a07046','#61523b',.8);
      line([[-5,3],[-1,4],[4,3]],'#bd503f',1.5);
      if(time%4<.16&&time>0)line([[2,-2],[4,-2]],'#514132',1);
      else circle(3,-2,1,'#453721',null);
      circle(8,-.5,1.1,'#3e3729',null);circle(-.4,0,1.1,'#d08b69',null);
      if(heavy)line([[1,-4],[4,-3]],'#654d30',.7);
      ctx.restore();
    }
    function terrain(level) {
      if(level.zones)cutouts(level);
      bank(level.left, false);
      bank(level.right, true);
      for (const [x,y] of level.anchors) {
        if(level.zones) {
          const top=y<DECK, floor=y===DECK, base=floor?464:446;
          if(top){
            polygon([[x-21,y-12],[x-14,y-23],[x+11,y-26],[x+21,y-9],[x+15,y+6],[x+2,y+14],[x-15,y+7]],palettes[level.district][2],'#887659',1.6);
            line([[x-18,y-12],[x-9,y-19],[x+8,y-22]],'#f8edcd',2);
            for(let j=0;j<4;j++)line([[x-15+j*6,y+3],[x-9+j*6,y-2]],'#84644288',1);
          } else {
            polygon([[x-12,y],[x+13,y+2],[x+21,base-15],[x+9,base],[x-21,base-6]],'#bdb69b','#776d56',1.5);
            polygon([[x-5,y+6],[x+10,y+5],[x+17,base-15],[x-5,base-4]],'#e6d5ac',null);
            for(let h=y+12;h<base-7;h+=19)line([[x-12,h],[x+13,h+2]],'#887653',1.3);
          }
        } else if (y < DECK) pier(x,y,x === level.left || x === level.right);
      }
      const low = level.anchors.filter(a => a[1] > DECK);
      if (!level.zones && low.length) {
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
      if(view.scale<.58)return;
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
        ctx.drawImage(vanArt,-45,-44,90,60);
        courier(time,heavy);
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
      const drawing=!simulation&&selected&&cursor&&tool!=='erase'&&tool!=='move'&&E.distance(selected,cursor)>1;
      const preview=drawing?E.planConnection(level,design,{a:selected,b:cursor,type:tool}):null;
      const narrow=width<940||height<470;
      const frame=narrow?{left:level.left-145,top:46,width:level.right-level.left+290,height:506}:{left:0,top:0,width:E.WIDTH,height:E.HEIGHT};
      const scale=Math.min(width/frame.width,height/frame.height);
      view={width,height,scale,x:(width-frame.width*scale)/2-frame.left*scale,y:(height-frame.height*scale)/2-frame.top*scale,dpr};
      ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);ctx.save();ctx.translate(view.x,view.y);ctx.scale(scale,scale);ctx.lineCap='round';ctx.lineJoin='round';
      terrain(level);
      for(const f of simulation?.freight||level.freight||[]){
        if(f.edge?.broken)continue;
        const a=simulation?.nodes[f.edge?.a],b=simulation?.nodes[f.edge?.b];
        const x=a?a.x+(b.x-a.x)*f.t:f.x, y=a?a.y+(b.y-a.y)*f.t:E.DECK;
        // Keep labels beside vertical shoes, with the tether at the real load.
        const shoe=level.anchors.some(([ax,ay])=>ax===f.x&&ay>DECK);
        parcel(x,y,f.weight,shoe?27:0);
      }
      if(!simulation) {
        for(let x=level.left;x<=level.right;x+=40)for(let y=80;y<=440;y+=40){if(E.obstructed(level,{x,y},{x,y}))continue;if((x===level.left||x===level.right)&&y>320)continue;circle(x,y,Math.max(2.4,1.6/scale),'#73806c','#fff6e2',Math.max(1,1/scale));}
        if(!design.length&&!selected&&!model.hint&&tool==='road'){
          line([[level.left,320],[level.right,320]],'#b58959',2.6,[6,7]);
          const x=level.left+30+(model.reduced?0:Math.sin(model.time*3)*5);
          line([[x-9,313],[x,320],[x-9,327]],'#a56543',3);
        }
        const existing=preview?.base ?? design;
        existing.forEach((e,i)=>member(e.a,e.b,e.type,{hover:i===model.hoverEdge&&tool==='erase'}));
        const unique=new Map();existing.forEach(e=>[e.a,e.b].forEach(p=>unique.set(`${p.x},${p.y}`,p)));
        unique.forEach(p=>circle(p.x,p.y,tool==='move'?7:4,'#fffaf0',tool==='move'?'#6d8d98':'#737d62',1.3));
      } else {
        simulation.edges.forEach(e=>member(simulation.nodes[e.a],simulation.nodes[e.b],e.type,{stress:e.stress,broken:e.broken,rest:e.length}));
        simulation.edges.forEach(e=>force(simulation.nodes[e.a],simulation.nodes[e.b],e,simulation,model.reduced));
        simulation.nodes.forEach(p=>{
          if(p.load>.2){
            const h=Math.min(52,12+p.load*4);
            line([[p.x,p.y+8],[p.x,p.y+h]],'#ae5e39',2.7);
            line([[p.x-5,p.y+h-6],[p.x,p.y+h],[p.x+5,p.y+h-6]],'#ae5e39',2.7);
          }
        });
        simulation.nodes.forEach(p=>circle(p.x,p.y,3.4,'#fffaf0','#7c876f',1));
      }
      for(const a of E.anchors(level)) {
        const radius=Math.max(8.5,4.8/scale);
        circle(a.x,a.y,radius+1,'#fff8e7','#5b594a',1.6);
        circle(a.x,a.y,radius*.68,'#d6b57e','#746446',1);
        circle(a.x,a.y,radius*.28,'#554e40',null);
      }
      if(!simulation&&!design.length&&scale>.6) {
        const label=translate('anchor'), size=Math.max(12,9/scale);
        const x=level.left-65, y=362;
        line([[level.left-6,330],[level.left-19,y],[x,y]],'#675b46',1.3);
        ctx.font=`${size}px "Segoe UI", "Microsoft YaHei", sans-serif`;
        const w=ctx.measureText(label).width+10;
        ctx.fillStyle='#fff6df';ctx.fillRect(x-w/2,y-size*.72,w,size*1.44);
        text(label,x,y,size,'#5c523e');
      }
      if(simulation)car(simulation.car.x,simulation.car.y,simulation.car.angle,simulation.level.mass>=5,simulation.time);
      else car(level.left-90,E.DECK-13,0,level.mass>=5,model.reduced?0:model.time);
      if(level.wind) {
        const gust=simulation?simulation.wind:E.windAt(level,model.reduced?1:model.time);
        const direction=gust<0?-1:1;
        for(let i=0;i<3;i++) {
          const x=430+i*32,y=92+i*12,end=x+direction*(18+Math.abs(gust)*.35);
          line([[x,y],[end,y]],'#91a8a2',1.2);
          line([[end-direction*5,y-3],[end,y],[end-direction*5,y+3]],'#91a8a2',1.2);
        }
      }
      if(!simulation&&!selected){
        if(model.hint)pencil(model.hint.edge.a,model.hint.edge.b,model.hint.remove,model.reduced?0:model.time);
        else if(design[model.diagnosis]){
          const {a,b}=design[model.diagnosis], x=(a.x+b.x)/2, y=(a.y+b.y)/2;
          circle(x,y,19,'#ce754525','#b05037',2.6);
          line([[x-6,y-6],[x+6,y+6]],'#a73b2b',3);line([[x-6,y+6],[x+6,y-6]],'#a73b2b',3);
        }
      }
      if(!simulation&&cursor) {
        if(preview) {
          const {error}=preview;
          const pieces=error?[{a:selected,b:cursor,type:tool}]:preview.pieces;
          for(const piece of pieces){
            line([[piece.a.x,piece.a.y],[piece.b.x,piece.b.y]],error?'#b77660':'#71835c',2.5,[5,4]);
            if(!error){
              const joined=!piece.autoEnd&&piece!==pieces.at(-1);
              if(joined)circle(piece.b.x,piece.b.y,Math.max(7,4.5/scale),'#fffaf0','#527349',Math.max(1.4,1/scale));
              circle(piece.b.x,piece.b.y,4,joined?'#527349':'#eef2e3','#71835c',1.2);
            }
          }
          let mx=(selected.x+cursor.x)/2,my=(selected.y+cursor.y)/2-30/scale;
          const label=translate(pieces.length>1?'previewSegments':'previewCost',{length:(pieces.reduce((sum,p)=>sum+E.distance(p.a,p.b),0)/40).toFixed(1),count:pieces.length,cost:preview.cost??E.usage(pieces).spent});
          const size=Math.max(13,11/scale);
          ctx.font=size+'px "Segoe UI", "Microsoft YaHei", sans-serif';
          const labelWidth=ctx.measureText(label).width+18;
          mx=Math.max(labelWidth/2-view.x/scale,Math.min(mx,(width-view.x)/scale-labelWidth/2));
          my=Math.max(size-view.y/scale,Math.min(my,(height-view.y)/scale-size));
          ctx.fillStyle='#fffdf5ed';ctx.fillRect(mx-labelWidth/2,my-size,labelWidth,size*2);
          text(label,mx,my,size,error?'#a76450':GREEN);
        }
        if(tool==='move'&&selected)line([[selected.x,selected.y],[cursor.x,cursor.y]],model.moveError?'#b77660':'#6d8d98',1.5,[3,4]);
        circle(cursor.x,cursor.y,tool==='erase'?12:Math.max(9,6/scale),tool==='erase'?'#d4a68c33':'#adc49333',tool==='erase'?'#b37c63':'#809768',1.2);
        line([[cursor.x-4,cursor.y],[cursor.x+4,cursor.y]],tool==='erase'?'#b37c63':GREEN,1);
        if(tool!=='erase')line([[cursor.x,cursor.y-4],[cursor.x,cursor.y+4]],GREEN,1);
      }
      if(selected&&!simulation)circle(selected.x,selected.y,10,'#a4b98b33','#668351',1.7);
      ctx.restore();
      // Show the snapped joint clear of the fingertip. Sampling the rendered
      // canvas keeps the loupe aligned with moved and off-grid legacy joints.
      if(model.touch&&cursor&&!simulation&&scale<1) {
        const cx=view.x+cursor.x*scale,cy=view.y+cursor.y*scale;
        const r=Math.min(44,height*.24),x=cx<width/2?width-r-10:r+10;
        const y=cy<height/2?height-r-10:r+10;
        const sample=r*Math.max(.35,scale*.7);
        ctx.save();
        circle(x,y,r+2,'#fff9eb','#8b704d',1.3);
        ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.clip();
        ctx.drawImage(canvas,(cx-sample)*dpr,(cy-sample)*dpr,sample*2*dpr,sample*2*dpr,x-r,y-r,2*r,2*r);
        circle(x,y,11,'#af7d3622','#aa5e38',1.4);
        ctx.restore();
      }
    }
    return { draw, toWorld(clientX,clientY){const r=canvas.getBoundingClientRect();return{x:(clientX-r.left-view.x)/view.scale,y:(clientY-r.top-view.y)/view.scale};}, get scale(){return view.scale;} };
  }
  window.PaperBridgeScene={create};
})();
