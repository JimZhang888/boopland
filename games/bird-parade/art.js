// The illustrations use a 100-unit perch spacing, including the beak and tail.
const Aviary = (() => {
  const ink = '#574534', cream = '#fff5d9';
  // crown, mantle, flight feathers, highlights, cheek
  const plumage = [
    ['#f8cf60','#efa637','#b97132','#ffeaa1','#ef8760'],
    ['#89c6d0','#579db4','#406a87','#c5e9df','#ee987a'],
    ['#f39a7c','#df715d','#ab5050','#ffcf9d','#ef795d'],
    ['#b5cf7b','#83ae6e','#4c8064','#e5edaa','#f39666'],
    ['#b8afd7','#9488bd','#705e92','#e4daf2','#f4988a'],
    ['#ce9975','#ae735c','#785347','#f9ce97','#ee9070']
  ];
  const paths = new Map();
  function tools(c) {
    c.lineJoin = c.lineCap = 'round';
    function paint(p,f,s,w) {
      if(f) {c.fillStyle=f; c.fill(p)}
      if(s && w) {c.strokeStyle=s; c.lineWidth=w; c.stroke(p)}
    }
    function shape(d,f,s=ink,w=1.65) {
      if(!paths.has(d))paths.set(d,new Path2D(d));
      paint(paths.get(d),f,s,w)
    }
    const line = (d,s=ink,w=1.4)=>shape(d,null,s,w);
    function oval(x,y,a,b,f,s,w=1.5,r=0) {
      const p=new Path2D();p.ellipse(x,y,a,b,r,0,Math.PI*2);paint(p,f,s,w)
    }
    return {shape,line,oval}
  }
  function bird(c,d,color,blink=false,flap=null) {
    const {shape,line,oval}=tools(c), [hat,coat,deep,shine,blush]=plumage[color];
    const air=flap!==null, front=!air&&(d===2||d===6);
    function beak() {
      shape('M-14 -9 Q-6 -8 5 0 Q-3 5 -14 9 Q-18 1 -14 -9Z','#ffb437','#634128',2);
      shape('M-15 1 L3 0 Q-5 5 -14 8Z','#e88233',null);
      line('M-15 1 L3 0','#81512d',1.35);
      line('M-11 -6 L-6 -4','#fff2a7',1.65)
    }
    function eye(x,y,r=1) {
      c.save();c.translate(x,y);c.scale(r,r);
      if(blink)line('M-4 0 Q0 -4 4 0',ink,2.3);
      else {
        oval(0,0,4.7,5.35,'#392f27');
        oval(1,-2,1.6,1.6,'#fffef4');
        oval(-1.6,2,1,.75,'#967657')
      }
      c.restore()
    }
    function feet(){
      line('M-8 22 L-10 34 M7 23 L5 34','#815133',2.2);
      line('M-13 36 Q-12 30 -9 34 L-8 36 M-9 33 Q-5 31 -5 36 M2 36 Q3 29 6 34 L7 36 M6 33 Q10 31 10 36',ink,1.7)
    }
    function spread(back){
      c.save();c.translate(-7,1);c.rotate(flap*1.12+(back?.34:0));c.scale(back?.86:1,back?.84:1);
      shape('M3 9 C-13 19 -29 6 -34 -3 Q-36 -8 -30 -7 C-42 -19 -43 -26 -35 -23 C-47 -44 -40 -48 -34 -41 C-31 -37 -18 -31 -8 -25 Q7 -17 10 -3',back?coat:hat,ink,1.7);
      shape('M-33 -3 Q-35 -7 -29 -6 Q-44 -24 -35 -21 Q-43 -37 -39 -43 L-18 -21 Q-30 -23 -19 -13 Q-27 -15 -19 -6 Q-22 -6 -20 5Z',deep,null);
      line('M-35 -23 Q-30 -16 -24 -14 M-30 -7 L-24 -4',ink,1.35);
      line('M-14 -16 Q-8 -10 -12 -11 M-17 -8 Q-11 -2 -15 -3 M-13 0 L-10 2',shine,2.7);
      c.restore()
    }
    c.save();
    if(front){
      const down=d===2;
      if(!down)feet();
      if(down) {
        shape('M-14 -22 Q-26 -43 -17 -42 L-6 -37 Q1 -51 7 -37 L18 -42 Q24 -39 13 -21Z',coat);
        line('M-6 -37 L-4 -30 M7 -37 L5 -30')
      }
      shape('M-31 1 C-30 -22 -17 -31 -1 -31 C21 -32 31 -17 31 3 Q32 31 0 30 Q-33 29 -31 1Z',hat);
      oval(0,down?10:8,25,21,cream);
      for(let m of [-1,1]){
        c.save();c.scale(m,down?-1:1);
        shape('M23 -7 C33 -6 38 8 35 24 Q32 28 28 22 Q22 24 19 16 Q14 3 23 -7Z',coat);
        shape('M22 9 Q29 16 35 10 Q37 30 29 21 Q24 24 22 9',deep,null);
        line('M27 3 L28 6 M31 1 L32 4',shine,2.3);
        line('M29 21 L27 17');
        c.restore()
      }
      if(down){
        shape('M-27 -3 Q-17 -20 1 -17 Q24 -17 27 3 Q30 31 1 34 Q-29 32 -27 -3Z',hat);
        shape('M-25 10 Q-17 5 -8 15 Q0 23 10 14 Q17 6 25 10 Q22 31 0 33 Q-23 30 -25 10',cream,null);
        line('M-10 -7 L-6 -4 M-3 -9 L0 -5 M5 -9 L8 -6',shine,2.8)
      } else {
        shape('M-25 -11 Q-19 -31 0 -32 Q17 -33 25 -11 Q17 -6 9 -8 L1 -3 Q-6 -9 -13 -7 Q-21 -6 -25 -11',hat,null);
        line('M-9 12 L-6 15 M-2 9 L1 12 M5 14 L8 16','#ebd3a9',2.5)
      }
      for(let m of [-1,1]){
        oval(19*m,down?20:-5,5.5,3.4,blush);
        eye(m*14,down?11:-14,.88)
      }
      c.translate(0,down?41:-41);c.rotate(down?1.57:-1.57);beak()
    } else {
      if(!air)feet();
      if(d>=3&&d<=5)c.scale(-1,1);
      const tilt=[0,1,2,1,0,-1,-2,-1][d];
      c.rotate(tilt*Math.PI/4);
      if(air)spread(true);
      c.save();c.translate(-21,9);c.rotate(air?.47+flap*.12:tilt===-1?.56:tilt===1?-.22:0);
      shape('M4 5 Q-8 12 -19 10 Q-24 9 -20 5 L-14 2 Q-28 0 -25 -5 Q-24 -8 -8 -7 L4 -6Z',deep);
      line('M-16 2 L-8 0',ink);line('M-20 -4 L-11 -4 M-16 7 L-10 5',hat,1.6);
      c.restore();
      shape('M-30 8 C-28 -8 -21 -18 -12 -23 Q-19 -32 -15 -33 Q-10 -34 -5 -30 Q-9 -39 -1 -35 L6 -31 C23 -31 34 -21 34 -4 C36 15 24 29 2 29 Q-22 30 -30 8Z',hat);
      shape('M-29 8 Q-27 -7 -16 -16 Q-17 -1 -2 -1 L-5 24 Q-22 24 -29 8',coat,null);
      shape('M-13 24 Q-9 7 2 4 Q9 -8 21 -5 Q30 -4 33 -9 C38 17 20 36 -13 24',cream,null);
      shape('M-17 22 Q7 33 26 16 Q19 28 3 28 Q-11 29 -17 22','#e9c89d',null);
      line('M-30 8 C-28 -8 -21 -18 -12 -23 M34 -7 C37 15 24 29 2 29 Q-22 30 -30 8',ink,1.7);
      line('M-6 -23 Q-1 -26 3 -25 M7 -25 L10 -24',shine,2.6);
      line('M15 12 L18 14 M19 8 L22 10 M11 17 L14 18','#e7cda7',1.9);
      oval(10,1.3,7.7,4.5,blush);
      line('M7 0 L6 2 M11 0 L10 2','#ffe0b1',1.25);
      eye(18,-8);
      c.save();c.translate(43,-2);beak();c.restore();
      if(air)spread(false);
      else {
        shape('M-4 -7 C8 -4 5 12 -10 15 Q-20 18 -28 11 Q-34 11 -34 6 Q-28 3 -23 -3 Q-16 -11 -4 -7Z',coat);
        shape('M-33 6 Q-27 5 -18 -3 Q-20 6 -15 4 Q-14 10 -7 9 L-4 11 Q-17 19 -27 10 Q-33 10 -33 6Z',deep,null);
        line('M-28 11 L-21 8 M-23 14 L-17 11',ink,1.2);
        line('M-14 -1 Q-12 3 -10 0 M-8 -3 Q-5 1 -4 -2 M-9 5 Q-7 8 -4 5',shine,2.1);
        line('M-25 4 L-21 1 M-13 12 L-10 11',hat,1.4)
      }
    }
    c.restore()
  }
  function leaf(c,x,y,a,s,f='#97b776',outline='#687651'){
    const {shape,line}=tools(c);
    c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
    shape('M0 0 Q6 -14 28 -9 Q24 -3 19 1 Q7 7 0 0Z',f,outline,1.25);
    line('M0 0 Q8 -4 18 -5 M9 -3 L13 0',outline,1); c.restore()
  }
  function twig(c,len,seed,detail=1) {
    const {line,oval}=tools(c);
    c.save();if(seed%2)c.scale(-1,1);
    c.scale((len+69)/100,1);
    line('M-50 0 C-22 -2 16 2 50 -1','#806045',4.1);
    line('M-49 -.5 C-27 -2 20 1 49 -1.6','#dbad78',2);
    line('M-41 1 L-31 1 M22 1 L28 1','#886343',.9);
    c.restore();
    if(!detail)return;
    c.save();if(seed%2)c.scale(-1,1);c.translate(-len/2-27,0);
    line('M3 0 Q-6 -4 -9 -10','#896846',1.9);
    leaf(c,-4,-4,4,.62);leaf(c,-3,-3,3,.54,'#b6c97b');
    if(seed%3===0) {
      oval(-7,-12,4.4,4.5,'#de7a54','#975d49',1.3);
      oval(-8,-14,1.4,1,'#ffcf91')
    }
    c.restore()
  }
  function feather(c,x,y,a,size,co=0) {
    const {shape,line}=tools(c);
    const [hat,coat,deep]=plumage[co];
    c.save();c.translate(x,y);c.rotate(a);c.scale(size,size);
    shape('M-15 5 Q-18 -7 -6 -10 L-8 -6 Q-2 -12 19 -7 Q17 -2 9 3 L4 3 L6 5 Q-5 11 -15 5Z',hat,deep,1.5);
    shape('M-14 5 L13 -4 L8 2 L2 2 L5 5 Q-6 9 -14 5',coat,null);
    line('M-22 10 Q-12 3 12 -4',deep,1.7);c.restore()
  }
  function star(c,x,y,s,f='#ffcd53') {
    c.save();c.translate(x,y);c.scale(s,s);
    tools(c).shape('M0 -10 Q1 -2 8 0 Q1 2 0 10 Q-2 2 -8 0 Q-2 -2 0 -10Z',f,'#af701f',1);
    c.restore()
  }
  function noise(){
    const tile=document.createElement('canvas');tile.width=tile.height=180;
    const ctx=tile.getContext('2d'),bits=ctx.createImageData(180,180);
    let r=21;
    for(let i=0;i<bits.data.length;i+=4){
      r=(Math.imul(r,1664525)+1013904223)>>>0;
      bits.data[i]=bits.data[i+1]=bits.data[i+2]=(r & 32768)?255:47;
      bits.data[i+3]=(r>>>24)*.063
    }
    ctx.putImageData(bits,0,0);return tile
  }
  return {bird,leaf,star,feather,twig,noise,tools,plumage}
})();

