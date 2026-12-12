'use strict';
// Fitting board: 1000 units tall, center x=0. Every wear path is authored on this board.
Studio.paint = (() => {
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const p=(d,fill='none',stroke='none',w=1,o=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" opacity="${o}"/>`;
  const line=(d,c='#5d3839',w=1,o=1)=>p(d,'none',c,w,o);
  const e=(x,y,rx,ry,c,stroke='none',w=1,o=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${stroke}" stroke-width="${w}" opacity="${o}"/>`;
  const g=(body,transform='',o=1)=>`<g transform="${transform}" opacity="${o}">${body}</g>`;
  const at=(body,x,y,s=1,r=0)=>g(body,`translate(${x} ${y}) rotate(${r}) scale(${s})`);
  const pair=a=>a+g(a,'scale(-1 1)');
  const ref=id=>'url(#'+id+')';
  function tint(c,f){
    const hex=parseInt(c.slice(1),16);
    return '#'+[16,8,0].map(n=>{const v=(hex>>n)&255;return Math.round(v+(f<0?v*.82:(255-v))*f).toString(16).padStart(2,'0')}).join('');
  }
  function gradient(id,colors,mode=''){
    const radial=mode.startsWith('r'), kind=radial?'radialGradient':'linearGradient';
    const props=radial?mode.slice(1):mode==='v'?'x2="0" y2="1"':mode;
    return `<${kind} id="${id}" ${props}>`+colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c.split('/')[0]}" stop-opacity="${c.split('/')[1]||1}"/>`).join('')+`</${kind}>`;
  }
  const gold=ref('gold'),pearl=ref('pearl'),white='#fffaf0';
  const bead=(x,y,r=2)=>e(x,y,r,r,pearl,'#af875b',.45);
  const star=(x,y,r,c=white)=>at(p('M0 -1 Q.05 -.08 .75 0 Q.05 .09 0 1 Q-.05 .08 -.75 0 Q-.05 -.08 0 -1',c),x,y,r);
  function rose(x,y,r,c=white,angle=0){
    const ink=tint(c,-.29);
    return at(e(0,0,8,8,ink)+repeat(12,i=>{
      const a=i*2.4,rad=7-i*.54,size=5.2-i*.29;
      return at(p('M-1 0Q-1.1 -1.1 0 -.95Q1.3 -1 1 .25Q.24 -.3 -1 .45Z',tint(c,.25-i*.042),ink,.065),Math.sin(a)*rad,-Math.cos(a)*rad,size,a*57.3);
    })+line('M-2 0Q1 -3 2 0T-1 1',ink,.8),x,y,r/12,angle);
  }
  const daisy=(x,y,r,c=white)=>at(repeat(8,i=>g(e(0,-6,2.5,5,c,'#ae8a67',.35),'rotate('+i*45+')'))+e(0,0,3,3,gold),x,y,r/11);
  function bow(x,y,s,c,rotation=0){
    const dark=tint(c,-.32);
    return at(pair(p('M2 1Q12 9 13 25L18 20L24 23Q18 6 4 -2Z',c,dark,.6)+
      p('M2 -2Q24 -18 24 -9Q27 3 23 9Q14 9 1 2Z',c,dark,.7)+
      p('M3 0Q16 -7 22 -6Q11 -5 6 0Q18 0 23 6L4 2Z',dark,'none',0,.54)+line('M6 -3Q18 -12 22 -10',white,1,.65))+
      e(0,0,4,5,tint(c,.16),dark,.6),x,y,s,rotation);
  }
  const defs=gradient('gold',['#a67136','#ffea9f','#bf8446','#fff1bb','#976232'])+
    gradient('pearl',['#ffffff','#fffcee','#dec7bb','#fffbee'],'r cx=".35" cy=".28" r=".74"');
  return {repeat,p,line,e,g,at,pair,ref,tint,gradient,gold,pearl,white,bead,star,rose,daisy,bow,defs};
})();
