(() => {
  'use strict';
  if (!window.SweaterLoom) return; // The shared loader handles a failed dependency.
  const random = SweaterLoom.random;
  const tau = 2*Math.PI;
  const colors=['#eb745a','#ffe4ad','#82b496','#80a9c7','#b698c5','#e9aa43'];
  const ink='#775038';
  const shade=(col,f)=> {
    const n=parseInt(col.slice(1),16);
    return 'rgb('+[n>>16,n>>8&255,n&255].map(c=>Math.round(c*(1-Math.abs(f))+(f>0?255:36)*Math.abs(f))).join(',')+')';
  };
  function setup(c) {c.lineCap='round'; c.lineJoin='round'}
  function paint(c,path,fill,stroke,w=1) {
    const p=typeof path==='string'?new Path2D(path):path;
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(p)}
    return p;
  }
  const line=(c,p,s,w)=>paint(c,p,null,s,w);
  function ellipse(c,x,y,rx,ry,fill,stroke,w,angle=0) {
    const p=new Path2D();
    p.ellipse(x,y,rx,ry,angle,0,tau);
    return paint(c,p,fill,stroke,w);
  }
  function local(c,x,y,a,f,sx=1,sy=sx) {
    c.save();c.translate(x,y);c.rotate(a);c.scale(sx,sy);f();c.restore();
  }
  function wash(c,x,y,r,mid,edge) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,mid);g.addColorStop(1,edge);
    return g;
  }
  function shadow(c,x,y,w,h) {
    local(c,x,y,0,()=>ellipse(c,0,0,1,1,wash(c,0,0,1,'#88512542','#97562600')),w,h);
  }
  function grain(c,rng,n,w,h) {
    for(let j=0;j<n;j++){
      const x=rng()*w,y=rng()*h;
      line(c,'M'+x+' '+y+'l'+(rng()*3-2)+' '+(rng()*2-1),rng()<.6?'#fffbe463':'#845a343b',.2+rng()*.5);
    }
  }
  function icon(c,k,x,y,r,col) {
    const paths=[
      'M0 8C-16 -2 -6 -13 0 -6C6 -13 16 -2 0 8Z',
      'M0 -10Q2 -2 8 0Q2 2 0 10Q-2 2 -8 0Q-2 -2 0 -10Z',
      'M-6 8Q-10 -8 8 -9Q10 7 -4 8L3 -3Z',
      'M0 -10L3 -4L10 -3L5 2L6 9L0 6L-6 9L-5 2L-10 -3L-3 -4Z',
      'M4 -9A9 9 0 1 0 9 4Q-4 5 4 -9Z',
      'M0 -3C3 -15 14 -4 4 0C16 3 4 15 0 4C-4 16 -15 2 -4 0C-15 -4 -3 -15 0 -3Z'
    ];
    local(c,x,y,0,()=>paint(c,paths[k],col),r/10);
  }
  function cord(c,p,k,w=5) {
    const col=colors[k];
    line(c,p,shade(col,-.39),w+1.7);
    line(c,p,col,w);
    c.save();c.translate(-.45,-w*.2);
    line(c,p,'#fff9d989',w*.26);
    c.setLineDash([.9,w*.91]);line(c,p,'#7a462b50',w*.8);c.restore();
  }
  // Wound turns of yarn, crossing in three bundles.
  function ball(c,x,y,r,k,angle=0,badge=true) {
    local(c,x,y,angle,()=>{
      const base=colors[k], rng=random(13);
      const edge=ellipse(c,0,0,29,28,shade(base,-.16),shade(base,-.46),2);
      c.save();c.clip(edge);
      for(const [a,dy,sz] of [[-.6,-22,10],[.84,-24,6],[-.72,3,6],[.98,4,6]]) {
        local(c,0,0,a,()=>{
          for(let i=0;i<sz;i++) {
            const v=dy+i*5+rng();
            const p='M-31 '+(v-7)+'Q-2 '+(v+9)+' 31 '+(v-8);
            line(c,p,shade(base,-.33),6.6);
            line(c,p,shade(base,rng()*.12),5.2);
            c.save();c.translate(0,-1.2);line(c,p,'#ffffea65',1.3);c.restore();
          }
        });
      }
      c.fillStyle=wash(c,-7,-10,38,'#fffede40','#70351138');c.fillRect(-30,-30,60,60);
      c.translate(-30,-30);grain(c,rng,280,60,60);c.restore();
      if(badge) {
        ellipse(c,0,1,10,10,'#fff8e7ec',shade(base,-.23),1.1);
        icon(c,k,0,1,7.7,shade(base,-.38));
      }
      for(let i=0;i<19;i++) {
        const a=rng()*tau;
        local(c,Math.sin(a)*28,Math.cos(a)*28,-a,()=>line(c,'M0 0q3 4 5 2',shade(base,-.13),.7));
      }
    },r/29);
  }
  function peg(c,x,y){
    shadow(c,x,y+33,43,7);
    local(c,x,y,0,()=>{
      ellipse(c,0,25,28,8,'#be8351',ink,1.3);
      ellipse(c,0,22,28,7,'#ffdaa0',ink,1.2);
      ellipse(c,0,22,20,4,null,'#c8945b',.7);
      paint(c,'M-18 20L-17 -20L17 -20L18 20Q0 27 -18 20Z','#efc485','#986332',1.2);
      paint(c,'M-17 -19H17V-10Q-2 -5 -17 -11Z','#bc743a60');
      line(c,'M-11 -13Q-12 0 -11 18M8 -8Q6 5 9 11M12 8L12 19','#c58e54',1);
      line(c,'M-8 -9Q-7 4 -8 18','#ffdeaa',2.1);
      ellipse(c,0,-17,27,7,'#d69d62',ink,1.4);
      ellipse(c,0,-21,27,7,'#ffe2ad',ink,1.25);
      ellipse(c,0,-21,7,2.4,'#9e6639',ink,.8);
      line(c,'M-19 -21Q-15 -24 -6 -24M6 -17Q19 -17 22 -21','#d9a569',.9);
    });
  }
  // A kitten follows the live thread. Face, tail, paws and ears have separate pivots.
  function cat(c,x,y,time,look,happy,scale=1,reach=0) {
    local(c,x,y,0,()=>{
      const warm='#fff1ce', orange='#f1a44c', brown='#835634', dark='#643f2a';
      const blink=Math.sin(time*1.67)>.992;
      const bob=Math.sin(time*2)*1.4;
      shadow(c,3,45,76,10);
      local(c,36,27,Math.sin(time*2)*.14,()=>{
        paint(c,'M-14 0C20 16 34 4 33 -11C31 -22 43 -26 48 -17C60 6 37 31 -6 17Z',orange,brown,1.7);
        line(c,'M29 1L42 11M18 7L26 19M34 -10L48 -8','#cc722e',4);
        paint(c,'M34 -12C29 -25 45 -27 48 -16Q41 -18 34 -12',warm);
      });
      ellipse(c,14,17,42,27+bob,orange,brown,1.8);
      line(c,'M32 -5Q39 3 40 12M42 0Q48 4 48 11','#d17631',4);
      ellipse(c,38,36,16,8,warm,brown,1.5);
      local(c,-6,bob-happy*6,look*.085,()=>{
        for(const side of [-1,1]) local(c,0,0,0,()=>{
          local(c,27,-19,Math.sin(time*3+side)*.04,()=>{
            paint(c,'M-18 -9Q-5 -30 4 -29Q14 -27 13 5Z',orange,brown,1.9);
            paint(c,'M-9 -9Q2 -26 5 -19L9 1Z','#f8b18a','#c27752',1);
            line(c,'M-2 -11L5 -14L1 -7',warm,2);
          });
        },side,1);
        const face='M-39 -15Q-32 -36 -5 -35L-7 -39Q1 -38 4 -34C24 -36 36 -25 40 -12L44 -13L42 -6L46 -4L42 0C48 35 -38 42 -43 4L-47 1L-42 -2L-46 -8L-41 -7Z';
        c.save();c.clip(paint(c,face,warm));
        paint(c,'M-46 -1Q-12 -7 -4 -32Q6 -6 46 -3V-42H-46Z',orange);
        paint(c,'M-17 -36Q-12 -23 -10 -35M-2 -36Q2 -17 5 -35M12 -35Q14 -22 19 -34','#cb7338');
        for(const side of [-1,1]) local(c,0,0,0,()=>{
          line(c,'M30 -14L43 -18M34 -8L46 -11','#d88038',3);
          ellipse(c,22,5,10,7,wash(c,22,5,10,'#f68669aa','#ff927300'));
          line(c,'M19 6l2 -3M24 6l2 -3','#df9270',.85);
        },side,1);
        c.translate(-46,-36);grain(c,random(74),420,92,75);c.restore();
        line(c,face,brown,1.65);
        for(const side of [-1,1]) local(c,side*16+look*4,-5,0,()=>{
          if(happy>.25 || blink) line(c,'M-5 1Q0 -5 5 1',dark,2.5);
          else {
            ellipse(c,0,0,3.6,4.5,dark);
            ellipse(c,-1,-1.9,1.2,1.4,'#fff6db');
          }
        });
        local(c,look*4,1,0,()=>{
          paint(c,'M-3 -2Q0 -4 3 -2Q1 3 0 2Q-2 2 -3 -2','#d98065',brown,.85);
          line(c,'M0 1C0 6 -6 7 -7 3M0 1C0 6 6 7 7 3',dark,1.5);
        });
        for(const side of [-1,1]) local(c,0,0,0,()=>{
          line(c,'M32 1Q43 -3 51 -1M32 5Q44 6 49 11',brown,1);
        },side,1);
      });
      for(const side of [-1,1]) local(c,side*21-7-(side<0?reach*16:0),35-(side<0?happy*15+reach*17:0),side*.2,()=>{
        ellipse(c,0,0,13,10,warm,brown,1.5);
        line(c,'M-5 4L-5 8M1 5L1 9','#b98a5b',1);
      });
    },scale);
  }
  Object.assign(window,{WoolArt:{random,tau,colors,ink,shade,setup,paint,line,ellipse,local,wash,shadow,grain,icon,cord,ball,peg,cat}});
})();
