// Hand-drawn wool, felt and thread. Cache the fibers with the body so they
// move with the character, while the eyes and mouth can change independently.
const PuffArt = (() => {
  'use strict';
  const colors = [
    ['#ffd7cb','#f59b9b','#ce7179','#854e52','#ffebe1'],
    ['#fff4b4','#ffcf58','#e6a149','#906134','#fff4cb'],
    ['#d1ebf6','#87bfdc','#6295bb','#48647b','#f5f7ef'],
    ['#e2efba','#93ce99','#5ba382','#466d55','#f4f6ce'],
    ['#f4dcf6','#c8a3df','#a97ab9','#725274','#ffefec']
  ];
  function rng(seed) {
    return () => ((seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296);
  }
  function sheet(w,h=w) {
    const canvas=document.createElement('canvas');
    canvas.width=w; canvas.height=h;
    const c=canvas.getContext('2d');
    c.lineJoin=c.lineCap='round';
    return c;
  }
  function path(c,d,fill,stroke,w=1.35) {
    const p=typeof d==='string'?new Path2D(d):d;
    if(fill){ c.fillStyle=fill; c.fill(p); }
    if(stroke){ c.strokeStyle=stroke; c.lineWidth=w; c.stroke(p); }
    return p;
  }
  function oval(c,x,y,rx,ry,color,line,w=1.3,rot=0) {
    const p=new Path2D();
    p.ellipse(x,y,rx,ry,rot,0,Math.PI*2);
    return path(c,p,color,line,w);
  }
  function flower(c,x,y,size,angle=0) {
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(size,size);
    for(let i=0;i<5;i++){
      c.rotate(2*Math.PI/5);
      oval(c,0,-5,3.8,5.2,'#fffbea','#926d4f',1);
    }
    oval(c,0,0,3.7,3.6,'#ffd45b','#aa6c42',1);
    c.restore();
  }

  function body(kind) {
    const c=sheet(300), random=rng(422+kind);
    c.scale(3,3);
    const [cream,main,dark,ink,milk]=colors[kind];
    const pen=(d,f,s=ink,w=1.55)=>path(c,d,f,s,w);
    const wash=c.createRadialGradient(38,29,4,48,42,52);
    wash.addColorStop(0,cream); wash.addColorStop(.62,main); wash.addColorStop(1,dark);
    for(const side of [-1,1]){
      c.save(); c.translate(50,0); c.scale(side,1);
      if(kind===0){
        pen('M8 25C10 15 12 2 21 2.8C32 3.7 27 19 23 29Z',main);
        path(c,'M13 23Q17 4 22 9Q26 12 19 25','#d96976');
        pen('M15 10Q17 5 21 5.8',null,milk,1.7);
      }
      if(kind===2){
        pen('M15 23Q27 6 34 6Q39 7 37 36Z',main);
        pen('M23 22Q31 11 33 13L33 29Z','#f9b7ac',ink,1);
      }
      if(kind===4){
        oval(c,26,21,13,13,main,ink,1.7);
        oval(c,26,21,7.6,7.6,'#a774a9',ink,1);
        oval(c,26,22,5,5,'#f7c2c6');
      }
      oval(c,19,88,10,6.6,kind===1?'#f2a043':dark,ink,1.45,.15);
      c.restore();
    }
    if(kind===1)pen('M42 20Q28 7 41 7Q45 7 48 11Q47 1 54 3Q60 4 56 14Q66 9 64 16L57 22',main);
    if(kind===3){
      pen('M49 24Q51 4 72 4Q70 19 51 19Q42 2 30 7Q31 19 49 20','#72ae61');
      pen('M50 20Q56 13 64 10M49 20L37 11',null,ink,1);
    }
    const wool='M16 34C12 29 20 23 25 24Q25 17 36 19C34 14 42 11 48 16Q56 10 62 17Q73 14 74 23C81 20 87 27 84 33Q94 34 91 44C98 47 97 55 93 58Q100 65 91 70Q92 79 83 79Q81 88 72 86C69 94 58 91 56 90Q49 96 42 90Q33 94 28 86Q19 89 17 80Q6 80 9 71Q0 67 6 59Q0 52 8 45Q4 36 16 34Z';
    const shape=pen(wool,wash,ink,1.7);
    c.save(); c.clip(shape);
    path(c,'M-1 58 Q10 73 18 71Q23 82 33 79Q40 87 48 84Q58 89 65 81Q78 81 78 75Q91 73 99 53L100 99H0Z',dark+'78');
    path(c,'M8 46Q9 30 25 30Q29 20 39 23Q55 10 70 25Q63 24 54 30Q50 27 40 33Q31 30 22 41Q13 39 8 46',milk+'66');
    if(kind===2){
      pen('M36 14Q39 39 43 16 M46 13Q50 47 54 13 M57 14Q62 40 64 14',dark,null);
      path(c,'M12 60Q20 43 32 51Q40 55 45 52Q50 49 56 53Q63 56 69 51Q86 45 88 66Q82 83 61 82Q50 90 36 82Q17 84 12 60',milk+'dc');
    }
    if(kind===0)path(c,'M29 64Q30 56 39 58Q42 52 50 54Q59 53 61 58Q71 57 71 67Q68 77 51 76Q32 77 29 64',milk+'bf');
    if(kind===3)path(c,'M17 73Q25 56 38 64Q48 56 59 63Q77 57 83 75L74 89H26Z',milk+'bf');
    if(kind===4)oval(c,50,64,15,11,milk+'e0');
    for(let i=0;i<1850;i++){
      const x=random()*100,y=random()*100,dx=(x-45)*.05+random()*2-1;
      c.globalAlpha=.06+random()*.22;
      const p=new Path2D();p.moveTo(x,y);
      p.quadraticCurveTo(x+dx,y-.3,x+dx*1.35,y+random()*2.5);
      path(c,p,null,i%3===0?dark:'#fffdf1',.35+random()*.86);
    }
    c.globalAlpha=1;
    for(let i=0;i<125;i++){
      const x=random()*96,y=random()*95;
      if(x>19&&x<81&&y>34&&y<74) continue;
      c.save();c.translate(x,y);c.rotate((x-49)*.018);
      pen('M-1 0Q1 -2 2 .4',null,i%2?ink+'48':milk+'aa',.85);
      c.restore();
    }
    pen('M13 43Q10 37 18 36M22 30Q23 27 26 28M31 24Q34 22 38 23M43 19Q46 17 48 19M8 54Q7 51 10 49',null,'#fffbeaab',2.5);
    c.restore();
    pen('M9 42Q6 36 15 33M28 21Q30 17 36 18M86 33Q94 34 92 41M88 77Q84 81 81 80M18 82Q21 89 28 87M38 92L42 91',null,ink+'92',.8);
    for(const side of [-1,1]){
      c.save(); c.translate(50,0); c.scale(side,1);
      // Little tucked paws.
      pen('M21 77C18 70 31 68 32 75Q32 79 28 80',main,ink,1.15);
      pen('M23 74L25 73',null,milk,1.65);
      pen('M38 67L41 64M37 70L39 68',null,ink+'88',.9);
      c.restore();
    }
    if(kind===0)flower(c,77,29,.99,.15);
    if(kind===4){
      pen('M24 22Q26 30 38 30Q32 39 24 35Q17 32 24 22','#fff2bc','#886479',1);
      path(c,'M38 19L40 23L44 24L40 26L39 30L37 26L33 25L37 23Z','#fff5c4');
    }
    return c.canvas;
  }
  function face(kind,mood) {
    const c=sheet(300),ink='#48352f';
    c.scale(3,3);
    const pen=(d,w=2.2)=>path(c,d,null,ink,w);
    for(const side of [-1,1]){
      c.save(); c.translate(50,0); c.scale(side,1);
      const x=[16,15,17,16,16][kind],y=kind===2?51:52;
      oval(c,24,61,8.2,4.5,kind===0?'#f06777a8':'#f37e75a8',null,0,.07);
      pen('M22 59.6l-1 2m5 -2l-1 2',.75);
      if(mood==='joy')pen('M10 53Q15 43 21 52',3.1);
      else if(mood==='blink')pen('M11 52Q16 55 21 52',2.5);
      else {
        oval(c,x,y,4.5,5.7,ink);
        oval(c,x,y+2.6,2.8,2,'#875542');
        oval(c,x-side*1.25,y-2.3,1.68,1.8,'#fffef3');
        oval(c,x+side*1.5,y+2,.74,.74,'#ffeccc');
        if(kind===0)pen('M19 50l2 -2',1.35);
      }
      if(kind===1)pen('M12 40Q15 38 18 40',1.4);
      if(kind===2)pen('M28 57L36 55M29 61L35 62',1.3);
      c.restore();
    }
    if(kind===1){
      path(c,'M42 58Q49 50 58 58Q53 68 42 58','#f59b32',ink,1.7);
      pen('M44 59Q50 61 56 59',1);
    }else if(mood==='joy'){
      path(c,'M43 58Q49 60 57 58Q56 69 50 69Q44 69 43 58',ink,ink);
      path(c,'M46 65Q50 62 54 65Q50 71 46 65','#ff9b91');
    }else if(mood==='sad') oval(c,50,61,3.4,4.3,ink);
    else if(kind===3)pen('M43 58Q49 67 57 58');
    else {
      oval(c,50,56.7,kind===4?5:3.3,kind===4?3.5:2.35,ink);
      pen('M50 58Q50 65 44 62M50 58Q51 65 56 62',1.85);
      if(kind===0)path(c,'M48 63L52 63Q50 69 48 63','#fffdf1',ink,1);
    }
    return c.canvas;
  }
  const bodies=[],faces={};
  function puff(c,k,x,y,size,mood='',angle=0,squash=1) {
    const base=bodies[k]??=body(+k), expression=faces[k+mood]??=face(+k,mood);
    c.save(); c.translate(x,y+size*.42*(1-squash)); c.rotate(angle); c.scale(size/squash,size*squash);
    c.drawImage(base,-.5,-.5,1,1);
    c.drawImage(expression,-.5,-.5,1,1);
    c.restore();
  }
  function star(c,x,y,r,lit=true) {
    c.save();c.translate(x,y);c.scale(r/12,r/12);
    path(c,'M-2 -10Q0 -15 2 -10L4 -5L10 -4Q14 -3 11 0L7 4L8 10Q8 13 5 11L0 8L-6 11Q-9 12 -8 8L-7 4L-11 0Q-14 -4 -9 -4L-4 -5Z',lit?'#ffcf62':'#eee6d6',lit?'#9e6436':'#ac9b83',1.3);
    if(lit)path(c,'M-2 -5L0 -9M-8 -2L-6 -2',null,'#fff6bd',1.8);
    c.restore();
  }
  function paper() {
    const c=sheet(240),r=rng(49);
    for(let i=0;i<15500;i++){
      c.fillStyle=i%2?'rgba(120,81,49,.037)':'rgba(255,255,255,.125)';
      c.fillRect(240*r(),240*r(),.45+r(),.45+r());
    }
    for(let i=0;i<350;i++){
      const x=r()*240,y=r()*240;
      path(c,`M${x} ${y}l${r()*5-2} ${r()*4-2}`,null,'#98623b19',.5);
    }
    return c.canvas.toDataURL();
  }
  return {puff,star,flower,colors,oval,path,paper,rng};
})();