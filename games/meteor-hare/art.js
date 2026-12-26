/* Little watercolour cutouts. All poses are drawn at load, then cached. */
(() => {
  'use strict';
  const art={}, TAU=Math.PI*2;
  let c,seed=389;
  const rnd=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296);
  function sprite(name,paint,size=320){
    const tile=document.createElement('canvas');
    tile.width=tile.height=size;
    c=tile.getContext('2d',{willReadFrequently:true});
    c.scale(size/180,size/180);
    c.lineCap=c.lineJoin='round';
    paint();
    const img=c.getImageData(0,0,size,size),p=img.data;
    for(let i=0;i<p.length;i+=4)if(p[i+3]){
      const n=(rnd()+rnd()+rnd()-1.5)*18;
      for(let j=0;j<3;j++)p[i+j]+=n;
    }
    c.putImageData(img,0,0);
    art[name]=tile;
  }
  function wash(x,y,r,...colors){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
    return g;
  }
  function path(shape,fill,line='#85583c',width=2.7){
    const p=typeof shape==='string'?new Path2D(shape):shape;
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(line){
      c.lineWidth=width;c.strokeStyle=line;c.stroke(p);
      if(width>=1.7){
        c.save();c.globalAlpha*=.27;c.lineWidth=.9;
        c.translate(-1.2,.94);c.stroke(p);c.restore();
      }
    }
  }
  const pen=(p,col='#785037',w=1.6)=>path(p,null,col,w);
  function oval(x,y,rx,ry,color,stroke=null,w=2.5,tilt=0){
    let p=new Path2D();p.ellipse(x,y,rx,ry,tilt,0,TAU);path(p,color,stroke,w);
  }
  function star(x,y,r,color,stroke=null,w=2.7){
    let p=new Path2D();
    for(let i=0;i<10;i++){
      let t=i*Math.PI/5,a=i%2?r*.49:r;
      p.lineTo(x+Math.sin(t)*a,y-Math.cos(t)*a);
    }
    p.closePath();path(p,color,stroke,w);
  }
  function paw(x,y,rot,small=false){
    c.save();c.translate(x,y);c.rotate(rot);
    if(small)c.scale(.79,.79);
    path('M-8 -17 Q-19 -3 -11 13 C-6 21 17 18 18 12 Q21 3 10 2 L10 -16',
      wash(-1,2,21,'#fffff6','#fff7e4','#ddb28c'));
    pen('M11 14 q3 -4 0 -7 M5 16 q2 -4 -1 -7','#b5825a');
    c.restore();
  }
  function rabbit(pose){
    const jump=pose===1, hurt=pose===2;
    c.translate(2,14);c.scale(.976,.957);
    const fur=wash(88,99,47,'#fffef8','#fff6de','#e3be95');
    if(jump){paw(75,126,.66,true);paw(125,117,-1,true)}
    else{paw(78,132,-.15,true);paw(106,124,.29,true)}
    // Tail and the two folded tips of the wool scarf.
    path('M51 113 C29 129 13 114 18 104 Q12 95 23 92 C25 79 42 85 43 91 Q55 91 51 113Z',
      wash(30,94,23,'#fffef9','#fff8e8','#e1b88c'));
    path('M99 98 Q79 109 53 96 T9 89 Q19 84 20 77 Q29 78 33 70 C56 68 62 86 96 84Z',
      wash(37,73,51,'#ffad73','#ea6144','#bd4431'),'#9a482c');
    path('M81 93 Q48 74 30 60 Q42 61 45 54 Q66 52 93 82Z','#de5339','#9d4c36',2);
    pen('M21 83 Q37 77 51 85 M59 87 l7 3 M39 62 q10 1 17 8','#ffcb87',2);
    path('M99 89 Q116 91 120 109 C126 137 95 139 75 138 L62 137 Q36 136 39 113 Q40 92 71 88 L86 86Z',fur);
    if(jump){
      path('M76 110 Q63 101 49 115 L20 136 C7 149 18 160 30 154 L69 135 Q93 129 76 110',
        wash(53,124,40,'#fffdf2','#fff6e1','#f1cca6'));
      pen('M22 151 q-6 -2 -3 -7 M29 149 q-5 -1 -5 -6 M55 126 l-9 8','#c28c6a');
      paw(115,109,-1.04,true);
    }else{
      path('M74 132 Q95 105 65 104 Q42 104 45 126 Q44 143 65 145 C67 158 102 157 101 146 Q100 138 74 135',
        wash(72,116,43,'#fffdf6','#fff3dd','#e8c299'));
      pen('M89 153 q3 -5 -1 -8 M96 151 q2 -3 -2 -5','#c28c6a');
      paw(115,131,.13,true);
    }
    pen('M56 113 Q60 109 63 110 M50 119 l3 -4 M43 104 l4 -5 M29 91 l-4 4','#d5aa82',1.7);
    path('M74 79 Q90 96 126 88 Q133 101 120 107 Q96 110 73 94 Q68 86 74 79Z',
      wash(95,86,31,'#ff9d5e','#ea5f3e','#bf4937'),'#99442c');
    pen('M79 90 Q99 102 118 100','#ffb474',2.2);
    oval(115,107,7,7,wash(112,104,10,'#fff39a','#fcbc4c','#da7837'),'#91502a',1.9);
    pen('M114 109 l1 4','#a75f31',2.1);
    c.save();c.translate(109,67);c.rotate(hurt ? 0.24:jump ? 0.08:-.08);c.translate(-109,-67);
    path('M106 46 C108 25 76 -2 62 5 C45 17 80 46 98 53',
      wash(88,16,27,'#fffdf0','#fff4dd','#deac82'));
    path('M98 42 Q82 34 66 15 Q84 14 98 42','#eaa088',null);
    path(jump?'M96 49 C77 25 15 9 11 26 C6 47 68 57 87 60':'M98 50 C84 26 38 2 27 13 C13 29 52 54 85 61',
      wash(69,30,48,'#fffefa','#fff6e2','#e4b993'));
    path(jump?'M81 48 Q23 42 22 28 Q35 18 81 48':'M82 49 C50 42 26 19 38 19 Q60 21 82 49',
      wash(60,38,30,'#ee9a83','#ffb69b','#ffd7b4'),null);
    // Cheek tufts and muzzle.
    path('M84 51 Q92 40 109 38 L106 34 Q115 34 119 38 L124 34 L125 39 C146 43 145 59 155 66 Q165 70 157 83 Q148 101 116 99 Q88 98 77 88 L71 87 L75 82 L69 79 L74 76 Q71 62 83 53',
      wash(118,57,50,'#fffef8','#fff9eb','#f1d4b1'));
    oval(103,78,16,10,wash(103,78,16,'#ef986fcc','#ffbe9577','#ffdab000'));
    pen('M98 77 l-2 4 M105 77 l-1 4','#df906b',1.4);
    if(hurt)pen('M114 60 l11 5 -10 6','#754233',4);
    else{
      oval(121,64,6.7,8.4,'#553628','#70402b',1.4,-.12);
      oval(123,61,2.1,2.6,'#ffffe9');
      pen('M114 50 q4 -2 10 1','#96643f',2.3);
    }
    path('M151 68 Q157 64 160 69 Q160 73 155 74 Q150 73 151 68','#d5755c','#8b4b33',1.7);
    pen(hurt?'M137 83 q4 -8 10 -2':'M154 74 C153 83 144 87 139 80','#7c4a36',2.4);
    pen('M148 78 l20 -3 M149 82 l18 4 M83 67 l2 -5 M86 76 l1 -4','#ad805d',1.2);
    c.restore();
  }
  function mob(k){
    let amber=k==='D',boss=k==='K',arm=k==='A',guard=k==='G'||arm;
    const ink=amber?'#843f2b':'#614358';
    const wool=amber?['#ffb479','#ed7252','#b9453c']:guard?['#eeacc2','#d07a97','#944467']:['#d5b0e0','#ab7cb6','#775182'];
    function horn(){
      path('M54 65 Q18 54 36 16 Q44 37 70 40Z',wash(40,33,30,'#ffde89','#dc9655','#975445'),ink,3);
      pen('M34 36 q4 7 13 5 M39 51 q9 4 17 -1','#a06748',2.1);
      pen('M41 34 l4 4','#fff2bc',2.4);
    }
    for(let side of [-1,1]){
      c.save();c.translate(90,0);c.scale(side,1);c.translate(-90,0);
      if(!guard){
        path('M41 81 C32 70 24 66 8 70 Q17 79 12 92 Q27 92 23 106 Q37 101 42 116 L60 91Z',wool[1],ink,3);
        pen('M17 78 Q29 80 39 91',wool[2],2);
      }
      oval(58,143,18,12,wool[2],ink,3,.26);
      horn();
      c.restore();
    }
    path('M90 34 Q138 35 149 76 L155 78 L151 86 L156 96 L151 98 C154 128 132 148 90 148 Q29 147 29 100 L23 96 L29 83 L24 79 L30 77 Q42 36 78 35 L80 26 L88 31 L96 25Z',
      wash(81,69,82,...wool),ink,3.5);
    oval(90,122,34,22,wool[0]+'77');
    pen('M75 131 l3 3 M80 129 l4 3 M103 137 l5 -4 M129 58 l6 7 M125 61 l4 4 M44 114 l4 7',wool[2],2);
    if(guard){
      path('M25 78 Q24 30 85 23 Q146 23 155 73 Q138 62 92 65 Q56 61 25 78Z',
        wash(68,38,65,arm?'#bfced4':'#ffb779',arm?'#7391a2':'#df6553',arm?'#415c76':'#ae3d4f'),ink,3);
      path('M25 76 Q50 52 91 55 Q133 55 155 71 L154 80 Q129 65 94 67 Q52 65 26 85Z','#ffcf77',ink,3);
      path('M90 34 L102 46 L91 61 L78 46Z','#ffeb9a','#995344',2);
      pen('M45 53 l9 -7 M55 44 l8 -4','#ffefc6',3);
    }
    if(amber){
      path('M73 56 L87 22 L92 34 L116 18 L101 48 L110 45 L85 65Z','#ffda6b',ink,2.5);
    }
    if(boss){
      path('M56 51 L44 11 L74 29 L90 5 L108 29 L137 12 L123 52 Q91 42 56 51Z',wash(85,24,44,'#fff1a5','#f4b643','#d16f36'),ink,3);
      oval(90,30,5,7,'#d85441',ink,2);
      pen('M57 42 Q91 34 122 42','#ffe9a2',3);
    }
    for(let i of [-1,1]){
      const x=90+i*25;
      oval(x,91,8.4,11.4,'#492e43',null,0,i*.22);
      oval(x-2,88,2.6,3.4,'#ffffdb');
      oval(90+i*38,106,11,6,'#fa8e85');
      pen('M'+(x-i*10)+' 84 l'+(i*20)+' -9','#513243',5);
    }
    path('M75 111 Q91 102 106 111 L102 120 L97 112 L83 112 L78 119Z','#fff7df',ink,2.6);
    if(arm)path('M69 123 Q91 131 112 123 L108 141 Q91 153 72 141Z','#8299ab',ink,3);
  }
  function mace(hot){
    const edge=hot?'#9b5128':'#4b535c';
    for(let i=0;i<10;i++){
      c.save();c.translate(90,90);c.rotate(i*TAU/10);
      path('M-14 -60 L-10 -79 Q0 -85 10 -79 L14 -58Z',
        hot?'#ffce57':'#edc181',edge,3.1);
      pen('M-7 -74 L3 -76','#fff3bb',3.4);c.restore();
    }
    oval(90,90,68,68,wash(57,49,119,...(hot?['#fff1a2','#ec8b25','#ba4d20']:['#b1c5cb','#7c979e','#3c5367'])),edge,3.7);
    oval(90,90,56,56,null,hot?'#ffe991':'#bbd0d2',2.2);
    pen('M33 77 Q40 43 73 34 M89 30 l5 0','#fff1bf',4);
    star(91,93,44,hot?'#c36229':'#4b5965');
    star(90,89,44,hot?'#ffffe3':'#ffecaf',hot?'#ffef97':'#6d5143',2);
    pen('M72 91 L65 85 L81 83 L90 65','#fffdf3',3);
  }
  function heart(){
    path('M90 156 C27 112 8 87 23 52 Q51 4 91 51 Q137 6 159 53 C177 86 142 124 90 156Z',wash(56,55,108,'#ffad87','#eb6b57','#cc4c41'),'#984637',6);
    pen('M38 67 Q40 48 57 47','#ffe1ac',9);
  }
  function finger(){
    path('M69 109 L52 48 C46 25 66 20 74 39 L88 78 Q95 65 108 74 Q118 67 129 79 Q143 74 150 93 Q166 141 131 158 Q101 175 74 152 L37 119 Q27 98 46 99Z','#fff8e7','#70543b',6);
    pen('M88 78 l4 14 M108 74 l4 14 M129 79 l4 12','#b48061',4);
  }
  function bake(){
    sprite('hop',()=>rabbit(1));sprite('hare',()=>rabbit(0));sprite('hurt',()=>rabbit(2));
    for(let k of 'PGADK')sprite(k,()=>mob(k),256);
    sprite('hot',()=>mace(true));sprite('cold',()=>mace(false));
    sprite('heart',heart,128);sprite('hand',finger,140);
    sprite('star',()=>star(90,93,78,'#ffc458','#ad672e',6),128);
  }
  window.HareArt={bake,art};
})();
