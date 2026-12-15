const Paint=(()=>{
  'use strict';
  const tau=Math.PI*2, umber='#7e4d37',tea='#75543d',cream='#fff7dd',white='#fffef3';
  let c;
  const use=a=>c=a, save=()=>c.save(), restore=()=>c.restore();
  function put(x,y,scale=1,angle=0){save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale)}
  function paint(p,f,s,w=1.5){
    if(f){c.fillStyle=f;c.fill(p)}
    if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}
    return p;
  }
  const draw=(str,...args)=>paint(new Path2D(str),...args);
  function oval(x,y,a,b,f,s,w,rot=0){
    const p=new Path2D();p.ellipse(x,y,a,b,rot,0,tau);return paint(p,f,s,w)
  }
  function wash(x,y,u,v,...colors){
    const gr=c.createLinearGradient(x,y,u,v);
    colors.forEach((s,i)=>gr.addColorStop(i/(colors.length-1),s));return gr
  }
  function loops(paths){
    const p=new Path2D();
    for(const line of paths){
      let [x,y]=line.at(-1);
      p.moveTo((x+line[0][0])/2,(y+line[0][1])/2);
      for(let i=0;i<line.length;i++){
        [x,y]=line[i];
        const [u,v]=line[(i+1)%line.length];
        p.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2);
      }
      p.closePath()
    }
    return p;
  }
  function pen(p,color,w){
    paint(p,null,color,w);
    put(-.62,.92);c.globalAlpha*=.38;paint(p,null,color,w*.59);restore()
  }
  function glitter(x,y,r,color='#fffae2'){
    put(x,y,r/10);draw('M0 -11Q1 -1 8 0Q1 1 0 11Q-1 1 -8 0Q-1 -1 0 -11',color);restore()
  }
  function paw(x,y,size,f,s){
    put(x,y,size);
    draw('M-12 7Q-12 3 -6 -1C-2 -8 3 -8 7 -1Q17 9 9 11Q4 12 0 10Q-12 14 -12 7Z',f,s,1);
    for(let k=0;k<4;k++)oval([-13,-5,5,13][k],[-6,-13,-13,-6][k],3.7,5.4,f,s,1,[-.55,-.2,.2,.55][k]);
    restore()
  }
  function fish(x,y,z=1,dir=1){
    put(x,y,z,-.22*dir);c.scale(dir,1);
    const ink='#994827';
    draw('M-8 0Q-17 -14 -23 -12Q-24 -5 -20 0Q-24 8 -22 12Q-15 12 -8 0',wash(-23,-8,-14,7,'#ffcf6f','#ef7952'),ink,1.9);
    draw('M-20 -7L-14 -2M-20 6L-14 2',null,'#c4613d',1.2);
    draw('M-5 -7Q-4 -19 9 -11L11 -6','#f1924c',ink);
    const b=draw('M-12 0C-7 -14 14 -17 21 -1C21 10 -2 17 -12 0Z',wash(2,-12,5,10,'#ffdb71','#ff9940','#f58439','#ffe295'),ink,2);
    save();c.clip(b);draw('M4 -11Q-3 0 5 12M-4 -10Q-11 0 -3 10',null,'#ffeab1',3.4);restore();
    oval(12,-2,2.4,2.8,'#523635');oval(11,-3,.85,.85,white);
    draw('M4 -6Q8 -9 13 -6',null,white,1.65);restore()
  }
  function key(x,y,z=1){
    put(x,y,z,.72);
    draw('M-3 -1L-3 21L9 21L9 15L4 15L4 12L10 12L10 7L3 7L3 -2Z','#f7bd48','#915922',2);
    oval(0,-10,11,11,'#ffd560','#915922',2);
    oval(0,-10,5,5,'#fbf6df','#ae6729',1.7);
    draw('M-8 -11Q-8 -17 -2 -18M-1 2L-1 18',null,white,2);
    restore()
  }
  function mode(x,y,dark,z=1){
    put(x,y,z);
    if(dark){
      draw('M3 -14C-21 -11 -13 21 7 12Q13 9 14 3C2 9 -4 -4 3 -14Z','#fff2bf','#65557a',1.6);
      glitter(8,-8,5,'#8172a5')
    }else{
      for(let j=0;j<8;j++){c.rotate(tau/8);draw('M0 -11V-15',null,'#cd662e',2.4)}
      oval(0,0,8.2,8.2,'#ffba49','#b65b32',1.5)
    }
    restore()
  }
  function device(x,y,dark,shut,lever){
    put(x,y);
    if(lever){
      oval(0,0,22,22,'#f8fbda','#50766c',2);
      draw('M-15 -4A16 16 0 0 1 12 -11L7 -10M12 -11L12 -17M15 4A16 16 0 0 1 -12 11L-7 10M-12 11L-12 17',null,'#478476',2.6);
      mode(0,0,dark,.62);
    }else{
      c.beginPath();c.roundRect(-20,-20,40,40,9);
      c.fillStyle=dark?'#d2c9ec':'#ffe3a6';c.fill();c.strokeStyle=dark?'#6d6487':'#b97640';c.lineWidth=2;c.stroke();
      mode(0,0,dark);
      if(shut)draw('M-19 19L19 -19',null,'#904439',5);
      else draw('M9 15L14 20L24 8',null,'#346c4d',4)
    }
    restore()
  }
  function lock(x,y){
    put(x,y);
    draw('M-9 0V-7C-9 -22 9 -22 9 -7V0',null,tea,7);
    draw('M-9 0V-7C-9 -22 9 -22 9 -7V0',null,'#ffc562',3.2);
    draw('M-14 10V-3Q-14 -6 -10 -6H10Q14 -6 14 -3V10Q14 15 10 15H-10Q-14 15 -14 10Z',wash(0,-6,0,15,'#fff2a3','#f1ad44'),tea,2);
    oval(0,3,3.6,3.6,tea);draw('M0 3V10',null,tea,3.5);restore()
  }
  function glass(board,g){
    const p=loops(board.shell),goal=loops(board.target);
    const {width:w,height:h}=board;
    put(-1,6);paint(p,'#b58b6426','#b58b641a',15);restore();
    paint(p,'#cee3d7','#566e67',13);
    paint(p,null,'#accdc4',10);paint(p,null,'#ffffee',6);
    pen(p,'#719889',2.4);
    save();c.clip(p);
    c.fillStyle=wash(0,0,w,h,'#c7e1d8','#e7f2e5','#d0e9e3','#bfdbd6');
    c.fillRect(0,0,w,h);
    paint(p,null,'#659e9838',19);paint(p,null,'#6799914a',8);
    put(2,-3);paint(p,null,'#fffef0aa',3);restore();
    let seed=21;
    const rng=()=>((seed=seed*16807%2147483647)/2147483647);
    for(const e of board.edges){
      const {a,b}=e;
      put((a.x+b.x)/2,(a.y+b.y)/2,1,a.x===b.x?Math.PI/2:0);
      if(!e.thin){
        draw('M-18 -17 Q0 -18 22 -17M-28 -17L-24 -17',null,'#fffef2be',3);
        draw('M-19 16 Q2 17 19 16',null,'#659a8b4d',1.45);
      }else draw('M-22 -12Q0 -8 21 -12',null,white,2);
      for(let j=0;j<3;j++){
        const r=1+rng()*2.6;
        oval(rng()*34-18,rng()*19-9,r,r,'#fffef499','#80ad9d77',1)
      }
      restore()
    }
    for(const n of Object.values(board.nodes)){
      put(n.x,n.y);draw('M-25 -5Q-23 -19 -10 -23M-4 -24L0 -24',null,'#fffef1b0',3.5);
      draw('M25 6Q22 22 7 25',null,'#48897844',1.5);restore()
    }
    restore();
    for(const {a,b,thin} of board.edges){
      const terminal=[a,b].some(n=>n.id===g.start||n.id===g.goal);
      if(terminal||(!thin&&board.edges.length>10&&(a.x+a.y+b.y*2)%5>0))continue;
      put((a.x+b.x)/2,(a.y+b.y)/2,1,a.x===b.x?Math.PI/2:0);
      for(const side of [-1,1]){
        put(0,0,1,side===1?Math.PI:0);
        const v=thin?21:31;
        put(0,-v);
        const metal=wash(-10,0,11,0,'#b97b43','#ffd99a','#ffebaf','#ce9555');
        const band=draw('M-12 -1Q-12 -4 -9 -4L9 -4Q12 -4 12 0L11 8Q1 11 -11 8Z',metal,'#936643',1.45);
        pen(band,'#91694d88',.7);
        oval(0,2,2.2,2.35,'#b98952','#8d5d32',.75);
        draw('M-1 2L1 1M-9 -1H-5',null,cream,1.1);
        restore();restore()
      }
      restore()
    }
    paint(goal,'#fff0c6','#93623f',10);
    paint(goal,null,'#e7ba76',7);paint(goal,null,cream,3);
    pen(goal,'#aa7849',1.4);
    save();c.clip(goal);paint(goal,null,'#e5b36655',16);c.setLineDash([5,6]);paint(goal,null,'#b67d4480',10);restore();
    const n=board.nodes[g.goal];
    paw(n.x,n.y+(g.shape===0?5:0),1.18,'#cb8c4f','#ab7440');
    glitter(n.x-28,n.y-6,6,white);glitter(n.x+26,n.y+8,4,white);
  }
  function face(x,y,z,t,dx,dy,squish,emotion){
    put(x,y,z,dx*.065);
    const orange=wash(-26,-27,21,30,'#ffe39a','#ffbd57','#f29b41');
    for(const side of [-1,1]){
      save();c.scale(side,1);c.translate(0,squish*6);
      const ear=draw('M12 -25Q22 -38 30 -41C36 -43 38 -22 36 -11L30 -4',orange,umber,1.65);
      draw('M20 -25Q28 -34 31 -34Q34 -27 32 -17Q25 -24 20 -25','#f38d76','#d67650',.85);
      draw('M29 -35L26 -32M31 -32L29 -30',null,'#ffc49a',1.5);restore()
    }
    const p=draw('M-34 -13C-24 -34 19 -34 34 -13C54 28 20 33 0 33C-27 34 -50 23 -34 -13Z',orange);
    save();c.clip(p);
    draw('M-44 6Q-26 13 -15 5Q-3 -6 1 -4Q9 -3 15 5Q28 15 44 5L41 39H-44Z','#fff4d5');
    for(let j=-1;j<=1;j++){
      put(10*j,-26,1,j*.28);
      draw('M-4 -6C-5 14 4 14 4 -6','#e48433');restore()
    }
    for(const s of [-1,1]){
      save();c.scale(s,1);draw('M41 -9Q21 -4 41 -2M44 -1Q21 3 42 6','#e98335');restore()
    }
    restore();
    draw('M-34 -13Q-51 25 -12 32M34 -13Q49 20 21 29',null,'#a054304f',1.5);
    draw('M-24 -18Q-20 -22 -16 -22M-29 -12L-28 -13',null,'#fff7c4',2.6);
    for(const s of [-1,1]){
      save();c.scale(s,1);
      oval(22,9,7.2,4.3,'#f7987f99');
      draw('M18 10L20 7M22 11L24 8',null,'#dc785a',.95);
      draw('M28 7Q37 4 43 6M28 11L41 14',null,'#764430',1.55);
      put(13+dx*s*2.4,dy*2);
      if(emotion==='sad')draw('M-5 -3L4 0L-5 3',null,'#61382b',3.2);
      else if(emotion==='win'||t%4.1<.14)draw('M-5 1Q0 -7 5 0',null,'#61382b',3.2);
      else{
        oval(0,0,4.45,5.9,'#4b2e25');oval(-s*1.4,-2.25,1.58,1.68,'#fff');oval(s*1,2.6,.88,.75,'#ffd782')
      }
      restore();restore()
    }
    draw('M-3 5Q0 4 3 5Q2 8 0 8Q-3 7 -3 5','#a95543','#80462d',.9);
    if(emotion==='sad')oval(0,13,3,3,umber);
    else{
      if(emotion==='win'||(emotion==='flow'&&Math.sin(t*4)>.1))draw('M-4 11C-4 21 5 21 4 11','#ed9078',umber,1.5);
      draw('M-7 10Q-4 15 0 9Q4 15 7 10',null,'#613728',1.8);
    }
    if(z>.83)for(const s of [-1,1]){
      put(s*17,28+Math.sin(t*3+s)*1.2,1,.16*s);
      oval(0,0,9,7,'#fff4d1',umber,1.2);
      draw('M-3 3V6M2 3V6',null,'#ce8d66',1.2);restore()
    }
    restore()
  }
  function cat(b,r,t,mood,home,win){
    const p=loops(r.paths),{x,y,dx,dy}=r;
    paint(p,wash(x-50,y-40,x+40,y+90,'#ffcd69','#ffb954','#ffcb62','#efa044'),'#975535',2.6);
    save();c.clip(p);
    paint(p,null,'#dc70385e',17);paint(p,null,'#b35e3a44',7);
    put(3,4);paint(p,null,'#fff4bc99',4);restore();
    put(x,y,1,Math.atan2(dy,dx));
    for(let i=0;i<9;i++){
      put(-40-i*23,0);
      draw('M-8 -33Q-1 -3 6 -33M-9 31Q0 4 6 31','#d97830a8');
      oval(1,-11,2.5,1.5,'#fff4a2bb');restore()
    }
    restore();
    const edge=r.paths[0];
    for(let i=0;i<edge.length;i+=12){
      const [a,d]=edge[i];
      if(Math.hypot(a-x,d-y)<30)continue;
      const [u,v]=edge[(i+6)%edge.length];
      const angle=Math.atan2(v-d,u-a);
      if(Math.cos(angle)-Math.sin(angle)<.3)continue;
      put(a,d,1,angle);
      oval(6,6,5,1.8,'#fff7cd');oval(15,7,1.7,1.6,'#fff7cd');restore()
    }
    restore();
    let radius=60;
    for(const [u,v] of edge)radius=Math.min(radius,Math.hypot(u-x,v-y));
    const z=home?1.05:win ? .9 : Math.min(.8,Math.max(.47,radius/40));
    const tilt=home?Math.sin(t*2)*.035:Math.sin(t*3)*.018;
    put(x,y,1,tilt);
    face(0,home?2+Math.sin(t*2)*1.1:0,z,t,home||win?0:dx,home||win?0:dy,1-z,mood||'flow');
    restore()
  }
  function setup(ctx){use(ctx);c.lineCap=c.lineJoin='round'}
  function arrow(a,b,f,t){
    put((a.x+b.x)/2,(a.y+b.y)/2,1,Math.atan2(b.y-a.y,b.x-a.x));
    c.translate(3*Math.sin(t*4),0);
    draw('M-11 -9L-1 0L-11 9M2 -9L12 0L2 9',null,cream,8);
    draw('M-11 -9L-1 0L-11 9M2 -9L12 0L2 9',null,f,4.3);
    restore()
  }
  function frozen(x,y){
    put(x,y);oval(0,0,13,13,'#ebf1e8','#8da59c',1.4);
    draw('M-5 -5L5 5M5 -5L-5 5',null,'#6b877d',2.7);restore()
  }
  function star(x,y,z,on){
    put(x,y,z);
    draw('M-4 -7Q0 -18 4 -7L5 -5L12 -4Q16 -3 12 1L8 5L9 11Q10 16 5 13L0 10L-6 13Q-11 15 -9 9L-8 5L-13 0Q-17 -5 -10 -5L-5 -5Z',on?wash(0,-11,0,12,'#ffdd76','#ffb934','#f89934'):'#efe8d6',on?'#ab6632':'#bfae93',1.4);
    if(on)draw('M-2 -6L0 -10M-10 -2L-6 -2',null,white,1.7);
    restore()
  }
  return {setup,glass,cat,face,arrow,glitter,fish,key,device,lock,mode,frozen,paw,star,oval};
})();