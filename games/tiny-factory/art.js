(function () {
  'use strict';
  const E = TinyFactory;
  const colors = { plain:'#ffce73', red:'#ee634b', blue:'#669ec7', yellow:'#e9ab24', green:'#86b36e' };
  const edges = { plain:'#aa6226', red:'#a23f2b', blue:'#366789', yellow:'#a4680b', green:'#4d783e' };
  const sheet = new Image();
  sheet.src = './workshop.webp';
  const sprites = ['belt','painter','hub','cutter','rotator','source','erase','factory','parcel'];
  function icon(type) {
    return '<i aria-hidden="true" class="sprite '+type+'"></i>';
  }

  // One set of quadrant paths keeps the sample and the pieces on the belt aligned.
  const quadrant = { circle:'M0 0V-23A23 23 0 0 1 23 0Z', square:'M0 0V-21H18Q21 -21 21 -18V0Z' };
  function shapeSVG(item) {
    const {shape,color,mask} = item;
    let parts = '';
    for(let i=0;i<4;i++) if(mask & (1<<i)) {
      parts += '<path d="'+quadrant[shape]+'" transform="rotate('+i*90+')"/>';
    }
    return `<svg class="sample" viewBox="-29 -29 58 58" aria-hidden="true">
      <g fill="${edges[color]}" transform="translate(0 2)">${parts}</g>
      <g fill="${colors[color]}" stroke="${edges[color]}" stroke-linejoin="round" stroke-width="1.1">${parts}</g>
      ${mask&8?'<path d="M-17 -8Q-15 -14 -10 -16" fill="none" stroke="#fff7de" stroke-width="2.8" stroke-linecap="round"/>':''}
      </svg>`;
  }
  const paths = {circle:new Path2D(quadrant.circle),square:new Path2D(quadrant.square)};
  function drawShape(ctx,item,x,y,size) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(size/46,size/46);
    const edge=edges[item.color];
    const paint=ctx.createLinearGradient(-10,-21,7,22);
    paint.addColorStop(0,'#fff5c7');
    paint.addColorStop(.24,colors[item.color]);
    paint.addColorStop(.8,colors[item.color]);
    paint.addColorStop(1,edge);
    ctx.lineWidth=1.65;
    ctx.strokeStyle=edge;
    for(const inset of [2,0]){
      ctx.save();
      ctx.translate(0,inset);
      ctx.fillStyle=inset?edge:paint;
      for(let i=0;i<4;i++){
        if(item.mask&(1<<i)){ctx.fill(paths[item.shape]);ctx.stroke(paths[item.shape]);}
        ctx.rotate(Math.PI/2);
      }
      ctx.restore();
    }
    if(item.mask&8){
      ctx.beginPath();ctx.moveTo(-16,-8);ctx.quadraticCurveTo(-15,-13,-10,-15);
      ctx.lineWidth=3;ctx.strokeStyle='#fff8dc';ctx.stroke();
    }
    ctx.restore();
  }
  function sprite(ctx,name,size,rotation=0) {
    const index=sprites.indexOf(name);
    ctx.save();
    ctx.rotate(rotation*Math.PI/2);
    ctx.drawImage(sheet,index%3*192,Math.floor(index/3)*192,192,192,-size/2,-size/2,size,size);
    ctx.restore();
  }
  function badge(ctx,dir,cell,fill) {
    ctx.save();
    ctx.rotate(dir*Math.PI/2);
    ctx.translate(cell*.37,0);
    const r=cell*.138;
    ctx.fillStyle=fill;
    ctx.strokeStyle='#fffaea';
    ctx.lineWidth=cell*.026;
    ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#fffaea';
    ctx.beginPath();ctx.moveTo(-r*.3,-r*.54);ctx.lineTo(r*.52,0);ctx.lineTo(-r*.3,r*.54);ctx.closePath();ctx.fill();
    ctx.restore();
  }
  function guide(ctx,c,dir) {
    ctx.save();
    ctx.rotate(dir*Math.PI/2);
    ctx.beginPath();
    ctx.roundRect(-c*.423,-c*.423,c*.846,c*.846,c*.16);
    ctx.fillStyle='#dfebd6a8';ctx.fill();
    ctx.strokeStyle='#87a48a';ctx.lineWidth=Math.max(1,c*.022);
    ctx.setLineDash([c*.085,c*.072]);ctx.stroke();ctx.setLineDash([]);
    ctx.strokeStyle='#72937a';ctx.lineWidth=c*.055;
    ctx.beginPath();ctx.moveTo(-c*.073,-c*.14);ctx.lineTo(c*.085,0);ctx.lineTo(-c*.073,c*.14);ctx.stroke();
    ctx.restore();
  }
  class Renderer {
    constructor(canvas,space,onReady){
      if(onReady&&!sheet.complete)sheet.addEventListener('load',onReady,{once:true});
      this.canvas=canvas;this.space=space;this.ctx=canvas.getContext('2d');
      this.base=document.createElement('canvas');
      this.resize();
    }
    resize(){
      const {width,height}=this.space.getBoundingClientRect();
      const {paddingLeft,borderLeftWidth}=getComputedStyle(this.canvas.parentElement);
      const frame=2*(parseFloat(paddingLeft)+parseFloat(borderLeftWidth));
      const w=Math.max(1,width-frame),h=Math.max(1,height-frame);
      this.vertical=h>w;
      this.cols=this.vertical?E.H:E.W;this.rows=this.vertical?E.W:E.H;
      this.cell=Math.min(w/this.cols,h/this.rows);
      this.width=this.cell*this.cols;this.height=this.cell*this.rows;
      const dpr=Math.min(Math.max(devicePixelRatio||1,1.5),2.5);
      this.base.width=this.canvas.width=Math.round(this.width*dpr);
      this.base.height=this.canvas.height=Math.round(this.height*dpr);
      this.canvas.style.width=this.width+'px';this.canvas.style.height=this.height+'px';
      for(const ctx of [this.ctx,this.base.getContext('2d')]){
        ctx.setTransform(this.canvas.width/this.width,0,0,this.canvas.height/this.height,0,0);
        ctx.lineCap=ctx.lineJoin='round';ctx.imageSmoothingQuality='high';
      }
      this.invalidate();
    }
    invalidate(){this.dirty=true;}
    point(x,y){return this.vertical?[(E.H-y-.5)*this.cell,(x+.5)*this.cell]:[(x+.5)*this.cell,(y+.5)*this.cell];}
    direction(dir){return (dir+(this.vertical?1:0))%4;}
    cellAt(clientX,clientY){
      const r=this.canvas.getBoundingClientRect(),c=Math.floor((clientX-r.left)/r.width*this.cols),row=Math.floor((clientY-r.top)/r.height*this.rows);
      if(c<0||c>=this.cols||row<0||row>=this.rows)return null;
      return this.vertical?{x:row,y:E.H-1-c}:{x:c,y:row};
    }
    tile(ctx,tile,x,y) {
      const c=this.cell,dir=this.direction(tile.dir||0);
      ctx.save();ctx.translate(...this.point(x,y));
      sprite(ctx,tile.type,c*.97,tile.type==='belt'?dir:0);
      if(tile.type!=='belt'&&tile.type!=='hub')badge(ctx,dir,c,'#574636');
      if(tile.type==='painter'){
        ctx.fillStyle=colors[tile.color];ctx.strokeStyle='#fff8ea';ctx.lineWidth=c*.03;
        ctx.beginPath();ctx.arc(-.28*c,-.28*c,.145*c,0,Math.PI*2);ctx.fill();ctx.stroke();
      }
      ctx.restore();
    }
    drawBase(state,hint) {
      const ctx=this.base.getContext('2d'),c=this.cell;
      ctx.clearRect(0,0,this.width,this.height);
      ctx.beginPath();
      for(let col=1;col<this.cols;col++){ctx.moveTo(col*c,0);ctx.lineTo(col*c,this.height);}
      for(let row=1;row<this.rows;row++){ctx.moveTo(0,row*c);ctx.lineTo(this.width,row*c);}
      ctx.lineWidth=1;ctx.strokeStyle='#af91654a';ctx.stroke();
      ctx.fillStyle='#b9a17d92';
      for(let x=1;x<this.cols;x++)for(let y=1;y<this.rows;y++){
        ctx.beginPath();ctx.arc(x*c,y*c,Math.max(.9,c*.018),0,2*Math.PI);ctx.fill();
      }
      if(!sheet.naturalWidth)return;
      state.board.forEach((tile,i)=>{if(tile)this.tile(ctx,tile,i%E.W,Math.floor(i/E.W));});
      if(hint) for(const p of E.blueprint(state.level, state.paired)){
        const tile=state.board[E.at(p.x,p.y)];
        if(tile?.type===p.type&&tile.dir===p.dir&&tile.color===p.color)continue;
        ctx.save();
        ctx.translate(...this.point(p.x,p.y));
        // Show needed replacements as well as gaps on a previous order's line.
        if(tile){
          ctx.translate(c*.13,-c*.13);ctx.scale(.80,.80);
          ctx.fillStyle='#fff9ea';ctx.beginPath();ctx.roundRect(-.47*c,-.47*c,.94*c,.94*c,c*.16);ctx.fill();
        }
        guide(ctx,c,this.direction(p.dir));
        if(p.type!=='belt'){
          ctx.globalAlpha=.78;sprite(ctx,p.type,c*.69);
          if(p.type==='painter'){
            ctx.fillStyle=colors[p.color];ctx.strokeStyle='#fff9ea';ctx.lineWidth=c*.024;
            ctx.beginPath();ctx.arc(-c*.23,-c*.23,c*.12,0,2*Math.PI);ctx.fill();ctx.stroke();
          }
          badge(ctx,this.direction(p.dir),c,'#456b52');
        }
        ctx.restore();
      }
      this.dirty=false;
    }
    draw(state,options) {
      const ctx=this.ctx,c=this.cell;
      const hover=options.hover;
      const preview=hover?[hover.x,hover.y,options.tool,options.dir,options.color].join():null;
      // The idle board only needs repainting when the preview or contents change.
      if(!this.dirty && !options.running && !options.effects.length && !this.animated && preview===this.preview)return;
      this.preview=preview;
      this.animated=options.running||options.effects.length>0;
      if(this.dirty)this.drawBase(state,options.hint);
      ctx.clearRect(0,0,this.width,this.height);
      ctx.drawImage(this.base,0,0,this.width,this.height);
      if(!sheet.naturalWidth)return;
      for(const row of [1,5]){
        const index=E.at(0,row);
        if(!state.slots[index]){
          const [x,y]=this.point(0,row);
          drawShape(ctx,{shape:state.board[index].shape,color:'plain',mask:15},x,y-c*.02,c*.52);
        }
      }
      state.slots.forEach((slot,i)=>{
        if(!slot)return;
        const tile=state.board[i],[x,y]=this.point(i%E.W,Math.floor(i/E.W));
        const source=tile.type==='source';
        const p=slot.progress;
        const d=source||p>.5?tile.dir:slot.from;
        const [dx,dy]=E.DIRS[this.direction(d)];
        // Hold a blocked piece on its own tile, away from the neighboring cell.
        const [tx,ty]=E.DIRS[tile.dir];
        const nx=i%E.W+tx,ny=Math.floor(i/E.W)+ty;
        const next=nx>=0&&nx<E.W&&ny>=0&&ny<E.H?state.board[E.at(nx,ny)]:null;
        const blocked=!next||next.type==='source'||(next.type!=='hub'&&next.dir===(tile.dir+2)%4);
        const travel=blocked?(source?0:.16):.5;
        const offset=(source?p*travel:p<.5?.5-p:(2*p-1)*travel)*c;
        drawShape(ctx,slot.item,x+dx*offset,y+dy*offset,c*.52);
      });
      for(const effect of options.effects){
        const [x,y]=this.point(10,3);
        ctx.save();ctx.globalAlpha=Math.max(0,effect.life);ctx.strokeStyle=effect.good?'#719951':'#b84d37';
        ctx.lineWidth=c*.05;ctx.beginPath();ctx.arc(x,y,c*(.36+(1-effect.life)*.42),0,Math.PI*2);ctx.stroke();ctx.restore();
      }
      if(options.hover){
        const {x,y}=options.hover,[px,py]=this.point(x,y),erase=options.tool==='erase';
        ctx.save();
        if(!E.fixed(E.at(x,y))){
          ctx.globalAlpha=.72;this.tile(ctx,{type:options.tool,dir:options.dir,color:options.color},x,y);ctx.globalAlpha=1;
        }
        ctx.strokeStyle=erase?'#ca593c':'#48795b';ctx.lineWidth=2;
        ctx.beginPath();ctx.roundRect(px-c/2+1,py-c/2+1,c-2,c-2,c*.15);ctx.stroke();
        ctx.restore();
      }
    }
  }
  window.FactoryArt={colors,icon,shapeSVG,Renderer};
})();
