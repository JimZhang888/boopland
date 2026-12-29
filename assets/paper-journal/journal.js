/* Shared bindings for the two illustrated puzzle books. No network or build step. */
const Ink=(()=>{
  const ink='#524636';
  const paint=(f,s,w,a)=>`fill="${f}" stroke="${s}" stroke-width="${w}" ${a}`;
  const P=(d,f='none',s=ink,w=2,a='')=>`<path d="${d}" ${paint(f,s,w,a)}/>`;
  const E=(x,y,r,h,f,s='none',w=2,a='')=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" ${paint(f,s,w,a)}/>`;
  const C=(x,y,r,...args)=>E(x,y,r,r,...args);
  const R=(x,y,b,h,r,f,s='none',w=2,a='')=>`<rect x="${x}" y="${y}" width="${b}" height="${h}" rx="${r}" ${paint(f,s,w,a)}/>`;
  const G=(t,body,a='')=>`<g transform="${t}" ${a}>${body}</g>`;
  const at=(x,y,scale=1,rot=0)=>`translate(${x} ${y}) rotate(${rot}) scale(${scale})`;
  const T=(x,y,size,text,col=ink,a='')=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="600" text-anchor="middle" fill="${col}" ${a}>${text}</text>`;
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const wash=(key,a,b,c)=>`<linearGradient id="${key}" x1="0%" x2="38%" y1="0%" y2="100%"><stop stop-color="${a}"/><stop offset=".56" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
  const defs=()=>wash('gold','#fff2af','#f6c255','#df9040')+wash('milk','#fffef3','#fff5de','#e8c59b')+wash('red','#f89d79','#e47753','#be543b')+
    `<pattern id="etch" width="9" height="10" patternUnits="userSpaceOnUse">${P('M-1 9L5 1M3 11L10 2M8 11L11 7','none','#714820',.85,'opacity=".3"')}</pattern>
    <radialGradient id="glint"><stop stop-color="#ffde76" stop-opacity=".72"/><stop offset="1" stop-color="#fff5b6" stop-opacity="0"/></radialGradient>`;
  const tick=(x,y,k=1)=>G(at(x,y,k),C(0,0,13,'#517c56','#fffdf1',2.5)+P('M-6 0l4 4 8-9','none','#fff',3.8));
  const shine=(x,y,k=1)=>G(at(x,y,k),P('M0-12Q1-1 8 0Q1 1 0 11Q-1 1-8 0Q-1-1 0-12Z','#ffda73','#b8823c',1.2));
  const svg=(box,body,attr='')=>`<svg viewBox="${box}" xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round" ${attr}>${body}</svg>`;
  return {P,E,C,R,G,at,T,many,wash,ink,defs,tick,shine,svg};
})();
const Journal=(()=>{
  'use strict';
  const $=id=>document.getElementById(id),t=BooplandI18n.t;
  const icons={
    back:'M20 12H4m7-7-7 7 7 7',sound:'M4 9h4l5-4v14l-5-4H4zM16 9q3 3 0 6m3-9q5 6 0 12',mute:'M4 9h4l5-4v14l-5-4H4zM17 10l5 5m0-5-5 5',
    help:'M22 12A10 10 0 1 1 2 12a10 10 0 0 1 20 0zM9 9c0-4 7-4 6 0-.3 2.5-3 2-3 5m0 3v.2',
    sheets:'M4 4H9V9H4zM15 4H20V9H15zM4 15H9V20H4zM15 15H20V20H15z',
    daily:'M4 6Q4 5 5 5H19Q20 5 20 6V19Q20 20 19 20H5Q4 20 4 19ZM8 3V7M16 3V7M4 10H20M9 15l2 2 4-4',
    undo:'M9 4 3 10l6 6M4 10h9q8 0 7 9',redo:'M15 4l6 6-6 6M20 10h-9q-8 0-7 9',
    hint:'M9 17c0-4-4-4-3.5-9a6.6 6.6 0 0 1 13 0c.5 5-3.5 5-3.5 9zM10 21h4M10 9l2 2 2-2m-2 2v6',
    restart:'M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6',watch:'M5 4v16l15-8Z',next:'M3 12h17m-7-7 7 7-7 7',close:'M6 6l12 12M18 6 6 18',
    star:'M12 2l3.1 6.4 7 1.2-5.1 5 1.3 7-6.3-3.3-6.3 3.3 1.3-7-5.1-5 7-1.2Z',
    done:'M4 12l5 5L20 6',tear:'M4 4h7L9 9l3 4-3 7H4zM15 4l-2 5 3 4-3 7h7V4Z'
  };
  const icon=(id,on=false)=>Ink.svg('0 0 24 24',Ink.P(icons[id],on?'#f7c362':'none',id==='star'?'#a46e2c':'currentColor',1.85),'class="icon" aria-hidden="true"');
  const label=(el,title)=>{el.setAttribute('aria-label',title);el.title=title};
  const button=(id,pic,title,text='')=>{
    const el=$(id),token=[pic,title,text].join('\n');
    if(el.rendered===token)return;
    label(el,title);el.innerHTML=icon(pic)+(text?`<span>${text}</span>`:'');el.rendered=token;
  };
  const common={
   standard:"原册|Original|通常編|기본편|Classique|Original|Original|Original|Bản gốc|Klasik|Asli|原冊|Обычная|Originale",
   mute:'关闭音效|Mute|音を消す|소리 끄기|Couper le son|Ton aus|Silenciar|Silenciar|Tắt âm|Sesi kapat|Matikan suara|關閉音效|Без звука|Disattiva audio',sound:'开启音效|Enable sound|音を出す|소리 켜기|Activer le son|Ton an|Activar sonido|Ativar som|Bật âm|Sesi aç|Nyalakan suara|開啟音效|Включить звук|Attiva audio',
   help:'怎么玩|How to play|遊び方|게임 방법|Comment jouer|Spielanleitung|Cómo jugar|Como jogar|Cách chơi|Nasıl oynanır?|Cara bermain|怎麼玩|Как играть|Come si gioca',
   recover:'找回重来前的进度|Restore previous attempt|やり直す前に戻す|다시 시작 전으로 복원|Restaurer la partie|Vorigen Versuch laden|Recuperar intento|Restaurar tentativa|Khôi phục lượt trước|Önceki denemeye dön|Pulihkan percobaan tadi|還原重玩前的進度|Вернуть прошлую попытку|Ripristina il tentativo',
   pastBest:'最好成绩|Best|最高記録|최고 기록|Record|Rekord|Récord|Recorde|Kỷ lục|En iyi|Terbaik|最佳成績|Рекорд|Record',
   offline:'本机存储不可用，离开后进度会丢失。|Storage is unavailable. Progress lasts only on this page.|保存できません。ページを離れると進み具合は失われます。|저장할 수 없어요. 페이지를 나가면 진행 상황이 사라져요.|Stockage indisponible. La partie sera perdue à la fermeture.|Speichern nicht möglich. Beim Verlassen geht der Fortschritt verloren.|Sin almacenamiento. Al salir perderás el progreso.|Sem armazenamento. O progresso será perdido ao sair.|Không thể lưu. Tiến độ sẽ mất khi rời trang.|Kayıt yapılamıyor. Sayfadan çıkınca ilerlemen kaybolur.|Progres akan hilang saat keluar karena penyimpanan tak tersedia.|無法儲存，離開網頁後進度會消失。|Сохранение недоступно. При выходе прогресс пропадёт.|Salvataggio non disponibile. Se esci, perderai i progressi.',
   close:'合上|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar|Đóng|Kapat|Tutup|合上|Закрыть|Chiudi',sheets:'选关|Levels|ステージ|스테이지|Niveaux|Level|Niveles|Fases|Chọn màn|Bölümler|Pilih level|選關|Уровни|Livelli',
   daily:'每日一题|Daily|今日の一問|오늘의 문제|Défi du jour|Tagesrätsel|Reto diario|Desafio diário|Câu đố hôm nay|Günün bulmacası|Teka-teki harian|每日一題|Задача дня|Sfida di oggi',
   returnPage:'回主线|Story|本編へ|본편|Retour|Zurück|Volver|Voltar|Cốt truyện|Hikâye|Cerita|回主線|Сюжет|Storia',
   count:'第 {n} 关|Level {n}|第 {n} 問|{n} 단계|Niveau {n}|Level {n}|Nivel {n}|Fase {n}|Màn {n}|Bölüm {n}|Level {n}|第 {n} 關|Уровень {n}|Livello {n}',
   undo:'撤销|Undo|戻す|취소|Annuler|Zurück|Deshacer|Desfazer|Hoàn tác|Geri al|Urungkan|復原|Отмена|Annulla',redo:'重做|Redo|やり直す|다시|Rétablir|Vorwärts|Rehacer|Refazer|Làm lại|Yinele|Ulangi|重做|Повтор|Ripeti',
   restart:'重来|Restart|最初から|처음부터|Rejouer|Neustart|Reiniciar|Reiniciar|Chơi lại|Baştan|Mulai lagi|重玩|Заново|Ricomincia',hint:'提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica|Gợi ý|İpucu|Petunjuk|提示|Подсказка|Indizio',
   watch:'再看一遍|Watch again|もう一度見る|다시 보기|Revoir|Nochmal ansehen|Ver de nuevo|Ver de novo|Xem lại|Yeniden izle|Tonton lagi|再看一次|Посмотреть ещё|Rivedi',
   next:'下一关|Next level|次の問題|다음 단계|Niveau suivant|Nächstes Level|Siguiente nivel|Próxima fase|Màn sau|Sonraki|Level lanjut|下一關|Дальше|Avanti',
   complete:'全书 48 关都完成了！在选关册里可以补齐星星。|All 48 levels complete! Revisit the book to collect stars.|全48問クリア！ステージを選んで星を集めよう。|48단계 모두 완료! 다시 골라 별을 모아 보세요.|48 niveaux terminés ! Ouvre le carnet pour compléter tes étoiles.|48 Level geschafft! Sammle im Buch die letzten Sterne.|¡48 niveles completados! Abre el libro para reunir tus estrellas.|48 fases concluídas! Abra o livro para completar as estrelas.|Đã qua 48 màn! Mở sổ để kiếm thêm sao.|48 bölüm de tamam! Eksik yıldızlar için kitabı aç.|48 level selesai! Buka buku untuk melengkapi bintang.|全書 48 關都完成了！到選關簿補齊星星吧。|Все 48 уровней пройдены! Открой книгу и собери остальные звёзды.|Hai completato i 48 livelli! Riapri il libro per raccogliere le stelle mancanti.',
   moves:'已走 {n} 步|Moves {n}|{n} 手|{n}회|Coups {n}|Züge {n}|Pasos {n}|Jogadas {n}|{n} bước|Hamle {n}|Langkah {n}|已走 {n} 步|Ходы {n}|Mosse {n}',
   goal:'目标 {n} 步|Target {n}|目標 {n} 手|목표 {n}회|Objectif {n}|Ziel {n}|Meta {n}|Meta {n}|Mục tiêu {n}|Hedef {n}|Target {n}|目標 {n} 步|Цель {n}|Obiettivo {n}',
   score:'{n} 颗星|{n} stars|星 {n} 個|별 {n}개|{n} étoiles|{n} Sterne|{n} estrellas|{n} estrelas|{n} sao|{n} yıldız|{n} bintang|{n} 顆星|Звёзды — {n}|Stelle {n}',
   stars:'不用提示，目标步数内完成得三星，超出得两星。用过提示得一星，重来可以重新摘星。|Earn 3 stars within the target, 2 for extra moves, 1 with a hint. Restart to try again.|ヒントなしで目標以内なら星3つ、超えると2つ。ヒントを使うと1つ。最初から再挑戦できます。|목표 이내면 별 3개, 초과하면 2개, 힌트를 쓰면 1개예요. 처음부터 다시 도전할 수 있어요.|3 étoiles dans la limite, 2 au-delà, 1 avec indice. Rejouez pour faire mieux.|3 Sterne bis zum Ziel, 2 bei mehr Zügen, 1 mit Tipp. Ein Neustart gibt dir eine neue Chance.|Gana 3 estrellas dentro de la meta, 2 si la superas o 1 con pista. Reinicia para volver a intentarlo.|Ganhe 3 estrelas dentro da meta, 2 se passar ou 1 com dica. Reinicie para tentar de novo.|Đạt mục tiêu được 3 sao, vượt số bước được 2, dùng gợi ý được 1. Chơi lại để thử lần nữa.|Hedefi aşmazsan 3, aşarsan 2, ipucu alırsan 1 yıldız kazanırsın. Baştan başlayıp tekrar dene.|Dapatkan 3 bintang jika sesuai target, 2 bila melebihi target, atau 1 jika memakai petunjuk. Mulai lagi untuk mencoba kembali.|沒用提示且在目標步數內完成可得三星，超出得兩星。用過提示得一星，重玩可再挑戰。|Уложись в цель и получи 3 звезды. За лишние ходы дают 2, с подсказкой — 1. Начни заново, чтобы улучшить результат.|Entro il limite ottieni 3 stelle, oltre il limite 2, con un indizio 1. Ricomincia per riprovare.'
  };
  function register(words){
    const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR','vi','tr','id','zh-TW','ru','it'];
    const rows=Object.entries({...common,...words}).map(([k,v])=>[k,v.split('|')]);
    BooplandI18n.register(document.documentElement.dataset.i18nScope,Object.fromEntries(langs.map((code,i)=>[code,Object.fromEntries(rows.map(([k,v])=>[k,v[i]]))])));
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const ease=x=>x*x*(3-2*x);
  function tween(ms,frame){
    return new Promise(resolve=>{
      let elapsed=0,last=null;
      function step(n){
        if(last!==null&&!document.hidden)elapsed+=Math.min(100,n-last);
        last=n;
        const p=motion.matches?1:Math.min(1,elapsed/ms);
        frame(p);
        if(p<1)requestAnimationFrame(step);else resolve();
      }
      requestAnimationFrame(step);
    });
  }
  function point(e){
    const svg=$('board').firstElementChild;
    return new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  }
  function open(game){
    const feed=window.BooplandFeed;
    // Both books keep their own stars, undo stack and daily page. Random
    // entries always start in the original book with the feed's own storage.
    const extra=!feed&&game.supplement, cache=new Map();
    let second=!!extra&&location.hash==='#'+extra.id;
    const slot=()=>'boopland:'+document.documentElement.dataset.i18nScope+(second?':'+extra.id:'')+':v1';
    let key=slot(),levels=second?extra.levels:game.levels;
    const count=48,dayNumber=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
    let store,ctx,seen,d=new Date(),stamp=dayNumber(d);
    try{store=feed?.storage??window.BooplandStorage??localStorage}catch{}
    let storageFailed=!store;
    const starsFor=(level,n,used)=>used?1:n<=level.par?3:2;
    // Recover each page separately. A bad future turn cannot invalidate a
    // playable position, and an interrupted restart can still be taken back.
    function restorePage(level,page,allowPrevious=true){
      if(!level||!page||typeof page!=='object')return;
      const previous=allowPrevious&&restorePage(level,page.previous,false);
      if(!Array.isArray(page.history)||!page.history.length)return previous;
      const history=[],future=[],used=page.used===true;
      // Older saves have no offset. A full undo buffer can begin on a
      // later visit to the starting position, even after several undos.
      const full=page.history.length+(Array.isArray(page.future)?page.future.length:0)===180;
      function frame(entry,prev,done){
        if(!game.valid(level,entry?.state)||prev?.finished)return;
        const {state}=entry;
        let n=entry.n;
        if(prev){
          const cost=game.cost(level,prev.state,state);
          if(cost==null)return;
          n=prev.n+cost;
        }else if(JSON.stringify(state)===JSON.stringify(game.initial(level))){
          if(!(full||page.offset===n)||!Number.isSafeInteger(n)||n<0)n=0;
        }else if(!Number.isSafeInteger(n)||n<=0)return;
        if(!Number.isSafeInteger(n))return;
        const step={state,n};
        if((done||entry.finished)&&game.solved(level,state))step.finished=starsFor(level,n,used);
        return step;
      }
      for(let i=0;i<page.history.length;i++){
        const next=frame(page.history[i],history.at(-1),page.done===true&&i===page.history.length-1);
        if(!next)break;
        history.push(next);
      }
      if(!history.length)return previous;
      const last=history.at(-1);
      if(history.length===page.history.length&&Array.isArray(page.future)){
        for(let i=page.future.length-1;i>=0;i--){
          const next=frame(page.future[i],future.at(-1)||last,false);
          if(!next)break;
          future.push(next);
        }
        future.reverse();
      }
      const p={history,future,done:!!last.finished,used};
      if(history[0].n)p.offset=history[0].n;
      if(p.done)p.stars=last.finished;
      if(previous&&history.length===1&&!p.done)p.previous=previous;
      return p;
    }
    function read(){
      try{
        const raw=store?.getItem(key);
        if(raw===seen)return;
        const v=JSON.parse(raw);
        if(!v||typeof v!=='object'||Array.isArray(v))return;
        if(!Number.isInteger(v.i)||v.i<0||v.i>=count)v.i=0;
        const pages={};
        for(let i=0;i<count;i++){
          const p=restorePage(levels[i],v.pages?.[i]);
          if(p)pages[i]=p;
        }
        v.pages=pages;
        v.best=Array.from({length:count},(_,i)=>Math.max([1,2,3].includes(v.best?.[i])?v.best[i]:0,pages[i]?.stars||0));
        v.audio=v.audio!==false;
        v.today=v.today===true;
        if(!Number.isSafeInteger(v.stamp)||v.stamp<0||v.stamp>1e8){
          v.stamp=stamp;v.day=null;v.today=false;
        }
        v.day=restorePage(levels[count+(v.stamp*37)%(levels.length-count)],v.day)||null;
        seen=raw;
        return v;
      }catch{}
    }
    const blank=()=>({i:feed?.pick(count)??0,best:Array(count).fill(0),pages:{},audio:true});
    let data=read()||blank();
    if(data.stamp!==stamp){data.stamp=stamp;data.day=null;data.today=false}
    // The open page is a live drawing. Keep it in a.p until the player edits or
    // changes pages, even when another window has saved a newer copy.
    let cursor={i:data.i,today:data.today};
    function sync(){
      const other=read();
      if(!other)return;
      cursor={i:other.i,today:other.today};
      for(let i=0;i<count;i++){
        data.best[i]=Math.max(data.best[i],other.best[i]);
        if(other.pages[i])data.pages[i]=other.pages[i];
      }
      data.audio=other.audio!==false;
      if(Number.isInteger(other.stamp)&&other.stamp>=data.stamp){
        data.stamp=other.stamp;data.day=other.day;
      }
    }
    function save(soundOnly=false){
      if(!store)return;
      const audio=data.audio;
      sync();
      if(soundOnly)data.audio=audio;
      else{
        if(data.today&&stamp!==data.stamp)return;
        if(data.today)data.day=a.p;else data.pages[data.i]=a.p;
        cursor={i:data.i,today:data.today};
      }
      try{
        const raw=JSON.stringify({...data,...cursor});
        if(raw!==seen)store.setItem(key,raw);
        seen=raw;storageFailed=false;
      }catch{storageFailed=true}
    }
    const a={get reduced(){return motion.matches},board:$('board'),strip:$('strip'),t,$,button,point,icon,tween,ease,save,
      get state(){return this.p.history.at(-1).state},get done(){return this.p.done},
      get steps(){return this.p.history.at(-1).n},get locked(){return this.done||this.busy},
      note(k,kind='',args={}){$('message').textContent=t(k,args);$('message').dataset.kind=kind},
      fx(freq=360,duration=.09,volume=.04,type='sine',end=freq*.52){
        if(!data.audio||document.hidden)return;
        try{
          ctx??=new (window.AudioContext||window.webkitAudioContext)();
          if(ctx.state==='suspended')ctx.resume().catch(()=>{});
          const at=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();
          o.type=type;o.frequency.setValueAtTime(freq,at);o.frequency.exponentialRampToValueAtTime(end,at+duration);
          g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(volume,at+.007);g.gain.exponentialRampToValueAtTime(.0001,at+duration);
          o.connect(g);g.connect(ctx.destination);o.start(at);o.stop(at+duration+.02);
        }catch{}
      },
      // Repeated arrow keys on one handle are a single gesture, just like a drag.
      commit(state,cost=1,replace=false){
        const p=this.p;
        if(replace&&p.history.length>1)p.history.pop();
        if(!replace||JSON.stringify(state)!==JSON.stringify(this.state))p.history.push({state,n:this.steps+cost});
        if(p.history.length>180){
          p.history.shift();p.offset=p.history[0].n;
        }
        p.future=[];delete p.previous;this.mark=null;save();draw();
      },
      rewind(count){history(false,count)},
      async run(){
        if(this.busy)return;
        this.busy=true;this.mark=null;draw();
        try{
          const end=await game.animate(this);
          if(end===true&&!this.done){
            this.p.done=true;this.p.stars=starsFor(this.level,this.steps,this.p.used);
            this.p.history.at(-1).finished=this.p.stars;
            if(!data.today)data.best[data.i]=Math.max(this.p.stars,data.best[data.i]||0);
            this.fx(680,.28,.045,'sine',1120);save();
          }else if(end&&end!==true)this.commit(end,0);
        }finally{this.busy=false;draw()}
      }
    };
    const modal=$('modal');
    if(!feed)window.addEventListener('storage',e=>{
      if(e.key!==key)return;
      const before=data.best.join('');
      sync();
      button('sound',data.audio?'sound':'mute',t(data.audio?'mute':'sound'));
      if(modal.open&&modal.dataset.view==='sheets'&&before!==data.best.join(''))dialog('sheets');
    });
    function draw(){
      const {p,done,busy,steps}=a;
      button('back','back',t('common.back'),t('common.back'));
      button('sound',data.audio?'sound':'mute',t(data.audio?'mute':'sound'));
      button('help','help',t('help'));button('close','close',t('close'));
      const chapter=data.today?t('daily'):t('c'+Math.floor(data.i/12));
      $('chapter').textContent=second&&!data.today?t('edition')+' · '+(1+Math.floor(data.i/12)):chapter;
      button('daily','daily',t(data.today?'returnPage':'daily'),t(data.today?'returnPage':'daily'));
      $('daily').setAttribute('aria-pressed',String(!!data.today));
      button('sheets','sheets',t('sheets'),data.today?`${d.getMonth()+1} / ${d.getDate()}`:t('count',{n:data.i+1}));
      for(const id of ['undo','redo','restart','hint'])button(id,id,t(id),t(id));
      if(p.previous)button('undo','undo',t('recover'),t('undo'));
      $('undo').disabled=busy||p.history.length<2&&!p.previous;$('redo').disabled=busy||done||!p.future.length;
      $('hint').disabled=busy||done;$('restart').disabled=$('daily').disabled=$('sheets').disabled=busy;
      $('start').disabled=busy;$('watch').hidden=!done;$('watch').disabled=busy;
      button('watch','watch',t('watch'));
      a.board.classList.toggle('busy',busy);
      a.board.setAttribute('aria-busy',String(busy));
      const stars=done?p.stars:!data.today?data.best[data.i]:0;
      const badge=stars?`<span class="badge${done?'':' previous'}" role="img" aria-label="${done?'':t('pastBest')+' '}${t('score',{n:stars})}">${done?'':t('pastBest')}${Ink.many(3,i=>icon('star',i<stars))}</span>`:'';
      const stats=`<b>${t('moves',{n:steps})}</b>·<span>${t('goal',{n:a.level.par})}</span>`+badge;
      if($('moves').rendered!==stats){$('moves').innerHTML=stats;$('moves').rendered=stats}
      const focus=document.activeElement;
      const buttonIndex=Array.from(a.strip.querySelectorAll('button')).indexOf(focus);
      game.draw(a);
      for(const el of a.strip.querySelectorAll('button'))el.disabled=busy||(done&&!game.review);
      if(!focus?.isConnected&&buttonIndex>=0&&!busy)
        a.strip.querySelectorAll('button')[buttonIndex]?.focus({preventScroll:true});
      if(done){
        const next=data.today?'returnPage':data.i===count-1?'sheets':'next';
        button('start',next==='sheets'?'sheets':'next',t(next),t(next));
        if(!busy&&!game.reviewing?.(a))a.note(!data.today&&data.best.filter(Boolean).length===count?'complete':'won','ok');
      }
    }
    a.draw=draw;
    function load(index,today=false,restart=false,recover=null){
      sync();
      if(!restart&&!recover){
        d=new Date();stamp=dayNumber(d);
        if(data.stamp!==stamp){data.stamp=stamp;data.day=null}
      }
      const daily=count+(stamp*37)%(levels.length-count);
      data.i=index;data.today=today;a.i=today?daily:index;a.level=levels[a.i];
      let p=recover||(restart?a.p:today?data.day:data.pages[index]);
      if(restart||!p){
        const old=p;
        p={history:[{state:game.initial(a.level),n:0}],future:[],done:false,used:false};
        // Keep just one attempt until the first new move so a stray tap is reversible.
        if(restart&&old){
          if(old.previous)p.previous=old.previous;
          else if(old.history.length>1||old.future.length||old.used||old.done)p.previous=old;
        }
      }
      if(today){if(data.stamp===stamp)data.day=p}else data.pages[index]=p;
      a.p=p;a.mark=null;game.reset(a);draw();save();
    }
    function history(redo,count=1){
      if(a.busy||$(redo?'redo':'undo').disabled)return;
      if(!redo&&a.p.previous&&a.p.history.length===1){
        load(data.i,data.today,false,a.p.previous);a.fx(310);return;
      }
      const {history,future}=a.p;
      if(redo)history.push(future.pop());
      else for(let n=0;n<count&&history.length>1;n++)future.push(history.pop());
      const latest=history.at(-1);
      a.p.done=!!latest.finished;
      if(a.p.done)a.p.stars=latest.finished=starsFor(a.level,latest.n,a.p.used);
      else delete a.p.stars;
      a.mark=null;a.fx(280);game.reset(a,true);save();draw();
    }
    function dialog(view){
      sync();
      const selected=modal.open?document.activeElement?.dataset.level:null,scroll=modal.scrollTop;
      modal.dataset.view=view;$('d-title').textContent=t(view);
      if(extra){
        const choice=$('edition');
        choice.textContent=t(second?'standard':'edition');
        choice.title=t('editionTip');
        if(second&&view==='sheets')$('d-title').textContent=t('edition');
      }
      const feedNote=feed||storageFailed?`<p class="small">${feed?.saveNote||t('offline')}</p>`:'';
      $('content').innerHTML=view==='help'?game.help(a)+(extra?`<p><b>${t('edition')}</b> · ${t('editionTip')}</p>`:'')+`<p class="small">${t('stars')}</p>`+feedNote:
        `<div class="index"><b>${icon('done')} ${data.best.filter(Boolean).length} / ${count}</b><b>${icon('star',true)} ${data.best.reduce((n,v)=>n+(v||0),0)} / ${count*3}</b></div>`+
        Ink.many(4,c=>`<h3>${t('c'+c)}</h3><div class="album">${Ink.many(12,k=>{
          const i=c*12+k,n=data.best[i]||0;
          return `<button data-level="${i}" aria-current="${!data.today&&data.i===i}" aria-label="${t('count',{n:i+1})} · ${t('score',{n})}">${i+1}<small>${'★'.repeat(n)||'·'}</small></button>`;
        })}</div>`)+feedNote;
      if(!modal.open){
        modal.showModal();modal.scrollTop=0;
        if(view==='sheets')$('content').querySelector('[aria-current="true"]')?.scrollIntoView({block:'nearest'});
      }else{
        modal.scrollTop=scroll;
        if(selected!=null)$('content').querySelectorAll('[data-level]')[+selected]?.focus({preventScroll:true});
      }
    }
    // Two fingers should not switch pages or spend a hint mid-drag.
    document.addEventListener('click',e=>{
      if(game.dragging()&&e.target.closest('button:not(#sound)')){e.preventDefault();e.stopPropagation()}
    },true);
    $('content').onclick=e=>{const el=e.target.closest('[data-level]');if(el){modal.close();load(+el.dataset.level)}};
    if(extra){
      const choice=document.createElement('button');
      choice.id='edition';$('close').before(choice);
      choice.onclick=()=>{
        if(a.busy||game.dragging())return;
        modal.close();
        // Switching is also reversible when the browser blocks storage.
        const {audio}=data;
        cache.set(key,data);
        second=!second;key=slot();levels=second?extra.levels:game.levels;
        const url=new URL(location.href);url.hash=second?extra.id:'';
        try{window.history.replaceState(window.history.state,'',url)}catch{}
        seen=undefined;
        data=(storageFailed&&cache.get(key))||read()||cache.get(key)||blank();
        data.audio=audio;
        cursor={i:data.i,today:data.today};
        load(data.i,data.today);
        a.board.focus({preventScroll:true});
      };
    }
    $('close').onclick=()=>modal.close();
    $('sheets').onclick=()=>dialog('sheets');$('help').onclick=()=>dialog('help');
    $('sound').onclick=()=>{data.audio=!data.audio;save(true);a.fx();button('sound',data.audio?'sound':'mute',t(data.audio?'mute':'sound'))};
    $('restart').onclick=()=>load(data.i,data.today,true);
    $('undo').onclick=()=>history(false);$('redo').onclick=()=>history(true);
    $('daily').onclick=()=>load(data.i,!data.today);
    $('hint').onclick=()=>{a.mark=game.hint(a);if(a.mark)a.p.used=true;save();draw()};
    $('start').onclick=()=>{if(!a.done)game.start(a);else if(data.today)load(data.i);else if(data.i<count-1)load(data.i+1);else dialog('sheets')};
    $('watch').onclick=()=>a.run();
    window.addEventListener('keydown',e=>{
      if(modal.open||a.busy||e.altKey||e.isComposing||e.keyCode===229)return;
      if(game.dragging()){
        if(e.key==='Escape'){e.preventDefault();a.cancelDrag()}
        return;
      }
      let k=e.key.toLowerCase();
      if(/^[а-яё]$/i.test(k)&&/^Key[ZYHR]$/.test(e.code))k=e.code[3].toLowerCase();
      if(e.ctrlKey||e.metaKey){if(k!=='z'&&k!=='y')return;if(e.shiftKey)k='y'}
      if(e.repeat&&['enter',' ','h','r','?','z','y'].includes(k)){e.preventDefault();return}
      if((k==='enter'||k===' ')&&e.target.closest('button,a'))return;
      const cmd={z:'undo',y:'redo',h:'hint',enter:'start','?':'help'}[k];
      if(cmd){e.preventDefault();$(cmd).click()}
      else if((!a.done||game.review)&&game.key(a,k)){
        e.preventDefault();
        // After adjusting the map, Enter should test it, not press Hint again.
        if(document.activeElement!==a.board)a.board.focus({preventScroll:true});
      }
    });
    window.addEventListener('boopland:languagechange',()=>{if(!a.busy)draw();if(modal.open)dialog(modal.dataset.view)});
    game.bind(a);load(data.i,data.today);
  }
  return {register,open};
})();
