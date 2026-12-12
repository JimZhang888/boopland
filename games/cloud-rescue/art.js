/* Pen drawings. All sprites share a paper-space origin and scale. */
const Art = (() => {
  const ink='#594838', pale='#fff9e8', shade='#e9ceac', red='#d97454'
  const pathCache=new Map()
  let c
  function pen(shape,fill,line=ink,w=1.45) {
    if(fill){c.fillStyle=fill;c.fill(shape)}
    if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(shape)}
  }
  function p(d,...style){
    if(!pathCache.has(d)) pathCache.set(d,new Path2D(d))
    pen(pathCache.get(d),...style)
  }
  function o(x,y,a,b,fill,line=ink,w,rot=0){
    const q=new Path2D()
    q.ellipse(x,y,a,b,rot,0,Math.PI*2)
    pen(q,fill,line,w)
  }
  const stroke=(d,l=ink,w=1)=>p(d,null,l,w)
  function at(x,y,s,fn,r=0,sy=s){
    c.save();c.translate(x,y);c.rotate(r);c.scale(s,sy);fn();c.restore()
  }
  function heart(){p('M0 8 C-18 -2 -7 -13 0 -5 C8 -14 18 -2 0 8Z','#eb7966','#995343',1.25)}
  function glint(){p('M0 -10 Q1 -1 7 0 Q1 1 0 10 Q-1 1 -7 0 Q-1 -1 0 -10','#ffdc79','#be8b43',.9)}
  function star(){
    p('M-5 -11 Q0 -24 5 -11 L7 -7 L16 -6 Q23 -4 17 2 L12 7 L13 15 Q14 21 8 18 L0 14 L-9 18 Q-15 20 -13 12 L-12 6 L-18 0 Q-24 -6 -14 -6 L-7 -7Z','#ffc458','#915b32',1.8)
    p('M-6 -6 L0 -16 L5 -6 L17 -4 L9 3 L9 13 L0 9 L-10 14 L-8 4 L-17 -4Z','#ffe684',null)
    stroke('M-14 -3 L-6 -4 L-2 -11','#ffffea',2.3)
    o(-4,2,1,2,ink,null);o(4,2,1,2,ink,null)
  }
  function animal(kind,happy,blink){
    const bunny=kind===1,bear=kind===2
    const fur=['#f4ad61','#fff9e9','#b9845c'][kind], dark=['#cd733d','#e3c5b4','#8e593e'][kind],scarf=['#e66348','#669897','#edb944'][kind]
    if(!kind){
      p('M-16 23 C-31 37 -51 27 -51 15 C-51 6 -41 7 -40 15 Q-39 25 -19 15Z',fur)
      p('M-46 25 Q-44 20 -39 20 L-36 22 Q-42 23 -42 28 M-34 30 L-32 21 L-29 21 L-30 30',dark,null)
    }else o(-21,21,8,8,pale)
    p('M-17 1 Q-22 3 -29 -5 C-41 -17 -47 -3 -36 7 Q-32 12 -22 14 Q-26 23 -19 27 C-24 34 -16 41 -9 32 Q0 35 8 31 C14 39 24 34 19 25 Q24 19 22 12 Q33 9 37 2 C44 -9 33 -14 27 -6 Q23 -1 17 -2Z',fur)
    p('M-23 13 Q-26 24 -15 28 L-16 32 L-10 30 Q12 34 19 23 Q11 27 5 21Z',dark,null)
    o(2,21,13,9,pale,null)
    stroke('M-20 24 Q-12 20 -9 31 M8 30 Q11 21 19 25 M-39 0 l3 -2 M36 -4 l3 2')
    for(let x of [-15,15]){o(x,30,2.8,2.2,'#edab8f',null)}
    p('M-14 7 C-32 6 -36 18 -52 8 L-48 16 L-55 19 Q-44 24 -34 19 Q-25 13 -13 17Z',scarf)
    stroke('M-45 12 l-1 8 M-41 13 l-1 7',pale,1.5)
    p('M-20 3 Q-23 14 -15 15 Q6 21 20 12 L18 3Z',scarf)
    stroke('M-14 12 Q1 17 13 11','#ffefc6',1.15)
    o(2,16,3.6,3.5,'#f1be50',ink,1)
    stroke('M0 17 l4 0 M2 17 v2')
    if(bunny){
      p('M-22 -22 C-45 -65 -19 -68 -9 -28 L6 -27 C7 -68 33 -64 20 -21Z',fur)
      p('M-20 -26 Q-34 -57 -24 -48 L-12 -26 M10 -28 Q15 -55 19 -47 L17 -25','#efb2a0',null)
    }else if(bear){
      for(let x of [-22,22]){o(x,-26,10,10,fur);o(x,-26,6,6,dark,null)}
    }
    p(!kind?'M-28 -16 L-27 -34 Q-26 -41 -20 -37 L-8 -29 Q1 -32 12 -28 L25 -36 Q30 -39 29 -30 L28 -13 C41 24 -46 21 -28 -16Z':'M-29 -10 C-29 -39 28 -39 29 -11 C36 19 -35 19 -29 -10Z',fur,ink,1.65)
    if(!kind){
      p('M-24 -23 l1 -10 l8 6 M18 -26 l8 -6 l-1 10','#eb9381','#b37553',1)
      p('M-10 -28 Q-6 -12 -5 -29 L1 -30 Q4 -11 7 -29 L12 -27 Q11 -15 17 -28 M-29 -10 l9 2 l-9 2 M29 -12 l-7 3 l7 1',dark,null)
    }
    p('M-28 -4 Q-23 6 -12 -2 Q2 -11 14 -2 Q22 4 28 -4 Q24 12 0 11 Q-24 11 -28 -4Z',pale,null)
    stroke('M-28 -3 Q-25 12 0 11 Q24 12 28 -4',ink,1.3)
    if(bear)o(2,-3,10,7,'#f4cf9a',null)
    for(let x of [-13,15]){
      o(x+(x<0?-5:5),-3,5,2.6,'#f29b85',null)
      at(x,-10,1,()=>{
        if(blink||happy)stroke('M-3 1 Q0 -5 3 1',ink,2)
        else{o(1,0,2.35,3.4,'#483930',null);o(1.6,-1.35,.8,1,'white',null)}
        stroke('M-2 -7 q2 -1 4 0','#795343',1.15)
      })
    }
    p('M-1 -6 Q1 -7 4 -6 Q2 -2 -1 -6',ink,ink,1)
    if(happy)p('M-2 -2 Q2 0 6 -2 Q2 8 -2 -2','#ea8a76',ink,1.25)
    else stroke('M-2 -2 q2 2 4 -1 q2 2 4 0',ink,1.55)
    if(!kind)stroke('M-23 -3 l-11 -2 M-23 0 l-9 3 M24 -4 l10 -3 M24 0 l10 1',ink,1.1)
  }
  function tree(hue){
    p('M-13 0 C-25 -10 -11 -50 0 -50 C13 -50 25 -5 13 0 Q2 9 -13 0Z',hue,'#697252',1.3)
    p('M-16 -15 Q-6 6 16 -14 Q14 10 -11 1Z','#605c4328',null)
    stroke('M0 17 L-1 -25 M0 -3 l8 -11 M0 -11 l-7 -9','#75543a',2)
    stroke('M-9 -27 l2 -4 M-5 -36 l2 -4 M8 -19 l2 -3 M6 -31 l1 -2','#fff6b4',1.8)
  }
  function island(zone){
    const lawn=['#acbe78','#e0af65','#8db9a6','#b4b182'][zone],roof=['#d8704f','#ac5e3c','#648b93','#986277'][zone]
    p('M-81 4 Q-76 20 -63 20 L-57 33 L-44 32 Q-37 50 -22 44 L-13 55 L2 57 L13 46 Q32 50 40 37 Q60 36 63 22 Q79 21 81 4Z','#cd996a')
    p('M-75 11 L-62 19 L-56 31 L-45 30 Q-33 46 -23 43 L-12 53 L0 56 L11 46 L-7 46 L-18 36 L-36 34 L-46 19 L-28 11 L4 14 L17 26 L36 15 L71 15 L75 7','#ae7956',null)
    stroke('M-46 19 l4 4 l0 5 M-8 43 l8 -9 l13 1 l6 -9 M39 36 l-3 -7 l9 -6 M-28 33 l5 -5 M63 18 l-5 2 M-14 50 l-4 -5','#825e49')
    stroke('M-8 22 l-4 5 M-4 23 l-4 5 M22 36 l4 -4 M25 39 l4 -4 M-57 22 l3 4 M4 43 l2 -3','#f9ce96',1.5)
    p('M-85 3 C-84 -19 83 -15 85 1 Q89 14 73 13 Q63 23 50 15 Q41 23 31 16 Q23 18 20 14 Q10 24 -4 16 Q-18 23 -31 14 Q-37 20 -46 15 Q-57 21 -67 13 Q-84 18 -85 3Z',lawn,'#626748')
    p('M-82 3 Q-78 11 -68 9 Q-60 17 -49 10 Q-37 15 -31 10 Q-17 19 -3 11 Q11 18 21 10 Q41 16 56 10 Q75 15 83 3 Q73 7 60 5 Q0 9 -82 3','#fff19588',null)
    for(const [x,y,s] of [[-63,12,1],[-28,15,.63],[49,12,.9],[58,13,.52]]){
      at(x,y,s,()=>{
        stroke('M0 0 Q-3 16 2 27','#5d7651',2)
        for(let i=0;i<5;i++)o((i%2?2:-5),i*5+4,3,5,lawn,'#60704b',1,i%2?.8:-.8)
      })
    }
    at(52,-18,1.24,()=>tree(lawn));at(69,-11,.7,()=>tree('#829c70'))
    at(-57,-12,.88,()=>tree('#96ae7a'))
    stroke('M-45 -2 v-74 M-47 -76 h4',ink,1.8)
    p('M-44 -72 C-55 -76 -57 -64 -75 -69 L-69 -62 L-74 -55 C-56 -50 -57 -63 -44 -57Z',red)
    at(-58,-64,.48,heart)
    o(-45,-76,2.6,2.6,'#e6aa55')
    o(0,-1,49,5,'#71652c42',null)
    p('M-33 0 L-34 -40 L-5 -74 L41 -44 L40 -2 L6 2Z','#ffe4b5')
    p('M18 -39 L41 -44 L40 -2 L17 0Z','#e2ae77')
    p('M-33 -32 L-8 -59 L17 -29 L41 -34 L39 -45 L-6 -68 L-33 -39Z','#a2674738',null)
    stroke('M-32 -9 h9 M-26 -13 h7 M10 -18 h7 M30 -7 h9','#c38860',1.3)
    p('M17 -56 L17 -83 L29 -83 L29 -53Z','#b16a49')
    p('M14 -86 L32 -86 L31 -80 L14 -80Z','#e8ae73')
    p('M-41 -38 Q-24 -55 -12 -76 Q6 -76 20 -72 Q31 -55 48 -40 L18 -36 L-9 -63 L-36 -33Z',roof,ink,1.9)
    stroke('M-8 -74 Q4 -54 21 -38 M3 -73 Q16 -53 32 -39 M13 -72 Q28 -50 42 -40 M-2 -65 l26 2 M5 -56 l28 2 M13 -46 l28 1','#794537aa',1.15)
    stroke('M-38 -38 Q-20 -56 -10 -72 M-3 -72 L18 -70','#ffce92',2)
    p('M-18 1 L-18 -18 C-19 -32 3 -32 3 -18 L3 1Z','#975c40')
    stroke('M-14 0 v-20 M-10 -24 v24 M-5 -24 v24','#75452e')
    o(-1,-11,1.6,1.6,'#ffda70',ink,1)
    o(-8,-40,7,7,'#ffe481',ink,1.6)
    stroke('M-8 -46 v13 M-15 -40 h14',ink,1.5)
    p('M21 -28 l13 -1 v15 l-13 1Z','#ffdb73')
    stroke('M27 -28 v14 M21 -21 l13 -1 M19 -12 l17 -2',ink,1.5)
    at(-8,-17,.52,heart)
    for(const x of [-73,-38,12,44,64]){
      at(x,0,.85,()=>{
        stroke('M-4 -4 l-4 -6 M5 -3 l3 -5 M0 -2 v-10','#697c42',1.8)
        for(let a=0;a<6;a++)o(Math.cos(a*1.047)*3,-10+Math.sin(a*1.047)*3,2.45,2.45,pale,null)
        o(0,-10,2.2,2.2,'#eb9d42',null)
      })
    }
    stroke('M-12 6 Q-3 8 3 6 M-6 3 l7 0','#fff1b8',2.4)
  }
  function cushion(){
    p('M-98 7 Q-100 -6 -86 -5 Q-79 -14 -67 -9 Q-59 -16 -47 -10 Q-40 -15 -24 -10 Q-18 -13 -8 -10 Q2 -14 13 -10 Q27 -15 36 -10 Q51 -15 60 -9 Q76 -16 85 -5 Q101 -5 98 7 Q95 19 79 18 Q64 31 45 22 Q31 31 19 25 Q1 34 -14 25 Q-37 32 -49 22 Q-70 29 -79 19 Q-96 19 -98 7Z','#a8d5d7','#4a787d',2)
    p('M-96 6 Q-98 -6 -86 -4 Q-78 -13 -67 -8 Q-60 -14 -47 -9 Q-39 -13 -24 -9 Q-16 -11 -8 -9 Q2 -12 13 -9 Q27 -14 36 -9 Q51 -13 60 -8 Q76 -15 85 -4 Q98 -3 96 6 Q90 16 80 11 Q68 24 48 15 Q35 26 17 18 Q3 27 -15 19 Q-35 25 -47 15 Q-68 23 -79 12 Q-93 15 -96 6Z','#fffef4',null)
    stroke('M-89 3 Q-42 -1 -7 2 T89 2','#458690',2.4)
    stroke('M-73 10 l5 2 M-65 12 l5 1 M33 13 l6 -2 M64 11 l4 -2','#b1d4d7',1.8)
    for(let x of [-89,89]) o(x,2,4.5,4.5,'#ffcb6c','#665442',1.5)
  }
  function hand(){
    p('M-1 31 L-16 17 Q-21 10 -13 10 L-6 14 L-7 -1 C-7 -9 2 -8 2 -2 L3 7 Q8 2 11 8 Q16 5 19 11 Q27 8 26 18 Q26 27 20 34Z','#fffaf0',ink,2)
    p('M-3 30 L22 32 L21 40 L-4 38Z','#f2ba6a',ink,1.8)
    stroke('M3 7 l0 5 M11 8 v5 M19 11 v4',ink,1.55)
  }
  function balloon(){
    p('M-6 19 l-10 -14 h32 l-10 14Z',null,ink)
    p('M-6 18 h13 l-2 8 h-9Z','#b58458')
    p('M-8 12 C-60 -52 60 -52 8 12 Z','#dc8156')
    p('M-5 12 C-39 -45 39 -45 5 12Z','#fff7d9')
    p('M-2 12 C-14 -45 14 -45 2 12Z','#ed9764',null)
    stroke('M-19 -9 Q-13 -3 -8 -8 Q0 -1 8 -8 Q14 -3 19 -9','#ac6f42',1)
  }
  const atlas=new Map()
  function draw(ctx,id,x,y,s=1,r=0,sy=s){
    if(!atlas.has(id)){
      const [name,a,b,d]=id.split(':')
      const [w,h]=({island:[100,100],animal:[60,64],cushion:[105,34],balloon:[30,44],hand:[32,42],heart:[14,12],star:[24,22],glint:[10,12]})[name]
      const img=document.createElement('canvas'),k=4
      img.width=w*2*k;img.height=h*2*k
      c=img.getContext('2d');c.scale(k,k);c.translate(w,h)
      c.lineCap=c.lineJoin='round'
      ;({animal,island,cushion,balloon,hand,heart,star,glint})[name](+a,+b,+d)
      atlas.set(id,{img,w,h})
    }
    const {img,w,h}=atlas.get(id)
    ctx.save();ctx.translate(x,y);ctx.rotate(r);ctx.scale(s,sy)
    ctx.drawImage(img,-w,-h,w*2,h*2);ctx.restore()
  }
  return draw
})()
