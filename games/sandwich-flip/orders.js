// Width, row-major counter (dots are gaps), recipe from the bottom up.
window.SandwichOrders = [
  [2,"BB.E","BEB"],
  [2,"BBEC","BECB"],
  [2,"BBTC","BCTB"],
  [3,"BBC.LE","BELCB"],
  [3,"TBBC.E","BETCB"],
  [3,"BETBCL","BLETCB"],
  [3,"TBB.LE","BTELB"],
  [3,"EB.LBE.C.","BLECEB"],
  [3,"LLCBBT","BCLTLB"],
  [3,"CETBBT","BCTETB"],
  [3,"CL.BB..LE","BELCLB"],
  [3,".C.BBTC.L","BCTLCB"],
  [3,".C.TBB.LE","BETLCB"],
  [3,"HBBELE","BELHEB"],
  [3,"TBL.B.ELH","BLTLEHB"],
  [3,".C.BBH.CL","BCLHCB"],
  [3,"EH.BBH.CL","BHEHCLB"],
  [3,"THCCLB..B","BLCTHCB"],
  [3,"TB.LBE.CL","BCLETLB"],
  [3,"EHHTCB..B","BHTHECB"],
  [3,"THL.B.CBT","BLTHTCB"],
  [3,"H.TEBL.BE","BHETLEB"],
  [4,"HBCC.BET.L..","BLCETCHB"],
  [3,"LBBH.ECTT","BTCTELHB"],
  [3,"HBT.B.TUL","BTHULTB"],
  [4,"LCU..HBC..BE","BECULCHB"],
  [3,"EBB.UTCEH","BHCETEUB"],
  [3,"UCLBBEC.T","BUCELTCB"],
  [3,"THEC.HBBL","BTEHCLHB"],
  [4,"UTHH.CBB.L..","BHCUTLHB"],
  [3,"BLHB.TEEC","BHTLECEB"],
  [4,"EULB.HCB..TC","BUHECLCTB"],
  [4,"CUHL.BBL.T..","BLHLUCTB"],
  [4,"TC.UCEBL.UB.","BCUCTEULB"],
  [4,"EBBU.T.LUTH.","BETUHTULB"],
  [3,"CHLTEEUBB","BTEHCUELB"],
  [4,"HLBB.CUO.E..","BCEHLOUB"],
  [3,"LBU.BTEHE","BLHETEUB"],
  [4,"EOBB.OEU..CL","BEOCLOEUB"],
  [4,"TBOH.B.CHLC.","BCHLOCHTB"],
  [4,"HE.OTBLL.BU.","BLOLHTEUB"],
  [4,"OEU.LLB..EBC","BECLUEOLB"],
  [4,"UHOB.ETB..OC","BOCOUETHB"],
  [4,"HCOO..LLEBBT","BELTLOCHOB"],
  [4,"TULH.HB.EEBC","BHUTLEHECB"],
  [4,"LHBB..ELTOCE","BEOTELCHLB"],
  [4,"HU.LBBHTE.CU","BUHEHULTCB"],
  [4,"BBE.CUT.LUOH","BTUHOECULB"],
  [4,"BBCL.T.HULO.","BTOULCHLB"],
  [4,".CHUEHBUOLB.","BOELHUCUHB"],
  [4,"LU.TCOBBC.TH","BTCLCUOTHB"],
  [4,"LUC.TOO.HBBE","BTOULHOCEB"],
  [4,"CL.HOEBBT.CC","BCHELTCOCB"],
  [4,"BBE.UCL.OEUH","BLHEUEUCOB"],
  [4,"TEHCTBBUH..L","BETHLCUTHB"],
  [4,"UBLUEB.OOCUH","BUEOCLOUHUB"],
  [4,".TUULCTOBBET","BTUTEOULTCB"],
  [4,"UTUEO.HECBBU","BHEUTEUCUOB"],
  [4,".OBHLHBOECUL","BOLHOUEHLCB"],
  [4,"BEOOB.ELTCOU","BCTEOUOLEOB"]
];

// Main order number, new bottom-up slice. Each pair has disjoint winning
// opening moves, even when all solutions to each recipe are considered.
window.SandwichRemix = [
  [6,'BTLCEB'], [13,'BTCELB'], [21,'BTCHLTB'], [23,'BTCELHCB'],
  [25,'BHTUTLB'], [26,'BCEHLUCB'], [27,'BTEUCHEB'], [28,'BTLCEUCB'],
  [31,'BETHCELB'], [32,'BCLHTCEUB'], [36,'BEUTECLHB'], [37,'BHCUELOB'],
  [42,'BCUOLELEB'], [43,'BEUHOCTOB'], [47,'BHUTULCHEB'], [48,'BUOETHLCUB'],
  [51,'BTHTOCLUCB'], [52,'BOEOLTCUHB'], [55,'BHTHCETULB'], [56,'BUOHOECULUB'],
  [57,'BTUOTCTUELB'], [58,'BEUHEUCUTOB'], [59,'BHULHCOELOB'], [60,'BOLOCEUOETB']
];

// Source counter, bottom-up order, slide cell. These recipes require
// a stack of at least two layers to leave the marked cell right side up.
window.SandwichSlide = [
  [5,'BECTB',0], [11,'BLCELB',1], [12,'BTLCCB',5], [15,'BLEHLTB',7],
  [19,'BLTLECB',3], [22,'BLTEHEB',3], [24,'BTCTEHLB',0], [30,'BHTUHCLB',1],
  [35,'BULTHUTEB',3], [38,'BEHTEULB',2], [49,'BCHLLUOTB',2], [53,'BHCCETLCOB',0]
];
