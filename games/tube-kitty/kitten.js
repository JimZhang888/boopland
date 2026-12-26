/* Ginger, drawn in layers around the skateboard's point of contact.
   Coordinates are in pencil drawing units, y up the page is negative. */
(function () {
  'use strict';
  const paths=new Map();
  function trace(path){
    if(!paths.has(path)) paths.set(path,new Path2D(path));
    return paths.get(path);
  }
  window.drawKitten=function(c,{clock=0,lean=0,air=0,press=0,face=1,blink=false,boost=0}={}){
    c.save();
    c.scale(face,1);
    c.lineJoin=c.lineCap='round';
    const ink='#70482f',light='#fffcdb',cream='#fff3d3', tabby='#d76b27',edge='#98572e', dark='#4d392b';
    function draw(p,fill,stroke=ink,w=1.55){
      if(typeof p==='string')p=trace(p);
      if(fill){c.fillStyle=fill;c.fill(p)}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
    }
    function line(p,col=ink,w=1){draw(p,null,col,w)}
    function oval(x,y,w,h,col,outline=null,l=1.35){
      const p=new Path2D(); p.ellipse(x,y,w,h,0,0,Math.PI*2);draw(p,col,outline,l);
    }
    function wash(x,y,w,h,...colors){
      const g=c.createLinearGradient(x,y,w,h);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
    }
    const fur=wash(-9,-92,-32,-34,'#ffd789','#ffb454','#ec8735');
    const sway=Math.sin(clock*9),lift=Math.sin(air*Math.PI);
    c.rotate(.08*lean+.17*lift);
    // Wheels, trucks, laminated veneer, red kick and the grippy deck.
    for(const [x,y,r] of [[-31,-8,6.7],[27,-14,5.8]]){
      oval(x-5,y-1,r,r,'#754333',dark);
      line(x<0?'M-42 -11L-25 -6L-23 -18':'M20 -18L32 -12L34 -20','#554942',3);
      oval(x,y,r,r,'#eca533',ink);
      oval(x+1,y-.3,r-1.8,r-1.6,'#ffe481');
      oval(x+1,y,2.3,2.3,'#7c6140');
      oval(x+1.6,y-.9,.8,.8,light);
    }
    draw('M-53 -20 Q-56 -14 -48 -11 C-34 -4 17 -12 39 -17 Q60 -23 56 -30 L38 -30Z','#a33b35');
    line('M-50 -15 Q-37 -6 5 -14 Q40 -16 52 -24','#ffca72',1.6);
    draw('M-53 -21 Q-51 -24 -42 -23 Q-25 -19 16 -27 C39 -30 46 -37 54 -32 C63 -24 39 -20 30 -18 Q-39 -4 -53 -21Z',
      wash(-33,-26,11,-10,'#f57d52','#d94634','#ff8461'));
    line('M-48 -20 Q-29 -15 15 -23 M35 -27 L48 -31','#ffc396',1.6);
    for(let x of [-38,-32,36,42])oval(x,-22-x*.119,1,1,ink);

    c.translate(-1,-21);
    c.scale(1,1-.09*press-.025*boost+.033*lift);
    c.rotate(.10*lean-.09*lift);
    // Flexible ringed tail.
    c.save();c.translate(-24,-16);c.rotate(.17*sway+.3*lift-.12*lean);
    const tail='M5 -4 C-17 2 -32 -6 -30 -22 C-30 -31 -18 -29 -18 -39 C-19 -53 -42 -53 -48 -32 C-57 1 -21 16 7 6Z';
    draw(tail,wash(-30,-45,-32,7,'#ffd882','#ffaf49','#f09a39'));
    c.save(); c.clip(trace(tail));
    draw('M-52 -33 Q-41 -44 -21 -31 L-16 -49 -30 -59 -50 -49Z',cream,null);
    draw('M-49 -22 Q-39 -28 -28 -25 L-28 -19 Q-37 -21 -50 -13Z M-44 -6 Q-35 -14 -27 -14 L-24 -9 Q-31 -9 -39 2Z M-29 8 Q-24 -4 -18 -6 L-12 -4 Q-18 1 -18 12Z',tabby,null);
    c.restore();line(tail,ink,1.5);
    line('M-42 -35 Q-39 -42 -32 -43 M-44 -31 l1 -2','#fff9d8',2.1);c.restore();

    // Far forepaw, tucked hind leg, cream socks.
    draw('M5 -36 Q30 -32 35 -20 Q41 -10 32 -8 L24 -9 L4 -22Z','#e39340');
    oval(32,-14,7.8,6.8,cream,ink);
    draw('M-11 -40 C-34 -40 -42 -22 -32 -9 Q-25 0 -7 -3 C4 -3 22 -6 21 -25 L13 -43Z',fur);
    draw('M18 -31 Q0 -29 0 -7 Q21 -7 20 -25Z',cream,null);
    draw('M-24 -33 Q-21 -25 -12 -25 Q-15 -29 -15 -35Z M-32 -29 Q-27 -20 -20 -21 Q-26 -25 -26 -33Z',tabby,null);
    line('M-29 -13 Q-31 -23 -20 -22 Q-11 -22 -13 -12',edge,1.3);
    draw('M-24 -7 C-23 -15 -13 -16 -8 -10 Q-4 -3 -10 -1 L-21 -1 Q-26 -1 -24 -7Z',cream);
    line('M-13 -2 l-.4 -3 M-18 -2 l.2 -3',edge,1);
    draw('M5 -26 Q6 -20 11 -15 L19 -9 L24 -17 Q21 -24 19 -29',fur);
    draw('M11 -10 Q14 -19 22 -16 C30 -13 26 -7 23 -6 Q10 -3 11 -10Z',light);
    line('M18 -7 l0 -2 M22 -8 l0 -2',edge);
    // Flying double-ended scarf, folded seam and bell.
    c.save(); c.translate(-17,-33);c.rotate(-.10*sway-.08*boost+.16*lift);
    draw('M4 0 C-10 -1 -20 18 -36 6 L-31 3 L-34 -3 C-24 6 -8 -11 4 -5Z','#40837b','#425d4c');
    draw('M5 4 C-4 3 -17 -10 -33 -6 Q-46 -3 -55 -7 L-49 -13 L-52 -21 C-26 -12 -12 -20 5 -6Z',
      wash(0,-18,0,3,'#8fddc3','#489f90','#30887e'),'#375d51');
    line('M-41 -17 L-42 -7 M-38 -16 L-39 -7','#ffefbd',1.8);
    line('M-33 -14 Q-19 -13 -9 -8','#b7e7c7',1.2);c.restore();
    draw('M-19 -39 Q-27 -32 -17 -27 Q6 -20 23 -30 L24 -38Z','#36998d','#38594b');
    line('M-17 -30 Q-6 -25 11 -29','#8cd7b8',1.7);
    oval(15,-25,4.8,5,'#ffbc3a',ink);
    oval(16,-27,1.5,1.4,light);line('M13 -23 L17 -23',ink,1.3);

    // Head and ears move separately from the board.
    c.translate(5+lean*3,-56+sway*.7+boost*1.5);
    c.rotate(.08*lean+.08*sway*.32-.1*lift);
    const head='M-29 -8 Q-35 -39 -27 -38 C-19 -38 -12 -30 -9 -28 Q3 -32 14 -28 Q29 -44 33 -36 Q36 -29 32 -10 C38 -3 40 8 33 16 L36 16 Q29 27 8 27 C-10 28 -27 24 -32 15 L-29 15 L-35 9 L-32 9 Q-35 -1 -29 -8Z';
    draw(head,wash(-5,-30,-17,27,'#ffda8c','#ffc164','#f69a45'));
    draw('M-26 -14 Q-30 -33 -26 -33 Q-22 -33 -15 -26 Q-23 -20 -26 -14 M20 -26 Q28 -35 29 -32 Q32 -29 29 -17Z',
      '#ed9474','#b66538',1.2);
    line('M-25 -30 L-24 -25 M27 -30 L28 -25','#ffcab2',1.5);
    c.save();c.clip(trace(head));
    draw('M-15 25 Q-21 13 -8 9 Q6 7 9 -5 Q12 -11 15 -4 Q18 6 28 6 Q39 7 38 13 Q34 31 5 32Z',cream,null);
    draw('M-10 -30 Q-7 -18 0 -16 L-2 -33Z M1 -32 Q6 -14 10 -16 L10 -32Z M15 -29 Q16 -19 18 -18 L22 -28Z M-35 -7 Q-24 -6 -18 -1 Q-29 -1 -34 -2Z M-36 3 Q-26 3 -20 7 L-35 9Z',tabby,null);
    c.restore();line(head,ink,1.6);
    line('M-27 -11 Q-21 -22 -13 -24 M-10 -24 l1 -1 M-24 -9 l1 -2','#ffe9ac',1.85);
    for(let [x,y] of [[-4,1],[25,-1]]){
      oval(x-2,y+7,6.2,3.35,'#f48a6d99');
      if(blink) line(x<0?'M-9 1 Q-4 5 0 0':'M21 -1 Q25 3 29 -2',dark,2);
      else {
        oval(x,y,x<0?4.3:3.5,5.8,dark);
        oval(x+1.25,y-2.1,1.55,1.7,'#fffee8');
        oval(x-.9,y+2,.92,.9,'#ad7d48');
      }
    }
    draw('M10 7 Q14 5 17 7 Q14 12 10 7Z','#e78967',ink,1.1);
    line('M13.5 9 Q12 15 7 12 M13.5 9 Q16 14 20 11',dark,1.4);
    line('M-17 10 Q-29 7 -40 9 M-16 14 Q-27 13 -36 18 M31 7 L43 4 M31 10 L43 11',ink,1.1);
    line('M-13 8 l-1 3 M-10 8 l-1 3 M24 5 l-.4 2 M27 5 l-.4 2','#cf674e',.92);
    c.restore();
  };
})();
