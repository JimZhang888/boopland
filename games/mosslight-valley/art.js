(() => {
  'use strict';
  const E=MossEngine, assets=window.MossAssets, images={}, fallback=MossArt.points;
  const zones=['farm','village','forest','mine'];
  const itemIds=[...E.crops.map(c=>c.id),'wood','stone','copper','iron','crystal','berry','mushroom','herb','egg','milk','wool','carp','trout','perch','salmon','icefish','moonfish','jam','pickles','cheese','cloth','bread','soup','compost','relic','jar','press','loom','sprinkler','chicken','cow','sheep'];
  const itemIndex=Object.fromEntries(itemIds.map((id,i)=>[id,i]));
  const scene={epoch:0,facing:1,images};
  const pending=new Map();
  function load(id){
    if(pending.has(id))return pending.get(id);
    const info=assets?.images[id];
    if(!info)return;
    const task=new Promise(resolve=>{
      const img=new Image();
      img.onload=()=>{
        images[id]=img;
        scene.epoch++;
        window.dispatchEvent(new CustomEvent('moss:artready',{detail:id}));
        resolve(true);
      };
      img.onerror=()=>resolve(false); // Keep the playable vector fallback.
      img.src='assets/'+info.file+'?art=2e96bd9f6236';
    });
    pending.set(id,task);
    return task;
  }
  // The art review can still request every atlas. During play only the
  // current save's season and location need a map.
  Object.defineProperty(scene,'ready',{get:()=>Promise.all(Object.keys(assets?.images||{}).map(load))});
  function map(s){
    const season=E.season(s),id=season===2?'autumn-maps-v2':season===3?'winter-maps-v2':s.zone==='farm'?'farm-spring-v2':s.zone+'-v2';
    const img=images[id];if(!img){load(id);return null;}
    const n=zones.indexOf(s.zone);
    return {img,x:season<2?0:n%2*img.width/2,y:season<2?0:Math.floor(n/2)*img.height/2,w:img.width/(season<2?1:2),h:img.height/(season<2?1:2)};
  }
  scene.layout=s=>!map(s)?{x:216,y:124,w:16,h:16}:E.season(s)===2?{x:228,y:106,w:16,h:16}:E.season(s)===3?{x:240,y:113,w:12.5,h:17.5}:{x:200,y:99,w:15,h:15};
  scene.plot=(s,i)=>{const a=scene.layout(s);return {x:a.x+i%6*a.w,y:a.y+Math.floor(i/6)*a.h,w:a.w,h:a.h};};
  scene.points=s=>{
    if(!map(s))return fallback[s.zone];
    const season=E.season(s),k=season<2?0:season-1;
    if(s.zone==='farm'){
      const p=[
        [[121,114],[367,115],[106,224],[414,222],[164,163]],
        [[143,125],[398,126],[126,244],[446,244],[192,181]],
        [[149,137],[391,137],[126,254],[437,252],[201,188]]
      ][k];
      return fallback.farm.map((v,i)=>[v[0],...p[i],v[3]]);
    }
    if(s.zone==='village'){
      const p=[[[240,127],[119,153],[347,171]],[[256,132],[143,166],[375,185]],[[254,141],[142,180],[379,195]]][k];
      return fallback.village.map((v,i)=>i<3?[v[0],...p[i],v[3]]:v);
    }
    if(s.zone==='forest'){
      const a=[{x:104,y:95,dx:80,dy:61,water:[413,222]},{x:122,y:107,dx:80,dy:62,water:[432,232]},{x:124,y:110,dx:81,dy:65,water:[434,249]}][k];
      return Array.from({length:12},(_,i)=>['forage'+i,a.x+i%4*a.dx,a.y+Math.floor(i/4)*a.dy,'forage']).concat([['water',...a.water,'fish']]);
    }
    const p=[[[239,117],[365,199],[79,225]],[[253,126],[378,201],[102,250]],[[263,130],[376,214],[133,260]]][k];
    return fallback.mine.map((v,i)=>[v[0],...p[i],v[3]]);
  };
  scene.background=(renderer,s)=>{
    const m=map(s);if(!m)return false;
    const g=renderer.bgCtx;g.clearRect(0,0,512,352);g.imageSmoothingEnabled=true;
    // Print only the cached landscape in softer tones. Keep actors and crops at full contrast.
    g.save();
    g.filter='saturate(.74) contrast(.91) brightness(1.04)';
    g.drawImage(m.img,m.x,m.y,m.w,m.h,0,0,512,352);
    g.restore();
    // Summer's ambient sunshine is rendered as lighting; autumn and winter use generated atlases.
    if(E.season(s)===1){g.fillStyle='#f9cc4b0d';g.fillRect(0,0,512,352);}
    if(s.zone==='farm'){
      for(let i=0;i<48;i++){
        const q=scene.plot(s,i),open=E.plotOpen(s,i);
        g.fillStyle=open?'#edbc7c48':'#505d3a55';g.fillRect(q.x+.5,q.y+.5,q.w-1,q.h-1);
        g.strokeStyle=open?'#f4d9a096':'#d3b88b26';g.lineWidth=.4;g.strokeRect(q.x+.5,q.y+.5,q.w-1,q.h-1);
        if(open){
          g.strokeStyle='#7e4d2e66';g.lineWidth=.35;g.beginPath();
          for(let row=1;row<4;row++){
            const y=q.y+q.h*row/4;
            g.moveTo(q.x+1.7,y);
            g.quadraticCurveTo(q.x+q.w*.55,y-.7,q.x+q.w-1.7,y+.2);
          }
          g.stroke();
        }
        if(!open){g.fillStyle='#b7a07980';for(let n=0;n<4;n++){const x=q.x+2+E.hash(i*19+n)%Math.floor(q.w-4),y=q.y+2+E.hash(i*37+n)%Math.floor(q.h-4);g.fillRect(x,y,1,.6);}}
      }
      if(s.buildings.includes('greenhouse')){
        const a=scene.layout(s),x=a.x-2,y=a.y+a.h*6-2,w=a.w*6+4,h=a.h*2+4;
        g.fillStyle='#c7e9e11a';g.fillRect(x,y,w,h);g.strokeStyle='#e3e9ca';g.lineWidth=.7;g.strokeRect(x,y,w,h);
        g.strokeStyle='#efe4b48c';for(let n=1;n<6;n++){g.beginPath();g.moveTo(x+n*a.w,y);g.lineTo(x+n*a.w,y+h);g.stroke();}
      }
    }
    if(s.zone==='village'&&s.buildings.includes('lighthouse')){
      const x=460,y=73;g.fillStyle='#314c4344';g.fillRect(x-7,y+29,20,5);
      g.fillStyle='#d8ccac';g.fillRect(x-6,y-5,13,37);g.fillStyle='#eee4c3';g.fillRect(x-4,y-5,6,36);
      g.fillStyle='#7d7258';for(let n=0;n<5;n++)g.fillRect(x-6,y+n*6,13,.5);
      g.fillStyle='#be7651';g.beginPath();g.moveTo(x-10,y-10);g.lineTo(x,y-19);g.lineTo(x+11,y-10);g.fill();
      g.fillStyle=s.won?'#ffe8a0':'#77bdc0';g.fillRect(x-6,y-9,13,9);g.strokeStyle='#f8df9c';g.lineWidth=.8;g.strokeRect(x-7,y-10,15,11);
      if(s.won){const glow=g.createRadialGradient(x,y-5,2,x,y-5,33);glow.addColorStop(0,'#ffe7a980');glow.addColorStop(1,'#ffe7a900');g.fillStyle=glow;g.fillRect(x-34,y-39,68,68);}
    }
    return true;
  };
  function frame(name,index){
    const img=images[name],r=assets?.frames[name]?.[index];
    if(!img&&r)load(name);
    return img&&r?{img,...r}:null;
  }
  scene.item=(g,id,x,y,size)=>{
    const f=frame('items-v2',itemIndex[id]);if(!f)return false;
    const scale=size/Math.max(f.w,f.h),w=f.w*scale,h=f.h*scale;
    g.drawImage(f.img,f.x,f.y,f.w,f.h,x+(size-w)/2,y+(size-h)/2,w,h);return true;
  };
  scene.person=(g,x,y,time,palette,walking)=>{
    const row=walking&&!matchMedia('(prefers-reduced-motion: reduce)').matches?1+Math.floor(time/165)%2:0;
    const f=frame('characters-v2',row*5+palette%5);if(!f)return false;
    const h=29,w=h*f.w/f.h;g.save();g.translate(x,y+1);if(palette===0)g.scale(scene.facing,1);g.drawImage(f.img,f.x,f.y,f.w,f.h,-w/2,-h,w,h);g.restore();return true;
  };
  scene.animals=(s,i)=>({x:(E.season(s)<2?338:365)+i%3*20+Math.sin(performance.now()/1800+i)*2,y:(E.season(s)<2?145:166)+Math.floor(i/3)*20});
  window.MossScene=scene;
})();
