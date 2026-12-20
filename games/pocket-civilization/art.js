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
  const faces=loadSheet('assets/islander-faces.webp');
  const islanders=loadSheet('assets/islanders.webp');
  function frame(c,sheet,cols,rows,index,x,y,width) {
    if(index===undefined || !sheet.complete || !sheet.naturalWidth)return false;
    const sw=sheet.naturalWidth/cols,sh=sheet.naturalHeight/rows,height=width*sh/sw;
    c.drawImage(sheet,(index%cols)*sw,Math.floor(index/cols)*sh,sw,sh,x-width/2,y-height/2,width,height);
    return true;
  }
  // At overview scale a pencil stroke in the atlas is less than a pixel.
  // These 40-unit silhouettes double as the offline fallback. Cache paths
  // once so panning the map never has to parse them again.
  const cream='#fff4d7',clay='#e9825e',blue='#84a4bf',gold='#ffcd58',bark='#79583e';
  const sketches={
    plain:[
      ['M-15 7Q-7 4 -3 12M15 6Q7 4 3 12','#93ac5c','#78924f'],
      ['M0 -7C-6 -19 -17 -7 -10 -3C-20 2 -11 13 -4 6Q0 17 5 6C15 11 18 1 10 -3C17 -12 4 -18 0 -7Z',cream],
      ['M-5 0a5 5 0 1 0 10 0a5 5 0 1 0 -10 0',gold,null]
    ],
    forest:[
      ['M-10 4V14H-6V3M7 5V14H11V5','#b5895a'],
      ['M-9 8C-18 10 -20 1 -16 -3Q-17 -10 -12 -10C-10 -18 2 -16 2 -8C12 -4 6 10 -9 8Z','#b3c96b','#637e45'],
      ['M8 -14Q12 -11 16 -3L13 -3Q17 3 18 8Q10 10 0 8L5 -2H2Z','#669363','#46664d']
    ],
    hill:[
      ['M-18 10Q-13 -7 -7 -12Q-1 -17 8 10Q-5 12 -18 10Z','#91a7bf','#5f7286'],
      ['M-12 -4Q-6 -20 0 -4L-4 -6L-7 -3Z',cream,null],
      ['M-2 11Q8 -18 17 10Q9 12 -2 11Z','#b0c2ce','#5f7286']
    ],
    ruin:[
      ['M-13 12L-12 -7H-4L-3 12M3 12V1L12 -2V12Z',cream],
      ['M-15 -6L-16 -12L-2 -13V-6ZM-16 10H15V14H-16Z','#eed5ab'],
      ['M9 -16L11 -11L16 -9L11 -7L9 -2L7 -7L2 -9L7 -11Z',gold,'#bc8029']
    ],
    farm:[
      ['M-16 12Q-5 -1 16 6V13H-16Z','#edb245','#b27a34'],
      ['M-8 9Q-2 -3 6 -13',null,'#91672e'],
      ['M-6 5Q-17 1 -11 -9Q-5 -7 -4 -4Q-6 -14 5 -15Q9 -9 4 -6Q9 -10 14 -7Q11 2 -6 5Z',gold,'#a96f27'],
      ['M-4 3L5 -11',null,'#b37a26']
    ],
    mine:[
      ['M-17 11Q-17 -5 -11 -6Q-4 -18 7 -11Q17 -9 17 12Z','#bfb5ac'],
      ['M-10 12L-8 -3H8L11 12Z',bark],
      ['M-12 -1V-6H12V-1Z','#e5a160']
    ],
    academy:[
      ['M-14 12V-4L0 -13L14 -4V12Z',cream],
      ['M-17 -5L0 -16L17 -5L15 -1L0 -10L-15 -1Z',blue,'#506782'],
      ['M0 0Q-6 -4 -10 -2V7Q-4 6 0 9Q5 6 10 7V-2Q5 -4 0 0V8',cream,'#506782']
    ],
    market:[
      ['M-13 -4V12H13V-4M-14 5H14V12H-14Z','#e7ab67'],
      ['M-16 -3L-12 -12H12L16 -3Q13 4 6 -1Q0 4 -6 -1Q-14 3 -16 -3Z',clay],
      ['M-3 -11H3L5 -2Q0 2 -5 -2Z',cream,null]
    ],
    hamlet:[
      ['M-12 12V-3L0 -11L12 -3V12Z',cream],
      ['M-16 -2Q-10 -9 0 -14Q8 -10 16 -2L13 1L0 -7L-13 1Z',clay],
      ['M-3 12V6Q0 0 3 6V12',bark]
    ],
    town:[
      ['M-16 12V0H-6V-9H5V0H16V12Z',cream],
      ['M-17 1L-11 -5L-4 1ZM-8 -8L0 -15L7 -8ZM4 1L10 -5L17 1Z',clay],
      ['M-3 12V5Q0 0 3 5V12M0 -4V-2',bark]
    ],
    capital:[
      ['M-15 12V-6H-7V0H-3V-4H3V0H7V-6H15V12Z',cream],
      ['M-17 -5L-11 -14L-5 -5ZM5 -5L11 -14L17 -5Z',clay],
      ['M-5 12V7Q0 -1 5 7V12','#b17c4b']
    ],
    beacon:[
      ['M-14 0C-14 -16 10 -18 12 0Z',blue],
      ['M-13 0H13V13H-13Z',cream],
      ['M0 -6L13 -15L16 -9L2 -3Z',gold]
    ]
  };
  for(const [name,layers] of Object.entries(sketches)){
    sketches[name]=layers.map(([d,fill,line=bark])=>({path:new Path2D(d),fill,line}));
  }
  function miniature(c,kind,x,y,size,detail) {
    const name=kind==='city'?(detail>=5?'capital':detail>=3?'town':'hamlet'):kind;
    if(!sketches[name])return false;
    if(size>=34&&frame(c,atlas,4,3,frames[name],x,y,size))return true;
    c.save();c.translate(x,y);c.scale(size/40,size/40);
    c.lineJoin=c.lineCap='round';c.lineWidth=Math.max(1.9,36/size);
    for(const {path,fill,line} of sketches[name]){
      if(fill){c.fillStyle=fill;c.fill(path);}
      if(line){c.strokeStyle=line;c.stroke(path);}
    }
    c.restore();return true;
  }
  function stroke(c,points,color,width=1,dash=[]) {
    c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke();c.setLineDash([]);
  }
  function shape(c,points,fill,line='#73826b',width=1) {
    c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();if(fill){c.fillStyle=fill;c.fill();}if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke();}
  }
  function ellipse(c,x,y,rx,ry,fill) {c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();}
  const blades=new Path2D('M-3 6Q-15 1 -12 -4Q-8 -6 -3 6M0 5Q-6 -9 1 -9Q5 -8 0 5M3 6Q8 -7 12 -4Q15 -1 3 6');
  function meadow(c,n,x,y,cell) {
    // Keep most open land quiet. Flowers and tufts stay in place on zoom.
    const flowering=cell>=34&&(n*7%11)<3;
    if(flowering)symbol(c,'plain',x+cell*.12,y-cell*.07,cell*.42);
    c.save();c.translate(x,y);
    const scale=cell/52;
    c.scale(n%2?-scale:scale,scale);
    // Anchor the brush colour and lean to the map index, including on redraw.
    const leaf=['#91a65e','#889d55','#a2aa59'][n%3];
    c.rotate((n*13%7-3)*.055);
    function tuft() {
      ellipse(c,0,6,12,2.5,'#8d893f20');
      c.fillStyle=leaf;c.fill(blades);
      if(cell<30)return;
      c.strokeStyle='#65794299';c.lineWidth=.85;c.stroke(blades);
      stroke(c,[[-9,-2],[-5,3]],'#e5da8b',1.4);
      stroke(c,[[0,-6],[-.8,1]],'#e5e69e',1.4);
      stroke(c,[[9,-2],[6,2]],'#d3de87',1.3);
    }
    if(flowering){
      c.translate(-8,5);c.scale(.68,.68);
    }else if(cell>=34&&n%3===0){
      c.translate(-7,5);c.scale(.74,.74);tuft();
      c.translate(21,-14);c.scale(.7,.7);
    }
    tuft();c.restore();
  }
  const ripples=new Path2D('M-13 -5Q-10 -2 -6 -5T2 -5T10 -5M-6 5Q-3 8 0 5T7 5T14 5');
  function symbol(c,kind,x,y,size,ink='#526d53',fill='#fffdf1',detail=1) {
    if(miniature(c,kind,x,y,size,detail))return;
    c.save();c.translate(x,y);c.scale(size/40,size/40);c.lineCap='round';c.lineJoin='round';
    if(kind==='water') {
      c.strokeStyle='#fffae9';c.lineWidth=Math.max(1.65,40/size);c.stroke(ripples);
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
  function illustration(c,kind,x,y,size,detail=1,compact=false) {
    if(!frame(c,compact?faces:islanders,3,2,people[kind],x,y,size))symbol(c,kind,x,y,size,undefined,undefined,detail);
  }
  function portrait(c,kind,detail=1,enemy=false,compact=false) {
    const w=c.canvas.width,h=c.canvas.height;c.clearRect(0,0,w,h);
    c.save();c.translate(w*.5,h*.5);c.scale(w/320,h/320);
    if(kind==='hidden')compass(c,0,8,125);
    else{
      const person=Object.hasOwn(people,kind);
      ellipse(c,0,0,142,142,enemy?'#f3ddcb':kind==='water'?'#b4d8d4':'#f5e9c9');
      c.setLineDash([4,9]);c.lineWidth=2.5;c.strokeStyle=enemy?'#bf886d':'#c2b389';
      c.beginPath();c.arc(0,0,151,0,TAU);c.stroke();c.setLineDash([]);
      c.beginPath();c.arc(0,0,142,0,TAU);c.clip();
      c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(-160,-160,320,320);
      illustration(c,kind,0,person&&!compact?14:0,person?(compact?266:305):233,detail,compact);
    }
    c.restore();
  }
  function mapOrigin(size,span,focus) {
    if(span<=size-24)return (size-span)/2;
    return Math.min(12,Math.max(size-span-12,size/2-focus));
  }
  function draw(c,{state,selected,selectedKind,cursor,aim,zoom,minCell=0,center,width,height,target=null,hover=null,trail=null}) {
    c.clearRect(0,0,width,height);c.lineCap='round';c.lineJoin='round';
    const fit=Math.min((width-24)/E.W,(height-24)/E.H);
    const cell=Math.max(1,fit*zoom,minCell),totalW=cell*E.W,totalH=cell*E.H,coord=E.xy(cursor);
    const x=mapOrigin(width,totalW,(center?.x??(coord.x+.5))*cell);
    const y=mapOrigin(height,totalH,(center?.y??(coord.y+.5))*cell);
    const seen=E.visible(state,0),known=state.explored[0],u=selectedKind==='unit'?E.unitAt(state,selected):null;
    const moves=new Map(u?.owner===0&&!state.result?E.reachable(state,u).filter(v=>!E.cityAt(state,v.tile)).map(v=>[v.tile,v.cost]):[]);
    const attacks=new Set(u?.owner===0&&!state.result?E.attackTargets(state,u).map(v=>v.tile):[]);
    const worked=new Set(selectedKind==='city'&&E.cityAt(state,selected)?.owner===0?E.cityYield(state,E.cityAt(state,selected)).worked:[]);
    const colors={plain:['#f4eab7','#f6ecc0','#f1e8b2'],forest:['#e0e9bf','#e6edc9','#e2ebc3'],hill:['#f2e7d1','#f6ecd6','#efe6d2'],water:['#98ccc4','#a5d4c9','#9ed0c9']};
    c.save();c.beginPath();c.rect(x,y,totalW,totalH);c.clip();
    c.fillStyle='#faf2df';c.fillRect(x,y,totalW,totalH);
    // Empty notebook squares depend only on coordinates, never hidden terrain.
    for(let j=1;j<E.H;j++)stroke(c,[[x,y+j*cell],[x+totalW,y+j*cell+.25]],'#adac8c4a',.8);
    for(let i=1;i<E.W;i++)stroke(c,[[x+i*cell,y],[x+i*cell-.25,y+totalH]],'#adac8c4a',.8);
    c.save();c.globalAlpha=.65;
    const roseX=x+totalW*(zoom>1?.70:.77),roseY=y+totalH*.49;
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
        symbol(c,'water',cx,cy,cell*.94);
      }
      else {
        // Fine grid keeps square movement legible without chopping up the island.
        c.strokeStyle='#82725356';c.lineWidth=.65;c.strokeRect(px,py,cell,cell);
        if(owner!==null){c.fillStyle=owner===0?'#66845d0a':'#a86b5014';c.fillRect(px,py,cell,cell);}
        for(const [dx,dy,edge] of [[-1,0,[[px,py],[px,py+cell]]],[1,0,[[px+cell,py],[px+cell,py+cell]]],[0,-1,[[px,py],[px+cell,py]]],[0,1,[[px,py+cell],[px+cell,py+cell]]]]) {
          const nx=q.x+dx,ny=q.y+dy,b=E.idx(nx,ny);
          if(nx>=0&&nx<E.W&&ny>=0&&ny<E.H&&known[b]&&state.tiles[b].terrain==='water'){
            stroke(c,edge,'#d4e2d94d',Math.max(6,cell*.13));stroke(c,edge,'#f4eed9',Math.max(2,cell*.055));stroke(c,edge,'#9aab8760',.8);
            const inset=edge.map(([ex,ey])=>[ex+dx*cell*.10,ey+dy*cell*.10]);stroke(c,inset,'#f6f7e9a8',.9);
          }
        }
        if(!E.cityAt(state,n)&&!tile.improvement&&!tile.ruin) {
          if(tile.terrain==='plain')meadow(c,n,cx,cy,cell);
          else symbol(c,tile.terrain,cx,cy,cell*.88);
        }
      }
      if(tile.improvement)symbol(c,tile.improvement,cx,cy,cell*.92);
      if(tile.ruin)symbol(c,'ruin',cx,cy,cell*.92);
      c.restore();
    }
    // Fog edges are soft scallops of blank paper over the mapped region.
    for(let n=0;n<E.W*E.H;n++)if(!known[n]) {
      const q=E.xy(n),px=x+q.x*cell,py=y+q.y*cell;
      for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]) {
        const nx=q.x+dx,ny=q.y+dy;if(nx<0||nx>=E.W||ny<0||ny>=E.H||!known[E.idx(nx,ny)])continue;
        for(let k=0;k<5;k++){const ax=dx?px+(dx===1?cell:0):px+cell*(k+.5)/5,ay=dy?py+(dy===1?cell:0):py+cell*(k+.5)/5;ellipse(c,ax,ay,dx?cell*.035:cell*.11,dy?cell*.035:cell*.11,'#faf2df');}
      }
    }
    for(let n=0;n<E.W*E.H;n++)if(known[n]) {
      const q=E.xy(n),px=x+q.x*cell,py=y+q.y*cell,cx=px+cell/2,cy=py+cell/2,owner=E.ownerAt(state,n);
      if(owner!==null)for(const b of E.neighbors(n))if(known[b]&&E.ownerAt(state,b)!==owner) {
        const edge=b===n-1?[[px+2,py+2],[px+2,py+cell-2]]:b===n+1?[[px+cell-2,py+2],[px+cell-2,py+cell-2]]:b===n-E.W?[[px+2,py+2],[px+cell-2,py+2]]:[[px+2,py+cell-2],[px+cell-2,py+cell-2]];
        stroke(c,edge,owner===0?'#718b64':'#b2826d',1.2,[cell*.07,cell*.055]);
      }
      if(moves.has(n)){
        const inset=Math.max(1.4,cell*.048),inside=cell-2*inset;
        c.fillStyle=n===hover?'#89ba70a1':'#adcf8168';
        c.strokeStyle=n===hover?'#416b3d':'#77915c';c.lineWidth=Math.min(1.8,cell/25);
        c.beginPath();c.roundRect(px+inset,py+inset,inside,inside,cell*.108);c.fill();c.stroke();
      }
      if(u?.owner===0&&u.kind==='settler'&&E.canFound(state,0,n)&&!E.unitAt(state,n)&&!state.result) {symbol(c,'scout',cx,cy,cell*.35,'#879060','#e3d6a8');}
      const city=seen[n]?E.cityAt(state,n):null,unit=seen[n]?E.unitAt(state,n):null;
      if(city){
        const cityInk=city.owner===0?'#54704f':'#a2634a';
        symbol(c,'city',cx,cy,cell*.93,cityInk,'#fffdf1',city.pop);
        stroke(c,[[px+cell*.67,py+cell*.32],[px+cell*.67,py+cell*.06]],cityInk,Math.max(1,cell*.026));
        shape(c,[[px+cell*.67,py+cell*.06],[px+cell*.89,py+cell*.13],[px+cell*.67,py+cell*.21]],cityInk,null);
        const badge=Math.max(4.5,cell*.135),bx=px+Math.max(badge,cell*.18),by=py+Math.min(cell-badge,cell*.79);
        ellipse(c,bx,by,badge,badge,cityInk);c.fillStyle='#fffdf1';c.font='600 '+Math.max(8,cell*.18)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(city.pop,bx,by);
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
        // Leave room for the outline, especially near the pointed base of a shield.
        if(us<17||!frame(c,faces,3,2,people[unit.kind],ux,uy-us*.01,us*(unit.owner===0?.86:.78))){
          symbol(c,unit.kind,ux,uy,us*.74,ink);
        }
        c.restore();
        if(unit.fortified){stroke(c,[[ux-us*.49,uy+us*.24],[ux-us*.49,uy+us*.48],[ux+us*.49,uy+us*.48],[ux+us*.49,uy+us*.24]],ink,1);}
        stroke(c,[[px+cell*.26,py+cell*.92],[px+cell*.76,py+cell*.92]],'#b5bda3',Math.max(2,cell*.045));stroke(c,[[px+cell*.26,py+cell*.92],[px+cell*(.26+.5*unit.hp/E.UNITS[unit.kind].hp),py+cell*.92]],ink,Math.max(2,cell*.045));
        if(unit.owner===0)for(let j=0;j<E.UNITS[unit.kind].move;j++)ellipse(c,px+cell*(.35+j*.14),py+cell*.12,Math.max(1.3,cell*.032),Math.max(1.3,cell*.032),j<unit.moves?'#547449':'#bdc6ac');
      }
      if(worked.has(n)){ellipse(c,px+cell*.82,py+cell*.17,cell*.07,cell*.07,'#f8f4da');stroke(c,[[px+cell*.78,py+cell*.17],[px+cell*.81,py+cell*.2],[px+cell*.86,py+cell*.13]],'#6b8157',1);}
      if(moves.has(n)&&cell>=29&&!unit&&(moves.get(n)>1||hover===n)){
        const size=Math.min(16,cell*.30),bx=px+cell-size*.78,by=py+cell-size*.78;
        ellipse(c,bx,by,size*.5,size*.5,'#52734a');
        c.fillStyle='#fffbee';c.font='bold '+Math.max(8,size*.72)+'px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(moves.get(n),bx,by+.3);
      }
      if(attacks.has(n)){c.strokeStyle='#b57557';c.lineWidth=2;c.beginPath();c.arc(cx,cy,cell*.42,0,TAU);c.stroke();}
    }
    // Both pointer previews and the suggested marker follow legal orthogonal steps.
    const goal=moves.has(hover)?hover:target;
    if(goal!==null && moves.has(goal)){
      const centerOf=n=>[x+(n%E.W+.5)*cell,y+(Math.floor(n/E.W)+.5)*cell];
      const path=[u.tile,...E.routeTo(state,u,goal)].map(centerOf);
      const [gx,gy]=path.at(-1),[ax,ay]=path.at(-2);
      if(state.tiles[goal].ruin || state.tiles[goal].terrain!=='plain'){
        path[path.length-1]=[gx+(ax-gx)*.37,gy+(ay-gy)*.37];
      }
      path[0]=path[0].map((v,i)=>v+(path[1][i]-v)*.38);
      const width=Math.max(1.8,cell*.055);
      stroke(c,path,'#fff9df',width*1.85);
      stroke(c,path,'#436b46',width,[cell*.04,cell*.107]);
      c.save();c.translate(...path.at(-1));c.rotate(Math.atan2(gy-ay,gx-ax));c.scale(cell/50,cell/50);
      shape(c,[[-6,-9],[9,0],[-6,9],[-3,0]],'#41673a','#fffbe4',2);c.restore();
      c.strokeStyle='#3d7142';c.lineWidth=Math.max(2,cell*.05);
      c.beginPath();c.roundRect(gx-cell*.45,gy-cell*.45,cell*.90,cell*.90,cell*.11);c.stroke();
    }
    if(trail){
      c.save();c.globalAlpha=trail.opacity;
      const path=trail.route.map(n=>[x+(n%E.W+.5)*cell,y+(Math.floor(n/E.W)+.5)*cell]);
      const last=path.at(-1);
      path[path.length-1]=last.map((v,i)=>v+(path.at(-2)[i]-v)*.44);
      stroke(c,path,'#87673c',Math.max(2,cell*.055),[cell*.03,cell*.11]);
      c.strokeStyle='#c18238';c.lineWidth=cell*.046;
      c.beginPath();c.arc(...last,cell*(.46+.2*(1-trail.opacity)),0,TAU);c.stroke();c.restore();
    }
    // Corner brackets preserve legibility of the selected miniature.
    for(const n of new Set([selected,cursor,aim]))if(Number.isInteger(n)) {
      const q=E.xy(n),px=x+q.x*cell+1,py=y+q.y*cell+1,s=cell-2,arm=s*.18,color=n===aim?'#a45e45':n===selected?'#3f6242':'#b29355';
      const weight=n===selected?Math.min(2.6,cell*.09):1.5;
      for(const [ox,oy,dx,dy] of [[0,0,1,1],[s,0,-1,1],[0,s,1,-1],[s,s,-1,-1]])stroke(c,[[px+ox+dx*arm,py+oy],[px+ox,py+oy],[px+ox,py+oy+dy*arm]],color,weight);
    }
    c.save();c.globalAlpha=.3;c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(x,y,totalW,totalH);c.restore();
    c.restore();
    c.strokeStyle='#aa9d80';c.lineWidth=1;c.strokeRect(x,y,totalW,totalH);
    c.strokeStyle='#d0c4a8';c.lineWidth=.7;c.strokeRect(x-2.5,y-2.5,totalW+5,totalH+5);
    if(zoom===1&&cell>=27) {
      c.font='10px Georgia';c.fillStyle='#827557';c.textAlign='center';c.textBaseline='middle';
      for(let col=0;col<E.W;col++)c.fillText(String.fromCharCode(65+col),x+(col+.5)*cell,y-7);
      for(let row=0;row<E.H;row++)c.fillText(row+1,x-8,y+(row+.5)*cell);
    }
    return {cell,x,y,width,height};
  }
  window.PocketCivArt=Object.freeze({symbol,illustration,draw,portrait,get ready(){return [atlas,faces,islanders].every(sheet=>sheet.complete&&sheet.naturalWidth);}});
})();
