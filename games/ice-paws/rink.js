const Rinks = (() => {
  'use strict';
  const {path,line,oval,wash,at,fish,sparkle,ink,cream,blue,red}=IceArt;
  const W=420,H=680,X=20,Y=38,R=54;
  const layouts=[
    {goal:78, pins:[],jets:[]},
    {goal:78, pins:[88,332],jets:[]},
    {goal:78, pins:[],jets:[72,348]},
    {goal:68, pins:[130,290],jets:[58,362]}
  ];
  function net(c,g,top) {
    const col=top?red:blue;
    c.save();
    const cord=path(c,'M-'+g+' 0 l10 -23 Q-'+(g-12)+' -30 -'+(g-20)+' -30 H'+(g-20)+' Q'+(g-12)+' -30 '+(g-10)+' -20 L'+g+' 0Z',top?'#fbdfce':'#cee2da',col,2);
    c.clip(cord);
    for(let i=-g-28;i<g+35;i+=11){
      line(c,'M'+i+' 0 l29 -31 M'+i+' 0 l-29 -31','#9478657a',.9);
    }
    c.restore();
    line(c,'M-'+g+' 0 l10 -23 Q-'+(g-12)+' -30 -'+(g-20)+' -30 H'+(g-20)+' Q'+(g-12)+' -30 '+(g-10)+' -23 L'+g+' 0',ink,6);
    line(c,'M-'+g+' 0 l10 -23 Q-'+(g-12)+' -30 -'+(g-20)+' -30 H'+(g-20)+' Q'+(g-12)+' -30 '+(g-10)+' -23 L'+g+' 0',col,4);
    line(c,'M-'+(g-14)+' -29 H-7','#ffffff90',1.4);
    line(c,'M-'+g+' 0 H'+g,col,2);
    for(let s of [-1,1]){
      oval(c,g*s,0,5.1,5.1,col,ink,1);
      oval(c,g*s-1,-1,2.1,2.1,cream,null);
    }
  }
  function flake(c,x,y,r,col){
    for(let a=0;a<6;a++) at(c,x,y,a*Math.PI/3,r,()=>line(c,'M0 0 L0 10 M-3 5 L0 7 L3 5',col,1.2));
  }
  function draw(c,index) {
    const rnd=IceArt.seeded(117),l=layouts[index],g=l.goal;
    const wood='#88745f',glaze=['#d9edec','#ece9d6','#d7e9f3','#e2e1ed'][index];
    const rim=(pad,dy,fill,col,w=1.5)=>{
      const p=new Path2D();p.roundRect(X-pad,Y-pad+dy,W-X*2+2*pad,H-Y*2+2*pad,R+pad);
      return path(c,p,fill,col,w);
    };
    rim(15,4,'#83604325',null);
    rim(13,3,'#d8ad80',wood);rim(13,0,'#f4d9af',wood);
    rim(10,0,null,'#fff0c9',2.5);rim(4,1,'#b69c7d','#bb936a',1);
    for(let side=0;side<=1;side++){
      at(c,210,340,side*Math.PI,1,()=>{
        for(let y=-249;y<249;y+=83){
          line(c,'M-203 '+y+' l10 2',wood,.8);
          oval(c,-197,y+7,1.4,1.4,'#b29475',wood,.6);
          line(c,'M-200 '+(y+12)+' q2 35 0 58 M-195 '+(y+15)+' l-.8 36','#b586505a',.8);
        }
        for(let y of [-163,0,163])path(c,'M-203 '+(y-7)+' h13 v14 h-13Z',y===0?'#d5a16c':(y>0)!==!!side?blue:red,wood,1);
      });
    }
    c.save();
    c.clip(rim(0,0,wash(c,Y,H-Y,glaze,'#f3f8ed',glaze),'#806e5d'));
    rim(-2,2,null,'#62898a26',9);rim(-3,1,null,'#73989830',1.2);
    for(let i=0;i<135;i++){
      const x=rnd()*W,y=rnd()*H;
      line(c,'M'+x+' '+y+' l-78 32',i%3?'#ffffff52':'#81ada618',rnd()*2);
    }
    for(let i=0;i<13;i++){
      const x=rnd()*W,y=rnd()*H;
      line(c,'M'+x+' '+y+' q-90 110 -205 55',i%2?'#89b8b326':'#ffffff7a',1.3);
    }
    for(let k=0;k<2;k++){
      at(c,210,340,k*Math.PI,1,()=>{
        const col=k?'#338a8888':'#db735988';
        line(c,'M-191 -163 H191','#87babc80',3.5);
        path(c,'M-'+g+' -302 C-'+g+' -199 '+g+' -199 '+g+' -302',k?'#7fbfb739':'#f9b18d3d',col,2);
        for(let x of [-122,122]){
          oval(c,x,-206,40,40,null,col,1.3);
          oval(c,x,-206,5,5,col,null);
          line(c,'M'+(x-7)+' -212 h-7 v12 h7 M'+(x+7)+' -212 h7 v12 h-7',col,1.4);
          flake(c,x*1.15,-98,.95,'#ffffff');
          sparkle(c,x*.64,-136,.52,'#fffffe','#ffffff');
        }
      });
    }
    c.setLineDash([9,6]);line(c,'M20 340 H400','#b67f6b88',2.5);c.setLineDash([]);
    oval(c,210,340,56,56,'#e6f2ed','#83b1af',1.9);
    oval(c,210,340,50,50,null,'#a5c6bf',1.15);
    at(c,210,340,-.29,2.5,()=>fish(c,'#b8d8d3','#87b6b2',.7));
    for(let s of [-1,1]){
      sparkle(c,210+s*19,340+s*23,.63,'#fafcf1','#9abfba');
      oval(c,210+s*31,340+s*13,2,2,cream,'#87b6b2',.8);
    }
    for(let x of l.jets){
      const p=new Path2D();p.roundRect(x-26,293,52,94,23);
      path(c,p,'#b8dedc','#6aa6ab',1.35);
      for(let k=0;k<2;k++)at(c,x,340,k*Math.PI,1,()=>{
        for(let y of [-26,-12])line(c,'M-13 '+y+' l13 -8 l13 8',foamColor(k),5);
      });
    }
    c.restore();
    for(let i=0;i<2;i++)at(c,210,i?642:38,i*Math.PI,1,()=>net(c,g,!i));
  }
  function foamColor(k){return k?'#fffcdf':'#fffaff'}
  return {W,H,X,Y,R,layouts,draw,net,flake};
})();