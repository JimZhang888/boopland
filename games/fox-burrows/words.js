(() => {
  'use strict';
  // Each row follows the shared site's language order.
  const languages = ['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const words = Object.fromEntries(languages.map(code=>[code,{}]));
  const rows = `
name|狐狸换洞啦|Fox on the Move|キツネの穴めぐり|여우가 굴을 옮겨요|Renard en cavale|Fuchs auf der Flucht|Zorro a la fuga|Raposa em fuga
help|玩法|How to play|遊び方|게임 방법|Règles|Spielregeln|Cómo jugar|Como jogar
board|洞穴地图|Burrow map|巣穴の地図|굴 지도|Carte des terriers|Bauplan|Mapa de madrigueras|Mapa de tocas
record|查洞记录|Your checks|調べた穴|살펴본 굴|Tes recherches|Durchsucht|Tus búsquedas|Buscas
undo|撤步|Undo|戻す|무르기|Annuler|Zurück|Deshacer|Desfazer
restart|重来|Retry|やり直す|다시|Rejouer|Neustart|Reiniciar|Reiniciar
hint|提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
won|抓到狐狸啦！|Got you, fox!|つかまえた！|여우를 잡았어요!|Renard attrapé !|Erwischt!|¡Lo atrapaste!|Pegou a raposa!
winLine|只查 {n} 次，就堵住了所有逃跑路线。|You blocked every escape in {n} checks.|{n}回ですべての逃げ道をふさいだよ。|{n}번 만에 모든 도주로를 막았어요.|Toutes les issues bloquées en {n} coups !|Alle Fluchtwege in {n} Zügen versperrt.|Cerraste todas las salidas en {n} intentos.|Você fechou todas as saídas em {n} jogadas.
finishRun|三张新图都过关了！已完成 {n} 轮挑战。|All three maps solved! Runs won so far: {n}.|3枚ともクリア！ 挑戦成功は計{n}回。|지도 3개 모두 성공! 완료한 도전 {n}회.|Trois cartes réussies ! Défis terminés : {n}.|Alle drei Karten geschafft! Erfolge: {n}.|¡Tres mapas resueltos! Retos superados: {n}.|Você venceu os três mapas! Desafios completos: {n}.
finishAll|20 关全部通过！去选关页试试三图挑战吧。|All 20 solved! Try a new trio under Levels.|全20面クリア！ 3連チャレンジもどうぞ。|20단계 완료! 단계 메뉴에서 3연전에 도전해요.|20 niveaux réussis ! Essaie le défi du menu.|20 Level gelöst! Im Menü wartet das Trio.|¡20 niveles! Prueba el reto de tres mapas.|20 fases completas! Experimente o desafio.
lost|狐狸溜走啦！|One way out!|逃げられた！|여우가 도망쳤어요!|Il a filé !|Entwischt!|¡Se escapó!|Ela escapou!
walk|你查 {a} 号，它从 {b} 号跑到了 {c} 号。|You checked {a}. The fox ran from {b} to {c}.|{a}番を調べた間に、{b}番から{c}番へ。|{a}번을 볼 때 {b}번에서 {c}번으로 갔어요.|Tu as fouillé le {a}. Il est passé du {b} au {c}.|Du prüfst {a}. Der Fuchs läuft von {b} nach {c}.|Buscaste en {a}. El zorro fue de {b} a {c}.|Você olhou na {a}. Ela foi da {b} para a {c}.
rewind|要撤回 {n} 步|Steps to undo · {n}|{n}手戻ろう|{n}수 전으로|Coups à annuler · {n}|Züge zurück · {n}|Turnos a deshacer · {n}|Jogadas a desfazer · {n}
short|剩余次数不够了。回到还能抓住它的那一步吧。|Too few checks left. Rewind to a winning position.|残り回数が足りないよ。間に合う所まで戻ろう。|횟수가 부족해요. 잡을 수 있는 곳까지 돌아가요.|Plus assez de coups. Reviens au dernier choix gagnant.|Zu wenig Züge übrig. Ab hier geht es zurück zur Lösung.|Faltan intentos. Vuelve al último punto con solución.|Faltam jogadas. Volte ao último ponto com solução.
suggest|试试查 {k} 号洞|Try burrow {k}|{k}番を調べよう|{k}번 굴을 살펴봐요|Essaie le terrier {k}|Prüfe Bau {k}|Prueba el número {k}|Olhe na toca {k}
prediction|若没抓到，挪动后还可能藏在 {n} 个洞里。|If you miss, possible spots after the jump: {n}.|外れても移動後の候補は{n}か所だよ。|놓쳐도 이동 후 가능한 굴은 {n}개예요.|En cas d’échec, il restera {n} possibilités.|Falls er entkommt, bleiben {n} mögliche Verstecke.|Si falla, quedarán {n} posibles escondites.|Se ela fugir, sobram {n} possíveis esconderijos.
one|只剩 {k} 号洞！|Only {k} is left!|残るは{k}番だけ！|{k}번만 남았어요!|Il reste le {k} !|Nur noch Bau {k}!|¡Solo queda el {k}!|Só resta a toca {k}!
last|点 {k} 号洞就能抓到它。查过的洞也能再查！|Check {k} to catch it. You can check a burrow twice!|{k}番でつかまえよう。同じ穴を続けて調べてもいいよ。|{k}번을 누르세요. 같은 굴을 또 봐도 돼요!|Fouille le {k} ! Tu peux revoir le même terrier.|Prüfe {k}! Du darfst denselben Bau zweimal wählen.|Mira en {k}. ¡Puedes repetir madriguera!|Olhe na {k}. Pode repetir a mesma toca!
miss|查了 {k} 号，它换洞了！|Checked {k}. It moved!|{k}番は空、移動したよ！|{k}번은 비었어요!|Raté au {k} !|Bau {k} war leer!|El {k} estaba vacío|A toca {k} estava vazia
fenced|下次查空后，狐狸不能跳进木栅挡住的洞。|The marked gate blocks entry on the next jump.|次の移動では、柵のある穴に入れないよ。|다음 이동에는 울타리가 있는 굴로 들어갈 수 없어요.|À son prochain saut, il ne peut pas entrer là où se trouve la barrière.|Beim nächsten Sprung ist der markierte Eingang gesperrt.|En el próximo salto no podrá entrar donde hay valla.|No próximo salto, a cerca impede a entrada.
direction|它每次只走一步，箭头路不能逆行。|One jump per miss. Follow the arrows on one-way paths.|外すと1歩進むよ。矢印は逆走できないよ。|한 번에 한 칸씩, 화살표를 거슬러 갈 수 없어요.|Un saut par échec. Les flèches sont à sens unique.|Ein Sprung pro Fehlversuch. Pfeile gelten nur in eine Richtung.|Avanza un paso. Las flechas indican sentido único.|Um salto por erro. As setas indicam mão única.
again|问号标出它现在可能在的洞。可以连查同一个洞。|A ? marks a possible spot now. You can check the same burrow twice.|今いそうな穴は「？」。同じ穴を続けて調べてもいいよ。|지금 숨을 수 있는 곳은 ?예요. 같은 굴도 다시 살펴봐요.|Les ? montrent où il peut être. Tu peux revoir le même terrier.|Bei ? könnte er sein. Du darfst denselben Bau erneut prüfen.|Los ? indican dónde puede estar. Puedes repetir madriguera.|O ? indica onde ela pode estar. Vale repetir a toca.
possible|查空后它必走一步，问号标出所有可能的去处。|It always moves one step. The ? marks show all possible hiding spots.|外すと必ず1歩。今いそうな穴に「？」が付くよ。|놓치면 한 칸 이동해요. 가능한 곳에 ?가 떠요.|Il fait toujours un saut. Les ? indiquent toutes ses cachettes possibles.|Er springt ein Feld. Ein ? zeigt, wo er jetzt sein könnte.|Se mueve un paso. Los ? indican todos sus posibles escondites.|Ela anda uma casa. Os sinais de ? mostram onde pode estar.
start|点问号，找狐狸！|Tap a ? to search|「？」をタップ！|?를 눌러 찾아봐요!|Touche un « ? »|Tippe auf ein ?|Toca un signo «?»|Toque em um «?»
intro|查空后，它必跳到邻洞。{n} 次内堵住所有退路！|Each miss sends the fox one step along a path. Block every escape in {n} checks!|外すと必ず隣へ。{n}回で逃げ道を全部ふさごう！|놓치면 꼭 이웃 굴로 가요. {n}번 안에 모든 도주로를 막아요!|Si tu rates, il va au terrier voisin. Bloque toutes les issues en {n} coups !|Bei jedem Fehlgriff geht es zum Nachbarbau. Du hast {n} Züge!|Si fallas, salta a la madriguera vecina. ¡Atrápalo en {n} turnos!|Se errar, ela vai à toca vizinha. Feche as saídas em {n} jogadas!
gateIntro|查空必走一步。木栅轮流挡住入口，只能出，不能进。|Each miss forces a jump. The changing gate allows exits only.|外すと1歩。順に動く柵からは出られるけど入れないよ。|놓치면 한 칸 이동해요. 번갈아 닫히는 굴은 나가기만 가능해요.|Un saut par échec. La barrière change et bloque seulement l’entrée.|Pro Fehlgriff ein Sprung. Am wechselnden Gatter geht es nur hinaus.|Un salto por fallo. La valla cambia y solo deja salir.|Um salto por erro. A cerca muda e só permite sair.
arrowIntro|每查空一次，它必走一步。箭头小路只能顺着走。|Each miss forces a jump. Arrows mark one-way paths.|外すと1歩。矢印のある道は一方通行だよ。|놓치면 한 칸 움직여요. 화살표 길은 한쪽 방향이에요.|Un saut par échec. Les flèches indiquent un sens unique.|Pro Fehlgriff ein Sprung. Pfeile zeigen Einbahnwege.|Un salto por fallo. Las flechas indican sentido único.|Um salto por erro. As setas indicam mão única.
round|挑战 {n}/3|Run {n}/3|挑戦 {n}/3|도전 {n}/3|Défi {n}/3|Trio {n}/3|Reto {n}/3|Trio {n}/3
level|第 {n} 关|Level {n}|第{n}面|{n}단계|Niveau {n}|Level {n}|Nivel {n}|Fase {n}
levels|选关|Levels|ステージ|단계 선택|Niveaux|Levelwahl|Niveles|Fases
frame|逃跑 {n}/{m}|Escape {n}/{m}|逃走 {n}/{m}|도주 {n}/{m}|Fuite {n}/{m}|Flucht {n}/{m}|Huida {n}/{m}|Fuga {n}/{m}
cleared|已抓到|Caught|成功|잡았어요|Attrapé|Gefangen|Atrapado|Pegou
left|可能在 {n} 个洞|Possible · {n}|候補 {n}か所|후보 {n}곳|Possibles · {n}|Möglich · {n}|Posibles · {n}|Possíveis · {n}
gate|禁入轮换|No entry|進入禁止|진입 금지|Accès bloqué|Gesperrt|Sin entrada|Sem entrada
hole|{k} 号洞|Burrow {k}|{k}番の穴|{k}번 굴|Terrier {k}|Bau {k}|Madriguera {k}|Toca {k}
fox|狐狸|Fox|キツネ|여우|Renard|Fuchs|Zorro|Raposa
maybe|可能藏身|Possible|候補|가능|Possible|Möglich|Posible|Possível
empty|当前为空|Empty now|今は空|현재 비어 있음|Vide|Jetzt leer|Vacía|Vazia
to|可去 {n}|Can reach {n}|移動先 {n}|이동 가능 {n}|Vers {n}|Ziele {n}|Puede ir a {n}|Pode ir a {n}
review|点记录看逃跑路线|Tap a check to review|履歴で逃げ道を確認|기록을 눌러 확인|Touche un coup pour revoir|Zug zur Ansicht antippen|Toca un turno para verlo|Toque para rever
goBack|退回去|Rewind|戻る|돌아가기|Revenir|Zurück|Volver|Voltar
newRun|再战三图|New trio|もう3面|다시 도전|Nouveau défi|Neues Trio|Otro reto|Novo trio
next|下一关|Next level|次の面|다음 단계|Suite|Weiter|Siguiente|Próxima
pause|暂停|Pause|一時停止|정지|Pause|Pause|Pausa|Pausar
replay|再看一次|Replay|もう一度|다시 보기|Revoir|Nochmal|Repetir|Rever
play|继续看|Play|再生|재생|Lire|Weiter|Seguir|Ver
ok|知道了|Got it|わかった|확인|Compris|Verstanden|Entendido|Entendi
done|已过 {n}/20 关|Solved {n}/20|クリア {n}/20|완료 {n}/20|Réussis {n}/20|Gelöst {n}/20|Resueltos {n}/20|Vitórias {n}/20
solo|无提示 {n} 关|No hints · {n}|ヒントなし {n}面|힌트 없이 {n}단계|Sans indice · {n}|Ohne Tipp · {n}|Sin pistas · {n}|Sem dicas · {n}
group0|沿路找脚印|Follow the tracks|足跡を追って|발자국 따라|Sur les traces|Auf der Spur|Tras las huellas|Seguindo as pegadas
group1|岔路藏身|Forks in the trail|分かれ道|갈림길|Les bifurcations|Abzweigungen|Bifurcaciones|Bifurcações
group2|单行小径|One-way trails|一方通行|일방통행|Sens unique|Einbahnwege|Sentido único|Mão única
group3|轮换木栅|Shifting gates|動く柵|움직이는 울타리|Barrières mobiles|Wechselnde Gatter|Vallas móviles|Cercas móveis
group4|环路追踪|Gates and loops|めぐる道と柵|순환로와 울타리|Boucles et barrières|Rundwege mit Gattern|Circuitos y vallas|Circuitos e cercas
resume|继续三图挑战|Resume trio|3連チャレンジを続ける|3연전 계속|Reprendre le défi|Trio fortsetzen|Continuar reto|Continuar desafio
run|三图挑战|Three-map challenge|3連チャレンジ|지도 3연전|Défi de trois cartes|Drei-Karten-Challenge|Reto de tres mapas|Desafio de três mapas
runLine|连破三张新图。已完成 {n} 轮，其中 {p} 轮没用提示。|Solve three fresh maps. Wins: {n}. Without hints: {p}.|新しい3面に挑戦。成功{n}回、ヒントなし{p}回。|새 지도 세 개에 도전해요. 성공 {n}회, 힌트 없이 {p}회.|Trois cartes inédites. Défis réussis : {n}, dont {p} sans indice.|Drei neue Karten. Erfolge: {n}, davon {p} ohne Tipp.|Tres mapas nuevos. Retos ganados: {n}. Sin pistas: {p}.|Três mapas novos. Vitórias: {n}. Sem dicas: {p}.
temporary|进度仅本次有效|This session only|今回のみ保存|이번 플레이만 저장|Session en cours|Nur diese Sitzung|Solo esta sesión|Só nesta sessão
aim|怎样才算抓到？|How to catch the fox|つかまえるには？|어떻게 잡나요?|Comment l’attraper ?|Wie fange ich ihn?|¿Cómo lo atrapo?|Como pegar a raposa?
aimText|点一个洞查找。狐狸起初可能在任意洞里。要在记录格用完前，找到一套无论它怎么跑都能抓住它的查法。|Tap a burrow to check it. The fox can start anywhere. Use the available checks to catch it on every possible route.|穴をタップして調べよう。最初はどの穴にもいる可能性があるよ。回数内に、どう逃げてもつかまえられる順番を見つけよう。|굴을 눌러 살펴봐요. 여우는 어디서든 출발해요. 주어진 횟수 안에 어떤 길로 가도 잡을 수 있는 순서를 찾아요.|Touche un terrier. Le renard peut partir de partout. Avec les coups disponibles, trouve une suite qui le prend quel que soit son trajet.|Tippe auf einen Bau. Der Fuchs kann überall starten. Fange ihn mit den verfügbaren Zügen auf jedem möglichen Weg.|Toca una madriguera. El zorro puede empezar en cualquiera. Con los turnos disponibles, atrápalo haga el recorrido que haga.|Toque numa toca. A raposa pode começar em qualquer uma. Use as jogadas disponíveis para pegá-la em qualquer rota.
rules|为什么又出现问号？|Why did the ? come back?|「？」が戻るのはなぜ？|왜 ?가 다시 뜨나요?|Pourquoi ce « ? » revient-il ?|Warum kehrt das ? zurück?|¿Por qué vuelve el signo «?»?|Por que o «?» voltou?
rulesText|每次查空，它必须沿一条路去相邻洞。问号是现在可能的位置，叉号是此刻空的洞。它能跳进刚查过的洞，你也能连查同一个洞。|After each miss it must move to a neighbor. A ? means possible, a cross means empty for now. It can enter the burrow you just checked. You can check it again.|外すと必ず隣へ移動。「？」は候補、「×」は今は空。調べたばかりの穴にも入れるので、同じ穴を続けて調べていいよ。|놓칠 때마다 반드시 이웃 굴로 가요. ?는 가능한 곳, ×는 지금 빈 곳이에요. 방금 확인한 곳에도 올 수 있어요. 같은 굴을 또 확인해도 돼요.|Si tu rates, il doit aller à un terrier voisin. Un ? indique une cachette possible, une croix un terrier vide pour l’instant. Il peut entrer là où tu viens de chercher. Tu peux y retourner !|Nach jedem Fehlgriff muss er zum Nachbarbau. Ein ? zeigt ein mögliches Versteck, ein Kreuz einen momentan leeren Bau. Er kann gerade dorthin springen, wo du gesucht hast. Du darfst erneut nachsehen.|Tras cada fallo va a una madriguera vecina. El signo «?» indica una posible ubicación y la cruz que está vacía por ahora. Puede entrar donde acabas de mirar. Puedes repetir.|Se você errar, ela vai para uma toca vizinha. O ? indica um lugar possível e o × uma toca vazia por enquanto. Ela pode entrar na última toca vista. Vale repetir.
special|认路与看门|Signs and gates|道と柵|길과 울타리|Flèches et barrières|Pfeile und Gatter|Flechas y vallas|Setas e cercas
specialText|箭头路只能顺行。每次跳跃时，木栅挡住标红洞的入口，能查、能出，不能进。它跳完才按上方顺序换栅，轮完再从头开始。|Arrows are one-way. The red number marks the next blocked entrance. The fox can leave it and you can check it. The gate advances after each jump and cycles back to the start.|矢印は一方通行。赤い番号の穴には次の移動で入れないよ。出ることも調べることもできるよ。移動の後、柵は番号順にくり返し動くよ。|화살표는 일방통행이에요. 빨간 번호의 굴은 다음 이동 때 들어갈 수 없어요. 나가거나 확인할 수는 있어요. 이동 후 울타리는 표시 순서대로 반복해 움직여요.|Les flèches sont à sens unique. Le numéro rouge interdit l’entrée au prochain saut. On peut en sortir et le fouiller. Après le saut, la barrière passe au numéro suivant, en boucle.|Pfeile gelten nur in eine Richtung. Die rote Zahl sperrt den Eingang für den nächsten Sprung. Hinauslaufen und Nachsehen bleiben möglich. Nach jedem Sprung rückt das Gatter in der Folge weiter und beginnt dann von vorn.|Las flechas son de sentido único. El número rojo prohíbe la entrada en el próximo salto. Se puede salir y buscar ahí. Tras cada salto la valla avanza según el orden indicado y vuelve al inicio.|As setas indicam mão única. O número vermelho bloqueia a entrada no próximo salto. É possível sair e olhar ali. A cerca avança após cada salto e repete a sequência.
tips|看回放，试新招|Review and retry|逃げ道を見て再挑戦|다시 보기와 재도전|Revoir et réessayer|Ansehen und neu versuchen|Revisar y reintentar|Rever e tentar de novo
tipsText|次数用完后，点记录可逐步看一条真实逃跑路线。撤步再试，无提示通关可得金爪印。数字键查洞，Z 撤步，R 重来，H 提示。|After a loss, tap a check to see one valid escape. Undo to try again. Solve without hints for a gold paw. Numbers check burrows. Z undoes, R restarts, H gives a hint.|失敗したら履歴を押して逃げ方を確認。戻して再挑戦しよう。ヒントなしで金の足跡。数字で穴を選択、Zで戻す、Rで最初から、Hでヒント。|실패하면 기록을 눌러 실제 도주 경로를 확인해요. 무르기로 다시 시도해요. 힌트 없이 성공하면 금빛 발자국을 받아요. 숫자로 굴 선택, Z 무르기, R 다시, H 힌트.|Après un échec, touche un coup pour revoir une fuite possible. Annule et réessaie. Sans indice, tu gagnes une patte dorée. Chiffres pour fouiller, Z pour annuler, R pour rejouer, H pour un indice.|Tippe nach einem Fehlschlag auf einen Zug, um einen möglichen Fluchtweg zu sehen. Nimm Züge zurück. Ohne Tipp gibt es eine goldene Pfote. Zahlen prüfen einen Bau. Z zurück, R Neustart, H Tipp.|Si se escapa, toca un turno para ver una ruta posible. Deshaz y vuelve a probar. Sin pistas ganas una huella dorada. Números para buscar, Z para deshacer, R para reiniciar, H para una pista.|Após a fuga, toque numa jogada para ver um caminho possível. Desfaça e tente de novo. Sem dicas, ganhe uma pata dourada. Números para buscar, Z para desfazer, R para reiniciar e H para dica.
`.trim().split('\n');
  for (const row of rows) {
    const [key,...translations]=row.split('|');
    languages.forEach((code,i)=>words[code][key]=translations[i]);
  }
  BooplandI18n.register('burrows',words);
})();
