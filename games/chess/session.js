(function(root,factory){
  const api=factory(typeof module==='object'&&module.exports?require('./engine.js'):root.PaperChess);
  if(typeof module==='object'&&module.exports)module.exports=api;else root.ChessSession=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(E){
  'use strict';
  class Match {
    constructor(level='easy',firstSide='w') {
      if(!['easy','hard'].includes(level)||!['w','b'].includes(firstSide))throw new Error('Invalid options');
      this.level=level;this.firstSide=firstSide;this.archive=[];this.game=new E.Game();this.resigned=false;
    }
    get round(){return this.archive.length+1;}
    get human(){return this.round%2?this.firstSide:E.other(this.firstSide);}
    status(){return this.resigned?{over:true,reason:'resignation',winner:E.other(this.human),check:E.inCheck(this.game.state)}:this.game.status();}
    canUndo(){return this.resigned||this.game.history.some(r=>r.state.turn===this.human);}
    undo(){
      if(this.resigned){this.resigned=false;return true;}
      if(!this.canUndo())return false;
      do {this.game.undo();}while(this.game.history.length&&this.game.state.turn!==this.human);
      return true;
    }
    move(m){return this.status().over?null:this.game.move(m);}
    resign(){if(this.status().over)return false;this.resigned=true;return true;}
    scores(){
      let human=0,computer=0;
      const results=this.archive.map((r,i)=>({status:r.resigned?{winner:E.other(i%2?E.other(this.firstSide):this.firstSide)}:E.Game.restore(r.game).status(),side:i%2?E.other(this.firstSide):this.firstSide}));
      if(this.status().over)results.push({status:this.status(),side:this.human});
      for(const r of results)if(!r.status.winner){human+=.5;computer+=.5;}else if(r.status.winner===r.side)human++;else computer++;
      return {human,computer};
    }
    next(){
      if(!this.status().over||this.round>=3)return false;
      this.archive.push({game:this.game.serialize(),resigned:this.resigned});
      this.game=new E.Game();this.resigned=false;return true;
    }
    serialize(){return {version:1,level:this.level,firstSide:this.firstSide,archive:this.archive,game:this.game.serialize(),resigned:this.resigned};}
    static restore(input){
      if(typeof input==='string'){if(input.length>350000)throw new Error('Save too large');input=JSON.parse(input);}
      if(!input||input.version!==1||!Array.isArray(input.archive)||input.archive.length>2||typeof input.resigned!=='boolean')throw new Error('Invalid match');
      const m=new Match(input.level,input.firstSide);
      for(const record of input.archive){
        if(!record||typeof record.resigned!=='boolean'||record.game?.initial!==E.START)throw new Error('Invalid round');
        const g=E.Game.restore(record.game);
        if(!record.resigned&&!g.status().over)throw new Error('Incomplete round');
        if(record.resigned&&g.status().over)throw new Error('Invalid resignation');
        m.archive.push({game:g.serialize(),resigned:record.resigned});
      }
      if(input.game?.initial!==E.START)throw new Error('Invalid starting position');
      m.game=E.Game.restore(input.game);m.resigned=input.resigned;
      if(m.resigned&&m.game.status().over)throw new Error('Invalid resignation');
      return m;
    }
  }
  function load(storage,key='paper-chess-v1'){
    try {const raw=storage.getItem(key);return raw?{match:Match.restore(raw),message:'restored'}:{match:new Match(),message:'ready'};}
    catch(error){return {match:new Match(),message:error instanceof SyntaxError||!/storage|denied|security/i.test(error.message)?'corrupt':'unavailable'};}
  }
  function save(storage,match,key='paper-chess-v1'){
    try{storage.setItem(key,JSON.stringify(match.serialize()));return true;}catch{return false;}
  }
  return {Match,load,save};
});
