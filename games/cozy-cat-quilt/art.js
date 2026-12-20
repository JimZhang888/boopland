const BedtimeArt = (() => {
  'use strict';
  let g;
  const {local,point,N,clamp}=Quilt;
  const ink='#80573d', light='#fff7df', tau=Math.PI*2;
  function at(x,y,a,s,t,fn) {
    g.save();g.translate(x,y);g.rotate(a);g.scale(s,t);fn();g.restore();
  }
  function paint(p,fill,line,width=1.8) {
    if (fill) {g.fillStyle=fill;g.fill(p);}
    if (line) {g.strokeStyle=line;g.lineWidth=width;g.stroke(p);}
    return p;
  }
  const draw=(d,...style)=>paint(new Path2D(d),...style);
  function oval(x,y,w,h,fill,line,width,a=0){
    const p=new Path2D();p.ellipse(x,y,w,h,a,0,tau);return paint(p,fill,line,width);
  }
  function line(d,color,w){return draw(d,null,color,w);}
  function wash(x,y,r,colors) {
    const a=g.createRadialGradient(x,y,0,x,y,r);
    colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));
    return a;
  }
  function shade(y,h,...colors) {
    const a=g.createLinearGradient(0,y,0,h);
    colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a;
  }
  function shadow(x,y,w,h,a=.22) {
    at(x,y,0,w,h,()=>oval(0,0,1,1,wash(0,0,1,['rgba(103,54,21,'+a+')','rgba(119,67,31,'+a*.6+')','#72381200'])));
  }
  function clipped(path,fn){g.save();g.clip(path);fn();g.restore();}
  function stitched(p,c,w,dash=[5,6]){
    g.setLineDash(dash);paint(p,null,c,w);g.setLineDash([]);
  }
  function star(x,y,r,color) {
    at(x,y,0,r,r,()=>draw('M0 -1 Q.14 -.12 .85 0 Q.15 .17 0 1 Q-.18 .18 -.85 0 Q-.15 -.15 0 -1',color));
  }
  function bed() {
    const wood='#996342',grain='#bb794646',honey=shade(30,164,'#ffdfa3','#efb671','#cf8956');
    shadow(320,687,312,42,.29);
    for (const x of [83,557]) at(x,690,0,1,1,()=>{
      draw('M-22 -17 L-16 21 Q-2 26 17 20 L21 -23Z','#d3945c',wood,2);
      line('M-10 4L-9 18M-5 9L-5 15',grain,2);
    });
    draw('M48 177L54 91Q54 50 94 57Q155 76 222 42Q323 4 414 42Q486 76 550 57Q587 55 592 91L592 178Z',honey,wood,2.7);
    line('M62 112L65 89Q65 64 96 69Q174 84 222 54Q316 17 411 53Q478 86 547 68Q578 63 580 100','#c18b58',2.3);
    line('M69 114L70 91Q70 71 96 75Q174 90 222 60Q316 23 411 59Q478 92 547 74Q573 69 575 100','#ffe9b7',3.4);
    for(let j=0;j<5;j++)line(`M85 ${94+j*10} Q138 ${103+j*9} 242 ${70+j*11} T551 ${91+j*10}`,grain,1.3);
    // Crescent inlay on the headboard.
    at(319,78,-.27,1,1,()=>{
      draw('M3 -26C-33 -27 -34 21 -3 24Q17 26 24 7C-2 20 -15 -10 3 -26Z','#fff1b0','#be8446',2);
      star(17,-9,9,'#ffffdd');star(-40,-6,6,'#ffefbc');star(45,12,5,'#ffefbc');
    });
    draw('M42 124L597 119L602 638Q599 691 565 693Q315 702 71 692Q39 687 38 637Z',shade(633,696,'#c68d58','#f7c484','#df9c5f'),wood,2.4);
    line('M71 685Q325 692 566 685M160 679Q280 684 386 681',grain,1.6);
    for (const x of [48,592]) {
      at(x,104,0,1,1,()=>{
        draw('M-16 534Q-18 188 -15 -4L15 -5L14 548Q0 571 -16 534Z','#e5a667',wood,2.3);
        line('M-8 13L-10 525','#ffcc8b',3);
        oval(0,4,19,10,'#b87746',wood);
        oval(0,-12,23,23,wash(-7,-23,34,['#ffedbd','#fac886','#d38c53']),wood,2.3);
        line('M-15 -18Q-11 -27 -3 -27','#fff2bb',3);
      });
    }
    const mattress=draw('M47 170Q44 111 117 114Q326 109 534 115Q596 117 594 168L599 620Q606 674 546 675Q310 681 94 674Q40 673 42 616Z',shade(114,675,'#f2dfbf','#fff3d9','#f9ebd0','#eacda7'),'#ac7954',2.4);
    clipped(mattress,()=>{
      for (let x=40;x<610;x+=30) line('M'+x+' 114q-5 248 3 567','#cc975222',8);
      line('M45 617Q37 658 94 660Q343 667 554 660Q600 657 598 613','#c8a47c',2.2);
      line('M45 610Q37 651 94 653Q343 660 554 653Q600 650 598 606','#fffbe2',3);
    });
  }
  function cushion(c) {
    at(c.x,c.y,c.a,c.s,c.s,()=>{
      shadow(0,47,104,50,.26);
      const p=draw('M-72 -10 Q-89 -69 -78 -67 C-55 -64 -24 -77 7 -70 Q46 -66 75 -69 Q87 -69 77 -36 Q73 -18 78 20 Q86 59 78 61 Q34 55 4 63 Q-25 67 -63 59 Q-88 62 -82 52 Q-69 24 -72 -10Z',shade(-72,66,'#f6ead7','#fffdf1','#fffdf6','#eee0c9'),'#c49e79',1.5);
      at(0,0,0,.942,.91,()=>stitched(p,'#d8b894',.92,[3,3]));
      line('M-78 -62q8 13 17 14M70 -58l-14 14M-75 54q6 -12 22 -16M74 55l-13 -16M-68 7l11 3','#dcc6aa',1.4);
    });
  }
  const coats=[
    ['#ffd793','#f3a651','#d07437','#9c5732','#fff4dc'],
    ['#afbfc6','#8096a6','#546d83','#585664','#fffaf1'],
    ['#fffcee','#ffedc9','#cb8147','#94654d','#fff8e7'],
    ['#fff7eb','#efd6b8','#af9079','#865f49','#fff9ed'],
    ['#8a8182','#544e59','#3f3946','#473944','#fff6e6'],
    ['#dfba92','#b48c72','#8f604c','#77513e','#fff2d7']
  ];
  function toe(x,y,a,show,coat,s=1) {
    at(x,y,a,s,s,()=>{
      const [,,,edge,milk]=coat;
      draw('M-14 1C-16 -7 -10 -14 -4 -14 Q1 -17 6 -13 Q15 -12 15 1 C15 12 8 15 0 15 Q-12 15 -14 1Z',shade(-13,17,'#ffffef',milk,'#e8c49d'),edge,1.45);
      if (show) {
        oval(-8,-4,2.6,3.2,'#df9077');oval(0,-7,2.8,3.6,'#df9077');oval(8,-4,2.6,3.2,'#df9077');
        draw('M0 0C4 -1 10 6 7 8Q5 10 0 8Q-7 11 -7 6Q-7 1 0 0','#e99886');
      } else line('M-6 13q-2 -3 0 -6M3 14q-1 -4 1 -6',edge,1.15);
    });
  }
  const motion=(t,i)=>Math.max(0,Math.cos(1.15*t+i*2.1))**12;
  function body(c,i,t,warm) {
    const coat=coats[c.coat], [hi,base,stripe,edge,milk]=coat;
    const wave=t?Math.sin(t*2.25+i*1.9):0, roll=t?motion(t*.68,i)*(!warm?1:.16):0;
    at(c.x,c.y,c.a,c.s,c.s,()=>{
      shadow(0,96,79,91,.32);
      at(0,0,.043*roll*(i%2?-1:1),1+wave*.016,1+wave*.012,()=>{
        at(29,125,-.12*wave-.18*roll,c.pose===2?-1:1,1,()=>{
          const tail='M-7 0 C24 20 52 -6 35 -35 Q27 -48 31 -57';
          line(tail,edge,23);line(tail,base,19.5);
          line('M36 -32L33 -38M45 -10L45 -13M28 5L34 2',stripe,18);
          line('M31 -46Q28 -53 31 -57',milk,17.5);
        });
        const p=draw('M-24 16 Q-36 34 -46 56 L-43 55 Q-58 97 -45 124 C-30 158 36 160 47 119 Q55 82 43 59L47 60 Q41 40 20 15Z',wash(-3,77,81,[hi,hi,base]),edge,1.8);
        clipped(p,()=>{
          for(const side of [-1,1]) at(0,0,0,side,1,()=>{
            draw('M-53 75Q-23 87 -49 87M-52 101Q-19 108 -50 113',stripe);
          });
          draw('M-23 25Q-20 45 -31 67L-27 65C-57 141 3 153 27 130Q43 111 28 65L32 69Q20 44 21 22',milk);
          line('M-10 99q2 1 4 5l1 -3 3 4 M13 89l3 -4','#d6ab87',1.1);
          shadow(0,37,46,27,.24);
        });
        for(const d of [-1,1]){
          toe(d*29,128+(d===1&&c.pose===1?-6:4),d*.26,true,coat,1.17);
          if (warm)continue;
          at(38*d,56,d*(c.pose===0?.29:c.pose===1?-.63:-.18),d,1,()=>{
            const h=c.pose===0?24:(d===1?12:-5);
            line('M0 1L-13 '+(h+8),edge,25);line('M0 1L-13 '+(h+8),hi,22);
            toe(-13+roll*5,h+10-roll*13,-.05,c.pose!==0,coat,.98);
          });
        }
      });
    });
  }
  function head(c,i,t,warm,look) {
    const [hi,base,stripe,edge,milk]=coats[c.coat];
    const wave=t?Math.sin(t*2.25+1.9*i):0;
    const blink=t && ((t*1.1+i*2.16)%4.2>4.02);
    const roll=t&&!warm?motion(t*.68,i):0;
    // Leave a small counter-tilt for kittens curled on a side pillow.
    const tilt=c.a-.27*Math.sin(c.a)+(i%2?.09:-.12)+.15*roll;
    at(c.x,c.y+wave*c.s*1.7,tilt,c.s,c.s,()=>{
      shadow(0,21,83,51,.39);
      shadow(1,36,65,23,.37);
      const outline='M-60 -11 Q-65 -35 -59 -56 Q-56 -66 -45 -61 Q-31 -55 -24 -44 Q-13 -47 -4 -46 L-8 -50 Q-1 -50 5 -46 L4 -50 Q10 -50 14 -45 L25 -43 Q32 -54 51 -60 Q59 -62 60 -53 Q64 -29 58 -10 Q64 0 62 6 L65 3 Q64 12 59 17 L63 17 Q60 24 53 26 L55 28 C38 50 -34 54 -53 29 L-58 30 Q-58 26 -54 24 Q-62 23 -64 15 L-59 17 Q-65 10 -65 6 L-62 8 Q-64 0 -60 -11Z';
      const face=draw(outline,wash(-11,-12,72,[hi,hi,base]),edge,2);
      clipped(face,()=>{
        if(c.coat===2){
          draw('M-68 -70L-7 -58Q-6 -6 -70 12Z','#f2a055');
          draw('M14 -52 Q24 -15 67 -5L70 -60Z','#67616a');
          oval(54,17,16,10,'#eeaa61');
        }
        for(const d of [-1,1])at(0,0,0,d,1,()=>{
          draw('M31 -40 Q44 -53 53 -53 Q58 -43 53 -22 Q47 -33 31 -40',shade(-53,-19,'#da8270','#fac1a5','#fdd4ad'),edge,.93);
          draw('M42 -32L46 -38L46 -34L50 -36L50 -29L54 -31Q57 -28 56 -23',milk);
          if(c.coat!==2&&c.coat!==4){
            draw('M65 -10Q33 -6 53 0Q63 2 68 -1M66 5Q37 7 54 13L68 17',stripe);
            line('M32 -35l6 4M35 -36l6 5',stripe,.93);
          }
        });
        if(c.coat!==2)draw('M-24 -48Q-14 -20 -10 -27L-15 -51 M-6 -49Q-2 -22 3 -23Q7 -24 4 -48 M12 -48Q12 -23 17 -28L24 -46',stripe);
        if([1,4,5].includes(c.coat))draw('M-61 25Q-13 23 -7 -7Q0 -24 8 -5Q20 24 62 21L59 55L-59 54Z',milk);
        else draw('M-58 31 Q-21 32 -13 12 Q-8 7 0 10 Q10 6 16 14 Q29 31 55 29L32 56 L-42 51',milk);
        for(const side of [-1,1])at(side*36,15,0,1.38,.83,()=>{
          oval(0,0,13,12,wash(0,0,13,['#ef927aab','#f88d7490','#fc967700']));
          line('M-5 2l2 -4M0 2l2 -4M5 2l2 -4','#d6746080',.95);
        });
        // Short flecks follow the cheek and ear instead of uniform outlines.
        for (const d of [-1,1]) at(0,0,0,d,1,()=>{
          line('M51 25l-7 4 M45 28l-5 3 M18 35l4 -1 M46 -18l4 4 M7 -39l3 5',edge+'48',.86);
          line('M54 20l-6 3 M13 -39l2 4 M24 -38l4 1 M48 -22l2 2 M-1 39l6 -1','#fff9e484',1.16);
        });
        line('M-13 -16l2 2M-17 -15l2 2M30 -15l1 -2','#fff6d87a',1.3);
      });
      for(const side of [-1,1])at(0,0,0,side,1,()=>{
        const dark=c.coat===4?'#281c27':'#583527';
        if (warm||blink) {
          line('M14 3Q23 13 33 1',dark,3.25);
          line('M31 4l5 -1',dark,1.35);
        } else {
          const x=24+(look?side*clamp((look.x-c.x)/85,-3,3):0),y=3+(look?clamp((look.y-c.y)/70,-2,3):0);
          oval(x,y,6.05,7.7,shade(-5,11,dark,dark,'#a16637'),dark,1.25);
          oval(x-side*1.8,y-3,2,2,'#fffdf0');
          oval(x+side*2,y+3,.95,.9,'#ffe1a1');
        }
        line('M47 14Q62 10 71 12 M45 19Q59 19 68 25 M45 23Q56 27 61 33',edge,1.15);
      });
      draw('M-4 11Q-1 9 4 11Q5 13 0 16Q-5 13 -4 11','#db8270','#80463a',1);
      if(roll>.67) oval(0,21,5,5,'#dc8376',ink,1.5);
      line('M0 16Q-2 24 -9 18 M0 16Q2 24 9 18','#704332',1.8);
    });
  }
  // Sunlit fabric, base dye, fold shadow, seam, facing, accent.
  const dyes=[
    ['#b3d8c1','#81b8a2','#5a9086','#477970','#ffedc6','#e6a448'],
    ['#f9c4a8','#ed9981','#cd7362','#a2514b','#ffefd4','#bd775d'],
    ['#bbd9ec','#89b2ce','#6694b8','#4d728a','#ffefc2','#f4b452'],
    ['#f0cd89','#e7b259','#cc8c43','#a46736','#fff2c8','#c87441'],
    ['#d7c2de','#b8a0c7','#9d7ead','#7d6587','#fff2d2','#e8ac62'],
    ['#c6d497','#9eb778','#84985e','#647a48','#ffedc4','#e3a245']
  ];
  function motif(x,y,a,s,print,accent) {
    at(x,y,a,s,s,()=>{
      if (print===2||print===4) {
        draw('M-2 -19Q4 -22 7 -8L18 -6Q24 -3 13 6Q18 25 0 14Q-17 26 -13 6Q-29 -8 -7 -8Z','#fff3c1','#fffbde',1.7);
        star(26,-16,6,'#fffbea');
      } else if (print===1||print===5) {
        draw('M-6 -8Q-16 -18 -20 -8Q-22 2 -9 13Q-4 18 3 12Q15 5 15 -7Q9 -17 -2 -9Z','#fff8dc');
        draw('M-3 -11Q-1 -18 11 -20Q9 -10 -3 -11','#faf4c3');
      } else {
        for(let k=0;k<6;k++) at(0,0,k*tau/6,1,1,()=>{
          draw('M0 -2C-17 -9 -6 -24 2 -21Q15 -17 0 -2','#fffbe1');
          line('M0 -6L1 -11','#edcf8d70',1.8);
        });
        oval(.2,0,6.9,6.9,accent,'#ffda7b',1.4);
        oval(-2,-2,2,1.8,'#fff4c4');
      }
    });
  }
  function contour(points) {
    const p=new Path2D();
    points.forEach(q=>p.lineTo(q.x,q.y));
    p.closePath();return p;
  }
  function cloth(lvl,sheet,rim,t,grab) {
    const [hi,base,low,edge,cream,accent]=dyes[lvl.print];
    const path=contour(rim);
    for (const [d,w,color] of [[10,25,'#70443111'],[9,15,'#7044311b'],[7,10,'#71453133'],[6,2.8,edge]]) {
      at(-1,d,0,1,1,()=>paint(path,w<3?low:null,color,w));
    }
    const top=Math.min(...rim.map(p=>p.y)),bottom=Math.max(...rim.map(p=>p.y));
    paint(path,shade(top,bottom,hi,base,base,low));
    clipped(path,()=>{
      for(let j=0;j<=5;j++) for(let i=0;i<=6;i++){
        const u=(i+.5*(j%2))*2, v=j*2.42;
        const p=point(sheet,u,v), b=point(sheet,u+.17,v), c=point(sheet,u,v+.17);
        const size=clamp((Quilt.dist(p,b)+Quilt.dist(p,c))/13,.50,1.2);
        const a=Math.atan2(b.y-p.y,b.x-p.x);
        if((i+j*2)%2===0)motif(p.x,p.y,a+.3*Math.cos(i*6+j),size,lvl.print,accent);
        else {
          oval(p.x,p.y,4*size,4*size,'#fff5d3bd');
          oval(p.x+10*size,p.y+7*size,2*size,2*size,'#fff5d3ad');
        }
      }
      // Diamond quilting follows material coordinates as the corners move.
      for(const dir of [-1,1]) for(let intercept=-8;intercept<23;intercept+=3) {
        let seam=new Path2D();
        for(let u=0;u<=N;u+=.25){
          const v=u*dir+intercept;
          if(v<0||v>N)continue;
          const p=point(sheet,u,v);seam.lineTo(p.x,p.y);
        }
        paint(seam,null,edge+'14',5);
        stitched(seam,edge+'70',1.2,[4,5]);
        at(1.7,1.7,0,1,1,()=>paint(seam,null,'#fff5d847',1.5));
      }
      // A small mound around each torso falls off into a cool fold at the foot.
      lvl.cats.forEach((c,i)=>{
        const p=local(c,0,87);
        at(p.x,p.y,c.a,c.s,c.s,()=>{
          const h=1+(t?Math.sin(t*2.25+i*1.9)*.02:0);
          at(0,0,0,.88*h,1.13*h,()=>{
            oval(0,0,88,88,wash(-10,-15,94,['#ffffdf65','#ffffde36','#ffffde00',edge+'40',edge+'00']));
            for(const d of [-1,1])at(0,0,0,d,1,()=>{
              draw('M46 18Q61 26 75 52Q55 34 46 18',edge+'39');
              draw('M50 19Q69 29 76 48Q66 33 50 19','#fff8d935');
            });
          });
        });
      });
      // Short gather lines originate where the loops pull against the fabric.
      for (const k of [0,N,Quilt.count-1-N,Quilt.count-1]){
        const p=sheet[k], q=sheet[(Quilt.count-1)/2],s=clamp(Quilt.dist(p,q)/235,.5,1.2);
        at(p.x,p.y,Math.atan2(q.y-p.y,q.x-p.x),s,s,()=>{
          for(const side of [-1,1]) at(0,0,0,1,side,()=>{
            draw('M30 2Q75 30 138 15Q78 38 30 2',edge+'30');
            draw('M32 4Q64 30 107 27Q63 39 32 4','#fffbd734');
          });
        });
      }
      // Turned hem with piping, a soft drop shadow and double running stitch.
      paint(path,null,edge+'38',66);
      paint(path,null,edge+'63',57);
      paint(path,null,cream,54);
      paint(path,null,'#ffffef',48);
      paint(path,null,cream,43);
      paint(path,null,low+'aa',18);
      paint(path,null,hi,14);
      for(let i=0;i<rim.length;i+=2) {
        const p=rim[i],q=rim[(i+1)%rim.length];
        const a=Math.atan2(q.y-p.y,q.x-p.x);
        at(p.x,p.y,a,1,1,()=>line('M0 17h5',edge+'8c',1.5));
      }
      if(grab!==null) {
        const p=sheet[grab];
        for (const j of [0,N,Quilt.count-1,Quilt.count-1-N,(Quilt.count-1)/2]) {
          const q=sheet[j],d=Quilt.dist(p,q);
          if(d<70) continue;
          at(p.x,p.y,Math.atan2(q.y-p.y,q.x-p.x),Math.min(2,d/200),1,()=>{
            draw('M0 0Q53 -12 144 -7Q50 -6 0 0',edge+'3d');
            draw('M0 0Q60 -9 147 -3Q60 -4 0 0','#fffce059');
          });
        }
      }
    });
    paint(path,null,edge,2.5);
    // Little loops are tangible grip points. They follow the corner bisectors.
    for (const k of [0,N,Quilt.count-1-N,Quilt.count-1]) {
      const p=sheet[k],q=sheet[k+(k%(N+1)? -1:1)+(k>N?-N-1:N+1)];
      at(p.x,p.y,Math.atan2(p.y-q.y,p.x-q.x),1,1,()=>{
        draw('M-2 -9C30 -20 31 22 -2 10L-3 4C20 12 19 -11 -3 -3Z',cream,edge,2);
        draw('M-6 -11Q-1 -16 4 -10L5 11Q1 14 -6 11Z','#eaa95c','#a26f40',1.6);
        line('M-3 -7l.5 11','#fff3ce',1.65);
      });
    }
  }
  function mark(c,i,warm,t) {
    // Nap signs live over the pillow and never occlude the belly.
    const x=c.x+(c.x<310?-1:1)*53*c.s;
    const y=c.y-53*c.s+(t?3*Math.sin(t*2+i):0);
    at(clamp(x,59,578),Math.max(y,83),-.15,1,1,()=>{
      if(warm){
        for(let j=0;j<2;j++)at(j*14,-j*15,0,1-j*.24,1-j*.24,()=>{
          line('M-9 -5L5 -6L-7 7L8 6','#fff8e5',8);
          line('M-9 -5L5 -6L-7 7L8 6','#5f8375',3.8);
        });
      } else {
        for(const x of [-8,2])at(x,0,.26,1,1,()=>{
          line('M0 -11Q-6 -7 0 0T-2 12','#fffae7',8);
          line('M0 -11Q-6 -7 0 0T-2 12','#6392ae',3.8);
        });
      }
    });
  }
  function arrow(p,to,t) {
    const angle=Math.atan2(to.y-p.y,to.x-p.x);
    const d=clamp(Quilt.dist(p,to)-40,60,119);
    const bob=t?Math.sin(t*3)*5:0;
    at(p.x,p.y,angle,1,1,()=>{
      oval(0,0,22+bob,22+bob,'#fffad44c','#fffdf0',3);
      at(bob,0,0,d/100,1,()=>{
        const s='M28 0 Q62 -18 99 -2M84 -20L101 -1L77 6';
        line(s,'#fffbee',14);line(s,'#c87032',7);
      });
    });
  }
  function render(ctx,lvl,sheet,stats,pins,t,grab=null,hint=null,photo=false,warmedAt=[]) {
    g=ctx;g.lineCap='round';g.lineJoin='round';
    g.clearRect(0,0,640,740);
    bed();
    for(const c of lvl.cats)cushion(c);
    lvl.cats.forEach((c,i)=>body(c,i,t,stats[i].warm));
    const rim=Quilt.outline(sheet);
    cloth(lvl,sheet,rim,t,grab);
    for (const {k,i} of pins){
      const c=lvl.cats[i],p=sheet[k];
      at(p.x,p.y,c.a,c.s,c.s,()=>{
        shadow(1,7,27,20,.4);
        const range=Quilt.dist(c,p)/c.s;
        at(0,0,Math.atan2(c.y-p.y,c.x-p.x)-c.a,1,1,()=>{
          const arm='M4 0L'+clamp(range-47,5,30)+' 0';
          line(arm,coats[c.coat][3],27);line(arm,coats[c.coat][0],24);
        });
      });
    }
    lvl.cats.forEach((c,i)=>head(c,i,t,stats[i].warm,grab===null?null:sheet[grab]));
    for(const {k,i} of pins) {
      const c=lvl.cats[i],p=sheet[k];
      at(p.x,p.y,c.a,c.s,c.s,()=>{
        toe(0,0,-.13,false,coats[c.coat],1.16);
      });
    }
    if(!photo)lvl.cats.forEach((c,i)=>mark(c,i,stats[i].warm,t));
    if (t) lvl.cats.forEach((c,i)=>{
      const age=t-warmedAt[i];
      if(!stats[i].warm || !(age<.9))return;
      at(c.x,c.y-c.s*50-48*age,-.2,1,1,()=>{
        g.globalAlpha=clamp(2.7-3*age,0,1);
        draw('M0 14C-32 -5 -10 -21 0 -9C12 -22 30 -4 0 14Z','#e98d78','#fffdf1',2.5);
        star(21,-6,7,'#efb535');star(-20,7,5,'#ffd269');
      });
    });
    if(grab!==null) {
      const p=sheet[grab];oval(p.x,p.y,19,19,'#fff9d943','#fffde9',2.8);
    } else if(hint) arrow(sheet[hint.k],hint.to,t);
  }
  return {render};
})();
