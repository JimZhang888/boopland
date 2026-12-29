const Atelier = (() => {
  'use strict';
  const C=Crane, {sin,cos,PI}=Math, tau=2*PI;
  const atlas=new Image();
  atlas.src='plush.webp';
  const ready=atlas.decode();
  const cells=[
    [34,15,371,404],[443,5,359,412],[836,26,390,391],
    [34,425,355,398],[395,427,438,396],[842,417,401,405],
    [29,832,362,411],[392,843,463,398],[841,823,371,420]
  ];
  const colors=[
    ['#96b6a5','#56806f','#dae4cc','#fbf8ea','#e68b6b'],
    ['#91b5c5','#4c7285','#d6e5e6','#faf7e9','#f1b763'],
    ['#dba69d','#a46660','#f4dad4','#fff8e9','#88afa1']
  ];
  const ink='#71543f',soft='#97795a', paper='#fff6dc';
  let g,ext=0,cache,key;
  function shape(path,fill,stroke=ink,lw=1.7) {
    if(typeof path==='string') path=new Path2D(path);
    if(fill){g.fillStyle=fill;g.fill(path);}
    if(stroke){g.lineWidth=lw;g.strokeStyle=stroke;g.stroke(path);}
  }
  function round(x,y,w,h,r,...paint) {
    const path=new Path2D();
    path.roundRect(x,y,w,h,r);
    shape(path,...paint);
  }
  function oval(x,y,w,h,...paint) {
    const path=new Path2D();path.ellipse(x,y,w,h,0,0,tau);shape(path,...paint);
  }
  function line(d,stroke=ink,lw) { shape(d,null,stroke,lw); }
  function wash(y,h,...colors) {
    const f=g.createLinearGradient(0,y,0,y+h);
    colors.forEach((v,i)=>f.addColorStop(i/(colors.length-1),v));return f;
  }
  function stamp(x,y,fn,angle=0,size=1) {
    g.save();g.translate(x,y);g.rotate(angle);g.scale(size,size);fn();g.restore();
  }
  function star(x,y,r,fill='#ffcf65') {
    stamp(x,y,()=>shape('M0 -12 Q1 -12 4 -5 L12 -4 Q13 -3 7 3 L8 11 Q8 12 0 8 L-8 11 Q-9 11 -7 3 L-12 -3 Q-13 -4 -4 -5 Z',fill,'#956036',1.45),-.14,r/12);
  }
  function sparkle(x,y,r,color) {
    stamp(x,y,()=>shape('M0 -13 Q1 -1 9 0 Q1 1 0 13 Q-1 1 -9 0 Q-1 -1 0 -13',color,null),.13,r/12);
  }
  function bolt(x,y,r=4) {
    oval(x,y,r,r,'#f2cc8a',soft,1.2);
    line(`M${x-r*.55} ${y+r*.45}l${r} ${-r}`,ink,1.25);
  }
  function paw(x,y,color,size=1) {
    stamp(x,y,()=>{
      shape('M-9 5Q0 -9 9 5 C14 19 2 12 0 13 C-4 12 -16 18 -9 5',color,null);
      for(let n of [-1,1]) {oval(n*5,-8,3.5,4.7,color,null);oval(n*13,-3,3,4,color,null);}
    },0,size);
  }
  function plush(id,x,y,r,a=0,squish=0) {
    const cell=cells[id%9];
    stamp(x,y,()=>{
      const scale=atlas.width/1254;
      const h=cell[3]/cell[2]*2*r, w=r*2;
      const tall=Math.min(h,r*2.25), wide=Math.max(1.97*r,w*tall/h);
      g.scale(1+squish,1-squish);
      // Keep the duck's left margin clear of the adjacent elephant ear on the atlas.
      if(id%9===8) {
        const x=-wide/2,y=r-tall;
        g.beginPath();g.moveTo(x+wide*.06,y-26);
        g.lineTo(x+wide,y-26);g.lineTo(x+wide,r+1);
        g.lineTo(x,r);g.lineTo(x,y+tall*.56);g.lineTo(x+wide*.06,y+tall*.5);
        g.closePath();g.clip();
      }
      if(id%9===7) {
        const x=-wide/2,y=r-tall;
        g.beginPath();g.moveTo(x,y-26);g.lineTo(x+wide,y-26);g.lineTo(x+wide,y+tall*.53);
        g.lineTo(x+wide*.91,y+tall*.59);g.lineTo(x+wide*.91,r+1);
        g.lineTo(x+wide*.09,r+1);g.lineTo(x+wide*.09,y+tall*.59);
        g.lineTo(x,y+tall*.53);g.closePath();g.clip();
      }
      const rare=id>=9;
      if(rare) g.filter=['hue-rotate(326deg) saturate(.72)','hue-rotate(285deg) saturate(.81)','hue-rotate(36deg) saturate(.9)'][id%3];
      g.drawImage(atlas,...cell.map(v=>v*scale),-wide*.5,r-tall,wide,tall);
      if(rare) {
        g.filter='none';
        stamp(2,-tall+r+7,()=>{
          shape('M-23 -17 Q-19 -17 -10 -10 L0 -24 L10 -10 Q23 -21 23 -17 L19 0 Q0 4 -19 0Z',wash(-23,27,'#ffeb92','#efad42'),'#9f6539',1.5);
          for(let v of [-1,1]) oval(v*22,-18,3,3,paper,soft,1);
          star(0,-14,10,'#fff5b8');oval(0,-3,3,3,'#df795a',soft,1);
        },.16,r/46);
      }
    },a);
  }
  function icon(id,dim=false) {
    const c=document.createElement('canvas');c.width=c.height=184;
    const old=g;g=c.getContext('2d');g.scale(1.5,1.5);
    plush(id,61,70,46);g=old;
    if(dim)c.classList.add('dim');c.setAttribute('aria-hidden','true');
    return c;
  }
  function cabinet(m) {
    const [mint,edge,light,cream,accent]=colors[m],f=C.floor+ext;
    // Ground shadow, padded feet and the lacquered timber frame.
    for(let i=0;i<9;i++) oval(297,544+ext,281-i*5,11-i,'#7e573909',null);
    for(let x of [43,494]) round(x,f+47,63,17,6,'#a58968',ink);
    round(14,30,572,f+30,29,wash(25,f,mint,light,mint),ink,2.5);
    round(19,35,562,f+18,25,null,'#fff9dfaf',2);
    round(27,50,546,f-18,22,wash(70,f,light,cream,'#fcf8e9',light),edge,2.3);
    round(31,59,538,f-42,19,null,'#825f4022',5);
    g.save();
    g.beginPath();g.roundRect(31,62,538,f-60,12);g.clip();
    for(let x of [96,467]) {
      stamp(x,0,()=>{
        shape(`M0 68 h18 l-140 ${f}h-18z M24 68 h6 l-140 ${f}h-6z`,'#ffffff54',null);
      });
    }
    for(let i=0;i<22;i++){
      const x=(i*313)%520+40,y=(i*217)%(f-140)+112;
      if(i%5===0) sparkle(x,y,7,'#b4864936');
      else oval(x,y,1.7,1.7,edge+'23',null);
    }
    g.restore();
    // Track and stitched fabric valance.
    round(32,71,536,17,6,'#968570',ink,1.8);
    round(34,73,532,8,4,'#dbd6bf',null);
    for(let i=0;i<21;i++)line(`M${50+i*25} 75v${i%2?3:6}`,soft,1.4);
    round(9,13,582,45,21,wash(13,36,light,mint),ink,2.4);
    round(16,21,568,31,15,null,'#fff7db',1.8);
    round(21,30,558,38,14,'#84532c1c',null);
    for(let i=0;i<13;i++){
      stamp(14+i*44,26,()=>{
        shape('M0 2 Q22 0 44 2 L44 27 C42 46 3 45 0 27 Z',i%2?paper:wash(0,42,accent,'#ffdfbd',accent),soft,1.55);
        g.setLineDash([3,4]);line('M4 26 C7 39 37 39 40 26',i%2?'#d3b391':'#fff1d4',1.4);g.setLineDash([]);
      });
    }
    round(9,11,582,19,10,wash(11,19,light,mint),ink,2);
    line('M21 16 Q280 14 575 16','#fff6dfb0',2);
    for(let x of [24,576])bolt(x,21,4.8);
    for(let x of [21,579]) {
      line(`M${x} 95 v${f-123}`,'#fff7dc89',2);
      for(let y of [77,f-12]) bolt(x,y,3.7);
    }
    // Prize well, padded divider and deck.
    round(32,f-93,113,123,20,edge,ink,2);
    round(39,f-85,99,106,17,'#4f5246',ink,1.6);
    round(148,f-7,425,30,10,'#c9a879',soft,1.8);
    round(148,f-8,423,22,9,wash(f-8,23,'#ffe7bd','#dfb77e'),soft,1.8);
    for(let x=165;x<565;x+=23)line(`M${x} ${f-3}l-6 9`,'#ba8656',1.6);
    round(9,f+9,582,50,18,wash(f+8,50,light,mint,mint),ink,2.5);
    round(15,f+14,570,37,13,null,'#ffffe385',1.7);
    for(let x of [31,568]) bolt(x,f+34,5.4);
    for(let x of [486,497,508,519,530,541])round(x,f+25,4,17,2,edge,null);
    for(let x of [206,394]){
      for(let i=-1;i<=1;i++)oval(x+i*19,f+34,3.4,3.4,paper,soft,1);
    }
    // Small central brass nameplate.
    round(253,f+15,94,36,17,'#ffedc6',soft,1.7);
    paw(300,f+33,edge,.86);
    for(let x of [266,334])bolt(x,f+33,3);
  }
  function well(s,active) {
    const f=C.floor+ext, [mint,edge]=colors[s.machine];
    stamp(C.bin,f-56,()=>{
      round(-61,-12,122,91,19,wash(-15,87,'#f8ddaa','#f1c88f','#daa060'),ink,2);
      round(-61,-18,122,19,8,'#ffebbc',ink,2);
      line('M-54 -11H53','#fffae7',2);
      g.setLineDash([4,4]);line('M-54 10V59Q-54 70 -42 70H41Q54 70 54 57V10','#a56b42',1.45);g.setLineDash([]);
      round(-41,7,82,56,12,active?'#557e51':edge,ink,1.7);
      shape('M-8 15L8 15V33H23L0 54L-23 33H-8Z',paper,'#664e3977',1.2);
      if(active){for(let d of [-1,1])sparkle(d*43,4,11,'#fff9cb');}
    });
    if(s.machine===1){
      round(151,f-7,418,20,9,mint,ink,1.5);
      for(let x=180+s.belt%30;x<558;x+=30) if(x>170) {
        const d=cos(s.time*1.62)>0?1:-1;
        line(`M${x-d*6} ${f-2}l${d*6} 5l${-d*6} 5`,paper,2);
      }
    }
  }
  function finger(side,close) {
    g.save();g.scale(side,1);
    const x=62-9*close,y=41+4*close;
    const end=56-close*27, low=86+close*14;
    const path=`M17 11 Q${x-4} 15 ${x} ${y} Q${x+9} ${low-16} ${end} ${low}`;
    line(path,ink,14);line(path,'#a5afa6',10);line(path,'#e5e7d5',5);
    const pad=`M${end+7} ${low-8} L${end-2} ${low+1}`;
    line(pad,ink,16);line(pad,'#d57d55',12);line(pad,'#f4b38a',5);
    oval(x,y,11,11,'#efb55f',ink,1.9);
    bolt(x,y,5.2);
    g.restore();
  }
  function kitten(s) {
    // Ceramic tabby claw housing.
    shape('M-33 -3 Q-37 -15 -31 -28 Q-29 -32 -13 -20 Q0 -24 13 -20 Q27 -31 31 -29 Q37 -18 33 -4 C46 30 -41 32 -33 -3Z',wash(-25,47,'#ffc36e','#ffda96','#fff0ca'),ink,2.2);
    for(let n of [-1,1]){
      g.save();g.scale(n,1);
      shape('M19 -18L29 -24L30 -11Z','#e39772',null);
      line('M26 5l13 -2M26 10l12 4',ink,1.5);
      oval(20,7,5,2.8,'#ec9068',null);
      if(s.phase==='reward'||s.phase==='pinch')line('M9 1 Q13 -5 17 1',ink,2.65);
      else {
        oval(13,0,3.2,4.1,'#543c2a',null);
        oval(12,-1,1,1,paper,null);
      }
      line('M0 6q4 6 7 0',ink,1.75);g.restore();
    }
    for(let i=-1;i<=1;i++)line(`M${i*8} -18l${-i*2} ${i===0?8:6}`,'#c57d44',3.2);
    oval(0,4,2.9,2.1,'#ad604b',null);
  }
  function claw(s,cy) {
    const x=C.head(s), grip=s.hold;
    round(s.x-29,66,58,26,10,'#d99d58',ink,2);
    round(s.x-18,71,36,14,6,'#ffda89',soft,1.4);
    for(const d of [-1,1]) bolt(s.x+d*21,79,4);
    const d=`M${s.x} 91 L${x} ${cy-18}`;
    line(d,ink,8);line(d,'#948674',5);
    g.setLineDash([3,4]);line(d,'#e1d8bd',3);g.setLineDash([]);
    if(grip)plush(grip.id,grip.x,cy+grip.y-s.y,grip.r,grip.a,-.045*s.shut);
    stamp(x,cy,()=>{
      round(-13,-34,26,22,6,'#de965d',ink,2);
      line('M-10 -28h20',paper,1.7);
      finger(-1,s.shut);finger(1,s.shut);kitten(s);
    });
    if(grip) {
      stamp(x,cy-45,()=>{
        round(-37,-6,74,12,6,paper,ink,1.5);
        round(-34,-3,Math.max(2,68*s.grip),6,3,s.grip>.48?'#508766':'#d05a3d',null);
        for(let i=1;i<=3;i++)line(`M${-34+17*i} -4v8`,paper,1.3);
      });
    }
  }
  function guide(s,cy) {
    const carry=s.phase==='carry';
    if(!carry && s.phase!=='aim') return;
    const x=C.dropX(s),p=carry?null:C.first(s,x);
    const good=carry?x<=C.lip-12&&C.eligible(s,s.hold.id):
      p&&C.eligible(s,p.id)&&Math.abs(C.pivot(p)-x)<p.r*.36;
    const target=p?p.y-p.r-(p.id>=9?28:13):x<145?C.floor-134:C.floor-19;
    const color=good?'#487953':'#b06035',y=target+ext;
    const start=carry?cy+137:cy+64;
    if(y>start+12){
      g.setLineDash([6,8]);line(`M${C.head(s)} ${start}L${x} ${y-10}`,color,2.5);g.setLineDash([]);
      shape(`M${x-8} ${y-9}h16l-8 10Z`,color,color,1.5);
    }
    if(p) {
      const cx=C.pivot(p);
      line(`M${cx-13} ${y+7}h26`,paper,6);
      line(`M${cx-13} ${y+7}h26`,color,3);
      oval(cx,y+7,4.8,4.8,color,paper,1.5);
    }
    if(Math.abs(s.goal-x)>12) {
      shape(`M${s.goal-8} 98 h16 l-8 10Z`,'#cc694c',ink,1);
    }
  }
  function draw(canvas,s,reduced) {
    g=canvas.getContext('2d');ext=canvas.height*600/canvas.width-558;
    const k=canvas.width/600;
    g.setTransform(k,0,0,k,0,0);g.lineJoin=g.lineCap='round';
    g.clearRect(0,0,600,558+ext);
    const id=[canvas.width,canvas.height,s.machine].join('/');
    if(id!==key) {
      const out=g;cache=document.createElement('canvas');cache.width=canvas.width;cache.height=canvas.height;
      g=cache.getContext('2d');g.scale(k,k);g.lineJoin=g.lineCap='round';
      cabinet(s.machine);key=id;g=out;
    }
    g.drawImage(cache,0,0,600,558+ext);
    const cy=s.y+ext*(.15+.85*C.clamp((s.y-C.home)/146,0,1));
    if(s.machine===2) {
      const power=C.wind(s)/1040;
      stamp(85,263+ext*.56,()=>{
        g.scale(Math.sign(power)||1,1);
        for(let i=-1;i<=1;i++){
          let len=10+Math.abs(power)*28-Math.abs(i)*10;
          line(`M-22 ${i*13}H${len}m-6 -5l6 5l-6 5`,'#8c6156',2.6);
        }
      });
    }
    for(let p of s.toys) oval(p.x,C.floor+ext-2,p.r*.87,6,'#8b5c322a',null);
    if(s.phase==='carry')guide(s,cy);
    for(let p of [...s.toys].sort((a,b)=>b.y-a.y)) plush(p.id,p.x,p.y+ext,p.r,p.a);
    if(s.phase==='aim')guide(s,cy);
    const good=s.phase==='carry' && C.dropX(s)<=C.lip-12 && C.eligible(s,s.hold.id);
    if(good || s.phase==='carry') {
      const a=good?0:reduced?0:4*sin(s.time*7);
      stamp(C.bin,C.floor+ext-113+a,()=>{
        line('M-23 -21L0 -4L23 -21',paper,12);
        line('M-23 -21L0 -4L23 -21',good?'#447c47':'#ba7446',7);
      });
    }
    if(s.fall) {
      const p=s.fall;
      plush(p.id,p.x,p.y+ext,p.r,p.a);
    }
    well(s,good);
    claw(s,cy);
    if(s.phase==='reward'||s.phase==='aim' && ['caught','other'].includes(s.tip) && s.t<.45) {
      const t=s.t+(s.phase==='aim'?.53:0);
      const r=reduced?1:Math.min(1,t*6,(1-t)*3);
      const y=C.floor+ext-139;
      if(r>0) {
        for(let i=0;i<9;i++){
          const a=i*tau/9,d=55+(reduced?0:40*t);
          sparkle(C.bin+cos(a)*d,y+sin(a)*d,10*r,i%2?'#df8253':'#e3b541');
        }
        plush(s.won.at(-1),C.bin,y,42*r,0);
      }
    }
  }
  return {draw,ready,icon};
})();
