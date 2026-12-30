// Orthographic paper model. Local drawing units are hundredths of a half diagonal.
function PaperTown(canvas, sheet) {
  'use strict';
  const c=canvas.getContext('2d'), pi=Math.PI, ink='#73543e', pale='#fff4cc';
  const sin=Math.sin, cos=Math.cos, mix=(a,b,f)=>a+(b-a)*f;
  const palettes=[
    ['#f9dbac','#e6ac78','#c88259','#8f4b30'],
    ['#c5ded5','#8bb8b0','#68928f','#416769'],
    ['#ffdfbe','#f1ad92','#cc7560','#8e503e'],
    ['#f9ecca','#dbcca0','#beab7e','#867651'],
    ['#cddce2','#97b2c7','#6f93aa','#475d74']
  ];
  function fill(path,color,line,w=1.65){
    if(color){c.fillStyle=color;c.fill(path)}
    if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke(path)}
  }
  function draw(d,col,line=ink,w){fill(new Path2D(d),col,line,w)}
  function line(d,col=ink,w=1.6){draw(d,null,col,w)}
  function oval(x,y,a,b,col,l,w){const p=new Path2D();p.ellipse(x,y,a,b,0,0,pi*2);fill(p,col,l,w)}
  function box(x,y,w,h,col,l,r=0){const p=new Path2D();p.roundRect(x,y,w,h,r);fill(p,col,l)}
  function shade(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
  }
  function local(x,y,k,fn){c.save();c.translate(x,y);c.scale(k,k);fn();c.restore()}
  function sun(x,y,r) {
    local(x,y,r/25,()=>{
      for(let i=0;i<10;i++){
        c.rotate(pi/5);
        draw('M-4 -18 Q-2 -25 0 -27 Q3 -25 5 -18Z','#f8a540','#aa662b',1.25)
      }
      oval(0,0,18,18,shade(-16,32,'#fff19a','#ffc455'),'#ab6225',1.6);
      line('M-14 -4 Q-11 -14 0 -14','#fff9c4',3);
      for(let i of [-1,1])oval(i*6,0,1.75,2.6,'#754026');
      line('M-3 4 Q0 8 3 4','#754026',1.5)
    })
  }
  function star(x,y,k){
    local(x,y,k,()=>draw('M0 -13 Q2 -1 10 0 Q2 1 0 13 Q-2 1 -10 0 Q-2 -2 0 -13','#fff1a4','#d48d36',1.2))
  }
  function windowPane(style,pal){
    draw('M-16 24 V-4 C-15 -26 15 -26 16 -4 V24Z','#fff2cf',ink,1.55);
    draw('M-12 21V-5C-12 -21 12 -21 12 -5V21Z',shade(-14,36,'#466573','#87a4a0','#c0d6b2'));
    line('M0 -16V22M-13 -3H13M-12 10H12','#ffebb9',2.8);
    line('M-10 5L-5 0M3 17L8 12','#f9f6d594',2.1);
    if(style===0){
      for(let i of [-1,1])local(0,0,1,()=>{
        c.scale(i,1);box(16,-6,10,29,pal[2],ink,2);
        line('M18 -1H24M18 4H24M18 10H24M18 15H24',pal[0],1.3)
      })
    }
    box(-20,21,40,5,'#ffe2b0',ink,1.5);
    if(style===1){
      draw('M-23 19L22 19L18 31H-18Z','#da8761');
      for(let i=0;i<9;i++){
        local(i*4.7-18,20,.8,()=>{
          c.rotate(sin(i)*.8);
          draw('M0 0Q-10 -7 -3 -15Q6 -9 0 0Z',i%2?'#819759':'#a2b96b','#657044',1)
        })
      }
      for(let i of [-12,1,13]){
        oval(i,10,4,4,'#ee835c','#99533f',1);oval(i,9,1.6,1.6,'#fff1ab')
      }
    }
    if(style===2){
      for(let i=0;i<6;i++)local(-24+8*i,0,1,()=>{
        draw('M0 -18L2 -30H9L8 -18V-14Q4 -9 0 -14Z',i%2?'#fff0cd':pal[2],ink,1)
      });
      line('M-23 -30H25','#836143',2)
    }
  }
  function wall(h,style,pal,light) {
    box(0,0,100,h,shade(0,h,light?pal[1]:pal[2],light?pal[0]:pal[1],light?pal[0]:pal[1]),'#886247');
    box(0,0,100,11,pal[2],ink);
    box(-1,h-12,102,8,pal[1],ink);
    line('M0 14H100M0 '+(h-10)+'H100','#fff3cd99',2.5);
    for(let j=0;j<7;j++){
      let x=(j*23+style*9)%85,y=18+(j*31+style*27)%(h-38);
      line('M'+x+' '+y+'h12v-4',pal[3]+'51',1.25)
    }
    line('M7 11V'+(h-13)+'M93 11V'+(h-13),pal[3]+'66',1.3);
    if(h>70)local(50,Math.min(h*.51,57),h>94?1.06:.84,()=>windowPane(style%3,pal));
    if(h>159)local(50,h-46,.83,()=>windowPane((style+1)%3,pal))
  }
  function point(x,z,ang){
    const a=ang*pi/2;
    return [(x-z)*cos(a)-(x+z)*sin(a), .56*((x+z)*cos(a)+(x-z)*sin(a))]
  }
  function sides(angle,scale,fn){
    for(let j=0;j<4;j++){
      const [x,y]=point(-scale/2,-scale/2,angle+j),[u,v]=point(scale/2,-scale/2,angle+j);
      if(x-u<.1)continue;
      c.save();c.transform((x-u)/100,(y-v)/100,0,1,u,v);fn(j,y<v);c.restore()
    }
  }
  function plane(angle,size,fn) {
    const [x,y]=point(size,0,angle),[z,w]=point(0,size,angle);
    c.save();c.transform(x,y,z,w,0,0);fn();c.restore()
  }
  function foundation(p,angle,pal) {
    if(p.bridge){
      oval(0,28,39,22,'#896048',ink,2);
      oval(0,18,39,22,'#f2be72',ink,2);
      return
    }
    if(p.type==='L'){
      sides(angle,64,(j,light)=>{
        const h=p.h+14;
        box(0,0,100,h,light?'#edcb7f':'#d09f60',ink);
        for(let y=h-17;y>22;y-=20)line('M10 '+y+'h80','#885f41',3);
        for(let x of [0,86])box(x,0,14,h,'#658988',ink);
      });return
    }
    sides(angle,86,(j,light)=>wall(p.h,(j+p.i)%3,pal,light))
  }
  function deck(p,angle,pal,bridge) {
    if(p.bridge){
      const a=angle+bridge+(p.type==='X'?0:1);
      plane(a,1,()=>{
        box(-49,-24,98,48,'#c99254',ink,3);
        for(let i=-2;i<=2;i++){
          box(i*20-9,-31,18,62,shade(-30,60,'#ffe4a7','#ddb075'),ink,2);
          line('M'+(i*20-6)+' -25v49','#fff4c3',1.8);
          for(let y of [-25,25])oval(i*20,y,2.6,2.6,'#745647')
        }
        for(let y of [-31,31])box(-46,y-3,92,6,'#bd6552',ink,2)
      });return
    }
    sides(angle,100,(j,light)=>{
      box(0,0,100,15,light?'#efce9e':'#cb9562',ink);
      box(0,8,100,7,pal[2],ink);
      for(let k=1;k<4;k++)line('M'+25*k+' 0v7','#9d7952',1)
    });
    plane(angle,1,()=>{
      const color=p.type==='!'?'#ffe5c7':p.type==='L'?'#b9dcd2':p.type==='S'?'#f6c99d':'#fff3d1';
      box(-50,-50,100,100,shade(-50,100,'#fff9e2',color,'#f6dba9'),ink,2);
      box(-43,-43,86,86,null,'#c6a77a',2);
      for(let j=0;j<4;j++){
        c.rotate(pi/2);line('M-39 -23V-39H-26M-11 -49V-43','#ffffec',2.7);
        oval(-35,-35,2,2,pal[2])
      }
      if(p.type==='!'){
        line('M-49 -25L-24 -21L-28 -8L-3 -3L-10 12L15 17L10 34L33 49M-3 -3L8 -19L24 -14L38 -50','#9c4838',5);
        line('M-45 -42V42H42V-42H-45','#b25440',3)
      }
      if(p.type==='L'){
        for(let s of [-1,1])box(-45,s*38-5,90,10,'#6f9e99',ink,1)
      }
    })
  }
  function home(locked){
    oval(0,4,56,22,'#78473436');
    draw('M-40 -54L-15 -93L20 -86L42 -62L41 -7L-8 12L-40 1Z','#fff0cd',ink,2);
    draw('M-40 -54L-8 -42V12L-40 0Z','#efbd86');
    line('M-35 -33L-15 -27M-36 -26L-19 -20','#cc9268',2);
    draw('M-30 -1V-15Q-26 -24 -20 -11V3Z','#799a98');
    draw('M-51 -51L-21 -96L16 -94L-8 -34L-49 -43Z',shade(-94,55,'#f9ae76','#d46348'),ink,2.5);
    for(let i=0;i<3;i++)line('M'+(-42+i*11)+' '+(-44+i*2)+'l26 -43','#ffcd93',2);
    line('M-41 -66L2 -56M-32 -80L8 -73','#b8533e',1.65);
    draw('M-15 -36L15 -98Q17 -101 21 -96L52 -58L47 -51L19 -82L-8 -32Z','#ec7756',ink,2.6);
    oval(17,-54,9,10,'#e2ac58',ink,2);oval(17,-54,5,6,'#fff5ad');
    draw('M0 8V-20C0 -41 30 -47 30 -25V-4Z',locked?'#809897':'#855238',ink,2);
    if(!locked)draw('M4 6V-19C4 -38 26 -41 26 -25V-3Z',shade(-35,42,'#f3b956','#fff6a0'),'#976340');
    else {
      line('M6 -18V-27C6 -41 22 -41 22 -27V-18','#614938',5);
      box(1,-23,27,21,'#f1ad4a',ink,4);oval(14,-14,3,4,ink)
    }
    line('M17 -96V-127',ink,3);
    draw('M18 -126Q33 -133 47 -124L37 -117L47 -109Q31 -116 18 -108Z','#eb6c49');
    oval(17,-128,3,3,'#ffd880',ink,1)
  }
  function mechanism(p,state) {
    if(p.type==='L'){
      oval(0,0,36,20,'#557e79','#614938',2);
      local(0,0,1,()=>{if(state.raised)c.scale(1,-1);line('M-18 4L0 -7L18 4','#fffbda',6)})
    }
    if(p.type==='S'){
      oval(0,2,29,15,'#c2844c',ink,2);
      oval(0,-4,29,14,'#ffda8c',ink,2);
      const x=state.crossed?18:-18;
      line('M0 -4L'+x+' -35',ink,9);line('M0 -4L'+x+' -35','#ffd289',4);
      oval(x,-37,14,13,'#d96147',ink,2);oval(x-4,-42,4,3,'#ffb284')
    }
  }
  function mouse(x,y,k,frame,flip){
    local(x,y,k,()=>{
      if(flip)c.scale(-1,1);
      c.drawImage(sheet,frame%2*384,Math.floor(frame/2)*384,384,384,-85,-[153,148,151,154][frame],170,170)
    })
  }
  function scene(board,s,theme,anim,hint,focus) {
    const W=canvas.clientWidth,H=canvas.clientHeight,dpr=Math.min(devicePixelRatio||1,2.5);
    if(!W||!H)return [];
    const w=Math.round(W*dpr),h=Math.round(H*dpr);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);
    c.lineCap=c.lineJoin='round';
    const from=anim?.prev||s, f=anim?.f??1, walking=s.at!==from.at;
    const angle=from.view+(from.view===s.view?0:anim.a==='left'?-f:f);
    const lift=mix(from.raised,s.raised,f),bridge=mix(from.crossed,s.crossed,f);
    
    const pts=board.map((t,i)=>{
      const p=Village.project(t,s,angle,lift);
      const bridge=t[3]==='X'||t[3]==='Z';
      const h=bridge?16: t[3]==='L'?78+lift*112:90+Math.max(0,p.height)*30+(i+theme)%3*10;
      return {...p,x:p.x*100,y:p.y*56,i,type:t[3],h,bridge,goal:i===board.length-1}
    });
    const left=Math.min(...pts.map(p=>p.x))-119, right=Math.max(...pts.map(p=>p.x))+119;
    const top=Math.min(...pts.map(p=>p.y))-164, bottom=Math.max(...pts.map(p=>p.y+p.h))+94;
    const k=Math.min(W/(right-left),H/(bottom-top),1.32);
    const ox=W/2-(right+left)*k/2,oy=H/2-(top+bottom)*k/2;
    c.setTransform(w/W*k,0,0,h/H*k,ox*w/W,oy*h/H);
    const order=pts.filter(p=>!(from.gone & 1<<p.i)).sort((a,b)=>a.depth-b.depth||a.height-b.height);
    const pal=p=>palettes[p.type==='L'?1:p.type==='!'?2:(p.i+theme)%palettes.length];
    for(const p of order){
      const y=p.y+p.h+43;
      for(let j=0;j<16;j++)oval(p.x-5,y,99-j*3.4,38-j*1.6,'#704b2905')
    }
    function drawPart(p,fn){
      local(p.x,p.y,1,()=>{
        if(s.gone&1<<p.i){c.translate(0,64*f*f);c.globalAlpha=1-f}
        fn()
      })
    }
    for(const p of order)drawPart(p,()=>foundation(p,angle,pal(p)));
    // Section cut: restore each walkable roof over walls that would hide it.
    for(const p of order)drawPart(p,()=>deck(p,angle,pal(p),bridge));
    const show=!anim, choices=Village.options(board,s),locked=Village.collect(board)!==s.suns;
    // The double rope sags along the same parabola as the sliding traveller.
    const riding=walking&&board[s.at][3]==='C'&&board[from.at][3]==='C'&&Math.abs(pts[s.at].y-pts[from.at].y)<1;
    if(show||riding)for(const p of order)for(const q of order){
      if(p.type!=='C'||q.type!=='C'||q.x<p.x||Math.abs(p.y-q.y)>1||!Village.joins(board,s,p.i,q.i))continue;
      const span=q.x-p.x,live=p.i===s.at||q.i===s.at;
      local(p.x,p.y,1,()=>{
        for(const h of [0,10]){
          const d='M0 '+h+' Q'+span/2+' '+(h+36)+' '+span+' '+h;
          line(d,'#fff9db',9);line(d,live?'#197962':'#69567c',5)
        }
        for(let x=55;x<span-40;x+=23){const y=72*x/span*(1-x/span);line('M'+x+' '+y+'v10','#956037',5)}
      })
    }
    if(show){
      for(const p of order)for(const q of order){
        if(p.i>=q.i||!Village.joins(board,s,p.i,q.i))continue;
        if(p.type==='C'&&q.type==='C'&&Math.abs(p.y-q.y)<1)continue;
        const active=(p.i===s.at&&choices.includes(q.i))||(q.i===s.at&&choices.includes(p.i));
        local((p.x+q.x)/2,(p.y+q.y)/2,1,()=>{
          c.rotate(Math.atan2(q.y-p.y,q.x-p.x));
          line('M-32 0H32','#fff9df',active?19:13);
          line('M-32 0H32',active?'#267461':'#967451',active?10:5);
          for(let x of [-15,0,15])oval(x,0,active?3:1.6,active?3:1.6,'#fff3c1')
        })
      }
      for(const i of choices)if(typeof i==='number'&&i!==s.at){
        const p=pts[i];
        local(p.x,p.y,1,()=>{
          const stroke='M-83 0L0 -46L83 0L0 46Z';
          line(stroke,'#fffde5',10);line(stroke,'#287967',5.5);
          if(!p.goal&&(!p.type||p.type==='*'&&s.suns&1<<i)){
            oval(0,0,17,11,'#287967','#fefbe2',3);
            oval(0,0,6,4,'#ffeb9a')
          }
        })
      }
    }
    for(const p of order)drawPart(p,()=>{
      if(p.goal&&s.at!==p.i) local(0,0,order.some(q=>q.i!==p.i&&Math.abs(q.x-p.x)<35&&q.y<p.y)? .69:.91,()=>home(locked));
      if(p.type==='*'&&!(s.suns&1<<p.i)){
        oval(0,2,24,10,'#99652842');sun(0,-23,34)
      }
      if(p.type==='C'){
        oval(0,4,36,19,'#916292',ink,3);
        oval(0,0,35,18,'#e9bade',ink,2);
        line('M-7 -7L-20 0L-7 7M7 -7L20 0L7 7','#5b3668',5);
        if(p.i===s.at)line('M-51 10L-39 19M51 10L39 19','#794074',6)
      }
      if(p.i!==s.at)mechanism(p,s);
    });
    const a=pts[from.at],b=pts[s.at],mx=mix(a.x,b.x,f),my=mix(a.y,b.y,f)+(riding?72*f*(1-f):0);
    const atTool=b.type==='L'||b.type==='S';
    const small=order.some(q=>q!==b&&Math.abs(q.x-b.x)<45&&Math.abs(q.y-b.y+112)<25);
    const scale=small?.68:atTool?.78:.94;
    const flip=walking?b.x<a.x:b.x>pts.at(-1).x;
    const dir=flip?-1:1;
    const frame=walking?(b.y<a.y?2:1):Village.won(board,s)?3:0;
    oval(mx,my+7,41,14,'#60452942');
    mouse(mx-(atTool?dir*23:0),my+7-(walking&&!riding?Math.abs(sin(pi*f*3))*12:0),scale,frame,flip);
    if(atTool&&!walking)local(mx+dir*31,my+9,.85,()=>mechanism(b,s));
    if(anim&&s.suns!==from.suns)for(let i=0;i<6;i++)star(b.x+sin(i*pi/3)*f*80,b.y-40+cos(i*pi/3)*f*70,sin(pi*f));
    if(show){
      for(let i of [hint,focus]){
        if(!Number.isInteger(i))continue;
        const p=pts[i];local(p.x,p.y,1,()=>{
          // Keep the far rim behind characters and upright props.
          const path=p.i===s.at||p.goal||p.type==='S'?'M-93 0L0 52L93 0':'M-93 0L0 -52L93 0L0 52Z';
          line(path,'#fffdeb',13);line(path,i===hint?'#cb5925':'#3f5889',7);
          if(i===hint)draw('M-23 27L0 7L23 27H10V54H-10V27Z','#f59642',ink,3)
        })
      }
    }
    return pts.map(p=>({x:ox+k*p.x,y:oy+k*p.y,r:k*100}))
  }
  return scene
}
