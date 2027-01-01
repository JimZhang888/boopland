(function () {
  'use strict';

  // Atlas rectangles use the original 1254px sheet, independent of WebP resolution.
  const cast = {
    idle: [20,20,375,356], run: [421,20,397,345], carryApple: [850,20,389,345],
    otto: [43,396,330,425], mina: [506,395,253,425], fern: [901,394,295,426],
    ivo: [80,830,286,424], lulu: [488,834,319,420], pip: [926,828,281,426]
  };
  const town = {
    fruitstall: [20,45,271,251], flowerstall: [338,45,266,251],
    planter: [639,105,290,182], basket: [958,58,275,243],
    picnic: [15,403,293,172], scarecrow: [341,343,261,272],
    pond: [631,346,300,246], teatable: [964,373,267,235],
    bench: [12,684,290,213], wash: [335,658,269,247],
    line: [631,670,304,226], fountain: [962,636,273,279],
    door: [9,953,296,276], square: [318,988,303,219],
    fence: [631,1014,307,175], bush: [948,996,291,191]
  };
  const things = {
    slipper: [34,69,267,225], apple: [357,42,237,260], bread: [640,74,277,203],
    cabbage: [945,42,300,255], bell: [56,332,202,283], flower: [357,328,226,288],
    hat: [624,364,311,220], can: [946,341,299,255], teapot: [21,659,296,251],
    crate: [334,652,283,260], umbrella: [685,631,208,301], sock: [965,640,245,280],
    soap: [19,973,282,245], ribbon: [329,973,282,250], parcel: [630,971,292,251],
    sign: [951,963,285,269]
  };
  const sizes = {slipper:39, apple:36, bread:40, cabbage:39, bell:39, flower:42, hat:47,
    can:47, teapot:42, crate:55, umbrella:49, sock:41, soap:38, ribbon:40, parcel:46};
  const ink = '#554534';
  const cream = '#fff9e9';
  const clamp = (n,min,max) => Math.max(min,Math.min(max,n));

  function load(src) {
    const image = new Image();
    image.src = src;
    return image;
  }
  const actors = load('art/cast.webp');
  const scenery = load('art/town.webp');
  const props = load('art/things.webp');
  const plants=[null,null,load('art/flowers.webp'),load('art/path.webp')];
  for (const image of [actors,scenery,props,...plants.slice(2)]) {
    window.BooplandLoader?.waitFor(image.decode());
  }
  function plant(c,id,x,y,width,flip=false) {
    const img=plants[id];
    if(!img.naturalWidth)return;
    const height=width*img.height/img.width;
    c.save();c.translate(x,y);c.scale(flip?-1:1,1);
    c.drawImage(img,-width/2,-height/2,width,height);
    c.restore();
  }
  const grass = load('../../assets/paper-play/grass.webp');

  function sprite(c,id,x,y,w,h) {
    const image = cast[id] ? actors : town[id] ? scenery : props;
    if (!image.naturalWidth) return;
    const [sx,sy,sw,sh] = cast[id] || town[id] || things[id];
    const ratio = image.naturalWidth / 1254;
    if (!h) {
      const scale = w / Math.max(sw,sh);
      w = sw * scale;
      h = sh * scale;
    }
    c.drawImage(image,sx*ratio,sy*ratio,sw*ratio,sh*ratio,x-w/2,y-h/2,w,h);
  }

  function ellipse(c,x,y,rx,ry,fill,stroke,width=1.3) {
    c.beginPath();
    c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    if (fill) { c.fillStyle=fill; c.fill(); }
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(); }
  }

  function path(c,d,stroke,width,fill) {
    const shape = new Path2D(d);
    if (fill) { c.fillStyle=fill; c.fill(shape); }
    if (stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(shape); }
  }

  // The paper extends beyond the playable area. Fade the painted edges into it.
  function landscape(zone,scale) {
    const layer=document.createElement('canvas');
    layer.width=Math.ceil(1120*scale);
    layer.height=Math.ceil(760*scale);
    const c=layer.getContext('2d');
    c.scale(scale,scale);
    c.translate(110,50);
    c.lineCap=c.lineJoin='round';
    c.imageSmoothingQuality='high';
    c.fillStyle=['#f7ecd1','#e6ecd6','#f5eada','#e7efdf','#f4e4d2'][zone];
    c.fillRect(-110,-50,1120,760);
    if (grass.naturalWidth) {
      c.globalAlpha=zone===1 ? .44 : .28;
      c.drawImage(grass,-110,-50,1120,760);
      c.globalAlpha=1;
    }
    // Loose pencil edges and a light sandy crossing through each neighbourhood.
    const lane=[
      'M-95 465 Q165 425 405 459 T1020 416',
      'M-95 505 Q205 449 408 502 T1020 502',
      'M-95 415 Q258 470 400 463 T1020 342',
      'M-95 395 Q267 320 430 502 T1020 363',
      'M-95 354 Q327 304 436 461 T1020 290'
    ][zone];
    path(c,lane,'#d1ad7633',195);
    path(c,lane,'#fcf1dacc',192);
    path(c,lane,'#fff6e755',157);
    for (let i=0;i<240;i++) {
      const x=(i*113+Math.sin(i)*35)%1000-42,y=(i*67+Math.cos(i*7)*29)%690;
      c.save();
      c.translate(x,y);
      if (i%4===0 && (y<320 || y>570)) {
        path(c,'M-3 0l-3 -4 M0 0l1 -7 M3 0l4 -3','#7e8f565c',1.3);
      } else {
        path(c,'M-4 0q5 -2 9 -1',i%3?'#b59c6d40':'#fffdf6a0',1.4);
      }
      c.restore();
    }
    // Stones stay underneath the walkable road. The flower borders live outside it.
    c.globalAlpha=.36;
    for(const [x,y] of [[32,439],[297,503],[592,399],[860,381]]){
      plant(c,3,x,y+zone*19,zone===2?68:42,x>450);
    }
    c.globalAlpha=1;
    c.globalCompositeOperation='destination-in';
    for (const [x0,y0,x1,y1] of [[-110,0,1010,0],[0,-50,0,710]]) {
      const fade=c.createLinearGradient(x0,y0,x1,y1);
      fade.addColorStop(0,'transparent');
      fade.addColorStop(.12,'black');
      fade.addColorStop(.88,'black');
      fade.addColorStop(1,'transparent');
      c.fillStyle=fade;
      c.fillRect(-110,-50,1120,760);
    }
    c.globalCompositeOperation='source-over';
    RaccoonWorkshop.paintBase(c,zone);
    if (zone===0) {
      sprite(c,'fruitstall',195,109,207,164);
      sprite(c,'flowerstall',710,109,202,164);
      plant(c,2,445,302,129);
      sprite(c,'picnic',170,470,166,99);
      sprite(c,'basket',740,397,110);
      ellipse(c,350,439,34,11,'#b18d5533');
      ellipse(c,350,435,32,10,'#c0a375','#937346');
      ellipse(c,350,431,32,9,'#ecd4a5','#947447');
      path(c,'M323 431Q350 441 377 431','#b7986d',1.2);
    } else if (zone===1) {
      sprite(c,'pond',450,187,230,166);
      sprite(c,'bench',180,349,160,89);
      sprite(c,'bench',720,395,157,91);
      sprite(c,'teatable',710,230,107,86);
      // Leave the head bare until the player brings the gardener's hat.
      c.save();
      c.beginPath(); c.rect(96,138,128,92); c.clip();
      sprite(c,'scarecrow',160,165,118);
      c.restore();
      path(c,'M142 140l-9 -4m11 0l-7 -7m16 1l-1 -9m6 9l4 -8m5 10l9 -6m-4 10l9 -4','#af8045',2);
      path(c,'M142 145Q138 126 157 127Q176 125 176 142Q177 158 160 159Q144 159 142 145Z','#8b683f',1.2,'#e7c288');
      path(c,'M144 142Q154 153 173 146Q170 158 158 158Q144 155 144 142',null,0,'#ad703b4d');
      path(c,'M142 137l5 1 2 -7 2 5 8 -8 -1 6 7 -5 2 5 7 1M143 144l4 -3m-3 7l5 -4m18 10l4 -5','#af8045',1.1);
      ellipse(c,154,141,1.5,2,ink); ellipse(c,165,141,1.5,2,ink);
      path(c,'M153 148q7 5 13 -1m-2 0l2 3m-12 -3l-1 3M159 141l-2 4h4','#784729',1.2);
      ellipse(c,460,444,34,20,'#b09364','#926f46');
      ellipse(c,460,440,34,19,'#bbc293','#8e7b53');
      ellipse(c,460,440,26,14,'#a5b288','#778353');
      path(c,'M443 441l1 -7h32l1 7z','#897143',1.4,'#d9af69');
      ellipse(c,460,437,8,7,'#f2cc80','#997333');
      ellipse(c,460,436,3,2,'#786747');
    } else if(zone===2) {
      sprite(c,'wash',185,136,177,136);
      sprite(c,'line',713,144,222,147);
      sprite(c,'fountain',445,305,131,126);
      sprite(c,'door',720,409,116,105);
      sprite(c,'square',220,470,170,116);
    }
    return layer;
  }

  class Art {
    constructor(canvas,world,t,redraw) {
      this.redraw=redraw;
      this.canvas=canvas;
      this.ctx=canvas.getContext('2d');
      this.world=world;
      this.t=t;
      this.camera={x:0,y:0,scale:1};
      this.reduced=matchMedia('(prefers-reduced-motion: reduce)');
      this.resize();
      for (const image of [actors,props,grass,scenery,...plants.slice(2)]) image.addEventListener('load',()=>{this.base=null;this.redraw()});
    }

    resize() {
      const r=this.canvas.getBoundingClientRect();
      this.w=r.width; this.h=r.height;
      this.dpr=Math.min(devicePixelRatio||1,2);
      this.canvas.width=Math.round(r.width*this.dpr);
      this.canvas.height=Math.round(r.height*this.dpr);
      this.base=null;
      this.redraw();
    }

    picnic() {
      const canvas=document.createElement('canvas');
      canvas.width=740; canvas.height=300; canvas.className='picnic';
      canvas.setAttribute('aria-hidden','true');
      const c=canvas.getContext('2d');
      c.scale(2,2);
      const paint=()=>{
        c.clearRect(0,0,370,150);
        sprite(c,'picnic',190,105,302,89);
        sprite(c,'basket',275,65,110);
        sprite(c,'carryApple',127,68,138);
        sprite(c,'bread',221,115,65);
        sprite(c,'flower',298,120,44);
        c.save();c.translate(232,68);c.rotate(-.17);
        RaccoonWorkshop.prop(c,this.world.item('boat'));c.restore();
      };
      for (const image of [actors,scenery,props]) if (!image.complete) image.addEventListener('load',paint,{once:true});
      paint();
      return canvas;
    }

    item(i,x=i.x,y=i.y,s=1) {
      const c=this.ctx;
      c.save();
      c.translate(x,y);
      c.scale(s,s);
      if (['card','boat','indigo'].includes(i.id)) {
        RaccoonWorkshop.prop(c,i);
      } else if (i.hidden) {
        // A peek at the basket lining marks a retrievable hidden item.
        ellipse(c,0,0,10,5,'#e8c286','#9c7448');
        path(c,'M-6 1l11 -3','#95603e',1.5);
      } else if (i.id.endsWith('Sign')) {
        sprite(c,'sign',0,0,49);
        if (i.id==='mailSign') {
          path(c,'M-13 -14H13V2H-13ZM-13 -14L0 -5 13 -14','#744932',1.8,cream);
        } else if (i.id==='washSign') {
          path(c,'M-5 -16Q0 -10 5 -16L14 -11 10 -5 7 -7 7 3H-7V-7L-10 -5 -14 -11Z','#495e64',1.5,'#cde0e6');
        } else sprite(c,i.id==='fruitSign'?'apple':'flower',0,-6,24);
      } else {
        const id=i.id==='gardenSlipper'?'slipper':i.id;
        sprite(c,id,0,0,sizes[id]);
        if (i.wet) {
          path(c,'M10 5q-11 15 0 15Q20 19 10 5ZM19 1q-7 10 0 10Q26 10 19 1Z','#4f879b',1.1,'#a9d6df');
        }
      }
      c.restore();
    }

    raccoon(p,time) {
      const c=this.ctx;
      const moving=p.path.length||this.moving;
      const apple=p.held==='apple';
      const bob=moving&&!this.reduced.matches?Math.sin(time*14)*2:0;
      c.save();
      c.translate(p.x,p.y);
      c.scale(Math.cos(p.angle)<0?-1:1,1);
      ellipse(c,-3,23,28,6,'#80573133');
      c.translate(0,bob);
      if(moving&&!this.reduced.matches){
        c.rotate(Math.sin(time*14)*.045);
        for(let k=0;k<3;k++){
          const d=(time*2+k/3)%1;
          ellipse(c,-30-d*31,19+Math.sin(k*8)*5,5-d*4,3-d*2,'#9868484a');
        }
      }
      const pose=apple?'carryApple':moving&&!p.held?'run':'idle';
      sprite(c,pose,-11,-12,pose==='idle'?77:84);
      if (p.held&&!apple) this.item(this.world.item(p.held),19,-2,p.held==='crate' ? .86 : .79);
      if (p.safe>0) path(c,'M0 -54C-18 -64 -6 -74 0 -67C8 -75 17 -64 0 -54Z','#914833',1.2,'#dc8d76');
      c.restore();
    }

    person(n,time) {
      const c=this.ctx;
      const bob=this.reduced.matches?0:n.path.length?Math.sin(time*10)*2:n.bubbleTime>2?-5*Math.sin((2.5-n.bubbleTime)*6.28):0;
      c.save();
      c.translate(n.x,n.y);
      c.scale(Math.cos(n.look)<0?-1:1,1);
      ellipse(c,0,22,22,6,'#77502c2a');
      sprite(c,n.id,0,-15+bob,83);
      if (n.held) this.item(this.world.item(n.held),20,bob,.8);
      c.restore();
    }

    label(str,x,y,bubble=false) {
      const c=this.ctx;
      const {scale,x:left,y:top}=this.camera;
      const size=Math.max(bubble?15:14,11.5/scale);
      c.font='500 '+size+'px "Segoe UI","Microsoft YaHei",sans-serif';
      c.textAlign='center';
      c.textBaseline='middle';
      const w=c.measureText(str).width+size,h=size*1.65;
      if (x<left || x>left+this.w/scale) return;
      x=clamp(x,left+w/2+6,left+this.w/scale-w/2-6);
      if (bubble) {
        y=clamp(y,top+h/2+6,top+this.h/scale-h/2-6);
        c.beginPath();
        c.roundRect(x-w/2,y-h/2,w,h,6);
        c.fillStyle=cream;
        c.fill();
        c.strokeStyle='#a48255';
        c.lineWidth=1.2;
        c.stroke();
      } else {
        if (y<top+h/2 || y>top+this.h/scale-h/2) return;
        c.lineWidth=4;
        c.strokeStyle='#fff6dfde';
        c.strokeText(str,x,y);
      }
      c.fillStyle=ink;
      c.fillText(str,x,y);
    }

    ground(s) {
      const c=this.ctx;
      if (!this.base || this.zone!==s.zone) {
        this.zone=s.zone;
        this.base=landscape(s.zone,clamp(this.camera.scale*this.dpr,1,2));
      }
      c.drawImage(this.base,-110,-50,1120,760);
      if (s.zone===2&&s.flags.pinkWash) {
        // Keep highlights and outlines visible under the pink dye.
        c.save();
        c.globalCompositeOperation='multiply';
        const dye=c.createRadialGradient(185,129,14,185,129,64);
        dye.addColorStop(0,'#ff93ac');
        dye.addColorStop(1,'#ffabc900');
        path(c,'M122 130Q136 116 148 119Q152 105 165 107Q176 94 195 108Q204 106 212 117Q225 113 236 124Q246 124 247 130Q191 149 122 130Z',null,0,dye);
        c.restore();
      }
      RaccoonWorkshop.animation(c,this,s.time,this.reduced.matches);
      const active=this.world.destination();
      if(s.player.held||s.zone>=3){
        for(const spot of RaccoonEngine.ZONES[s.zone].spots){
          const ready=spot===active;
          c.setLineDash(ready?[]:[7,6]);
          ellipse(c,spot.x,spot.y,spot.r*.91,spot.r*.44,ready?'#ffedb76b':'#fffaf03b',ready?'#638445':'#9c724d94',ready?3:1.8);
          c.setLineDash([]);
        }
      }
      const labels=[
        [['fruitstall',195,19],['flowerstall',710,19],['picnic',170,535],['basket',740,461],['bellpost',350,478]],
        [['pond',450,277],['scarecrow',160,240],['teatable',710,173],['sprinkler',460,402]],
        [['wash',185,58],['line',713,60],['door',720,483],['square',220,542],['fountain',445,446]],
        [['sluice',445,515],['launch',185,401],['pier',715,401]],
        [['press',190,327],['dryer',710,325],['gallery',445,525]]
      ];
      for (const [key,x,y] of labels[s.zone]) {
        const player=s.player;
        const covered=Math.abs(player.x-x)<96&&y>player.y-60&&y<player.y+40;
        this.label(this.t(key),x,covered?player.y+50:y);
      }
    }

    effects(s,time,residents) {
      const c=this.ctx;
      for (const n of residents) {
        if (n.mode==='party') continue;
        const chasing=n.mode==='chase';
        c.beginPath();
        c.moveTo(n.x,n.y);
        for (let a=n.look-1.18;a<=n.look+1.19;a+=.09) {
          const dx=Math.cos(a),dy=Math.sin(a);
          let r=10;
          for (;r<165;r+=10) if (!this.world.validPoint(n.x+dx*r,n.y+dy*r,n.zone,0)) break;
          c.lineTo(n.x+dx*r,n.y+dy*r);
        }
        c.closePath();
        c.fillStyle=chasing?'#ce67422d':'#81935e1c';
        c.fill();
        c.strokeStyle=chasing?'#b5513899':'#75895165';
        c.lineWidth=1.2;
        c.setLineDash([5,5]);
        c.stroke();
        c.setLineDash([]);
      }
      for (const r of this.world.rings) {
        c.save();
        if(r.from){
          const t=Math.min(1,r.t*4);
          ellipse(c,r.from.x+(r.x-r.from.x)*t,r.from.y+(r.y-r.from.y)*t-260*t*(1-t),6,5,'#d8bc81','#74472a',2);
        }
        c.translate(r.x,r.y);
        c.globalAlpha=Math.max(0,1-r.t);
        for(let i=0;i<8;i++){
          c.rotate(Math.PI/4);
          const d=r.t*r.range;
          path(c,'M'+d+' -4l9 -2m-9 8 7 5','#986533',2.4);
        }
        c.restore();
        ellipse(c,r.x,r.y,r.t*r.range,r.t*r.range,null,'rgba(79,112,91,'+(1-r.t)*.75+')',2);
      }
      if (s.zone===1&&s.flags.sprinkler) {
        for (let k=0;k<22;k++) {
          const a=k*2.4+time,f=(time*.7+k*.19)%1;
          ellipse(c,460+Math.cos(a)*110*f,440+Math.sin(a)*80*f-Math.sin(f*Math.PI)*32,2,4,'#80abb8');
        }
      }
      if (s.zone===2&&s.flags.bubbles) {
        for (let k=0;k<15;k++) {
          const f=(time*.17+k*.17)%1,x=445+Math.sin(k*7)*45,y=395-f*110,r=4+f*9;
          ellipse(c,x,y,r,r,'#fbfdf590','#79a4ab');
          ellipse(c,x-r*.32,y-r*.45,2,1.4,'#fff');
        }
      }
    }

    draw(time) {
      const c=this.ctx,w=this.w,h=this.h;
      if (!w||!h) return;
      const s=this.world.s,p=s.player;
      const scale=w>=680&&h>460?Math.min(w/920,h/690):Math.min(w/(w<h?560:480),h/425);
      const vw=w/scale,vh=h/scale;
      const follow=s.voyage&&s.zone===3?185+530*s.voyage.elapsed/4:p.x;
      const x=vw>900?(900-vw)/2:clamp(follow-vw/2,0,900-vw);
      const y=vh>660?(660-vh)/2:clamp(p.y-vh/2,0,660-vh);
      this.camera={x,y,scale};
      c.setTransform(this.dpr,0,0,this.dpr,0,0);
      c.clearRect(0,0,w,h);
      c.scale(scale,scale);
      c.translate(-x,-y);
      c.lineCap=c.lineJoin='round';
      this.ground(s);
      if(p.path.length){
        c.beginPath();c.moveTo(p.x,p.y);
        for(const step of p.path)c.lineTo(step.x,step.y);
        c.setLineDash([2.5,9]);c.lineWidth=3;c.strokeStyle='#8553259c';c.stroke();c.setLineDash([]);
      }
      const residents=s.npcs.filter(n=>n.zone===s.zone);
      this.effects(s,time,residents);
      const items=s.items.filter(i=>i.zone===s.zone&&!i.carrier);
      const near=this.world.nearest();
      // Keep loose objects in front of a resident's feet at their home positions.
      const depth=o=>o.y+(items.includes(o)?10:0);
      const objects=[...items,...residents,p].sort((a,b)=>depth(a)-depth(b));
      for (const o of objects) {
        if (o===p) this.raccoon(p,time);
        else if (residents.includes(o)) this.person(o,time);
        else {
          const selected=(near===o&&!p.held)||o.id===this.find;
          if (!o.hidden) ellipse(c,o.x,o.y+13,17,4,'#84491c2b');
          if(selected){
            ellipse(c,o.x,o.y+11,30,15,'#fff6cec9','#547854',2.5);
            path(c,'M'+(o.x-24)+' '+(o.y-9)+'l-6 -6m4 14-10 -2m59 -5 7 -6m-4 14 9 -2','#a36728',2);
          }
          this.item(o);
        }
      }
      if(this.aim){
        const a=this.aim,ink=a.invalid?'#9c4133':'#66472b';
        c.save();
        c.beginPath();c.moveTo(p.x,p.y-16);c.quadraticCurveTo((p.x+a.x)/2,(p.y+a.y)/2-120,a.x,a.y);
        c.setLineDash([8,7]);c.strokeStyle=ink;c.lineWidth=3;c.stroke();
        if(!a.invalid){
          ellipse(c,a.x,a.y,a.range,a.range,'#ffd45621',ink,2);
          if(a.chime)ellipse(c,a.x,a.y,31,31,'#fff4ad66','#956036',3);
          c.setLineDash([]);
          for(const n of a.listeners)ellipse(c,n.x,n.y+12,38,15,'#fbe48b72','#5c793d',3);
          // The bell can reach beyond a phone's visible part of the street.
          const heard=a.listeners.map(n=>this.t(n.id)).join(' + ');
          this.label(heard || '∅',a.x,a.y>y+100?a.y-53:a.y+53,true);
        }
        c.setLineDash([]);ellipse(c,a.x,a.y,17,17,'#fff1b8cc',ink,3);
        if(a.invalid)path(c,'M'+(a.x-7)+' '+(a.y-7)+'l14 14m0 -14l-14 14',ink,3);
        else ellipse(c,a.x,a.y,6,6,ink);
        c.restore();
      }
      if(this.find){
        const target=this.world.item(this.find);
        if(target&&target.zone===s.zone&&target.carrier!=='ferry'){
          const dx=clamp(target.x,x+34,x+vw-34),dy=clamp(target.y-45,y+72,y+vh-65);
          c.save();c.translate(dx,dy);
          path(c,'M-10 -10L0 2 10 -10Z','#824c2a',2,'#ffd68d');c.restore();
        }
      }
      if (near&&!p.held) {
        c.save();
        c.translate(near.x,near.y-32);
        path(c,'M0 -7L6 0 0 7 -6 0Z','#526a3e',2,cream);
        c.restore();
      }
      for (const n of residents) {
        if (n.y<y || n.y>y+vh+50) continue;
        const crowded=items.some(i=>Math.abs(i.x-n.x)<50&&Math.abs(i.y-(n.y-70))<30);
        const below=crowded || n.y<y+88 ||
          (s.zone===1 && Math.abs(n.x-710)<64 && Math.abs(n.y-300)<58);
        const labelY=n.y+(below?44:-73);
        if(n.notice>0){
          this.label('!',n.x,labelY,true);
          c.beginPath();c.arc(n.x,labelY,Math.max(18,13/scale),-1.57,-1.57+6.28*n.notice);
          c.strokeStyle='#b85835';c.lineWidth=3.3;c.stroke();
        }
        else if (n.bubbleTime>0) this.label(this.t('say_'+n.bubble),n.x,labelY,true);
        else if (n.mode!=='party') this.label(this.t(n.id),n.x,labelY);
      }
      if (p.path.length) {
        const end=p.path[p.path.length-1];
        c.save();c.translate(end.x,end.y);
        ellipse(c,0,1,15,12,'#fff9dfcc','#85623c',1.3);
        ellipse(c,0,4,6,4,'#956238');
        for(let k=-1;k<=1;k++)ellipse(c,k*6,-4+Math.abs(k)*2,2.3,3,'#956238');
        c.restore();
      }
    }

    point(clientX,clientY) {
      const r=this.canvas.getBoundingClientRect();
      return {x:(clientX-r.left)/this.camera.scale+this.camera.x,y:(clientY-r.top)/this.camera.scale+this.camera.y};
    }
  }
  window.RaccoonArt=Art;
})();
