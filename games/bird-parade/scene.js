const Orchard = (() => {
  const {leaf,bird,star,feather,tools}=Aviary;
  function fit(canvas){
    const {width:w,height:h}=canvas.getBoundingClientRect();
    const dpr=Math.min(2.5,devicePixelRatio||1);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    const c=canvas.getContext('2d');c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    return c
  }
  function branch(c){
    const {shape,line,oval}=tools(c);
    shape('M-10 -10 Q57 4 92 37 Q108 52 149 51 Q105 57 88 43 Q44 14 -10 7Z','#c7a178','#84684e',1.4);
    line('M20 9 Q54 17 81 35 M56 19 Q77 22 102 20 M103 48 Q132 72 174 80 M118 59 Q129 57 134 49 M74 33 Q72 50 52 60 M69 46 Q67 62 76 77','#84684e',2);
    line('M-4 -3 L19 3 M34 7 L48 12 M84 35 L92 41','#a8815a',1.4);
    for(const [x,y,a,s,k] of [
      [15,9,1.73,1.6,1],[7,17,1,1.45,0],[44,19,1.5,1,2],[48,18,.9,.87,0],
      [68,46,3,1,1],[55,59,2.73,1.3,2],[58,55,1.8,1,0],[72,68,2,1,1],[74,73,1.35,1.27,2],
      [86,21,-.36,1.04,2],[98,20,.64,1.28,1],[135,51,-.37,.78,0],[143,51,.26,1.17,2],
      [143,71,1.63,.82,0],[153,75,1.11,.9,2],[170,79,.39,1,1]
    ])leaf(c,x,y,a,s,['#92b28a','#cad18a','#a7bd75'][k]);
    for(let [x,y] of [[86,64],[94,70],[79,74],[166,69]]){
      lineAt(c,x-4,y-10,x,y,'#80694d',1.2);
      oval(x,y,5,5.5,'#e58f62','#966541',1.1);oval(x-1,y-2,1.7,1.35,'#ffdc9c')
    }
  }
  function lineAt(c,x,y,X,Y,color,width){
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=color;c.lineWidth=width;c.stroke()
  }
  function cloud(c,x,y,s){
    c.save();c.translate(x,y);c.scale(s,s);
    const {shape,line}=tools(c);
    shape('M-81 5 Q-80 -3 -58 -2 C-56 -17 -43 -19 -32 -14 C-20 -48 22 -45 29 -14 C42 -23 57 -11 57 -3 Q76 -4 78 4 Q5 7 -81 5Z','#fffcf1','#d8c7a5',1.2);
    line('M-66 11 L-28 11 M46 10 L57 10 M-29 -13 Q-27 -24 -18 -28','#dac9a1',1.25);
    c.restore()
  }
  function paint(canvas,level,left,top){
    const c=fit(canvas),{clientWidth:w,clientHeight:h}=canvas;
    const {shape,line,oval}=tools(c);
    const s=Math.min(w/900,h/710,1.65), compact=h<561&&w/h>=1.3;
    const season=Math.floor(level/12);
    const wash=['#f2f3df','#e5f2ee','#f9e7d6','#e6eef3','#f7e6df'][season];
    const sky=c.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,wash);sky.addColorStop(.64,'#fff5e2');sky.addColorStop(1,'#fbeccf');
    c.fillStyle=sky;c.fillRect(0,0,w,h);
    c.save();
    c.globalAlpha=.7;
    const sunX=w*.78,sunY=h*.31;
    oval(sunX,sunY,51*s,50*s,'#ffdea0');
    cloud(c,sunX+30*s,sunY+25*s,s*.93);
    cloud(c,w*.18,h*.39,s*1.06);
    cloud(c,w*.87,h*.55,s*.45);
    if(w/h>1.1){
      c.save();c.translate(w*.22,h*.29);c.scale(s,s);
      line('M0 0 Q6 0 10 6 Q12 0 19 -3 M28 -11 Q32 -12 36 -7 Q39 -12 44 -13 M29 10 Q32 9 35 13 Q37 9 41 8','#9b9173',1.6);
      c.restore()
    }
    c.restore();
    c.save();c.translate(0,h);
    c.scale(w/1000,Math.min(h*.00135,w/680));
    shape('M-5 -106 Q61 -131 153 -104 Q241 -78 390 -92 Q520 -100 662 -74 Q814 -60 1003 -119 L1005 5 H-5Z','#ebe4bb','#ddd5ad',1);
    shape('M-5 -74 Q125 -92 286 -69 Q431 -48 639 -81 Q866 -120 1002 -76 V5 H-5Z','#d7dec1','#c3cda7',1);
    c.restore();
    for(let side=0;side<2;side++){
      c.save();c.translate(side?w:0,0);c.scale(side?-1:1,1);
      const k=Math.min(w*.00195,h*.0014,1.5);
      c.save();c.translate(0,h);c.scale(k,k);
      const tree='#bdca9c';
      shape('M-6 -154 Q40 -153 49 -111 Q66 -114 79 -92 Q102 -94 111 -66 Q128 -70 146 -54 Q170 -63 187 -28 Q231 -39 259 5 H-6Z',tree,'#9ba878',1.5);
      shape('M-6 -76 Q21 -94 45 -65 Q78 -77 84 -39 Q102 -49 128 -23 Q155 -29 181 5 H-6Z','#93b08a','#849e73',1.35);
      line('M28 0 Q34 -37 18 -78 M31 -25 L55 -51 M80 1 Q91 -18 89 -47 M145 0 L160 -20','#657c5e',1.8);
      for(let i=0;i<8;i++)leaf(c,[24,27,18,48,52,89,89,155][i],[-52,-54,-74,-45,-50,-33,-40,-12][i],[3.8,5.3,4.7,5.1,6,5.9,4.65,5.8][i],.8+i%3*.15,i%2?'#a6c789':'#6f996f','#638357');
      for(let [x,y] of [[67,-27],[113,-20],[17,-18]]){
        for(let a=0;a<6.1;a+=1.2567)oval(x+Math.cos(a)*6,y+Math.sin(a)*6,5,4.1,'#fff6d9','#ad9f73',.95,a);
        oval(x,y,3.7,3.7,'#f5be58','#a68747',1)
      }
      c.restore();
      if(!compact&&(left>w*.23||top>Math.max(145,h*.21)+s*118)){
        c.translate(-8,Math.max(145,h*(side?.196:.21)));const z=Math.min(s*1.1,w/890);
        c.scale(z,z);c.rotate(side?-.16:.13);branch(c)
      }
      c.restore()
    }
  }
  function vignette(canvas,won,gold){
    const c=canvas.getContext('2d');
    c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,310,130);
    const {line,oval}=tools(c);
    if(won){
      oval(155,67,72,49,'#f9ebbb');cloud(c,88,87,.56);cloud(c,225,50,.38);
      c.save();c.translate(147,71);c.scale(1.34,1.34);c.rotate(-.23);
      bird(c,0,gold?0:1,false,.28);c.restore();
      star(c,207,81,1);star(c,221,72,.54);star(c,89,37,.75);
      feather(c,78,74,-.22,.61,gold?0:1)
    }else{
      c.save();c.translate(108,80);Aviary.twig(c,92,2);c.restore();
      for(let i=0;i<2;i++){
        c.save();c.translate(62+92*i,49);c.scale(.9,.9);bird(c,0,i?0:1);c.restore()
      }
      line('M208 47 L219 47 M229 47 L240 47 M250 47 L274 47 M262 36 L275 47 L262 59','#688152',3.5);
      star(c,184,21,1.1);star(c,197,31,.55)
    }
  }
  return {fit,paint,vignette}
})();
