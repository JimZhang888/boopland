(() => {
  'use strict';
  const lines = `
inProgress|可续玩|Resume|つづきから|이어하기|Reprendre|Fortsetzen|Continuar|Continuar
title|摇摇动物船|Rocking Ferry|ゆらゆら動物船|흔들흔들 동물 배|Drôle de traversée|Tiere an Bord|Barquito animal|Barquinho animal
levels|选择航线|Choose a route|航路を選ぶ|항로 선택|Choisir un trajet|Route wählen|Elegir ruta|Escolher rota
audio|音效|Sound|効果音|효과음|Son|Ton|Sonido|Som
help|怎么玩|How to play|遊び方|게임 방법|Règles|Spielregeln|Cómo jugar|Como jogar
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
restart|重来|Restart|最初から|다시 시작|Rejouer|Neustart|Reiniciar|Reiniciar
undo|撤销|Undo|戻す|되돌리기|Annuler|Zurück|Deshacer|Desfazer
hint|提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica
sail|开船|Sail|出航|출항|Partir|Ablegen|Zarpar|Zarpar
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa
paused|航行暂停|Paused|航行を一時停止|운항 일시 정지|Traversée en pause|Fahrt pausiert|Viaje en pausa|Viagem pausada
resume|继续航行|Resume|続ける|계속하기|Reprendre|Weiter|Continuar|Continuar
plan|航程表|Itinerary|運航表|운항표|Itinéraire|Fahrplan|Itinerario|Itinerário
stop|航段|Leg|区間|구간|Étape|Etappe|Tramo|Trecho
off|下站下船|Getting off|次で降りる|다음 하선|Débarquent|Steigen aus|Bajan|Desembarcam
on|新上船|Boarding|乗船|승선|Montent|Steigen zu|Suben|Embarcam
wave|浪推力|Waves|波の力|파도|Vagues|Wellen|Olas|Ondas
calm|平静|Calm|穏やか|잔잔함|Calme|Ruhig|Calma|Calmo
weight|乘客 · 体重|Riders · weight|乗客・体重|승객 · 무게|À bord · poids|Gäste · Gewicht|Viajeros · peso|Bichos · peso
free|自由调位|Free moves|自由に移動|자유 이동|Places libres|Freie Platzwahl|Cambio libre|Troca livre
moves|调位 × {n}|Moves × {n}|移動 × {n}|이동 × {n}|Échanges × {n}|Wechsel × {n}|Cambios × {n}|Trocas × {n}
intro1|让{a}上船，再试试互换座位|Seat {a}. Try swapping two riders.|{a}を乗せて席替えしてみよう|{a} 승선 후 자리를 서로 바꿔 봐요|Fais monter {a} et essaie un échange.|{a} an Bord holen und Plätze tauschen.|Sube a {a} y prueba a cambiar sitios.|Embarque {a} e tente trocar lugares.
intro3|让{a}上船。下站只能调位一次|Seat {a}. One move at the next stop.|{a}を乗せよう。次は移動 1 回|{a} 승선! 다음 부두는 이동 한 번|Place {a}. Un échange à la prochaine escale.|{a} an Bord. Danach nur ein Wechsel.|Sube a {a}. Un cambio en la próxima parada.|Embarque {a}. Uma troca na próxima parada.
intro7|让{a}上船。固定行李重 3|Seat {a}. The fixed crate weighs 3.|{a}を乗せよう。固定の箱は重さ 3|{a} 승선! 고정된 짐의 무게는 3|Place {a}. La caisse fixe pèse 3.|{a} an Bord. Die feste Kiste wiegt 3.|Sube a {a}. La caja fija pesa 3.|Embarque {a}. A caixa fixa pesa 3.
intro10|让{a}上船。浪向右推，左侧加重|Seat {a}. Waves push right. Load the left.|{a}を乗せよう。波は右へ。左を重く|{a} 승선! 파도는 오른쪽으로, 무게는 왼쪽으로|Place {a}. Les vagues poussent à droite. Charge à gauche.|{a} an Bord. Wellen nach rechts, Gewicht nach links.|Sube a {a}. Las olas van a la derecha. Carga a la izquierda.|Embarque {a}. Ondas à direita, peso à esquerda.
board|拖{a}上船，四角都要 ≥ 0|Drag {a} aboard. Keep all corners ≥ 0.|{a}を船へ。四隅を 0 以上にしよう|{a} 승선! 네 모서리 모두 0 이상으로|À bord, {a} ! Vise au moins 0 aux quatre coins.|{a} an Bord ziehen. Alle Ecken ≥ 0.|Sube a {a}. Las cuatro esquinas ≥ 0.|Embarque {a}. Os quatro cantos ≥ 0.
seat|为{a}选个空座|Pick an empty seat for {a}.|{a}の空席を選ぼう|{a}의 빈자리를 골라요|Choisis une place pour {a}.|Freien Platz für {a} wählen.|Elige un sitio para {a}.|Escolha um lugar para {a}.
wait|还有乘客在等空座|Seat everyone first.|全員を座らせよう|모두 태워 주세요|Fais asseoir tout le monde.|Erst alle an Bord holen.|Sienta a todos primero.|Sente todos primeiro.
change|再点一个座位，移动或互换|Tap another seat to move or swap.|別の席を押して移動・交換|다른 자리를 눌러 이동하거나 바꿔요|Touche une autre place pour changer.|Anderen Platz antippen zum Wechseln.|Toca otro sitio para cambiar.|Toque em outro lugar para trocar.
risk|把重量移离红角，四角都要 ≥ 0|Move weight away from red. Aim for ≥ 0.|赤い隅から離して、四隅を 0 以上に|빨간 쪽의 무게를 덜어 모두 0 이상으로|Allège les coins rouges pour atteindre 0.|Rote Ecken entlasten. Ziel ≥ 0.|Quita peso de las esquinas rojas. Meta ≥ 0.|Tire peso dos cantos vermelhos. Meta ≥ 0.
ready|四角安全，可以开船！|All corners safe. Set sail!|四隅とも安全。出航しよう！|네 모서리 모두 안전해요. 출항!|Tout va bien. En route !|Alles sicher. Leinen los!|¡Todo listo para zarpar!|Tudo pronto para zarpar!
fixed|行李固定，占 3 份重量|Fixed cargo weighs 3.|荷物は固定。重さは 3|짐은 고정돼 있고 무게는 3이에요|Caisse fixe de poids 3.|Feste Kiste mit Gewicht 3.|La caja fija pesa 3.|A caixa fixa pesa 3.
limit|调位已用完，可以撤销|No moves left. Try undo.|移動を使い切ったよ。戻してみよう|이동 기회를 다 썼어요. 되돌려 보세요|Plus de déplacement. Annule un coup.|Kein Wechsel mehr. Zug zurücknehmen.|Sin cambios. Deshaz una jugada.|Sem trocas. Desfaça a jogada.
warn|有红角，开船会进水|Red corner! The boat will take on water.|赤い隅があると水が入るよ|빨간 모서리가 있으면 물이 들어와요|Un coin rouge prend l’eau.|Rot heißt Wasser an Bord.|Si hay rojo, entrará agua.|Se houver vermelho, a água entra.
suggest|把{a}移到金色座位|Move {a} to the gold seat.|{a}を金色の席へ|{a} → 황금색 자리|Place {a} sur le siège doré.|{a} auf den goldenen Platz setzen.|Pon a {a} en el sitio dorado.|Mova {a} para o assento dourado.
rewind|这一步走不通，点撤销再试|No way through. Undo a step.|このままでは進めないよ。戻そう|이대로는 안 돼요. 되돌려 보세요|Pas de solution. Annule un coup.|So geht es nicht. Zug zurücknehmen.|No hay solución. Deshaz la jugada.|Sem saída. Desfaça uma jogada.
rewind2|下站无解，撤销可回上一站|Undo to go back a stop and reseat.|戻して前の港で席替えしよう|되돌려 이전 부두에서 자리를 바꿔요|Annule pour revenir au quai précédent.|Zurück zum letzten Halt und umsetzen.|Deshaz para volver a la parada anterior.|Desfaça para voltar ao cais anterior.
good|座位排好了，开船吧！|Seats are set. Sail now!|席は決まり。出航しよう！|자리가 정해졌어요. 출항!|Tout est prêt, en route !|Alle sitzen richtig. Ablegen!|¡Todo en orden, a zarpar!|Tudo em ordem. Pode zarpar!
wet|船角进水啦！|Water on deck!|水が入ったよ！|물이 들어왔어요!|On prend l’eau !|Wasser an Bord!|¡Entra agua!|Entrou água!
why|最低角为 {n}。把乘客挪向高处，四角都达到 0 就能出发。|Lowest corner {n}. Move riders to the high side until every corner reaches 0.|最低値は {n}。高い側に乗客を移し、四隅を 0 以上にしてね。|가장 낮은 곳이 {n}이에요. 높은 쪽으로 승객을 옮겨 네 모서리를 모두 0 이상으로 만드세요.|Point le plus bas à {n}. Déplace les passagers vers le haut pour que chaque coin atteigne au moins 0.|Tiefste Ecke bei {n}. Setze Tiere auf die höhere Seite, bis alle Ecken mindestens 0 erreichen.|La esquina más baja está en {n}. Mueve peso hacia arriba hasta que todas lleguen a 0.|O canto mais baixo está em {n}. Leve peso para o lado alto até todos chegarem a 0.
retry|回码头调位|Reseat|席を直す|자리 바꾸기|Replacer|Umsetzen|Recolocar|Reposicionar
win|平安靠岸！|Safe landing!|無事に到着！|무사히 도착했어요!|Bien arrivés !|Sicher am Ziel!|¡A salvo!|Chegamos bem!
all|全线通航！|All routes clear!|全航路クリア！|모든 항로 완료!|Tous les trajets réussis !|Alle Routen geschafft!|¡Todas las rutas listas!|Todas as rotas concluídas!
next|下一关|Next|次の航路|다음 항로|Suite|Weiter|Siguiente|Próxima
again|再玩一次|Replay|もう一度|다시 하기|Rejouer|Nochmal|Repetir|Repetir
arrive|安全抵达|Trip complete|無事に到着|안전하게 도착|Arrivée à bon port|Ziel erreicht|Llegar a salvo|Chegar em segurança
margin|全程四角 ≥ 1|All corners ≥ 1 throughout|全区間で四隅が 1 以上|모든 구간에서 네 모서리 ≥ 1|Tous les coins ≥ 1 à chaque étape|Alle Ecken immer ≥ 1|Toda la ruta con esquinas ≥ 1|Todos os cantos sempre ≥ 1
alone|没用提示|Without hints|ヒントなし|힌트 없이 완료|Sans indice|Ohne Tipp|Sin pistas|Sem dicas
complete|已完成 {n} / 20|{n} / 20 complete|{n} / 20 達成|{n} / 20 완료|{n} / 20 réussis|{n} / 20 geschafft|{n} / 20 completadas|{n} / 20 concluídas
nosave|仅本次有效|This session only|今回のみ保存|이번에만 저장|Cette session seulement|Nur diese Sitzung|Solo esta sesión|Só nesta sessão
confirm|从第一站重新排座？|Start over at the first pier?|最初の港からやり直す？|첫 부두부터 다시 할까요?|Repartir du premier quai ?|Am ersten Anleger neu starten?|¿Volver al primer muelle?|Recomeçar no primeiro cais?
cancel|取消|Cancel|やめる|취소|Annuler|Abbrechen|Cancelar|Cancelar
deck|甲板。方向键选座，回车确认|Deck. Arrows select a seat. Enter confirms.|甲板。矢印で選択、Enter で決定|갑판. 방향키로 선택하고 Enter로 확인|Pont. Choisis avec les flèches et valide avec Entrée.|Deck. Mit Pfeiltasten wählen und mit Enter bestätigen.|Cubierta. Flechas para elegir e Intro para confirmar.|Convés. Use as setas e confirme com Enter.
place|座位 {i}，{a}|Seat {i}, {a}|席 {i}、{a}|{i}번 자리, {a}|Place {i}, {a}|Platz {i}, {a}|Sitio {i}, {a}|Lugar {i}, {a}
empty|空座|Empty|空席|빈자리|Libre|Frei|Libre|Livre
how1|拖动虚线框里的乘客上船，也可先点头像再点空座。船上乘客可以移动或互换。|Drag a rider with a dashed frame aboard, or tap a face and a vacant seat. Move or swap seated riders.|点線の乗客を船にドラッグ。顔をタップして空席を選んでもいいよ。乗船後は移動や交換ができるよ。|점선 안의 승객을 배로 끌어오거나 얼굴을 누른 다음 빈자리를 누르세요. 배 위에서 이동하거나 서로 바꿀 수 있어요.|Glisse un passager encadré de pointillés à bord ou touche son visage puis une place libre. On peut aussi échanger les places.|Ziehe ein Tier mit gestricheltem Rahmen an Bord oder tippe erst sein Bild und dann einen freien Platz an. An Bord kannst du Plätze wechseln und tauschen.|Arrastra a quien tenga un marco de puntos o toca su cara y luego un asiento libre. A bordo puedes mover o intercambiar viajeros.|Arraste quem tem moldura pontilhada ou toque no rosto e depois em um lugar vago. A bordo você pode mover ou trocar os bichos.
how2|数字是体重。重的一侧会下沉，角座同时影响两个方向。让四角水线都不低于 0，再开船。|Numbers show weight. The heavy side sinks. A corner seat tilts both axes. Sail when all four readings are at least 0.|数字は体重。重い側が沈み、隅の席は縦横に傾くよ。四隅がすべて 0 以上になったら出航！|숫자는 무게예요. 무거운 쪽이 가라앉고 모서리 자리는 두 방향에 영향을 줘요. 네 모서리가 모두 0 이상일 때 출항하세요.|Le chiffre indique le poids. Le côté lourd s’enfonce. Un coin incline le bateau dans deux directions. Pars quand chaque coin vaut au moins 0.|Die Zahlen zeigen das Gewicht. Die schwere Seite sinkt. Eckplätze kippen das Boot in zwei Richtungen. Lege ab, wenn alle Ecken mindestens 0 zeigen.|Los números indican el peso. El lado pesado se hunde. Las esquinas inclinan en dos direcciones. Zarpa cuando las cuatro marquen al menos 0.|Os números mostram o peso. O lado pesado afunda. Os cantos inclinam o barco em dois sentidos. Zarpe quando todos os cantos chegarem a 0 ou mais.
how3|点航程表看各站名单。首站随意调位，以后每站只能动一次老乘客。新乘客可自由排座，木箱固定重 3。|Open the itinerary to plan ahead. Seat freely at the first pier. Later, only one move per stop can involve returning riders. New riders move freely. Fixed crates weigh 3.|運航表で各港の乗降を確認。最初は移動自由。その後は各港で前から乗っている乗客を動かせるのは 1 回。新しい乗客は自由。固定の箱は重さ 3。|운항표에서 승하선을 확인하세요. 첫 부두는 자유지만 다음부터는 기존 승객 이동이 부두마다 한 번뿐이에요. 새 승객은 자유롭고 고정된 상자의 무게는 3이에요.|Consulte l’itinéraire. Placement libre au départ, puis un seul changement par escale pour les anciens passagers. Les nouveaux restent libres. Les caisses fixes pèsent 3.|Sieh im Fahrplan nach. Am Start ist die Platzwahl frei. Pro Halt darf nur ein Wechsel bisherige Gäste betreffen. Neue Gäste sind frei beweglich. Feste Kisten wiegen 3.|Consulta el itinerario. Al salir puedes mover a todos. Luego solo un cambio por parada puede incluir viajeros anteriores. Los nuevos se mueven libremente. Cada caja fija pesa 3.|Confira o itinerário. No início, mova à vontade. Depois, só uma troca por parada pode envolver quem já estava a bordo. Os novos têm lugar livre. Cada caixa fixa pesa 3.
how4|箭头是浪推的方向，数字是力度，已计入水线。撤销也能回上一站。|Arrows show wave direction and force, included in the readings. Undo can take you back a stop.|矢印と数字は波の向きと強さ。水線に反映済み。戻すと前の港にも戻れるよ。|화살표와 숫자는 파도의 방향과 세기예요. 이미 수치에 반영돼요. 되돌리면 이전 부두로 돌아갈 수도 있어요.|Les flèches indiquent le sens et la force des vagues, déjà pris en compte. Annuler permet de revenir à l’escale précédente.|Die Pfeile zeigen Richtung und Stärke der Wellen, die schon eingerechnet sind. Mit Zurück gelangst du auch zum vorigen Halt.|Las flechas muestran la dirección y fuerza de las olas, ya incluidas en las cifras. Deshacer permite volver a la parada anterior.|As setas indicam a direção e a força das ondas, já incluídas nos valores. Desfazer também permite voltar à parada anterior.
keys|方向键选座，回车确认，Esc 取消，Z 撤销。|Arrows to pick, Enter to confirm, Esc to cancel, Z to undo.|矢印で選択、Enter で決定、Esc で解除、Z で戻す。|방향키로 선택, Enter로 확인, Esc로 취소, Z로 되돌려요.|Flèches pour choisir, Entrée pour valider, Échap pour quitter, Z pour annuler.|Pfeile zum Wählen, Enter zum Bestätigen, Esc zum Abbrechen, Z für Zurück.|Flechas para elegir, Intro para confirmar, Esc para cancelar y Z para deshacer.|Setas para escolher, Enter para confirmar, Esc para cancelar e Z para desfazer.
badges|每项一颗星|One star each|各項目で星 1 つ|항목당 별 하나|Une étoile par objectif|Je ein Stern|Una estrella por meta|Uma estrela por meta
d|小鸭|Duck|アヒル|오리|Caneton|Ente|Pato|Pato
r|兔子|Bunny|ウサギ|토끼|Lapin|Hase|Conejo|Coelho
f|狐狸|Fox|キツネ|여우|Renard|Fuchs|Zorro|Raposa
b|小熊|Bear|クマ|곰|Ourson|Bär|Oso|Urso
e|大象|Elephant|ゾウ|코끼리|Éléphant|Elefant|Elefante|Elefante
p|熊猫|Panda|パンダ|판다|Panda|Panda|Panda|Panda
c|小猫|Cat|ネコ|고양이|Chat|Katze|Gato|Gato
g|青蛙|Frog|カエル|개구리|Grenouille|Frosch|Rana|Sapo
x|行李|Cargo|荷物|짐|Caisse|Kiste|Caja|Caixa
`.trim().split('\n');
  const messages={};
  ['zh-CN','en','ja','ko','fr','de','es','pt-BR'].forEach((code,i)=>{
    messages[code]=Object.fromEntries(lines.map(line=>{const cells=line.split('|');return [cells[0],cells[i+1]];}));
  });
  BooplandI18n.register('animal-ferry',messages);
})();
