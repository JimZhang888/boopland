/* Each row has the same keys and interpolation parameters in all eight languages. */
(() => {
  const keys = ['title','subtitle','hero','help','close','duel','dice','manual','manualCaption','intent','commit','restart','autosave','chapter','round','place0','place1','place2','place3','place4','place5','foe0','foe1','foe2','foe3','foe4','foe5','intentStrike','intentGuard','intentHeavy','attack','guard','heal','attackRule','guardRule','healRule','inch','redirect','return','harmony','inchHint','redirectHint','returnHint','harmonyHint','roll','reroll','rerollUsed','pickDie','pickLane','allAssigned','dieLabel','returnDie','emptyDie','damage','incoming','healing','allocate','readyNote','planNote','lastNote','best','help1','help2','help3','help4','keyboard','continue','restartTitle','restartDesc','cancel','rewardTitle','rewardDesc','blade','guardUpgrade','heart','bladeDesc','guardDesc','heartDesc','won','lost','wonDesc','lostDesc','score','result','newGame','equipped','active','next','lethal'];
  const rows = {
    'zh-CN': [
      '骰隐江湖','一掷有数，进退由心。','无名少侠','玩法与招式','关闭','江湖比武','掌中四骰','以骰入招','江湖手记 · 招式篇','对手下一招','见招拆招','重新闯荡','随手落骰，随时续局','第 {n} / 6 关','回合 {n}',
      '竹林初会','溪桥问剑','古寺听风','雪岭试锋','云台论武','青山掌门','竹林剑客','渡桥刀客','行脚武僧','雪岭游侠','云台剑师','青山掌门',
      '平刺 · 攻 {attack}','守势 · 攻 {attack} / 挡 {guard}','蓄力重击 · 攻 {attack}',
      '出招','格挡','调息','点数之和 → 伤害','点数之和 → 护盾','点数之和 → 回血','寸劲','借力','归元','三才',
      '寸劲：两枚 1–2 点，伤害 +7','借力：1 + 2，盾 +6；全挡反击 4','归元：一对相同小点（≤3），回血 +5','三才：用出 1、2、3 → 攻 +3 / 盾 +3 / 血 +2',
      '掷出四骰','重掷此骰 · 1','重掷已用','先选一枚骰子','再点一项招式','四骰就位','第 {n} 枚骰子，{value} 点','取回第 {n} 枚骰子，{value} 点','第 {n} 枚骰子待掷','造成','承受','恢复','再分配 {n} 枚','先掷骰，看清来招，再做打算。','点已放入招式的骰子，可取回重分配。','上回合：伤敌 {damage} · 受伤 {counter} · 回血 {healing} · 反击 {riposte}','最佳 {n}',
      '每回合掷 4 枚骰子。点击一枚，再点击出招、格挡或调息。点招式内的骰子可取回；全部分配后出手。每回合可重掷一枚未分配的骰子一次。',
      '出招造成点数之和的伤害；格挡抵消本回合来袭，下一回合清空；调息先回血。你先出招，击败对手就不会受到反击。敌人守势会抵消你的伤害。',
      '小点数也有用：出招放两枚 1–2 点，伤害 +7；格挡放 1 和 2，盾 +6，完全挡住时反击 4；调息放一对相同的 1、2 或 3，回血 +5。用出的骰子含 1、2、3 时，额外攻 +3、盾 +3、血 +2。每种连招每回合触发一次。',
      '连闯六关。每胜一场可选一部心法并恢复体力。对手每过 4 回合攻击 +2，久守并非上策。游戏自动保存，刷新可续局；没有计时压力。',
      '键盘：1–4 选骰或取回，A / D / H 分配，R 掷骰或重掷，空格出手，Esc 关闭说明。',
      '继续闯荡','重走江湖？','这会结束当前旅程，最佳成绩仍会保留。','继续本局','此战告捷','选一部心法，整理行囊再出发。','磨剑','铁衣','养气','出招时伤害 +2；恢复 9 体力','格挡时护盾 +2；恢复 9 体力','生命上限 +6；调息 +1；恢复 14 体力','一骰入江湖，六战成名','胜败寻常，再走一程','青山作证，这一程的进退皆由你。','把这次的招式记下，下回再来。','江湖声望 {n}','过关 {cleared}/6 · 连招 {combos} · 出手 {turns}','再闯江湖','剑 {blade} · 衣 {guard} · 气 {heart}','已触发','前往下一关','此招有险'
    ],
    en: [
      'Dice & Jianghu','Let the dice fall. Choose your path.','Young wanderer','How to play','Close','Martial duel','Four dice','Shape your moves','A WANDERER’S NOTEBOOK','Foe’s next move','Make your move','New journey','Your journey saves itself','Duel {n} / 6','Turn {n}',
      'Bamboo grove','River bridge','Quiet temple','Snowy ridge','Cloud terrace','Green mountain','Bamboo swordsman','Bridge duelist','Wandering monk','Snow ranger','Cloud swordmaster','Mountain master',
      'Strike · ATK {attack}','Guard · ATK {attack} / Block {guard}','Heavy strike · ATK {attack}',
      'Strike','Guard','Recover','Dice total → damage','Dice total → block','Dice total → health','Short strike','Redirect','Inner peace','Three harmonies',
      'Short strike: two dice of 1–2 → +7 damage','Redirect: 1 + 2 → +6 block; full block counters for 4','Inner peace: matching pair ≤3 → +5 healing','Use 1, 2, 3 → +3 attack / +3 block / +2 health',
      'Roll four dice','Reroll · 1 left','Reroll used','Choose a die','Choose a move','All dice placed','Die {n}, value {value}','Return die {n}, value {value}','Die {n}, not rolled','Deal','Take','Heal','Place {n} more','Roll, read the next move, then choose your response.','Click a placed die to take it back.','Last: dealt {damage} · took {counter} · healed {healing} · countered {riposte}','Best {n}',
      'Roll four dice each turn. Choose a die, then Strike, Guard or Recover. Click a placed die to take it back. Place all four before acting. Once per turn, reroll one unplaced die.',
      'Strike deals the dice total. Guard blocks damage this turn only. Recover heals before combat. You strike first: defeating a foe prevents their attack. A guarding foe reduces your damage.',
      'Small dice unlock skills: two dice of 1–2 in Strike add 7 damage. A 1 and 2 in Guard add 6 block and counter for 4 on a full block. A matching pair of 1, 2 or 3 in Recover adds 5 healing. Using 1, 2 and 3 anywhere adds 3 attack, 3 block and 2 healing. Each skill triggers once per turn.',
      'Win six duels. Between duels, choose a permanent skill and restore health. Foes gain 2 attack every four turns, so do not wait forever. Progress saves automatically. There is no timer.',
      'Keys: 1–4 select or return dice; A / D / H assign; R roll or reroll; Space act; Esc close help.',
      'Continue','Start again?','Your current journey will end. Your best score stays.','Keep playing','A duel well fought','Choose a skill and prepare for the road ahead.','Hone blade','Iron robe','Cultivate qi','+2 damage when striking; heal 9','+2 block when guarding; heal 9','+6 max health; +1 when recovering; heal 14','Six duels. A name to remember.','Another journey awaits','The mountain remembers every choice you made.','Keep what you learned. Return with a new plan.','Renown {n}','Duels {cleared}/6 · Skills {combos} · Turns {turns}','Travel again','Blade {blade} · Robe {guard} · Qi {heart}','Active','Next duel','Danger'
    ],
    ja: [
      '骰子の江湖','骰子を振り、進退を選ぶ。','名もなき侠客','遊び方と技','閉じる','武術の決闘','手の中の四骰','骰子で技を紡ぐ','旅人の手帖 · 技の巻','相手の次の技','技を放つ','旅をやり直す','旅の途中は自動保存','第 {n} / 6 戦','手番 {n}',
      '竹林の出会い','川橋の剣','静寂の寺','雪の峠','雲の高台','青山の掌門','竹林の剣客','橋の刀客','旅の僧','雪山の侠客','雲台の剣師','青山の掌門',
      '突き · 攻 {attack}','守勢 · 攻 {attack} / 盾 {guard}','渾身の一撃 · 攻 {attack}',
      '攻撃','防御','調息','目の合計 → ダメージ','目の合計 → 防御','目の合計 → 回復','寸勁','借力','帰元','三才',
      '寸勁：1〜2を2個 → ダメージ +7','借力：1 + 2 → 盾 +6、完全防御で反撃4','帰元：同じ小さな目の組（≤3）→ 回復 +5','1・2・3を使用 → 攻 +3 / 盾 +3 / 回復 +2',
      '四骰を振る','振り直す · 残り1','振り直し済み','骰子を選ぶ','技を選ぶ','配置完了','骰子 {n}、{value} の目','骰子 {n}、{value} の目を戻す','骰子 {n}、未使用','与える','受ける','回復','あと {n} 個配置','骰子を振り、相手の技を見て進退を決めよう。','配置した骰子を押すと手元に戻せます。','前回：与 {damage} · 被 {counter} · 回復 {healing} · 反撃 {riposte}','最高 {n}',
      '毎手番4個振ります。骰子を選んで攻撃・防御・調息に配置。置いた骰子は押すと戻せます。4個すべて配置してから技を放ちます。未配置の1個を毎手番1回だけ振り直せます。',
      '攻撃は目の合計のダメージ、防御はこの手番だけ被害を軽減、調息は戦闘前に回復します。あなたが先手で、相手を倒せば攻撃されません。相手の守勢は与えるダメージを減らします。',
      '攻撃に1〜2を2個でダメージ+7。防御に1と2で盾+6、完全防御なら反撃4。調息に同じ1・2・3の組で回復+5。どの技でも1・2・3を使えば攻+3、盾+3、回復+2。各技は毎手番1回発動します。',
      '全6戦。勝利ごとに心法を選び、体力を回復。相手は4手番ごとに攻撃が2増えるので長期戦に注意。進行は自動保存。時間制限はありません。',
      'キー：1〜4で選択・回収、A / D / Hで配置、Rで振る・振り直す、空白で実行、Escで説明を閉じる。',
      '旅を続ける','最初から旅をする？','今の旅は終了します。最高記録は残ります。','この旅を続ける','見事な勝利','心法を一つ選んで、次の旅路へ。','研剣','鉄衣','養気','攻撃時ダメージ +2、体力9回復','防御時盾 +2、体力9回復','最大体力 +6、調息 +1、体力14回復','六戦を越え、名を刻む','また一歩、江湖へ','青山はあなたの選択を覚えています。','学んだ技を胸に、もう一度。','名声 {n}','勝利 {cleared}/6 · 技 {combos} · 手番 {turns}','再び旅立つ','剣 {blade} · 衣 {guard} · 気 {heart}','発動','次の決闘へ','危険'
    ],
    ko: [
      '주사위 강호','주사위를 던지고 길을 고르세요.','무명의 협객','놀이와 무공','닫기','강호 대결','손안의 네 주사위','주사위 무공','강호 수첩 · 무공편','상대의 다음 수','무공 펼치기','새로운 여정','여정은 자동 저장됩니다','대결 {n} / 6','턴 {n}',
      '대나무 숲','강 위의 다리','고요한 절','눈 덮인 고개','구름 누각','청산 장문','죽림 검객','다리의 도객','떠돌이 승려','설산 협객','운대 검술사','청산 장문',
      '찌르기 · 공격 {attack}','방어 · 공격 {attack} / 방패 {guard}','강타 · 공격 {attack}',
      '공격','방어','회복','눈의 합 → 피해','눈의 합 → 방패','눈의 합 → 체력','촌경','차력','귀원','삼재',
      '촌경: 1~2 주사위 두 개 → 피해 +7','차력: 1 + 2 → 방패 +6, 완전 방어 시 반격 4','귀원: 같은 작은 눈 한 쌍(≤3) → 회복 +5','1, 2, 3 사용 → 공격 +3 / 방패 +3 / 체력 +2',
      '네 개 던지기','다시 던지기 · 1','다시 던지기 소진','주사위 선택','무공 선택','배치 완료','주사위 {n}, 눈 {value}','주사위 {n}, 눈 {value} 회수','주사위 {n}, 던지기 전','가한 피해','받는 피해','회복','{n}개 더 배치','주사위를 던지고 상대의 수를 읽으세요.','배치한 주사위를 누르면 되돌릴 수 있어요.','지난 턴: 공격 {damage} · 피해 {counter} · 회복 {healing} · 반격 {riposte}','최고 {n}',
      '매 턴 주사위 네 개를 던집니다. 하나를 선택한 뒤 공격, 방어, 회복에 배치하세요. 놓인 주사위를 누르면 회수됩니다. 네 개를 모두 배치해야 행동합니다. 매 턴 미배치 주사위 하나를 한 번 다시 던질 수 있습니다.',
      '공격은 눈의 합만큼 피해를 줍니다. 방어는 이번 턴만 적용되고 회복은 전투 전에 이루어집니다. 먼저 공격하므로 상대를 쓰러뜨리면 반격을 받지 않습니다. 상대의 방어는 피해를 줄입니다.',
      '공격에 1~2 두 개로 피해 +7. 방어에 1과 2로 방패 +6, 완전 방어 시 반격 4. 회복에 같은 1, 2, 3 한 쌍으로 회복 +5. 어디든 1, 2, 3을 쓰면 공격 +3, 방패 +3, 체력 +2. 무공은 턴당 한 번 발동합니다.',
      '여섯 대결에서 승리하세요. 승리하면 영구 무공을 고르고 체력을 회복합니다. 상대 공격은 네 턴마다 2 증가합니다. 진행은 자동 저장되며 시간제한은 없습니다.',
      '키: 1~4 선택·회수, A / D / H 배치, R 던지기·다시 던지기, 스페이스 실행, Esc 설명 닫기.',
      '계속하기','처음부터 시작할까요?','현재 여정은 끝나지만 최고 점수는 유지됩니다.','현재 여정 계속','멋진 승리','무공을 고르고 다음 길을 준비하세요.','검 연마','철의','양기','공격할 때 피해 +2, 체력 9 회복','방어할 때 방패 +2, 체력 9 회복','최대 체력 +6, 회복 +1, 체력 14 회복','여섯 대결, 강호에 이름을 남기다','다음 여정이 기다립니다','청산은 당신의 선택을 기억합니다.','배운 무공을 기억하고 다시 도전하세요.','명성 {n}','승리 {cleared}/6 · 무공 {combos} · 턴 {turns}','다시 떠나기','검 {blade} · 의 {guard} · 기 {heart}','발동','다음 대결','위험'
    ],
    fr: [
      'Dés du Jianghu','Lancez les dés. Tracez votre voie.','Jeune vagabond','Règles et techniques','Fermer','Duel martial','Quatre dés','Dessinez vos gestes','CARNET DE VOYAGE','Prochain geste adverse','Jouer le tour','Nouveau voyage','Votre voyage est sauvegardé','Duel {n} / 6','Tour {n}',
      'Bambouseraie','Pont de rivière','Temple paisible','Crête enneigée','Terrasse des nuages','Montagne verte','Épéiste des bambous','Duelliste du pont','Moine errant','Rôdeur des neiges','Maître des nuages','Maître de la montagne',
      'Frappe · ATQ {attack}','Garde · ATQ {attack} / Bloc {guard}','Frappe lourde · ATQ {attack}',
      'Frapper','Parer','Soigner','Somme → dégâts','Somme → parade','Somme → vie','Coup bref','Déviation','Paix intérieure','Trois harmonies',
      'Coup bref : deux dés de 1–2 → +7 dégâts','Déviation : 1 + 2 → +6 parade ; parade totale : riposte 4','Paix : paire identique ≤3 → +5 soins','Jouer 1, 2, 3 → +3 attaque / +3 parade / +2 vie',
      'Lancer les dés','Relancer · 1','Relance utilisée','Choisissez un dé','Choisissez un geste','Dés placés','Dé {n}, valeur {value}','Reprendre le dé {n}, valeur {value}','Dé {n}, non lancé','Infligés','Subis','Soins','Encore {n} dés','Lancez, observez le prochain geste, puis répondez.','Cliquez sur un dé placé pour le reprendre.','Avant : infligés {damage} · subis {counter} · soins {healing} · riposte {riposte}','Record {n}',
      'Lancez quatre dés par tour. Choisissez un dé puis Frapper, Parer ou Soigner. Cliquez sur un dé placé pour le reprendre. Placez les quatre avant de jouer. Une fois par tour, relancez un dé non placé.',
      'Frapper inflige la somme des dés. Parer bloque ce tour seulement. Soigner rend de la vie avant le combat. Vous frappez en premier : un ennemi vaincu ne riposte pas. Sa garde réduit vos dégâts.',
      'Deux dés de 1–2 en attaque ajoutent 7 dégâts. Un 1 et un 2 en parade ajoutent 6 de blocage et une riposte de 4 si tout est bloqué. Une paire de 1, 2 ou 3 en soin ajoute 5 soins. Jouer 1, 2 et 3 partout ajoute 3 attaque, 3 parade et 2 soins. Chaque technique se déclenche une fois par tour.',
      'Gagnez six duels. Entre les combats, choisissez une technique permanente et récupérez de la vie. Les ennemis gagnent 2 attaque tous les quatre tours. Sauvegarde automatique, sans chronomètre.',
      'Touches : 1–4 choisir ou reprendre ; A / D / H placer ; R lancer ou relancer ; Espace jouer ; Échap fermer les règles.',
      'Continuer','Recommencer ?','Le voyage actuel prendra fin. Votre record reste.','Poursuivre','Belle victoire','Choisissez une technique avant de reprendre la route.','Aiguiser','Robe de fer','Cultiver le qi','+2 dégâts en attaquant ; soigne 9','+2 parade en défendant ; soigne 9','+6 vie max ; +1 en soin ; soigne 14','Six duels, un nom inoubliable','Un autre voyage vous attend','La montagne se souvient de chacun de vos choix.','Gardez vos leçons et revenez avec un nouveau plan.','Renommée {n}','Duels {cleared}/6 · Techniques {combos} · Tours {turns}','Repartir','Lame {blade} · Robe {guard} · Qi {heart}','Actif','Duel suivant','Danger'
    ],
    de: [
      'Würfel des Jianghu','Die Würfel fallen. Du wählst den Weg.','Junger Wanderer','Regeln und Techniken','Schließen','Kampfkunstduell','Vier Würfel','Forme deine Züge','REISENOTIZEN','Nächster Gegnerzug','Zug ausführen','Neue Reise','Deine Reise wird gespeichert','Duell {n} / 6','Runde {n}',
      'Bambushain','Flussbrücke','Stiller Tempel','Schneegrat','Wolkenterrasse','Grüner Berg','Bambusschwertkämpfer','Brückenduellant','Wandermönch','Schneeläufer','Wolkenschwertmeister','Bergmeister',
      'Hieb · ANG {attack}','Deckung · ANG {attack} / Block {guard}','Schwerer Hieb · ANG {attack}',
      'Angriff','Block','Heilung','Augensumme → Schaden','Augensumme → Block','Augensumme → Leben','Kurzer Hieb','Umlenken','Innere Ruhe','Drei Harmonien',
      'Kurzer Hieb: zwei Würfel mit 1–2 → +7 Schaden','Umlenken: 1 + 2 → +6 Block; voller Block: Konter 4','Ruhe: gleiches Paar ≤3 → +5 Heilung','1, 2, 3 nutzen → +3 Angriff / +3 Block / +2 Leben',
      'Würfeln','Neu würfeln · 1','Neuwurf genutzt','Würfel wählen','Zug wählen','Alle platziert','Würfel {n}, Wert {value}','Würfel {n}, Wert {value} zurücknehmen','Würfel {n}, noch nicht geworfen','Schaden','Erhalten','Heilung','Noch {n} platzieren','Würfle, lies den Gegnerzug und wähle deine Antwort.','Klicke auf einen platzierten Würfel, um ihn zurückzunehmen.','Zuletzt: Schaden {damage} · erhalten {counter} · Heilung {healing} · Konter {riposte}','Rekord {n}',
      'Wirf vier Würfel pro Runde. Wähle einen Würfel, dann Angriff, Block oder Heilung. Platzierte Würfel kannst du zurücknehmen. Lege alle vier ab, bevor du handelst. Einmal pro Runde darfst du einen unplatzierten Würfel neu werfen.',
      'Angriff verursacht die Augensumme als Schaden. Block gilt nur diese Runde. Heilung erfolgt vor dem Kampf. Du greifst zuerst an: Ein besiegter Gegner schlägt nicht zurück. Seine Deckung reduziert deinen Schaden.',
      'Zwei Würfel mit 1–2 im Angriff geben +7 Schaden. Eine 1 und 2 im Block geben +6 Block und bei voller Abwehr 4 Konterschaden. Ein gleiches Paar aus 1, 2 oder 3 heilt zusätzlich 5. Verwendete 1, 2 und 3 geben +3 Angriff, +3 Block, +2 Heilung. Jede Technik wirkt einmal pro Runde.',
      'Gewinne sechs Duelle. Nach jedem Sieg wählst du eine dauerhafte Technik und heilst. Gegner erhalten alle vier Runden +2 Angriff. Automatische Speicherung, kein Zeitlimit.',
      'Tasten: 1–4 wählen oder zurücknehmen; A / D / H zuweisen; R würfeln; Leertaste handeln; Esc Hilfe schließen.',
      'Weiter','Neu beginnen?','Die aktuelle Reise endet. Dein Rekord bleibt.','Weiterspielen','Gut gekämpft','Wähle eine Technik für den nächsten Wegabschnitt.','Klinge schärfen','Eisenrobe','Qi pflegen','+2 Schaden beim Angriff; 9 Heilung','+2 Block beim Verteidigen; 9 Heilung','+6 max. Leben; +1 beim Heilen; 14 Heilung','Sechs Duelle, ein großer Name','Eine neue Reise wartet','Der Berg erinnert sich an jede deiner Entscheidungen.','Bewahre deine Erfahrung und versuche es erneut.','Ruhm {n}','Duelle {cleared}/6 · Techniken {combos} · Runden {turns}','Erneut reisen','Klinge {blade} · Robe {guard} · Qi {heart}','Aktiv','Nächstes Duell','Gefahr'
    ],
    es: [
      'Dados del Jianghu','Lanza los dados. Elige tu camino.','Joven viajero','Reglas y técnicas','Cerrar','Duelo marcial','Cuatro dados','Traza tus movimientos','CUADERNO DE VIAJE','Siguiente movimiento rival','Jugar el turno','Nuevo viaje','Tu viaje se guarda solo','Duelo {n} / 6','Turno {n}',
      'Bosque de bambú','Puente del río','Templo tranquilo','Cresta nevada','Terraza de nubes','Montaña verde','Espadachín del bambú','Duelista del puente','Monje errante','Guerrero de la nieve','Maestro de las nubes','Maestro de la montaña',
      'Golpe · ATQ {attack}','Guardia · ATQ {attack} / Bloqueo {guard}','Golpe fuerte · ATQ {attack}',
      'Atacar','Bloquear','Curar','Suma → daño','Suma → bloqueo','Suma → vida','Golpe corto','Desvío','Paz interior','Tres armonías',
      'Golpe corto: dos dados de 1–2 → +7 daño','Desvío: 1 + 2 → +6 bloqueo; bloqueo total: contraataque 4','Paz: pareja igual ≤3 → +5 curación','Usa 1, 2, 3 → +3 ataque / +3 bloqueo / +2 vida',
      'Lanzar dados','Repetir · 1','Repetición usada','Elige un dado','Elige un movimiento','Dados colocados','Dado {n}, valor {value}','Recoger dado {n}, valor {value}','Dado {n}, sin lanzar','Causas','Recibes','Curas','Coloca {n} más','Lanza, observa al rival y elige tu respuesta.','Pulsa un dado colocado para recuperarlo.','Antes: daño {damage} · recibido {counter} · curación {healing} · contraataque {riposte}','Récord {n}',
      'Lanza cuatro dados por turno. Elige un dado y después Atacar, Bloquear o Curar. Pulsa un dado colocado para recuperarlo. Coloca los cuatro antes de actuar. Una vez por turno puedes repetir un dado sin colocar.',
      'Atacar causa la suma de los dados. Bloquear solo protege este turno. Curar restaura vida antes del combate. Atacas primero: un rival derrotado no responde. Su guardia reduce tu daño.',
      'Dos dados de 1–2 en ataque añaden 7 de daño. Un 1 y un 2 en bloqueo añaden 6 de defensa y contraatacan por 4 si bloqueas todo. Una pareja igual de 1, 2 o 3 en curación añade 5. Usar 1, 2 y 3 en cualquier lugar añade 3 ataque, 3 bloqueo y 2 curación. Cada técnica se activa una vez por turno.',
      'Gana seis duelos. Tras cada victoria, elige una técnica permanente y recupera vida. El rival gana 2 de ataque cada cuatro turnos. Guardado automático y sin límite de tiempo.',
      'Teclas: 1–4 elegir o recoger; A / D / H colocar; R lanzar o repetir; Espacio actuar; Esc cerrar ayuda.',
      'Continuar','¿Empezar de nuevo?','Terminará el viaje actual. Tu récord se conserva.','Seguir jugando','Una buena victoria','Elige una técnica y prepara el siguiente camino.','Afilar espada','Túnica de hierro','Cultivar qi','+2 daño al atacar; cura 9','+2 bloqueo al defender; cura 9','+6 vida máxima; +1 al curar; cura 14','Seis duelos para hacer historia','Otro viaje te espera','La montaña recuerda cada una de tus decisiones.','Guarda lo aprendido y vuelve con un nuevo plan.','Renombre {n}','Duelos {cleared}/6 · Técnicas {combos} · Turnos {turns}','Volver a viajar','Espada {blade} · Túnica {guard} · Qi {heart}','Activo','Siguiente duelo','Peligro'
    ],
    'pt-BR': [
      'Dados do Jianghu','Lance os dados. Escolha seu caminho.','Jovem viajante','Regras e técnicas','Fechar','Duelo marcial','Quatro dados','Trace seus movimentos','CADERNO DE VIAGEM','Próximo golpe rival','Jogar o turno','Nova jornada','Sua jornada é salva sozinha','Duelo {n} / 6','Turno {n}',
      'Bosque de bambu','Ponte do rio','Templo tranquilo','Pico nevado','Terraço das nuvens','Montanha verde','Espadachim do bambu','Duelista da ponte','Monge errante','Guerreiro da neve','Mestre das nuvens','Mestre da montanha',
      'Golpe · ATQ {attack}','Guarda · ATQ {attack} / Bloqueio {guard}','Golpe forte · ATQ {attack}',
      'Atacar','Defender','Curar','Soma → dano','Soma → bloqueio','Soma → vida','Golpe curto','Desvio','Paz interior','Três harmonias',
      'Golpe curto: dois dados de 1–2 → +7 dano','Desvio: 1 + 2 → +6 bloqueio; bloqueio total: contra-ataque 4','Paz: par igual ≤3 → +5 cura','Use 1, 2, 3 → +3 ataque / +3 bloqueio / +2 vida',
      'Lançar dados','Rolar de novo · 1','Nova rolagem usada','Escolha um dado','Escolha um golpe','Dados colocados','Dado {n}, valor {value}','Retirar dado {n}, valor {value}','Dado {n}, não lançado','Causa','Recebe','Cura','Coloque mais {n}','Lance, observe o rival e escolha sua resposta.','Clique em um dado colocado para retirá-lo.','Antes: dano {damage} · recebido {counter} · cura {healing} · contra-ataque {riposte}','Recorde {n}',
      'Lance quatro dados por turno. Escolha um dado e depois Atacar, Defender ou Curar. Clique em um dado colocado para retirá-lo. Coloque todos antes de agir. Uma vez por turno, role novamente um dado ainda não colocado.',
      'Atacar causa a soma dos dados. Defender bloqueia só neste turno. Curar restaura vida antes do combate. Você ataca primeiro: um rival derrotado não revida. A guarda dele reduz seu dano.',
      'Dois dados de 1–2 no ataque dão +7 dano. Um 1 e um 2 na defesa dão +6 bloqueio e contra-atacam por 4 se tudo for bloqueado. Um par igual de 1, 2 ou 3 na cura dá +5. Usar 1, 2 e 3 em qualquer lugar dá +3 ataque, +3 bloqueio e +2 cura. Cada técnica ativa uma vez por turno.',
      'Vença seis duelos. Após vencer, escolha uma técnica permanente e recupere vida. Rivais ganham 2 de ataque a cada quatro turnos. O progresso é salvo automaticamente. Não há cronômetro.',
      'Teclas: 1–4 selecionar ou retirar; A / D / H colocar; R lançar ou repetir; Espaço agir; Esc fechar ajuda.',
      'Continuar','Começar de novo?','A jornada atual terminará. Seu recorde permanece.','Continuar jogando','Uma bela vitória','Escolha uma técnica e prepare o próximo caminho.','Afiar lâmina','Manto de ferro','Cultivar qi','+2 dano ao atacar; cura 9','+2 bloqueio ao defender; cura 9','+6 vida máxima; +1 ao curar; cura 14','Seis duelos, um nome lembrado','Outra jornada espera','A montanha lembra cada escolha que você fez.','Guarde o aprendizado e volte com um novo plano.','Renome {n}','Duelos {cleared}/6 · Técnicas {combos} · Turnos {turns}','Viajar de novo','Lâmina {blade} · Manto {guard} · Qi {heart}','Ativo','Próximo duelo','Perigo'
    ]
  };
  const dictionaries = Object.fromEntries(Object.entries(rows).map(([language, row]) => {
    if (row.length !== keys.length) throw new Error('Translation count: ' + language + ' ' + row.length + '/' + keys.length);
    return [language, Object.fromEntries(keys.map((key, i) => [key, row[i]]))];
  }));
  const extra = [
    ["wind","逐风","Wind","風","바람","Vent","Wind","Viento","Vento"],
    ["tide","听潮","Tide","潮","파도","Marée","Flut","Marea","Maré"],
    ["spring","回春","Bloom","春","봄","Éveil","Blüte","Flor","Flor"],
    ["classic","旧江湖","Classic","旧江湖","기본","Classique","Klassik","Clásico","Clássico"],
    ["windRule","两枚出招骰相差 1，下回合攻 +6。若也格挡，本回合攻 +4。","Consecutive Strike dice give +6 attack next turn. Add Guard for +4 attack now.","攻撃の連番で次の手に攻+6。防御も使うと今も攻+4。","공격 눈이 연속이면 다음 턴 공격 +6. 방어도 하면 이번 턴 공격 +4.","Deux dés d’attaque consécutifs donnent +6 au tour suivant. Parez aussi pour +4 en attaque ce tour.","Zwei aufeinanderfolgende Angriffswürfel geben nächste Runde +6 Angriff. Mit Block sofort +4 Angriff dazu.","Dados consecutivos al atacar dan +6 de ataque el turno siguiente. Si bloqueas, +4 de ataque ahora.","Dados consecutivos no ataque dão +6 de ataque no próximo turno. Com defesa, +4 de ataque agora."],
    ["tideRule","出招与格挡各一枚凑 7，盾 +6。全挡时反击 5。","A Strike die and a Guard die totaling 7 give +6 block. Full block counters for 5.","攻撃と防御の各1個が計7で盾+6。完全防御で反撃5。","공격과 방어 하나씩 합이 7이면 방패 +6. 완전히 막으면 반격 5.","Un dé d’attaque et un de parade totalisant 7 donnent +6 en parade. Parade totale → riposte de 5.","Ein Angriffs- und ein Blockwürfel ergeben 7 → +6 Block. Voller Block kontert mit 5.","Un dado de ataque y otro de bloqueo que sumen 7 dan +6 de bloqueo. Bloqueo total devuelve 5.","Um dado de ataque e um de defesa somando 7 dão +6 de defesa. Defesa total devolve 5."],
    ["springRule","一枚调息骰不小于一枚出招骰，攻 +5。多余回血转盾，最多 5。","A Recover die ≥ a Strike die adds 5 attack. Excess healing gives up to 5 block.","調息の目が攻撃の目以上で攻+5。余った回復は最大5まで盾に。","회복 눈 하나가 공격 눈 하나 이상이면 공격 +5. 초과 회복은 최대 5까지 방패로 전환.","Un dé de soin ≥ un dé d’attaque donne +5 en attaque. Les soins en trop donnent jusqu’à 5 de parade.","Heilwürfel ≥ Angriffswürfel gibt +5 Angriff. Überschüssige Heilung gibt bis zu 5 Block.","Un dado de cura ≥ uno de ataque da +5 de ataque. La cura sobrante da hasta 5 de bloqueo.","Dado de cura ≥ dado de ataque dá +5 de ataque. A cura extra dá até 5 de defesa."],
    ["classicRule","原版六关，沿主路前进，无流派加成。","Six original duels on one path, without school bonuses.","元の一本道の六戦。流派の効果なし。","원작의 여섯 대결. 분기와 문파 보너스 없음.","Six duels d’origine sur une voie, sans bonus d’école.","Sechs klassische Duelle ohne Abzweigungen und Schulboni.","Seis duelos originales sin desvíos ni bonos de escuela.","Seis duelos originais sem desvios nem bônus de escola."],
    ["schools","流派","School","流派","문파","École","Schule","Escuela","Escola"],
    ["trials","试炼","Trials","試練","시련","Défis","Prüfung","Retos","Desafios"],
    ["trial0","自在行","Free journey","自由旅","자유 여행","Voyage libre","Freie Reise","Viaje libre","Viagem livre"],
    ["trial1","追风 · ≤16 回合","Sprint · ≤16 turns","疾風 · 16手以内","질주 · 16턴 이내","Sprint · ≤16 tours","Sprint · ≤16 Runden","Sprint · ≤16 turnos","Corrida · ≤16 turnos"],
    ["trial2","连云 · ≥21 连招","Chain · ≥21 combos","連雲 · 技21回以上","연결 · 연계 21회 이상","Chaîne · ≥21 combos","Kette · ≥21 Kombos","Cadena · ≥21 combos","Corrente · ≥21 combos"],
    ["trial3","长生 · 剩余体力 ≥40","Vitality · ≥40 HP left","長命 · 残り体力40以上","장수 · 남은 체력 40 이상","Vitalité · ≥40 PV restants","Vitalität · ≥40 LP übrig","Vigor · ≥40 de vida final","Vigor · ≥40 de vida final"],
    ["trialInfo","试炼固定骰序，重掷不改后续四骰。对手攻 +2，通关并达标得印。","Fixed hands in trials, unaffected by rerolls. Foes get +2 attack. Win and meet the goal for a seal.","試練の出目は固定。振り直しても次は同じ。敵の攻+2。勝利と目標達成で印を獲得。","시련의 눈은 고정이며 다시 던져도 다음 턴은 같아요. 적 공격 +2. 목표를 달성하고 이기면 인장을 받아요.","En défi les jets sont fixes, même après relance. Adversaire +2 en attaque. Gagnez avec l’objectif pour un sceau.","Feste Würfe trotz Neuwurf. Gegner haben +2 Angriff. Siege mit erfülltem Ziel für ein Siegel.","Tiradas fijas incluso si repites. Rivales con +2 de ataque. Gana y cumple la meta para recibir un sello.","Rolagens fixas mesmo se repetir. Rivais com +2 de ataque. Vença e cumpra a meta para ganhar um selo."],
    ["map","行路图","Map","旅の地図","지도","Carte","Karte","Mapa","Mapa"],
    ["review","复盘","Review","振り返り","복기","Revoir","Rückblick","Repaso","Rever"],
    ["pause","暂停","Pause","一時停止","일시 정지","Pause","Pause","Pausa","Pausa"],
    ["route","下一程 · 二选一","Choose your path","次の道を選ぶ","다음 길 선택","Choisissez la voie","Wähle den Weg","Elige tu ruta","Escolha o caminho"],
    ["road0","对手盾 +5，任意连招可破","Foe +5 block unless you combo","敵の盾+5、技で解除","적 방패 +5, 연계로 해제","Adversaire +5 parade, annulé par un combo","Gegner +5 Block, entfällt bei Kombo","Rival +5 bloqueo salvo si haces combo","Rival +5 defesa salvo com combo"],
    ["road1","对手攻 +5，三栏用齐可解","Foe +5 attack unless all 3 moves used","敵の攻+5、全3種で解除","적 공격 +5, 세 동작으로 해제","Adversaire +5 attaque sauf si les 3 gestes sont joués","Gegner +5 Angriff, entfällt bei allen 3 Aktionen","Rival +5 ataque salvo si usas las 3 acciones","Rival +5 ataque salvo se usar as 3 ações"],
    ["branch1","渡口","Ferry","渡し場","나루","Bac","Fähre","Barca","Balsa"],
    ["branch2","茶亭","Teahouse","茶屋","찻집","Salon de thé","Teehaus","Casa de té","Casa de chá"],
    ["branch3","暖泉","Hot spring","温泉","온천","Source","Quelle","Termas","Termas"],
    ["branch4","回音谷","Echo vale","響谷","메아리골","Val d’écho","Echotal","Valle del eco","Vale do eco"],
    ["branch5","青山南麓","South pass","青山南口","청산 남쪽","Col sud","Südpass","Paso sur","Passo sul"],
    ["event10","水镜 · 重掷改为翻面（7 减原点数）","Mirror · Flip instead of rerolling (7 − die)","水鏡 · 振り直しは裏返しに（7−目）","거울 · 다시 던지는 대신 뒤집기(7−눈)","Miroir · Retournez le dé au lieu de relancer (7 − dé)","Spiegel · Umdrehen statt neu würfeln (7 − Wert)","Espejo · Voltea en vez de repetir (7 − dado)","Espelho · Vire em vez de rolar (7 − dado)"],
    ["event11","渡船 · 登岸时回血 6","Ferry · Heal 6 on arrival","渡し船 · 到着時に6回復","나룻배 · 도착 시 체력 +6","Bac · Soigne 6 à l’arrivée","Fähre · Heile 6 bei Ankunft","Barca · Recupera 6 al llegar","Balsa · Cure 6 ao chegar"],
    ["event20","钟鸣 · 最小格挡骰计两次","Bell · Count lowest Guard die twice","鐘 · 最小の防御の目を2回加算","종 · 최소 방어 눈 두 번 합산","Cloche · Plus petit dé de parade doublé","Glocke · Kleinster Blockwürfel zählt doppelt","Campana · Duplica el menor dado de bloqueo","Sino · Dobre o menor dado de defesa"],
    ["event21","新茶 · 每回合可重掷两次","Tea · Two rerolls each turn","新茶 · 毎手番2回振り直せる","새 차 · 턴마다 다시 던지기 2회","Thé · Deux relances par tour","Tee · Zwei Neuwürfe pro Runde","Té · Repite dos veces por turno","Chá · Duas novas rolagens por turno"],
    ["event30","独行 · 只用一枚出招时攻 +5","Solitude · Just one Strike die gives +5 attack","独行 · 攻撃が1個だけなら攻+5","독행 · 공격 주사위 하나만 쓰면 공격 +5","Solitude · Un seul dé d’attaque donne +5 en attaque","Alleingang · Genau ein Angriffswürfel gibt +5 Angriff","Soledad · Solo un dado de ataque da +5 de ataque","Solidão · Só um dado de ataque dá +5 de ataque"],
    ["event31","温泉 · 调息时盾 +3","Bath · Recover gives +3 block","湯治 · 調息で盾+3","온천 · 회복 시 방패 +3","Bain · Soin donne +3 parade","Bad · Heilung gibt +3 Block","Baño · Curar da +3 de bloqueo","Banho · Curar dá +3 de defesa"],
    ["event40","静坐 · 未重掷时盾 +4","Stillness · Skip reroll for +4 block","静坐 · 振り直さずに盾+4","명상 · 다시 던지지 않으면 방패 +4","Calme · Sans relance, +4 parade","Ruhe · Ohne Neuwurf +4 Block","Calma · Sin repetir, +4 de bloqueo","Calma · Sem repetir, +4 de defesa"],
    ["event41","谷响 · 至少三枚出招时攻 +5","Echo · ≥3 Strike dice give +5 attack","山彦 · 攻撃3個以上で攻+5","메아리 · 공격 3개 이상이면 공격 +5","Écho · ≥3 dés d’attaque donnent +5 en attaque","Echo · ≥3 Angriffswürfel geben +5 Angriff","Eco · ≥3 dados de ataque dan +5 de ataque","Eco · ≥3 dados de ataque dão +5 de ataque"],
    ["event50","誓约 · 先失 5 血，出招时攻 +5","Vow · Lose 5 HP now, +5 attack on Strike","誓い · 体力を5払い、攻撃時に攻+5","맹세 · 체력 5 소모, 공격 시 공격 +5","Vœu · Perdez 5 PV, +5 en attaque si vous frappez","Eid · Verliere 5 LP, +5 Angriff beim Angreifen","Voto · Pierde 5 de vida, +5 al atacar","Voto · Perca 5 de vida, +5 ao atacar"],
    ["event51","归山 · 立即回血 12","Homecoming · Heal 12 now","帰山 · 今すぐ12回復","귀환 · 즉시 체력 +12","Retour · Soigne 12 maintenant","Heimkehr · Heile sofort 12","Regreso · Recupera 12 ahora","Retorno · Cure 12 agora"],
    ["duelOnly","路遇与对手加成都仅限下一战","Road effects last one duel","道の効果は次の一戦のみ","길 효과는 다음 한 대결만 적용","Effets pour le prochain duel uniquement","Wegeffekte gelten für ein Duell","Efectos solo para el siguiente duelo","Efeitos só no próximo duelo"],
    ["rethink","点骰换招，试算另一种结果。原局不变。","Tap dice to switch moves and compare. Your run stays intact.","骰子を押して別の技を試す。本局は変わりません。","주사위를 눌러 다른 수를 비교해요. 실제 대결은 그대로예요.","Touchez un dé pour changer de geste sans modifier la partie.","Tippe für einen anderen Zug auf Würfel. Die Partie bleibt erhalten.","Toca dados para comparar jugadas sin alterar tu partida.","Toque nos dados para comparar ações sem mudar a partida."],
    ["original","原招","Original","元の技","원래 수","Initial","Original","Original","Original"],
    ["alternate","试招","What if","仮の技","다른 수","Essai","Variante","Prueba","Teste"],
    ["same","同局重试","Same seed","同じ出目で再挑戦","같은 시드","Même tirage","Gleiche Würfe","Misma semilla","Mesma semente"],
    ["flip","翻面","Flip","反転","뒤집기","Retourner","Drehen","Voltear","Virar"],
    ["recast","重掷","Reroll","振り直し","다시","Relancer","Neuwurf","Repetir","Repetir"],
    ["noSave","无法存档，仅本次有效","Storage off · session only","保存不可・今回のみ","저장 불가 · 이번만","Sauvegarde indisponible","Speichern nicht möglich","Sin guardado","Sem gravação"],
    ["nextTurn","下回合","Next turn","次の手","다음 턴","Tour suivant","Nächste Runde","Próximo turno","Próximo turno"],
    ["select","选定","Choose","決定","선택","Choisir","Wählen","Elegir","Escolher"],
    ["openHand","点招式，依次放入亮起的骰子","Tap a move for the highlighted die","光る骰子の技を選ぶ","빛나는 주사위의 동작 선택","Choisissez un geste pour le dé marqué","Aktion für markierten Würfel wählen","Elige acción para el dado marcado","Ação para o dado marcado"],
    ["routeHelp","第一掷前可选流派和试炼。胜后选心法，再择路。点行路图查看当前路遇。","Choose a school and trial before rolling. After a win, pick a skill and a path. See road effects on the map.","初手前に流派と試練を選択。勝利後に心法と道を選び、地図で効果を確認。","첫 턴 전 문파와 시련을 선택해요. 승리 후 심법과 길을 고르고 지도에서 효과를 확인해요.","Avant le premier jet, choisissez école et défi. Après chaque victoire, choisissez technique et voie. Voir les effets sur la carte.","Vor dem ersten Wurf Schule und Prüfung wählen. Nach jedem Sieg Technik und Weg wählen. Die Karte zeigt Effekte.","Elige escuela y reto antes de tirar. Tras ganar, elige técnica y ruta. Consulta los efectos en el mapa.","Escolha escola e desafio antes de jogar. Após vencer, escolha técnica e caminho. Veja os efeitos no mapa."]
  ];
  const languages = ['zh-CN','en','ja','ko','fr','de','es','pt-BR'];
  for (const [key,...line] of extra) {
    languages.forEach((lang,i) => { dictionaries[lang][key] = line[i]; });
  }
  BooplandI18n.register('jianghu', dictionaries);
})();
