/* Individually turned and painted timber parts. Distances use the same
   half-pitch as the interlocks. Positive z faces the player. */
(() => {
  'use strict';
  const {PI,cos,sin}=Math;
  const rail=['#d4583f','#e79835','#399681','#8866a1','#d77386','#477fa9'];
  const honey='#f3b96f', cream='#ffedc5', pink='#f88f80', ink='#492b23', coffee='#95552d', brass='#ffc55a';
  
  function create(level){
    const m=new Carver.Sculpture(), kind=level.kind, rabbit=kind===0, elephant=kind===1, bird=kind===2, whale=kind===3;
    const box=m.box.bind(m),egg=m.egg.bind(m),wheel=m.wheel.bind(m);
    const active=i=>level.rails.includes(i);
    const mount=(i,tag='cap')=>{m.group=active(i)?i:-1;m.tag=tag};
    const fixed=(tag='')=>{m.group=-1;m.tag=tag};
    const coat=[
      ['#f6be78','#94b9c8','#f4c551','#6aa4b4'],
      ['#f1b283','#a0b3d1','#93bba1','#699bc0'],
      ['#f2cc91','#92bfb6','#ed9869','#8e9fc2'],
      ['#edaa70','#a9a5c4','#b5c1d7','#62a998'],
      ['#efb269','#97b1ce','#f6be5f','#698fa9']
    ][Math.floor(level.index/4)][kind];
    const shade=[coffee,'#61879e','#b56935','#436c86'][kind];
    const front=(c,x,y,z,w,h,d,r=.05)=>wheel(c,x,y,z,w,d,h,r,[PI/2],0);
    const post=(c,x,y,z,w,d,h,r=.05)=>wheel(c,x,y,z,w,d,h,r,[0,0,PI/2],1);
    const dot=(c,x,y,z,r)=>egg(c,x,y,z,r,r,.084,[],3);
    function stud(x,y,z,r){
      front('#754827',x,y,z,r,r,.07,.02);
      front('#f9cf7d',x,y,z+.054,r*.78,r*.78,.1,.03);
      box('#ab6637',x,y,z+.106,r*.46,.036,.014,.006,[0,0,.68]);
    }
    function star(x,y,z,s){
      m.star('#ffda62',x,y,z,s);
    }
    // A grooved maple turntable with a fine inlaid rim.
    m.group=-3;
    wheel('#a96239',0,-4.98,0,10.88,.72,10.88,.2);
    wheel('#edac61',0,-4.75,0,10.99,.31,10.99,.1);
    wheel('#f4cc90',0,-4.59,0,10.8,.19,10.8,.09);
    wheel('#ce8f51',0,-4.50,0,10.02,.025,10.02,.012);
    wheel('#f9d99e',0,-4.486,0,9.92,.03,9.92,.015);
    wheel('#f4cb81',0,-5.03,0,10.9,.062,10.9,.025);
    for(let i=0;i<24;i++){
      const a=i*PI/12;
      box(i%6?'#cd8b50':'#aa693b',5.18*sin(a),-4.486,5.18*cos(a),i%6?.045:.078,.018,i%6?.16:.28,.009,[0,a]);
    }
    fixed();
    // The casing is split at the open sash. In cutaway mode it lifts off.
    box(shade,0,-.21,0,6.18,1.4,3.03,.44);
    box(coat,0,2.09,1.79,6.82,3.12,2.26,.53);
    box(coat,0,2.09,-1.79,6.82,3.12,2.26,.53);
    box(coat,0,2.045,0,2.47,3.12,1.45,.12);
    for(let d of [-1,1]){
      box(shade,d*2,2.02,0,1.52,2.93,1.33,.09);
      box(coat,d*3.075,2.04,0,.62,3.04,1.42,.21);
      // Cheek panels end in a curved cap on the rear.
      box(coat,d*3.282,2.03,0,.26,2.28,2.61,.12);
      front('#b7804b',d*2.691,1.326,-2.919,.313,.313,.071);
      front('#fec872',d*2.691,1.326,-2.967,.223,.223,.053);
      box('#9a5931',d*2.691,1.326,-3.002,.129,.044,.022,.01,[0,0,-.45]);
    }
    box(coat,0,-2.02,0,6.38,2.83,5.22,.53);
    egg(cream,0,-2.13,2.45,4.32,2.54,.66);
    box(shade,0,-3.47,0,5.97,.86,4.83,.33);
    for(let d of [-1,1]){
      // Each foot has a pair of tiny engraved toes.
      const foot=bird?'#e89c44':whale?cream:rabbit?cream:coat;
      box(foot,2.08*d,-3.717,2.03,1.83,1.49,2.28,.59);
      box(coat,d*2.045,-3.79,-1.61,1.89,1.35,1.97,.42);
      for(let x of [-.21,.21]) egg(bird?coffee:'#d89b68',2.08*d+x,-3.94,3.164,.058,.335,.038);
      if(!elephant&&!whale) {
        egg(coat,d*2.64,-1.53,2.44,1.15,1.48,.65,[0,0,-d*.5],1);
        egg(cream,d*2.49,-1.85,2.671,.835,.899,.44,[0,0,-d*.5],1);
      }
    }
    // A maker's mark on the back, one brass inlay per difficulty tier.
    const rank=Math.floor(level.index/4);
    for(let k=0;k<=rank;k++){
      const x=(k-rank/2)*.55;
      box('#845737',x,3.135,-2.927,.286,.286,.037,.018,[0,0,PI/4]);
      box('#fdd986',x,3.135,-2.951,.215,.215,.05,.024,[0,0,PI/4]);
    }
    if(rabbit){
      if(!active(2))egg(cream,0,-2.49,-2.87,1.63,1.61,1.49);
      if(active(2))egg(cream,1.45,-2.35,-2.67,1.16,1.01,.93);
    }
    // Pins and handles. End-grain washes distinguish their six axes.
    for(const i of level.rails){
      mount(i,'core');
      for(const {center,size} of level.geometry[i]){
        box(rail[i],...center,...size,.065,[],i%3);
        m.tag='tooth';
      }
    }
    for(const i of [0,3]){
      const d=i===0?1:-1;
      if(!active(i)&&i===3)continue;
      mount(i);
      box(rail[i],0,0,d*2.61,7.43,.964,1.005,.151);
      for(const s of [-1,1]){
        box(rail[i],s*3.69,0,d*2.52,.6,1.165,1.3,.145);
        post('#8f4c36',3.994*s,0,2.51*d,.89,.055,.89,.025);
        post(rail[i],4.03*s,0,2.51*d,.758,.092,.758,.044);
        post('#ffd290',4.098*s,0,2.51*d,.37,.046,.37,.02);
        box('#b37b55',4.126*s,0,2.51*d,.017,.048,.207,.007,[s*.62]);
        for(let h=0;h<2;h++)box('#ffcb87',s*(2.85+h*.24),0,3.111*d,.061,.63,.03,.012);
      }
      if(i===0){
        front('#99462a',0,0,3.133,1.29,1.29,.207,.084);
        front('#f4b656',0,0,3.237,1.163,1.163,.164,.052);
        front('#a95335',0,0,3.306,.974,.974,.102,.044);
        star(0,0,3.39,.945);
      }else{
        box('#dba472',0,0,-3.11,1.21,1.15,.216,.097);
        stud(0,0,-3.28,.55);
      }
    }
    if(active(2)){
      fixed();
      front(coffee,0,-2,2.794,1.68,1.68,.21,.079);
      front(ink,0,-2,2.893,1.42,1.42,.098,.036);
      mount(2);
      front('#439580',0,-2,3.33,1.354,1.354,1.373,.084);
      for(let t of [3.092,3.793])front('#f3c776',0,-2,t,1.367,1.367,.071,.024);
      front('#235d50',0,-2,4.058,1.485,1.485,.353,.09);
      front(rail[2],0,-2,4.264,1.388,1.388,.306,.125);
      egg('#d5e9af',0,-1.96,4.405,.454,.849,.127,[0,0,-.75],3);
      box('#6fa17c',-.088,-2.079,4.483,.052,.737,.032,.015,[0,0,-.75]);
      if(whale){
        front(shade,0,-2,-3.72,1.42,1.42,2.23,.178);
        egg(coat,0,-1.49,-4.669,1.912,2.34,1.713,[.5]);
        for(const d of [-1,1]){
          egg(coat,d*1.447,-.538,-5.128,4.134,1.955,1.327,[.31,0,d*.587]);
          egg('#a9d6d7',d*1.594,-.684,-5.665,3.331,1.02,.45,[.31,0,d*.61]);
        }
      }else{
        front(rail[2],0,-2,-3.41,1.383,1.383,1.73,.14);
        front('#fddc92',0,-2,-4.257,.892,.892,.094,.045);
        front('#498778',0,-2,-4.344,.616,.616,.104,.036);
      }
    }else{
      fixed();
      for(const y of [-1.5,-2.34])stud(0,y,2.81,.388);
    }
    // Hinged ears, folded wings and spout tips.
    for(const d of [-1,1]){
      const i=d===1?1:4;
      mount(i);
      const trim=active(i)?rail[i]:shade;
      box(trim,2*d,2.974,0,1.226,1.747,1.12,.121,[],1);
      if(rabbit){
        box(honey,2*d,4.73,0,1.512,4.049,1.326,.628,[],1);
        box('#fbd596',2*d,4.888,.373,1.423,3.63,.662,.325,[],1);
        box('#dc7962',2*d,4.95,.677,.883,2.988,.173,.084,[],1);
        box('#f79980',2*d,4.96,.744,.724,2.841,.106,.051,[],1);
        box(trim,2*d,3.594,0,1.606,.423,1.417,.135);
        for(let t of [-1,1])dot('#ffdc90',2*d+t*.218,3.594,.717,.117);
      }else if(elephant){
        box(trim,d*2.737,2.67,0,2.55,1.044,1.166,.201);
        box(trim,d*2,3.296,0,1.35,1.032,1.21,.292);
        egg(coat,d*3.884,2.183,0,3.435,4.493,1.987,[0,0,-d*.3],1);
        egg('#656f86',d*4.057,2.232,.835,2.24,3.294,.524,[0,0,-d*.3],1);
        egg('#f5a090',d*4.093,2.261,.95,2.029,3.059,.476,[0,0,-d*.3],1);
        front(trim,3.958*d,1.57,1.065,.54,.54,.211);
        stud(3.958*d,1.57,1.184,.296);
      }else if(bird){
        box(trim,2*d,3.185,0,1.385,1.33,1.18,.286);
        egg(trim,1.99*d,3.688,0,1.21,1.647,1.016,[0,0,-d*.34],1);
        egg(cream,2.05*d,3.724,.46,.624,1.049,.204,[0,0,-d*.34]);
        mount(d===1?0:3);
        const col=d===1?rail[0]:rail[3];
        box(col,3.637*d,.005,d*1.586,.68,.851,2.241,.211);
        egg(col,d*4.316,.18,.852,2.064,3.65,3.556,[.44,0,-d*.277],1);
        egg(col,d*4.139,.175,1.745,1.855,2.896,1.684,[.23,0,-d*.337],1);
        for(let f=0;f<3;f++)egg(['#ffdc89','#fda66a',cream][f],d*(3.857+.54*f),.151+.193*f,2.39-.132*f,.61,1.962-.12*f,.629,[.29,0,-d*.295],1);
      }else{
        box(trim,d*2,3.38,0,1.318,1.327,1.2,.29);
        egg(trim,d*2.183,4.079,.028,1.164,1.926,1.21,[0,0,-d*.543],1);
        egg('#d8f4f6',d*2.22,4.179,.554,.52,1.128,.2,[0,0,-d*.54],1);
        fixed('flipper'+d);
        egg(shade,3.31*d,-1.78,.521,1.56,2.856,2.01,[0,0,d*.64],1);
      }
    }
    fixed();
    if(bird||whale){
      egg(coat,0,3.51,.181,1.953,.935,1.65);
      if(bird){
        for(let f=-1;f<=1;f++)egg('#e96348',f*.461,3.921+.182*(1-Math.abs(f)),.501,.75,1.273,.747,[.2,0,-f*.321],1);
      }else{
        wheel('#bcdfe7',0,3.837,.145,1.316,.276,1.217,.115);
        for(let d of [-1,1]){
          egg('#89c9db',d*.359,4.424,0,.675,1.732,.79,[0,0,-d*.531],1);
          egg('#bceaf1',d*.879,4.976,.062,.845,1.011,.856,[0,0,-d*.48],1);
          dot('#e3fcff',d*.88-.094,5.102,.463,.166);
        }
      }
    }
    // Engraved eyes, pencil lashes and cheek paint.
    for(const d of [-1,1]){
      if(bird)egg(cream,d*1.39,2.147,2.841,2.459,2.511,.478);
      const z=bird?3.056:2.92,x=(elephant?1.684:1.522)*d;
      egg('#b76849',x,2.218,z-.02,.532,.707,.19,[],3);
      egg(ink,x,2.232,z+.059,.462,.633,.221,[],3);
      egg('#fff5d8',x-.061,2.355,z+.16,.121,.153,.049,[],3);
      dot('#975d39',x+.051,2.069,z+.146,.079);
      egg(pink,2.222*d,1.617,z-.017,.913,.443,.144,[],3);
      for(let f=-1;f<2;f++)box('#e27461',2.222*d+f*.174,1.637,z+.057,.041,.2,.026,.012,[0,0,-.39],3);
      if(rabbit||elephant)egg(shade,x,2.876,2.922,.402,.084,.064,[0,0,-d*.216]);
    }
    if(rabbit){
      for(let d of [-1,1]){
        egg('#fff0cd',d*.35,1.692,2.924,1.011,.815,.381);
        box('#fff2d8',d*.145,1.128,2.987,.262,.483,.248,.071);
        egg('#b16746',d*.235,1.452,3.069,.421,.074,.048,[0,0,d*.314]);
        for(let j=0;j<3;j++)dot('#bc7048',d*(.55+.108*(j%2)),1.723-.133*(j>>1),3.112,.066);
      }
    }
    if(active(5)){
      fixed();
      front(shade,0,2,2.946,1.592,1.592,.167);
      front(shade,0,2,-2.944,1.651,1.651,.155);
      mount(5);
      front(rail[5],0,2,3.06,1.387,1.387,1.935,.113);
      front(rail[5],0,2,-3.187,1.391,1.391,1.713,.138);
      front('#efb861',0,2,-4.043,1.124,1.124,.138,.056);
      front(rail[5],0,2,-4.119,.894,.894,.086,.043);
      for(let t of [3.042,3.824])front('#a8c8d9',0,2,t,1.397,1.397,.058,.022);
      front('#8ab9cd',0,2,4.015,1.27,1.27,.304,.12);
    }else fixed();
    const nose=active(5)?4.127:3.105;
    if(rabbit){
      egg('#63372b',0,2,nose,.652,.438,.381,[],3);
      egg('#c58666',-.09,2.071,nose+.172,.177,.078,.02,[],3);
    }
    if(elephant){
      for(let t=0;t<6;t++){
        const a=t*.46;
        egg(t%2?'#78a6be':'#8cb7cf',.685*(1-cos(a)),1.711-1.054*sin(a),nose+.269*t,1.255-.049*t,1.261-.04*t,.923);
      }
      egg(rail[5],1.157,1.209,nose+1.55,1.107,1.146,.752);
      front('#425b78',1.207,1.287,nose+1.915,.591,.508,.1);
    }
    if(bird){
      egg('#c5662d',0,1.794,nose+.042,1.294,.711,.966);
      egg('#ffa934',0,2.05,nose+.193,1.637,.743,1.231);
      for(const d of [-1,1])dot('#ab5830',d*.312,2.26,nose+.645,.096);
    }
    if(whale){
      egg(cream,0,1.724,nose,1.976,1.067,.457);
      for(let i=-4;i<5;i++)egg(ink,.169*i,1.544+.013*i*i,nose+.218-.0075*i*i,.265,.094,.091,[0,0,.132*i],3);
    }
    return m.objects;
  }
  window.WoodToys={create,rail};
})();
