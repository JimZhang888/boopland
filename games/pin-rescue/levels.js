const Chambers = [
  // Gravity and cooling
  ['Pa1 Sa2 Hb3', 'a1A2b2b3', 'pull'],
  ['Pc1 Sb2 Ha3', 'c1C2B2b3a3', 'side'],
  ['Pa1 Sa3 Hc3', 'a1A2B2c2c3 a2A3B3c3', 'fork'],
  ['Pa1 Wb1 Lb3 Hc2 Sb2', 'a1A2b2c2 b1B2b3', 'cool'],
  ['Pa1 Lb2 Hd3 Sb3 Xc2', 'a1A2b2B3c3d3 b2C2', 'drain'],
  ['Pa1 Wd1 Lb3 Hc3 Sb3', 'a1A2b2B3C3 b2C2c3 d1D2d3d4c4b4 b3B4', 'bridge'],
  // Water lifts
  ['Pb3 Wa1 Sb2 Hc2', 'a1A2a3b3 b2b3 b2C2', 'lift'],
  ['Pa1 Wd1 Sb3 Hc2 Xb4', 'a1A2b2B3 d1D2d3C3b3 b2C2 b3B4', 'fork'],
  ['Pb4 Wa1 Wc3 Sb3 Hc2', 'a1A2A3a4b4 b2b3b4 b2C2 c3B3', 'stack'],
  ['Pc1 Wa3 Lb4 Sb3 Ha2', 'c1C2C3b3B4 a3B3 b2B3 b2A2 c2B2', 'fork'],
  ['Pa1 Wb3 Wd3 Sc4 Hd2', 'a1A2A3a4B4 c2C3c4 b3B4c4 d3C3 c2D2 a2B2C2', 'stack'],
  ['Pc1 Wa3 Wd3 Lb4 Ha2 Sb3', 'c1C2B2b3b4 a3A4b4 d3C3b3 b2A2', 'lift'],
  // Keys and sluices
  ['Pa1 Kb3 Sb2 Hc3 Ld1 Xd4', 'a1A2B2b3!c3 a2A3b3 d1!d2d3c3 d3D4', 'key'],
  ['Pd1 Kc3 Lb1 Wa4 Sb3 Ha3 Xb5', 'd1D2c2C3!b3a3 b1!b2b3B4B5 a4B4', 'key'],
  ['Pb4 Wa1 Wd1 Kb3 Sb2 Hc2 Xc4', 'a1A2a3a4b4 d1!d2d3C3b3 b2b3b4 b2C2 b4C4', 'stack'],
  ['Pa1 Lc1 Wd4 Kb2 Sb3 Hd3 Xc5', 'a1A2b2B3c3!d3 c1!c2c3c4C5 d4C4', 'key'],
  ['Pc1 Wa3 Lb4 Kb3 Sc3 Ha2 Wd1', 'c1C2B2b3b4 a3A4b4 d1!d2d3c3B3 b2A2 c2C3', 'fork'],
  ['Pb1 Wa1 Lc1 Kb4 Sc3 Hd3 Xc5 Wd4', 'b1B2b3B4 a1A2a3a4b4 c1!c2c3c4C5 b3!c3D3 d4C4', 'bridge'],
  // Combined chambers
  ['Pa1 Kb2 Wd4 Lc4 Sb4 Hd3 Wa4 Xc5', 'a1A2b2B3!c3D3 b3B4 c3c4 d4C4 a4B4 c4!c5', 'key'],
  ['Pa1 Wa3 Lb3 Wd4 Sc4 Hd2 Wd3', 'a1A2B2c2C3c4 b2b3 a3B3 d4C4 c2D2 d3C3', 'fork'],
  ['Pc4 Wb4 Wd1 Kc2 Sb2 Ha2 Lb3 Wa3', 'c2c3c4 a3B3 b4C4 d1D2D3C3 c2!b2A2 b2b3 b3B4', 'key'],
  ['Pa1 Wb1 Lc1 Wd4 Kb3 Sa4 Hd3 Xc5', 'a1A2A3a4B4 b1B2b3b4 c1C2c3c4C5 d4C4 b3!c3D3 a2B2', 'bridge'],
  ['Pb4 Wa1 Wa4 Kb3 Lc1 Sc2 Hd3 Wd4', 'a1!a2a3B3 b2b3b4 b2C2C3 c1!c2 c3c4 a4B4 b3C3 c3D3 d4C4 a3A4', 'stack'],
  ['Pa1 Wb1 Lc1 Wd4 Kb4 Sa3 Hd3 Xc5', 'a1A2A3a4B4 b1B2b3b4 c1!c2c3c4C5 d4C4 b3!c3D3 a2B2 b4C4', 'key'],
];
const Levels = Chambers.map(Rescue.compile);
// These rooms become timing puzzles when two pins release before gravity
// acts. The numbers name the original room and its two zero-based handles.
const Tandem = [
  [3,0,1], [5,0,1], [6,0,2], [8,2,3],
  [9,0,3], [14,0,1], [17,0,1], [19,0,2],
  [11,0,7], [22,0,5], [23,0,4], [24,0,7]
].map(([room,a,b])=>{
  const [layout,paths]=Chambers[room-1];
  return Rescue.compile([layout,paths,'linked',[a,b]]);
});
