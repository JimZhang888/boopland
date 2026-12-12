// All pieces are drawn on the same 200-unit sheet. The game uses the
// feature coordinates on that sheet for its pencil marks, even after rotation.
const Sketch = (() => {
  const ink='#57463c', dark='#413632', milk='#fff7df', rose='#ec967c', moss='#759974';
  const coats=[
    ['#fffaf0','#ebd8be','#eaab99'], // rabbit
    ['#f2b768','#d58845','#f2a88d'], // tabby
    ['#e3ac76','#b37a50','#995e44'], // bear
    ['#ee9853','#c56640','#654739'], // fox
    ['#bec1b3','#909287','#58514c'], // raccoon
    ['#f8b5a6','#db8d83','#dc887b'], // piglet
    ['#fff8e5','#e2d7bd','#524e4a'], // panda
    ['#b6c6ca','#849ba2','#e8a494'], // koala
    ['#ffebbc','#ebcc97','#ad714d'], // puppy
    ['#db9063','#b56547','#914f35'], // squirrel
    ['#596878','#475360','#eda34f'], // penguin
    ['#e5ad78','#c38a57','#de9476']  // fawn
  ];
  const cloth=['#d76c52','#67968c','#da9a37','#7794ac','#bc777c'];
  const shape=d=>new Path2D(d);
  function paint(a, style, size=440) {
    const sheet=document.createElement('canvas');
    sheet.width=sheet.height=size;
    const c=sheet.getContext('2d');
    c.scale(size/200,size/200);
    c.lineCap=c.lineJoin='round';
    let seed=7121;
    function rand(){ seed=seed*16807%2147483647; return seed/2147483647 }
    const [fur,shade,inner]=coats[a], {ear=0,tail=0,eyes=0,mouth=0,neck=0,hat=0,paw=0,bib=0,mark=0,tone=0}=style;
    const scarf=cloth[tone], foot=a===10?inner:a===6?'#5c554f':fur;
    function paper(path,fill,line=ink,w=2.15){
      const p=typeof path==='string'?shape(path):path;
      if(fill){c.fillStyle=fill; c.fill(p)}
      if(line){
        c.lineWidth=w;c.strokeStyle=line;c.stroke(p);
        if(w>=1.6) {
          c.save(); c.translate(-.74,.85); c.globalAlpha*=.35;
          c.lineWidth=w*.65;c.stroke(p);c.restore();
        }
      }
    }
    const wash=(p,f)=>paper(p,f,null);
    const pen=(p,col=ink,w=1.45)=>paper(p,null,col,w);
    function oval(x,y,rx,ry,f,line=null,w=2,r=0){
      const p=new Path2D();p.ellipse(x,y,rx,ry,r,0,Math.PI*2);paper(p,f,line,w)
    }
    function local(x,y,angle,fn,flip=false){
      c.save();c.translate(x,y);c.rotate(angle);if(flip)c.scale(-1,1);fn();c.restore()
    }
    function pair(fn){fn(false);local(200,0,0,()=>fn(true),true)}
    function tint(y,h,f=fur,s=shade){
      const g=c.createLinearGradient(90,y,103,y+h);
      g.addColorStop(0,f);g.addColorStop(.64,f);g.addColorStop(1,s);return g
    }
    function star(x,y,r,f){
      const p=new Path2D();
      for(let i=0;i<10;i++){
        const u=i*Math.PI/5-1.74, rr=i%2?r*.52:r;
        p.lineTo(x+Math.cos(u)*rr,y+Math.sin(u)*rr)
      }
      p.closePath();paper(p,f,ink,1.7)
    }
    function flower(x,y){
      local(x,y,-.12,()=>{
        paper('M-3 -6C-9 -22 9 -22 6 -7C19 -15 23 3 9 3C19 16 2 21 0 8C-6 21 -20 11 -10 2C-24 -4 -11 -16 -3 -6Z','#fffce1',ink,1.65)
        oval(0,0,5,5,'#e5a345',ink,1.3)
      })
    }
    // Soft ground and dry pencil under the feet.
    oval(100,179,60,7,'#89674624');
    oval(102,178,50,4,'#88593023');
    pen('M38 180l12 1m7 2l23 1m49 -1l29 -3m-4 4l11 -2','#aa886575',1.25)
    function plume(){
      if(a===9){
        paper('M127 169C176 181 201 135 187 102C176 72 145 77 145 99C146 111 159 117 166 105C172 126 158 134 132 132Z',tint(111,68))
        wash('M163 81C188 83 201 129 177 153Q191 124 174 105L172 114Q172 91 150 92Q154 83 163 81','#ffe1ac')
        pen('M153 150Q183 139 176 109M163 156l5 -5M155 160l3 -4','#975436',1.7)
      } else if(a===3){
        paper('M119 167Q128 136 151 134Q173 131 181 107Q187 117 185 127L191 120Q192 184 119 167Z',tint(125,47))
        wash('M162 132Q175 128 181 110Q185 115 184 131L190 124Q188 146 175 156L171 145L166 149L166 137L159 139Z',milk)
        pen('M146 160l6 -5m1 7l4 -5m-12 -13l7 -4','#ae5e35')
      } else if(a===1||a===4||a===8){
        const p='M123 166C156 188 187 160 185 127C184 107 165 109 163 126C161 153 147 154 122 140Z';
        paper(p,tint(106,65));
        c.save(); c.clip(shape(p));
        if(a===8)wash('M159 121Q174 138 192 135V107H160Z','#ad714d')
        else pen('M160 119Q173 130 191 126M157 135Q168 146 188 145M148 147Q155 161 172 165',a===4?inner:'#b56337',a===4?10:7)
        c.restore();pen(p,ink,2.15)
      } else if(a===5){
        pen('M130 160C154 168 177 149 165 140C149 130 147 156 163 150Q176 147 180 136',ink,9)
        pen('M130 160C154 168 177 149 165 140C149 130 147 156 163 150Q176 147 180 136',fur,5)
      } else if(a!==10){
        paper('M134 157Q129 135 146 139C160 126 176 145 168 157Q166 178 143 168Z',tint(135,35,a===0||a===11?milk:foot,shade))
        pen('M152 144l4 -2m-1 5l5 -3','#fff7e2b0')
      }
    }
    if(tail!==2)local(tail?200:0,0,0,plume,tail)
    // Ears have species-specific silhouettes and folds.
    pair(right=>{
      if(a===10)return;
      if(a===11){
        paper('M69 59C72 39 51 36 60 18Q64 12 67 20L68 29Q77 32 75 18C74 10 86 10 85 24Q85 35 75 40L81 54Z','#ae7c58')
        pen('M64 22l1 7m6 7l4 -3','#f4cb92')
      }
      const fold=right && ear===1;
      local(66,65, right && ear===2 ? -.55 : 0,()=>{
        if(a===0){
          if(fold){
            paper('M8 9C8 -14 -4 -52 -27 -46Q-49 -41 -52 -15Q-49 0 -35 -9L-21 -23L-18 7Z',tint(-45,53))
            wash('M-46 -14Q-33 -42 -19 -38Q-32 -34 -37 -14Q-42 -7 -46 -14',inner)
            pen('M-33 -12Q-20 -33 -13 -29')
          }else{
            paper('M-13 7C-21 -7 -38 -53 -21 -57C-2 -62 9 -21 10 -2Z',tint(-53,60))
            wash('M-12 -5C-19 -20 -27 -48 -19 -49Q-9 -51 0 -11Z',inner)
            pen('M-20 -41Q-20 -28 -14 -19','#f9d8bf',2)
          }
        }else if([2,4,6,7].includes(a)){
          if(fold){
            paper('M3 -12Q-20 -39 -38 -16Q-42 8 -12 16Z',foot)
            pen('M-33 -12Q-21 -20 -13 -11',shade,3)
          }else{
            const r=a===7?30:a===4?20:23;
            oval(-13,-6,r,r-1,a===6?inner:fur,ink,2.4)
            oval(-13,-5,r*.67,r*.68,a===6?'#806e63':inner)
            if(a===7)pen('M-37 -2l4 -5 -5 -2 4 -5m5 22l-3 -3m10 -25l5 2','#fff6df',3)
            else pen('M-24 -9q3 -8 10 -8','#ffedc27d',2)
          }
        }else if(a===8){
          if(fold)paper('M7 -6C5 -48 -36 -37 -30 -10Q-25 13 7 8Z',inner)
          else{
            paper('M6 -7C-20 -33 -50 15 -46 42Q-41 63 -18 49Q0 40 6 -7Z',inner)
            pen('M-38 41Q-39 18 -23 5m-11 43l4 -4','#efb375',2)
          }
        }else if(a===5 || fold){
          paper(fold?'M7 -3Q-1 -32 -24 -22L-49 3Q-52 14 -34 16L-16 21Z':'M5 2Q-2 -39 -28 -24L-39 -17Q-33 10 -13 17Z',fur)
          wash(fold?'M-40 7Q-14 -20 -6 -8L-25 14Z':'M-30 -15Q-17 -26 -10 -14L-16 6Z',inner)
        }else if(a===11){
          paper('M0 -2Q-25 -28 -50 -18Q-41 11 -11 12Z',fur)
          wash('M-39 -13Q-18 -15 -9 4Q-29 4 -39 -13',inner)
        }else{
          paper('M-26 19Q-37 -8 -29 -39Q-26 -44 -19 -41Q2 -33 15 -9Z',fur)
          wash('M-23 3Q-28 -8 -24 -32Q-10 -29 2 -10Z',a===1?'#ed967f':inner)
          if(a===3)wash('M-31 -18L-28 -39Q-25 -45 -4 -31L-15 -31L-13 -26Z',inner)
          if(a===9)pen('M-22 -34l-1 -13m4 13l6 -11m-6 12l11 -5',ink,2.5)
          pen('M-17 -5l-4 -7 -1 6 -3 -2','#ffe6c6',2.5)
        }
      })
    })
    paper('M54 153Q59 107 99 107Q139 105 146 152Q153 182 100 180Q45 182 54 153Z',tint(120,60))
    oval(100,154,31,23,milk)
    if(bib===1)pen('M76 143Q99 154 125 143M73 155Q99 167 127 155',scarf,6)
    if(bib===2)star(100,154,15,'#f1bf54')
    if(bib===3)paper('M100 168Q71 150 87 143Q95 140 100 148Q109 136 116 147Q121 155 100 168Z',rose,ink,1.6)
    pair(()=>{
      oval(68,167,15,17,foot,ink,2.2,-.46)
      if(a!==10){
        oval(69,170,8,6,a===6?'#eda288':'#eca082',null,1,-.4)
        for(let i=0;i<3;i++)oval(58+6*i,162-i*1.9,2.1,2.6,a===6?rose:'#b97558')
      }else pen('M58 172l4 -6m2 10l4 -6','#b86d37')
    })
    function hands(front){
      pair(right=>{
        if(front!==(!right&&!!paw))return
        if(!right && paw){
          const waving=paw===1;
          local(63,139,waving?.15:-.78,()=>{
            paper('M2 5Q-12 25 -30 2C-39 -6 -40 -26 -27 -29Q-16 -33 -13 -19L-11 -14L-2 -7',foot)
            oval(-26,-13,7,6,rose)
            pen('M-33 -20l1 -2m6 0l1 -3m5 4l1 -1','#995b49',2)
          })
        }else{
          paper('M58 124C46 141 60 159 77 151C89 144 76 128 70 127',foot)
          pen('M65 151l-1 -4m7 4l-2 -4','#87614e')
        }
      })
    }
    hands(false)

    // Knit collar, loose end, stitch marks and bows.
    c.save(); c.translate(0,4)
    if(neck===1||neck===2||neck===5){
      local(neck===2?200:0,0,0,()=>{
        paper('M122 127Q145 124 156 151L136 159Q133 145 119 136Z',scarf)
        pen('M135 150l16 -7M131 143l14 -7','#ffefc3',2.6)
        pen('M140 158l2 4m3 -6l2 4m3 -7l3 4m1 -6l4 4',ink,1.8)
      },neck===2)
      paper('M57 111Q68 104 135 109Q149 111 143 128Q107 147 58 129Q51 121 57 111Z',scarf)
      pen('M60 125Q99 141 140 124','#723e345f',3.2)
      if(neck!==5)for(let i=-3;i<=3;i++)pen('M'+(100+i*10)+' '+(126-i*i*.6)+'l-2 6','#fff1ca',3.2)
      else pen('M61 123Q102 137 137 122','#ffefcd',3)
    }else if(neck===3||neck===4){
      local(neck===4?200:0,0,0,()=>{
        paper('M82 130Q57 109 60 134Q57 155 82 139Q106 158 104 135Q107 115 82 130Z',scarf)
        pen('M68 133l10 2m11 0l7 -2','#863f36')
        oval(82,135,6,7,'#f2bf65',ink)
      },neck===4)
    }
    c.restore()
    // Face, cheeks and markings.
    const head=a===3||a===9?
      'M34 90Q40 48 83 46Q79 43 84 39L99 45Q101 39 109 39L110 45Q157 45 165 88L176 84L170 99L178 98Q163 130 100 130Q43 130 22 99L30 99L23 85Z':
      a===10?'M40 91C43 57 64 42 90 42L85 36Q92 34 99 41Q101 34 111 33L110 41C139 42 162 60 162 98Q162 132 100 132Q32 132 40 91Z':
      'M35 93C36 65 55 46 89 45L85 40Q93 37 99 44Q106 38 113 40L110 45Q158 46 165 90C178 121 145 132 101 131C56 132 23 121 35 93Z';
    paper(head,tint(46,89),ink,2.4)
    c.save();c.clip(shape(head))
    wash('M26 105Q43 132 115 125Q145 125 172 101L168 134H27Z','#7e4b2920')
    if(a===10)wash('M42 109C44 61 82 56 100 83C117 55 157 65 160 106Q145 139 99 133Q52 140 42 109',milk)
    if([1,3,9,11].includes(a)){
      wash('M22 92Q55 88 77 104Q100 87 123 104Q144 89 178 92L185 136H16Z',milk)
      if(a===11)wash('M89 54Q98 77 86 106H114Q102 78 111 54Q100 65 89 54',milk)
    }
    pair(right=>{
      if(a===4)wash('M24 73Q58 93 75 79Q88 77 94 99Q82 117 35 111Z',inner)
      if(a===6)oval(74,92,17,22,inner,null,1,.7)
      if(a===8&&!right)wash('M20 43H83C90 59 106 89 82 102Q58 115 40 104Z',inner)
      if(a===1)pen('M33 83l15 7 -17 1m3 10l14 0 -16 7','#bd683e',4)
      if(a===11){oval(55,77,6,4,milk); oval(68,66,4,4,milk); oval(57,68,3,3,milk)}
      if(a===9||a===3)pen('M41 86l5 4m0 -7l3 4','#ffcf91',2)
    })
    if(a===1){
      wash('M77 46Q85 90 92 45Q99 97 107 45Q115 87 122 44Z','#bd693a')
      pen('M95 47l4 13','#e48b4d',2)
    }
    if(a===9)pen('M86 53l2 12m10 -12l1 16m12 -14l-1 10','#a95b3a',4)
    if(a===4)wash('M84 44Q101 95 116 45Z',milk)
    if([2,4,7,8].includes(a))oval(100,107,22,15,milk)
    c.restore()
    if(mark){
      local(mark===2?200:0,0,0,()=>{
        if(mark<3)flower(52,64)
        if(mark===3)star(52,64,16,'#f5c85c')
        if(mark===4)paper('M53 79C18 58 45 44 52 55C67 41 83 60 53 79',rose)
      },mark===2)
    }
    const pale=a===4||a===6;
    pair(right=>{
      const blush=c.createRadialGradient(53,105,1,53,105,15)
      blush.addColorStop(0,'#ef806dbd');blush.addColorStop(1,'#f39d8400')
      oval(53,105,16,10,blush)
      pen('M45 107l3 -5m3 6l3 -6m2 6l3 -5','#db8169',1.2)
      if(a===1)pen('M40 103l-16 -4m17 10l-16 3',ink)
      const x=73,y=92;
      const closed=eyes===1||(eyes===2&&right)||(eyes===3&&!right);
      if(closed)pen('M65 95Q72 83 81 94',pale?milk:dark,4.1)
      else if(eyes===4)pen('M65 91Q72 101 81 90',pale?milk:dark,3.9)
      else if(eyes===7)star(x,y,11,'#ffc551')
      else{
        const gaze=eyes===5||eyes===6;
        if(gaze)oval(x,y,11,10,'#fffcef',ink,1.5)
        const dx=(right?-1:1)*(eyes===5?-4:eyes===6?4:0)
        oval(x+dx,y,5.7,7,dark,pale?milk:null,2.2)
        oval(x+dx-1.3,y-3,1.8,1.9,'#fff9df')
      }
      if(!pale&&a!==10)pen('M67 77q4 -3 8 -2',a===8&&!right?milk:'#795744',1.85)
    })
    if(mouth===1){
      paper('M89 107Q100 112 111 107Q110 124 100 123Q91 122 89 107',dark)
      wash('M93 116Q101 111 107 116Q101 128 93 116',rose)
    }else if(mouth===2)oval(100,114,6.3,7.8,dark)
    else if(mouth===3){
      paper('M94 108H106L105 122H95Z','#fffdf5')
      pen('M100 111v10')
    }else pen('M100 104Q100 115 89 110M100 106Q101 115 111 109',dark,2.35)
    if(a===5){
      oval(100,99,15,10,'#ec9184',ink)
      pair(()=>oval(94,99,2.4,4,'#804740'))
    }else if(a===10)paper('M86 101Q100 88 114 101L100 110Z','#f6b348')
    else if(a===7){
      oval(100,97,10,13,dark,ink)
      pen('M95 94l2 -4','#b8917c',2.7)
    }else{
      const r=[0,1].includes(a)?6:a===2||a===8?10:8;
      local(100,101,0,()=>{
        c.scale(r/8,r/8)
        paper('M-8 -1Q-9 -6 0 -5Q10 -6 8 -1Q0 11 -8 -1',r===6?'#d57d72':dark,ink,1.8)
        pen('M-4 -2h3','#fff0cb',1.1)
      })
    }
    
    hands(true)
    if(hat){
      if(hat===1){
        paper('M99 52Q96 36 105 22',moss,ink,3)
        paper('M102 36Q80 41 77 20Q101 17 102 36M102 31Q125 33 128 13Q106 10 102 31',moss)
        pen('M87 27l10 6m11 -9l11 -6','#e2df95',2)
      }else if(hat===2){
        paper('M68 53C52 37 83 21 102 25Q141 23 137 45L130 51Q105 56 68 53',scarf)
        paper('M69 48Q98 43 132 47L131 56Q100 53 70 59Z',scarf)
        oval(100,23,6,4,scarf,ink)
        pen('M77 39q4 -6 14 -7m-14 21l30 -3','#fff2bd',2)
      }else if(hat===3){
        paper('M79 54L73 23L90 35L99 15L111 34L128 21L122 53Z','#ffcf60')
        oval(100,40,5,5,scarf,ink,1.4)
        pen('M81 49l38 -2','#e49146',2.7)
      }else{
        paper('M73 50Q74 18 99 18Q126 18 128 49Z',scarf)
        paper('M70 47Q92 39 131 45L132 58Q101 53 69 60Z',scarf)
        for(let i=0;i<7;i++)pen('M'+(76+i*8)+' 48l-1 7','#ffecbd',2)
        oval(hat===4?83:117,19,10,10,milk,ink)
      }
    }
    // Pigment speckle is fixed in paper space, never a puzzle clue.
    c.globalCompositeOperation='source-atop'
    for(let i=0;i<4100;i++){
      c.fillStyle=i%2?'#fffdf530':'#85462912'
      c.fillRect(15+rand()*170,10+rand()*175,.3+rand()*1.1,.25+rand()*.75)
    }
    return sheet
  }
  return {paint}
})()
