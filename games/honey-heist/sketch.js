/* Small paint routines shared by the field, field guide and command buttons.
   Figures face right in local coordinates. */
const Sketch=(()=>{
  'use strict';
  let c;
  const ink='#684735', pale='#fff7df', honey='#f4b038', teal='#527e74';
  const pi=Math.PI;
  const patterns=new Map();
  function use(ctx){c=ctx;c.lineJoin=c.lineCap='round'}
  function group(x,y,s,fn,r=0,flip=1){
    c.save();c.translate(x,y);c.rotate(r);c.scale(s*flip,s);fn();c.restore();
  }
  function brush(y,h,...colors){
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));
    return g;
  }
  function paint(f,s,w,shape){
    if(f){c.fillStyle=f;shape?c.fill(shape):c.fill()}
    if(s){c.strokeStyle=s;c.lineWidth=w;shape?c.stroke(shape):c.stroke()}
  }
  function path(d,f,s=ink,w=1.6){
    if(!patterns.has(d))patterns.set(d,new Path2D(d));
    paint(f,s,w,patterns.get(d));
  }
  function line(d,s=ink,w=1.45){path(d,null,s,w)}
  function oval(x,y,a,b,f,s=null,w=1.5,r=0){
    c.beginPath();c.ellipse(x,y,a,b,r,0,2*pi);paint(f,s,w);
  }
  function circle(x,y,r,f,s,w){oval(x,y,r,r,f,s,w)}
  function shadow(w,y=1){oval(0,y,w,w*.21,'#89532520');oval(0,y,w*.76,w*.13,'#7944211a')}
  function glint(x,y,s=1){group(x,y,s,()=>path('M0 -9 Q1 -1 7 0 Q1 1 0 9 Q-1 1 -7 0 Q-1 -1 0 -9','#fffde1',null))}
  function paw(){
    path('M-17 12 C-17 6 -8 2 -6 -3 Q0 -10 6 -3 C8 2 17 6 17 12 Q16 21 7 19 Q0 16 -7 19 Q-16 21 -17 12','#c68557');
    for(let i=0;i<4;i++)oval(-18+i*12,Math.abs(1.5-i)*10-19,5,7,'#cc885b',ink,1.3,(i-1.5)*.4);
  }
  function nut(){
    group(0,0,1,()=>{
      path('M-15 -5 Q-17 10 -4 17 L0 21 Q17 14 15 -5',brush(-8,26,'#e3a353','#ffc877','#c17640'));
      line('M-6 -4 Q-10 5 -5 11','#fff1b0',2.6);
      path('M-18 -6 Q-15 -16 0 -16 Q16 -15 18 -6 Q19 2 8 0 Q-1 -2 -13 0 Q-20 0 -18 -6',brush(-16,17,'#ac8056','#86603f'));
      line('M0 -16 Q0 -21 5 -23',ink,3.6);
      line('M-6 -9 l3 3 3 -3 l3 3 3 -3 M-11 -6 l2 2 M9 -6 l2 2','#d6ae78');
      path('M2 -16 Q10 -26 20 -18 Q14 -11 2 -16','#99b678',ink,1.2);
    },.33);
  }
  function jar(pink=false){
    const brown=pink?'#90556a':'#925025',fluid=pink?'#eca1b0':'#ffbf22';
    path('M-16 -11 Q-26 -5 -22 12 Q-19 24 2 23 Q21 23 23 11 Q26 -4 16 -11 L16 -17 -16 -17Z',
      pink?brush(-13,39,'#d88289','#f4afab','#cb7279'):brush(-14,39,'#cf7120','#ffa820','#ffbe35','#db7e26'),brown,1.8);
    line('M-18 3 Q-20 9 -17 13 M-13 17 l1 .4','#fff6b4',2.4);
    path('M-18 -15 L18 -15 Q23 -11 21 -6 C20 3 14 0 14 -4 Q14 -7 10 -5 Q7 -4 8 3 C8 13 0 12 1 5 Q3 -4 -2 -4 C-9 -5 -6 2 -13 -2 Q-15 -5 -20 -4 Q-22 -11 -18 -15',
      pink?'#ffdfd7':brush(-14,25,'#fff07e',fluid,'#ffdd53'),brown,1.18);
    line('M5 4 l-.5 2 M-13 -7 q1 2 4 2','#fffad1',1.75);
    path('M-19 -19 Q-19 -23 0 -23 C21 -23 24 -20 21 -14 Q17 -9 -3 -10 Q-24 -10 -19 -19',brush(-23,13,'#f8d293','#c58b54'),ink,1.45);
    oval(1,-19,19.6,4,pink?'#ffe2dc':'#ffda6c',ink,1.3);
    line('M-14 -19 Q-8 -21 0 -20','#fff9d0',2);
    line('M-13 -14 L-12 -10 M13 -14 L12 -10','#a3693c',1);
  }
  function eyes(x,y,r=2.4){
    oval(x,y,r*.89,r*1.13,'#482f26');
    circle(x+r*.23,y-r*.43,r*.27,'#fffceb');
  }
  function bear(mood='watch'){
    const fur=brush(-33,52,'#f1c283','#d99455','#bd7546'),tan='#f8cc98';
    path('M-17 3 Q-40 2 -41 -7 L-44 2 -51 8 Q-34 13 -17 9','#648d72');
    line('M-44 6 Q-40 7 -34 7','#c6d7a3');
    path('M-15 3 Q-31 10 -27 28 Q-2 41 22 28 Q26 12 13 4',fur);
    path('M-16 -1 Q0 12 19 0 L21 9 Q-5 22 -20 6Z','#6a957d');
    line('M-13 7 Q0 13 11 8','#c2d59a',1.2);
    for(const side of [-1,1]){
      const x=side*21;
      circle(x,-25,10.6,fur,ink,1.6);
      circle(x,-24,6,'#a96244');
      circle(x-.5,-23,4.5,'#e79a73');
    }
    path('M-28 -7 C-29 -23 -18 -34 -6 -33 L-9 -36 Q-6 -37 -2 -34 L-1 -37 L3 -33 C17 -34 27 -22 28 -10 Q32 8 16 10 C6 14 -29 14 -28 -7Z',fur,ink,1.8);
    path('M-26 -15 Q-19 -28 -9 -28 L-10 -26 Q1 -31 12 -28 Q-9 -35 -18 -26Z','#ffdeaa',null);
    oval(6,0,12,8.4,'#ffe1b2');
    for(const x of [-16,22])oval(x,-2,5,2.9,'#de8664');
    line('M-19 -3 l-1 2 M-15 -3 l-1 2 M21 -3 l-1 2 M24 -3 l-1 2','#ffc38d',1.2);
    if(mood==='yay')line('M-12 -7 q3 -6 6 0 M14 -8 q3 -6 6 0',ink,2.2);
    else {eyes(-9,-8,2.7);eyes(17,-9,2.5)}
    if(mood==='aim')line('M-15 -16 l8 2 M14 -15 l5 -3',ink,1.6);
    if(mood==='sad')line('M-14 -12 l6 -4 M15 -16 l6 3');
    path('M2 -4 Q6 -6 10 -4 Q11 -1 6 0 Q1 -1 2 -4','#54362b',ink,1.2);
    line('M5 -4 l2 0','#f4bf8e',1);
    if(mood==='sad')line('M2 4 q4 -5 9 0');
    else line('M6 0 v2 Q2 5 0 2 M6 2 q3 3 6 -1',ink,1.2);
    line('M-21 -17 l1 -2 M-19 -15 l3 -4 M-7 -27 l-2 2 M-5 -25 l1 -2 M13 -24 l3 3','#bb7a49',1);
  }
  function hand(x,y){
    oval(x,y,8.1,7,brush(y-6,14,'#f7c98a','#d89351'),ink,1.45,-.25);
    group(x,y,1,()=>line('M-3 2 l.5 2 M0 2 l.5 3','#ae6e42',1));
  }
  function pantry(mood){
    shadow(54);
    group(-1,-53,1.25,()=>bear(mood),0,-1);
    group(-22,-23,1.06,jar,-.08);
    hand(-42,-31);hand(2,-28);
    group(27,-17,.75,jar,.09);
  }
  function ant(kind='ant',back=false,stride=0,bait=false,shield=0){
    const queen=kind==='queen', swift=kind==='swift',guard=kind==='guard',relay=kind==='relay';
    const shell=brush(-13,25,'#8a6465','#6b4843','#50343a');
    const cuticle=brush(-22,31,'#997067','#714742','#5d3939'),edge='#513436';
    // Three pairs of bent legs, swinging in alternating tripods.
    for(let side=0;side<2;side++)for(let i=0;i<3;i++){
      const f=(i-1),x=f*9-5,a=Math.sin(stride+(i+side)*pi),y=17-side*2-Math.max(0,a)*3;
      c.beginPath();c.moveTo(x,4);c.quadraticCurveTo(x+f*5,8,x+f*6+a*4,y-2);c.lineTo(x+f*6+a*4+3,y);paint(null,side?'#543237':'#815448',2.5);
    }
    oval(-18,0,14,11,shell,edge,1.5,.28);
    line('M-23 -9 Q-29 -5 -27 3 M-16 -7 Q-22 -2 -20 8','#ae7770',1.55);
    oval(-5,1,9,7.5,shell,edge,1.4);
    if(swift||relay||queen){
      path('M1 -7 Q-14 -12 -28 -19 L-25 -14 -33 -12 Q-21 -6 0 -1 L-2 6 Q1 10 8 4',relay?'#77ac93':queen?'#b383af':'#e16750',edge,1.2);
      line('M-22 -13 l4 3 M-15 -10 l4 2','#ffdda9',1.2);
    }
    if(back||bait){
      group(-14,-23,.68,()=>jar(bait),-.12);
      if(!bait)glint(-32,-28,.7);
      path('M-5 4 Q-12 5 -19 -8 C-23 -15 -16 -16 -14 -10 Q-10 -4 -5 -3',shell,edge,1.5);
    }
    oval(13,-4,15,14,cuticle,edge,1.65,-.12);
    if(!back&&!bait){
      path('M-34 0 Q-35 -22 -12 -22 Q2 -21 1 -8 L-12 3 Q-23 -3 -34 0',
        brush(-24,25,'#c2d7cf','#85a4a5','#638292'),edge);
      line('M-25 -15 Q-18 -20 -12 -17','#ebf2dc',2.25);
      line('M-22 -4 Q-30 -10 -19 -19 M-10 -2 Q-19 -10 -8 -19','#586d77',1.35);
      path('M-1 -6 C-3 -27 25 -28 28 -11 Q37 -7 29 -6 Q10 -10 -1 -6',brush(-23,20,'#e5e4c5','#80a0a6','#70949c'),edge,1.5);
      line('M5 -14 Q11 -21 17 -17','#fffbdb',2);
      if(swift||relay){
        path('M-1 -12 L-14 -23 -15 -17 -20 -15 -1 -9 Q14 -12 28 -7 L27 -12 Q16 -17 -1 -12',swift?'#e46042':'#65b58d',ink,1);
      }
      circle(4,-10.5,1.3,pale);
    }
    if(guard&&(shield||!back)){
      path('M0 -13 L10 -9 Q11 5 0 11 Q-11 5 -10 -9Z','#b3c8cc',ink,1.35);
      path('M0 -9 L6 -6 Q5 3 0 6 Q-5 3 -6 -6Z','#638898',ink,1);
      line('M0 -5 v6 M-3 -2 h6','#fffbd8',1.5);
    }
    if(queen){
      path('M1 -18 L-1 -31 8 -25 13 -34 18 -25 27 -31 25 -18Z','#ffcf56',ink);
      circle(13,-24,2.6,'#dc796c',ink,1);
    }else{
      line('M10 -16 Q8 -29 15 -29 M21 -14 Q23 -26 30 -23',edge,2);
      circle(15,-29,2.5,edge);circle(30,-23,2.4,edge);
    }
    oval(13,-1,3.7,4.7,'#fff8e4');eyes(14,-.8,2.8);eyes(24,-2,2);
    oval(7,2.8,3,1.9,'#ec9980');
    line('M18 4 q3 3 5 -1','#321e27',1.4);
    if(guard&&back&&shield)for(let i=0;i<shield;i++)circle(-3+i*6,-3,1.65,'#ffe68b');
  }
  function burrow(){
    shadow(46);
    path('M-46 2 Q-44 -10 -36 -14 Q-26 -41 -8 -42 L0 -45 Q27 -46 35 -19 Q44 -15 46 0 C30 13 -29 14 -46 2',brush(-45,50,'#e3b67c','#ba8654','#a26c41'),ink,1.9);
    path('M-26 5 C-26 -36 24 -39 28 4 Q7 13 -26 5',brush(-27,32,'#574135','#82503a'),ink,2.3);
    line('M-29 -8 Q-22 -34 -1 -32 M15 -28 Q25 -25 29 -14','#e6b678',3);
    for(const [x,y,r] of [[-36,0,7],[-26,6,4],[31,3,8],[20,8,4],[41,-1,5],[-18,-33,4],[8,-37,3]]){
      oval(x,y,r,r*.69,'#d9a875','#8f603e',1.2);
      oval(x-1,y-r*.28,r*.53,r*.2,'#f9d598');
    }
    group(-7,-5,.59,()=>ant('ant',false,0));
  }
  function stump(empty){
    shadow(37,2);
    path('M-32 -10 L-34 0 C-29 19 28 19 34 0 L32 -10Z',brush(-10,25,'#e4bd83','#c18c56'),'#95683f');
    line('M-28 -5 l-1 9 M-16 1 l-2 8 M-6 4 l.5 6 M15 3 l-1 6 M25 0 l-1 5','#95683f',1.15);
    oval(0,-9,32.6,17.8,'#ffe2a9','#a37242',1.8);
    oval(0,-9,27.4,13.7,'#f9d8a0','#ce9f66',1.1);
    line('M-13 -4 Q-28 -9 -13 -15 M10 -16 Q28 -11 16 -5','#dba76d',1.1);
    if(empty){
      circle(0,-13,18.5,'#fff9dd','#867346',1.8);
      line('M-8 -13 h16 M0 -21 v16','#587858',4);
    }
  }
  function bow(loaded=true){
    // Wooden stock, wrapped limbs and a loaded bolt.
    path('M-17 10 L-13 -7 L7 -6 L15 11 Q1 20 -17 10',brush(-7,20,'#935434','#d78e50'));
    path('M-23 -9 L25 -14 26 -5 -18 1 Q-26 0 -23 -9','#ba7740');
    line(loaded?'M-16 -10 L4 -32 M-16 -10 L10 12':'M4 -32 L8 -9 10 12',ink,1.65);
    path('M0 -32 Q30 -28 27 -10 Q29 7 7 14 L9 10 Q29 -11 4 -27Z',brush(-32,40,'#de9658','#ffcb70','#b96e35'));
    if(loaded){
    line('M-20 -12 L32 -15',ink,4);
    line('M-20 -12 L32 -15','#f4d393',1.8);
    path('M-8 -12 L-17 -19 -26 -18 -20 -12 -25 -5 -15 -6Z','#d86346');
    path('M26 -21 L40 -16 27 -9Z','#819ba0');
    }else line('M-16 -6 L20 -10','#ffcc71',2);
    path('M-11 -6 L-3 -7 -2 6 -9 7Z','#89aa92');
    circle(-6,1,2.2,'#ffe5ac',ink,1.1);
    line('M8 -27 l3 -4 M13 -25 l3 -3 M14 5 l4 3 M18 2 l4 2',ink,1.15);
  }
  function tower(type,face=1,loaded=true,pitch=0,kick=0){
    if(type==='bow'||type==='cone'){
      path('M-25 1 L-21 -33 L22 -33 25 0 Q9 12 -25 1',brush(-29,37,'#a3643f','#c1844c','#e1a464'));
      line('M-12 -24 l-1 25 M0 -25 V2 M14 -24 l.5 23 M-19 -12 l1 -7 M6 1 l2 -9','#99603a');
      path('M-28 -19 Q-1 -10 28 -19 L27 -29 Q-3 -21 -27 -29Z','#73977c');
      line('M-23 -22 l42 1','#b5cb96',1.2);
      oval(0,-29,28,9,'#edba79',ink,1.4);
      if(type==='bow')group(-kick*face,-30,1,()=>bow(loaded),pitch*face,face);
      else group(0,-24+kick,1,()=>{
        path('M-19 1 L-29 -24 Q-2 -56 21 -44 L19 -13 10 0Z',brush(-43,44,'#aabbb1','#637b79','#4f6563'));
        oval(5,-35,23,13,'#9cb3ab',ink,1.8,-.46);
        oval(5,-35,18,9,'#3e4f50',ink,1.4,-.46);
        group(5,-44,1,()=>{
          path('M-14 8 Q-17 -10 0 -20 Q17 -10 14 8 Q0 19 -14 8','#b56d39');
          line('M-11 -5 l6 4 5 -6 6 5 5 -4 M-12 2 l4 5 6 -5 6 4 7 -5 M-4 -12 l5 3 3 -4','#f1ba6e',2);
        },.31);
        circle(-5,-5,10,'#ba7e4b',ink,1.6);
        circle(-5,-5,4,'#f4c371',ink,1.2);
      },0,face);
    }else if(type==='wax'){
      for(let i=0;i<4;i++){
        const w=28-i*4,y=-8-i*12;
        oval(0,y,w,12,brush(y-12,24,'#ffdd6e','#ebb151','#cc8945'),ink);
        oval(-w*.43,y-4,6,2,'#fff4a2',null,0,-.29);
      }
      path('M-3 -23 Q4 -31 8 -23 L8 -13 -3 -12Z','#835334');
      path('M-22 -13 q4 6 10 3 Q-8 -9 -9 -4 Q-9 6 -14 4 Q-16 3 -15 -2 Q-19 -1 -22 -5Z','#ffcc47','#a66c32',1);
      group(19,-45,1,()=>{
        oval(0,-6,6,4,pale,ink,1,-.7);oval(6,-4,5,3,pale,ink,1);
        oval(0,0,8,5,honey,ink,1.4);
        line('M0 -4 v8 M-4 -3 v6',ink,2.5);circle(5,0,1.3,ink);
      },.3);
    }else{
      group(0,-22,1.09,()=>jar(true));
      path('M-2 -44 Q-20 -53 -13 -56 Q-10 -58 -1 -50 Q5 -64 11 -58 Q18 -53 -2 -44','#e47e88');
      circle(0,-46,4,'#f0a095',ink,1.4);
      path('M0 -13 Q-14 -21 -8 -26 Q-4 -29 0 -24 Q8 -31 9 -22 Q9 -17 0 -13',pale,'#a65355',1.3);
    }
  }
  function icon(name,canvas,variant){
    const n=128;
    canvas.width=canvas.height=name==='bear'?264:n;use(canvas.getContext('2d'));
    c.scale(canvas.width/88,canvas.width/88);
    if(Meadow.kinds[name])group(44,56,1.23,()=>ant(name,!!variant,1.3,false,2),0,variant?-1:1);
    else if(Meadow.towers[name])group(44,73,name==='cone' ? .93 : 1.05,()=>tower(name));
    else if(name==='bear')group(41,76,.66,()=>pantry(variant||'yay'));
    else group(44,44,1.65,{jar,nut,paw}[name]);
    return canvas;
  }
  return {use,group,path,line,oval,circle,shadow,glint,brush,ant,bear,jar,hand,paw,nut,bow,pantry,burrow,stump,tower,icon};
})();

