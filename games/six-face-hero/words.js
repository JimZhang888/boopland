(()=>{
  'use strict';
  const langs=['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  const messages=Object.fromEntries(langs.map(lang=>[lang,{}]));
  const rows=`
title|六面勇者|Six-Faced Hero|六面の勇者|여섯 면의 용사|Héros à six faces|Würfelheld|Héroe de seis caras|Herói de seis faces
mode0|远征|Quest|遠征|원정|Quête|Reise|Aventura|Jornada
mode1|每日|Daily|今日の旅|일일|Défi du jour|Tagesreise|Diaria|Diária
mode2|无尽|Endless|無限|무한|Infini|Endlos|Sin fin|Infinita
modes|换模式|Modes|モード|모드|Modes|Modi|Modos|Modos
resume|继续|Resume|続ける|계속|Reprendre|Weiter|Continuar|Continuar
close|关闭|Close|閉じる|닫기|Fermer|Schließen|Cerrar|Fechar
new|新旅程|New run|新たな旅|새 여정|Nouveau départ|Neue Reise|Nuevo viaje|Nova jornada
warn|将替换本局进度。|Replaces this run.|今の旅を上書きします。|현재 여정을 덮어씁니다.|Remplace la partie en cours.|Ersetzt die aktuelle Reise.|Reemplaza la partida actual.|Substitui a partida atual.
seed|种子|Seed|シード|시드|Graine|Startwert|Semilla|Semente
best|最高|Best|最高|최고|Record|Rekord|Récord|Recorde
again|同种重试|Retry seed|同じ旅に再挑戦|같은 시드로 재도전|Même graine|Erneut spielen|Misma semilla|Mesma semente
start|出发|Start|出発|출발|Partir|Los|Empezar|Começar
turn|第 {n} 回合|Turn {n}|{n}ターン目|{n}턴|Tour {n}|Zug {n}|Turno {n}|Turno {n}
step|第 {n} 站|Stop {n}|第{n}戦|{n}번째 전투|Étape {n}|Etappe {n}|Etapa {n}|Etapa {n}
hero|栗耳|Hazel|ヘーゼル|헤이즐|Noisette|Hasel|Avellana|Avelã
foe0|圆帽菇|Button cap|マルタケ|단추버섯|Agaric|Knopfpilz|Seta botón|Cogumelo
foe1|卷角羊|Cloud ram|雲ヒツジ|구름양|Bélier|Wolkenbock|Carnero|Carneiro
foe2|梅子蝠|Plum bat|スモモコウモリ|자두박쥐|Roussette|Pflaumenflug|Murciélago|Morcego
foe3|刺栗|Burr|イガグリ|가시밤|Boguin|Stachel|Erizo|Ouriço
foe4|露灵|Dew wisp|しずく霊|이슬 요정|Esprit d’eau|Taufeen|Espíritu|Espírito
foe5|灯蛾|Lantern moth|灯りガ|등불나방|Phalène|Lichtfalter|Polilla|Mariposa
foe6|伞菇王|King cap|キノコ王|버섯왕|Roi bolet|Pilzkönig|Rey seta|Rei fungo
foe7|夜翼侯|Nightwing|夜の侯爵|밤의 날개|Aile de nuit|Nachtflügel|Ala nocturna|Asa da noite
foe8|霜之主|Frost lord|霜の主|서리 군주|Seigneur du gel|Frostfürst|Rey de hielo|Rei do gelo
intent0|挥击|Strike|一撃|일격|Frappe|Schlag|Golpe|Golpe
intent1|架盾|Guard|盾|방어|Garde|Deckung|Guardia|Defesa
intent2|重击|Smash|強打|강타|Fracas|Hieb|Aplastar|Esmagar
intent3|穿盾|Pierce|盾無効|관통|Perce|Durchstoß|Perfora|Perfura
intent4|反伤 4|Thorns 4|反撃 4|반사 4|Épines 4|Dornen 4|Espinas 4|Espinhos 4
intent5|禁疗|No heal|回復不可|회복 불가|Sans soin|Heilsperre|Sin cura|Sem cura
intent6|少掷 1|−1 reroll|振り直し −1|다시 굴리기 −1|−1 relance|−1 Wurf|−1 tirada|−1 rolagem
now|敌意|Foe|敵の手|적 행동|Ennemi|Gegner|Rival|Inimigo
then|下回|Next|次|다음|Puis|Dann|Luego|Depois
elite|精英|Elite|強敵|정예|Élite|Elite|Élite|Elite
boss|首领|Boss|ボス|보스|Boss|Boss|Jefe|Chefe
easy|小径|Trail|小道|오솔길|Sentier|Pfad|Senda|Trilha
attack|攻击|Hit|攻撃|공격|Attaque|Angriff|Ataque|Ataque
block|护盾|Block|防御|방어|Armure|Block|Bloqueo|Bloqueio
heal|治疗|Heal|回復|회복|Soin|Heilung|Cura|Cura
damage|伤害|Damage|ダメージ|피해|Dégâts|Schaden|Daño|Dano
taken|受伤|Loss|被害|받는 피해|Perte|Verlust|Pérdida|Perda
hp|生命|HP|体力|체력|PV|LP|PV|PV
peak|最高伤害|Top hit|最大ダメージ|최대 피해|Meilleur coup|Bester Treffer|Golpe máximo|Maior golpe
total|胜场|Wins|勝利|승리|Victoires|Siege|Victorias|Vitórias
rounds|回合|Turns|ターン|턴|Tours|Züge|Turnos|Turnos
combo1|三同|Trio|同じ3個|셋 일치|Brelan|Drilling|Trío|Trinca
combo2|一对|Pair|ペア|한 쌍|Paire|Paar|Par|Par
combo3|三异|Mix|別々|모두 다름|Varié|Mix|Mezcla|Misto
roll|重掷|Reroll|振り直す|다시 굴리기|Relancer|Neu würfeln|Relanzar|Rolar
play|出招|Strike|戦う|공격|Frapper|Angreifen|Atacar|Atacar
kill|终结|Finish|とどめ|마무리|Achever|Besiegen|Rematar|Finalizar
danger|致命|Lethal|危険|치명타|Fatal|Tödlich|Letal|Letal
hold|保留|Hold|キープ|고정|Garder|Halten|Guardar|Guardar
held|已留|Held|固定|고정됨|Gardé|Fixiert|Fijo|Fixo
hint|点骰保留，重掷其余。出招会用上三枚。|Tap to hold, reroll the rest. Strike with all three.|タップで固定し、残りを振り直す。3個で攻撃。|눌러서 고정하고 나머지를 굴려요. 셋 다 사용해요.|Gardez d’un geste, relancez le reste. Les trois comptent.|Antippen hält Würfel. Der Rest wird neu gewürfelt. Alle zählen.|Toca para guardar y relanza el resto. Cuentan los tres.|Toque para guardar e role os demais. Os três contam.
locked|再点一枚解除保留，或直接出招。|Tap again to release or strike now.|再度タップで解除、または攻撃。|다시 눌러 해제하거나 공격하세요.|Retouchez pour libérer ou frappez.|Zum Lösen erneut tippen oder angreifen.|Toca para soltar o ataca ya.|Toque para soltar ou ataque já.
empty|重掷用完，三骰一起出招。|Out of rerolls. Strike with all three.|振り直し終了。3個で攻撃。|더 굴릴 수 없어요. 공격하세요.|Plus de relance. Frappez avec les trois dés.|Keine Würfe mehr. Jetzt angreifen.|Sin tiradas. Ataca con los tres.|Sem rolagens. Ataque com os três.
safe|先手击败，免受反击|Finish first to avoid the counter|先に倒すと反撃なし|먼저 처치하면 피해 없음|Victoire sans riposte|Sieg ohne Gegenschlag|Victoria sin réplica|Vitória sem revide
face0|剑|Sword|剣|검|Épée|Klinge|Espada|Espada
face1|盾|Shield|盾|방패|Écu|Schild|Escudo|Escudo
face2|汲血|Drain|吸血|흡혈|Drain|Entzug|Drenaje|Dreno
face3|连刃|Flurry|連刃|연격|Rafale|Wirbel|Ráfaga|Rajada
face4|草药|Herb|薬草|약초|Herbe|Kraut|Hierba|Erva
face5|风|Gust|風|바람|Vent|Wind|Viento|Vento
drain|吸取|Drain|吸収|흡수|Vol de vie|Raub|Robar|Drenar
extra3|每个剑、汲血、连刃另加 2 攻，含自身。|+2 per sword, drain or flurry, including this die.|剣・吸血・連刃1個につき攻撃+2。自身も含む。|검, 흡혈, 연격마다 공격 +2. 자신 포함.|+2 par épée, drain ou rafale, ce dé inclus.|+2 je Klinge, Entzug oder Wirbel, auch für sich.|+2 por espada, drenaje o ráfaga, incluida esta.|+2 por espada, dreno ou rajada, incluindo esta.
extra5|每次重掷加 2 攻，最多 4。下回多掷一次，不叠加。|+2 per reroll (max +4). One extra reroll next turn, once.|振り直しごとに攻撃+2（最大4）。次の振り直し+1、重複なし。|다시 굴릴 때마다 공격 +2 (최대 4). 다음 턴 굴림 +1, 중복 불가.|+2 par relance (max. 4). Une relance de plus au tour suivant, non cumulable.|+2 je Neuwurf (max. 4). Nächste Runde +1 Wurf, einmalig.|+2 por tirada extra (máx. 4). Una tirada más el próximo turno, sin acumular.|+2 por nova rolagem (máx. 4). Uma rolagem extra no próximo turno, sem acumular.
`;
const more=`
cond4|未重掷|No reroll|振り直しなし|첫 굴림|Sans relance|Ohne Neuwurf|Sin relanzar|Sem rerrolar
cond5|每次重掷|Per reroll|振り直すたび|다시 굴릴 때마다|Par relance|Je Neuwurf|Por tirada extra|Por nova rolagem
cond6|一对或三同|Pair or trio|ペアか同じ3個|둘 이상 일치|Paire ou brelan|Paar oder Drilling|Par o trío|Par ou trinca
cond7|三异|All different|全て別|모두 다름|Tous différents|Alle verschieden|Todos distintos|Todos diferentes
cond8|生命 ≤ 20|HP ≤ 20|体力 ≤ 20|체력 ≤ 20|PV ≤ 20|LP ≤ 20|PV ≤ 20|PV ≤ 20
cond9|敌攻 ≥ 10|Foe hit ≥ 10|敵の攻撃 ≥ 10|적 공격 ≥ 10|Attaque adverse ≥ 10|Feindangriff ≥ 10|Ataque rival ≥ 10|Ataque inimigo ≥ 10
cond10|第 3 回合起|Turn 3 onward|3ターン目から|3턴부터|Dès le tour 3|Ab Zug 3|Desde el turno 3|Do turno 3 em diante
cond11|第一回合|First turn|初ターン|첫 턴|Premier tour|Erster Zug|Primer turno|Primeiro turno
cond12|重掷 ≥ 2|Rerolls ≥ 2|振り直し ≥ 2|다시 굴리기 ≥ 2|Relances ≥ 2|Neuwürfe ≥ 2|Tiradas extra ≥ 2|Novas rolagens ≥ 2
r0|磨刀石|Whetstone|砥石|숫돌|Pierre à aiguiser|Wetzstein|Afilador|Amolador
r1|铁扣|Buckle|留め具|버클|Boucle|Schnalle|Hebilla|Fivela
r2|蜜瓶|Honey|蜂蜜|꿀병|Miel|Honig|Miel|Mel
r3|晨钟|Dawn bell|朝の鐘|새벽 종|Cloche|Glocke|Campana|Sino
r4|羽毛|Feather|羽根|깃털|Plume|Feder|Pluma|Pena
r5|彩石|Opal|オパール|오팔|Opale|Opal|Ópalo|Opala
won|战斗胜利|Battle won|勝利|전투 승리|Victoire|Sieg|Victoria|Vitória
win|远征凯旋|Quest complete|遠征成功|원정 성공|Quête réussie|Ziel erreicht|Misión cumplida|Missão cumprida
loss|旅程结束|Journey’s end|旅の終わり|여정 종료|Fin du voyage|Reiseende|Fin del viaje|Fim da jornada
reward|选一枚骰面放入背包|Pick one face to pack|面を1つ選んで入手|가방에 넣을 면 하나 선택|Choisissez une face à emporter|Wähle eine Seite für den Beutel|Elige una cara para la bolsa|Escolha uma face para a bolsa
get|选一件遗物，立即生效|Pick a permanent relic|遺物を1つ選ぶ|유물 하나 선택|Choisissez une relique|Wähle ein Relikt|Elige una reliquia|Escolha uma relíquia
skip|放弃奖励|Skip|見送る|건너뛰기|Passer|Verzichten|Omitir|Pular
forge|换装|Refit|付け替え|교체|Atelier|Umbau|Taller|Oficina
swap|交换|Swap|交換|교환|Échanger|Tauschen|Cambiar|Trocar
gear|当前六面|Fitted faces|装備中の6面|장착한 면|Faces équipées|Aktive Seiten|Caras equipadas|Faces equipadas
bag|背包|Pouch|袋|가방|Sac|Beutel|Bolsa|Bolsa
suggest|任选一面与背包交换。三枚骰子同步。|Swap any face with your pouch. All three dice change.|袋の面と自由に交換。3個に同じ面がつく。|가방과 자유롭게 교체하세요. 주사위 셋에 모두 적용돼요.|Échangez avec le sac. Les trois dés changent.|Tausche mit dem Beutel. Alle drei Würfel ändern sich.|Intercambia con la bolsa. Cambian los tres dados.|Troque com a bolsa. Os três dados mudam.
routes|选下一站|Next stop|次へ|다음 전투|Prochaine étape|Nächste Etappe|Próxima etapa|Próxima etapa
choose|选择路线|Choose a path|道を選ぶ|경로 선택|Choisir la voie|Weg wählen|Elegir ruta|Escolher rota
edit|返回换装|Back to refit|装備に戻る|교체로 돌아가기|Retour à l’atelier|Zurück zum Umbau|Volver al taller|Voltar à oficina
rest|战后|After battle|戦闘後|전투 후|Après combat|Nach dem Kampf|Tras luchar|Após a luta
relic|遗物|Relics|遺物|유물|Reliques|Relikte|Reliquias|Relíquias
faces|骰面|Faces|面|면|Faces|Seiten|Caras|Faces
book|图鉴|Codex|図鑑|도감|Codex|Lexikon|Códice|Códice
log|战报|Journal|記録|기록|Journal|Bericht|Diario|Diário
rules|玩法|Guide|遊び方|도움말|Règles|Regeln|Reglas|Regras
none|暂无|None yet|まだありません|아직 없음|Rien encore|Noch leer|Aún nada|Ainda vazio
sound|音效|Sound|効果音|소리|Son|Ton|Sonido|Som
nosave|无法保存，本次仅临时游玩|Storage unavailable. Progress is temporary.|保存不可。今回のみ遊べます。|저장 불가. 임시 게임입니다.|Sauvegarde indisponible.|Speichern nicht möglich.|No se puede guardar.|Não é possível salvar.
help1|击败九站敌人。每回合自动掷三枚骰子，点骰保留，再点松开。重掷只换未保留的骰子。出招时三枚全部结算。|Win nine battles. Three dice roll automatically each turn. Tap to hold or release a die. Reroll changes only free dice. Strike uses all three.|全9戦に勝とう。毎ターン3個を自動で振る。タップで固定・解除。固定以外を振り直し、3個で戦う。|아홉 번 승리하세요. 매 턴 자동으로 셋을 굴려요. 눌러서 고정하거나 풀고 나머지만 다시 굴려요. 셋 다 사용해요.|Gagnez neuf combats. Les trois dés roulent à chaque tour. Touchez pour garder ou libérer. Seuls les dés libres sont relancés, tous comptent.|Gewinne neun Kämpfe. Drei Würfel fallen automatisch. Tippe zum Halten und Lösen. Nur freie Würfel rollen erneut. Alle drei zählen.|Gana nueve combates. Cada turno se tiran tres dados. Toca para guardar o soltar y relanza los libres. Cuentan los tres.|Vença nove batalhas. Três dados rolam a cada turno. Toque para guardar ou soltar e role os livres. Os três contam.
help2|同图标为同类。先攻击、吸血（不超过伤害）和治疗，合计最多回 5 点。再扣敌方反击，盾仅当回合有效。第 5 回合起敌怒每回合加 6，重击等按比例放大。|Match by icon. You hit first. Drain cannot exceed damage. Drain and healing restore up to 5 total. Block lasts one turn. From turn 5, enemy power rises by 6 each turn before move multipliers.|同じ絵で揃える。先に攻撃。吸血はダメージまで、回復と合わせて最大5。盾は毎回消える。5ターン目から敵の基礎攻撃が毎回6上がる。|아이콘으로 조합해요. 먼저 공격하고 흡혈은 피해 이하, 회복과 합쳐 최대 5예요. 방어는 한 턴만 유지돼요. 5턴부터 적 기본 공격이 매 턴 6 올라요.|Associez les symboles. Vous frappez en premier. Drain limité aux dégâts, soins et drain limités à 5 au total. Armure pour un tour. Dès le tour 5, la force de base ennemie gagne 6 par tour.|Gleiche Symbole zählen. Du triffst zuerst. Entzug bis zum Schaden, mit Heilung zusammen höchstens 5. Block gilt einen Zug. Ab Zug 5 steigt die Grundstärke des Gegners pro Zug um 6.|Combina símbolos. Golpeas primero. El drenaje no supera el daño. Con la cura suma hasta 5. El bloqueo dura un turno. Desde el turno 5, el poder base enemigo sube 6 por turno.|Combine símbolos. Você ataca primeiro. O dreno não supera o dano. Com cura, recupera até 5. O bloqueio dura um turno. Do turno 5 em diante, o poder básico inimigo sobe 6 por turno.
help3|每个遗物在掷出对应图标并满足条件时触发，每回合至多一次，持续本局。精英与首领额外掉落遗物。每日按 UTC 日期固定种子，无尽直到倒下。|Each relic lasts this run and triggers once per turn with its icon and condition. Elites and bosses grant relics. Daily seeds use UTC. Endless ends on defeat.|遺物は旅の間有効。同じ絵と条件が揃うと毎ターン1回発動。強敵とボスから入手。日替わりはUTC基準。無限は敗北まで。|유물은 이번 여정 동안 아이콘과 조건이 맞으면 턴당 한 번 발동해요. 정예와 보스가 줘요. 일일 시드는 UTC 기준, 무한은 패배까지예요.|Les reliques des élites et boss durent une partie. Activez chacune une fois par tour avec son symbole et sa condition. Défi quotidien en UTC. Infini jusqu’à la défaite.|Relikte von Eliten und Bossen gelten für diese Reise. Mit Symbol und Bedingung lösen sie einmal je Zug aus. Tagesreise nach UTC. Endlos bis zur Niederlage.|Las reliquias de élites y jefes duran una partida. Se activan una vez por turno con su símbolo y condición. Semilla diaria según UTC. Sin fin hasta perder.|Relíquias de elites e chefes duram uma partida. Cada uma ativa uma vez por turno com símbolo e condição. Semente diária em UTC. Modo infinito até perder.
lossTip|查看最后一回合，换种保留方式再试。|Check your last turn and try holding different dice.|最後のターンを見て違う目を残そう。|마지막 턴을 보고 다르게 고정해 보세요.|Revoyez le dernier tour et gardez d’autres dés.|Prüfe den letzten Zug und halte andere Würfel.|Revisa tu último turno y guarda otros dados.|Confira o último turno e guarde outros dados.
loadout|装备|Kit|装備|장비|Équipement|Ausrüstung|Equipo|Equipamento
`;
  for(const row of (rows+more).trim().split(/\r?\n/).filter(Boolean)){
    const [key,...texts]=row.split('|');
    if(texts.length!==8||texts.some(v=>!v))throw Error(key);
    langs.forEach((lang,i)=>messages[lang][key]=texts[i]);
  }
  BooplandI18n.register('six-face-hero',messages);
})();
