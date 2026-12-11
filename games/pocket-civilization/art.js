/* Boopland paper sketch edition. Decoration never reads an unexplored tile. */
(() => {
  'use strict';
  const E=window.PocketCiv,TAU=Math.PI*2;
  // The atlas is local, optional, and presentation-only. Pencil primitives remain
  // available while it decodes, or if the file cannot be loaded offline.
  const frames={plain:0,forest:1,hill:2,ruin:3,farm:4,mine:5,academy:6,market:7,hamlet:8,town:9,capital:10,beacon:11};
  const people={scout:0,worker:1,settler:2,warrior:3,archer:4,guard:5};
  function loadSheet(file) {
    const sheet=new Image();
    sheet.decoding='async';
    sheet.onload=()=>window.dispatchEvent(new Event('pocketciv:artready'));
    sheet.src=file;
    return sheet;
  }
  const atlas=loadSheet('assets/island-tiles.webp');
  const islanders=loadSheet('assets/islanders.webp');
  function frame(c,sheet,cols,rows,index,x,y,width) {
    if(index===undefined || !sheet.complete || !sheet.naturalWidth)return false;
    const sw=sheet.naturalWidth/cols,sh=sheet.naturalHeight/rows,height=width*sh/sw;
    c.drawImage(sheet,(index%cols)*sw,Math.floor(index/cols)*sh,sw,sh,x-width/2,y-height/2,width,height);
    return true;
  }
  function miniature(c,kind,x,y,size,detail=1) {
    const name=kind==='city'?(detail>=5?'capital':detail>=3?'town':'hamlet'):kind;
    return frame(c,atlas,4,3,frames[name],x,y,size);
  }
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
    if(miniature(c,kind,x,y,size,detail))return;
    if(['hamlet','town','capital'].includes(kind)){detail=kind==='capital'?5:kind==='town'?3:1;kind='city';}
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
  const grain=document.createElement('canvas');grain.width=grain.height=144;
  const grainContext=grain.getContext('2d');
  for(let i=0;i<1900;i++) {
    const gx=(i*67+i*i*13)%144,gy=(i*43+Math.floor(i/9)*17)%144;
    grainContext.fillStyle=i%3?'#626d5014':'#ffffff70';grainContext.fillRect(gx,gy,i%7===0?2:1,1);
  }
  function compass(c,x,y,r) {
    c.save();c.translate(x,y);c.scale(r,r);c.lineWidth=.014;
    for(const radius of [.69,.76]){
      c.beginPath();c.arc(0,0,radius,0,TAU);c.strokeStyle='#ab9b78';c.stroke();
    }
    for(let i=0;i<32;i++){
      c.save();c.rotate(i*TAU/32);stroke(c,[[0,-.76],[0,i%4===0?-.85:-.8]],'#9f916e',.015);c.restore();
    }
    for(let i=0;i<8;i++){
      c.save();c.rotate(i*TAU/8);const len=i%2?.47:.95;
      shape(c,[[0,-len],[-.11,-.1],[0,0]],i===0?'#aa765a':'#a9b09a','#8d927b',.012);
      shape(c,[[0,-len],[.11,-.1],[0,0]],'#fbf4db','#8d927b',.012);c.restore();
    }
    ellipse(c,0,0,.055,.055,'#9b8964');
    c.fillStyle='#8b8066';c.textAlign='center';c.textBaseline='bottom';c.font='.24px Georgia';c.fillText('N',0,-1.02);c.restore();
  }
  function illustration(c,kind,x,y,size,detail=1) {
    if(!frame(c,islanders,3,2,people[kind],x,y,size))symbol(c,kind,x,y,size,undefined,undefined,detail);
  }
  function portrait(c,kind,detail=1,enemy=false) {
    const w=c.canvas.width,h=c.canvas.height;c.clearRect(0,0,w,h);
    c.save();c.scale(w/536,h/208);c.fillStyle='#faf3e1';c.fillRect(0,0,536,208);
    if(kind==='hidden'){
      compass(c,268,111,67);
    }else{
      ellipse(c,407,48,24,24,'#efd3a0');
      c.beginPath();c.moveTo(0,139);c.bezierCurveTo(85,130,132,62,236,108);c.bezierCurveTo(342,154,402,55,536,90);
      c.lineTo(536,208);c.lineTo(0,208);c.fillStyle='#dce4d4';c.fill();
      c.beginPath();c.moveTo(0,163);c.bezierCurveTo(121,99,189,160,300,143);c.bezierCurveTo(416,124,443,112,536,129);
      c.lineTo(536,208);c.lineTo(0,208);c.fillStyle=kind==='water'?'#b9d1cd':'#c7d2ad';c.fill();
      c.beginPath();c.moveTo(0,180);c.bezierCurveTo(167,144,331,190,536,147);c.lineTo(536,208);c.lineTo(0,208);
      c.fillStyle=kind==='water'?'#d1e2dd':'#e9dfbf';c.fill();
      if(people[kind]!==undefined){
        symbol(c,'hill',420,123,83);illustration(c,kind,255,114,229);
      }else{
        if(kind==='city'){symbol(c,'forest',119,132,100);symbol(c,'plain',414,168,75);}
        illustration(c,kind,268,117,211,detail);
      }
      if(enemy){shape(c,[[17,0],[39,0],[39,36],[28,28],[17,36]],'#af775d','#916c53',1);}
    }
    c.globalAlpha=.28;c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,536,208);c.restore();
  }
  function mapOrigin(size,span,focus) {
    if(span<=size-24)return (size-span)/2;
    return Math.min(12,Math.max(size-span-12,size/2-focus));
  }
  function draw(c,{state,selected,selectedKind,cursor,aim,zoom,minCell=0,center,width,height}) {
    c.clearRect(0,0,width,height);c.lineCap='round';c.lineJoin='round';
    const fit=Math.min((width-24)/E.W,(height-24)/E.H);
    const cell=Math.max(1,fit*zoom,minCell),totalW=cell*E.W,totalH=cell*E.H,coord=E.xy(cursor);
    const x=mapOrigin(width,totalW,(center?.x??(coord.x+.5))*cell);
    const y=mapOrigin(height,totalH,(center?.y??(coord.y+.5))*cell);
    const seen=E.visible(state,0),known=state.explored[0],u=selectedKind==='unit'?E.unitAt(state,selected):null;
    const moves=new Map(u?.owner===0&&!state.result?E.reachable(state,u).map(v=>[v.tile,v.cost]):[]);
    const attacks=new Set(u?.owner===0&&!state.result?E.attackTargets(state,u).map(v=>v.tile):[]);
    const worked=new Set(selectedKind==='city'&&E.cityAt(state,selected)?.owner===0?E.cityYield(state,E.cityAt(state,selected)).worked:[]);
    const colors={plain:['#e8ebce','#f0edd3','#e4e8c9'],forest:['#d5dfbd','#e0e5c8','#d4dec2'],hill:['#e8ddc5','#eee4cd','#e5dcc5'],water:['#c2d9d6','#c8dad7','#c0d6d2']};
    c.save();c.beginPath();c.rect(x,y,totalW,totalH);c.clip();
    c.fillStyle='#f6efdd';c.fillRect(x,y,totalW,totalH);
    // Empty notebook squares depend only on coordinates, never hidden terrain.
    for(let j=1;j<E.H;j++)stroke(c,[[x,y+j*cell],[x+totalW,y+j*cell+.25]],'#bec8b329',.6);
    for(let i=1;i<E.W;i++)stroke(c,[[x+i*cell,y],[x+i*cell-.25,y+totalH]],'#bec8b329',.6);
    c.save();c.globalAlpha=.46;
    const roseX=x+totalW*.77,roseY=y+totalH*.49;
    for(let i=0;i<8;i++){
      const angle=(i+.5)*TAU/8;
      stroke(c,[[roseX,roseY],[roseX+Math.cos(angle)*totalW,roseY+Math.sin(angle)*totalW]],'#c1b393',.65,[3,5]);
    }
    compass(c,roseX,roseY,Math.min(totalW*.09,totalH*.15));c.restore();
    for(let n=0;n<E.W*E.H;n++) {
      const q=E.xy(n),px=x+q.x*cell,py=y+q.y*cell,cx=px+cell/2,cy=py+cell/2;
      if(!known[n]) {if((q.x+q.y)%3===0){stroke(c,[[cx-2,cy],[cx+2,cy]],'#b4b6a557',.6);stroke(c,[[cx,cy-2],[cx,cy+2]],'#b4b6a557',.6);}continue;}
      const tile=state.tiles[n],owner=E.ownerAt(state,n);
      const paperColor=colors[tile.terrain][(n*7+state.seed)%3];
      shape(c,[[px+.6,py+1],[px+cell-.5,py+.4],[px+cell-.1,py+cell-.7],[px+.3,py+cell-.2]],paperColor,null);
      c.save();c.globalAlpha=seen[n]?1:.65;
      if(tile.terrain==='water') {
        for(let wave=0;wave<3;wave++) {
          const wx=px+cell*(.1+((n+wave)%3)*.08),wy=py+cell*(.22+wave*.28);
          c.beginPath();c.moveTo(wx,wy);c.bezierCurveTo(wx+cell*.16,wy+cell*.055,wx+cell*.32,wy-cell*.04,wx+cell*.52,wy);
          c.strokeStyle=wave===1?'#f6faf1a6':'#7daba971';c.lineWidth=wave===1?1.2:.7;c.stroke();
        }
      }
      else {
        // Fine grid keeps square movement legible without chopping up the island.
        c.strokeStyle='#82927227';c.lineWidth=.65;c.strokeRect(px,py,cell,cell);
        if(owner!==null){c.fillStyle=owner===0?'#66845d0a':'#a86b5014';c.fillRect(px,py,cell,cell);}
        for(const [dx,dy,edge] of [[-1,0,[[px,py],[px,py+cell]]],[1,0,[[px+cell,py],[px+cell,py+cell]]],[0,-1,[[px,py],[px+cell,py]]],[0,1,[[px,py+cell],[px+cell,py+cell]]]]) {
          const nx=q.x+dx,ny=q.y+dy,b=E.idx(nx,ny);
          if(nx>=0&&nx<E.W&&ny>=0&&ny<E.H&&known[b]&&state.tiles[b].terrain==='water'){
            stroke(c,edge,'#d4e2d94d',Math.max(6,cell*.13));stroke(c,edge,'#f4eed9',Math.max(2,cell*.055));stroke(c,edge,'#9aab8760',.8);
            const inset=edge.map(([ex,ey])=>[ex+dx*cell*.10,ey+dy*cell*.10]);stroke(c,inset,'#f6f7e9a8',.9);
          }
        }
        if(!E.cityAt(state,n)&&!tile.improvement&&!tile.ruin) {
          if(tile.terrain==='plain') {
            // Coordinate-based variations avoid stamping the same meadow in rows.
            c.save();c.translate(cx+cell*((n*7%5)-2)*.035,cy+cell*((n*3%5)-2)*.025);c.scale(n%2?-1:1,1);
            symbol(c,'plain',0,0,cell*(.44+(n*11%4)*.10));c.restore();
          } else symbol(c,tile.terrain,cx,cy+cell*.02,cell*.96);
        }
      }
      if(tile.improvement)symbol(c,tile.improvement,cx,cy,cell*.96);
      if(tile.ruin)symbol(c,'ruin',cx,cy,cell*.96);
      c.restore();
    }
    // Fog edges are soft scallops of blank paper over the mapped region.
    for(let n=0;n<E.W*E.H;n++)if(!known[n]) {
      const q=E.xy(n),px=x+q.x*cell,py=y+q.y*cell;
      for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]) {
        const nx=q.x+dx,ny=q.y+dy;if(nx<0||nx>=E.W||ny<0||ny>=E.H||!known[E.idx(nx,ny)])continue;
        for(let k=0;k<5;k++){const ax=dx?px+(dx===1?cell:0):px+cell*(k+.5)/5,ay=dy?py+(dy===1?cell:0):py+cell*(k+.5)/5;ellipse(c,ax,ay,dx?cell*.035:cell*.11,dy?cell*.035:cell*.11,'#f6efdd');}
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
      if(city){
        const cityInk=city.owner===0?'#54704f':'#a2634a';
        symbol(c,'city',cx,cy,cell*1.02,cityInk,'#fffdf1',city.pop);
        stroke(c,[[px+cell*.8,py+cell*.32],[px+cell*.8,py+cell*.05]],cityInk,1);
        shape(c,[[px+cell*.8,py+cell*.05],[px+cell*.99,py+cell*.11],[px+cell*.8,py+cell*.18]],cityInk,null);
        ellipse(c,px+cell*.18,py+cell*.79,cell*.13,cell*.13,cityInk);c.fillStyle='#fffdf1';c.font='600 '+Math.max(8,cell*.18)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(city.pop,px+cell*.18,py+cell*.79);
      }
      if(unit) {
        const ux=city?px+cell*.76:cx,uy=city?py+cell*.67:py+cell*.54,us=cell*(city?.48:.8),ink=unit.owner===0?'#405f4e':'#9e624c';
        ellipse(c,ux+1,uy+2,us*.47,us*.45,'#4f634315');
        c.beginPath();
        if(unit.owner===0)c.ellipse(ux,uy,us*.47,us*.45,-.06,0,TAU);
        else{
          c.moveTo(ux,uy-us*.49);c.lineTo(ux+us*.45,uy-us*.32);c.lineTo(ux+us*.43,uy+us*.2);
          c.lineTo(ux,uy+us*.49);c.lineTo(ux-us*.43,uy+us*.2);c.lineTo(ux-us*.45,uy-us*.32);c.closePath();
        }
        c.fillStyle=unit.owner===0?'#fff9e8':'#f1d7bc';c.fill();
        c.strokeStyle=ink;c.lineWidth=1.5;c.stroke();
        c.save();c.clip();
        if(us<24||!frame(c,islanders,3,2,people[unit.kind],ux,uy+us*.03,us*1.04)){
          symbol(c,unit.kind,ux,uy,us*.74,ink);
        }
        c.restore();
        if(unit.fortified){stroke(c,[[ux-us*.49,uy+us*.24],[ux-us*.49,uy+us*.48],[ux+us*.49,uy+us*.48],[ux+us*.49,uy+us*.24]],ink,1);}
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
    c.save();c.globalAlpha=.3;c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(x,y,totalW,totalH);c.restore();
    c.restore();
    c.strokeStyle='#aa9d80';c.lineWidth=1;c.strokeRect(x,y,totalW,totalH);
    c.strokeStyle='#d0c4a8';c.lineWidth=.7;c.strokeRect(x-2.5,y-2.5,totalW+5,totalH+5);
    if(zoom===1&&cell>=27) {
      c.font='8px Georgia';c.fillStyle='#8d9279';c.textAlign='center';c.textBaseline='middle';
      for(let col=0;col<E.W;col++)c.fillText(String.fromCharCode(65+col),x+(col+.5)*cell,y-7);
      for(let row=0;row<E.H;row++)c.fillText(row+1,x-8,y+(row+.5)*cell);
    }
    return {cell,x,y,width,height};
  }
  window.PocketCivArt=Object.freeze({symbol,illustration,draw,portrait,get ready(){return !!(atlas.complete&&atlas.naturalWidth&&islanders.complete&&islanders.naturalWidth);}});
})();
