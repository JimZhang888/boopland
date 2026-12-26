(() => {
  'use strict';
  // Draw the sprites once at print resolution. All outlines, washes and
  // pencil flecks live in object space so the texture never flickers.
  const ink='#794d36', bark='#995b39', thread='#ffe2b1', white='#fffdf2';
  function sheet(w,h,paint,scale=2) {
    const canvas=document.createElement('canvas');
    canvas.width=w*scale; canvas.height=h*scale;
    const c=canvas.getContext('2d',{willReadFrequently:true});
    c.scale(scale,scale);
    c.lineJoin=c.lineCap='round';
    let seed=12;
    const next=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    function path(d,fill,line=ink,width=1.9) {
      const p=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(p)}
      if(line){
        c.lineWidth=width; c.strokeStyle=line; c.stroke(p);
        if(width>=1.5){
          c.save();c.translate(-.9,.75);c.globalAlpha*=.38;c.lineWidth=.8;
          c.setLineDash([1+next()*5,1,1,1.4]);c.stroke(p);c.restore();
        }
      }
    }
    const wash=(d,f)=>path(d,f,null);
    const line=(d,col=ink,w=1.25)=>path(d,null,col,w);
    function oval(x,y,a,b,color,angle=0){
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,angle,0,Math.PI*2);c.fill();
    }
    function gradient(x,y,a,b,...cols) {
      const g=c.createLinearGradient(x,y,a,b);
      cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));
      return g;
    }
    function water(x,y,r,...cols){
      const g=c.createRadialGradient(x,y,0,x,y,r);
      cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));
      return g;
    }
    paint({c,path,line,wash,oval,gradient,water,next});
    // Two grain sizes and a slightly broken pencil edge.
    const im=c.getImageData(0,0,canvas.width,canvas.height), data=im.data, copy=data.slice();
    const stride=canvas.width;
    for(let i=0;i<data.length;i+=4){
      const x=i/4%stride, y=Math.floor(i/4/stride);
      const j=i+4*(Math.round((next()-.5)*1.7+.35*Math.sin(.28*y))+stride*Math.round((next()-.5)*1.8));
      if(j<0||j>=data.length)continue;
      const tone=(next()-.5)*17+3*Math.sin(.39*x+.31*y+Math.cos(.14*x))+(next()<.012?13:0);
      const mix=next()*.64;
      for(let a=0;a<3;a++)data[i+a]=(copy[i+a]*(1-mix)+copy[j+a]*mix)+tone;
      data[i+3]=copy[i+3]*(1-mix)+copy[j+3]*mix;
    }
    c.putImageData(im,0,0);
    return canvas;
  }
  function rabbit(pose) {
    return sheet(244,212,({c,path,line,wash,oval,gradient:g,water})=>{
      const coat=g(85,110,108,175,'#f5d7b6','#fffdf0','#fff9e9','#efd0ad'),
        snow=g(151,47,174,123,white,'#fffdf7','#fff8e8','#efceaa'),
        red=g(70,88,71,122,'#ec7148','#ee7250','#d74832','#b3392a'),
        toe=g(72,141,83,198,'#edc4a2','#fffbeb','#fff4df','#f3caa2');
      // Far ear and hind foot.
      path('M139 66 C116 63 82 34 81 16 Q81 3 97 6 C122 9 148 42 151 57Z',g(112,10,105,58,'#fff8e6','#ffeacc','#dda781'));
      wash('M136 51 Q113 21 93 18 Q106 40 136 51','#eaa187');
      path('M99 150 Q123 151 128 187 C147 206 120 214 110 194 L84 165Z',toe);
      line('M121 200 Q117 199 116 194','#bf876d');
      path('M58 136 Q46 118 34 130 Q19 128 18 139 Q8 144 18 152 Q16 162 28 162 Q35 175 52 159 Q60 158 58 136',coat);
      line('M25 134 L32 133 M18 145 L24 142 M28 158 Q36 164 44 155','#c69667');
      // Belly, rear leg and paw.
      path('M129 101 C96 99 52 119 48 150 Q45 178 80 174 Q101 186 127 174 C148 166 169 141 163 119Z',coat);
      wash('M113 120 Q127 147 157 134 Q148 157 128 167 Q113 174 100 169 Q112 151 108 137Z','#fffbeb');
      path(pose===1?'M99 143 Q84 115 61 139 Q52 153 57 168 Q32 189 54 194 Q69 199 94 171':
        'M98 144 C88 119 61 128 58 148 Q54 161 32 176 C13 199 34 212 52 197 L87 170 Q99 167 103 158',toe);
      line(pose===1?'M47 190 Q43 185 50 181 M54 192 Q49 187 56 183':'M26 196 Q23 189 31 183 M33 200 Q29 194 35 188 M46 197 L56 188','#bf8b6b',1.5);
      line('M69 139 l-5 7 M70 143 l-3 5 M102 174 l6 1 M109 177 l5 0','#cd996c');
      // A long tail on the scarf bends with the stride.
      c.save();
      if(pose===1){c.translate(112,107);c.rotate(.17);c.translate(-112,-107)}
      path('M117 102 C69 117 69 86 19 105 L39 111 L30 127 Q60 109 83 120 Q104 124 120 109Z',red,'#9b442d');
      path('M121 104 C92 78 62 105 40 81 Q26 71 6 78 L20 87 L9 96 C44 90 37 115 75 105 Q101 100 111 113Z',red,'#9b442d');
      line('M19 80 Q31 78 45 90 Q54 98 66 97 M33 99 Q37 102 43 103 M48 115 l8 -1 M77 98 l12 -2',thread,1.6);
      c.restore();
      // Arms extend towards the next star.
      path('M152 120 Q171 120 185 141 Q193 158 177 159 Q166 159 148 142',coat);
      path('M128 141 C150 149 179 137 199 121 C216 108 225 108 230 115 Q244 128 221 140 Q170 172 139 164',g(175,124,187,157,'#e2b48e','#fffdf2','#fffefa','#f6d4ad'));
      line('M232 118 q-4 -4 -11 1 M234 124 q-4 -3 -9 0 M161 158 q11 1 21 -5','#b37a59',1.6);
      // Scarf folds and bell.
      path('M115 91 Q126 114 167 114 Q177 122 167 131 C146 139 108 122 102 105 Q102 94 115 91',red,'#974430');
      line('M109 106 Q121 124 148 128 M116 105 Q126 116 143 119','#ffb47b',2.5);
      path('M110 96 Q96 86 92 97 Q87 112 101 115 L113 109Z',red,'#974430');
      line('M98 95 l-3 6 M104 101 l4 2',thread,1.5);
      oval(157,135,8.4,8.4,ink);oval(157,135,6.9,7,water(155,131,10,'#fffcbe','#ffc358','#d38a35'));
      line('M155 142 l3 -6','#965e31',1.6);oval(158,136,1.8,2,'#77462b');oval(154,132,1.6,1.5,'#fffbe2');
      // Face, cheek tufts, folded near ear and downy pencil strokes.
      path('M114 74 Q116 53 148 46 L143 41 L156 44 Q180 40 194 64 Q198 72 198 78 C214 86 207 106 187 113 Q170 126 139 117 Q117 112 109 98 L104 100 L108 88 L103 90 Q106 79 114 74',snow);
      path('M116 78 C84 78 24 52 25 27 C26 1 82 21 117 51 Q124 57 130 64',g(93,30,77,65,'#fff9e6','#fffdf6','#ffeccf','#ecc09a'));
      wash('M116 68 C94 67 41 47 39 30 C53 19 92 39 116 68',g(78,31,68,56,'#df866b','#f7ab88','#ffdbb9'));
      line('M44 30 Q62 26 90 47 M64 49 L78 55 M83 57 L89 60','#f8c098',2);
      line('M30 22 l4 -2 M34 38 l5 6 M108 68 l6 2 M115 95 l4 -5 M118 101 l4 -6 M137 55 l3 -5 M160 49 l6 0 M141 111 l7 2','#d7ae85');
      oval(151,94,19,14,water(151,94,17,'#ee9974c9','#fb967c83','#ffc99b00'));
      line('M143 97 l2 -5 M150 99 l3 -7 M157 97 l3 -5','#dc8160',1.55);
      if(pose===2)line('M159 83 Q165 68 173 80',ink,4.4);
      else if(pose===3)line('M159 76 L174 81 L159 86',ink,4);
      else{
        oval(167,79,6.6,9.6,'#533426',-.12);
        oval(168,83,4.6,4.4,'#844b2e');
        oval(169,75,2.8,3.1,'white');oval(164,82,1.25,1.2,white);
        line('M157 64 Q162 60 167 62',ink,1.9);
      }
      path('M197 83 Q210 80 207 87 Q200 94 197 83','#de8066',ink,1.45);
      line('M201 89 Q203 99 192 98',ink,1.6);
      if(pose!==3)path('M192 98 L188 97 Q193 108 198 98','#e4795a',ink,1.3);
      line('M197 92 l20 -4 M202 96 l17 4 M185 92 l-22 6 M185 97 l-17 10','#946a48',1.25);
    });
  }
  function star(red) {
    return sheet(130,130,({c,path,line,wash,oval,gradient:g,water})=>{
      const d='M58 15 Q65 -1 73 15 L86 39 L115 44 Q130 47 119 60 L99 80 L103 109 Q104 124 89 117 L64 104 L38 117 Q22 124 26 107 L30 80 L10 58 Q0 46 17 43 L44 39Z';
      path(d,red?water(48,29,92,'#ffab6e','#f57554','#e34a38','#bd382c'):water(46,29,94,'#fff49d','#ffdc59','#ffbd35','#f39b32'),red?'#943c2b':'#a85d25',3.5);
      line('M17 50 L48 46 L62 19 M12 53 L36 79 L31 106 M78 33 L83 45 L110 49',red?'#ffb488':'#fff6ae',3.3);
      line('M34 112 L65 97 L94 113 M94 94 L93 78 L112 60',red?'#cf4230':'#e2862f',3);
      line('M38 107 l6 -7 M44 104 l9 -9 M88 102 l6 -6 M91 106 l3 -2 M102 63 l8 -9',red?'#e65440':'#ef9927',1.75);
      if(red){
        path('M66 34 L75 55 L98 58 L81 74 L85 96 L65 84 L44 95 L49 72 L32 56 L56 54Z','#fff0ce','#b74434',1.7);
      }else{
        wash('M66 25 Q67 59 100 64 Q70 66 64 97 Q62 69 30 64 Q58 61 66 25','#fff5a6');
        oval(65,64,14,15,water(65,64,15,'#fffef3','#fffde9ab','#fff7ce00'));
      }
      oval(48,54,5,3,'#fffce5',-.33);
    });
  }
  const rabbits=[0,1,2,3].map(rabbit), gold=star(false), hot=star(true);
  function stamp(c,img,x,y,w,angle=0,flip=false) {
    c.save(); c.translate(x,y);c.rotate(angle);if(flip)c.scale(-1,1);
    const h=w*img.height/img.width;
    c.drawImage(img,-w/2,-h/2,w,h); c.restore();
  }
  function shine(c,x,y,r,tilt=0) {
    c.save();c.translate(x,y);c.rotate(tilt);c.lineCap='round';
    c.strokeStyle='#d99332';c.lineWidth=r*.085;
    for(let i=0;i<5;i++) {
      c.beginPath(); c.moveTo(0,-r*1.1); c.lineTo(0,-r*1.34); c.stroke();
      c.beginPath(); c.moveTo(.2*r,-r*1.09); c.lineTo(.23*r,-r*1.2); c.stroke();
      c.rotate(Math.PI*.4);
    }
    c.restore();
  }
  window.CometPaint={rabbits,gold,hot,stamp,shine};
})();
