'use strict';
// All points in the photo are in a 900 × 660 coordinate system. Each kitten
// has its own ear, muzzle, paw and tail pivots. No DOM guides enter the print.
function illustrator(canvas) {
  const g=canvas.getContext('2d',{alpha:false});
  const ink='#724b39', cream='#fff4df', rose='#f49983';
  const coats=[
    ['#ffdb93','#ee9849','#c36427','#8d9e61','#9e642e'],
    ['#fffef6','#f4dfc8','#d9b690','#e87f66','#995f38'],
    ['#c0cad1','#8898a7','#46596c','#e5a249','#508d82'],
    ['#fff8dc','#f0d6b7','#a46042','#60968c','#a07536'],
    ['#79777a','#41414a','#31303b','#e79057','#a9a04f'],
    ['#f7e7ca','#d8b892','#715549','#c47880','#6d9cae'],
    ['#ffe5bc','#f2bf85','#cb844f','#7197ad','#678e58']
  ];
  const {sin,cos,PI}=Math;
  const lines=new Map();
  function draw(p,fill,line=ink,w=1.35) {
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(line){g.lineWidth=w;g.strokeStyle=line;g.stroke(p)}
  }
  function path(d,...opts) {
    let p=lines.get(d);
    if(!p){p=new Path2D(d);lines.set(d,p)}
    draw(p,...opts);return p;
  }
  function oval(x,y,a,b,...opts){
    const p=new Path2D();p.ellipse(x,y,a,b,0,0,PI*2);draw(p,...opts);return p;
  }
  function at(x,y,r,fn,sx=1,sy=1) {
    g.save();g.translate(x,y);g.rotate(r);g.scale(sx,sy);fn();g.restore()
  }
  function sides(fn){for(const d of [-1,1])at(0,0,0,()=>fn(d),d)}
  function wash(x,y,r,...colors){
    const f=g.createRadialGradient(x,y,0,x,y,r);
    colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));
    return f;
  }
  function soft(x,y,a,b,color){
    at(x,y,0,()=>oval(0,0,a,a,wash(0,0,a,color,color.slice(0,7)+'00'),null),1,b/a);
  }
  const tile=document.createElement('canvas');tile.width=tile.height=256;
  const pen=tile.getContext('2d'),grain=pen.createImageData(256,256);
  let seed=37;
  for(let k=0;k<grain.data.length;k+=4){
    seed=Math.imul(seed,1664525)+1013904223|0;
    grain.data[k]=grain.data[k+1]=grain.data[k+2]=seed>0?255:40;
    grain.data[k+3]=(seed>>>25)%18;
  }
  pen.putImageData(grain,0,0);
  const texture=g.createPattern(tile,'repeat');
  function eyes(p,iris,d){
    const o=p.open;
    if(o<.16){
      path('M-16 2 Q-2 10 16 -2',null,ink,3.1);return;
    }
    const height=18*o;
    g.save();
    const lid=oval(0,0,17.8,height,'#fff4dc','#854e38',1.65);g.clip(lid);
    const x=p.x*d*6,y=p.y*5;
    oval(x,y,15.2,17.7,wash(x,y+13,23,iris,'#684836','#371f1b'),'#553426',1);
    oval(x,y-1,10.5+p.smile,13.8,'#33231f',null);
    oval(x-d*5.1,y-7,4.55,4.1,'#fffdf4',null);
    oval(x+d*5,y+7.4,2.1,1.8,'#fff9deeb',null);
    g.restore();
    at(0,0,0,()=>path('M-17 -2 Q-15 -17 -1 -18 Q14 -19 18 -4 L21 -6',null,'#543125',2.3),1,o);
  }
  function face(p,c){
    const [light,dark,stripe,,iris]=c,k=p.cat.skin;
    const border=k===4?'#493a39':'#895d42';
    sides(d=>{
      const turn=.03+.15*p.yawn+.16*(1-p.open)+.09*sin(p.phase*2+d)+.22*Math.pow(Math.max(0,cos(p.phase*3+d)),14)-p.smile*.14;
      at(57,-39,turn,()=>{
        path('M-39 -4 Q-34 -27 -10 -44 Q9 -62 16 -47 Q29 -28 22 12 Z',wash(6,-35,47,k===5?stripe:light,k===5?'#574039':dark),border);
        path('M-22 -13 Q-14 -32 7 -42 Q15 -32 13 -6Z',wash(0,-26,22,'#f4a58d','#df8073'),'#bd755c',1);
        path('M-13 -9 L-3 -25 L-3 -15 L8 -24 L5 -15 L14 -16 L11 0',light,null);
        path('M-12 -31 Q1 -43 6 -44 M12 -39 L15 -29',null,'#fff3d681',1.2)
      });
    });
    const outline='M-84 3 C-83 -35 -55 -65 -13 -64 L-18 -69 Q-9 -69 -4 -64 L2 -71 L4 -64 C41 -67 82 -44 84 0 L89 -4 L85 9 L91 9 L85 17 Q85 48 42 60 C17 69 -29 67 -51 57 Q-82 46 -85 21 L-92 15 L-85 13 L-90 3Z';
    g.save();g.clip(path(outline,wash(-13,-27,106,light,light,dark),null));
    if(k===0||k===2||k===6) {
      sides(()=>{
        path('M-1 -70 Q2 -21 7 -33 Q13 -40 11 -70 M23 -67 Q17 -23 26 -37 L41 -68 M90 -11 Q53 0 62 5 Q67 8 91 2 M92 12 Q51 12 61 18 L91 27',stripe+'bb',null);
        path('M15 -53 L14 -47 M18 -50 L17 -43 M60 10 L72 8 M66 24 L75 28',null,stripe+'91',1.1)
      })
    }
    if(k===3){
      path('M-103 -45 L-8 -83 Q-19 -14 -46 2 Q-81 18 -104 12','#ec9c50',null);
      path('M8 -73 Q10 -30 44 -14 Q62 -3 91 -3 L90 -60','#5e5554',null);
    }
    if(k===5)oval(0,3,90,77,wash(0,10,80,'#98715b','#9b755ecb','#94705400'),null);
    if(k===4)path('M0 -34 Q9 2 29 12 L69 65 L-75 65 L-30 15 Q-9 4 0 -34',cream,null);
    oval(0,54,77,37,wash(0,39,70,'#fff9e7','#fff0d8db','#fff3e500'),null);
    sides(()=>{
      soft(55,25,24,13,'#ff8d78c9');
      path('M48 28 L51 23 M55 28 L58 23 M61 26 L64 22',null,'#c95a4988',1.25);
      path('M64 -20 L69 -16 M68 -22 L74 -17 M62 40 L68 37 M54 46 L59 44',null,'#80512d54',1);
    });
    g.restore();
    path(outline,null,border,1.4);
    at(p.x*7,p.y*3,0,()=>{
      sides(d=>{
        at(35,0,0,()=>eyes(p,iris,d));
        path('M27 -25 Q35 -29 41 -26',null,k===4?'#dcc5a8':'#86543f98',2);
        path('M57 19 Q78 10 98 12 M58 26 Q86 26 100 32 M54 30 Q75 36 85 45',null,'#79533dbb',1.05);
        oval(22,24,1,1,ink,null);oval(27,29,1,1,ink,null);
      });
      if(p.yawn>.03||p.smile>.1) {
        g.save();
        g.clip(oval(0,29+5*p.yawn,8+5*p.yawn,4+7*p.smile+p.yawn*17,'#8f4739',ink,1.35));
        oval(0,37+12*p.yawn,12,7,'#f89981',null);
        path('M-11 22 L-7 29 L-4 20 M5 20 L8 28 L11 21',cream,null);
        g.restore()
      }
      sides(()=>{
        oval(9,20,9.8,6.2,'#fff2d9',null);
        path('M0 17 C1 26 11 29 16 22',null,ink,1.8);
      });
      path('M-6 14 Q-8 10 0 10 Q8 10 6 14 Q0 23 -6 14Z','#de8474','#974f41',1.1);
      oval(-2,12,1.9,.8,'#ffd6bf',null);
    });
    if(k===1)at(8,-59,.17,()=>{
      path('M-46 6 Q-41 -33 0 -31 Q39 -34 44 6Z',wash(-15,-22,50,'#c2d1dd','#7a92a8'),'#596071');
      path('M-2 -31 Q18 -24 21 2 M-2 -31 Q-21 -21 -22 1',null,'#586471',1);
      oval(0,-31,6,3,'#8fa5b8','#596071');
      path('M-46 4 Q-15 -6 44 4 Q58 19 31 14 Q-3 5 -46 11Z','#9eb3c3','#596071');
      path('M-38 7 Q-15 1 40 9',null,'#f2e9d7',1);
    })
  }
  function kitten(p){
    const c=coats[p.cat.skin], [light,dark,stripe,cloth]=c;
    const {phase:ph,paw,jump}=p;
    const [x,y,s]=p.cat.seat;
    const side=x<450?-1:1;
    at(x,y,0,()=>{
      soft(0,-1,104-70*jump,15-8*jump,'#96634260');
      at(jump*side*60,((660-y)/s+176)*jump-95*sin(jump*PI),jump*side*.2,()=>{
        at(47*side,-21,.22*sin(ph*1.7)*side,()=>{
          path('M-10 10 C60 26 79 -11 64 -49 C53 -72 30 -60 39 -38 Q54 -1 4 -13Z',wash(40,-45,60,light,dark));
          path('M38 -47 Q50 -54 64 -47 L67 -37 Q52 -44 41 -36 M43 -25 Q59 -31 69 -24 L68 -14 Q54 -20 43 -16',stripe+'9a',null)
        },side);
        oval(0,-57,64,55,wash(0,-53,75,light,dark));
        oval(0,-35,40,29,cream,null);
        const lift=sin(ph*2)*2-p.smile*6+8*p.yawn;
        at(0,-66+lift,0,()=>{
          path('M-56 -20 Q-70 -2 -42 9 L-8 25 Q0 30 7 25 L48 7 Q61 -4 54 -21Z',cloth,ink);
          if(p.cat.skin%2===0) {
            at(-47,-1,.15,()=>{
              path('M0 0 Q-19 -24 -42 -9 Q-28 6 0 0 Q-28 1 -28 25 Q-6 22 0 0Z',cloth);
              path('M-6 1 L-28 -7 M-7 3 L-19 15',null,'#62433277',1.4);
              oval(0,1,9,7,cloth);
            });
            path('M-35 7 L0 23 L36 8',null,'#fff0d78f',1.3);
          }else{
            path('M0 12 C-38 -12 -42 31 0 19 C43 33 36 -10 0 12 M-3 16 L-15 35 L-3 31 L2 19 L11 36 L19 33 L5 15Z',cloth);
            oval(0,15,7,7,cloth);
          }
        });
        at(p.x*8,-132+lift,p.tilt,()=>face(p,c));
        sides(d=>{
          const up=(d===-side?paw:0);
          if(up>.03)at(39,-33,up*.06,()=>{
            const sleeve=new Path2D();
            sleeve.moveTo(-16,4);
            sleeve.quadraticCurveTo(-21,8-up*18,up*26-9,22-up*60);
            sleeve.lineTo(up*26+13,22-up*60);sleeve.quadraticCurveTo(25,15-up*8,-3,17);
            draw(sleeve,wash(0,-3,45,light,dark),'#805838b0',1.2)
          });
          else path('M17 -40 Q15 -32 20 -22 M52 -36 Q55 -29 51 -22',null,'#77493274',1.25);
          at(36+up*28,-15-up*60,-.3*up,()=>{
            oval(0,0,24,16+up*11, wash(-5,-6,31,'#fff9e8','#efd7bb'));
            if(up>.42) {
              oval(0,6,10,8,rose,null);
              for(let j=-1;j<=1;j++)oval(12*j,-9+Math.abs(j)*4,4.7,5.9,rose,null);
            } else path('M-9 14 Q-10 8 -7 5 M1 15 Q0 9 3 6',null,'#b48c68',1.35);
          })
        })
      })
    },s,s)
  }
  return function paint(frame) {
    g.setTransform(canvas.width/900,0,0,canvas.height/660,0,0);
    g.lineJoin=g.lineCap='round';
    const paper=['#f6e7cb','#dce8da','#f2ded4','#dce5ea','#eee1ce','#eee0da'][frame.level%6];
    g.fillStyle=wash(426,218,564,'#fffaf0',paper);g.fillRect(0,0,900,660);
    if(frame.total>3){
      path('M63 338 Q450 332 837 338 L823 371 L76 372Z','#f3dfbd','#c6a581',1.8);
      path('M77 348 Q450 344 824 348',null,'#bf93647f',1.2);
    }
    for(const p of frame.poses)kitten(p);
    g.fillStyle=texture;g.fillRect(0,0,900,660);
  };
}




