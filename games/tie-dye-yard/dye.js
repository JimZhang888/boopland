// Fold one printed square back onto a unit swatch, then simulate capillary bleeding.
// All pattern coordinates live on [0,1] x [0,1] in the tying view, independent of pixels.
(function(root,make){
 const api=make();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.Dye=api;
})(globalThis,function(){
 'use strict';
 const palette=['#315784','#c15355','#e39c36','#17877d','#744b88','#ac657c','#629348','#446eaf'];
 const paper=[253,245,222];
 const dyes=palette.map(c=>paper.map((v,i)=>Math.log(v/parseInt(c.slice(1+i*2,3+i*2),16))));
 const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x;
 const wave=x=>Math.abs((x+20)%2-1);
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const tau=Math.PI*2;
 function foldXY(id,x,y){
   const a=x*2-1,b=y*2-1;
   if(id===0)return [Math.abs(a),Math.abs(b)];
   if(id===1)return [wave(4*x),y];
   if(id===2)return [Math.abs(x+y-1),Math.abs(x-y)];
   if(id===3)return [wave(4*x),wave(4*y)];
   const d=Math.hypot(a,b),angle=Math.atan2(b,a);
   if(id===4)return [wave(angle*8/tau),d/Math.SQRT2];
   if(id===5)return [wave(angle*12/tau+1.85*d),d/Math.SQRT2];
   return [x,y];
 }
 // Only allow pigment centres which have a preimage on the unfolded square.
 function inside(f,u,v){
   if(u<0||u>1||v<0||v>1)return false;
   if(f===2)return u+v<=1+1e-9;
   if(v<=Math.SQRT1_2||f!==4&&f!==5)return true;
   const d=v*Math.SQRT2;
   if(f===4)return d*Math.cos((1-u)*tau/8)<=1+1e-9;
   for(const sign of [-1,1])for(let sector=0;sector<3;sector++){
     const a=(sign*(1-u)-1.85*d+sector*2)*tau/12;
     if(d*Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)))<=1+1e-9)return true;
   }
   return false;
 }
 function place(f,x,y,snap){
   x=clamp(x);y=clamp(y);
   if(snap){
     let best,dist=Infinity;
     for(const u of [.2,.5,.8])for(const v of [.2,.5,.8]){
       const a=(x-u)**2+(y-v)**2;
       if(a<dist&&inside(f,u,v)){dist=a;best={x:u,y:v}}
     }
     return best;
   }
   if(f===2&&x+y>1){const a=(x+y-1)/2; x-=a;y-=a}
   while(!inside(f,x,y)&&y>0)y=Math.max(0,y-.002);
   return {x,y};
 }
 // Stock solutions and free designs use the same data.
 // base is the dip bath (-1 for unbleached linen), ties are {x,y,r}, drops add a color field c.
 function valid(d){
   return !!d&&Number.isInteger(d.fold)&&d.fold>=0&&d.fold<=6&&
    Number.isInteger(d.base)&&d.base>=-1&&d.base<palette.length&&
    ['ties','drops'].every(k=>Array.isArray(d[k])&&d[k].length<=20&&d[k].every(p=>p&&
     [p.x,p.y,p.r].every(Number.isFinite)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1&&
     p.r>=.03&&p.r<=1&&(k==='ties'||Number.isInteger(p.c)&&!!palette[p.c])));
 }
 function dyeAt(d,u,v,noise){
   let m=1;
   for(const tie of d.ties){
     const x=u-tie.x,y=v-tie.y;
     if(x*x+y*y>4*tie.r*tie.r)continue;
     const radius=Math.sqrt(x*x+y*y)/tie.r;
     const angle=Math.atan2(y,x);
     const lobe=Math.sin(9*angle+12*radius+3*noise)*.056+Math.cos(angle*5)*.07;
     const edge=radius+lobe+.18*noise;
     // The bound cotton resists the bath most along the cord. Pigment pools on its edge.
     m*=.085+.16*(1-smooth((edge-.35)/.3))+.91*smooth((edge-.77)/.39)+.18*Math.exp(-((edge-1.24)**2)*70);
   }
   const rgb=d.base<0?[0,0,0]:dyes[d.base].slice();
   let sum=0;
   for(const dot of d.drops){
     const dx=u-dot.x,dy=v-dot.y;
     const z=(dx*dx+dy*dy)/(dot.r*dot.r);
     if(z>3.5)continue;
     const amount=1-smooth((z-.07)*.62+noise*.16);
     const c=dyes[dot.c];
     sum+=amount;
     for(let i=0;i<3;i++)rgb[i]+=amount*c[i]*1.22;
   }
   const k=m*(1+.14*noise)/(1+sum*(d.base<0?.19:.71));
   return paper.map((channel,i)=>clamp(channel*Math.exp(-k*rgb[i]),0,255));
 }
 function render(d,n=256,folded=false,texture=true,start=0,end=n){
   if(!valid(d)||!Number.isInteger(n)||n<1||n>2500)throw new RangeError('cloth');
   const data=new Uint8ClampedArray(n*(end-start)*4);
   for(let j=start;j<end;j++){
    let state=Math.imul(23+j,747796405)>>>0;
    for(let i=0;i<n;i++){
    const x=(i+.5)/n,y=(j+.5)/n;
    const [u,v]=folded?[x,y]:foldXY(d.fold,x,y);
    if(folded&&!inside(d.fold,u,v))continue;
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    const g=state/4294967296-.5;
    const noise=texture?.21*Math.sin(49*u+15*v)+.13*Math.sin(97*v-75*u)+.11*Math.cos(215*u+62*v)+.33*g+.13*Math.cos(25*y+10*x):0;
    const rgb=dyeAt(d,u,v,noise);
    const weave=texture?(Math.sin(i*2.7+.7*Math.sin(y*20))+Math.sin(j*2.7))*3+g*10+noise*5:0;
    const idx=((j-start)*n+i)*4;
    for(let k=0;k<3;k++)data[idx+k]=rgb[k]+weave;
    data[idx+3]=255;
    }
   }
   return data;
 }
 // Compare the unfolded cloth against the design, balancing blank and decorated areas.
 function grade(d,goal){
   const a=render(d,44,false,false),b=render(goal,44,false,false);
   let delta=0,contrast=0,pattern=0;
   const plain=dyeAt({...goal,ties:[],drops:[]},.5,.5,0);
   let mx=0,fail=0;
   for(let i=0;i<a.length;i+=4){
    let e=0;
    for(let k=0;k<3;k++){
     e+=Math.max(0,Math.abs(a[i+k]-b[i+k])-4);
     contrast+=Math.abs(paper[k]-b[i+k]);
     pattern+=Math.abs(plain[k]-b[i+k]);
    }
    delta+=e;
    if(e>mx){mx=e;fail=i/4}
   }
   const same=d.fold===goal.fold,base=d.base===goal.base;
   const penalty=58*delta/Math.max(contrast*.8,44*44*105)+36*delta/Math.max(pattern,1);
   const value=Math.round(clamp(100-penalty-(same?0:23)-(base?0:16),0,100));
   return {value,stars:value>=94?3:value>=84?2:value>=72?1:0,same,base,worst:[(fail%44+.5)/44,(Math.floor(fail/44)+.5)/44]};
 }
 function recipe(n,day=0){
   if(!Number.isInteger(n)||n<0||n>=36)throw RangeError('recipe');
   const chapter=Math.floor(n/6);
   let s=(Math.imul(n+day*713+9,194773))>>>0;
   const roll=b=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor((s/4294967296)*b)};
   const fold=day?roll(6):[0,1,3,2,4,5][chapter];
   const base=n===0?0:roll(8);
   const count=1+(n%6>=3?1:0)+(chapter>2?1:0);
   const grid=[.2,.5,.8].flatMap(x=>[.2,.5,.8].map(y=>({x,y}))).filter(p=>fold===2?p.x+p.y<=1:fold<4||p.y<=.69);
   const ties=[],drops=[];
   if(n===0)return {fold:0,base:0,ties:[{x:.5,y:.5,r:.23}],drops:[]};
   const pick=()=>grid.splice(roll(grid.length),1)[0];
   for(let j=0;j<count;j++)ties.push({...pick(),r:[.13,.23,.32][roll(chapter?3:2)]});
   const num=(n%6>=2?1:0)+(chapter>0?1:0)+(chapter>3?1:0);
   for(let j=0;j<num;j++)drops.push({...pick(),r:[.28,.45][roll(2)],c:(base+1+roll(7))%8});
   return {fold,base,ties,drops};
 }
 const blank=()=>({fold:0,base:-1,ties:[],drops:[]});
 const equal=(p,q)=>p.x===q.x&&p.y===q.y;
 const radii={tie:[.13,.23,.32],drop:[.28,.45]};
 // A brush stroke is made of ordinary drops. Each can be moved or lifted
 // later. Keep the whole stroke within the fold and the 20-drop limit.
 function trail(d,from,to,r,c,snap=false){
   const distance=Math.hypot(to.x-from.x,to.y-from.y);
   const intervals=distance<.05?0:Math.ceil(distance/(r*.34));
   const drops=d.drops.slice();
   for(let i=0;i<=intervals;i++){
     const t=intervals?i/intervals:1;
     const p=place(d.fold,from.x+(to.x-from.x)*t,from.y+(to.y-from.y)*t,snap);
     if(drops.some(q=>equal(q,p)))continue;
     if(drops.length>=20)return null;
     drops.push({...p,r:r*(intervals?1-.7*t:1),c});
   }
   return {...d,drops};
 }
 function refold(d,fold){
   const result={...d,fold};
   for(const k of ['ties','drops']){
     result[k]=[];
     for(const point of d[k]){
       const p={...point,...place(fold,point.x,point.y,false)};
       const i=result[k].findIndex(q=>equal(p,q));
       if(i===-1)result[k].push(p);
       else result[k][i]=p;
     }
   }
   return result;
 }
 function guide(d,goal){
   if(goal.fold!==d.fold)return {tool:'fold',id:goal.fold};
   for(const [k,tool] of [['ties','tie'],['drops','drop']]){
     if(k==='drops'&&goal.base!==d.base)return {tool:'dip',id:goal.base};
     const extra=d[k].find(p=>!goal[k].some(q=>equal(p,q)));
     if(extra)return {tool:'erase',p:extra,k};
     const missing=goal[k].find(p=>!d[k].some(q=>equal(p,q)&&p.r===q.r&&p.c===q.c));
     if(missing)return {tool,p:missing};
   }
   return {tool:'ready'};
 }
 return {palette,foldXY,inside,place,render,grade,recipe,valid,total:36,blank,radii,refold,guide,equal,trail};
});
