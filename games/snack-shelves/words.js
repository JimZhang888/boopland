(() => {
  const keys = 'title levels help sound mute close undo hint reset next retry win finish steps best target drag back tray lock space full free hintMove stuck rewind resetAsk ok collected starRule empty slot names'.split(' ');
  const rows = {
    'zh-CN': [
      '零食整理铺','选关','玩法','打开声音','关闭声音','关闭','撤销','提示','重来','下一关','再玩一次','打包完成！','48 关全部打包！','{n} 步','最佳 {n} 步','三星 ≤ {n} 步',
      '拖到另一柜的空位，凑齐 3 个一样的。','清空前排，后排就会移到前面。','小托盘只能临时放一件。','再打包 {n} 组就能解锁。','也可以先点零食，再点另一柜的空位。','这里放不下，找个空位吧。','清空所有货柜，步数越少越好。','沿箭头移动零食。','暂时卡住了，试试撤回。','退回 {n} 步','从头整理这一关？','确定','零食图鉴','达标得三星，多用一两步得两星。','空位','货柜 {a} · {b} · {c}',
      '甜甜圈 牛奶 牛角包 草莓酱 抹茶冰棒 蓝莓杯糕 爆米花 巧克力 苏打水 橙子 饭团 焦糖布丁'
    ],
    en: [
      'Snack Shelves','Levels','How to play','Sound on','Mute','Close','Undo','Hint','Restart','Next level','Play again','All packed!','All 48 packed!','{n} moves','Best · {n}','3 stars ≤ {n}',
      'Drag to another shelf. Match 3 to pack.','Empty the front row to reveal the next.','The little tray holds just one snack.','Pack {n} more to unlock.','Or tap a snack, then an empty spot on another shelf.','Find an empty spot on another shelf.','Clear all shelves in as few moves as you can.','Follow the arrow.','Stuck? Try going back.','Undo {n} moves','Restart this level?','Confirm','Snack collection','Meet the goal for 3 stars. Finish within 2 extra moves for 2 stars.','Empty','Shelf {a} · {b} · {c}',
      'Donut Milk Croissant Jam Popsicle Cupcake Popcorn Chocolate Soda Orange Onigiri Flan'
    ],
    ja: [
      'おやつ整理店','ステージ','遊び方','音を出す','消音','閉じる','戻す','ヒント','やり直す','次へ','もう一度','箱詰め完了！','全48面クリア！','{n} 手','ベスト {n} 手','星3つ ≤ {n} 手',
      '別の棚の空きへドラッグ。同じ物を3つ並べよう。','手前を空にすると奥の列が出てきます。','小さなトレーには1つだけ置けます。','あと{n}箱で開きます。','おやつをタップしてから別の棚の空きをタップしても移動できます。','別の棚の空きに置こう。','少ない手数ですべての棚を空にしよう。','矢印に沿って移動しよう。','困ったら戻ってみよう。','{n}手戻す','この面をやり直す？','決定','おやつ図鑑','目標以内で星3つ。2手オーバーまで星2つ。','空き','棚 {a} · {b} · {c}',
      'ドーナツ 牛乳 クロワッサン ジャム アイス カップケーキ ポップコーン チョコ ソーダ オレンジ おにぎり プリン'
    ],
    ko: [
      '간식 정리 가게','단계','게임 방법','소리 켜기','음소거','닫기','무르기','힌트','다시','다음 단계','한 번 더','포장 완료!','48단계 모두 완료!','{n}번 이동','최고 {n}회','별 3개 ≤ {n}회',
      '다른 칸의 빈자리로 끌어 같은 간식 3개를 모아요.','앞줄을 비우면 뒷줄이 나와요.','작은 쟁반에는 하나만 놓을 수 있어요.','{n}상자를 더 포장하면 열려요.','간식을 탭한 뒤 다른 칸의 빈자리를 탭해도 돼요.','다른 칸의 빈자리에 놓아 주세요.','최대한 적게 움직여 모든 칸을 비워요.','화살표를 따라 옮겨요.','막혔나요? 되돌려 보세요.','{n}회 되돌리기','이 단계를 다시 할까요?','확인','간식 도감','목표 이내면 별 3개, 2회까지 초과하면 별 2개예요.','빈자리','칸 {a} · {b} · {c}',
      '도넛 우유 크루아상 잼 아이스바 컵케이크 팝콘 초콜릿 소다 오렌지 주먹밥 푸딩'
    ],
    fr: [
      'Pause goûter','Niveaux','Comment jouer','Activer le son','Couper le son','Fermer','Annuler','Indice','Rejouer','Suite','Rejouer','Tout est emballé !','48 niveaux réussis !','{n} coups','Record · {n}','3 étoiles ≤ {n}',
      'Glisse vers un autre rayon. Réunis 3 friandises identiques.','Vide le premier rang pour faire avancer le suivant.','Le petit plateau ne contient qu’un article.','Colis restants · {n}','Ou touche une friandise puis une place libre dans un autre rayon.','Cherche une place libre dans un autre rayon.','Vide les rayons en un minimum de coups.','Suis la flèche.','Bloqué ? Reviens en arrière.','Annuler {n} coups','Recommencer ce niveau ?','Confirmer','Collection','Atteins l’objectif pour 3 étoiles. Avec 1 ou 2 coups de plus, tu en obtiens 2.','Libre','Rayon {a} · {b} · {c}',
      'Donut Lait Croissant Confiture Glace Cupcake Pop-corn Chocolat Soda Orange Onigiri Flan'
    ],
    de: [
      'Naschladen','Level','Spielregeln','Ton an','Ton aus','Schließen','Zurück','Tipp','Neustart','Weiter','Nochmal','Alles verpackt!','Alle 48 geschafft!','{n} Züge','Rekord · {n}','3 Sterne ≤ {n}',
      'Ziehe in ein anderes Fach. Sammle 3 gleiche Snacks.','Leere die vordere Reihe, dann rückt die nächste nach.','Auf das kleine Tablett passt nur ein Snack.','Pakete zum Öffnen · {n}','Oder tippe auf einen Snack und dann auf einen freien Platz in einem anderen Fach.','Suche einen freien Platz in einem anderen Fach.','Leere alle Fächer mit möglichst wenigen Zügen.','Folge dem Pfeil.','Festgefahren? Geh zurück.','{n} Züge zurück','Level neu starten?','Bestätigen','Sammlung','Erreiche das Ziel für 3 Sterne. Mit bis zu 2 Zügen mehr gibt es 2 Sterne.','Frei','Fach {a} · {b} · {c}',
      'Donut Milch Croissant Marmelade Stieleis Cupcake Popcorn Schokolade Limo Orange Onigiri Pudding'
    ],
    es: [
      'Dulce orden','Niveles','Cómo jugar','Activar sonido','Silenciar','Cerrar','Deshacer','Pista','Reiniciar','Siguiente','Repetir','¡Todo listo!','¡48 niveles superados!','{n} jugadas','Récord · {n}','3 estrellas ≤ {n}',
      'Arrastra a otro estante. Junta 3 iguales.','Vacía la primera fila para que avance la de atrás.','En la bandeja solo cabe un producto.','Cajas para abrir · {n}','O toca un dulce y luego un hueco en otro estante.','Busca un hueco en otro estante.','Vacía los estantes con el mínimo de jugadas.','Sigue la flecha.','¿Sin salida? Vuelve atrás.','Deshacer {n} jugadas','¿Reiniciar este nivel?','Aceptar','Colección','Cumple la meta para ganar 3 estrellas. Con hasta 2 jugadas más ganas 2.','Libre','Estante {a} · {b} · {c}',
      'Dona Leche Cruasán Mermelada Helado Magdalena Palomitas Chocolate Refresco Naranja Onigiri Flan'
    ],
    'pt-BR': [
      'Loja de lanches','Fases','Como jogar','Ativar som','Silenciar','Fechar','Desfazer','Dica','Reiniciar','Próxima','Jogar de novo','Tudo embalado!','48 fases concluídas!','{n} jogadas','Recorde · {n}','3 estrelas ≤ {n}',
      'Arraste para outra prateleira. Junte 3 iguais.','Esvazie a frente para revelar a próxima fileira.','Na bandejinha só cabe um lanche.','Caixas para abrir · {n}','Ou toque em um lanche e depois em um espaço livre de outra prateleira.','Procure um espaço livre em outra prateleira.','Esvazie tudo com o mínimo de jogadas.','Siga a seta.','Sem saída? Volte um pouco.','Voltar {n} jogadas','Reiniciar esta fase?','Confirmar','Coleção','Atinja a meta para ganhar 3 estrelas. Com até 2 jogadas a mais, você ganha 2.','Livre','Prateleira {a} · {b} · {c}',
      'Rosquinha Leite Croissant Geleia Picolé Cupcake Pipoca Chocolate Refrigerante Laranja Onigiri Pudim'
    ]
  };
  const extra = {
    'zh-CN':['货柜层次','打包到封条上的数量就能开柜。','新品','放到另一柜的空位。','解困'],
    en:['Shelf rows','Pack the number shown on a seal to open it.','New','Pick a free spot on a different shelf.','Rescue'],
    ja:['棚の列','帯の数字だけ箱詰めすると開きます。','新商品','別の棚の空きを選ぼう。','救済'],
    ko:['선반 미리보기','띠에 표시된 수만큼 포장하면 열려요.','신상품','다른 칸의 빈자리를 골라요.','도움'],
    fr:['Rangées','Prépare le nombre de colis indiqué pour ouvrir le rayon.','Nouveauté','Choisis une place libre dans un autre rayon.','Aide'],
    de:['Reihen','Packe so viele Pakete wie angezeigt, um das Fach zu öffnen.','Neu','Wähle einen freien Platz in einem anderen Fach.','Hilfe'],
    es:['Filas','Prepara las cajas que indica el precinto para abrir el estante.','Novedad','Elige un hueco en otro estante.','Ayuda'],
    'pt-BR':['Fileiras','Embale a quantidade indicada no lacre para abrir a prateleira.','Novidade','Escolha um espaço livre em outra prateleira.','Ajuda']
  };
  const one = {
    en: ['1 move','Undo 1 move'], fr: ['1 coup','Annuler 1 coup'],
    de: ['1 Zug','1 Zug zurück'], es: ['1 jugada','Deshacer 1 jugada'],
    'pt-BR': ['1 jogada','Voltar 1 jogada']
  };
  const dictionary = {};
  for (const [lang,words] of Object.entries(rows)) {
    dictionary[lang] = Object.fromEntries(keys.map((key,i)=>[key, words[i]]));
    [dictionary[lang].stepsOne, dictionary[lang].rewindOne] =
      one[lang] || [dictionary[lang].steps, dictionary[lang].rewind];
    ['preview','seals','fresh','place','rescue'].forEach((key,i)=>{dictionary[lang][key]=extra[lang][i]});
  }
  BooplandI18n.register('snack-shelves',dictionary);
})();
