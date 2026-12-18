(() => {
  'use strict';
  const languages = ['zh-CN', 'en', 'ja', 'ko', 'fr', 'de', 'es', 'pt-BR'];
  const messages = Object.fromEntries(languages.map(l=>[l,{}]));
  function line(names,...rows){
    const keys=names.split(' ');
    rows.forEach((row,i)=>{
      const cells=row.split('|');
      if(cells.length!==keys.length)throw Error(keys[0]+' '+languages[i]);
      keys.forEach((name,j)=>messages[languages[i]][name]=cells[j]);
    });
  }
  line('title orders order daily free book help sample hint undo redo clear erase grid open edit close',
    '扎染小院|样稿册|订单 {n}|每日|自由创作|我的作品|玩法|放大样稿|分步提示|撤销|重做|换白布|拆结或擦去点染|吸附到格点|解绳展开|继续调整|收起',
    'Tie-Dye Yard|Patterns|Order {n}|Daily|Studio|My fabric|How to play|View pattern|Step-by-step hints|Undo|Redo|Fresh cloth|Remove a tie or drop|Snap to dots|Unfold|Edit|Close',
    '絞り染めの庭|見本帳|注文 {n}|日替わり|自由制作|作品集|遊び方|見本を拡大|手順のヒント|元に戻す|やり直す|新しい布|糸や染料を消す|点に合わせる|糸を解いて広げる|手直し|閉じる',
    '홀치기 염색 공방|견본집|주문 {n}|오늘의 천|자유 제작|내 작품|게임 방법|견본 확대|단계별 힌트|실행 취소|다시 실행|새 천|매듭 또는 물감 지우기|점에 맞추기|풀어서 펼치기|수정|닫기',
    'Atelier tie-dye|Modèles|Nº {n}|Du jour|Création|Mes tissus|Mode d’emploi|Agrandir le modèle|Aide pas à pas|Annuler|Rétablir|Tissu vierge|Défaire un nœud ou effacer une goutte|Aligner sur les points|Déplier|Retoucher|Fermer',
    'Batikwerkstatt|Musterbuch|Auftrag {n}|Heute|Frei|Meine Stoffe|Anleitung|Vorlage ansehen|Schrittweise Tipps|Zurück|Wiederholen|Neuer Stoff|Knoten oder Tropfen entfernen|An Punkten einrasten|Entfalten|Anpassen|Schließen',
    'Taller de teñido|Modelos|Pedido {n}|Diario|Libre|Mis telas|Cómo jugar|Ampliar modelo|Pistas paso a paso|Deshacer|Rehacer|Tela nueva|Quitar nudo o gota|Ajustar a la rejilla|Desplegar|Retocar|Cerrar',
    'Ateliê de tingir|Modelos|Pedido {n}|Diário|Livre|Meus tecidos|Como jogar|Ampliar modelo|Dicas por etapa|Desfazer|Refazer|Tecido novo|Apagar nó ou gota|Alinhar aos pontos|Desdobrar|Ajustar|Fechar');
  line('fold tie dip drop f0 f1 f2 f3 f4 f5 f6 small mid big c0 c1 c2 c3 c4 c5 c6 c7',
    '折布|扎绳|浸染|点染|四方折|风琴折|三角折|格子折|放射折|旋涡折|平铺|小|中|大|靛蓝|茜红|栀黄|湖绿|藤紫|藕粉|苔绿|花青',
    'Fold|Tie|Dip|Drop|Quarters|Pleats|Diagonal|Checks|Fan|Spiral|Flat|Small|Medium|Large|Indigo|Madder|Gold|Teal|Violet|Rose|Moss|Blue',
    '折る|結ぶ|浸す|垂らす|四つ折り|蛇腹|三角|格子|扇|渦巻き|平置き|小|中|大|藍|茜|山吹|青緑|藤紫|薄紅|苔色|群青',
    '접기|묶기|담그기|찍기|네 겹|주름|삼각|격자|부채|나선|펼침|작게|중간|크게|쪽빛|꼭두서니|황금|청록|보라|장미|이끼|파랑',
    'Pli|Nœud|Bain|Goutte|En quatre|Accordéon|Triangle|Damier|Éventail|Spirale|À plat|Petit|Moyen|Grand|Indigo|Garance|Or|Sarcelle|Violet|Rose|Mousse|Bleu',
    'Falten|Binden|Färben|Tropfen|Viertel|Fächer|Dreieck|Gitter|Strahlen|Spirale|Flach|Klein|Mittel|Groß|Indigo|Krapp|Gold|Türkis|Violett|Rosa|Moos|Blau',
    'Doblar|Atar|Baño|Gota|En cuatro|Acordeón|Triángulo|Cuadros|Abanico|Espiral|Lisa|Pequeño|Mediano|Grande|Índigo|Rubí|Oro|Turquesa|Violeta|Rosa|Musgo|Azul',
    'Dobrar|Atar|Banho|Gota|Em quatro|Sanfona|Triângulo|Xadrez|Leque|Espiral|Plano|Pequeno|Médio|Grande|Índigo|Rubi|Ouro|Turquesa|Violeta|Rosa|Musgo|Azul');
  line('save saved remove new next remix empty complete retry match field cap fault',
    '收藏|已收藏|移出收藏|新作品|下一单|再创作|展开布料后，点爱心在这里收藏作品。|订单完成|再试一次|相似度 {n}%|布面，方向键移动，回车落点|每种最多 20 处|无法保存到设备，导出 PNG 可留存。',
    'Keep|Kept|Remove|New cloth|Next|Remix|Unfold a cloth and tap the heart to keep it here.|Order filled|Try again|{n}% match|Cloth. Move with arrows, apply with Enter.|Limit of 20 per tool|Storage unavailable. Export a PNG to keep your work.',
    '保存|保存済み|削除|新しい布|次の注文|アレンジ|布を広げたらハートで作品集へ。|注文達成|もう一度|一致度 {n}%|布。矢印で移動し、Enter で決定|各道具は20か所まで|端末に保存できません。PNGで保存してください。',
    '보관|보관됨|삭제|새 작품|다음 주문|응용|천을 펼친 후 하트를 누르면 여기에 보관돼요.|주문 완료|다시 시도|일치도 {n}%|천. 방향키로 이동하고 Enter로 적용|도구마다 최대 20개|저장할 수 없어요. PNG로 내보내세요.',
    'Garder|Gardé|Retirer|Autre toile|Suite|Recréer|Dépliez le tissu et touchez le cœur pour le garder ici.|Commande prête|Réessayer|{n} % de similitude|Tissu. Flèches pour se déplacer, Entrée pour placer.|20 par outil au maximum|Stockage indisponible. Exportez votre tissu en PNG.',
    'Behalten|Gesichert|Entfernen|Neu|Weiter|Abwandeln|Entfalte den Stoff und tippe zum Sammeln auf das Herz.|Auftrag erfüllt|Neuer Versuch|{n} % ähnlich|Stoff. Mit Pfeilen bewegen, mit Enter anwenden.|Höchstens 20 je Werkzeug|Speichern nicht möglich. Exportiere ein PNG.',
    'Guardar|Guardado|Quitar|Tela nueva|Siguiente|Recrear|Despliega la tela y pulsa el corazón para guardarla aquí.|Pedido listo|Reintentar|Coincide un {n} %|Tela. Mueve con las flechas y aplica con Intro.|Máximo de 20 por herramienta|No se pudo guardar. Exporta la tela en PNG.',
    'Guardar|Salvo|Remover|Novo|Próximo|Recriar|Desdobre o tecido e toque no coração para guardar aqui.|Pedido pronto|Tentar de novo|{n}% igual|Tecido. Mova com as setas e aplique com Enter.|Máximo de 20 por ferramenta|Não foi possível salvar. Exporte em PNG.');
  line('useFold useTie useDip useDrop useErase at color choose ready snap loose full exportFail',
    '选一种折法，改变花纹的对称方式。|点布面扎结留白，拖动可移位。|选染缸给整块布上底色。|先选色，再点布面晕染。|点绳结或色点移除。|点虚线圈内|选 {n} 号染缸|选第 {n} 种折法|可以解绳看花纹了！|已吸附格点|自由定位|收藏已满（60），请先移出一件。|无法导出，请再试一次。',
    'Choose how the motif repeats.|Tap to tie a white reserve. Drag to move.|Choose a bath for the background.|Choose a colour, then tap the cloth.|Tap a knot or drop to remove it.|Tap the dashed ring|Pick bath {n}|Pick fold {n}|Unfold to see your print!|Snapping on|Free placement|Collection full (60). Remove one first.|Export failed. Please retry.',
    '折り方で模様の繰り返しが変わります。|タップで白く残し、ドラッグで移動。|染め液を選んで地色をつけます。|色を選び、布をタップ。|結び目や色をタップして消します。|点線の輪をタップ|{n}番の液を選ぶ|{n}番の折り方を選ぶ|広げて模様を見よう！|点に合わせます|自由に配置|作品集が満杯です（60点）。1点削除してください。|書き出せません。もう一度お試しください。',
    '접는 방법에 따라 무늬가 달라져요.|눌러 묶고 끌어서 옮겨요.|바탕색으로 쓸 염료를 골라요.|색을 고르고 천을 눌러요.|매듭이나 물감을 눌러 지워요.|점선 원을 눌러요|{n}번 염료 선택|{n}번 접기 선택|펼쳐서 확인해요!|점에 맞춤|자유 배치|보관함이 가득 찼어요(60개). 하나를 삭제하세요.|내보내지 못했어요. 다시 시도하세요.',
    'Choisissez la symétrie du motif.|Touchez pour nouer. Faites glisser pour déplacer.|Choisissez le bain de fond.|Choisissez une couleur et touchez le tissu.|Touchez le nœud ou la goutte à retirer.|Touchez le cercle pointillé|Choisissez le bain {n}|Choisissez le pli {n}|Dépliez pour voir le motif !|Alignement actif|Placement libre|Collection pleine (60). Retirez un tissu.|Échec de l’export. Réessayez.',
    'Bestimme die Symmetrie des Musters.|Tippe zum Binden. Ziehe zum Verschieben.|Wähle ein Farbbad für den Grundton.|Wähle eine Farbe und tippe auf den Stoff.|Tippe zum Entfernen auf Knoten oder Tropfen.|Tippe in den gestrichelten Ring|Wähle Farbbad {n}|Wähle Faltung {n}|Jetzt entfalten!|Raster aktiv|Frei platzieren|Sammlung voll (60). Entferne erst einen Stoff.|Export fehlgeschlagen. Versuche es erneut.',
    'Elige la simetría del dibujo.|Toca para atar. Arrastra para mover.|Elige un baño para el fondo.|Elige un color y toca la tela.|Toca un nudo o gota para quitarlo.|Toca el círculo punteado|Elige el baño {n}|Elige el pliegue {n}|¡Despliega para ver el dibujo!|Rejilla activada|Posición libre|Colección llena (60). Quita una tela.|Error al exportar. Vuelve a intentarlo.',
    'Escolha a simetria da estampa.|Toque para atar. Arraste para mover.|Escolha um banho para o fundo.|Escolha uma cor e toque no tecido.|Toque no nó ou na gota para apagar.|Toque no círculo tracejado|Escolha o banho {n}|Escolha a dobra {n}|Desdobre para ver a estampa!|Grade ativa|Posição livre|Coleção cheia (60). Remova um tecido.|Falha ao exportar. Tente de novo.');
  line('rules tips scores',
    '照着小样染一方布，点小样可放大。折法决定图案怎样重复。扎绳挡住染料，浸染铺底色，点染叠加局部颜色。|拖动绳结或色点可移位。同一位置再点可换大小或颜色。格点键切换吸附，灯泡会帮你选好下一步的工具。各订单与自由创作分别续存。|展开后比较花纹、折法和底色。相似度达到 72%、84%、94% 分别得一、二、三星。可反复调整，提示不扣星。自由创作不限样稿。',
    'Match the swatch. Tap it to enlarge. Folds repeat the motif. Ties keep areas pale, a bath dyes the background and drops blend in local colour.|Drag knots or drops to move them. Tap again to change size or colour. Toggle the grid to snap. The bulb sets the next tool. Orders and studio keep separate drafts.|Unfold to compare the print, fold and bath. Earn 1, 2 or 3 stars at 72%, 84% or 94%. Edit as often as you like. Hints cost no stars. Studio has no target.',
    '見本をタップして拡大。折り方で模様が繰り返されます。糸で白く残し、浸して地色をつけ、色を垂らして重ねます。|ドラッグで移動。もう一度タップすると大きさや色を変更できます。格子で吸着を切り替え、電球で次の道具を選択。注文と自由制作は別々に保存されます。|模様・折り方・地色を比べます。72%、84%、94%で星1、2、3個。何度でも手直しでき、ヒントで減点はありません。自由制作には見本がありません。',
    '견본을 누르면 확대돼요. 접는 방식대로 무늬가 반복돼요. 묶은 곳은 희게 남고 담그면 바탕이 물들어요. 색을 찍어 겹쳐 보세요.|끌어서 옮기고 다시 눌러 크기나 색을 바꿔요. 격자로 점 맞춤을 켜고 전구로 다음 도구를 골라요. 주문과 자유 제작은 따로 저장돼요.|무늬, 접기, 바탕색을 비교해요. 72%, 84%, 94%부터 별 1, 2, 3개를 받아요. 수정은 무제한이며 힌트 감점은 없어요. 자유 제작은 목표가 없어요.',
    'Reproduisez le modèle. Touchez-le pour l’agrandir. Les plis répètent le motif. Les nœuds laissent des zones claires, le bain colore le fond et les gouttes se mêlent au tissu.|Glissez pour déplacer. Touchez à nouveau pour changer la taille ou la couleur. La grille aligne les points. L’ampoule choisit le prochain outil. Chaque projet est enregistré séparément.|Dépliez pour comparer motif, pli et fond. Obtenez 1, 2 ou 3 étoiles à 72 %, 84 % ou 94 %. Retouches et indices sont gratuits. En création, aucun modèle imposé.',
    'Tippe auf die Vorlage, um sie zu vergrößern. Falten wiederholen das Motiv. Knoten halten Stellen hell, das Bad färbt den Grund und Tropfen mischen Farben.|Zum Verschieben ziehen. Erneutes Tippen ändert Größe oder Farbe. Das Raster hilft beim Platzieren, die Glühbirne wählt das nächste Werkzeug. Jeder Entwurf wird separat gespeichert.|Verglichen werden Muster, Faltung und Grundton. Ab 72 %, 84 % und 94 % gibt es 1, 2 und 3 Sterne. Tipps und Änderungen kosten nichts. Im freien Modus gibt es keine Vorlage.',
    'Toca el modelo para ampliarlo. Los pliegues repiten el motivo. Los nudos dejan zonas claras, el baño tiñe el fondo y las gotas mezclan colores.|Arrastra para mover. Vuelve a tocar para cambiar tamaño o color. La rejilla ajusta la posición y la bombilla elige la herramienta siguiente. Cada proyecto se guarda por separado.|Despliega para comparar dibujo, pliegue y fondo. Gana 1, 2 o 3 estrellas al alcanzar el 72 %, 84 % o 94 %. Puedes retocar y pedir pistas sin penalización. El modo libre no tiene modelo.',
    'Toque no modelo para ampliar. As dobras repetem a estampa. Os nós deixam partes claras, o banho colore o fundo e as gotas misturam cores.|Arraste para mover. Toque de novo para mudar o tamanho ou a cor. A grade alinha os pontos e a lâmpada escolhe a próxima ferramenta. Cada projeto fica salvo separadamente.|Desdobre para comparar estampa, dobra e fundo. Ganhe 1, 2 ou 3 estrelas com 72%, 84% ou 94%. Ajustes e dicas são gratuitos. No modo livre não há modelo.');
  BooplandI18n.register('tie-dye-yard',messages);
})();
