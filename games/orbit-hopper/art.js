/* Miniatures painted in local coordinates, then cached at print resolution. */
const Ink = (() => {
  const tau = 2*Math.PI, line='#594b44', milk='#fff9e8'
  let c, seed
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296}
  function path(d,f,s=line,w=1.65) {
    const p=typeof d==='string'?new Path2D(d):d
    if(f){c.fillStyle=f;c.fill(p)}
    if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
    return p
  }
  function oval(x,y,a,b,f,s=line,w=1.5,r=0){
    const p=new Path2D();p.ellipse(x,y,a,b,r,0,tau);return path(p,f,s,w)
  }
  function grain(x,y,w,h,n) {
    for(let i=0;i<n;i++){
      c.fillStyle=rnd()<.52?'#fffbe549':'#724f3924'
      c.fillRect(x+w*rnd(),y+h*rnd(),.2+rnd()*1.1,.25+rnd()*.7)
    }
  }
  function tile(size,scale,key,draw) {
    const t=document.createElement('canvas')
    t.width=t.height=size*scale
    c=t.getContext('2d'); c.scale(scale,scale);c.translate(size/2,size/2)
    c.lineJoin=c.lineCap='round';seed=key;draw()
    return t
  }
  function stamp(ctx,t,x,y,w,a=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.drawImage(t,-w/2,-w/2,w,w);ctx.restore()
  }
  function glint(x,y,s,f='#ffdd83',edge='#ab774b'){
    c.save();c.translate(x,y);c.scale(s,s)
    path('M0 -10 Q1 -1 7 0 Q1 1 0 10 Q-1 1 -7 0 Q-1 -1 0 -10Z',f,edge,.9)
    c.restore()
  }
  function tree(x,y,a,k,round){
    c.save();c.translate(x,y);c.rotate(a);c.scale(k,k)
    path('M-1 2L-1 -14H1L1 2','#b37645')
    if(round) oval(0,-17,7,11,'#a8bd78')
    else path('M-9 -6Q-3 -19 0 -31 Q3 -26 9 -7 Q1 -4 -9 -6Z','#759e80')
    path('M0 -5V-19M0 -10L-4 -14M0 -14L3 -17',0,'#45695b',1)
    c.restore()
  }
  function house() {
    c.save();c.rotate(-.27);c.translate(0,-70)
    path('M-11 2L-10 -17L0 -26L10 -17L11 3Z',milk)
    path('M5 -22L5 -30L9 -30L9 -19','#c68060')
    path('M-15 -15L-2 -30Q0 -32 2 -30L15 -15L12 -13L0 -24L-12 -12Z','#e67755')
    path('M-4 2V-6Q0 -12 4 -6V2','#a26d53',line,1.2)
    oval(0,-16,2.4,2.6,'#ffd470')
    path('M12 -34C9 -39 15 -40 14 -44 M17 -48l1 -2',0,'#907a67',1)
    c.restore()
    tree(-40,-58,-.65,.88);tree(7,-69,.12,.81,true);tree(20,-66,.24,.98)
  }
  const colors=['#85c9cb','#efa38b','#f8d380','#a8b2de','#f1b46b','#afd198']
  function planet(id) {
    const tint=colors[id]
    if(id===1){
      path('M-60 21C-140 86 -125 7 -4 -20C135 -64 130 -4 52 13L32 -11C96 -37 53 -36 0 -20C-83 5 -105 40 -60 14Z','#ffdc91')
    }
    if(id===4){
      path('M-64 -31Q-75 -84 -61 -82Q-49 -82 -22 -60 M26 -58Q56 -86 61 -79 Q70 -74 62 -28',tint,line,2.3)
      path('M-58 -47Q-66 -84 -42 -59M40 -55Q60 -80 56 -45','#ea8f75','#b67249',1.3)
    }
    const globe=new Path2D('M-1 -70 C38 -71 68 -42 70 -2 C72 37 39 70 1 70 C-38 71 -69 40 -70 2 C-72 -37 -40 -69 -1 -70Z')
    c.save();c.clip(globe);path(globe,tint,null)
    if(id===0) {
      const land='M-71 -41Q-52 -31 -42 -28C-35 -22 -28 -23 -18 -25C-10 -28 -17 -35 0 -37S30 -37 37 -47L53 -64L23 -80H-60Z M-74 -11C-55 -10 -60 1 -46 5S-30 17 -39 23 Q-47 29 -37 39 T-39 62 L-80 48Z M79 -14C53 -23 57 -13 49 -10C34 -6 54 9 46 19S14 26 12 42S40 50 8 80L74 50Z'
      c.save();c.translate(-1,3);path(land,'#e4e9c5',null);c.restore()
      path(land,'#aaca81','#64886e',1.3)
      path('M-66 -42Q-31 -34 -15 -47T40 -57L8 -76L-56 -57 M59 10Q63 31 33 39 Q29 47 58 45L79 9','#d4de8a',null)
      for(const [x,y] of [[-6,41],[-48,-15],[31,-24],[21,22],[-32,28],[-16,-19],[-26,48]]){
        c.save();c.translate(x,y);path('M-6 1Q-3 2 0 -1Q2 1 6 0',0,'#fefbe5',1.3);c.restore()
      }
      for(let i=0;i<14;i++)oval(rnd()*57-36,-43-rnd()*16,1.5,1.2,'#82a66c',null)
    } else if(id===1) {
      c.save();c.rotate(-.29)
      path('M-78 -49Q-5 -17 77 -54V-72H-77Z M-74 -13Q-53 2 77 -17V-5Q26 6 -76 -3Z M-78 28Q-28 52 77 23V55Q-35 80 -77 39Z','#ffd29c',null)
      path('M-75 -42 Q-8 -7 70 -44 M-70 19Q6 41 74 14 M-61 52Q-16 69 67 49',0,'#d57e72',4)
      path('M-69 -46Q-14 -22 60 -49 M-68 -14Q0 -1 61 -14 M-52 39Q2 54 55 33',0,'#fff2c8',2.1)
      oval(43,-22,14,5,'#fbc18d','#c87e64',1);oval(45,-22,8,2,'#ffe3b8',null)
      c.restore()
    } else if(id===2) {
      for(const [x,y,r] of [[-41,-31,13],[1,-48,7],[51,-17,15],[23,43,11],[-42,32,7],[-11,39,5],[32,24,4],[-60,7,6],[-26,-50,4]]){
        const a=Math.atan2(y,x)+1.57
        oval(x-1,y+2,r,r*.78,'#ffedab',null,1,a)
        oval(x,y,r,r*.78,'#e7ab62','#ba8351',1.1,a)
        oval(x+1,y+2,r*.72,r*.48,'#f8c777',null,1,a)
      }
    } else if(id===3) {
      path('M-75 -30L-37 -51L-12 -28L12 -39L50 -27L74 -48V-75H-75Z M-76 17L-35 33L-26 48L7 31L28 36L74 10V76H-70Z','#d8e1f0','#797ba1')
      path('M-64 -30L-32 -43L-22 -30L-40 -35Z M-42 37L-23 58L17 36L-14 69Z M34 37L58 28L51 39Z','#f7f4ea',null)
      glint(-48,1,.72,milk,'#7f81a3');glint(38,-16,.54,milk,'#7f81a3')
    } else if(id===4) {
      path('M-24 -70Q-15 -18 -10 -69M-5 -70Q3 -2 9 -70M15 -70Q20 -22 30 -66 M-72 -14Q-28 -6 -71 0M72 -16Q33 -7 72 -3','#c98149',null)
      oval(0,57,43,29,'#fff0c7',null)
    } else {
      for(let i=0;i<45;i++){
        const a=rnd()*tau,r=35+rnd()*38
        oval(Math.sin(a)*r,Math.cos(a)*r,2+rnd()*5,2,'#81ae73',null,0,a)
      }
    }
    path('M-68 5C-34 75 59 55 59 -36L85 6L60 70L-30 91Z','#614e642e',null)
    path('M-70 -9Q-40 -75 28 -62L-10 -82L-56 -58Z','#fffdec82',null)
    for(let i=0;i<15;i++){
      const a=.23+i*.084,x=64*Math.cos(a),y=64*Math.sin(a)
      path('M'+x+' '+y+'l-5 -4',0,'#6947424f',.85)
    }
    grain(-70,-70,140,140,4900);c.restore()
    path(globe,null,line,2.25);oval(-.3,.7,71.1,70.3,null,'#73564382',.78)
    path('M-56 -28Q-51 -39 -41 -46M-37 -49l5 -3',0,'#fffcee',3)
    if(id===0)house()
    if(id===1){
      path('M-70 7C-135 71 37 22 84 -14 Q94 -23 67 -20 L64 -29 C130 -41 117 -9 69 14 C-20 55 -155 72 -69 0Z','#ffe3a1',line,1.9)
      path('M-93 31C-85 57 116 -4 96 -24',null,'#db9669',4)
      path('M-79 37Q-40 40 33 14',null,milk,1.9)
    }
    if(id===5){
      path('M-3 -68Q-9 -88 7 -96M-5 -71Q-30 -68 -32 -92Q-13 -91 -5 -71M-4 -74Q4 -96 32 -88Q23 -66 -4 -74','#7fa276')
      for(const [x,y] of [[-38,-43],[32,34],[45,21]]){
        for(let j=0;j<5;j++)oval(x+Math.cos(j*tau/5)*8,y+Math.sin(j*tau/5)*8,6,6,milk,'#966e53',.92)
        oval(x,y,5,5,'#ffbc61')
      }
    }
    if(id===3)path('M-42 -57L-32 -82L-20 -69L-7 -94L7 -67L22 -79L36 -59Q-2 -45 -42 -57Z','#e3eef2',line,2)
  }
  // Draw the expressions separately so the eyes can follow the pilot.
  const worlds=[]
  function world(ctx,id,x,y,r,time,win=false,dx=0){
    const t=worlds[id] ||= tile(230,3,id+181,()=>planet(id))
    stamp(ctx,t,x,y,r*230/70)
    c=ctx;c.save();c.translate(x,y);c.scale(r/70,r/70)
    c.translate(id===1?-7:0,id===1?-10:1);c.rotate(id%2?.1:-.08)
    for(const q of [-1,1]){
      oval(27*q,5,8,4.8,'#f38a76c9',null)
      for(let j=0;j<3;j++){
        const xx=27*q-3+j*3
        path('M'+xx+' 6l1 -2',null,'#bb604e',.75)
      }
      c.save();c.translate(17*q,-3)
      if(win||id===1||((time+id)%4.6)<.14)path(win?'M-5 1Q0 -7 5 1':'M-5 -1Q0 6 5 -1',null,'#483d39',2.7)
      else {oval(dx,0,3.5,5,'#473934',null);oval(dx-.8,-1.6,1.15,1.35,milk,null)}
      c.restore()
    }
    path(win?'M-6 5Q-1 7 6 4Q5 16 0 15Q-5 14 -6 5Z':id===4?'M-7 7Q-3 12 0 6Q3 12 7 7':id===2?'M-3 7C-3 1 4 1 4 7C4 13 -3 13 -3 7Z':'M-5 5Q0 12 5 5',win?'#a65849':null,'#503e36',2.1)
    if(id===4)for(let q of [-1,1]){c.save();c.scale(q,1);path('M39 3l17 -3M39 8l17 4',null,line,1.4);c.restore()}
    c.restore()
  }
  const rocket=tile(120,5,7,()=>{
    path('M-17 -10Q-29 -20 -30 -29Q-8 -32 7 -12M-17 10Q-29 20 -30 29Q-8 32 7 12','#db6351',line,2.4)
    path('M-19 -13L-30 -12L-30 12L-19 13Z','#729499',line,2.3)
    path('M-24 -10V10M-28 -4V6',null,line,1.6)
    const body=path('M-21 -14Q11 -27 39 -1Q39 2 34 5Q10 24 -21 14Q-26 0 -21 -14Z',milk,line,2.4)
    c.save();c.clip(body)
    path('M-25 6Q6 18 40 -5L28 20H-30','#e6ccae',null)
    path('M17 -19Q27 0 16 19H46V-16Z','#ee674d',line,1.7)
    path('M-14 -19Q-20 0 -14 19',null,'#e66b50',5)
    path('M22 -8L29 -5',null,'#fff5cd',2)
    for(let i=-2;i<=2;i++)oval(-11,i*5,.8,.8,line,null)
    grain(-24,-20,67,40,900);c.restore()
    oval(4,-1,11,11,'#efb76e',line,2)
    oval(4,-1,8.2,8.2,'#53929d',line,1.6)
    path('M-2 -2Q0 -7 5 -6M7 -5L8 -4',null,milk,2)
    path('M-30 0Q-24 -5 -8 0Q-24 5 -30 0Z','#ee765a',line,1.7)
  })
  function ship(ctx,x,y,a,w,t,boost=false) {
    c=ctx;c.save();c.translate(x,y);c.rotate(a);c.scale(w/70,w/70)
    c.save();c.translate(-31,0);c.scale((boost?1.48:.8)+.12*Math.sin(t*47),1)
    path('M0 -8Q-8 -15 -32 1Q-13 12 0 8Z','#f99a53','#a3593b',1.2)
    path('M-1 -4Q-6 -7 -21 0Q-8 7 -1 4Z','#ffe993',null)
    c.restore();stamp(ctx,rocket,0,0,120);c.restore()
  }
  const stars=[0,1].map(active=>tile(54,4,22,()=>{
    path('M-4 -18 Q0 -26 4 -17L9 -8L19 -7 Q26 -6 20 1L13 8L14 18Q14 23 8 20L0 16L-10 21Q-16 24 -15 16L-13 7L-21 -1Q-26 -7 -18 -8L-8 -9Z',active?'#ffcf4f':'#f6e8ce',active?'#865234':'#a6987b',2.2)
    if(active){
      path('M-13 16Q3 10 18 -4L11 7L12 19L0 14L-12 19Z','#f5a83f',null)
      path('M-15 -4L-6 -5L-1 -15',null,milk,3)
      grain(-11,-9,22,23,210)
    }
  }))
  function star(ctx,x,y,w,a=0,on=true){stamp(ctx,stars[+on],x,y,w*1.16,a)}
  return {world,ship,star,tile,stamp,glitter(ctx,...args){c=ctx;glint(...args)}}
})()
