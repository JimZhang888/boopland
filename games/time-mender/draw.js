const Workshop = (() => {
  const atlas=new Image();
  atlas.src='watch.webp';
  const loaded=atlas.decode();
  window.BooplandLoader?.waitFor(loaded);
  const cells=[
    [29,132,254,296],[320,123,287,284],[641,89,294,343],[954,157,270,273],
    [19,498,314,299],[355,526,282,269],[648,538,390,253],[1050,571,180,210],
    [13,960,304,141],[326,959,309,166],[646,973,281,122],[940,969,308,134]
  ];
  const stamp=(c,i,x,y,w,h)=>c.drawImage(atlas,...cells[i],x-w/2,y,w,h??w*cells[i][3]/cells[i][2]);
  const canvas=document.querySelector('#scene canvas'), c=canvas.getContext('2d');
  const {floor,height,danger,action}=Mender;
  function layout(b) {
    let {width:w,height:h}=canvas.getBoundingClientRect();
    const scale=Math.min(3,devicePixelRatio||1), card=h<300?43:50;
    let u=Math.min(w/(b.n+2.06),(h-card)/3.9,179), dy=Math.min(u*1.22,(h-card-2.38*u)/3);
    let base=(h-card+dy*3+.4*u)/2;
    const X=i=>w/2+(i-(b.n+1)/2)*u, Y=j=>base-j*dy;
    if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)){
      canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
    }
    c.setTransform(scale,0,0,scale,0,0);
    c.lineCap='round';c.lineJoin='round';
    return {w,h,card,X,Y,u,dy};
  }
  function setButtons(b) {
    let {h,u,X,Y}=layout(b);
    for(const [i,e] of Array.from(document.querySelectorAll('#objects button')).entries()){
      let width=Math.min(Math.max(u,44),u+1),top=Math.max(0,Y(3)-u*.53);
      Object.assign(e.style,{top:top+'px',left:(X(i+1)-width/2)+'px',width:width+'px',height:(h-top-3)+'px'});
    }
  }
  function line(color,l,...points){
    c.strokeStyle=color;c.lineWidth=l;c.beginPath();c.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.stroke();
  }
  function oval(color,x,y,rx,ry){
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();
  }
  function shimmer(x,y,r,col){
    c.fillStyle=col;c.beginPath();
    for(let i=0;i<8;i++){
      let a=i*Math.PI/4, d=i%2?r*.31:r;
      c.lineTo(x+Math.sin(a)*d,y+Math.cos(a)*d);
    }
    c.fill();
  }
  function gear(x,y,r) {
    c.save();c.translate(x,y);c.lineWidth=Math.max(1,r*.11);
    c.beginPath();
    for(let i=0;i<32;i++){
      const a=i*Math.PI/16, d=i%4<2?r:r*.75;
      c.lineTo(d*Math.sin(a),d*Math.cos(a));
    }
    c.fillStyle='#ffca55';c.fill();c.strokeStyle='#a95315';c.stroke();
    oval('#fff9db',0,0,r*.37,r*.37);c.stroke();
    shimmer(-.53*r,-.61*r,r*.5,'#fff9dc');
    c.restore();
  }
  function water(x,y,w,h,angle){
    c.save();c.translate(x,y);
    const grad=c.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#66babaaf');grad.addColorStop(.54,'#91cbcd94');grad.addColorStop(1,'#b1d9d924');
    c.beginPath();c.moveTo(-w*.5,0);
    for(let i=0;i<=48;i++)c.lineTo(w*(i/48-.5),Math.sin(i*.52+angle)*w*.024);
    c.strokeStyle='#429797';c.lineWidth=1.4;c.stroke();c.lineTo(w*.5,h);c.lineTo(-w*.5,h);c.closePath();c.fillStyle=grad;c.fill();
    for(let i=0;i<h/w*11;i++){
      let a=w*(Math.sin(32*i+angle*.35)*.32-.08),b=w*(.065+i*.081);
      line(i%3?'#fffbe8c2':'#47989750',1.3,a,b,a+.15*w,b+.008*w);
    }
    c.restore();
  }
  function scene(b,s,focus,prev=s,f=1,id=0,hover=null){
    if(!atlas.naturalWidth)return;
    const {w,h,u,dy,X,Y,card}=layout(b),base=Y(0)+u*.81;
    c.clearRect(0,0,w,h);
    const [index,delta]=action(id), lerp=(a,b,f)=>a+(b-a)*f, smooth=x=>x*x*(3-2*x);
    let q=smooth(Math.min(f/.58,1)),j=smooth(Math.max(0,(f-.5)*2)), wind=Math.sin(Math.PI*f);
    let left=X(0)-.46*u,right=X(b.n+1)+.46*u;
    for(let i=0;i<4;i++){
      let y=Y(i);
      c.setLineDash([3,5]);
      line('#a58d6247',1,left+u*.5,y,right-u*.5,y);
      c.setLineDash([]);
    }
    // Selected column, its clock and a short line at the next regular height.
    b.pieces.forEach((o,i)=>{
      const x=X(i+1),sel=i===focus,y=Y(3)-u*.28;
      if(sel){
        c.fillStyle='#8eba8b24';c.beginPath();c.roundRect(x-u*.47,y,.94*u,h-card-y+13,.16*u);c.fill();
        line('#477958',2,x-6,y-8,x,y-3,x+6,y-8);
      }
      c.setLineDash([2,4]);line(sel?'#53866b99':'#99856870',1.35,x,base-.34*u,x,h-card+4);c.setLineDash([]);
    });
    // Landing islands. Stretch only the bare rock, keeping the moss ledge intact.
    for(const p of [0,b.n+1]){
      let x=X(p), y=Y(floor(b,s,p)), bottom=base+.05*u;
      c.save();c.beginPath();c.rect(x-u*.5,y-.25*u,u,bottom-y+.25*u);c.clip();
      stamp(c,5,x,y-.14*u,u,.93*u);
      const fade=c.createLinearGradient(0,y+.47*u,0,y+.777*u);
      fade.addColorStop(0,'#0000');fade.addColorStop(1,'#000');
      c.globalCompositeOperation='destination-out';c.fillStyle=fade;c.fillRect(x-.5*u,y+.45*u,u,bottom-y);
      c.globalCompositeOperation='source-over';
      const r=Math.max(10,Math.min(16,.15*u)), mx=x+(p?-.25:.25)*u,my=y+u*.26;
      oval('#fff7ddf5',mx,my,r,r);c.strokeStyle='#8b6638';c.lineWidth=1;c.stroke();
      c.textAlign='center';c.fillStyle='#513822';c.font='bold '+r*1.3+'px Georgia';c.fillText(floor(b,s,p),mx,my+.43*r);
      c.restore();
      if(p)stamp(c,4,x,y-.97*u,.99*u);
    }
    b.pieces.forEach((o,i)=>{
      let t=s.t[i],old=prev.t[i],x=X(i+1),a=height(o,old),z=height(o,t);
      let v=lerp(a,z,q);
      if(o.kind==='W'&&old!==t&&a===z&&q<1)v=a+(old===2?1:-1)*Math.sin(q*Math.PI);
      let y=Y(v);
      if(o.kind==='L'){
        for(const m of [-.28,.28]){
          const xx=x+m*u;
          line('#9c7750a8',3,xx,Y(3),xx,base-.32*u);
          line('#f4dbb5',1,xx-.6,Y(3),xx-.6,base-.32*u);
          for(let r=0;r<=3;r++)oval('#946035',xx,Y(r),2,2);
        }
        stamp(c,11,x,y-.035*u,.96*u);
      }
      if(o.kind==='W'){
        water(x,y+.235*u,.99*u,base-y-.235*u,4*wind);
        stamp(c,10,x,y-.04*u,.96*u);
      }
      if(o.kind==='T'){
        let root=base-.29*u;
        const stroke=(cx,wide,col)=>{
          c.strokeStyle=col;c.lineWidth=wide;c.beginPath();
          c.moveTo(x+cx,root);c.bezierCurveTo(x-u*.14+cx,root-(root-y)*.36,x+u*.12+cx,y+(root-y)*.38,x+cx,y+.26*u);c.stroke();
        };
        oval('#94734328',x,root+.03*u,u*.35,u*.07);
        if(v>0){
          stroke(0,.135*u,'#916335');stroke(0,.108*u,'#c88f51');stroke(-u*.014,.036*u,'#ecc287');
          let size=u*(.69+v*.098);
          stamp(c,6,x,y-.065*u,size);
                    for(let side of [-1,1]){
            c.lineWidth=u*.045;c.strokeStyle='#9b703d';c.beginPath();c.moveTo(x,root-.09*u);
            c.quadraticCurveTo(x+.045*u*side,root,x+.15*u*side,root+.016*u);c.stroke();
          }
          if(v>1){
            // Bark follows the slope of the trunk.
            c.save();
            for(let k=0;k<9;k++){
              const p=.18+.058*k,alt=k%2===0?1:-1;
              let xx=x+u*(.38*p*(1-p)*(2*p-1)+.035*alt),yy=lerp(root,y+.26*u,p);
              line(alt>0?'#8a552e80':'#fff6b984',Math.max(.75,.009*u),xx,yy,xx+.006*u,yy-.067*u);
            }
            c.restore();
            c.save();c.translate(x,root-u*.31);c.rotate(-.72);stamp(c,7,0,-.34*u,.31*u);c.restore();
          }
        }
        if(v<1){c.save();c.globalAlpha=1-v;stamp(c,7,x,y-.08*u,.52*u);c.restore()}
      }
      if(o.kind==='B'){
        let age=q<.52?old:t;
        stamp(c,age<2?8:9,x,y-.296*u,u);
        if(age===1){
          line('#964323',2,x-.08*u,y-.04*u,x+.01*u,y+.01*u,x-.03*u,y+.047*u,x+.04*u,y+.106*u);
        }
        if(danger(b,s,i)==='flood')water(x,y-.13*u,u,.43*u,wind);
        if(age>0){
          let yy=y+u*.29;
          oval('#fff5e7de',x,yy,Math.max(9,.12*u),Math.max(9,.115*u));
          c.fillStyle='#a44321';c.font='bold '+Math.max(15,u*.195)+'px Georgia';c.textAlign='center';
          c.fillText(age===1?'!':age===2?'×':'××',x,yy+Math.max(5,u*.06));
        }
      }
      if(f===1 && !s.status){
        let candidate=hover || s;
        let next=hover?candidate.t[i]:Mender.shift(o.kind,t,1);
        let yy=Y(height(o,next));
        if(o.kind!=='B' && next!==t && yy!==y){
          c.setLineDash([4,3]);line(hover?'#235940':'#5273568c',hover?3:1.6,x-.25*u,yy,x+.25*u,yy);c.setLineDash([]);
        }
      }
    });
    let from=prev.p, x=lerp(X(from),X(s.p),j), ride=lerp(floor(b,prev),floor(b,s,from),q);
    let y=Y(ride);
    const jump=from!==s.p;
    if(jump)y-=.39*u*Math.sin(Math.PI*j);
    const lost=s.status==='flood'||s.status==='snap';
    if(lost)y+=.41*u*j;
    if(!jump || !j || j===1)oval('#5f39272b',x,y,.26*u,.05*u);
    let pose=f<.51?2:jump&&j<1?1:s.status==='win'?2:s.status?3:0;
    let width=u*[.78,.95,.89,.85][pose];
    stamp(c,pose,x-(pose===0?.07*u:0),y-width*cells[pose][3]/cells[pose][2]+.03*u,width);
    // A cog at the right edge marks the exact stopping height.
    b.pieces.forEach((o,i)=>{
      if(o.gear<0)return;
      const got=s.got&(1<<i),had=prev.got&(1<<i),gx=X(i+1)+.31*u,gy=Y(o.gear);
      if(!got || (!had && f<.79)){
        c.save();c.setLineDash([2,3]);line('#a56626',1.5,gx-.36*u,gy,gx,gy);c.restore();
        gear(gx,gy,Math.max(10,.125*u));
      }else if(!had&&f<1)for(let k=0;k<6;k++)shimmer(gx+u*.24*Math.cos(k),gy+u*(Math.sin(k)*.21-.2),.065*u,'#de9020');
    });
    // Pocket-watch trail from paw to the chosen clock.
    if(f<.63&&index!==-1){
      const progress=f/.63,tx=X(index+1),ty=Y(height(b.pieces[index],s.t[index]))-.15*u;
      let col=delta===0?'#438698':delta>0?'#dd9220':'#b95b39';
      for(let i=0;i<6;i++){
        let a=progress-i*.066;if(a<0)continue;
        shimmer(lerp(x+.32*u,tx,a),lerp(y-.82*u,ty,a)-Math.sin(a*Math.PI)*u*.42,u*.062*(1-i/7),col);
      }
    }
  }
  function badge(pose){
    const art=document.createElement('canvas');art.width=330;art.height=344;art.setAttribute('aria-hidden','true');
    stamp(art.getContext('2d'),pose,165,5,pose===2?282:306);return art;
  }
  return {loaded,setButtons,scene,badge};
})();


