/* Hand-painted orthographic renderer. Only convex faces are needed, so two
   passes (back facets, front facets) suffice on an ordinary 2D canvas. */
(function() {
  'use strict';
  const {add,mul,mean,sub,norm,dot,product,rotate,transform,clamp,blade,clip,starRadius}=GemMath;
  const dyes=[
    ['#e4fff2','#85e4d6','#2caaad','#246985','#274f64'],
    ['#fff1de','#f7b3ac','#de6e87','#923e73','#733857'],
    ['#fcf4ff','#d4b6ff','#957dda','#5557a9','#474271'],
    ['#efffff','#98dbfa','#4295d9','#3a5ca2','#344967'],
    ['#f6ffdc','#bce799','#6ebb83','#297f76','#315a58'],
    ['#fff8e2','#ffd783','#ec9353','#b45448','#784337']
  ];
  const tau=Math.PI*2, pen='#72533b', perp=[.6,.8,0];
  const random=i=>{const v=Math.sin(i*41.22+3.96)*13734;return v-Math.floor(v)};
  const blend=(a,b,t)=>{
    const k=parseInt(a.slice(1),16), j=parseInt(b.slice(1),16);
    const mix=s=>Math.round(((k>>s)&255)*(1-t)+((j>>s)&255)*t);
    return 'rgb('+[mix(16),mix(8),mix(0)].join(',')+')';
  };
  function brush(c) {
    const path=(ps,close=true)=>{
      c.beginPath(); c.moveTo(ps[0][0],ps[0][1]);
      for(let i=1;i<ps.length;i++) c.lineTo(ps[i][0],ps[i][1]);
      if(close)c.closePath();
    };
    function ink(fill,edge,w=.006) {
      if(fill){c.fillStyle=fill;c.fill()}
      if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke()}
    }
    const poly=(ps,...a)=>{path(ps);ink(...a)};
    const line=(ps,color,w)=>{path(ps,false);ink(null,color,w)};
    const oval=(x,y,rx,ry,...a)=>{
      c.beginPath(); c.ellipse(x,y,rx,ry,0,0,tau); ink(...a);
    };
    function ramp(g,colors) {
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
      return g;
    }
    const grad=(x,y,xx,yy,...colors)=>ramp(c.createLinearGradient(x,y,xx,yy),colors);
    const glow=(x,y,r,...colors)=>oval(x,y,r,r,ramp(c.createRadialGradient(x,y,0,x,y,r),colors));
    function shine(x,y,r,color='#fffee8') {
      c.save(); c.translate(x,y);c.rotate(.14);c.scale(r,r);
      c.beginPath();c.moveTo(0,-1.3);
      c.quadraticCurveTo(.07,-.12,.89,0);
      c.quadraticCurveTo(.06,.1,0,1.28);
      c.quadraticCurveTo(-.11,.03,-.89,0);
      c.quadraticCurveTo(-.12,-.12,0,-1.3);
      ink(color);c.restore();
    }
    function shadow(x,y,rx,ry,color) {
      c.save(); c.translate(x,y); c.scale(rx,ry);
      glow(0,0,1,color,color.slice(0,7)+'00');c.restore();
    }
    return {path,ink,poly,line,oval,grad,glow,shine,shadow};
  }
  function drawBase(c,spin) {
    const {oval,line,shadow,grad,poly}=brush(c);
    c.save(); c.translate(0,1.008);
    shadow(-.065,.154,1.3,.228,'#7552325c');
    shadow(-.028,.128,1.128,.174,'#7652326c');
    // Turntable body
    const wood=grad(-1,0,1,.06,'#a26945','#ebb976','#bb8058','#eab376','#ffe1a3','#c38d5c','#f1c681');
    c.beginPath();c.ellipse(0,.105,1.038,.182,0,0,Math.PI);
    c.lineTo(-1.038,0);c.lineTo(1.038,0);c.closePath();
    c.fillStyle=wood; c.fill(); c.strokeStyle=pen;c.lineWidth=.009;c.stroke();
    for(let i=0;i<81;i++){
      const x=random(i)*2-1, y=Math.sqrt(1-x*x)*.173+.09*random(i+17);
      line([[x,y],[x+.014+random(i+54)*.04,y-x*.009]],i%2?'#7f4c2d55':'#fff6b568',.004);
    }
    c.beginPath();c.ellipse(0,.075,1.037,.182,0,0,Math.PI);c.strokeStyle='#90613c';c.lineWidth=.005;c.stroke();
    oval(0,.015,1.047,.195,grad(0,0,0,.21,'#a26837','#e5ae66'),pen,.007);
    oval(0,-.01,1.045,.195,grad(-.9,.2,.8,0,'#eac484','#ffe9a7','#eed498','#fff1c2'),pen,.009);
    oval(0,-.014,.968,.17,'#d5a664','#956738',.005);
    oval(0,-.015,.872,.149,grad(0,-.18,0,.18,'#558184','#87afa6','#b3cbb4'),'#775e41',.01);
    oval(0,-.012,.826,.136,null,'#ebdda3',.004);
    for(let i=0;i<72;i++){
      const a=i*tau/72+spin, x=Math.cos(a), y=Math.sin(a), k=i%6===0 ? .88:.928;
      line([[x*k,y*k*.177-.014],[x*.966,y*.17-.014]],i%6===0?pen:'#996337c0',i%6===0 ? .009:.004);
    }
    shadow(-.045,-.032,.865,.169,'#24494a9a');
    shadow(-.012,-.022,.67,.129,'#153959ae');
    poly([[-.067,.215],[0,.196],[.067,.215],[0,.264]],'#fbd681','#82573b',.006);
    poly([[-.029,.22],[0,.207],[.029,.22],[0,.244]],'#428d86',pen,.005);
    c.restore();
  }

  function star(c,x,y,r,angle,warn) {
    const {poly,glow,shine,oval}=brush(c);
    c.save(); c.translate(x,y); c.scale(r,r); c.rotate(angle);
    glow(0,0,2.4,'#fffef1ec','#ffef7b92','#fff3b600');
    const ps=[];
    for(let i=0;i<10;i++){
      const k=i%2 ? .52:1;
      ps.push([Math.sin(i*Math.PI/5)*k,-Math.cos(i*Math.PI/5)*k]);
    }
    poly(ps,'#ffc44b','#fffee3',.235);
    poly(ps,'#fbc547',warn?'#b13d35':'#945124',.104);
    const bright=['#fffadc','#ffda59','#fff0a2','#ffc034','#ed9622','#ffbc27','#ed9e2b','#ffde64','#ffce42','#ffef92'];
    for(let i=0;i<10;i++){
      poly([mul2(ps[i],.947),mul2(ps[(i+1)%10],.947),[-.09,-.17]],bright[i]);
    }
    shine(-.24,-.26,.27);oval(-.13,-.26,.058,.058,'white');
    if(warn){c.setLineDash([.19,.14]);oval(0,0,1.24,1.24,null,'#b94236',.102)}
    c.restore();
  }
  const mul2=([x,y],k)=>[x*k,y*k];
  function crack(c,cr,M,removed,scale) {
    const {line,oval,poly}=brush(c);
    const seg=cr.segments.map(s=>s.map(p=>transform(M,p)));
    const xy=transform(M,cr.center), w=Math.max(.018,2.25/scale);
    const color=removed?'#9e352f':'#692e47';
    for(const pts of seg)line(pts,'#fff3de',w*1.96);
    for(const [i,pts] of seg.entries()){
      line(pts,i<5?color:'#a0474d',w*(i<5?1:.66));
      if(i<5)line(pts,'#dc6552',w*.36);
    }
    // A pin at the inclusion's center stays readable when a crack is edge-on.
    const [x,y]=xy,k=w*1.45;
    poly([[x-k,y],[x,y-k*1.18],[x+k,y],[x,y+k*1.18]],removed?'#fe9162':'#ec755f',color,w*.44);
    oval(x-k*.2,y-k*.3,k*.21,k*.21,'#fff1ba');
  }

  function boundary(points) {
    const pts=points.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    function chain(ps) {
      const h=[];
      for(const p of ps) {
        while(h.length>1) {
          const a=h[h.length-2],b=h[h.length-1];
          if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>1e-9)break;
          h.pop();
        }
        h.push(p);
      }
      h.pop(); return h;
    }
    return chain(pts).concat(chain(pts.reverse()));
  }

  // A fixed, fine grain in paper coordinates keeps the wash still under a turning stone.
  let tooth;
  function paperGrain(c) {
    if(!tooth){
      const tile=document.createElement('canvas');
      tile.width=tile.height=196;
      const ctx=tile.getContext('2d'),img=ctx.createImageData(196,196);
      for(let i=0;i<img.data.length;i+=4){
        const k=random(i+317),v=k>.55;
        img.data[i]=v?255:36;
        img.data[i+1]=v?248:52;
        img.data[i+2]=v?222:57;
        img.data[i+3]=Math.floor(19*Math.abs(k-.5)*2);
      }
      ctx.putImageData(img,0,0);
      tooth=c.createPattern(tile,'repeat');
    }
    c.save();c.resetTransform();c.fillStyle=tooth;
    c.fillRect(0,0,c.canvas.width,c.canvas.height);c.restore();
  }
  function crystal(c,faces,M,dye,scale,polish,section) {
    const {path,poly,line,grad,glow,shine,oval}=brush(c);
    const [light,a,b,d,ink]=dyes[dye];
    const facets=faces.map(f=>({...f,ps:f.ps.map(p=>transform(M,p)),n:transform(M,f.n),section:Array.isArray(section)?section.includes(f):f===section}));
    const outline=boundary(facets.flatMap(f=>f.ps));
    c.save(); path(outline); c.clip();
    poly(outline,grad(-.3,-.93,.24,.98,light,a,b,d));
    for(const front of [false,true]) {
      if(front){
        glow(.15,-.21,.88,light+'ae',light+'48',a+'00');
        glow(-.34,.38,.7,light+'ac',a+'00');
      }
      for(const f of facets) {
        const pos=f.n[2]>=0;
        if(front!==pos) continue;
        const z=f.n[2], [cx,cy]=mean(f.ps),s=f.id*13+21, k=random(s);
        const l=dot(f.n,[-.43,-.8,.33]), v=dot(f.n,[.71,-.43,.54]);
        const shift=clamp(.29+.27*l+.22*v+.24*k,0,1);
        const h=norm(sub(f.ps[0],mean(f.ps)))+.03;
        const fill=grad(cx-h*.51,cy-h,cx+h*.2,cy+h,blend(b,light,shift),blend(d,a,shift*.91),blend(ink,light,k*.57+.25));
        c.save();path(f.ps);c.clip();
        c.globalAlpha*=front?(polish ? .72:.54):.68;
        poly(f.ps,fill,fill,.005);
        if (Math.abs(z)<.35)poly(f.ps,ink+'5b');
        const p=f.ps[0],q=f.ps[1], r=f.ps[f.ps.length-1];
        poly([p,q,[cx*.86+r[0]*.14,cy*.86+r[1]*.14]],k<.42?d+'52':light+'87');
        if (front) {
          if(f.cut)poly(f.ps,grad(cx-.4,cy-.5,cx+.36,cy+.4,light+'db',light+'54',b+'78'));
          if(f.section) {
            c.globalAlpha=1;
            poly(f.ps,grad(cx-.2,cy-.3,cx,cy+.6,'#fff4c6','#e8dca6',a));
            for(let i=-2;i<2;i+=.066)line([[i-1,-1.4],[i+1,1.4]],'#bd6e4861',.008);
          } else {
            const spec=Math.max(0,l*.97+.25,v*.95+.16);
            if (spec>.36 || polish) {
              c.globalAlpha*=Math.min(.88,spec+.12);
              const dx=(k-.5)*.08;
              poly([[cx-.34+dx,cy+.55],[cx+.23+dx,cy-.57],[cx+.35+dx,cy-.53],[cx-.22+dx,cy+.55]],'#fffdf6aa');
              line([[cx-.406+dx,cy+.53],[cx+.123+dx,cy-.51]],'#fffdf6bb',.026);
            }
            // Small aligned pencil strokes near the girdle.
            for(let i=0;i<8;i++){
              const t=random(s+i+81), x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t;
              line([[x,y],[x+.035+k*.04,y-.037]],i%2?ink+'3d':'#fff7d6ca',.004);
            }
          }
        }
        c.restore();
        poly(f.ps,null,front?ink+'7b':ink+'36',Math.max(.005,.65/scale));
        if (front) {
          const mid=mean(f.ps);
          poly(f.ps.map(p=>add(p,mul(sub(mid,p),.037))),null,'#ffffeef0',Math.max(.006,.7/scale));
          if(l>.35||f.cut) line([p,q],'#fffef0d9',.016);
        }
      }
    }
    paperGrain(c);
    // Dust catches the light inside, locked to the material while rotating.
    for(let i=0;i<80;i++){
      const [x,y]=transform(M,[(random(i+54)-.5)*1.5,(random(i+478)-.5)*1.66,(random(i+369)-.5)*1.33]);
      const r=.002+.009*random(i+1);
      oval(x,y,r,r,i%3?'#fffde5bc':d+'69');
    }
    c.restore();
    poly(outline,null,ink+'eb',Math.max(.011,1.35/scale));
    poly(outline.map(p=>[p[0]+.002,p[1]-.005]),null,ink+'84',.005);
    const glints=outline.slice().sort((a,b)=>(a[0]+a[1])-(b[0]+b[1]));
    for(const i of [0,Math.floor(glints.length*.6),glints.length-2]) {
      if(!glints[i])continue;
      const [x,y]=glints[i];
      glow(x,y,.113,'#fffacfb6','#fffceb00');
      shine(x,y,polish ? .085:.056);
    }
    return outline;
  }
  function scribe(c,x,y,k) {
    const {line,poly,oval,grad,shine}=brush(c);
    c.save();c.translate(x,y);c.rotate(Math.atan2(.8,.6));c.scale(k,k);
    const gold=grad(0,-.07,0,.07,'#bf7230','#fff2ae','#eab755','#a26535');
    const wood=grad(0,-.09,0,.09,'#b96d41','#f9c67c','#e39a60','#984f31');
    poly([[.09,-.043],[.27,-.082],[.385,-.078],[.429,-.046],[.436,.042],[.387,.072],[.25,.073],[.09,.043]],wood,pen,.01);
    for(let i=0;i<7;i++){
      line([[.16,-.045+i*.012],[.36+random(i)*.036,-.064+i*.018]],i%2?'#fff1ae7a':'#8c432f55',.004);
    }
    poly([[0,0],[.086,-.037],[.124,0],[.086,.037]],'#f6f7dc','#68503a',.009);
    poly([[0,0],[.124,0],[.086,.037]],'#90aaab');
    poly([[.073,-.039],[.185,-.062],[.185,.062],[.073,.039]],gold,pen,.009);
    for(const t of [.123,.154,.355]){
      const h=t>.25 ? .083:.065;
      poly([[t,-h],[t+.023,-h],[t+.023,h],[t,h]],gold,pen,.006);
    }
    oval(.281,0,.031,.031,'#fbd384',pen,.007);oval(.281,0,.018,.018,'#277d7c',pen,.006);
    shine(0,0,.045);c.restore();
  }
  function guide(c,rim,d,outline,scale) {
    const {path,poly,line}=brush(c);
    const values=rim.map(p=>dot(p,perp)), start=Math.min(...values),end=Math.max(...values);
    const at=(t,z=0)=>add(mul(blade,d+z),mul(perp,t));
    const k=clamp(170/scale,.9,1.33);
    c.save();path(outline);c.clip();
    poly([at(-2),at(2),at(2,2),at(-2,2)],'#ed825777');
    c.save();path([at(-2),at(2),at(2,2),at(-2,2)]);c.clip();
    for(let x=-1.85;x<2;x+=.068)line([[x,-1.35],[x+.88,1.4]],'#ffeecc91',.009);
    c.restore(); c.restore();
    const pts=[at(start-.12),at(end+.027)];
    line(pts,'#86442e',.034*k);line(pts,'#fff6db',.024*k);
    c.save();c.setLineDash([.061,.029]);line(pts,'#d65c35',.013*k);c.restore();
    const p=at(end+.027);
    scribe(c,p[0],p[1],Math.min(k,(1.31-p[0])/.264,(1.18-p[1])/.35));
    return [pts[0],pts[1]];
  }

  function setting(c,id) {
    const {oval,grad,shadow,line,poly}=brush(c);
    const color=[['#a06b32','#ffe5a0','#c68b45'],['#456675','#e8fcff','#7998a7'],['#a14b3e','#ffd4a7','#d27861']][id];
    const [edge,lit,tone]=color;
    const metal=grad(-1,0,1,.6,tone,lit,tone,lit,tone);
    shadow(-.06,1.2,1.22,.14,'#68412152');
    if(id===0) {
      for (const [r,w,k] of [[.83,.245,edge],[.83,.222,metal],[.79,.028,lit],[.908,.016,lit]]) {
        oval(0,.39,r*.915,r,null,k,w);
      }
      for (const sign of [-1,1]) {
        for(let i=0;i<4;i++){
          const x=sign*(.775-i*.016),y=.18+i*.105;
          oval(x,y,.06,.065,lit,edge,.009);oval(x,y,.036,.043,'#ecfcfa',tone,.007);
        }
      }
    } else if(id===1) {
      for(const sign of [-1,1]) for(let i=0;i<14;i++){
        const x=sign*i*.088, y=-.827-i*.037-i*i*.001;
        oval(x,y,.061,.039,null,edge,.024);oval(x,y,.063,.039,null,metal,.012);
      }
      oval(0,-.79,.138,.25,null,edge,.09);oval(0,-.79,.138,.25,null,metal,.074);
      oval(0,.12,.73,.781,metal,edge,.018);
      oval(0,.883,.081,.113,metal,edge,.012);
      oval(0,.99,.122,.151,'#f4fbf6',edge,.011);
      oval(-.042,.934,.035,.04,'white');
    } else {
      for(let i=0;i<12;i++){
        c.save(); c.rotate(i*tau/12);
        oval(.753,0,i%3===0 ? .367:.242,.225,metal,edge,.016);
        oval(.74,0,i%3===0 ? .306:.189,.17,'#fff1ca',edge,.011);
        oval(.9,0,.068,.068,'#fff9e7',tone,.018);
        c.restore();
      }
    }
    oval(0,0,.74,.722,metal,edge,.014);
    oval(0,0,.658,.64,grad(-.42,-.6,.39,.58,tone,lit,tone),lit,.014);
    for(let i=0;i<24;i++){
      const a=i*tau/24;
      oval(.637*Math.cos(a),.621*Math.sin(a),.025,.025,lit,edge,.006);
    }
    line([[-.61,.26],[-.56,.39]],lit,.012);
    poly([[-.06,.72],[0,.76],[.06,.72],[0,.68]],tone,edge,.006);
    return color;
  }
  function fitted(c,level,state,M,id,scale) {
    const {oval,shine,grad}=brush(c);
    const [edge,lit,tone]=setting(c,id);
    const ps=state.faces.flatMap(f=>f.ps.map(p=>transform(M,p)));
    const center=mean(ps);
    const size=.876/Math.max(...ps.map(p=>Math.hypot(p[0]-center[0],p[1]-center[1])));
    const rim=boundary(ps).map(([x,y])=>[(x-center[0])*size,(y-center[1])*size]);
    const edgePoint=a=>{
      const u=Math.cos(a),v=Math.sin(a);
      let radius=1;
      for(let i=0;i<rim.length;i++){
        const p=rim[i],q=rim[(i+1)%rim.length],x=q[0]-p[0],y=q[1]-p[1];
        if(y*u-x*v>1e-7)radius=Math.min(radius,(p[0]*y-p[1]*x)/(u*y-v*x));
      }
      return radius;
    };
    const {poly}=brush(c);
    poly(rim.map(([x,y])=>[x+.01,y+.045]),'#54352451',edge,.017);
    poly(rim,tone,lit,.048);
    c.save(); c.scale(size,size); c.translate(-center[0],-center[1]);
    crystal(c,state.faces,M,level.dye,scale,true);
    for(const p of state.stars) {
      const [x,y]=transform(M,p);
      star(c,x,y,starRadius,-.18,false);
    }
    c.restore();
    for(let i=0;i<4;i++) {
      const angle=(i+.5)*tau/4;
      const offset=clamp(edgePoint(angle)-.039,.22,.66)-.595;
      c.save(); c.rotate(angle);
      oval(.643+offset/2,0,.14-offset/2,.081,grad(.59,-.09,.58,.09,tone,lit,tone),edge,.013);
      c.translate(offset,0);
      oval(.595,0,.083,.083,lit,edge,.012);
      oval(.58,-.028,.043,.043,'#fffbea');
      c.restore();
    }
    shine(.48,-.51,.16);shine(-.83,-.35,.089);shine(.81,.49,.096);
  }
  function fit(canvas) {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return null;
    const ratio=Math.min(window.devicePixelRatio||1,2.2);
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    }
    const c=canvas.getContext('2d');
    c.setTransform(ratio,0,0,ratio,0,0); c.clearRect(0,0,w,h);
    c.lineCap=c.lineJoin='round';
    return {w,h,c};
  }
  function jewel(canvas,level,state,M,id,sheen=1) {
    const view=fit(canvas);if(!view)return;
    const {c,w,h}=view,k=Math.min(w/2.65,h/2.69);
    c.save(); c.translate(w/2,h*.48);c.scale(k,k);
    fitted(c,level,state,M,id,k);
    if(sheen<1) {
      c.save();
      const {grad,shine}=brush(c);
      c.globalCompositeOperation='source-atop';
      c.rotate(.33);
      const x=sheen*3.4-1.7;
      c.fillStyle=grad(x-.34,0,x+.34,0,'#fffef200','#fffad17a','#fffff3b9','#ffeeae47','#fffef200');
      c.fillRect(x-.34,-1.75,.68,3.5);
      c.fillStyle='#fffdfca0'; c.fillRect(x-.34,-1.75,.034,3.5);
      c.restore();
      for (const [x,y,t] of [[-.64,-.28,.26],[.26,-.65,.52],[.73,.18,.72]]){
        const v=Math.max(0,1-Math.abs(sheen-t)*4);
        if(v>0)shine(x,y,v*.19);
      }
    }
    c.restore();
  }
  function render(canvas,opts) {
    const view=fit(canvas);if(!view)return;
    const {w,h,c}=view;
    const {level,state,pose,depth,preview,inspect,burst,polish,spin}=opts;
    const scale=Math.min(w/2.775,h/2.595), cx=w*.49,cy=h*.49-.055*scale;
    const {line,poly,oval,shine}=brush(c);
    const M=inspect?product(rotate(perp,-inspect*.94),pose):pose;
    c.save();c.translate(cx,cy); c.scale(scale,scale);
    drawBase(c,spin||0);
    const section=inspect&&preview;
    const solid=section||state;
    const outline=crystal(c,solid.faces,M,level.dye,scale,polish,section?.caps||section?.cap);
    const hits={cx,cy,scale,cracks:[],marks:[]};
    if(!section && !polish && !state.failure && level.targets.length) {
      // A dashed loop is the exact intersection with the requested plane.
      const i=opts.target;
      const target=level.targets[i];
      if(target && state.matches[i]===0) {
        const pts=clip(state.faces,target.n,target.d,0).cap?.ps.map(p=>transform(M,p));
        if(pts){
          const w=Math.max(.015,2/scale);
          poly(pts,'#603c9720','#fffcdfd6',w*1.65);
          c.save();c.setLineDash([.042,.045]);poly(pts,null,'#673f89',w);c.restore();
          for (const p of pts)oval(p[0],p[1],w,w,'#704593');
          hits.marks=pts;
        }
      }
    }
    if(!section&&preview?.caps&&!polish){
      for(const cap of preview.caps.slice(1)){
        const pts=cap.ps.map(p=>transform(pose,p));
        poly(pts,null,'#fff8dc',.04);poly(pts,null,'#8b4c36',.019);
      }
    }
    if (!section && preview && !polish)hits.guide=guide(c,preview.cap.ps.map(p=>transform(pose,p)),depth,outline,scale);
    if(!section&&!preview&&!polish&&!state.failure){
      const lineEnds=[-.43,.42].map(t=>add(mul(blade,depth),mul(perp,t)));
      c.save();c.setLineDash([.041,.04]);line(lineEnds,'#b36b47',.014);c.restore();
      const [x,y]=lineEnds[1];scribe(c,x,y,.94);hits.guide=lineEnds;
    }
    for(const p of solid.stars.slice().sort((a,b)=>dot(sub(a,b),M[2]))) {
      const [x,y,z]=transform(M,p);
      star(c,x,y,starRadius*(1+z*.14),-.18+z*.42,!section && preview && !preview.stars.includes(p) && !polish);
    }
    for(const cr of solid.cracks) {
      crack(c,cr,M,!section&&cr.segments.flat().every(p=>dot(transform(M,p),blade)>=depth),scale);
      hits.cracks.push(transform(M,cr.center));
    }
    if (burst && burst.t<1) {
      const t=burst.t;
      c.save();c.globalAlpha=1-t; c.translate(.62*t,-.4*t+.23*t*t);
      crystal(c,burst.piece,pose,level.dye,scale,false);
      for(const cr of burst.removed)crack(c,cr,pose,true,scale);
      c.restore();
      for(let i=0;i<22;i++){
        const v=add(mul(blade,burst.depth+t*random(i+1)*.46),mul(perp,(random(i)-.5)*1.1));
        shine(v[0],v[1]+t*t*.2,.052*(1-t),i%2?'#fffcee':'#f7bd61');
      }
    }
    c.restore();return hits;
  }
  window.GemPaint={render,jewel,dyes};
})();
