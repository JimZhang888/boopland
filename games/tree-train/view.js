/* Orthographic toy theatre. Track, cars and buildings share world units,
   so the canvas remains interactive without a WebGL context. */
(() => {
  'use strict';
  const R = TreeRail, PI=Math.PI, D=PI/6, H=2.58, RAD=4.38, {sin,cos} = Math;
  const layer=['#ce7550','#478d82','#6485ad','#a27591'];
  const colors=['','#d65743','#498697','#cb8936','#936598'];
  const ink='#624330', wood='#c1844d', light='#f8cd89', roof='#40736b',cream='#ffedc1';
  const palettes=[
    ['#628449','#94ae50','#b9c461','#dce18d','#abc16b'],
    ['#467961','#6fa770','#98bd6f','#cbda86','#a0bf7e'],
    ['#9c5936','#d07c36','#e7a837','#ffcf67','#b0ba69'],
    ['#527a72','#739990','#92b7a6','#e4efda','#b0c9ba']
  ];
  const sat = t => Math.min(1,Math.max(0,t));
  const smooth = t => sat(t)**2*(3-2*sat(t));
  const hash = n => (sin(n*12.671+32)*9899.17%1+1)%1;
  function height(a,t) {
    const y=-a.r*H, left=(a.r-a.from)*H/2, right=(a.r-a.to)*H/2;
    if(a.len===1) return y+left+(right-left)*smooth(t)- (left===right?left*.43*sin(t*PI):0);
    return y+left*(1-smooth(t/1.36))+right*(1-smooth((a.len-t)/1.36));
  }
  function scene(canvas) {
    const c=canvas.getContext('2d'), tau=2*PI;
    let W,V,scale,X,Y,eye,tilt,sy,cy,floor,pal,season;
    let hits=[], markers=[], regions=[], stacks=[],selected;
    function project(x,y,z) {return [x,-y*cy+z*sy,z*cy+y*sy];}
    function polar(t,y,r=RAD) {
      const a=(t-eye)*D;
      return project(r*sin(a),y,r*cos(a));
    }
    function gradient(a,b,...colors) {
      const g=c.createLinearGradient(a[0],a[1],b[0],b[1]);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
      return g;
    }
    function path(points,fill,stroke,width=.024,close=true) {
      c.beginPath();
      c.moveTo(points[0][0],points[0][1]);
      for(let i=1;i<points.length;i++) c.lineTo(points[i][0],points[i][1]);
      if(close)c.closePath();
      if(fill){c.fillStyle=fill;c.fill();}
      if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}
    }
    const line=(p,color,w)=>path(p,null,color,w,false);
    function oval([x,y],w,h,color,stroke,b=.02,rot=0) {
      c.beginPath(); c.ellipse(x,y,w,h,rot,0,tau); c.fillStyle=color;c.fill();
      if(stroke){c.lineWidth=b;c.strokeStyle=stroke;c.stroke();}
    }
    const spot=(p,r,f,s,b)=>oval(p,r,r,f,s,b);
    function wash([x,y],w,h,col='#62391f52') {
      c.save();c.translate(x,y);c.scale(w,h);
      const g=c.createRadialGradient(0,0,.06,0,0,1);
      g.addColorStop(0,col);g.addColorStop(1,'#72533a00');
      oval([0,0],1,1,g); c.restore();
    }
    function twig(a,b,width) {
      line([a,b],ink,width+.038);
      line([a,b],'#bd824f',width);
      line([[a[0],a[1]-width*.23],[b[0],b[1]-width*.23]],'#ffda91a8',width*.23);
    }
    // A local frame aligns with the tangent (x), normal (y) and radius (z).
    function frame(t,r,y,slope=0) {
      const a=(t-eye)*D, u=sin(a),v=cos(a),fc=cos(slope),fs=sin(slope);
      return (x,h,z) => {
        const f=x*fc-h*fs;
        return project((r+z)*u+f*v,y+x*fs+h*fc,(r+z)*v-f*u);
      };
    }
    function box(F,x,y,z,w,h,d,col,side,top,b=.023) {
      const p=(i,j,k)=>F(x+i*w/2,y+j*h/2,z+k*d/2);
      const a=p(1,0,0)[2]>p(-1,0,0)[2]?1:-1;
      const e=p(0,0,1)[2]>p(0,0,-1)[2]?1:-1;
      const f=p(0,1,0)[2]>p(0,-1,0)[2]?1:-1;
      path([p(a,-1,e),p(-a,-1,e),p(-a,1,e),p(a,1,e)],col,ink,b);
      path([p(a,-1,e),p(a,-1,-e),p(a,1,-e),p(a,1,e)],side,ink,b);
      path([p(-1,f,-1),p(-1,f,1),p(1,f,1),p(1,f,-1)],f===1?top:side,ink,b);
    }
    function disc(F,x,y,z,r,col,stroke=ink,b=.025,axis='z') {
      const pts=[];
      for(let i=0;i<22;i++) {
        const a=tau*i/22;
        const u=r*cos(a),v=r*sin(a);
        pts.push(axis==='y'?F(x+u,y,z+v):axis==='x'?F(x,y+v,z+u):F(x+u,y+v,z));
      }
      path(pts,col,stroke,b);
    }
    function shrub([x,y],size,n,small=false) {
      c.save();c.translate(x,y);c.scale(size,size);
      const leaf=(x,y,r,f,rot=0)=>oval([x,y],r,r*.86,f,'#66513580',.018,rot);
      const random=(i)=>hash(i+n*13);
      leaf(0,0,.85,pal[0]);
      for(let j=0;j<10;j++) {
        const a=tau*j/10;
        leaf(.68*cos(a),.53*sin(a),.32+random(j)*.18, j<5?pal[0]:pal[1]);
      }
      oval([0,0],.93,.72,pal[0]);
      for(let j=0;j<9;j++) {
        const a=tau*j/9;
        oval([.52*cos(a),.4*sin(a)-.11],.43,.35,j<4?pal[1]:pal[2]);
      }
      oval([0,-.19],.85,.52,gradient([0,-.73],[0,.33],pal[2],pal[1]));
      for(let j=0;j<(small?9:37);j++) {
        const a=tau*random(j+55),r=Math.sqrt(random(j+80));
        const u=.85*r*cos(a),v=.68*r*sin(a)-.06;
        const f=v<-.3?pal[3]:j%2?pal[2]:pal[0];
        oval([u,v],.055+random(j+90)*.06,.042,f,null,0,a+.5);
        if(j%6===0) oval([u+.08,v-.064],.065,.034,f,null,0,a-.75);
        if(!small&&j%13===3) {
          spot([u,v],.071,season===3?'#fff8d9':season===1?'#f7c694':'#cc613a',season===3?'#6a9177':'#9f5530');
          spot([u+.021,v-.027],.025,'#ffe092');
        }
      }
      c.restore();
    }
    function base() {
      let [x,y]=polar(0,floor,0), r=5.04,h=r*sy;
      wash([-.19,y+.4],5.93,h+.52,'#60433150');
      wash([-.12,y+.36],5.72,h+.4,'#71412160');
      oval([0,y+.32],r,h,ink,ink,.04);
      for(let j=4;j>=1;j--) oval([0,y+j*.069],r,h,gradient([-r,y],[r,y],'#ab703a','#d89a5e','#efbd7c','#bf7844'),j===3?'#84502c':null);
      oval([0,y+.045],r,h,pal[0],ink,.022);
      oval([0,y-.1],r-.03,h,gradient([0,y-h],[0,y+h],pal[0],pal[4],pal[3]),pal[0]);
      for(let j=0;j<54;j++){
        let a=hash(j)*12,r=2+hash(j+103)*2.87;
        const p=polar(a,floor+.12,r);
        oval(p,.06+hash(j+56)*.12,.024,j%3?'#fff6b881':'#627f454d');
      }
      wash([-.2,y],3.75,h*.69,'#674727a3');
      for(let i=0;i<11;i++) {
        const p=polar(i*1.09,floor+.14,3.46+hash(i)*.57);
        if(i%3===0)shrub(p,.25+hash(i)*.2,i+32,true);
        else {
          for(let j=0;j<5;j++){
            const x=p[0]+hash(i+j)*.4-.2,y=p[1]-.18*hash(i+12*j);
            oval([x,y],.042,.123,pal[0],null,0,hash(i+j)-.5);
            if(j===2){spot([x,y-.112],.078,cream);spot([x,y-.112],.034,'#eea53c');}
          }
        }
      }
    }
    function tree(homeAngle) {
      let v=polar(0,floor,0)[1],u=-2.25;
      for(let j=0;j<6;j++) {
        const a=2*j+.1;
        const p=polar(a,floor+.22,2.12),q=polar(a,floor+1.47,.65);
        twig(p,q,.39);
      }
      for(let j=0;j<4;j++) twig(polar(3*j, .25,.31),polar(3*j,1.87,1.65),.41);
      const body=[[-1.4,v],[-1.02,v-1.12],[-.89,v*.6],[-.83,.2],[-.91,u],[.68,u],[.76,.2],[.99,v*.58],[1.1,v-1.1],[1.44,v]];
      path(body,gradient([-1.19,0],[1.2,0],'#81472d','#ac683b','#c0824e','#e0a568','#a75e33'),ink,.04);
      c.save();c.clip();
      for(let j=0;j<36;j++) {
        const a=(j/3-eye)*D;
        if(cos(a)<0)continue;
        const pts=[];
        for(let i=0;i<=24;i++){
          const y=u+(v-u)*i/24;
          const w=.775+.57*(i/24)**3.2;
          pts.push([w*sin(a+.08*sin(i*.57+j*.3)+.045*sin(i*1.4+j)),y]);
        }
        line(pts,'#6e402c8f',.014+.04*hash(j));
        line(pts.slice(4,17).map(([x,y])=>[x+.052,y]),'#ffe1a451',.024);
        const [x,y]=pts[6+Math.floor(hash(j+15)*14)];
        if(j%3===0) {
          oval([x,y],.085,.21,'#9e5e36','#7a492e');
          oval([x,y],.05,.14,'#b37445','#ffc884');
        }
      }
      c.restore();
      // A ladder follows the bark around the central pillar.
      const angle=homeAngle+.33;
      if(cos((angle-eye)*D)>.04) {
        const L=frame(angle,1.12,floor+.25);
        for(const i of [-.26,.26]) twig(L(i,0,0),L(i,1.14-floor,0),.083);
        for(let j=0;j<1.25-floor;j+=.36)twig(L(-.31,j,.04),L(.31,j,.04),.074);
      }
      for(let i=0;i<6;i++) {
        const a=i*2;
        if(cos((a-eye)*D)<0)continue;
        shrub(polar(a,floor+.42,1.65),.47+hash(i)*.31,i,true);
      }
      for(let j=0;j<5;j++) {
        const a=j*2.4;
        shrub(polar(a,2.45+.17*sin(j),1.49),1.09+hash(j)*.24,j+23);
      }
      shrub(polar(0,3.46,.08),1.32,4);
      const order=[homeAngle,homeAngle+6].sort((a,b)=>cos((a-eye)*D)-cos((b-eye)*D));
      for(const a of order) if(cos((a-eye)*D)>-.43) house(a);
    }

    function house(t) {
      const F=frame(t,1.38,1.36);
      for(const x of [-1,.85]) twig(F(x,0,.52),F(x*.38,-.91,-.77),.142);
      box(F,0,0,0,2.86,.21,2.07,wood,'#9e643b',light);
      const facing=F(0,0,1)[2]>F(0,0,0)[2]?1:-1;
      const side=F(1,0,0)[2]>F(0,0,0)[2]?1:-1;
      box(F,0,.88,-.22,2.13,1.54,1.33,'#f5d394','#d69960',light);
      for(let y=.37;y<1.6;y+=.25)line([F(1.069*side,y,-.88),F(1.069*side,y,.45)],'#90614098',.018);
      for(let j=0;j<17;j++) {
        const u=hash(j)*1.71-.92,v=hash(j+3)*1.19+.25;
        line([F(u,v,.452),F(u+.12+hash(j+19)*.11,v+.008,.452)],'#a8683657',.013);
      }
      const x=side*1.08;
      path([F(x,.65,-.58),F(x,1.31,-.58),F(x,1.31,.08),F(x,.65,.08)],'#729696',ink,.06);
      line([F(x,.99,-.58),F(x,.99,.08)],cream,.04);
      line([F(x,.65,-.25),F(x,1.31,-.25)],cream,.04);
      const z=facing*.67-.22;
      path([F(-1.07,1.65,z),F(0,2.51,z),F(1.07,1.65,z)],'#f5d394',ink);
      if(facing===1) {
        for(const x of [-.67,.67]) {
          path([F(x-.22,.68,z),F(x-.22,1.32,z),F(x+.22,1.32,z),F(x+.22,.68,z)],'#79a9a6',ink,.046);
          line([F(x-.2,.99,z),F(x+.2,.99,z)],cream,.044);
          line([F(x,.68,z),F(x,1.32,z)],cream,.038);
          twig(F(x-.29,.66,z),F(x+.29,.66,z),.073);
        }
        disc(F,0,1.04,z,.32,'#518579');
        path([F(-.32,1.06,z),F(-.32,.13,z),F(.32,.13,z),F(.32,1.06,z)],'#518579',ink,.02,false);
        disc(F,0,1.079,z,.13,'#ffdc76');
        spot(F(.2,.71,z),.039,light,ink);
        disc(F,0,1.83,z,.224,'#ffedcc',ink,.048);
        line([F(0,1.97,z),F(0,1.83,z),F(.105,1.76,z)],ink,.035);
        for(let i=-3;i<=3;i++)if(i)twig(F(i*.398,.09,.9),F(i*.398,.52,.9),.078);
        for(const i of [-1,1])twig(F(i*.37,.5,.9),F(i*1.29,.5,.9),.09);
      }
      box(F,.72,2.16,-.55,.32,.94,.32,'#bb6448','#904631','#f2bc85');
      box(F,.72,2.63,-.55,.42,.13,.41,wood,ink,cream);
      for(const i of [-side,side]) {
        const p=(u,v)=>F(i*u,2.61-u*.82,v);
        path([p(0,-1.1),p(0,.72),p(1.34,.72),p(1.34,-1.1)],i<0?'#af4a37':'#cf6140',ink,.041);
        for(let k=.32;k<1.35;k+=.32) {
          line([p(k,-1.1),p(k,.72)],'#813620',.034);
          for(let j=-.94+(k%.64)*.48;j<.69;j+=.36)line([p(k-.31,j),p(k,j)],'#853c2787',.019);
        }
        line([p(0,.72),p(1.34,.72)],ink,.165);
        line([p(0,.72),p(1.34,.72)],'#e47c4e',.109);
      }
      line([F(0,2.61,-1.11),F(0,2.61,.71)],'#ffb473',.075);
      shrub(F(-.93,.38,.8),.32,3,true);
    }
    function support(a,t,y) {
      const p=(r,d)=>polar(t,y+d,r);
      twig(p(.57,-1.12),p(3.91,-.33),.113);
      twig(p(.69,-.28),p(4.76,-.28),.183);
      spot(p(4.72,-.26),.058,light,ink);
    }
    function plank(a,start,t,focus) {
      const u=t+.011, v=t+.239;
      const point=(t,r,z=0)=>polar(start+t,height(a,t)-.094+z,RAD+r);
      const far=cos((start+t-eye)*D)>0 ? 1:-1;
      const j=hash(t*8+a.id);
      const w=.729+j*.03;
      const x=w*far, e=sin((start+t-eye)*D)>0?u:v;
      path([point(e,x),point(e,x,-.21),point(e,-x,-.21),point(e,-x)],'#955736',ink,.017);
      path([point(u,x),point(v,x),point(v,x,-.21),point(u,x,-.21)],layer[a.r],ink,.019);
      line([point(u,x,-.05),point(v,x,-.05)],'#ffefbe70',.037);
      const col=focus?['#ffdf92','#fff2b2']:j<.31?['#d38d53','#f3c184']:['#e1a565','#f8cc8e'];
      path([point(u,-w),point(v,-w),point(v,w),point(u,w)],gradient(point(u,-.51),point(u,.61),...col),ink,.022);
      if(a.r===selected)line([point(u,.704),point(v,.705)],layer[a.r],.055);
      line([point(u+.035,-.7),point(u+.035,.69)],'#ffe6b4',.034);
      line([point(u+.064+j*.07,-.69),point(u+.09,.1),point(u+.082+j*.041,.63)],'#a35d386b',.018);
      for (const r of [-.38,.38]) {
        const mid=(u+v)/2;
        const rail=(x,h)=>point(x,r,h);
        line([rail(t,.069),rail(mid,.069),rail(t+.25,.069)],'#62412b',.126);
        line([rail(t,.119),rail(mid,.119),rail(t+.25,.119)],focus?'#50ae79':'#a37445',.085);
        line([rail(t,.144),rail(mid,.144),rail(t+.25,.144)],focus?'#cbffa2':'#ffe2a6',.033);
        if(scale>28)spot(point(mid,r*1.51,.022),.044,'#815134');
      }
      const p=point(t+.125,0);
      hits.push({x:p[0],y:p[1],r:a.r,front:far===1});
    }
    function arrow(F,x,y,r,fill) {
      path([F(x+r,y,0),F(x-r*.45,y,-r),F(x-r*.45,y,r)],fill,ink,.025);
    }
    function station(a,start,state) {
      const t=start+a.len-.48;
      const F=frame(t,RAD-1.23,height(a,a.len-.48));
      const complete=a.num && (state.done & 1<<a.num || a.add&&state.cargo & 1<<a.num);
      const col=complete?'#67875a':a.num?colors[a.num]:roof;
      box(F,0,-.06,0,1.43,.17,.93,wood,'#995533',light);
      for(let j of [-.5,.5])twig(F(j,0,-.24),F(j,1.02,-.24),.078);
      box(F,0,1,-.16,1.52,.105,.91,col,ink,cream);
      for(let j=-2;j<=2;j++) {
        const f=j%2?cream:col;
        line([F(.282*j,1.065,-.62),F(.282*j,1.065,.26)],f,.205);
        spot(F(.282*j,.94,.26),.129,f,ink,.012);
      }
      if(a.num&&(a.add?!complete:complete))parcel(F,0,.29,0,.48,colors[a.num]);
      else twig(F(-.48,.27,0),F(.48,.27,0),.17);
    }
    function parcel(F,x,y,z,w,color) {
      box(F,x,y,z,w,w*.85,w*.87,
        gradient(F(x,y-.52*w,z),F(x,y+.45*w,z),'#995631',color,color),
        gradient(F(x,y-.6*w,z),F(x,y+.6*w,z),'#884326',color),'#f8cb8f');
      const face=F(0,0,1)[2]>F(0,0,-1)[2]?1:-1;
      const side=F(1,0,0)[2]>F(-1,0,0)[2]?1:-1;
      line([F(x-w*.451,y+.299*w,z+face*w*.44),F(x+w*.432,y+.299*w,z+face*w*.44)],'#ffefa577',.03);
      line([F(x,y-w*.4,z+face*w*.442),F(x,y+w*.43,z+face*w*.442),F(x,y+w*.43,z-face*w*.44)],cream,w*.126);
      line([F(x+side*w*.51,y-w*.4,z),F(x+side*w*.51,y+w*.43,z),F(x-side*w*.5,y+w*.43,z)],cream,w*.126);
      for(const i of [-1,1]) {
        const points=[[0,0],[.15,.16],[.26,.15],[.28,.06],[.22,.014],[0,0]];
        line(points.map(([u,v])=>F(x+i*w*u,y+w*(.45+v),z)),ink,w*.082);
        line(points.map(([u,v])=>F(x+i*w*u,y+w*(.45+v),z)),cream,w*.052);
      }
    }
    function wheels(F,side,loco,travel) {
      for(const x of loco?[-.615,.012,.615]:[-.49,.49]) {
        const z=side*.486;
        disc(F,x,.267,z,.276,'#493630',ink,.028);
        disc(F,x,.267,z+side*.049,.21,loco?'#da5634':'#bc7b44','#ffcc7b',.031);
        for(let j=0;j<3;j++){
          const a=travel+j*PI/3;
          line([F(x-.166*sin(a),.267-.166*cos(a),z),F(x+.166*sin(a),.267+.166*cos(a),z)],'#843d2c',.026);
        }
        disc(F,x,.267,z+side*.07,.073,'#ffd586');
      }
      if(loco) {
        const rod=[-.608,.59].map(v=>F(v+.112*sin(travel),.27+.112*cos(travel),side*.568));
        line(rod,ink,.094);line(rod,'#f5c86d',.049);
        for(let p of rod)spot(p,.038,cream);
      }
    }

    function loco(F,side) {
      const front=F(1,0,0)[2] > F(-1,0,0)[2];
      function cabin() {
        box(F,-.549,1.025,0,.79,1.093,.978,gradient(F(0,.4,.3),F(0,1.55,.3),'#933025','#de4d2e','#eb6841','#aa382e'),'#aa382e','#e5664a');
        box(F,-.55,.761,0,.81,.062,.99,'#f5bb57','#da8c44',cream);
        const z=side*.504;
        const window=(x1,x2)=>{
          path([F(x1,.949,z),F(x1,1.419,z),F(x2,1.419,z),F(x2,.949,z)],'#365455','#ffcc71',.06);
          line([F(x1+.058,1.1,z),F(x1+.151,1.34,z)],'#c3e1cb',.064);
        };
        window(-.794,-.314);
        for(let j=0;j<4;j++)spot(F(-.856+.183*j,.65,z),.02,light);
        line([F(-.56,.96,z),F(-.56,1.412,z)],light,.037);
        if(!front)for(const i of [-1,1])path([F(-.957,.91,.065*i),F(-.957,1.45,.065*i),F(-.957,1.45,.36*i),F(-.957,.91,.36*i)],'#365455',light,.029);
        box(F,-.55,1.584,0,1.04,.134,1.205,'#316159','#264c4a','#51857b');
        line([F(-1.07,1.669,.572*side),F(-.03,1.669,.572*side)],'#98bb91',.054);
      }
      function kettle() {
        const l=F(-.21,.958,0),r=F(.765,.958,0);
        line([l,r],ink,.923);
        line([l,r],gradient(F(.3,.46,0),F(.3,1.414,0),'#8b3725','#c2442d','#f56b3d','#f5b14f'),.883);
        for(const x of [.048,.693]) {
          const pts=[];
          for(let i=0;i<=14;i++)pts.push(F(x,.948+.436*cos(i*PI/14),.447*side*sin(i*PI/14)));
          line(pts,'#803d28',.106);
          line(pts,'#ffca5f',.063);
        }
        line([F(.566,1.267,0),F(.566,1.808,0)],ink,.334);
        line([F(.56,1.21,0),F(.56,1.52,0)],'#bb732e',.39);
        line([F(.566,1.269,0),F(.566,1.806,0)],'#304e49',.292);
        line([F(.566,1.706,0),F(.566,1.86,0)],ink,.477);
        line([F(.566,1.751,0),F(.566,1.843,0)],'#497069',.434);
        disc(F,.566,1.866,0,.232,'#e5b955','#c48644',.073,'y');
        disc(F,.566,1.951,0,.229,'#372c2b',light,.04,'y');
        line([F(.104,1.307,0),F(.104,1.514,0)],ink,.268);
        line([F(.104,1.315,0),F(.104,1.488,0)],'#ffbf47',.22);
        if(front) {
          disc(F,.807,.96,0,.434,'#314749',ink,.047,'x');
          disc(F,.859,.96,0,.354,'#d4964a','#f5b658',.046,'x');
          disc(F,.91,.96,0,.173,'#ffed97',ink,.05,'x');
          spot(F(.936,1.03,0),.06,'#ffffe7');
        }
        box(F,.99,.478,0,.185,.242,1.18,'#ba4227','#c55532','#f8a255');
        for(const i of [-1,1])spot(F(1.12,.478,i*.326),.105,'#3a4540',ink);
      }
      if(front){cabin();kettle();}else{kettle();cabin();}
      stacks.push(F(.566,1.98,0));
    }
    function trainCar(p,index,num,travel) {
      const {t,y,slope}=p,F=frame(t,RAD,y+.098,slope);
      const side=F(0,0,1)[2]>F(0,0,0)[2]?1:-1;
      wash(F(0,0,0),.96,.218,'#522e2580');
      line([F(-.74,.04,0),F(.74,.04,0)],'#57250542',.35);
      wheels(F,-side,!index,travel);
      box(F,0,.492,0,index?1.57:1.969,.199,1.064,'#57382a','#553021','#af7248');
      if(!index)loco(F,side);
      else {
        box(F,0,.711,0,1.587,.38,.989,'#428578','#2c6459','#694a39');
        parcel(F,0,1.17,0,.956,colors[num]);
        const z=.558*side;
        for(let y of [.56,.87])line([F(-.786,y,z),F(.787,y,z)],light,.052);
        for(let x of [-.708,-.357,.357,.708]) {
          line([F(x,.55,z),F(x,.908,z)],'#934a33',.087);
          spot(F(x,.784,z),.034,'#ffce6b');
        }
      }
      wheels(F,side,!index,travel);
    }
    function badge(p,mark,f,complete,size) {
      c.save();c.translate(p[0],p[1]);c.scale(size,size);
      spot([0,.078],1,'#603c324d');
      spot([0,0],1,'#fff6d9',ink,.061);
      spot([0,0],.86,complete?'#688d59':f);
      if(mark==='F') {
        line([[-.39,.57],[-.39,-.52]],cream,.092);
        for(let i=0;i<3;i++)for(let j=0;j<2;j++) {
          c.fillStyle=(j+i)%2?'#3d453a':'#fffae3';c.fillRect(i*.326-.36,j*.345-.465,.338,.359);
        }
      } else if(complete) line([[-.459,.042],[-.118,.375],[.49,-.34]],cream,.192);
      else {
        c.fillStyle='#ffffec';
        c.textBaseline='middle';c.textAlign='center';
        // Use whole CSS-pixel font sizes for consistent glyph metrics.
        c.scale(.01,.01);
        c.font='bold '+(mark.length>1?100:130)+'px "Segoe UI",sans-serif';
        c.fillText(mark,0,-1);
      }
      c.restore();
    }
    function render(l,s,view,motion,progress,theme) {
      const rect=canvas.getBoundingClientRect();
      W=rect.width; V=rect.height;
      if(!W || !V)return;
      const dpr=Math.min(window.devicePixelRatio||1,2.25,1680/Math.max(W,V));
      const pw=Math.round(W*dpr),ph=Math.round(V*dpr);
      if(canvas.width!==pw || canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
      season=theme;pal=palettes[theme];
      tilt=view.pitch;eye=view.eye;
      sy=sin(tilt);cy=cos(tilt);
      floor=-(l.rings.length-1)*H-1.07;
      const high=5.05,low=-floor*cy+5.14*sy+.78;
      scale=Math.min(W/12.26,V/(low+high));
      X=W/2;Y=(V+(high-low)*scale)/2;
      c.setTransform(pw/W,0,0,ph/V,0,0);
      c.clearRect(0,0,W,V);
      c.translate(X,Y);c.scale(scale,scale);
      c.lineCap=c.lineJoin='round';
      hits=[];markers=[];regions=[];stacks=[];selected=view.selected;
      const before=motion?.before||s, a=R.head(l,before),u=progress;
      const going=motion?.cmd===0, turn=motion&&!going;
      const moving=going && u<1;
      const transfer=going?sat((u-motion.rolling)/(1-motion.rolling)):0;
      const after=going?R.head(l,s):a;
      const state=moving?before:s;
      const route=R.head(l,state), next=R.next(l,state);
      const focus=!motion&&next;
      const travel=going?smooth(u/motion.rolling)*after.len:0;
      function position(distance) {
        const chain=going?[after.id,...before.path]:before.path;
        let d=going?travel-distance:-distance;
        for(let j=0;j<chain.length;j++) {
          const seg=l.tracks[chain[j]];
          if(!going || j>0)d+=seg.len;
          if(d>=0||j===chain.length-1){
            const x=Math.max(0,d);
            const k=(height(seg,Math.min(seg.len,x+.37))-height(seg,Math.max(0,x-.37)))/(.74*D*RAD);
            const t=R.entry(s,seg)+x;
            return {t,y:height(seg,x),slope:Math.atan(k)*.84,depth:cos((t-eye)*D)};
          }
        }
      }
      const cars=[];
      const order=l.jobs.filter(i=>(transfer>.56?s:state).cargo&1<<i);
      for(let i=0;i<=order.length;i++){
        const p=position(.5+i);
        cars.push({p,i,num:order[i-1]});
      }
      const parts=[[],[]], braces=[[],[]], stops=[[],[]];
      function split(list,t) {return list[cos((t-eye)*D)<0?0:1];}
      for(const arc of l.tracks){
        const start=R.entry(before,arc)+(turn&&Math.abs(motion.cmd)===arc.r+1?Math.sign(motion.cmd)*2*smooth(u):0);
        for(let j=0;j<arc.len*4;j++) {
          const t=start+j/4+.125;
          split(parts,t).push({arc,start,t:j/4,z:cos((t-eye)*D)*RAD-arc.r*H*sy});
        }
        for(let j=.5;j<arc.len;j+=2) {
          const t=start+j;
          split(braces,t).push([arc,t,height(arc,j)]);
        }
        if(arc.num||arc.mark==='F'){
          const t=start+arc.len-.48;
          split(stops,t).push([arc,start,state]);
          const p=polar(t,height(arc,arc.len-.48)+.88,RAD-1.21);
          const clear=!!(arc.num && (state.done & (1<<arc.num) || arc.add && (state.cargo & (1<<arc.num))));
          markers.push({p,arc,clear,t,back:cos((t-eye)*D)<0});
        }
      }
      const homeAngle=R.end(l.initial,R.head(l,l.initial))-.42;
      base();
      for(let k=0;k<2;k++){
        if(k)tree(homeAngle);
        c.globalAlpha=k?1:.83;
        for(const args of braces[k]) support(...args);
        for(const args of stops[k])station(...args);
        parts[k].sort((a,b)=>a.z-b.z);
        for(const {arc,start,t} of parts[k]) plank(arc,start,t,arc===focus);
        for(let i=1;i<cars.length;i++){
          const p=cars[i].p,q=cars[i-1].p;
          if(+(p.depth+q.depth>=0)===k) {
            const joint=[polar(p.t,p.y+.52),polar(q.t,q.y+.52)];
            line(joint,ink,.122);line(joint,light,.053);
          }
        }
        for(const {p,i,num} of cars.slice().sort((a,b)=>a.p.depth-b.p.depth)) {
          if(+(p.depth>=0)===k) trainCar(p,i,num,travel*8.64);
        }
        c.globalAlpha=1;
      }
      const t=R.end(state,route),h=height(route,route.len);
      const tip=polar(t,h+.066);
      const aligned=next&&!turn;
      const jointCol=aligned?'#33835e':'#c75c35';
      const size=Math.max(.295,Math.min(.49,10.5/scale));
      if(!moving){
        const p=polar(t,h+.072,RAD+.91);
        if(!turn){
          for(const {b,turn:shift} of R.options(l,s)){
            if(!shift)continue;
            const angle=R.entry(s,b), y=height(b,0), point=polar(angle,y+.08);
            const color='#277967';
            if(view.tutorial&&Math.abs(shift)===1){
              const rail=[];
              for(let j=0;j<=14;j++)rail.push(polar(angle+2*shift*j/14,h+.066,RAD+.2+j*.043));
              c.setLineDash([.1,.115]);
              line(rail,cream,.118);line(rail,color,.059);c.setLineDash([]);
              const [x,y]=rail[10], [v,w]=rail[8];
              const a=Math.atan2(y-w,x-v);
              const bar=[a-.65,a+.65].map(t=>[x-.23*cos(t),y-.23*sin(t)]);
              line([bar[0],[x,y],bar[1]],cream,.162);
              line([bar[0],[x,y],bar[1]],color,.087);
            }
            spot(point,size*.655,cream,color,.048);
            spot(point,size*.435,color);
            spot(point,size*.171,'#e6ffb7');
            regions.push({x:point[0],y:point[1],action:'connect',shift,r:Math.max(.51,size*1.33)});
            const F=frame(angle+.17,RAD,height(b,.17)+.134,Math.atan((height(b,.41)-y)/.924));
            arrow(F,0,0,.244,color);
          }
        }
        line([tip,p],ink,.103);
        line([tip,p],cream,.056);
        spot(p,size*.81,jointCol,'#fff6d7',.064);
        if(aligned)line([[p[0]-size*.39,p[1]],[p[0]-size*.08,p[1]+size*.269],[p[0]+size*.41,p[1]-size*.319]],cream,.091);
        else spot(p,.084,cream);
        regions.push({x:p[0],y:p[1],action:'go',r:.61});
      }
      const trainP=polar(cars[0].p.t,cars[0].p.y+1.08);
      regions.push({x:trainP[0],y:trainP[1],action:'go',r:1.01});
      const avoid=cars.map(({p},i)=>({p:polar(p.t,p.y+.93),r:i?.963:1.248}));
      avoid.push({p:tip,r:size+.18});
      for(const pin of regions) if(pin.action!=='go'||pin.r<.9)
        avoid.push({p:[pin.x,pin.y],r:size*.84});
      // Keep station signs legible on the far side of the trunk.
      for(const m of markers.sort((a,b)=>a.back-b.back||a.clear-b.clear)) {
        const {p,arc,back,clear}=m;
        if(clear&&arc.id===route.id)continue;
        const radius=size*(clear?.74:1.13);
        const angle=(m.t-eye)*D;
        const x=p[0]+sin(angle)*(back?1.42:1.875),y=p[1]+(back?-.562:.36);
        let point=[x,y],best=Infinity;
        for(let j=0;j<28;j++) {
          const offset=Math.ceil((j%10)/2)*radius*(j%2?-1:1);
          const dx=j<10?0:j<20?radius*1.8:-radius*1.8;
          const q=[x+dx,y+offset*.79];
          const overlap=avoid.reduce((d,v)=>d+Math.max(0,radius+v.r+.16-Math.hypot(q[0]-v.p[0],q[1]-v.p[1])),0);
          const outside=Math.max(0,radius+q[1]-(V-Y)/scale,radius-q[1]-Y/scale,Math.abs(q[0])+radius-W/(2*scale));
          const cost=overlap*8+Math.abs(offset)+Math.abs(dx)*.67+50*outside;
          if(cost<best){point=q;best=cost;}
        }
        m.point=point;
        avoid.push({p:point,r:radius});
        c.globalAlpha=clear?.75:1;
        c.setLineDash(back?[.077,.076]:[]);
        const dist=Math.hypot(point[0]-p[0],point[1]-p[1]);
        const len=Math.min(1,1.052/Math.max(.05,dist));
        const anchor=point.map((v,i)=>v+(p[i]-v)*len);
        if(!avoid.slice(0,cars.length).some(v=>Math.hypot(v.p[0]-anchor[0],v.p[1]-anchor[1])<v.r)) {
          line([anchor,point],'#fff5d6',.095);
          line([anchor,point],ink,.035);
        }
        c.setLineDash([]);
        badge(point,arc.mark,colors[arc.num]||'#5b7551',clear,radius);
        c.globalAlpha=1;
        regions.unshift({x:point[0],y:point[1],action:'station',arc,r:Math.max(.55,radius*1.3)});
      }
      if(transfer>0 && transfer<1 && s.cargo!==before.cargo) {
        const to=markers.find(m=>m.arc===after)?.point;
        const t=smooth(transfer);
        if(to){
          const wagon=l.jobs.filter(n=>(s.cargo|before.cargo)&1<<n).indexOf(after.num)+1;
          const car=position(wagon+.5), from=polar(car.t,car.y+1.25);
          const x=after.add?1-t:t;
          const cx=from[0]+x*(to[0]-from[0]),cy=from[1]+x*(to[1]-from[1])-sin(x*PI)*1.74;
          const F=(a,b,d)=>[cx+a+.24*d,cy-b+.19*d,d];
          parcel(F,0,0,0,.79-.32*x,colors[after.num]);
          for(let j=0;j<7;j++){
            const a=tau*j/7;
            spot([to[0]+t*cos(a),to[1]+t*sin(a)],.125*(1-t),'#f09a3b');
          }
        }
      }
      return {smoke:stacks.length&&cars[0].p.depth>0?[X+stacks[0][0]*scale,Y+stacks[0][1]*scale,scale]:null};
    }
    function pick(x,y){
      x=(x-X)/scale;y=(y-Y)/scale;
      const d=p=>Math.hypot(p.x-x,p.y-y);
      const region=regions.find(p=>d(p)<p.r);
      if(region)return region;
      let best=.636,hit;
      for(const p of hits)if(d(p)<best){best=d(p);hit=p;}
      return hit;
    }
    return {render,pick};
  }
  window.TreeView = { scene,layer,colors };
})();

