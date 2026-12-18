(() => {
  const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const messages=Object.fromEntries(languages.map(l=>[l,{}]));
  const table=`title|镜湖双兔|Mirror Lake Bunnies|鏡の湖のうさぎ|거울 호수의 토끼|Les lapins du lac|Hasen am Spiegelsee|Conejos del lago|Coelhos do lago
help|玩法|How to play|遊び方|게임 방법|Règles|Spielregeln|Cómo jugar|Como jogar
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
swipe|滑动或点箭头，让两只兔子同时到家。|Swipe or tap arrows to get both bunnies home together.|スワイプか矢印で2匹を同時に家へ。|밀거나 화살표를 눌러 두 토끼를 동시에 집으로 보내세요.|Glissez ou touchez les flèches pour faire rentrer les deux lapins ensemble.|Wische oder tippe Pfeile, bis beide Häschen im Haus sind.|Desliza o toca las flechas para que ambos lleguen a casa a la vez.|Deslize ou toque nas setas para os dois chegarem juntos em casa.
levels|选关|Levels|ステージ|단계|Niveaux|Level|Niveles|Fases
today|每日挑战|Daily|今日の問題|오늘의 도전|Du jour|Tagesrätsel|Reto diario|Diário
edit|自制关卡|Create|作る|만들기|Créer|Bauen|Crear|Criar
reset|重来|Restart|やり直す|다시 시작|Rejouer|Neustart|Reiniciar|Reiniciar
undo|撤销|Undo|戻す|무르기|Annuler|Zurück|Deshacer|Desfazer
hint|提示一步|One hint|一手ヒント|한 수 힌트|Indice|Tipp|Pista|Dica
up|上|Up|上|위|Haut|Hoch|Arriba|Cima
right|右|Right|右|오른쪽|Droite|Rechts|Derecha|Direita
down|下|Down|下|아래|Bas|Runter|Abajo|Baixo
left|左|Left|左|왼쪽|Gauche|Links|Izquierda|Esquerda
stats|{x} 步 · 最少 {y}|{x} moves · Min {y}|{x} 手 · 最短 {y}|{x}수 · 최소 {y}|{x} coups · Min {y}|{x} Züge · Min. {y}|{x} pasos · Mín. {y}|{x} passos · Mín. {y}
best|最佳|Best|ベスト|기록|Record|Rekord|Récord|Recorde
done|一起到家啦！|Home together!|2匹そろって帰宅！|둘 다 집에 도착!|Enfin réunis !|Beide zu Hause!|¡Ya están en casa!|Chegaram juntos!
all|百关全通！|All 100 cleared!|100問達成！|100단계 완료!|100 défis réussis !|Alle 100 gelöst!|¡100 superados!|100 concluídos!
next|下一关|Next|次へ|다음|Suite|Weiter|Siguiente|Próximo
replay|回看路线|Replay path|手順を見る|경로 다시 보기|Revoir|Weg zeigen|Ver ruta|Ver caminho
leftN|往这边走，最快还需 {n} 步|Try this way · {n} moves left|こちらへ · あと最短 {n} 手|이쪽으로 · 최소 {n}수 남음|Par ici · Encore {n} coups|Hier lang · Noch {n} Züge|Por aquí · Faltan {n} pasos|Por aqui · Faltam {n} passos
trapped|这条路走不通，试试撤销。|No route from here. Try undo.|ここからは帰れません。一手戻そう。|막혔어요. 한 수 무르세요.|Impasse. Annulez le dernier coup.|Sackgasse. Nimm den Zug zurück.|Sin salida. Deshaz un paso.|Sem saída. Desfaça uma jogada.
bump|两边都被挡住了。|Both paths are blocked.|どちらも進めないよ。|양쪽 모두 막혔어요.|Les deux sont bloqués.|Beide Wege sind zu.|Ambos están bloqueados.|Os dois estão bloqueados.
mirror|左右同走，上下反走。|Together sideways, opposite up and down.|左右は一緒、上下は逆。|좌우는 같이, 위아래는 반대로.|Même sens à l’horizontale, opposé à la verticale.|Waagerecht gleich, senkrecht gespiegelt.|Mismo sentido horizontal, vertical opuesto.|Na horizontal juntos, na vertical ao contrário.
flipped|镜面已转。左右反走，上下同走。|Mirror turned. Opposite sideways, together vertically.|鏡が回転。左右は逆、上下は一緒。|거울 회전. 좌우는 반대, 위아래는 같이.|Miroir tourné. Horizontal opposé, vertical identique.|Gedreht. Waagerecht gespiegelt, senkrecht gleich.|Espejo girado. Horizontal opuesto, vertical igual.|Espelho girado. Horizontal oposta, vertical igual.
rock|用石头或边界挡住一只，让另一只走。|Stop one at a rock or edge to move the other.|岩や端で1匹を止めて、もう1匹を動かそう。|바위나 가장자리에 한 마리를 막고 다른 토끼만 움직이세요.|Bloquez un lapin au bord ou contre un rocher pour déplacer l’autre.|Halte einen am Rand oder Felsen an, der andere hüpft weiter.|Usa rocas o bordes para frenar a uno y mover al otro.|Segure um na pedra ou na borda para mover o outro.
ice|滑过冰面，遇到障碍会停在冰上。|Slide across ice. An obstacle stops you on it.|氷は滑るよ。壁があれば氷上で止まる。|얼음 위를 미끄러지다 장애물 앞에서 멈춰요.|Glissez sur la glace jusqu’à sa fin ou un obstacle.|Rutsche über Eis bis zum Ende oder Hindernis.|Desliza por el hielo hasta el final o un obstáculo.|Deslize no gelo até sair ou encontrar um obstáculo.
portal|踩进紫色漩涡，从同岸另一端出来。|Step into a swirl to warp to its twin on this bank.|渦に入ると同じ岸の別の渦へ。|소용돌이에 들어가면 같은 쪽 다른 소용돌이로 이동해요.|Passez d’un tourbillon à son jumeau sur la même rive.|Ein Wirbel führt zum anderen am selben Ufer.|Cada remolino lleva al otro en la misma orilla.|O redemoinho leva ao outro na mesma margem.
gate|踩下金色开关，下一步起所有栅门常开。|Land on gold to open all gates from the next move.|金のスイッチで次の手から全ての門が開く。|금색 스위치를 밟으면 다음 수부터 문이 모두 열려요.|La dalle dorée ouvre toutes les portes dès le coup suivant.|Die goldene Taste öffnet ab dem nächsten Zug alle Tore.|Pisa el oro para abrir todas las puertas desde el siguiente paso.|Pise no ouro para abrir todas as portas a partir do próximo passo.
turn|踏上蓝菱形，下步起切换镜像方向。|Land on a blue diamond to swap the mirror axis next move.|青いひし形で次の手から鏡の向きが変わる。|파란 마름모를 밟으면 다음 수부터 거울 축이 바뀌어요.|Le losange bleu change l’axe du miroir au coup suivant.|Die blaue Raute dreht ab dem nächsten Zug die Spiegelachse.|El rombo azul cambia el eje del espejo desde el siguiente paso.|O losango azul troca o eixo do espelho na próxima jogada.
controls|滑动跟随上方白兔。按方向键或 WASD 移动，Z 撤销。最少步三星，多两步以内两星。|Swipes steer the white bunny. Arrows or WASD move, Z undoes. Match the minimum for 3 stars, up to two extra moves for 2.|白いうさぎを操作。矢印キーか WASD で移動、Z で戻す。最短で星3、2手超過まで星2。|흰 토끼를 조종해요. 방향키나 WASD로 이동, Z로 무르기. 최단은 별 3개, 두 수 더 쓰면 별 2개까지.|Guidez le lapin blanc. Flèches ou WASD pour avancer, Z pour annuler. Minimum pour 3 étoiles, jusqu’à deux coups de plus pour 2.|Lenke das weiße Häschen. Pfeile oder WASD bewegen, Z nimmt zurück. Minimum für 3 Sterne, bis zu zwei Züge mehr für 2.|Guía al conejo blanco. Flechas o WASD para mover, Z para deshacer. Mínimo para 3 estrellas, hasta dos pasos más para 2.|Guie o coelho branco. Setas ou WASD movem, Z desfaz. Mínimo para 3 estrelas, até dois passos a mais para 2.
custom|我的谜题|My puzzle|自作問題|내 퍼즐|Mon défi|Mein Rätsel|Mi reto|Meu desafio
draw|选工具，再点格子。|Choose a tool and tap cells.|道具を選んでマスをタップ。|도구를 고르고 칸을 누르세요.|Choisissez un outil puis une case.|Wähle Werkzeug und Feld.|Elige herramienta y casilla.|Escolha a ferramenta e a casa.
save|保存并玩|Save & play|保存して遊ぶ|저장 후 시작|Sauver et jouer|Speichern & los|Guardar y jugar|Salvar e jogar
invalid|每岸漩涡要成对，开关与门要配齐。|Pair swirls on each bank. Gates need a switch and vice versa.|渦は各岸で対にし、門とスイッチはセットにしてね。|각 쪽에 소용돌이를 쌍으로 놓고 문과 스위치를 함께 두세요.|Associez les vortex par rive, les portes avec un bouton.|Wirbelpaare pro Ufer. Tore und Schalter gehören zusammen.|Empareja remolinos por orilla y añade puertas con interruptor.|Faça pares por margem e coloque portas com interruptor.
bad|这张图无解，请调整。|No solution. Adjust the board.|解けません。配置を変えよう。|풀 수 없어요. 배치를 바꾸세요.|Aucune solution. Modifiez la grille.|Nicht lösbar. Ändere das Brett.|No tiene solución. Ajusta el tablero.|Sem solução. Ajuste o tabuleiro.
lock|兔子和家请用对应的工具移动。|Move bunnies and homes with their tools.|家とウサギは対応する道具で動かそう。|집과 토끼는 전용 도구로 옮겨요.|Déplacez maisons et lapins avec leur outil.|Nutze das passende Werkzeug für Haus und Hase.|Mueve casas y conejos con sus herramientas.|Mova casas e coelhos com suas ferramentas.
cancel|取消|Cancel|取消|취소|Annuler|Abbrechen|Cancelar|Cancelar
clear|清空|Clear|消去|비우기|Effacer|Leeren|Borrar|Limpar
B|起点|Start|出発|출발|Départ|Start|Inicio|Início
H|小屋|Home|家|집|Maison|Haus|Casa|Casa
wall|石头|Rock|岩|바위|Rocher|Fels|Roca|Pedra
I|冰面|Ice|氷|얼음|Glace|Eis|Hielo|Gelo
P|漩涡|Swirl|渦|소용돌이|Tourbillon|Wirbel|Remolino|Redemoinho
S|开关|Switch|スイッチ|스위치|Bouton|Schalter|Interruptor|Interruptor
G|栅门|Gate|門|문|Porte|Tor|Puerta|Porta
M|转镜|Rotate|回転|회전|Rotation|Drehen|Girar|Girar
eraser|橡皮|Eraser|消しゴム|지우개|Gomme|Radierer|Borrador|Borracha
prev|上一章|Previous chapter|前の章|이전 장|Chapitre précédent|Vorheriges Kapitel|Capítulo anterior|Capítulo anterior
more|下一章|Next chapter|次の章|다음 장|Chapitre suivant|Nächstes Kapitel|Capítulo siguiente|Próximo capítulo
temp|本次进度仅保存在此页。|Progress lasts only on this page.|このページ内でのみ保存。|이 페이지에서만 저장돼요.|Progression limitée à cette page.|Fortschritt nur auf dieser Seite.|Progreso solo en esta página.|Progresso apenas nesta página.`;
  for(const line of table.split('\n')){
    const [key,...translations]=line.split('|');
    languages.forEach((l,i)=>messages[l][key]=translations[i]);
  }
  window.BooplandI18n.register('lake',messages);
})();
