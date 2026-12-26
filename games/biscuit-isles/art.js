/* Small original pencil drawings, in a 120-unit coordinate system. The
   sprites are painted once at high resolution and shared by the game and HUD. */
(function () {
  'use strict';
  let g, seed;
  const rand = () => ((seed = Math.imul(seed,1664525)+1013904223 >>> 0)/4294967296);
  const ink='#754933', cream='#fff8e6';
  function pen(path,fill,line=ink,width=1.65) {
    const p = typeof path==='string' ? new Path2D(path) : path;
    if(fill){g.fillStyle=fill;g.fill(p);}
    if(line){g.lineWidth=width;g.strokeStyle=line;g.stroke(p);}
    return p;
  }
  const mark = (d,c=ink,w=1.3) => pen(d,null,c,w);
  function oval(x,y,rx,ry,c,line=null,w=1.1,angle=0) {
    const p = new Path2D();
    p.ellipse(x,y,rx,ry,angle,0,Math.PI*2);
    pen(p,c,line,w);
  }
  function wash(x,y,r,...colors) {
    const gradient=g.createRadialGradient(x,y,1,x,y,r);
    colors.forEach((c,i)=>gradient.addColorStop(i/(colors.length-1),c));
    return gradient;
  }
  function shade(y,h,...colors) {
    const gradient=g.createLinearGradient(0,y,0,h);
    colors.forEach((c,i)=>gradient.addColorStop(i/(colors.length-1),c));
    return gradient;
  }
  function clip(path,draw) {g.save();g.clip(path);draw();g.restore();}
  function sketch(draw,variant=1,scale=3) {
    seed=variant+43;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=120*scale;
    g=canvas.getContext('2d');g.scale(scale,scale);
    g.lineJoin=g.lineCap='round';
    draw();
    // Grain and very slight edge variation, stable between animation frames.
    const n=canvas.width,p=g.getImageData(0,0,n,n),data=p.data;
    const old=data.slice();
    for(let y=1;y<n-1;y++) for(let x=1;x<n-1;x++){
      const i=4*(y*n+x);
      const j=i+(rand()<.36?(rand()<.5?4:n*4)*(rand()<.5?1:-1):0);
      if(!old[i+3]&&!old[j+3])continue;
      const dust=18*(rand()+rand()-1)+2*Math.sin(x*.36+y*.42);
      for(let c=0;c<3;c++)data[i+c]=(old[i+c]*.58+old[j+c]*.42)+dust;
      data[i+3]=old[i+3]*.58+old[j+3]*.42;
    }
    g.putImageData(p,0,0);
    return canvas;
  }
  function eye(x,y,r,blink) {
    if(blink) {mark(`M${x-r-1} ${y+1} q${r+1} -3 ${2*r+2} 0`,'#573925',2.4);return;}
    oval(x,y,r,1.35*r,'#4c3126');oval(x-.8,y-1.45,.94,1.1,'#fff9e7');
  }
  function cheeks(x,y,r) {
    oval(x,y,r,r*.7,wash(x,y,r,'#f57d63b5','#fda98255','#ee926600'));
    for(let i=-1;i<2;i++)mark(`M${x+i*3} ${y-1.3}l-1.1 2.8`,'#d8795bab',1);
  }
  function bunny(blink) {
    const fur=wash(66,46,40,'#fffef4','#fffbed','#f5e1c8');
    pen('M36 87C27 80 17 84 17 92Q13 100 21 102C25 109 38 104 41 98Z',shade(86,103,'#fffdf3','#ead4b9'));
    mark('M19 94 Q20 88 25 88 M26 103l3 -1','#c8996b',.9);
    pen('M46 74 Q34 79 33 95C31 108 45 111 60 109C81 112 86 96 74 78Z',shade(73,109,'#d1af8e','#fff8e8','#efd4b6'));
    pen('M70 101C76 96 89 101 86 108Q85 113 69 112L64 109',cream);
    mark('M78 111q1 -4 3 -4M73 112q1 -4 3 -4','#ba865f',1);
    pen('M44 93 Q31 95 35 106C37 112 44 112 50 112C56 119 71 114 66 107Q64 103 56 104Q57 99 54 97',shade(93,113,'#fffef5','#f7e6cd'));
    mark('M61 113Q61 110 63 109 M56 114Q55 111 57 109','#bc8962',1);
    pen('M76 85 C86 75 95 83 90 90Q88 96 78 97',cream);
    const green=shade(65,91,'#a5d2a6','#4c9b80','#307966');
    pen('M48 77C37 67 19 67 9 72L17 77L12 82Q30 77 40 84L43 79',green,'#466650',1.5);
    pen('M38 78 Q24 77 19 90L29 87L31 92 Q40 87 43 81',green,'#42604e',1.45);
    mark('M18 73Q30 72 36 76M32 82l-5 3','#d9dfaa',1);
    pen('M46 68C36 71 34 78 43 83Q56 91 66 89L73 94L81 82Q86 74 78 71Z',green,'#465d45');
    mark('M45 80 Q58 87 68 85 M69 89L73 91L79 83','#e5dfaa',1.2);
    pen('M40 42C22 37 10 13 22 9Q34 4 49 35',shade(12,43,'#fffdf1','#f0d9bd'));
    pen('M39 36C25 30 19 13 24 14Q33 13 45 36',shade(16,36,'#efad99','#ffd4be'),null);
    pen('M53 34C48 12 60 -1 68 5C79 13 66 32 64 39',cream);
    pen('M57 32C55 19 62 6 66 10C71 16 65 24 61 33',shade(11,32,'#f3ad9c','#ffd8be'),null);
    mark('M24 11L29 13M56 14l2 -4M54 20l1 -3','#c89c7a',.8);
    const head=pen('M49 33Q57 28 68 31L66 28Q76 28 82 34C93 39 93 50 98 55C109 64 99 74 91 77C79 84 51 83 39 75C29 69 27 60 31 50L27 52Q28 44 36 40L33 39Q39 33 49 33Z',fur);
    clip(head,()=>{
      pen('M27 54Q29 76 69 78 Q96 80 106 60 L101 89L23 86Z','#ebc39d68',null);
      cheeks(54,64,10);cheeks(94,62,7);
    });
    mark('M39 43L42 41M36 49L40 46M40 70l4 2 M72 33l3 1','#d0a477',1);
    mark('M55 48q3 -3 6 -2 M83 44q3 -1 5 1','#946247',1.55);
    eye(61,57,3.45,blink);eye(87,54,2.95,blink);
    pen('M73 60 Q77 58 80 60 Q78 64 76 64Q74 63 73 60Z','#bb7061','#875744',1.05);
    mark('M76 64Q76 69 71 67M76 64Q79 68 82 65','#714432',1.5);
    mark('M43 60l-10 -2 M44 64l-12 1 M96 57l7 -3 M98 61l8 0','#ac744f',1);
    pen('M50 87C51 97 63 104 68 97Q71 91 61 88',shade(87,99,'#fffef4','#f5dfc5'));
    mark('M65 97l-1 -3M61 98l-1 -3','#b68d6a',1);
  }
  function fox(blink) {
    const gold=wash(65,31,57,'#ffcf80','#f7a550','#df7136');
    const tail=pen('M45 100 C15 115 -2 90 11 59 Q12 69 20 66L19 61Q35 66 31 80Q40 76 47 86Z',shade(65,102,'#f5ac58','#ee8b40','#cb572b'));
    clip(tail,()=>pen('M6 54L33 64L28 80L23 74L20 81L16 77L12 85L5 82Z',cream,null));
    mark('M13 88q3 6 9 8 M13 73l1 3M22 91l3 2','#c78b50',1);
    pen('M48 70Q30 80 34 99C33 114 76 112 80 102Q86 89 76 74Z',gold);
    pen('M55 85Q51 105 66 109Q78 110 80 96L75 82Z',cream,null);
    pen('M65 105C72 98 87 99 87 107Q87 113 68 112L63 109',shade(102,112,'#ad6740','#724534'));
    pen('M46 93C32 92 29 110 48 111Q53 117 63 113C71 110 62 102 56 104Q55 98 52 97',gold);
    pen('M48 111Q49 103 56 104C64 101 73 114 58 114Q50 114 48 111Z','#724537','#764834',1);
    mark('M58 112l1 -3M62 111l0 -2M81 110l1 -3','#c08a64',.95);
    pen('M75 84C87 78 94 84 88 92L80 96','#80503a');
    pen('M42 72Q32 79 44 84L66 89L75 95L81 79',shade(75,95,'#ffdf86','#edac35'),'#a1692c');
    mark('M45 80Q63 87 75 82M67 86L75 91','#fff4b1',1.65);
    pen('M29 48 Q20 23 25 9 Q48 14 54 33Z',shade(9,42,'#713d2c','#c46233','#f7a14d'));
    pen('M31 43Q26 29 30 20Q45 26 47 37',shade(22,44,'#ffc092','#f9deb6'),'#945032',1.3);
    pen('M71 30Q79 10 96 7 Q102 31 91 49Z',shade(8,40,'#673e2d','#bb552b','#ed8745'));
    pen('M78 32 Q84 18 92 17 Q95 28 89 39','#ffcc9d','#834835',1.25);
    const face=pen('M32 38Q44 26 58 26L54 23Q63 22 68 26L69 23C92 28 91 49 104 54L100 56L107 61Q102 68 95 71L99 71C76 87 42 84 23 65L27 64L18 60Q25 55 26 48L23 49Q24 43 32 38Z',gold);
    clip(face,()=>{
      pen('M12 55Q38 53 62 67Q71 62 77 62Q89 52 108 55L110 77L60 86L18 76Z',shade(54,81,'#fffdee','#fff3d5','#edcba5'),null);
      pen('M69 52Q70 59 57 66L91 65Q77 60 77 52Q74 47 69 52','#fff4db',null);
      cheeks(45,60,9);cheeks(94,58,7);
    });
    mark('M32 43l4 -4M36 46l4 -4M37 67l4 2M31 64l4 2M88 38l2 4M49 31l5 -2','#c47a42',1.05);
    mark('M52 43q4 -2 7 0 M81 41q4 -2 6 1','#fff4c7',2.8);
    eye(57,53,3.45,blink);eye(86,51,3.05,blink);
    pen('M68 60Q72 57 78 59Q77 63 73 64Q70 64 68 60Z','#553126','#633c2d',1);
    mark('M73 64Q73 70 66 68 M73 65Q76 70 80 66','#713c29',1.5);
    mark('M46 86C47 94 54 102 62 98Q68 95 60 88','#754933',2);
    pen('M47 87Q51 103 62 98Q68 94 60 88','#f19343',null);
    pen('M53 95Q57 89 63 91Q68 98 60 99Q56 99 53 95Z','#784532','#754933',1);
  }
  function biscuit(cocoa,variant) {
    const bevel=new Path2D();
    bevel.moveTo(16,6);
    for(let edge=0;edge<4;edge++) {
      const turn=(x,y)=>[[x,y],[120-y,x],[120-x,120-y],[y,120-x]][edge];
      for(let i=0;i<5;i++){
        const x=16+i*17.6;
        bevel.quadraticCurveTo(...turn(x+8,1+rand()*1.8),...turn(x+17.6,6));
      }
      bevel.quadraticCurveTo(...turn(115,5),...turn(114,16));
    }
    bevel.closePath();
    g.save();g.translate(0,-1);g.scale(1,.94);
    g.save();g.translate(0,7);
    pen(bevel,shade(75,115,'#e5a556','#c9803e'),'#996237',1.55);
    g.restore();
    pen(bevel,wash(53,45,75,'#ffdda0','#fed597','#f4b970','#d98a45'),'#9d6337',1.55);
    clip(bevel,()=>{
      for(let i=0;i<96;i++)oval(rand()*112+4,rand()*112+4,.24+rand()*1.35,rand()+.35,i%2?'#ad5e133d':'#ffffd560');
    });
    mark('M11 40L11 18Q11 10 18 10L101 10 M22 108L98 108Q109 109 109 96','#fff1b5ac',2);
    g.setLineDash([3,5]);
    const inset=new Path2D();inset.roundRect(15,15,90,90,9);
    mark(inset,'#cc873fae',1.7);
    g.setLineDash([]);
    for(const [x,y] of [[30,31],[89,31],[31,89],[89,89],[60,60]]){
      oval(x,y+1,3.8,3.5,'#ffebaa');oval(x+.1,y,3.45,3.4,shade(y-2,y+2,'#ad682f','#eeb465'));
    }
    if(cocoa) {
      const base=new Path2D();base.roundRect(14,14,92,92,11);
      pen(base,'#643621','#a06837',1.4);
      for(let j=0;j<4;j++){
        g.save();g.translate(17+44*(j%2),17+44*Math.floor(j/2));
        const sq=new Path2D();sq.roundRect(0,0,42,42,5);
        pen(sq,shade(0,40,'#b6774f','#965538','#633722'),'#583224',1.5);
        mark('M2 38L8 32 M34 33L40 39 M3 4L9 11 M39 4L33 11','#6c3b25',1.3);
        const f=new Path2D();f.roundRect(6,7,30,28,4);
        pen(f,shade(7,35,'#965737','#ae6842'),'#74432a',1.1);
        mark('M3 10Q2 4 7 3L32 3 M10 34L30 34','#f6b97f94',1.65);g.restore();
      }
    }
    g.restore();
  }
  function three() {
    g.save();g.translate(99,19);g.rotate(-.094);
    const sq=new Path2D();sq.roundRect(-18,-18,36,36,9);
    pen(sq,'#713b26','#fff6da',2.9);
    mark('M-6 -8Q1 -13 6 -9Q11 -3 -2 0Q9 -2 7 6Q4 13 -7 9','#fff8da',4.9);
    g.restore();
  }
  function arrow() {
    pen('M-22 -3 Q-19 -28 5 -25 C34 -23 34 23 2 25 Q-26 25 -22 -3','#34785f','#fffce6',2.2);
    mark('M-13 0Q1 -1 12 0 M2 -11L13 0 2 11','#fffdeb',5.1);
  }
  const actors=[bunny,fox].map((draw,i)=>[false,true].map(closed=>sketch(()=>draw(closed),i+3,4)));
  const cakes=[0,1,2,3].map(i=>sketch(()=>biscuit(i===3,i),i,3));
  const badge=sketch(three,18);
  window.Pantry={actors,cakes,badge,arrow,pen,mark,wash,oval,shade,bind(ctx){g=ctx;}};
})();