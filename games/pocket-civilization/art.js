/* A quiet, deterministic paper atlas. Decoration never reads an unexplored tile. */
(() => {
  'use strict';
  const E=window.PocketCiv,TAU=Math.PI*2;
  function stroke(c,points,color,width=1,dash=[]) {
    c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.setLineDash([]);
  }
  function shape(c,points,fill,line='#73826b',width=1) {
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke();}
  }
  function ellipse(c,x,y,rx,ry,fill) {c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();}
  function house(c,x,y,w,h,roof,ink) {
    shape(c,[[x-w/2,y],[x-w/2,y-h],[x,y-h-7],[x+w/2,y-h],[x+w/2,y]],'#fcf7e5',ink,.9);
    shape(c,[[x,y],[x,y-h-6],[x+w/2,y-h],[x+w/2,y]],'#e1dfc7',null);
    shape(c,[[x-w/2-2,y-h],[x,y-h-9],[x+w/2+2,y-h],[x+2,y-h+2]],roof,ink,.9);
    stroke(c,[[x-3,y],[x-3,y-7],[x+1,y-7],[x+1,y]],ink,1);
    stroke(c,[[x+w*.27,y-h+4],[x+w*.27,y-h+7]],ink,1.4);
  }
  function tree(c,x,y,s,ink,fill) {
    c.save();c.translate(x,y);c.scale(s,s);ellipse(c,0,9,10,3,'#52674b16');
    stroke(c,[[0,5],[0,13]],'#8a8164',1.4);
    shape(c,[[-9,6],[-5,-1],[-7,-1],[-2,-9],[-4,-9],[0,-17],[5,-8],[3,-8],[8,0],[6,0],[11,6]],fill,ink,.8);
    stroke(c,[[0,-12],[1,4],[6,2]],'#f8f5df77',.8);c.restore();
  }
  function symbol(c,kind,x,y,size,ink='#526d53',fill='#fffdf1',detail=1) {
    c.save();c.translate(x,y);c.scale(size/40,size/40);c.lineCap='round';c.lineJoin='round';
    if(kind==='city') {
      ellipse(c,0,13,19,5,'#5c6f4e22');house(c,-8,10,16,16,'#a6b18a',ink);house(c,8,14,15,12,'#c59679',ink);
      if(detail>2)house(c,12,-1,11,15,'#b4baa1',ink);
      stroke(c,[[-8,-15],[-8,-25]],ink,1.1);shape(c,[[-8,-25],[3,-22],[-8,-18]],'#c6ac73',ink,.8);
      stroke(c,[[-18,17],[-9,16],[0,18],[17,17]],'#76866a',.7);
    } else if(kind==='forest') {
      tree(c,-9,2,.8,'#74866b','#abbf99');tree(c,8,5,.85,'#6d8167','#bdcaa6');tree(c,0,-3,1,'#617b60','#9eb591');
    } else if(kind==='hill') {
      ellipse(c,0,11,19,4,'#776e5420');
      shape(c,[[-20,10],[-7,-15],[4,0],[9,-9],[21,12]],'#cac4aa','#8f9277',.9);
      shape(c,[[-7,-15],[-3,9],[3,11],[4,0]],'#e8e1c7',null);
      shape(c,[[9,-9],[12,10],[21,12]],'#dfd7be',null);
      stroke(c,[[-12,4],[-6,7],[-3,6]],'#a09e80',.8);stroke(c,[[8,5],[13,8]],'#aaa487',.8);
    } else if(kind==='ruin') {
      ellipse(c,0,12,18,5,'#a89b7128');shape(c,[[-16,11],[-14,8],[15,8],[17,13]],'#e0d4b6','#9d9476');
      for(const [px,h] of [[-10,19],[3,25]]){shape(c,[[px,8],[px,-h+8],[px+7,-h+8],[px+7,8]],'#ede5cb','#8e896e');stroke(c,[[px+2,-h+11],[px+2,5]],'#c1b596',.8);stroke(c,[[px-2,-h+6],[px+9,-h+6]],'#8e896e',1.6);}
      stroke(c,[[16,-17],[16,-23]],'#b09657',1);stroke(c,[[13,-20],[19,-20]],'#b09657',1);
    } else if(kind==='plain'||kind==='farm') {
      if(kind==='farm')shape(c,[[-19,6],[8,-6],[20,7],[-8,18]],'#d5c99a','#a7986d',.8);
      for(const [px,py] of [[-10,3],[0,-4],[10,6]]) {stroke(c,[[px,py+8],[px,py-6]],kind==='farm'?'#a38c50':'#8fa478',1);stroke(c,[[px,py],[px-4,py-4]],'#9ba87d',1);stroke(c,[[px,py+3],[px+4,py-1]],'#9ba87d',1);}
    } else if(kind==='water') {
      for(const [px,py] of [[-13,-4],[-2,5]]){c.strokeStyle='#8faeb0';c.lineWidth=1;c.beginPath();c.moveTo(px,py);c.quadraticCurveTo(px+7,py+4,px+15,py);c.stroke();}
    } else if(kind==='mine') {
      symbol(c,'hill',0,4,32);stroke(c,[[-10,8],[10,-13]],ink,2);stroke(c,[[0,-14],[9,-15],[16,-8]],ink,2);
    } else if(kind==='academy'||kind==='beacon') {
      shape(c,[[-15,-9],[0,-4],[0,13],[-15,7]],fill,ink);shape(c,[[0,-4],[15,-9],[15,7],[0,13]],'#d6dfcf',ink);
      stroke(c,[[-11,-3],[-4,0]],'#a1ae90',.8);stroke(c,[[4,0],[11,-3]],'#a1ae90',.8);stroke(c,[[0,-13],[0,-20]],ink);stroke(c,[[-4,-17],[4,-17]],ink);
    } else if(kind==='market') {
      house(c,0,13,25,15,'#c6a18a',ink);shape(c,[[-17,-2],[-11,-12],[11,-12],[17,-2]],'#c2ae87',ink);stroke(c,[[-6,-10],[-9,-2],[0,-2],[0,-10],[6,-10],[9,-2]],'#f8f4df',1.5);
    } else if(kind==='scout') {
      stroke(c,[[-7,15],[-4,-16]],ink,1.8);shape(c,[[-4,-16],[15,-10],[-3,-3]],'#c7b174',ink,1.1);stroke(c,[[-12,15],[1,15]],ink,1);
    } else if(kind==='worker') {
      stroke(c,[[-10,15],[9,-13]],'#8c7757',2.4);shape(c,[[4,-11],[11,-19],[17,-14],[10,-5]],'#bac5b2',ink,1.3);stroke(c,[[-13,11],[-6,16]],ink,1.8);
    } else if(kind==='settler') {
      shape(c,[[-13,-6],[12,-6],[15,13],[-14,13]],'#d4bb8e',ink,1.2);stroke(c,[[-6,-6],[-6,-14],[5,-14],[5,-6]],ink,1.8);stroke(c,[[0,-6],[0,13]],ink,1);
    } else if(kind==='archer') {
      c.strokeStyle=ink;c.lineWidth=1.8;c.beginPath();c.moveTo(-5,-16);c.quadraticCurveTo(18,0,-5,16);c.stroke();stroke(c,[[-5,-16],[-1,0],[-5,16]],'#ac9270',1);stroke(c,[[-14,0],[16,0],[10,-5]],ink,1.6);
    } else {
      shape(c,[[-12,15],[8,-14],[13,-18],[12,-11],[-8,17]],'#d1d8c6',ink,1.3);stroke(c,[[-12,4],[-1,12]],'#b29867',2.6);
      if(kind==='guard')shape(c,[[1,4],[14,1],[15,13],[8,19],[0,13]],'#c2cfb5',ink);
    }
    c.restore();
  }
  function draw(c,{state,selected,selectedKind,cursor,aim,zoom,width,height}) {
    c.clearRect(0,0,width,height);c.lineCap='round';c.lineJoin='round';
    const cell=Math.min((width-24)/E.W,(height-24)/E.H)*zoom,totalW=cell*E.W,totalH=cell*E.H,coord=E.xy(cursor);
    const x=zoom===1?(width-totalW)/2:Math.min(12,Math.max(width-totalW-12,width/2-(coord.x+.5)*cell));
    const y=zoom===1?(height-totalH)/2:Math.min(12,Math.max(height-totalH-12,height/2-(coord.y+.5)*cell));
    const seen=E.visible(state,0),known=state.explored[0],u=selectedKind==='unit'?E.unitAt(state,selected):null;
    const moves=new Map(u?.owner===0&&!state.result?E.reachable(state,u).map(v=>[v.tile,v.cost]):[]);
    const attacks=new Set(u?.owner===0&&!state.result?E.attackTargets(state,u).map(v=>v.tile):[]);
    const worked=new Set(selectedKind==='city'&&E.cityAt(state,selected)?.owner===0?E.cityYield(state,E.cityAt(state,selected)).worked:[]);
    const colors={plain:['#e3e8cc','#e8ebd4','#e1e7ce'],forest:['#d7e2ca','#d3dec5','#dbe5d0'],hill:['#e4dfc9','#e8e2ce','#dfdcc5'],water:['#dbe9e6','#d7e6e3','#deebe7']};
    c.save();c.beginPath();c.rect(x,y,totalW,totalH);c.clip();
    c.fillStyle='#eae8db';c.fillRect(x,y,totalW,totalH);
    // Faint pencil contours on blank paper use coordinates only, never hidden terrain.
    for(let j=0;j<12;j++) {const sy=y+j*cell*.9;c.strokeStyle='#b4b6a522';c.lineWidth=.7;c.beginPath();c.moveTo(x,sy);for(let i=0;i<14;i++)c.lineTo(x+i*cell,sy+Math.sin(i*.8+j*.7)*cell*.22);c.stroke();}
    for(let n=0;n<E.W*E.H;n++) {
      const q=E.xy(n),px=x+q.x*cell,py=y+q.y*cell,cx=px+cell/2,cy=py+cell/2;
      if(!known[n]) {if((q.x+q.y)%3===0){stroke(c,[[cx-2,cy],[cx+2,cy]],'#b4b6a557',.6);stroke(c,[[cx,cy-2],[cx,cy+2]],'#b4b6a557',.6);}continue;}
      const tile=state.tiles[n],owner=E.ownerAt(state,n);
      c.fillStyle=colors[tile.terrain][(n*7+state.seed)%3];c.fillRect(px,py,cell+.4,cell+.4);
      c.save();c.globalAlpha=seen[n]?1:.65;
      if(tile.terrain==='water')symbol(c,'water',cx,cy,cell*.65);
      else {
        // Fine grid keeps square movement legible without chopping up the island.
        c.strokeStyle='#82927220';c.lineWidth=.55;c.strokeRect(px,py,cell,cell);
        if(owner!==null){c.fillStyle=owner===0?'#66845d0a':'#a86b5014';c.fillRect(px,py,cell,cell);}
        for(const [dx,dy,edge] of [[-1,0,[[px,py],[px,py+cell]]],[1,0,[[px+cell,py],[px+cell,py+cell]]],[0,-1,[[px,py],[px+cell,py]]],[0,1,[[px,py+cell],[px+cell,py+cell]]]]) {
          const nx=q.x+dx,ny=q.y+dy,b=E.idx(nx,ny);
          if(nx>=0&&nx<E.W&&ny>=0&&ny<E.H&&known[b]&&state.tiles[b].terrain==='water'){stroke(c,edge,'#eee5c8',5);stroke(c,edge,'#9cae9366',.8);}
        }
        if(!E.cityAt(state,n)&&!tile.improvement&&!tile.ruin)symbol(c,tile.terrain,cx,cy+cell*.03,cell*(tile.terrain==='plain'?.44:.82));
      }
      if(tile.improvement)symbol(c,tile.improvement,cx,cy,cell*.76);
      if(tile.ruin)symbol(c,'ruin',cx,cy,cell*.78);
      c.restore();
    }
    // Fog edges are soft scallops of blank paper over the mapped region.
    for(let n=0;n<E.W*E.H;n++)if(!known[n]) {
      const q=E.xy(n),px=x+q.x*cell,py=y+q.y*cell;
      for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]) {
        const nx=q.x+dx,ny=q.y+dy;if(nx<0||nx>=E.W||ny<0||ny>=E.H||!known[E.idx(nx,ny)])continue;
        for(let k=0;k<3;k++){const ax=dx?px+(dx===1?cell:0):px+cell*(k+.5)/3,ay=dy?py+(dy===1?cell:0):py+cell*(k+.5)/3;ellipse(c,ax,ay,dx?cell*.075:cell*.19,dy?cell*.075:cell*.19,'#eae8db');}
      }
    }
    for(let n=0;n<E.W*E.H;n++)if(known[n]) {
      const q=E.xy(n),px=x+q.x*cell,py=y+q.y*cell,cx=px+cell/2,cy=py+cell/2,owner=E.ownerAt(state,n);
      if(owner!==null)for(const b of E.neighbors(n))if(known[b]&&E.ownerAt(state,b)!==owner) {
        const edge=b===n-1?[[px+2,py+2],[px+2,py+cell-2]]:b===n+1?[[px+cell-2,py+2],[px+cell-2,py+cell-2]]:b===n-E.W?[[px+2,py+2],[px+cell-2,py+2]]:[[px+2,py+cell-2],[px+cell-2,py+cell-2]];
        stroke(c,edge,owner===0?'#718b64':'#b2826d',1.2,[cell*.07,cell*.055]);
      }
      if(moves.has(n)){c.fillStyle='#f9fbe54a';c.fillRect(px+2,py+2,cell-4,cell-4);c.strokeStyle='#6e895b';c.lineWidth=1.3;c.setLineDash([3,3]);c.strokeRect(px+3,py+3,cell-6,cell-6);c.setLineDash([]);}
      if(u?.owner===0&&u.kind==='settler'&&E.canFound(state,0,n)&&!E.unitAt(state,n)&&!state.result) {symbol(c,'scout',cx,cy,cell*.35,'#879060','#e3d6a8');}
      const city=seen[n]?E.cityAt(state,n):null,unit=seen[n]?E.unitAt(state,n):null;
      if(city){symbol(c,'city',cx,cy+cell*.02,cell*.85,city.owner===0?'#526b4c':'#9a6851','#fffdf1',city.pop);ellipse(c,px+cell*.18,py+cell*.77,cell*.13,cell*.13,city.owner===0?'#617c54':'#a87861');c.fillStyle='#fffdf1';c.font='600 '+Math.max(8,cell*.18)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(city.pop,px+cell*.18,py+cell*.77);}
      if(unit) {
        const ux=city?px+cell*.75:cx,uy=city?py+cell*.65:cy,us=cell*(city?.52:.74),ink=unit.owner===0?'#4b6848':'#9e624c';
        ellipse(c,ux+1,uy+3,us*.47,us*.45,'#4f63432b');ellipse(c,ux,uy,us*.47,us*.45,unit.owner===0?'#f9f9e9':'#f8ecdb');
        c.strokeStyle=ink;c.lineWidth=1.3;c.beginPath();c.ellipse(ux,uy,us*.47,us*.45,-.06,0,TAU);c.stroke();
        symbol(c,unit.kind,ux,uy,us*.72,ink);if(unit.fortified){stroke(c,[[ux-us*.49,uy+us*.24],[ux-us*.49,uy+us*.48],[ux+us*.49,uy+us*.48],[ux+us*.49,uy+us*.24]],ink,1);}
        stroke(c,[[px+cell*.26,py+cell*.92],[px+cell*.76,py+cell*.92]],'#b5bda3',Math.max(2,cell*.045));stroke(c,[[px+cell*.26,py+cell*.92],[px+cell*(.26+.5*unit.hp/E.UNITS[unit.kind].hp),py+cell*.92]],ink,Math.max(2,cell*.045));
        if(unit.owner===0)for(let j=0;j<E.UNITS[unit.kind].move;j++)ellipse(c,px+cell*(.35+j*.14),py+cell*.12,Math.max(1.3,cell*.032),Math.max(1.3,cell*.032),j<unit.moves?'#547449':'#bdc6ac');
      }
      if(worked.has(n)){ellipse(c,px+cell*.82,py+cell*.17,cell*.07,cell*.07,'#f8f4da');stroke(c,[[px+cell*.78,py+cell*.17],[px+cell*.81,py+cell*.2],[px+cell*.86,py+cell*.13]],'#6b8157',1);}
      if(moves.has(n)&&cell>=29&&!unit){c.fillStyle='#5a764e';c.font='600 '+Math.max(9,cell*.16)+'px sans-serif';c.textAlign='right';c.textBaseline='bottom';c.fillText(moves.get(n),px+cell-6,py+cell-5);}
      if(attacks.has(n)){c.strokeStyle='#b57557';c.lineWidth=2;c.beginPath();c.arc(cx,cy,cell*.42,0,TAU);c.stroke();}
    }
    // Corner brackets preserve legibility of the selected miniature.
    for(const n of new Set([selected,cursor,aim]))if(Number.isInteger(n)) {
      const q=E.xy(n),px=x+q.x*cell+2,py=y+q.y*cell+2,s=cell-4,arm=s*.22,color=n===aim?'#a45e45':n===selected?'#3f6242':'#b29355';
      for(const [ox,oy,dx,dy] of [[0,0,1,1],[s,0,-1,1],[0,s,1,-1],[s,s,-1,-1]])stroke(c,[[px+ox+dx*arm,py+oy],[px+ox,py+oy],[px+ox,py+oy+dy*arm]],color,n===selected?2.6:1.5);
    }
    c.restore();
    c.strokeStyle='#a6b09888';c.lineWidth=1;c.strokeRect(x,y,totalW,totalH);c.strokeStyle='#b5b9a755';c.strokeRect(x-3,y-3,totalW+6,totalH+6);
    return {cell,x,y,width,height};
  }
  window.PocketCivArt=Object.freeze({symbol,draw});
})();
