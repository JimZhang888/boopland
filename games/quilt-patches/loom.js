// Eight cells per side. A patch stores its footprint separately from the fabric.
const Loom = (() => {
  const shapes = ['1','11','1/1','111','1/1/1','11/11','11/1','11/01','1/11','01/11',
    '1111','1/1/1/1','111/010','010/111','10/11/10','01/11/01','111/1','111/001',
    '1/1/11','01/01/11','110/011','011/110','10/11/01','01/11/10','111/111','11/11/11',
    '111/010/010','101/111','100/100/111','010/111/010','111/111/111','11111','1/1/1/1/1']
    .map((s,id) => {
      const rows=s.split('/'), cells=[];
      rows.forEach((row,y)=>[...row].forEach((v,x)=>{ if(+v) cells.push(y*8+x) }));
      return {id,cells,w:Math.max(...rows.map(r=>r.length)),h:rows.length};
    });

  // Keep the original deal pool and IDs. Append the missing quarter-turns
  // for re-cut pieces only, so existing saved boards and seeds stay valid.
  const turns=[];
  for(const shape of shapes){
    const cells=shape.cells.map(k=>(k%8)*8+shape.h-1-(k>>3)).sort((a,b)=>a-b);
    let id=shapes.findIndex(p=>p.w===shape.h&&p.h===shape.w&&String(p.cells)===String(cells));
    if(id<0){
      id=shapes.length;shapes.push({id,cells,w:shape.h,h:shape.w});
    }
    turns[shape.id]=id;
  }
  function rotations(s,p){
    if(!p||!s.swaps)return [];
    const options=[];
    for(let d=90,id=turns[p.id];d<=270&&id!==p.id;d+=90,id=turns[id]){
      const count=positions(s.board,id).length;
      if(count)options.push({id,d,count});
    }
    return options;
  }
  function rotate(s,j,id){
    const p=s.tray[j];
    if(!rotations(s,p).some(o=>o.id===id))return false;
    p.id=id;s.swaps--;return true;
  }

  // Each row is a small piece of embroidery. Capital letters mark double stitches,
  // dashes and bars must be picked up by a seam in that direction.
  const patterns=[
    '000400/000400/000400/111411/000400/000400',
    '01/1111/01',
    '0110/1001/0110',
    '01010/11111/01110/00100',
    '002/0222/22022/002/002',
    '03/333/03/0304/043/03',
    '1...1/11.11/0111/11.11/1...1',
    '004/0404/40004/0404/004',
    '02.2/0222/02B2/002/002',
    '001/0111/11A11/001/001/0111',
    '03030/03330/3.C.3/30003/0333',
    '0004/0044/04.D4/40004/04.D4/0044/0004',
    '001/01A1/1.A.1/01A1/001',
    '02.2/2...2/2.B.2/0202/002/002/0222',
    '0--0/|00|/|00|/0--0',
    '00|/0-3-/|.3.|/0-3-/00|',
    '0|-|/1...1/-010-/1...1/0|-|',
    '001/01|1/1-1-1/00|/01|1/10001',
    '0-2-0/|0B0|/2...2/02|2/0-2-0',
    '3..|..3/03.|.3/003C3/0--3--/003C3/03.|.3/3..|..3',
    '0|...|/0D---D/4..4..4/4..|..4/0D---D/0|...|',
    '01...1/1.|.|.1/1.A-A.1/011-11/001|1/0001',
    '0002/00-2-/0|.B.|/2B222B2/0|.B.|/00-2-/0002',
    '1..|..1/.A---A./.-.1.-./|1.A.1|/.-.1.-./.A---A./1..|..1'
  ].map(str=>{
    const rows=str.split('/'), w=Math.max(...rows.map(r=>r.length));
    const pixels=Array(64).fill(0), goals=pixels.slice();
    rows.forEach((r,y)=>[...r].forEach((v,x)=>{
      if(v==='0'||v==='.')return;
      const i=(y+Math.floor((8-rows.length)/2))*8+x+Math.floor((8-w)/2);
      pixels[i]=Number(v)||'ABCD'.indexOf(v)+1||5;
      goals[i]=v==='-'?3:v==='|'?4:/[A-D]/.test(v)?2:1;
    }));
    return {pixels,goals};
  });
  const seeds=[984,1799,2606,3417,4250,5039,5852,6663,7472,8283,9094,9906,10716,11528,12340,13149,13961,14771,15583,16395,17207,18016,18828,19638];
  const limits=[4,9,12,13,15,16,18,18,19,20,22,23,23,24,24,25,27,27,30,32,34,35,37,40];
  const rand=s=>((s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0)/4294967296);
  const pick=(s,list)=>list[Math.floor(rand(s)*list.length)];
  const patch=(id,c)=>({id,c});
  function start(level=0,seed=Date.now()>>>0,remix=false) {
    const intro=level<2, variant=level%4;
    const s={level,seed:level?seeds[level-1]:seed,board:[],tray:[],goals:level?patterns[level-1].goals.slice():Array(64).fill(0),
      score:0,lines:0,moves:0,chain:0,peak:0,cross:0,charge:0,swaps:2};
    const map=intro?['00005000','00044000','03304000','00302066','33500222','11553300','00003000','00003300']:
      [
        ['01100440','01000400','55033000','00003022','00333320','60300100','66001105','00005505'],
        ['40000111','44000100','02033004','02230044','50003300','55103366','01100060','00022000'],
        ['00011000','00440030','20400333','22050000','00055500','00100400','66110440','06000022'],
        ['33000100','03001100','01103300','11000304','50022304','55002044','00066000','00440000']
      ][variant];
    for(let i=0;i<64;i++){
      let x=i%8,y=i>>3;
      if(!intro) {
        if(level&4)x=7-x;
        if(level&8)y=7-y;
        if(level&16)[x,y]=[y,x];
      }
      const c=+map[y][x];
      s.board.push(c&&!intro?(c+level)%6+1:c);
    }
    s.stitches=s.board.map((v,i)=>intro?
      [4,11,18,28,30,33,38,40,43,53,60].includes(i):((i%8)+(i>>3)*2+v)%3===1);
    if(intro){
      s.tray=[patch(1,1),patch(6,4),patch(5,2)];
      s.first=35;
      if(!level&&remix){
        const mirror=rand(s)<.5,flip=rand(s)<.5,dye=1+Math.floor(rand(s)*5);
        const mapIndex=i=>(mirror?7-i%8:i%8)+(flip?7-(i>>3):i>>3)*8;
        s.board=s.board.map((_,i)=>{const v=s.board[mapIndex(i)];return v?(v+dye-1)%6+1:0});
        s.stitches=s.stitches.map((_,i)=>s.stitches[mapIndex(i)]);
        s.first=flip?27:35;
        s.tray=[patch(1,dye+1),patch(pick(s,[6,7,8,9]),(dye+3)%6+1),patch(pick(s,[2,4,5]),(dye+1)%6+1)];
      }
    }
    else deal(s);
    return s;
  }

  function fits(board,id,x,y) {
    const p=shapes[id];
    return x>=0 && y>=0 && x+p.w<=8 && y+p.h<=8 && p.cells.every(k=>!board[k+y*8+x]);
  }
  function positions(board,id) {
    const p=shapes[id],out=[];
    for(let y=0;y<=8-p.h;y++)for(let x=0;x<=8-p.w;x++)if(fits(board,id,x,y))out.push(y*8+x);
    return out;
  }
  function possible(board,id){
    const p=shapes[id];
    for(let y=0;y<=8-p.h;y++)for(let x=0;x<=8-p.w;x++)if(fits(board,id,x,y))return true;
    return false;
  }
  function simulate(s,p,i) {
    const b=s.board.slice(), goals=s.goals.slice(), rows=[],cols=[],removed=[], hits=[];
    for(const k of shapes[p.id].cells)b[k+i]=p.c;
    for(let a=0;a<8;a++){
      let row=true,col=true;
      for(let j=0;j<8;j++){if(!b[a*8+j])row=false;if(!b[j*8+a])col=false}
      if(row)rows.push(a);
      if(col)cols.push(a);
    }
    const n=rows.length+cols.length, cross=rows.length>0&&cols.length>0;
    if(n) for(let j=0;j<64;j++){
      const r=rows.includes(j>>3),c=cols.includes(j%8);
      if(!r&&!c)continue;
      removed.push([j,b[j]]);b[j]=0;
      const g=goals[j];
      if(!g||g===3&&!r||g===4&&!c)continue;
      goals[j]=g===2&&!(r&&c)?1:0;
      hits.push(j);
    }
    const chain=n?s.chain+1:0;
    const gain=shapes[p.id].cells.length*5+n*(60+20*Math.min(chain-1,8))+40*n*(n-1)+(cross?100:0);
    return {board:b,goals,chain,rows,cols,removed,hits,n,cross,gain};
  }
  function hint(s,slot=-1){
    let best=null;
    s.tray.forEach((p,j)=>{
      if(!p||slot!==-1&&slot!==j)return;
      for(const i of positions(s.board,p.id)){
        const r=simulate(s,p,i);
        let value=r.gain+r.hits.length*175;
        if(!s.tray.some((q,z)=>z!==j&&q&&possible(r.board,q.id))&&s.tray.filter(Boolean).length>1)value-=2000;
        // Favour building long seams over leaving isolated single squares.
        for(let a=0;a<8;a++){
          let row=0,col=0,hr=0,hc=0;
          for(let k=0;k<8;k++){
            const x=a*8+k,y=k*8+a;
            if(r.board[x])row++;
            if(r.board[y])col++;
            if(r.goals[x]&&r.goals[x]!==4)hr++;
            if(r.goals[y]&&r.goals[y]!==3)hc++;
          }
          value+=row*row*(1+hr*.65)+col*col*(1+hc*.65);
        }
        value+=r.n*160;
        if(!best||value>best.value)best={slot:j,i,value};
      }
    });
    return best;
  }
  function deal(s,rescue=false) {
    const difficulty=s.level?s.level*2:s.moves;
    const pool=shapes.slice(0,difficulty<8?20:difficulty<25?28:33).map(p=>p.id);
    const colors=[1,2,3,4,5,6];
    const available=pool.filter(id=>possible(s.board,id));
    const hand=[];
    // Offer a seam when the cloth is crowded or a spool has been spent.
    if(rescue||s.moves===0||s.board.filter(Boolean).length>34&&rand(s)<.62){
      const seams=[];
      for(const id of available)for(const i of positions(s.board,id)){
        const r=simulate(s,patch(id,1),i);
        if(r.n)seams.push({id,value:r.n+2*r.hits.length+rand(s)});
      }
      if(seams.length)hand.push(seams.sort((a,b)=>b.value-a.value)[0].id);
    }
    if(rescue)hand.push(0);
    while(hand.length<3){
      const choices=(rescue||!hand.length||difficulty<10||rand(s)<.55?available:pool)
        .filter(id=>!hand.includes(id)&&(!hand.length||id!==0));
      hand.push(choices.length?pick(s,choices):pick(s,available));
    }
    s.tray=hand.map(id=>patch(id,colors.splice(Math.floor(rand(s)*colors.length),1)[0]));
  }
  function state(s){
    if(s.level&&!s.goals.some(Boolean))return 'won';
    if(s.level&&s.moves>=limits[s.level-1])return 'limit';
    if(s.tray.some(p=>p&&(possible(s.board,p.id)||rotations(s,p).length)))return 'play';
    return s.swaps?'stuck':'lost';
  }
  function place(s,j,i){
    const p=s.tray[j];
    if(!p||!Number.isInteger(i)||!fits(s.board,p.id,i%8,i>>3))return;
    const r=simulate(s,p,i);
    shapes[p.id].cells.forEach((k,n)=>{s.stitches[i+k]=n%3===0});
    r.removed.forEach(pair=>{pair.push(s.stitches[pair[0]]);s.stitches[pair[0]]=false});
    s.moves++;s.score+=r.gain;s.chain=r.chain;s.peak=Math.max(s.peak,s.chain);
    s.lines+=r.n;s.board=r.board;s.goals=r.goals;s.tray[j]=null;
    if(r.cross){
      s.cross++;
      if(s.swaps<2&&++s.charge===2){s.charge=0;s.swaps++}
    }
    if(!s.tray.some(Boolean))deal(s);
    return r;
  }
  function swap(s){if(s.swaps){s.swaps--;deal(s,true)}}
  return {rotate,rotations,shapes,patterns,limits,start,fits,positions,possible,simulate,hint,state,place,swap};
})();
