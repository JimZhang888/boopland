// Painted once, then stamped onto the board at the current device scale.
const Paint = (() => {
  "use strict";
  let c, seed=13;
  const ink="#704d40", stem="#516044", cream="#fff7d6";
  const colors=["#cb4942","#486799","#c78721","#895080","#63823e","#c88017","#a35354"];
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function wash(x,y,r,a,b,d){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,a);g.addColorStop(.63,b);g.addColorStop(1,d);return g;
  }
  function path(shape,fill,edge=ink,w=3) {
    const p=typeof shape==="string"?new Path2D(shape):shape;
    if(fill){c.fillStyle=fill;c.fill(p);}
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p);}
  }
  const pen=(p,color,w)=>path(p,null,color,w);
  function oval(x,y,a,b,f,edge=null,w=2.5,rot=0){
    const p=new Path2D();p.ellipse(x,y,a,b,rot,0,Math.PI*2);path(p,f,edge,w);
  }
  function at(x,y,scale,angle,draw){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);draw();c.restore();
  }
  function leaf(x,y,size,angle,light=false){
    at(x,y,size,angle,()=>{
      path("M0 0Q-21 -16 -17 -33L-14 -32Q-13 -51 2 -67Q20 -46 18 -30L15 -32Q19 -12 0 0Z",light?"#b3c96b":"#92b666",stem,3.2);
      path("M0 -2Q20 -19 15 -32Q14 -51 2 -62L-2 -31Z",light?"#9bb35e":"#709356",null);
      pen("M0 1Q-4 -28 2 -56M-1 -19L-11 -31M0 -29L11 -41",stem,2);
      pen("M-11 -39L-6 -50","#e9ec99",2.8);
    });
  }
  function twig(p) {
    pen(p,stem,9);pen(p,"#b4bb65",4.2);
  }
  function strawberry() {
    const p="M100 54C59 26 17 53 24 99C30 139 78 184 98 185C125 186 177 124 176 87C175 50 143 34 107 53Z";
    path(p,wash(70,72,109,"#ff9b78","#ef6252","#ca4244"),"#853e39",3.6);
    path("M32 111Q54 153 94 166Q113 174 141 144Q110 186 94 179Q57 162 32 111","#a4323c44",null);
    pen("M29 97Q24 55 65 48M118 168Q151 141 162 114","#ffbc8e",2.4);
    for(const [y,xs] of [[79,[42,73,110,145]],[105,[52,85,119,155]],[131,[68,104,136]],[154,[85,115]]]){
      for(const x of xs) at(x,y+rand()*8-4,.93,(100-x)/145,()=>{
        oval(1,1,4.6,7,"#a92f36aa");
        oval(0,0,3.2,5.5,"#ffdb91","#ab4a32",1.3);
        pen("M-3 6Q0 10 4 6","#ffac79",1.5);
      });
    }
    pen("M39 66Q45 57 54 56","#ffe7be",6);oval(34,77,3,4,"#fff4dc");
    twig("M101 53Q101 28 115 19");
    path("M98 49Q77 19 55 26L65 37Q42 34 32 50Q58 49 70 56L52 72Q81 73 95 61Q93 69 111 83Q122 63 117 58Q135 68 157 63L138 48Q143 43 161 39Q134 20 104 48Z","#95b256",stem,3.5);
    pen("M56 44L98 54L139 39M98 55L109 73M95 54L68 64M118 52L143 58",stem,2.1);
    pen("M77 37L89 45M112 49L128 36","#dce484",3.2);
  }
  function blueberry(){
    leaf(107,53,1.02,1.13);leaf(102,54,.8,-.4,true);
    path("M102 41C144 37 175 71 174 112C174 150 143 182 99 181C53 180 25 153 26 111Q26 50 102 41Z",wash(70,74,113,"#b7d9ec","#729acd","#516fa4"),"#42465d",3.5);
    path("M34 136Q81 187 147 142Q170 122 167 91Q181 149 122 174Q58 188 34 136","#454b874d",null);
    pen("M49 154Q95 197 149 156","#97bade",2.3);
    oval(89,86,37,29,"#5880b4","#4b6291",2.2,-.39);
    path("M57 84L74 76L81 59L94 69L116 63L111 83L121 96L99 98L88 113L78 101L59 101L67 90Z","#536694","#434d70",2.6);
    oval(89,86,13,11,"#3f4767");pen("M73 90Q80 96 86 98M99 73L106 71","#90afdf",3);
    pen("M39 101Q41 80 59 69","#eef6e9",6);oval(40,114,3,4,"#e8f4ff");
    for(let i=0;i<24;i++) oval(81+rand()*62,117+rand()*31,1.7,1.5,"#deeafa60");
    pen("M150 111L145 122M156 118L149 132M155 132L148 142","#42598c94",2);
  }
  function gold(){
    twig("M103 88Q122 42 113 18");
    leaf(112,50,.92,-1.02);leaf(114,42,.77,1.35,true);
    path("M104 67Q157 48 171 97C182 148 144 179 94 178Q24 178 24 114Q26 54 90 65Z",wash(68,88,103,"#ffe694","#ffc657","#eb8b32"),"#94542d",3.4);
    path("M101 72Q71 104 82 148Q86 165 104 175Q60 161 72 110Q75 87 101 72","#c27a2845",null);
    pen("M74 69Q93 85 122 69M103 78Q66 123 93 164","#ae6529",2.2);
    pen("M113 79Q161 65 165 110M43 152Q62 174 90 173","#ffea90",3.5);
    pen("M42 109Q43 93 58 85","#fffae0",8);oval(42,123,4,5,cream);
    for(let i=0;i<18;i++)oval(112+rand()*36,113+rand()*32,2,2,"#db713099");
  }
  function mulberry(){
    twig("M96 60Q104 26 86 18");leaf(101,46,.92,1.13);leaf(101,50,1,-1.12,true);
    for(const [x,y,r] of [[76,71,27],[119,70,28],[51,98,26],[145,99,26],[68,129,27],[127,134,28],[100,156,27],[102,105,32]]){
      oval(x,y,r,r*.95,wash(x-10,y-10,r*1.52,"#db9dc2","#a669a0","#784c84"),"#644160",3.1);
      oval(x-9,y-10,7,4,"#f6d6d8",null,0,-.54);
      pen(`M${x+6} ${y+16}q8 -3 10 -12`,"#743d71",2.7);
    }
  }
  function green(){
    twig("M93 67Q92 26 115 16");leaf(99,47,.92,1.32);leaf(98,58,.84,-.94,true);
    path("M100 54C147 48 183 95 159 143Q140 178 90 182C45 173 23 132 35 96Q48 55 100 54Z",wash(69,76,113,"#ddee91","#abcb5f","#71a255"),"#506438",3.4);
    pen("M95 175Q43 127 83 62M99 179Q155 125 111 60M96 57Q106 133 94 176","#739441",2.6);
    pen("M74 72Q46 127 91 171M119 66Q161 115 111 166","#e1ef8d",3);
    pen("M51 99Q56 84 68 78","#ffffdc",7);oval(50,112,3.2,4,cream);
    path("M83 172L95 177L105 170L103 181L92 188L84 182Z","#906235",ink,2.3);
  }
  function flower(){
    for(let i=0;i<6;i++)at(100,100,1,i*Math.PI/3,()=>{
      path("M-22 -19Q-52 -75 -14 -87Q10 -97 25 -76Q35 -55 13 -21Z","#ffdc86","#aa6a2a",3.1);
      pen("M-7 -37L-13 -62M5 -35L10 -51","#e9983b",3);
    });
    oval(100,100,39,40,"#fff5cb","#a96426",3);oval(100,100,24,24,"#eea343");
  }
  function loop(){
    pen("M93 34C25 27 0 138 72 161Q155 182 166 103Q172 63 131 44M148 19L121 41L138 72",colors[6],19);
    leaf(92,168,.75,1.4);
  }
  function can(){
    pen("M136 98C217 33 193 163 139 143","#466254",18);
    pen("M136 98C217 33 193 163 139 143","#80ad96",10);
    path("M80 121L26 65L16 74L67 158Z","#84b5a7","#435f56",4);
    path("M12 84L10 66L27 47L40 57L31 77Z","#e3bb6c",ink,4);
    pen("M76 93C43 6 167 8 137 95","#405e53",18);
    pen("M76 93C43 6 167 8 137 95","#94c0a3",10);
    path("M58 87Q100 100 151 85L155 164Q104 184 57 165Z","#8dc3aa","#416753",4);
    oval(105,86,49,10,"#5c9386","#416753",4);
    pen("M68 110L67 152M77 111L76 122","#d2e5bf",4);
    pen("M61 157Q101 171 150 156","#517f69",3);
    at(82,106,.25,0,flower);
  }
  function basket(){
    pen("M26 119C21 -6 172 -14 173 118","#7d5031",16);
    pen("M26 119C21 -6 172 -14 173 118","#e2b16a",9);
    oval(100,106,88,24,"#94613c",ink);
    at(21,45,.47,-.26,blueberry);at(109,38,.48,.32,gold);at(62,27,.48,.09,strawberry);
    path("M16 103Q101 127 184 103L159 170Q98 189 40 168Z","#e6b572",ink,4);
    pen("M31 129Q106 149 170 129M34 148Q99 167 167 149","#ac713f",4);
    for(let i=0;i<7;i++)at(100+(i-3)*21,116-Math.pow(i-3,2)*.9,1,(i-3)*.087,()=>{
      pen("M0 0L0 60","#966139",6);pen("M-1 0L-1 59","#ffce84",3);
      pen("M-6 19L6 19M-6 42L6 42","#d8a35f",6);
    });
    pen("M16 103Q101 127 184 103",ink,16);pen("M16 103Q101 127 184 103","#f6ca87",10);
  }
  function branch(){
    pen("M-8 187Q71 137 86 67Q92 40 131 16M44 144Q120 116 154 138M70 110Q78 60 38 38","#62714e",3.1);
    leaf(78,92,.89,1.16);leaf(52,53,.87,-.64,true);leaf(54,56,.65,.15);
    leaf(109,128,.8,.86,true);leaf(120,130,1,2.16);leaf(62,123,.67,-.96);
    leaf(37,149,.85,1.87,true);leaf(99,42,.83,1.5,true);
    at(96,12,.38,-.32,strawberry);
    at(139,105,.26,.09,flower);at(18,58,.23,-.2,flower);
    at(93,161,.18,-.24,flower);
  }
  function paint(draw,size=256,paper=false) {
    const a=document.createElement("canvas");a.width=a.height=size;c=a.getContext("2d");
    c.lineJoin=c.lineCap="round";c.scale(size/200,size/200);draw();
    const im=c.getImageData(0,0,size,size),data=im.data;
    for(let i=0;i<data.length;i+=4){
      if(paper){data[i]=85;data[i+1]=55;data[i+2]=25;data[i+3]=rand()**4*20;continue;}
      if(!data[i+3])continue;
      const f=(rand()+rand()-1)*35;
      for(let j=i;j<i+3;j++)data[j]+=f;
    }
    c.putImageData(im,0,0);return a;
  }
  const sprites=[strawberry,blueberry,gold,mulberry,green,flower,loop,can,basket,branch].map(fn=>paint(fn,384));
  const paper=paint(()=>{},256,true);
  function stamp(ctx,i,x,y,size,a=0){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.drawImage(sprites[i],-size/2,-size/2,size,size);ctx.restore();
  }
  return {sprites,paper,colors,stamp};
})();
