(() => {
  'use strict';
  const [cat,creel,sheet]=['angler','creel','lake-fish'].map(name=>{
    const image=new Image();image.src='./'+name+'.webp';return image;
  });
  const all=[cat,creel,sheet,...Specimens.images];
  const ready=Promise.all(all.map(i=>i.decode()));
  window.BooplandLoader?.waitFor(ready);
  const tau=Math.PI*2;
  class Scene{
    constructor(el){
      this.el=el;this.c=el.getContext('2d');
      this.motion=matchMedia('(prefers-reduced-motion: reduce)');
      this.buttons=[...document.querySelectorAll('.spot')];
      this.resize();
    }
    resize(){
      const {width:w,height:h}=this.el.getBoundingClientRect(), d=this.d=Math.min(2,window.devicePixelRatio||1);
      this.w=w;this.h=h;this.el.width=Math.round(w*d);this.el.height=Math.round(h*d);
      const tall=this.tall=w/(h+(this.el.closest('.lake-panel').querySelector('.control-deck').clientHeight-97))<1.24;
      this.pos=(tall?[[.29,.82],[.75,.65],[.815,.245]]:[[.455,.79],[.689,.62],[.88,.435]]).map(([x,y],i)=>{
        const b=this.buttons[i];b.style.left=x*100+'%';b.style.top=y*100+'%';
        return [x*w,y*h];
      });
      this.scale=Math.min(w/(tall?445:760),h/(tall?516:355),1.85);
      this.pier=[w*(tall?.247:.19),h*(tall?.51:.60)];
    }
    line(path,color,width=1,fill){
      const c=this.c,p=new Path2D(path);
      if(fill){c.fillStyle=fill;c.fill(p);}
      if(color){c.strokeStyle=color;c.lineWidth=width;c.stroke(p);}
    }
    oval(x,y,w,h,color,stroke,width=1){
      const c=this.c;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);
      if(color){c.fillStyle=color;c.fill();}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke();}
    }
    fish(i,x,y,size,angle=0){
      const c=this.c;
      c.save();c.translate(x,y);c.rotate(angle);c.scale(-1,1);
      if(i<8)c.drawImage(sheet,i%4*sheet.width/4,Math.floor(i/4)*sheet.height/2,sheet.width/4,sheet.height/2,-size/2,-size/3,size,size*2/3);
      else c.drawImage(Specimens.images[i-8],-size/2,-size/3,size,size*2/3);
      c.restore();
    }
    lake(t,a,wth){
      const {w,h,c}=this;
      const wash=c.createLinearGradient(0,h*.15,0,h);
      wash.addColorStop(0,'#fffbeb00');wash.addColorStop(.5,['#bdded0bb','#cce2bdcf','#afd9e3cc','#d5cfe8bb'][a]);
      wash.addColorStop(1,['#a6d4c9','#9ecabc','#98c5d7','#a6b4d1'][a]);
      c.fillStyle=wash;c.fillRect(0,0,w,h);
      const current=a===1?23:wth===2?16:4;
      for(let i=0;i<42;i++){
        const x=((w+80)*i*.618+t*current)%(w+80)-54,y=h*(.36+((i*71)%121)/190);
        c.globalAlpha=.14+(i%5)*.055;
        this.line(`M${x} ${y}q9 -2 16 0t${i%6*5+15} 0`,i%3?'#fffef1':'#588c8a',1.5);
        if(i%3===1)this.line(`M${x+14} ${y+5}l13 -1`,'#fffef0',1.2);
      }
      c.globalAlpha=.45;
      if(wth===1)for(let i=0;i<32;i++){
        const x=w*((i*47)%97)/97,y=h*((i*.438+t*1.25)%1);
        this.line(`M${x} ${y}l-4 9`,'#7eabb9',1.2);
        if(y>h*.66)this.oval(x,y,9,2,null,'#ffffef',1.5);
      }
      if(wth===2)for(let i=0;i<5;i++){
        const x=(i*127+t*54)%(w+74)-62,y=h*(.08+i*.073);
        this.line(`M${x} ${y}q57 6 59 -4t-12 -1M${x+12} ${y+5}h19`,'#789990',1.5);
      }
      c.globalAlpha=1;
    }
    dock(t,pull,lean){
      const {c,scale:s,pier:[x,y]}=this;
      c.save();c.translate(x,y);c.scale(s,s);
      const wood='#866044';
      for(const px of [-120,54]){
        this.oval(px+6,91,34,6,'#758d8038','#fffae6',1.3);
        this.line(`M${px} 26l1 64q11 4 17 -2l2 -66`,wood,1.4,'#ba8559');
        this.line(`M${px+3} 42l1 40m7 3v-38`,'#edded1',1.2);
      }
      const length=Math.ceil((x/s+144)/37);
      for(let i=length;i>=0;i--){
        c.save();c.translate(50-37*i,i*3);
        this.line('M-18 7L18 5L39 28L38 45L3 48L-18 24Z',wood,1.7,'#af7951');
        this.line('M-18 6L18 3L40 29L3 32Z',wood,1.6,'#eac08c');
        this.line('M4 36L36 33M5 44L36 41M-9 9L16 7M-8 15L19 12M7 28L33 26','#f5d2a3',1.35);
        this.line('M7 40l14-2m5 0 9-1M-4 18q12-4 26-2M8 23l15-2M5 32L6 46','#9c6b49',1);
        this.oval(28,23,2,1.6,wood);this.oval(-8,10,1.5,1.2,wood);
        c.restore();
      }
      if(x/s>146){
      this.oval(-116,26,36,6,'#72502e66');
      c.drawImage(creel,-146,-37,58,65);}
      this.oval(-5,15,77,12,'#613f2855');
      c.rotate(lean);
      c.drawImage(cat,-87,-147,171,185);
      c.translate(63,-47);
      c.rotate(-pull*.24);
      this.line('M-12 12Q61 -108 160 -60L161 -58Q63 -98 -7 16Z','#775238',1.7,'#dba153');
      this.line('M-4 5Q61 -99 143 -65','#ffe3a7',1.6);
      for(const [dx,dy] of [[6,-10],[30,-33],[61,-54],[99,-67],[140,-65]]){
        this.line(`M${dx-2} ${dy-3}l3 5m-1-7 3 5`,wood,1.55);
      }
      this.oval(160,-57,2.5,3,null,wood,1.5);
      const p=c.getTransform().transformPoint(new DOMPoint(160,-55));
      c.restore();return [p.x/this.d,p.y/this.d];
    }
    waterRing(x,y,size,t,active){
      this.oval(x,y+4,size*.53,size*.091,'#40757327');
      for(let j=0;j<3;j++){
        const f=(t*.6+j/3)%1;
        this.c.globalAlpha=(1-f)*.9;
        this.oval(x,y,size*(.33+f*.44),size*(.06+f*.13),null,j===1?'#488882':'#fffae0',active?2.6:1.7);
      }
      this.c.globalAlpha=1;
    }
    draw(g){
      if(!this.loaded)return;
      const {w,h,c,d}=this;
      if(!w||!h)return;
      const still=this.motion.matches,t=still?0:g.clock/1000;
      c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,w,h);c.lineJoin=c.lineCap='round';
      this.lake(t,g.area||0,g.weather||0);
      const expedition=g instanceof Waters.Expedition,spot=expedition?g.spot:1;
      const hooked=g.state==='fight',bite=g.state==='bite',caught=g.result?.type==='catch',surge=hooked&&g.pulse===2;
      const pull=hooked?g.tension/95:caught?.8:.1;
      const [tx,ty]=this.dock(t,pull,still?0:(hooked?-.08*pull-g.flex*.006:caught?-.055:0)+.011*Math.sin(t*2));
      const size=Math.max(46,Math.min(w*.17,h*.28,143));
      let [x,y]=this.pos[spot];
      if(expedition&&g.ready&&!g.finishedStop){
        const row=Waters.shoals[g.area][g.weather];
        this.pos.forEach(([fx,fy],i)=>{
          const pick=i===spot;
          this.waterRing(fx,fy,size,t+i,pick);
          c.globalAlpha=pick?.96:.66;
          this.fish(row[i],fx+Math.sin(t+i)*4,fy+Math.sin(t*2+i)*3,size*(pick?1:.84),Math.sin(t*2.4+i)*.047);
          c.globalAlpha=1;
        });
      }
      if(hooked){
        y=Math.min(y,h-size*.82-6);
        x+=(this.pier[0]+w*.2-x)*g.progress/140+Math.sin(t*(surge?10:4))*size*(surge?.13:.05);
        y+=Math.sin(t*5)*4;
      }
      if(g.state==='casting'||(expedition&&bite)){
        const f=still?1:Math.min(1,g.elapsed/(expedition?205:650));
        x=tx+(x-tx)*f;y=ty+(y-ty)*f-Math.sin(f*Math.PI)*Math.min(65,h*.1);
      }
      if(caught){
        const p=still?1:Math.min(1,g.elapsed/550);
        x+=(w*(this.tall?.58:.53)-x)*p;y+=(h*(this.tall?.31:.235)-y)*p-Math.sin(p*Math.PI)*h*.09;
      }else if(!expedition&&g.state==='idle'){x=tx+w*.045;y=ty+h*.27;}
      const by=y+(bite?Math.sin(t*21)*5:Math.sin(t*2)*2);
      this.line(`M${tx} ${ty} Q${tx+(x-tx)*.62} ${(ty+by)/2+(hooked?14-pull*14:28)} ${x} ${by-12}`,'#625441',1.35);
      if(!caught){
        this.waterRing(x,by+6,size*.7,t,true);
        if(hooked||bite||surge){
          for(let j=0;j<8;j++){
            const f=(t*1.8+j*.37)%1;
            this.oval(x+(12+24*f)*(j%2?-1:1),by-Math.sin(f*Math.PI)*(14+j*2),2.4,3.4,'#fffef0','#719e9a');
          }
        }
      }
      c.save();c.translate(x,by);c.scale(Math.min(1.65,Math.max(.8,size/92)),Math.min(1.65,Math.max(.8,size/92)));
      this.line('M0-16v9','#5d4634',1.8);this.oval(0,0,8,10,'#cf583a','#793c24',1.6);
      this.line('M-7-1Q0 2 7-1L6 5Q0 8-6 5Z',null,0,'#fff8db');this.oval(-3,-5,1.7,2,'#ffddad');c.restore();
      if(hooked||caught){
        const len=caught?Math.min(size*1.4,h*.46):size;
        const fx=x+(caught?0:len*.24),fy=by+len*.43;
        const tilt=caught?.42+Math.sin(t*4)*.065:Math.sin(t*10)*.2;
        this.line(`M${x} ${by+6}L${fx-len*.45*Math.cos(tilt)} ${fy-len*.45*Math.sin(tilt)}`,'#665c46',1.1);
        this.fish(caught?Waters.index(g.result.fish):g.target,fx,fy,len,tilt);
        if(caught)for(let i=0;i<6;i++){
          const angle=t*.4+i*tau/6,px=fx+len*.59*Math.cos(angle),py=fy+len*.43*Math.sin(angle);
          this.line(`M${px} ${py-6}q1 6 5 6q-5 1-5 6q-1-6-5-6q5 0 5-6`,'#a97b33',.9,'#ffe7a0');
        }
      }
      if(bite){
        c.save();c.translate(Math.min(w-24,x+20),Math.max(23,y-38));
        this.oval(0,0,18,18,'#ffe1a2','#905730',1.4);
        c.fillStyle='#78391f';c.font='bold 27px Georgia';c.textAlign='center';c.fillText('!',0,9);c.restore();
      }
    }
  }
  window.FishingArt={Scene,ready};
})();
