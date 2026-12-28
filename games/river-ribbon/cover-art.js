/* Close view of the courier as the paper strip reaches a bell. */
function gameCover(){
  const {P,E,G,C,at,shine}=Ink;
  const {defs,channel,bridge,ship,rabbit,bell}=RibbonArt;
  const long=(x,y)=>G(at(x,y),E(0,0,64,10,'#8e74401e')+E(8,-4,55,12,'#be93381a')+
     P('M-49-3L3-6M-60 1L29-2M12 3L45 0M16 7L37 6M-13 6L-45 7','none','#83653755',1.6));
  const river=G(at(380,229,1.74),channel([[-19,-80],[0,0],[-19,80]]));
  return defs()+G("translate(35 39) scale(.89)",river+G(at(362,133,1.84,6),ship())+
    long(115,306)+long(543,307)+G(at(320,244,1.51),bridge([[-154,36],[0,0],[154,36]]))+
    G(at(209,179,2.68,5),rabbit())+G(at(478,237,1.8,-13),bell(false))+
    shine(440,181,1.16)+shine(529,208,.92)+
    P('M97 203l-26 7m38 6-27 12m43 0-13 9','none','#93653b',2.8)+
    P('M276 329q-14-3-29 3m-41 0 14-2m185 19q15-5 28-2m-11 7 38 3','none','#69abb4',3));
}
