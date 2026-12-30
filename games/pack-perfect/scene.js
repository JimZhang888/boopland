const TravelScene=(()=>{
  'use strict';
  const {turn,mul}=Packing;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const defaultA=.445, defaultE=.765;
  function grain(){
    const c=document.createElement('canvas');
    c.width=c.height=184;
    const ctx=c.getContext('2d'), data=ctx.createImageData(184,184);
    let seed=483975;
    for(let i=0;i<data.data.length;i+=4){
      seed=Math.imul(seed,1664525)+1013904223|0;
      const v=(seed>>>24)*.84+40;
      data.data.set([v,v,v,255],i);
    }
    ctx.putImageData(data,0,0);
    return c;
  }
  class View{
    constructor(canvas){
      this.canvas=canvas;
      this.ctx=canvas.getContext('2d');
      this.r=new Paper3D.Renderer();
      this.home();
    }
    home(){
      this.angle=defaultA;this.elev=defaultE;
    }
    get flat(){return this.elev>1.54}
    project(x,y,z){
      const [u,v]=this.r.project(x-this.L.w/2,y-this.L.d/2,z);
      return [u/this.scale,v/this.scale];
    }
    point(px,py,h){
      const {cam,k,cx,cy}=this.r, a=(px*this.scale-cx)/k, b=((py*this.scale-cy)/k-cam[5]*h)/cam[8];
      return [this.L.w/2+a*cam[0]-b*cam[1],this.L.d/2+a*cam[1]+b*cam[0]];
    }
    hit(px,py){return this.r.pick(px*this.scale,py*this.scale)}
    target(px,py,b){
      // Intersect visible horizontal cell faces from the top layer down.
      const {w,d,h}=this.L;
      for(let z=h;z>=0;z--){
        const [x,y]=this.point(px,py,z);
        if(x>=0&&y>=0&&x<w&&y<d&&b.top[Math.floor(x)+Math.floor(y)*w]===z)return [x,y];
      }
      const [x,y]=this.point(px,py,0);
      return [clamp(x,0,w),clamp(y,0,d)];
    }
    paint(L,placed,selected,opts={}){
      this.L=L;
      const {w,d,h,items}=L, {canvas,r,ctx:c,angle:a,elev:e}=this;
      const {fast=false,lid=0,spin,fall,cover=false,focus=-1}=opts;
      const W=cover?opts.width:canvas.clientWidth,H=cover?opts.height:canvas.clientHeight;
      if(!W||!H) return;
      // Keep a larger buffer at rest. Screen coordinates stay in CSS pixels.
      const quality=cover?1:Math.min(2,Math.max(1.55,devicePixelRatio||1),Math.sqrt(1140000/(W*H)));
      const scale=this.scale=fast?Math.min(1.22,Math.sqrt(152000/(W*H))):quality;
      const rw=Math.round(W*scale),rh=Math.round(H*scale);
      if(canvas.width!==rw||canvas.height!==rh){canvas.width=rw;canvas.height=rh}
      c.setTransform(scale,0,0,scale,0,0);
      c.clearRect(0,0,W,H);
      const U=Math.abs(Math.cos(a)),V=Math.abs(Math.sin(a)),sa=Math.sin(e),ca=Math.cos(e);
      const lift=cover?1.32:.66;
      const shape=selected?items[selected.id].shapes[selected.r]:null;
      const height=shape?Math.max(h,shape.h+selected.z):h;
      const boundW=Math.max(w+.6,shape?.w||0), boundD=Math.max(d+.66,2*(shape?.d||0)-d+.15);
      const spanX=U*boundW+V*boundD,spanY=(V*boundW+U*boundD+.19)*sa;
      const baseH=spanY+ca*(height+lift+.42);
      let k=Math.min(W/(spanX+.32+(cover?0:.15*V**5)),H/(baseH+.38));
      if(!cover) k=Math.min(k,190);
      // Leave room for the protruding handle, especially in plan view.
      const xOffset=cover?Math.sin(a)*.033:Math.sin(a)**5*.205;
      const yOffset=cover?.052:Math.cos(a)**5*.178;
      const cx=W*.5+xOffset*k,cy=H*(cover?.46:.5)+(ca*(height+lift-.44)*.5-yOffset*sa)*k;
      r.begin(rw,rh,a,e,k*scale,cx*scale,cy*scale);
      if(cover){
        c.fillStyle='#fcf2df';c.fillRect(0,0,W,H);
      }
      this.unit=k;
      this.shadow(w,d);
      const sx=Math.sin(a)>.025?1:-1,sy=Math.cos(a)>.025?1:-1;
      r.add(Atelier.suitcase(L,sx,sy,lid>0),1);
      const put=(p,lift=0,motion=null)=>{
        const item=items[p.id],s=item.shapes[p.r];
        const x=p.x+s.w*.5-w*.5,y=p.y+s.d*.5-d*.5;
        const z=lift+p.z+s.h*.5;
        const m=motion?mul(turn(motion.axis,(motion.t-1)*Math.PI/2),s.m):s.m;
        r.add(Atelier.item(item.key),p.id+2,x,y,z,m);
      };
      for(const p of placed) put(p,fall?.id===p.id?lift*fall.t:0);
      if(lid)r.add(Atelier.lid(L),20,0,0,h+(1-lid)*.96);
      if(selected) {
        this.marker(selected,shape,cover);
        put(selected,lift,spin);
      }
      c.drawImage(r.finish(fast,focus<0?0:focus+2),0,0,W,H);
      if(this.flat&&h>1&&!lid&&focus<0&&placed.length&&!fall)this.heights(placed);
      if(!this.flat&&L.pickup.length&&!lid&&!fall)this.pickupLabels(placed,focus);
      if(selected)this.guide(selected,shape,lift,cover);
      if(focus>=0){
        const p=placed.find(x=>x.id===focus);
        if(p){
          const s=L.items[p.id].shapes[p.r];
          // Reveal even a fully occluded object while its list card is inspected.
          c.save();
          // Keep the pile visible when its base is selected for a group move.
          c.globalAlpha=Packing.blocked(L,placed,focus)?.42:.84;
          r.z.fill(-1e5);r.tag.fill(0);
          put(p);
          const layer=r.finish(fast);
          c.shadowColor='#33634b';c.shadowBlur=4*scale;c.drawImage(layer,0,0,W,H);
          c.restore();
          const [x,y]=this.project(p.x+s.w*.5,p.y+s.d*.5,p.z+s.h*.75);
          this.chevron(x,y,'#285b42',-1);
        }
      }
    }
    pickupLabels(placed,focus){
      const c=this.ctx,k=this.unit,r=clamp(.14*k,7,12);
      // Match the numbered tray card to the visible part of a packed item.
      // Skip hidden surfaces, especially when two models share a silhouette.
      for(const p of placed){
        const a=this.L.items[p.id];
        if(!a.rank||focus>=0&&focus!==p.id)continue;
        const choices=[];
        for(const [x,y,z] of a.shapes[p.r].cells){
          const [u,v]=this.project(p.x+x+.5,p.y+y+.5,p.z+z+.64);
          const fits=[[0,0],[1,0],[-1,0],[0,1],[0,-1]].every(([dx,dy])=>
            this.hit(u+r*dx,v+r*dy)===p.id+2);
          if(fits)choices.push([u,v]);
        }
        if(!choices.length)continue;
        const [u,v]=choices.sort((x,y)=>x[1]-y[1])[0];
        c.save();c.fillStyle='#844569';c.lineWidth=1.5;c.strokeStyle='#fff7dc';
        c.beginPath();c.arc(u,v,r,0,2*Math.PI);c.fill();c.stroke();
        c.font='bold '+Math.round(1.35*r)+'px "Segoe UI",sans-serif';
        c.fillStyle='white';c.textAlign='center';c.textBaseline='middle';
        c.fillText(a.rank,u,v);c.restore();
      }
    }
    heights(placed){
      const c=this.ctx,k=this.unit,{w,d,h}=this.L;
      const {top}=Packing.board(this.L,placed);
      const radius=clamp(.121*k,7,13);
      c.save();c.font='bold '+Math.round(radius*1.4)+'px "Segoe UI",sans-serif';
      c.textBaseline='middle';c.textAlign='center';c.lineWidth=1;
      for(let y=0;y<d;y++)for(let x=0;x<w;x++){
        const n=top[x+y*w];if(!n)continue;
        const [u,v]=this.project(x+.23,y+.22,n);
        c.beginPath();c.arc(u,v,radius,0,Math.PI*2);
        c.fillStyle=n===h?'#5a4d3e':'#32644f';c.fill();
        c.strokeStyle='#fff4d7';c.stroke();
        c.fillStyle='#fffdf3';c.fillText(n,u,v+.5);
      }
      c.restore();
    }
    shadow(w,d){
      const c=this.ctx,k=this.unit;
      const [x,y]=this.project(0,0,-.34);
      const m=this.r.cam;
      c.save();
      c.setTransform(...[m[0],m[3],m[1],m[4],x-.08*k,y+.037*k].map(a=>a*this.scale));
      for(let i=12;i>=0;i--){
        const pad=(.16+i*.025)*k;
        c.beginPath();c.roundRect(-pad,-pad,w*k+pad*2,d*k+pad*2,pad+.1*k);
        c.fillStyle='rgba(121,78,37,'+(.003+(12-i)*.003)+')';c.fill();
      }
      c.restore();
    }
    marker(p,s,cover){
      const {w,d,h}=this.L, r=this.r;
      const bad=!!p.error;
      const mat=bad?'f0ac91':'b3d595',stripe=bad?'bd5438':'477652';
      const key=mat;
      this.marks??={};
      this.marks[key]??=Paper3D.mesh(({box})=>{
        box(0,0,0,.93,.93,.022,mat);
        for(let i=-2;i<=2;i++)for(const a of [-1,1]){
          box(.416*a,i*.16,.014,.029,.102,.011,stripe);
          box(i*.16,.416*a,.014,.102,.029,.011,stripe);
        }
      });
      for(const [u,v,t] of s.foot){
        const z=Math.min(h,p.z+t);
        r.add(this.marks[key],21,p.x+u+.5-w/2,p.y+v+.5-d/2,z+.034);
      }
    }
    chevron(x,y,color,dir=1,multiplier=1){
      const c=this.ctx,k=clamp(this.unit*.14,8,23)*multiplier;
      c.save();c.translate(x,y);c.scale(k,k*dir);
      c.beginPath();c.moveTo(-.32,-.93);c.lineTo(.32,-.93);c.lineTo(.32,-.25);c.lineTo(.85,-.25);c.lineTo(0,.61);c.lineTo(-.85,-.25);c.lineTo(-.32,-.25);c.closePath();
      c.strokeStyle='#fff5d8';c.lineJoin='round';c.lineWidth=.32;c.stroke();
      c.fillStyle=color;c.fill();c.restore();
    }
    guide(p,s,lift,cover){
      const c=this.ctx, k=this.unit;
      const color=p.error?'#ac4025':'#386849';
      const z=p.z;
      let best=null;
      // Pick the foremost exposed supporting square for the drop arrow.
      for(const [u,v,t] of s.foot){
        const [x,y]=this.project(p.x+u+.5,p.y+v+.5,z+t+.055);
        if(!best||best[1]<y)best=[x,y];
      }
      const badge=(x,y)=>{
        if(!p.error){this.chevron(x,y,color);return}
        const r=clamp(k*.115,8,17);
        c.save();c.beginPath();c.arc(x,y,r,0,Math.PI*2);
        c.fillStyle=color;c.fill();c.lineWidth=2;c.strokeStyle='#fff5e0';c.stroke();
        c.beginPath();c.lineCap='round';c.lineWidth=Math.max(r*.21,2);
        for(const sign of [-1,1]){
          c.moveTo(x-sign*r*.4,y-r*.4);c.lineTo(x+sign*r*.4,y+r*.4);
        }
        c.stroke();c.restore();
      };
      if(this.elev>1.31){
        // The suspended model covers its own footprint in plan view.
        // Trace only exposed edges, keeping concave shapes legible.
        c.save();c.lineWidth=clamp(k*.027,1.8,4);c.strokeStyle=color;
        c.setLineDash([k*.082,k*.042]);c.lineCap='round';
        for(const [u,v,t] of s.foot){
          for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]){
            if(s.foot.some(([x,y])=>x===u+i&&y===v+j))continue;
            const x=p.x+u+.5+i*.48,y=p.y+v+.5+j*.48;
            c.beginPath();c.moveTo(...this.project(x+j*.46,y+i*.46,z+t+lift));
            c.lineTo(...this.project(x-j*.46,y-i*.46,z+t+lift));c.stroke();
          }
        }
        c.restore();badge(...this.project(p.x+s.foot[0][0]+.5,p.y+s.foot[0][1]+.5,z+s.h+lift));return;
      }
      const [x,y]=best;
      c.save();c.lineCap='round';c.strokeStyle=color;c.lineWidth=Math.max(1,k*.011);c.setLineDash([k*.036,k*.057]);
      for(const [u,v,t] of s.foot){
        for(const sign of [-1,1]){
          if(cover&&s.foot.some(cell=>cell[0]===u+sign&&cell[1]===v))continue;
          const U=p.x+u+.5+sign*.408,V=p.y+v+.5+Math.sign(Math.cos(this.angle))*.398;
          const [ax,ay]=this.project(U,V,z+t+.065);
          if(this.hit(ax,ay)!==21)continue;
          c.beginPath();c.moveTo(ax,ay);c.lineTo(ax,ay-lift*Math.cos(this.elev)*k*.85);c.stroke();
        }
      }
      c.restore();
      if(cover)this.chevron(x-.13*k,y-k*.255,color,1,3);
      else badge(x,y-k*.022);
    }
  }
  return {View,grain};
})();
