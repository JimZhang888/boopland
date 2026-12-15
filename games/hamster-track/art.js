/* The wheel contact point is the local origin of the car. */
function Illustrate(c){
  const brown='#805238', ink='#604437', cream='#fff5da', pine='#526654', paths=new Map();
  c.lineCap=c.lineJoin='round';
  function transform(x,y,s,r,fn){
    c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore()
  }
  function grad(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g
  }
  function paint(p,f,s,w){
    if(f){c.fillStyle=f;c.fill(p)}
    if(s){
      c.strokeStyle=s;c.lineWidth=w;c.stroke(p);
      if(w>1.4){c.save();c.translate(-.65,.8);c.globalAlpha*=.31;c.lineWidth=w*.55;c.stroke(p);c.restore()}
    }
  }
  function shape(d,f,s=brown,w=1.9){
    let p=paths.get(d);
    if(!p){p=new Path2D(d);if(paths.size<500)paths.set(d,p)}
    paint(p,f,s,w);return p
  }
  function line(d,s=brown,w=1.3){shape(d,null,s,w)}
  function oval(x,y,rx,ry,f,s,w=1.6,a=0){
    const p=new Path2D();p.ellipse(x,y,rx,ry,a,0,Math.PI*2);paint(p,f,s,w)
  }
  function box(x,y,w,h,r,f,s=brown,b=1.9){
    const p=new Path2D();p.roundRect(x,y,w,h,r);paint(p,f,s,b);return p
  }
  function shadow(x,y,w,h,alpha=.17){
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,.2,0,0,1);g.addColorStop(0,'rgba(122,70,39,'+alpha+')');g.addColorStop(1,'rgba(121,73,36,0)');
    oval(0,0,1,1,g);c.restore()
  }
  function bolt(x,y,r=3){
    oval(x,y,r,r,'#ffd692',brown,1.4);
    oval(x-1,y-1,r*.45,r*.37,cream);
    c.beginPath();c.moveTo(x-r*.46,y+r*.55);c.lineTo(x+r*.56,y-r*.43);c.strokeStyle='#986838';c.lineWidth=1.1;c.stroke()
  }
  function wheel(x,spin){
    transform(x,-14,1,spin,()=>{
      oval(0,0,14,13.9,grad(-14,28,'#897361','#52463d'),ink,1.8);
      for(let i=0;i<12;i++){
        c.rotate(Math.PI/6);line('M-1 -13 L1 -11.5','#b79d7b',1)
      }
      oval(0,0,9.2,9.5,'#f4bd72','#4d3930',1.4);
      oval(0,0,6.6,6.6,'#e78c55','#fff2bb',1.4);bolt(0,0,3.3)
    })
  }
  function driver(t,action){
    const happy=action==='win',sad=action==='sad',fly=action==='fly';
    oval(14,-99,13,14,'#d78e50',brown,2,.31);
    oval(17,-99,8,9,'#f4b08a','#bf7550',1.2);
    shape('M-38 -54 Q-43 -72 -32 -89 C-25 -100 -15 -102 -9 -103 L-13 -108 Q-5 -108 0 -103 Q1 -108 7 -108 L5 -102 C23 -100 31 -85 33 -78 Q45 -69 39 -57 C35 -45 17 -43 5 -42 L-20 -40 Q-36 -43 -38 -54Z',grad(-107,65,'#ffe1a0','#f6b560','#d88948'));
    shape('M-38 -56 C-34 -75 -14 -64 -5 -76 C0 -80 -3 -89 5 -91 C15 -94 16 -81 21 -77 Q27 -74 33 -78 Q46 -67 37 -55 C30 -44 -8 -40 -21 -42 Q-33 -43 -38 -56',grad(-91,51,'#fff0cc','#fff9e9','#f2c798'),null);
    line('M-37 -61 Q-40 -56 -36 -51 M-39 -58 Q-38 -49 -30 -46 M32 -79 Q44 -72 40 -61 Q39 -52 28 -48',brown,1.9);
    line('M-10 -99 Q-4 -102 0 -97 M-6 -97 l4 2 M23 -91 l2 4 M27 -86 l1 3 M-34 -75 l3 -6 M-33 -70 l3 -5','#c88146',1.25);
    shape('M-34 -84 C-51 -89 -47 -112 -32 -113 C-19 -115 -12 -103 -16 -95',grad(-113,30,'#ffe2a4','#f2a359'));
    shape('M-34 -89 C-45 -93 -41 -107 -32 -107 Q-20 -107 -21 -96 Q-29 -97 -34 -89','#f4a080','#c47b55',1.3);
    line('M-42 -101 Q-39 -112 -29 -110 M-31 -87 Q-26 -92 -23 -91 M-23 -95 l4 -2','#ffecc6',1.85);
    oval(-12,-67,10,5.5,'#f8a184bb',null,0,-.16);
    oval(32,-69,5.8,4.4,'#f3a17caa');
    line('M-18 -65 l2 -4 M-13 -65 l2 -4 M-8 -66 l2 -4 M31 -67 l2 -4','#d67c5f',1);
    const blink=t%4.35<.12;
    for(const [x,y,s] of [[-6,-78,1],[25,-80,.78]]){
      transform(x,y,s,0,()=>{
        if(happy||blink)line(happy?'M-5 1 Q0 -7 5 0':'M-5 0 Q0 3 5 -1',ink,2.8);
        else{
          oval(0,0,3.85,5.3,'#51362a','#503126',1);
          oval(1.1,-2,1.45,1.65,'#fffdf1');oval(-1.3,2.4,.65,.8,'#e4b788');
          if(sad)line('M-4 -8 Q1 -8 4 -11',ink,1.6)
        }
      })
    }
    shape('M9 -73 Q12 -75 16 -74 Q19 -73 14 -70 Q12 -69 9 -73','#ab6048',ink,1.1);
    if(fly||happy){
      shape('M7 -67 Q13 -64 20 -68 Q18 -55 12 -58 Q8 -60 7 -67','#863e32',ink,1.4);
      oval(13,-61,3.3,2,'#f9a989')
    }else if(sad)oval(14,-64,3.4,3.1,'#975048',ink,1);
    else line('M6 -68 Q9 -62 13 -68 Q17 -62 21 -68 M13 -69 l0 1',ink,1.8);
    line('M-22 -66 l-14 -4 M-21 -62 l-17 2 M34 -67 l11 -4 M35 -63 l10 1','#8a5940',1.15);
    transform(-30,-50,1,Math.sin(t*9)*.095+(fly?.25:0),()=>{
      shape('M0 -5 C-16 -3 -28 -19 -46 -9 L-38 -4 L-44 3 Q-31 -3 -22 3 Q-8 11 3 4Z',grad(-12,18,'#a6ceb4','#4f917e'),'#50634a',1.6);
      line('M-34 -10 l4 9 M-29 -10 l4 9','#ffe9ae',2);
      line('M-21 -5 Q-11 2 0 0','#416a5c',1.15)
    });
    shape('M-35 -53 Q-9 -43 17 -51 L19 -42 Q-2 -35 -32 -40Z','#6aa998',pine,1.65);
    oval(-34,-48,8,6,'#7db49b',pine,1.6,-.4);
    line('M29 -36 l11 -16',ink,5);
    oval(38,-51,5,13,'#876748',ink,2,-.68);
    line('M34 -60 l9 12','#e8b986',1.5);
    oval(29,-51,8,6,cream,brown,1.7,-.58)
  }
  function car(x,y,scale,angle,spin,t,action,land=0){
    transform(x,y,scale,angle,()=>{
      c.save();c.translate(0,land*4);
      shape('M-53 -36 Q-62 -51 -51 -56 Q-43 -59 -37 -46 L2 -36Z','#995538',ink);
      transform(0,-Math.sin(t*3.3)*1.1+land*4,1,action==='fly'?-.07:0,()=>driver(t,action));
      shape('M-56 -41 Q-57 -47 -48 -46 Q-13 -39 11 -43 Q26 -47 46 -45 C60 -43 66 -24 57 -17 Q48 -10 -34 -13 Q-55 -14 -56 -41Z',grad(-46,36,'#ffa867','#e97547','#bb4f35'),ink,2.1);
      shape('M-54 -37 Q-2 -30 59 -36 L60 -31 Q-9 -25 -53 -32Z','#ffe7aa','#b56744',1);
      line('M-52 -43 Q-33 -39 -19 -40 M36 -42 q12 -2 16 2','#ffe0a6',2.2);
      box(-61,-25,12,7,3,'#e4bc83');
      box(51,-22,15,7,3,'#ecd4a1');
      oval(57,-34,5,7,'#fcd479',brown,1.7,-.3);
      oval(58,-36,2,3,'#fffbd5');
      oval(1,-28,12,11,'#ffedbb','#b86038',1.25);
      transform(1,-28,.67,-.32,()=>{
        shape('M-8 -3 Q-9 8 0 10 Q10 8 8 -4Z','#d6873d',brown);
        shape('M-10 -1 Q-12 -9 0 -9 Q12 -9 10 -1Z','#987047',brown);
        line('M0 -9 q1 -5 4 -5',brown,2.2);line('M-5 1 l1 4',cream,1.3)
      });
      oval(-17,-44,9,6.9,grad(-51,13,'#fffbe7','#f8d3a2'),brown,1.6,-.14);
      line('M-20 -42 l1 4 M-15 -42 l1 3','#c38c63',1.3);
      c.restore();
      wheel(-35,spin);wheel(36,spin)
    })
  }
  function star(x,y,size,tilt=0,dim=false){
    transform(x,y,size/24,tilt,()=>{
      const d='M-5 -16 Q0 -29 6 -16 L10 -9 L20 -8 C29 -7 26 -1 20 5 L16 9 L17 19 Q18 26 10 22 L0 17 L-12 22 Q-20 25 -17 13 L-16 8 L-24 0 Q-30 -8 -19 -9 L-9 -10Z';
      c.save();c.translate(0,2);shape(d,dim?'#ded3be':'#e6a24a',dim?'#a59176':'#aa682f',2.25);c.restore();
      shape(d,dim?'#f5ecdc':grad(-21,42,'#fff595','#ffd95a','#ffb632'),dim?'#ad9b82':'#ac682a',1.7);
      if(!dim){
        line('M-18 -5 L-7 -6 L-1 -17 M14 -4 L19 -4','#fffbd2',3);
        line('M-8 14 l7 -3 L11 17 M13 9 l0 3','#ee9e34',1.3);
        oval(-5,-1,3,2,'#fff9bf')
      }
    })
  }
  function pencil(x,y,size,rot){
    transform(x,y,size,rot,()=>{
      shape('M0 0 L-9 -25 L-9 -112 Q-2 -117 9 -112 L9 -25Z',grad(-110,110,'#8ebbaa','#458c81'),'#485f52',1.7);
      shape('M-9 -25 Q-5 -32 -2 -26 Q2 -32 5 -26 Q7 -29 9 -25 L0 0Z','#f9d9a5',brown,1.25);
      shape('M-3 -9 Q0 -11 3 -9 L0 0Z','#385e57',pine,1);
      line('M-5 -31 L-5 -95','#cce1b6',2.1);line('M5 -30 L5 -97','#3b7268',2.4);
      box(-9,-117,18,18,4,'#efa894',brown,1.4);
      box(-10,-105,20,12,2,'#f7cc7c',brown,1.4);
      line('M-8 -102 h16 M-8 -98 h16','#be854b',1.15)
    })
  }
  function deck(x,y,finish,t){
    transform(x,y,1,0,()=>{
      if(finish){
        box(48,-112,6,116,3,'#d79c58',brown,1.7);
        oval(51,-112,6,6,'#f6bc5e',brown,1.8);
        oval(49,-114,2,1.5,cream);
        transform(54,-105,1,.03*Math.sin(t*3),()=>{
          const p=shape('M0 0 C20 -8 31 6 54 0 L51 37 C31 43 18 29 0 36Z','#fff8e2',brown,2);
          c.save();c.clip(p);
          for(let i=0;i<5;i++)for(let j=-1;j<4;j++)if((i+j)%2===0)c.fillStyle='#dd694d',c.fillRect(i*11,j*12-2+i,11.3,12.3);
          c.restore();line('M0 0 C20 -8 31 6 54 0 L51 37 C31 43 18 29 0 36Z',brown,2);
        })
      }
      shadow(52,90,63,11);
      for(const a of [13,79]){
        box(a,12,13,78,3,grad(10,82,'#af784b','#efc283','#d7a066'));
        c.save();c.translate(a,0);line('M4 44 Q7 51 4 78 M8 50 l1 12','#af7745',1);c.restore();
      }
      shape('M13 26 L22 20 L91 74 L85 84Z','#dca568');
      shape('M13 76 L84 20 L93 28 L20 84Z','#f1cb8e');
      line('M27 69 Q52 49 83 28 M49 57 l21 -17 M75 67 l9 7','#c18852',1.3);
      for(const a of [20,85]){bolt(a,77);bolt(a,28)}
      box(5,10,94,12,4,'#c58a57');
      box(0,0,104,17,5,grad(0,17,'#ffe8ac','#e1a362'));
      line('M5 4 Q39 5 89 3 M74 6 h15','#fff1c0',2);
      line('M16 9 Q29 12 47 9 T89 10 M29 13 l9 0 M62 12 l6 0','#b8814d',1.2);
      bolt(9,9);bolt(95,9);
      if(finish)box(0,-3,104,7,3,'#9cb794',pine,1.6);
      else{
        oval(104,0,8,8,'#fff6d8','#487a66',2.4);oval(104,0,4,4,'#4f917f');
      }
    })
  }
  function yarn(x,y,r){
    transform(x,y,r/40,-.22,()=>{
      shadow(2,41,36,7);
      oval(0,0,39,40,grad(-38,77,'#ffc6b1','#e88473','#b35650'),'#925147',2.2);
      const p=new Path2D();p.arc(0,0,39,0,Math.PI*2);c.clip(p);
      for(let i=-30;i<=28;i+=7){
        transform(i,0,1,0,()=>{
          line('M-9 -51 Q24 -20 -4 42','#af524c',4);line('M-10 -50 Q22 -20 -5 42','#ffb99d',2);
        })
      }
      for(let i=-10;i<=14;i+=6){
        transform(0,i,1,-.55,()=>{
          line('M-48 -8 Q-3 15 43 -9','#9c4b47',6);line('M-48 -9 Q-3 14 43 -10','#f19984',4);
          line('M-30 -3 Q-3 7 27 -4','#ffceb0',1.2)
        })
      }
    })
    transform(x,y,r/40,0,()=>line('M28 26 Q36 44 46 35 T58 37','#b76259',3))
  }
  function wind(x,y,used){
    transform(x,y,1,0,()=>{
      if(used)c.globalAlpha*=.34;
      oval(0,0,35,29,'#e1efe2b8','#619381',2);
      for(const i of [-9,9])transform(i,0,1,0,()=>shape('M-10 -15 L0 -15 L12 0 L0 15 L-10 15 L1 0Z','#70ae92','#43775e',1.8));
      line('M-28 -11 h-18 q-10 -2 -5 -8 M-39 1 h-21 M-26 12 h-15 q-12 5 -4 10','#6caa95',2.5)
    })
  }
  function gap(a,b){
    c.save();
    c.fillStyle=grad(25,456,'#e6ae8100','#ebbf852e','#ebbf8535','#e6ae8100');
    c.fillRect(a,16,b-a,474);
    c.setLineDash([5,9]);c.strokeStyle='#be895884';c.lineWidth=1.6;
    for(const i of [a,b]){c.beginPath();c.moveTo(i,60);c.lineTo(i,462);c.stroke()}
    c.setLineDash([]);
    transform((a+b)/2,50,1,-.14,()=>{
      shape('M-18 2 L0 -15 Q4 -18 8 -14 L20 -3 Q22 0 18 4 L8 14 H-9Z','#f4a38d',brown);
      shape('M-18 2 L-9 -7 L7 10 L2 15 H-9Z','#fff3d2',brown,1.5);
      line('M-12 16 L19 16 M-17 12 l-4 -2 M-21 16 h-5',brown,1.8);
    });c.restore()
  }
  return {transform,grad,shape,line,box,oval,shadow,car,star,pencil,deck,yarn,wind,gap};
}
