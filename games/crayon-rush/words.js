'use strict';
(()=>{
  const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const rows=`
title|彩笔大作战|Crayon Rush|クレヨン合戦|크레용 대작전|Bataille de crayons|Farbstift-Rallye|Duelo de ceras|Duelo de Giz de Cera
help|怎么玩|How to play|遊び方|게임 방법|Règles|Spielhilfe|Cómo jugar|Como jogar
pause|暂停|Pause|一時停止|일시 정지|Pause|Pause|Pausa|Pausa
records|纪录|Records|記録|기록|Records|Rekorde|Récords|Recordes
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
board|涂色纸，点拖或用方向键操纵星星猫|Drawing paper. Tap, drag or use arrows to steer the star cat.|紙をタップ、ドラッグ、または矢印キーで星の猫を操作|종이를 누르거나 드래그하거나 방향키로 별 고양이를 조종하세요|Papier de jeu. Touchez, glissez ou utilisez les flèches pour guider le chat étoilé.|Papier. Die Sternenkatze durch Tippen, Ziehen oder mit Pfeiltasten steuern.|Papel. Toca, arrastra o usa las flechas para guiar al gato con estrella.|Papel. Toque, arraste ou use as setas para guiar o gato da estrela.
pad|在这里滑动也能转向|Slide here to steer|ここでもスライド操作|여기를 밀어 방향 조절|Glissez ici pour tourner|Hier zum Lenken wischen|Desliza aquí para girar|Deslize aqui para virar
quick|快速局|Quick play|対戦|빠른 대전|Partie rapide|Schnellspiel|Rápida|Partida rápida
cup|锦标赛|Cup|大会|토너먼트|Coupe|Turnier|Copa|Copa
practice|练习|Practice|練習|연습|Essai|Üben|Práctica|Treino
soft|轻松|Easy|やさしい|쉬움|Facile|Leicht|Fácil|Fácil
normal|标准|Normal|ふつう|보통|Normal|Normal|Normal|Normal
hard|高手|Expert|上級|고급|Expert|Profi|Experto|Avançado
map0|素描纸|Sketch|スケッチ|스케치|Croquis|Skizze|Boceto|Esboço
map1|四角扣|Corners|四隅|네 모서리|Coins|Ecken|Esquinas|Cantos
map2|大圆环|Loop|リング|고리|Boucle|Ring|Anillo|Anel
map3|风车转|Pinwheel|風車|바람개비|Moulin|Windrad|Molino|Cata-vento
map4|弯弯道|Slalom|くねくね|지그재그|Slalom|Slalom|Eslalon|Zigue-zague
map5|纽扣阵|Buttons|ボタン|단추|Boutons|Knöpfe|Botones|Botões
set0|素描杯|Sketch Cup|スケッチ杯|스케치 컵|Coupe Croquis|Skizzenpokal|Copa Boceto|Copa Esboço
set1|纽扣杯|Button Cup|ボタン杯|단추 컵|Coupe Boutons|Knopfpokal|Copa Botón|Copa Botão
you|你|You|あなた|나|Vous|Du|Tú|Você
rabbit|小兔|Bunny|うさぎ|토끼|Lapin|Hase|Conejo|Coelho
bear|小熊|Bear|くま|곰|Ours|Bär|Oso|Urso
frog|青蛙|Frog|かえる|개구리|Grenouille|Frosch|Rana|Sapo
retry|重开本局|Restart|やり直す|다시 시작|Rejouer|Neustart|Reiniciar|Reiniciar
choose|选比赛|Match setup|試合選択|경기 선택|Choisir|Spielwahl|Elegir|Escolher
start|准备|Get ready|決定|준비|Prêt|Bereit|Preparar|Preparar
resume|继续|Resume|続ける|계속|Reprendre|Weiter|Seguir|Continuar
cancel|取消|Cancel|キャンセル|취소|Annuler|Abbrechen|Cancelar|Cancelar
ok|知道了|Got it|わかった|확인|Compris|Okay|Entendido|Entendi
again|再来一场|Play again|もう一度|한 번 더|Encore|Nochmal|Otra partida|Jogar de novo
next|下一局|Next round|次の試合|다음 경기|Manche suivante|Nächste Runde|Siguiente|Próxima
view|看画纸|See paper|紙を見る|종이 보기|Voir la feuille|Blatt ansehen|Ver papel|Ver papel
result|查看成绩|Show results|結果を見る|결과 보기|Résultats|Ergebnis|Resultados|Resultados
win|你赢啦！|You win!|勝利！|승리!|Victoire !|Gewonnen!|¡Ganaste!|Você venceu!
champ|捧杯啦！|Cup champion!|優勝！|우승!|Coupe gagnée !|Turniersieg!|¡Copa ganada!|A taça é sua!
tie|并列第一|Tied for first|同率首位|공동 1위|Premiers ex æquo|Geteilter Sieg|Empate en cabeza|Empate em 1º
place|第 {n} 名|Rank {n}|{n} 位|{n}위|Rang {n}|Platz {n}|Puesto {n}|{n}º lugar
round|第 {n} 局|Round {n}|第 {n} 戦|{n}라운드|Manche {n}|Runde {n}|Ronda {n}|Rodada {n}
area|格数 · 占比|Cells · Share|マス数・割合|칸 수 · 비율|Cases · Part|Felder · Anteil|Celdas · Porción|Células · Área
blank|空白|Blank|余白|빈칸|Vide|Frei|Libre|Livre
best|最佳|Best|最高|최고|Record|Beste|Mejor|Melhor
points|本局积分 / 总分|Points / Total|今回 / 合計|이번 점수 / 합계|Points / Total|Punkte / Gesamt|Puntos / Total|Pontos / Total
overall|总排名|Standings|総合順位|종합 순위|Classement|Endstand|Clasificación|Classificação
stats|{n} 局 · 独胜 {w} 局 · {c} 座奖杯|{n} rounds · {w} wins · {c} cups|{n} 戦 · {w} 勝 · 優勝 {c} 回|{n}경기 · {w}승 · 우승 {c}회|{n} manches · {w} victoires · {c} coupes|{n} Runden · {w} Siege · {c} Pokale|{n} rondas · {w} victorias · {c} copas|{n} rodadas · {w} vitórias · {c} copas
intro|拖动星星猫涂色，面积最大就赢！|Drag to paint as the cat. Cover the most!|猫をドラッグして一番広く塗ろう！|고양이를 드래그해 가장 넓게 칠하세요!|Guidez le chat et colorez le plus de papier !|Zieh die Katze und male die größte Fläche aus!|¡Arrastra al gato y pinta más que nadie!|Arraste o gato e pinte a maior área!
take|抢闪电加粗|Grab bolts to widen|稲妻で太く|번개로 더 굵게|Éclair = trait large|Blitz für breite Spur|Rayo = trazo ancho|Raio = traço largo
wide|闪电笔！趁现在抢地盘|Wide tip! Paint over rivals!|太い線で塗り返そう！|굵게 덧칠할 기회!|Trait large ! Recouvrez vos rivaux !|Breite Spur! Übermale die anderen!|¡Trazo ancho! ¡Pinta encima!|Ponta larga! Cubra os rivais!
practiceGoal|试试涂满 90%|Try to cover 90%|90% を目指そう|90%에 도전하세요|Visez 90 %|Schaffst du 90 %?|Intenta cubrir el 90 %|Tente cobrir 90%
great|已涂满九成！继续自由画|90% done! Keep drawing.|90% 達成！自由に描こう|90% 달성! 계속 그려 보세요|90 % ! Continuez à dessiner.|90 % geschafft! Male weiter.|¡90 %! Sigue pintando.|90%! Continue desenhando.
quickTip|25 秒，四支笔抢一张纸。|Four crayons, one page, 25 seconds.|4 本で 25 秒勝負。|크레용 4개로 25초 대결.|4 crayons, 1 feuille, 25 secondes.|4 Stifte, 1 Blatt, 25 Sekunden.|4 ceras, 1 hoja, 25 segundos.|4 gizes, 1 folha, 25 segundos.
freeTip|拖动星星猫自由涂色，不限时，不计纪录。|Drag to paint solo. No timer or records.|猫をドラッグして自由に塗ろう。時間・記録なし。|혼자 드래그해 칠하세요. 시간 제한과 기록 없음.|Glissez pour dessiner en solo. Sans chrono ni record.|Allein malen. Ohne Zeitlimit und Rekorde.|Arrastra para pintar a solas. Sin tiempo ni récords.|Arraste e pinte só. Sem tempo ou recordes.
cupTip|连赛三局，按名次各得 5、3、2、1 分。同名次同分，总分最高夺冠。|3 rounds. Places earn 5, 3, 2 or 1 point. Ties earn equal points. Highest total wins.|3 戦。順位順に 5・3・2・1 点。同順位は同点。合計点で優勝。|3경기 합산. 순위별 5, 3, 2, 1점. 동순위는 같은 점수. 총점 1위가 우승해요.|3 manches. Selon le rang, 5, 3, 2 ou 1 point. Même rang, mêmes points. Le meilleur total gagne.|3 Runden. Je nach Platz 5, 3, 2 oder 1 Punkt. Gleicher Rang, gleiche Punkte. Die höchste Summe gewinnt.|3 rondas. Cada puesto da 5, 3, 2 o 1 punto. Los empates suman igual. Gana el mejor total.|3 rodadas. Cada posição vale 5, 3, 2 ou 1 ponto. Empates valem o mesmo. Vence o maior total.
replace|准备新比赛会替换当前进度。|A new match replaces this run.|今の進行状況は上書きされます。|새 경기로 바꾸면 현재 진행 상황이 사라져요.|La nouvelle partie remplacera la partie en cours.|Ein neues Spiel ersetzt die laufende Partie.|La partida nueva sustituye a la actual.|A nova partida substitui a atual.
how|你是星星猫。点纸面移动，拖动转向，也能在滑动区操纵。直接涂过对手的颜色！|You’re the star cat. Tap a spot, drag on paper or steer on the pad. Paint right over rival trails!|星の猫を操作。紙をタップして移動、ドラッグかパッドで方向を変えよう。相手の色も上塗りできるよ。|별 고양이를 조종하세요. 종이를 누르거나 드래그하고 패드로도 움직일 수 있어요. 상대 색도 덧칠하세요!|Vous êtes le chat étoilé. Touchez un point, glissez sur la feuille ou le pavé. Recouvrez les autres couleurs !|Du bist die Sternenkatze. Tippe aufs Papier oder ziehe auf Blatt oder Steuerfeld. Übermale fremde Spuren!|Eres el gato con estrella. Toca un punto o desliza en el papel o el panel. ¡Cubre los trazos rivales!|Você é o gato da estrela. Toque num ponto ou deslize no papel ou no controle. Cubra os traços rivais!
power|绕开木纽扣，笔尖碰到闪电就能加粗 2.4 秒。|Dodge wooden buttons. Touch a bolt with your tip for a wider stroke for 2.4 s.|木のボタンをよけて、ペン先で稲妻を取ると 2.4 秒間太くなるよ。|나무 단추를 피하세요. 펜촉으로 번개를 먹으면 2.4초간 선이 굵어져요.|Évitez les boutons. Touchez un éclair avec la pointe pour élargir le trait pendant 2,4 s.|Umfahre die Knöpfe. Ein Blitz an der Spitze verbreitert die Spur für 2,4 s.|Esquiva botones. Toca un rayo con la punta para ensanchar el trazo durante 2,4 s.|Desvie dos botões. Toque um raio com a ponta para alargar o traço por 2,4 s.
rules|25 秒后按最后占有的格数排名，纽扣不计入纸面。百分比取近似值，格数相同才并列。|After 25 s, most cells held wins. Buttons don’t count. Percentages are rounded. Only exact counts tie.|25 秒後のマス数で勝負。ボタンは除外。割合は概算で、同じマス数なら同順位。|25초 뒤 차지한 칸 수로 순위를 정해요. 단추 제외. 비율은 반올림하며 칸 수가 같아야 동점이에요.|Après 25 s, le plus de cases gagne. Boutons exclus. Les pourcentages sont arrondis, seules les cases comptent pour les égalités.|Nach 25 s zählen die belegten Felder ohne Knöpfe. Prozente sind gerundet. Nur gleiche Feldzahl ergibt Gleichstand.|Tras 25 s gana quien tenga más celdas. Sin botones. El porcentaje se redondea. Solo empatan cantidades exactas.|Após 25 s vence quem tem mais células. Botões não contam. Percentuais arredondados. Só totais iguais empatam.
rivals|月亮兔追领先者，菱形熊爱扫边，三叶草蛙爱抢闪电。|Moon bunny targets leaders, diamond bear sweeps edges and clover frog seeks bolts.|月のうさぎは首位を追い、ひし形のくまは端を塗り、クローバーのかえるは稲妻を狙うよ。|달 토끼는 선두, 마름모 곰은 가장자리, 클로버 개구리는 번개를 노려요.|Le lapin lune vise la tête, l’ours diamant longe les bords et la grenouille trèfle cherche les éclairs.|Der Mondhase jagt die Spitze, der Rautenbär malt am Rand, der Kleefrosch sucht Blitze.|El conejo lunar va tras el líder, el oso de rombo cubre bordes y la rana de trébol busca rayos.|O coelho da lua persegue o líder, o urso do losango pinta as bordas e o sapo do trevo busca raios.
key|方向键移动，Esc 暂停或返回。|Arrows to steer. Esc to pause or go back.|矢印キーで操作。Esc で一時停止・戻る。|방향키로 이동, Esc로 일시 정지 또는 뒤로.|Flèches pour diriger. Échap pour mettre en pause ou revenir.|Pfeiltasten zum Lenken. Esc für Pause oder zurück.|Flechas para moverte. Esc para pausar o volver.|Use as setas para mover e Esc para pausar ou voltar.
blocked|无法存档，进度仅本页有效。|Storage unavailable. Progress lasts on this page only.|保存できません。このページでのみ有効です。|저장할 수 없어 현재 페이지에서만 유지돼요.|Sauvegarde impossible. Progression limitée à cette page.|Speichern nicht möglich. Fortschritt nur auf dieser Seite.|Sin almacenamiento. El progreso solo dura en esta página.|Não foi possível salvar. Progresso só nesta página.
`.trim().split('\n').map(s=>s.trim().split('|'));
  const words={};
  languages.forEach((lang,i)=>words[lang]=Object.fromEntries(rows.map(r=>[r[0],r[i+1]])));
  BooplandI18n.register('crayon',words);
})();
