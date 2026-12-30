const Scene = (() => {
  'use strict';
  if(typeof Paper==='undefined'||typeof Scrap==='undefined'||!Scrap)return;
  const {on,at,line,path,oval,wash,stitch,glow,shines,scissors,hamster,shapes}=Paper;
  const {W,H,rad,clamp,isLight,zOrder}=Scrap;
  let c;
  const ink='#865938',white='#fffdf1';
  // Grain is stationary in page coordinates even as the cutouts move.
  const grain=document.createElement('canvas');grain.width=grain.height=240;
  const pencil=grain.getContext('2d'),data=pencil.createImageData(240,240);
  for(let i=0;i<data.data.length;i+=4){
    const n=Math.random();
    data.data[i]=data.data[i+1]=data.data[i+2]=n>.53?255:60;
    data.data[i+3]=Math.abs(n-.53)*22;
  }
  pencil.putImageData(data,0,0);
  function shadow(blur,y,color='#77533845') {
    const k=c.getTransform().a;
    c.shadowColor=color;c.shadowBlur=Math.max(0,blur*Math.abs(k));c.shadowOffsetY=y*Math.abs(k);
  }
  function hole(p) {
    at(p.x,p.y,()=>{
      const d=shapes[p.id].d;
      c.save(); c.clip(d);
      path(d,wash(-60,80,'#99b0a2','#d4dbbd'),null);
      for(let i=-112;i<=115;i+=13){
        line('M'+i+' -120 v240 M-120 '+i+' h240','#fcffdf78',.8);
      }
      shadow(6,4,'#493a26ae');line(d,'#6f755d',2);
      c.restore();line(d,'#faf1cf',3.5);line(d,'#796743',1);
      stitch(d,'#fffce5',1.5,[4,7]);
    },rad(p.a));
  }
  function sticker(p,select,grab,anim=0,icon=false) {
    const sh=shapes[p.id],d=sh.d;
    at(p.x,p.y,()=>{
      const angle=p.cut?Math.atan2(p.cut[1],p.cut[0]):0;
      if(p.cut){
        c.rotate(angle);
        c.beginPath();c.rect(-220,-220,220+p.cut[2],440);c.clip();
        c.rotate(-angle);
      }
      c.save();
      shadow(grab?10:4,grab?7:2);
      path(d,white,white,grab?11:8);
      c.restore();
      
      sh.paint(d);
      if(p.cut){
        c.save();c.clip(d);c.rotate(angle);
        line('M'+p.cut[2]+' -220v440',white,6);
        line('M'+(p.cut[2]-3)+' -220v440',select?'#397865':ink,1.5);
        c.restore();
      }
      if(!p.z&&!icon){
        // Enlarge around the artwork for a true dashed cutting guide.
        c.save();c.scale(1+7/sh.w,1+8/sh.h);
        stitch(d,'#8e6a46',1.5,[4.5,5.5]);c.restore();
      }
      if(select&&!icon){
        c.save();c.scale(1+5/sh.w,1+5/sh.h);stitch(d,'#397865',2,[5,5]);c.restore();
      }
    },rad(p.a),p.s*(1+anim*.066+(grab?.035:0)));
  }
  function water(y,t) {
    path('M-5 '+y+' H425 V470 H-5Z',wash(y,467,'#a5d4c9','#86c6c2','#71b0b5'),null);
    c.save();c.beginPath();c.rect(0,y,420,470-y);c.clip();
    for(let row=0;row<5;row++)for(let k=-1;k<=5;k++) {
      let x=k*100+(row%2)*40+Math.sin(t/890+k+row)*9;
      const v=y+4+row*17;
      line('M'+x+' '+v+' q10 5 21 0 t19 0 m9 2 q5 3 10 0',row%2?'#55999e80':'#eaffeaab',1.8);
    }
    c.restore();
    line('M-5 '+y+' H425','#539496');
  }
  function bank(x,y,w,grass=false) {
    at(x,y,()=>{
      path('M4 1 H'+(w-3)+' Q'+w+' 1 '+w+' 6 V222 H0 V5Z',wash(0,130,'#d8ae78','#f0cc98','#d5a368'),ink);
      c.save();c.beginPath();c.rect(1,2,w-2,215);c.clip();
      for(let i=0;i<10;i++){
        const v=17+i*21;
        line('M0 '+v+' h'+w+' M'+(w*.4+(i%2)*16)+' '+v+' v21','#b18058',1.05);
        line('M0 '+(v+2)+' h'+w,'#ffe4af',1.25);
        line('M7 '+(v+7)+' h10 m4 0 h2','#ca9865',1.4);
      }
      c.restore();
      path('M-3 1 Q-4 -4 4 -4 L'+(w-2)+' -4 q7 1 6 10 v4 q-1 4 -6 4 H1 Q-4 13 -3 7Z',grass?'#a6bd72':'#eab776',grass?'#6b7948':ink);
      line('M1 0 h'+(w-1),grass?'#d5df91':'#ffe3a0',2);
      for(const u of [6,w-10])oval(u,6,2.5,2.5,grass?'#879e55':'#b98557');
    });
  }
  function pennant(x,y){
    at(x,y,()=>{
      oval(0,0,11,3,'#75593637');
      line('M0 -2 V-63','#8f6242',3);
      path('M1 -62 Q-15 -65 -33 -54 L-23 -48 L-29 -39 Q-18 -45 1 -42Z','#df704d','#95452f',1.4);
      line('M-2 -59 Q-12 -60 -24 -55','#ffb483',1.6);
      oval(0,-65,4,4,'#f0bb4d',ink);
    });
  }
  function cloud(x,y,s){
    at(x,y,()=>{
      shapes.cloud.paint(shapes.cloud.d);
      line('M-32 -4 L-17 -1 M3 -5 L17 -8','#728998',2);
    },0,s);
  }
  function sun(x,y){
    at(x,y,()=>{
      glow(0,0,97,'#ffd967b3');
      for(let i=0;i<12;i++)at(0,0,()=>line('M0 -40 V-48','#dd9f40',3.2),i*Math.PI/6);
      oval(0,0,31,31,wash(-30,30,'#ffe996','#ffc25c'),'#d99433',1.6);
      line('M-12 -2 q3 -6 6 0 M6 -2 q3 -6 6 0 M-4 5 Q0 11 5 5',ink,2);
      oval(-15,5,4,2,'#f69a58');oval(14,5,4,2,'#f69a58');
    });
  }
  function pot(x,y,bloom,progress) {
    at(x,y,()=>{
      oval(0,1,49,6,'#73472c26');
      path('M-27 -31 H27 L20 -2 Q3 4 -20 -2Z',wash(-32,0,'#b45d40','#e59362'),ink);
      path('M-31 -43 H31 V-31 H-31Z','#f4ad73',ink);
      line('M-26 -39 h43','#ffdd99',2);
      line('M0 -43 Q-9 -67 3 -87','#638555',4);
      path('M-3 -53 Q-27 -53 -33 -75 Q-11 -75 -3 -53 M-3 -63 Q5 -83 27 -81 Q21 -61 -3 -63','#9fbd66','#638555');
      at(3,-91,()=>{
        if(bloom){
          for(let i=0;i<8;i++)at(0,0,()=>oval(0,-16,9,14,'#fff3c9','#bb883d',1.3),i*Math.PI/4);
          oval(0,0,13,13,'#febd49','#ce8335',1.4);
        }else path('M0 8 Q-19 2 -13 -16 L-2 -9 L6 -18 L13 -9 Q14 7 0 8','#edab68',ink);
      },bloom?(1-progress)*-.6:.45,bloom?Math.min(1,progress*4)+.12*Math.sin(progress*Math.PI):1);
    });
  }
  function chest(lit){
    at(210,330,()=>{
      path('M-38 -9 Q-37 -31 -19 -31 H20 Q38 -31 38 -10 V22 H-38Z',wash(-32,21,'#edb660','#aa633e'),ink,2);
      if(lit){
        path('M-37 -8 V-36 Q-31 -53 -16 -53 H20 Q35 -51 37 -36 V-8Z','#9c5a38',ink,2);
        for(let i=-3;i<=3;i++)oval(i*10,-8-(i%2)*3,9,9,'#ffdc56','#ad712e',1.4);
        shines(8,-26);shines(-20,-16,.6);
      }
      line('M-38 -6 H38 M-38 19 H38 M-31 -6 V18 M31 -6 V18','#fed268',4);
      path('M-7 -10 H7 V4 H-7Z','#f6cd54');oval(0,-4,2,3,ink);
    });
  }
  function book(x,y,lit){
    at(x,y,()=>{
      if(lit)glow(0,-12,72,'#ffdf86f2');
      path('M0 1 L-46 -7 L-42 -45 Q-20 -49 0 -38 Q15 -48 42 -45 L46 -7Z',lit?'#fff1bc':'#b1b7a9','#845945',2);
      path('M0 1 L-45 -4 L-45 -9 L0 -4 L45 -9 L45 -4Z','#b46743',ink);
      line('M0 -38 V-4 M-35 -37 l25 5 M-35 -29 l25 5 M-35 -21 l20 4 M10 -29 l24 -6 M10 -21 l24 -6','#a2794b',1.5);
      if(lit)shines(21,-36,.88);
    });
  }
  function rain(l,status,t) {
    for(const [i,r] of status.drops.entries()){
      if(i%3!==0)continue;
      const a=l.wind||0;
      for(let y=204+(t/9+i*43)%54;y<r.y-9;y+=54){
        const x=r.x+(y-335)*a;
        line('M'+x+' '+y+' l'+(a*9)+' 9','#5597b6',2);
      }
      if(r.roof)at(r.x+(r.y-335)*a,r.y,()=>line('M-4 -6 l3 4 M2 -3 l3 -4','#5babbf',1.6));
    }
  }
  function guide(boat) {
    if(!boat){
      stitch('M138 363 Q206 385 282 363 L270 392 Q206 407 150 392Z','#528e83',2,[6,6]);
      line('M211 322 V347 m-8 -10 l8 10 8 -10','#528e83',2.6);
    }
  }
  function traveler(l,ps,status,t,u) {
    const win=status.ok,walk=win&&u<1;
    let x=l.boat?59:l.banks[0]*.51,y=l.boat?361:l.banks[1]-5;
    if(win){
      const dest=l.boat?369:l.banks[2]+(W-l.banks[2])*.48;
      if(l.boat){
        const p=ps[status.boat],e=Math.min(1,u*2.4);
        x+=(p.x-x)*e; y+=(status.feet-2-y)*e-Math.sin(e*Math.PI)*85;
      }else{
        const route=status.route;
        x+=(dest-x)*u;
        if(x>route[0][0]){
          const next=route.find(q=>q[0]>=x);
          y=next?next[1]-2:l.banks[3]-5;
        }
      }
      if(walk)y-=Math.abs(Math.sin(u*18))*5;
    }
    at(x,y,()=>hamster(l.boat&&win&&u>.42?'ride':walk?'walk':win?'happy':'wait',t%3900<120,u*24),0,l.boat?1.16:l.banks[0]<90?.74:.92);
  }
  function render(ctx,l,ps,status,view) {
    c=ctx;
    const {t=600,sel=-1,grabbing=false,u=1,glint=0,trace=[],knob=null,clean=false}=view;
    const win=status.ok&&!grabbing,night=!!l.lights;
    let moved=ps;
    if(win&&l.boat&&!grabbing){
      moved=ps.slice();
      const p=ps[status.boat],boat={...p};
      const leave=clamp((u-.42)/.58,0,1);
      boat.x+=(clamp(325-shapes[p.id].w*p.s-2,208,262)-boat.x)*leave;
      moved[status.boat]=boat;
    }
    on(ctx,()=>{
      c.fillStyle=wash(0,H,'#fffaf0','#fff8e7');c.fillRect(0,0,W,H);
      if(night) {
        path('M-2 172 Q174 148 423 174 V448 H-2Z',wash(160,421,'#d5dfda','#819caa','#658695'),null);
        line('M-2 171 Q174 147 423 173','#b3bfaf',1.4);
      }
      const sources=Scrap.fresh(l);
      for(let i=0;i<sources.length;i++)if(ps[i].z)hole(sources[i]);
      if(l.boat||l.banks) {
        water(l.boat?390:413,t);
        const [a,y,b,v]=l.boat?[95,366,325,366]:l.banks;
        bank(-4,y,a+4,!l.boat);bank(b,v,425-b,!l.boat);
        if(l.pier)bank(l.pier[0]-18,l.pier[1],36,true);
        pennant(W-15,v-5);
        if(l.boat)guide(win);

      }
      if(l.rain||l.sun||night) {
        bank(-5,422,430,!night);
        if(l.rain) {
          for(const cx of l.rain){
            cloud(cx-(l.wind||0)*149,179,.78);
            const wet=status.drops.some(r=>r.cx===cx&&!r.roof);
            if(wet)oval(cx,417,60,9,'#91c9d8','#6296a9');
            at(cx,417,()=>hamster(wet?'wet':'happy',t%3100<132),0,.96);
          }
          rain(l,status,t);
        }
        if(l.sun){
          for(const r of status.rays)line('M'+r.x+' 101 V'+r.y,'#f9c34650',5);
          sun(l.sun,129);
          pot(l.sun,417,status.rays.every(r=>r.y>=386),win?u:1);
        }
        if(night){
          if(l.wall)bank(191,214,38);
          if(l.chest){
            bank(-6,251,435);
            if(ps[2].z) {
              hole(sources[2]);
            }
          }
          l.lights.forEach((x,i)=>{
            const source=status.light[i];
            if(source>=0) {
              const p=ps[source],y=l.chest?328:366;
              path('M'+p.x+' '+p.y+' L'+(x-47)+' '+y+' h94Z','#ffe6765c',null);
              glow(x,y,95,'#ffdf8f98');
            }
            if(l.chest&&ps[2].z){
              chest(win);
              if(win){
                shines(177,294+Math.sin(t/263)*6,.87);
                shines(245,281+Math.sin(t/317)*4,1.1);
              }
            }else if(!l.chest) {
              at(x-17,405,()=>hamster(source>=0?'happy':'',t%3700<120),0,.98);
              book(x+14,415,source>=0);
            }
          });
        }
      }
      for(const i of zOrder(ps)){
        const p=moved[i];
        if(isLight(p.id))glow(p.x,p.y,141*Math.sqrt(p.s),'#ffe38183');
        sticker(p,i===sel,!clean&&grabbing&&i===sel,i===sel?glint:0);
      }
      if(l.banks&&!clean&&!win&&ps.some(p=>p.z)){
        const r=status.route;
        for(let i=0;i<r.length;i+=4)if(r[i][2]>=0)
          oval(r[i][0],r[i][1]-9,3.2,3.2,'#498055',white,1);
        const tip=r.at(-1)||[l.banks[0],l.banks[1]];
        if(!status.ok)at(tip[0],tip[1]-10,()=>{
          oval(0,0,7,7,'#d87746',white,1.3);
          line('M-2 -3 l3 3 -3 3',white,1.8);
        });
      }
      if(l.boat||l.banks)traveler(l,moved,grabbing?{...status,ok:false}:status,t,u);
      if(win&&l.boat){
        const p=moved[status.boat];
        at(p.x,396,()=>{
          line('M-78 4 q11 6 23 0 m96 1 q13 5 28 -1 M-28 16 q13 3 36 -1 t22 0','#fffee4',3);
          line('M-47 12 q5 2 11 0 m65 8 q11 1 22 -3','#84c7c5',3.5);
        });
      }
      if(grabbing&&status.ok){
        at(210,28,()=>{
          oval(0,0,17,17,'#528361','#fffdf1',2);
          line('M-8 0 l6 6 10 -12','#fffdf1',3);
        });
      }
      if(!clean&&!win) {
        const first=ps.find(p=>!p.z);
        if(first&&sel===-1){
          const x=first.x,y=first.y;
          scissors(clamp(x-shapes[first.id].w*.72,26,389),clamp(y+shapes[first.id].h+14,25,435),-.41,.93);
        }
        if(trace.length>1){
          const d='M'+trace.map(q=>q.x+' '+q.y).join(' L');
          path(d,'#86b7921a',null);stitch(d,'#3a816b',2.3,[5,5]);
          const p=trace[trace.length-1];scissors(p.x,p.y,-.29,.78);
        }
        if(knob){
          const {x,y}=knob;
          if(grabbing){
            const p=ps[sel],angle=Math.round(p.a);
            stitch('M'+p.x+' '+p.y+' L'+x+' '+y,'#447460ad',1.7,[3,5]);
            const tx=clamp(p.x,73,W-73),ty=p.y<132?p.y+110:p.y-103;
            at(tx,ty,()=>{
              c.fillStyle='#416750';c.beginPath();c.roundRect(-62,-14,124,28,12);c.fill();
              c.fillStyle='#fff8ec';c.textAlign='center';c.font='bold 16px sans-serif';
              c.fillText((angle>180?angle-360:angle)+'°   × '+p.s.toFixed(2),0,6);
            });
          }
          oval(x,y,15,15,white,'#477f68',1.9);
          line('M'+(x-6)+' '+(y+6)+' l12 -12 m-7 0 h7 v7 M'+(x-6)+' '+(y-1)+' v7 h7','#477f68',2);
        }
      }
      if(win&&!clean&&u<1){
        for(let i=0;i<11;i++){
          const f=(u+i*.39)%1;
          shines(19+(i*157)%375,360-168*f,Math.sin(f*Math.PI)*.9);
        }
      }
      c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,W,H);
    });
  }
  return {render,sticker};
})();
