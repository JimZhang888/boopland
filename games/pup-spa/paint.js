/* Canvas artwork. The fur, porcelain and paper are built once at double resolution.
   Only the moving body parts, foam and water are recomposed during a stroke. */
const PupArt = (() => {
  'use strict';
  let c, seed=87;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const TAU=Math.PI*2, ink='#805539', dark='#4b3026', ivory='#fff8e6', aqua='#6f9ea0';
  const dogs=[
    {coat:'#ffc875',lit:'#ffe4ab',shade:'#d99250',ear:'#d9924c',tip:'#ac5932',bib:'#fff3d5'},
    {coat:'#ed9c54',lit:'#ffc172',shade:'#c6683e',ear:'#d37b42',tip:'#a45736',bib:'#fff6dd'},
    {coat:'#ab6848',lit:'#d99a6e',shade:'#844b33',ear:'#804835',tip:'#56342c',bib:'#ffe3b8'},
    {coat:'#ffefcf',lit:'#fffcef',shade:'#dcbd92',ear:'#69606a',tip:'#47424d',bib:'#fff8e9'}
  ];
  const swatches=[['#f59987','#cf6058'],['#94c8b0','#518d7d'],['#98bad8','#5c81ad'],['#f6c75b','#dc8740']];
  const paths=new Map();
  function shape(path,fill,stroke=ink,w=1.9){
    if(typeof path==='string'){
      if(!paths.has(path)) paths.set(path,new Path2D(path));
      path=paths.get(path);
    }
    if(fill){c.fillStyle=fill;c.fill(path)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(path)}
    return path;
  }
  function line(path,col=ink,w=1.9){shape(path,null,col,w)}
  function oval(x,y,a,b,fill,stroke=null,w=1.6,ang=0){
    const p=new Path2D(); p.ellipse(x,y,a,b,ang,0,TAU);
    return shape(p,fill,stroke,w);
  }
  function dot(x,y,r,color){oval(x,y,r,r,color)}
  function at(x,y,r,sx,sy,fn){
    c.save();c.translate(x,y);c.rotate(r);c.scale(sx,sy);fn();c.restore();
  }
  function fade(alpha,fn){c.save();c.globalAlpha*=Math.min(1,Math.max(0,alpha));fn();c.restore()}
  function mask(path,fn){c.save();c.clip(path);fn();c.restore()}
  function mirror(fn){for(const dir of [-1,1])at(0,0,0,dir,1,()=>fn(dir))}
  function blend(g,cols){cols.forEach((s,i)=>g.addColorStop(i/(cols.length-1),s));return g}
  const grad=(y,h,...cols)=>blend(c.createLinearGradient(0,y,0,y+h),cols);
  const glow=(x,y,r,...cols)=>blend(c.createRadialGradient(x,y,0,x,y,r),cols);
  function layer(width,height,ox,oy,fn,dpr=2){
    const canvas=document.createElement('canvas'), prev=c;
    canvas.width=width*dpr; canvas.height=height*dpr;
    c=canvas.getContext('2d');
    c.scale(dpr,dpr); c.translate(ox,oy);c.lineCap=c.lineJoin='round';
    fn();
    c=prev;
    return {canvas,draw:(x=0,y=0)=>c.drawImage(canvas,x-ox,y-oy,width,height)};
  }
  function use(canvas,unit,fn){
    const prev=c;c=canvas.getContext('2d');c.save();c.clearRect(0,0,canvas.width,canvas.height);
    c.scale(canvas.width/unit,canvas.width/unit);c.lineCap=c.lineJoin='round';fn();
    c.restore();c=prev;
  }
  const paper=layer(178,178,0,0,()=>{
    const im=c.createImageData(178,178);
    for(let i=0;i<im.data.length;i+=4){
      const light=rnd()>.54;
      im.data[i]=light?255:88; im.data[i+1]=light?255:57; im.data[i+2]=light?240:34;
      im.data[i+3]=rnd()*(light?39:25);
    }
    c.putImageData(im,0,0);
    for(let i=0;i<160;i++)oval(rnd()*178,rnd()*178,1+rnd()*5,.5,'#8b765314',null,0,rnd()*TAU);
  },1);
  document.documentElement.style.setProperty('--grain','url('+paper.canvas.toDataURL()+')');
  function grain(){
    c.save();c.globalCompositeOperation='source-atop';c.globalAlpha=.78;
    c.fillStyle=c.createPattern(paper.canvas,'repeat');c.fillRect(-600,-550,1250,1200);c.restore();
  }
  function pencil(path,fill,edge=ink,w=2){
    const p=shape(path,fill,edge,w);
    fade(.31,()=>at(1,-.78,0,1,1,()=>line(p,edge,.85)));
    return p;
  }
  function tuft(x,y,angle,length,color,count=4){
    at(x,y,angle,length/18,length/18,()=>{
      for(let i=0;i<count;i++){
        const x=i*3.5-5, y=rnd()*8;
        const p=new Path2D();p.moveTo(x,y);p.quadraticCurveTo(x+1,y+8,x+6+rnd()*4,y+11+rnd()*8);
        line(p,color,.7+rnd()*.8);
      }
    })
  }
  function speckle(x,y,w,h,n){
    for(let i=0;i<n;i++){
      const cx=x+rnd()*w,cy=y+rnd()*h;
      oval(cx,cy,2+rnd()*9,.8+rnd()*3,rnd()<.5?'#fff7db15':'#a05d2a0d',null,0,rnd()*6);
    }
  }
  function heart(x,y,r,col='#eb806f'){
    at(x,y,-.17,r/10,r/10,()=>shape('M0 10C-20-2-8-14 0-6C7-15 21-4 0 10Z',col,'#b76052',1.2))
  }
  function sparkle(x,y,r){
    at(x,y,.12,r/10,r/10,()=>shape('M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12Z','#ffdf73','#bb823b',.95))
  }
  function flower(x,y,r){
    at(x,y,.26,r/20,r/20,()=>{
      for(let i=0;i<7;i++)at(0,0,i*TAU/7,1,1,()=>oval(0,-11,6,10,'#fffbed','#a87950',.88));
      dot(0,0,8,'#df8c32');dot(-.7,-1,6.8,'#ffd052');dot(-2,-3,1.9,'#fff2a6');
    })
  }
  function pawprint(x,y,s,col){
    at(x,y,-.06,s,s,()=>{
      shape('M-12 6Q-1-13 12 5Q18 17 5 14Q1 12-4 14Q-18 18-12 6',col,null);
      mirror(()=>{oval(6,-11,4.2,6.4,col,null,0,.25);oval(15,-3,3.6,5.3,col,null,0,.6)});
    })
  }
  function paintHead(id){
    const d=dogs[id],fluffy=id===2;
    const outline=fluffy?
      'M-146 0Q-174-38-148-54Q-150-85-119-93Q-109-121-82-118Q-62-146-39-130Q-12-158 17-135Q45-147 62-127Q99-132 110-106Q139-99 138-75Q165-53 149-23Q172 6 158 24Q173 57 148 72Q151 94 118 100Q103 121 72 115Q47 139 17 125Q-18 142-44 123Q-80 134-97 114Q-141 118-140 87Q-173 75-157 45Q-178 17-146 0Z':
      'M-150 4C-152-77-101-120-41-125L-53-134Q-31-137-19-131Q-17-137-23-144Q2-142 11-132Q25-143 41-139L34-130C111-125 151-69 152-2Q156 17 166 27L157 27Q168 52 157 66L151 57Q148 89 123 99L124 91Q96 114 59 119L68 122Q10 136-38 125L-34 121Q-80 120-108 105L-104 110Q-144 99-151 64L-157 71Q-162 57-156 36L-166 41Q-164 17-150 4Z';
    const p=pencil(outline,glow(-14,-56,195,d.lit,d.coat,d.coat,d.shade));
    mask(p,()=>{
      speckle(-170,-140,340,280,500);
      shape('M-166 20Q-116 97-61 98L-72 95Q50 120 123 65L125 74Q152 31 170-17V139H-175Z','#8c532020',null);
      if(id===1){
        shape('M-160 4Q-135-3-114 19L-118 10Q-69 40-42 22C-8-8-15-68 7-92Q13-67 26-31Q40 34 72 22Q96 20 116 8L110 17Q135-1 173-7V144H-175Z',grad(-58,173,'#ffeecd',d.bib,'#ffebcc'),null);
      }else if(id===3){
        shape('M-138-94Q-97-142-49-120Q-23-118-27-91L-20-99C-7-66-18-45-24-6Q-29 21-60 27L-55 32Q-109 39-137-11Z',grad(-111,158,'#918594','#6d6165','#514d55'),null);
        oval(106,31,11,8,'#a0988b');dot(122,20,4.5,'#857767');
      }
      if(fluffy){
        for(let i=0;i<36;i++){
          const a=i*TAU/36;
          at(Math.cos(a)*(100+rnd()*38),Math.sin(a)*(87+rnd()*30),a+1,1,1,()=>{
            line('M-12 3Q-8-13 6-10Q20-6 12 3','#713c2c4c',1.8);
            line('M-10-4Q-2-15 10-9','#ffe1b244',2.4)
          })
        }
      }
      mirror(()=>{
        for(let i=0;i<34;i++){
          const a=rnd()*3.3-1.8, radius=.73+rnd()*.26;
          tuft(Math.cos(a)*144*radius,Math.sin(a)*127*radius,a-.6,8+rnd()*15,rnd()<.45?'#fffbd659':'#8046233d',2+Math.floor(rnd()*3))
        }
        tuft(114,7,.1,16,'#96542a47');
        tuft(93,-87,-.32,19,'#fffbdd77');
      });
      line('M-39-117Q-14-119-8-110M3-119Q12-124 26-120M-24-113Q-18-112-14-107','#975c3044',1.6);
      line('M-86-102Q-73-110-55-113M-16-133L-2-126M19-122L25-125','#fff3bfa6',3);
      oval(-21,-89,53,15,'#fff6d523',null,0,-.19);
    });
    mirror(side=>{
      const brow=id===3&&side===-1?'#ffe2ac':id===2?'#f2bf82':'#fff3d2';
      oval(71,-48,18,8.3,brow,null,0,.21);
      line('M58-52Q66-58 78-54','#7c482c49',1.6);
      at(98,32,0,1,.55,()=>dot(0,0,35,glow(0,0,35,'#ee846bce','#f49a7c91','#f78b6d00')));
      for(let i=0;i<3;i++)at(91+i*7,33,.17,1,1,()=>line('M1-4L-1 4','#ba574b99',1.6));
    });
    const muzzle='M-68 46Q-67 25-45 17L-50 15Q-32-1-10 7Q20-3 40 12L36 13Q73 18 69 53Q67 79 45 87L51 87Q26 109 1 105Q-27 107-48 91L-44 90Q-70 79-68 46Z';
    shape(muzzle,grad(9,94,'#fff6dd',d.bib,'#ffe6bf'),null);
    line('M-68 52Q-69 72-52 82M46 85Q62 77 66 64M-19 101Q5 109 26 99','#aa704645',1.4);
    mirror(()=>{dot(44,45,2.15,'#b278518c');dot(51,39,1.5,'#b278518c');dot(54,49,1.7,'#b278518c')});
    grain()
  }
  function paintEar(id){
    const d=dogs[id],curly=id===2;
    if(id===1){
      const p=pencil('M-35-27Q0-69 52-89C93-109 90-54 83-17Q77 26 40 66L7 31Z',grad(-84,143,d.lit,d.coat,d.ear));
      shape('M-7-20Q31-60 59-65Q74-55 65-20Q59 7 39 32Q30 0-7-20',grad(-50,75,'#f69f7f','#ffcdab'),'#b56846',1.6);
      shape('M13-15L37-20L32-13L50-15Q37 0 40 17Z',d.bib,null);
      mask(p,()=>{tuft(70,-47,.6,21,'#8d56363c');speckle(-25,-96,110,169,157)});
      grain();return
    }
    const path=curly?
      'M-7-16Q28-40 52-9Q91-8 89 20Q119 36 107 65Q144 85 123 109Q143 141 115 155Q122 190 88 191Q60 216 41 183Q8 183 19 152Q-1 141 9 113Z':
      'M-18-7Q7-37 41-19C76-9 103 43 110 80L116 73Q126 104 116 126L123 118Q126 137 104 151C81 179 49 172 39 151Q12 141 15 102Q11 54-18-7Z';
    const p=pencil(path,glow(59,39,143,id===3?'#918992':id===2?'#aa6b47':'#f5b766',d.ear,d.tip));
    mask(p,()=>{
      shape('M10-20Q77 74 69 108L75 100Q83 136 105 150L45 197L-12 79Z','#4d2b253d',null);
      shape('M19-29Q72 18 86 83L89 73Q97 94 98 120Q115 32 64-21Z','#fff2c51f',null);
      speckle(4,-17,120,201,210);
      for(let i=0;i<50;i++){
        const x=rnd()*95+22,y=rnd()*164;
        if(curly) at(x,y,rnd()*TAU,1,1,()=>line('M-5-2Q5-11 11 2Q13 10 4 10',rnd()>.5?'#fff1c138':'#381e244b',1.4));
        else tuft(x,y,-.13+(.5-rnd())*.52,8+rnd()*22,rnd()>.5?'#fff0bd59':'#582e2a37',2)
      }
    });
    line('M25 21Q50 56 52 99M52 116Q53 128 60 138','#53291c6b',2.1);
    line('M47-9Q67-2 83 35M88 47L93 61','#ffecad84',3);
    grain()
  }
  function paintPaw(id){
    const d=dogs[id];
    const p=pencil('M-48 0Q-48-34-11-39Q39-45 48-5Q56 28 25 29Q10 39-5 33Q-22 38-32 28Q-53 24-48 0Z',grad(-32,66,d.lit,d.bib,'#f8e0b9'));
    mask(p,()=>speckle(-48,-38,97,74,95));
    line('M-25 7Q-36 23-25 32M2 10Q-5 25 1 34M26 7Q32 18 24 29','#985c3dbd',1.8);
    tuft(-21,-20,-.28,11,'#b9784859');
    grain()
  }
  function paintBody(id){
    const d=dogs[id];
    pencil('M-129 188Q-157 122-95 55L88 42Q157 124 126 188Q50 220-129 188Z',grad(85,101,d.shade,d.coat));
    shape('M-83 92L-85 126L-90 121Q-93 153-59 171L-70 171Q0 235 74 165L67 164Q100 151 94 110L80 124L83 83Z',grad(107,83,'#d3a676',d.bib),null);
    mirror(()=>{tuft(111,123,.45,20,'#9a562948');tuft(59,160,.84,16,'#995b3d44')});
    grain()
  }
  function paintTail(id){
    const d=dogs[id];
    pencil('M-25 16Q-42-36 6-62Q59-92 39-143Q89-119 83-64Q85-22 25 11Z',grad(-143,145,d.lit,d.coat,d.shade));
    shape('M12-66Q58-99 40-141Q78-117 80-79L70-84L67-73Q56-79 49-69L46-78Z',d.bib,null);
    tuft(45,-38,1,20,'#8d512059');grain()
  }
  function face(id,eyeX,eyeY,blink,smile,lick){
    mirror(side=>{
      at(66,-5,0,1,1,()=>{
        if(blink>.68){
          line('M-17 3Q-3-14 17 0',dark,5);
          line('M12-2L19-4',dark,2.5);
        }else{
          at(0,0,0,1,1-blink,()=>{
            oval(0,0,18,20,'#73442d40');
            oval(0,0,16,18,grad(-14,32,'#312121','#613622','#b77540'),dark,1.8);
            oval(eyeX*side,eyeY-2,12,13,'#392524');
            line('M-14-9Q-6-23 11-14Q15-12 18-14',dark,3);
            dot(-5*side+eyeX,eyeY-7,5.6,'#fffff9');
            dot(5*side+eyeX,eyeY+5,2.6,'#fff3d6');
            line('M-6 13Q0 16 6 12','#f2aa6b',2.1)
          })
        }
      })
    });
    at(0,51,0,1,1,()=>{
      if(smile>.12){
        at(0,0,0,1,.75+smile*.25,()=>{
          shape('M-25 5Q-6 15 0 1Q14 15 26 5Q21 41 0 40Q-18 39-25 5Z','#6f3e36',dark,1.7);
          at(0,14,0,1,.68+.32*smile,()=>{
            shape('M-16 6Q-5-1 0 3Q6-1 16 6Q19 33 1 34Q-21 32-16 6Z',grad(4,28,'#df7275','#fc9c95'),'#8e5247',1.6);
            line('M0 5Q-1 10 0 16','#c35354',1.6);
            line('M-10 24L-8 26','#ffd5ac',2.8)
          })
        })
      }
      mirror(()=>line('M0 0Q16 17 32 2',dark,3.35));
      line('M0-14V1',dark,3.5);
    });
    at(0,28,0,1+lick*.1,1,()=>{
      shape('M-22-3C-23-19 22-17 22-4Q21 11 1 15Q-18 12-22-3Z',grad(-14,26,'#745149','#3d2c29'),dark,2);
      oval(-7,-7,7,2.8,'#f9e4d3ca',null,0,-.2);
      dot(4,-8,1.7,'#f6d7c7');
      if(lick>.1)at(4,26,.34,1,lick,()=>shape('M-5 0Q-29-39 2-37Q14-34 10-18Q9-4 18 6Z','#f7938e','#8e5247',1.7));
    })
  }
  // Bath, suds and tools
  function soap(x,y,r){
    oval(x,y,r,r,glow(x-r*.24,y-r*.39,r*1.45,'#ffffff','#fffef6','#d8eceb','#a3d1d2'),'#83aeb1',1.1);
    oval(x-r*.38,y-r*.47,r*.31,r*.18,'white',null,0,-.6);
    dot(x+r*.36,y+r*.39,r*.1,'#fff')
  }
  function bubble(x,y,r){
    const p=oval(x,y,r,r,glow(x-r*.15,y-r*.17,r*1.2,'#f5fef938','#ddfffb41','#92dbe990'),'#77b6bd',1);
    mask(p,()=>{
      oval(x+r*.22,y+r*.78,r*.68,r*.16,'#ffe5debc',null,0,-.2);
      oval(x-r*.35,y-r*.54,r*.34,r*.14,'#fff',null,0,-.6);
      dot(x+r*.17,y-r*.71,r*.09,'#fff');
    })
  }
  function suds(){
    for(const [x,y,r] of [[-14,-5,13],[8,-9,16],[-21,7,10],[-5,4,18],[16,5,12],[25,-7,5],[-23,-15,5]])soap(x,y,r)
  }
  const foam=layer(68,58,34,29,suds);
  const bath=layer(570,221,285,0,()=>{
    oval(-10,194,235,16,'#83572a19');oval(0,191,208,12,'#80573528');
    mirror(()=>{
      shape('M137 144L166 147L177 187Q174 197 150 193Z',grad(146,42,'#a47247','#deb57e'),ink,1.8);
    });
    pencil('M-235 51Q-222 147-169 169Q-55 198 164 170Q221 157 235 51Z',grad(69,110,'#70ada8','#a9d8cc','#bee4d5','#75b6ad'),'#5a8278',2.3);
    shape('M-218 87Q-213 138-170 156Q-25 182 154 158Q-45 173-161 144Q-196 134-218 87Z','#fffdea65',null);
    line('M-209 117Q-192 159-130 161M-121 162L-109 163','#ffffecaa',2.4);
    line('M-228 74Q9 104 228 73','#47857874',5);
    pencil('M-239 33C-257 30-264 68-238 71Q-2 100 240 70C264 65 257 33 240 33Z',grad(40,39,'#ffffee','#f6ffec','#c0e6d5'),'#658e7f',2.3);
    line('M-233 48Q-10 72 229 47','#97c7b5',1.5);
    pawprint(0,134,1.57,'#62a89d');pawprint(0,132,1.52,'#fff8dc');
    mirror(()=>{
      line('M54 131Q99 134 152 126','#629e93',1.5);
      line('M51 128Q100 130 151 123','#e5f6dc',1.45)
    });
    for(let i=0;i<19;i++){
      const x=-225+i*25;
      soap(x,37+rnd()*7,13+rnd()*14);
      if(i%2===0)soap(x+14,49+rnd()*4,9+rnd()*7)
    }
    grain()
  });
  const towel=layer(541,143,270,0,()=>{
    oval(-3,116,236,12,'#8057351f');
    pencil('M-227 50Q-210 29-122 24L180 26Q235 30 232 71Q245 114 184 118Q-148 128-216 109Q-243 98-227 50Z',grad(44,72,'#c5dfd4','#8dbfaf','#7faea2'),'#708b7b',2);
    line('M-218 87Q-168 108 196 99Q225 95 227 75','#598e7d',1.5);
    line('M-213 92Q-154 112 199 103','#e0ebcf',1.8);
    oval(0,69,190,32,'#628e7c47');
    mirror(()=>line('M160 74Q180 93 170 119M176 70Q194 90 187 116','#fff0c4',5));
    grain()
  });
  function duck(x,y,r){
    at(x,y,r,1,1,()=>{
      pencil('M-28-8Q-54-36-28-49C-11-61 10-42 5-23L2-14Q17-9 37-21Q44 2 26 16Q6 32-24 18Q-46 6-28-8Z',grad(-39,62,'#ffe877','#ffc352','#e89b39'),'#ae6934',1.7);
      shape('M-35-29Q-58-27-46-19Q-33-11-27-23Z','#f39451','#a76639',1.5);
      dot(-21,-32,4,dark);dot(-22,-33,1.3,'#fffdf0');
      oval(-12,-22,6,3,'#ee9760');
      shape('M-8 1Q-1-11 22-5Q26 5 9 10Q-5 14-8 1','#ffd758','#d69843',1.5);
      line('M-26-44Q-17-51-9-46','#fff3ad',3)
    })
  }
  const mud=layer(92,70,46,35,()=>{
    shape('M-21 7Q-37-2-23-11Q-21-27-6-20Q9-26 11-13Q35-16 26 3Q29 18 5 14Q-13 22-21 7',grad(-17,37,'#b38657','#8f613d'),'#825737',1.3);
    dot(-33,10,6,'#926239');dot(22,22,4,'#95613f');dot(33,-16,5,'#bc8658');
    dot(-31,-17,2.6,'#855532');dot(34,3,2,'#906040');
    line('M-17-10Q-11-15-3-13M9 9L16 7','#e9bd899c',2.7);
    speckle(-22,-12,40,25,46);grain()
  });
  function drop(x,y,r){
    at(x,y,.04,r/10,r/10,()=>{
      shape('M0-16Q-17 4-5 9Q6 14 9 3Q8-3 0-16',grad(-9,19,'#c0e6eac9','#71b9cd','#cfeced'),'#568d9e',1.2);
      oval(-3,0,1.7,4,'white',null,0,.24);
    })
  }
  function sponge(){
    const path='M-34-16Q-25-31-7-23Q11-33 21-23Q40-23 36-4Q45 12 29 20Q24 29 6 24Q-9 30-22 21Q-39 21-35 6Q-45-1-34-16Z';
    at(0,7,0,1,1,()=>pencil(path,'#e8a14a','#a97138',2.5));
    pencil(path,grad(-19,42,'#ffe794','#ffce55'),'#b87a34',1.8);
    for(const [x,y,r] of [[-28,3,3],[-17,-14,4],[-4,-5,3],[14,-17,3],[16,8,4],[28,-2,3],[-4,18,2.5],[-14,7,5],[26,15,2]]){
      dot(x,y+1,r+.3,'#fff2a7');dot(x,y,r,'#e5a145')
    }
    soap(19,-22,9);soap(28,-16,5);soap(-26,21,6)
  }
  function shower(){
    shape('M-6-15Q0-33 29-32L66-27Q75-25 72-10Q69-4 53-7L23-11Q15-12 11-4Z',grad(-31,26,'#fff4cd','#f3ac69'),'#a46746',2.3);
    pencil('M-31-1Q-23-29-4-25Q21-27 31 0Z',grad(-27,28,'#fffdf1','#92cfc9'),'#547f7e',2.1);
    oval(0,2,34,11,'#ecf8ee','#578178',2);
    oval(0,2,27,7,'#93beb6','#648d86',1.3);
    for(let i=-3;i<=3;i++){dot(i*6.8,1,1.85,'#497474');dot(i*6.8,5-Math.abs(i)*.6,1.1,'#497474')}
    line('M-16-14Q-10-21-3-20M36-24L58-21','#fffcde',3.7)
  }
  function dryer(){
    pencil('M-3 9L17 6L24 47Q22 56 6 53Z',grad(10,41,'#da8066','#f3aa85'));
    shape('M-29-14L-56-19L-58 15L-30 13Z',grad(-19,32,'#c3e6d4','#739d92'));
    pencil('M-36-16Q-21-16 6-24C56-36 63 34 8 25Q-21 18-36 16Z',grad(-23,49,'#ffc09e','#f5967c','#d5745e'));
    oval(17,-1,20,20,'#ffddad',ink,1.7);
    oval(17,-1,15,15,'#b66355',ink,1.6);
    for(let i=-2;i<=2;i++)oval(17+i*5,-1,1.2,13-i*i,'#ffd3a4');
    line('M-28-10L-7-14M9 32L11 38','#fff0d2',3.8)
  }
  function scarf(id){
    const [lit,shade]=swatches[id];
    shape('M66-8Q102-42 124-28Q127-4 87 2Q111 10 116 32Q83 35 70 12Z',lit,ink,2.2);
    const p=pencil('M-96-24Q-1-4 94-26Q106-4 90 11Q31 51 6 73Q-2 79-11 72L-92 13Q-103-3-96-24Z',grad(-17,89,shade,lit,lit,shade),ink,2.4);
    mask(p,()=>{
      if(id===0||id===2){
        for(let y=0;y<4;y++)for(let x=-4;x<4;x++){
          const cx=x*25+12*(y%2),cy=y*19;
          if(id===0)dot(cx,cy,3.7,'#fff6dfcc');else at(cx,cy,0,.52,.52,()=>sparkle(0,0,8))
        }
      }else{
        for(let i=-5;i<=5;i++)at(i*22,0,id===1?.47:0,1,1,()=>{
          line('M0-78V104','#fff3d8a8',7);
          if(id===3)at(0,i*14,0,1,1,()=>line('M-12 0H12','#fff1d282',6))
        })
      }
      c.setLineDash([6,5]);line('M-90 4L-1 67L90 3','#fffbed',2.7);c.setLineDash([]);
      line('M-85-11Q-5 3 89-14','#7b413367',2)
    });
    if(id===0)flower(0,24,17);
    if(id===1)heart(0,24,15);
    if(id===2)sparkle(0,24,17);
    if(id===3)pawprint(0,24,1,'#9a582f')
  }
  function clip(id){
    if(id===0) flower(0,0,28);
    if(id===1){
      mirror(()=>{
        pencil('M0-6Q25-33 34-20Q45 2 31 19Q23 22 2 6Z',grad(-24,40,'#f99087','#da5f60'),ink,2);
        line('M5 0L21-6M4 2L16 6','#a04a41',1.6);
        dot(27,-11,3,'#ffded0');dot(25,9,2.4,'#ffded0')
      });
      oval(0,0,9,13,'#ffc17e',ink,2);
    }
    if(id===2){
      shape('M-14 8Q-2-6 4-24Q9-4 16 6',null,'#628054',3.6);
      shape('M4-21Q18-36 31-24Q21-9 4-21','#83ad72','#587349',1.7);
      mirror(()=>{dot(15,11,15,'#aa4b43');dot(15,10,13,'#ee7363');dot(12,4,3.5,'#fff0cd')})
    }
    if(id===3){
      pencil('M-27 17L-36-20L-14-6L0-26L13-6L34-20L28 17Q0 24-27 17Z',grad(-18,35,'#ffe573','#e89732'));
      line('M-24 10Q0 14 23 10','#fff4b5',3);
      for(const x of [-35,0,34])oval(x,x===0?-26:-20,5,5,'#ffdc67',ink,1.5);
      heart(0,1,7)
    }
  }
  const kit=dogs.map((_,id)=>{
    seed=234+id;
    return {
      head:layer(356,307,178,158,()=>paintHead(id)),
      ear:layer(190,315,47,100,()=>paintEar(id)),
      paw:layer(112,90,56,46,()=>paintPaw(id)),
      body:layer(320,185,160,-32,()=>paintBody(id)),
      tail:layer(156,182,51,151,()=>paintTail(id))
    }
  });
  // Local target coordinates stay in the same space as the rotating head.
  function spots(id){
    const a=[[0,-105,1],[-57,-91,.6],[56,-87,.88],[-102,-55,0],[101,-49,.71],[0,-47,0],
      [-114,6,.74],[109,11,0],[-87,72,0],[84,74,.66],[0,104,0]];
    for(const side of [-1,1]){
      a.push([side*153,-71,.83]);
      if(id===1)a.push([side*176,-122,side<0?.52:0]);
      else a.push([side*185,-14,0],[side*182,45,side>0?.87:.46])
    }
    return a;
  }
  function fringe(id,tuft){
    const d=dogs[id], up=tuft===2;
    at(0,id===2?-120:-110,0,tuft===1?-1:1,1,()=>{
      const outline=up?'M-38 2Q-55-20-42-48Q-33-33-24-33Q-30-57-9-68Q-7-48 5-45Q9-58 27-60Q16-42 30-31L41-40Q46-12 32 4Q-4 27-38 2Z':
        'M-48 4Q-62-30-24-44Q11-54 44-58L34-44Q46-42 74-54Q70-27 42-11L58-12Q36 20-5 14Q-24 28-48 4Z';
      shape(outline,grad(-52,26,d.lit,d.coat,d.shade),ink,2.1);
      line(up?'M-24 0Q-36-11-39-28M-3-6Q-16-24-11-48M15 0Q28-12 18-30':
        'M-35-11Q-24-29 11-33M-13-5Q30-11 50-30M4 4Q21 5 30 0',d.lit,4);
      line(up?'M-14 9Q-20 3-22-9M7 6Q0-7 4-21':'M-44-1Q-42-12-32-19M-26 6Q-1 5 10-5',d.shade,2);
    });
  }
  function portrait(id,m){
    const art=kit[id], base=id===1?-71:-83;
    mirror(side=>at(98,base,m.ear(side),1,1,()=>art.ear.draw()));
    art.head.draw();
    if([1,2,3].includes(m.tuft))fringe(id,m.tuft);
    face(id,m.ex,m.ey,m.close,m.smile,m.lick);
    if(m.clip>=0)at(99,-84,.32,m.clip===1?1.17:1.34,m.clip===1?1.17:1.34,()=>clip(m.clip));
  }
  const neutral={ear:()=>0,ex:0,ey:0,close:0,smile:1,lick:0,clip:-1};
  function button(canvas,type,i,progress){
    use(canvas,100,()=>{
      if(type==='dog'){
        const size=i===1?.208:.213;
        at(50,44,i%2?.07:-.07,size,size,()=>portrait(i,neutral));
      }else if(type==='scarf')at(50,41,0,.38,.48,()=>scarf(i));
      else if(type==='clip')at(50,50,-.1,1.19,1.19,()=>clip(i));
      else{
        if(progress>=0){
          dot(50,50,45,'#e5eedc');
          const p=new Path2D();p.arc(50,50,45,-Math.PI/2,TAU*progress-Math.PI/2);
          line(p,'#698763',3.8);
        }
        if(i===0)at(49,52,-.28,.88,.88,sponge);
        if(i===1)at(42,53,-.17,.79,.79,()=>{
          shower();for(let i=-1;i<=1;i++)drop(i*17,25+5*i,5)
        });
        if(i===2)at(56,42,-.18,.75,.75,dryer);
        if(i===3)at(48,42,.06,.368,.49,()=>scarf(0));
        if(progress===1){
          dot(81,79,17,'#648363');
          line('M72 79L79 86L90 72','#fffdf1',4.1)
        }
      }
    })
  }
  function tool(step,x,y,t,cue,right){
    if(step===0){
      at(x,y,-.28+.21*Math.sin(t*.012),1.04,1.04,sponge);
      return
    }
    const side=right?1:-1;
    if(step===1){
      const dy=Math.min(105,Math.max(y-44,46)),dx=dy*.56;
      at(x,y,0,side,1,()=>{
        for(let i=-3;i<=3;i++){
          const p=new Path2D();p.moveTo(dx+i*7,-dy);p.quadraticCurveTo(dx*.38+i*10,-dy*.55,i*12,5);
          line(p,'#8acedd96',3.7);
          c.setLineDash([7,19]);c.lineDashOffset=-(t*.21%26);
          line(p,'#fcffffd9',2);c.setLineDash([]);c.lineDashOffset=0;
        }
        at(dx,-dy,.21,1.04,1.04,shower)
      });
    }else{
      at(x,y,0,side,1,()=>{
        c.setLineDash([33,12]);c.lineDashOffset=-(t*.34%45);
        line('M85-26Q32-22 8-3T-34 0M91-14Q66-12 32 8T-15 20M85-36Q36-29 20-22T-35-25','#fffceddd',3.8);
        c.setLineDash([]);c.lineDashOffset=0;
        at(143,-46,-.24,1.1,1.1,dryer)
      })
    }
  }
  function local(step,spots,q,t){
    spots.forEach(([x,y,size],i)=>{
      const lather=step===0?q[i]:1, wash=step===1?q[i]:0;
      const wet=step===1?wash:step===2?1-q[i]:0;
      if(wet>.015){
        fade(wet,()=>{
          c.save();c.globalCompositeOperation='source-atop';
          dot(x,y,48,glow(x,y,48,'#41677753','#42657930','#42657800'));
          c.restore();
          at(x-9,y-10,.12,1,1,()=>{
            line('M-8-8Q-7 6-1 12M0-9Q-1 1 4 8M7-3L10 3','#75939671',2);
            line('M-13-7L-9 4M2-11L4-3','#fffde592',2.3)
          })
        });
        drop(x+5,y+1+Math.sin(i+t*.004)*4,wet*(8+i%4));
        drop(x-13,y+9,4.6*wet)
      }
      if(step===2){
        if(q[i]>.53&&i!==10)fade((q[i]-.53)*1.85,()=>{
          at(x,y,x<0?-.5:.5,1,1,()=>{
            line('M-11-3Q-10-10-7-14M-6-3Q-5-8 0-13M-2 1L6-7','#fff9d69e',2.1);
            line('M1 3L8-3M-7-11L-5-15','#9a603e6b',1.1)
          })
        });
        return;
      }
      if(size>0&&wash<.99){
        fade((1-wash)*(1-.46*lather),()=>at(x,y,i*1.714,size,size,()=>mud.draw()))
      }
      if(lather>.01&&wash<.99){
        const k=Math.sqrt(lather*(1-wash))*(i===10?.66:1.11+i%3*.16);
        at(x,y-4*lather,Math.sin(i)*.65,(i%2?-k:k),k,()=>foam.draw());
        if(k>.99&&i%2===0)bubble(x-28,y-14,k*8);
      }
    })
  }
  function scene(s,t,picture=false){
    const {id,step,q,spots,tx,ty,down,progress,stroke,pet,shake,ux,uy}=s;
    const art=kit[id],clean=step>=3,rinse=step===1,drying=step===2;
    const wet=rinse?progress:drying?1-progress:0, fluff=clean?1:drying?progress:0;
    const blink=picture?0:Math.max(0,1-Math.abs(t%3920-(650+id*480))/105);
    const headY=clean?198:220;
    const love=pet*(ty<headY+52?1:0);
    const wag=(clean?.34:.11)+stroke*.24;
    const shiver=Math.sin(t*.055)*shake;
    const lift=picture&&s.pose===3?.96:clean?Math.max(0,pet*(ty>340?1:0)):0;
    const mouseSide=tx<300?-1:1;
    const breathing=picture?0:Math.sin(t*.0032);
    const angle=(picture?[.055,-.07,.09,-.08][id]:.018*breathing+ux*.04+mouseSide*love*.155+shiver*.085);
    const scale=1+fluff*.067-wet*.038;
    c.save();c.translate(300,headY);
    if(!clean)oval(0,140,251,50,'#c9ece5','#72a698',2.1);
    else towel.draw(0,179);
    at(128,171,Math.sin(t*.009+id)*wag+(clean?-.08:.11),1,1,()=>art.tail.draw());
    art.body.draw(0,clean?42:0);
    if(!clean){
      bath.draw(0,85);
      duck(-207,116+breathing*3,-.18+breathing*.075);
      at(-209,145,-.16,.81,.72,()=>foam.draw());
      at(189,141,.08,1,.9,()=>foam.draw());
      if(step<2){
        for(const [x,y,r] of [[-241,-103,17],[-219,-138,7],[218,-136,12],[249,-108,22],[255,-68,7]]){
          bubble(x+Math.sin(t*.0018+x)*4,y+Math.sin(t*.002+y)*7,r)
        }
      }
    }
    mirror(side=>{
      const up=side===mouseSide?lift:0;
      const px=clean?112:120, py=clean?224:161;
      oval(px,py+24,47,13,'#66412028');
      at(px+up*17,py-up*46,clean?-.09-up*.44:.14,1,1,()=>art.paw.draw())
    });
    if(clean)at(0,151,-.045,1.06,1.1,()=>scarf(s.scarf));
    const blinkTouch=Math.max(love,stroke*(Math.hypot(tx-300,ty-headY)<86?.96:0),shake);
    const isNose=Math.hypot(tx-300,ty-headY-29)<43;
    const lick=picture&&s.pose===2?.88:clean&&isNose?Math.sin(pet*3.14):0;
    at(ux*5+shiver*5,uy*4+breathing*2.7+love*6+wet*5-stroke*2,angle,scale,scale-stroke*.018,()=>{
      portrait(id,{
        ear:side=>.02*breathing+shiver*.21*side+.02-fluff*.058+Math.sin(t*.018+side)*stroke*.048+
          (drying&&side===mouseSide?-.29*stroke:0)+(love&&side===mouseSide?.15*love:0),
        tuft:s.tuft,ex:ux*3,ey:uy*3,close:picture&&s.pose===1?1:Math.max(blink,blinkTouch),lick,smile:.7+breathing*.07+stroke*.24,clip:clean?s.clip:-1
      });
      if(!clean)local(step,spots,q,t);
    });
    c.restore();
    if(clean){
      if(!picture){
        sparkle(83,134+4*breathing,14);sparkle(506,112+breathing*5,9);
        sparkle(525,137,15);
      }else{
        heart(102,96,18);sparkle(495,101,14)
      }
    }else if(down||s.cue){
      const point=down?[tx,ty]:s.cue;
      const x=point[0]+(down?0:Math.sin(t*.005)*10), y=point[1]+(down?0:Math.cos(t*.006)*4);
      const right=x<(step===2?300:412);
      if(!down)fade(.73,()=>oval(x,y,37+breathing*4,37+breathing*4,null,'#ffffe9',3));
      tool(step,x,y,t,!down,right)
    }
    if(!picture)for(const p of s.bits){
      const f=Math.min(1,p.life*4);
      fade(f,()=>{
        const r=p.r*(1-Math.pow(1-f,3));
        if(p.kind==='bubble')bubble(p.x,p.y,r);
        if(p.kind==='heart')heart(p.x,p.y,r);
        if(p.kind==='star')sparkle(p.x,p.y,r);
        if(p.kind==='drop')drop(p.x,p.y,r)
      })
    }
  }
  function draw(canvas,state,t){use(canvas,600,()=>scene(state,t))}
  function photo(canvas,record){
    use(canvas,600,()=>{
      c.fillStyle=['#ffeddd','#e7f1e6','#fcf0d7','#e7eff2'][record.id];c.fillRect(0,0,600,600);
      at(0,57,0,1,1,()=>scene({...record,step:4,tx:300,ty:0,ux:0,uy:0,pet:0,stroke:0,shake:0},0,true));
      grain();
    })
  }
  return {draw,photo,button,spots};
})();
