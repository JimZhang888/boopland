// Small watercolour studies are drawn in the same perspective as the paper stack.
window.StackArt=(()=>{
  'use strict';
  const ink='#6b513b',cream='#ffefc7',red='#d97b55',blue='#87b9bd',gold='#eab85e',green='#98b488';
  const palettes=[
    ['#99c8cb','#f2c376','#eca281','#d9d792','#9dcbd3','#b4c985','#f3d397'],
    ['#b2c597','#f3c377','#e79b75','#f5da9c','#92b8b0'],
    ['#87bac7','#f7e8cc','#e89276','#f6dfae','#88b7be','#65959c'],
    ['#94b4ab','#edc17f','#9dacbd','#e9ab84','#daba95']
  ];
  function shape(c,d,fill,edge=ink,w=1.35){
    const path=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(path);}
    if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(path);}
  }
  function oval(c,x,y,rx,ry,fill,edge){
    c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
    c.fillStyle=fill;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=1.2;c.stroke();}
  }
  function flag(c,x,y){
    c.save();c.translate(x,y);
    shape(c,'M0 0L1 -23 Q10 -26 17 -19L1 -15',red);
    oval(c,1,-24,1.8,1.8,gold,ink);c.restore();
  }
  function illustrate(canvas,id){
    const c=canvas.getContext('2d');
    c.save();c.clearRect(0,0,canvas.width,canvas.height);
    c.scale(canvas.width/112,canvas.height/100);c.lineCap=c.lineJoin='round';
    oval(c,54,87,42,6,'#bc916131');
    if(!id){
      for(let i=0;i<5;i++){
        c.save();c.translate(i===4?16:0,72-9*i-(i===4?7:0));
        shape(c,'M14 0L48 13L83 0V9L48 22L14 9Z',cream);
        shape(c,'M14 0L48 13V22L14 9Z',palettes[0][i]);
        shape(c,'M14 0L48 -13L83 0L48 13Z',palettes[0][i]);
        shape(c,'M17 6l28 10m12 0 4 -4m2 3 3 -4m4 1 2 -3',null,'#8b634994',.85);
        c.restore();
      }
      shape(c,'M15 22L36 13M19 13L14 22L24 23',null,'#597556',2);
    }else if(id===1){
      shape(c,'M19 46L73 46 93 38 94 78 73 87 19 85Z',cream);
      shape(c,'M73 46L93 38 94 78 73 87Z','#d7ab76');
      shape(c,'M15 45L35 21 84 21 100 41 70 48Z',red);
      shape(c,'M69 47L84 21 100 41Z','#ab6043');
      for(let i=0;i<4;i++)shape(c,'M'+(27+11*i)+' 43l12 -19',null,'#ffdb9e',1);
      shape(c,'M40 85V66Q44 51 56 63L57 86Z',green);
      shape(c,'M25 61h9v11h-9Zm35 0h9v11h-9Zm20 -5 8 -3v12l-8 3Z',blue);
      shape(c,'M34 36h27v16h-27Z',cream);
      shape(c,'M34 36L47 46 61 36M35 51L43 43M60 51L52 43',null);
      oval(c,53,73,1.5,1.5,ink);flag(c,65,25);
    }else if(id===2){
      shape(c,'M34 83L44 32H68L77 84Q54 94 34 83Z',cream);
      shape(c,'M40 51L70 45 72 56 38 63ZM35 75L74 66 76 77 40 86 34 83Z',red);
      shape(c,'M61 35L65 87 77 84 68 34Z','#7d543333',null);
      shape(c,'M38 32V20H73V32Z',gold);
      shape(c,'M33 20Q55 -6 78 20ZM32 32H78L72 38H40Z',blue);
      shape(c,'M48 21v11m14 0V21M55 9V3M49 88V78Q55 69 61 78V88',ink);
      oval(c,55,55,4,4,blue,ink);
      shape(c,'M20 31l11 -4m-10 -7 9 3m50 4 12 4m-11 -8 10 -4',null,gold,2);
    }else{
      shape(c,'M34 85V34H78V85Z','#d6ac7b');
      shape(c,'M26 36L56 7 85 36Z',green);
      shape(c,'M28 35H84V41H28ZM29 65H82V71H29ZM29 83H82V89H29Z',cream);
      shape(c,'M42 83V72H49V83M62 83V72H69V83','#80604a');
      oval(c,55,51,16,16,cream,ink);
      shape(c,'M55 40V51L63 55M43 51h2m20 0h2M55 61v2M55 4v5',null,ink,1.9);
      oval(c,55,4,2.5,2.5,gold,ink);
    }
    c.restore();
  }
  // A tiny site foreman leans into each pass, folds his wings and blinks.
  function bird(c,x,y,s,clock,face,mood){
    c.save();c.translate(x,y);c.scale(s*face,s);c.lineJoin=c.lineCap='round';
    const beat=Math.sin(clock*13),happy=mood==='perfect',flying=mood==='miss';
    if(!flying)oval(c,0,0,24,5,'#76513136');
    c.translate(0,flying?-7*beat:happy?-6:Math.sin(clock*3));
    shape(c,'M-11 -12L-37 -22Q-41 -17 -27 -9L-33 -10Q-30 -2 -14 -6Z','#9b704b');
    shape(c,'M-9 -8v7l-6 1m6 -1 5 1M9 -8v7l-4 1m4 -1 6 1',null,ink,1.9);
    shape(c,'M-22 -19C-23 -41 1 -54 17 -39C34 -20 17 -2 0 -4Q-20 -4 -22 -19Z','#d59a61');
    shape(c,'M-5 -8C-11 -18 -7 -31 18 -33Q28 -18 12 -8Q3 -3 -5 -8Z','#fff1d5',null);
    shape(c,'M18 -28L30 -22L19 -19Z',gold);
    shape(c,'M-19 -20Q0 -12 18 -20L16 -15Q1 -8 -20 -15L-35 -11L-29 -17L-38 -20Z',red);
    c.save();c.translate(-12,-18);c.rotate(flying?1.4+beat*.9:happy?1.5:.18);
    shape(c,'M4 0Q-9 -11 -19 3Q-12 11 1 8Q5 6 4 0Z','#af7b52');
    shape(c,'M-13 3l5 1m-1 -5 5 2',null,cream,1.1);c.restore();
    if(happy||clock%4>3.84)shape(c,'M6 -26q4 -5 8 0',null,ink,2.3);
    else {oval(c,10,-27,2.5,3.3,ink);oval(c,11,-28,1,1,'white');}
    oval(c,5,-22,4,2.3,'#e38c73');
    shape(c,'M-21 -34Q-20 -55 0 -54Q18 -53 21 -37Z',gold);
    shape(c,'M-7 -37Q-7 -52 -1 -56L5 -55Q1 -47 2 -37Z','#ffdf8a');
    shape(c,'M-24 -36Q0 -40 25 -38Q30 -34 25 -33L-24 -31Z','#f4be57');
    shape(c,'M-16 -41q2 -6 6 -7M7 -49l4 3',null,cream,2);c.restore();
  }
  return {illustrate,bird,palettes,flag};
})();