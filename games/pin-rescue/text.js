(() => {
  const codes = ['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const messages = Object.fromEntries(codes.map(k=>[k,{}]));
  const lines = `preview|长按预览，拖出确认，原地松开取消|Hold to preview. Drag out to pull or release in place to cancel.|長押しで予測。引くと実行、そのまま離すと取消。|길게 눌러 미리 보고 당기세요. 제자리에서 놓으면 취소돼요.|Maintenez pour prévoir. Tirez ou relâchez sur place pour annuler.|Halten für Vorschau. Herausziehen oder zum Abbrechen loslassen.|Mantén para ver. Arrastra o suelta sin mover para cancelar.|Segure para prever. Puxe ou solte no lugar para cancelar.
title|拔针救援|Pin Rescue|ピン抜き救出|핀 뽑기 구조대|Sauvetage à goupilles|Stiftrettung|Rescate con pasadores|Resgate com pinos
help|玩法|How to play|遊び方|게임 방법|Comment jouer|Spielanleitung|Cómo jugar|Como jogar
map|选关|Levels|ステージ|단계 선택|Niveaux|Level|Niveles|Fases
undo|撤销|Undo|戻す|되돌리기|Annuler|Zurück|Deshacer|Desfazer
retry|重来|Retry|やり直す|다시 하기|Rejouer|Neustart|Reiniciar|Reiniciar
hint|提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
next|下一关|Next|次へ|다음|Suivant|Weiter|Siguiente|Próxima
moves|步数|Moves|手数|횟수|Coups|Züge|Pasos|Jogadas
perfect|最少步|Fewest moves|最短手数|최소 횟수|Minimum|Minimum|Mínimo|Mínimo
win|到家啦！|Safe at home!|ただいま！|집에 도착!|À la maison !|Zu Hause!|¡En casa!|Em casa!
finish|全部救援成功！|All rescues complete!|全ステージクリア！|모든 구조 성공!|Tous sauvés !|Alle gerettet!|¡Todos a salvo!|Todos a salvo!
hot|碰到熔岩了，撤销试试|Lava! Undo and try again.|溶岩に触れたよ。戻そう|용암에 닿았어요. 되돌려 보세요|De la lave ! Annulez le coup.|Lava berührt! Zug zurücknehmen.|¡Lava! Deshaz el paso.|Lava! Desfaça a jogada.
burn|熔岩流进家了|Lava reached home.|家に溶岩が流れたよ|집에 용암이 흘렀어요|La lave a atteint la maison.|Lava im Haus!|Entró lava en casa.|A lava entrou na casa.
lost|掉进排水口了|Down the drain!|排水口に落ちたよ|배수구에 빠졌어요|Tombé dans la grille !|In den Abfluss gefallen!|¡Cayó al desagüe!|Caiu no ralo!
stone|被石头困住了|Trapped in stone.|石に閉じ込められたよ|돌에 갇혔어요|Coincé dans la pierre.|Im Stein gefangen.|La roca bloquea el paso.|Preso na pedra.
blocked|回家的路断了，撤销一步|No route home. Undo a move.|道が途切れたよ。戻そう|길이 막혔어요. 되돌려 보세요|Voie bloquée. Annulez un coup.|Weg versperrt. Einen Zug zurück!|Sin salida. Deshaz un paso.|Sem saída. Desfaça a jogada.
loop|绕圈了，撤销一步|Loop! Undo a move.|ぐるぐる回るよ。戻そう|제자리예요. 되돌려 보세요|En boucle ! Annulez le coup.|Im Kreis! Einen Zug zurück.|En bucle. Deshaz un paso.|Em círculos. Desfaça a jogada.
pull|向外拖或点拉环，送小熊猫回家|Drag a ring out or tap it to get the red panda home.|輪を引くかタップしてレッサーパンダを家へ|고리를 당기거나 눌러 레서판다를 집으로 보내세요|Tirez ou touchez un anneau pour ramener le panda roux chez lui.|Ring ziehen oder antippen und den Roten Panda heimbringen.|Tira de un aro o tócalo para llevar al panda rojo a casa.|Puxe ou toque na argola para levar o panda-vermelho para casa.
side|先往下落，再沿箭头走|Fall first, then follow the arrows.|下に落ちてから矢印の方へ|먼저 떨어지고 화살표를 따라가요|On tombe avant de suivre la flèche.|Erst fallen, dann den Pfeilen folgen.|Primero cae, luego sigue las flechas.|Primeiro cai, depois segue as setas.
fork|摘星和最少步可以分两次完成|The star and fewest moves can be earned separately.|星と最短手数は別々に達成できるよ|별과 최소 횟수는 따로 달성해도 돼요|Visez l’étoile et le minimum en deux parties.|Stern und Zugrekord zählen getrennt.|Puedes ganar la estrella y el mínimo por separado.|Ganhe a estrela e o mínimo em partidas diferentes.
cool|先放水，把熔岩凝成石头|Release water to turn lava into stone.|水で溶岩を石にしよう|물로 용암을 돌로 굳히세요|L’eau transforme la lave en pierre.|Wasser macht Lava zu Stein.|Convierte la lava en roca con agua.|A água transforma lava em pedra.
bridge|凝固的石头也能当桥|Cooled stone makes a bridge.|固まった石は橋になるよ|굳은 돌은 다리가 돼요|La pierre peut servir de pont.|Erstarrte Lava trägt dich.|La roca sirve de puente.|A pedra serve de ponte.
drain|让熔岩先流进排水口|Drain the lava through the grate first.|先に溶岩を排水口へ|먼저 용암을 배수구로 보내세요|Évacuez la lave par la grille.|Leite die Lava zuerst in den Abfluss.|Primero vacía la lava por el desagüe.|Mande a lava pelo ralo primeiro.
lift|放水，托起小熊猫|Let the water lift the panda.|水に浮かべて上へ|물로 레서판다를 띄우세요|Faites flotter le panda.|Wasser hebt den Panda an.|Haz flotar al panda.|Faça o panda flutuar.
stack|每池水能托起一层|Each pool lifts you one floor.|水ひとつで一段上へ|물 한 칸마다 한 층씩 올라요|Chaque bassin fait monter d’un étage.|Ein Becken hebt dich um eine Etage.|Cada depósito te sube un piso.|Cada reservatório eleva um andar.
key|拿到钥匙，所有锁会一起打开|The key opens all locks at once.|鍵を取ると全ての錠が開くよ|열쇠를 얻으면 모든 자물쇠가 열려요|La clé ouvre tous les cadenas à la fois.|Der Schlüssel öffnet alle Schlösser zugleich.|La llave abre todos los candados a la vez.|A chave abre todos os cadeados de uma vez.
pin|拔针 {a}–{b}|Pull {a}–{b}|ピン {a}–{b}|핀 {a}–{b}|Retirer {a}–{b}|Stift {a}–{b}|Quita {a}–{b}|Puxe {a}–{b}
shortHint|少步路线|Shortest route|最短経路|최단 경로|Trajet court|Kürzester Weg|Ruta corta|Rota curta
starHint|摘星路线|Star route|星の経路|별 경로|Vers l’étoile|Zum Stern|Ruta estelar|Rota da estrela
miss|这条路摘不到星，试试撤销|Star out of reach. Try undo.|星に届かないよ。戻そう|별을 얻으려면 되돌려 보세요|Étoile inaccessible. Annulez.|Stern unerreichbar. Geh zurück.|Estrella fuera de alcance. Deshaz.|Estrela fora de alcance. Desfaça.
locked|已锁|Locked|ロック中|잠김|Verrouillé|Gesperrt|Bloqueado|Bloqueado
home|家|Home|家|집|Maison|Haus|Casa|Casa
panda|小熊猫|Red panda|レッサーパンダ|레서판다|Panda roux|Roter Panda|Panda rojo|Panda-vermelho
W|水|Water|水|물|Eau|Wasser|Agua|Água
L|熔岩|Lava|溶岩|용암|Lave|Lava|Lava|Lava
rock|石头|Stone|石|돌|Pierre|Stein|Roca|Pedra
keyName|钥匙|Key|鍵|열쇠|Clé|Schlüssel|Llave|Chave
starName|星星|Star|星|별|Étoile|Stern|Estrella|Estrela
drainName|排水口|Drain|排水口|배수구|Grille|Abfluss|Desagüe|Ralo
rules|小熊猫和液体先下落，脚下有支撑才沿箭头走。液体先流完。别碰熔岩，也别掉进排水口。|Liquids move first. Everything falls before following arrows. Avoid lava and drains.|液体が先に動くよ。下に落ちてから矢印の方へ。溶岩と排水口に注意。|액체가 먼저 움직여요. 아래로 떨어진 뒤 화살표를 따라가요. 용암과 배수구를 피하세요.|Les liquides passent en premier. Tout tombe avant de suivre les flèches. Évitez lave et grilles.|Flüssigkeiten bewegen sich zuerst. Alles fällt vor dem Abbiegen. Meide Lava und Abflüsse.|Los líquidos van primero. Todo cae antes de seguir las flechas. Evita la lava y los desagües.|Líquidos se movem primeiro. Tudo cai antes de seguir as setas. Evite a lava e os ralos.
water|水托起小熊猫。水碰到熔岩会凝成石块，可以垫脚，也会堵路。|Water lifts the panda. Where it meets lava, stone forms. It can support you or block the way.|水に浮いて上がるよ。水と溶岩が出会うと石になり、足場にも障害物にもなるよ。|물은 레서판다를 띄워요. 물과 용암이 닿으면 돌이 되어 발판이 되거나 길을 막아요.|L’eau soulève le panda. Au contact de la lave, elle forme une pierre qui sert de pont ou bloque le chemin.|Wasser hebt den Panda. Trifft es auf Lava, entsteht Stein. Er trägt dich oder versperrt den Weg.|El agua eleva al panda. Al tocar la lava forma una roca que puede servir de puente o bloquear el paso.|A água faz o panda flutuar. Ao tocar a lava, forma uma pedra que serve de ponte ou bloqueia o caminho.
goals|带星到家可收藏星星。步数右侧是最少步目标。两项可分别完成。|Bring the star home to keep it. The number on the right is the fewest moves possible. Earn each goal separately.|星を家まで運んで集めよう。手数の右は最短手数。別々に達成できるよ。|별을 집에 가져오면 모을 수 있어요. 오른쪽은 최소 횟수예요. 두 목표를 따로 달성해도 돼요.|Rapportez l’étoile à la maison. Le nombre à droite indique le minimum de coups. Les objectifs sont indépendants.|Nimm den Stern mit nach Hause. Rechts steht die Mindestzugzahl. Beide Ziele zählen getrennt.|Lleva la estrella a casa. A la derecha se indica el mínimo de pasos. Puedes lograr las metas por separado.|Leve a estrela para casa. O número à direita indica o mínimo de jogadas. Cumpra as metas separadamente.
tips|再点提示可切换路线。键盘用 Tab 选针，回车拔针，Z 撤销。|Tap Hint again to switch routes. Use Tab to select, Enter to pull and Z to undo.|ヒントをもう一度押すと別の経路へ。Tab で選択、Enter で抜き、Z で戻す。|힌트를 다시 누르면 경로가 바뀌어요. Tab 선택, Enter 뽑기, Z 되돌리기.|Touchez à nouveau Indice pour changer de trajet. Tab pour choisir, Entrée pour tirer, Z pour annuler.|Erneut auf Tipp drücken, um die Route zu wechseln. Tab wählt, Enter zieht, Z macht rückgängig.|Toca Pista de nuevo para cambiar de ruta. Tab para elegir, Intro para tirar y Z para deshacer.|Toque em Dica de novo para mudar de rota. Tab escolhe, Enter puxa e Z desfaz.`;
  for(const line of lines.split('\n')){
    const [key,...values]=line.split('|');
    codes.forEach((code,i)=>messages[code][key]=values[i]);
  }
  BooplandI18n.register('rescue',messages);
})();
