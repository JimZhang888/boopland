/* The cylinder is measured in metres and twelfths of a turn.
   Zero is the floor. Positive angles lead to the right wall, then the roof.
   Each track is authored in tenths of a second at its cruising speed. */
(function(root) {
  'use strict';
  const star=(z,a)=>({type:'star',z,a,len:1.6}),
        pad=(z,a)=>({type:'boost',z,a,len:4}),
        box=(z,...angles)=>angles.map(a=>({type:'box',z,a,len:2.2})),
        hole=(z,len,a,w=1.55)=>({type:'gap',z,len,a,w,twist:0}),
        bridge=(z,len,a,w=1.7,twist=0)=>({type:'gap',z,len,a:a+6,w:6-w,twist}),
        cut=z=>hole(z,1.85,0,6),
        fork=(z,len,a,w=1.65,v=1)=>[
          hole(z,len,a+3+(w-v)/2,3-(w+v)/2),
          hole(z,len,a-3-(w-v)/2,3-(w+v)/2),
          pad(z+1,a+6)
        ];
  function route(speed, distance, ...items){
    const k=speed/10;
    const events=items.flat().map(e=>({...e,z:e.z*k,len:e.len*k})).sort((a,b)=>a.z-b.z);
    events.forEach((e,i)=>e.id=i);
    return {speed, distance:distance*k,events};
  }
  root.KittyTracks=[
    // 1–5. Learn one gesture at a time, then combine wall travel and flips.
    route(9,156,
      star(15,0), box(36,0), star(55,6), pad(64,6),
      box(93,5,6,7), star(116,0), pad(129,0)),
    route(9,172,
      star(19,1), hole(35,17,0,1.25), pad(42,2), star(63,3),
      hole(86,15,3,1.6), star(108,1), box(128,0,1,2), pad(151,4)),
    route(9.5,188,
      star(17,0), bridge(39,19,6,2.25), star(47,6), box(77,4,5,6,7,8),
      pad(90,0), bridge(119,23,6,2.1), star(131,6), pad(162,0)),
    route(9.5,197,
      pad(16,0), box(39,-1,0), star(47,2), box(68,2,3,4),
      star(82,1), hole(99,22,1,2.45), pad(108,-2), box(137,-3,-2,-1),
      star(153,4), box(173,1,2,5)),
    route(10,203,
      star(15,0), cut(38), star(49,6), pad(63,6), cut(90),
      box(111,-2,2), cut(136), star(151,6), hole(171,14,6,1.7)),

    // 6–10. Cut across to a narrow express lane or take the wide bend.
    route(10,213,
      star(18,0), fork(35,28,0), star(53,6), box(82,5,6,7), pad(102,0),
      fork(127,33,2), star(147,-4), hole(175,22,-4,2.2)),
    route(10,218,
      bridge(25,46,0,1.85,4), star(47,2), pad(67,4),
      box(88,3,4,5), star(104,-2), bridge(122,52,-2,1.7,-4),
      star(162,-5), pad(183,6), box(199,6)),
    route(10.5,225,
      hole(27,14,0), star(34,-2), bridge(61,16,4), pad(67,4),
      cut(97), star(111,-2), fork(133,27,0), box(164,0,6),
      star(179,4), bridge(194,16,-2)),
    route(10.5,234,
      box(25,-1,0,1), star(39,6), box(53,4,5,6,7), pad(67,0),
      box(82,-2,-1,0,1), star(94,2), box(107,2,3), cut(128),
      box(145,4,6,8), star(158,5), hole(177,27,5,2.4), pad(190,-1), box(218,-1)),
    route(11,245,
      cut(29), bridge(43,35,6,1.6,3), star(66,-4), cut(93),
      star(109,3), fork(129,32,3), cut(172), star(185,3), pad(196,3),
      bridge(213,21,-3,1.5)),

    // 11–15. Longer helices, slaloms and back-to-back missing rings.
    route(11,260,
      pad(16,0), bridge(33,59,0,1.55,-6), star(62,-3),
      hole(101,16,6,2.15), star(108,0), box(131,-1,0,1), pad(143,6),
      bridge(157,64,6,1.65,6), star(199,-2), cut(240)),
    route(11,267,
      box(25,0,1,2), star(38,-2), box(48,-3,-2), pad(60,0),
      box(75,-1,0), fork(90,23,2), star(100,-4), box(126,2,-4),
      cut(144), box(160,1,2,3), star(174,4), box(184,4,5),
      hole(201,21,2,2.05), bridge(233,21,-4,1.55)),
    route(11.5,273,
      star(18,0), cut(34), cut(51), pad(60,0), cut(81),
      cut(101), star(116,0), bridge(133,26,6,1.6), box(172,5,6,7),
      pad(184,0), cut(206), cut(224), star(236,0), box(254,0)),
    route(11.5,283,
      bridge(23,27,0,1.5,2), star(45,2), bridge(65,24,-4,1.4,2),
      pad(87,-2), bridge(106,30,4,1.5,2), star(132,6), fork(148,22,6),
      box(182,-1,0,1,5,6,7), star(196,3), cut(213),
      bridge(228,36,-3,1.35,3), box(271,0)),
    route(11.5,293,
      fork(29,29,0,1.45,.92), box(65,0,6), star(79,-4), cut(98),
      fork(115,28,2,1.35,1.1), star(133,-4), box(150,-4,2), pad(163,0),
      bridge(179,43,0,1.4,4), star(211,3), cut(233),
      fork(248,28,-2), box(283,-2,4)),

    // 16–20. Long lines for racing a saved ghost.
    route(12,301,
      star(17,1), hole(27,21,0,2.25), pad(35,3),
      bridge(63,38,-3,1.4,-3), star(87,-5), cut(114), box(132,0,1),
      cut(149), pad(163,4), fork(180,31,4,1.45,.96), box(220,4,-2),
      star(237,0), bridge(249,34,6,1.35,-3), box(291,3)),
    route(12,310,
      bridge(26,58,0,1.35,6), star(55,3), cut(96),
      bridge(110,46,0,1.35,-5), pad(153,-5), box(169,-6,-5,-4),
      star(181,1), cut(197), bridge(209,52,-5,1.5,5),
      star(259,0), cut(274), box(295,5,6,7)),
    route(12.5,319,
      box(24,0), star(33,-2), box(42,-2,-3), box(58,-1,0,1),
      pad(67,6), cut(87), cut(103), cut(119), star(131,0),
      bridge(148,34,6,1.4,3), box(191,-3), pad(203,3),
      cut(222), fork(235,22,-3,1.4,.93), star(250,3),
      box(267,3,-3), bridge(280,25,0,1.4), cut(312)),
    route(12.5,334,
      fork(21,25,0,1.25,.96), star(37,6), cut(61), box(76,0,6),
      bridge(90,39,2,1.35,4), pad(123,6), cut(142),
      fork(157,27,0,1.4,.9), star(175,6), box(194,5,6,7),
      bridge(207,41,0,1.3,-4), cut(260), star(272,2),
      fork(285,24,2,1.2,.9), box(318,2,-4)),
    route(13,363,
      pad(13,0), cut(32), bridge(46,41,6,1.35,4), star(77,-3),
      box(95,-3,-2,-1), cut(112), fork(126,24,-2,1.3,.92),
      box(160,-2,4), star(172,6), bridge(185,42,0,1.25,-4),
      cut(238), cut(254), pad(265,-4), bridge(282,38,2,1.3,4),
      star(317,6), box(328,5,6,7), cut(347))
  ];
  if(typeof module!=='undefined') module.exports=root.KittyTracks;
})(typeof window==='object'?window:{});
