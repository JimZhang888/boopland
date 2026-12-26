// An arc reads: start detent, length in half-detents, entry side, exit
// side, optional station. S = start, F = flag, +n = collect before n.
(() => {
  const levels = [
    ["09ddS","55ud1","17uuF"],
    ["07ddS","05ud1 33ud","27uuF"],
    ["05ddS 35ddF","05du 35ud1","45uu2"],
    ["05ddS 43ddF","13du1 31uu 45ud","15uu2"],
    ["05ddS 33dd1","03du 21uu 33ud","05uuF 33uu2"],
    ["07ddS 41dd 51dd","03ud 21du1 35dd","05uuF 33uu 51uu2"],
    ["01dd2 17ddS 51dd","01ud 11du 27dd","11uu1 23uu 45uuF"],
    ["05ddS 31dd 41dd2 51dd","03du1 21dd 31uu3 43ud","03uu 21uu 31uu 43uuF"],
    ["11dd2 23dd 45ddS","01dd1 13dd 33du 51ud","21uu 31uu3 41uu 55uuF"],
    ["05ddS 31dd3 43ddF","03dd 23ud 41du 51uu","11uu1 21uu 37uu2"],
    ["03ddS 23ddF","03du2 33ud+1","05uu1"],
    ["13dd 33ddF 53ddS","03du 21dd 31ud+1 43dd","15uu2 41uu 53uu1"],
    ["01dd 11dd 23dd1 43ddS","13dd 33ud+1 53du","03uuF 23uu 41uu2 51uu"],
    ["15ddS 41dd 53dd","05dd 31du 43ud","13dd 31dd1 41uu3 53ud2","13uuF 31uu 41uu 53uu"],
    ["11dd 21dd3 31dd 45ddS","01dd 13du1 35ud","13ud 33dd 53uu","31uu2 41uu 57uuF"],
    ["15ddS 41dd 53dd2","13du+1 33uu 53ud3","01dd 15dd1 41uu+2 51ud","01uu4 11uu 21uu 35uuF"],
    ["05ddS 31dd 43dd","21du+1 31uu4 47ud","03dd 23uu 41du2 51ud3","21uu 33uu1 55uuF"],
    ["01dd4 13dd 35ddS","13dd 31uu 41ud 53du","01ud 13dd+1 33uu+2 51dd3","03uu 21uu2 31uu1 43uuF"],
    ["01dd2 15ddS 41dd 51ddF","01ud1 11dd 23dd 43du4","05dd 31dd3 41ud 51du","01uu 11uu 23uu+1 43uu"],
    ["03dd 23ddS 43dd3","01uu1 11dd 23ud+2 43du","11du2 21ud 33dd 53uu+1","03uuF 23uu4 43uu"]
  ];
  if (typeof module !== 'undefined') module.exports = levels;
  else window.TreeLevels = levels;
})();
