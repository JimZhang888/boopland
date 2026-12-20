/* Outlines are shared by the artwork, the paper cut and the solid masks. */
const Paper = (() => {
  'use strict';
  let c;
  const tau = Math.PI*2, ink='#815334', fine='#a1764c', cream='#fff9e7';
  function on(ctx, draw) {
    const prev=c; c=ctx; c.save(); c.lineJoin=c.lineCap='round';
    draw(); c.restore(); c=prev;
  }
  function at(x,y,draw,r=0,s=1) {
    c.save(); c.translate(x,y); c.rotate(r); c.scale(s,s); draw(); c.restore();
  }
  function wash(y,h,...colors) {
    const g=c.createLinearGradient(0,y,0,h);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v)); return g;
  }
  function path(d,f,stroke=ink,w=1.5) {
    const p=typeof d==='string'?new Path2D(d):d;
    if(f){c.fillStyle=f;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
    return p;
  }
  const line=(d,color=ink,w=1.2)=>path(d,null,color,w);
  function oval(x,y,a,b,f,l=null,w=1,r=0) {
    const p=new Path2D();p.ellipse(x,y,a,b,r,0,tau);return path(p,f,l,w);
  }
  function glow(x,y,r,color) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00'); oval(x,y,r,r,g);
  }
  function stitch(d,col,w=1.3,gap=[4,4]){
    c.save(); c.setLineDash(gap);line(d,col,w);c.restore();
  }
  function shines(x,y,s=1){
    at(x,y,()=>path('M0 -10 Q1 -1 7 0 Q1 1 0 10 Q-1 1 -7 0 Q-1 -1 0 -10','#fff7b4','#ca862e',1.2),0,s);
  }
  function scissors(x,y,r=0,s=1) {
    at(x,y,()=>{
      path('M-9 5 L17 -9 Q17 -2 -7 9Z','#bccacd','#675745',1.3);
      path('M-9 -6 L18 6 Q16 11 -9 -2Z','#e5eddf','#675745',1.3);
      for (const j of [-1,1]) {
        oval(-12,7*j,7,5.5,'#e77551','#88503a',1.5,-j*.4);
        oval(-12,7*j,3.5,2.5,cream,'#9b5237',1,-j*.4);
      }
      oval(0,0,2.3,2.3,'#e4aa55',ink);
    },r,s);
  }

  function hamster(mood='',blink=false,phase=0) {
    // Ground anchor between the feet. A separate face pose tracks the action.
    const ride=mood==='ride',happy=mood==='happy'||ride, wet=mood==='wet', run=mood==='walk', wait=mood==='wait';
    if(!run) oval(-1,0,33,5,'#6f50252b');
    oval(-29,-17,7,7,'#fff0d3',ink,1.6);
    for(const j of [-1,1]){
      at(j*15,-4+(run?j*Math.sin(phase)*5:0),()=>{
        oval(0,0,10,5,'#ffdfb1',ink,1.6);
        line('M4 -1 l-1 4 M7 -1 l-1 3','#ba7850',1);
      },run?j*Math.sin(phase)*.4:0);
    }
    path('M-26 -35 Q-40 1 2 -2 Q38 -2 25 -38Z',wash(-37,0,'#ce7533','#f8b657','#ed9841'));
    oval(4,-17,18,14,'#fff2d6');
    path('M-20 -32 Q-33 -37 -42 -28 L-37 -26 L-41 -21 Q-28 -19 -20 -27Z','#64aa94','#476b60');
    line('M-35 -29 L-28 -29','#d1e4b0');
    path('M-26 -38 Q-3 -33 27 -38 Q28 -22 5 -23 Q-29 -23 -26 -38','#56a490','#486257',1.7);
    stitch('M-22 -31 Q-2 -20 22 -30','#e7ebc9',1,[2,3]);
    oval(-23,-30,6,5,'#75b7a0','#486257',1.3);
    at(0,-53+(wet?3:0),()=>{
      for(const j of [-1,1]){
        oval(25*j,-16,11,12,'#f0a253',ink,1.8);
        oval(25*j,-16,7,8,'#ffb396','#b9744e',1);
        line('M'+(25*j-5)+' -23 q4 -4 9 -1','#ffe7b7',1.6);
      }
      const head=path('M-34 -3 Q-30 -24 -10 -26 L-13 -29 Q-6 -30 -2 -27 L-3 -31 Q4 -30 7 -26 Q27 -26 34 -5 C46 17 25 25 2 24 Q-34 25 -37 9 Q-38 3 -34 -3Z',wash(-30,22,'#ffe3a1','#f7b554','#ec913e'),ink,1.85);
      c.save();c.clip(head);
      path('M-39 9 Q-31 -3 -11 4 Q-4 4 1 -1 Q6 -6 13 0 Q18 5 26 3 Q35 1 40 6 L40 30 H-40Z',wash(1,25,'#fff8e5','#ffebc9'),null);
      path('M-9 -27 Q-4 -17 0 -16 Q4 -14 3 -26 M6 -27 Q9 -17 13 -19 L16 -28','#d583334f',null);
      line('M-29 -9 q2 -6 7 -9 M-19 -20 l4 -2 M-3 -24 l3 3 M27 -13 l3 6','#ffdf98',1.6);
      line('M-28 -5 l4 -5 M-25 -6 l3 -4 M-16 -20 l4 -2 M16 -16 l3 2 M24 -14 l3 4 M30 -8 l1 3','#c07e3566',.85);
      for (const j of [-1,1]){
        const x=j*17+5;
        if(happy||blink) line('M'+(x-4)+' -1 q4 '+(happy?-7:3)+' 8 0','#553729',2.4);
        else {
          oval(x,-2,3.15,4.35,'#553729');oval(x+1,-3.7,1,1.25,'#fffbed');
          if(wet) line('M'+(x-3)+' '+(-8-j*2)+'l6 '+(j*-4),'#885032',1.5);
        }
        glow(23*j+4,6,10,'#fa826dba');
        line('M'+(23*j+2)+' 6 l2 -2 m1 3 l2 -2','#ee9077',1);
      }
      c.restore();
      path('M2 2 Q6 0 10 2 Q6 8 2 2','#643e2e',ink,1);
      if(happy||wait) path('M1 7 Q6 16 10 7Z','#c96653',ink,1.4);
      else line(wet?'M3 10 q3 -3 6 0':'M0 6 q3 4 6 0 q3 4 6 0','#643e2e',1.35);
      line('M-30 5 l-11 -2 M-30 9 l-9 3 M33 5 l9 -2 M33 9 l7 2','#985730',1);
    },wet?-.06:wait?.08:0);
    for(const j of [-1,1]){
      const raise=happy&&!ride||run&&j===1||wait&&j===1;
      at(raise?j*31:j*(ride?22:15),ride?-4:-21-(raise?8:0),()=>{
        oval(0,0,7,10,'#ffe1b4',ink,1.4);
        line('M-2 -9 v3 M2 -9 v3','#b77a51',1);
      },ride?j*.18+Math.PI:j*(raise?.68:-.6));
    }
    if(wet) {
      path('M17 -80 q-9 14 0 14 q9 0 0 -14','#a4d1dc','#5d8fa7',1.2);
    }
  }
  const shapes={};
  function define(id,d,w,h,paint) {
    shapes[id]={d:new Path2D(d),w,h,paint};
  }
  define('banana','M-88 -39 L-77 -43 Q-71 -41 -71 -28 L-63 -17 C-32 8 19 12 63 -11 Q75 -18 84 -25 L90 -23 Q96 -18 89 -10 C69 31 25 43 -12 38 Q-69 32 -79 -15 L-90 -32Z',98,47,d=>{
    path(d,wash(-38,38,'#ffe68a','#ffdf56','#efaa33'),ink,1.9);
    path('M-77 -22 Q-23 51 83 -14 Q32 33 -23 21 Q-64 13 -77 -22','#fff194','#d29431',1.1);
    path('M-89 -33 L-87 -40 L-78 -42 L-76 -36Z','#8d632a');
    path('M-86 -33 L-76 -36 L-70 -24 L-78 -22','#b5b650',null);
    path('M83 -24 Q92 -26 92 -19 L88 -13 L82 -17Z','#825130');
    line('M-69 -15 Q-51 4 -26 7 M-18 9 Q13 15 46 3','#fffade',2.6);
    line('M-47 17 Q-17 43 35 30 M-82 -31 l6 9 M56 11 l6 -4','#ce892b',1.3);
    for (const [x,y] of [[-55,3],[-51,6],[39,21],[44,17],[49,15],[50,19],[1,31],[-37,18]]) oval(x,y,1.25,1.1,'#ba762a');
  });
  define('leaf','M-2 -4 L-57 -23 Q-32 -42 -3 -36 Q26 -39 44 -27 Q73 -20 72 1 Q70 24 44 27 C27 42 -12 35 -28 33 Q-67 31 -72 7 Q-76 -8 -68 -15Z',78,43,d=>{
    path(d,wash(-38,38,'#cfdb7d','#91bc68','#69a465'),'#50764c',1.8);
    for(const [x,y] of [[-60,12],[-30,26],[5,32],[38,25],[63,4],[52,-18],[14,-32],[-24,-29]]) {
      line('M-2 -4 Q'+x*.53+' '+(y*.32)+' '+x+' '+y,'#638f4b',2.4);
      line('M-2 -4 Q'+x*.53+' '+(y*.35-1)+' '+x+' '+(y-1),'#dde89a',1.35);
    }
    line('M-68 0 Q-68 20 -39 25 M42 20 Q56 19 62 10','#d4e293',1.5);
    for(const [x,y,r] of [[23,-13,7],[36,-7,3],[-31,11,4]]){
      oval(x,y+2,r,r*.77,'#527d5796');oval(x,y,r,r*.77,'#c5e8c3','#709872',1);
      oval(x-1,y-r*.3,r*.55,r*.21,'#fffde9');
    }
  });
  define('pencil','M-97 -12 L-90 -15 L65 -15 L102 0 L64 15 L-89 15 Q-102 16 -97 -12Z',106,18,d=>{
    path(d,wash(-14,14,'#fac28b','#ec765b','#c95f43'));
    path('M65 -14 L101 0 L65 14 Q56 10 65 5 Q57 1 65 -5 Q57 -11 65 -14','#f4d399');
    path('M88 -5 L101 0 L87 5Z','#615048');
    line('M-67 -5 H60 M-67 6 H61','#ad573c');
    line('M-59 -10 H49','#ffe6ac',2);
    path('M-82 -15 H-65 V15 H-82Z',wash(-15,15,'#89968c','#fffddc','#8a958b'));
    line('M-79 -13 V14 M-69 -13 V14','#69766c');
    stitch('M-52 1 H22','#ffdc91',2,[3,6]);
  });
  define('cloud','M-55 29 C-93 28 -92 -19 -59 -17 C-53 -51 -14 -58 6 -34 C22 -49 49 -41 53 -21 C92 -25 99 27 59 30 Q6 35 -55 29Z',90,53,d=>{
    path(d,wash(-43,33,'#fffef7','#ecf3ee','#a3c6cf'),'#647b7c',1.8);
    line('M-66 16 Q-53 26 -38 19 Q-31 29 -7 24 M22 23 Q36 23 43 16 Q58 24 70 12','#90b3bf',1.45);
    line('M-51 -16 Q-48 -36 -26 -39 M15 -28 Q36 -38 44 -17 M-73 -3 l5 -5','#fff',3);
  });
  define('chimney','M-21 -87 L22 -87 L27 -82 L27 -63 L20 -60 L20 83 L-19 84 L-20 -61 L-27 -63 L-27 -82Z',31,91,d=>{
    path(d,wash(-80,80,'#d88060','#f4b18a','#cd7a54'));
    path('M-20 -61 H20 V-54 H-20Z','#b46145',null);
    path('M-26 -82 H26 V-62 H-26Z',wash(-82,-62,'#f9d4ad','#da8867'));
    for (let i=0;i<8;i++) {
      const y=i*18-60;
      line('M-18 '+(y+17)+' h37 m'+(i%2?-12:-28)+' 0 v-16','#fbe2bf',2);
      line('M-15 '+(y+4)+' h6','#ffdaab');
    }
    line('M-22 -78 H21 M-13 -86 H17','#ffdfb5',2);
  });
  define('fence','M-100 -16 L-95 -21 L98 -20 L101 -16 L100 18 L95 21 L-97 20 L-100 17Z',104,25,d=>{
    path(d,wash(-20,20,'#fce5a9','#eac085','#d49559'));
    line('M-99 -1 Q6 1 99 0 M-94 -9 Q-64 -7 -30 -11 T31 -10 M-41 9 Q-22 12 11 8 M37 13 H95','#b87c47',1.15);
    line('M-96 -17 L94 -16 M-15 4 L38 4','#fff1c1',2);
    oval(40,-10,9,2.7,null,'#bd8653');
    for(const x of [-76,76]){
      path('M'+x+' -24 h14 v48 h-14Z','#c89260',ink,1.4);
      for(const y of [-10,10])oval(x+7,y,2.5,2.5,'#d7ccb3',ink);
    }
  });
  define('moon','M18 -56 C-26 -40 -19 27 40 24 Q48 24 53 21 C34 68 -40 67 -54 13 Q-68 -49 10 -58Z',63,65,d=>{
    path(d,wash(-56,55,'#ffdf6b','#ffef99','#f0ac45'),'#b67932',1.8);
    line('M-48 0 Q-48 -33 -7 -48 M-46 10 Q-44 19 -40 22','#fffbd9',3);
    for(const [x,y,r] of [[-20,30,7],[-6,40,3],[-31,20,3],[26,34,4],[-32,-16,4]])oval(x,y,r,r,'#e2a53a77','#d7993a91');
    shines(-32,3,.75);
  });
  define('star','M-6 -49 Q0 -58 6 -49 L18 -21 L46 -18 Q59 -17 52 -6 L29 14 L35 42 Q36 53 25 48 L0 34 L-26 48 Q-36 54 -35 41 L-29 14 L-51 -6 Q-59 -17 -47 -18 L-18 -21Z',60,57,d=>{
    path(d,wash(-53,50,'#fff3a7','#ffd36e','#f49d40'),'#ae662a',1.8);
    stitch('M0 -39 L13 -15 L42 -11 L22 11 L27 39 L0 26 L-27 40 L-21 11 L-43 -11 L-13 -15Z','#fff5c6',2);
    shines(-8,-6); shines(6,8,.52);
  });
  define('door','M-50 66 L-50 -18 C-50 -83 49 -83 50 -18 L50 66Z',54,72,d=>{
    path(d,wash(-63,66,'#98c9ae','#6aa799','#52877d'));
    for(let x=-30;x<=30;x+=20)line('M'+x+' -45 V64','#48776a');
    oval(0,-24,31,29,'#ffeeac',ink,1.9);
    oval(0,-24,25,23,'#aee0dc','#ac7d48',1.5);
    line('M0 -47 V-1 M-25 -24 H25','#a57d46',3);
    line('M-19 -31 l8 -8 M5 -6 l11 -12','#e6faf2',3);
    oval(31,17,8,8,'#ebae48',ink,1.5);
    oval(29,14,3,2,cream);line('M-45 57 H44','#9bc7ac',2);
  });
  define('hamster','M-30 -14 Q-44 -32 -26 -39 L-17 -37 Q0 -47 16 -38 Q41 -42 34 -16 Q49 1 32 10 L33 31 Q29 47 0 42 L-23 43 Q-36 41 -38 18 Q-50 15 -33 7Z',46,46,()=>{
    at(0,39,()=>hamster('happy'));
  });
  return {on,at,line,path,oval,wash,stitch,glow,shines,scissors,hamster,shapes};
})();
