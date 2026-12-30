/* Units are on the pavement. A single affine projection is applied to both
   the footprints and their centres at draw / hit-test time. */
window.UmbrellaStreet = (() => {
  'use strict';
  // One way duration, initial phase (0..2), radius, folding stop, bend at halfway.
  const ride = (x,y, X,Y, seconds, phase, r=98, fold=false, bend=0) =>
    ({x,y,X,Y, seconds,phase,r,fold,bend});
  const street = (y,cx,cy,...cars) => ({
    cars, crumb:{x:cx,y:cy}, end:{x:935,y,r:86,open:1,warning:0}
  });
  const a = ride;
  // Curves and departures are independent. Running advances only the carrier.
  const levels = [
    {par:5.4, streets:[
      street(-64,670,139,
        a(108,76,222,42,2.8,.98),
        a(373,-38,535,-10,2.55,0,102,false,-45),
        a(667,91,793,9,2.55,1,102))
    ]},
    {par:5.3, streets:[
      street(0,562,157,
        a(106,12,239,0,2.5,.48),
        a(363,-91,812,-77,2.55,1.59,91,false,-42),
        a(375,105,535,147,2.7,1.57,99),
        a(690,142,821,81,2.7,.57,102))
    ]},
    {par:6.1, streets:[
      street(92,490,-112,
        a(100,0,223,-56,2.8,.36),
        a(388,-88,568,-14,3.3,1.45,99,true,-33),
        a(613,124,810,75,3, .45,106,false,12))
    ]},
    {par:5.4, streets:[
      street(-85,495,153,
        a(100,44,225,0,3,.64),
        a(373,-93,552,-115,2.4,1.38,89),
        a(355,109,583,90,3.1,1.67,103,false,41),
        a(664,-18,816,-92,3.1,.67,100,false,-14))
    ]},
    {par:11.3, streets:[
      street(7,498,-153,
        a(112,-50,239,0,2.45,.55),
        a(370,92,813,68,2.35,1.53,85,false,51),
        a(364,-112,559,-82,3,1.6,101,false,-40),
        a(716,-136,814,-98,3,.6,99)),
      street(-105,680,118,
        a(102,-57,235,43,2.7,.46),
        a(388,122,551,46,2.9,1.5,98,true,18),
        a(671,116,803,-68,2.9,.50,100,false,-12))
    ]},
    {par:12.0, streets:[
      street(62,405,153,
        a(104,-56,244,43,2.5,.35),
        a(397,111,480,-87,2.8,1.42,99,true,18),
        a(612,-146,807,41,2.8,.42,100,false,-39)),
      street(35,635,-156,
        a(101,-20,239,-14,2.9,.39),
        a(403,-102,526,-129,2.9,1.39,98),
        a(659,-139,806,-52,2.9,.39,94,false,-12),
        a(370,76,821,111,1.95,1.26,85,false,38))
    ]},
    {par:11, streets:[
      street(-90,556,-150,
        a(96,103,242,3,3,.55),
        a(383,-114,532,-66,3,1.55,94,true,-47),
        a(384,108,568,111,2.4,1.57,99),
        a(668,10,794,-127,3,.55,103,false,-27)),
      street(48,456,160,
        a(105,-68,247,4,2.9,.55),
        a(362,-89,819,-47,2.4,1.48,84,false,-41),
        a(391,95,579,108,2.65,1.41,99,true,28),
        a(713,85,830,131,2.65,.41,101))
    ]},
    {par:11, streets:[
      street(116,579,127,
        a(105,-28,230,4,2.6,.31),
        a(357,-134,578,-74,2.5,1.34,97,false,-46),
        a(378,104,555,85,2.85,1.36,98,true,45),
        a(674,8,791,126,2.85,.36,99,false,-34)),
      street(-38,430,155,
        a(102,63,232,9,2.8,.44),
        a(378,72,579,51,2.7,1.42,92,true,46),
        a(700,141,801,-9,2.7,.42,104,false,-15),
        a(363,-93,808,-116,1.85,1.27,85,false,-25))
    ]},
    {par:10.3, streets:[
      street(85,501,-154,
        a(99,-15,239,-30,2.75,.39),
        a(379,-122,546,-50,2.7,1.5,96,true,-56),
        a(367,79,535,137,2.3,1.31,99),
        a(661,-158,822,62,2.7,.50,102,false,10),
        a(676,114,808,148,2.3,.38,94)),
      street(-100,544,143,
        a(101,-88,227,-8,2.4,.52),
        a(361,-89,523,-100,2.65,1.57,96,true),
        a(368,102,546,107,2.5,1.53,99,false,55),
        a(651,-18,806,-132,2.8,.56,100,true,-12))
    ]},
    {par:9.8, streets:[
      street(-62,651,154,
        a(109,56,226,-4,2.5,.54),
        a(359,-88,808,-87,1.95,1.4,83,false,-38),
        a(380,89,529,111,2.65,1.62,100,true,27),
        a(658,134,796,25,2.65,.62,101,false,15)),
      street(96,406,-142,
        a(99,65,242,11,2.4,.46),
        a(377,-109,534,-146,2.55,1.51,94,true,12),
        a(368,121,536,156,2.05,1.37,94),
        a(656,-50,812,121,2.55,.51,102,false,-29),
        a(689,147,815,100,2.05,.37,89))
    ]},
    {par:15.6, streets:[
      street(-30,495,148,
        a(102,-51,248,6,2.5,.4),
        a(385,85,557,63,2.65,1.52,96,true,60),
        a(365,-111,548,-146,2.1,1.42,91),
        a(661,-37,810,-83,2.65,.52,101,true,35)),
      street(20,728,-155,
        a(111,-25,230,6,2.7,.63),
        a(376,-111,543,-91,2.5,1.57,98,true,-34),
        a(686,-125,814,-77,2.5,.57,99),
        a(359,79,815,105,2.1,1.43,86,false,44)),
      street(115,552,-136,
        a(107,106,223,30,2.6,.51),
        a(350,-75,422,-142,1.85,1.31,93),
        a(563,-105,586,102,2.2,.56,101,true,-14),
        a(705,112,807,61,1.9,1.13,102,false,12))
    ]},
    {par:15.5, streets:[
      street(36,625,151,
        a(110,17,248,0,2.5,.42),
        a(366,-98,810,-64,1.9,1.29,84,false,-48),
        a(392,116,544,94,2.7,1.54,99,true,28),
        a(675,124,807,121,2.7,.54,102)),
      street(-64,455,145,
        a(104,79,229,21,2.55,.34),
        a(378,114,502,37,2.8,1.39,99,true,47),
        a(347,-81,507,-138,2.4,1.27,92,false,-25),
        a(629,-55,813,-128,2.45,.27,98,true,-30)),
      street(75,473,-149,
        a(104,35,247,8,2.4,.52),
        a(386,-84,509,-137,2.35,1.53,96,true,-36),
        a(376,124,533,152,2.05,1.32,94),
        a(648,-103,797,4,2.35,.53,99,true,-53),
        a(683,116,824,148,2.05,.32,96))
    ]}
  ];
  const clamp = n => Math.max(0,Math.min(n,1));
  function point(c,u) {
    return {x:c.x+(c.X-c.x)*u, y:c.y+(c.Y-c.y)*u+4*c.bend*u*(1-u)};
  }
  function position(c,t){
    const phase = (c.phase + t/c.seconds)%2;
    const f = phase<=1 ? phase : 2-phase;
    const u = (1-Math.cos(Math.PI*clamp(f*(c.fold?1.19:1))))*.5;
    const remaining = (1-phase)*c.seconds;
    // A shuttered umbrella first tucks in over 0.28 s, then reopens on departure.
    const open = c.fold ? clamp(Math.max(remaining/.3, (-remaining-.52)/.38)) : 1;
    const warning = c.fold && remaining>0 && remaining<=1.68 ? remaining/1.68 : 0;
    return {...point(c,u),u,phase,r:c.r*open,open,warning};
  }
  const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);
  const joined = (a,b) => a.r>0 && b.r>0 && distance(a,b)<=a.r+b.r;
  const sprint = 2.15;
  // Keep a fully readable warning interval even with the button held.
  const pace = (p,fast,brake=false) => p.warning ? 1 : brake ? .24 : fast ? sprint : 1;
  return {levels,position,point,distance,joined,pace};
})();
