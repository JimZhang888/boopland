(function (root) {
  'use strict';
  const keys = `title|tagline|night|night0|night1|night2|night3|night4|quota|cargo|noise|safety|time|bank|start|resume|pause|retry|new|next|help|close|map|nearMap|load|unload|drop|brakeOn|brakeOff|pulse|extract|welcome|guide1|guide2|guide3|guide4|guide5|shortHint|keyHint|saveInfo|corrupt|storageOff|paused|pausedBody|lost|complete|completeBody|intermission|nightSummary|earned|rack|rackDesc|padding|paddingDesc|tool|toolDesc|buy|maxed|vase|radio|globe|lamp|books|clock|itemInfo|emptyCargo|cargoInfo|quotaReady|atDockLabel|outDockLabel|loaded|unloaded|nothing|full|dropped|bump|guardBump|pulseUsed|returnDock|needQuota|safetyFail|timeFail|valueFail|nightDone|canvasLabel|up|down|left|right|move|confirmRestart|restartBody|cancel`.split('|');
  const lines = {
    en: `Salvage Shift
A field notebook for delicate things
Night {n}/5
The seed depot
The printworks
The bell workshop
The observatory
The ferry archive
Quota
Load
Noise
Warnings
Time left
Workshop credit
Begin shift
Resume
Pause
Retry night
New expedition
Next night
How to play
Close
Map
Close map
Load
Unload
Set down
Careful ✓
Quick
Hush
Depart
Bring the little treasures home
Explore five buildings with a handcart. Tap the floor to follow a route, or hold the direction buttons. Tap Map to plan a longer journey.
Stand beside an object and Load it. Weight slows the cart; inertia makes fast corners risky. Careful mode brakes gently. Blue puddles are slippery; striped grates make noise.
Return to the striped dock and Unload. Only delivered value counts toward the quota. Chips reduce value; a single collision removes at most 9 condition points. Set down the last object to lighten your cart.
Mechanical caretakers investigate noise. Five safety warnings or the end of the shift ends that attempt. Hush calms nearby guards for a few seconds; uses are limited. The dock is safe.
Meet the quota, return to the dock and Depart. Extra value earns more workshop credit. Between nights, upgrade capacity, padding or the Hush tool. Finish all five nights.
Tap floor to walk. Load nearby objects; unload at the dock.
WASD / arrows: move · E: load · Space: brake · Q: Hush · X: depart · Esc: pause. Map taps also work on a phone.
Progress saves automatically on this device. Returning to the game pauses the shift. A full expedition is designed for 20–40 minutes.
The saved notebook was damaged. A fresh expedition is ready.
Storage is unavailable. This session can still be played.
Shift paused
Your cart and the caretakers are resting. Resume whenever you are ready.
Back to the workshop
Five nights, safely home
The old depot has a second life. Every recovered object is a small story saved.
Workshop break
Recovered {value} / {quota} · {time} · warnings {warnings}/5
Earned {value} credit
Wider cart
Capacity +3 per level. Bring back more in one trip.
Soft straps
Collision wear reduced by 32%, then 58%.
Hush kit
Each level adds one use, more range and a shorter cooldown.
Upgrade · {cost}
Fully upgraded
Glazed vase
Table radio
Glass globe
Desk lamp
Bound books
Mantel clock
{name} · {weight} kg · value {value} · {condition}%
An empty cart. Look for the outlined objects.
Cart: {count} objects · value {value}
Quota met. Return to the dock to depart, or risk one more trip.
Safe unloading dock
Tap a floor tile to set a route
Carefully loaded.
Value recorded in the ledger.
Move closer to an object or the dock.
Too heavy. Unload or set something down.
The last object is back on the floor.
A bump! The cargo lost some value.
A caretaker stopped the cart. One safety warning.
Hush pulse released.
Bring yourself and the cart back to the dock.
The delivered value has not reached the quota.
Five warnings: the caretaker closed this shift. Retry with a gentler route.
The shift is over. Try a shorter route or lighter loads.
Too much value was lost to meet the quota. Retry the night.
Night recorded. Time for the workshop.
Top-down salvage map. Tap floor to move; use Load near objects.
Move up
Move down
Move left
Move right
Movement
Restart this night?
This night's cargo and quota will reset. Earlier nights and upgrades are kept. The same map will be used.
Keep playing`,
    'zh-CN': `夜班回收队
一本记录易碎珍物的夜行手记
第 {n}/5 夜
种子旧仓
水印工坊
铃铛修理所
月光观测站
渡口档案馆
撤离配额
载重
噪声
警告
剩余时间
工坊点数
开始夜班
继续夜班
暂停
重试本夜
新一轮探险
下一夜
玩法说明
关闭
地图
收起地图
装车
卸货
放下
轻推 ✓
快行
静音波
撤离
把小小的珍物带回家
推着小车探索五座旧建筑。点地面自动沿路线行走，也可按住方向键；打开地图可规划远处的路线。
靠近物品后点装车。重量会拖慢小车，惯性让急转弯变得危险。轻推模式能平稳刹车。蓝色水洼易滑，条纹地板会发出响声。
回到条纹卸货区点卸货，只有已卸货价值计入配额。磕碰会降低价值，单次碰撞最多损失 9 点完好度。放下可卸下最后装入的物品。
温和的机械管理员会循声巡逻。五次安全警告或夜班到时，本次尝试结束。静音波能短暂安抚附近守卫，但次数有限。卸货区安全。
达到配额后回卸货区撤离；超额回收能赚更多工坊点数。夜间可升级载重、软垫和静音工具，完成全部五夜。
点地面行走，靠近物品装车，回卸货区卸货。
WASD / 方向键：移动 · E：装卸 · 空格：刹车 · Q：静音波 · X：撤离 · Esc：暂停。手机可点地图行走。
进度自动保存在本设备，重新进入时会暂停。完整五夜的设计目标为 20–40 分钟。
保存的手记已损坏，已准备好一轮新探险。
存储不可用，本次游戏仍可正常游玩。
夜班已暂停
小车和管理员正在休息，准备好了就继续。
回工坊休整
五夜珍物，平安归来
旧仓库里的物品获得了新生活，每一件都是留下的小故事。
工坊休息时间
回收 {value} / {quota} · {time} · 警告 {warnings}/5
获得 {value} 工坊点数
加宽小车
每级载重 +3，一趟能带回更多。
柔软绑带
碰撞磨损降低 32%，第二级降低 58%。
静音工具箱
每级多一次使用、更大范围和更短冷却。
升级 · {cost}
已升满
釉面花瓶
桌上收音机
玻璃地球仪
书桌灯
精装旧书
壁炉座钟
{name} · {weight} 千克 · 价值 {value} · 完好 {condition}%
空空的小车。寻找描着轮廓的旧物。
小车：{count} 件 · 价值 {value}
配额已达成！回卸货区撤离，或再冒险跑一趟。
安全卸货区
点地面规划路线
已轻轻装车。
回收价值已记入手账。
再靠近物品或卸货区一些。
太重了，先卸货或放下一件。
最后装入的物品已放回地面。
磕碰了！货物价值有所下降。
管理员拦住了小车，增加一次安全警告。
静音波已释放。
请带着小车回到卸货区。
已卸货的价值尚未达到配额。
五次警告：管理员结束了本夜工作。换条稳妥路线再试。
夜班时间到了。试试更短的路线或更轻的载重。
货物损耗太多，已无法完成配额。重试本夜吧。
本夜已完成，该回工坊了。
俯视回收地图。点地面移动，靠近物品后装车。
向上移动
向下移动
向左移动
向右移动
移动
重新开始本夜？
本夜的货物与配额会重置，之前的夜班和升级会保留，使用同一张地图。
继续游玩`,
    ja: `夜の回収便
こわれものを運ぶ夜の手帳
第 {n}/5 夜
種の倉庫
水辺の印刷所
鐘の修理工房
月明かりの観測所
渡し場の資料館
回収ノルマ
積載
物音
注意
残り時間
工房ポイント
夜勤を始める
再開
一時停止
この夜を再挑戦
新しい探索
次の夜へ
遊び方
閉じる
地図
地図を閉じる
積む
荷下ろし
下ろす
ゆっくり ✓
速く
静音波
帰還
小さな宝物を持ち帰ろう
手押し車で五つの建物を探索。床をタップすると道に沿って移動します。方向ボタンの長押しも可能。地図で遠くの道を選べます。
品物に近づいて「積む」。重い荷物は車を遅くし、慣性で急な曲がり角が危険になります。「ゆっくり」で安全に制動。青い水たまりは滑り、縞の床は音がします。
縞模様の搬出口で荷下ろしすると金額がノルマに加算されます。衝突一回で失う状態値は最大9。「下ろす」で最後に積んだ品物を戻せます。
機械の管理人は物音を調べます。注意5回か時間切れでその夜は終了。静音波は近くの管理人を少し休ませますが、回数に限りがあります。搬出口は安全です。
ノルマを満たして搬出口から帰還。余分に運ぶと工房ポイントが増えます。夜の間に積載量、緩衝材、静音道具を強化し、全五夜を終えましょう。
床をタップして移動。品物を積み、搬出口で荷下ろし。
WASD / 矢印：移動 · E：積み下ろし · Space：制動 · Q：静音波 · X：帰還 · Esc：一時停止。スマホは地図をタップ。
進行はこの端末に自動保存。再訪時は一時停止します。五夜の想定プレイ時間は20～40分です。
保存された手帳が壊れていたため、新しい探索を用意しました。
保存機能を使えません。このまま遊ぶことはできます。
夜勤は一時停止中
手押し車も管理人も休憩中。準備ができたら再開しましょう。
工房でひと休み
五夜の宝物、おかえりなさい
古い倉庫の品々に新しい暮らしを。回収した一品一品が、守れた小さな物語です。
工房の休憩時間
回収 {value} / {quota} · {time} · 注意 {warnings}/5
{value} ポイント獲得
広い荷台
各段階で積載量+3。一度に多く運べます。
柔らかなベルト
衝突の損耗を32%、次の段階で58%軽減。
静音セット
各段階で使用回数+1、範囲拡大、待ち時間短縮。
強化 · {cost}
強化済み
釉薬の花瓶
卓上ラジオ
ガラスの地球儀
卓上ランプ
古い上製本
置き時計
{name} · {weight} kg · 価値 {value} · 状態 {condition}%
空っぽの荷台。輪郭のある品物を探しましょう。
荷台：{count} 点 · 価値 {value}
ノルマ達成。搬出口から帰るか、もう一往復するか。
安全な搬出口
床をタップして経路を選択
そっと積みました。
回収金額を手帳に記録しました。
品物か搬出口に近づいてください。
重すぎます。荷下ろしか一品下ろしてください。
最後の品物を床に戻しました。
ぶつかりました！品物の価値が下がりました。
管理人に止められました。注意が一回増えます。
静音波を放ちました。
手押し車と一緒に搬出口へ戻ってください。
荷下ろしした金額がノルマに届いていません。
注意5回で夜勤終了。より安全な道で再挑戦しましょう。
時間切れです。近道や軽い荷物で試してみましょう。
損耗でノルマを達成できなくなりました。この夜を再挑戦。
この夜を記録しました。工房へ戻りましょう。
見下ろし回収マップ。床をタップして移動し、品物の近くで積みます。
上へ移動
下へ移動
左へ移動
右へ移動
移動
この夜をやり直しますか？
今夜の荷物とノルマはリセットされます。前夜までの進行と強化は維持され、同じ地図を使います。
遊び続ける`,
    ko: `밤의 회수대
깨지기 쉬운 물건을 위한 밤 수첩
{n}/5번째 밤
씨앗 창고
물가 인쇄소
종 수리 공방
달빛 관측소
나루 기록관
회수 할당량
적재량
소음
경고
남은 시간
공방 포인트
야간 근무 시작
계속하기
일시 정지
이번 밤 재도전
새로운 탐험
다음 밤
게임 방법
닫기
지도
지도 닫기
싣기
납품
내려놓기
살살 ✓
빠르게
고요파
철수
작은 보물들을 집으로
손수레로 다섯 건물을 탐험하세요. 바닥을 누르면 길을 따라 이동하고 방향 버튼을 길게 눌러도 됩니다. 지도로 먼 경로를 정하세요.
물건 옆에서 싣기를 누르세요. 무게는 수레를 느리게 하고 관성은 급회전을 위험하게 합니다. 살살 모드로 부드럽게 제동하세요. 푸른 물웅덩이는 미끄럽고 줄무늬 바닥은 시끄러워요.
줄무늬 하역장에 돌아와 납품하세요. 납품된 가치만 할당량에 포함됩니다. 충돌 한 번의 상태 손실은 최대 9입니다. 내려놓기로 마지막 물건을 내릴 수 있어요.
기계 관리인이 소음을 조사합니다. 경고 다섯 번이나 근무 시간 종료로 도전이 끝납니다. 고요파는 근처 관리인을 잠시 쉬게 하지만 횟수가 제한됩니다. 하역장은 안전해요.
할당량을 채우고 하역장에서 철수하세요. 더 많이 납품하면 공방 포인트를 더 받습니다. 밤 사이 적재량, 완충재, 고요 도구를 강화해 다섯 밤을 완료하세요.
바닥을 눌러 이동하고 물건 옆에서 싣고 하역장에서 납품하세요.
WASD / 방향키: 이동 · E: 싣기/납품 · Space: 제동 · Q: 고요파 · X: 철수 · Esc: 정지. 휴대폰은 지도를 누르세요.
이 기기에 자동 저장되며 돌아오면 일시 정지됩니다. 전체 다섯 밤의 설계 목표는 20–40분입니다.
저장된 수첩이 손상되어 새 탐험을 준비했습니다.
저장소를 사용할 수 없지만 현재 게임은 진행할 수 있습니다.
야간 근무 일시 정지
수레와 관리인도 쉬고 있어요. 준비되면 계속하세요.
공방에서 쉬어 가기
다섯 밤의 보물이 무사히 돌아왔어요
오래된 물건에 새 삶을 주었어요. 회수한 물건 하나하나가 지켜 낸 작은 이야기입니다.
공방 휴식 시간
회수 {value} / {quota} · {time} · 경고 {warnings}/5
{value} 포인트 획득
넓은 수레
단계마다 적재량 +3. 한 번에 더 많이 운반해요.
부드러운 끈
충돌 손실이 32%, 다음 단계에서 58% 감소해요.
고요 도구 상자
단계마다 사용 횟수 +1, 범위 증가, 대기 시간 감소.
강화 · {cost}
최대 강화
유약 꽃병
탁상 라디오
유리 지구본
책상 램프
양장 고서
탁상 시계
{name} · {weight} kg · 가치 {value} · 상태 {condition}%
빈 수레예요. 윤곽이 그려진 물건을 찾으세요.
수레: {count}개 · 가치 {value}
할당량 달성! 하역장으로 돌아가거나 한 번 더 도전하세요.
안전한 하역장
바닥을 눌러 경로 선택
조심스럽게 실었어요.
납품 가치를 장부에 기록했어요.
물건이나 하역장에 더 가까이 가세요.
너무 무거워요. 납품하거나 하나 내려놓으세요.
마지막 물건을 바닥에 내려놓았어요.
쿵! 물건의 가치가 조금 줄었어요.
관리인이 수레를 멈췄어요. 안전 경고가 하나 늘어요.
고요파를 사용했어요.
수레와 함께 하역장으로 돌아오세요.
납품 가치가 아직 할당량에 못 미쳐요.
경고 다섯 번으로 근무가 종료됐어요. 더 안전한 경로로 재도전하세요.
근무 시간이 끝났어요. 더 짧은 길이나 가벼운 짐을 시도하세요.
손실이 커서 할당량을 채울 수 없어요. 이번 밤을 다시 도전하세요.
이번 밤을 기록했어요. 공방으로 돌아가요.
위에서 보는 회수 지도. 바닥을 눌러 이동하고 물건 근처에서 싣기를 누르세요.
위로 이동
아래로 이동
왼쪽으로 이동
오른쪽으로 이동
이동
이번 밤을 다시 시작할까요?
이번 밤의 물건과 할당량은 초기화됩니다. 이전 밤과 강화는 유지되며 같은 지도를 사용합니다.
계속 플레이`,
    fr: `La tournée de nuit
Un carnet pour les trésors fragiles
Nuit {n}/5
Le dépôt de graines
L’imprimerie
L’atelier des cloches
L’observatoire
Les archives du bac
Quota
Charge
Bruit
Alertes
Temps restant
Crédit d’atelier
Commencer
Reprendre
Pause
Réessayer la nuit
Nouvelle tournée
Nuit suivante
Règles du jeu
Fermer
Carte
Fermer la carte
Charger
Livrer
Déposer
Doucement ✓
Vite
Silence
Partir
Rapportez les petits trésors
Explorez cinq bâtiments avec un chariot. Touchez le sol pour suivre un trajet ou maintenez les boutons de direction. La carte permet de choisir une destination lointaine.
Près d’un objet, touchez Charger. Le poids ralentit le chariot et l’inertie rend les virages risqués. Le mode Doucement freine en douceur. Les flaques bleues glissent ; les grilles rayées font du bruit.
Revenez au quai rayé et livrez. Seule la valeur livrée compte pour le quota. Un choc retire au maximum 9 points d’état. Déposer remet au sol le dernier objet chargé.
Les gardiens mécaniques suivent le bruit. Cinq alertes ou la fin du temps terminent l’essai. Silence apaise les gardiens proches quelques secondes ; ses usages sont limités. Le quai est sûr.
Atteignez le quota puis partez depuis le quai. Le surplus rapporte des crédits. Entre les nuits, améliorez la capacité, le rembourrage ou l’outil Silence. Terminez les cinq nuits.
Touchez le sol pour marcher. Chargez près des objets ; livrez au quai.
WASD / flèches : marcher · E : charger · Espace : freiner · Q : Silence · X : partir · Échap : pause. La carte fonctionne aussi au doigt.
Sauvegarde automatique sur cet appareil. Le retour au jeu met la nuit en pause. Durée visée pour cinq nuits : 20–40 minutes.
Le carnet sauvegardé était endommagé. Une nouvelle tournée est prête.
Le stockage est indisponible. Vous pouvez jouer cette session.
Tournée en pause
Le chariot et les gardiens se reposent. Reprenez quand vous le souhaitez.
Retour à l’atelier
Cinq nuits, trésors à bon port
Les objets oubliés retrouvent une vie. Chaque pièce rapportée est une petite histoire préservée.
Pause à l’atelier
Récupéré {value} / {quota} · {time} · alertes {warnings}/5
{value} crédits gagnés
Chariot élargi
Capacité +3 par niveau. Plus d’objets par trajet.
Sangles souples
Usure des chocs réduite de 32 %, puis de 58 %.
Kit Silence
Chaque niveau ajoute un usage, de la portée et réduit le délai.
Améliorer · {cost}
Au maximum
Vase émaillé
Radio de table
Globe en verre
Lampe de bureau
Livres reliés
Pendule
{name} · {weight} kg · valeur {value} · état {condition} %
Le chariot est vide. Cherchez les objets dessinés.
Chariot : {count} objets · valeur {value}
Quota atteint. Revenez au quai ou tentez un dernier trajet.
Quai de livraison sûr
Touchez le sol pour tracer un trajet
Chargé avec soin.
Valeur inscrite au registre.
Approchez-vous d’un objet ou du quai.
Trop lourd. Livrez ou déposez un objet.
Le dernier objet est de nouveau au sol.
Un choc ! La cargaison a perdu de la valeur.
Un gardien a arrêté le chariot. Une alerte de sécurité.
Onde de silence émise.
Ramenez le chariot au quai avec vous.
La valeur livrée n’atteint pas encore le quota.
Cinq alertes : le gardien a fermé la tournée. Essayez un trajet plus doux.
Le temps est écoulé. Essayez un trajet plus court ou une charge légère.
Trop de valeur perdue pour atteindre le quota. Réessayez cette nuit.
Nuit enregistrée. Direction l’atelier.
Carte de récupération vue du dessus. Touchez le sol pour marcher et chargez près des objets.
Aller en haut
Aller en bas
Aller à gauche
Aller à droite
Déplacement
Recommencer cette nuit ?
La cargaison et le quota de cette nuit seront réinitialisés. Les nuits précédentes et les améliorations restent. La carte sera identique.
Continuer à jouer`,
    de: `Die Nachtschicht-Sammler
Ein Notizbuch für zerbrechliche Schätze
Nacht {n}/5
Das Saatgutlager
Die Druckerei
Die Glockenwerkstatt
Die Sternwarte
Das Fährarchiv
Lieferziel
Last
Lärm
Warn.
Zeit
Werkstattguthaben
Schicht beginnen
Fortsetzen
Pause
Nacht wiederholen
Neue Expedition
Nächste Nacht
Spielanleitung
Schließen
Karte
Karte schließen
Einladen
Abladen
Abstellen
Vorsichtig ✓
Schnell
Ruheimpuls
Abreisen
Bringe die kleinen Schätze heim
Erkunde fünf Gebäude mit dem Handwagen. Tippe auf den Boden für einen Laufweg oder halte die Richtungstasten. Auf der Karte kannst du entfernte Ziele wählen.
Stelle dich neben einen Gegenstand und lade ihn ein. Gewicht bremst den Wagen, Trägheit macht schnelle Kurven riskant. Vorsichtig bremst sanft. Blaue Pfützen sind rutschig, gestreifte Gitter laut.
Am gestreiften Ladeplatz wird abgeladen. Nur gelieferter Wert zählt zum Ziel. Ein Zusammenstoß kostet höchstens 9 Zustandspunkte. Abstellen legt den zuletzt geladenen Gegenstand ab.
Mechanische Hausmeister folgen Geräuschen. Fünf Warnungen oder das Schichtende beenden den Versuch. Der Ruheimpuls beruhigt nahe Wächter kurz, ist aber begrenzt. Der Ladeplatz ist sicher.
Erreiche das Lieferziel und reise vom Ladeplatz ab. Mehrwert bringt Werkstattguthaben. Verbessere zwischen den Nächten Tragkraft, Polster oder Ruhewerkzeug. Schaffe alle fünf Nächte.
Zum Gehen auf den Boden tippen. Gegenstände einladen, am Ladeplatz abladen.
WASD / Pfeile: gehen · E: laden · Leertaste: bremsen · Q: Ruheimpuls · X: abreisen · Esc: Pause. Die Karte lässt sich auch antippen.
Fortschritt wird auf diesem Gerät gespeichert. Beim Zurückkehren pausiert die Schicht. Zielzeit für fünf Nächte: 20–40 Minuten.
Das gespeicherte Notizbuch war beschädigt. Eine neue Expedition ist bereit.
Speicher ist nicht verfügbar. Diese Sitzung bleibt spielbar.
Schicht pausiert
Wagen und Hausmeister ruhen sich aus. Setze fort, wenn du bereit bist.
Zurück zur Werkstatt
Fünf Nächte, alles daheim
Vergessene Gegenstände bekommen ein neues Leben. Jedes gerettete Stück bewahrt eine kleine Geschichte.
Werkstattpause
Geborgen {value} / {quota} · {time} · Warnungen {warnings}/5
{value} Guthaben verdient
Breiterer Wagen
Tragkraft +3 je Stufe. Mehr Gegenstände pro Fahrt.
Weiche Gurte
Kollisionsschäden um 32 %, danach um 58 % reduziert.
Ruhewerkzeug
Jede Stufe: eine Nutzung mehr, größere Reichweite, kürzere Wartezeit.
Verbessern · {cost}
Voll verbessert
Glasierte Vase
Tischradio
Glasglobus
Schreibtischlampe
Gebundene Bücher
Kaminuhr
{name} · {weight} kg · Wert {value} · Zustand {condition} %
Ein leerer Wagen. Suche nach den gezeichneten Gegenständen.
Wagen: {count} Stück · Wert {value}
Lieferziel erreicht. Kehre zurück oder wage noch eine Fahrt.
Sicherer Ladeplatz
Tippe auf den Boden für einen Laufweg
Vorsichtig eingeladen.
Wert im Lieferbuch eingetragen.
Gehe näher an einen Gegenstand oder den Ladeplatz.
Zu schwer. Lade ab oder stelle etwas ab.
Der letzte Gegenstand steht wieder auf dem Boden.
Ein Stoß! Die Ladung hat an Wert verloren.
Ein Hausmeister hielt den Wagen an. Eine Sicherheitswarnung.
Ruheimpuls ausgelöst.
Kehre mit dem Wagen zum Ladeplatz zurück.
Der gelieferte Wert reicht noch nicht für das Ziel.
Fünf Warnungen: Der Hausmeister beendet die Schicht. Versuche einen ruhigeren Weg.
Die Schicht ist vorbei. Versuche kürzere Wege oder leichtere Ladung.
Zu viel Wert ging verloren. Wiederhole diese Nacht.
Nacht eingetragen. Zeit für die Werkstatt.
Bergekarte von oben. Boden zum Gehen antippen; Gegenstände in der Nähe einladen.
Nach oben gehen
Nach unten gehen
Nach links gehen
Nach rechts gehen
Bewegung
Diese Nacht neu beginnen?
Ladung und Lieferziel dieser Nacht werden zurückgesetzt. Frühere Nächte und Verbesserungen bleiben erhalten. Die Karte bleibt gleich.
Weiterspielen`,
    es: `La cuadrilla nocturna
Un cuaderno para tesoros frágiles
Noche {n}/5
El almacén de semillas
La imprenta
El taller de campanas
El observatorio
El archivo del muelle
Cuota
Carga
Ruido
Avisos
Tiempo
Crédito de taller
Empezar turno
Continuar
Pausa
Repetir noche
Nueva expedición
Siguiente noche
Cómo jugar
Cerrar
Mapa
Cerrar mapa
Cargar
Entregar
Dejar
Despacio ✓
Rápido
Silencio
Salir
Lleva los pequeños tesoros a casa
Explora cinco edificios con un carrito. Toca el suelo para seguir una ruta o mantén pulsados los botones de dirección. Usa el mapa para elegir destinos lejanos.
Acércate a un objeto y pulsa Cargar. El peso frena el carrito; la inercia vuelve peligrosos los giros rápidos. Despacio frena suavemente. Los charcos azules resbalan y las rejillas rayadas hacen ruido.
Vuelve al muelle rayado y entrega. Solo el valor entregado cuenta para la cuota. Cada choque resta como máximo 9 puntos de estado. Dejar baja el último objeto cargado.
Los cuidadores mecánicos investigan el ruido. Cinco avisos o el fin del turno terminan el intento. Silencio calma unos segundos a los guardias cercanos, pero sus usos son limitados. El muelle es seguro.
Cumple la cuota y sal desde el muelle. El excedente da más crédito. Entre noches, mejora capacidad, acolchado o la herramienta Silencio. Completa las cinco noches.
Toca el suelo para caminar. Carga objetos cercanos y entrega en el muelle.
WASD / flechas: moverse · E: cargar · Espacio: frenar · Q: Silencio · X: salir · Esc: pausa. En móvil también puedes tocar el mapa.
Se guarda en este dispositivo. Al volver, el turno queda en pausa. Duración prevista de cinco noches: 20–40 minutos.
El cuaderno guardado estaba dañado. Hay una nueva expedición lista.
No hay almacenamiento disponible. Puedes jugar esta sesión.
Turno en pausa
El carrito y los cuidadores descansan. Continúa cuando quieras.
De vuelta al taller
Cinco noches, tesoros a salvo
Los objetos olvidados tienen una nueva vida. Cada pieza recuperada conserva una pequeña historia.
Descanso en el taller
Recuperado {value} / {quota} · {time} · avisos {warnings}/5
Has ganado {value} créditos
Carrito ancho
Capacidad +3 por nivel. Más objetos en cada viaje.
Correas suaves
Desgaste por choques reducido un 32 % y después un 58 %.
Kit de silencio
Cada nivel añade un uso, más alcance y menos espera.
Mejorar · {cost}
Al máximo
Jarrón esmaltado
Radio de mesa
Globo de cristal
Lámpara de escritorio
Libros encuadernados
Reloj de repisa
{name} · {weight} kg · valor {value} · estado {condition} %
El carrito está vacío. Busca los objetos dibujados.
Carrito: {count} objetos · valor {value}
Cuota cumplida. Vuelve al muelle o arriesga otro viaje.
Muelle de entrega seguro
Toca el suelo para elegir una ruta
Cargado con cuidado.
Valor anotado en el registro.
Acércate a un objeto o al muelle.
Demasiado peso. Entrega o deja un objeto.
El último objeto vuelve a estar en el suelo.
¡Un golpe! La carga ha perdido algo de valor.
Un cuidador detuvo el carrito. Un aviso de seguridad.
Pulso de silencio emitido.
Vuelve al muelle junto con el carrito.
El valor entregado aún no alcanza la cuota.
Cinco avisos: el cuidador cerró el turno. Prueba una ruta más tranquila.
Terminó el turno. Prueba una ruta más corta o menos carga.
Se perdió demasiado valor para cumplir la cuota. Repite la noche.
Noche anotada. Es hora de ir al taller.
Mapa de recuperación desde arriba. Toca el suelo para caminar y carga cerca de los objetos.
Mover arriba
Mover abajo
Mover a la izquierda
Mover a la derecha
Movimiento
¿Reiniciar esta noche?
La carga y la cuota de esta noche se reiniciarán. Las noches anteriores y las mejoras se conservan. Se usará el mismo mapa.
Seguir jugando`,
    'pt-BR': `A equipe da madrugada
Um caderno para tesouros frágeis
Noite {n}/5
O depósito de sementes
A gráfica
A oficina dos sinos
O observatório
O arquivo da balsa
Meta
Carga
Ruído
Avisos
Tempo
Crédito da oficina
Começar turno
Continuar
Pausar
Repetir noite
Nova expedição
Próxima noite
Como jogar
Fechar
Mapa
Fechar mapa
Carregar
Entregar
Soltar
Devagar ✓
Rápido
Silêncio
Partir
Traga os pequenos tesouros para casa
Explore cinco prédios com um carrinho. Toque no chão para seguir uma rota ou segure os botões de direção. Use o mapa para escolher destinos distantes.
Perto de um objeto, toque em Carregar. O peso desacelera o carrinho e a inércia torna curvas rápidas arriscadas. Devagar freia suavemente. Poças azuis escorregam; grades listradas fazem barulho.
Volte à doca listrada e entregue. Só o valor entregue conta para a meta. Cada colisão tira no máximo 9 pontos de condição. Soltar deixa no chão o último objeto carregado.
Os zeladores mecânicos investigam ruídos. Cinco avisos ou o fim do turno encerram a tentativa. Silêncio acalma guardas próximos por alguns segundos, mas tem usos limitados. A doca é segura.
Atinja a meta e parta da doca. Valor extra rende mais créditos. Entre noites, melhore capacidade, acolchoamento ou a ferramenta Silêncio. Complete as cinco noites.
Toque no chão para andar. Carregue objetos próximos e entregue na doca.
WASD / setas: mover · E: carregar · Espaço: frear · Q: Silêncio · X: partir · Esc: pausar. No celular, toque no mapa.
O progresso é salvo neste aparelho. Ao voltar, o turno fica pausado. Duração planejada para as cinco noites: 20–40 minutos.
O caderno salvo estava danificado. Uma nova expedição está pronta.
O armazenamento está indisponível. Ainda é possível jogar nesta sessão.
Turno pausado
O carrinho e os zeladores descansam. Continue quando quiser.
De volta à oficina
Cinco noites, tesouros em casa
Os objetos esquecidos ganham uma nova vida. Cada peça recuperada preserva uma pequena história.
Pausa na oficina
Recuperado {value} / {quota} · {time} · avisos {warnings}/5
Você ganhou {value} créditos
Carrinho largo
Capacidade +3 por nível. Mais objetos por viagem.
Cintas macias
Desgaste de colisões reduzido em 32% e depois 58%.
Kit de silêncio
Cada nível adiciona um uso, mais alcance e menos espera.
Melhorar · {cost}
Melhoria máxima
Vaso esmaltado
Rádio de mesa
Globo de vidro
Luminária de mesa
Livros encadernados
Relógio de lareira
{name} · {weight} kg · valor {value} · condição {condition}%
O carrinho está vazio. Procure os objetos desenhados.
Carrinho: {count} objetos · valor {value}
Meta atingida. Volte à doca ou arrisque mais uma viagem.
Doca de entrega segura
Toque no chão para escolher uma rota
Carregado com cuidado.
Valor anotado no registro.
Aproxime-se de um objeto ou da doca.
Muito pesado. Entregue ou solte um objeto.
O último objeto está no chão novamente.
Uma batida! A carga perdeu um pouco de valor.
Um zelador parou o carrinho. Um aviso de segurança.
Pulso de silêncio emitido.
Volte à doca junto com o carrinho.
O valor entregue ainda não atingiu a meta.
Cinco avisos: o zelador encerrou o turno. Tente um caminho mais tranquilo.
O turno acabou. Tente caminhos mais curtos ou cargas leves.
Muito valor foi perdido para atingir a meta. Repita a noite.
Noite registrada. Hora de ir à oficina.
Mapa de recuperação visto de cima. Toque no chão para andar e carregue perto dos objetos.
Mover para cima
Mover para baixo
Mover para a esquerda
Mover para a direita
Movimento
Recomeçar esta noite?
A carga e a meta desta noite serão reiniciadas. As noites anteriores e as melhorias ficam. O mapa será o mesmo.
Continuar jogando`,
    "vi": "Đội thu hồi ca đêm\nMột cuốn sổ ghi chép cho những thứ nhạy cảm\nĐêm {n}/5\nNhà kho hạt giống\nTấm bảng in\nNhà máy chuông\nĐài quan sát\nBản lưu tàu\nPhân bổ\nTải\nTiếng ồn\nCảnh báo\nCòn lại\nTạm biệt\nBắt đầu ca\nTiếp tục\nTạm dừng\nThử lại đêm nay\nĐi thám hiểm mới\nĐêm mai\nCách chơi\nĐóng\nThư mục\nĐóng bản đồ\nTải\nTải xuống\nNgồi xuống đi\nCẩn thận\nNhanh\nIm lặng\nĐi thôi\nĐem những kho báu nhỏ về nhà\nKhám phá năm tòa nhà với một chiếc xe tay ga. Nhấn vào sàn nhà để theo một đường đi, hoặc giữ nút hướng. Nhấn Map để lên kế hoạch chuyến đi dài hơn.\nĐứng cạnh một vật và nạp nó. Trọng lượng làm chậm xe; quán tính làm cho các góc nhanh mạo hiểm. Chế độ cẩn thận, phanh nhẹ nhàng. Những vũng nước xanh dương trơn trượt; những cái lưới sọc tạo ra tiếng ồn.\nQuay lại bến tàu và thả hàng. Chỉ giá trị được giao nhận mới tính vào hạn ngạch. Chips giảm giá trị; một va chạm đơn giản sẽ loại bỏ tối đa 9 điểm điều kiện. Đặt vật cuối cùng xuống để nhẹ nhàng xe của anh.\nCác nhân viên kiểm tra máy móc đang điều tra tiếng ồn. 5 cảnh báo an toàn hoặc là kết thúc ca sẽ chấm dứt nỗ lực đó. Hush làm yên người vệ sĩ gần đó trong vài giây; sử dụng hạn chế. Bến cảng an toàn rồi.\nĐến hạn, trở lại bến tàu và khởi hành. Giá trị thêm sẽ tăng thêm tín dụng. Giữa đêm, nâng cấp khả năng, bọc hoặc công cụ Hush. Kết thúc 5 đêm.\nNhấn sàn để đi. Tải vật thể gần đó; thả xuống bến cảng.\nWASD/ mũi tên: di chuyển · Tải · Space: phanh · Im lặng · X: khởi động · Esc: dừng lại. Map taps cũng hoạt động trên điện thoại.\nTiến trình sẽ tự động lưu trên thiết bị này. Trở lại trò chơi sẽ tạm dừng chuyển đổi. Một chuyến thám hiểm hoàn chỉnh được thiết kế trong 20-40 phút.\nBộ ghi chép đã bị hư hỏng, một cuộc thám hiểm mới đã sẵn sàng.\nKhông có bộ nhớ lưu trữ. Giai đoạn này vẫn có thể chơi.\nShift tạm dừng\nXe của anh và người trông coi đang nghỉ ngơi. Tự động tiếp tục khi anh sẵn sàng.\nQuay lại xưởng\n5 đêm, an toàn về nhà\nNhà kho cũ có một cuộc sống thứ hai. Mỗi vật thể được tìm thấy là một câu chuyện nhỏ được cứu.\nNghỉ ngơi\nĐã lấy lại {value}/{quota} · {time} · Cảnh báo {warnings}/5\nTính đến {value} điểm\nXe rộng hơn\nKhả năng +3 mỗi cấp. Đem lại nhiều hơn trong một chuyến đi.\nĐôi dây mềm\nMất độ bám đụng giảm 32%, sau đó 58%.\nThôi nào\nMỗi cấp độ thêm một cách sử dụng, tầm hoạt động rộng hơn và thời gian làm lạnh ngắn hơn.\nNâng cấp · {cost}\nTăng cấp đầy đủ\nHộp đựng kính\nĐài phát thanh bàn\nQuả cầu thủy tinh\nĐèn bàn\nSách dán\nĐồng hồ Mantel\n{name} · {weight} kg · giá trị {value} · {condition}%\nMột chiếc xe trống. Tìm những vật thể được vẽ.\nXe: {count} vật thể · giá trị {value}\nĐã đủ số lượng. Quay lại bến tàu để khởi hành, hoặc mạo hiểm một chuyến đi nữa.\nĐóng tàu an toàn\nNhấn vào một miếng gạch để thiết lập đường đi\nCẩn thận đạn.\nGiá trị ghi trong sổ sách.\nĐi gần hơn tới một vật thể hoặc bến tàu.\nQuá nặng. Tải xuống hay đặt cái gì đó xuống.\nVật cuối cùng đã trở lại trên sàn.\nMột cú đập! Hàng hóa mất giá trị.\nMột người trông coi dừng xe. Một cảnh báo an toàn.\nHush, mạch được giải phóng.\nĐưa mình và xe ngựa trở lại bến tàu.\nGiá trị giao hàng chưa đạt hạn mức.\n5 cảnh báo: người quản lý đóng cửa ca này. Thử lại với một con đường nhẹ nhàng hơn.\nChương trình kết thúc rồi. Thử một con đường ngắn hơn hoặc tải trọng nhẹ hơn.\nQuá nhiều giá trị đã bị mất để đáp ứng số lượng giới hạn. Thử lại đêm nay.\nĐêm qua ghi lại. Đến giờ làm việc rồi.\nBản đồ cứu hộ từ trên xuống. Nhấn sàn để di chuyển; dùng Tải gần vật thể.\nĐi lên\nDi chuyển xuống\nDi chuyển sang trái\nĐi sang phải\nDi chuyển\nĐêm nay bắt đầu lại?\nTối nay, số lượng hàng hóa và số lượng sẽ được tái lập. Đêm trước và nâng cấp vẫn được giữ. Bản đồ tương tự sẽ được sử dụng.\nTiếp tục chơi đi",
    "tr": "Gece kurtarma ekibi\nHassas şeyler için bir saha defterleri\nGece {n}/5\nTohum deposu\nBaskı işleri\nÇan atölyesinde\nGözlemevi\nFeribot arşivi\nKot\nYükle\nGürültü\nUyarı\nKalan süre\nAtölye kredisi\nVardiya başla\nDevam et\nDuraklat\nGece tekrar deneyelim\nYeni sefer\nGelecek gece\nNasıl oynanır\nKapat\nDizin\nHaritayı kapa\nYükle\nYükle\nOtur\nDikkatli ol\nÇabuk\nSessiz ol\nGit\nKüçük hazineleri eve getir\nEl arabasıyla beş binayı keşfedin. Bir rota izlemek için yere dokun, ya da yön düğmelerini tut. Daha uzun bir yolculuk planlamak için Harita'ya dokun.\nBir nesnenin yanında dur ve yükle. Ağırlık arabayı yavaşlatır; atalet hızlı köşeleri riskli yapar. Dikkatli modunda frenler hafifçe çalışır. Mavi su kuyusu kaygandır; şeritli ızgaralar gürültü çıkarır.\nÇizgili dokumacıya dön ve yükle. Sadece teslim edilen değer kotaya dahil edilir. Çipler değeri azaltırlar; tek bir çarpışma en fazla 9 koşul noktasını kaldırır. Arabanı hafifletmek için son nesneyi yere bırak.\nMekanik bakıcılar gürültüyü inceledi. Beş güvenlik uyarısı ya da vardiya sonu bu girişimi sonlandırır. Hush yakındaki muhafızları birkaç saniye için sakinleştirir; kullanımları sınırlıdır. Liman güvenli.\nKotayı karşıla, liman'a dön ve ayrıl. Ek değer daha fazla atölye kredisi kazanır. Geceler arasında, kapasiteyi yükselt, padding veya Hush aracı. Beş geceyi bitir.\nYürümek için yere dokun. Yakınlardaki nesneleri yükle, dokta boşalt.\nWASD / oklar hareket · E yükle veya indir · Boşluk fren · Q sessiz dalga · X tahliye · Esc duraklat. Telefonda haritaya dokunarak yürü.\nİlerleme otomatik olarak bu cihazda kaydediliyor. Oyun'a dönmek, değişimi durdurur. Tam bir keşif 20-40 dakika için tasarlanmıştır.\nSağlanan defter hasar gördü.\nDepolama mevcut değil. Bu oturum hala oynanabilir.\nShift durduruldu\nArabanız ve bekçiler dinleniyor. Hazır olduğunda devam et.\nAtölyeye geri dön\nBeş gece, güvenli ev\nEski depo ikinci bir hayat yaşadı. Geri kazanılan her obje, kurtarılmış küçük bir hikayedir.\nAtölye molası\n{value}/{quota}'te geri alındı · {time} · Uyarı {warnings}/5\n{value} kredi kazandın\nDaha geniş araba\nKapasite seviyesine göre +3. Bir seferde daha fazlasını getir.\nYumuşak bantlar\nÇarpışma kullanımı 32% azaldı, sonra %58.\nSessiz ol\nHer seviye bir kullanım, daha fazla menzilli ve daha kısa bir soğutma süresi ekler.\nYenile · {cost}\nTamamen yükseltildi\nMavi vazo\nMasa radyosu\nCam küre\nMasa lambası\nBound kitaplar\nMantel saat\n{name} · {weight} kilo · değer {value} · {condition}%\nBoş bir araba. Çerçevelenen nesneleri ara.\nAraç: {count} obje · değer {value}\nKota doldu. Gemi ayrılmak için liman'a dönmeli, yoksa bir yolculuk daha riskini alacaksın.\nGüvenli boşaltma doku\nBir rota belirlemek için bir zemin taşını tıkla\nDikkatli doldur.\nDefterdeki değer.\nBir nesneye ya da dokta daha yakına taşın.\nÇok ağır. Bir şeyler boşalt ya da bırak.\nSon nesne de yere geri döndü.\nBir çarpma! Kargo biraz değer kaybetti.\nBir bekçi arabayı durdurdu. Bir güvenlik uyarısı.\nHush nabzı serbest bırakıldı.\nKendini ve arabayı liman'a getir.\nTeslim edilen değer kotaya ulaşmadı.\nBeş uyarı: görevli bu vardiyayı kapattı. Daha hafif bir rota ile tekrar deneyin.\nVardiya bitti. Daha kısa bir rota veya daha hafif yükler deneyin.\nKotayı karşılamak için çok fazla değer kaybedildi. Gece tekrar dene.\nGece kaydedildi. Atölye zamanı.\nYukarıdan aşağıya kurtarma haritası. Yürümek için yere dokun; nesnelerin yakınındaki yüklemeyi kullan.\nYukarı çık\nAşağıya doğru\nSola git\nSağa git\nHareket\nBu gece tekrar başlar mısın?\nBu geceki yük ve kota yeniden başlatılacak. Daha önceki geceler ve yükseltmeler korunur. Aynı harita kullanılacak.\nOynamaya devam et",
    "id": "Regu Daur Ulang Malam\nSebuah buku catatan lapangan untuk hal-hal yang sensitif\nMalam {n}/5\nDepot benih\nPrintworks\nWorkshop Bell\nObservatorium\nArsip feri\nKuota\nMuat\nSuara\nPeringatan\nSisa waktu\nKredit workshop\nMulai shift\nLanjutkan\nJeda\nCoba lagi malam ini\nEkspedisi baru\nMalam berikutnya\nCara bermain\nTutup\nFolder\nTutup peta\nMuat\nKeluarkan\nDuduklah\nHati-hati ✓\nCepat\nDiam\nKeluar\nBawa harta karun kecil pulang\nMenjelajahi lima bangunan dengan handcart. Tekan lantai untuk mengikuti rute, atau tahan tombol arah. Tap Map untuk merencanakan perjalanan yang lebih panjang.\nBerdiri di samping objek dan memuatnya. Berat memperlambat mobil; inersia membuat tikungan cepat berisiko. Mode hati-hati rem dengan lembut. Air terjun biru licin; gerbang bergaris membuat kebisingan.\nKembali ke dermaga bergaris dan Unload. Hanya nilai yang disampaikan yang dihitung untuk kuota. Chips mengurangi nilai; satu benturan menghilangkan paling banyak 9 poin kondisi. Letakkan objek terakhir untuk meringankan kereta Anda.\nPemelihara mekanik menyelidiki kebisingan. Lima peringatan keamanan atau akhir shift akan mengakhiri upaya itu. Hush menenangkan penjaga di dekatnya selama beberapa detik; penggunaannya terbatas. Dock aman.\nMenemukan kuota, kembali ke dermaga dan berangkat. Nilai tambahan menghasilkan kredit workshop yang lebih banyak. Antara malam, meningkatkan kapasitas, padding atau Hush tool. Selesai lima malam.\nTap lantai untuk berjalan. Muatkan objek di dekatnya; lepaskan di dok.\nWASD / panah: bergerak · Muat · Space: rem · Hush · X: mulai · Esc: hentikan. Peta taps juga bekerja pada telepon.\nProgres disimpan secara otomatis pada perangkat ini. Kembali ke permainan menunda shift. Sebuah ekspedisi penuh dirancang untuk 20-40 menit.\nBuku catatan yang tersimpan rusak, ekspedisi baru sudah siap.\nPenyimpanan tidak tersedia. Sesi ini masih bisa dimainkan.\nShift dihentikan\nKeretamu dan penjaganya sedang beristirahat. Teruskan ketika kau siap.\nKembali ke workshop\nLima malam, selamat pulang\nDepot lama punya kehidupan kedua. Setiap objek yang ditemukan adalah cerita kecil yang diselamatkan.\nBreak Workshop\nDipulihkan {value} / {quota} · {time} · Peringatan {warnings}/5\nMenerima {value} kredit\nKereta yang lebih lebar\nKapasitas +3 per level. Bawa kembali lebih banyak dalam satu perjalanan.\nTali lembut\nKerusakan akibat tabrakan berkurang 32%, kemudian 58%.\nSilent Toolbox\nSetiap level menambahkan satu penggunaan, lebih banyak jarak dan cooldown yang lebih pendek.\nNaik kelas · {cost}\nSeluruhnya di-upgrade\nVas berglasur\nRadio meja\nGlobe kaca\nLampu meja\nBuku terikat\nJam Mantel\n{name} · {weight} kg · nilai {value} · {condition}%\nSebuah kereta kosong. Lihatlah objek yang digambarkan.\nCart: {count} objek · nilai {value}\nKuota terpenuhi. Kembali ke dermaga untuk berangkat, atau beresiko satu perjalanan lagi.\nDok pendaratan aman\nTap pada ubin lantai untuk menentukan rute\nDiisi dengan hati-hati.\nNilai yang tercatat dalam buku besar.\nPergi lebih dekat ke objek atau dock.\nTerlalu berat. Melepaskan atau meletakkan sesuatu.\nObjek terakhir kembali ke lantai.\nSebuah benturan! Kargo kehilangan beberapa nilai.\nSeorang penjaga menghentikan kereta. Satu peringatan keamanan.\nHush pulse dilepaskan.\nBawa diri Anda dan kereta kembali ke dermaga.\nNilai yang disampaikan belum mencapai kuota.\nLima peringatan: penjaga menutup shift ini. Coba lagi dengan rute yang lebih lembut.\nPekerjaan sudah selesai. Cobalah rute yang lebih pendek atau beban yang lebih ringan.\nTerlalu banyak nilai yang hilang untuk memenuhi kuota. Coba lagi malam ini.\nMalam direkam. Waktunya untuk workshop.\nPeta penyelamatan dari atas ke bawah. Tap lantai untuk bergerak; gunakan Load dekat objek.\nBergerak ke atas\nBergerak ke bawah\nPindah ke kiri\nPindah ke kanan\nGerakan\nMemulai kembali malam ini?\nKargo dan kuota malam ini akan di reset. Malam-malam sebelumnya dan upgrade tetap ada. Peta yang sama akan digunakan.\nTerus main",
    "zh-TW": "夜班回收隊\n一本記錄易碎珍物的夜行手記\n第 {n}/5 夜\n種子舊倉\n水印工坊\n鈴鐺修理所\n月光觀測站\n渡口檔案館\n撤離配額\n載重\n噪聲\n警告\n剩餘時間\n工坊點數\n開始夜班\n繼續夜班\n暫停\n重試本夜\n新一輪探險\n下一夜\n玩法說明\n關閉\n地圖\n收起地圖\n裝車\n卸貨\n放下\n輕推 ✓\n快行\n靜音波\n撤離\n把小小的珍物帶回家\n推著小車探索五座舊建築。點地面自動沿路線行走，也可按住方向鍵；開啟地圖可規劃遠處的路線。\n靠近物品後點裝車。重量會拖慢小車，慣性讓急轉彎變得危險。輕推模式能平穩剎車。藍色水窪易滑，條紋地板會發出響聲。\n回到條紋卸貨區點卸貨，只有已卸貨價值計入配額。磕碰會降低價值，單次碰撞最多損失 9 點完好度。放下可卸下最後裝入的物品。\n溫和的機械管理員會循聲巡邏。五次安全警告或夜班到時，本次嘗試結束。靜音波能短暫安撫附近守衛，但次數有限。卸貨區安全。\n達到配額後回卸貨區撤離；超額回收能賺更多工坊點數。夜間可升級載重、軟墊和靜音工具，完成全部五夜。\n點地面行走，靠近物品裝車，回卸貨區卸貨。\nWASD / 方向鍵：移動 · E：裝卸 · 空格：剎車 · Q：靜音波 · X：撤離 · Esc：暫停。手機可點地圖行走。\n進度自動儲存在本裝置，重新進入時會暫停。完整五夜的設計目標為 20–40 分鐘。\n儲存的手記已損壞，已準備好一輪新探險。\n儲存不可用，本次遊戲仍可正常遊玩。\n夜班已暫停\n小車和管理員正在休息，準備好了就繼續。\n回工坊休整\n五夜珍物，平安歸來\n舊倉庫裡的物品獲得了新生活，每一件都是留下的小故事。\n工坊休息時間\n回收 {value} / {quota} · {time} · 警告 {warnings}/5\n獲得 {value} 工坊點數\n加寬小車\n每級載重 +3，一趟能帶回更多。\n柔軟綁帶\n碰撞磨損降低 32%，第二級降低 58%。\n靜音工具箱\n每級多一次使用、更大範圍和更短冷卻。\n升級 · {cost}\n已升滿\n釉面花瓶\n桌上收音機\n玻璃地球儀\n書桌燈\n精裝舊書\n壁爐座鐘\n{name} · {weight} 千克 · 價值 {value} · 完好 {condition}%\n空空的小車。尋找描著輪廓的舊物。\n小車：{count} 件 · 價值 {value}\n配額已達成！回卸貨區撤離，或再冒險跑一趟。\n安全卸貨區\n點地面規劃路線\n已輕輕裝車。\n回收價值已記入手賬。\n再靠近物品或卸貨區一些。\n太重了，先卸貨或放下一件。\n最後裝入的物品已放回地面。\n磕碰了！貨物價值有所下降。\n管理員攔住了小車，增加一次安全警告。\n靜音波已釋放。\n請帶著小車回到卸貨區。\n已卸貨的價值尚未達到配額。\n五次警告：管理員結束了本夜工作。換條穩妥路線再試。\n夜班時間到了。試試更短的路線或更輕的載重。\n貨物損耗太多，已無法完成配額。重試本夜吧。\n本夜已完成，該回工坊了。\n俯視回收地圖。點地面移動，靠近物品後裝車。\n向上移動\n向下移動\n向左移動\n向右移動\n移動\n重新開始本夜？\n本夜的貨物與配額會重置，之前的夜班和升級會保留，使用同一張地圖。\n繼續遊玩",
    "ru": "Ночная смена\nПолевой блокнот для деликатных вещей\nНочь {n}/5\nСеменное хранилище\nГрафические работы\nКолокольная мастерская\nОбсерватория\nПаромный архив\nКвота\nЗагрузить\nШум\nПредупреждения\nОсталось\nКредит на проведение семинаров\nНачало смены\nПродолжить\nПауза\nПовторная попытка ночь\nНовая экспедиция\nНа следующий вечер\nКак играть\nЗакрыть\nКарта\nЗакрыть карту\nЗагрузить\nРазгрузка\nСпуститесь\nОсторожно ✓\nБыстрый\nТишина\nОтъезд\nПринесите маленькие сокровища домой\nИсследуйте пять зданий с помощью тележки. Нажмите на пол, чтобы следовать маршруту, или удерживайте кнопки направления. Нажмите Карта, чтобы запланировать более длинную поездку.\nСтоять рядом с объектом и загрузить его. Вес замедляет тележку; инертность делает быстрые повороты рискованными. Режим осторожного торможения тормозит мягко. Голубые лужи скользкие, полосатые решетки шумят.\nВернитесь в полосатый док и разгрузите. Только поставленная стоимость учитывается в квоте. Чипы уменьшают значение; одно столкновение удаляет максимум 9 пунктов условий. Установите последний объект, чтобы облегчить вашу тележку.\nМеханические смотрители изучают шум. Пять предупреждений по безопасности или окончание смены прекращает эту попытку. Утишье» успокояет находящихся рядом стражей на несколько секунд; использование ограничено. Док безопасен.\nВстретить квоту, возвратиться в док и отправиться. Дополнительная стоимость приводит к увеличению кредитов мастерской. Между ночами, обновить емкость, прокладки или инструмент Hush. Завершите все пять ночей.\nНажмите пол, чтобы идти. Погрузка близлежащих объектов; разгрузка в доке.\nWASD / стрелки — движение · E — погрузка и выгрузка · Пробел — тормоз · Q — тихая волна · X — эвакуация · Esc — пауза. На телефоне нажми на карту, чтобы идти.\nПрогресс автоматически сохраняется на этом устройстве. Возвращение в игру приостанавливает смену. Полная экспедиция рассчитана на 20-40 минут.\nСохраненный блокнот поврежден. Новая экспедиция готова.\nХранение недоступно. В эту сессию можно играть и сейчас.\nСмена приостановлена\nВаша тележка и смотрители отдыхают. Возобновляйте, когда будете готовы.\nВернуться к мастерской\nПять ночей, безопасно домой\nСтарый склад получил вторую жизнь. Каждый восстановленный объект - это маленькая история, сохраненная.\nПерерыв на семинар\nВозмещенные {value}/{quota} · {time} · предупреждения {warnings}/5\nПолучено {value} кредита\nШирокая тележка\nСпособность +3 за уровень. Принесите обратно больше в одной поездке.\nМягкие ремни\nИзнос от столкновений уменьшен на 32%, затем на 58%.\nХуш-кит\nКаждый уровень добавляет одно применение, больше дальности и меньшее время восстановления.\nМодернизация · {cost}\nПолностью модернизирована\nГлазурованная ваза\nНастольная радиостанция\nСтеклянный глобус\nНастольная лампа\nПереплетные книги\nМантелловые часы\n{name} · {weight} кг · стоимость {value} · {condition}%\nПустая тележка. Поиск контурных объектов.\nКорзина: {count} предмета · стоимость {value}\nКвота выполнена. Вернитесь в док, чтобы отправиться в путь, или рискуйте еще одним путешествием.\nБезопасный разгрузочный док\nНажмите на плитку пола, чтобы установить маршрут\nОстроженный груз.\nСтоимость, зарегистрированная в бухгалтерской книге.\nПриближение к объекту или док-станции.\nСлишком тяжело. Выгрузить или поставить что-то на место.\nПоследний предмет снова на полу.\nУдар! Груз несколько потерял свою стоимость.\nСтойка остановил телегу. Одно предупреждение о безопасности.\nИпульс успокаивания.\nВернись с тележкой в док.\nСтоимость поставленных товаров не достигла установленной квоты.\nПять предупреждений: смотритель закрыл эту смену. Попробуйте еще раз с более мягким маршрутом.\nСмена закончилась. Попробуйте выбрать более короткий маршрут или легкие грузы.\nПотеря стоимости была слишком большой, чтобы выполнить квоту. Повторите ночью.\nНочь записана. Время для семинара.\nСверху вниз спасательная карта. Нажмите пол, чтобы переместить; использовать груз близко объектов.\nДвижение вверх\nПерейти вниз\nПерейти влево\nДвижение вправо\nДвижение\nПерезагрузить сегодня вечером?\nСегодняшний груз и квота будут сброшены. Ранее ночи и обновления сохраняются. Будет использоваться та же карта.\nПродолжайте играть",
    "it": "Recupero notturno\nUn taccuino da campo per cose delicate\nNotte {n}/5\nIl deposito di semi\nLe stampe\nLa campana\nL'osservatorio astronomico\nL'archivio del traghetto\nRitiro delle quote\nCarica\nRumore\nAvvertenze\nTempo rimasto\nWorkshop di credito\nInizia il turno\nRiprendi\nPausa\nRiprova la notte\nUna nuova spedizione\nLa prossima notte\nCome si gioca\nChiudi\nMappa\nChiudi mappa\nCarica\nScarica\nSiediti\nFate attenzione ✓\nVeloce\nSilenzio\nPartenza\nPortate a casa i piccoli tesori\nEsplora cinque edifici con un carrello a mano. Toccare il pavimento per seguire un percorso, o tenere premuti i pulsanti direzionali. Tocca Mappa per pianificare un viaggio più lungo.\nMettiti accanto a un oggetto e caricalo. Il peso rallenta il carrello; l'inerzia rende rischiose le curve veloci. La modalità cauta frena delicatamente. Le pozzanghere blu sono scivolose; le griglie a strisce fanno rumore.\nTornate al bacino a strisce e scaricate. Solo il valore consegnato conta per la quota. Le chips riducono il valore; una singola collisione rimuove al massimo 9 punti condizione. Mettere giù l'ultimo oggetto per alleggerire il vostro carrello.\nI custodi meccanici indagano sul rumore. Cinque avvisi di sicurezza o la fine del turno terminano quel tentativo. Silenzio calma le guardie vicine per alcuni secondi; gli usi sono limitati. Il molo è sicuro.\nSoddisfare la quota, tornare al molo e Partenza. Valore extra guadagna più credito workshop. Tra le notti, aggiorna la capacità, l'imbottitura o lo strumento Hush. Finire tutte e cinque le notti.\nToccare il pavimento per camminare. Carica oggetti vicini; scarica al bacino.\nWASD / frecce: muoversi · E: carico · Spazio: freno · Q: Silenzio · X: partenza · Esc: pausa. I tap della mappa funzionano anche su un telefono.\nI progressi vengono salvati automaticamente su questo dispositivo. Il ritorno al gioco mette in pausa il turno. una spedizione completa è progettata per 20-40 minuti.\nIl taccuino salvato è stato danneggiato. Una nuova spedizione è pronta.\nLo storage non è disponibile. Questa sessione può ancora essere riprodotta.\nShift in pausa\nIl vostro carrello e i custodi stanno riposando. Riprendi quando sei pronto.\nTorna al workshop\nCinque notti, sicuro a casa\nIl vecchio deposito ha una seconda vita. Ogni oggetto recuperato è una piccola storia salvata.\nWorkshop di pausa\nRecupera {value} / {quota} · {time} · Avvertenze di sicurezza {warnings}/5\nGuadagnato {value} crediti\nCarrello più largo\nCapacità +3 per livello. Portate di più in un solo viaggio.\nFascia morbida\nUsura da collisione ridotta del 32%, poi del 58%.\nSilent toolbox\nOgni livello aggiunge un uso, più portata e un tempo di recupero più breve.\nAggiornamento · {cost}\nCompletamente aggiornato\nVaso smaltato in vetro\nRadio da tavolo\nGlobo di vetro\nLampada da tavolo\nLibri rilegati\nCampana del camino\n{name} · {weight} kg · Valore {value} · {condition}%\nUn carrello vuoto. Cerca gli oggetti delineati.\nCarrello: {count} oggetti · Valore {value}\nQuota raggiunta. Tornate al molo per partire, o rischiate un altro viaggio.\nBacino di scarico sicuro\nToccare una tessera del pavimento per impostare un percorso\nCaricato con cura.\nValore registrato nel libro mastro.\nAvvicinarsi a un oggetto o al dock.\nTroppo pesante. Scaricare o mettere qualcosa giù.\nL'ultimo oggetto è tornato sul pavimento.\nUn urto! Il carico ha perso un po' di valore.\nUn custode fermò il carrello. Un avvertimento di sicurezza.\nPulse Hush rilasciato.\nPortatevi indietro con il carrello fino al molo.\nIl valore consegnato non ha raggiunto la quota.\nCinque avvertimenti: il custode ha chiuso questo turno. Riprova con un percorso più dolce.\nIl cambio è finito. Prova un percorso più breve o carichi più leggeri.\nTroppo valore è stato perso per soddisfare la quota. Riprova la notte.\nNotte registrata. Tempo per il workshop.\nMappa di salvataggio dall'alto. Toccare il pavimento per spostare; utilizzare Carico vicino agli oggetti.\nSposta in alto\nSposta in basso\nSpostare a sinistra\nSpostarsi a destra\nMovimento\nRicominciare questa notte?\nIl carico e la quota di questa notte verranno resettati. Le notti precedenti e gli aggiornamenti vengono mantenuti. Sarà utilizzata la stessa mappa.\nContinua a giocare"
  };
  const additions = `classic|经典五夜|Five nights|定番の五夜|클래식 5일|Cinq nuits|Fünf Nächte|Cinco noches|Cinco noites|Năm đêm|Beş gece|Lima malam|經典五夜|Пять ночей|Cinque notti a Roma
board|夜班委托|Night jobs|夜の依頼|야간 의뢰|Missions|Aufträge|Encargos|Missões|Công việc ban đêm|Gece işleri|Pekerjaan malam|夜班委託|Работа в ночное время|Lavori di notte
daily|每日班|Daily shift|本日の便|오늘의 근무|Du jour|Tagestour|Turno diario|Turno diário|Cứ thay đổi mỗi ngày|Günlük vardiya|Harian shift|每日班|Ежедневная смена|Turno giornaliero
job0|分拣长廊|Sorting hall|仕分け廊下|분류 회랑|Hall de tri|Sortierhalle|Sala de reparto|Sala de triagem|Phòng phân loại|Sortlama salonu|Ruangan pemilihan|分揀長廊|Сортировочная палата|Sala di smistamento
job1|水洗车间|Wash house|洗い場|세탁 작업장|Laverie|Waschhaus|Lavandería|Lavanderia|Nhà vệ sinh|Yıkama evi|Rumah cuci|水洗車間|Моечная|Lavaggio della casa
job2|玻璃中庭|Glass court|ガラスの中庭|유리 안뜰|Cour de verre|Glashof|Patio de cristal|Pátio de vidro|Nhà kính|Cam mahkeme|Lapangan kaca|玻璃中庭|Стеклянный двор|Corte di vetro
job3|邮袋夹层|Mail gallery|郵便回廊|우편 회랑|Galerie postale|Postgalerie|Galería postal|Galeria postal|Bộ sưu tập thư|Mail galerisi|Galeri surat|郵袋夾層|Галерея почты|Galleria di posta
job4|潮汐内库|Tidal vault|潮の内倉|조수 창고|Réserve des marées|Gezeitenlager|Depósito de mareas|Depósito das marés|Thủy triều|Gelgit kapı|Tidepool|潮汐內庫|Приливный ров|Vault delle maree
home|回港|Dock|港へ|부두|Quai|Kai|Muelle|Doca|Đóng tàu|Dokla|Kembali|回港|Док|Ritorno al porto
plan|配车|Route|配車|경로|Trajet|Route|Ruta|Rota|Đường|Rota|Rute|配車|Маршрут|Itinerario
planner|配车路线|Plan a run|配車ルート|운반 경로|Préparer le trajet|Fahrt planen|Planificar la ruta|Planejar a rota|Kế hoạch chạy|Koşmayı planla|Merencanakan lari|配車路線|Планируйте бег|Pianifica una corsa
go|按路线走|Follow route|出発|출발|En route|Losfahren|En marcha|Partir|Theo đường đi|Yolculuk devam ediyor|Ikuti rute|按路線走|Следовать маршруту|Seguire il percorso
short|近路|Shortest|最短|최단|Court|Kurz|Corta|Curta|Ngắn nhất|En kısa|Minimum|近路|Мин.|Minimo
quiet|避险|Cautious|安全優先|위험 회피|Prudent|Vorsicht|Prudente|Cautelosa|Cẩn thận|Dikkatli ol|Hati-hati|避險|Осмотрительный|Attento
routeHint|按顺序选货，沿途自动装车。回港后手动卸货。点地面可中断。|Pick in order for automatic loading. Unload at the dock. Tap the floor to interrupt.|順に選ぶと自動で積載。港で荷下ろし。床をタップすると中断。|순서대로 고르면 자동으로 실어요. 부두에서 납품하세요. 바닥을 누르면 중단돼요.|Choisissez dans l’ordre pour charger en route. Livrez au quai. Touchez le sol pour interrompre.|In Reihenfolge wählen zum automatischen Laden. Am Kai abladen. Bodentipp bricht ab.|Elige en orden para cargar en ruta. Entrega en el muelle. Toca el suelo para cancelar.|Escolha em ordem para carregar no caminho. Entregue na doca. Toque no chão para interromper.|Chọn theo thứ tự để tự động nạp. Bỏ hàng ở bến cảng. Đánh sàn để ngắt lời.|Otomatik yükleme için sırayla seç. Limanda yükünüz boşalsın. Kesmek için yere vur.|Pilih dalam urutan untuk muatan otomatis. Buang di dermaga. Tekan lantai untuk mengganggu.|按順序選貨，沿途自動裝車。回港後手動卸貨。點地面可中斷。|Выберите в порядке для автоматической загрузки. Выгрузка в доке. Нажмите на пол, чтобы прервать.|Prendi in ordine per il caricamento automatico. Scaricare al molo. Toccare il pavimento per interrompere.
estimate|{steps} 格 · 风险 {risk} 格|{steps} tiles · {risk} risky|{steps} マス・注意 {risk}|{steps}칸 · 위험 {risk}칸|{steps} cases · {risk} à risque|{steps} Felder · {risk} riskant|{steps} casillas · {risk} de riesgo|{steps} casas · {risk} de risco|{steps} ô · {risk} nguy hiểm|{steps} taş · {risk} riskli|{steps} ubin · {risk} risiko|{steps} 格 · 風險 {risk} 格|{steps} плитки · {risk} риска|{steps} tessere · {risk} rischi
wrap|护套|Wrap|保護|보호|Housse|Hülle|Funda|Capa|Bóng|Çevir|Lipatan|護套|Обруч|Avvolgi
wrapHint|选一件加护套。占 1 kg，碰撞损耗少 85%。|Wrap one item. Costs 1 kg, cuts wear by 85%.|一つを保護。1 kg を使い損耗を85%軽減。|화물 하나에 보호 덮개를 씌워요. 1 kg 사용, 손상 85% 감소.|Protégez un objet. 1 kg pour 85 % de dégâts en moins.|Ein Stück schützen. 1 kg Platz für 85 % weniger Schaden.|Protege una pieza. Ocupa 1 kg y reduce el daño un 85 %.|Proteja uma peça. Ocupa 1 kg e reduz o dano em 85%.|Bọc một thứ. Chi phí 1kg, giảm 85% thời gian sử dụng.|Bir şeyi sarılın. 1 kg'a mal oluyor, %85'lik bir azalma sağlıyor.|Kerupuk satu item. Biaya 1 kg, mengurangi kerusakan 85%.|選一件加護套。佔 1 kg，碰撞損耗少 85%。|Завернуть один предмет. Стоимость 1 кг, снижение износа на 85%.|Avvolgi un oggetto. Costo 1 kg, riduce l'usura dell'85%.
wheels|防滑轮|Grip wheels|滑り止め車輪|미끄럼 방지 바퀴|Roues antidérapantes|Haftreifen|Ruedas adherentes|Rodas aderentes|Động cơ|Tekerlekler|Grip roda|防滑輪|Колеса для захвата|Grip sulle ruote
wheelsDesc|更快跟车，湿地刹得稳。|A tighter tow and better grip on wet floors.|追従が速まり、濡れた床でも止まりやすい。|수레가 빠르게 따라오고 젖은 바닥에서 덜 미끄러져요.|Traction plus ferme et meilleur freinage sur sol humide.|Strafferer Zug und mehr Halt bei Nässe.|Mejor arrastre y frenado en suelos mojados.|Tração e frenagem melhores em piso molhado.|Một cái kéo chắc hơn và nắm tốt hơn trên sàn ướt.|Daha sıkı bir çekim ve ıslak zeminde daha iyi bir tutma.|Sebuah tarikan yang lebih ketat dan grip yang lebih baik pada lantai basah.|更快跟車，溼地剎得穩。|Более плотная тяга и лучшее сцепление на мокром полу.|Un traino più stretto e una migliore aderenza sui pavimenti bagnati.
task0|零警告|No warnings|注意ゼロ|경고 없이|Aucune alerte|Keine Warnung|Sin avisos|Sem avisos|Không có cảnh báo|Uyarı yok|Tidak ada peringatan|零警告|Без предупреждений|Nessun avvertimento
task1|零货损|No value lost|損失ゼロ|손실 없이|Aucune perte|Kein Verlust|Sin pérdidas|Sem perdas|Không mất giá trị|Değer kaybolmadı|Tidak ada nilai yang hilang|零貨損|Нет потерь стоимости|Nessun valore perso
task2|单趟交付 ≥ 7 kg|Deliver 7 kg in one run|一度に 7 kg 以上納品|한 번에 7 kg 이상 납품|Livrer 7 kg en un trajet|7 kg auf einmal liefern|Entrega 7 kg en un viaje|Entregue 7 kg em uma viagem|Chuyển 7kg trong một lần|Bir seferde 7 kilo dağıtıyor|Mengirimkan 7 kg dalam satu run|單趟交付 ≥ 7 kg|Доставка 7 кг за один пробег|Consegna 7 kg in un solo passaggio
task3|{time} 内撤离|Depart by {time}|{time} 以内に帰還|{time} 안에 철수|Partir en {time} max.|Bis {time} abreisen|Sal antes de {time}|Saia em até {time}|Đi trước {time}|{time}'ye kadar ayrılın|Pergi dengan {time}|{time} 內撤離|Вылет к {time}|Partenza entro {time}
task4|不使用静音波|No Hush|静音波なし|고요파 없이|Sans onde de silence|Ohne Ruheimpuls|Sin pulso de silencio|Sem pulso de silêncio|Không im lặng|Sessizlik yok|Tidak Hush|不使用靜音波|Нет тишины|Nessun silenzio
rare|金标交付 ≥ 98%|Gold tags ≥ 98%|金札納品 ≥ 98%|금색 표식 납품 ≥ 98%|Étiquettes or ≥ 98 %|Goldmarken ≥ 98 %|Etiquetas de oro ≥ 98 %|Etiquetas de ouro ≥ 98%|Đánh dấu vàng ≥ 98%|Altın etiketler ≥% 98|Tag emas ≥ 98%|金標交付 ≥ 98%|Золотой метки ≥ 98%|Etichette d'oro ≥ 98%
brief|达标就能撤离。两件金标和特别任务各得一星。|Meet quota to depart. Both gold tags and the side job earn one star each.|ノルマで帰還可。金札2点と特別依頼で各星一つ。|할당량을 채우면 철수 가능. 금색 표식 두 개와 특별 임무에 별 하나씩.|Atteignez le quota pour partir. Les deux étiquettes et la mission rapportent chacune une étoile.|Zum Abreisen Ziel erreichen. Je ein Stern für beide Goldmarken und den Auftrag.|Cumple la cuota para salir. Una estrella por las dos etiquetas y otra por la misión.|Cumpra a meta para sair. Uma estrela pelas duas etiquetas e outra pela missão.|Đến hạn để rời đi. Cả hai thẻ vàng và công việc phụ đều có một ngôi sao.|Kotayı aşmayın. Her iki altın etiket ve yan iş her biri bir yıldız kazanır.|Menemukan kuota untuk berangkat. Kedua tag emas dan pekerjaan sampingan mendapatkan satu bintang masing-masing.|達標就能撤離。兩件金標和特別任務各得一星。|Выполните квоту для отъезда. Оба золотых метки и боковая работа получают одну звезду каждый.|Incontra quota per partire. Sia i tag d'oro che il lavoro secondario guadagnano una stella ciascuno.
gear|选一件随车装备|Pick one upgrade|装備を一つ選ぶ|장비 하나 선택|Un équipement au choix|Ausrüstung wählen|Elige una mejora|Escolha uma melhoria|Chọn một nâng cấp|Bir yükseltme seç|Pilih satu upgrade|選一件隨車裝備|Выберите обновление|Scegli un upgrade
terrain|绿毡消音减速。黄道加速有声。裂板超过 6 kg 会响，快行还会损货。|Green felt slows and quiets. Gold lanes are fast and loud. Cracked boards rattle above 6 kg and damage fast loads.|緑の布は減速・消音。黄色は速くて騒がしい。割れ板は6 kg 超で鳴り、高速だと傷む。|초록 천은 감속과 소음 억제, 노란 길은 가속과 소음. 갈라진 판은 6 kg 초과 시 소리가 나고 빠르면 화물이 손상돼요.|Feutre vert lent et silencieux. Piste jaune rapide et bruyante. Planches fendues bruyantes au-delà de 6 kg, dégâts à grande vitesse.|Grüner Filz bremst und dämpft. Gelbe Bahn schnell und laut. Rissige Bretter klappern über 6 kg und schaden bei Tempo.|Fieltro verde lento y silencioso. Vía dorada rápida y ruidosa. Tablas rotas suenan sobre 6 kg y dañan a alta velocidad.|Feltro verde lento e silencioso. Pista dourada rápida e barulhenta. Tábuas rachadas fazem ruído acima de 6 kg e causam dano em alta velocidade.|Lục lụa làm ta chậm lại và yên tĩnh. Đường vàng nhanh và ồn ào. Các tấm ván nứt rung lên trên 6 kg và làm hư hại tải nhanh.|Yeşil felç yavaşlatır ve sakinleştirir. Altın yolları hızlı ve gürültülü. Kırık tahtalar 6 kg'ın üzerinde gürültü yapar ve hızlı yüklere zarar verir.|Hijau merasa lambat dan tenang. Gold Lanes cepat dan keras. Papan retak berdering di atas 6 kg dan merusak beban cepat.|綠氈消音減速。黃道加速有聲。裂板超過 6 kg 會響，快行還會損貨。|Зеленый войлок замедляет и успокояет. Золотой дорожки быстро и громко. Трещины в досках громко гудят при нагрузке свыше 6 кг и повреждают быстрые грузы.|Il feltro verde rallenta e silenzia. Le corsie d'oro sono veloci e rumorose. Le tavole incrinate fanno rumore sopra i 6 kg e danneggiano i carichi veloci.
returnReady|到港了，点卸货。|At the dock. Tap Unload.|港に到着。荷下ろしを。|부두 도착. 납품하세요.|Au quai. Touchez Livrer.|Am Kai. Jetzt abladen.|En el muelle. Pulsa Entregar.|Na doca. Toque em Entregar.|Ở bến cảng. Nhấn Tải xuống.|Limanda. Yüklemeyi Kaldır'a dokunun.|Di dermaga. Tekan Unload.|到港了，點卸貨。|В причале. Нажмите Разгрузить.|Al molo. Toccare Scarica.
recap|交付手账|Trip log|納品記録|납품 기록|Carnet de bord|Fahrtenbuch|Registro de viajes|Diário de viagens|Bảng ghi chuyến đi|Yolculuk günlüğü|Log perjalanan|交付手賬|Журнал поездок|Diario di viaggio
trips|{count} 趟 · {steps} 格 · 货损 {loss}|{count} trips · {steps} tiles · loss {loss}|{count} 往復・{steps} マス・損失 {loss}|{count}회 · {steps}칸 · 손실 {loss}|{count} trajets · {steps} cases · perte {loss}|{count} Fahrten · {steps} Felder · Verlust {loss}|{count} viajes · {steps} casillas · pérdida {loss}|{count} viagens · {steps} casas · perda {loss}|{count} chuyến đi · {steps} ô · Thiếu {loss}|{count} seyahat · {steps} taş · Kaybettiğimiz {loss}|{count} perjalanan · {steps} ubin · Kehilangan {loss}|{count} 趟 · {steps} 格 · 貨損 {loss}|{count} поездки · {steps} плитки · потеря {loss}|{count} viaggi effettuati · {steps} tessere · perdita {loss}
jobDone|委托已交付|Job complete|依頼完了|의뢰 완료|Mission accomplie|Auftrag erledigt|Encargo cumplido|Missão concluída|Công việc hoàn thành|İş tamamlandı|Tugas selesai|委託已交付|Задача выполнена|Lavoro fatto
best|最佳|Best|最高|최고|Record|Rekord|Récord|Recorde|Kỷ lục|Rekor|Terbaik|最佳|Рекорд|Record
intro|点地面去找旧物，靠近后装车。也可用「配车」一次选几件，规划往返。|Tap the floor and load nearby objects. Or open Route to plan a round trip with several stops.|床をタップして近くの品を積もう。「配車」で複数の品を選び往復もできる。|바닥을 눌러 가까운 물건을 실어요. 경로에서 여러 물건을 골라 왕복할 수도 있어요.|Touchez le sol et chargez les objets proches. Trajet permet de planifier plusieurs arrêts et le retour.|Boden antippen und nahe Dinge einladen. Unter Route mehrere Stopps mit Rückfahrt planen.|Toca el suelo y carga objetos cercanos. En Ruta puedes planear varias paradas y la vuelta.|Toque no chão e carregue objetos próximos. Em Rota, planeje várias paradas e a volta.|Đánh vào sàn nhà và nạp vật gần đó. Hoặc mở Route để lên kế hoạch một chuyến đi vòng quanh với nhiều điểm dừng.|Yere dokun ve yakındaki nesneleri yükle. Ya da birkaç durakla gidiş-dönüş bir yolculuk planlamak için Rota'yı açın.|Tap lantai dan muat objek di dekatnya. Atau buka Rute untuk merencanakan perjalanan pulang-pergi dengan beberapa perhentian.|點地面去找舊物，靠近後裝車。也可用「配車」一次選幾件，規劃往返。|Нажмите на пол и загрузить близлежащих объектов. Или откройте Маршрут, чтобы запланировать поездку в оба конца с несколькими остановками.|Toccare il pavimento e caricare gli oggetti vicini. Oppure apri Itinerario per pianificare un viaggio di andata e ritorno con diverse fermate.
finish|回绿垫卸货，达到配额再撤离。管理员靠近时用静音波。|Unload on the green mat. Depart at quota. Use Hush near caretakers.|緑の港で荷下ろし。ノルマで帰還。管理人が近づいたら静音波。|초록 매트에서 납품 후 할당량을 채우면 철수하세요. 관리인이 다가오면 고요파를 써요.|Livrez sur le tapis vert. Partez au quota. Utilisez Silence près des gardiens.|Auf der grünen Matte abladen. Bei Zielerfüllung abreisen. Nahe Wächter mit Ruheimpuls beruhigen.|Entrega en la alfombra verde. Sal al cumplir la cuota. Usa Silencio cerca de los cuidadores.|Entregue no tapete verde. Saia ao atingir a meta. Use Silêncio perto dos zeladores.|Bỏ xuống sàn xanh. Đi theo quy định. Dùng Hush gần người trông coi.|Yeşil halıya yükle. Kotayı açın. Bakımcıların yanında Hush kullan.|Buang di karpet hijau. Bertolak pada kuota. Gunakan Hush di dekat penjaga.|回綠墊卸貨，達到配額再撤離。管理員靠近時用靜音波。|Разгрузить на зеленом ковре. Выйти в квоту. Используйте «Затих» вблизи охранников.|Scarica sul tappetino verde. Partenza alla quota. Usa Hush vicino ai custodi.
blocked|这里过不去，点空地。|Blocked. Tap an open tile.|通れません。床をタップ。|막혔어요. 빈칸을 누르세요.|Bloqué. Touchez une case libre.|Blockiert. Freies Feld antippen.|Bloqueado. Toca suelo libre.|Bloqueado. Toque em um espaço livre.|Bị chặn. Nhấn vào một mảng mở.|Engellendi. Açık bir taşla dokun.|Terblokir. Tap ubin terbuka.|這裡過不去，點空地。|Заблокировано. Нажмите открытую плитку.|Bloccato. Toccare un riquadro aperto.
danger|管理员靠近！|Caretaker nearby!|管理人が接近！|관리인 접근!|Gardien proche !|Wächter nah!|¡Cuidador cerca!|Zelador por perto!|Người trông coi gần đây!|Yakınlarda bir bekçi var!|Pemelihara dekat!|管理員靠近！|Смотритель рядом!|Custode nelle vicinanze!
cancelRun|停止路线|End route|配車中止|경로 중단|Annuler le trajet|Route abbrechen|Cancelar ruta|Cancelar rota|Đường dẫn kết thúc|Rota sonu|Akhir rute|停止路線|Конечный маршрут|Fine itinerario
slots|每仓单独存档 · 每日班按本地日期刷新|Separate saves · Daily shift resets at local midnight|倉庫ごとに保存・毎日現地0時に更新|창고별 저장 · 현지 자정에 갱신|Sauvegardes séparées · Mission renouvelée à minuit local|Getrennte Spielstände · Tagestour ab Mitternacht Ortszeit|Guardado por almacén · Turno nuevo a medianoche local|Cada galpão tem seu jogo salvo · Novo turno à meia-noite local|Lưu riêng · Chương trình hàng ngày sẽ được khởi động lại lúc nửa đêm địa phương|Farklı kaydet · Günlük vardiya yerel saatle gece yarısı başlar|Simpan terpisah · Harian shift reset pada tengah malam lokal|每倉單獨存檔 · 每日班按本地日期重新整理|Раздельные сохранения · Смена сброса в полночь по местному времени|Salvataggi separati · Il turno giornaliero si ripristina alla mezzanotte locale
progress|继续|Continue|続き|계속|Suite|Weiter|Seguir|Seguir|Tiếp tục|Devam|Lanjut|繼續|Продолжить|Continua`.split('\n').map(line=>line.split('|'));
  const languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR', "vi", "tr", "id", "zh-TW", "ru", "it"];
  const dictionaries = {};
  for (const [lang, text] of Object.entries(lines)) {
    const values = text.split('\n');
    if (values.length !== keys.length) throw new Error('Translation length: ' + lang + ' ' + values.length + '/' + keys.length);
    dictionaries[lang] = Object.fromEntries(keys.map((key, i) => [key, values[i]]));
    for(const row of additions) dictionaries[lang][row[0]]=row[languages.indexOf(lang)+1];
  }
  if (typeof module === 'object' && module.exports) module.exports = dictionaries;
  else { root.SalvageLocales = dictionaries; root.BooplandI18n.register('salvage', dictionaries); }
})(typeof globalThis !== 'undefined' ? globalThis : this);
