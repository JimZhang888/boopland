(() => {
  'use strict';
  if (!window.WoolArt) return; // The shared loader handles a failed dependency.
  const {colors,shade,random,setup,paint,line,ellipse,local,shadow,icon,cord,cat,grain}=WoolArt;

  function plush(c,path,k) {
    const col=colors[k];
    const shape=paint(c,path,col,shade(col,-.48),2.5);
    c.save();c.clip(shape);
    const g=c.createLinearGradient(35,30,170,180);
    g.addColorStop(0,'#fffcdd68');g.addColorStop(.48,'#fffce117');g.addColorStop(1,'#7530162b');
    c.fillStyle=g;c.fillRect(0,0,240,192);
    for(let y=0;y<190;y+=8)for(let x=0;x<245;x+=10){
      line(c,`M${x-3} ${y}q0 4 3 6q3 -2 3 -6`,'#563a282e',2.1);
      line(c,`M${x-2} ${y}l2 4l2 -4`,'#fffce16b',1.8);
    }
    grain(c,random(918),1800,240,185);
    c.restore();
  }
  function picture(kind,yarn,total) {
    const canvas=document.createElement('canvas');
    canvas.width=720; canvas.height=558;
    const c=canvas.getContext('2d');c.scale(3,3);setup(c);
    const a=Number(yarn[0]??0), b=Number(yarn[1]??1), d=Number(yarn[2]??2);
    const dark='#744936',cream='#fff2cf';
    const rows=(x,y,width,dy,curve)=>{
      for(let i=0;i<total;i++) {
        cord(c,`M${x} ${y-i*dy}q${width/2} ${curve} ${width} 0`,Number(yarn[i]??(i%2?1:0)),dy*.86);
      }
    };
    const seam=(p)=>{
      c.save();c.setLineDash([3,5]);line(c,p,'#fff9d8',2.5);c.restore();
    };
    shadow(c,119,167,113,12);
    if(kind===0){
      plush(c,'M12 106C12 39 222 39 228 106L220 136H17Z',b);
      ellipse(c,120,101,94,31,shade(colors[b],-.36),dark,1.6);
      cat(c,110,69,.96,-.18,.15,1.22);
      const front='M15 98Q35 124 119 125Q200 124 225 98Q230 142 203 154C162 175 61 171 31 151Q13 140 15 98Z';
      plush(c,front,a);
      c.save();c.clip(new Path2D(front));rows(9,124,222,32/total,75);c.restore();
      cord(c,'M16 99C44 137 192 139 224 100',a,12);
      ellipse(c,120,145,18,15,cream,dark,1);
      icon(c,0,120,145,11,shade(colors[a],-.3));
    }else if(kind===1){
      const cushion='M38 47Q24 20 58 33Q117 22 185 32Q222 15 202 57Q213 96 202 138Q220 177 182 157Q129 167 57 158Q17 175 37 136Q23 81 38 47Z';
      plush(c,cushion,a);
      c.save();c.clip(new Path2D(cushion));rows(22,130,195,44/total,12);c.restore();
      seam('M44 43Q118 30 196 43Q205 99 194 150Q116 159 44 149Q30 99 44 43Z');
      icon(c,0,120,93,59,shade(colors[d],-.29));
      icon(c,0,120,90,54,cream);
      seam('M120 120Q64 81 99 68Q111 64 120 78Q135 56 153 74Q168 90 120 120Z');
    }else if(kind===2){
      const hat='M43 137C39 58 93 32 118 34C174 37 201 89 195 143Z';
      plush(c,hat,a);
      c.save();c.clip(new Path2D(hat));rows(38,117,170,51/total,-14);c.restore();
      plush(c,'M33 119Q122 104 205 119L204 157Q124 173 35 157Z',b);
      for(let x=43;x<=200;x+=10)line(c,`M${x} 124l1 29`,'#fff6dc87',3);
      ellipse(c,120,32,24,24,colors[d],dark,2);
      for(let i=0;i<32;i++)local(c,120,32,i*.7,()=>line(c,`M0 11l3 ${11+i%5}`,shade(colors[d],i%2?.2:-.14),4));
      ellipse(c,120,138,19,15,cream,dark,1);
      icon(c,3,120,138,12,shade(colors[a],-.33));
    }else if(kind===3){
      cord(c,'M62 94Q66 10 119 14Q171 14 178 95',a,11);
      plush(c,'M38 61Q117 68 201 61Q222 147 187 159Q116 178 54 158Q23 148 38 61Z',a);
      rows(40,131,160,38/total,17);
      plush(c,'M32 61Q114 54 206 61Q201 99 177 102Q122 117 69 102Q34 97 32 61Z',b);
      seam('M38 65Q52 100 119 100Q181 102 200 65');
      ellipse(c,120,103,13,13,'#ffd48b',dark,1.6);
      for(let i of [-1,1])ellipse(c,120+i*4,103,2,2,dark);
    }else{
      for(let i of [-1,1])local(c,120+i*24,43,i*.33,()=>{
        ellipse(c,0,0,16,41,cream,dark,1.9);
        ellipse(c,0,-3,9,30,'#f6b39c');
      });
      for(let i of [-1,1])ellipse(c,120+i*43,119,13,30,cream,dark,1.8,i*-.5);
      plush(c,'M79 146Q74 81 118 78Q170 81 161 150Q121 170 79 146Z',d);
      for(let i of [-1,1])ellipse(c,120+i*29,150,21,18,cream,dark,2);
      ellipse(c,120,72,56,39,cream,dark,2);
      for(let i of [-1,1]){
        ellipse(c,120+i*21,70,4,5,dark);
        ellipse(c,120+i*32,79,8,4,'#f9bd9a');
      }
      line(c,'M113 81Q120 87 120 78Q120 87 127 81',dark,1.6);
      ellipse(c,120,76,4,3,'#b76c57');
      rows(80,121,80,22/total,11);
      plush(c,'M133 108Q149 119 160 140L143 148Q134 130 123 111Z',a);
    }
    return canvas;
  }

  function show(c,gift,progress,w,h,animate=0) {
    c.clearRect(0,0,w,h);
    const fit=Math.min(w/240,h/186);
    local(c,(w-240*fit)/2,(h-186*fit)/2,0,()=>{
      if(progress<1) {
        c.globalAlpha=.24;
        c.drawImage(gift,0,0,240,186);
        c.globalAlpha=1;
      }
      if(progress>0){
        c.save();c.beginPath();
        const y=173-170*progress;
        c.moveTo(0,y);
        for(let i=0;i<=240;i+=6)c.lineTo(i,y+Math.sin(i*2)*1.5);
        c.lineTo(240,186);c.lineTo(0,186);c.clip();
        c.drawImage(gift,0,0,240,186);c.restore();
        if(animate>0 && progress<1) {
          const x=40+animate*160;
          line(c,`M${x-30} ${y-30}l30 35`,'#905b36',4);
          line(c,`M${x-30} ${y-30}l30 35`,'#ffcf80',2);
          ellipse(c,x-30,y-30,5,5,'#cc8042','#744936');
        }
      }
    },fit);
  }
  window.WoolGifts={picture,show};
})();
