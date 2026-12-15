(() => {
  const terms={
    title:'液体猫咪|Liquid Kitty|液体ねこ|액체 고양이|Chat liquide|Flüssigkätzchen|Gatito líquido|Gatinho líquido',
    help:'怎么玩|How to play|遊び方|게임 방법|Règles|Anleitung|Cómo jugar|Como jogar',
    pause:'暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa',
    close:'关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar',
    select:'选关|Levels|ステージ選択|단계 선택|Niveaux|Levelwahl|Niveles|Fases',
    level:'第 {n} 关|Level {n}|ステージ {n}|{n}단계|Niveau {n}|Level {n}|Nivel {n}|Fase {n}',
    undo:'回退|Undo|戻す|무르기|Annuler|Zurück|Deshacer|Desfazer',
    reset:'重试|Retry|やり直す|재도전|Rejouer|Neustart|Repetir|Repetir',
    hint:'提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica',
    next:'下一关|Next|次へ|다음|Suite|Weiter|Siguiente|Próxima',
    resume:'继续|Resume|続ける|계속|Reprendre|Weiter|Continuar|Continuar',
    win:'装满啦！|A perfect fit!|ぴったり！|쏙 들어갔어요！|Pile à la taille !|Passt genau!|¡Encaja perfecto!|Coube direitinho!',
    all:'全部装满啦！|All filled up!|全クリア！|모두 채웠어요!|Tout est rempli !|Alle voll!|¡Todo lleno!|Tudo cheio!',
    sad:'没路啦|Trapped|行き止まり|막다른 길|Impasse|Sackgasse|Sin salida|Sem saída',
    why:'管口都封住了，退一步再试试。|All exits are sealed. Undo a step.|出口がふさがったよ。一歩戻ろう。|출구가 막혔어요. 한 칸 돌아가세요.|Tout est fermé. Reculez d’une case.|Alle Wege sind zu. Geh einen Schritt zurück.|Todo está cerrado. Retrocede un paso.|Tudo fechado. Volte uma casa.',
    first:'沿管拖动猫咪，装满爪印杯|Drag Kitty through the tube to the paw cup.|ねこを管に沿って肉球の器までドラッグ|고양이를 관을 따라 발바닥 컵까지 끌어요|Glissez le chat vers le bol à patte.|Zieh die Katze zum Napf mit Pfote.|Arrastra al gato hasta el cuenco con huella.|Arraste o gato até a tigela com patinha.',
    ice:'走过的管口会封住，可回退|Used junctions seal. Undo to go back.|通った所は閉じるよ。戻すこともできるよ|지난 길은 닫혀요. 무르기로 돌아가세요|Les passages se ferment. Annulez pour revenir.|Genutzte Wege schließen sich. Zurück ist möglich.|El camino se cierra. Usa Deshacer para volver.|O caminho se fecha. Use Desfazer para voltar.',
    food:'多吃一条鱼，多得一颗星|Each fish adds one star.|魚を食べると星がひとつ増えるよ|물고기 한 마리당 별 하나 추가|Un poisson de plus, une étoile de plus.|Jeder Fisch bringt einen Stern.|Cada pez da una estrella más.|Cada peixe vale mais uma estrela.',
    key:'集齐钥匙，打开爪印杯|Collect all keys to unlock the cup.|鍵を全部集めて器を開けよう|열쇠를 모두 모아 컵을 열어요|Prenez toutes les clés pour ouvrir le bol.|Alle Schlüssel öffnen den Napf.|Reúne las llaves para abrir el cuenco.|Pegue todas as chaves para abrir a tigela.',
    gate:'经过圆形开关，切换日月闸门|Cross a round switch to swap sun and moon gates.|丸いスイッチで太陽と月の扉を切り替えよう|둥근 스위치를 지나 해와 달의 문을 바꿔요|Passez sur le bouton rond pour alterner soleil et lune.|Runde Schalter wechseln die Tore zwischen Sonne und Mond.|Pasa por el botón redondo para alternar sol y luna.|Passe pelo botão redondo para alternar sol e lua.',
    ready:'带猫咪去爪印杯吧|Guide Kitty to the paw cup.|肉球の器まで導こう|발바닥 컵까지 이끌어요|Guidez le chat vers le bol à patte.|Zum Napf mit der Pfote!|Guía al gato al cuenco con huella.|Leve o gato à tigela com patinha.',
    backtrack:'想拿三星，先退一步|Undo a step for a three-star route.|星３つを狙うなら一歩戻ろう|별 세 개를 노리려면 한 칸 돌아가세요|Pour trois étoiles, reculez d’une case.|Für drei Sterne erst einen Schritt zurück.|Retrocede un paso para lograr tres estrellas.|Volte uma casa para buscar três estrelas.',
    follow:'跟着绿色箭头走|Follow the green arrows.|緑の矢印に沿って進もう|초록색 화살표를 따라가세요|Suivez les flèches vertes.|Folge den grünen Pfeilen.|Sigue las flechas verdes.|Siga as setas verdes.',
    wall:'请沿相连的管道走|Follow a connected tube.|つながった管を進もう|이어진 관을 따라가세요|Suivez un tube relié.|Folge einem verbundenen Rohr.|Sigue un tubo conectado.|Siga um tubo conectado.',
    stars:'星星 {n} / {m}|Stars {n} / {m}|星 {n} / {m}|별 {n} / {m}|Étoiles {n} / {m}|Sterne {n} / {m}|Estrellas {n} / {m}|Estrelas {n} / {m}',
    perfect:'三星最短路线！|Shortest three-star route!|星３つの最短ルート！|별 3개 최단 경로!|Trajet optimal à trois étoiles !|Kürzester Weg mit drei Sternen!|¡Ruta más corta con tres estrellas!|Rota mais curta com três estrelas!',
    par:'三星最少 {n} 步 · 纪录 {m}|3★ in {n} moves · Best {m}|星３つ 最短 {n} 手 · 記録 {m}|별 3개 최단 {n}칸 · 기록 {m}|3★ en {n} coups · Record {m}|3★ in {n} Zügen · Rekord {m}|3★ en {n} pasos · Récord {m}|3★ em {n} jogadas · Recorde {m}',
    record:'最佳|Best|最高|최고|Record|Rekord|Récord|Recorde',
    fish:'小鱼 {n} / 2|Fish {n} / 2|魚 {n} / 2|물고기 {n} / 2|Poissons {n} / 2|Fische {n} / 2|Peces {n} / 2|Peixes {n} / 2',
    keys:'钥匙 {n} / {m}|Keys {n} / {m}|鍵 {n} / {m}|열쇠 {n} / {m}|Clés {n} / {m}|Schlüssel {n} / {m}|Llaves {n} / {m}|Chaves {n} / {m}',
    sun:'太阳门开|Sun gates open|太陽の扉が開く|해 문 열림|Soleil ouvert|Sonnentore offen|Sol abierto|Sol aberto',
    moon:'月亮门开|Moon gates open|月の扉が開く|달 문 열림|Lune ouverte|Mondtore offen|Luna abierta|Lua aberta',
    controls:'沿管拖动或点相邻管口。也可用方向键。|Drag along tubes, tap a neighbor or use arrow keys.|管をなぞるか、隣をタップ。矢印キーでも進めます。|관을 따라 끌거나 옆 칸을 눌러요. 방향키도 돼요.|Glissez le long des tubes, touchez la case voisine ou utilisez les flèches du clavier.|Zieh am Rohr entlang, tippe ein Nachbarfeld an oder nutze die Pfeiltasten.|Arrastra por los tubos, toca un punto vecino o usa las flechas.|Arraste pelo tubo, toque no ponto vizinho ou use as setas.',
    goal:'装满爪印杯得一星，每条小鱼再加一星。|Fill the paw cup for one star. Each fish adds one.|肉球の器を満たすと星１つ。魚１匹につきさらに１つ。|발바닥 컵을 채우면 별 하나, 물고기 한 마리마다 하나 더 받아요.|Remplir le bol vaut une étoile, chaque poisson en ajoute une.|Füll den Pfotennapf für einen Stern. Jeder Fisch bringt einen weiteren.|Llena el cuenco para ganar una estrella. Cada pez suma otra.|Encha a tigela e ganhe uma estrela. Cada peixe dá mais uma.',
    memory:'无法保存，进度仅在本页有效。|Storage unavailable. Progress lasts only on this page.|保存できません。このページ内のみ有効です。|저장할 수 없어 이 페이지에서만 유지돼요.|Sauvegarde indisponible. Progression limitée à cette page.|Speichern nicht möglich. Fortschritt gilt nur auf dieser Seite.|No se puede guardar. El progreso dura en esta página.|Sem armazenamento. O progresso vale só nesta página.',
    moves:'步数 {n}|Moves {n}|手数 {n}|이동 {n}|Coups {n}|Züge {n}|Pasos {n}|Jogadas {n}',
    directions:'上 下 左 右|Up Down Left Right|上 下 左 右|위 아래 왼쪽 오른쪽|Haut Bas Gauche Droite|Oben Unten Links Rechts|Arriba Abajo Izquierda Derecha|Cima Baixo Esquerda Direita'
  };
  const map={};
  ['zh-CN','en','ja','ko','fr','de','es','pt-BR'].forEach((code,i)=>{
    map[code]=Object.fromEntries(Object.entries(terms).map(([k,v])=>[k,v.split('|')[i]]));
  });
  BooplandI18n.register('kitty',map);
})();