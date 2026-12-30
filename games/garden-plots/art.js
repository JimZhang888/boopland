// Pencil drawings in local coordinates. The board, handbook and harvest use the same motifs.
const GardenArt = (() => {
  const ink = '#68523e', leafInk = '#51643e';
  const colors = [
    ['#f9cf9e','#b16a37'], ['#d6e6ab','#678449'], ['#f8c4b4','#b75c4c'],
    ['#e2d3ec','#856a97'], ['#f9e3a1','#ac8535'], ['#f4c8d6','#a05265']
  ];
  let c;
  function shape(d, fill, line = ink, width = 2) {
    const p = typeof d === 'string' ? new Path2D(d) : d;
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (line) { c.strokeStyle = line; c.lineWidth = width; c.stroke(p); }
    return p;
  }
  function dot(x,y,w,h,fill,stroke=null,lw=1.5,a=0) {
    const p = new Path2D();
    p.ellipse(x,y,w,h,a,0,Math.PI*2);
    shape(p,fill,stroke,lw);
  }
  function at(x,y,s,angle,draw) {
    c.save();
    c.translate(x,y);
    c.scale(s,s);
    c.rotate(angle);
    draw();
    c.restore();
  }
  const pen = (d,line=ink,w=1.35) => shape(d,null,line,w);
  const wash = (d,col='#85563135') => shape(d,col,null);
  function leaf(x,y,size,angle,col='#9bb85e') {
    at(x,y,size,angle,()=>{
      shape('M0 0 Q-14 -15 -1 -31 Q15 -19 0 0Z',col,leafInk,1.8);
      pen('M0 2 Q0 -9 -1 -22',leafInk,1.3);
      pen('M-1 -13 L-4 -18 M0 -9 L4 -14','#637841');
    });
  }
  function tuft(x,y) {
    at(x,y,1,0,()=>{
      shape('M0 2 Q-8 -12 -17 -10 Q-29 -14 -23 -20 Q-26 -31 -15 -28 Q-8 -29 -8 -19 L2 -2 M3 2 Q5 -12 1 -22 C-3 -29 4 -34 7 -31 Q15 -35 16 -26 Q22 -19 13 -16 Q8 -10 7 1','#98b662',leafInk);
      shape('M3 3 Q-3 -16 -5 -18 Q-17 -24 -9 -30 Q-11 -37 -4 -37 Q2 -42 5 -33 Q12 -31 6 -21 L7 2','#acc771',leafInk);
      pen('M2 3 L-2 -28 M-4 -7 L-16 -21 M7 0 Q9 -14 12 -20 M-2 -21 L-6 -25',leafInk);
    });
  }
  const crop = [
    function carrot() {
      at(49,52,1,.58,()=>{
        tuft(0,-18);
        shape('M-19 -4 C-23 -27 -1 -27 13 -21 Q25 -15 17 6 C11 23 0 51 -5 49 Q-10 48 -15 24 Z','#ef9954');
        wash('M12 -20 Q25 -15 16 7 Q1 46 -5 48 Q10 10 12 -20');
        pen('M-17 1 L-8 2 M-15 12 L-4 14 M8 -6 L19 -5 M9 -2 L16 -2 M-10 30 L-4 31 M3 21 L9 22 M-5 -22 L4 -21','#995a32',1.6);
        pen('M-13 -9 Q-13 -16 -6 -16 M-10 7 L-10 8','#ffda9f',3.6);
      });
    },
    function lettuce() {
      shape('M16 68 C2 52 4 34 20 31 Q20 12 39 14 Q53 0 67 15 Q87 15 85 37 C102 48 88 83 67 86 L31 86Z','#91ac62',leafInk);
      shape('M22 61 C12 39 29 19 49 20 Q69 12 76 41 Q84 68 58 81Z','#c8d985',leafInk);
      shape('M60 88 Q32 89 29 64 C19 45 42 22 62 33 Q84 45 68 64Z','#e2e99c',leafInk);
      shape('M45 90 Q61 52 78 48 Q92 41 91 58 Q98 67 83 74 Q81 91 45 90Z','#a8c970',leafInk);
      shape('M61 89 Q62 76 46 68 Q31 43 18 43 Q3 42 8 59 Q1 75 18 79 Q27 95 61 89Z','#b8d784',leafInk);
      pen('M54 87 Q36 80 19 57 M33 73 L20 70 M43 80 L37 66 M55 84 Q75 72 83 57 M70 73 L70 62 M48 67 Q60 43 65 43 M29 41 Q36 27 45 28','#799c50',2);
      pen('M38 48 Q43 38 51 38 M13 53 L15 50','#f9f3c5',3);
    },
    function tomato() {
      shape('M49 27 C7 11 -5 63 22 81 Q35 93 50 88 C79 99 101 62 86 35 Q74 17 49 27Z','#ea7760');
      wash('M83 33 C98 61 80 97 51 87 Q73 74 74 59 Q81 55 83 33','#ab443740');
      pen('M48 86 Q54 86 60 81 M30 81 Q22 77 20 71','#ae503d');
      shape('M47 25 Q46 16 53 9 L58 12 Q51 17 52 25 Q65 18 76 23 Q66 25 59 30 Q70 31 72 42 Q61 35 53 35 Q50 46 41 48 L44 34 Q32 39 24 36 L37 29 Q26 27 25 20 Q39 19 47 25Z','#89a65a',leafInk,1.9);
      pen('M48 30 L44 41 M51 30 L58 27',leafInk);
      dot(25,48,4,7,'#ffdcac',null,1,.52);
      dot(21,59,2.5,2.3,'#ffce98');
    },
    function eggplant() {
      shape('M64 19 Q45 18 38 39 C31 54 9 48 8 68 C5 93 34 99 60 84 Q87 68 82 39 Q78 22 64 19Z','#a48ab8');
      wash('M80 37 Q89 62 57 84 Q32 97 16 85 Q70 83 80 37','#58396948');
      shape('M58 23 Q46 22 40 34 L53 31 Q56 39 51 45 Q66 40 67 34 Q76 35 82 44 Q86 28 71 21 L82 10 L77 5 Q67 9 63 20Z','#92af65',leafInk);
      pen('M17 70 Q18 63 29 61 M35 58 L38 56','#e2cce3',4);
      pen('M59 81 Q66 76 69 70','#6d4e7a');
    },
    function corn() {
      at(48,52,1,.5,()=>{
        shape('M-20 6 Q-24 -44 -3 -46 Q16 -46 20 -6 Q23 33 1 39 Q-19 38 -20 6Z','#f4c656');
        pen('M-8 -44 Q-15 -16 -8 17 M1 -45 L1 18 M7 -41 Q14 -12 11 6 M-14 -34 Q-2 -30 14 -34 M-18 -24 Q-5 -21 17 -24 M-20 -13 Q0 -10 19 -13 M-20 -3 Q-2 1 19 -4','#bc873e');
        shape('M-4 36 Q-31 18 -27 -19 Q-17 -8 -8 -2 Q11 12 6 38Z','#a6c16a',leafInk);
        shape('M-3 44 Q-7 4 27 -15 Q23 33 6 36 L6 43Z','#bccd77',leafInk);
        pen('M-15 -28 L-13 -31 M-7 -28 L-6 -29 M-16 -18 L-15 -19','#fff4b5',3);
        pen('M1 29 Q5 13 16 4 M-6 23 Q-16 10 -19 -2','#6e8c4e');
      });
    },
    function radish() {
      at(50,56,.95,.45,()=>{
        tuft(0,-20);
        shape('M-3 34 Q-36 20 -29 -7 C-26 -22 -14 -26 1 -21 C29 -29 48 11 4 35 Q1 42 6 47 Q-5 46 -3 34Z','#fff7dc');
        wash('M-28 3 C-40 -37 22 -28 28 -9 Q37 12 11 8 Q0 4 -12 11 Q-28 18 -28 3','#df7891');
        pen('M-3 34 Q-36 20 -29 -7 C-26 -22 -14 -26 1 -21 C29 -29 48 11 4 35',ink,2);
        pen('M-20 -4 Q-20 -12 -12 -13','#ffc3bd',4);
        pen('M5 20 L15 18 M-19 15 L-14 16','#c7a889');
      });
    }
  ];
  function flower(x,y,s) {
    at(x,y,s,.24,()=>{
      for(let j=0;j<6;j++){
        c.rotate(Math.PI/3);
        dot(0,-8,4.8,7,'#fffced','#967d59',1.1);
      }
      dot(0,0,5.3,5,'#f2bd53','#916f3b');
    });
  }
  function greens(x,y,s,a) {
    at(x,y,s,a,()=>{
      leaf(-3,1,.84,-1.21);
      leaf(-1,0,1,-.39,'#aec578');
      leaf(3,1,.79,.78,'#c0ce81');
      pen('M-27 1 L-20 3 M19 0 L27 -5','#9b9960',2);
    });
  }
  function basket() {
    dot(100,120,72,6,'#976c3c22');
    pen('M44 79 C34 -8 156 -16 153 78',ink,11);
    pen('M44 79 C34 -8 156 -16 153 78','#d9a66a',7);
    pen('M44 79 C32 -7 155 -17 152 78','#fce0aa',2);
    greens(52,75,1.3,-.68);
    at(23,27,.73,-.19,crop[0]);
    at(139,2,.76,.72,crop[3]);
    at(72,18,.78,.28,crop[1]);
    at(50,42,.62,-.14,crop[2]);
    greens(154,81,1,.92);
    shape('M32 71 Q39 110 56 118 Q100 125 143 117 Q159 108 167 71Z','#e0ac6e');
    pen('M37 85 Q99 92 163 85 M41 97 Q91 104 158 97 M49 109 Q100 116 151 108','#977047',1.6);
    for(let j=0;j<9;j++) {
      const x=46+j*13;
      pen('M'+x+' 80 l'+(4-j)*3+' 36','#92683e',1.5);
      pen('M'+(x-3)+' 80 l'+(4-j)*3+' 35','#ffda94',2);
    }
    shape('M29 68 Q100 73 170 68 Q177 75 169 79 Q100 84 30 79 Q24 75 29 68Z','#f5ca89');
    pen('M38 72 Q89 76 135 72','#ffecbf',2);
    flower(154,77,1.05);
    flower(36,89,.79);
    leaf(28,97,.89,-1.63);
  }
  function hand(){
    shape('M18 37 Q9 31 2 11 Q0 6 4 4 Q8 2 11 8 L19 20 L18 15 Q18 10 24 12 Q26 8 32 11 C41 8 48 25 45 36 L48 42 L28 51Z','#ffe1bc','#584c41',2.6);
    pen('M24 12 L27 18 M32 11 L35 16 M20 20 L23 24','#865c42',1.7);
    shape('M25 48 L48 37 Q54 39 55 47 L32 58Z','#97b9b0','#584c41',2.3);
    pen('M31 49 L48 41','#fff6d7',1.8);
  }
  function begin(canvas, width) {
    c=canvas.getContext('2d');
    c.setTransform(canvas.width/width,0,0,canvas.width/width,0,0);
    c.clearRect(0,0,width,canvas.height*width/canvas.width);
    c.lineJoin='round';c.lineCap='round';
  }
  function paintBasket(canvas) {
    begin(canvas,200);basket();
  }
  function texture() {
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=210;
    const ctx=canvas.getContext('2d');
    const im=ctx.createImageData(210,210);
    for(let i=0;i<im.data.length;i+=4){
      const v=Math.random()*255;
      im.data.set([v,v,v,20],i);
    }
    ctx.putImageData(im,0,0);
    return canvas.toDataURL();
  }

  const margin=27, side=600, size=side+margin*2;
  function box(x,y,w,h,r,fill,line,lw=2) {
    const p=new Path2D();
    p.moveTo(x+r,y);
    p.quadraticCurveTo(x+w*.6,y-1.1,x+w-r,y);
    p.quadraticCurveTo(x+w+.6,y,x+w,y+r);
    p.quadraticCurveTo(x+w+1.2,y+h*.3,x+w,y+h-r);
    p.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    p.quadraticCurveTo(x+w*.4,y+h+1.2,x+r,y+h);
    p.quadraticCurveTo(x-.6,y+h,x,y+h-r);
    p.quadraticCurveTo(x-.8,y+h*.4,x,y+r);
    p.quadraticCurveTo(x,y,x+r,y);
    shape(p,fill,line,lw);
  }
  function ground(canvas,n) {
    begin(canvas,size);
    c.translate(margin,margin);
    box(-10,-6,621,621,18,'#81512e25',null);
    box(-11,-11,622,622,17,'#e9c697','#917254',2.1);
    box(-7,-7,614,614,14,null,'#ffe4b7',2.5);
    box(0,0,600,600,8,'#fae9cc','#ad8961',2.1);
    const s=side/n;
    let seed=23*n;
    const rand=()=> (seed=seed*16807%2147483647)/2147483647;
    for(let p=0;p<n*n;p++) {
      const x=p%n*s,y=Math.floor(p/n)*s;
      for(let j=0;j<5;j++) {
        const px=x+s*(.12+.76*rand()),py=y+s*(.12+.76*rand());
        dot(px,py,s*(.1+rand()*.09),s*.085,j%2?'#fff7dc33':'#d1995110',null,0,rand()-.5);
      }
      for(let j=0;j<4;j++){
        const px=x+s*(.14+.72*rand()),py=y+s*(.15+.7*rand());
        dot(px,py,1.2+rand()*1.8,1.45,'#a976494f',null,0,-.25);
        if(j===0)dot(px+6,py-2,1.6,1.4,'#b48d685f');
      }
      if(rand()<.24)at(x+.3*s,y+.74*s,.8,rand()-.4,()=>{
        pen('M0 0 L-5 -6 M2 -1 L4 -10 M6 -2 L10 -6','#aeaa72a1',2.6);
      });
    }
    c.setLineDash([7,6]);
    for(let i=1;i<n;i++){
      const d=i*s;
      pen(`M${d} 1 q-1.4 112 0 228 T${d} 440 T${d} 599 M1 ${d} q151 -1.3 300 0 T599 ${d}`,'#b49873',2.3);
    }
    c.setLineDash([]);
    for(let i=0;i<4;i++){
      c.translate(600,0);c.rotate(Math.PI/2);
      pen('M59 -4 L113 -4 M122 -4 L132 -5 M355 -6 Q432 -4 476 -6 M500 -5 L543 -4','#b48756',1.2);
      dot(13,-5,2.2,2.1,'#84664f');
      dot(585,-5,2.2,2.1,'#84664f');
    }
    greens(-3,3,.88,-.85);flower(9,-6,1.12);flower(-8,20,.66);
    greens(597,601,.87,2.22);flower(607,588,.94);flower(576,604,.74);
    greens(595,1,.80,.67);greens(3,599,.79,-2.04);
    at(133,-6,.93,.54,()=>{
      dot(0,-6,6,6,'#564839');
      dot(0,1,8,9,'#df7151',ink);
      pen('M0 -7 L0 9 M-2 -10 L-6 -14 M2 -10 L5 -14');
      for(const x of [-4,4]){dot(x,-2,1.6,1.6,ink);dot(x,4,1.5,1.5,ink)}
    });
  }
  function sign(v,kind,small) {
    dot(49,76,39,8,'#a56f3926');
    at(0,small?5:7,.78,-.095,crop[kind]);
    at(66,60,small?1.12:1,-.046,()=>{
      const w=v>=10?56:45;
      box(-w/2,-20,w,46,10,'#b28a60',ink,1.8);
      box(-w/2,-24,w,46,9,'#fff8e3','#735138',2.2);
      pen('M-11 -20 L4 -20 M11 18 L16 17','#eacd91',1.8);
      c.fillStyle='#44382e';c.font='bold '+(v>=10?37:40)+'px "Trebuchet MS",Arial,sans-serif';
      c.textAlign='center';c.textBaseline='middle';c.fillText(v,0,1);
    });
  }
  function board(canvas,base,state) {
    const {n,clues,plots,hover,hint,focus,burst,tutorial,now}=state;
    begin(canvas,size);
    c.drawImage(base,0,0,size,size);
    c.translate(margin,margin);
    const s=side/n,k=s/100;
    const cell=(i,draw)=>at(i%n*s,Math.floor(i/n)*s,k,0,draw);
    const outline=(r,fill,line,lw,pad=4)=>{
      box(r.x*s+pad,r.y*s+pad,r.w*s-pad*2,r.h*s-pad*2,s*.10,fill,line,lw);
    };
    if(hover?.old){
      c.setLineDash([9,7]);
      outline(hover.old,null,'#76512f',3);
      if(hover.other)outline(hover.other,null,'#76512f',3);
      c.setLineDash([]);
    }
    for(const r of plots){
      if(r===hover?.old||r===hover?.other)continue;
      const [bg,edge]=colors[r.clue.kind];
      outline(r,bg,edge,3);
      outline(r,null,'#fff9da9f',1.9,8);
      for(const i of r.cells)if(i!==r.clue.p){
        const age=burst?.r===r?Math.max(0,now-burst.time):1000;
        const t=Math.min(1,Math.max(0,(age-18*r.cells.indexOf(i))/255));
        const f=t===1?1:1+2.5*(t-1)**3+1.5*(t-1)**2;
        cell(i,()=>{
          dot(50,73,23,4,'#76512f24');
          if(f>0)at(50,73,f*(n>=7?.64:.57),Math.sin(i*21)*.21,()=>{c.translate(-50,-85);crop[r.clue.kind]()});
        });
      }
    }
    if(hover?.slide){
      const q=hover.slide;
      outline(q,'#c2e7f4bc','#367489',4.5);
      for(const p of q.cells)if(p!==q.clue.p)cell(p,()=>at(23,17,.56,Math.sin(p)*.05,crop[q.clue.kind]));
    }
    if(hover?.msg==='tap')outline(hover.r,null,'#8f5438',5,5);
    else if(hover) {
      const {r,error}=hover;
      const ok=!error;
      const color=ok?'#446e40':error==='area'||error==='empty'?'#976c24':'#ac4733';
      outline(r,ok?'#bbd78c78':'#ffdeb070',color,4.5,3);
      if(ok) {
        c.save(); c.globalAlpha=.42;
        for(const p of r.cells)if(p!==r.clue.p)cell(p,()=>at(23,17,.56,Math.sin(p)*.05,crop[r.clue.kind]));
        c.restore();
      }
      for(const [x,y] of [[r.x,r.y],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h],[r.x+r.w,r.y]]) {
        dot(x*s,y*s,6.5,6.5,'#fff9e4',color,3);
      }
    }
    for(const clue of clues)cell(clue.p,()=>sign(clue.v,clue.kind,n>=6));
    if(hint&&!hover) {
      const {r,bad,spot}=hint;
      const col=bad?'#af3922':'#397554';
      c.setLineDash([10,8]);
      outline(r,null,col,4.3,7);
      c.setLineDash([]);
      if(spot!==undefined)cell(spot,()=>dot(50,50,39,39,null,col,4));
      if(bad)at((r.x+r.w)*s-15,r.y*s+15,1,0,()=>{
        dot(0,0,15,15,'#fff5d9',col,2);pen('M-6 -6 L6 6 M6 -6 L-6 6',col,4);
      });
    }
    if(tutorial&&!hover&&!hint) {
      const t=state.reduced ? .93:Math.min(1,Math.max(0,(state.elapsed%3000-350)/1550));
      c.setLineDash([11,9]);outline({x:0,y:0,w:2,h:2},null,'#60844c',4,6);c.setLineDash([]);
      cell(0,()=>{
        pen('M87 86 L132 130 M119 130 L132 130 L132 117','#567446',2.6);
        const a=92+53*t*t*(3-2*t);
        at(a,a,.96,.04,hand);
      });
    }
    if(focus!=null)cell(focus,()=>box(5,5,90,90,8,null,'#2f6973',4));
    if(burst){
      const t=(now-burst.time)/620;
      if(t<1) {
        const {r}=burst;
        for(let j=0;j<11;j++) {
          const a=j*2.4;
          const x=(r.x+r.w*.5)*s+Math.cos(a)*(r.w*s*.38+32*t);
          const y=(r.y+r.h*.5)*s+Math.sin(a)*r.h*s*.32-90*t+48*t*t;
          at(x,y,Math.sin(t*Math.PI)*.76,a+t*2,()=>{
            if(j%3===0)leaf(0,0,.56,.2);
            else shape('M0 -12 Q1 -1 9 0 Q1 1 0 12 Q-1 1 -9 0 Q-1 -1 0 -12Z','#fff4b4','#c49736',1.5);
          });
        }
      }
    }
  }
  function icon(canvas,kind) {
    begin(canvas,100);
    if(kind===-1)flower(50,50,3);
    else crop[kind]();
  }
  function demo(canvas) {
    begin(canvas,280);
    box(5,8,106,106,9,'#f8e8cb','#90765a');
    c.setLineDash([4,4]);pen('M58 9 L58 113 M6 61 L110 61','#b49873');c.setLineDash([]);
    at(5,8,.54,0,()=>sign(4,0,false));
    pen('M51 54 L78 81 M68 81 H78 V71','#50743d',2.5);
    at(77,80,.59,0,hand);
    pen('M127 60 L153 60 M144 52 L153 60 L144 68','#60754e',3);
    box(169,8,106,106,8,colors[0][0],colors[0][1]);
    at(169,8,.54,0,()=>sign(4,0,false));
    for(const [x,y] of [[230,16],[176,68],[230,68]])at(x,y,.37,0,crop[0]);
  }
  return {size,margin,side,board,ground,paintBasket,texture,icon,demo};
})();
