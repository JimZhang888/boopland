const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '../../..');
const source = file => fs.readFileSync(path.join(root, file), 'utf8');
function load(files, expression, extra = {}) {
  const context = vm.createContext({window:{},console, ...extra});
  for(const file of files) vm.runInContext(source(file), context, {filename:file,timeout:10000});
  return vm.runInContext(expression,context);
}
// Node-side UI shell: tests below exercise original gameplay functions, not layout.
class Node {
  constructor(){this.children=[];this.dataset={};this.open=false;this.attributes={};this.style={setProperty(){},getPropertyValue(){return '4';}};this.classList={add(){},remove(){},toggle(){}};}
  append(...nodes){this.children.push(...nodes);}
  prepend(...nodes){this.children.unshift(...nodes);}
  appendChild(n){this.append(n);return n;}
  replaceChildren(...nodes){this.children=nodes;}
  setAttribute(k,v){this.attributes[k]=v;}
  removeAttribute(k){delete this.attributes[k];}
  addEventListener(){}
  querySelector(){return new Node();}
  querySelectorAll(){return [];}
  getBoundingClientRect(){return{left:0,top:0,width:400,height:300};}
  focus(){}
  showModal(){this.open=true;}
  close(){this.open=false;}
  remove(){}
  hasPointerCapture(){return false;}
  contains(n){return this.children.includes(n);}
}
function closure(file,marker,expose,{dependencies=[],overrides='',extra={}}={}){
  const nodes=new Map(),timers=new Map(),saved=new Map();let timerId=0;
  const document={getElementById(id){if(!nodes.has(id))nodes.set(id,new Node());return nodes.get(id);},querySelector(){return new Node();},createElement(){return new Node();},createElementNS(){return new Node();},addEventListener(){},hidden:false,body:new Node()};
  const matchMedia=()=>({matches:true,addEventListener(){}});
  const context=vm.createContext({console,document,Element:Node,matchMedia,localStorage:{getItem:k=>saved.get(k)||null,setItem:(k,v)=>saved.set(k,v)},
    window:{addEventListener(){},matchMedia},BooplandI18n:{t:k=>k,withLanguage:k=>k,apply(){}},
    setTimeout(fn){timers.set(++timerId,fn);return timerId;},clearTimeout(id){timers.delete(id);},requestAnimationFrame(){return 1;},cancelAnimationFrame(){},...extra});
  for(const dependency of dependencies)vm.runInContext(source(dependency),context,{filename:dependency});
  const original=source(file),end=original.indexOf(marker);if(end<0)throw Error('Missing test seam '+marker);
  vm.runInContext(original.slice(0,end)+'\n'+overrides+'\nglobalThis.api = '+expose+';\n})();',context,{filename:file,timeout:10000});
  return {api:context.api,document,context,nodes,timers,saved,flush(){for(let n=0;timers.size&&n<100;n++){const batch=[...timers.values()];timers.clear();batch.forEach(fn=>fn());}}};
}
module.exports={root,source,load,closure,Node};
