/* Page 1 after moving the centre floor. Ice in the shade, flower in the sun. */
function gameCover(){
  const {P,E,G,C,at,shine}=Ink;
  const {defs,sun,cart,flower,roof,floor}=StreetArt;
  return defs()+
    P('M56 350Q185 325 254 347T582 350Q499 386 337 365Q67 372 56 350','#c89b5036','none')+
    E(311,354,248,13,'#ae803a16')+E(301,356,185,8,'#54402a18')+
    P('M254 152L55 348L264 353Z','#56788b29','none')+
    P('M258 168L70 347L275 352Z','#68849618','none')+
    P('M51 350Q117 340 250 345L250 357Q84 365 51 350Z','#516d804c','none')+
    P('M64 358l116 2M83 364l63 1m207-9 133 3m-76 5 54 2m68-8 39-2','none','#836a3d77',1.8)+
    G(at(478,117,1.49),sun(true))+
    G(at(301,349,1.36),floor(0,0)+G('translate(0 -76)',floor(0,1))+G('translate(0 -152)',roof(0)))+
    G(at(153,349,1.96),cart(false))+
    C(474,266,109,'url(#glint)')+G(at(476,348,1.68,-3),flower(true))+
    shine(396,230,1.23)+shine(546,275,1.26)+shine(561,247,.67);
}
