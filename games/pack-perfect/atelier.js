/* Little models in local coordinates, in grid units. */
const Atelier=(()=>{
  'use strict';
  const {mesh}=Paper3D, {turn,unit}=Packing;
  const cream='ffedc5',milk='fff6e2',ink='503c35',saddle='a45535',brass='efa94d',gold='ffcf63',
    coral='db5940',rose='f08e72',sky='83bac3',pine='46877b',leaf='87a550',navy='3b5564',blue='6598b6';
  const front=turn('x',-Math.PI/2), across=turn('y',Math.PI/2);
  const models={
    // Four joined wood blocks. The offsets are also the occupied cells
    // relative to the centre of the 2 × 2 × 2 local bounding box.
    blocks({box,drum,rod,group}){
      const cubes=[
        [-.5,-.5,-.5,'e3aa53'],[.5,-.5,-.5,'cb6249'],
        [-.5,.5,-.5,'519982'],[-.5,-.5,.5,'6492b5']
      ];
      cubes.forEach(([x,y,z,col],idx)=>{
        box(x,y,z,.967,.967,.967,col,.084);
        const face=()=>{
          box(0,0,0,.733,.733,.023,cream,.011);
          box(0,0,.013,.663,.663,.012,col,.006);
          if(idx===1){
            for(let i=0;i<3;i++){
              const p=i*2*Math.PI/3,q=(i+1)*2*Math.PI/3;
              rod([Math.sin(p)*.224,-Math.cos(p)*.224,.028],[Math.sin(q)*.224,-Math.cos(q)*.224,.028],.028,cream);
            }
          }else if(idx===2){
            drum(0,0,.024,.206,.026,cream);
            drum(0,0,.041,.141,.015,col);
          }else{
            for(const sign of [-1,1]){
              box(sign*.19,0,.027,.047,.424,.024,cream);
              box(0,sign*.19,.027,.424,.047,.024,cream);
            }
          }
        };
        if(idx!==0){
          group(x,y,z+.483,unit,face);
          group(x,y+.483,z,front,face);
          group(x+.483,y,z,across,face);
        }
      });
    },
    camera({box,drum,oval,group}){
      box(0,-.117,-.03,1.86,.69,.82,'ba493c',.13);
      box(0,-.113,.25,1.89,.71,.24,cream,.085);
      box(0,-.113,-.36,1.87,.694,.15,'e9b876',.07);
      box(0,-.097,.387,.6,.42,.18,'f6d599',.064);
      box(.01,.11,.39,.36,.07,.126,navy,.024);
      drum(.637,-.09,.387,.143,.082,saddle);
      drum(.637,-.09,.446,.12,.06,coral);
      drum(-.65,-.09,.389,.172,.06,brass);
      for(let i=0;i<3;i++) box(-.65+i*.064,-.091,.42,.021,.16,.02,cream);
      box(-.62,.24,.213,.34,.058,.163,saddle,.025);
      box(-.62,.268,.213,.263,.03,.101,'4f838c',.014);
      box(.684,.225,-.073,.295,.102,.413,'943d31',.048);
      for(let i=0;i<3;i++) box(.625+i*.064,.278,-.073,.022,.022,.291,'d5704d');
      group(.066,.212,-.033,front,()=>{
        drum(0,0,.016,.424,.135,'743e34',.035,32);
        drum(0,0,.086,.38,.098,cream,.028,32);
        drum(0,0,.148,.322,.115,navy,.016,32);
        drum(0,0,.205,.27,.029,'d29a57',.01,32);
        oval(0,0,.215,.228,.228,.056,'305468',24);
        oval(.018,.034,.241,.162,.14,.035,'467788');
        oval(.081,-.087,.264,.058,.047,.012,'e2f3dc');
        oval(-.077,.061,.271,.026,.027,.008,'9ed5d7');
        drum(-.69,.065,.056,.074,.03,gold);
      });
      box(0,-.465,-.035,1.34,.036,.56,ink,.016);
      box(0,-.488,-.035,1.23,.01,.464,'7cabb3');
    },
    bear({oval,box,drum,group}){
      const fur='d8964a',tan='eeaf61', paw='ffdb9b';
      oval(0,.005,-.18,.306,.285,.296,fur);
      oval(0,.225,-.177,.208,.108,.231,paw);
      for(const s of [-1,1]){
        oval(.298*s,-.068,.305,.151,.134,.153,fur);
        oval(.298*s,.018,.315,.094,.072,.09,'e28c6a');
        oval(.292*s,.083,-.178,.126,.141,.179,tan);
        oval(.208*s,.235,-.332,.158,.17,.138,tan);
        oval(.208*s,.367,-.324,.099,.056,.086,paw);
      }
      drum(0,.002,-.071,.301,.103,pine,.033);
      group(0,-.025,.132,turn('x',.35),()=>{
        oval(0,0,0,.393,.32,.297,tan,24);
        for(const s of [-1,1]){
          oval(.145*s,.296,.033,.032,.026,.044,ink);
          oval(.15*s,.316,.05,.01,.008,.011,milk,8);
          oval(.226*s,.255,-.031,.052,.019,.032,'ec805d');
          oval(.06*s,.298,-.068,.09,.052,.071,paw);
        }
        oval(0,.35,-.021,.056,.026,.035,ink);
        box(0,.348,-.061,.012,.01,.046,ink);
      });
      oval(.117,.278,-.119,.096,.057,.054,pine);
      oval(-.076,.292,-.119,.096,.05,.054,pine);
      oval(.022,.335,-.112,.043,.03,.05,cream);
    },
    cake({drum,oval,group}){
      drum(0,0,-.378,.47,.124,'ea9d60',.025,28);
      drum(0,0,-.251,.441,.163,'f8c374',.018,28);
      drum(0,0,-.14,.447,.079,'c84245',.015,28);
      drum(0,0,-.016,.441,.171,'f8c374',.01,28);
      drum(0,0,.099,.456,.135,'ffebd5',.032,28);
      for(let i=0;i<13;i++) group(0,0,0,turn('z',i*2*Math.PI/13),()=>{
        oval(.359,0,.137,.104,.105,.109,milk,10);
      });
      oval(-.032,0,.277,.189,.166,.181,'e5463f',18);
      for(const i of [-1,0,1]) {
        oval(.072*i-.035,.157-.019*Math.abs(i),.316,.015,.012,.022,cream,8);
        oval(.098,.096*i,.381-.044*Math.abs(i),.016,.017,.011,cream,8);
      }
      oval(.132,-.128,.301,.067,.113,.045,leaf);
      oval(.162,-.018,.274,.094,.04,.044,'60934e');
    },
    flask({drum,oval,rod,group,box}){
      drum(0,0,-.127,.424,1.61,'72b1ae',.092,28);
      drum(0,0,-.849,.43,.193,pine,.058,28);
      drum(0,0,.602,.406,.127,cream,.018);
      drum(0,0,.754,.442,.272,coral,.049,28);
      drum(0,0,.882,.345,.061,'ec8862');
      box(0,-.053,.923,.366,.148,.074,cream,.026);
      for(let i=0;i<4;i++)group(0,0,0,turn('z',i*Math.PI/2),()=>{
        oval(0,.414,-.088,.206,.023,.218,cream,20);
        oval(0,.438,-.089,.082,.009,.079,brass);
        for(let j=0;j<8;j++) {
          const c=Math.cos(j*Math.PI/4),s=Math.sin(j*Math.PI/4);
          rod([c*.103,.436,-.089+s*.103],[c*.151,.436,-.089+s*.151],.013,brass);
        }
      });
    },
    roll({group,drum,box,rod}){
      group(0,0,0,across,()=>{
        drum(0,0,0,.445,2.881,'71a594',.085,28);
        for(const s of [-1,1]){
          drum(0,0,1.417*s,.383,.074,cream,.032,28);
          drum(0,0,1.45*s,.29,.047,'90b99c',.021,28);
          drum(0,0,1.472*s,.179,.032,cream);
          drum(0,0,1.488*s,.079,.014,pine);
          for(const j of [1.16,1.257,.13])drum(0,0,j*s,.45,.042,'f8dd9b',.008,28);
          drum(0,0,.799*s,.472,.205,saddle,.022,28);
          box(-.436,.093,.799*s,.072,.213,.244,brass,.028);
          box(-.47,.093,.799*s,.026,.137,.159,saddle);
        }
      });
      rod([-.79,-.166,.423],[.79,-.166,.423],.052,saddle);
    },
    book({box,rod,oval,drum,group}){
      box(0,0,-.318,1.93,1.84,.298,'b96a43',.067);
      box(.036,0,-.307,1.87,1.775,.189,'f1cf9d',.067);
      box(0,0,-.142,1.9,1.84,.1,rose,.04);
      box(.02,0,-.067,1.81,1.77,.117,'446a7e',.04);
      box(.041,0,.137,1.738,1.69,.352,'f1dcae',.04);
      for(const z of [.075,.211])box(.044,.844,z,1.616,.009,.012,'ccaa79');
      box(.025,0,.351,1.846,1.778,.124,'5689a5',.054);
      box(-.809,0,.171,.203,1.785,.5,'426c84',.087);
      box(.683,0,.31,.104,1.803,.247,'e6a549',.025);
      box(.3,.793,.012,.173,.389,.029,coral);
      group(-.066,-.088,.42,turn('z',.112),()=>{
        box(0,0,0,1.085,.906,.038,cream,.016);
        box(0,-.064,.021,.94,.662,.015,sky);
        drum(.228,-.197,.035,.121,.017,gold);
        for(const [a,b,c] of [[-.122,.053,'467b65'],[.119,.127,'83a25e']]){
          rod([a-.29,b+.112,.04],[a,b-.179,.04],.038,c);
          rod([a,b-.179,.04],[a+.282,b+.112,.04],.038,c);
        }
        for(let i=0;i<3;i++) box(-.324+i*.164,.35,.026,.107,.023,.018,saddle);
      });
    },
    lunch({box,drum,oval,group}){
      box(0,0,-.155,1.922,1.912,.62,'b04737',.171);
      box(0,0,.064,1.949,1.947,.162,'7b392d',.078);
      box(0,0,.224,1.91,1.91,.261,'e4593e',.118);
      box(0,0,.347,1.726,1.726,.071,'f18451',.034);
      for(const s of [-1,1])box(.676*s,0,.127,.136,1.961,.568,cream,.034);
      drum(0,0,.39,.476,.039,'fbc566',.015,32);
      drum(0,0,.413,.42,.02,cream,.007,32);
      for(let i=0;i<6;i++)group(0,0,.436,turn('z',i*Math.PI/3),()=>oval(0,-.191,0,.081,.151,.021,coral));
      drum(0,0,.458,.093,.024,brass);
    },
    boot({box,oval,drum,group,rod}){
      box(0,0,-.833,.929,1.935,.25,'815033',.104);
      box(0,0,-.54,.885,1.905,.487,'ed9c2c',.219);
      oval(0,.224,-.362,.431,.649,.319,'f9b533');
      box(0,-.472,.127,.894,.949,1.54,'f2ab30',.205);
      box(0,-.472,.787,.946,.982,.271,coral,.116);
      oval(0,-.472,.913,.393,.411,.043,'7e4332');
      oval(0,-.473,.936,.329,.331,.029,ink);
      for(const s of [-1,1]){
        oval(s*.439,-.482,.37,.039,.226,.225,cream);
        oval(s*.462,-.485,.376,.032,.126,.119,coral);
      }
      for(let i=0;i<3;i++) rod([-.24,.006,.204+i*.115],[.24,.006,.204+i*.115],.032,saddle);
    },
    bag({box,rod,oval}){
      box(0,-.044,-.088,1.863,.846,1.728,'558775',.213);
      box(0,.337,-.438,1.478,.249,.716,'82a879',.098);
      box(0,.333,.251,1.77,.193,.886,'79a77f',.096);
      box(0,-.094,.791,.786,.239,.313,saddle,.118);
      box(0,-.094,.734,.49,.251,.144,'b4703c',.055);
      for(const s of [-1,1]){
        box(s*.519,.431,.013,.184,.077,.824,saddle,.036);
        box(s*.519,.472,-.087,.244,.041,.223,brass,.02);
        box(s*.519,.495,-.088,.143,.01,.112,saddle);
        box(s*.519,-.445,-.076,.264,.092,1.421,'bd723f',.041);
      }
      box(0,.436,.277,.426,.039,.222,'ffd6a1',.019);
      rod([-.136,.457,.276],[.136,.457,.276],.019,saddle);
    },
    lamp({drum,rod,group,oval}){
      drum(0,0,-.766,.461,.362,'357c72',.079);
      drum(0,0,-.542,.435,.133,brass,.036);
      drum(0,0,-.042,.394,.914,'ffde8a',.116);
      drum(0,0,.423,.459,.139,pine,.036);
      oval(0,0,.48,.4,.4,.199,pine);
      drum(0,0,.701,.18,.146,saddle);
      for(const s of [-1,1]){
        rod([s*.39,0,-.522],[s*.39,0,.419],.047,navy);
        rod([s*.408,0,.419],[s*.274,0,.923],.039,brass);
      }
      rod([-.272,0,.92],[.272,0,.92],.05,saddle);
      group(0,.437,-.754,front,()=>drum(0,0,0,.095,.101,brass));
    },
    pillow({box,oval,group,drum}){
      box(0,-.456,0,2.885,.95,.877,'8eadca',.429);
      for(const s of [-1,1]){
        box(s*.989,.118,0,.947,1.681,.897,'8eadca',.437);
        oval(s*.986,.562,.323,.289,.244,.091,'b6cdd7');
        oval(s*.988,.593,.401,.102,.09,.048,navy);
        oval(s*1.024,.603,.449,.021,.018,.011,milk);
      }
      for(let i=-2;i<=2;i++) drum(i*.327,-.454,.439,i%2?.061:.079,.012,cream,.004);
    },
    pencils({box,group,drum,rod}){
      box(0,0,-.053,2.937,.909,.841,'c57845',.174);
      box(0,0,.194,2.959,.939,.423,'e3a244',.139);
      box(0,0,.402,2.598,.027,.028,ink);
      for(let i=0;i<31;i++) box(i*.077-1.131,.004,.416,.031,.094,.019,cream);
      box(1.136,0,.429,.192,.204,.076,brass,.024);
      rod([1.132,0,.448],[.898,.236,.447],.037,saddle);
      box(0,.462,.026,.651,.038,.301,cream,.019);
      for(let i=-1;i<=1;i++)box(.167*i,.49,.026,.09,.028,.112,[coral,pine,blue][i+1]);
    },
    mallet({box,group,drum,oval}){
      box(0,-.457,0,2.79,.908,.912,'d86746',.152);
      for(const s of [-1,1]){
        box(1.254*s,-.457,0,.382,.97,.973,'e99140',.131);
        box(.86*s,-.457,0,.099,.93,.938,cream,.049);
      }
      group(0,.46,0,front,()=>{
        drum(0,0,0,.329,.942,'d89a56',.068);
        drum(0,0,.313,.351,.281,pine,.047);
      });
      drum(0,-.457,.46,.295,.033,cream);
      drum(0,-.457,.481,.202,.023,pine);
    }
  };
  const library=new Map();
  function item(key){
    if(!library.has(key))library.set(key,mesh(models[key]));
    return library.get(key);
  }

  const palettes=[
    ['d68a4a','e8b679','a55532','f5d597','e3bc84'],
    ['579488','9ac2a4','386960','daf0cb','b4cba8'],
    ['cf6650','efaa7e','9c4b3d','ffe3bb','e5bd97'],
    ['5a86a6','90b6c3','425d78','e5e5c8','c2c8b8'],
    ['987095','c8a1ad','674865','ffe7ca','d8bdaa'],
    ['336875','70a7aa','254655','f8dca7','d9bb87']
  ];
  // A low section on the camera side keeps the first layer reachable.
  function suitcase(L,sx,sy,closing=false) {
    const {w,d,h}=L, [hide,trim,edge,liner,pad]=palettes[Math.floor(L.index/4)];
    const key=['box',L.index,sx,sy,closing].join('/');
    if(!library.has(key)) library.set(key,mesh(({box,rod,drum,group,oval})=>{
      box(0,0,-.187,w+.434,d+.433,.318,edge,.126);
      box(0,0,-.074,w+.393,d+.399,.141,pad,.053);
      for(let x=0;x<w;x++)for(let y=0;y<d;y++){
        const u=x+.5-w/2,v=y+.5-d/2;
        box(u,v,-.03,.971,.971,.077,liner,.037);
        for(let j=-2;j<=2;j++){
          box(u+.179*j,v-.437,.011,.095,.019,.012,pad);
          box(u-.437,v+.179*j,.011,.019,.095,.012,pad);
        }
      }
      for(let side=0;side<4;side++){
        const width=side%2?d:w, depth=side%2?w:d;
        const near=[sy>0,sx>0,sy<0,sx<0][side];
        const a=near&&!closing?.292:h-.014;
        group(0,0,0,turn('z',-side*Math.PI*.5),()=>{
          const v=depth*.5+.103;
          box(0,v,(a-.278)*.5,width+.355,.211,a+.261,hide,.092);
          box(0,v-.088,a*.48,width+.139,.061,a-.039,trim,.028);
          box(0,v,a-.021,width+.35,.246,.102,edge,.051);
          box(0,v,a+.019,width+.31,.148,.049,trim,.021);
          const count=Math.round(width*6);
          for(let j=0;j<count;j++) {
            const u=(j+.5)*width/count-width/2;
            box(u,v,a+.043,.092,.023,.009,cream);
            box(u,v+.105,a-.153,.083,.015,.016,'efc583');
          }
          for(const s of [-1,1]){
            const u=s*(width/2-.167);
            box(u,v+.086,-.097,.412,.124,.439,saddle,.054);
            group(u,v+.149,.001,front,()=>drum(0,0,0,.043,.027,gold,.01,10));
            if(!side){
              const t=s*width*.298;
              box(t,v+.132,.006,.294,.071,.411,saddle,.035);
              box(t,v+.164,.081,.244,.084,.241,brass,.037);
              box(t,v+.212,.114,.126,.043,.096,'fff099',.021);
              group(t,v+.19,-.105,front,()=>drum(0,0,0,.03,.029,gold,.011,10));
              box(s*.533,v+.144,-.027,.206,.121,.239,'9f512f',.047);
              rod([s*.534,v+.14,-.024],[s*.49,v+.452,-.044],.056,brass);
            }
          }
          if(!side){
            box(0,v+.461,-.039,1.118,.18,.205,'87412b',.081);
            box(0,v+.466,.056,.909,.066,.033,'bf7942',.015);
          }
        });
      }
      for(const s of [-1,1])for(const t of [-1,1]){
        const x=s*(w/2+.055),y=t*(d/2+.055);
        box(x,y,-.116,.377,.376,.423,saddle,.093);
        drum(x,y,.095,.06,.021,brass,.01,12);
      }
    }));
    return library.get(key);
  }
  function lid(L){
    const {w,d}=L,[hide,trim,edge]=palettes[Math.floor(L.index/4)],key='lid'+L.index;
    if(!library.has(key))library.set(key,mesh(({box,group,rod,drum})=>{
      box(0,0,.139,w+.43,d+.43,.31,edge,.141);
      box(0,0,.264,w+.411,d+.411,.377,hide,.168);
      box(0,0,.445,w+.056,d+.056,.079,trim,.039);
      for(const s of [-1,1]){
        const x=s*w*.298;
        box(x,0,.443,.219,d+.338,.145,saddle,.071);
        box(x,d*.5+.181,.193,.222,.128,.447,saddle,.061);
        box(x,d*.5+.235,.095,.223,.079,.238,brass,.03);
        for(let j=-5;j<=5;j++) box(x,d*.089*j,.518,.018,.107,.01,'fbd196');
      }
      group(0,0,.503,turn('z',-.152),()=>{
        drum(0,0,.014,.676,.076,cream,.027,36);
        drum(0,0,.051,.572,.031,pine,.012,36);
        for(const [a,b] of [[[ -.299,-.023],[-.051,.224]],[[-.051,.224],[.319,-.196]]])rod([...a,.09],[...b,.09],.063,milk,12);
      });
    }));
    return library.get(key);
  }
  function thumb(canvas,key){
    const r=new Paper3D.Renderer(), {w,d,h}=Packing.levels.flatMap(l=>l.items).find(a=>a.key===key).shapes[0];
    const W=canvas.width=240,H=canvas.height=172, a=.49,e=h>1?.51:.675;
    const k=Math.min(216/(w*Math.cos(a)+d*Math.sin(a)),163/((w*Math.sin(a)+d*Math.cos(a))*Math.sin(e)+h*Math.cos(e)));
    r.begin(W,H,a,e,k,W/2,H/2);
    r.add(item(key),2);
    canvas.getContext('2d').drawImage(r.finish(),0,0);
  }
  return {item,suitcase,lid,thumb};
})();
