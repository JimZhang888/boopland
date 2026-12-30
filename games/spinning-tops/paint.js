// The bowls are drawn once at display resolution. Every spinning face is projected
// from its own axial coordinates, with the pivot at the tip on the bowl floor.
const TopPaint=(()=>{
  'use strict';
  const {sin,cos,PI}=Math,TAU=2*PI;
  const ink='#755132',teal='#307668',red='#b45138';
  const hues=[
    ['#357e78','#98cabb','#245c5f','#f6d470','#e6f3d6'],
    ['#cd6846','#f5a65e','#923e36','#ffde76','#ffe7bf']
  ];
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  function line(c,d,f,s=ink,w=1.4){
    const p=typeof d==='string'?new Path2D(d):d;
    if(f){c.fillStyle=f;c.fill(p)}
    if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(p)}
  }
  function oval(c,x,y,a,b,f,s,w){
    const p=new Path2D();p.ellipse(x,y,a,b,0,0,TAU);line(c,p,f,s,w);
  }
  function rng(seed){
    return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  }
  function wash(c,x,y,X,Y,...colors){
    const g=c.createLinearGradient(x,y,X,Y);
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));
    return g;
  }
  function texture(c,seed,amount){
    const {width:w,height:h}=c.canvas,p=c.getImageData(0,0,w,h),rand=rng(seed);
    for(let i=0;i<p.data.length;i+=4){
      const v=amount*(rand()+rand()-1);
      p.data[i]+=v;p.data[i+1]+=v;p.data[i+2]+=v;
    }
    c.putImageData(p,0,0);
  }
  function shade(c,x,y,w,h){
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'#67421c55');g.addColorStop(.58,'#885c2f25');g.addColorStop(1,'#8f603200');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function top(c,type,rival,angle,lean,view=.62,balance=0){
    // 100 units = outside radius. Separate lathed sections meet at the lip.
    c.save();c.lineCap='round';c.lineJoin='round';c.rotate(lean);
    const [body,light,dark,gold,cream]=hues[rival],rim=type===1?'#b4ad98':type===2?'#df9f48':type===3?'#fff5d5':'#dfae69';
    const h=[64,53,71,64][type]+balance*8,k=view;
    const band=wash(c,-100,0,100,0,dark,body,light,body,dark);
    const wood=wash(c,-90,0,90,0,'#a4693e',rim,'#ffdf98',rim,'#b47148');
    const cone=wash(c,-80,0,80,0,dark,body,light,body,dark);
    line(c,'M-9 -22Q-7 3 0 1Q7 1 10 -22Z',wash(c,-9,0,9,0,'#685143','#eece91','#785234'),ink,2);
    c.translate(0,-h-k*76);
    const toe=h+k*76-11;
    line(c,'M-92 6 Q-76 '+(toe-25)+' -10 '+toe+' Q0 '+(toe+6)+' 10 '+toe+' Q76 '+(toe-25)+' 92 6 Z',cone,dark,2);
    for(const s of [-1,1]){
      for(let i=0;i<7;i++)line(c,'M'+s*(56+i*4)+' '+(k*64+15-i*3)+'q'+(-s*4)+' 16 '+(-s*22)+' 25',null,'#6443264d',1.3);
    }
    oval(c,0,17,91,85*k,band,dark,2);
    oval(c,0,12,96,93*k,wood,ink,1.8);
    oval(c,0,8,98,96*k,band,dark,1.8);
    oval(c,0,3,100,99*k,wood,ink,2);
    oval(c,0,0,100,100*k,wood,ink,1.7);
    c.save();c.scale(1,k);
    oval(c,0,0,96,96,wash(c,-70,-70,60,84,light,body,body,dark),dark,1.4);
    oval(c,0,0,90,90,null,gold,2.2);
    c.save();c.rotate(angle);
    const n=[5,8,3,6][type];
    // Each model has a different inlay, visible in the silhouettes at small sizes.
    for(let i=0;i<n;i++){
      c.rotate(TAU/n);
      if(type===0){
        line(c,'M-46 -70Q-9 -93 34 -74Q8 -76 -9 -46Q-26 -28 -48 -26Q-26 -42 -25 -56Z',cream,dark,1.8);
        line(c,'M-29 -70Q-13 -77 10 -75Q-5 -73 -16 -59Z',gold,ink,1.3);
      }else if(type===1){
        line(c,'M-28 -79L21 -81L15 -48L-17 -47Z',rim,dark,2.2);
        line(c,'M-24 -76L14 -78',null,cream,3);
        oval(c,-2,-67,7,7,gold,ink,2);
      }else if(type===2){
        line(c,'M-78 -28 Q-47 -100 46 -70 L1 -59 Q-8 -23 -60 2L-26 -43Z',gold,dark,2);
        line(c,'M-61 -48 Q-24 -84 12 -71L-20 -62Z',cream,null);
      }else{
        line(c,'M0 -29Q-41 -59 0 -87Q41 -59 0 -29Z',cream,dark,1.6);
        line(c,'M0 -32Q-13 -57 0 -72Q14 -57 0 -32Z',gold,ink,1);
      }
      const x=49*sin(PI/n),y=-49*cos(PI/n);
      oval(c,x,y,4,4,cream,null);
    }
    c.restore();
    for(let i=0;i<24;i++){
      c.rotate(TAU/24);
      line(c,'M-1 -96l4 5',null,'#fff4bf99',1.7);
    }
    oval(c,0,1,41,41,wood,ink,2);
    oval(c,0,0,35,35,null,cream,2.5);
    oval(c,0,0,30,30,dark,ink,2);
    oval(c,0,0,25,25,light,cream,1.3);
    c.restore();
    const peg=wash(c,-17,0,17,0,'#92501f','#e6a353','#ffe4a0','#d08841','#975022');
    line(c,'M-18 -27 Q-16 -18 -20 -1 Q-18 '+(k*27)+' 0 '+(k*22)+' Q18 '+(k*25)+' 20 -1 Q16 -18 18 -27Z',peg,ink,1.9);
    oval(c,0,-25,22,21*k,peg,ink,2);
    oval(c,0,-29,20,18*k,'#ffe4a2',ink,1.7);
    oval(c,-1,-29,13,11*k,body,dark,1.4);
    oval(c,3,-32,4,3,cream,null);
    c.restore();
  }
  function mini(canvas,type,rival=0,angle=.45){
    canvas.width=260;canvas.height=180;
    const c=canvas.getContext('2d');c.translate(130,155);c.scale(.96,.96);
    shade(c,-13,0,99,16);top(c,type,rival,angle,rival?.17:-.14,.44);
    texture(c,type+5,19);
  }
  function bowl(c,id){
    const palettes=[['#fcf1d8','#e2bd87','#be8044'],['#eff6e8','#b6d1be','#508579'],['#f9eadd','#e4ad94','#c47852'],['#f4f0df','#c3c6d1','#7d8099']];
    const [base,edge,mark]=palettes[id];
    c.lineJoin='round';c.lineCap='round';
    shade(c,-10,18,551,548);
    oval(c,0,11,525,524,wash(c,-520,0,510,0,'#bb884e','#e2b573','#ac7643','#c59b64'),ink,2.2);
    oval(c,0,0,526,524,wash(c,-530,60,500,-90,'#d5a16b','#fae4af','#efc68e','#e6b780'),ink,2.4);
    oval(c,0,0,521,519,null,'#fff7d4',3);
    oval(c,0,0,512,511,null,'#9b693c',1.5);
    oval(c,0,0,505,504,null,'#fff1ca',3);
    const rim=c.createRadialGradient(id===1?177:0,25,100,0,0,502);
    rim.addColorStop(0,base);rim.addColorStop(.7,base);rim.addColorStop(.94,edge);rim.addColorStop(1,mark);
    oval(c,0,0,500,500,rim,ink,3.5);
    c.save();
    c.beginPath();c.arc(0,0,497,0,TAU);c.clip();
    const rand=rng(id+9);
    for(let i=0;i<240;i++){
      const x=rand()*1150-620,y=rand()*1000-500;
      c.globalAlpha=rand()*.066+.03;
      line(c,'M'+x+' '+y+'q'+(15+rand()*140)+' '+(rand()*11-5)+' '+(rand()*260+30)+' -2',null,rand()<.6?mark:'#fff7db',rand()*3+1);
    }
    c.globalAlpha=1;
    oval(c,0,0,458,458,null,mark+'6e',1.8);
    oval(c,0,-1,451,453,null,'#fff9e1b0',3);
    oval(c,0,0,446,446,null,mark+'6e',2.3);
    for(let i=0;i<72;i++){
      c.rotate(TAU/72);
      line(c,'M0 -462v'+(i%6?9:18),null,mark+'88',i%6?2:4);
      if(!(i%9))oval(c,0,-511,6,6,'#ffe4ad',ink,1.6);
    }
    // Contour lines follow the level sets of the gravitational potential.
    const cx=id===1?193:0,ky=id===2?.684:1;
    c.translate(cx,0);c.scale(1,ky);c.globalAlpha=.44;
    for(const r of id===3?[93,233,247,373]:[115,252,385]){
      c.setLineDash(r===252?[12,12]:[]);
      oval(c,0,0,r,r,null,mark,2.6);
    }
    c.setLineDash([]);
    for(let i=0;i<8;i++){
      c.rotate(PI/4);
      const r=id===3?240:114;
      line(c,'M0 '+(-r+7)+'l-8 -17 8 4 8 -4Z',mark,null);
      if(id===3)line(c,'M0 -226l-8 17 8 -4 8 4Z',mark,null);
    }
    c.rotate(PI/8);
    for(let i=0;i<8;i++){
      c.rotate(PI/4);
      line(c,'M0 -82Q30 -37 0 -21Q-29 -38 0 -82Z',i%2?null:mark+'66',mark,2.3);
    }
    oval(c,0,0,12,12,mark,null);
    c.restore();
    texture(c,id+1,14);
  }
  function spark(c,x,y,r,opacity){
    c.save();c.translate(x,y);c.scale(r/100,r/100);c.globalAlpha=opacity;
    c.lineJoin='round';
    line(c,'M-9 -31L-30 -93L-2 -69L20 -155L29 -66L62 -95L41 -34L90 -50L38 7L65 40L24 26L20 77L-5 30L-42 98L-24 21L-66 38L-39 1L-71 -40Z','#ffd570','#ca762e',4);
    line(c,'M-9 -8L-19 -45L2 -30L15 -70L20 -24L41 -34L22 -4L29 13L7 8L-10 34L-9 7L-35 13Z','#fffce1',null);
    c.restore();
  }
  function create(canvas){
    let scale=1,width,height,bg,cached,canvasRatio=1;
    const c=canvas.getContext('2d');
    function resize(){
      const w=canvas.clientWidth,h=canvas.clientHeight;
      canvasRatio=Math.min(2.5,devicePixelRatio||1);
      width=canvas.width=Math.round(w*canvasRatio);height=canvas.height=Math.round(h*canvasRatio);
      scale=Math.min(width/1120,height/975);
      cached=-1;
    }
    function locate(e){
      const b=canvas.getBoundingClientRect();
      return {x:((e.clientX-b.left)*canvasRatio-width/2)/(500*scale),y:((e.clientY-b.top)*canvasRatio-height/2)/(425*scale)};
    }
    function draw(g,history,mode,aim,t){
      if(!width||!height)return;
      const ready=mode==='setup',small=reduced.matches;
      if(cached!==g.bowl){
        bg=document.createElement('canvas');bg.width=Math.max(640,Math.ceil(scale*1120));bg.height=bg.width;
        const bc=bg.getContext('2d');bc.translate(bg.width/2,bg.height/2);bc.scale(bg.width/1120,bg.height/1120);bowl(bc,g.bowl);
        cached=g.bowl;
      }
      c.clearRect(0,0,width,height);c.save();c.translate(width/2,height/2);c.scale(scale,scale);
      c.lineCap='round';c.lineJoin='round';
      const event=g.impact,age=event?(g.tick-event.tick)/120:1;
      if(age<.11&&!small&&event.type==='clash')c.translate(6*sin(g.tick*4)*(1-age/.11),6*cos(g.tick*3)*(1-age/.11));
      c.drawImage(bg,-560,-476,1120,952);
      const list=[g.a,g.b],out=g.winner!==null;
      function pointer(x,y,dx,dy,tint){
        const r=Math.min(430,Math.hypot(dx,dy));
        if(r<28)return;
        c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));c.globalAlpha=.78;
        c.setLineDash([12,19]);line(c,'M0 0H'+(r-20),null,tint,8);c.setLineDash([]);
        c.translate(r,0);line(c,'M-44 -26L9 0L-44 26L-29 0Z',tint,'#fffcdf',5);
        c.restore();
      }
      if(ready&&!aim)pointer(0,192,0,-245+(small?0:12*sin(t*3)),teal);
      list.forEach((p,i)=>{
        const x=p.x*500,y=p.y*425,r=SpinArena.tops[p.type].r*500,color=i?red:teal;
        const stance=SpinArena.stance(p,g.tick/120);
        const boost=stance==='dash';
        if(stance==='parry'&&!out){
          c.save();c.translate(x,y);c.scale(1,.85);
          oval(c,0,0,r+34,r+34,'#f4cf7959','#af6825',6);
          c.rotate(small?0:p.angle*.17);c.scale(1,p.dir);
          for(let j=0;j<3;j++){
            c.rotate(TAU/3);
            c.save();c.translate(r+33,0);
            line(c,'M-18 -15L0 1L18 -15L0 22Z','#fbcc59','#905624',4);c.restore();
          }
          c.restore();
        }
        if(!ready){
          const trail=history.slice(-16);
          c.save();
          for(let j=1;j<trail.length;j++){
            const a=trail[j-1][i],b=trail[j][i];
            c.globalAlpha=j/trail.length*(boost?.46:.25);
            const d=new Path2D();d.moveTo(a.x*500,a.y*425);d.lineTo(b.x*500,b.y*425);
            line(c,d,null,color,(boost?38:15)*j/trail.length);
          }
          c.restore();
        }
        if(boost&&!out){
          oval(c,x,y,r+23,(r+23)*.85,i?'#ff996337':'#32bb8637',color,5.8);
          c.save();c.translate(x,y);c.scale(1,.85);c.rotate(p.angle*.25);c.setLineDash([18,12]);
          oval(c,0,0,r+33,r+33,null,color,5);c.restore();
        }
      });
      for(const i of (g.a.y>g.b.y?[1,0]:[0,1])){
        const p=list[i],x=p.x*500,y=p.y*425,dir=p.dir;
        const radius=SpinArena.tops[p.type].r*500;
        const r=radius*(ready?1.47:1);
        const wobble=.035+Math.min(.52,p.tilt*.17+Math.max(0,37-p.spin)*.011);
        const lean=p.spin?(ready?(i?.14:-.14):wobble*sin(p.angle*.48)):1.2;
        const ell=ready?.46:.67+wobble*.4*cos(p.angle*.44);
        const lift=(ready?.7:1.04)*r;
        c.save();c.translate(x,y+lift);shade(c,-r*.13,-lift*.44,1.38*r,.56*r);
        c.scale(r*.01,r*.01);
        if(!ready&&p.spin){
          c.save();c.translate(0,-114);c.scale(1,.72);c.rotate(p.angle*.72);
          for(let k=0;k<3;k++){
            c.rotate(TAU/3);const d=new Path2D();d.arc(0,0,114+k*4,0,.85*p.spin/100);
            line(c,d,null,i?'#c97753af':'#357d75ba',5);
          }
          c.restore();
        }
        top(c,p.type,i,ready?(small?0:t*.65*dir):p.angle,lean,ell,p.balance);
        c.restore();
        if(!i){
          const py=y+lift+10;
          c.save();c.translate(x,py);line(c,'M-23 24L0 -5L23 24Z',teal,'#fffbea',5);c.restore();
        }
      }
      if(aim?.path?.length>1){
        const d=new Path2D();
        for(const [x,y] of aim.path)d.lineTo(x*500,y*425);
        c.setLineDash([6,18]);line(c,d,null,teal,8);c.setLineDash([]);
        const [x,y]=aim.path.at(-1);
        oval(c,x*500,y*425,29,24,'#f6ffe566',teal,5);
        oval(c,x*500,y*425,8,7,teal,null);
      }else if(aim)pointer(g.a.x*500,g.a.y*425,aim.x*440,aim.y*374,teal);
      if(age<.37){
        const px=event.x*500,py=event.y*425;
        if(event.type==='clash')spark(c,px,py,38+Math.min(32,event.strength*14)+age*66,1-age/.37);
        c.save();c.translate(px,py);c.globalAlpha=1-age/.37;
        for(let i=0;i<9;i++){
          c.rotate(2.5);
          const d=19+age*(200+i*35);
          line(c,'M'+d+' 0l18 3',null,i%2?'#e69340':'#fffef2',6);
        }
        c.restore();
      }
      c.restore();
    }
    resize();
    return {draw,locate,resize};
  }
  return {mini,create,top,shade,spark,texture};
})();
