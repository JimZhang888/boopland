// Illustration coordinates are in paper units. Each sprite uses a single
// local transform, so the same ink paths work at every display density.
const PicnicArt = (() => {
  const ink='#564638', paper='#fff8df', glass='#d2e6e1';
  const palettes=[
    ['#ed958c','#cb6960','#fff5df','#f8c4b4'],
    ['#efba59','#cf8f3e','#e1ac77','#f2c18b'],
    ['#83b7d4','#5585a5','#b3c6cd','#f3b0a3'],
    ['#91bb87','#62946b','#b3cf80','#e6edaf'],
    ['#b5a2d0','#866aa1','#fff8eb','#776963']
  ];
  const cache=new Map();
  let c;
  function draw(ctx,fn) {
    const prev=c; c=ctx;c.save(); c.lineJoin=c.lineCap='round';
    fn();c.restore(); c=prev;
  }
  function place(x,y,s,fn,angle=0,sy=s){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(s,sy);fn();c.restore();
  }
  function shape(p,fill,stroke,width) {
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p)}
  }
  function path(d,fill,stroke=ink,w=1.65) {
    let p=cache.get(d);
    if(!p) {p=new Path2D(d);cache.set(d,p)}
    shape(p,fill,stroke,w);
  }
  function line(d,color=ink,w=1.5){path(d,null,color,w)}
  function oval(x,y,a,b,f,st=null,w=1.6,angle=0){
    const p=new Path2D();p.ellipse(x,y,a,b,angle,0,Math.PI*2);shape(p,f,st,w);
  }
  function box(x,y,w,h,r,f,st=null,sw=1.5){
    const p=new Path2D();p.roundRect(x,y,w,h,r);shape(p,f,st,sw);
  }
  function text(t,x,y,size,col=ink,weight=700){
    c.fillStyle=col;c.font=weight+' '+size+'px "Trebuchet MS",Arial,sans-serif';
    c.textAlign='center';c.textBaseline='middle';c.fillText(t,x,y);
  }
  function bloom(x,y,s,petal='#fffef3',center='#ebb44a'){
    place(x,y,s,()=>{
      for(let a=0;a<6;a++)place(0,0,1,()=>oval(0,-5,2.9,4.6,petal,'#99743b',.65),a*1.047);
      oval(0,0,3.8,3.6,center,'#987239',.9);
    });
  }
  function face(k,happy=false,blink=false) {
    const [,,fur,inside]=palettes[k];
    if(k===0) {
      path('M-22 -12 C-42 -56 -17 -64 -9 -19 L0 -20 C1 -54 24 -63 16 -13Z',fur);
      path('M-18 -18Q-31 -50 -22 -44 Q-17 -40 -14 -19M5 -17 Q8 -45 14 -43 Q18 -36 10 -16',inside,null);
    } else if(k===1 || k===4){
      for(const d of [-1,1]){
        oval(18*d,-16,10.5,10,k===4?'#554d48':fur,ink,1.9);
        oval(18*d,-15,5.8,5.5,k===4?'#71665e':'#bb7e55');
      }
    } else if(k===2){
      path('M-24 -4 Q-28 -34 -22 -31 Q-15 -30 -8 -20L6 -20 Q20 -36 23 -29 Q27 -16 23 -3Z',fur);
      path('M-22 -11L-22 -25L-12 -16 M11 -17L20 -25L20 -11',inside,null);
    }
    if(k===3) {
      path('M-26 -7C-28 -25 -12 -29 -6 -18Q0 -19 6 -17 C13 -31 29 -22 26 -6 C37 25 -35 28 -26 -7Z',fur,ink,2);
    } else {
      path('M-26 -4 C-26 -26 20 -30 25 -6 C35 23 -35 25 -26 -4Z',fur,ink,2);
    }
    path('M-23 6 Q-5 21 24 4 Q16 16 -1 15 Q-18 15 -23 6','#9e69351d',null);
    if(k===2){
      path('M-17 -15L-10 -18Q-9 -6 -17 -15M-7 -20L-1 -20Q-3 -6 -7 -20M4 -20L10 -18Q4 -7 4 -20','#718e9d',null);
      line('M-20 1L-30 -1 M-20 4L-29 6 M18 1L30 -2 M19 5L29 6',ink,1.4);
    }
    if(k===1||k===2)oval(-3,5,10,7,'#ffebc7');
    for(const d of [-1,1]){
      let x=d*11-2,y=-4;
      if(k===4)oval(x,y,6.8,8.3,'#5c5451',null,0,d*-.55);
      if(k===3){x=15*d;y=-14;oval(x,y,7.3,6.7,'#fffae7')}
      const eye=k===4?'#fff8eb':'#43352c';
      if(happy||blink)place(x,y,1,()=>line(blink?'M-3 0L3 0':'M-3 1Q0 -4 3 1',eye,2.1));
      else {
        oval(x-1,y,2.5,3.35,eye);
        if(k!==4)oval(x-1.6,y-1.45,.84,.94,'white');
      }
      oval(d*17-1,3.6,4.8,2.75,'#ec8977a6',null,0,d*-.12);
    }
    if(k!==3)path('M-6 1 Q-4 -1 0 1 Q-2 6 -6 1',k===0?'#e38b79':ink,ink,1);
    line(k===3?'M-11 -5 Q-1 4 9 -6':'M-3 3 Q-5 9 -9 5 M-3 3 Q-1 9 3 5',ink,1.45);
    if(k===0)bloom(15,-17,.74,'#ffdb76','#d38145');
    if(k===1)line('M-5 -17 Q-9 -24 -3 -20 L0 -23 L3 -19',ink,1.4);
    if(k===3)path('M2 -18Q3 -31 15 -30 Q13 -20 2 -18','#74a36c',ink,1.2);
  }
  // Feet at the origin, negative y upwards.
  function pal(k,step=0,happy=false,blink=false){
    const [paint,shade,fur]=palettes[k];
    oval(6,-23,15,16,'#bf8753',ink);
    box(11,-36,16,24,6,'#d8a060',ink);
    path('M12 -30Q24 -26 28 -32L27 -25Q17 -21 12 -25','#eabc7c',ink,1.2);
    oval(21,-26,1.3,1.3,ink);
    for(let d of [-1,1])place(d*7,-9,1,()=>{
      path('M-6 -4L6 -4L5 5Q2 10 -9 7Q-12 3 -6 1Z',fur);
      line('M-8 5L-6 5','#976c50',1);
    },step*d*.68);
    path('M-9 -36C-12 -29 -20 -10 -10 -7Q0 -3 11 -9Q16 -14 10 -35Z',fur);
    oval(-4,-19,8,10,'#fff4db');
    path('M-13 -30L-3 -17L9 -32L23 -27L18 -34L25 -39L2 -38Z',paint,ink,1.5);
    line('M-8 -28L-3 -23L1 -28','#fff0ce',1.3);
    place(8,-27,1,()=>path('M-1 -2 Q-9 11 -1 12 Q6 11 5 0',fur),happy?-1:step*.55);
    place(-1,-45,1,()=>face(k,happy,blink),-.065+step*.055);
  }
  function wheel(x,y){
    oval(x+2,y,14,14.8,'#514d47',ink,1.9);
    oval(x-1,y,12,14,'#625d56',ink);
    oval(x-1,y,7.5,8.7,'#f9eccf',ink,1.45);
    oval(x-1,y,3.7,4.6,'#afa997',ink,1.15);

  }
  // 196 x 112 vintage excursion bus. The seats are actual windows.
  function bus({kind:k,cap,used},showCount=true) {
    const [paint,shade]=palettes[k];
    oval(96,101,92,6,'#5e483223');
    oval(51,93,15,13,ink);oval(175,91,13,12,ink);
    path('M6 85L184 78L182 94L10 98Z',ink);
    path('M6 89 Q2 66 9 41L14 24 Q17 10 36 9 Q92 5 171 7 Q188 8 190 25L192 84Q192 92 181 93L50 98L14 96 Q6 96 6 89Z',paper,ink,2.3);
    path('M13 26 Q18 8 37 9 Q107 5 170 7 Q185 7 189 22Q104 19 50 24Z',paint,ink,1.6);
    line('M26 16Q46 11 114 12 M124 12L155 11','#fff6d3',2);
    path('M6 57L49 58L191 54L192 85Q191 92 183 93L48 98L13 96 Q4 96 6 87Z',paint,ink,1.8);
    path('M7 82L46 85L190 80L190 90L51 97L9 94Z',shade,null);
    path('M49 26 Q45 54 48 96L10 94L5 76L8 45L14 27Z','#8c613411',null);
    line('M47 25 Q43 66 48 95M49 82L189 77',ink,1.15);
    path('M15 33 Q16 29 19 29L39 29 Q43 29 42 34L40 51Q39 54 35 53L12 52Q8 51 15 33Z',glass,ink,1.7);
    path('M23 30L30 30L15 50L11 50ZM35 30L38 30L22 51L19 51Z','#fffdf1c9',null);
    line('M20 52L34 46 M31 47L37 44',ink,1.35);
    box(3,37,6,12,2,shade,ink);
    for(let i=0;i<cap;i++){
      const span=101/cap,x=82+i*span,y=26-i*.6,w=span-3.7;
      box(x,y,w,25,4,glass,ink,1.65);
      c.save(); c.beginPath();c.roundRect(x,y,w,25,4);c.clip();
      if(i<used)place(x+w/2,y+16,Math.min(.5,w/54),()=>face(k,true));
      else{
        pathSeat(x,y,w);
      }
      c.restore();
    }
    path('M52 33Q52 27 57 27L73 27Q77 27 77 31L77 49L52 50Z',glass,ink);
    line('M55 44L65 30 M61 43L69 32','#fffef1a3',3.1);
    line('M49 89L188 84','#fff3cb',2.7);
    line('M52 59L189 55','#fffce3',2);
    box(13,71,19,8,4,'#ffedcb',ink);
    line('M17 75L28 75',ink,1.35);
    for(const x of [9,38]){
      oval(x,65,5,5.4,'#fff9cd',ink,1.45);
      oval(x-1,64,2.5,2.5,'#f2cc6e');
    }
    box(2,84,45,8,4,'#f5edd7',ink,1.6);
    box(14,83,16,8,2,'#f3c75e',ink,1.1);
    box(184,63,8,11,3,'#e68765',ink);
    box(179,84,15,7,2,paper,ink);
    wheel(61,93);wheel(160,90);
    oval(67,57,23,22,'#fffbeb',ink,1.8);
    place(67,61,.74,()=>face(k));
    if(showCount) {
      const w=used!=null?50:30;
      box(119-w/2,55,w,28,10,paper,ink,1.35);
      text(used!=null?used+'/'+cap:cap,119,70,used!=null?20:24);
    } else {
      bloom(119,69,1.12);
      line('M98 69L104 69 M134 68L141 68',paper,2);
    }
  }
  function pathSeat(x,y,w) {
    place(x,y,1,()=>{
      path('M2 13L10 1L15 1L3 19Z','#ffffffaa',null);
      box(w*.35,15,w*.56,17,4,'#94aca6','#77897d',1);
    });
  }
  return {draw,place,path,line,oval,box,text,bloom,face,pal,bus,palettes};
})();
