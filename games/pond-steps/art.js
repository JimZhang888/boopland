'use strict';
const Art = (() => {
  const ink='#46583c', brown='#574936', light='#fff9da', edge='#55704e';
  const palettes=[
    ['#fff4e6','#f9b1b1','#da7985','#a15a69'],['#fff6cf','#ffda7f','#e9985b','#a26845'],
    ['#fdf6ff','#d6bde0','#ad8ac8','#735c90'],['#fffef5','#fff6d9','#edcc9d','#a98254'],
    ['#fff1d2','#fcb289','#e87858','#ac5a47'],['#fff4f6','#f49ec1','#d6639e','#96486d']
  ];
  let c;
  const tau=Math.PI*2;
  const cache=new Map();
  function path(d,f,s,w=1){
    let p=cache.get(d);
    if(!p){p=new Path2D(d);cache.set(d,p)}
    if(f){c.fillStyle=f;c.fill(p)}
    if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
  }
  function line(d,s=ink,w=1){path(d,null,s,w)}
  function dot(x,y,a,b,f,s,w=1,r=0){
    c.beginPath();c.ellipse(x,y,a,b,r,0,tau);
    if(f){c.fillStyle=f;c.fill()}
    if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}
  }
  function at(x,y,s,draw,r=0,ys=s){
    c.save();c.translate(x,y);c.rotate(r);c.scale(s,ys);draw();c.restore()
  }
  function fade(top,bottom,a,b){
    const g=c.createLinearGradient(0,top,0,bottom);g.addColorStop(0,a);g.addColorStop(1,b);return g
  }
  function use(ctx){c=ctx;c.lineCap=c.lineJoin='round'}
  function rand(seed){return ()=> (seed=seed*16807%2147483647)/2147483647}
  function paper(size=196){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
    const ctx=canvas.getContext('2d'),img=ctx.createImageData(size,size),r=rand(837);
    for(let i=0;i<img.data.length;i+=4){
      const v=r(),white=v<.5;
      img.data[i]=white?255:99;img.data[i+1]=white?248:69;img.data[i+2]=white?232:41;
      img.data[i+3]=Math.abs(v-.5)*21;
    }
    ctx.putImageData(img,0,0);return canvas
  }
  function bead(x,y,r){
    dot(x+1,y+1,r,r*.85,'#56755270');
    dot(x,y,r,r*.85,fade(y-r,y+r,'#bcdcae','#f3ffde'),'#739867',.72);
    dot(x-r*.32,y-r*.34,r*.37,r*.27,'white')
  }
  const leaf='M-8 -3 Q-25 -9 -38 -17 C-29 -27 -12 -31 3 -29 C17 -29 25 -25 32 -20 Q37 -18 39 -14 C47 -8 47 2 44 7 Q44 12 36 16 Q27 24 13 25 C0 29 -13 26 -21 23 Q-32 20 -37 14 C-43 11 -45 6 -45 1 Q-47 -4 -42 -11 Q-22 -5 -8 -3Z';
  function pad(id=0,type='o'){
    dot(1,7,49,27,'#699c8160');
    dot(-1,2,51,31,null,'#6da4939c',.7);
    const thick=type==='2',arrow='>v<^'.indexOf(type);
    if(thick)at(-1,6,1.03,()=>path(leaf,'#79a873',ink,1.5),-.14);
    const colors=thick?['#f9d982','#d99949']:arrow>=0?['#e2e99a','#9eba5f']:[
      ['#c9df8a','#82b96c'],['#b7d998','#72af74'],['#d9e294','#97bc63'],['#add599','#65aa79']
    ][id%4];
    at(0,thick?-3:0,(id%3===0?-1:1),()=>{
      at(0,3,1,()=>path(leaf,thick?'#b48744':'#689059',edge,1.25));
      path(leaf,fade(-28,26,...colors),edge,1.45);
      path('M-37 -17 Q-16 -28 4 -26 Q21 -25 32 -20 C15 -33 -24 -32 -37 -17','#fffacea6');
      path('M-44 3 C-28 23 16 26 41 11 Q32 23 13 25 C-12 30 -41 20 -44 3','#43764524');
      line('M-37 -15 L-12 -4 M-41 -10 Q-26 -6 -15 -4 M-40 9 Q-30 20 -16 21 M5 26 Q26 24 35 17','#425f4170',.64);
      line('M-4 -1 Q-19 1 -37 5 M-4 -1 Q-13 7 -19 17 M-4 -1 Q0 12 7 20 M-4 -1 Q14 6 29 13 M-4 -1 Q14 -3 38 -4 M-4 -1 Q13 -12 24 -19 M-4 -1 L-6 -23 M-4 -1 Q-12 -13 -22 -20',thick?'#ac713b99':'#4779409e',.94);
      line('M-34 5 L-28 7 M-20 8 L-13 8 M10 4 L18 3 M13 -10 L15 -14 M-5 -12 L0 -16 M-31 -17 L-25 -15 M-36 11 L-32 13 M-33 11 L-28 14 M22 18 L28 16','#4b754971',.69);
      dot(-4,-1,4.3,2.9,'#f9f4a8aa');
      bead(23,-9,4.1);bead(30,-5,1.7);
      if(id%2)bead(-25,8,2.2)
    },[.08,-.09,.17,-.18,.02][id%5],1);
    if(thick){
      path('M-7 -8 Q-4 -16 3 -13 Q10 -10 5 -4 L-5 5 L8 5',null,'#fff4c7',7.5);
      line('M-7 -8 Q-4 -16 3 -13 Q10 -10 5 -4 L-5 5 L8 5','#895233',3.7)
    }
    if(arrow>=0)pointer(arrow)
  }
  function pointer(dir){
    at(0,-1,1,()=>path('M-15 -4 L2 -4 L1 -13 L18 0 L1 13 L2 4 L-15 4Z','#fffbdc','#426543',1.8),dir*Math.PI/2)
  }
  function lotus(pack=0,open=0){
    const [a,b,m,s]=palettes[pack];
    function petal(x,y,scale,r,short=1){
      at(x,y,scale,()=>{
        path('M0 0 C-14 -5 -17 -21 -8 -35 Q-2 -42 2 -48 C2 -40 14 -34 13 -19 Q13 -5 0 0Z',fade(-44,-5,m,a),s,1.21);
        path('M1 -45 Q-5 -24 4 -4 Q16 -20 6 -35Z',b);
        line('M-8 -30 Q-12 -20 -5 -10 M-6 -32 L-7 -28',a,1.6);
        line('M0 -43 Q-3 -30 1 -15 M3 -39 L6 -25',s+'94',.65)
      },r,scale*short)
    }
    petal(0,0,1,0);
    for(let d of [-1,1]){
      petal(d*3,0,1,d*(.41+open*.54),.94);
      petal(d*3,2,.93,d*(.8+open*.58),.95)
    }
    if(open>.18)at(0,-10,open,()=>{
      for(let k=0;k<15;k++){
        let x=14*Math.cos(k*2.4),y=-12+6*Math.sin(k*2.4);
        at(x,y,1,()=>line('M0 0 L0 7','#d19143',1.2));
        dot(x,y,2.8,3.4,'#ffce51','#bb763b',.8)
      }
      dot(0,-9,11,6,'#ffdf76','#b57735',1.2)
    });
    for(let d of [-1,1]){
      petal(0,3,.83,d*(.5+open*.72),.92);
      petal(d*3,4,.75,d*(1.03+open*.49),.95)
    }
    petal(0,6,.82,-.12,.76-open*.4)
  }
  function scarf(){
    path('M-17 -21 Q-32 -40 -50 -29 Q-46 -27 -45 -20 L-35 -23 Q-33 -15 -38 -11 Q-23 -9 -17 -21','#de7252',brown,1.6);
    line('M-40 -31 L-36 -23 M-37 -32 L-33 -24 M-35 -15 L-29 -12','#ffe29a',1.4);
    line('M-22 -21 Q-28 -26 -34 -25 M-22 -20 L-27 -17','#aa5534',1)
  }
  function hat(n){
    if(n<0)return;
    at(-9,-68,.53,()=>{
      if(n===0){
        line('M-2 4 Q1 -6 -2 -17',ink,3);
        path('M-1 -9 Q-28 -6 -24 -26 Q-4 -27 -1 -9Z','#8cbd54',ink,2);
        path('M-2 -14 Q-1 -33 22 -32 Q23 -14 -2 -14Z','#c0d86a',ink,2);
        line('M-2 -14 L12 -25 M-2 -10 L-16 -20',edge,1.4)
      }else if(n===1){
        at(0,-10,.68,()=>pad(2));
      }else if(n===2){
        path('M-16 3 L-23 -21 L-9 -13 L-2 -31 L7 -13 L23 -20 L17 4Z','#ffcd61',brown,2);
        dot(-1,-8,4,5,'#ed8056',brown,1.5);line('M-15 -2 L15 -1',brown,1.3)
      }else if(n===3){
        path('M-27 -2 L-15 -21 Q-2 -27 13 -23 L23 0','#f7ce85',brown,2);
        path('M-21 -11 Q1 -15 19 -10 L22 -2 L-24 -2Z','#db7651',brown,1.5);
        dot(-1,0,40,6,'#ffdd94',brown,2)
      }else if(n===4){
        for(let i=0;i<6;i++)at(0,-12,1,()=>dot(0,-10,8,11,'#fff7d4',brown,1.7),tau*i/6);
        dot(0,-12,9,9,'#ffbf46',brown,1.7)
      }else at(0,2,.72,()=>lotus(5,.7))
    },-.16)
  }
  function frog(kick=0,blink=false,outfit=-1,joy=false){
    const skin='#a4ce68',shade='#7eb450';
    at(-24,-20,1,()=>at(17,21,1,scarf),kick*.42);
    if(kick>.05)at(-20,-7,kick,()=>{
      path('M2 -4 Q-14 -5 -24 6 L-46 5 Q-57 -3 -56 5 L-62 3 Q-69 6 -56 11 L-45 13 L-23 16 Q0 12 2 -4Z',shade,ink,1.65);
      path('M3 -5 Q-18 -8 -31 14 L-52 23 Q-66 20 -61 26 Q-71 30 -60 32 Q-67 40 -54 35 L-47 30 L-19 22 L2 12Z',skin,ink,1.75);
      line('M-49 27 L-59 27 M-51 30 L-60 32 M-26 16 Q-16 17 -10 12',edge,1.1)
    });
    path('M-30 -11 Q-28 -26 -7 -29 Q16 -30 23 -13 Q30 2 8 5 L-14 4 Q-32 3 -30 -11Z',shade,ink,1.9);
    dot(6,-9,17,13,'#fff3c3',ink,1.3);
    if(kick<.8)at(-14,1,1-kick*.42,()=>{
      path('M-8 1 C-29 0 -20 -23 -8 -20 Q5 -17 -1 -4 Q12 -4 10 1 Q16 5 8 5 Q8 9 -8 5Z',skin,ink,1.7);
      line('M-7 -3 Q-14 -6 -9 -10 M3 0 L9 1 M2 3 L8 5',edge,1.1);
      dot(-14,-12,2,2,shade);dot(-11,-16,1.6,1.2,shade)
    });
    for(const d of [1,-1]){
      at(d*14,-17,1,()=>{
        path('M-5 0 Q-5 14 0 20 Q2 25 8 22 Q16 26 15 21 Q23 21 18 17 Q21 13 9 14 L5 0','#acd86c',ink,1.65);
        line('M9 18 L15 21 M12 16 L18 17',edge,1.1)
      },joy?d*-2.3:kick*(d===1?-1.09:-.56)+(d===1?-.06:.13))
    }
    path('M-27 -24 Q-3 -17 24 -26 L23 -18 Q1 -9 -26 -17Z','#e98159',brown,1.5);
    line('M-21 -18 Q-4 -12 19 -19','#ffd583',1.4);
    path('M-34 -39 Q-37 -46 -32 -51 C-37 -72 -12 -81 -4 -62 L10 -61 C17 -76 40 -68 35 -49 C50 -29 27 -20 5 -20 C-18 -19 -39 -25 -34 -39Z',fade(-67,-22,'#cce584',skin),ink,2);
    path('M-30 -31 Q-25 -42 6 -38 Q37 -42 37 -32 C32 -20 -17 -15 -30 -31Z','#fff3c9');
    line('M-31 -32 C-23 -16 27 -16 37 -31',ink,1.4);
    line('M-29 -55 Q-28 -65 -20 -66 M16 -60 Q21 -65 27 -61','#f0f8b8',2.5);
    for(const [x,y] of [[-18,-54],[23,-52]]){
      if(blink||joy){lineEye(x,y);continue}
      dot(x,y,10,11,'#fff9de',ink,1.35);
      dot(x+2,y+.5,7.5,9,'#433b2d');
      dot(x+4,y+5,3.6,2,'#946d39');
      dot(x,y-3,2.9,3,'#fffefa');dot(x+5,y,1.2,1.2,light)
    }
    dot(-22,-38,7,3.8,'#ef9b71');dot(30,-38,6,3.6,'#ef9b71');
    line('M-26 -38 L-25 -40 M-22 -37 L-21 -40 M-18 -37 L-17 -39 M28 -37 L29 -39 M32 -37 L33 -39','#c87051',.9);
    dot(4,-44,1,1.55,ink);dot(10,-44,1,1.55,ink);
    if(kick>.1||joy){
      path('M-5 -36 Q8 -33 19 -36 Q11 -15 -5 -36','#804535',brown,1.6);
      path('M1 -31 Q8 -35 14 -31 Q9 -25 1 -31','#fa9c7e')
    }else line('M-7 -37 Q5 -28 20 -37','#624733',1.85);
    dot(-5,-55,2.2,1.9,shade);dot(.5,-58,1.6,1.6,shade);dot(-28,-45,1.6,1.6,shade);
    hat(outfit)
  }
  function lineEye(x,y){at(x,y,1,()=>line('M-7 3 Q-1 -8 7 3','#443d30',3.3))}
  function firefly(t=0){
    dot(0,0,17,17,'#fff2a357');
    for(let d of [-1,1])dot(d*8,-5,5,10,'#fffef0',brown,1.2,d*.89);
    dot(0,3,7,9,'#ffcf45',brown,1.4);dot(-2,5,2,2.6,'#fff68a');
    dot(0,-5,5.6,4.7,brown);
    line('M-2 -7 Q-3 -12 -6 -12 M2 -7 Q4 -11 6 -11',brown,1.2)
  }
  function star(x,y,s,f=light){
    at(x,y,s,()=>path('M0 -7 Q1 -1 5 0 Q1 1 0 7 Q-1 1 -5 0 Q-1 -1 0 -7',f))
  }
  function eddy(type,t){
    const blue=type==='A',color=blue?'#427e91':'#89639a';
    dot(0,1,43,28,blue?'#a9d7dc':'#d1c4e1',color,1.5);
    at(0,0,1,()=>{
      at(0,0,1,()=>{
        path('M-42 0 C-29 -57 36 -38 35 -3 C31 27 -2 36 -19 12 C-36 -8 -14 -24 4 -19 C-29 -14 -11 17 4 9 C26 -5 4 -45 -42 0',color);
        line('M-38 10 Q-20 55 23 29 M-29 4 C-27 -26 14 -26 10 -2 M31 14 Q50 -18 20 -34','#fffae0',3.3)
      },t)
    },0,.64);
    if(blue)dot(0,0,7,7,light,color,1.5);
    else path('M0 -10 L9 0 L0 10 L-9 0Z',light,color,1.5)
  }

  function reeds(){
    dot(0,0,48,7,null,'#79ab9c',1.45);
    line('M-32 2 Q-14 7 14 4 M19 -5 L34 -3',light,2);
    for(let d of [-.95,-.5,-.13,.31,.69,1.25]){
      at(0,-1,.8+Math.cos(d*10)*.23,()=>{
        path('M-5 0 Q-9 -56 12 -83 Q2 -51 5 0',d>.5?'#c4cd82':'#9dbc79','#60734b',1.1);
        line('M0 -8 Q-2 -41 6 -63','#e1e7a5',1.3)
      },d)
    }
    for(let d of [-.22,.21])at(0,0,d<0?1:.8,()=>{
      line('M0 0 Q6 -66 0 -134','#665c42',2.3);
      path('M-4 -91 Q-4 -101 -6 -118 C-7 -129 6 -132 6 -122 L7 -91 Q2 -82 -4 -91','#ab7047',brown,1.4);
      line('M-2 -117 L0 -99 M-2 -122 L-2 -120','#e4ae6f',1.8)
    },d);
    line('M-16 -1 L15 0 M19 2 L31 1',light,2)
  }
  function koi(){
    path('M-19 -4 Q-28 4 -42 -8 Q-40 -1 -35 1 Q-40 3 -40 9 Q-24 6 -19 2 M1 -4 Q-18 -24 -4 -5 M5 4 Q-8 18 -8 5','#f3e7cd','#c19f75',1);
    path('M-30 2 C-16 -4 3 -18 17 -7 Q29 3 15 7 Q0 11 -11 6 Q-20 1 -30 2','#fff9dd','#ba9869',1);
    path('M14 -8 Q22 -2 15 3 Q7 7 4 -1 Q1 -9 14 -8 M-11 -5 Q-4 -1 -5 7 L-17 4Z','#ec9362');
    dot(17,-4,1.5,1.5,brown);dot(17,4,1.5,1.5,brown)
  }
  function water(w,h,pack){
    const r=rand(711+pack),u=Math.min(w,h)/560;
    const shades=['#bce4d8','#c8e3d0','#b9dde2','#c0ded4','#c9e1ce','#bcd9dc'];
    c.save();
    c.translate(w/2,h/2);
    // A set of offset transparent washes leaves a ragged, unoutlined shore.
    for(let k=0;k<11;k++){
      c.beginPath();
      const size=.422+k*.0064;
      for(let j=0;j<=220;j++){
        const a=j/220*tau;
        const b=(1+.03*Math.sin(a*7)+.025*Math.cos(a*11)+.018*r());
        const m=x=>Math.sign(x)*Math.pow(Math.abs(x),.6);
        c.lineTo(w*size*m(Math.cos(a))*b,h*size*m(Math.sin(a))*b)
      }
      c.closePath();c.fillStyle=shades[pack]+'2a';c.fill()
    }
    c.clip();
    for(let i=0;i<90;i++){
      let x=w*(r()-.5),y=h*(r()-.5),s=u*(20+r()*100);
      dot(x,y,s,s*.6,r()<.5?'#6fbeae0b':'#fffbdf21',null,1,r()-.5)
    }
    for(let i=0;i<47;i++)at(w*(r()-.5),h*(r()-.5),u*(.4+r()),()=>{
      line('M-20 1 Q-12 -2 1 0 T21 0 M28 1 L33 0',i%3?'#ffffe7a6':'#78baad70',1.4);
      if(!(i%3))line('M-7 6 L8 6','#fffeefaa',1.8)
    });
    for(let i=0;i<22;i++)star(w*(r()-.5),h*(r()-.5),u*(.3+r()*.68),'#ffffed');
    c.globalAlpha=.48;
    at(.37*w,.17*h,u*1.37,koi,-1.16);
    at(.415*w,.23*h,u*.81,koi,-.84);
    at(-.355*w,-.28*h,u,koi,1.75);
    c.restore();
    const narrow=w<h*.86;
    at(w*(narrow ? .19:.12),h*(narrow ? .933:.85),u*(narrow ? .54:.83),reeds);
    at(w*(narrow ? .82:.88),h*(narrow ? .177:.23),-u*.61,reeds,-.12,u*.61);
    for(let i=0;i<14;i++){
      let x=w*(i%2?.09+r()*.13:.79+r()*.1),y=h*(.18+r()*.68);
      at(x,y,u*(.51+r()*.5),()=>{
        path('M-8 1 Q-4 -6 8 -2 Q1 5 -8 1Z','#ffcfbf','#c69078',.8);
        line('M-6 5 L5 5','#fff5d7',1.7)
      },r()*2-1)
    }
  }
  function dragonfly(){
    for(const d of [-1,1])at(0,0,1,()=>{
      path('M0 1 C-3 -16 -30 -44 -37 -35 Q-43 -26 -3 0 C-38 -20 -49 1 -37 3 Q-19 6 0 1Z','#fff7d6','#766844',1.4);
      line('M-32 -31 L-8 -7 M-34 -2 L-8 0','#d1ae74',1.3)
    },0,d);
    line('M-2 0 Q-22 2 -46 9','#955236',5);
    line('M-2 0 Q-22 2 -46 9','#e79757',2.4);
    dot(0,0,10,6,'#d97749',brown,1.2);
    for(const y of [-4,4])dot(8,y,4,4,'#786334',brown,1.2);
  }
  return {use,at,path,dot,line,paper,rand,water,reeds,koi,pad,frog,lotus,firefly,hat,eddy,pointer,star,dragonfly};
})();
