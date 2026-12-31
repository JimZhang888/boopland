// Shared geometry and small, locally painted textures for the WebGL board.
// The vertex positions are in tile units. The atlas has a cap and a side strip.
window.StoneWorkshop = function (T) {
  'use strict';
  const pi = Math.PI, tau = pi * 2;
  let seed = 4177;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const cache = new Map();

  function paint(width, height, fn) {
    const canvas = document.createElement('canvas');
    canvas.width = width; canvas.height = height;
    const c = canvas.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    fn(c);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    return map;
  }

  function stroke(c, points, ink, w) {
    c.beginPath();
    points.forEach(([x,y],i) => i ? c.lineTo(x,y) : c.moveTo(x,y));
    c.strokeStyle = ink; c.lineWidth = w; c.stroke();
  }
  function disk(c,x,y,rx,ry,fill,ink,w) {
    c.beginPath(); c.ellipse(x,y,rx,ry,0,0,tau);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (ink) { c.lineWidth = w; c.strokeStyle = ink; c.stroke(); }
  }
  function frame(c,x,y,w,h,r,ink,line) {
    c.beginPath(); c.roundRect(x,y,w,h,r);
    c.lineWidth = line; c.strokeStyle = ink; c.stroke();
  }
  function wash(c, y, h, stone, side) {
    const g = c.createLinearGradient(0,y,64,y+h);
    const tones = stone ? ['#d3e995','#96bf60','#759b4b'] :
      side ? ['#f1c187','#d69a62','#bb7848'] : ['#fff4d9','#ffe9bc','#f6d5a4'];
    tones.forEach((color,i) => g.addColorStop(i/2,color));
    c.fillStyle = g; c.fillRect(0,y,256,h);
    for (let i=0;i<850;i++) {
      c.fillStyle = rand() < .5 ? '#fffae70c' : stone ? '#4563260d' : '#ac6a3407';
      const x = rand()*256, v = y + rand()*h;
      c.beginPath(); c.ellipse(x,v,2+rand()*19,1+rand()*5,-.6,0,tau); c.fill();
    }
    for (let i=0;i<h*4;i++) {
      const x = rand()*256, v = y+rand()*h;
      stroke(c,[[x,v],[x+rand()*5,v-rand()*3]],i%2?'#fffadd40':'#73472418',.6+rand()*1.6);
    }
    // Fine stratification and chipped corners, kept off the central play symbols.
    const ink = stone ? '#395e2f75' : side ? '#83492b65' : '#a9733b43';
    for (let i=0;i<(side||stone?4:2);i++) {
      const x = 35+i*10, v = y+h-(stone?52:30);
      stroke(c,[[x,v],[x+12,v-(stone?24:13)-rand()*9]],ink,stone?3:2);
    }
    for (let i=0;i<17;i++) {
      const x = i%2 ? 23+rand()*38 : 186+rand()*42;
      disk(c,x,y+20+rand()*(h-40),1+rand()*2.6,1+rand()*2,ink);
    }
    if (side && !stone) {
      stroke(c,[[4,y+25],[84,y+24],[165,y+28],[252,y+24]],'#fff3bf99',2.8);
      stroke(c,[[3,y+h-18],[84,y+h-17],[165,y+h-20],[252,y+h-18]],ink,2);
    } else {
      const m = stone ? 15 : 10;
      frame(c,m,y+m,256-m*2,h-m*2,stone?15:11,stone?'#ffffcc97':'#fffcecd9',stone?5:4);
      frame(c,3,y+3,250,h-6,8,stone?'#3d532ebd':'#9e65367e',5);
      stroke(c,[[28,y+h-m-3],[89,y+h-m-4],[164,y+h-m-1]],ink,2);
      stroke(c,[[217,y+8],[211,y+23],[204,y+26],[201,y+34]],ink,2.5);
    }
  }

  function carvedBox(w,h,d,r,atlas) {
    // Project a subdivided box onto the Minkowski sum of an inset box and a
    // sphere. Redistribute segments toward the edges for wide flat faces.
    const geo = new T.BoxGeometry(w,h,d,6,6,6);
    const {position,normal,uv} = geo.attributes;
    const half = [w/2,h/2,d/2], offset = new T.Vector3();
    for (let i=0;i<position.count;i++) {
      const cap = Math.abs(normal.getY(i)) > .5;
      const p = [position.getX(i),position.getY(i),position.getZ(i)];
      const middle = p.map((v,j) => {
        const t = Math.round(v/half[j]*3);
        return Math.sign(t)*(half[j]-r);
      });
      const delta = p.map((v,j) => {
        const t = Math.round(v/half[j]*3);
        return Math.sign(t)*Math.max(0,Math.abs(t)-1);
      });
      offset.set(...delta).normalize();
      const v = new T.Vector3(...middle).addScaledVector(offset,r);
      position.setXYZ(i,v.x,v.y,v.z);
      normal.setXYZ(i,offset.x,offset.y,offset.z);
      const face = Math.floor(i/49);
      const u = [.5-v.z/d,.5+v.z/d,.5+v.x/w,.5+v.x/w,.5+v.x/w,.5-v.x/w][face];
      let t = cap ? .5+(face===2?v.z:-v.z)/d : .5-v.y/h;
      if (atlas) t = (cap ? 2+t*252 : 262+t*(atlas-264))/atlas;
      uv.setXY(i,u,1-t);
    }
    return geo;
  }

  function body(stone) {
    const height = stone?768:384;
    const map = paint(256,height,c=>{
      wash(c,0,260,stone,false); wash(c,260,height-260,stone,true);
      if (stone) {
        // A little pair of inlaid leaves on the two short ends.
        for(const [ink,dy] of [['#e4f3a3',5],['#568543',0]]) {
          c.fillStyle=ink;
          c.beginPath(); c.moveTo(127,147+dy);
          c.quadraticCurveTo(116,85+dy,184,73+dy);
          c.quadraticCurveTo(184,135+dy,127,147+dy); c.fill();
          c.beginPath(); c.moveTo(115,147+dy);
          c.quadraticCurveTo(63,151+dy,61,103+dy);
          c.quadraticCurveTo(108,101+dy,115,147+dy); c.fill();
          stroke(c,[[120,176+dy],[122,144+dy]],ink,8);
        }
      }
    });
    const geo = stone ? carvedBox(.94,1.94,.94,.095,height) : carvedBox(.991,.47,.991,.065,height);
    return {geo, mat:new T.MeshLambertMaterial({map})};
  }

  function symbol(key) {
    return paint(192,192,c=>{
      const line = (pts,color,w) => stroke(c,pts,color,w);
      const circle = (r,fill,ink,w) => disk(c,96,96,r,r,fill,ink,w);
      function text(s,size,color) {
        c.font = 'bold '+size+'px Georgia, serif'; c.fillStyle = color;
        c.textAlign='center'; c.textBaseline='middle'; c.fillText(s,96,101);
      }
      if (key==='face') {
        for (const x of [56,136]) {
          disk(c,x,87,10,15,'#273923');
          disk(c,x-2,82,3.5,4,'#ffffe9');
          disk(c,x+(x<96?-17:17),111,17,9,'#ed9276e8');
        }
        c.beginPath(); c.arc(96,98,14,.15,pi-.15);
        c.strokeStyle='#304027'; c.lineWidth=7; c.stroke();
      } else if(key==='thin') {
        for (const shift of [0,13]) {
          line([[33+shift,37],[88+shift,92],[83+shift,105],[148+shift,159]],'#90462e',5);
          line([[33,155-shift],[86,107-shift],[92,104-shift],[154,46-shift]],'#90462e',5);
        }
      } else if(key==='start'){
        circle(38,null,'#9f7648',7);circle(13,'#9f7648');
      } else if(key==='gate'||key==='locked'||key==='star') {
        circle(95,'#243f37');disk(c,96,109,83,75,'#355849');
        if(key==='gate') line([[54,81],[96,120],[138,81]],'#fff7ce',19);
        if(key==='star') text('★',117,'#ffdc76');
        if(key==='locked') {
          disk(c,96,79,27,38,null,'#fff0b5',12);
          c.fillStyle='#ffdd89'; c.beginPath(); c.roundRect(51,77,90,70,12); c.fill();
          disk(c,96,109,10,13,'#745131');
        }
      } else if(key.startsWith('mark')) {
        const label = key.slice(4), tide = /[12]/.test(label);
        const ink = tide ? '#305a70' : '#334f37';
        if (tide) for(const y of [36,156]) line([[29,y],[58,y-7],[95,y+6],[134,y-7],[164,y]],ink,5);
        else if(label.toLowerCase()===label) for(const y of [32,158]) line([[31,y],[161,y]],ink,5);
        text(label.toUpperCase(),label.length===2?83:100,ink);
      } else if(key.startsWith('ghost')) {
        c.setLineDash([17,11]);
        frame(c,7,7,178,178,10,key==='ghostTide'?'#5785a0':'#78905d',6);
      } else if(key.startsWith('edge')) {
        const ink = {edgeHint:'#df922e',edgeBad:'#cf5d41',edgeSafe:'#57804b'}[key];
        if(key==='edgeBad')c.setLineDash([22,12]);
        frame(c,10,10,172,172,15,ink,10);
      } else {
        const ink = key==='bad'?'#b04a36':key==='hint'?'#925114':'#416835';
        circle(87,key==='hint'?'#ffe190':'#fffbe3',ink,10);
        if(key==='bad') {
          line([[64,64],[128,128]],ink,20);line([[64,128],[128,64]],ink,20);
        } else if(key==='1'||key==='2') text(key,130,ink);
        else line([[67,54],[120,96],[67,138]],ink,23);
      }
    });
  }

  const plane = new T.PlaneGeometry(1,1);
  function decal(key,width=1,height=width,overlay=false) {
    const id = key+'/'+overlay;
    if (!cache.has(id)) cache.set(id, new T.MeshBasicMaterial({
      map:symbol(key),transparent:true,depthWrite:false,depthTest:!overlay
    }));
    const m = new T.Mesh(plane,cache.get(id));
    m.scale.set(width,height,1); m.rotation.x = -pi/2;
    m.renderOrder = overlay?8:2;
    return m;
  }
  function shade() {
    const map = paint(128,128,c=>{
      c.filter = 'blur(7px)'; c.fillStyle='#754422';
      c.beginPath(); c.roundRect(19,19,90,90,14); c.fill();
    });
    return new T.MeshBasicMaterial({map,transparent:true,opacity:.22,depthWrite:false});
  }
  return {body, carvedBox, decal, shade, plane};
};
