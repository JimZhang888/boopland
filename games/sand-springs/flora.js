'use strict';
function leaves(c){
  path(c,'M-1 -1 Q-20 -1 -23 -15 Q-9 -17 -1 -1 M0 -1 Q8 -19 23 -15 Q18 -1 0 -1','#86a85b','#525b3d',1.45);
  path(c,'M-16 -11 Q1 -1 0 0 Q3 -5 15 -11',null,'#4f773d',1.1);
  path(c,'M-19 -13 L-13 -12 M10 -10 Q13 -13 18 -13',null,'#ccdc84',1.8);
}
function flower(c,color=0){
  const [light,base]=[['#ffb38b','#e76c54'],['#ffdc86','#ed9a37'],['#f6b6ca','#cc7086'],['#ffed84','#f4b325']][color];
  for(let i=0;i<7;i++){
    at(c,0,0,1,()=>{
      path(c,'M-4 -3 C-16 -16 -4 -24 1 -20 C7 -23 13 -13 4 -4Z',light,ink,1.2);
      path(c,'M-4 -2 Q-8 -10 -5 -15 L-1 -9 L1 -16 L2 -10 L6 -14 L4 -3Z',base,null);
      path(c,'M-4 -16 Q-4 -18 -2 -18',null,'#fff6d6',1.5);
    },i*tau/7);
  }
  oval(c,0,0,8,7.7,'#ffce54',ink,1.4);
  oval(c,-2,-2,4,3,'#ffe991');
  for(let i=0;i<8;i++)oval(c,Math.cos(i)*5,Math.sin(i)*5,.85,.85,'#a66429');
}
function glint(c,x,y,s=1){
  at(c,x,y,s,()=>path(c,'M0 -7 Q0 -1 5 0 Q1 1 0 7 Q-1 1 -5 0 Q-1 -1 0 -7','#fffbd4','#b88431',.8));
}
function golden(c,x,y,bloom,time){
  at(c,x,y,1,()=>{
    const f=quiet?1:Math.min(1,(time-bloom)*3);
    if(bloom<0){
      oval(c,0,0,21,21,'#ffec9a55');
      at(c,0,11,.7,()=>leaves(c));
      path(c,'M0 -15 Q3 -14 5 -8 L13 -7 Q17 -6 10 1 L11 9 Q11 13 0 8 Q-12 14 -11 8 L-10 2 Q-20 -7 -12 -7 L-5 -8 Q-3 -14 0 -15Z','#ffcc3c','#9c6224',1.6);
      path(c,'M-10 -4 L-3 -5 L0 -11',null,'#fff4ac',2.5);
      oval(c,-1,0,4,4,'#ffea8e');
    }else at(c,0,0,.65+.28*f,()=>flower(c,3));
    glint(c,17,-13,.84+(quiet?0:.16*Math.sin(time*4)));
    glint(c,-17,6,.67);
  });
}
function planter(c,pot,id,time){
  const {x,y,bloom,got,need}=pot;
  const grown=bloom>=0;
  const ratio=got/need;
  const age=quiet?1:Math.min(1,(time-bloom)*2.5);
  at(c,x,y,1,()=>{
    oval(c,0,43,32,5,'#69401b42');
    path(c,'M-30 4 Q-29 20 -23 39 Q-14 45 22 40 Q27 31 30 5Z','#d98457',ink,1.65);
    path(c,'M-29 10 L28 10 L22 39 Q9 42 -22 39 Q22 38 21 15 Q0 18 -28 14Z','#b05c41',null);
    path(c,'M-24 14 Q-23 28 -19 36',null,'#fac28b',2.8);
    path(c,'M-32 -4 Q-37 -2 -34 9 Q-19 14 33 10 Q37 4 33 -4Z','#ee9a69',ink,1.6);
    path(c,'M-31 5 Q-21 8 -9 7 M23 6 L30 5',null,'#ffd39c',2.5);
    oval(c,0,-3,34,6,'#ffbe84',ink,1.5);
    oval(c,0,-2,29.5,4,got?'#76513a':'#a06b44',ink);
    for(let j=0;j<6;j++)oval(c,j*9-22,-1-Math.sin(j*4)*1.6,1.7,.85,'#e2ac75');
    if(got && !grown)oval(c,0,0,25,2.5,'#70ccdd','#548b98');
    if(!grown){
      const bar=new Path2D('M-14 19 H14 C23 19 23 32 14 32 H-14 C-23 32 -23 19 -14 19Z');
      path(c,bar,'#fff0cf',ink,1.35);
      c.save();c.clip(bar);
      c.fillStyle='#3daec8'; c.fillRect(-21,19,42*ratio,14);
      c.restore();
      for(let j=-10;j<=10;j+=10)line(c,j,29,j,31,'#97744f',1);
    }else{
      path(c,'M-19 25 L-14 30 L-9 25 M9 25 L14 30 L19 25 M0 19 L6 25 L0 32 L-6 25Z','#ffe1aa','#ffe1aa',2);
    }
    const h=grown?14+22*age:6+ratio*9;
    path(c,`M0 0 Q-4 -8 0 ${-h}`,null,'#4e6940',3.5);
    at(c,0,-3,grown?1.13:.66+ratio*.45,()=>leaves(c));
    if(grown) {
      at(c,0,-h,age+.2*Math.sin(age*Math.PI),()=>flower(c,id%3),-.19+age*.29);
      glint(c,-26,-28,.8);
      glint(c,26,-46,1);
    }
  });
}
function water(c,drops){
  if(!drops.length)return;
  // Joined round strokes make the stream continuous even in free fall.
  const stream=new Path2D(),gloss=new Path2D();
  for(let i=0;i<drops.length;i++){
    const p=drops[i];
    // Smooth across the jet, preserving the leading edge and separate branches.
    let x=p.x, y=p.y;
    if(p.vy>95){
      let total=0, n=0;
      for(let j=Math.max(0,i-5);j<Math.min(i+6,drops.length);j++){
        const q=drops[j];
        const dy=q.y-y;
        const dx=q.x-x-dy*p.vx/p.vy;
        if(Math.abs(dy)<17 && Math.abs(dx)<17 && Math.abs(p.vx-q.vx)<65){
          total+=dx;n++;
        }
      }
      x+=.9*total/n;
    }
    p.sx=x;
    stream.moveTo(x,y);stream.lineTo(x-p.vx*.013,y-p.vy*.013-.02);
    // Bridge small gaps left by the emission interval as the jet accelerates.
    for(let j=i-1;j>=0 && j>=i-4;j--){
      const q=drops[j];
      if(Math.abs(x-q.sx)<9 && Math.abs(y-q.y)<12){
        stream.moveTo(x,y);stream.lineTo(q.sx,q.y);break;
      }
    }
    if(!(i%4)){
      gloss.moveTo(x-1.8,y-.5);gloss.lineTo(x-1.8-p.vx*.012,y-1-p.vy*.012);
    }
  }
  path(c,stream,null,'#307e98',10.5);
  path(c,stream,null,'#70d2ea',8.4);
  path(c,gloss,null,'#e8fcff',1.65);
}
function droplet(c,x,y,s){
  at(c,x,y,s,()=>{
    path(c,'M0 -11 C-2 -6 -9 0 -7 5 C-5 12 5 12 7 5 C9 0 3 -4 0 -11Z','#65cce0','#347d91',1.4);
    path(c,'M-4 4 Q-6 2 -3 0',null,'#e1fbff',2);
  });
}
