// Small watercolour studies painted in island-local coordinates.
(function(root) {
  'use strict';
  root.postArt = function(ctx) {
    const ink='#73573e', teal='#456f69';
    function brush(d,fill,stroke=ink,w=1.35) {
      const p=new Path2D(d);
      if(fill){ctx.fillStyle=fill;ctx.fill(p);}
      if(stroke){ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke(p);}
    }
    function dot(x,y,r,col) {
      ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
    }
    function letter(x,y,size,angle) {
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(size,size);
      brush('M-15 -10L14 -11L16 9L-14 10Z','#fff6d9');
      brush('M-14 9L-2 -2L15 9M-14 -9L0 2L14 -10',null,'#976e48',1.1);
      brush('M-13 -8L0 1L13 -9Z','#f4dfb5',null);
      dot(0,2,3.7,'#b34c37');dot(-.7,1,1.7,'#e58b64');
      brush('M-11 5L-9 3M10 5L12 7',null,'#dab87e');
      ctx.restore();
    }
    function stamp(x,y){
      ctx.save();ctx.translate(x,y);ctx.rotate(-.25);
      const seal='#aa4f32';
      dot(0,0,19,'#fffae4');
      ctx.lineWidth=2;ctx.strokeStyle=seal;ctx.stroke();
      ctx.setLineDash([2,3]);dot(0,0,15,'#ffefd1');ctx.stroke();ctx.setLineDash([]);
      brush('M-10 -5L9 -6L10 6L-10 6ZM-10 -5L0 2L9 -6M-10 6L-3 0M10 6L3 0',null,seal,1.8);
      brush('M14 -5Q21 -10 26 -6T38 -7M15 1Q23 -3 27 0T38 0M14 7Q21 3 26 6T37 6',null,seal,1.3);
      ctx.restore();
    }
    function mailbox(x,y) {
      ctx.save();ctx.translate(x,y);
      brush('M-4 -3L-3 -36L5 -36L4 -3Q1 0 -4 -3Z','#bf895b');
      brush('M0 -5L1 -29M-3 -20L3 -22',null,'#925638',.8);
      brush('M-18 -21L-18 -48Q-17 -61 -5 -61L10 -60Q21 -60 20 -45L20 -23Z','#c55841');
      brush('M-18 -21L-18 -48C-16 -66 3 -66 4 -47L4 -22Z','#e38659');
      brush('M-14 -48L0 -48L0 -43L-14 -43Z','#5f4633');
      brush('M-16 -51Q-12 -61 -5 -58M8 -56L13 -55M-14 -26L-1 -26',null,'#ffdba1',1.8);
      brush('M12 -34L12 -69L24 -66L23 -59L12 -61','#e9b347');
      dot(12,-35,3.5,'#ffce72');dot(12,-35,1.4,ink);

      ctx.restore();
    }
    function bank(p,time) {
      ctx.save();ctx.scale(p.rx/62,p.ry/28);
      const rain=p.cloud==='rain', spring=p.cloud==='spring';
      const tone=rain?'#91b4ca':spring?'#eda884':'#91bda6';
      const edge=rain?'#607d94':spring?'#a46448':teal;
      const g=ctx.createLinearGradient(0,-27,7,46);
      g.addColorStop(0,'#fffef1');g.addColorStop(.37,'#fff9e8');g.addColorStop(1,tone);
      brush('M-61 -2C-60 -18 -34 -28 1 -28C29 -28 62 -19 62 0Q71 16 52 23Q50 38 28 34Q8 54 -7 39Q-32 46 -40 31Q-66 30 -61 13Q-69 5 -61 -2Z',g,edge,1.55);
      brush('M-61 7Q-53 20 -42 16Q-40 29 -19 24Q-1 37 15 25Q41 31 44 18Q56 18 62 7Q67 16 50 22Q43 37 27 31Q8 50 -6 37Q-29 43 -39 28Q-58 27 -61 7Z',tone,null);
      brush('M-55 8Q-51 -6 -37 0M-42 17Q-34 6 -23 15M12 20Q22 9 33 18M44 18Q52 10 45 6M-6 36Q-2 29 7 31M-26 31l7 -3m-3 6l9 -4M29 27l6 -2',null,edge,1.15);
      brush('M-43 -9Q-16 -26 21 -19M-30 20Q-21 13 -13 21M29 8Q41 -1 48 4',null,'#fffef7',3.4);
      if(spring){
        for(const x of [-29,28]){
          ctx.save();ctx.translate(x,1);
          brush('M-9 -5L0 -15L9 -5M-8 4L0 -5L8 4',null,'#b55431',3);ctx.restore();
        }
        brush('M-21 43Q-1 59 18 43M-12 52Q1 61 10 52',null,edge,2);
      }else if(rain){
        for(let i=0;i<5;i++){
          ctx.save();ctx.translate(-38+19*i,36+((time*.026+19*i)%32));ctx.rotate(.22);
          brush('M0 -4Q8 7 0 8Q-7 7 0 -4Z','#8bb5cf',edge,1);
          dot(-1,3,1.4,'#fbffff');ctx.restore();
        }
        brush('M-40 -11L-32 -2L-23 -11M24 -10L32 0L40 -10',null,edge,2.5);
      }else{
        brush('M-36 -5L-36 -48Q-36 -57 -30 -52M-36 -5Q-38 2 -42 -3',null,ink,2.9);
        brush('M-63 -26Q-40 -65 -9 -29Q-19 -33 -25 -27Q-34 -34 -45 -26Q-52 -32 -63 -26Z','#85bc9e',teal);
        brush('M-45 -26Q-45 -43 -36 -45Q-26 -42 -25 -27Q-34 -34 -45 -26Z','#fcdfa4',teal);
      }
      ctx.restore();
    }
    function flag(x,y,sign,time) {
      ctx.save();ctx.translate(x,y);ctx.scale(sign,1);
      brush('M0 0L-1 -49',null,ink,2.6);dot(-1,-50,3,ink);
      const wave=4*Math.sin(time*.006);
      brush('M0 -47Q12 -52 25 -45L42 '+(-44+wave)+'L35 -38L42 '+(-32+wave)+'Q26 -30 15 -34L0 -31Z','#d36f46');
      brush('M8 -47L8 -34M16 -46L16 -36',null,'#ffe4b3',4);
      ctx.restore();
    }
    function wind(x,y,d,time) {
      ctx.save();ctx.translate(x,y);ctx.scale(d,1);
      brush('M-48 -3Q-11 -6 11 -2C56 6 48 -20 34 -13Q29 -10 34 -8M-31 4Q-2 3 14 7Q25 12 15 15',null,'#628a7a',1.7);
      const u=time%1750/1750;
      ctx.translate(-37+74*u,-9-Math.sin(6.28*u)*5);ctx.rotate(.8*Math.sin(6.28*u));
      brush('M-9 2Q-6 -8 9 -5Q6 6 -9 2Z','#dcb85c','#97763c',1.1);
      brush('M-12 4L5 -3',null,'#906837',1);
      ctx.restore();
    }
    function daisy(time) {
      ctx.save();ctx.scale(1,.67);ctx.rotate(Math.sin(time*.003)*.15);
      for(let i=0;i<8;i++){
        ctx.rotate(Math.PI/4);
        brush('M0 0C-13 -15 -3 -24 3 -17Q9 -12 0 0Z','#fffbe4','#b69158',1);
      }
      dot(0,0,7,'#a9602a');dot(-.6,-.5,6,'#f6b431');dot(-1,-2,3,'#ffdb6e');
      ctx.restore();
    }
    return {letter,stamp,mailbox,bank,wind,daisy,flag};
  };
})(window);

