/* Pencil outlines and translucent washes shared by the field, guide and portraits. */
(() => {
  'use strict';
  let c;
  const ink='#684a36', cream='#fff6da', teal='#236d67', rust='#ab5037';
  const silk=['#39795f','#2e779a','#c45736'];
  const tags=[teal,rust];
  function use(ctx) {
    c=ctx;
    c.lineCap='round'; c.lineJoin='round';
  }
  function place(x,y,s=1,r=0) { c.save();c.translate(x,y);c.rotate(r);c.scale(s,s); }
  function done(){c.restore()}
  function draw(p,f,b,w=1.65){
    if(f){c.fillStyle=f;c.fill(p)}
    if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}
  }
  function shape(d,f,b=ink,w){draw(new Path2D(d),f,b,w)}
  function line(d,b=ink,w=1.6){shape(d,null,b,w)}
  function oval(x,y,a,b,f,edge,w,r=0){
    const p=new Path2D();p.ellipse(x,y,a,b,r,0,Math.PI*2);draw(p,f,edge,w);
  }
  function wash(x,y,r,a,b){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,a);g.addColorStop(1,b);return g;
  }
  function shade(x,y,w){
    place(x,y); c.scale(1,.26);
    oval(0,0,w,w,wash(0,0,w,'#7951294d','#79512900'));done();
  }
  function leaf(x,y,s,angle,col='#92ad58'){
    place(x,y,s,angle);
    shape('M0 0Q-6 -15 23 -14Q21 3 0 0Z',wash(10,-11,14,'#dce484',col),'#6d6b36',1.25);
    line('M0 0Q6 -6 17 -10M9 -6L13 -5','#79753a',1);
    done();
  }
  function star(x,y,s,col='#ffcc54'){
    place(x,y,s);
    shape('M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10Z',col,'#c37a34',.8);
    done();
  }
  function spider(i,x,y,scale,t=0,look=0,grip=0){
    const dark=i?'#713830':'#304e4b', main=i?'#cd6846':'#428784', light=i?'#ffae6e':'#82c4b1';
    place(x,y,scale);
    shade(0,30,55);
    const bob=Math.sin(t*2.6+i)*1.7;
    for(const j of [-1,1]){
      place(0,0); c.scale(j,1);
      for(let k=0;k<4;k++){
        const dx=[44,53,54,44][k], dy=[-27,-11,7,22][k]+bob;
        const ex=[52,64,63,51][k], ey=[-13,3,22,34][k];
        const d='M24 '+(-9+k*7)+' Q'+(dx-2)+' '+(dy-4)+' '+dx+' '+dy+' L'+ex+' '+ey;
        line(d,dark,6.8);line(d,main,3.6);
        oval(ex,ey,3,3,dark);
        oval(dx,dy,2.4,2.4,light);
      }
      done();
    }
    c.translate(0,bob);
    oval(0,-14,33,26,wash(-8,-33,44,light,main),dark,2);
    shape('M-36 0Q-33 -30 -5 -30Q26 -32 34 -10C47 18 29 34 0 34Q-45 34 -36 0Z',wash(-10,-18,47,light,main),dark,2.1);
    shape('M-31 9Q-27 -13 -14 -12Q-5 -12 0 -8Q14 -17 22 -9C41 9 28 28 0 28Q-31 27 -31 9',wash(-6,0,36,'#fff7d8','#edc68a'),dark,1.25);
    for(const j of [-1,1]){
      const X=j*12+look;
      if(t>0 && (t+i*.85)%4.9<.14)line('M'+(X-5)+' 5q5 6 10 0',dark,2.6);
      else{
        oval(X,5,5.6,7.9,'#48312c','#492f25',1);
        oval(X-1.8,1.5,2,2.4,'#fffef4');
        oval(X+2.4,8.3,.95,1,'#ffeecc');
      }
      oval(j*22,13,5.4,3.1,'#ef9679df');
      oval(j*22-1,12,2,1,'#ffc5a0');
      for(let k=0;k<3;k++) line('M'+j*(17+k*4)+' -16l'+(j*1.2)+' -3',light,1.4);
      oval(j*9,-17,2,3.1,cream);
    }
    line('M-4 15Q-1 20 4 15','#654134',1.9);
    shape('M-22 24Q-11 29 0 26Q18 30 25 22L22 30Q0 40 -21 31Z','#e5a540',ink,1.1);
    for(const j of [-1,1]) oval(j*11+grip,29,6,5.5,light,dark,1.45);
    if(!i){
      leaf(-3,-31,1.05,-.07);leaf(-2,-30,.8,-1.82);
      line('M-2 -26q0 -5 -3 -8','#697641',2);
    } else {
      leaf(5,-30,.9,-.22);
      oval(1,-34,7,6,'#ffd081',ink,1.45);
      oval(-7,-34,6,6,wash(-8,-36,8,'#ffcf70','#c85530'),ink,1.45);
      oval(-4,-29,6,5,wash(-6,-31,7,'#ffcf70','#ce562f'),ink,1.45);
    }
    done();
  }
  function stump(x,y,s,t=0){
    place(x,y,s);shade(-2,42,66);
    const bark=wash(-21,-18,68,'#e6ac6d','#995634');
    shape('M-37 -37Q-33 15 -49 29Q-66 47 -32 41Q-4 50 26 42Q62 48 48 31Q34 21 37 -35Z',bark,ink,2.3);
    for (const j of [-1,1]){
      place(0,0);c.scale(j,1);
      line('M30 -25Q26 -16 30 0T37 34M33 7Q32 27 45 38M24 -10Q25 7 23 13M21 27L23 40','#825233',1.4);
      line('M32 -20L33 -2M27 13Q29 28 34 34','#f4c587',2.4);
      done();
    }
    oval(0,-35,38,15,wash(-7,-41,44,'#ffeabd','#d79654'),ink,2);
    oval(0,-35,30,10,null,'#ac6740',1.4);
    line('M-22 -34C-14 -45 23 -42 22 -35C21 -30 -10 -28 -11 -35Q-11 -39 8 -35M21 -22L16 -29L26 -27','#c5844b',1.65);
    shape('M-23 41L-22 9C-22 -22 21 -24 22 8L23 42Q0 47 -23 41Z','#774226',ink,1.7);
    shape('M-18 39L-18 9C-18 -17 18 -17 18 9L18 39Q0 43 -18 39Z',wash(-1,20,32,'#fff8ae','#ee922d'),ink,1.4);
    line('M0 -9V39M-18 11H18M-18 29H18','#98532e',3);
    oval(0,13,47,47,wash(0,13,47,'#fff18c80','#ffd25100'));
    for(let j=0;j<4;j++)oval(-14+j*9,45,9,3,'#e8be80',ink,1.3);
    leaf(-35,-25,1,-1.8);leaf(-34,-25,.82,.85);
    leaf(33,33,.85,.3);leaf(35,34,.82,-.7);
    for(let j=0;j<3;j++)oval(-36+j*7,-23-j*2,4,4,'#cf6137',ink,1.2);
    star(43,-23+Math.sin(t*2)*3,.98);star(57,-11,.53);
    done();
  }
  function peg(x,y,s,owners=[],number=0){
    place(x,y,s);
    shade(0,27,44);
    shape('M-26 -1L-23 24Q-3 37 23 25L26 -2Z',wash(-9,4,39,'#e8b574','#a86940'),ink,2.1);
    line('M-20 4L-17 22M-13 9L-10 19M16 7L15 26M20 3L18 15M-6 15L-4 26M7 10L5 25','#885134',1.25);
    line('M-15 7L-13 22M-3 10L-1 20','#f6cf8c',2);
    oval(0,-2,26,14,wash(-7,-8,31,'#fff0ba','#efba73'),ink,2.1);
    oval(0,-2,21.5,10.7,null,'#c68650',1.3);
    line('M-23 -9L-11 -4L-17 -11M18 7L13 2','#bf7b47',1.3);
    if(number) label(number,0,-1,21,ink);
    owners.forEach((i,k)=>{
      const a=9+k*8;
      const d='M-25 '+a+'q22 15 50 0';
      line(d,tags[i],8);line(d,i?'#ffb384':'#a4e2c5',3.8);
      oval(9,a+6,4,3.5,cream,tags[i],1.2);
    });
    if(owners.length)leaf(23,21,.59,-.54);
    done();
  }
  function bug(kind,x,y,s,t,angle=0,wet=false){
    const queen=kind==='q', ruby=kind==='d', hard=kind==='h'||kind==='c', cut=kind==='c';
    place(x,y,s,angle);
    const dark=hard?'#523b3e':'#78462d';
    if(wet)oval(0,0,31,31,'#95dcf66b','#4281a0',1.8);
    for(const j of [-1,1]){
      place(0,0);c.scale(1,j);
      line('M-13 5L-19 15M-3 6L-4 17M3 5L8 16',dark,2);
      c.rotate(Math.sin(t*23)*(ruby?.22:.15));
      if(ruby){
        oval(-9,14,20,6,'#fff8dbdd',dark,1.5,-.48);
        oval(1,15,18,6,'#b4dcd6ed',dark,1.5,-.9);
      }else if(!hard){
        const wing=queen?'#9667ac':'#e19435', pale=queen?'#ecd7f4':'#ffeb9b';
        shape('M2 2C-17 0 -33 6 -24 19Q-19 29 -4 14Z',wing,dark);
        shape('M-4 5Q-18 12 -21 26C-17 38 0 29 7 16Q15 -6 -4 5',wash(0,21,18,pale,wing),dark,1.7);
        line('M-17 20Q-8 28 2 22M-12 14L-3 18','#fff7d1',2.8);
        oval(-7,18,3.5,3.5,wing,dark,1);
        oval(-19,14,2.6,2.2,pale);
      }else{
        oval(-9,12,16,6,'#d5e5e3cd','#735751',1.4,-.53);
      }
      done();
    }
    if(hard) {
      oval(-6,0,19,14,wash(-12,-7,22,cut?'#ffab7d':'#abbae0',cut?'#ac3925':'#55537b'),dark,2);
      line('M-24 0L3 0M-1 -12Q-7 0 -1 12',dark,1.6);
      for(const j of [-1,1]){
        oval(-11,j*7,3,2.7,cream);
        if(cut){
          place(11,0);c.scale(1,j);
          shape('M4 3Q12 10 21 4Q14 18 1 9Z','#f4cc80',dark,1.45);done();
        }
      }
      if(!cut)shape('M10 -6L26 -10L21 -3L11 1','#ffdda0',dark);
    } else {
      oval(-7,0,ruby?19:15,7,ruby?'#d45639':queen?'#795484':'#c07a3d',dark,1.7);
      line('M-11 -5Q-7 0 -11 5M-4 -5Q0 0 -4 5','#ffe191',2.6);
    }
    oval(10,0,10.7,10.7,wash(13,-3,14,'#fff1c3','#d28e52'),dark,1.75);
    for(const j of [-1,1]){
      if(!cut&&!hard)line('M14 '+j*6+'q5 '+j*9+' 10 '+j*7,dark,1.7);
      oval(14,j*4,2.6,2,dark);
    }
    if(queen) {
      shape('M3 -8L1 -21L8 -16L13 -24L16 -16L25 -20L20 -8Z','#f3be4d',ink,1.6);
      oval(13,-13,2.7,3,'#ee8169',ink,1);
    }
    done();
  }
  function label(txt,x,y,size,col,halo=0){
    c.font='bold '+size+'px Georgia, "Segoe UI", sans-serif';
    c.textAlign='center';c.textBaseline='middle';
    if(halo){c.strokeStyle='#fff9eaff';c.lineWidth=halo;c.strokeText(txt,x,y)}
    c.fillStyle=col;c.fillText(txt,x,y);
  }
  function rand(seed) {return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
  function grain(w,h,strength=12) {
    const tile=document.createElement('canvas');tile.width=tile.height=176;
    const ctx=tile.getContext('2d'), im=ctx.createImageData(176,176), gen=rand(202);
    for(let k=0;k<im.data.length;k+=4){
      const v=gen()*255;
      im.data.set([v,v,v,strength*gen()],k);
    }
    ctx.putImageData(im,0,0);
    c.fillStyle=c.createPattern(tile,'repeat');
    c.fillRect(0,0,w,h);
  }
  window.SilkArt={use,place,done,draw,shape,line,oval,wash,shade,leaf,star,spider,stump,peg,bug,label,rand,grain,silk,tags};
})();
