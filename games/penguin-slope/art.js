/* Local ink drawings. All moving details are reposed from the current run. */
(function(root) {
  'use strict';
  function atelier(c){
    const ink='#354455',warm='#935735',coral='#b84836';
    const paths=new Map();
    function paint(path,col,line,weight=1.7) {
      if(col) {c.fillStyle=col;c.fill(path);}
      if(line) {c.strokeStyle=line;c.lineWidth=weight;c.stroke(path);}
    }
    function draw(d,...args) {
      if(!paths.has(d)){
        if(paths.size>220)paths.clear();
        paths.set(d,new Path2D(d));
      }
      paint(paths.get(d),...args);
    }
    function oval(x,y,a,b,col,line,w,spin=0){
      const p=new Path2D();p.ellipse(x,y,a,b,spin,0,Math.PI*2);paint(p,col,line,w);
    }
    function grad(x,y,u,v,...colors){
      const l=c.createLinearGradient(x,y,u,v);
      colors.forEach((f,i)=>l.addColorStop(i/(colors.length-1),f));
      return l;
    }
    function place(x,y,k,r=0){
      c.save();c.translate(x,y);c.scale(k,k);c.rotate(r);
      c.lineJoin=c.lineCap='round';
    }
    function penguin(x,y,size,time,turn=0,air=0,bounce=0,mood='',tilt=0) {
      const flap=Math.sin(time*10), hop=Math.min(air,1), win=mood==='win',fail=mood==='fail';
      place(x,y,size/100,tilt);
      c.scale(1+.075*bounce,1-.16*bounce+.014*Math.sin(time*3.7));
      const belly=grad(-25,-35,12,6,'#fffdf2','#fffef7','#d8d6c7');
      const feather=grad(-27,-5,7,-88,'#273e51','#344e66','#516b80');
      const wool=grad(-15,-43,5,-25,'#f97a4d','#df4d34','#b43733');
      const foot=grad(0,-16,0,1,'#ffd573','#ed903e');
      // Back feet tucked up, scarf streaming into the slipstream.
      for(let side of [-1,1]){
        place(19*side-14*turn, -8-5*hop+flap*side*2,1,-.2*side);
        draw('M-8 -9 Q3 -14 12 -5 Q18 0 9 5 Q-6 10 -14 6 Q-18 2 -8 -9Z',foot,warm,2);
        draw('M-7 1l-2 4 M-1 2l-1 4',null,'#bf6b32',1.55);c.restore();
      }
      place(-17-6*turn,-44,1,.12*flap+.14*hop+.2);
      if(turn<-.15)c.scale(-1,1);
      draw('M-4 -2 C-19 -1 -19 -15 -33 -12 Q-45 -13 -52 -6 L-51 8 Q-39 0 -32 4 C-20 13 -14 20 0 12Z',wool,coral,2);
      draw('M-44 -8l2 12 M-39 -10l2 11',null,'#ffd696',2.6);
      draw('M-52 -5l-5 2 M-52 0l-5 3 M-52 6l-4 3',null,coral,2);c.restore();
      const fin=(side)=>{
        place(side*27-7*turn,-36,1,side*(hop*1.28+(win?1.22:.07)+flap*(win?.3:.14))+.32*turn);
        c.scale(side,1);
        draw('M-5 9 Q0 -4 7 -1 C21 5 33 20 29 25 Q22 32 -1 21 Z',feather,ink,2.4);
        draw('M8 4 Q18 9 24 19',null,'#7b96a5',1.8);c.restore();
      };
      fin(turn<0?-1:1);
      oval(-4*turn,-26,35,27,feather,ink,2.4);
      draw('M-30 -19l4 5 M-27 -24l5 6 M-23 -24l3 3',null,'#678599',1.45);
      oval(8*turn,-22,25,21,belly,'#39526a',1.5);
      draw('M-25 -50 C-34 -47 -38 -36 -26 -31 Q-2 -21 25 -32 Q36 -36 29 -50Z',wool,coral,2);
      draw('M-27 -38 Q0 -29 28 -39',null,'#ffd491',3.4);
      draw('M-25 -32 Q0 -24 25 -34',null,'#992e3466',1.5);
      fin(turn<0?1:-1);
      place(turn*(9+hop*6),-61+hop*4,1,-turn*.12+Math.sin(time*2.5)*.028);
      draw('M-40 0 C-42 -20 -28 -34 -11 -36 Q-14 -43 -17 -44 Q-8 -46 -3 -39 Q0 -46 6 -45 Q3 -42 4 -37 C26 -36 40 -19 40 2 C41 27 18 28 1 28 C-25 28 -39 22 -40 0Z',feather,ink,2.6);
      draw('M-32 -16 Q-26 -26 -16 -28 M-30 -11l4 -6 M11 -31l6 3',null,'#92a8b5',1.8);
      c.translate(turn*7,1);c.scale(1-Math.abs(turn)*.105,1);
      draw('M-33 3 C-32 -17 -16 -23 -3 -13 Q0 -10 4 -14 C20 -23 33 -12 33 4 C33 21 16 26 0 26 Q-33 26 -33 3Z',grad(0,-17,3,25,'#fff7db','#fffffa','#efe7d5'),'#435368',1.4);
      for(let side of [-1,1]){
        const u=side*15+turn*3;
        oval(u+side*4,10,6.8,3.6,'#ee967cbb');
        if(win||fail||((time+.51)%3.8)<.13) {
          place(u,1,1);
          draw(win?'M-5 2Q0 -6 5 2':fail?'M-5 -3L4 0L-5 3':'M-4 0Q0 2 4 0',null,'#2e333d',2.8);
          c.restore();
        } else {
          oval(u,.4,3.7,5.22,'#292f37');oval(u+1,-1.6,1.3,1.5,'white');
        }
      }
      c.translate(6*turn,hop*1.6);
      draw('M-8 7 Q-2 -1 7 5 Q12 8 4 12 Q-2 16 -8 9Z','#f8a43d',warm,1.8);
      draw('M-7 8 Q0 10 8 7',null,'#a46237',1.35);
      if(hop>.4||win)draw('M-6 9Q1 19 7 8Q0 11 -6 9Z','#cc663a',warm,1.1);
      c.restore();c.restore();
    }
    function fish(x,y,size,t,sky) {
      place(x,y,size/53,-.19+.075*Math.sin(t*3));
      draw('M11 1Q17 -8 28 -11L25 0 29 12Q17 10 11 1Z','#eb8341',warm,1.9);
      draw('M-6 -8 Q-4 -22 9 -16L7 -9Z M-6 8Q1 20 10 14L6 7Z','#fa9c45',warm,1.9);
      draw('M-25 0C-17 -17 3 -19 17 0Q0 23 -22 5Z',grad(0,-14,1,15,'#ffe07b','#ffae35','#f48b38'),warm,2);
      draw('M-20 4Q-4 7 13 2 Q-3 17 -20 4Z','#ffedae');
      draw('M-6 -10Q1 0 -5 10 M1 -4Q7 -1 2 3 M8 -3Q11 -1 9 1',null,'#c57438',1.4);
      oval(-13,-2,2.7,3,'#563b30');oval(-14,-3,.87,.87,'white');
      draw('M-20 -3Q-13 -11 -5 -11',null,'#fff5c4',1.9);
      if(sky)draw('M-30 -14l3 -6 3 6 M-20 -20l3 -6 3 6',null,'#ba6632',2.8);
      c.restore();
    }
    function flag(x,y,size,t,sign) {
      place(x,y,size/60);
      if(sign<0)c.scale(-1,1);
      oval(0,0,6,2.6,'#6e889888');
      draw('M0 0L0 -60',null,'#745348',5);draw('M-.65 -2V-59',null,'#ecc590',2);
      place(1,-57,1,.055*Math.sin(t*3));
      draw('M0 0 C15 -9 22 7 41 -1 L33 13 41 26 Q29 30 19 25 Q7 21 0 26Z',grad(0,5,38,16,'#e35843','#f57254','#d44032'),'#973930',2);
      draw('M4 1L4 21 M9 2Q18 0 26 6',null,'#ffd19f',1.5);
      draw('M16 7L22 14 16 19 11 13Z','#ffefc8');c.restore();
      oval(0,-61,4.8,4.8,'#ffc968',warm,1.7);c.restore();
    }
    function rock(x,y,size) {
      place(x,y,size/48);
      draw('M-46 -6 Q-47 -29 -25 -46 Q0 -66 27 -47 Q46 -34 48 -9 Q44 10 13 12L-20 11 Q-46 10 -46 -6Z',grad(-35,1,11,-45,'#68788a','#8393a0','#a4aeb2'),'#546275',2.2);
      draw('M-38 -4L-32 -16 M-32 0L-28 -10 M6 4l4 -9 M30 -7l2 -6',null,'#526579',1.65);
      draw('M-43 -26Q-46 -39 -29 -50Q-10 -66 7 -62Q28 -59 39 -42 Q52 -26 35 -24 Q25 -25 22 -18Q19 -10 8 -17Q-6 -24 -15 -20Q-33 -13 -43 -26Z',grad(8,-61,0,-15,'#fffef4','#effaff','#bcd7e2'),'#718599',2);
      draw('M-29 -43Q-22 -53 -10 -53 M0 -57l9 2',null,'white',3.2);
      c.restore();
    }
    function shadow(x,y,size,tall=.5,strength=.3,tilt=0) {
      place(x,y,size,tilt);
      c.scale(1,tall);
      const a=c.createRadialGradient(0,0,0,0,0,1);
      a.addColorStop(0,'rgba(36,75,104,'+strength+')');
      a.addColorStop(.5,'rgba(50,82,114,'+strength*.6+')');
      a.addColorStop(1,'#38658000');
      oval(0,0,1,1,a);c.restore();
    }
    function spark(x,y,r,col) {
      place(x,y,r/10);
      draw('M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12Z',col);
      c.restore();
    }
    return {shadow,oval,rock,penguin,fish,flag,spark,draw,place};
  }
  root.Illustrate=atelier;
})(globalThis);