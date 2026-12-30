const LinenArt = (() => {
  'use strict';
  const PI=Math.PI, TAU=PI*2, {clamp,types}=TableTrick;
  const ink='#754b35', toast='#a26231', sage='#557166', ice='#638184';
  let c, board, sheets=[], grain, seed;
  function rand() { seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296 }
  function group(x,y,angle=0,sx=1,sy=sx) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(sx,sy);
  }
  const end=()=>c.restore();
  function ramp(x,y,u,v,...colors) {
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));
    return g;
  }
  function paint(shape,fill,line,w=1.8) {
    if(fill) { c.fillStyle=fill; c.fill(shape) }
    if(line) {
      c.strokeStyle=line; c.lineWidth=w; c.stroke(shape);
      if(w>=1.6) {
        c.save(); c.globalAlpha*=.32; c.translate(.7,-.65);
        c.lineWidth=.82; c.stroke(shape); end();
      }
    }
    return shape;
  }
  function path(d,f,l,w) { return paint(new Path2D(d),f,l,w) }
  function line(d,l=ink,w=1.5) { return path(d,null,l,w) }
  function oval(x,y,a,b,f,l,w=1.7,rot=0) {
    const p=new Path2D(); p.ellipse(x,y,a,b,rot,0,TAU); return paint(p,f,l,w);
  }
  function box(x,y,w,h,r,f,l,stroke) {
    const p=new Path2D(); p.roundRect(x,y,w,h,r); return paint(p,f,l,stroke);
  }
  function shade(x,y,w,h,a=.22) {
    group(x,y,0,w,h);
    const g=c.createRadialGradient(0,0,.12,0,0,1);
    g.addColorStop(0,'rgba(100,48,22,'+a+')'); g.addColorStop(.72,'rgba(116,63,24,'+a*.6+')'); g.addColorStop(1,'#80482000');
    oval(0,0,1,1,g); end();
  }
  function textile(w,h,scale,fn) {
    const el=document.createElement('canvas'), old=c;
    el.width=w*scale; el.height=h*scale;
    c=el.getContext('2d'); c.scale(scale,scale);
    c.lineCap=c.lineJoin='round'; fn(); c=old;
    return el;
  }
  function paper() {
    seed=91;
    grain=textile(200,200,1,()=>{
      const noise=c.createImageData(200,200);
      for(let i=0;i<noise.data.length;i+=4) {
        const value=rand()<.5?58:255;
        noise.data.set([value,value*.95,value*.88,rand()*24],i);
      }
      c.putImageData(noise,0,0);
      for(let i=0;i<1750;i++){
        const x=rand()*200,y=rand()*200;
        line('M'+x+' '+y+'l'+(rand()*5)+' -2',rand()>.5?'#fff8e526':'#592a110c',.5);
      }
    });
    return grain;
  }
  function wood() {
    seed=764;
    group(321,242);
    shade(-8,204,286,61,.16);
    for (let sign of [-1,1]) {
      group(199*sign,172,-sign*.055);
      box(-22,-30,44,119,13,ramp(-22,0,24,0,'#c68d5d','#edc18b','#d09464'),ink);
      line('M-14 56l1 18 M9 7l-1 57','#ba784d',1.2);end();
    }
    group(0,0,0,1,.8);
    box(-270,-180,540,440,62,ramp(-272,0,270,0,'#ae734c','#e7ad76','#e6ac73','#c38a58','#efbe8a'),ink,2.6);
    line('M-250 218Q-239 241 -207 243 H205 Q233 242 248 222','#89502e97',2);
    for(let i=0;i<60;i++) {
      const x=rand()*388-194;
      line('M'+x+' '+(229+rand()*28)+'q14 -1 25 0','#93552a5e',.94);
    }
    c.clip(box(-270,-220,540,440,62,ramp(-180,-184,91,208,'#f3cf9d','#fbdbae','#f3c994'),ink,3));
    for(let y=-188;y<220;y+=84) {
      line('M-272 '+y+'q196 2 544 -1','#be844e9c',1.75);
      line('M-272 '+(y+2)+'q196 2 544 -1','#ffedc8',1.65);
      const x=rand()*424-212;
      for(let k=1;k<5;k++) oval(x,y+54,k*10,k*2,null,'#b87e4742',1.2);
    }
    for(let i=0;i<360;i++){
      const x=rand()*590-320,y=rand()*440-220;
      line('M'+x+' '+y+'q26 '+(rand()*5-2)+' '+(rand()*99+8)+' 0',rand()>.46?'#bd864536':'#ffefc243',rand()*1.15+.38);
    }
    box(-262,-211,524,422,56,null,'#fff2c9',2.6);
    end();end();
  }
  function gingham(id) {
    const [base,pigment,outline,deep]=[
      ['#fff1d2','#df6354','#9d5141','#c04739'],
      ['#f7efcf','#4b9b88','#587666','#3e8772'],
      ['#fff0ce','#dd9431','#9c6837','#cd842b']
    ][id];
    group(300,268);
    // The hanging hem has a different weave density and folded corners.
    c.save();
    const skirt=path('M-276 -172 Q-284 -90 -288 184 Q-288 203 -280 207 L-266 264 Q-258 280 -242 266 L-211 280 Q-195 284 -175 275 Q-139 265 -108 273 Q-51 282 -18 273 C14 264 47 282 98 273 Q145 262 193 276 Q213 283 232 266 Q249 281 264 266 L281 213 Q293 206 288 181 L276 -165Z',base,outline,2.7);
    c.clip(skirt);
    function weave(skirt) {
      c.globalAlpha=skirt?.52:.34;
      c.fillStyle=pigment;
      for(let x=-280;x<300;x+=56) {
        if(skirt) path('M'+x+' 158l28 0q-8 67 3 131h-29q-6 -53 -2 -131',pigment);
        else c.fillRect(x,-244,28,505);
      }
      for(let y=-224;y<288;y+=skirt?41:56) {
        c.fillRect(-300,y,602,skirt?21:28);
      }
      c.globalAlpha=.15;
      for(let x=-280;x<300;x+=56) {
        c.fillRect(x-4,-244,1.35,560); c.fillRect(x+31,-244,.9,560);
        c.fillRect(-300,x-3,602,1);
      }
      c.globalAlpha=1;
    }
    weave(true);
    box(-300,150,600,147,1,ramp(0,207,0,276,'#78370d50','#7f36132b','#fff8dd15','#9032201c'));
    for(const side of [1,-1]){
      group(0,0,0,side,1);
      path('M221 173Q240 197 232 271L246 282Q252 237 238 175Z','#76250f37');
      path('M258 153Q256 228 247 280L273 281Q259 233 271 165Z','#fff9df71');
      path('M264 170Q282 189 281 237L294 212 L285 -161 L258 -180Z','#77362144');
      line('M269 186 Q271 204 262 244 M235 227 Q244 253 238 264 M254 195 L249 225',outline+'aa',1.5);
      end();
    }
    line('M-270 251Q-257 270 -243 257L-217 268Q-201 271 -174 264Q-140 254 -108 262Q-51 271 -18 262 C14 253 47 271 98 262 Q145 251 193 265 Q213 272 232 255 Q249 270 268 252',base,5);
    c.setLineDash([5,6]); line('M-266 252Q-257 267 -243 256L-217 267Q-201 270 -174 263Q-140 253 -108 261Q-51 270 -18 261 C14 252 47 270 98 261 Q145 250 193 264 Q213 271 232 254 Q249 269 267 251',deep,1.5);
    end();
    c.save();
    c.clip(box(-278,-228,556,456,58,base,outline,2.6));
    weave(false);
    box(-278,-228,556,456,58,ramp(-240,-220,170,213,'#fffef138','#fffdf118','#fff7ee05','#85412516'));
    box(-274,-224,548,448,54,null,'#fffce18f',6);
    c.setLineDash([5,6]); box(-268,-218,536,436,50,null,outline+'be',1.34); c.setLineDash([]);
    // Creases fade before reaching the centre of the table.
    for (const [x,y,a,z] of [[-262,196,-.78,117],[267,163,-2.65,108],[-251,-206,.69,113],[250,-198,2.4,110],[172,229,-1.88,53],[-146,230,-1.48,66]]) {
      group(x,y,a,z/100,1);
      path('M0 -14 Q46 -5 105 1 Q34 -2 0 12',ramp(0,0,99,0,'#91422f39','#b768351b','#bf653000'));
      path('M0 12 Q44 1 91 1 Q31 6 0 26','#fffce046');
      line('M2 11 Q20 2 53 1','#9b512626',1.65); end();
    }
    end();
    // Woven label
    group(156,251,.04);
    box(-25,-18,50,30,4,'#fffae1',outline,1.3);
    c.setLineDash([2,3]);box(-21,-14,42,22,2,null,'#cd9468',.85);c.setLineDash([]);
    path('M0 5 Q-17 -4 -7 -9 Q-4 -11 0 -7 Q7 -14 10 -7 Q12 -2 0 5',deep);
    end();end();
  }
  function table(s) {
    if(!board) board=textile(642,534,2,wood);
    c.drawImage(board,-321,-242,642,534);
    const layer=s.left-1;
    function sheet(n) {
      if(!sheets[n]) sheets[n]=textile(600,570,2,()=>gingham(n));
      c.drawImage(sheets[n],-300,-268,600,570);
    }
    group(0,0,0,1,.8);
    for(let n=0;n<layer;n++) sheet(n);
    if(!s.clear || s.fade<.16) {
      c.save();
      if(s.clear) c.globalAlpha=1-s.fade/.16;
      group(s.x,s.y-layer*10,s.a);
      c.transform(s.sx,s.shear,s.shear,s.sy,0,0);
      if (s.path>1 && !s.clear) {
        shade(-18,214,286,95,.26);
        const speed=Math.hypot(s.vx,s.vy);
        if(speed>550) {
          for(let i=1;i<4;i++) {
            const x=(s.vx*Math.cos(s.a)+s.vy*Math.sin(s.a))*-.003*i;
            const y=(-s.vx*Math.sin(s.a)+s.vy*Math.cos(s.a))*-.003*i;
            group(x,y); c.globalAlpha=.09; sheet(layer); end();
          }
        }
      }
      sheet(layer);
      if(s.path && !s.clear) {
        const [u,v]=TableTrick.local(s,s.hx,s.hy);
        c.save();
        c.clip(box(-278,-228,556,456,58));
        group(u,v,Math.atan2(-s.vy,-s.vx)-s.a);
        c.globalAlpha=clamp(Math.hypot(s.vx,s.vy)/1250)*.94;
        for(const a of [-.62,-.29,0,.33,.67]) {
          group(0,0,a,1.98-Math.abs(a),1.1);
          path('M0 0Q52 -17 126 0 Q43 -4 0 4',ramp(0,0,127,0,'#8e4a385e','#75433100'));
          path('M0 3 Q85 11 119 1 Q48 22 0 4','#fffada6a');end();
        }end();end();
      }
      end();end();
    }
    end();
  }
  function sprig(x,y,r,a=0) {
    group(x,y,a,r);
    path('M0 0 Q-1 -8 16 -8 Q12 3 0 0','#8da35b','#617042',1.1);
    line('M0 0L10 -5','#f4e8a3',1.05);end();
  }
  function berry(x,y,r,a=0) {
    group(x,y,a,r);
    path('M-13 -3 C-14 -16 12 -17 13 -3 Q12 9 2 15 Q-7 15 -13 -3',ramp(-12,4,12,-4,'#bb3934','#ed5843','#ff8960'),'#9f4130',1.55);
    for(const [x,y] of [[-7,-3],[0,-6],[7,-3],[-4,3],[4,3],[0,9]]) oval(x,y,.87,1.65,'#ffe8a0');
    path('M-10 -6L-4 -12L-10 -17L-2 -15 L1 -20 L4 -14 L12 -15 L6 -11 L8 -7 L0 -10Z','#8a9c4c','#617046',1.1);
    oval(7,-5,3,1.3,'#ffeebc',null,0,.7);end();
  }
  function china(r,b) {
    group(0,0,0,r/100,b/73);
    oval(0,6,98,73,ramp(-94,0,93,0,'#c2bda4','#d5dfd2','#f7eedc'),ink,1.9);
    oval(0,0,100,73,'#fffdf2',ice,2.1);
    oval(0,0,94,68,null,'#7da09c',3.8);
    oval(0,0,87,63,null,'#a5c2b4',1.2);
    oval(0,0,75,54,ramp(0,-48,18,56,'#d9ded1','#fffef4','#fff9e2'),'#d7b88e',1.05);
    for(let i=0;i<24;i++) {
      const t=i*TAU/24;
      oval(90*Math.cos(t),65*Math.sin(t),1.65,1.1,'#588584');
    }
    end();
  }
  function breakfast(p) {
    china(102,76);
    group(-9,-8,-.22+p.spin);
    shade(-4,11,85,56,.39);
    const bread='M-52 -19 C-77 -42 -28 -64 -2 -51 C28 -61 72 -39 49 -17 L48 36 Q47 45 35 45 L-42 44 Q-51 43 -51 34Z';
    group(0,8);
    path(bread,'#c47a34',ink,2);end();
    path(bread,ramp(0,-45,8,46,'#e99e47','#f6be5c','#d88a39'),toast,2.1);
    group(0,-1,0,.9,.89);path(bread,'#ffdb87','#fff1b1',2);end();
    seed=74;
    for(let i=0;i<62;i++) oval(rand()*86-44,rand()*72-37,rand()*2+.4,1,'#ae6e2b83');
    line('M-47 47l5 2 M-35 47l28 1 M30 48l11 -1','#9c5e28',1.1);
    path('M-42 3 C-48 -9 -23 -17 -26 -23 C-21 -36 -9 -36 5 -30 C21 -34 36 -22 32 -12 C46 -2 39 22 19 20 C5 22 -3 36 -16 27 Q-42 29 -42 3','#f1c887','#d9a350',2.5);
    path('M-42 -3 C-42 -14 -25 -16 -25 -26 C-21 -37 -9 -38 4 -33 C21 -37 37 -24 32 -13 C49 4 36 20 22 18 C4 19 -1 31 -14 26 Q-43 26 -42 -3','#fffef1','#f3b85e',1.4);
    oval(-2,-4,22,17,'#ffe6a5');
    oval(-1,-7,20,16,ramp(-4,-20,-9,6,'#ffdb4f','#ffb329','#f99308'),'#dc821b',1.35);
    oval(6,-15,6,2.6,'#fff2bd',null,0,.34);oval(13,-9,1.95,2.2,'#ffe897');
    for(const [x,y] of [[-30,8],[-22,13],[28,2],[21,-2],[17,8],[-20,-18]]) oval(x,y,1.3,.93,'#9d7539');
    end();
    group(51,8,.17);
    for(let i=0;i<6;i++) sprig(-1,4,1.88,i*.56-1.64);
    for(const [x,y] of [[12,-12],[1,10]]) {
      oval(x-1,y+5,16,12,'#71331359');
      oval(x,y,15,14,ramp(x-5,y+15,x+6,y-11,'#c6422c','#f26739','#ff9a68'),'#b04a2d');
      oval(x+6,y-6,4,2,'#ffe8b6',null,0,.54);
      path('M'+x+' '+(y-6)+'l-7 3 4 -6 -7 -3 7 -1 4 -4 -1 5 6 3 -7 -1Z','#758741');
    }
    end();
  }
  function mug(p,t) {
    const wet=p.tip;
    group(0,0,0,Math.cos(p.spin)>.1?1:-1,1);
    const glaze=ramp(-50,0,45,-16,'#679886','#91ba99','#c5d7aa','#a1c7a4');
    path('M37 -40 C80 -63 87 -7 40 -5 L40 -15 C66 -17 69 -42 42 -30Z','#91baa2',sage,2.45);
    line('M51 -39 Q72 -44 66 -25','#f2fcdb',2);
    path('M-49 -48 Q-49 -8 -32 3 C-19 15 19 15 32 3 Q48 -7 49 -48Z',glaze,sage,2.2);
    line('M-45 -28 Q0 5 45 -28 M-38 -7 Q3 22 38 -7','#ffffd6',1.6);
    path('M-5 -10Q-15 -25 -4 -19Q3 -27 4 -20Q6 -16 -5 -10','#fffbd5');
    line('M34 -25Q36 -19 31 -13','#fcf9d1',3);
    oval(0,-49,49,31,'#fffce8',sage,2.3);
    oval(0,-49,43,26,ramp(-20,-80,0,-36,'#ab9c74','#faebc1'), '#a18b62',1.2);
    c.save(); c.clip(oval(0,-49,43,26));
    group(-1+p.tx*.28,-43+wet*22+p.ty*.31,p.tx*.017);
    oval(0,0,44,24,'#854021');
    oval(2,0,40,22,ramp(-34,0,30,12,'#b16a38','#da9355','#b06430'),'#e9b576',1.4);
    line('M-36 -4Q-27 -17 -4 -18 M16 16Q30 13 33 8','#ffd393',1.6);
    group(1,0,-.03,1.08,.72);
    line('M-22 17 Q1 2 17 -14','#fff0ce',2.2);
    for(let i=-2;i<=2;i++){
      const x=6*i;
      group(x,-x*.78,-.66,1-Math.abs(i)*.115);
      path('M0 0 Q-15 -1 -10 -14 Q-4 -14 0 0 M0 0 Q-15 1 -10 14 Q-4 14 0 0','#fff4d7');
      end();
    }end();end();end();
    if(!wet) for(let i=0;i<2;i++){
      const u=(t*.6+i*.48)%1;
      group(-10+i*19,-85-u*21);
      c.globalAlpha*=Math.sin(u*PI)*.82;
      line('M0 0 C-17 -13 11 -18 -1 -32','#fffdf3',4.3);end();
    }
    end();
  }
  function glass(p,wine) {
    const fluid=wine?'#bf5364':'#f59a22';
    const rim=wine?35:36, y=wine?-104:-74;
    const wall=wine?'M-35 -104 C-46 -27 45 -28 35 -104Z':'M-36 -74 L-30 -3 C-29 19 29 19 30 -3 L36 -74Z';
    if(wine) {
      oval(0,0,31,18,'#e2ffff8c',ice,2);oval(0,-2,23,13,null,'#fffce9',2.4);
      path('M-6 -59 Q-1 -4 -14 -3 Q0 4 14 -3 Q1 -4 6 -59','#ecfffabd',ice,1.65);
      line('M2 -51L2 -8','#fffef1',3.4);
    } else oval(0,-2,30,18,'#d6e9cd96',ice,1.7);
    path(wall,ramp(-28,0,30,-7,'#d4ebedcf','#fff7df9c','#fffee7b0','#e4f8fbbb'),ice,2.1);
    oval(0,y,rim,18,'#fffefa71',ice,1.9);
    c.save(); c.clip(path(wall));
    group(p.tx*.12,y+(wine?23:16)+p.ty*.48+p.tip*50,p.tx*.019);
    path('M-33 0L-27 67H28L34 0Z',ramp(-32,0,33,0,wine?'#96334e':'#e37615',fluid,wine?'#ed8484':'#ffc13f',fluid));
    oval(0,0,33,16,wine?'#e57e80':'#ffda54',wine?'#a84958':'#ea9227',1.45);
    oval(16,-5,10,2,'#fff3c6ab',null,0,.28);
    seed=444;
    for(let i=0;i<19;i++) oval(rand()*52-26,rand()*42+2,1.3,1.5,'#fff8af9d');
    if(!wine) {
      line('M-22 48L-12 -4','#fffcd582',5);
      path('M2 -3l6 -12 16 3 -2 13 -13 4Z','#fffee2a3','#fffcec80');
    }
    end();end();
    if(!wine) {
      line('M-12 -57 L-3 -105 L-23 -120','#995338',8);
      line('M-12 -57 L-3 -105 L-23 -120','#fff9cd',6);
      c.save();c.setLineDash([6,6]);line('M-12 -57 L-3 -105 L-23 -120','#df684e',6);end();
      group(29,-77,.54,.88,1);
      oval(0,0,24,24,'#ffeeb8','#e98519',3);
      oval(0,0,20,20,'#ffb02c');
      for(let i=0;i<8;i++){ c.rotate(PI/4);line('M0 0L0 -20','#fff1bf',1.7) }
      oval(0,0,4,4,'#fff0c2'); end();
    }
    line('M-28 '+(y+5)+'q-2 14 4 25 M24 '+(y+19)+'l-3 9','#fffdec',4.8);
    line('M-31 '+(y+1)+'q23 23 60 4','#fffdf0',2.6);
  }
  function cake(p) {
    china(88,59);
    for(let i=0;i<3;i++){
      const e=i<p.split?0:clamp(p.tip*1.4-(2-i)*.18);
      const x=(i?p.mx:0)+(i===2?p.hx:0),y=(i?p.my:0)+(i===2?p.hy:0);
      const dx=e*p.dx*i*43, dy=e*(37+p.dy*18)*i;
      group(x+dx,-7-i*34+y*.8+dy,x*.018+e*i*(p.dx||1)*.72,1-i*.216);
      oval(0,3,70,36,'#ae653e44');
      path('M-70 -35V0 C-66 46 66 46 70 0 V-35Z',ramp(-70,0,70,0,'#d78948','#ffcd72','#ffe297','#e69f5d'),'#9b5535',1.9);
      path('M-70 -21 C-66 24 66 24 70 -21 V-10 C66 33 -66 33 -70 -10Z','#ed766b','#bb5141',1.2);
      line('M-68 -11 C-59 27 58 27 69 -11','#fff6d9',6.5);
      path('M-71 -35 Q-74 -9 -62 -19 Q-53 -1 -43 -8 C-35 12 -25 -10 -23 4 C-15 27 -6 -7 2 2 Q11 12 23 2 Q36 13 44 -7 Q55 -1 62 -20 Q73 -7 71 -35Z','#fff6df','#b4694d',1.4);
      oval(0,-35,71,33,ramp(0,-68,-7,-2,'#ffe6b9','#fff8e3'),'#b26c4a',1.65);
      const count=i===2?7:12;
      for(let j=0;j<count;j++) {
        const a=(j+.15)*PI/count;
        const x=Math.cos(a)*61,y=-35+Math.sin(a)*27;
        oval(x,y,9,7,'#fffaec','#e2b888',1.2);
        if(j%3===1 && i!==2) berry(x,y-6,.79,a-.8);
      }
      if(i===2) { sprig(4,-38,2.65,.13); sprig(-9,-43,1.75,-2); berry(-15,-53,1.58,-.29); berry(10,-54,1.9,.22) }
      end();
    }
  }
  function jam(p) {
    group(0,-4,p.spin*.2);
    box(-36,-58,72,74,20,ramp(-30,0,32,-10,'#c0a995','#fffceb','#d3c7ad'),ink,2.1);
    box(-32,-48,64,60,16,ramp(-30,0,30,0,'#a73936','#ce4c38','#f58651','#c73b30'),'#ac3626');
    box(-23,-30,46,35,9,'#fff4d8','#a45032',1.5);
    berry(0,-11,.94,.15);
    line('M-28 -35l-1 11 M28 -29l1 26','#fff6caad',3);
    box(-37,-63,74,19,8,'#c33d33',ink);
    oval(0,-61,37,20,'#f76e51','#933f32');
    oval(0,-62,30,15,null,'#ffda9d',1.8);
    for(let x=-32;x<36;x+=9) line('M'+x+' '+(-51-x*x/117)+'v5','#962e28',1.8);
    line('M-20 -69Q0 -79 19 -69','#fff0c1',2);end();
  }
  function kitten(p,t) {
    const alert=p.tipped, breath=Math.sin(t*2.87);
    const fur=ramp(-83,45,60,-65,'#df8844','#ffbf6c','#ffe2a0');
    const brown='#91572f', cream='#fff4d9',stripe='#dd7d39';
    group(0,-15+breath*1.4);
    path('M-76 4 C-111 -91 53 -120 90 -41 C130 44 12 83 -60 51Z',fur,brown,2.35);
    path('M-40 -69 Q-17 -64 -17 -46 Q-31 -57 -51 -62 M-18 -78Q7 -65 5 -55Q-1 -61 -32 -74 M38 -76 Q43 -61 28 -49 Q52 -52 53 -72 M70 -57 Q61 -34 40 -37Q62 -30 80 -49 M90 -33 Q71 -20 50 -26 Q64 -14 95 -21',stripe);
    path('M55 19Q97 -20 63 -30 Q35 -37 34 -12 Q40 20 -2 19 C-54 21 -34 72 31 57Q82 43 96 4',fur,brown,2.1);
    path('M42 50Q51 21 34 17 Q38 39 24 57 M62 42Q69 22 49 13Q56 33 47 49',stripe);
    path('M35 18 Q47 -13 64 -22 Q37 -22 31 -11 Q24 6 2 11 Q-31 18 -13 41 Q11 56 35 18',cream);
    end();
    group(-32,-25+breath*1.7-(alert?16:0),-.12+p.tx*.011);
    const head='M-56 -14 Q-67 -62 -57 -70 Q-54 -75 -19 -52 Q0 -57 22 -50 Q51 -76 56 -66 Q62 -51 55 -17 Q77 32 15 41 C-41 51 -78 21 -56 -14Z';
    path(head,ramp(0,-50,8,28,'#ffbf6b','#ffdfa0','#fff2d4'),brown,2.25);
    path('M-50 -26Q-60 -66 -51 -61L-30 -47Z M33 -45L51 -59Q56 -50 48 -28Z','#ef9d80','#b5734a',1.45);
    path('M-28 -48 Q-22 -33 -10 -29L-15 -52 M-8 -53 Q-6 -30 2 -25Q7 -31 6 -53 M23 -50 Q21 -40 13 -32Q33 -38 32 -55 M-59 -4l19 6 -20 3 M58 -5L40 0L61 3',stripe);
    path('M-46 25 Q-28 34 -12 10 Q0 0 14 10 Q26 29 48 23 Q-1 59 -46 25',cream);
    for(const sign of [-1,1]){
      group(0,0,0,sign,1);
      oval(32,13,11,6,'#e987696e');
      if(alert) {
        oval(23,0,8.2,11,'#583720');oval(25,-4,3.2,3.8,'#fff9df');
      } else line('M13 2Q23 12 34 1','#603d2e',3);
      line('M43 9l26 -1 M42 15l24 6',brown,1.5);
      line('M34 -23l4 -4 M39 -21l4 -4 M13 13l2 -1',brown,1.1);
      end();
    }
    path('M-5 9 Q0 6 5 9 Q4 13 0 14 Q-5 12 -5 9','#b96350',brown,1.2);
    if(alert) oval(0,22,4,5,'#994437',brown);
    else line('M0 14Q-2 21 -9 17 M0 14Q4 21 10 17',brown,1.8);
    end();
    for(let x of [-55,-11]){
      oval(x,18,18,13,cream,brown);
      line('M'+(x-5)+' 29q-1 -5 1 -7m7 7q-1 -5 1 -7',brown,1.28);
    }
    if(!p.fall) {
      for(let i=0;i<2;i++){
        if(alert) {line('M'+(51+i*16)+' -81l'+(4+6*i)+' -18','#b1482b',4);continue}
        const phase=(t*.41+i*.5)%1;
        group(44+phase*29,-84-phase*52,.16,.56+phase*.65);
        c.globalAlpha*=Math.sin(phase*PI);
        line('M0 0h18L2 18h17',sage,3.8);end();
      }
    }
  }
  function item(p,s,t) {
    if(p.fall>.51) return;
    const r=types[p.k][0],cat=p.k==='cat';
    group(p.x,p.y*.8);
    if(p.fall) {
      const drop=p.fall/.51;
      c.globalAlpha*=clamp((1-drop)*2.1);
      c.translate(0,drop*drop*228); c.scale(1-drop*.47,1-drop*.47);
      c.rotate(drop*(p.vx<0?-1.6:1.6));
    } else {
      shade(-r*.12,8,r*1.32,r*.84,.31);
      shade(-r*.04,5,r*1.07,r*.67,.22);
    }
    const speed=Math.hypot(p.vx,p.vy);
    if(speed>185 && !p.fall) {
      group(0,0,Math.atan2(p.vy*.8,p.vx));
      c.globalAlpha*=clamp((speed-185)/250);
      for(const [dx,y] of [[14,-.38],[27,.06],[5,.34]]) {
        const x=-r-dx;
        line('M'+x+' '+(y*r)+'l-31 0','#fff6db',3.7);
        line('M'+x+' '+(y*r)+'l-28 0','#b8723d',1.65);
      }
      end();
    }
    if(p.k==='jam' && !p.fall) {
      group(0,-105+Math.sin(t*4)*4);
      path('M-13 -5L0 8L13 -5','#c84330','#fff9de',6);
      line('M-12 -5L0 7L12 -5','#bc382e',6);end();
    }
    if(!cat && p.k!=='cake' && p.k!=='plate') {
      const sign=Math.sign(p.dx||p.tx||1);
      // The base skids back as the rim comes down. Project the fallen
      // height along the tabletop so a glass doesn't pivot out of view.
      const pivot=p.k==='mug'?34:p.k==='jam'?27:51;
      c.translate(-p.tip*sign*pivot,0);
      if(p.tip && !p.fall && p.k!=='jam') {
        const color=p.k==='mug'?'#87401fba':p.k==='wine'?'#bf405097':'#f7a218d9';
        group(sign*54,0,0,p.tip);
        oval(0,0,48,23,color); oval(23,16,14,10,color);
        for(let i=0;i<4;i++) oval((18+i*15)*sign,-38+i*8,3+i,3+i,color);
        end();
      }
      c.rotate(p.tip*sign*1.46+(1-p.tip)*p.tx*(p.k==='wine'?.037:.021));
      c.scale(1,1-.16*p.tip-clamp(p.ty*.009,-.16,.22)*(1-p.tip));
    }
    if(p.k==='plate') breakfast(p);
    if(p.k==='mug') mug(p,t);
    if(p.k==='wine'||p.k==='juice') glass(p,p.k==='wine');
    if(p.k==='cake') cake(p);
    if(cat) kitten(p,t);
    if(p.k==='jam') jam(p);
    if(p.hit>0) {
      group(r*.59,-r*.84-.26*90+p.hit*36);
      line('M-10 0l-2 -14 M-2 3l10 -19 M6 6l16 -9','#bb542d',3.5);end();
    }
    end();
  }
  function draw(ctx,s,t,hint,grip) {
    c=ctx; c.lineJoin=c.lineCap='round';
    table(s);
    for(const p of s.dishes.slice().sort((a,b)=>a.y-b.y)) item(p,s,t);
    if(s.clear && s.fade<.68 && s.left===1 &&
       s.dishes.every(p=>p.k==='jam'?p.fall:!(p.fall||p.tipped))) {
      const phase=clamp((s.fade-.04)/.64);
      for(const p of s.dishes) {
        if(p.fall) continue;
        const r=types[p.k][0];
        group(p.x-r*.92,p.y*.8-r*(p.k==='wine'?2.6:.92)-phase*26);
        c.globalAlpha*=Math.sin(phase*PI);
        for(const [x,y,scale] of [[0,0,1],[-12,13,.53]]) {
          group(x,y,.18,scale);
          path('M0 -13Q1 -2 9 0Q1 1 0 13Q-2 1 -9 0Q-1 -2 0 -13','#ffdc72','#c58930',1.4);
          end();
        }
        end();
      }
    }
    function hand(x,y,flip){
      group(x,y*.8,flip?.28:-.28,flip?-1.25:1.25,1.25);
      shade(7,13,32,16,.25);
      path('M-4 24 C-19 15 -21 -3 -12 -7 Q-6 -14 0 -8 Q7 -14 13 -5 Q23 -7 24 4 Q34 8 24 25 L21 32 H-1Z','#ffdfb4',ink,2.1);
      path('M-6 17 Q-16 12 -11 5 Q-8 1 1 8 L10 8 Q18 15 8 22','#ffdfb4',ink,1.65);
      line('M0 -7l-1 9 M12 -5l-1 8 M23 3l-2 6','#a26746',1.7);
      box(-4,27,30,12,3,'#84a887',sage,1.8);
      line('M-1 31h23','#f5eac9',1);end();
    }
    if(grip){
      group(grip.x,grip.y*.8);
      oval(0,0,36,33,'#fff9e2c9','#497665',3);
      c.setLineDash([7,5]);oval(0,0,43,40,null,'#497665',3);c.setLineDash([]);
      end();
      hand(grip.x,grip.y,true);
    }
    if(s.hand&&!s.clear){
      if(s.pairX||s.pairY){
        const x=s.hx+s.pairX,y=s.hy+s.pairY;
        c.setLineDash([7,6]);
        line('M'+s.hx+' '+s.hy*.8+'L'+x+' '+y*.8,'#fff7d7',5);c.setLineDash([]);
        oval((x+s.hx)/2,(y+s.hy)*.4,7,7,sage,'#fff3ca',2.8);
        hand(x,y,true);
      }
      hand(s.hx,s.hy,false);
    }
    if(hint) {
      const a=(t*.48)%1, d=clamp((a-.2)*2.6), f=d*d;
      group(53,189);
      c.globalAlpha=(a>.62?clamp(1-(a-.62)*4):1)*.94;
      const arrow='M0 0Q5 -72 -13 -162 M-24 -145L-13 -163L3 -149';
      line(arrow,'#fffced',9);
      line(arrow,'#5b7951',4.6);
      const x=f*(10-23*f),y=-162*f;
      oval(x,y,16,16,'#ffffff7a','#fffcee',2.8);
      group(x,y,-.26,1.24);
      path('M-4 18L-5 3C-5 -6 6 -6 6 2L6 12Q11 7 15 13 Q21 10 24 16 Q34 14 32 26L26 43 L4 43C0 37 -14 25 -14 21Q-13 13 -4 22Z','#ffe2b3','#6d4734',2.3);
      line('M6 12v5M15 13v5M24 16v4','#a26746',1.6);
      box(2,40,27,10,3,'#8cad91',sage,1.7);
      end();end();
    }
    c.save(); c.globalCompositeOperation='source-atop'; c.globalAlpha=.65; c.fillStyle=c.createPattern(grain||paper(),'repeat');
    c.fillRect(-420,-320,840,660);end();
  }
  return {draw};
})();
