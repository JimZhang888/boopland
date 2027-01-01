'use strict';
const Paint=(()=>{
  if(typeof Club==='undefined')return null; // The shared loader offers a retry.
  const sheets=[];
  function loadSheet(index,name){
    const img=new Image();
    img.src=name+'.webp?art=c22c30b09d87';
    return img.decode().then(()=>{sheets[index]=img});
  }
  // The home screen and help page only use the first and third sheets.
  const home=[loadSheet(0,'duck'),loadSheet(2,'play')];
  for(const sheet of home)window.BooplandLoader?.waitFor(sheet);
  const loaded=Promise.all(home);
  let pending;
  function items(){
    if(sheets[1])return;
    if(!pending){
      const image=new Image();
      // A stalled connection must not leave the home buttons waiting forever.
      const timer=setTimeout(()=>image.removeAttribute('src'),15000);
      image.src='items.webp?art=c22c30b09d87';
      pending=image.decode().then(()=>{sheets[1]=image}).finally(()=>{
        clearTimeout(timer);
        pending=null;
      });
    }
    return pending;
  }
  const {mix,clamp}=Club;
  const ink='#79553c',mint='#41745d',red='#b64934',sky='#548b9c',ivory='#fffaf0';
  const tau=2*Math.PI;
  let c;
  function begin(canvas,width=400,height=360){
    c=canvas.getContext('2d');c.setTransform(canvas.width/width,0,0,canvas.height/height,0,0);
    c.clearRect(0,0,width,height);c.lineJoin=c.lineCap='round';c.imageSmoothingQuality='high';
  }
  // Hand measured atlas windows, especially the outstretched basket and the wet duck.
  function pic(id,x,y,w,rotation=0,alpha=1,mirror=1){
    const i=id%16,row=i>>2,col=i%4;
    let l=col*313.5,t=row*313.5,r=l+313.5,b=t+313.5;
    if(id===0)r=330;
    if(id===1)l=334;
    if(id===4)t=317;
    if(id===12)t=936;
    if(id===13)b=1249;
    if(id===14)l=616;
    if(id===34)l=634;
    if(id===38)l=622;
    if(id===41)t=622;
    if(id===42)t=624;
    c.save();c.translate(x,y);c.rotate(rotation);c.scale(mirror,1);c.globalAlpha*=alpha;
    c.drawImage(sheets[id>>4],l,t,r-l,b-t,-w/2,-w/2,w,w);
    c.restore();
  }
  function oval(x,y,a,b,col){
    c.fillStyle=col;c.beginPath();c.ellipse(x,y,a,b,0,0,tau);c.fill();
  }
  function shade(x,y,w){
    for(let i=1;i<=6;i++)oval(x-i*.7,y,w*(.6+.065*i),i*1.3,'#9d663409');
  }
  function line(pts,col=ink,width=3,dash=[]){
    c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.strokeStyle=col;c.lineWidth=width;c.setLineDash(dash);c.stroke();c.setLineDash([]);
  }
  function label(msg,x,y,size=28,col=ink){
    c.font='bold '+size+'px Georgia,serif';c.textAlign='center';c.textBaseline='middle';
    c.lineWidth=5;c.strokeStyle=ivory;c.strokeText(msg,x,y);c.fillStyle=col;c.fillText(msg,x,y);
  }
  function arrow(x,y,u,v,col=mint,dotted=true){
    const a=Math.atan2(v-y,u-x);
    const head=[-1,1].map(i=>[u-15*Math.cos(a+i*.57),v-15*Math.sin(a+i*.57)]);
    for(let [color,width] of [[ivory,8],[col,4]]){
      line([[x,y],[u,v]],color,width,dotted?[5,8]:[]);
      line([head[0],[u,v],head[1]],color,width);
    }
  }
  function arc(x,y,r,a,b,col,w,dashes=[]){
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,a,b);c.setLineDash(dashes);c.stroke();c.setLineDash([]);
  }
  function tap(x,y,p=0,col=mint){
    arc(x,y,21+4*p,0,tau,ivory,6);arc(x,y,21+4*p,0,tau,col,3,[6,5]);
    oval(x,y,9,9,ivory);oval(x,y,6,6,col);
  }
  function beams(x,y,col='#da8523'){
    for(let i=-1;i<=1;i++){
      let a=i*.65;
      line([[x+Math.sin(a)*18,y-17*Math.cos(a)],[x+32*Math.sin(a),y-34*Math.cos(a)]],col,4);
    }
  }
  function check(x,y,success){
    oval(x,y,17,17,success?mint:red);
    if(success)line([[x-8,y],[x-2,y+7],[x+9,y-7]],ivory,4);
    else for(let i of [-1,1])line([[x+i*7,y-7],[x-i*7,y+7]],ivory,4);
  }
  function gauge(x,y,w,value,color=mint){
    line([[x,y],[x+w,y]],'#d6c4a7',10);
    line([[x,y],[x+w,y]],ivory,7);
    if(value>0)line([[x,y],[x+w*clamp(value,0,1),y]],color,7);
  }
  function ripple(x,y){
    for(let i=0;i<3;i++){
      c.beginPath();c.ellipse(x,y+i*5,68+i*27,9+6*i,0,.04,6.1);
      c.strokeStyle='#82b5bcaa';c.lineWidth=2;c.stroke();
    }
  }
  function hero(canvas){
    begin(canvas,400,268);
    shade(153,244,108);pic(4,154,139,226);
    pic(5,313,81,100,-.14);line([[272,126],[281,135],[303,138],[330,127],[337,143],[321,158],[293,159]],'#9e775788',2,[3,6]);
    beams(227,56);
  }
  function icon(canvas,id){
    begin(canvas,100,100);
    if(id===-1){
      pic(19,29,58,59,-.25);pic(19,67,39,62,.21);
      label(1,29,57,22);label(2,66,37,22);
    }else pic(id,50,50,98);
  }
  function scene(canvas,s,after=0){
    begin(canvas);
    const {x,y,t,z,n,side,id,goal,held,level,outcome,flash}=s;
    const win=outcome===1,fail=outcome===-1;
    const a=clamp(after/300,0,1),p=Math.sin(t*20),hint=!held&&!outcome;
    const ax=s.ax,ay=s.ay;
    switch(id){
      case 20:{
        Club.centers(s).forEach(([u,w],i)=>{
          const k=s.order[i];
          if(k<n)return check(u,w,true);
          line([[u,w+43],[u-4,w+62],[u+4,w+72]],ink,2);
          pic(19,u,w,116,p*.025);
          label(s.ready&&!outcome?'?':k+1,u,w,39);
          if(s.ready&&outcome&&k===n)check(u+37,w-27,false);
        });
        if(!s.ready)gauge(119,324,162,1-t/.38);
        break;
      }
      case 21:
        shade(s.goal,116,45);oval(s.goal,78,51,51,'#97bf7b42');
        arc(s.goal,78,48,0,tau,mint,4,[8,6]);
        line([[200,131],[200,224]],'#c8a887',2,[3,6]);
        arc(200,s.beeY,54,0,tau,red,2,[5,6]);
        pic(6,200,s.beeY,100,p*.19);
        if(s.trace.length)line(s.trace,mint,4,[6,5]);
        pic(37,x,y,87,.12*p);
        if(hint)arrow(x,y-48,x,98);
        if(win)beams(x,y);
        break;
      case 22:{
        for(let i=0;i<2;i++) {
          const y=110+137*i;
          line([[52,y],[348,y]],'#ac9879',3,[8,6]);
          if(i<n){check(goal,y,true);continue;}
          const active=i===Math.min(1,Math.floor(t*2));
          if(active&&s.ready)oval(goal,y,51,51,'#b2d7a380');
          arc(goal,y,51,0,tau,active?mint:'#c3ab85',4);
          const at=active?x:200+(i?1:-1)*side*148;
          pic(37,at,y,84,.1*p,active?1:.4);
          if(active&&s.ready)tap(goal,y+58,p);
        }
        break;
      }
      case 0:{
        const u=x-33;
        shade(u,316,77);
        if(!outcome){
          line([[goal,y+29],[goal,205]],'#b9824b88',2,[5,7]);
          pic(1,goal,y,65,t*.4);
          if(Math.abs(goal-x)>48)arrow(x,335,goal,335);
        }
        pic(0,u,238,158,-.018*p);
        if(win){
          pic(1,x,195+12*a,49,.18);
          c.save();c.beginPath();c.rect(x-39,217,76,49);c.clip();pic(0,u,238,158,-.018*p);c.restore();
          beams(x,178);
        }else if(fail)pic(2,goal,282,96);
        break;
      }
      case 1:
        shade(118,326,88);pic(4,117,240,181,win?.28*a:0);
        pic(6,s.beeX,s.beeY,86,p*.09);
        if(!win){pic(5,x,y,102,p*.1);arc(x,y,52+3*p,0,tau,mint,2.5,[5,8])}
        else {beams(x,y);pic(5,x,y+60*a,69,2*a,1-a*.92)}
        if(fail&&s.why==='bee')check(s.beeX,s.beeY,false);
        break;
      case 2:{
        shade(205,299,134);oval(200,279,134,22,'#c9a37b');oval(x,272,58,15,'#785138');
        c.save();c.beginPath();c.rect(0,0,400,win?350:278);c.clip();
        pic(11,x,240-z-(win?6*a:0),222,.03*p*(held?1:0));c.restore();
        for(let i=0;i<22;i++)oval(82+i*11,286+Math.sin(i*5)*6,3+i%5,2+i%3,i%3?'#b8875c':'#d7b390');
        if(hint)arrow(x+87,209,x+87,65);
        if(win)beams(x+77,95);break;
      }
      case 3:
        pic(10,200,48,134);
        for(let i=0;i<25;i++){
          const u=28+i*97%346,w=77+(t*1080+i*57)%219;
          if(Math.abs(u-x)>65||w<108)line([[u,w],[u-3,w+9]],'#669faeb0',3);
        }
        shade(goal,307,59);pic(fail?13:win?12:14,goal,246,117,0,1,side);
        pic(9,x,166,162,-.19);
        if(!outcome&&Math.abs(goal-x)>59)arrow(x,112,goal,112);
        gauge(143,336,114,z/.23,sky);break;
      case 4:
        shade(100,280,64);shade(x,280,32);
        pic(7,Math.max(36,x),249,65);pic(fail?13:s.y>0?12:14,100,222-y,126,-y*.002);
        if(!outcome&&s.jump==null){
          const distance=252/s.meet;
          line([[100+distance*.19,294],[100+distance*.31,294]],mint,6);
          arrow(98,150,98,72);
          if(x>230)arrow(Math.min(x,347),194,Math.min(x,347)-62,194,red);
        }
        break;
      case 5:
        shade(193,301,114);pic(win?12:8,194,182,250);
        s.dirt.forEach(([u,w],i)=>pic(17,u,w,88,i*.7));
        if(held)pic(16,s.px,s.py,93,.14*p);
        else if(hint){pic(16,321,267,90);arrow(290,228,231,193)}
        break;
      case 6:
        shade(200,330,44);line([[200,156],[201,326]],ink,10);line([[201,156],[201,324]],'#deb685',6);
        pic(18,200,167,216,s.spin+(win?a*3:0));
        arc(200,167,126,-1.5,4.55,'#bfa685',3,[4,7]);
        if(!s.spin)arrow(275,65,322,138);
        if(s.spin)arc(200,167,126,-1.5,-1.5+tau*clamp(Math.abs(s.spin)/4.9,0,1),mint,6);
        break;
      case 7:
        Club.centers(s).forEach(([u,w],i)=>{
          let k=s.order[i];
          if(k<n)return check(u,w,true);
          line([[u,w+48],[u+3,w+58],[u-3,w+67],[u,w+76]],ink,1.5);
          pic(19,u,w,111);label(k+1,u,w,38);
          if(k===n&&!outcome)arrow(u-61,w+47,u-36,w+25);
        });break;
      case 8:
        line([[25,178],[170,185],[375,177]],'#b49368',3);
        pic(20+s.match,200,85,119,.12);
        s.sock.forEach((k,i)=>{
          let u=56+96*i;pic(20+k,u,239,111,0,1,-1);
          line([[u,173],[u+2,195]],ink,8);line([[u,173],[u+2,195]],'#deb07b',5);
          if(outcome&&(s.pick===i||k===s.match))check(u,297,k===s.match);
        });
        if(!outcome)label('?',273,81,36);break;
      case 9:
        shade(200,y+99,87);
        if(win)for(let i of [-1,1])pic(25,200+i*79*a,y,155,i*a*.3);
        else{
          pic(24,200,y,208,.08*p);
          if(hint)arrow(64,y+32,336,y-32);
          if(s.trace.length)line(s.trace,ivory,5);
        }break;
      case 10:
        shade(goal,290,104);pic(27,goal,266,201);pic(26,goal,246,158);
        if(!outcome){line([[x,98],[x,214]],'#94633666',3,[4,7]);arrow(x,121,x,198,Math.abs(x-goal)<=46?mint:ink)}
        pic(26,x,69+(win?143:fail?178:0)*a,158,fail?.9*a:0);
        break;
      case 11:{
        const h=f=>279-102*f;
        shade(238,302,86);
        pic(28,133,90,161,held?.58:0);
        if(held)line([[202,108],[220,138],[226,h(z)]],'#dc963bc7',9);
        pic(29,238,230,183);
        const top=h(z);
        c.fillStyle='#e49e4599';c.beginPath();c.moveTo(193,280);c.lineTo(283,280);c.lineTo(283+z*8,top);c.lineTo(193-z*8,top);c.fill();
        line([[160,h(goal)],[317,h(goal)]],'#427f6380',22);line([[160,h(goal)],[317,h(goal)]],mint,2,[5,6]);
        arrow(355,h(goal),308,h(goal));
        if(!held&&!outcome)tap(116,82,p);break;
      }
      case 12:{
        line(s.route,'#b69b76',4,[6,9]);
        if(n>1)line(s.route.slice(0,n),mint,5);
        pic(31,339,123,123);
        s.route.slice(1,3).forEach(([u,w],i)=>i+1<n?check(u,w,true):tap(u,w,p));
        if(!win){
          if(!n)arrow(...s.route[0],mix(60,141,.79),mix(266,s.route[1][1],.79));
          pic(30,n?s.px:60,n?s.py:266,106,-.13);
        }else beams(338,69);
        break;
      }
      case 13:{
        ripple(198,216);
        if(win)pic(32,199,151-42*a,181,-.16);
        else{
          const h=s.ready?216:152+5*p;
          line([[277,21],[217,h-55],[201,h-42]],ink,2);
          pic(33,200,h,110,s.ready?.3:.04*p);
          if(s.ready){beams(200,150);label('!',200,103,48,red)}
          else pic(32,118+32*p,275,88,0,.67,-1);
        }break;
      }
      case 14:{
        pic(35,goal,83,139);shade(x,332,53);
        let u=win?goal:clamp(s.landing||x,40,360);
        pic(34,mix(x,u,a),mix(y,win?105:257,a)-97*Math.sin(a*Math.PI),87,a*4);
        if(held&&s.grip)arrow(x,y,s.px,s.py,ink);
        else if(!outcome)arrow(x+side*34,y-38,goal,110);
        break;
      }
      case 15:{
        const progress=clamp((t-.32)/.24,0,1),rise=clamp((t-.19)/.13,0,1);
        for(let i=0;i<3;i++){
          let u=80+120*mix(i,s.swap[i],progress),w=206-111*(1-rise)+(i-s.swap[i])*25*Math.sin(progress*Math.PI);
          shade(u,256,54);
          if(i===s.target&&(t<.32||outcome))pic(37,u,213,75);
          pic(36,u,w-(outcome?106*a:0),122);
          if(outcome&&s.pick===s.swap[i])check(u,285,win);
          else if(s.ready&&!outcome)label('?',u,208);
        }break;
      }
      case 16:
        shade(203,312,74);pic(win?43:45,200,win?202:234,win?231:140+n*6);
        if(!win){
          pic(44,128,88,144,flash?.64:.2);
          if(flash)for(let i=0;i<4;i++)line([[183+i*6,123+i*6],[185+i*6,139+i*6]],sky,4);
          tap(110,85,p);gauge(135,335,130,n/s.need);
        }break;
      case 17:
        s.dirs.forEach((dir,i)=>{
          const u=200+106*(i-(s.dirs.length-1)/2);
          if(i<n)check(u,55,true);
          else arrow(u-dir*34,55,u+dir*34,55,i===n?mint:'#ae987e',false);
        });
        shade(201,302,71);pic(42,200,202,181,flash?(s.dirs[n-1]||1)*flash*1.6:.04*p);break;
      case 18:
        shade(207,181,97);pic(s.awake?41:40,200,107,177);
        if(s.awake||s.warn)beams(296,94,red);
        else label('z Z',295,67,24);
        shade(324,291,49);pic(39,323,254,91);
        pic(38,67+220*z,267,112,held?.05*p:0);
        if(!outcome&&!s.awake&&z<.64)arrow(117+220*z,313,274,313);
        break;
      case 19:
        shade(x,343,45+y*.07);line([[41,344],[186,345],[361,344]],'#ca977b',2,[6,7]);
        pic(19,x,y,121,.07*p);
        if(!outcome){tap(x,y,p);arrow(x+74,y+26,x+74,y-39)}
        break;
    }
    if(win){
      for(let i=0;i<7;i++){
        const angle=i*tau/7+1.4;
        pic(37,200+156*Math.cos(angle),182+125*Math.sin(angle)-a*20,23+8*Math.sin(a*Math.PI),i+a,.9);
      }
    }
  }
  return {loaded,items,scene,hero,icon};
})();
