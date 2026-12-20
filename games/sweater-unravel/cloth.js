(() => {
  'use strict';
  if (!window.WoolArt) return; // The shared loader handles a failed dependency.
  const {colors,shade,random,setup,paint,line,ellipse,local,shadow,icon,cord}=WoolArt;
  const texture = new Map();
  // Knit a stockinette V from two overlapping, tapered strands. Directional
  // pencil marks stay fixed on the yarn as the fabric is pulled and settles.
  function stitch(col,variant,rib) {
    const key=col+variant+rib;
    if(texture.has(key)) return texture.get(key);
    const tile=document.createElement('canvas');
    tile.width=42;tile.height=62;
    const c=tile.getContext('2d'),rng=random(338+variant*147);
    c.scale(3,3);c.translate(7,8);setup(c);
    for(const side of [-1,1]) local(c,0,0,(rng()-.5)*.09,()=>{
      const p=rib?'M0 10Q-5 7 -5 -4Q-4 -9 -1 -5Q2 -2 0 10Z':'M.6 9C-3 8 -6 1 -5 -5C-2 -6 2 1 .6 9Z';
      const g=c.createLinearGradient(-4,4,1,2);
      g.addColorStop(0,shade(col,-.16));
      g.addColorStop(.42,shade(col,.14+variant*.02));
      g.addColorStop(1,shade(col,-.04));
      paint(c,p,g,shade(col,-.19),.48);
      line(c,'M-4 -3Q-4 2 -1 6','#fff8dd63',.7);
      line(c,'M-2 -2Q-1 1 0 4','#61391633',.5);
      for(let j=0;j<9;j++){
        const x=rng()*4-5,y=rng()*10-5;
        line(c,`M${x+y*.28} ${y}l${rng()*2-1} ${.3+rng()*2.5}`,rng()<.6?'#fffbea77':'#6629193b',rng()*.5+.22);
      }
    },side,1);
    texture.set(key,tile);
    return tile;
  }
  const heart=['011000110','111101111','111111111','011111110','001111100','000111000','000010000'];
  function rowImage(row,seed) {
    const {w,n,k,rib,motif,curve}=row;
    const canvas=document.createElement('canvas'), h=40;
    canvas.width=Math.ceil((w+20)*2.5);canvas.height=h*2.5;
    const c=canvas.getContext('2d'), rng=random(71+seed*89);
    c.scale(2.5,2.5);c.translate(10,14);setup(c);
    const base=colors[k], unit=w/n;
    const arc=x=>4*x*(1-x)*curve;
    const outline=`M-1 -3Q${w/2} ${2*curve-4} ${w} -3q4 3 0 10Q${w/2} ${2*curve+7} 0 7Q-4 3 -1 -3`;
    paint(c,outline,shade(base,-.07),shade(base,-.26),1.5);
    for(let j=0;j<n;j++){
      const x=(j+.5)*unit, y=arc(x/w)+(rng()-.5)*1.75;
      const col=motif(j) || base;
      const v=Math.floor(rng()*6);
      local(c,x,y,(rng()-.5)*.11,()=>{
        c.drawImage(stitch(col,v,rib),-unit*.77,-7.5,unit*1.54,19.6);
        if(rng()<.42) line(c,'M-2 1q3 -4 6 -3','#fffbe26b',.7);
      });
    }
    const g=c.createLinearGradient(0,0,w,0);
    for(const [x,col] of [[0,'#6f3b275c'],[.11,'#66453008'],[.65,'#fffbe114'],[.93,'#fff8ce12'],[1,'#7c452735']])g.addColorStop(x,col);
    paint(c,outline,g);
    for(const side of [0,w]) for(let i=0;i<4;i++){
      const y=rng()*10-4;
      line(c,`M${side} ${y}q${(side?1:-1)*rng()*9} 3 ${side?2:-2} ${rng()*8-4}`,shade(base,rng()*.45-.24),.45);
    }
    return canvas;
  }
  // Coordinates use the flat-lay pattern. Each panel owns continuous courses,
  // listed hem to neck. S is the outward direction on mirrored pieces.
  function pattern(board,s) {
    const count=board.stacks[s].length;
    const even=height=>Array.from({length:count},(_,i)=>Math.round(height*(i+1)/count)-Math.round(height*i/count));
    let S=s?1:-1;
    switch(board.kind) {
      case 0:
        if(s===1) return {heights:count===4?[3,3,14,3]:even(23),body:true,
          at:(r)=>[220,255-r*9.75,r>=20?11:r>=18?21-(r-17)*2:21,0,r>=20?12:5],
          end:1};
        return {heights:count===2?[4,13]:even(17),
          at:r=>[220+S*(161-r*4.5),211-r*9.35,r<4?7:r>13?[10,9,7][r-14]:9,S*(r<9?-.46:-.46+(r-8)*.106),r>13?.4:2],
          end:S};
      case 1:
        if(s===2) return {heights:even(9),at:r=>[220,112-r*9, r>6?23:25,-.078,6],end:1};
        return {heights:even(s?19:23),fringe:true,
          at:r=>[220+S*(75-r*1.18), (s?213:251)-r*8.4,11,-S*.126,3],end:S};
      case 2:
        return {heights:even(21),
          at:r=>[220+S*(r<7?111:83),248-r*9.3,r<7?[13,17,18,18,18,17,15][r]:r>=17?13:11,S*.04,2],end:S};
      case 3:
        S=s<2?-1:1;
        if(s===1||s===2) return {heights:even(9),at:r=>[220+S*(33+r*5.9),136+r*7.4,r?6:4,S*2.47,1],end:S,thumb:true};
        return {heights:even(23),at:r=>[220+S*125,252-r*9.5,r<5?11:r>=19?[12,11,9,5][r-19]:13,-S*.04,3],end:S};
      default:
        S=s===0||s===3?-1:1;
        if(s===1) return {heights:count===4?[6,6,6,6]:[3,3,3,3,6,6],bear:true,
          at:r=>[220,250-r*9,r<12?[10,13,15,16,17,17,17,16,15,14,13,11][r]:[11,15,17,19,19,20,20,19,18,17,14,10][r-12],0,3],end:1};
        if(s<3) return {heights:even(11),at:r=>[220+S*(138-r*5.5),214-r*8,r===0||r===10?6:8,-S*.58,2],end:S};
        return {heights:even(7),at:r=>[220+S*78,263-r*9,[5,7,8,9,9,8,6][r],S*.25,1],end:S};
    }
  }
  function point(row,x,y=0) {
    const a=row.a;
    return {x:row.x+Math.cos(a)*x-Math.sin(a)*y,y:row.y+Math.sin(a)*x+Math.cos(a)*y};
  }
  function tailor(board) {
    const panels=board.stacks.map((ids,s)=>{
      const design=pattern(board,s);
      let r=0;
      return ids.map((id,d)=>{
        const k=board.pieces[id].color,rows=[];
        for(let j=0;j<design.heights[d];j++,r++) {
          const [x,y,n,a,curve]=design.at(r), rib=r<3||design.body&&r>=20||board.kind===2&&r>16;
          const w=n*10;
          const index=r;
          const motif=i=>{
            if(design.body && board.level===0 && heart[15-index]?.[i-6]==='1') return '#fff1cd';
            if(board.level===0 && !design.body && (index===6||index===7)) return '#fff1cd';
            if(design.body && board.level===0) return;
            if(board.level>0 && !rib && j===1 && design.heights[d]>2 && (i+d)%4===1) return '#fff4d1';
          };
          const row={x,y,n,w,k,a,curve,rib,motif,index,dir:design.end*(j%2?-1:1)};
          row.img=rowImage(row,id*32+j);
          rows.push(row);
        }
        return {id,k,design,rows,n:rows.reduce((sum,row)=>sum+row.n,0)};
      });
    });
    const pieces=panels.flat();
    function drop(panel,mask,pull) {
      let gap=0;
      for (const p of panel) {
        if (!(mask>>p.id&1)) {
          if(pull?.id===p.id&&!pull.top) gap+=p.rows.length*pull.f*pull.f*(3-2*pull.f);
          break;
        }
        gap+=p.rows.length;
      }
      return Math.min(97,gap*4.4);
    }
    function tip(p,top,dy) {
      const row=top?p.rows.at(-1):p.rows[0];
      const side=top?p.design.end:row.dir;
      const start=point(row,side*(row.w*.5-5),top?-2:7);
      start.y+=dy;
      return start;
    }
    function tails(mask,pull) {
      const list=board.ends(mask).map(e=>{
        const p=pieces[e.id], s=board.pieces[e.id].stack;
        const a=tip(p,e.top,drop(panels[s],mask,pull));
        const side=p.design.end, thumb=p.design.thumb;
        let x=a.x+side*19, y=a.y+(e.top?-32:42);
        if(board.kind===0&&s===1) x=259;
        if(p.design.bear) x=220;
        if(board.kind===4 && s>2) x=220+side*100;
        if(board.kind===4 && (s===0 || s===2)) x=220+side*185;
        if(thumb){x=220+side*42;y=a.y-58}
        if(board.kind===3&&!thumb) x=220+side*135;
        if(board.kind===2&&e.top)x=220+side*150;
        return {...e,k:p.k,a,x:Math.max(32,Math.min(408,x)),y:Math.max(26,Math.min(307,y))};
      });
      // Keep loops apart even on the last short rows.
      for(let i=0;i<3;i++) for(const a of list) for(const b of list){
        if(a!==b && Math.hypot(a.x-b.x,a.y-b.y)<79){
          if(a.y>=b.y && a.y<283) a.y+=25;
          else b.y=Math.max(27,b.y-23);
        }
      }
      return list;
    }
    function bearFace(c,dy,mask,pull) {
      const face=panels[1].at(-1);
      if(mask>>face.id&1)return;
      local(c,220,97+dy,0,()=>{
        if (pull?.id===face.id && pull.f>.2) return;
        const muzzle=panels[1].at(-2);
        for(const dir of [-1,1]) {
          ellipse(c,dir*39,-5,5.6,7,'#674435');
          ellipse(c,dir*39-1,-7,2,2,'#fff8df');
          ellipse(c,dir*55,9,11,5,'#eb866660');
        }
        if ((mask>>muzzle.id&1) || (pull?.id===muzzle.id && pull.f>.4)) return;
        ellipse(c,0,13,31,22,'#fff1d2','#a46d4685',1.8);
        paint(c,'M-10 3Q0 -1 10 3Q10 10 0 14Q-10 10 -10 3','#674435');
        line(c,'M0 12C0 23 10 25 13 19M0 12C0 23 -10 25 -13 19','#674435',2.5);
      });
    }
    function draw(c,mask,pull) {
      let active;
      const order=[[0,2,1],[0,1,2],[0,1],[1,2,0,3],[0,2,1,3,4]][board.kind];
      for(const s of order) {
        const panel=panels[s],dy=drop(panel,mask,pull);
        const live=panel.filter(p=>!(mask>>p.id&1));
        if(!live.length) continue;
        const low=live[0].rows[0];
        shadow(c,low.x-4,low.y+dy+15,low.w*.68,10);
        if(live[0].design.body && !(pull?.id===panel.at(-1).id && pull.f>.55)){
          const col=colors[panel.at(-1).k];
          ellipse(c,220,37+dy,55,15,shade(col,-.31),shade(col,-.44),1.7);
          ellipse(c,220,37+dy,52,13,null,col,4);
        }
        if(live[0].design.bear) for(const side of [-1,1]){
          const col=colors[panel.at(-1).k];
          if(pull?.id===panel.at(-1).id&&pull.f>.72) continue;
          ellipse(c,220+side*71,54+dy,31,30,col,shade(col,-.35),2);
          ellipse(c,220+side*71,54+dy,21,21,'#fff0d0',shade(col,-.3),1.6);
        }
        for (const p of live) {
          const isActive=p.id===pull?.id, top=isActive&&pull.top;
          const rows=top?p.rows.slice().reverse():p.rows;
          let remaining=isActive?pull.f*p.n:0;
          const todo=[];
          for(const [j,row] of rows.entries()){
            if(remaining>=row.n) {remaining-=row.n;continue}
            const t=remaining/row.n, dir=top?p.design.end*(j%2?-1:1):row.dir;
            const sway=isActive?Math.sin(pull.f*Math.PI)*Math.sin(pull.f*17)*2:0;
            const r={...row,x:row.x+sway,y:row.y+dy+(t?Math.sin(t*Math.PI)*3:0)};
            if(isActive&&!active) active=point(r,(r.w-6)*dir*(.5-t),6+r.curve*4*t*(1-t));
            todo.push({r,t,dir});remaining=0;
          }
          if (top) todo.reverse();
          // At a curved shoulder the outside of a row travels farther than the
          // inside. Back the gaps with a strip of the same yarn.
          if(board.kind===0 && s!==1) for(const {r,t} of todo) {
            if(r.index>=8&&!t&&r.index<16) local(c,r.x,r.y,r.a,()=>{
              const g=c.createLinearGradient(0,-5,0,12);
              g.addColorStop(0,colors[r.k]);g.addColorStop(1,shade(colors[r.k],-.18));
              c.fillStyle=g;c.fillRect(-r.w*.46,-6,r.w*.92,18);
            });
          }
          for(const {r,t,dir} of todo) local(c,r.x,r.y,r.a,()=>{
            const half=r.w/2;
            if(t){
              const edge=dir*r.w*(.5-t);
              c.beginPath();c.rect(edge,-18,-dir*(r.w*(1-t)+9),52);c.clip();
            }
            if(p.design.fringe && !r.index) for(let i=0;i<r.n;i++) {
              const x=i*10-half+6;
              line(c,`M${x} 5q-5 10 0 ${18+i%3*3}`,shade(colors[r.k],-.32),5.8);
              line(c,`M${x} 5q-5 10 0 ${18+i%3*3}`,colors[r.k],4);
            }
            c.drawImage(r.img,-half-10,-14,r.w+20,40);
          });
        }
        if(live[0].design.bear) bearFace(c,dy,mask,pull);
      }
      return active;
    }
    return {tails,draw,pieces};
  }
  function loop(c,e,time,emphasis,dim,wiggle) {
    const k=e.k, col=colors[k], sign=e.x<220?-1:1;
    const dx=wiggle+Math.sin(time*2+e.id)*1.6;
    const x=e.x+dx,y=e.y+Math.sin(time*2.8+e.id)*2;
    const side=e.a.y>y?-1:1;
    const path=`M${e.a.x} ${e.a.y}C${e.a.x+sign*30} ${e.a.y+side*18} ${x-sign*29} ${y-side*33} ${x} ${y-side*16}`;
    cord(c,path,k,5.3);
    local(c,x,y,dx*.023,()=>{
      if(emphasis) {
        for(let i=0;i<8;i++) local(c,0,0,i*Math.PI/4+time*.18,()=>{
          line(c,'M0 26L0 31','#c3792f',2.7);
        });
      }
      shadow(c,-3,18,23,6);
      ellipse(c,0,0,16.5,17.5,dim?'#ede4d2':'#fffcf2');
      const ring='M-1 -16C-24 -15 -20 21 2 17C25 14 18 -21 -1 -16';
      cord(c,ring,k,7);
      icon(c,k,0,0,9.8,shade(col,-.32));
      if(!dim&&!emphasis) for(const i of [-1,1]) line(c,`M${i*23} -4l${i*5} -2`,shade(col,-.25),2);
      if(dim)ellipse(c,0,0,21,21,'#fff9e88c');
    });
  }
  window.KnitCloth={tailor,loop};
})();
