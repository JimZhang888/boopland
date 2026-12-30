(() => {
  'use strict';
  const P=PawRooms, sprites={};
  const ready=Promise.all('tabby keeper carton cat tin treats biscuit'.split(' ').map(name=>new Promise(resolve=>{
    const img=sprites[name]=new Image();
    img.onload=img.onerror=resolve; img.src='./'+name+'.webp';
  })));
  window.BooplandLoader?.waitFor(ready);
  const ink='#765839', cream='#fff7e4';
  const X=n=>50+(n%8)*100, Y=n=>50+(n>>3)*100;
  const palettes=[
    ['#faeaca','#f7e6c7','#9daa85','#728569'],['#f2eed9','#e9e8d0','#9fae9b','#658580'],
    ['#f7e9d6','#f3e3ce','#c39b79','#9b7556'],['#eee9dc','#e8e6dd','#aba3ad','#766983'],
    ['#e9efe1','#e6e9d4','#869f89','#556e64'],['#f3e5d9','#eeddd3','#a09994','#866f65']
  ];
  function paint(canvas,l,s,{index,aim,showRoutes,from,action,t,hint,replay,stalk}) {
    const c=canvas.getContext('2d'), [light,dark,wood,deep]=palettes[index>>2];
    c.setTransform(canvas.width/800,0,0,canvas.height/600,0,0);
    c.clearRect(0,0,800,600);
    c.lineCap='round';c.lineJoin='round';
    function finish(fill,color,width) {
      if(fill){c.fillStyle=fill;c.fill()}
      if(color){c.lineWidth=width;c.strokeStyle=color;c.stroke()}
    }
    function line(pts,color=ink,width=2,fill) {
      c.beginPath(); pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
      if(fill)c.closePath();
      finish(fill,color,width);
    }
    function oval(x,y,w,h,fill,color,sw=2) {
      c.beginPath(); c.ellipse(x,y,w,h,0,0,Math.PI*2);finish(fill,color,sw);
    }
    function rect(x,y,w,h,r,fill,color,sw=2){
      c.beginPath();c.roundRect(x,y,w,h,r);finish(fill,color,sw);
    }
    function text(value,x,y,size=23,color=ink) {
      c.font='bold '+size+'px "Segoe UI",sans-serif'; c.fillStyle=color;
      c.textAlign='center';c.textBaseline='middle'; c.fillText(value,x,y);
    }
    function stamp(name,x,y,w,h){
      if(sprites[name].naturalWidth)c.drawImage(sprites[name],x-w/2,y-h/2,w,h);
      else text({tabby:'🐈',keeper:'🐕',carton:'📦',cat:'🐈',biscuit:'🐟',tin:'▤',treats:'▤'}[name],x,y,w*.6);
    }
    function paw(x,y,scale,color){
      c.save();c.translate(x,y);c.scale(scale,scale);
      oval(0,5,10,8,color);for(const [a,b] of [[-11,-4],[-4,-11],[5,-11],[12,-3]])oval(a,b,3.6,5,color);
      c.restore();
    }
    function shelf(i){
      rect(-44,-38,90,87,7,'#6e533030');
      line([[-45,-45],[43,-46],[46,40],[-44,43]],'#66533d',2.6,wood);
      rect(-37,-33,73,61,3,deep,'#514631',1.5);
      line([[-42,-35],[42,-36]],'#f6e5b0',2);
      line([[-42,-43],[-15,-42],[21,-43]],'#faf6e1',1.6);
      for(const x of [-37,37])oval(x,35,2.4,2.4,ink);
      const kind=(i*17+index)%5;
      if(kind<3)stamp(kind===1?'tin':'treats',0,0,60,59);
      else {
        for(let j=0;j<3;j++){
          const x=-24+j*24,y=j===1?-17:-10;
          rect(x-10,y,19,24-y,3,['#edd5a8','#d4d9b8','#d49f7f'][j],ink,1.6);
          oval(x,y,10,4,cream,ink,1.6);
          line([[x-7,y+10],[x+7,y+9]],cream,4);
          line([[x-6,y+16],[x-6,18]],cream,1.4);
        }
      }
      line([[-39,27],[38,26]],'#775637',8);line([[-39,26],[38,25]],'#d9b17f',5);
    }
    function terrain(tile,i){
      if(tile==='#')shelf(i);
      if(tile==='H'){
        rect(-43,-40,87,84,9,'#90b483','#56774d',2.5);
        c.setLineDash([5,5]);rect(-37,-34,75,72,6,null,cream,2);c.setLineDash([]);
        paw(0,4,1.58,'#f8fae2');
        if(s.mask===(1<<l.fish.length)-1)rect(-47,-45,94,92,10,null,'#3e7752',5);
      }
      if(tile==='O'){
        oval(0,22,44,15,'#78618238');
        line([[-42,29],[-38,-14],[-31,-38],[-10,-24],[12,-24],[32,-39],[40,-12],[43,29]],'#72556b',2.5,'#b8a5be');
        line([[-33,-19],[-30,-30],[-20,-22]],'#72556b',1.5,'#f2c4ac');
        line([[33,-19],[31,-30],[21,-22]],'#72556b',1.5,'#f2c4ac');
        oval(0,9,31,24,'#605471',cream,3);
        oval(0,17,24,11,'#8e819d');
        for(let j=0;j<2;j++)line([[-9,-2+j*10],[0,6+j*10],[10,-2+j*10]],cream,3.5);
      }
      if(tile in P.slides){
        c.save();c.rotate({'>':0,v:1.57,'<':Math.PI,'^':-1.57}[tile]);
        rect(-42,-34,84,70,9,'#99c7c2','#4c796e',2.6);
        for(const x of [-20,3])line([[x,-20],[x+18,0],[x,20]],'#366760',10);
        for(const x of [-20,3])line([[x,-22],[x+18,-2],[x,18]],cream,6);
        for(const y of [-28,28])line([[-30,y],[29,y]],cream,1.8);
        c.restore();
      }
      if(tile==='G'){
        for(const x of [-41,41])rect(x-5,-39,10,78,4,'#b47a48',ink);
        if(!s.key){
          rect(-40,-23,80,47,2,'#d9a776',ink);
          line([[-32,17],[32,-15]],ink,8);line([[-32,17],[32,-15]],'#e9c9a0',5);
          oval(0,-9,13,19,null,ink,7);
          rect(-20,-11,40,34,6,'#f4c457',ink,3);
          oval(0,2,5,6,ink);line([[0,3],[0,13]],ink,5);
        }
      }
      if(tile==='K'&&!s.key){
        c.save();c.rotate(-.7);
        oval(-18,0,16,16,null,ink,14);oval(-18,0,16,16,null,'#f2bd45',8);
        for(const [a,w] of [[ink,14],['#f4bd43',8]]){
          line([[-1,0],[35,0],[35,13]],a,w);line([[18,0],[18,12]],a,w);
        }
        line([[4,-2],[32,-2]],cream,2);c.restore();
      }
      if(tile==='B')stamp('carton',0,0,91,76);
      if(tile==='Y'&&!s.yarn){
        oval(0,24,31,9,'#69403129');
        line([[17,19],[25,11],[36,15],[39,23],[33,30],[21,29],[12,24]],'#af5453',4);
        oval(-4,-3,29,29,'#d97771','#904c44',2.8);
        for(let j=0;j<4;j++){
          c.beginPath();c.moveTo(-28+j*6,-15-j*4);
          c.quadraticCurveTo(-16+j*7,8-j*2,11+j*4,16-j*6);finish(null,'#ffd5b3',3);
        }
        line([[-28,10],[-11,1],[5,-15],[8,-23]],'#a9504b',9);
        line([[-28,9],[-12,0],[4,-16],[8,-24]],'#ffb89e',4);
        line([[-22,16],[-6,6],[9,-9],[15,-21]],'#f8b195',3);
      }
      if(tile==='F'&&!(s.mask&(1<<l.fish.indexOf(i)))){
        oval(0,25,32,8,'#ab663536');c.save();c.rotate(-.2);
        stamp('biscuit',0,0,74,48);c.restore();
        line([[24,-27],[29,-37]],'#b77826',3);line([[32,-21],[40,-25]],'#b77826',3);
      }
    }
    const danger=P.danger(l,s.status==='caught'&&from?{...from,focus:s.focus>=0?s.focus:from.focus}:s);
    const eased=t*(2-t),jump=Math.sin(Math.PI*t);
    const dogs=l.routes.map((r,i)=>({i,at:r[s.turn%r.length],next:r[(s.turn+1)%r.length],prev:r[(from?.turn??s.turn)%r.length]}));
    for(let i=0;i<48;i++){
      c.save();c.translate(X(i),Y(i));
      c.fillStyle=((i>>3)+i)%2?light:dark;c.fillRect(-50,-50,100,100);
      line([[-50,-49],[0,-48.6],[50,-49]],'#af8f626e',1.5);
      line([[-49,-50],[-49,49]],'#96745255',1.5);
      line([[-47,-46],[45,-46]],'#fffcdf',1.5);
      const k=(i*31)%68-35;
      line([[-40,k],[-24,k+.8],[6,k]],'#bc8e5a35',1.6);
      line([[-11,k+6],[24,k+5],[34,k+6]],'#fffaeb94',1.5);
      if(danger.has(i)&&s.status!=='won'){
        rect(-47,-46,94,93,6,'#e3805f66','#c96746',2.7);
        c.save();c.beginPath();c.rect(-45,-45,90,90);c.clip();
        for(let x=-135;x<=45;x+=17)line([[x,45],[x+91,-45]],'#cb694b55',3);
        c.restore();
      }
      c.restore();
    }
    if(showRoutes)for(const r of l.routes) {
      c.setLineDash([7,9]);
      line([...r,r[0]].map(j=>[X(j),Y(j)]),'#3f777b96',3);
      c.setLineDash([]);
    }
    for(let i=0;i<48;i++){
      const tile=l.tiles[i],crowded=dogs.some(d=>d.at===i);
      c.save();c.translate(X(i),Y(i));
      if(crowded&&'FBYKH'.includes(tile)){c.translate(-22,21);c.scale(.57,.57)}
      terrain(tile,i);c.restore();
      if(danger.has(i)&&s.status!=='won'){
        oval(X(i)-32,Y(i)-32,12,12,'#ac4c32',cream,1.5);
        text('!',X(i)-32,Y(i)-31,20,cream);
      }
    }
    if(!aim&&!replay&&s.status==='playing')for(const a of 'ULRD'){
      const n=P.move(l,s,a);
      if(!n)continue;
      const p=s.at+P.delta[a];
      if(n.status!=='caught'){
        oval(X(p)+31,Y(p)+31,14,14,cream,'#60865c',1.9);
        paw(X(p)+31,Y(p)+32,.66,'#598458');
      }
    }
    for(const {i,at,next,prev} of dogs) {
      const dx=X(next)-X(at),dy=Y(next)-Y(at);
      c.save(); c.translate(X(prev)+(X(at)-X(prev))*eased,Y(prev)+(Y(at)-Y(prev))*eased);
      if('FBYKH'.includes(l.tiles[at])){c.translate(15,-10);c.scale(.78,.78)}
      if(at===s.at)c.translate(10,-17);
      const left=(dx||l.routes[i].facing||1)<0;
      oval(0,30,35,9,'#5b403730'); c.save();
      c.scale(left?-1:1,1); c.rotate(jump*.085+Math.sign(dy)*.13);
      stamp('keeper',0,-jump*6,76,76);c.restore();
      if(i===s.focus){
        oval(26,-26,16,16,cream,ink);
        text(s.timer,26,-26);
      }else if(aim||hint===String(i)){
        oval(25,-22,17,17,'#416769',cream,2.5);
        text(i+1,25,-22,23,cream);
      }
      c.restore();
      if(showRoutes&&at!==next){
        c.save();c.translate(X(at)+dx*.48,Y(at)+dy*.48);c.rotate(Math.atan2(dy,dx));
        line([[-9,-8],[4,0],[-9,8]],cream,9);
        line([[-9,-8],[4,0],[-9,8]],'#446a6d',4);c.restore();
      }
    }
    const old=from?.at??s.at, p=s.at, warp=Math.hypot(X(p)-X(old),Y(p)-Y(old))>205||l.tiles[p]==='O'&&old!==p;
    const x=warp?X(t>.5?p:old):X(old)+(X(p)-X(old))*eased,y=warp?Y(t>.5?p:old):Y(old)+(Y(p)-Y(old))*eased;
    c.save();c.translate(x,y);
    if(warp)c.scale(1-jump*.8,1-jump*.8);
    if(s.status==='caught')c.translate(-7,11);
    oval(0,28,35,10,'#523d3230');c.translate(0,-jump*12);
    if(l.tiles[p]==='B'&&t>.7)stamp('cat',0,0,98,71);
    else {
      c.scale(action==='L'?-1:1,1); c.rotate((action==='U'?-.4:action==='D'?.35:0)+jump*.08);
      stamp('tabby',0,0,94,63);
      line([[6,-24],[1,-11],[-1,5],[6,25]],'#2f655c',7);
      oval(6,22,5,5,'#ffce71',ink);
    }
    c.restore();
    if(t<1&&from){
      if('012'.includes(action)){
        const end=dogs[+action].at;
        const bx=x+(X(end)-x)*t,by=y+(Y(end)-y)*t-45*jump;
        oval(bx,by,13,12,cream,ink);line([[bx-8,by+5],[bx-2,by-6],[bx+5,by+3],[bx+9,by-5]],'#b8a388',2);
      }
      if(s.mask!==from.mask||s.yarn!==from.yarn||s.key!==from.key){
        for(let j=0;j<6;j++){
          const a=Math.PI*j/3, d=33+18*t;
          oval(x+Math.cos(a)*d,y+Math.sin(a)*d,4*jump,6*jump,'#fff8c1','#bd8126',1.3);
        }
      }
    }
    function outline(n,color){
      rect(X(n)-46,Y(n)-46,92,92,13,null,cream,10);
      rect(X(n)-46,Y(n)-46,92,92,13,null,color,5);
    }
    if(aim)dogs.forEach(d=>{if(d.i!==s.focus)outline(d.at,'#416769')});
    if(hint){
      const dest=hint in P.delta?s.at+P.delta[hint]:dogs[+hint].at;
      outline(dest,'#356b51');
      const n=P.move(l,s,hint);
      if(hint in P.delta&&n.at!==dest){
        c.setLineDash([7,5]);outline(n.at,'#356b51');c.setLineDash([]);
      }
    }
    if(stalk){
      const color=stalk.window?'#356b51':'#ae5039';
      outline(stalk.at,color);
      if(stalk.window&&stalk.window.after.at!==stalk.at)outline(stalk.window.after.at,color);
      const x=X(stalk.at),y=Y(stalk.at)+27;
      rect(x-38,y-17,76,35,10,cream,color,3);
      text(stalk.window?'◷ '+stalk.window.wait:'×',x,y,27,color);
    }
    if(s.status==='caught')outline(p,'#ae5039');
  }
  window.PawSketch={paint,ready};
})();