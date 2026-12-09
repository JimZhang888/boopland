(function(root){'use strict';
const E=typeof module!=='undefined'?require('./engine.js'):root.TwinEngine;
const r=E.rect;
function room(type,variant=0){let l={type,variant,start:[95,423],solids:[r(-30,-40,30,620),r(900,-40,30,620)],surfaces:[],boxes:[],plates:[],hazards:[],goal:r(824,394,48,66)};
const solid=(x,y,w,h)=>{l.solids.push(r(x,y,w,h));return l.solids.length-1;};
const surface=(solid,x,y,len,nx,ny)=>l.surfaces.push({solid,x,y,len,n:{x:nx,y:ny}});
if(type==='link'){
 const f=solid(0,460,900,45),mid=solid(410,100,32,360);surface(mid,410,300,320,-1,0);surface(mid,442,300,320,1,0);surface(f,200,460,330,0,-1);surface(f,680,460,390,0,-1);
 if(variant===1){l.boxes=[[180,440]];l.plates=[{x:730,y:460,w:60}];l.gate=r(795,330,18,130);}
 if(variant===2){l.boxes=[[175,440],[255,440]];l.plates=[{x:660,y:460,w:55},{x:748,y:460,w:55}];l.gate=r(800,330,18,130);}
 if(variant===3){l.goal=r(807,230,55,66);const ledge=solid(700,296,200,164);surface(ledge,700,378,144,-1,0);surface(ledge,800,296,180,0,-1);}
 if(variant===4){l.start=[95,250];const top=solid(0,285,280,25);surface(top,140,285,250,0,-1);l.boxes=[[185,265]];l.plates=[{x:738,y:460,w:60}];l.gate=r(795,330,18,130);}
 if(variant===5){l.start=[100,423];l.goal=r(824,214,48,66);const plat=solid(650,280,250,180);surface(plat,780,280,220,0,-1);surface(plat,650,370,160,-1,0);l.boxes=[[185,440]];l.plates=[{x:740,y:280,w:65}];l.gate=r(800,150,18,130);}
}else if(type==='fling'){
 // A left balcony, a deep paper well, and a separated landing shelf.
 l.start=[92,133];const start=solid(0,170,210,24),floor=solid(0,460,360,40),wall=solid(340,140,25,320),end=solid(630,340,270,160);
 surface(floor,175,460,310,0,-1);surface(wall,365,300,320,1,0);surface(start,105,170,180,0,-1);l.goal=r(824,274,48,66);
 if(variant===1){l.solids[end]=r(660,315,240,185);l.goal=r(824,249,48,66);}
 if(variant===2){l.solids[end]=r(600,320,300,180);l.goal=r(824,254,48,66);l.boxes=[[105,145]];l.plates=[{x:745,y:320,w:70}];l.gate=r(800,190,18,130);}
 if(variant===3){const shelf=solid(470,125,210,22);surface(shelf,575,147,180,0,1);l.solids[end]=r(690,340,210,160);l.goal=r(824,274,48,66);}
 if(variant===4){l.start=[92,93];l.solids[start]=r(0,130,210,24);l.surfaces[2].y=130;l.solids[end]=r(710,300,190,200);l.goal=r(824,234,48,66);surface(end,800,300,170,0,-1);}
 if(variant===5){l.start=[92,93];l.solids[start]=r(0,130,210,24);l.surfaces[2].y=130;l.solids[end]=r(660,310,240,190);l.goal=r(824,244,48,66);l.boxes=[[138,110]];l.plates=[{x:740,y:310,w:75}];l.gate=r(800,180,18,130);}
}else{
 const floor=solid(0,460,900,40),a=solid(320,100,30,360),b=solid(620,170,30,290);surface(floor,145,460,250,0,-1);surface(floor,480,460,230,0,-1);surface(floor,780,460,220,0,-1);surface(a,320,300,320,-1,0);surface(a,350,300,320,1,0);surface(b,620,315,290,-1,0);surface(b,650,315,290,1,0);
 l.boxes=[[175,440]];l.plates=[{x:745,y:460,w:65}];l.gate=r(800,330,18,130);
 if(variant===1){l.boxes=[[175,440],[225,440]];l.plates=[{x:710,y:460,w:52},{x:765,y:460,w:52}];}
 if(variant===2){l.start=[90,163];const ledge=solid(0,200,210,20);surface(ledge,105,200,180,0,-1);l.boxes=[[140,180]];l.solids[b]=r(620,270,30,190);l.surfaces[5]={solid:b,x:620,y:365,len:190,n:{x:-1,y:0}};l.surfaces[6]={solid:b,x:650,y:365,len:190,n:{x:1,y:0}};}
 if(variant===3){l.goal=r(825,254,48,66);const high=solid(690,320,210,140);surface(high,795,320,210,0,-1);l.plates=[{x:745,y:320,w:65}];l.gate=r(800,190,18,130);}
 if(variant===4){l.boxes=[[175,440],[225,440]];l.plates=[{x:485,y:460,w:65},{x:745,y:460,w:65}];}
 if(variant===5){l.start=[90,123];const ledge=solid(0,160,210,20);surface(ledge,105,160,180,0,-1);l.boxes=[[140,140],[180,140]];l.plates=[{x:710,y:460,w:52},{x:765,y:460,w:52}];l.goal=r(824,394,48,66);}
}
return l;}
const levels=[];for(const type of ['link','fling','relay'])for(let v=0;v<6;v++){const l=room(type,v);l.id=levels.length;l.chapter=Math.floor(l.id/6);levels.push(l);}
if(typeof module!=='undefined')module.exports=levels;root.TwinLevels=levels;
})(typeof window!=='undefined'?window:globalThis);



