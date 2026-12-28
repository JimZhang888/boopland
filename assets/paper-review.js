// A local variation starts from a recorded position. Never write to the live match.
(() => {
  'use strict';
  const I = window.BooplandI18n;
  I.register('paperReview', {
  "zh-CN": {
    "review": "复盘试走",
    "try": "可替双方试走，不影响对局。",
    "prev": "上一步",
    "next": "下一步",
    "reset": "回到原谱",
    "exit": "关闭"
  },
  "en": {
    "review": "Replay & explore",
    "try": "Try either side without changing the game.",
    "prev": "Previous",
    "next": "Next",
    "reset": "Original line",
    "exit": "Close"
  },
  "ja": {
    "review": "棋譜と検討",
    "try": "対局を変えずに両側を試せます。",
    "prev": "前の手",
    "next": "次の手",
    "reset": "本譜に戻る",
    "exit": "閉じる"
  },
  "ko": {
    "review": "복기와 연습",
    "try": "양쪽 모두 연습해도 본판은 그대로예요.",
    "prev": "이전 수",
    "next": "다음 수",
    "reset": "기보로",
    "exit": "닫기"
  },
  "fr": {
    "review": "Revoir et essayer",
    "try": "Essayez les deux camps sans modifier la partie.",
    "prev": "Précédent",
    "next": "Suivant",
    "reset": "Partie réelle",
    "exit": "Fermer"
  },
  "de": {
    "review": "Partie prüfen",
    "try": "Beide Seiten testen, ohne die Partie zu ändern.",
    "prev": "Zurück",
    "next": "Weiter",
    "reset": "Zur Partie",
    "exit": "Schließen"
  },
  "es": {
    "review": "Revisar y probar",
    "try": "Prueba ambos lados sin cambiar la partida.",
    "prev": "Anterior",
    "next": "Siguiente",
    "reset": "Partida real",
    "exit": "Cerrar"
  },
  "pt-BR": {
    "review": "Rever e testar",
    "try": "Teste os dois lados sem alterar a partida.",
    "prev": "Anterior",
    "next": "Próximo",
    "reset": "Partida real",
    "exit": "Fechar"
  },
  "vi": {
      "review": "Đánh dấu & tìm kiếm",
      "try": "Cả hai bên đều có thể thử mà không thay đổi trò chơi.",
      "prev": "Trước",
      "next": "Tiếp",
      "reset": "Đường gốc",
      "exit": "Đóng"
    },
  "tr": {
      "review": "Yeniden oynat ve keşfedin",
      "try": "Oyunu değiştirmeden her iki tarafı da deneyin.",
      "prev": "Önceki",
      "next": "İleri",
      "reset": "Orijinal satır",
      "exit": "Kapat"
    },
  "id": {
      "review": "Putar ulang dan eksplorasi",
      "try": "Cobalah kedua sisi tanpa mengubah permainan.",
      "prev": "Kembali",
      "next": "Lanjut",
      "reset": "Baris asli",
      "exit": "Tutup"
    },
  "zh-TW": {
      "review": "覆盤試走",
      "try": "可替雙方試走，不影響對局。",
      "prev": "上一步",
      "next": "下一步",
      "reset": "回到原譜",
      "exit": "關閉"
    },
  "ru": {
      "review": "Повторите и исследуйте",
      "try": "Попробуйте любую сторону, не меняя игру.",
      "prev": "Назад",
      "next": "Далее",
      "reset": "Первоначальная строка",
      "exit": "Закрыть"
    },
  "it": {
      "review": "Riproduci & esplora",
      "try": "Prova entrambi i lati senza cambiare il gioco.",
      "prev": "Indietro",
      "next": "Avanti",
      "reset": "Linea originale",
      "exit": "Chiudi"
    }
});
  const t = key => I.t('paperReview.'+key);
  const box = document.createElement('dialog');
  box.className='review-sheet';
  box.innerHTML='<div class="review-head"><strong></strong><button type="button">×</button></div>'+
    '<div class="review-grid"></div><div class="review-foot"><output aria-live="polite"></output>'+
    '<input type="range" min="0" step="1"><div class="review-controls"><button>←</button><button></button><button>→</button></div><small></small></div>';
  const [close,prev,reset,next] = box.querySelectorAll('button');
  const grid = box.querySelector('.review-grid'), range = box.querySelector('input');
  const output = box.querySelector('output'), hint=box.querySelector('small');
  document.body.append(box);
  let game, index, branch, selected, promotion;
  function go(n) {
    index = n;
    branch = [];
    selected = -1;
    promotion = null;
    draw();
  }
  function draw() {
    box.setAttribute('aria-label',t('review'));
    box.querySelector('strong').textContent=t('review');
    close.setAttribute('aria-label',t('exit'));
    prev.setAttribute('aria-label',t('prev'));
    next.setAttribute('aria-label',t('next'));
    range.setAttribute('aria-label',t('review'));
    range.max=game.moves.length;
    range.value=index;
    prev.disabled=!index&&!branch.length;
    next.disabled=!!branch.length||index===game.moves.length;
    reset.textContent=t('reset');
    reset.disabled=!branch.length&&selected<0;
    const pos=branch.at(-1)?.state || game.states[index];
    const last=branch.at(-1)?.move || game.moves[index-1];
    const moves=game.legal(pos);
    output.textContent=index+' / '+game.moves.length+(branch.length?'  +'+branch.length:'')+
      (last?'  ·  '+game.coord(last.from)+' → '+game.coord(last.to):'')+'  ·  '+game.side(pos.turn);
    function play(move) {
      branch.push({move,state:game.apply(pos,move)});
      promotion=null;
      selected=-1;
      draw();
    }
    hint.textContent=promotion?'':t('try');
    if(promotion) for(const m of promotion) {
      const choice=document.createElement('button');
      choice.textContent=game.name(m.promotion);
      choice.onclick=()=>play(m);
      hint.append(choice);
    }
    for(const cell of grid.children) {
      const n=Number(cell.dataset.index), piece=pos.board[n];
      const options=moves.filter(m=>m.from===selected&&m.to===n);
      cell.innerHTML=game.mark(piece);
      cell.setAttribute('aria-label',game.coord(n)+' '+game.name(piece));
      cell.classList.toggle('chosen',selected===n);
      cell.classList.toggle('route',n===last?.from||n===last?.to);
      cell.classList.toggle('option',!!options.length);
      cell.onclick=()=>{
        if(options.length===1) return play(options[0]);
        if(options.length>1) promotion=options;
        else {
          promotion=null;
          selected=selected!==n&&moves.some(m=>m.from===n)?n:-1;
        }
        draw();
      };
    }
  }
  function open(config,at=config.moves.length) {
    game=config;
    grid.replaceChildren();
    grid.classList.toggle('river',config.cols===9);
    for(let i=0;i<game.states[0].board.length;i++) {
      const n=config.flip?game.states[0].board.length-1-i:i;
      const cell=document.createElement('button');
      cell.type='button';
      cell.dataset.index=n;
      cell.className=(i%config.cols+Math.floor(i/config.cols))%2?'shade':'';
      grid.append(cell);
    }
    go(at);
    box.showModal();
  }
  range.oninput=()=>go(Number(range.value));
  prev.onclick=()=>{
    if(!branch.length) return go(index-1);
    branch.pop();
    selected=-1;
    promotion=null;
    draw();
  };
  next.onclick=()=>go(index+1);
  reset.onclick=()=>go(index);
  close.onclick=()=>box.close();
  function label() {
    for(const button of document.querySelectorAll('[data-review]'))button.textContent=t('review');
    if(box.open)draw();
  }
  window.addEventListener('boopland:languagechange',label);
  label();
  window.PaperReview=Object.freeze({open,label});
})();
