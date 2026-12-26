// Character parts share a drawing scale of 100 units per desk square.
const Toys = (g) => {
  "use strict";
  const TAU=Math.PI*2, ink="#554e40";
  function paint(fill,stroke,w=1.4) {
    if (fill) {g.fillStyle=fill;g.fill()}
    if (stroke) {g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
  }
  function poly(points,fill,stroke,w) {
    g.beginPath(); for(const [x,y] of points) g.lineTo(x,y);
    if (fill) g.closePath();
    paint(fill,stroke,w);
  }
  function oval(x,y,rx,ry,fill,stroke,w,rot=0) {
    g.beginPath();g.ellipse(x,y,rx,ry,rot,0,TAU);paint(fill,stroke,w);
  }
  function path(s,fill,stroke,w=1.4) {
    const p=new Path2D(s);
    if(fill){g.fillStyle=fill;g.fill(p)}
    if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke(p)}
  }
  function blend(x,y,a,b,...colors) {
    const grd=g.createLinearGradient(x,y,a,b);
    colors.forEach((c,i)=>grd.addColorStop(i/(colors.length-1),c));
    return grd;
  }
  function box(x,y,w,h,r,fill,stroke,lw) {
    g.beginPath();g.roundRect(x,y,w,h,r);paint(fill,stroke,lw);
  }
  function shine(x,y,size,col="#fff9ce",edge) {
    const pts=Array.from({length:8},(_,i)=>{
      const r=i%2?size*.29:size;
      return [x+Math.cos(i*TAU/8)*r*.72,y+Math.sin(i*TAU/8)*r]
    });
    poly(pts,col,edge,.85);
  }
  function star(x,y,r,ang=0) {
    g.save();g.translate(x,y);g.rotate(ang);g.scale(r/30,r/30);
    const outer="M-5 -23 Q0 -34 5 -23 L11 -12 L24 -10 Q36 -8 26 2 L18 10 L20 22 Q22 33 11 27 L0 21 L-12 27 Q-22 32 -20 21 L-18 10 L-26 2 Q-36 -9 -24 -10 L-11 -12 Z";
    g.translate(0,3);path(outer,"#d5812b","#975024",3.4);g.translate(0,-3);
    path(outer,blend(-10,-26,4,28,"#fff6ab","#ffd258","#f5a234"),"#a76522",2.1);
    path("M-24 -5 L-9 -7 Q-7 -7 -5 -12 L0 -22",null,"#fffcd5",3.7);
    path("M-16 22 L-1 15 L13 22",null,"#ffe789",1.8);
    shine(6,0,7);g.restore();
  }
  function shadow(x,y,w,h,weight=.32) {
    g.save();g.translate(x,y);g.scale(w,h);
    const grad=g.createRadialGradient(0,0,.05,0,0,1);
    grad.addColorStop(0,"rgba(94,57,26,"+weight+")");
    grad.addColorStop(.55,"rgba(111,66,31,"+weight*.61+")");
    grad.addColorStop(1,"rgba(125,70,40,0)");
    oval(0,0,1,1,grad);g.restore();
  }
  function bot({walk=0,lean=0,mood="",blink=false,bob=0,look=1}) {
    const dark="#404841", seam="#42665d", teal="#5baca2", gold="#e99b39";
    g.save();
    // Boots, linkages and a bell-shaped tin body.
    for(const f of [-1,1]) {
      const x=12*f+f*walk*8, y=-6-Math.max(f*walk,0)*7;
      poly([[f*10,-22],[x,y]],null,dark,10);
      poly([[f*10,-22],[x,y]],null,"#ad9781",6);
      g.save();g.translate(x,y);g.rotate(.11*f+walk*.18);
      box(-9,-5,18,11,4,"#425458",dark,1.7);
      path("M-9 2 Q-10 -7 -5 -8 Q6 -11 10 -4 L11 1 Q9 4 -8 3Z",blend(0,-9,1,3,"#94b3a4","#5f8178"),dark,1.6);
      path("M-5 -5 Q-2 -7 2 -6",null,"#d4e2cf",1.4);g.restore();
    }
    g.translate(0,-22+bob);g.rotate(lean*.09+(mood==="caught"?.13:0));
    path("M-16 -18 Q-20 -7 -19 3 Q-14 12 15 7 Q22 4 16 -17Z",blend(-18,0,20,0,"#57998e","#98d4bb","#70b7a6"),dark,2);
    box(-9,-6,18,10,2.6,"#fff0c9",seam,1.3);
    for(const f of [-1,0,1]) oval(4.2*f,-1,1.35,2.4,f===1?gold:seam);
    // Canvas scarf streams in the direction opposite the stride.
    path("M-12 -21 Q-24 -26 -32 -17 Q-38 -10 -49 -14 L-46 -8 L-50 -5 Q-37 0 -29 -7 Q-21 -16 -16 -11Z",blend(-45,-8,-17,-15,"#ed8151","#dc5f3c"),"#774d37",1.5);
    path("M-40 -11 L-41 -4 M-36 -12 L-37 -5",null,"#ffcc84",1.6);
    for(const f of [-1,1]) {
      g.save();g.translate(18*f,-12);g.scale(f,1);
      g.rotate(mood==="win"?-1.8:mood==="caught"?-1.1:-.15-f*(.42*walk+.14));
      box(-2,-4,11,16,5,"#c7ac89",dark,1.6);
      oval(3,0,6,6,teal,dark,1.6);oval(3,0,2.5,2.5,"#ffcf78",seam,1);
      box(0,7,12,8,3,"#f1dbae",dark,1.4);
      path("M0 14 Q-2 25 9 24 Q18 22 12 13 Q9 11 8 15 L6 13Z",blend(0,13,12,20,"#92cbbc","#41897e"),dark,1.7);
      path("M8 16 Q11 19 8 21",null,seam,1.2);g.restore();
    }
    box(-22,-24,45,15,7,blend(0,-20,0,-9,"#ffc268","#ec7244"),"#725039",1.6);
    path("M-16 -13 Q-6 -10 15 -14",null,"#ffd185",1.45);
    // The head has independent tilt, gaze, ear covers and a sprung beacon.
    g.translate(look*1.4,-40);g.rotate(lean*.068-.065*look);
    const antenna=1.7*walk+lean;
    poly([[0,-21],[-2+antenna,-34]],null,dark,5.5);
    poly([[0,-21],[-2+antenna,-34]],null,"#e8cca4",2.5);
    oval(-2+antenna,-35,5.7,5.7,blend(0,-41,0,-30,"#ffe78a","#f19039"),"#805032",1.5);
    oval(-3.3+antenna,-37,2.2,1.65,"#fffbd5");
    for(const f of [-1,1]) {
      box(32*f-6,-8,13,21,6,"#d99846",dark,1.7);
      box(34*f-5,-6,10,16,4,"#ffda83","#8c6139",1.3);
      poly([[36*f,-2],[36*f,4]],null,"#c78946",1.7);
    }
    box(-33,-25,67,50,16,blend(-4,-25,2,25,"#a3ded2","#6bbcaf","#438b82"),dark,2);
    path("M-29 -12 Q-28 -21 -17 -21 L9 -21",null,"#d6f2da",2.3);
    path("M16 -21 L20 -21 M24 -19 L26 -17",null,"#cceddb",1.6);
    for(let i=0;i<3;i++)poly([[-29+i*3,12],[-25+i*3,18]],null,"#44837a",.8);
    g.translate(look*2,2);
    box(-27,-17,54,35,12,"#427466",dark,1.4);
    box(-26,-16,52,32,11,blend(0,-16,0,16,"#efd6a9","#fff1c9","#ffedc1"),"#887753",1.1);
    for(const f of [-1,1]) {
      const x=11.8*f+look*1.8;
      oval(f*18,6,5.4,3.4,"#f49b73aa");
      for(let i=0;i<2;i++)poly([[f*18+i*3-1,4.8],[f*18+i*3-2,7.1]],null,"#d57758",.82);
      if (mood==="caught")poly([[x+3*f,-6],[x-3*f,-2],[x+3*f,1]],null,dark,2.35);
      else if (mood==="win"||blink)path("M"+(x-3.4)+" 0 q3.4 "+(mood==="win"?-7:1.8)+" 6.8 0",null,dark,2.1);
      else {
        oval(x,-2,3.15,5.35,"#333e37");oval(x+.7,-4.2,1,1.45,"#fffde2");
      }
    }
    if(mood==="caught" || mood==="alert") oval(1,6,2.6,3.1,"#764732");
    else if(mood==="win")path("M-4 3 L5 3 Q5 11 0 11 Q-4 10 -4 3Z","#e07b5f",dark,1.2);
    else path("M-3 4 Q0 8 4 4",null,"#6b482f",1.85);
    g.restore();
  }
  // Cross-sections of the mug and lamp follow the projected table plane.
  function mug(pitch=.48,side=1) {
    g.save();g.scale(side,1);
    const y=-118*Math.sqrt(1-pitch*pitch),r=44*pitch;
    g.save();g.scale(1,-y/104);
    const handle="M35 -88 C82 -98 73 -30 33 -34";
    path(handle,null,"#78563e",16);path(handle,null,"#e7c9a6",13);path(handle,null,"#fff2d3",8);
    path("M54 -84 Q66 -75 57 -57",null,"#ffffeb",2);
    g.restore();
    const body="M-44 "+y+" L-39 -4 C-38 "+(r+4)+" 38 "+(r+4)+" 39 -4 L44 "+y+"Z";
    path(body,blend(-44,0,44,0,"#d2ae8f","#f8e3bc","#fff7dc","#fff6db","#e7c5a8"),"#755742",1.55);
    g.save();g.clip(new Path2D(body));
    function stripe(d,w,c) {
      path("M-44 "+d+" C-44 "+(d+r*1.37)+" 44 "+(d+r*1.37)+" 44 "+d,null,c,w);
    }
    stripe(y+10,6,"#70969e");stripe(y+17,1.4,"#77949b");stripe(-9,3,"#739aa1");
    g.translate(3,y*.5+r);g.scale(1,Math.sqrt(1-pitch*pitch));
    for(let i=0;i<6;i++){
      g.rotate(TAU/6);
      oval(0,13,4.7,7.4,"#95b6b3","#638e92",1);
    }
    oval(0,0,7,7,"#f9be55","#a47545",1.15);oval(2,-2,2.5,2,"#ffe18d");
    for(const f of [-1,1]){
      for(let k=0;k<3;k++)oval(f*30-3,k*13-14,1.65,2,"#89a6a5");
    }
    g.restore();
    oval(0,y,44.2,r,"#fff9de","#7b5b45",1.65);
    oval(0,y,39.5,r*.855,blend(-35,y,35,y,"#ab8368","#ecc697","#e2c9a5"),"#a58262",1.2);
    g.save();g.beginPath();g.ellipse(0,y,39,r*.84,0,0,TAU);g.clip();
    oval(0,y+r*.38,39,r*.79,blend(-20,y-r,4,y+r,"#6a4330","#905537","#c58b58"),"#f9d09e",2);
    g.translate(0,y+r*.29);g.scale(1,pitch);
    path("M-33 6 C-29 25 21 30 31 5 M-29 -2 Q-26 -10 -10 -13",null,"#eac08d",2.6);
    for(const [x,o,z] of [[-25,10,2],[-20,13,1],[23,-6,3],[17,-10,1.6],[-5,-12,1.1]])oval(x,o,z,z,"#ffe4b5");
    g.restore();g.restore();
  }
  function guard(p,angle,mobile) {
    const x=Math.cos(angle),y=Math.sin(angle),k=Math.sqrt(1-p*p);
    const line="#743c2f",dy=-52*k;
    // A tracked base for patrols, a bolted circular foot for fixed lamps.
    oval(0,-5,34,32*p,"#814a36",line,1.5);
    oval(0,-10,34,32*p,blend(-20,-22,18,-5,"#ffb16e","#df5d42"),line,1.6);
    oval(0,-12,26,25*p,"#ffcd84",line,1.4);
    if(mobile)for(const f of [-1,1]){
      box(f*27-7,-19,14,25,5,"#52544c",ink,1.6);
      for(let j=0;j<3;j++)box(f*27-5,-14+j*6,10,2,1,"#929083");
    }
    box(-7,dy,14,-dy-8,6,"#977d66",ink);
    oval(0,-14,17,16*p,"#ae6041",line);
    oval(0,dy,30,28,blend(4,dy-27,-15,dy+25,"#ffb580","#f57653","#c45138"),line,1.85);
    g.save();g.translate(0,dy);
    path("M-22 -10 Q-17 -23 0 -23 M6 -22 L10 -21",null,"#ffe3b6",2.7);
    path("M-27 8 Q-24 18 -18 20",null,"#a84b34",1.4);
    const ang=Math.atan2(y*p,x),exposed=Math.hypot(x,y*p);
    g.rotate(ang);
    const width=Math.max(.32,Math.abs(y)*k);
    const distance=exposed*30;
    oval(distance-5,0,14*width+5,21,"#a15737",line);
    oval(distance,0,19*width,21,"#ffbd72",line,1.65);
    oval(distance+2,0,16*width,17,"#793f2f",line,1.3);
    oval(distance+4,0,13*width,14,"#fff4b1","#e37d39",2);
    oval(distance+6,-3,7*width,8,"#fffde7");
    g.restore();
  }
  return {paint,poly,path,blend,oval,box,shine,star,bot,mug,guard,shadow};
};
