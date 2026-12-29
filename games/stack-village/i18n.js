(function(){
  'use strict';
  const cardKeys=Object.keys(StackVillage.TYPES);
  const recipeKeys=StackVillage.RECIPES.map(r=>r.id);
  const uiKeys='title|subtitle|day|freeDay|pop|food|pause|resume|book|help|menu|save|saveOk|saveFail|restart|restartText|restartGo|close|start|continue|selection|choose|invalid|busy|finished|missing|same|empty|split|cancel|loop|loopOn|loopOff|workProgress|combat|raidIn|page|previous|next|goal|mainGoal|today|questDone|questOpen|introTitle|intro1|intro2|intro3|intro4|introTip|recipeIntro|usedIn|ingredients|outputs|kept|spent|duration|person|power|foodValue|stockCount|nightTitle|nightFed|nightHungry|nightQuest|nightNoQuest|reward|continueDay|winTitle|winText|loseTitle|losePeople|loseBeacon|losePopulation|loseEnemies|freeMode|freeText|storageBroken|seed|battleHint|selectedHint|repeatHint|nothing|log|inspect|weather|arrival|crafted|caveFound|ambush|defeated|raid|night|hungry|incoming|capacity|typePerson|typePlace|typeFood|typeResource|typeTool|typeBuilding|typeEnemy'.split('|');
  const data={
  'zh-CN':{
    cards:'居民|守卫|游侠|草甸|林地|采石场|河流|遗迹|矿洞|浆果|鲜鱼|面包|炖汤|种子|纤维|木材|石料|黏土|矿石|地图|草药|水晶|谷物|面粉|木炭|铁锭|木板|砖块|绳索|长矛|弓|绷带|透镜|工作台|菜园|磨坊|烤炉|熔炉|小屋|木栅|瞭望塔|信标|野狼|掠夺者|雾影',
    recipes:'采集|伐木|采石|捕鱼|探查遗迹|深入矿洞|地图远征|制作工作台|锯制木板|编绳|开垦菜园|种植|建造磨坊|磨粉|砌烤炉|烤面包|炖汤|烧砖|烧炭|建造熔炉|冶铁|搭建小屋|迎接新居民|制作长矛|训练守卫|制作弓|训练游侠|搭建木栅|建造瞭望塔|制作绷带|包扎|打磨透镜|修复信标',
    ui:[
      '卡片聚落','河谷手记','第 {n} 天','自由 · 第 {n} 天','人口 {n}/{cap}','口粮 {n}/{need}','暂停','继续','配方簿','玩法','菜单','保存','已保存；离开时会自动暂停。','浏览器不允许保存；本局仍可继续。','重开','使用相同种子重新开始，覆盖当前进度。','重新开始','关闭','走进河谷','继续存档','已选：{name}','点选卡片，再点另一叠卡。','这些卡片不能组成配方。打开配方簿看看。','劳动中的卡片已被占用；先取消劳动。','本局已结束。','卡片已不在这里。','再次点击可取消选择。','空位','拆出一张','取消劳动','循环','循环：开','循环：关','{name} · {n}秒','交战','{n}秒后袭击','卡桌 {n}/{total}','上一页','下一页','信标计划','第 12 天结束前：信标 ×1、人口 ≥3、清除所有敌人。','今日：{name}','已完成','进行中','一张一张，搭起河谷','拖动一张卡到另一张上，或先点选，再点目标。人物叠到林地、草甸、采石场和河流就会劳动。','先叠材料，最后放人物。配方完成后会消耗材料，人物和设施回到卡桌。配方簿列出全部 33 个配方。','每一天为 120 秒。夜晚每人吃 2 点口粮，第 5、9 天吃 3 点。不足的口粮会伤害所有居民；吃饱恢复 1 点体力。','第 4、7、10、12 天有敌袭。把人物叠到敌人上交战，可加入最多 3 人。先做长矛训练守卫；第 12 天前修复信标。','暂停时也能安排卡片。卡桌可翻页；选中卡片后翻页，再点目标。','材料标为消耗，人物与设施标为保留。请先叠材料，最后放人物。','用途：{names}','需要','产出','保留','消耗','{n} 秒','任意人物','体力 {hp}/{max} · 攻击 {atk}','口粮 +{n}','这一叠有 {n} 张','第 {n} 夜','消耗 {eaten} 点口粮，需求 {need}。吃饱的人恢复 1 点体力。','缺少 {n} 点口粮，所有居民失去 {damage} 点体力。','今日目标达成','今日目标未达成；仍可继续。','奖励：{items}','迎接明天','河谷亮起来了','信标重新照亮山谷。你带着至少三位居民守过了十二天。','这一页暂时结束','聚落里已经没有幸存的人物。','第十二夜到来，信标尚未修好。','信标需要至少三位居民守护。','第十二夜仍有敌人留在河谷。','继续自由模式','继续建设；每三天还会迎来敌袭。','存档损坏，已安全创建新聚落。','种子 {n}','拖叠人物到敌人上。最多三人；守卫和游侠优先承伤。','点另一叠卡进行组合，或拆出选中的卡。','采集任务可以循环；取消劳动会完整退回材料。','无','河谷记录','查看卡片','寒夜：每人需 3 点口粮','三位旅人到达河谷。','完成：{recipe}','在遗迹中发现了矿洞与水晶。','远征引来了野狼！','击退了{type}。','{type}袭击了聚落！','夜晚消耗 {amount} 点口粮。','夜晚缺少 {amount} 点口粮。','有 {count} 个敌人进入河谷。','小屋床位不足；建造小屋后重新叠卡。','人物 · 可劳动和战斗，夜晚需要口粮。','地点 · 叠上人物即可采集或探索。','食物 · 空闲卡叠的食物会在夜晚自动结算。','材料 · 按配方叠放；完成时才会消耗。','工具 · 用于训练、治疗或信标计划。','设施 · 生产时保留。小屋增加 2 个床位（最多 9 人）；木栅减伤 1，瞭望塔增加队伍攻击 1（最多 2）。','敌人 · 倒计时结束后每 10 秒攻击一次；叠上人物迎战。'
    ],
    quests:['采集 2 木材和 2 石料','制作工作台','开垦菜园','击退第一个敌人','搭建小屋','砌好烤炉','训练一位守卫','冶炼 2 铁锭','探索三次','建造木栅或瞭望塔','打磨透镜','修复信标并守住河谷'],
    chapters:['落脚河岸','木头的形状','种子的约定','林间来客','一盏窗灯','炉火与面香','守夜的人','岩石里的星光','远山的路径','把风挡在外面','聚拢微光','河谷的黎明']
  },
  en:{
    cards:'Villager|Guard|Ranger|Meadow|Forest|Quarry|River|Ruins|Cave|Berries|Fish|Bread|Stew|Seeds|Fiber|Wood|Stone|Clay|Ore|Map|Herbs|Crystal|Grain|Flour|Charcoal|Iron|Planks|Bricks|Rope|Spear|Bow|Bandage|Lens|Workbench|Garden|Mill|Oven|Smelter|Cottage|Palisade|Watchtower|Beacon|Wolf|Raider|Mistling',
    recipes:'Forage|Gather wood|Quarry stone|Fish|Search ruins|Mine the cave|Map expedition|Build workbench|Saw planks|Twist rope|Plant garden|Grow grain|Build mill|Grind flour|Build oven|Bake bread|Cook stew|Fire bricks|Make charcoal|Build smelter|Smelt iron|Build cottage|Welcome villager|Make spear|Train guard|Make bow|Train ranger|Build palisade|Build watchtower|Make bandages|Heal|Polish lens|Restore beacon',
    ui:[
      'Card Valley','A riverside notebook','Day {n}','Free play · Day {n}','People {n}/{cap}','Food {n}/{need}','Pause','Resume','Recipes','How to play','Menu','Save','Saved. Leaving the page pauses play.','Storage is unavailable. You can still keep playing.','Restart','Restart with the same seed and replace this save.','Start again','Close','Enter the valley','Continue save','Selected: {name}','Select a card, then another stack.','These cards do not match a recipe. Check the recipe book.','These cards are working. Cancel their job first.','This story has ended.','That card is no longer here.','Select it again to clear the selection.','Empty space','Split one','Cancel job','Repeat','Repeat: on','Repeat: off','{name} · {n}s','Battle','Raid in {n}s','Table {n}/{total}','Previous','Next','The beacon plan','By the end of day 12: one beacon, at least 3 people, and no enemies.','Today: {name}','Complete','In progress','Build a valley, one card at a time','Drag one card onto another, or select it and tap a target. People work when stacked on a forest, meadow, quarry or river.','Stack materials first and add a person last. Finished jobs consume materials and return people and facilities. All 33 recipes are in the book.','A day lasts 120 seconds. Each person eats 2 food at night, or 3 on days 5 and 9. A shortage hurts everyone; a full meal restores 1 health.','Enemies arrive on days 4, 7, 10 and 12. Stack up to 3 people on an enemy to fight. Make spears to train guards and restore the beacon by day 12.','You can arrange cards while paused. Turn table pages with a card selected, then tap its target.','Materials are consumed; people and facilities are kept. Add the person last.','Used in: {names}','Needs','Produces','Keep','Consume','{n} seconds','Any person','Health {hp}/{max} · Attack {atk}','Food +{n}','{n} cards in this stack','Night {n}','Ate {eaten} food; needed {need}. Fed people recover 1 health.','Short by {n} food. Everyone loses {damage} health.','Daily task completed','Daily task unfinished. Your story continues.','Reward: {items}','Start tomorrow','Light returns to the valley','The beacon shines again. At least three people have survived all twelve days together.','This page comes to an end','No people survived in the valley.','The twelfth night arrived before the beacon was ready.','The beacon needs at least three people to tend it.','Enemies still remain at the end of the twelfth day.','Continue in free play','Keep building. Enemies return every third day.','The save was damaged. A new valley was created safely.','Seed {n}','Stack people on an enemy. Up to three; guards and rangers take hits first.','Tap another stack to combine, or split out the selected card.','Gathering jobs can repeat. Canceling a job returns all its materials.','None','Valley journal','Inspect cards','Cold night: 3 food per person','Three travelers reached the valley.','Finished: {recipe}','A cave and a crystal were found in the ruins.','The expedition attracted a wolf!','Defeated: {type}.','A {type} attacked the village!','The village ate {amount} food.','The village lacked {amount} food.','{count} enemies entered the valley.','No spare beds. Build a cottage, then restack the cards.','Person · Works and fights. Needs food each night.','Place · Stack a person here to gather or explore.','Food · Food in idle stacks is eaten automatically at night.','Material · Stack according to a recipe. Consumed only on completion.','Tool · Used for training, healing or the beacon plan.','Facility · Kept after crafting. Cottages add 2 beds (9 people maximum). A palisade blocks 1 damage; towers add 1 team attack each (maximum 2).','Enemy · Attacks every 10 seconds after its countdown. Stack people here to fight.'
    ],
    quests:['Gather 2 wood and 2 stone','Build a workbench','Plant a garden','Defeat the first enemy','Build a cottage','Build an oven','Train a guard','Smelt 2 iron','Explore three times','Build a palisade or tower','Polish a lens','Restore the beacon and defend the valley'],
    chapters:['A place by the river','The shape of wood','A promise of seeds','A forest visitor','A light in the window','Warmth and bread','The night watch','Stars inside stone','Paths to distant hills','Shelter from the wind','Gathering the light','Dawn in the valley']
  },
  ja:{
    cards:'住人|衛兵|狩人|草原|森|採石場|川|遺跡|洞窟|木の実|魚|パン|シチュー|種|繊維|木材|石材|粘土|鉱石|地図|薬草|水晶|穀物|小麦粉|木炭|鉄|板材|レンガ|ロープ|槍|弓|包帯|レンズ|作業台|畑|製粉所|かまど|溶鉱炉|小屋|木柵|見張り台|灯台|オオカミ|略奪者|霧の精',
    recipes:'採集|伐採|採石|釣り|遺跡調査|洞窟採掘|地図の遠征|作業台づくり|板材づくり|縄編み|畑づくり|栽培|製粉所づくり|製粉|かまどづくり|パン焼き|煮込み|レンガ焼き|炭焼き|溶鉱炉づくり|製鉄|小屋づくり|住人を迎える|槍づくり|衛兵訓練|弓づくり|狩人訓練|木柵づくり|見張り台づくり|包帯づくり|治療|レンズ磨き|灯台の修復',
    ui:[
      'カードの集落','川辺の手帳','{n} 日目','自由 · {n} 日目','人口 {n}/{cap}','食料 {n}/{need}','一時停止','再開','レシピ','遊び方','メニュー','保存','保存しました。画面を離れると停止します。','保存が使えません。プレイは続けられます。','やり直す','同じシードで最初から始め、現在の保存を上書きします。','最初から','閉じる','谷へ出発','続きから','選択：{name}','カードを選び、重ねる相手をタップ。','この組合せは使えません。レシピを確認しましょう。','作業中のカードです。先に作業を中止してください。','この物語は終わりました。','そのカードはもうありません。','もう一度選ぶと選択を解除します。','空き場所','1 枚分ける','作業中止','反復','反復：入','反復：切','{name} · {n}秒','戦闘中','襲撃まで {n}秒','卓 {n}/{total}','前へ','次へ','灯台の計画','12 日目の終わりまでに：灯台 1 基、人口 3 人以上、敵を全滅。','今日：{name}','達成','進行中','一枚ずつ、谷に暮らしを','カードをドラッグするか、選んでから相手をタップ。人物を森、草原、採石場、川に重ねると作業を始めます。','材料を先に重ね、人物は最後に。完了すると材料が消費され、人物と施設が戻ります。全 33 レシピを手帳で確認できます。','1 日は 120 秒。夜は 1 人につき食料 2、5・9 日目は 3 が必要。不足すると全員が負傷し、満腹なら体力が 1 回復します。','4・7・10・12 日目に敵が来ます。敵に人物を最大 3 人重ねて戦闘。槍で衛兵を育て、12 日目までに灯台を直しましょう。','停止中もカードを並べられます。選択したまま卓のページを変え、相手をタップできます。','材料は消費、人物と施設は保持。人物は最後に重ねましょう。','用途：{names}','必要','生産','保持','消費','{n} 秒','任意の人物','体力 {hp}/{max} · 攻撃 {atk}','食料 +{n}','この山は {n} 枚','{n} 日目の夜','食料 {eaten} を消費、必要量 {need}。満腹の人物は体力が 1 回復。','食料が {n} 不足。全員が体力を {damage} 失います。','今日の目標を達成','今日の目標は未達成。物語は続きます。','報酬：{items}','明日へ','谷に灯りが戻った','灯台が再び輝きました。3 人以上の仲間と十二日間を生き抜きました。','このページはここまで','谷に生き残った人物がいません。','十二日目の夜までに灯台を直せませんでした。','灯台を守るには 3 人以上が必要です。','十二日目の終わりに敵が残っています。','自由モードへ','建設を続けられます。3 日ごとに敵が来ます。','保存が破損していたため、新しい谷を作成しました。','シード {n}','敵に人物を最大 3 人重ねます。衛兵・狩人が先に攻撃を受けます。','別の山をタップして重ねるか、選択した 1 枚を分けます。','採集作業は反復可能。中止しても材料はすべて戻ります。','なし','谷の日誌','カードを見る','寒い夜：1 人に食料 3','3 人の旅人が谷に到着しました。','完了：{recipe}','遺跡で洞窟と水晶を発見。','遠征でオオカミを呼び寄せました！','撃退：{type}。','{type}が集落を襲撃！','食料を {amount} 消費しました。','食料が {amount} 不足しました。','敵が {count} 体やってきました。','寝床が足りません。小屋を建ててから重ね直してください。','人物 · 作業と戦闘が可能。夜に食料が必要。','場所 · 人物を重ねて採集や探索をします。','食料 · 作業中でない山の食料を夜に自動消費。','材料 · レシピ通りに重ね、完成時に消費。','道具 · 訓練、治療、灯台の修復に使います。','施設 · 生産後も残ります。小屋は寝床 +2（最大 9 人）、木柵は被害 −1、見張り台は攻撃 +1（最大 +2）。','敵 · 予告後は 10 秒ごとに襲撃。人物を重ねて迎撃。'
    ],
    quests:['木材 2 と石材 2 を採集','作業台を作る','畑を作る','最初の敵を倒す','小屋を建てる','かまどを作る','衛兵を育てる','鉄を 2 作る','3 回探索する','木柵か見張り台を建てる','レンズを磨く','灯台を直して谷を守る'],
    chapters:['川辺の居場所','木材のかたち','種の約束','森からの客','窓の灯り','火とパンの香り','夜の見張り','石の中の星','遠い山への道','風を防ぐ壁','光を集めて','谷の夜明け']
  },
  ko:{
    cards:'주민|경비병|궁수|초원|숲|채석장|강|유적|동굴|열매|물고기|빵|스튜|씨앗|섬유|목재|돌|점토|광석|지도|약초|수정|곡물|밀가루|숯|철|판자|벽돌|밧줄|창|활|붕대|렌즈|작업대|텃밭|제분소|화덕|용광로|오두막|울타리|망루|봉화탑|늑대|약탈자|안개 정령',
    recipes:'채집|벌목|채석|낚시|유적 탐사|동굴 채굴|지도 탐험|작업대 제작|판자 제작|밧줄 꼬기|텃밭 만들기|재배|제분소 건설|제분|화덕 건설|빵 굽기|스튜 끓이기|벽돌 굽기|숯 만들기|용광로 건설|제철|오두막 건설|새 주민 맞이|창 제작|경비병 훈련|활 제작|궁수 훈련|울타리 건설|망루 건설|붕대 제작|치료|렌즈 연마|봉화탑 복구',
    ui:[
      '카드 마을','강가의 수첩','{n}일째','자유 · {n}일째','인구 {n}/{cap}','식량 {n}/{need}','일시 정지','계속','제작법','도움말','메뉴','저장','저장했습니다. 화면을 떠나면 일시 정지됩니다.','저장 공간을 사용할 수 없습니다. 계속 플레이할 수 있습니다.','다시 시작','같은 시드로 다시 시작하고 현재 저장을 덮어씁니다.','처음부터','닫기','계곡으로','저장 이어하기','선택: {name}','카드를 고른 뒤 다른 더미를 누르세요.','이 조합은 제작법에 없습니다. 제작법을 확인하세요.','작업 중인 카드입니다. 먼저 작업을 취소하세요.','이번 이야기가 끝났습니다.','카드가 더 이상 여기에 없습니다.','다시 누르면 선택이 해제됩니다.','빈자리','한 장 분리','작업 취소','반복','반복: 켬','반복: 끔','{name} · {n}초','전투','{n}초 후 습격','책상 {n}/{total}','이전','다음','봉화탑 계획','12일이 끝나기 전: 봉화탑 1개, 인구 3명 이상, 모든 적 처치.','오늘: {name}','완료','진행 중','카드 한 장씩, 계곡에 마을을','카드를 끌어 겹치거나 선택 후 대상을 누르세요. 인물을 숲, 초원, 채석장, 강에 겹치면 일합니다.','재료를 먼저 쌓고 인물을 마지막에 올리세요. 작업이 끝나면 재료는 소모되고 인물과 시설은 남습니다. 제작법 33개를 확인할 수 있습니다.','하루는 120초입니다. 밤마다 1인당 식량 2, 5일과 9일에는 3이 필요합니다. 부족하면 모두 다치고, 배부르면 체력이 1 회복됩니다.','4, 7, 10, 12일에 적이 옵니다. 적 위에 인물을 최대 3명 겹쳐 싸우세요. 창으로 경비병을 훈련하고 12일까지 봉화탑을 복구하세요.','정지 중에도 카드를 배치할 수 있습니다. 선택한 채로 책장 페이지를 넘긴 뒤 대상을 누르세요.','재료는 소모되고 인물과 시설은 남습니다. 인물은 마지막에 올리세요.','용도: {names}','필요','생산','유지','소모','{n}초','아무 인물','체력 {hp}/{max} · 공격 {atk}','식량 +{n}','더미에 {n}장','{n}번째 밤','식량 {eaten} 소모, 필요량 {need}. 배부른 인물은 체력이 1 회복됩니다.','식량 {n} 부족. 모두 체력을 {damage} 잃습니다.','오늘 목표 완료','오늘 목표 미완료. 이야기는 계속됩니다.','보상: {items}','다음 날로','계곡에 빛이 돌아왔다','봉화탑이 다시 빛납니다. 세 명 이상의 주민과 열두 날을 살아냈습니다.','이 페이지는 여기까지','계곡에 살아남은 인물이 없습니다.','열두 번째 밤까지 봉화탑을 고치지 못했습니다.','봉화탑을 지키려면 세 명 이상이 필요합니다.','열두 번째 날이 끝났지만 적이 남아 있습니다.','자유 모드 계속','계속 건설하세요. 사흘마다 적이 찾아옵니다.','저장 데이터가 손상되어 새 계곡을 안전하게 만들었습니다.','시드 {n}','적 위에 최대 세 명을 쌓으세요. 경비병과 궁수가 먼저 피해를 받습니다.','다른 더미를 눌러 합치거나 선택한 카드를 분리하세요.','채집 작업은 반복할 수 있습니다. 취소하면 모든 재료가 돌아옵니다.','없음','계곡 일지','카드 살펴보기','추운 밤: 1인당 식량 3','세 여행자가 계곡에 도착했습니다.','완료: {recipe}','유적에서 동굴과 수정을 발견했습니다.','탐험으로 늑대가 따라왔습니다!','처치: {type}.','{type}의 마을 습격!','식량 {amount}을 먹었습니다.','식량이 {amount} 부족했습니다.','적 {count}명이 계곡에 들어왔습니다.','침대가 부족합니다. 오두막을 지은 뒤 다시 쌓으세요.','인물 · 일과 전투를 하며 매일 밤 식량이 필요합니다.','장소 · 인물을 겹쳐 채집하거나 탐험합니다.','음식 · 작업하지 않는 더미의 식량을 밤에 자동으로 먹습니다.','재료 · 제작법에 맞춰 쌓으며 완성할 때 소모됩니다.','도구 · 훈련, 치료, 봉화탑 복구에 사용합니다.','시설 · 제작 후 유지됩니다. 오두막은 침대 +2(최대 9명), 울타리는 피해 −1, 망루는 팀 공격 +1(최대 +2).','적 · 예고 후 10초마다 공격합니다. 인물을 겹쳐 싸우세요.'
    ],
    quests:['목재 2개와 돌 2개 채집','작업대 만들기','텃밭 만들기','첫 적 처치','오두막 건설','화덕 건설','경비병 훈련','철 2개 제련','세 번 탐험','울타리 또는 망루 건설','렌즈 연마','봉화탑을 복구하고 계곡 지키기'],
    chapters:['강가의 자리','나무의 모양','씨앗의 약속','숲의 손님','창가의 불빛','불과 빵의 향기','밤의 파수꾼','돌 속의 별빛','먼 산의 길','바람을 막으며','빛을 모아서','계곡의 새벽']
  },
  fr:{
    cards:'Habitant|Garde|Éclaireur|Prairie|Forêt|Carrière|Rivière|Ruines|Grotte|Baies|Poisson|Pain|Ragoût|Graines|Fibres|Bois|Pierre|Argile|Minerai|Carte|Herbes|Cristal|Grain|Farine|Charbon|Fer|Planches|Briques|Corde|Lance|Arc|Bandage|Lentille|Établi|Potager|Moulin|Four|Fonderie|Chaumière|Palissade|Tour de guet|Phare|Loup|Pillard|Esprit de brume',
    recipes:'Cueillette|Couper du bois|Extraire la pierre|Pêcher|Fouiller les ruines|Miner la grotte|Expédition|Construire un établi|Scier des planches|Tresser une corde|Créer un potager|Cultiver|Construire un moulin|Moudre|Construire un four|Cuire du pain|Préparer un ragoût|Cuire des briques|Faire du charbon|Construire une fonderie|Fondre le fer|Construire une chaumière|Accueillir un habitant|Fabriquer une lance|Former un garde|Fabriquer un arc|Former un éclaireur|Bâtir une palissade|Bâtir une tour|Faire des bandages|Soigner|Polir une lentille|Restaurer le phare',
    ui:[
      'La vallée des cartes','Un carnet au bord de l’eau','Jour {n}','Libre · Jour {n}','Population {n}/{cap}','Vivres {n}/{need}','Pause','Reprendre','Recettes','Aide','Menu','Sauver','Sauvegardé. Quitter la page met le jeu en pause.','Sauvegarde indisponible. Vous pouvez continuer à jouer.','Recommencer','Recommencer avec la même graine et remplacer la sauvegarde.','Repartir','Fermer','Entrer dans la vallée','Continuer','Choix : {name}','Choisissez une carte, puis une autre pile.','Cette combinaison ne correspond à aucune recette. Consultez le livre.','Ces cartes travaillent. Annulez d’abord leur tâche.','Cette histoire est terminée.','Cette carte n’est plus ici.','Touchez encore pour annuler le choix.','Emplacement libre','Séparer','Annuler la tâche','Répéter','Répétition : oui','Répétition : non','{name} · {n}s','Combat','Raid dans {n}s','Table {n}/{total}','Précédent','Suivant','Le projet du phare','Avant la fin du jour 12 : un phare, au moins 3 habitants et aucun ennemi.','Aujourd’hui : {name}','Accompli','En cours','Une vallée, carte après carte','Glissez une carte sur une autre, ou sélectionnez-la puis touchez sa cible. Les habitants travaillent sur la forêt, la prairie, la carrière ou la rivière.','Empilez les matériaux, puis ajoutez un habitant. Le travail consomme les matériaux et rend les personnes et les installations. Le livre contient les 33 recettes.','Un jour dure 120 secondes. Chaque personne mange 2 vivres la nuit, ou 3 aux jours 5 et 9. Une pénurie blesse tout le monde ; un bon repas rend 1 point de santé.','Des ennemis arrivent aux jours 4, 7, 10 et 12. Empilez jusqu’à 3 personnes sur un ennemi. Fabriquez des lances pour former des gardes et restaurez le phare avant le jour 12.','Vous pouvez placer les cartes en pause. Changez de page avec une carte sélectionnée, puis touchez la cible.','Les matériaux sont consommés ; les personnes et installations sont gardées. Ajoutez la personne en dernier.','Utilisé pour : {names}','Nécessaire','Production','Gardé','Consommé','{n} secondes','Toute personne','Santé {hp}/{max} · Attaque {atk}','Vivres +{n}','{n} cartes dans cette pile','Nuit {n}','{eaten} vivres mangés, pour {need} requis. Les personnes rassasiées récupèrent 1 point de santé.','Il manque {n} vivres. Tout le monde perd {damage} points de santé.','Objectif du jour accompli','Objectif non accompli. L’histoire continue.','Récompense : {items}','Jour suivant','La vallée retrouve sa lumière','Le phare brille à nouveau. Au moins trois habitants ont survécu aux douze jours ensemble.','Cette page se termine','Personne n’a survécu dans la vallée.','La douzième nuit est arrivée avant la réparation du phare.','Il faut au moins trois personnes pour veiller sur le phare.','Des ennemis restent à la fin du douzième jour.','Continuer en mode libre','Continuez à bâtir. Les ennemis reviennent tous les trois jours.','Sauvegarde endommagée. Une nouvelle vallée a été créée.','Graine {n}','Empilez jusqu’à trois personnes sur un ennemi. Gardes et éclaireurs encaissent en premier.','Touchez une autre pile pour combiner ou séparez la carte choisie.','La collecte peut se répéter. Annuler rend tous les matériaux.','Aucun','Journal de la vallée','Voir les cartes','Nuit froide : 3 vivres par personne','Trois voyageurs ont atteint la vallée.','Terminé : {recipe}','Une grotte et un cristal ont été découverts dans les ruines.','L’expédition a attiré un loup !','Ennemi vaincu : {type}.','Un {type} a attaqué le village !','Le village a mangé {amount} vivres.','Il manquait {amount} vivres.','{count} ennemis sont entrés dans la vallée.','Plus de lits. Bâtissez une chaumière, puis réempilez les cartes.','Personne · Travaille et combat. Mange chaque nuit.','Lieu · Ajoutez une personne pour récolter ou explorer.','Nourriture · Les piles inactives fournissent automatiquement le repas du soir.','Matériau · À empiler selon une recette. Consommé uniquement à la fin.','Outil · Sert à former, soigner ou restaurer le phare.','Installation · Conservée après le travail. Chaumière : +2 lits (9 personnes maximum). Palissade : −1 dégât. Tours : +1 attaque chacune (maximum +2).','Ennemi · Attaque toutes les 10 secondes après le décompte. Ajoutez des personnes pour combattre.'
    ],
    quests:['Récolter 2 bois et 2 pierres','Construire un établi','Créer un potager','Vaincre le premier ennemi','Construire une chaumière','Construire un four','Former un garde','Fondre 2 fers','Explorer trois fois','Bâtir une palissade ou une tour','Polir une lentille','Restaurer le phare et défendre la vallée'],
    chapters:['Un coin près de l’eau','La forme du bois','La promesse des graines','Un visiteur des bois','Une lueur à la fenêtre','Le feu et le pain','La garde de nuit','Des étoiles dans la pierre','Vers les collines','À l’abri du vent','Rassembler la lumière','L’aube de la vallée']
  },
  de:{
    cards:'Bewohner|Wache|Waldläufer|Wiese|Wald|Steinbruch|Fluss|Ruinen|Höhle|Beeren|Fisch|Brot|Eintopf|Saatgut|Fasern|Holz|Stein|Lehm|Erz|Karte|Kräuter|Kristall|Getreide|Mehl|Holzkohle|Eisen|Bretter|Ziegel|Seil|Speer|Bogen|Verband|Linse|Werkbank|Garten|Mühle|Ofen|Schmelze|Hütte|Palisade|Wachturm|Leuchtfeuer|Wolf|Plünderer|Nebelgeist',
    recipes:'Sammeln|Holz schlagen|Steine abbauen|Angeln|Ruinen erkunden|Höhle abbauen|Kartenexpedition|Werkbank bauen|Bretter sägen|Seil flechten|Garten anlegen|Getreide anbauen|Mühle bauen|Mehl mahlen|Ofen bauen|Brot backen|Eintopf kochen|Ziegel brennen|Holzkohle brennen|Schmelze bauen|Eisen schmelzen|Hütte bauen|Bewohner aufnehmen|Speer herstellen|Wache ausbilden|Bogen herstellen|Waldläufer ausbilden|Palisade bauen|Wachturm bauen|Verbände herstellen|Heilen|Linse schleifen|Leuchtfeuer erneuern',
    ui:[
      'Kartensiedlung','Ein Tagebuch am Fluss','Tag {n}','Freies Spiel · Tag {n}','Menschen {n}/{cap}','Nahrung {n}/{need}','Pause','Weiter','Rezepte','Spielhilfe','Menü','Speichern','Gespeichert. Beim Verlassen pausiert das Spiel.','Speichern ist nicht verfügbar. Du kannst weiterspielen.','Neustart','Mit demselben Startwert neu beginnen und den Spielstand ersetzen.','Neu beginnen','Schließen','Ins Tal ziehen','Fortsetzen','Gewählt: {name}','Wähle eine Karte und dann einen anderen Stapel.','Diese Karten passen zu keinem Rezept. Sieh im Rezeptbuch nach.','Diese Karten arbeiten. Brich zuerst ihre Arbeit ab.','Diese Geschichte ist beendet.','Diese Karte ist nicht mehr hier.','Erneutes Antippen hebt die Auswahl auf.','Freier Platz','Eine ablegen','Arbeit abbrechen','Wiederholen','Wiederholung: an','Wiederholung: aus','{name} · {n}s','Kampf','Angriff in {n}s','Tisch {n}/{total}','Zurück','Weiter','Das Leuchtfeuer','Bis Ende von Tag 12: ein Leuchtfeuer, mindestens 3 Menschen und keine Feinde.','Heute: {name}','Erfüllt','In Arbeit','Ein Tal entsteht, Karte für Karte','Ziehe eine Karte auf eine andere oder wähle sie und tippe das Ziel an. Menschen arbeiten auf Wald, Wiese, Steinbruch und Fluss.','Staple zuerst Materialien und zuletzt einen Menschen. Fertige Arbeiten verbrauchen Materialien; Menschen und Anlagen bleiben. Alle 33 Rezepte stehen im Buch.','Ein Tag dauert 120 Sekunden. Pro Person werden nachts 2 Nahrung benötigt, an Tag 5 und 9 jeweils 3. Mangel verletzt alle; eine volle Mahlzeit heilt 1 Lebenspunkt.','An Tag 4, 7, 10 und 12 kommen Feinde. Staple bis zu 3 Menschen auf einen Feind. Bilde mit Speeren Wachen aus und erneuere bis Tag 12 das Leuchtfeuer.','Auch in der Pause kannst du Karten ordnen. Wechsle mit gewählter Karte die Tischseite und tippe dann das Ziel an.','Materialien werden verbraucht; Menschen und Anlagen bleiben. Lege den Menschen zuletzt dazu.','Verwendung: {names}','Benötigt','Erzeugt','Bleibt','Verbrauch','{n} Sekunden','Beliebige Person','Leben {hp}/{max} · Angriff {atk}','Nahrung +{n}','{n} Karten im Stapel','Nacht {n}','{eaten} Nahrung gegessen, {need} benötigt. Satte Menschen heilen 1 Lebenspunkt.','Es fehlen {n} Nahrung. Alle verlieren {damage} Lebenspunkte.','Tagesziel erfüllt','Tagesziel offen. Die Geschichte geht weiter.','Belohnung: {items}','Nächster Tag','Licht kehrt ins Tal zurück','Das Leuchtfeuer strahlt wieder. Mindestens drei Menschen haben zwölf Tage gemeinsam überlebt.','Diese Seite endet hier','Im Tal hat niemand überlebt.','Die zwölfte Nacht kam, bevor das Leuchtfeuer fertig war.','Das Leuchtfeuer braucht mindestens drei Menschen.','Am Ende des zwölften Tages sind noch Feinde im Tal.','Im freien Modus weiter','Baue weiter. Alle drei Tage kommen neue Feinde.','Der Spielstand war beschädigt. Ein neues Tal wurde sicher angelegt.','Startwert {n}','Bis zu drei Menschen auf einen Feind stapeln. Wachen und Waldläufer nehmen zuerst Schaden.','Tippe einen anderen Stapel an oder lege die gewählte Karte einzeln ab.','Sammelarbeiten können sich wiederholen. Abbrechen gibt alle Materialien zurück.','Keine','Talchronik','Karten ansehen','Kalte Nacht: 3 Nahrung pro Person','Drei Reisende erreichten das Tal.','Fertig: {recipe}','In den Ruinen wurden eine Höhle und ein Kristall entdeckt.','Die Expedition hat einen Wolf angelockt!','Besiegt: {type}.','Ein {type} hat das Dorf angegriffen!','Das Dorf verbrauchte {amount} Nahrung.','Dem Dorf fehlten {amount} Nahrung.','{count} Feinde sind im Tal.','Keine freien Betten. Baue eine Hütte und staple die Karten erneut.','Person · Arbeitet und kämpft. Braucht jede Nacht Nahrung.','Ort · Lege eine Person darauf, um zu sammeln oder zu erkunden.','Nahrung · Essen in ruhenden Stapeln wird nachts automatisch verbraucht.','Material · Nach Rezept stapeln. Wird erst bei Fertigstellung verbraucht.','Werkzeug · Für Ausbildung, Heilung oder das Leuchtfeuer.','Anlage · Bleibt erhalten. Hütten: +2 Betten (höchstens 9 Menschen). Palisade: −1 Schaden. Türme: je +1 Gruppenangriff (höchstens +2).','Feind · Greift nach Ablauf des Zählers alle 10 Sekunden an. Staple Menschen darauf, um zu kämpfen.'
    ],
    quests:['2 Holz und 2 Stein sammeln','Eine Werkbank bauen','Einen Garten anlegen','Den ersten Feind besiegen','Eine Hütte bauen','Einen Ofen bauen','Eine Wache ausbilden','2 Eisen schmelzen','Dreimal erkunden','Palisade oder Wachturm bauen','Eine Linse schleifen','Leuchtfeuer erneuern und das Tal verteidigen'],
    chapters:['Ein Platz am Fluss','Die Form des Holzes','Das Versprechen der Saat','Besuch aus dem Wald','Ein Licht im Fenster','Feuer und Brot','Die Nachtwache','Sterne im Stein','Wege zu fernen Hügeln','Schutz vor dem Wind','Das Licht sammeln','Morgendämmerung im Tal']
  },
  es:{
    cards:'Habitante|Guardia|Explorador|Pradera|Bosque|Cantera|Río|Ruinas|Cueva|Bayas|Pescado|Pan|Estofado|Semillas|Fibra|Madera|Piedra|Arcilla|Mineral|Mapa|Hierbas|Cristal|Grano|Harina|Carbón|Hierro|Tablas|Ladrillos|Cuerda|Lanza|Arco|Venda|Lente|Banco de trabajo|Huerto|Molino|Horno|Fundición|Cabaña|Empalizada|Atalaya|Faro|Lobo|Saqueador|Ser de niebla',
    recipes:'Recolectar|Talar|Extraer piedra|Pescar|Explorar ruinas|Minar la cueva|Expedición con mapa|Construir banco|Serrar tablas|Trenzar cuerda|Crear huerto|Cultivar|Construir molino|Moler harina|Construir horno|Hornear pan|Cocinar estofado|Cocer ladrillos|Hacer carbón|Construir fundición|Fundir hierro|Construir cabaña|Recibir habitante|Hacer lanza|Entrenar guardia|Hacer arco|Entrenar explorador|Construir empalizada|Construir atalaya|Hacer vendas|Curar|Pulir lente|Restaurar faro',
    ui:[
      'Aldea de cartas','Un cuaderno junto al río','Día {n}','Libre · Día {n}','Población {n}/{cap}','Comida {n}/{need}','Pausa','Continuar','Recetas','Cómo jugar','Menú','Guardar','Guardado. Salir de la página pausa la partida.','No se puede guardar. Puedes seguir jugando.','Reiniciar','Empezar con la misma semilla y reemplazar la partida guardada.','Empezar de nuevo','Cerrar','Entrar al valle','Continuar partida','Selección: {name}','Elige una carta y luego otra pila.','Esta combinación no corresponde a una receta. Consulta el libro.','Estas cartas están trabajando. Cancela primero su tarea.','Esta historia ha terminado.','Esa carta ya no está aquí.','Toca de nuevo para quitar la selección.','Espacio libre','Separar una','Cancelar tarea','Repetir','Repetición: sí','Repetición: no','{name} · {n}s','Combate','Ataque en {n}s','Mesa {n}/{total}','Anterior','Siguiente','El plan del faro','Antes del final del día 12: un faro, al menos 3 personas y ningún enemigo.','Hoy: {name}','Completado','En curso','Un valle, carta a carta','Arrastra una carta sobre otra, o selecciónala y toca el destino. Las personas trabajan sobre el bosque, la pradera, la cantera o el río.','Apila primero materiales y añade al final una persona. Las tareas consumen materiales y devuelven personas e instalaciones. El libro contiene las 33 recetas.','Un día dura 120 segundos. Cada persona come 2 de comida de noche, o 3 los días 5 y 9. La escasez hiere a todos; una comida completa cura 1 de salud.','Llegan enemigos los días 4, 7, 10 y 12. Apila hasta 3 personas sobre un enemigo. Haz lanzas para entrenar guardias y restaura el faro antes del día 12.','Puedes colocar cartas en pausa. Cambia de página con una carta seleccionada y luego toca su destino.','Los materiales se consumen; personas e instalaciones se conservan. Añade la persona al final.','Se usa en: {names}','Necesita','Produce','Conservar','Consumir','{n} segundos','Cualquier persona','Salud {hp}/{max} · Ataque {atk}','Comida +{n}','{n} cartas en esta pila','Noche {n}','Comida consumida: {eaten}; necesaria: {need}. Las personas saciadas recuperan 1 de salud.','Faltan {n} de comida. Todos pierden {damage} de salud.','Objetivo diario completado','Objetivo diario pendiente. La historia continúa.','Premio: {items}','Día siguiente','La luz vuelve al valle','El faro vuelve a brillar. Al menos tres personas han sobrevivido juntas los doce días.','Esta página termina aquí','Nadie ha sobrevivido en el valle.','Llegó la duodécima noche antes de reparar el faro.','El faro necesita al menos tres personas para cuidarlo.','Quedan enemigos al final del duodécimo día.','Seguir en modo libre','Sigue construyendo. Los enemigos vuelven cada tres días.','La partida estaba dañada. Se ha creado un valle nuevo.','Semilla {n}','Apila hasta tres personas sobre un enemigo. Guardias y exploradores reciben los golpes primero.','Toca otra pila para combinar o separa la carta elegida.','La recolección se puede repetir. Cancelar devuelve todos los materiales.','Ninguno','Diario del valle','Ver cartas','Noche fría: 3 de comida por persona','Tres viajeros llegaron al valle.','Terminado: {recipe}','Se encontró una cueva y un cristal en las ruinas.','¡La expedición atrajo a un lobo!','Derrotado: {type}.','¡Un {type} atacó la aldea!','La aldea consumió {amount} de comida.','Faltaron {amount} de comida.','{count} enemigos entraron en el valle.','No quedan camas. Construye una cabaña y vuelve a apilar las cartas.','Persona · Trabaja y lucha. Necesita comida cada noche.','Lugar · Añade una persona para recolectar o explorar.','Comida · La comida de pilas inactivas se consume por la noche.','Material · Se apila según una receta y se consume al completarla.','Herramienta · Para entrenar, curar o restaurar el faro.','Instalación · Se conserva. Cabañas: +2 camas (máximo 9 personas). Empalizada: −1 daño. Atalayas: +1 ataque por torre (máximo +2).','Enemigo · Ataca cada 10 segundos tras la cuenta atrás. Apila personas para luchar.'
    ],
    quests:['Reunir 2 maderas y 2 piedras','Construir un banco de trabajo','Crear un huerto','Derrotar al primer enemigo','Construir una cabaña','Construir un horno','Entrenar un guardia','Fundir 2 hierros','Explorar tres veces','Construir empalizada o atalaya','Pulir una lente','Restaurar el faro y defender el valle'],
    chapters:['Un lugar junto al río','La forma de la madera','La promesa de las semillas','Una visita del bosque','Luz en la ventana','Fuego y pan','La guardia nocturna','Estrellas en la piedra','Caminos a las colinas','A salvo del viento','Reunir la luz','El amanecer del valle']
  },
  'pt-BR':{
    cards:'Morador|Guarda|Patrulheiro|Prado|Floresta|Pedreira|Rio|Ruínas|Caverna|Frutas|Peixe|Pão|Ensopado|Sementes|Fibra|Madeira|Pedra|Argila|Minério|Mapa|Ervas|Cristal|Grão|Farinha|Carvão|Ferro|Tábuas|Tijolos|Corda|Lança|Arco|Bandagem|Lente|Bancada|Horta|Moinho|Forno|Fundição|Cabana|Paliçada|Torre de vigia|Farol|Lobo|Saqueador|Ser da névoa',
    recipes:'Coletar|Cortar madeira|Extrair pedra|Pescar|Explorar ruínas|Minerar caverna|Expedição com mapa|Construir bancada|Serrar tábuas|Trançar corda|Criar horta|Cultivar|Construir moinho|Moer farinha|Construir forno|Assar pão|Cozinhar ensopado|Queimar tijolos|Fazer carvão|Construir fundição|Fundir ferro|Construir cabana|Receber morador|Fazer lança|Treinar guarda|Fazer arco|Treinar patrulheiro|Construir paliçada|Construir torre|Fazer bandagens|Curar|Polir lente|Restaurar farol',
    ui:[
      'Aldeia de cartas','Um caderno à beira do rio','Dia {n}','Livre · Dia {n}','Pessoas {n}/{cap}','Comida {n}/{need}','Pausar','Continuar','Receitas','Como jogar','Menu','Salvar','Salvo. Sair da página pausa o jogo.','Não foi possível salvar. Você pode continuar jogando.','Reiniciar','Recomeçar com a mesma semente e substituir a partida salva.','Começar de novo','Fechar','Entrar no vale','Continuar partida','Seleção: {name}','Escolha uma carta e depois outra pilha.','Essa combinação não corresponde a uma receita. Consulte o livro.','Essas cartas estão trabalhando. Cancele a tarefa primeiro.','Esta história terminou.','Essa carta não está mais aqui.','Toque novamente para limpar a seleção.','Espaço livre','Separar uma','Cancelar tarefa','Repetir','Repetir: sim','Repetir: não','{name} · {n}s','Combate','Ataque em {n}s','Mesa {n}/{total}','Anterior','Próxima','O plano do farol','Até o fim do dia 12: um farol, pelo menos 3 pessoas e nenhum inimigo.','Hoje: {name}','Concluído','Em andamento','Um vale, carta por carta','Arraste uma carta sobre outra ou selecione e toque no destino. Pessoas trabalham quando colocadas sobre floresta, prado, pedreira ou rio.','Empilhe materiais primeiro e uma pessoa por último. As tarefas consomem materiais e devolvem pessoas e instalações. O livro traz todas as 33 receitas.','Um dia dura 120 segundos. Cada pessoa come 2 de comida à noite, ou 3 nos dias 5 e 9. A falta de comida machuca todos; uma refeição completa cura 1 de vida.','Inimigos chegam nos dias 4, 7, 10 e 12. Coloque até 3 pessoas sobre um inimigo. Faça lanças para treinar guardas e restaure o farol até o dia 12.','Você pode organizar cartas durante a pausa. Mude de página com uma carta selecionada e depois toque no destino.','Materiais são consumidos; pessoas e instalações são mantidas. Adicione a pessoa por último.','Usado em: {names}','Precisa','Produz','Manter','Consumir','{n} segundos','Qualquer pessoa','Vida {hp}/{max} · Ataque {atk}','Comida +{n}','{n} cartas nesta pilha','Noite {n}','Consumiu {eaten} de comida; precisava de {need}. Pessoas satisfeitas recuperam 1 de vida.','Faltam {n} de comida. Todos perdem {damage} de vida.','Meta diária concluída','Meta diária pendente. A história continua.','Prêmio: {items}','Próximo dia','A luz voltou ao vale','O farol brilha outra vez. Pelo menos três pessoas sobreviveram juntas aos doze dias.','Esta página termina aqui','Ninguém sobreviveu no vale.','A décima segunda noite chegou antes do conserto do farol.','O farol precisa de pelo menos três pessoas.','Ainda há inimigos no fim do décimo segundo dia.','Continuar no modo livre','Continue construindo. Inimigos voltam a cada três dias.','O arquivo estava danificado. Um novo vale foi criado com segurança.','Semente {n}','Coloque até três pessoas sobre um inimigo. Guardas e patrulheiros recebem os golpes primeiro.','Toque em outra pilha para combinar ou separe a carta escolhida.','Coletas podem se repetir. Cancelar devolve todos os materiais.','Nenhum','Diário do vale','Ver cartas','Noite fria: 3 de comida por pessoa','Três viajantes chegaram ao vale.','Concluído: {recipe}','Uma caverna e um cristal foram encontrados nas ruínas.','A expedição atraiu um lobo!','Derrotado: {type}.','Um {type} atacou a aldeia!','A aldeia comeu {amount} de comida.','Faltaram {amount} de comida.','{count} inimigos entraram no vale.','Não há camas livres. Construa uma cabana e empilhe as cartas de novo.','Pessoa · Trabalha e luta. Precisa de comida toda noite.','Local · Coloque uma pessoa para coletar ou explorar.','Comida · Alimentos em pilhas paradas são consumidos à noite.','Material · Empilhe conforme a receita. Consumido apenas ao concluir.','Ferramenta · Usada para treinar, curar ou restaurar o farol.','Instalação · Mantida após o trabalho. Cabanas: +2 camas (máximo 9 pessoas). Paliçada: −1 dano. Torres: +1 ataque cada (máximo +2).','Inimigo · Ataca a cada 10 segundos após a contagem. Coloque pessoas para combater.'
    ],
    quests:['Coletar 2 madeiras e 2 pedras','Construir uma bancada','Criar uma horta','Derrotar o primeiro inimigo','Construir uma cabana','Construir um forno','Treinar um guarda','Fundir 2 ferros','Explorar três vezes','Construir paliçada ou torre','Polir uma lente','Restaurar o farol e defender o vale'],
    chapters:['Um lugar junto ao rio','A forma da madeira','A promessa das sementes','Uma visita da floresta','Uma luz na janela','Fogo e pão','A vigia noturna','Estrelas na pedra','Caminhos às colinas','Abrigo do vento','Reunindo a luz','O amanhecer do vale']
  },
  "vi": {
      "cards": "Dân làng|Lính gác|Du hiệp|Đồng cỏ|Rừng|Mỏ đá|Sông|Tàn tích|Hang mỏ|Quả mọng|Cá|Bánh mì|Súp|Hạt giống|Sợi|Gỗ|Đá|Đất sét|Quặng|Bản đồ|Thảo dược|Pha lê|Ngũ cốc|Bột mì|Than củi|Thỏi sắt|Ván gỗ|Gạch|Dây thừng|Giáo|Cung|Băng gạc|Thấu kính|Bàn chế tác|Vườn rau|Cối xay|Lò nướng|Lò luyện|Nhà nhỏ|Rào gỗ|Tháp canh|Hải đăng|Sói|Kẻ cướp|Bóng sương",
      "recipes": "Hái lượm|Đốn gỗ|Khai thác đá|Đánh cá|Tìm trong tàn tích|Đào quặng|Thám hiểm theo bản đồ|Làm bàn chế tác|Xẻ ván|Bện dây|Lập vườn rau|Trồng ngũ cốc|Xây cối xay|Xay bột|Xây lò nướng|Nướng bánh mì|Nấu súp|Nung gạch|Đốt than củi|Xây lò luyện|Luyện sắt|Dựng nhà nhỏ|Đón dân mới|Làm giáo|Huấn luyện lính gác|Làm cung|Huấn luyện du hiệp|Dựng rào gỗ|Xây tháp canh|Làm băng gạc|Băng bó|Mài thấu kính|Sửa hải đăng",
      "ui": [
        "Làng thẻ bài", "Nhật ký thung lũng", "Ngày {n}", "Chơi tự do · Ngày {n}", "Dân {n}/{cap}", "Lương {n}/{need}", "Tạm dừng", "Tiếp tục", "Công thức",
        "Cách chơi", "Menu", "Lưu", "Đã lưu. Rời trang sẽ tự tạm dừng.", "Không lưu được · Vẫn có thể chơi", "Chơi lại", "Chơi lại với cùng mã, thay tiến độ hiện tại.",
        "Bắt đầu lại", "Đóng", "Vào thung lũng", "Tiếp tục", "Đã chọn: {name}", "Chọn thẻ rồi chạm chồng đích.", "Không ghép được những thẻ này. Xem sổ công thức.",
        "Thẻ đang bận. Hủy việc trước.", "Ván này đã kết thúc.", "Thẻ không còn ở đây.", "Chạm lần nữa để bỏ chọn.",
        "Ô trống", "Tách một thẻ", "Hủy việc", "Lặp lại", "Lặp · Bật", "Lặp · Tắt", "{name} · {n} giây", "Trận chiến", "Địch đến sau {n} giây",
        "Bàn {n}/{total}", "Trước", "Tiếp", "Kế hoạch hải đăng", "Trước khi hết ngày 12, có 1 hải đăng, ít nhất 3 dân và không còn địch.", "Hôm nay: {name}",
        "Đã xong", "Đang tiến hành", "Dựng thung lũng từng thẻ một", "Kéo thẻ lên thẻ khác hoặc chạm chọn rồi chạm đích. Đặt dân lên rừng, đồng cỏ, mỏ đá hay sông để làm việc.",
        "Xếp vật liệu trước, người sau cùng. Khi làm xong, vật liệu bị dùng hết, người và công trình trở lại bàn. Sổ có đủ 33 công thức.",
        "Mỗi ngày 120 giây. Đêm đến mỗi người ăn 2 điểm lương, ngày 5 và 9 cần 3. Thiếu lương, mọi người mất máu. Ăn đủ hồi 1 máu.",
        "Địch tấn công ngày 4, 7, 10 và 12. Xếp tối đa 3 người lên địch để chiến đấu. Làm giáo để luyện lính gác và sửa hải đăng trước ngày 12.",
        "Có thể xếp thẻ khi tạm dừng. Để chuyển trang, chọn thẻ, lật trang rồi chạm đích.", "Vật liệu bị dùng hết. Người và công trình được giữ lại. Xếp vật liệu trước, người sau cùng.",
        "Dùng cho · {names}", "Cần", "Tạo ra", "Giữ lại", "Dùng hết", "{n} giây", "Người bất kỳ", "Máu {hp}/{max} · Công {atk}", "Lương +{n}", "Chồng có {n} thẻ",
        "Đêm {n}", "Đã dùng {eaten} điểm lương, cần {need}. Ăn đủ hồi 1 máu.", "Thiếu {n} điểm lương, mọi người mất {damage} máu.", "Đạt mục tiêu hôm nay",
        "Chưa đạt mục tiêu hôm nay. Vẫn chơi tiếp được.", "Phần thưởng: {items}", "Sang ngày mới", "Thung lũng bừng sáng", "Hải đăng lại chiếu sáng thung lũng. Bạn và ít nhất ba người dân đã giữ làng suốt mười hai ngày.",
        "Trang này tạm khép", "Làng không còn ai sống sót.", "Đêm 12 đã tới, hải đăng vẫn chưa sửa xong.", "Cần ít nhất 3 người để bảo vệ hải đăng.",
        "Đêm 12, trong thung lũng vẫn còn địch.", "Chơi tự do", "Tiếp tục xây. Cứ ba ngày địch lại đến.", "Bản lưu hỏng. Đã tạo làng mới.",
        "Mã {n}", "Xếp tối đa 3 người lên địch. Lính gác và du hiệp chịu đòn trước.", "Chạm chồng khác để ghép hoặc tách thẻ đã chọn.",
        "Có thể lặp việc thu thập. Hủy việc hoàn trả đủ vật liệu.", "Không có", "Nhật ký thung lũng", "Xem thẻ", "Đêm lạnh · Mỗi người cần 3 điểm lương",
        "Ba lữ khách đến thung lũng.", "Hoàn thành: {recipe}", "Đã tìm thấy hang mỏ và pha lê ở tàn tích.", "Chuyến thám hiểm thu hút sói!",
        "Đẩy lui · {type}.", "Địch tập kích · {type}!", "Đêm dùng {amount} điểm lương.", "Đêm thiếu {amount} điểm lương.", "{count} địch vào thung lũng.",
        "Thiếu giường. Xây nhà nhỏ rồi xếp thẻ lại.", "Người · Làm việc và chiến đấu, đêm cần lương.", "Địa điểm · Đặt người lên để thu thập hoặc khám phá.",
        "Thức ăn · Đêm tự dùng thức ăn trong các chồng rảnh.", "Vật liệu · Xếp theo công thức. Chỉ tiêu hao khi xong.", "Công cụ · Dùng để luyện tập, hồi máu hoặc sửa hải đăng.",
        "Công trình · Không mất khi sản xuất. Nhà nhỏ thêm 2 giường, dân tối đa 9. Rào gỗ giảm 1 sát thương. Mỗi tháp thêm 1 công cho đội, tối đa +2.",
        "Địch · Hết đếm ngược, cứ 10 giây đánh một lần. Xếp người lên để chiến đấu."
      ],
      "quests": [
        "Lấy 2 gỗ và 2 đá", "Làm bàn chế tác", "Lập vườn rau", "Đánh lui địch đầu tiên", "Dựng nhà nhỏ", "Xây lò nướng", "Huấn luyện 1 lính gác",
        "Luyện 2 thỏi sắt", "Thám hiểm 3 lần", "Dựng rào gỗ hoặc tháp canh", "Mài thấu kính", "Sửa hải đăng và giữ thung lũng"
      ],
      "chapters": ["Một nơi bên sông","Dáng gỗ","Lời hứa của hạt mầm","Khách từ rừng","Đèn bên cửa sổ","Lửa lò và hương bánh","Người gác đêm","Sao trong đá","Đường lên núi xa","Chắn gió","Tập hợp ánh sáng","Buổi sáng trong thung lũng"]
    },
  "tr": {
      "cards": "Köylü|Muhafız|İzci|Çayır|Orman|Taş ocağı|Nehir|Harabe|Maden|Orman meyvesi|Balık|Ekmek|Yahni|Tohum|Lif|Odun|Taş|Kil|Cevher|Harita|Şifalı ot|Kristal|Tahıl|Un|Kömür|Demir külçesi|Tahta|Tuğla|Halat|Mızrak|Yay|Sargı|Mercek|Tezgâh|Bostan|Değirmen|Fırın|Dökümhane|Kulübe|Çit|Gözetleme kulesi|Fener|Kurt|Yağmacı|Sis gölgesi",
      "recipes": "Topla|Odun kes|Taş çıkar|Balık tut|Harabeyi ara|Madene gir|Harita seferi|Tezgâh yap|Tahta biç|Halat ör|Bostan aç|Tahıl yetiştir|Değirmen kur|Un öğüt|Fırın yap|Ekmek pişir|Yahni pişir|Tuğla pişir|Kömür yap|Dökümhane kur|Demir erit|Kulübe yap|Yeni köylüyü karşıla|Mızrak yap|Muhafız eğit|Yay yap|İzci eğit|Çit kur|Gözetleme kulesi yap|Sargı yap|Yarayı sar|Mercek parlat|Feneri onar",
      "ui": [
        "Kart köyü", "Vadi günlüğü", "{n}. gün", "Serbest oyun · {n}. gün", "Nüfus {n}/{cap}", "Erzak {n}/{need}", "Duraklat", "Devam et",
        "Tarifler", "Nasıl oynanır", "Menü", "Kaydet", "Kaydedildi. Sayfadan ayrılınca oyun duraklar.", "Kayıt yapılamıyor · Oyuna devam edebilirsin", "Baştan",
        "Aynı kodla başla ve mevcut ilerlemenin üzerine yaz.", "Baştan başla", "Kapat", "Vadiye gir", "Kayda devam", "Seçilmiş: {name}", "Kartı seç, sonra başka bir desteye dokun.",
        "Bu kartlarla tarif oluşmaz. Tariflere bak.", "Kartlar meşgul. Önce işi iptal et.", "Oyun sona erdi.", "Kart artık burada değil.",
        "Seçimi kaldırmak için tekrar dokun.", "Boş yer", "Bir kart ayır", "İşi iptal et", "Tekrarla", "Tekrar açık", "Tekrar kapalı", "{name} · {n} sn.", "Savaş", "Saldırıya {n} sn.",
        "Masa {n}/{total}", "Önceki", "İleri", "Fener planı", "12. gün bitmeden 1 fener, en az 3 kişi ve sıfır düşman.", "Bugün: {name}", "Tamamlandı", "Çalışmakta",
        "Vadiyi kart kart kur", "Kartı başka bir kartın üstüne sürükle veya önce kartı, sonra hedefi seç. Çalıştırmak için köylüyü orman, çayır, taş ocağı ya da nehre koy.",
        "Önce malzemeleri, en son kişiyi koy. İş bitince malzemeler harcanır, kişiler ve yapılar masaya döner. Kitapta 33 tarifin tümü var.",
        "Her gün 120 saniye. Geceleri kişi başı 2 erzak gerekir. 5. ve 9. günlerde 3 gerekir. Açlık herkese zarar verir. Tok olanlar 1 can yeniler.", "4, 7, 10 ve 12. gün saldırı olur. Savaş için düşmana en çok 3 kişi koy. Mızrak yapıp muhafız eğit. 12. günden önce feneri onar.",
        "Duraklamada da kartları düzenleyebilirsin. Kart seç, sayfa değiştir ve hedefe dokun.", "Malzemeler harcanır. Kişiler ve yapılar kalır. Önce malzemeleri, en son kişiyi koy.",
        "Kullanım · {names}", "Gerekli", "Ürün", "Kalır", "Harcanır", "{n} saniye", "Herhangi bir kişi", "Can {hp}/{max} · Saldırı {atk}", "Erzak +{n}", "Destede {n} kart",
        "Gece {n}", "Gereken {need}, yenilen {eaten}. Tok olanlar 1 can yeniler.", "{n} erzak eksik. Herkes {damage} can kaybetti.",
        "Günlük hedef tamam", "Günlük hedef eksik. Devam edebilirsin.", "Ödül: {items}", "Ertesi güne geç", "Vadi aydınlandı", "Fener vadiyi yine aydınlatıyor. En az üç kişiyle on iki gün dayandın.",
        "Bu sayfa şimdilik kapandı", "Köyde hayatta kalan yok.", "12. gece geldi, fener hâlâ bozuk.", "Feneri korumak için en az 3 kişi gerekir.",
        "12. gecede vadide hâlâ düşman var.", "Serbest devam et", "İnşaata devam et. Üç günde bir saldırı olur.",
        "Kayıt bozuk. Yeni köy oluşturuldu.", "Kod {n}", "Düşmana en çok 3 kişi koy. Önce muhafız ve izci hasar alır.",
        "Birleştirmek için başka desteye dokun veya seçili kartı ayır.", "Toplama işleri tekrarlanabilir. İptalde tüm malzemeler geri gelir.",
        "Hiçbiri", "Vadi kayıtları", "Kartı incele", "Soğuk gece · Kişi başı 3 erzak", "Vadiye üç yolcu geldi.", "Bitti: {recipe}", "Harabede maden ve kristal bulundu.",
        "Sefer kurdu buraya çekti!", "Püskürtüldü · {type}.", "Köye saldırı · {type}!", "Gece {amount} erzak harcandı.", "Gece {amount} erzak eksikti.", "Vadiye {count} düşman girdi.",
        "Yatak yetersiz. Kulübe yapıp kartları tekrar diz.", "Kişi · Çalışır, savaşır ve gece erzak yer.", "Yer · Toplamak veya keşfetmek için kişi koy.",
        "Yiyecek · Gece boşta duran destelerdeki yiyecekler otomatik tüketilir.", "Malzeme · Tarife göre diz. Yalnızca iş bitince harcanır.",
        "Araç · Eğitim, tedavi veya fener için kullanılır.", "Yapı · Üretimde kalır. Kulübe 2 yatak ekler, nüfus en çok 9. Çit hasarı 1 azaltır. Kule ekibe 1 saldırı ekler, en çok +2.",
        "Düşman · Sayaç bitince her 10 saniyede saldırır. Savaşmak için kişi koy."
      ],
      "quests": ["2 odun ve 2 taş topla","Tezgâh yap","Bostan aç","İlk düşmanı püskürt","Kulübe yap","Fırın yap","Bir muhafız eğit","2 külçe demir erit","3 kez keşfe çık","Çit veya gözetleme kulesi kur","Mercek parlat","Feneri onar ve vadiyi koru"],
      "chapters": ["Nehir kenarında bir yer","Ahşabın biçimi","Tohumun sözü","Ormandan gelen konuk","Penceredeki ışık","Fırın ve ekmek kokusu","Gece bekçisi","Taş içindeki yıldızlar","Uzak dağlara giden yol","Rüzgârdan korun","Işıkları toplayın","Vadide şafak"]
    },
  "id": {
      "cards": "Warga|Penjaga|Pengintai|Padang|Hutan|Tambang batu|Sungai|Reruntuhan|Gua|Beri|Ikan|Roti|Semur|Benih|Serat|Kayu|Batu|Tanah liat|Bijih|Peta|Herba|Kristal|Gandum|Tepung|Arang|Batang besi|Papan|Bata|Tali|Tombak|Busur|Perban|Lensa|Meja kerja|Kebun|Kincir|Oven|Pelebur|Pondok|Pagar|Menara jaga|Mercusuar|Serigala|Penjarah|Bayang kabut",
      "recipes": "Kumpulkan bahan|Tebang kayu|Tambang batu|Tangkap ikan|Telusuri reruntuhan|Tambang di gua|Ekspedisi dengan peta|Buat meja kerja|Gergaji papan|Pilin tali|Buka kebun|Tanam gandum|Bangun kincir|Giling tepung|Buat oven|Panggang roti|Masak semur|Bakar bata|Buat arang|Buat tungku pelebur|Lebur besi|Bangun pondok|Sambut warga baru|Buat tombak|Latih penjaga|Buat busur|Latih pengintai|Bangun pagar|Bangun menara jaga|Buat perban|Balut luka|Asah lensa|Perbaiki mercusuar",
      "ui": [
        "Desa Kartu", "Jurnal lembah", "Hari {n}", "Main bebas · Hari {n}", "Warga {n}/{cap}", "Pangan {n}/{need}", "Jeda", "Lanjutkan",
        "Resep", "Cara bermain", "Menu", "Simpan", "Tersimpan. Gim dijeda saat halaman ditinggalkan.", "Tak bisa menyimpan · Tetap bisa main",
        "Ulang", "Mulai ulang dengan kode yang sama dan timpa progres saat ini.", "Mulai lagi", "Tutup", "Masuk lembah", "Lanjutkan", "Dipilih: {name}",
        "Pilih kartu, lalu ketuk tumpukan lain.", "Kartu ini tidak cocok. Periksa buku resep.", "Kartu sedang dipakai. Batalkan pekerjaan dulu.",
        "Gim sudah selesai.", "Kartu sudah tidak di sini.", "Ketuk lagi untuk batal memilih.", "Ruang kosong", "Pisah satu kartu", "Batalkan kerja",
        "Ulangi", "Ulang aktif", "Ulang mati", "{name} · {n} dtk", "Pertempuran", "Serangan dalam {n} dtk", "Meja {n}/{total}", "Kembali", "Lanjut", "Proyek mercusuar",
        "Sebelum hari ke-12 berakhir, punya 1 mercusuar, minimal 3 warga, dan kalahkan semua musuh.", "Hari ini: {name}", "Selesai", "Dalam proses", "Bangun lembah kartu demi kartu",
        "Seret kartu ke kartu lain atau ketuk kartu lalu tujuannya. Tumpuk warga di hutan, padang, tambang batu, atau sungai untuk bekerja.",
        "Tumpuk bahan dulu, orang terakhir. Setelah selesai, bahan terpakai. Orang dan bangunan kembali ke meja. Buku berisi semua 33 resep.",
        "Sehari 120 detik. Tiap malam warga makan 2 pangan per orang, pada hari ke-5 dan 9 perlu 3. Kekurangan pangan melukai semua warga. Jika cukup, pulih 1 HP.",
        "Musuh datang hari ke-4, 7, 10, dan 12. Tumpuk hingga 3 orang pada musuh untuk bertarung. Buat tombak dan latih penjaga. Perbaiki mercusuar sebelum hari ke-12.",
        "Atur kartu saat jeda. Pilih kartu, pindah halaman meja, lalu ketuk tujuan.", "Bahan habis terpakai. Orang dan bangunan tetap ada. Tumpuk bahan dulu, orang terakhir.",
        "Untuk · {names}", "Perlu", "Hasil", "Tetap", "Habis", "{n} detik", "Siapa saja", "HP {hp}/{max} · Serang {atk}", "Pangan +{n}",
        "Isi tumpukan · {n}", "Malam {n}", "Terpakai {eaten} pangan, perlu {need}. Jika kenyang pulih 1 HP.", "Pangan kurang {n}. Tiap warga kehilangan {damage} HP.",
        "Target hari ini tercapai", "Target belum tercapai. Kamu bisa lanjut.", "Hadiah: {items}", "Sambut esok", "Lembah kembali terang", "Mercusuar kembali menerangi lembah. Kamu bertahan dua belas hari bersama sedikitnya tiga warga.",
        "Halaman ini ditutup dulu", "Tidak ada warga yang selamat.", "Malam ke-12 tiba, mercusuar belum diperbaiki.", "Perlu sedikitnya 3 warga untuk menjaga mercusuar.",
        "Musuh masih ada di lembah pada malam ke-12.", "Lanjut mode bebas", "Lanjut membangun. Musuh menyerang tiap tiga hari.", "Simpanan rusak. Desa baru dibuat.",
        "Kode {n}", "Tumpuk hingga 3 orang di musuh. Penjaga dan pengintai menerima serangan dulu.", "Ketuk tumpukan lain untuk menggabungkan atau pisahkan kartu terpilih.",
        "Pengumpulan bisa diulang. Membatalkan pekerjaan mengembalikan semua bahan.", "Tidak ada", "Catatan lembah", "Periksa kartu", "Malam dingin · Perlu 3 pangan per orang",
        "Tiga pelancong tiba di lembah.", "Selesai: {recipe}", "Gua dan kristal ditemukan di reruntuhan.", "Ekspedisi menarik serigala!", "Berhasil diusir · {type}.",
        "Desa diserang · {type}!", "Terpakai {amount} pangan malam ini.", "Malam ini kurang {amount} pangan.", "{count} musuh memasuki lembah.", "Tempat tidur kurang. Bangun pondok lalu susun ulang kartu.",
        "Orang · Bekerja dan bertarung, butuh pangan malam hari.", "Tempat · Tumpuk orang untuk mengumpulkan atau menjelajah.", "Makanan · Malam hari makanan di tumpukan yang bebas dimakan otomatis.",
        "Bahan · Susun sesuai resep. Terpakai hanya saat selesai.", "Alat · Untuk latihan, penyembuhan, atau proyek mercusuar.", "Bangunan · Tetap ada setelah produksi. Pondok menambah 2 ranjang, batas 9 warga. Pagar mengurangi 1 kerusakan. Menara menambah 1 serangan tim, maks. +2.",
        "Musuh · Setelah hitung mundur, menyerang tiap 10 detik. Tumpuk orang untuk bertarung."
      ],
      "quests": ["Kumpulkan 2 kayu dan 2 batu","Buat meja kerja","Buka kebun","Usir musuh pertama","Bangun pondok","Buat oven","Latih 1 penjaga","Lebur 2 batang besi","Jelajahi 3 kali","Bangun pagar atau menara jaga","Asah lensa","Perbaiki mercusuar dan jaga lembah"],
      "chapters": [
        "Tempat di tepi sungai", "Bentuk kayu", "Janji benih", "Tamu dari hutan", "Cahaya di jendela", "Api dan aroma roti", "Penjaga malam",
        "Bintang di dalam batu", "Jalur ke gunung jauh", "Berlindung dari angin", "Mengumpulkan cahaya", "Fajar di lembah"
      ]
    },
  "zh-TW": {
      "cards": "居民|守衛|遊俠|草甸|林地|採石場|河流|遺蹟|礦洞|漿果|鮮魚|麵包|燉湯|種子|纖維|木材|石料|黏土|礦石|地圖|草藥|水晶|穀物|麵粉|木炭|鐵錠|木板|磚塊|繩索|長矛|弓|繃帶|透鏡|工作臺|菜園|磨坊|烤爐|熔爐|小屋|木柵|瞭望塔|信標|野狼|掠奪者|霧影",
      "recipes": "採集|伐木|採石|捕魚|探查遺蹟|深入礦洞|地圖遠征|製作工作臺|鋸制木板|編繩|開墾菜園|種植|建造磨坊|磨粉|砌烤爐|烤麵包|燉湯|燒磚|燒炭|建造熔爐|冶鐵|搭建小屋|迎接新居民|製作長矛|訓練守衛|製作弓|訓練遊俠|搭建木柵|建造瞭望塔|製作繃帶|包紮|打磨透鏡|修復信標",
      "ui": [
        "卡片聚落", "河谷手記", "第 {n} 天", "自由 · 第 {n} 天", "人口 {n}/{cap}", "口糧 {n}/{need}", "暫停", "繼續", "配方簿", "玩法", "選單", "儲存", "已儲存；離開時會自動暫停。", "瀏覽器不允許儲存；本局仍可繼續。", "重開", "使用相同種子重新開始，覆蓋當前進度。",
        "重新開始", "關閉", "走進河谷", "繼續存檔", "已選：{name}", "點選卡片，再點另一疊卡。", "這些卡片不能組成配方。開啟配方簿看看。", "勞動中的卡片已被佔用；先取消勞動。", "本局已結束。", "卡片已不在這裡。", "再次點選可取消選擇。", "空位", "拆出一張", "取消勞動",
        "迴圈", "迴圈：開", "迴圈：關", "{name} · {n}秒", "交戰", "{n}秒後襲擊", "卡桌 {n}/{total}", "上一頁", "下一頁", "信標計劃", "第 12 天結束前：信標 ×1、人口 ≥3、清除所有敵人。", "今日：{name}", "已完成", "進行中",
        "一張一張，搭起河谷", "拖曳一張卡到另一張上，或先點選，再點目標。人物疊到林地、草甸、採石場和河流就會勞動。", "先疊材料，最後放人物。配方完成後會消耗材料，人物和設施回到卡桌。配方簿列出全部 33 個配方。", "每一天為 120 秒。夜晚每人吃 2 點口糧，第 5、9 天吃 3 點。不足的口糧會傷害所有居民；吃飽恢復 1 點體力。",
        "第 4、7、10、12 天有敵襲。把人物疊到敵人上交戰，可加入最多 3 人。先做長矛訓練守衛；第 12 天前修覆信標。", "暫停時也能安排卡片。卡桌可翻頁；選中卡片後翻頁，再點目標。", "材料標為消耗，人物與設施標為保留。請先疊材料，最後放人物。", "用途：{names}", "需要",
        "產出", "保留", "消耗", "{n} 秒", "任意人物", "體力 {hp}/{max} · 攻擊 {atk}", "口糧 +{n}", "這一疊有 {n} 張", "第 {n} 夜", "消耗 {eaten} 點口糧，需求 {need}。吃飽的人恢復 1 點體力。", "缺少 {n} 點口糧，所有居民失去 {damage} 點體力。",
        "今日目標達成", "今日目標未達成；仍可繼續。", "獎勵：{items}", "迎接明天", "河谷亮起來了", "信標重新照亮山谷。你帶著至少三位居民守過了十二天。", "這一頁暫時結束", "聚落裡已經沒有幸存的人物。", "第十二夜到來，信標尚未修好。", "信標需要至少三位居民守護。", "第十二夜仍有敵人留在河谷。",
        "繼續自由模式", "繼續建設；每三天還會迎來敵襲。", "存檔損壞，已安全建立新聚落。", "種子 {n}", "拖疊人物到敵人上。最多三人；守衛和遊俠優先承傷。", "點另一疊卡進行組合，或拆出選中的卡。", "採集任務可以迴圈；取消勞動會完整退回材料。", "無", "河谷記錄", "檢視卡片",
        "寒夜：每人需 3 點口糧", "三位旅人到達河谷。", "完成：{recipe}", "在遺蹟中發現了礦洞與水晶。", "遠征引來了野狼！", "擊退了{type}。", "{type}襲擊了聚落！", "夜晚消耗 {amount} 點口糧。", "夜晚缺少 {amount} 點口糧。", "有 {count} 個敵人進入河谷。",
        "小屋床位不足；建造小屋後重新疊卡。", "人物 · 可勞動和戰鬥，夜晚需要口糧。", "地點 · 疊上人物即可採集或探索。", "食物 · 空閒卡疊的食物會在夜晚自動結算。", "材料 · 按配方疊放；完成時才會消耗。", "工具 · 用於訓練、治療或信標計劃。", "設施 · 生產時保留。小屋增加 2 個床位（最多 9 人）；木柵減傷 1，瞭望塔增加隊伍攻擊 1（最多 2）。",
        "敵人 · 倒計時結束後每 10 秒攻擊一次；疊上人物迎戰。"
      ],
      "quests": ["採集 2 木材和 2 石料","製作工作臺","開墾菜園","擊退第一個敵人","搭建小屋","砌好烤爐","訓練一位守衛","冶煉 2 鐵錠","探索三次","建造木柵或瞭望塔","打磨透鏡","修復信標並守住河谷"],
      "chapters": ["落腳河岸","木頭的形狀","種子的約定","林間來客","一盞窗燈","爐火與面香","守夜的人","岩石裡的星光","遠山的路徑","把風擋在外面","聚攏微光","河谷的黎明"]
    },
  "ru": {
      "cards": "Житель|Страж|Следопыт|Луг|Лес|Карьер|Река|Руины|Шахта|Ягоды|Рыба|Хлеб|Рагу|Семена|Волокно|Древесина|Камень|Глина|Руда|Карта|Травы|Кристалл|Зерно|Мука|Уголь|Слиток|Доски|Кирпичи|Верёвка|Копьё|Лук|Бинт|Линза|Верстак|Огород|Мельница|Печь|Плавильня|Хижина|Частокол|Вышка|Маяк|Волк|Налётчик|Тень в тумане",
      "recipes": "Собрать припасы|Нарубить дров|Добыть камень|Ловить рыбу|Осмотреть руины|Добыть руду|Поход по карте|Сделать верстак|Напилить доски|Сплести верёвку|Разбить огород|Вырастить зерно|Построить мельницу|Смолоть муку|Сложить печь|Испечь хлеб|Сварить рагу|Обжечь кирпичи|Выжечь уголь|Построить плавильню|Выплавить железо|Построить хижину|Встретить нового жителя|Сделать копьё|Обучить стража|Сделать лук|Обучить следопыта|Поставить частокол|Построить вышку|Сделать бинт|Перевязать рану|Отшлифовать линзу|Починить маяк",
      "ui": [
        "Карточная деревня", "Дневник долины", "День {n}", "Свободная игра · День {n}", "Жители {n}/{cap}", "Еда {n}/{need}", "Пауза", "Дальше",
        "Рецепты", "Как играть", "Меню", "Сохранить", "Сохранено. При уходе со страницы игра приостановится.", "Без сохранения · Можно играть",
        "Заново", "Начать с тем же кодом и заменить текущий прогресс.", "Начать заново", "Закрыть", "В долину", "Продолжить",
        "Выбранные: {name}", "Выберите карту и нажмите на другую стопку.", "Нет рецепта для этих карт. Загляните в книгу рецептов.", "Карты заняты. Сначала отмените работу.",
        "Игра окончена.", "Карты здесь больше нет.", "Нажмите ещё раз для отмены выбора.", "Свободное место", "Отделить карту", "Отменить работу",
        "Повторение", "Повтор вкл.", "Повтор выкл.", "{name} · {n} с", "Битва", "До атаки {n} с", "Стол {n}/{total}", "Назад", "Далее",
        "План маяка", "К концу 12-го дня нужен 1 маяк, минимум 3 жителя и ни одного врага.", "Сегодня: {name}", "Готово", "В процессе", "Долина, карта за картой",
        "Перетащите карту на другую или по очереди нажмите на карту и цель. Положите жителя на лес, луг, карьер или реку, чтобы начать работу.", "Сначала сложите материалы, последним положите персонажа. При завершении материалы расходуются, люди и постройки возвращаются на стол. В книге все 33 рецепта.",
        "День длится 120 секунд. Ночью каждому нужно 2 еды, в дни 5 и 9 нужно 3. Нехватка еды ранит всех жителей. Сытые восстанавливают 1 здоровье.", "Атаки идут в дни 4, 7, 10 и 12. Для боя положите на врага до 3 персонажей. Сделайте копьё, обучите стража и почините маяк до 12-го дня.",
        "Карты можно раскладывать на паузе. Выберите карту, перелистните стол и нажмите на цель.", "Материалы расходуются, люди и постройки остаются. Сначала положите материалы, сверху — персонажа.",
        "Для рецептов · {names}", "Нужно", "Выход", "Остаётся", "Расход", "{n} с", "Любой персонаж", "Здоровье {hp}/{max} · Атака {atk}",
        "Еда +{n}", "Карт в стопке · {n}", "Ночь {n}", "Съедено {eaten}, требовалось {need}. Сытые восстановили 1 здоровье.",
        "Не хватило еды · {n}. Каждый потерял здоровья · {damage}.", "Цель дня достигнута", "Цель дня не достигнута. Можно продолжить.",
        "Награда: {items}", "К новому дню", "Долина озарилась светом", "Маяк снова освещает долину. Вы продержались двенадцать дней как минимум с тремя жителями.",
        "Страница закрыта", "В деревне не осталось выживших.", "Наступила 12-я ночь, а маяк не починен.", "Для защиты маяка нужно хотя бы 3 жителя.",
        "В 12-ю ночь в долине остались враги.", "Свободная игра", "Продолжайте строить. Враги нападают каждые три дня.",
        "Сохранение повреждено. Создана новая деревня.", "Код {n}", "Положите до 3 персонажей на врага. Первыми урон принимают стражи и следопыты.",
        "Нажмите на другую стопку для объединения или отделите выбранную карту.", "Сбор можно повторять. Отмена работы возвращает все материалы.",
        "Нет", "Журнал долины", "Осмотреть карту", "Холодная ночь · На каждого 3 еды", "Три путника пришли в долину.", "Завершено: {recipe}", "В руинах найдены шахта и кристалл.",
        "Экспедиция привлекла волка!", "Враг отбит · {type}.", "На деревню напали · {type}!", "Ночью съедено · {amount}.", "Нехватка еды ночью · {amount}.",
        "Врагов в долине · {count}.", "Не хватает мест. Постройте хижину и снова сложите карты.", "Персонаж · Работает и сражается, ночью нужна еда.",
        "Место · Положите персонажа для сбора или разведки.", "Еда · Ночью автоматически расходуется из свободных стопок.", "Материал · Сложите по рецепту. Расходуется только в конце.",
        "Инструмент · Для обучения, лечения или ремонта маяка.", "Постройка · Остаётся после работы. Хижина даёт 2 места, предел 9 жителей. Частокол снижает урон на 1. Вышка даёт +1 к атаке команды, максимум +2.",
        "Враг · После отсчёта атакует каждые 10 секунд. Положите на него персонажа для боя."
      ],
      "quests": [
        "Соберите 2 древесины и 2 камня", "Сделайте верстак", "Разбейте огород", "Отбейте первую атаку", "Постройте хижину", "Сложите печь", "Обучите стража",
        "Выплавьте 2 слитка железа", "Трижды исследуйте местность", "Постройте частокол или вышку", "Отшлифуйте линзу", "Почините маяк и защитите долину"
      ],
      "chapters": ["Место на берегу реки","Форма дерева","Обещание семян","Гость из леса","Свет в окне","Огонь и аромат хлеба","Ночной дозор","Звезды в камне","Путь в дальние горы","Укрытие от ветра","Собирая свет","Рассвет в долине"]
    },
  "it": {
      "cards": "Abitante|Guardia|Esploratore|Prato|Foresta|Cava|Fiume|Rovine|Grotta|Bacche|Pesce|Pane|Stufato|Semi|Fibra|Legno|Pietra|Argilla|Minerale|Mappa|Erbe|Cristallo|Grano|Farina|Carbone|Lingotto|Tavole|Mattoni|Corda|Lancia|Arco|Benda|Lente|Banco|Orto|Mulino|Forno|Fonderia|Capanna|Palizzata|Torre|Faro|Lupo|Predone|Ombra",
      "recipes": "Raccogli|Taglia legna|Estrai pietra|Pesca|Perlustra le rovine|Scava nella grotta|Segui la mappa|Crea il banco da lavoro|Sega le tavole|Intreccia la corda|Prepara un orto|Coltiva grano|Costruisci un mulino|Macina il grano|Costruisci un forno|Cuoci il pane|Prepara lo stufato|Cuoci i mattoni|Produci carbone|Costruisci una fonderia|Fondi il ferro|Costruisci una capanna|Accogli un abitante|Crea una lancia|Addestra una guardia|Crea un arco|Addestra un esploratore|Crea una palizzata|Costruisci una torre|Prepara una benda|Fascia la ferita|Leviga la lente|Ripara il faro",
      "ui": [
        "Villaggio di carte", "Diario della valle", "Giorno {n}", "Gioco libero · Giorno {n}", "Abitanti {n}/{cap}", "Cibo {n}/{need}", "Pausa", "Riprendi",
        "Ricette", "Come si gioca", "Menu", "Salva", "Salvato. Uscendo dalla pagina il gioco va in pausa.", "Salvataggio non disponibile · Puoi giocare",
        "Riavvia", "Ricomincia con lo stesso codice e sovrascrivi i progressi.", "Inizia di nuovo", "Chiudi", "Entra nella valle", "Riprendi",
        "Selezionato: {name} volte", "Scegli una carta, poi tocca un’altra pila.", "Nessuna ricetta con queste carte. Controlla il ricettario.",
        "Carte occupate. Prima annulla il lavoro.", "Partita conclusa.", "La carta non è più qui.", "Tocca di nuovo per deselezionare.",
        "Spazio libero", "Separa carta", "Annulla lavoro", "Ripeti", "Ripeti sì", "Ripeti no", "{name} · {n} s", "Battaglia", "Attacco tra {n} s",
        "Tavolo {n}/{total}", "Indietro", "Avanti", "Piano del faro", "Entro fine giorno 12 ottieni 1 faro, almeno 3 abitanti e sconfiggi tutti i nemici.", "Oggi: {name} visite",
        "Completato", "In corso di realizzazione", "Costruisci la valle carta dopo carta", "Trascina una carta sopra un’altra o tocca prima la carta e poi la destinazione. Metti un abitante su foresta, prato, cava o fiume per farlo lavorare.",
        "Impila prima i materiali e per ultimo il personaggio. A lavoro finito i materiali si consumano, persone ed edifici tornano sul tavolo. Il ricettario contiene tutte le 33 ricette.",
        "Un giorno dura 120 secondi. Ogni notte servono 2 cibo a persona, nei giorni 5 e 9 ne servono 3. La fame danneggia tutti. Chi mangia a sufficienza recupera 1 salute.",
        "Attacchi nei giorni 4, 7, 10 e 12. Metti fino a 3 persone su un nemico per combattere. Crea una lancia e addestra una guardia. Ripara il faro prima del giorno 12.",
        "Puoi sistemare le carte in pausa. Scegli una carta, cambia pagina del tavolo e tocca la destinazione.", "Materiali consumati, persone ed edifici conservati. Impila prima i materiali, poi il personaggio.",
        "Serve per · {names}", "Serve", "Produce", "Resta", "Consuma", "{n} secondi", "Qualsiasi personaggio", "Salute {hp}/{max} · Attacco {atk}", "Cibo +{n}",
        "Carte nella pila · {n}", "La notte {n}", "Cibo consumato {eaten}, necessario {need}. Chi ha mangiato recupera 1 salute.", "Mancano {n} cibo. Tutti perdono {damage} salute.",
        "Obiettivo del giorno raggiunto", "Obiettivo mancato. Puoi continuare.", "Numero di pagine: {items}", "Verso domani",
        "La valle si illumina", "Il faro illumina di nuovo la valle. Hai resistito per dodici giorni con almeno tre abitanti.", "La pagina si chiude",
        "Non ci sono superstiti nel villaggio.", "È la dodicesima notte e il faro non è riparato.", "Servono almeno 3 abitanti per difendere il faro.",
        "La dodicesima notte ci sono ancora nemici nella valle.", "Continua in libertà", "Continua a costruire. I nemici arrivano ogni tre giorni.",
        "Salvataggio danneggiato. Creato un nuovo villaggio.", "Codice {n}", "Metti fino a 3 persone sul nemico. Guardie ed esploratori subiscono i danni per primi.",
        "Tocca un’altra pila per combinare o separa la carta scelta.", "La raccolta si può ripetere. Annullando recuperi tutti i materiali.",
        "Nessuno", "Registro della valle", "Esamina carta", "Notte fredda · 3 cibo a persona", "Tre viandanti arrivano nella valle.", "Numero di pagine: {recipe}",
        "Nelle rovine hai trovato una grotta e un cristallo.", "La spedizione ha attirato un lupo!", "Respinto · {type}.", "Attacco al villaggio · {type}!",
        "Cibo consumato di notte · {amount}.", "Cibo mancante di notte · {amount}.", "Nemici entrati nella valle · {count}.", "Letti insufficienti. Costruisci una capanna e riunisci le carte.",
        "Persona · Lavora e combatte. Di notte ha bisogno di cibo.", "Luogo · Aggiungi una persona per raccogliere o esplorare.", "Cibo · Di notte viene consumato automaticamente dalle pile libere.",
        "Materiale · Impila secondo ricetta. Si consuma solo alla fine.", "Strumento · Per addestrare, curare o riparare il faro.",
        "Edificio · Resta dopo il lavoro. Capanna +2 letti, massimo 9 abitanti. La palizzata riduce i danni di 1. Torre +1 attacco di squadra, massimo +2.",
        "Nemico · Dopo il conto alla rovescia attacca ogni 10 secondi. Aggiungi persone per combattere."
      ],
      "quests": [
        "Raccogli 2 legni e 2 pietre", "Crea il banco da lavoro", "Prepara un orto", "Respingi il primo nemico", "Costruisci una capanna", "Costruisci un forno",
        "Addestra una guardia", "Fondi 2 lingotti di ferro", "Esplora 3 volte", "Crea una palizzata o una torre", "Leviga la lente", "Ripara il faro e difendi la valle"
      ],
      "chapters": [
        "Un posto vicino al fiume", "La forma del legno", "La promessa dei semi", "Un ospite dal bosco", "Una luce nella finestra", "Fuoco e profumo di pane",
        "La guardia notturna", "Stelle dentro la pietra", "Sentieri verso i monti", "Riparo dal vento", "Raccogliendo la luce", "Alba nella valle"
      ]
    }};
  const extraKeys=['exploreNote','expeditionNote','healNote','recruitNote','controls'];
  const extras={
    'zh-CN':['每第三次遗迹探索额外得到 1 水晶，并在首次达成时发现矿洞。','每次地图远征有 25% 概率引来野狼。','恢复 4 点体力，不超过人物体力上限。','需要空床位。小屋增加 2 个床位，总人口上限为 9。','ⓘ 可查看并挑选叠中的任意卡；⊖ 拆出一张；× 取消劳动；↻ 开关循环。敌袭时点右上角 ⚔ 可定位敌人。'],
    en:['Every third search of the ruins adds 1 crystal; the first also reveals a cave.','Each map expedition has a 25% chance to attract a wolf.','Restores 4 health, up to the person’s maximum.','Needs a free bed. Each cottage adds 2 beds, up to 9 people.','ⓘ inspects and selects any card in a stack; ⊖ splits one card; × cancels work; ↻ toggles repetition. Tap ⚔ in the top corner to find an enemy.'],
    ja:['遺跡を 3 回調べるごとに水晶を 1 個追加。初回は洞窟も発見します。','地図の遠征では 25% の確率でオオカミが現れます。','体力を 4 回復。最大体力を超えません。','空き寝床が必要。小屋ごとに寝床 +2、最大 9 人です。','ⓘ は山のカードの確認と選択、⊖ は 1 枚分離、× は作業中止、↻ は反復。右上の ⚔ で敵の場所へ移動します。'],
    ko:['유적을 세 번 탐사할 때마다 수정 1개를 추가로 얻으며 첫 달성에는 동굴도 발견합니다.','지도 탐험마다 25% 확률로 늑대가 나타납니다.','최대 체력까지 체력을 4 회복합니다.','빈 침대가 필요합니다. 오두막당 침대 2개, 인구 최대 9명입니다.','ⓘ 더미의 카드 확인 및 선택, ⊖ 한 장 분리, × 작업 취소, ↻ 반복 설정. 오른쪽 위 ⚔를 누르면 적의 위치로 갑니다.'],
    fr:['Chaque troisième fouille des ruines donne 1 cristal ; la première révèle aussi une grotte.','Chaque expédition a 25 % de chances d’attirer un loup.','Rend 4 points de santé, sans dépasser le maximum.','Il faut un lit libre. Chaque chaumière ajoute 2 lits, pour 9 personnes au maximum.','ⓘ examine et choisit une carte dans la pile ; ⊖ en sépare une ; × annule le travail ; ↻ active la répétition. Touchez ⚔ en haut pour trouver un ennemi.'],
    de:['Jede dritte Ruinensuche bringt 1 Kristall; die erste davon entdeckt außerdem eine Höhle.','Jede Kartenexpedition lockt mit 25 % Wahrscheinlichkeit einen Wolf an.','Heilt 4 Lebenspunkte, höchstens bis zum Maximum.','Ein freies Bett ist nötig. Jede Hütte gibt 2 Betten, für höchstens 9 Menschen.','ⓘ zeigt die Karten eines Stapels zur Auswahl; ⊖ legt eine einzeln ab; × bricht Arbeit ab; ↻ schaltet Wiederholung um. Mit ⚔ oben findest du einen Feind.'],
    es:['Cada tercera búsqueda en las ruinas añade 1 cristal; la primera también revela una cueva.','Cada expedición tiene un 25 % de probabilidad de atraer a un lobo.','Recupera 4 de salud, sin superar el máximo.','Necesita una cama libre. Cada cabaña añade 2 camas, hasta 9 personas.','ⓘ permite ver y elegir cartas de una pila; ⊖ separa una; × cancela el trabajo; ↻ activa la repetición. Toca ⚔ arriba para localizar a un enemigo.'],
    'pt-BR':['Cada terceira busca nas ruínas dá 1 cristal; a primeira também revela uma caverna.','Cada expedição tem 25% de chance de atrair um lobo.','Recupera 4 de vida, sem ultrapassar o máximo.','Precisa de cama livre. Cada cabana adiciona 2 camas, até 9 pessoas.','ⓘ mostra e seleciona cartas da pilha; ⊖ separa uma; × cancela o trabalho; ↻ alterna a repetição. Toque em ⚔ no alto para localizar um inimigo.'],
    "vi": [
      "Cứ 3 lần thám hiểm tàn tích thêm 1 pha lê. Lần thứ 3 cũng mở hang mỏ.", "Mỗi chuyến theo bản đồ có 25% khả năng thu hút sói.",
      "Hồi 4 máu, không vượt mức tối đa.", "Cần giường trống. Nhà nhỏ thêm 2 giường, tối đa 9 dân.", "ⓘ xem và chọn thẻ trong chồng · ⊖ tách thẻ · × hủy việc · ↻ lặp. Khi bị tập kích, chạm ⚔ góc trên bên phải để tìm địch."
    ],
    "tr": [
      "Her 3. harabe keşfi 1 ek kristal verir. İlk üçlüde maden de açılır.", "Her harita seferinin kurt çekme olasılığı %25.", "Üst sınırı aşmadan 4 can yeniler.",
      "Boş yatak gerekir. Kulübe +2 yatak, nüfus sınırı 9.", "ⓘ desteden kart incele ve seç · ⊖ ayır · × işi iptal et · ↻ tekrarla. Saldırıda düşmanı bulmak için sağ üstteki ⚔ simgesine dokun."
    ],
    "id": [
      "Tiap penjelajahan reruntuhan ke-3 memberi 1 kristal ekstra. Saat pertama mencapainya, gua terbuka.", "Setiap ekspedisi peta berpeluang 25% menarik serigala.",
      "Pulihkan 4 HP hingga batas maksimum.", "Perlu ranjang kosong. Pondok +2 ranjang, maksimal 9 warga.",
      "ⓘ lihat dan pilih kartu dalam tumpukan · ⊖ pisahkan · × batalkan kerja · ↻ ulang. Saat diserang, ketuk ⚔ di kanan atas untuk mencari musuh."
    ],
    "zh-TW": ["每第三次遺蹟探索額外得到 1 水晶，並在首次達成時發現礦洞。","每次地圖遠征有 25% 機率引來野狼。","恢復 4 點體力，不超過人物體力上限。","需要空床位。小屋增加 2 個床位，總人口上限為 9。","ⓘ 可檢視並挑選疊中的任意卡；⊖ 拆出一張；× 取消勞動；↻ 開關迴圈。敵襲時點右上角 ⚔ 可定位敵人。"],
    "ru": [
      "Каждая третья разведка руин даёт ещё 1 кристалл. При первом таком успехе откроется шахта.", "Каждый поход по карте с вероятностью 25% привлекает волка.", "Восстанавливает 4 здоровья в пределах максимума.",
      "Нужно свободное место. Хижина даёт 2 места, предел 9 жителей.", "ⓘ просмотр и выбор карты в стопке · ⊖ отделить · × отменить работу · ↻ повтор. При нападении нажмите ⚔ справа вверху, чтобы найти врага."
    ],
    "it": [
      "Ogni terza esplorazione delle rovine dà un cristallo extra. Alla prima serie di tre scopri la grotta.", "Ogni spedizione con la mappa ha il 25% di probabilità di attirare un lupo.",
      "Recupera 4 salute senza superare il massimo.", "Serve un letto libero. Capanna +2 letti, massimo 9 abitanti.",
      "ⓘ esamina e scegli una carta dalla pila · ⊖ separa · × annulla lavoro · ↻ ripeti. Sotto attacco tocca ⚔ in alto a destra per trovare il nemico."
    ]
  };
  const messages={};
  for(const [lang,dict] of Object.entries(data)) {
    const c=dict.cards.split('|'),r=dict.recipes.split('|');
    if(c.length!==cardKeys.length||r.length!==recipeKeys.length||dict.ui.length!==uiKeys.length||dict.quests.length!==12||dict.chapters.length!==12) throw new Error('Translation shape: '+lang+' '+[c.length,r.length,dict.ui.length,uiKeys.length].join('/'));
    messages[lang]=Object.fromEntries(uiKeys.map((key,i)=>[key,dict.ui[i]]));
    extraKeys.forEach((key,i)=>messages[lang][key]=extras[lang][i]);
    cardKeys.forEach((key,i)=>messages[lang]['card_'+key]=c[i]);
    recipeKeys.forEach((key,i)=>messages[lang]['recipe_'+key]=r[i]);
    dict.quests.forEach((value,i)=>messages[lang]['quest_'+(i+1)]=value);
    dict.chapters.forEach((value,i)=>messages[lang]['chapter_'+(i+1)]=value);
  }
  const meals={
 "zh-CN": {
  "rations": "今晚的口粮",
  "first": "优先吃",
  "eat": "吃",
  "keep": "至少留",
  "serve": "安排晚餐",
  "mealHint": "点食物设为优先，再点取消。只算空闲卡。预留的食物今晚不吃，即使会挨饿。"
 },
 "en": {
  "rations": "Tonight’s meal",
  "first": "Eat first",
  "eat": "Eat",
  "keep": "Keep",
  "serve": "Plan dinner",
  "mealHint": "Tap a food to eat it first. Tap again to reset. Only idle cards count. Reserves stay untouched tonight, even if people go hungry."
 },
 "ja": {
  "rations": "今夜の食事",
  "first": "優先",
  "eat": "食事",
  "keep": "残す",
  "serve": "決定",
  "mealHint": "食材を押して優先、再度押すと解除。作業中のカードは除外。空腹でも取り置きは今夜使いません。"
 },
 "ko": {
  "rations": "오늘 저녁",
  "first": "먼저 먹기",
  "eat": "식사",
  "keep": "보관",
  "serve": "저녁 정하기",
  "mealHint": "음식을 눌러 우선순위를 정하고 다시 눌러 해제하세요. 사용 중인 카드는 제외되며 오늘 밤엔 굶어도 보관분을 먹지 않습니다."
 },
 "fr": {
  "rations": "Repas du soir",
  "first": "Priorité",
  "eat": "Pris",
  "keep": "Garder",
  "serve": "Valider",
  "mealHint": "Touchez un aliment pour le servir en premier ou annuler. Seules les cartes libres comptent. La réserve reste intacte ce soir, même en cas de faim."
 },
 "de": {
  "rations": "Abendessen",
  "first": "Zuerst",
  "eat": "Essen",
  "keep": "Behalten",
  "serve": "Bestätigen",
  "mealHint": "Tippe auf ein Essen, um es zu bevorzugen oder abzuwählen. Nur freie Karten zählen. Vorräte bleiben heute auch bei Hunger liegen."
 },
 "es": {
  "rations": "Cena de hoy",
  "first": "Primero",
  "eat": "Uso",
  "keep": "Guardar",
  "serve": "Confirmar",
  "mealHint": "Toca un alimento para darle prioridad o quitarla. Solo cuentan las cartas libres. La reserva se guarda esta noche aunque falte comida."
 },
 "pt-BR": {
  "rations": "Jantar de hoje",
  "first": "Primeiro",
  "eat": "Uso",
  "keep": "Guardar",
  "serve": "Confirmar",
  "mealHint": "Toque na comida para priorizar ou cancelar. Só contam as cartas livres. A reserva fica guardada esta noite mesmo se faltar comida."
 },
 "vi": {
  "rations": "Bữa tối nay",
  "first": "Ăn trước",
  "eat": "Ăn",
  "keep": "Để lại",
  "serve": "Xác nhận",
  "mealHint": "Chạm món ăn để ưu tiên hoặc hủy. Chỉ tính thẻ rảnh. Phần để lại tối nay sẽ được giữ kể cả khi đói."
 },
 "tr": {
  "rations": "Akşam yemeği",
  "first": "Önce",
  "eat": "Ye",
  "keep": "Sakla",
  "serve": "Onayla",
  "mealHint": "Öncelik vermek veya kaldırmak için yemeğe dokun. Yalnız boş kartlar sayılır. Aç kalsanız bile bu gece ayırdıklarınız yenmez."
 },
 "id": {
  "rations": "Makan malam",
  "first": "Dahulukan",
  "eat": "Pakai",
  "keep": "Simpan",
  "serve": "Terapkan",
  "mealHint": "Ketuk makanan untuk memilih atau membatalkan prioritas. Hanya kartu bebas yang dihitung. Cadangan tetap disimpan malam ini walau warga lapar."
 },
 "zh-TW": {
  "rations": "今晚的口糧",
  "first": "優先吃",
  "eat": "吃",
  "keep": "至少留",
  "serve": "安排晚餐",
  "mealHint": "點食物設為優先，再點取消。只算空閒卡。預留的食物今晚不吃，即使會挨餓。"
 },
 "ru": {
  "rations": "Сегодняшний ужин",
  "first": "Сначала",
  "eat": "Еда",
  "keep": "Оставить",
  "serve": "Применить",
  "mealHint": "Нажмите на еду, чтобы дать или снять приоритет. Учитываются только свободные карты. Сегодня запас не тронут даже при голоде."
 },
 "it": {
  "rations": "Cena di stasera",
  "first": "Prima",
  "eat": "Uso",
  "keep": "Conserva",
  "serve": "Conferma",
  "mealHint": "Tocca un cibo per dargli o togliere priorità. Contano solo le carte libere. La riserva resta intatta stasera, anche se manca il cibo."
 }
};
  for(const [lang,fields] of Object.entries(meals))Object.assign(messages[lang],fields);
  BooplandI18n.register('stack-village',messages);
  window.StackVillageMessages=messages;
})();
