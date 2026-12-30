// size and cells use the same xyz notation. start[0] is the kitten.
// par counts quarter turns only. The player's best can include free paw moves.
(function(root){
  'use strict';
  const rooms = [
    {size:432,start:[21,321],fish:[221],par:1},
    {size:333,start:[22,221],fish:[120],par:2},
    {size:343,start:[132,231],fish:[211],blocks:[201],par:3},
    {size:333,start:[22,220],fish:[101],blocks:[11,1],par:4},

    {size:443,start:[131,231],fish:[101],rugs:[131],par:2},
    {size:333,start:[122,222],fish:[21],rugs:[122],par:3},
    {size:433,start:[21,320],fish:[310],rugs:[321],par:4},
    {size:343,start:[132,232],fish:[210],blocks:[131],rugs:[132],par:5},

    {size:443,start:[32,232,131],fish:[301],yarn:[2],par:4},
    {size:433,start:[21,221,321],fish:[220],yarn:[2],water:[20],blocks:[312],par:5},
    {size:444,start:[32,332,130],fish:[310],blocks:[323],yarn:[2],water:[201,13],par:6},
    {size:343,start:[132,231,30],fish:[112],blocks:[222,230],yarn:[2],water:[220],par:7},

    {size:443,start:[131,231],fish:[301],blocks:[222],rails:{1:1},par:3},
    {size:434,start:[123,320],fish:[313],rails:{1:3},par:4},
    {size:443,start:[31,231],fish:[10],blocks:[102,330],rails:{1:2},par:5},
    {size:444,start:[133,232,230],fish:[110],rugs:[133],yarn:[2],rails:{1:3},water:[131,300],par:6},

    {size:434,start:[22,322,222],fish:[313,321],rugs:[22],yarn:[2],rails:{1:3},water:[301],par:7},
    {size:333,start:[122,222],fish:[10,202],blocks:[111],rugs:[122,221],par:9},
    {size:433,start:[122,222,320],fish:[12,321],rugs:[122],yarn:[2],rails:{1:2},water:[322],par:11},
    {size:434,start:[121,322,23],fish:[0,311],rugs:[121],yarn:[2],rails:{1:2},water:[12],par:12}
  ];
  // A separate challenge set reuses the base rooms' walls and pieces.
  // Each entry gives the original room, catch position, new fish and par.
  rooms.magnetic = [
    [0,121,[301],3],
    [1,21,[220],4],
    [3,222,[212],4],
    [15,231,[233],4],
    [13,323,[322],5],
    [4,0,[101,10],6],
    [5,0,[21,10],7],
    [6,0,[310,100],8],
    [7,2,[210,0],8],
    [13,323,[313,2],9],
    [9,101,[220,11],10],
    [12,331,[301,10],12]
  ].map(([base,cell,fish,par])=>({...rooms[base],magnets:[cell],fish,par}));
  if(typeof module!=='undefined'&&module.exports) module.exports=rooms;
  else root.FlipLevels=rooms;
})(globalThis);
