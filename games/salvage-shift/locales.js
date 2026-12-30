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
Alerts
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
    fr: `Ronde de nuit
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
Temps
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
Lent ✓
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
    de: `Nachtschicht
Ein Notizbuch für zerbrechliche Schätze
Nacht {n}/5
Saatgutlager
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
    es: `Turno nocturno
Un cuaderno para tesoros frágiles
Noche {n}/5
Semillero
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
    'pt-BR': `Turno da noite
Um caderno para tesouros frágeis
Noite {n}/5
Depósito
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
    "vi": "Đội thu gom đêm\nNhật ký đêm của những món quý dễ vỡ\nĐêm {n}/5\nKho hạt\nXưởng in\nXưởng chuông\nĐài ngắm trăng\nKho bến phà\nChỉ tiêu\nTải\nTiếng ồn\nCảnh báo\nGiờ còn\nĐiểm xưởng\nBắt đầu ca\nTiếp tục\nTạm dừng\nThử lại đêm này\nChuyến mới\nĐêm tiếp\nCách chơi\nĐóng\nBản đồ\nĐóng bản đồ\nChất lên xe\nDỡ hàng\nĐặt xuống\nChậm ✓\nNhanh\nSóng lặng\nRút lui\nMang những món quý nhỏ về nhà\nĐẩy xe khám phá 5 tòa nhà cũ. Chạm đất để tự đi theo tuyến hoặc giữ nút hướng. Mở bản đồ để lên đường đi xa.\nTới gần đồ rồi nhấn Chất lên xe. Xe nặng đi chậm, quán tính khiến cua gấp dễ va. Chọn Chậm để phanh êm. Vũng nước xanh dễ trượt, sàn sọc gây tiếng động.\nTrở lại khu sọc rồi nhấn Dỡ hàng. Chỉ giá trị đồ đã dỡ mới tính vào chỉ tiêu. Mỗi cú va làm giảm giá trị và mất tối đa 9 điểm độ nguyên vẹn. Đặt xuống bỏ món vừa chất cuối cùng.\nQuản gia máy tuần tra theo tiếng động. Nhận 5 cảnh báo hoặc hết giờ là hết lượt. Sóng lặng tạm trấn an quản gia ở gần, số lần dùng có hạn. Khu dỡ hàng an toàn.\nĐạt chỉ tiêu rồi trở lại khu dỡ hàng để rút lui. Đồ vượt chỉ tiêu cho thêm điểm xưởng. Giữa các đêm, nâng tải trọng, đệm và dụng cụ giảm âm để vượt cả 5 đêm.\nChạm đất để đi, đến gần để chất đồ rồi về khu dỡ hàng.\nWASD / mũi tên di chuyển · E chất/dỡ · Cách phanh · Q sóng lặng · X rút lui · Esc tạm dừng. Trên điện thoại, chạm bản đồ để đi.\nTự lưu trên thiết bị này. Khi quay lại, trò chơi sẽ tạm dừng. Cả 5 đêm mất khoảng 20–40 phút.\nSổ đã lưu bị hỏng. Đã chuẩn bị chuyến mới.\nKhông lưu được · Vẫn có thể chơi\nĐã tạm dừng ca đêm\nXe và quản gia đang nghỉ. Hãy tiếp tục khi sẵn sàng.\nVề xưởng nghỉ\nNăm đêm, đồ quý đã về an toàn\nĐồ trong kho cũ có đời sống mới. Mỗi món đều có câu chuyện riêng.\nNghỉ tại xưởng\nĐã giao {value}/{quota} · {time} · Cảnh báo {warnings}/5\nNhận {value} điểm xưởng\nMở rộng xe\nMỗi cấp thêm 3 tải trọng, chở được nhiều hơn mỗi chuyến.\nĐai mềm\nGiảm 32% hao mòn khi va, cấp 2 giảm 58%.\nBộ giảm âm\nMỗi cấp thêm 1 lần dùng, tăng tầm và giảm thời gian hồi.\nNâng cấp · {cost}\nTối đa\nBình hoa tráng men\nRadio để bàn\nQuả địa cầu thủy tinh\nĐèn bàn\nSách cũ bìa cứng\nĐồng hồ lò sưởi\n{name} · {weight} kg · Giá {value} · Nguyên vẹn {condition}%\nXe trống. Tìm đồ cũ có đường viền.\nTrên xe {count} món · Giá {value}\nĐủ chỉ tiêu! Về khu dỡ hàng để rút lui hoặc thử thêm một chuyến.\nKhu dỡ hàng an toàn\nChạm đất để chọn đường\nĐã chất nhẹ nhàng.\nĐã ghi giá trị hàng vào sổ.\nĐến gần món đồ hoặc khu dỡ hơn.\nQuá nặng. Dỡ hàng hoặc đặt bớt một món xuống.\nĐã đặt món cuối xuống đất.\nVa chạm! Giá trị hàng bị giảm.\nQuản gia chặn xe. Thêm một cảnh báo.\nĐã phát sóng lặng.\nĐưa xe về khu dỡ hàng.\nGiá trị đồ đã dỡ chưa đủ chỉ tiêu.\nĐã nhận 5 cảnh báo. Quản gia kết thúc ca đêm. Thử lại với đường an toàn hơn.\nHết giờ. Thử đường ngắn hơn hoặc chở nhẹ hơn.\nHàng hỏng quá nhiều, không thể đạt chỉ tiêu. Thử lại đêm này.\nĐã hoàn thành ca. Về xưởng thôi.\nBản đồ nhìn từ trên. Chạm đất để đi, đến gần rồi chất đồ.\nĐi lên\nDi chuyển xuống\nDi chuyển sang trái\nĐi sang phải\nDi chuyển\nChơi lại đêm này?\nĐặt lại hàng và chỉ tiêu đêm này trên cùng bản đồ. Giữ các đêm đã qua và nâng cấp.\nTiếp tục",
    "tr": "Gece toplama ekibi\nKırılgan hazineler için gece günlüğü\nGece {n}/5\nTohum deposu\nBasımevi\nÇan tamiri\nGözlemevi\nİskele arşivi\nKota\nYük\nGürültü\nUyarı\nSüre\nAtölye puanı\nVardiyayı başlat\nDevam et\nDuraklat\nTekrar dene\nYeni sefer\nSonraki gece\nNasıl oynanır\nKapat\nHarita\nHaritayı kapa\nYükle\nBoşalt\nBırak\nYavaş ✓\nHızlı\nSessiz dalga\nÇık\nKüçük hazineleri eve getir\nArabayı iterek 5 eski binayı keşfet. Yerde bir noktaya dokununca araba otomatik ilerler. Yön tuşlarını da basılı tutabilirsin. Uzak rotalar için haritayı aç.\nEşyaya yaklaşınca Yükle’ye bas. Yük arabayı yavaşlatır, atalet keskin dönüşleri zorlaştırır. Yavaş modda daha dengeli frenlersin. Mavi su birikintileri kaygan, çizgili zemin gürültülüdür.\nÇizgili alanda Boşalt’a bas. Yalnızca boşaltılan yükün değeri kotaya sayılır. Çarpma değeri düşürür ve en fazla 9 sağlamlık puanı götürür. Bırak, son yüklenen eşyayı indirir.\nMekanik bekçiler sesi izler. 5 uyarı alınca veya süre dolunca deneme biter. Sessiz dalga yakındaki bekçileri kısa süre yatıştırır, kullanımı sınırlıdır. Boşaltma alanı güvenlidir.\nKotayı doldurunca boşaltma alanından çık. Kotayı aşmak ek atölye puanı verir. Geceler arasında taşıma kapasiteni, korumayı ve sessizlik araçlarını geliştirip 5 geceyi bitir.\nYere dokunarak ilerle, yaklaşınca yükle ve alana dönüp boşalt.\nWASD / oklar hareket · E yükle/boşalt · Boşluk fren · Q sessiz dalga · X çıkış · Esc duraklat. Telefonda haritaya dokunarak ilerle.\nİlerleme bu cihazda otomatik kaydedilir. Dönünce oyun duraklatılmış olur. Beş gece yaklaşık 20–40 dakika sürer.\nKayıt bozuk. Yeni bir sefer hazır.\nKayıt yapılamıyor · Oyuna devam edebilirsin\nVardiya duraklatıldı\nAraba ve bekçiler dinleniyor. Hazır olunca devam et.\nAtölyeye dön\nBeş gecenin hazineleri güvende\nEski depodaki eşyalar yeniden hayat buldu. Her birinin küçük bir öyküsü var.\nAtölye molası\nTeslim {value}/{quota} · {time} · Uyarı {warnings}/5\n{value} atölye puanı kazandın\nGeniş araba\nHer seviyede kapasite +3. Her seferde daha fazla taşı.\nYumuşak kayış\nÇarpma hasarı %32, ikinci seviyede %58 azalır.\nSessizlik seti\nHer seviye +1 kullanım, daha geniş alan ve daha kısa bekleme sağlar.\nGeliştir · {cost}\nEn yüksek\nSırlı vazo\nMasa radyosu\nCam yerküre\nMasa lambası\nEski ciltli kitap\nŞömine saati\n{name} · {weight} kg · Değer {value} · Sağlamlık %{condition}\nAraba boş. Kenarı çizili eşyaları ara.\nArabada {count} eşya · Değer {value}\nKota doldu! Boşaltma alanına dönüp çık veya bir sefer daha yap.\nGüvenli boşaltma alanı\nRota için yere dokun\nDikkatle yüklendi.\nTeslim değeri deftere işlendi.\nEşyaya veya boşaltma alanına yaklaş.\nÇok ağır. Önce boşalt veya bir eşya bırak.\nSon yüklenen eşya yere bırakıldı.\nÇarpışma! Yükün değeri düştü.\nBekçi arabayı durdurdu. Bir uyarı aldın.\nSessiz dalga yayıldı.\nArabayı boşaltma alanına götür.\nTeslim edilen değer henüz kotaya ulaşmadı.\n5 uyarı aldın ve bekçi vardiyayı bitirdi. Daha güvenli bir rota dene.\nSüre doldu. Daha kısa rota veya daha hafif yük dene.\nYük çok hasarlı, artık kota dolamaz. Bu geceyi tekrar dene.\nGece bitti. Atölyeye dön.\nÜstten görünüm. Yere dokunarak ilerle, yaklaşınca yükle.\nYukarı çık\nAşağıya doğru\nSola git\nSağa git\nHareket\nBu gece yeniden başlasın mı?\nAynı haritada bu gecenin yükü ve kotası sıfırlanır. Önceki geceler ve yükseltmeler korunur.\nDevam et",
    "id": "Tim Penyelamat Malam\nCatatan malam untuk benda berharga yang rapuh\nMalam {n}/5\nGudang benih\nPercetakan\nBengkel lonceng\nObservatorium\nArsip dermaga\nKuota\nBeban\nBising\nTeguran\nSisa waktu\nPoin bengkel\nMulai sif\nLanjutkan\nJeda\nUlangi malam ini\nEkspedisi baru\nMalam berikutnya\nCara bermain\nTutup\nPeta\nTutup peta\nMuat\nBongkar\nTaruh\nPelan ✓\nCepat\nPeredam\nKeluar\nBawa harta karun kecil pulang\nDorong gerobak menjelajahi 5 bangunan tua. Ketuk lantai agar gerobak berjalan otomatis atau tahan tombol arah. Buka peta untuk merencanakan rute jauh.\nDekati benda lalu tekan Muat. Beban memperlambat gerobak dan laju yang tersisa membuat belokan tajam berbahaya. Mode Pelan membantu pengereman. Genangan biru licin, lantai bergaris berisik.\nKembali ke zona bergaris dan tekan Bongkar. Hanya nilai barang yang dibongkar masuk kuota. Benturan menurunkan nilai dan mengurangi kondisi hingga 9 poin per benturan. Taruh menurunkan barang terakhir.\nPenjaga mekanis berpatroli mengikuti suara. Percobaan berakhir saat dapat 5 teguran atau waktu habis. Peredam menenangkan penjaga di dekatmu sebentar, dengan pemakaian terbatas. Zona bongkar aman.\nPenuhi kuota, lalu keluar dari zona bongkar. Kelebihan nilai memberi poin bengkel ekstra. Di sela malam, tingkatkan kapasitas, bantalan, dan peredam untuk menyelesaikan 5 malam.\nKetuk lantai untuk berjalan, muat barang di dekatmu, lalu kembali ke zona bongkar.\nWASD / panah untuk bergerak · E muat/bongkar · Spasi rem · Q peredam · X keluar · Esc jeda. Di ponsel, ketuk peta untuk bergerak.\nProgres tersimpan otomatis di perangkat ini. Saat kembali, gim dijeda. Lima malam berlangsung sekitar 20–40 menit.\nCatatan tersimpan rusak. Ekspedisi baru siap.\nTak bisa menyimpan · Tetap bisa main\nSif malam dijeda\nGerobak dan penjaga sedang beristirahat. Lanjutkan saat siap.\nKembali ke bengkel\nHarta lima malam tiba dengan aman\nBarang di gudang tua mendapat kehidupan baru. Tiap benda punya ceritanya sendiri.\nIstirahat di bengkel\nTerkirim {value}/{quota} · {time} · Teguran {warnings}/5\nDapat {value} poin bengkel\nPerlebar gerobak\nKapasitas +3 tiap level. Bawa lebih banyak sekali jalan.\nTali empuk\nKerusakan akibat benturan turun 32%, pada level 2 turun 58%.\nKit peredam\nTiap level menambah 1 pemakaian, memperluas jangkauan, dan mempercepat isi ulang.\nTingkatkan · {cost}\nMaksimal\nVas berglasur\nRadio meja\nGlobus kaca\nLampu meja\nBuku tua bersampul keras\nJam perapian\n{name} · {weight} kg · Nilai {value} · Kondisi {condition}%\nGerobak kosong. Cari barang lama yang diberi garis tepi.\nMuatan {count} benda · Nilai {value}\nKuota tercapai! Kembali ke zona bongkar untuk keluar atau ambil satu muatan lagi.\nZona bongkar aman\nKetuk lantai untuk membuat rute\nDimuat dengan hati-hati.\nNilai kiriman sudah dicatat.\nDekati benda atau zona bongkar.\nTerlalu berat. Bongkar atau taruh satu benda dulu.\nBarang terakhir diletakkan di lantai.\nBenturan! Nilai muatan turun.\nPenjaga menghentikan gerobak. Tambah satu teguran.\nPeredam diaktifkan.\nBawa gerobak ke zona bongkar.\nNilai yang dibongkar belum mencapai kuota.\nLima teguran. Penjaga mengakhiri sif ini. Coba lagi lewat rute yang lebih aman.\nWaktu habis. Coba rute lebih pendek atau muatan lebih ringan.\nKerusakan terlalu besar untuk memenuhi kuota. Ulangi malam ini.\nMalam selesai. Kembali ke bengkel.\nPeta dari atas. Ketuk lantai untuk bergerak dan muat barang dari dekat.\nBergerak ke atas\nBergerak ke bawah\nPindah ke kiri\nPindah ke kanan\nGerakan\nUlangi malam ini?\nMuatan dan kuota malam ini diatur ulang di peta yang sama. Malam sebelumnya dan peningkatan tetap ada.\nLanjutkan",
    "zh-TW": "夜班回收隊\n一本記錄易碎珍物的夜行手記\n第 {n}/5 夜\n種子舊倉\n水印工坊\n鈴鐺修理所\n月光觀測站\n渡口檔案館\n撤離配額\n載重\n噪聲\n警告\n剩餘時間\n工坊點數\n開始夜班\n繼續夜班\n暫停\n重試本夜\n新一輪探險\n下一夜\n玩法說明\n關閉\n地圖\n收起地圖\n裝車\n卸貨\n放下\n輕推 ✓\n快行\n靜音波\n撤離\n把小小的珍物帶回家\n推著小車探索五座舊建築。點地面自動沿路線行走，也可按住方向鍵；開啟地圖可規劃遠處的路線。\n靠近物品後點裝車。重量會拖慢小車，慣性讓急轉彎變得危險。輕推模式能平穩剎車。藍色水窪易滑，條紋地板會發出響聲。\n回到條紋卸貨區點卸貨，只有已卸貨價值計入配額。磕碰會降低價值，單次碰撞最多損失 9 點完好度。放下可卸下最後裝入的物品。\n溫和的機械管理員會循聲巡邏。五次安全警告或夜班到時，本次嘗試結束。靜音波能短暫安撫附近守衛，但次數有限。卸貨區安全。\n達到配額後回卸貨區撤離；超額回收能賺更多工坊點數。夜間可升級載重、軟墊和靜音工具，完成全部五夜。\n點地面行走，靠近物品裝車，回卸貨區卸貨。\nWASD / 方向鍵：移動 · E：裝卸 · 空格：剎車 · Q：靜音波 · X：撤離 · Esc：暫停。手機可點地圖行走。\n進度自動儲存在本裝置，重新進入時會暫停。完整五夜的設計目標為 20–40 分鐘。\n儲存的手記已損壞，已準備好一輪新探險。\n儲存不可用，本次遊戲仍可正常遊玩。\n夜班已暫停\n小車和管理員正在休息，準備好了就繼續。\n回工坊休整\n五夜珍物，平安歸來\n舊倉庫裡的物品獲得了新生活，每一件都是留下的小故事。\n工坊休息時間\n回收 {value} / {quota} · {time} · 警告 {warnings}/5\n獲得 {value} 工坊點數\n加寬小車\n每級載重 +3，一趟能帶回更多。\n柔軟綁帶\n碰撞磨損降低 32%，第二級降低 58%。\n靜音工具箱\n每級多一次使用、更大範圍和更短冷卻。\n升級 · {cost}\n已升滿\n釉面花瓶\n桌上收音機\n玻璃地球儀\n書桌燈\n精裝舊書\n壁爐座鐘\n{name} · {weight} 千克 · 價值 {value} · 完好 {condition}%\n空空的小車。尋找描著輪廓的舊物。\n小車：{count} 件 · 價值 {value}\n配額已達成！回卸貨區撤離，或再冒險跑一趟。\n安全卸貨區\n點地面規劃路線\n已輕輕裝車。\n回收價值已記入手賬。\n再靠近物品或卸貨區一些。\n太重了，先卸貨或放下一件。\n最後裝入的物品已放回地面。\n磕碰了！貨物價值有所下降。\n管理員攔住了小車，增加一次安全警告。\n靜音波已釋放。\n請帶著小車回到卸貨區。\n已卸貨的價值尚未達到配額。\n五次警告：管理員結束了本夜工作。換條穩妥路線再試。\n夜班時間到了。試試更短的路線或更輕的載重。\n貨物損耗太多，已無法完成配額。重試本夜吧。\n本夜已完成，該回工坊了。\n俯視回收地圖。點地面移動，靠近物品後裝車。\n向上移動\n向下移動\n向左移動\n向右移動\n移動\n重新開始本夜？\n本夜的貨物與配額會重置，之前的夜班和升級會保留，使用同一張地圖。\n繼續遊玩",
    "ru": "Ночная смена\nНочной дневник хрупких ценностей\nНочь {n}/5\nСклад семян\nТипография\nМастерская\nОбсерватория\nАрхив порта\nКвота\nГруз\nШум\nТревоги\nВремя\nОчки мастерской\nНачать смену\nПродолжить\nПауза\nНачать ночь заново\nНовая экспедиция\nСледующая ночь\nКак играть\nЗакрыть\nКарта\nЗакрыть карту\nЗагрузить\nРазгрузить\nПоложить\nМедленно ✓\nБыстро\nТишина\nВыход\nВерните маленькие сокровища домой\nИсследуйте с тележкой 5 старых зданий. Нажмите на пол, чтобы автоматически дойти до точки, или удерживайте стрелки. Откройте карту для дальних маршрутов.\nПодойдите к предмету и нажмите «Загрузить». Груз замедляет тележку, а инерция мешает резко поворачивать. Медленный режим помогает плавно тормозить. Синие лужи скользкие, полосатый пол шумит.\nВ полосатой зоне нажмите «Разгрузить». В квоту идёт только стоимость выгруженного. Удары снижают ценность и снимают до 9 единиц сохранности за раз. Кнопка «Положить» снимает последний предмет.\nМеханические смотрители идут на шум. Пять тревог или конец смены завершают попытку. «Тишина» ненадолго успокаивает ближайших смотрителей. Заряды ограничены. На разгрузке безопасно.\nВыполните квоту и уходите из зоны разгрузки. За превышение квоты дают дополнительные очки мастерской. Между сменами улучшайте грузоподъёмность, защиту и шумоподавление, чтобы пройти все 5 ночей.\nНажмите на пол для движения, загрузите предмет вблизи и вернитесь на разгрузку.\nWASD / стрелки — движение · E — погрузка/разгрузка · Пробел — тормоз · Q — тишина · X — выход · Esc — пауза. На телефоне нажимайте на карту.\nПрогресс автоматически сохраняется на этом устройстве. При возвращении игра будет на паузе. Все 5 ночей займут около 20–40 минут.\nСохранение повреждено. Подготовлена новая экспедиция.\nБез сохранения · Можно играть\nСмена на паузе\nТележка и смотрители отдыхают. Продолжайте, когда будете готовы.\nВ мастерскую\nСокровища пяти ночей в безопасности\nВещи со старого склада обрели новую жизнь. У каждой своя история.\nПерерыв в мастерской\nСдано {value}/{quota} · {time} · Тревоги {warnings}/5\nОчки мастерской +{value}\nШирокая тележка\nГрузоподъёмность +3 за уровень. Возите больше за раз.\nМягкие ремни\nУрон от ударов снижается на 32%, на втором уровне — на 58%.\nНабор тишины\nКаждый уровень даёт ещё одно применение, увеличивает радиус и сокращает перезарядку.\nУлучшить · {cost}\nМаксимум\nГлазурованная ваза\nНастольное радио\nСтеклянный глобус\nНастольная лампа\nСтарая книга в переплёте\nКаминные часы\n{name} · {weight} кг · Цена {value} · Сохранность {condition}%\nТележка пуста. Ищите предметы с обводкой.\nПредметы {count} · Цена {value}\nКвота выполнена! Вернитесь на разгрузку для выхода или сделайте ещё один рейс.\nБезопасная зона разгрузки\nНажмите на пол для выбора пути\nАккуратно загружено.\nСтоимость доставки внесена в журнал.\nПодойдите ближе к предмету или зоне разгрузки.\nСлишком тяжело. Разгрузитесь или снимите один предмет.\nПоследний предмет поставлен на пол.\nУдар! Ценность груза снизилась.\nСмотритель остановил тележку. Ещё одна тревога.\nВолна тишины выпущена.\nВерните тележку в зону разгрузки.\nСтоимость выгруженного ниже квоты.\nПятая тревога. Смотритель закончил смену. Попробуйте более безопасный маршрут.\nСмена закончилась. Сократите маршрут или везите меньше груза.\nСлишком много потерь, выполнить квоту уже нельзя. Повторите ночь.\nНочь пройдена. Пора в мастерскую.\nКарта сверху. Нажимайте на пол для движения, подойдите к предмету для погрузки.\nДвижение вверх\nПерейти вниз\nПерейти влево\nДвижение вправо\nДвижение\nНачать эту ночь заново?\nГруз и квота этой ночи сбросятся. Карта, прошлые ночи и улучшения сохранятся.\nПродолжить",
    "it": "Recupero notturno\nUn diario notturno di tesori fragili\nNotte {n}/5\nDeposito semi\nTipografia\nCampane\nOsservatorio\nArchivio del molo\nQuota\nCarico\nRumore\nAvvisi\nTempo\nPunti officina\nInizia turno\nRiprendi\nPausa\nRiprova stanotte\nNuova spedizione\nNotte successiva\nCome si gioca\nChiudi\nMappa\nChiudi mappa\nCarica\nScarica\nPosa\nPiano ✓\nVeloce\nSilenzio\nParti\nRiporta a casa i piccoli tesori\nEsplora 5 vecchi edifici spingendo un carrello. Tocca il pavimento per seguire un percorso automatico o tieni premute le frecce. Apri la mappa per pianificare tragitti lunghi.\nAvvicinati a un oggetto e premi Carica. Il peso rallenta il carrello e l’inerzia rende rischiose le curve strette. In modalità Piano freni meglio. Le pozzanghere blu sono scivolose, le strisce fanno rumore.\nTorna nella zona a strisce e premi Scarica. Conta solo il valore scaricato. Gli urti riducono il valore e tolgono fino a 9 punti di integrità per volta. Posa rimuove l’ultimo carico.\nI custodi meccanici seguono il rumore. Il tentativo finisce al quinto avviso o allo scadere del tempo. Silenzio calma per poco i custodi vicini e ha usi limitati. La zona di scarico è sicura.\nRaggiungi la quota ed esci dalla zona di scarico. Superarla dà punti officina extra. Tra una notte e l’altra migliora portata, imbottitura e silenziatore per completare le 5 notti.\nTocca il suolo per muoverti, carica da vicino e torna a scaricare.\nWASD / frecce per muoverti · E carica/scarica · Spazio frena · Q silenzio · X esci · Esc pausa. Sul telefono tocca la mappa per muoverti.\nSalvataggio automatico su questo dispositivo. Al rientro il gioco è in pausa. Le 5 notti durano circa 20–40 minuti.\nDiario salvato danneggiato. È pronta una nuova spedizione.\nSalvataggio non disponibile · Puoi giocare\nTurno in pausa\nIl carrello e i custodi riposano. Riprendi quando vuoi.\nTorna in officina\nI tesori di cinque notti sono al sicuro\nGli oggetti del vecchio magazzino hanno una nuova vita. Ognuno ha una storia.\nPausa in officina\nRecupero {value}/{quota} · {time} · Avvisi {warnings}/5\nOttieni {value} punti officina\nCarrello più largo\nPortata +3 per livello. Trasporta di più a ogni viaggio.\nCinghie morbide\nDanni da urto ridotti del 32%, al livello 2 del 58%.\nKit silenziatore\nOgni livello aggiunge 1 uso, aumenta il raggio e riduce la ricarica.\nPotenzia · {cost}\nMassimo\nVaso smaltato\nRadio da tavolo\nMappamondo di vetro\nLampada da tavolo\nVecchio libro rilegato\nOrologio da camino\n{name} · {weight} kg · Valore {value} · Integrità {condition}%\nCarrello vuoto. Cerca gli oggetti con un contorno.\nCarrello {count} oggetti · Valore {value}\nQuota raggiunta! Torna alla zona di scarico per uscire o rischia un altro viaggio.\nZona di scarico sicura\nTocca il pavimento per scegliere il percorso\nCaricato con cura.\nValore registrato nel diario.\nAvvicinati all’oggetto o alla zona di scarico.\nTroppo peso. Scarica o posa un oggetto.\nUltimo oggetto posato a terra.\nUrto! Il valore del carico è sceso.\nIl custode ha fermato il carrello. Un avviso in più.\nSilenzio attivato.\nPorta il carrello alla zona di scarico.\nIl valore scaricato è ancora sotto la quota.\nCinque avvisi. Il custode ha chiuso il turno. Riprova con un tragitto più sicuro.\nTempo scaduto. Prova una strada più breve o un carico più leggero.\nIl danno è troppo alto per raggiungere la quota. Riprova questa notte.\nNotte completata. Torna in officina.\nMappa dall’alto. Tocca il suolo per muoverti e avvicinati per caricare.\nSposta in alto\nSposta in basso\nSpostare a sinistra\nSpostarsi a destra\nMovimento\nRicominciare questa notte?\nCarico e quota della notte si azzerano sulla stessa mappa. Restano le notti precedenti e i potenziamenti.\nRiprendi"
  };
  const additions = `classic|经典五夜|Five nights|定番の五夜|클래식 5일|Cinq nuits|Fünf Nächte|Cinco noches|Cinco noites|Năm đêm cổ điển|Klasik beş gece|Lima malam klasik|經典五夜|Пять ночей|Cinque notti classiche
board|夜班委托|Night jobs|夜の依頼|야간 의뢰|Missions|Aufträge|Encargos|Missões|Đơn ca đêm|Gece görevleri|Tugas sif malam|夜班委託|Ночные заказы|Incarichi notturni
daily|每日班|Daily shift|本日の便|오늘의 근무|Du jour|Tagestour|Turno diario|Turno diário|Ca hằng ngày|Günlük vardiya|Sif harian|每日班|Смена дня|Turno del giorno
job0|分拣长廊|Sorting hall|仕分け廊下|분류 회랑|Hall de tri|Sortierhalle|Sala de reparto|Sala de triagem|Hành lang phân loại|Ayırma koridoru|Lorong sortir|分揀長廊|Сортировочный зал|Corridoio di smistamento
job1|水洗车间|Wash house|洗い場|세탁 작업장|Laverie|Waschhaus|Lavandería|Lavanderia|Xưởng rửa|Yıkama bölümü|Ruang cuci|水洗車間|Моечный цех|Sala di lavaggio
job2|玻璃中庭|Glass court|ガラスの中庭|유리 안뜰|Cour de verre|Glashof|Patio de cristal|Pátio de vidro|Sân kính|Cam avlu|Atrium kaca|玻璃中庭|Стеклянный двор|Atrio di vetro
job3|邮袋夹层|Mail gallery|郵便回廊|우편 회랑|Galerie postale|Postgalerie|Galería postal|Galeria postal|Gác túi thư|Posta ara katı|Loteng kantong pos|郵袋夾層|Ярус почтовых сумок|Soppalco postale
job4|潮汐内库|Tidal vault|潮の内倉|조수 창고|Réserve des marées|Gezeitenlager|Depósito de mareas|Depósito das marés|Kho thủy triều|Gelgit deposu|Gudang pasang surut|潮汐內庫|Приливный склад|Deposito delle maree
home|回港|Dock|港へ|부두|Quai|Kai|Muelle|Doca|Về bến|Limana dön|Ke dermaga|回港|К причалу|Al molo
plan|配车|Route|配車|경로|Trajet|Route|Ruta|Rota|Xếp tuyến|Rota|Rute|配車|Маршрут|Percorso
planner|配车路线|Plan a run|配車ルート|운반 경로|Préparer le trajet|Fahrt planen|Planificar la ruta|Planejar a rota|Tuyến lấy hàng|Toplama rotası|Rute muatan|配車路線|Маршрут сбора|Percorso di carico
go|按路线走|Follow route|出発|출발|En route|Losfahren|En marcha|Partir|Đi theo tuyến|Rotayı izle|Ikuti rute|按路線走|По маршруту|Segui percorso
short|近路|Shortest|最短|최단|Court|Kurz|Corta|Curta|Đường ngắn|Kestirme|Jalan pintas|近路|Короче|Via breve
quiet|避险|Cautious|安全優先|위험 회피|Prudent|Vorsicht|Prudente|Cautelosa|An toàn|Güvenli|Rute aman|避險|Безопаснее|Via sicura
routeHint|按顺序选货，沿途自动装车。回港后手动卸货。点地面可中断。|Pick in order for automatic loading. Unload at the dock. Tap the floor to interrupt.|順に選ぶと自動で積載。港で荷下ろし。床をタップすると中断。|순서대로 고르면 자동으로 실어요. 부두에서 납품하세요. 바닥을 누르면 중단돼요.|Choisissez dans l’ordre pour charger en route. Livrez au quai. Touchez le sol pour interrompre.|In Reihenfolge wählen zum automatischen Laden. Am Kai abladen. Bodentipp bricht ab.|Elige en orden para cargar en ruta. Entrega en el muelle. Toca el suelo para cancelar.|Escolha em ordem para carregar no caminho. Entregue na doca. Toque no chão para interromper.|Chọn đồ theo thứ tự. Xe tự chất dọc đường. Về bến rồi tự dỡ hàng. Chạm đất để ngắt tuyến.|Eşyaları sırayla seç. Yolda otomatik yüklenir. Limanda kendin boşalt. Rotayı kesmek için yere dokun.|Pilih barang secara berurutan. Gerobak memuat otomatis di jalan. Bongkar sendiri di dermaga. Ketuk lantai untuk berhenti.|按順序選貨，沿途自動裝車。回港後手動卸貨。點地面可中斷。|Выберите предметы по порядку. В пути они загрузятся сами. У причала разгрузите вручную. Нажмите на пол, чтобы прервать маршрут.|Scegli gli oggetti in ordine. Si caricano automaticamente sul percorso. Scarica a mano al molo. Tocca terra per interrompere.
estimate|{steps} 格 · 风险 {risk} 格|{steps} tiles · {risk} risky|{steps} マス・注意 {risk}|{steps}칸 · 위험 {risk}칸|{steps} cases · {risk} à risque|{steps} Felder · {risk} riskant|{steps} casillas · {risk} de riesgo|{steps} casas · {risk} de risco|{steps} ô · Rủi ro {risk} ô|{steps} kare · Riskli {risk}|{steps} petak · Rawan {risk}|{steps} 格 · 風險 {risk} 格|Клеток {steps} · Опасных {risk}|{steps} caselle · A rischio {risk}
wrap|护套|Wrap|保護|보호|Housse|Hülle|Funda|Capa|Bọc|Kılıf|Sarung|護套|Чехол|Custodia
wrapHint|选一件加护套。占 1 kg，碰撞损耗少 85%。|Wrap one item. Costs 1 kg, cuts wear by 85%.|一つを保護。1 kg を使い損耗を85%軽減。|화물 하나에 보호 덮개를 씌워요. 1 kg 사용, 손상 85% 감소.|Protégez un objet. 1 kg pour 85 % de dégâts en moins.|Ein Stück schützen. 1 kg Platz für 85 % weniger Schaden.|Protege una pieza. Ocupa 1 kg y reduce el daño un 85 %.|Proteja uma peça. Ocupa 1 kg e reduz o dano em 85%.|Bọc một món. Nặng thêm 1 kg, giảm 85% hao mòn do va.|Bir eşyaya kılıf tak. 1 kg yer kaplar, çarpma hasarını %85 azaltır.|Pasang sarung pada satu barang. Berat 1 kg, kerusakan benturan turun 85%.|選一件加護套。佔 1 kg，碰撞損耗少 85%。|Наденьте чехол на один предмет. Он весит 1 кг и снижает урон от ударов на 85%.|Proteggi un oggetto. Pesa 1 kg in più e riduce i danni da urto dell’85%.
wheels|防滑轮|Grip wheels|滑り止め車輪|미끄럼 방지 바퀴|Roues antidérapantes|Haftreifen|Ruedas adherentes|Rodas aderentes|Bánh chống trượt|Kaymaz tekerlek|Roda antiselip|防滑輪|Нескользящие колёса|Ruote antiscivolo
wheelsDesc|更快跟车，湿地刹得稳。|A tighter tow and better grip on wet floors.|追従が速まり、濡れた床でも止まりやすい。|수레가 빠르게 따라오고 젖은 바닥에서 덜 미끄러져요.|Traction plus ferme et meilleur freinage sur sol humide.|Strafferer Zug und mehr Halt bei Nässe.|Mejor arrastre y frenado en suelos mojados.|Tração e frenagem melhores em piso molhado.|Xe theo sát hơn, phanh ổn định trên nền ướt.|Araba daha çabuk izler ve ıslak zeminde dengeli frenler.|Gerobak mengikuti lebih cepat dan mengerem stabil di lantai basah.|更快跟車，溼地剎得穩。|Тележка быстрее следует за вами и лучше тормозит на мокром полу.|Il carrello ti segue meglio e frena sul bagnato.
task0|零警告|No warnings|注意ゼロ|경고 없이|Aucune alerte|Keine Warnung|Sin avisos|Sem avisos|Không cảnh báo|Uyarı alma|Tanpa teguran|零警告|Без тревог|Nessun avviso
task1|零货损|No value lost|損失ゼロ|손실 없이|Aucune perte|Kein Verlust|Sin pérdidas|Sem perdas|Không hỏng hàng|Yük hasarı yok|Tanpa kerusakan|零貨損|Без потерь груза|Nessun danno al carico
task2|单趟交付 ≥ 7 kg|Deliver 7 kg in one run|一度に 7 kg 以上納品|한 번에 7 kg 이상 납품|Livrer 7 kg en un trajet|7 kg auf einmal liefern|Entrega 7 kg en un viaje|Entregue 7 kg em uma viagem|Giao ≥ 7 kg một chuyến|Tek seferde ≥ 7 kg teslim et|Kirim ≥ 7 kg sekali jalan|單趟交付 ≥ 7 kg|За рейс сдать ≥ 7 кг|Consegna ≥ 7 kg in un viaggio
task3|{time} 内撤离|Depart by {time}|{time} 以内に帰還|{time} 안에 철수|Partir en {time} max.|Bis {time} abreisen|Sal antes de {time}|Saia em até {time}|Rút lui trong {time}|{time} içinde çık|Keluar dalam {time}|{time} 內撤離|Уйти за {time}|Esci entro {time}
task4|不使用静音波|No Hush|静音波なし|고요파 없이|Sans onde de silence|Ohne Ruheimpuls|Sin pulso de silencio|Sem pulso de silêncio|Không dùng sóng lặng|Sessiz dalga kullanma|Tanpa peredam|不使用靜音波|Без волны тишины|Non usare Silenzio
rare|金标交付 ≥ 98%|Gold tags ≥ 98%|金札納品 ≥ 98%|금색 표식 납품 ≥ 98%|Étiquettes or ≥ 98 %|Goldmarken ≥ 98 %|Etiquetas de oro ≥ 98 %|Etiquetas de ouro ≥ 98%|Hàng nhãn vàng còn ≥ 98%|Altın etiketli eşya ≥ %98 sağlam|Kondisi barang label emas ≥ 98%|金標交付 ≥ 98%|Сохранность с золотой меткой ≥ 98%|Integrità etichetta oro ≥ 98%
brief|达标就能撤离。两件金标和特别任务各得一星。|Meet quota to depart. Both gold tags and the side job earn one star each.|ノルマで帰還可。金札2点と特別依頼で各星一つ。|할당량을 채우면 철수 가능. 금색 표식 두 개와 특별 임무에 별 하나씩.|Atteignez le quota pour partir. Les deux étiquettes et la mission rapportent chacune une étoile.|Zum Abreisen Ziel erreichen. Je ein Stern für beide Goldmarken und den Auftrag.|Cumple la cuota para salir. Una estrella por las dos etiquetas y otra por la misión.|Cumpra a meta para sair. Uma estrela pelas duas etiquetas e outra pela missão.|Đủ chỉ tiêu là có thể rút. Mỗi món nhãn vàng và nhiệm vụ đặc biệt cho 1 sao.|Kota dolunca çıkabilirsin. İki altın etiketli eşya ve özel görev birer yıldız verir.|Keluar setelah kuota tercapai. Masing-masing dari dua barang berlabel emas dan tugas khusus memberi satu bintang.|達標就能撤離。兩件金標和特別任務各得一星。|Выполнив квоту, можно уйти. За каждый из двух предметов с золотой меткой и за особое задание дают по звезде.|Puoi uscire appena raggiunta la quota. I due oggetti con etichetta oro e la missione speciale valgono una stella ciascuno.
gear|选一件随车装备|Pick one upgrade|装備を一つ選ぶ|장비 하나 선택|Un équipement au choix|Ausrüstung wählen|Elige una mejora|Escolha uma melhoria|Chọn một trang bị cho xe|Araba için bir donanım seç|Pilih satu perlengkapan gerobak|選一件隨車裝備|Выберите одно оснащение тележки|Scegli un accessorio per il carrello
terrain|绿毡消音减速。黄道加速有声。裂板超过 6 kg 会响，快行还会损货。|Green felt slows and quiets. Gold lanes are fast and loud. Cracked boards rattle above 6 kg and damage fast loads.|緑の布は減速・消音。黄色は速くて騒がしい。割れ板は6 kg 超で鳴り、高速だと傷む。|초록 천은 감속과 소음 억제, 노란 길은 가속과 소음. 갈라진 판은 6 kg 초과 시 소리가 나고 빠르면 화물이 손상돼요.|Feutre vert lent et silencieux. Piste jaune rapide et bruyante. Planches fendues bruyantes au-delà de 6 kg, dégâts à grande vitesse.|Grüner Filz bremst und dämpft. Gelbe Bahn schnell und laut. Rissige Bretter klappern über 6 kg und schaden bei Tempo.|Fieltro verde lento y silencioso. Vía dorada rápida y ruidosa. Tablas rotas suenan sobre 6 kg y dañan a alta velocidad.|Feltro verde lento e silencioso. Pista dourada rápida e barulhenta. Tábuas rachadas fazem ruído acima de 6 kg e causam dano em alta velocidade.|Nỉ xanh giảm tốc và giảm ồn. Làn vàng nhanh nhưng ồn. Ván nứt kêu khi tải trên 6 kg, đi nhanh còn hỏng hàng.|Yeşil keçe yavaşlatır ve sesi keser. Sarı yol hızlı ama gürültülüdür. Çatlak tahta 6 kg üstünde ses çıkarır, hızlı geçersen yük zarar görür.|Kain hijau meredam suara dan memperlambat. Jalur kuning cepat tetapi bising. Papan retak berbunyi di atas 6 kg. Melaju cepat juga merusak barang.|綠氈消音減速。黃道加速有聲。裂板超過 6 kg 會響，快行還會損貨。|Зелёный войлок приглушает шум и замедляет. Жёлтая дорожка ускоряет, но шумит. Треснувшие доски скрипят при грузе свыше 6 кг, а на скорости портят груз.|Il feltro verde attutisce il rumore e rallenta. La pista gialla accelera e fa rumore. Le assi crepate scricchiolano oltre 6 kg e ad alta velocità danneggiano il carico.
returnReady|到港了，点卸货。|At the dock. Tap Unload.|港に到着。荷下ろしを。|부두 도착. 납품하세요.|Au quai. Touchez Livrer.|Am Kai. Jetzt abladen.|En el muelle. Pulsa Entregar.|Na doca. Toque em Entregar.|Đã về bến. Nhấn Dỡ hàng.|Limandasın. Boşalt’a bas.|Tiba di dermaga. Tekan Bongkar.|到港了，點卸貨。|Вы у причала. Нажмите «Разгрузить».|Al molo. Premi Scarica.
recap|交付手账|Trip log|納品記録|납품 기록|Carnet de bord|Fahrtenbuch|Registro de viajes|Diário de viagens|Sổ giao hàng|Teslim defteri|Catatan kiriman|交付手賬|Журнал доставки|Diario consegne
trips|{count} 趟 · {steps} 格 · 货损 {loss}|{count} trips · {steps} tiles · loss {loss}|{count} 往復・{steps} マス・損失 {loss}|{count}회 · {steps}칸 · 손실 {loss}|{count} trajets · {steps} cases · perte {loss}|{count} Fahrten · {steps} Felder · Verlust {loss}|{count} viajes · {steps} casillas · pérdida {loss}|{count} viagens · {steps} casas · perda {loss}|{count} chuyến · {steps} ô · Hao hụt {loss}|{count} sefer · {steps} kare · Kayıp {loss}|{count} perjalanan · {steps} petak · Rugi {loss}|{count} 趟 · {steps} 格 · 貨損 {loss}|Рейсы {count} · Клетки {steps} · Потери {loss}|Viaggi {count} · Caselle {steps} · Perdite {loss}
jobDone|委托已交付|Job complete|依頼完了|의뢰 완료|Mission accomplie|Auftrag erledigt|Encargo cumplido|Missão concluída|Hoàn thành đơn|Görev tamam|Tugas selesai|委託已交付|Заказ выполнен|Incarico completato
best|最佳|Best|最高|최고|Record|Rekord|Récord|Recorde|Kỷ lục|Rekor|Terbaik|最佳|Рекорд|Record
intro|点地面去找旧物，靠近后装车。也可用「配车」一次选几件，规划往返。|Tap the floor and load nearby objects. Or open Route to plan a round trip with several stops.|床をタップして近くの品を積もう。「配車」で複数の品を選び往復もできる。|바닥을 눌러 가까운 물건을 실어요. 경로에서 여러 물건을 골라 왕복할 수도 있어요.|Touchez le sol et chargez les objets proches. Trajet permet de planifier plusieurs arrêts et le retour.|Boden antippen und nahe Dinge einladen. Unter Route mehrere Stopps mit Rückfahrt planen.|Toca el suelo y carga objetos cercanos. En Ruta puedes planear varias paradas y la vuelta.|Toque no chão e carregue objetos próximos. Em Rota, planeje várias paradas e a volta.|Chạm đất để tìm đồ, tới gần rồi chất lên xe. Chọn Xếp tuyến để lấy nhiều món trong một chuyến.|Yere dokunarak eşyaya yaklaş ve yükle. Rota ile birkaç eşya seçip gidiş dönüşü planla.|Ketuk lantai, dekati barang lalu muat. Gunakan Rute untuk memilih beberapa barang dan merencanakan perjalanan pulang pergi.|點地面去找舊物，靠近後裝車。也可用「配車」一次選幾件，規劃往返。|Нажимайте на пол, подойдите к предмету и загрузите его. В меню «Маршрут» можно выбрать несколько предметов и путь туда и обратно.|Tocca terra, avvicinati agli oggetti e caricali. Con Percorso puoi sceglierne diversi e pianificare andata e ritorno.
finish|回绿垫卸货，达到配额再撤离。管理员靠近时用静音波。|Unload on the green mat. Depart at quota. Use Hush near caretakers.|緑の港で荷下ろし。ノルマで帰還。管理人が近づいたら静音波。|초록 매트에서 납품 후 할당량을 채우면 철수하세요. 관리인이 다가오면 고요파를 써요.|Livrez sur le tapis vert. Partez au quota. Utilisez Silence près des gardiens.|Auf der grünen Matte abladen. Bei Zielerfüllung abreisen. Nahe Wächter mit Ruheimpuls beruhigen.|Entrega en la alfombra verde. Sal al cumplir la cuota. Usa Silencio cerca de los cuidadores.|Entregue no tapete verde. Saia ao atingir a meta. Use Silêncio perto dos zeladores.|Về thảm xanh dỡ hàng. Đủ chỉ tiêu thì rút. Dùng sóng lặng khi quản gia đến gần.|Yeşil alanda boşalt. Kota dolunca çık. Bekçi yaklaşırsa sessiz dalga kullan.|Bongkar di alas hijau. Keluar setelah memenuhi kuota. Pakai peredam saat penjaga mendekat.|回綠墊卸貨，達到配額再撤離。管理員靠近時用靜音波。|Разгрузитесь на зелёном коврике. После выполнения квоты уходите. При приближении смотрителя включите тишину.|Scarica sul tappeto verde ed esci raggiunta la quota. Usa Silenzio quando si avvicina il custode.
blocked|这里过不去，点空地。|Blocked. Tap an open tile.|通れません。床をタップ。|막혔어요. 빈칸을 누르세요.|Bloqué. Touchez une case libre.|Blockiert. Freies Feld antippen.|Bloqueado. Toca suelo libre.|Bloqueado. Toque em um espaço livre.|Đường bị chặn. Chạm chỗ trống.|Geçit yok. Boş yere dokun.|Jalan terhalang. Ketuk tempat kosong.|這裡過不去，點空地。|Прохода нет. Нажмите на свободное место.|Passaggio bloccato. Tocca uno spazio libero.
danger|管理员靠近！|Caretaker nearby!|管理人が接近！|관리인 접근!|Gardien proche !|Wächter nah!|¡Cuidador cerca!|Zelador por perto!|Quản gia đến gần!|Bekçi yaklaşıyor!|Penjaga mendekat!|管理員靠近！|Смотритель рядом!|Custode in arrivo!
lure|引开|Lure|誘導|유인|Leurre|Köder|Señuelo|Isca|Nhử|Yem|Umpan|引開|Манок|Esca
lureTip|圈内点空地引开管理员，耗 1 次静音。|Tap open floor in a circle to lure a guard. Costs 1 hush.|円内の床を押して誘導。消音1回消費。|원 안 바닥을 눌러 유인. 무음 1회 소모.|Touchez le sol dans le cercle pour attirer le gardien. Coût 1 silence.|Im Kreis freien Boden antippen. Lockt für 1 Stille.|Toca suelo libre en un círculo. Atrae por 1 silencio.|Toque no chão livre do círculo. Atrai por 1 silêncio.|Chạm đất trống trong vòng để nhử. Tốn 1 lần im.|Dairede boş zemine dokun. Bir sessizlik kullanır.|Ketuk lantai dalam lingkaran. Biaya 1 senyap.|圈內點空地引開管理員，耗 1 次靜音。|Нажми на пол в круге. Приманка стоит 1 заряд.|Tocca il suolo nel cerchio. Richiede 1 silenzio.
missLure|请选择圈内空地。|Choose open floor in a circle.|円内の床を選択。|원 안의 빈 바닥을 고르세요.|Visez le sol dans le cercle.|Freien Boden im Kreis wählen.|Elige suelo en un círculo.|Escolha o chão no círculo.|Chọn đất trống trong vòng.|Dairede boş zemin seç.|Pilih lantai di dalam lingkaran.|請選圈內空地。|Выбери пол в круге.|Scegli il suolo nel cerchio.
lured|响声引走了管理员，记得轻推。|Guard diverted. Keep quiet.|誘導成功。静かに進もう。|유인 성공. 조용히 이동하세요.|Gardien attiré. Restez discret.|Wache abgelenkt. Leise bleiben.|Guardia distraído. Haz silencio.|Guarda distraído. Silêncio.|Đã nhử. Đi nhẹ thôi.|Bekçi yöneldi. Sessiz ol.|Penjaga teralih. Tetap senyap.|響聲引走了管理員，記得輕推。|Смотритель отвлёкся. Тише.|Custode distratto. Silenzio.
cancelRun|停止路线|End route|配車中止|경로 중단|Annuler le trajet|Route abbrechen|Cancelar ruta|Cancelar rota|Dừng tuyến|Rotayı durdur|Hentikan rute|停止路線|Прервать путь|Ferma percorso
slots|每仓单独存档 · 每日班按本地日期刷新|Separate saves · Daily shift resets at local midnight|倉庫ごとに保存・毎日現地0時に更新|창고별 저장 · 현지 자정에 갱신|Sauvegardes séparées · Mission renouvelée à minuit local|Getrennte Spielstände · Tagestour ab Mitternacht Ortszeit|Guardado por almacén · Turno nuevo a medianoche local|Cada galpão tem seu jogo salvo · Novo turno à meia-noite local|Mỗi kho lưu riêng · Ca hằng ngày đổi theo ngày địa phương|Her depo ayrı kaydedilir · Günlük vardiya yerel tarihe göre yenilenir|Simpanan terpisah tiap gudang · Sif harian berganti menurut tanggal setempat|每倉單獨存檔 · 每日班按本地日期重新整理|У каждого склада своё сохранение · Смена дня обновляется по местной дате|Ogni deposito ha un salvataggio · Turno giornaliero basato sulla data locale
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
