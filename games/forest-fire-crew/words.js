(() => {
  const languages = ['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const rows = `title|山林消防队|Forest Fire Crew|森の消防隊|숲속 소방대|Pompiers des bois|Waldfeuerwehr|Brigada forestal|Brigada da mata
level|选择任务|Missions|出動先|임무 선택|Missions|Einsätze|Misiones|Missões
help|队员手册|Field guide|隊員の手引き|대원 수첩|Guide de terrain|Handbuch|Guía de campo|Guia de campo
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
turn|回合|Turn|ターン|턴|Tour|Zug|Turno|Turno
actions|行动|Moves|行動|행동|Actions|Aktionen|Acciones|Ações
wind|风向|Wind|風向き|풍향|Vent|Wind|Viento|Vento
rain|雨|Rain|雨|비|Pluie|Regen|Lluvia|Chuva
next|下回合|Next turn|次のターン|다음 턴|Tour suivant|Nächster Zug|Turno siguiente|Próximo turno
truck|消防车|Truck|消防車|소방차|Camion|Löschzug|Camión|Caminhão
plane|飞机|Plane|飛行機|비행기|Avion|Flieger|Avión|Avião
rescue|救援|Rescue|救出|구조|Secours|Retten|Rescate|Resgate
line|防火带|Break|防火帯|방화선|Coupe-feu|Schneise|Cortafuego|Aceiro
end|推进回合|End turn|次のターン|턴 종료|Fin du tour|Zug beenden|Fin de turno|Fim do turno
undo|撤销|Undo|戻す|취소|Annuler|Zurück|Deshacer|Desfazer
retry|重试|Retry|再挑戦|다시|Rejouer|Neu|Repetir|Repetir
hint|提示|Hint|ヒント|힌트|Indice|Tipp|Pista|Dica
random|随机救援|Random rescue|ランダム出動|무작위 구조|Mission surprise|Zufallseinsatz|Rescate al azar|Missão surpresa
tree|森林|Forest|森|숲|Forêt|Wald|Bosque|Mata
deer|小鹿|Deer|子鹿|아기 사슴|Faon|Reh|Ciervo|Cervo
home|村舍|House|民家|집|Maison|Haus|Casa|Casa
fire|火点|Fire|火元|불|Feu|Feuer|Fuego|Fogo
ash|焦土|Ash|焼け跡|잿더미|Cendres|Asche|Ceniza|Cinzas
grass|草地|Grass|草地|풀밭|Herbe|Gras|Pasto|Capim
rock|岩石|Rock|岩|바위|Rocher|Fels|Roca|Rocha
water|池塘|Pond|池|연못|Étang|Teich|Estanque|Lagoa
gap|隔离带|Firebreak|防火帯|방화선|Coupe-feu|Schneise|Cortafuego|Aceiro
wet|湿润|Wet|濡れた地面|젖은 땅|Humide|Nass|Húmedo|Úmido
danger|下一片火场|Next to burn|延焼予測|다음 불길|Feu prévu|Brandgefahr|Próximo fuego|Risco de fogo
win|山林平安|Forest safe|森を守った！|숲을 지켰어요|Forêt sauvée|Wald gerettet|Bosque a salvo|Mata a salvo
loss|防线失守|Fire broke through|延焼を防げなかった|방어선이 뚫렸어요|Feu incontrôlé|Feuer außer Kontrolle|Fuego sin control|Fogo fora de controle
losstree|剩下的树不足六成。试试用水代替砍树。|Under 60% of trees left. Try water instead of clearing.|木が60%未満。伐採を減らして水を使おう。|나무가 60% 미만이에요. 나무를 덜 베고 물을 써 보세요.|Il reste moins de 60 % des arbres. Essaie d’arroser.|Weniger als 60 % der Bäume übrig. Versuche es mit Wasser.|Queda menos del 60 % de árboles. Intenta usar agua.|Restam menos de 60% das árvores. Tente usar água.
losshome|火烧到了村舍。可提前把房子洒湿。|A house caught fire. Soak it in advance.|民家が燃えた。先に水をかけて守ろう。|집에 불이 났어요. 미리 물을 뿌려 두세요.|Une maison a pris feu. Arrose-la à l’avance.|Ein Haus brennt. Wässere es vorsorglich.|Una casa ardió. Mójala con anticipación.|Uma casa pegou fogo. Molhe-a com antecedência.
lossdeer|两只小鹿都遇险了。试试提前转移。|Both deer were lost. Evacuate them sooner.|子鹿を2頭とも救えなかった。早めに避難させよう。|사슴 두 마리를 잃었어요. 더 일찍 대피시키세요.|Les deux faons sont perdus. Évacue-les plus tôt.|Beide Rehe verloren. Rette sie früher.|Perdiste ambos ciervos. Evacúalos antes.|Os dois cervos se perderam. Retire-os mais cedo.
score|得分|Score|得点|점수|Score|Punkte|Puntos|Pontos
best|最佳|Best|最高|최고|Record|Rekord|Récord|Recorde
continue|下一关|Next mission|次へ|다음 임무|Mission suivante|Weiter|Siguiente|Próxima
restart|从头再来？|Start over?|やり直す？|처음부터 다시 할까요?|Recommencer ?|Neu beginnen?|¿Reiniciar?|Recomeçar?
confirm|本次的操作会清空，最佳成绩保留。|This clears the current moves. Best scores stay.|今回の操作を消去します。最高記録は残ります。|현재 행동은 사라지고 최고 기록은 남아요.|Les actions en cours seront effacées. Les records restent.|Deine Züge werden gelöscht. Rekorde bleiben.|Se borran las acciones actuales. Los récords se guardan.|As ações atuais serão apagadas. Os recordes ficam.
change|更换任务？|Switch mission?|出動先を変える？|임무를 바꿀까요?|Changer de mission ?|Einsatz wechseln?|¿Cambiar de misión?|Trocar de missão?
yes|确定|Confirm|決定|확인|Valider|Bestätigen|Confirmar|Confirmar
cancel|取消|Cancel|やめる|취소|Annuler|Abbrechen|Cancelar|Cancelar
inspect|查看现场|See map|現場を見る|지도 보기|Voir la carte|Karte|Ver mapa|Ver mapa
report|结算|Results|結果|결과|Bilan|Ergebnis|Resultado|Resultado
start|点两处火苗，消防车各用一箱水。|Tap both fires. One tank puts out one fire.|火を2か所タップ。消火は1か所につき水1杯。|불 두 곳을 누르세요. 한 곳에 물 한 통이 들어요.|Touche les deux feux. Une citerne par feu.|Tippe beide Feuer an. Pro Feuer brauchst du einen Tank.|Toca los dos fuegos. Un tanque por fuego.|Toque nos dois focos. Um tanque por foco.
short|只有一箱水！用防火带截住虚线处的火势。|One tank! Cut a break on a dashed tile.|水は1杯だけ！点線のマスに防火帯を作ろう。|물이 한 통뿐이에요. 점선 칸에 방화선을 치세요.|Une seule citerne ! Coupe le feu sur une case en pointillés.|Nur ein Tank! Lege eine Schneise im gestrichelten Feld an.|¡Un tanque! Crea un cortafuego en la casilla marcada.|Só um tanque! Faça um aceiro na casa tracejada.
air|飞机能一次洒水五格，要用两次行动。|Planes soak a cross of five for both moves.|飛行機は行動2回で十字の5マスに散水。|비행기는 행동 두 번으로 십자 모양 다섯 칸에 물을 뿌려요.|Un avion arrose cinq cases en croix pour deux actions.|Ein Flugzeug braucht beide Aktionen für fünf Felder im Kreuz.|El avión riega cinco casillas en cruz por dos acciones.|O avião rega cinco casas em cruz com duas ações.
strong|强风连烧两格，先挡住近处。|Strong wind reaches two tiles. Block the first.|強風は2マス届く。手前をふさごう。|강풍은 두 칸까지 번져요. 첫 칸을 막으세요.|Vent fort sur deux cases. Bloque la première.|Starker Wind reicht zwei Felder weit. Blockiere das erste.|El viento llega a dos casillas. Bloquea la primera.|Vento forte atinge duas casas. Bloqueie a primeira.
rainy|即将降雨，守到雨来就能灭火。|Rain is coming. Hold on until it puts out the fire.|雨が降るまで持ちこたえれば鎮火するよ。|비가 불을 끌 때까지 버티세요.|La pluie arrive. Tiens bon, elle éteindra le feu.|Halte durch, bis der Regen die Feuer löscht.|Resiste hasta que la lluvia apague el fuego.|Resista até a chuva apagar o fogo.
howtruck|点火苗灭火，或点地面预湿两回合。|Tap a fire or soak a tile for two turns.|火を消すか、地面を2ターン濡らそう。|불을 끄거나 두 턴 동안 땅을 적셔요.|Éteins un feu ou mouille une case pour deux tours.|Lösche ein Feuer oder wässere ein Feld für zwei Züge.|Apaga un fuego o moja una casilla dos turnos.|Apague um foco ou molhe uma casa por dois turnos.
howline|点未燃的树或草地，永久断火。砍树会扣森林。|Clear unlit trees or grass. Lost trees count.|木か草地を切って延焼を止める。木は減るよ。|불이 안 붙은 나무나 풀을 치워요. 나무는 줄어들어요.|Défriche une case intacte. Un arbre coupé est perdu.|Räume Bäume oder Gras. Gefällte Bäume zählen als Verlust.|Despeja árboles o hierba sin fuego. Talar cuesta bosque.|Limpe árvores ou capim sem fogo. O corte reduz a mata.
howrescue|点小鹿，把它送到安全地带。|Tap a deer to move it to safety.|子鹿をタップして避難させよう。|사슴을 눌러 대피시켜요.|Touche un faon pour le mettre à l’abri.|Tippe ein Reh an, um es zu retten.|Toca un ciervo para ponerlo a salvo.|Toque no cervo para levá-lo a um lugar seguro.
howplane|点十字中心，同时洒湿上下左右。|Tap the centre to soak it and its four neighbours.|中心と上下左右の5マスに散水。|가운데 칸과 상하좌우를 적셔요.|Touche le centre pour arroser la croix.|Tippe die Mitte an. Das ganze Kreuz wird nass.|Toca el centro para mojar la cruz.|Toque no centro para molhar a cruz.
advance|行动已用完，推进回合。虚线格会起火。|No moves left. End turn to ignite dashed tiles.|行動終了。ターンを進めると点線のマスが燃える。|행동 끝. 턴을 넘기면 점선 칸이 타요.|Finis le tour. Le feu gagne les cases en pointillés.|Beende den Zug. Gestrichelte Felder fangen Feuer.|Termina el turno. Arderán las casillas marcadas.|Termine o turno. O fogo atinge as casas tracejadas.
invalid|此处无法使用，换一格试试。|Choose another tile for this tool.|ここは使えないよ。別のマスを選ぼう。|다른 칸을 고르세요.|Choisis une autre case.|Wähle ein anderes Feld.|Elige otra casilla.|Escolha outra casa.
offtrack|与示范路线不同。撤销 {n} 步可回到示范。|Off the sample route. Undo {n} to rejoin it.|手本の手順まであと{n}手戻ろう。|예시 경로로 돌아가려면 {n}번 취소하세요.|Annule {n} actions pour rejoindre l’exemple.|Für das Beispiel {n} Schritte zurückgehen.|Deshaz {n} pasos para volver al ejemplo.|Desfaça {n} passos para seguir o exemplo.
guide|示范下一步 · {tool} {pos}|Try {tool} {pos}|お手本 · {tool} {pos}|예시 · {tool} {pos}|Essaie · {tool} {pos}|Vorschlag · {tool} {pos}|Prueba · {tool} {pos}|Tente · {tool} {pos}
mission|每回合两次行动。扑灭火苗或守到最后，保住全部村舍、至少一只鹿和六成树。|Two moves a turn. Put out all fires or last to the end. Keep every house, at least one deer and 60% of trees.|毎ターン2回行動。家を全て、子鹿を1頭以上、木を60%以上守って鎮火するか最終ターンまで耐えよう。|턴마다 두 번 행동해요. 집 전부와 사슴 한 마리 이상, 나무 60%를 지키며 불을 끄거나 끝까지 버티세요.|Deux actions par tour. Éteins le feu ou tiens jusqu’au bout en gardant toutes les maisons, un faon et 60 % des arbres.|Zwei Aktionen je Zug. Lösche alles oder halte bis zum Ende durch. Erhalte alle Häuser, ein Reh und 60 % der Bäume.|Dos acciones por turno. Apaga todo o resiste hasta el final. Protege todas las casas, un ciervo y el 60 % de los árboles.|Duas ações por turno. Apague o fogo ou resista até o fim. Proteja todas as casas, um cervo e 60% das árvores.
spread|虚线是下一波火。顺风烧一格，强风两格。树烧两回合，草烧一回合，烧尽前还会横向蔓延。岩石、池塘、湿地和防火带挡火。|Dashed tiles burn next. Wind carries fire one tile, or two in gusts. Trees burn for two turns and grass for one. Both spread sideways on the last turn. Rocks, ponds, wet tiles and breaks block fire.|点線は延焼先。風下へ1マス、強風なら2マス。木は2ターン、草は1ターン燃え、最後は横にも広がる。岩、池、濡れた地面、防火帯で止まる。|점선 칸으로 번져요. 바람을 따라 한 칸, 강풍엔 두 칸. 나무는 두 턴, 풀은 한 턴 타며 마지막엔 옆으로도 번져요. 바위, 연못, 젖은 땅, 방화선이 불을 막아요.|Les pointillés prédisent le feu. Une case sous le vent, deux par grand vent. Les arbres brûlent deux tours et l’herbe un. Au dernier tour, le feu gagne aussi les côtés. Rochers, étangs, sol mouillé et coupe-feux le bloquent.|Gestrichelte Felder brennen als Nächstes. Wind trägt Feuer ein Feld weit, Böen zwei. Bäume brennen zwei Züge, Gras einen. Zuletzt greift das Feuer auch seitlich über. Felsen, Teiche, Nässe und Schneisen stoppen es.|Las casillas marcadas arderán. El viento lleva el fuego una casilla o dos si es fuerte. Los árboles arden dos turnos y la hierba uno. Al final se propaga también a los lados. Rocas, estanques, agua y cortafuegos lo frenan.|O tracejado prevê o fogo. O vento leva as chamas uma casa ou duas em rajadas. Árvores queimam por dois turnos e capim por um. No último turno o fogo se espalha também para os lados. Pedras, lagos, água e aceiros o bloqueiam.
stars|保住两只鹿得二星，另保住 78% 的树得三星。没被烧到的小鹿也算获救。|Save both deer for two stars and 78% of trees for three. Deer left unharmed also count.|子鹿2頭で星2つ。さらに木を78%以上残すと星3つ。無傷の子鹿も救出扱い。|사슴 두 마리면 별 두 개, 나무도 78% 남기면 별 세 개예요. 다치지 않은 사슴도 포함해요.|Sauve les deux faons pour deux étoiles et 78 % des arbres pour trois. Les faons indemnes comptent aussi.|Beide Rehe geben zwei Sterne. Rette dazu 78 % der Bäume für drei. Unversehrte Rehe zählen mit.|Salva los dos ciervos para dos estrellas y el 78 % del bosque para tres. Los ciervos ilesos también cuentan.|Salve os dois cervos para duas estrelas e 78% das árvores para três. Cervos ilesos também contam.
times|余量|Left|残り|남음|Reste|Übrig|Queda|Resta
lost|小鹿遇险|Deer lost|子鹿を救えなかった|사슴을 잃었어요|Faon perdu|Reh verloren|Ciervo perdido|Cervo perdido
moved|小鹿已转移|Deer evacuated|子鹿を避難させた|사슴 대피 완료|Faon évacué|Reh gerettet|Ciervo evacuado|Cervo retirado
point|森林每棵 10 分，平安小鹿每只 150 分，剩余水每箱 12 分，保留飞机加 40 分。|10 per tree, 150 per safe deer, 12 per spare tank, 40 for an unused plane.|木1本10点、子鹿1頭150点、残りの水1杯12点、未使用の飛行機40点。|나무 한 그루 10점, 사슴 한 마리 150점, 남은 물 한 통 12점, 미사용 비행기 40점.|10 par arbre, 150 par faon sauf, 12 par citerne restante, 40 pour un avion non utilisé.|10 pro Baum, 150 pro Reh, 12 je Resttank und 40 für das ungenutzte Flugzeug.|10 por árbol, 150 por ciervo a salvo, 12 por tanque sobrante y 40 por avión sin usar.|10 por árvore, 150 por cervo salvo, 12 por tanque restante e 40 pelo avião não usado.`.split('\n').map(line=>line.split('|'));
  const dictionary = {};
  languages.forEach((lang,i)=>{
    dictionary[lang] = Object.fromEntries(rows.map(row=>[row[0],row[i+1]]));
  });
  BooplandI18n.register('forest-fire-crew',dictionary);
})();
