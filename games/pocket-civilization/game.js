/* Presentation and persistence only; all decisions are validated by engine.js. */
(() => {
  'use strict';
  // The shared loader already offers retry for a failed required script.
  if(!window.PocketGuide || !window.PocketCiv || !window.PocketCivArt || !window.BooplandI18n)return;
  if (!window.BooplandProgress) return;
  const storage=window.BooplandProgress();
  const G=window.PocketGuide;
  const extraText = {
    rotate: ["换防","Relieve","交代","교대","Relève","Ablösen","Relevo","Troca","Đổi chỗ","Değiş","Ganti","換防","Смена","Cambio"],
    rotateTip: ["与相邻友军交换位置，双方分别支付进入对方地形的行动力，离开驻防状态。","Trade places with a neighboring ally. Both pay to enter the new terrain and drop fortification.","隣の味方と交代。双方が移動先の地形コストを払い、守備を解除。","인접 아군과 교대해요. 각자 새 지형의 이동력을 쓰고 방어 태세가 풀려요.","Échangez les places avec un allié voisin. Chacun paie le terrain et quitte sa position fortifiée.","Mit Nachbareinheit tauschen. Beide zahlen Geländekosten und verlassen die Deckung.","Cambia con un aliado vecino. Ambos pagan el terreno y pierden la fortificación.","Troque com um aliado vizinho. Ambos pagam o terreno e deixam a fortificação.","Đổi chỗ với đồng minh liền kề. Cả hai tốn lượt di chuyển theo địa hình mới và rời thế phòng thủ.","Komşu birlikle yer değiştir. İkisi de arazi bedelini öder ve savunmadan çıkar.","Tukar posisi dengan sekutu sebelah. Keduanya membayar biaya medan baru dan melepas pertahanan.","與相鄰友軍交換位置，雙方分別支付進入對方地形的行動力，離開駐防狀態。","Поменяйся местами с соседним союзником. Оба платят за местность и покидают укрепления.","Scambia posto con un alleato vicino. Entrambi pagano il costo del terreno e lasciano la fortificazione."],
    settle: ["移民前往 {to}","Settler to {to}","開拓者を {to} へ","이주민을 {to}로","Colon vers {to}","Siedler nach {to}","Colono a {to}","Colono até {to}", "Dân định cư đến {to}", "Yerleşimci hedefi {to}", "Pemukim menuju {to}", "移民前往 {to}", "Поселенец идёт в {to}", "Colono verso {to}"],
    site: ["目标 {to}，离其他城市至少 3 格。","Aim for {to}, at least 3 tiles from any city.","他の都市から3マス以上の {to} を目指そう。","다른 도시에서 3칸 이상 떨어진 {to}로 가세요.","Visez {to}, à 3 cases ou plus des autres villes.","Ziel {to} liegt mindestens 3 Felder von anderen Städten entfernt.","Ve a {to}, al menos a 3 casillas de otras ciudades.","Vá até {to}, a pelo menos 3 casas de outras cidades.", "Đến {to}, cách mọi thành ít nhất 3 ô.", "Hedef {to}, tüm şehirlerden en az 3 kare uzakta.", "Tujuan {to}, minimal 3 petak dari kota lain.", "目標 {to}，離其他城市至少 3 格。", "Цель {to}, минимум в 3 клетках от других городов.", "Meta {to}, ad almeno 3 caselle da altre città."],
    enter: ["{item}进驻","Move {item} in","{item}を駐留","{item} 주둔","Installer · {item}","{item} einziehen","Alojar · {item}","Alojar · {item}", "Đưa {item} đến", "{item} gönder", "Kirim {item}", "{item}進駐", "Разместить «{item}»", "Invia {item}"],
    field: ["斥候每格只用 1 点行动力。","Scouts pay just 1 move per tile.","斥候はどのマスも行動力1で移動。","정찰병은 한 칸에 행동력 1을 씁니다.","L’éclaireur dépense 1 action par case.","Späher brauchen nur 1 Zug pro Feld.","Explorar cuesta 1 movimiento por casilla.","Batedores gastam só 1 ação por casa.", "Trinh sát chỉ tốn 1 điểm hành động mỗi ô.", "İzci kare başına yalnızca 1 hareket puanı harcar.", "Pengintai hanya memakai 1 poin gerak per petak.", "斥候每格只用 1 點行動力。", "Разведчик тратит всего 1 очко действия на клетку.", "L’esploratore spende solo 1 punto movimento per casella."],
    start: ["开始探索","Start exploring","探検を始める","탐험 시작","Explorer l’île","Erkundung starten","Explorar la isla","Explorar a ilha", "Bắt đầu khám phá", "Keşfetmeye başla", "Mulai menjelajahi", "開始探索", "Начать исследование", "Inizia a esplorare"],
    custom: ["自定义开局","Customize","開始設定","시작 설정","Personnaliser","Anpassen","Personalizar","Personalizar", "Tùy chỉnh ván", "Özel başlangıç", "Atur awal permainan", "自定義開局", "Настроить игру", "Personalizza partita"],
    slogan: ["从一座小城出发，探索岛屿，书写你的文明。","Start with one town. Explore the island and build a civilization.","小さな町から島を探検し、文明を育てよう。","작은 마을에서 출발해 섬을 탐험하고 문명을 키우세요.","Partez d’un village, explorez l’île et bâtissez votre civilisation.","Erkunde von einer kleinen Stadt aus die Insel und gründe eine Zivilisation.","Empieza con un pueblo, explora la isla y crea tu civilización.","Comece com uma vila, explore a ilha e construa sua civilização.", "Bắt đầu với một thị trấn. Tìm hiểu hòn đảo và xây dựng một nền văn minh.", "Bir kasabayla başla. Adayı keşfedin ve bir medeniyet inşa edin.", "Mulailah dengan satu kota. Menjelajahi pulau dan membangun peradaban.", "從一座小城出發，探索島嶼，書寫你的文明。", "Начнем с одного города. Исследуйте остров и построить цивилизацию.", "Inizia con una città. Esplora l'isola e costruire una civiltà."],
    replace: ["新开局将替换当前存档。","Starting over replaces your save.","新しい島でセーブを上書きします。","새 게임은 기존 저장을 덮어씁니다.","Cette partie remplacera votre sauvegarde.","Die neue Partie ersetzt den Spielstand.","La nueva partida sustituirá la guardada.","A nova partida substituirá a salva.", "Ván mới sẽ thay bản lưu hiện tại.", "Yeni oyun mevcut kaydın yerini alır.", "Permainan baru menggantikan simpanan saat ini.", "新開局將替換當前存檔。", "Новая игра заменит текущее сохранение.", "La nuova partita sostituisce il salvataggio attuale."],
    tip: ["下一步建议","Suggested move","次の一手","추천 행동","Suggestion","Vorschlag","Sugerencia","Sugestão", "Gợi ý tiếp theo", "Önerilen hamle", "Saran langkah", "下一步建議", "Совет на ход", "Mossa consigliata"],
    walk: ["斥候探路 · {to}","Scout to {to}","斥候を {to} へ","정찰병을 {to}로","Explorer {to}","Nach {to} spähen","Explorar {to}","Explorar {to}", "Trinh sát dò đường · {to}", "İzci keşfi · {to}", "Jelajah pengintai · {to}", "斥候探路 · {to}", "Разведка · {to}", "Esplora con l’esploratore · {to}"],
    walkHint: ["点绿色格移动，走到边缘就能揭开迷雾。","Tap a green tile to move and reveal the map.","緑のマスに移動して霧を晴らそう。","초록 칸으로 이동해 안개를 걷으세요.","Avancez sur une case verte pour lever la brume.","Tippe auf ein grünes Feld, um die Karte aufzudecken.","Toca una casilla verde para despejar la niebla.","Toque em uma casa verde para revelar o mapa.", "Chạm ô xanh để đi. Tới rìa để xua sương.", "Yeşil kareye dokunarak ilerle. Sınıra varınca sis açılır.", "Ketuk petak hijau untuk bergerak. Capai tepi untuk membuka kabut.", "點綠色格移動，走到邊緣就能揭開迷霧。", "Коснитесь зелёной клетки. Дойдите до границы, чтобы рассеять туман.", "Tocca una casella verde per muoverti. Sul bordo la nebbia si dirada."],
    ruins: ["探索遗迹 · {to}","Visit ruins · {to}","遺跡を探索 · {to}","유적 탐사 · {to}","Fouiller les ruines · {to}","Ruinen erkunden · {to}","Explorar ruinas · {to}","Visitar ruínas · {to}", "Đến thăm tàn tích · {to}", "Harabelere ziyaret · {to}", "Kunjungi reruntuhan · {to}", "探索遺蹟 · {to}", "Посещение руин · {to}", "Visita le rovine · {to}"],
    reward: ["金币 +18，科研 +12","Gold +18, science +12","金貨 +18、科学 +12","금화 +18, 과학 +12","Or +18, science +12","Gold +18, Forschung +12","Oro +18, ciencia +12","Ouro +18, ciência +12", "Vàng +18, khoa học +12", "Altın +18, bilim +12", "Emas +18, sains +12", "金幣 +18，科研 +12", "Золото +18, наука +12", "Oro +18, scienza +12"],
    learn: ["研究{item}","Research {item}","{item}を研究","{item} 연구","Étudier · {item}","Erforschen · {item}","Investigar · {item}","Pesquisar · {item}", "Nghiên cứu {item}", "Araştır — {item}", "Teliti {item}", "研究{item}", "Изучить «{item}»", "Ricerca {item}"],
    make: ["第{n}城生产{item}","City {n} · Start {item}","都市{n}で{item}を生産","도시 {n} · {item} 생산","Ville {n} · Produire {item}","Stadt {n} · {item} bauen","Ciudad {n} · Producir {item}","Cidade {n} · Produzir {item}", "Thành {n} · Sản xuất {item}", "Şehir {n} · Üretim {item}", "Kota {n} · Produksi {item}", "第{n}城生產{item}", "Город {n} · Проект «{item}»", "Città {n} · Produci {item}"],
    build: ["建{item} · {cost} 金币","Build {item} · {cost} gold","{item}を建設 · 金{cost}","{item} 건설 · 금화 {cost}","Construire {item} · {cost} or","{item} bauen · {cost} Gold","Construir {item} · {cost} oro","Construir {item} · {cost} ouro", "Xây {item} · {cost} vàng", "İnşa — {item} · {cost} altın", "Bangun {item} · {cost} emas", "建{item} · {cost} 金幣", "Построить «{item}» · Золото {cost}", "Costruisci {item} · {cost} oro"],
    here: ["在 {to} 施工，耗尽剩余行动。","Build at {to} using remaining moves.","{to}で残りの行動力を使い建設。","{to}에서 남은 행동력으로 건설합니다.","Bâtir en {to} avec les actions restantes.","Restliche Züge zum Bau auf {to} nutzen.","Construir en {to} con los movimientos restantes.","Construir em {to} com as ações restantes.", "Xây tại {to}, dùng hết điểm hành động còn lại.", "İnşaat yeri {to}. Kalan tüm hareketi harca.", "Bangun di {to} dengan semua sisa gerak.", "在 {to} 施工，耗盡剩餘行動。", "Строить в {to}, потратив все оставшиеся действия.", "Costruisci in {to} usando tutto il movimento residuo."],
    travel: ["移动到 {to} 并施工，耗尽剩余行动。","Move to {to} and build using all moves.","{to}へ移動し、残りの行動力で建設。","{to}로 이동 후 남은 행동력으로 건설합니다.","Aller en {to} et bâtir avec toutes les actions.","Nach {to} ziehen und alle Züge zum Bauen nutzen.","Ir a {to} y construir usando todos los movimientos.","Ir até {to} e construir usando todas as ações.", "Đi tới {to} rồi xây, dùng hết điểm hành động còn lại.", "Hedefe ({to}) git ve kalan hareketin tamamıyla inşa et.", "Pindah ke {to} lalu bangun dengan semua sisa gerak.", "移動到 {to} 並施工，耗盡剩餘行動。", "Перейти в {to} и строить, потратив все оставшиеся действия.", "Spostati in {to} e costruisci usando tutto il movimento residuo."],
    focusUnit: ["查看{item} · {to}","Select {item} · {to}","{item}を選択 · {to}","{item} 선택 · {to}","Choisir {item} · {to}","{item} wählen · {to}","Elegir {item} · {to}","Selecionar {item} · {to}", "Chọn {item} · {to}", "{item}'yi seç · {to}", "Pilih {item} · {to}", "檢視{item} · {to}", "Выберите {item} · {to}", "Selezionare {item} · {to}"],
    preview: ["预览战斗","Preview attack","戦闘予測","전투 미리보기","Simuler l’attaque","Angriff prüfen","Prever ataque","Prever ataque", "Xem trước tấn công", "Saldırının önizlemesi", "Pralihat serangan", "預覽戰鬥", "Предварительные сражения", "Anteprima dell'attacco"],
    rest: ["可直接结束回合，城市会自动收获，单位恢复行动力。","End the turn to collect resources and restore moves.","ターン終了で資源を収穫し、行動力が戻ります。","턴을 마치면 자원을 얻고 행동력이 회복됩니다.","Terminez le tour pour récolter et récupérer vos actions.","Beende die Runde, um Erträge und neue Züge zu erhalten.","Termina el turno para recoger recursos y recuperar movimientos.","Termine o turno para colher e recuperar as ações.", "Có thể kết thúc lượt. Các thành tự thu hoạch, đơn vị hồi điểm hành động.", "Turu bitirebilirsin. Şehirler otomatik üretir, birimlerin hareketi yenilenir.", "Akhiri giliran sekarang. Kota memanen otomatis dan gerak unit pulih.", "可直接結束回合，城市會自動收穫，單位恢復行動力。", "В конце хода города соберут ресурсы, отряды вернут очки хода.", "Fine turno. Le città raccolgono risorse e le unità recuperano le mosse."],
    later: ["查看未解锁项目","Show locked options","未解放の項目","잠긴 항목 보기","Voir les options verrouillées","Gesperrte Optionen","Ver opciones bloqueadas","Ver opções bloqueadas", "Hiện các tùy chọn khóa", "Kilitli seçenekleri göster", "Tampilkan opsi terkunci", "檢視未解鎖專案", "Показать заблокированные параметры", "Mostra opzioni bloccate"],
    goals: ["如何获胜","How to win","勝利条件","승리 조건","Comment gagner","Siegbedingungen","Cómo ganar","Como vencer", "Làm sao để thắng", "Nasıl kazanılır", "Bagaimana cara menang", "如何獲勝", "Как выиграть", "Come vincere"],
    conquer: ["征服 · 占领对手的所有城市","Conquest · Capture every rival city","征服 · 全ての敵都市を占領","정복 · 상대의 모든 도시 점령","Conquête · Prendre toutes les villes adverses","Eroberung · Alle feindlichen Städte einnehmen","Conquista · Ocupa todas las ciudades rivales","Conquista · Capture todas as cidades rivais", "Cuộc chinh phục · Chiếm lấy mọi thành phố đối thủ", "Fethi · Her rakip şehri ele geçirin", "Penaklukan · Merebut setiap kota saingan", "征服 · 佔領對手的所有城市", "Завоевание · Захватите все города-соперники", "Conquista · Cattura ogni città rivale"],
    ready: ["可以结束回合了","Ready to end the turn","ターン終了できます","턴 종료 가능","Fin de tour possible","Runde kann enden","Puedes terminar el turno","Pode encerrar o turno", "Sẵn sàng kết thúc vòng tròn", "Turu bitirmek için hazır", "Siap untuk mengakhiri putaran", "可以結束回合了", "Готов завершить поворот", "Pronto a finire il turno"],
    moves: ["行动 {n}/{max}","Moves {n}/{max}","行動 {n}/{max}","행동 {n}/{max}","Actions {n}/{max}","Züge {n}/{max}","Mov. {n}/{max}","Ações {n}/{max}", "Hành động {n}/{max}", "Hareket {n}/{max}", "Gerak {n}/{max}", "行動 {n}/{max}", "Действия {n}/{max}", "Movimento {n}/{max}"],
    choose: ["选择研究","Choose tech","研究を選ぶ","연구 선택","Recherche","Forschung","Investigar","Pesquisar", "Chọn nghiên cứu", "Araştırma seç", "Pilih penelitian", "選擇研究", "Выберите исследование", "Scegli la ricerca"],
    selected: ["点绿色格移动，点红圈预览攻击。","Tap green to move or red to preview an attack.","緑で移動、赤で戦闘予測。","초록은 이동, 빨강은 공격 미리보기.","Vert pour avancer, rouge pour simuler l’attaque.","Grün zum Ziehen, Rot für die Angriffsvorschau.","Verde para moverte, rojo para prever ataques.","Verde para andar, vermelho para prever ataques.", "Chạm ô xanh để đi, vòng đỏ để xem trước đòn đánh.", "Yeşil kareye dokunarak ilerle, kırmızı halkada saldırı önizlemesini gör.", "Ketuk petak hijau untuk bergerak atau lingkaran merah untuk pratinjau serangan.", "點綠色格移動，點紅圈預覽攻擊。", "Зелёная клетка — движение, красный круг — просмотр атаки.", "Tocca una casella verde per muoverti o il cerchio rosso per vedere l’attacco in anteprima."],
    hintWorker: ["学会农耕或砌筑后，可在领地内施工。","Learn Agriculture or Masonry to improve your land.","農耕や石工術を研究して自国の土地を改良。","농업이나 석공술을 연구해 영토를 개량하세요.","Étudiez l’agriculture ou la maçonnerie pour aménager vos terres.","Erforsche Ackerbau oder Steinbau für Verbesserungen.","Investiga agricultura o mampostería para mejorar tierras.","Pesquise agricultura ou alvenaria para melhorar terras.", "Học Nông nghiệp hoặc Xây đá để cải tạo đất mình.", "Arazini geliştirmek için Tarım veya Taş işçiliğini öğren.", "Kuasai Pertanian atau Teknik batu untuk memperbaiki lahanmu.", "學會農耕或砌筑後，可在領地內施工。", "Изучите земледелие или каменную кладку, чтобы улучшать землю.", "Impara Agricoltura o Muratura per migliorare il tuo terreno."],
    more: ["详细规则","Full rules","詳しいルール","상세 규칙","Règles détaillées","Alle Regeln","Reglas completas","Regras completas", "Luật lệ đầy đủ", "Tüm kurallar", "Aturan lengkap", "詳細規則", "Полные правила", "Regole complete"],
    plan: ["工人选址预览","Compare sites","候補地を比較","부지 비교","Comparer les sites","Standorte vergleichen","Comparar terrenos","Comparar terrenos", "So sánh ô cho thợ", "İşçi için yer seç", "Bandingkan lahan", "工人選址預覽", "Выбор места для рабочего", "Confronta i terreni"],
    go: ["移动","Move","移動","이동","Aller","Gehen","Ir","Ir", "Bước", "Hamle", "Langkah", "移動", "Ход", "Mossa"],
    none: ["本回合没有合适的可达地块。","No suitable tile in reach this turn.","今ターンは適地に届きません。","이번 턴에는 적합한 땅에 닿을 수 없습니다.","Aucun site accessible ce tour.","Kein geeigneter Ort erreichbar.","Sin casillas aptas al alcance.","Sem terreno adequado ao alcance.", "Không có ô phù hợp nào trong tầm đi lượt này.", "Bu tur ulaşılabilen uygun kare yok.", "Tidak ada petak sesuai yang terjangkau giliran ini.", "本回合沒有合適的可達地塊。", "В этот ход до подходящих клеток не добраться.", "Nessuna casella adatta raggiungibile in questo turno."],
    note: ["按现状估算改良后每回合净变化。移动只消耗行动力。","Estimated net change per turn. Moving only costs actions.","改良後の毎ターンの増減予測。移動は行動力のみ消費。","개선 후 턴당 순변화 예상치. 이동은 행동력만 소모합니다.","Variation nette estimée par tour. Le trajet coûte des actions.","Geschätzte Änderung je Runde. Gehen kostet nur Aktionen.","Cambio neto estimado por turno. Moverse solo gasta acciones.","Variação líquida estimada por turno. Mover só custa ações.", "Ước tính thay đổi ròng mỗi lượt sau cải tạo theo tình hình hiện tại. Di chuyển chỉ tốn điểm hành động.", "Mevcut koşullara göre geliştirmeden sonraki tur başına net değişim. Yürümek yalnızca hareket puanı harcar.", "Perkiraan perubahan bersih tiap giliran setelah perbaikan berdasarkan kondisi saat ini. Bergerak hanya memakai poin gerak.", "按現狀估算改良後每回合淨變化。移動只消耗行動力。", "Прогноз изменения дохода за ход после улучшения при текущих условиях. Переход тратит только очки действий.", "Stima della variazione netta per turno dopo il miglioramento nelle condizioni attuali. Spostarsi costa solo punti movimento."]
  };
  BooplandI18n.register('pocket-civilizationPlus', Object.fromEntries(BooplandI18n.languages.map(({code}, i) =>
    [code, Object.fromEntries(Object.entries(extraText).map(([key, values]) => [key, values[i]]))])));
  const plus = (key, args) => BooplandI18n.t('pocket-civilizationPlus.' + key, args);

  const E=window.PocketCiv, I=window.BooplandI18n, $=id=>document.getElementById(id);
  const t=(key,values)=>key==='rotate'||key==='rotateTip'?plus(key,values):I.t('pocketCiv.'+key,values);
  const SAVE_KEY='boopland-pocket-civilization-v1';
  const canvas=$('map'), ctx=canvas.getContext('2d'), dialog=$('dialog'), body=$('dialog-body');
  const zoomButton=$('zoom');
  const compactMap=window.matchMedia('(max-width: 700px), (max-width: 950px) and (max-height: 500px)');
  const largePortrait=window.matchMedia('(min-width:1001px) and (min-height:650px)');
  const detailView={compact:true,wide:false};
  let followRoute=true;
  const layout=()=>compactMap.matches?'compact':'wide';
  const drawSymbol=window.PocketCivArt.illustration;
  let stored=null, storageOK=true, corrupt=false;
  try { const raw=storage.getItem(SAVE_KEY); if(raw) {stored=E.deserialize(raw);corrupt=!stored;} } catch {storageOK=false;}
  function freshSeed() { try {return crypto.getRandomValues(new Uint32Array(1))[0];} catch {return Date.now()>>>0;} }
  let state=stored||E.create({seed:freshSeed(),difficulty:'calm'}), active=false, busy=false;
  let selected=state.cities.find(c=>c.owner===0)?.tile??E.idx(2,4), cursor=selected, selectedKind='city', aim=null, history=[];
  let mapCenter=null, gesture=null, geometry={cell:1,x:0,y:0,width:0,height:0};
  let modal=null, priorFocus=null, noticeTimer, suggestion, trail=null, hoverTile=null,incoming=null;
  const ref=n=>String.fromCharCode(65+n%E.W)+(Math.floor(n/E.W)+1);
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const ownerName=p=>t(p===0?'player':p===1?'rival':'neutral');
  const sign=n=>(n>=0?'+':'')+n;
  const policyKey=id=>'policy'+id[0].toUpperCase()+id.slice(1);
  const estimate=(remaining,rate)=>remaining<=0?t('now'):t('eta',{turns:Math.max(1,Math.ceil(remaining/Math.max(1,rate)))});
  function policyEffects(id) {
    const effects=Object.entries(E.POLICIES[id]).filter(([,value])=>value).map(([key,value])=>t(key)+' '+sign(value)).join(' · ');
    return effects?t('policyEffect',{effects}):t('policyBalancedDesc');
  }
  const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
  function resource(id,value,rate) {
    const node=$(id);
    node.querySelector('.resource-value').textContent=value;
    node.querySelector('.resource-rate').textContent='('+sign(rate)+')';
  }
  function paintIllustration(art) {
    const c=art.getContext('2d');
    c.clearRect(0,0,art.width,art.height);
    drawSymbol(c,art.dataset.art,art.width/2,art.height/2,Math.min(art.width,art.height)*.94,1,art.classList.contains('option-art'));
  }
  function optionArt(node,kind,large=false) {
    const art=el('canvas',undefined,'option-art');art.width=large?192:112;art.height=large?192:96;art.dataset.art=kind;art.setAttribute('aria-hidden','true');
    paintIllustration(art);node.classList.add('illustrated-option');node.prepend(art);
  }
  function workReason(reason,u,id) {
    const d=E.IMPROVEMENTS[id],tile=state.tiles[u.tile];
    switch(reason) {
      case 'moves':return t('workNoMoves');
      case 'city':return t('workOnCity');
      case 'territory':return t('workOutside');
      case 'improved':return t('workExisting',{improvement:t(tile.improvement)});
      case 'terrain':return t('workNeedTerrain',{terrain:d.terrain.map(key=>t(key)).join(' / '),current:t(tile.terrain)});
      case 'technology':return t('workNeedTech',{tech:t(d.tech)});
      case 'gold':return t('workNeedGold',{missing:d.gold-state.players[u.owner].gold,cost:d.gold});
      default:return t('invalidAction');
    }
  }
  function button(label,fn,cls='',disabled=false,id) { const b=el('button',label,cls);b.type='button';b.disabled=disabled;if(id)b.id=id;b.addEventListener('click',fn);return b; }
  function paragraph(key,values,cls) { return el('p',t(key,values),cls); }
  function announce(message) { $('screen-status').textContent=message; }
  function toast(message) { clearTimeout(noticeTimer);$('notice').textContent=message;$('notice').hidden=false;noticeTimer=setTimeout(()=>$('notice').hidden=true,2700);announce(message); }
  function save() {
    try {const raw=E.serialize(state);storage.setItem(SAVE_KEY,raw);stored=E.clone(state);storageOK=true;}
    catch {storageOK=false;}
  }
  function focusAt(tile,kind) {
    hoverTile=null;incoming=null;
    selected=cursor=tile;selectedKind=kind;aim=null;mapCenter=null;
  }
  function resetSelection(fresh=false) {
    const scout=fresh && E.ownUnits(state,0).find(u=>u.kind==='scout' && u.moves);
    if(scout)focusAt(scout.tile,'unit');
    else focusAt(E.ownCities(state,0)[0]?.tile??state.cities[0]?.tile??E.idx(2,4),'city');
  }
  // Save the state and viewpoint once, even for a move-and-build shortcut.
  function commit(action) {
    if(!active||busy||state.result)return false;
    const actions=Array.isArray(action)?action:[action],last=actions.at(-1);
    const result=G.run(state,actions);
    if(!result.ok){toast(t('invalidAction'));return false;}
    history.push({state,selected,selectedKind,mapCenter});if(history.length>20)history.shift();
    const before=state;state=result.state;aim=null;incoming=null;hoverTile=null;
    if(last.unit) {
      const u=state.units.find(v=>v.id===last.unit);
      if(u){selected=cursor=u.tile;selectedKind='unit';}
      else selectedKind=last.type==='found'?'city':'tile';
    }
    if(last.type==='queue')focusAt(state.cities.find(c=>c.id===last.city).tile,'city');
    $('notice').hidden=true;
    save();render();
    const moved=actions.find(a=>a.type==='move');
    if(moved) {
      const from=before.units.find(u=>u.id===moved.unit).tile;
      showTrail([from,...E.routeTo(before,E.unitAt(before,from),moved.to)]);
      if(state.players[0].gold>before.players[0].gold || before.tiles.some((v,i)=>v.ruin && !state.tiles[i].ruin))
        toast(t('ruinSite')+' · '+plus('reward'));
    }
    if(last.type==='research' && state.players[0].tech.includes(last.tech)) toast(t(last.tech)+' · '+t('known'));
    if(last.type==='found')toast(t('logFounded',{owner:ownerName(0)}));
    if(state.result)openDialog('result');
    return true;
  }
  function showTrail(route) {
    if(motion.matches)return;
    const id=trail={route,opacity:1},start=performance.now();
    const frame=now=>{
      if(trail!==id)return;
      id.opacity=Math.min(1,1-(now-start-130)/400);
      if(id.opacity<=0)trail=null;
      draw();if(trail)requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
  function finishTurn() {
    if(!active||busy||state.result)return;
    $('notice').hidden=true;trail=null;busy=true;renderControls();
    requestAnimationFrame(()=>{
      const before=state.log.length,turn=state.turn;
      const existing=state.log.filter(e=>e.turn===turn).length;
      const outcome=E.endTurn(state);
      state=outcome.state;history=[];aim=null;incoming=null;busy=false;
      if(selectedKind==='unit' && !E.unitAt(state,selected) || selectedKind==='city' && !E.cityAt(state,selected))resetSelection();
      save();render();
      const last=state.log[state.log.length-1];announce(t('turnLabel',{turn:state.turn})+(last&&before!==state.log.length?' · '+logText(last):''));
      if(state.result)openDialog('result');
      else {const events=state.log.filter(e=>e.turn===turn).slice(existing).filter(e=>e.owner===0);if(events.length)toast(events.slice(-3).map(logText).join(' · '));}
    });
  }
  function undo() { if(!history.length||busy)return;({state,selected,selectedKind,mapCenter}=history.pop());cursor=selected;aim=null;incoming=null;trail=null;$('notice').hidden=true;save();render();announce(t('undo')); }
  function nextUnit() {
    const units=E.ownUnits(state,0).filter(u=>u.moves>0);if(!units.length){toast(t('noMoves'));return;}
    const current=units.findIndex(u=>u.tile===selected);
    focusAt(units[(current+1)%units.length].tile,'unit');render();
    canvas.focus({preventScroll:true});announce(tileLabel(cursor));
  }
  function selectTile(n,act=true) {
    if(!Number.isInteger(n)||n<0||n>=E.W*E.H)return;
    cursor=n;hoverTile=null;incoming=null;
    if(act && n===selected && E.cityAt(state,n)?.owner===0 && E.unitAt(state,n)?.owner===0) {
      selectedKind=selectedKind==='unit'?'city':'unit';aim=null;render();return;
    }
    const chosen=selectedKind==='unit'?E.unitAt(state,selected):null;
    if(act&&active&&!state.result&&chosen?.owner===0&&n!==selected) {
      if(E.attackTargets(state,chosen).some(v=>v.tile===n)){aim=n;render();return;}
      if(E.reachable(state,chosen).some(v=>v.tile===n)){
        if(E.cityAt(state,n)?.owner===0)incoming={unit:chosen.id,to:n,kind:chosen.kind};
        else {commit({type:'move',unit:chosen.id,to:n});return;}
      }
    }
    selected=n;aim=null;
    const u=E.unitAt(state,n),c=E.cityAt(state,n);selectedKind=u?.owner===0?'unit':c&&E.visible(state,0)[n]?'city':u&&E.visible(state,0)[n]?'unit':'tile';
    render();announce(tileLabel(n));
  }
  function tileLabel(n) {const c=E.xy(n);return t('tileLabel',{x:c.x+1,y:c.y+1,terrain:t(state.explored[0][n]?state.tiles[n].terrain:'hidden'),owner:state.explored[0][n]?ownerName(E.ownerAt(state,n)):t('hidden')});}
  function renderControls() {
    $('end-turn').disabled=!active||busy||!!state.result;
    $('undo').disabled=!active||busy||!history.length;
    $('next-unit').disabled=!active||busy||!!state.result;
    const count=E.ownUnits(state,0).filter(u=>u.moves>0).length;
    $('next-unit').lastElementChild.textContent=t('nextUnit')+' · '+count;
    $('next-unit').disabled ||= !count;
    $('next-unit').title=$('next-unit').ariaLabel=t('nextUnit')+' · '+count;
    $('end-turn').title=t('turnReady',{units:count});
    $('end-turn').setAttribute('aria-label',t('endTurn')+' · '+t('turnReady',{units:count}));
  }
  function render() {
    document.title=t('pageTitle');
    const p=state.players[0],e=E.forecast(state,0);
    $('round').textContent=t('turnLabel',{turn:state.turn});
    resource('gold',p.gold,e.gold);$('gold').title=$('gold').ariaLabel=t('goldStat',{value:p.gold,rate:sign(e.gold)});
    resource('science',p.science,e.science);$('science').title=$('science').ariaLabel=t('scienceStat',{value:p.science,rate:e.science});
    $('empire').ariaLabel=$('empire').title=t('empire')+' · '+t('cityStat',{cities:e.cities,pop:e.pop});
    $('empire').lastElementChild.textContent=t('cityStat',{cities:e.cities,pop:e.pop});
    const researchLabel=p.research?t(p.research)+' · '+p.science+'/'+E.TECH[p.research].cost:p.tech.length===8?t('allResearched'):plus('choose');
    $('research').title=p.research?researchLabel+' · '+estimate(E.TECH[p.research].cost-p.science,e.science):researchLabel;
    $('research-name').textContent=researchLabel;$('research').ariaLabel=t('research')+': '+researchLabel;
    $('research-fill').style.width=(p.research?Math.min(100,p.science/E.TECH[p.research].cost*100):p.tech.length===8?100:0)+'%';
    $('map-scenario').textContent=t(state.scenario);
    $('explored').textContent=t('explored',{percent:Math.round(state.explored[0].filter(Boolean).length/(E.W*E.H)*100)});
    $('policy').lastElementChild.textContent=t(policyKey(p.policy||'balanced'));
    $('policy').title=t('policy')+' · '+policyEffects(p.policy||'balanced');
    $('policy').setAttribute('aria-label',t('policy')+': '+t(policyKey(p.policy||'balanced')));
    $('save-status').textContent=t(storageOK?'saved':'storageOff');$('save-status').title=t('saveHint');
    renderControls();renderSelection();renderGuide();followRoute=true;draw();
  }
  function tasks() {
    const rows=[],idle=E.ownCities(state,0).filter(c=>!c.project||!E.canProject(state,c,c.project)),units=E.ownUnits(state,0).filter(u=>u.moves>0);
    if(!state.players[0].research&&state.players[0].tech.length<8)rows.push({label:t('agendaResearch'),symbol:'✧',action:()=>openDialog('tech')});
    if(idle.length)rows.push({label:t('agendaCities',{count:idle.length}),symbol:'⌂',action:()=>{selected=cursor=idle[0].tile;selectedKind='city';mapCenter=null;render();openDialog('city',idle[0].id);}});
    if(units.length)rows.push({label:t('agendaUnits',{count:units.length}),symbol:'⚑',action:()=>{closeDialog();nextUnit();}});
    return rows;
  }
  function renderGuide() {
    const panel=$('guide'),count=tasks().length;
    $('agenda').lastElementChild.textContent=t('agendaCount',{count});
    $('agenda').ariaLabel=$('agenda').title=t('agenda')+' · '+count;
    $('agenda').dataset.count=count;
    const g=suggestion=G.suggest(state,selected,selectedKind);
    panel.replaceChildren();
    const ready=g.kind==='ready'||aim!==null;
    $('end-turn').classList.toggle('primary',ready && aim===null);
    panel.className=ready?'quiet':'';
    if(aim!==null) {
      panel.append(el('strong',t('attackAction')),el('span',t('attackHint',E.combatPreview(state,g.unit,aim))));
      return;
    }
    if(ready){
      const tech=state.players[0].research;
      const income=E.forecast(state,0).science;
      const forecast=tech && state.turn>1 ? t(tech)+' · '+estimate(E.TECH[tech].cost-state.players[0].science,income) : plus('rest');
      panel.append(el('strong',plus('ready')),el('span',forecast));
      return;
    }
    const id=g.id,loc=g.to!=null?ref(g.to):'',u=g.unit;
    let title,desc,art=id;
    switch(g.kind){
      case 'scout':case 'ruins':
        title=plus(g.kind==='scout'?'walk':'ruins',{to:loc});
        desc=plus(g.kind==='scout'?'walkHint':'reward');art=g.kind==='scout'?'scout':'ruin';break;
      case 'research':
        title=plus('learn',{item:t(id)});desc=t(id+'Desc');
        art={agriculture:'farm',writing:'academy',masonry:'mine',philosophy:'town',engineering:'capital',astronomy:'beacon',bronze:'guard',currency:'market'}[id];break;
      case 'queue':
        title=plus('make',{item:t(id),n:g.city.name});desc=t(id+'Desc');art=projectArt[id]||id;break;
      case 'build':{
        title=plus('build',{item:t(id),cost:E.IMPROVEMENTS[id].gold});
        const changes=Object.entries(g.site.change).filter(([,v])=>v).map(([k,v])=>t(k)+' '+sign(v));
        desc=plus(g.site.cost?'travel':'here',{to:loc})+' '+changes.join(' · ');break;
      }
      case 'focus':
        title=plus('focusUnit',{item:t(u.kind),to:ref(u.tile)});desc=t(u.kind+'Desc');art=u.kind;break;
      case 'battle':title=plus('preview')+' · '+loc;desc=t('tipDefense');art=u.kind;break;
      case 'settle':title=plus('settle',{to:loc});desc=plus('site',{to:ref(g.site)});art='town';break;
      case 'found':title=t('found')+' · '+ref(u.tile);desc=t('settlerHint');art='town';break;
      case 'result':title=t(state.result.winner===0?'win':state.result.winner===1?'lose':'draw');desc=t('resultStats',{turn:state.turn,cities:E.ownCities(state,0).length,pop:E.empire(state,0).pop,tech:state.players[0].tech.length});art='beacon';break;
    }
    const line=el('div',undefined,'guide-copy'),copy=el('div');
    optionArt(line,art);
    copy.append(el('strong',plus('tip')),el('span',desc));line.append(copy);
    const follow=button(title,()=>{
      if(busy||suggestion!==g)return;
      if(g.kind==='result'){openDialog('result');return;}
      if(g.kind==='focus'){focusAt(u.tile,'unit');render();return;}
      if(g.kind==='battle'){selectTile(g.to);return;}
      if(g.to!=null && detailView[layout()])keepTileInView(g.to);
      if(commit(g.actions) && g.kind==='build')toast(t('workDone',{improvement:t(id)}));
    },'primary',!active||busy,'suggestion');
    follow.append(el('span','→'));follow.title=desc;
    follow.dataset.action=g.kind;
    panel.append(line,follow);
  }
  function renderGoals(panel) {
    const p=state.players[0],e=E.empire(state,0);panel.replaceChildren();
    const chain=['agriculture','masonry','writing','engineering','philosophy','astronomy'],learned=chain.filter(id=>p.tech.includes(id)).length;
    const beacon=Math.max(0,...E.ownCities(state,0).map(c=>c.buildings.includes('beacon')?E.BUILDINGS.beacon.cost:c.progress.beacon||0));
    for(const [label,value,text] of [
      p.tech.includes('astronomy')?['beacon',beacon/E.BUILDINGS.beacon.cost,beacon+'/'+E.BUILDINGS.beacon.cost]:['sciencePath',learned/chain.length,learned+'/'+chain.length],
      ['unionPath',Math.min(1,e.cities/5,e.pop/16),e.cities+'/5 · '+e.pop+'/16']
    ]) {
      const row=el('div',undefined,'goal-track'),line=el('div',undefined,'goal-label'),meter=el('span',undefined,'meter'),fill=el('span');
      line.append(el('span',t(label)),el('strong',text));fill.style.width=value*100+'%';meter.append(fill);row.append(line,meter);panel.append(row);
    }
    panel.title=t('goalScience')+' · '+t('goalProgress',{cities:e.cities,pop:e.pop,streak:p.union});
  }
  function renderSelection() {
    const head=$('selection-head'),meta=$('selection-meta'),info=$('selection-info'),hint=$('selection-hint'),actions=$('selection-actions');
    head.replaceChildren();actions.replaceChildren();meta.textContent='';info.textContent='';hint.textContent='';
    const canSee=E.visible(state,0)[selected],known=state.explored[0][selected],tile=state.tiles[selected],city=canSee?E.cityAt(state,selected):null,unit=canSee?E.unitAt(state,selected):null;
    const ready=active&&!state.result&&!busy;
    const art=$('selection-art');art.replaceChildren();
    const portrait=el('canvas');portrait.width=portrait.height=320;art.append(portrait);
    const artCtx=portrait.getContext('2d');
    const kind=selectedKind==='unit'&&unit?unit.kind:city?'city':known?(tile.ruin?'ruin':tile.improvement||tile.terrain):'hidden';
    window.PocketCivArt.portrait(artCtx,kind,city?.pop||1,unit?.owner===1||city?.owner===1,!largePortrait.matches);
    head.parentElement.classList.toggle('aiming',aim!==null);
    if(selectedKind==='unit'&&unit) {
      head.append(el('h2',t(unit.kind)));
      if(city) head.append(button(t('city'),()=>{selectedKind='city';aim=null;render();},'',false,'switch-city'));
      meta.textContent=t('unitStatus',{name:ownerName(unit.owner),hp:unit.hp,max:E.UNITS[unit.kind].hp,moves:unit.moves})+(unit.fortified?' · '+t('wait'):'');
      info.textContent=aim===null?t(unit.kind+'Desc'):t('attackHint',E.combatPreview(state,unit,aim)||{damage:0,hp:0,retaliation:0});
      if(unit.owner===0 && aim===null) {
        meta.textContent='♥ '+unit.hp+'/'+E.UNITS[unit.kind].hp+'   ·   '+plus('moves',{n:unit.moves,max:E.UNITS[unit.kind].move});
        info.textContent=unit.moves===0?t('noMoves'):unit.kind==='worker'?
          (state.players[0].tech.some(id=>['agriculture','masonry','writing','currency'].includes(id)) ? t('workerGround',{terrain:t(tile.terrain)}) : plus('hintWorker')):
          unit.kind==='settler'?t('siteHint'):plus('selected');
        if(unit.kind==='scout' && unit.moves>0)info.textContent=plus('field');
      }
      if(unit.owner===0&&aim!==null) {
        actions.append(button(t('attackAction'),()=>commit({type:'attack',unit:unit.id,to:aim}),'attack-button',!ready,'attack-confirm'));
        actions.append(button(t('cancel'),()=>{aim=null;render();}));
      } else if(unit.owner===0) {
        if(unit.kind==='worker') actions.append(button(t('improve'),()=>openDialog('improve',unit.id),'',!ready,'improve-land'));
        if(E.relief(state,unit).length)actions.append(button('⇆ '+t('rotate'),()=>openDialog('relief',unit.id),'',!ready,'relieve'));
        actions.append(button(t('wait'),()=>commit({type:'wait',unit:unit.id}),'',!ready||!unit.moves,'wait-unit'));
      }
      hint.textContent=unit.owner===0 && aim===null && unit.moves && unit.kind!=='scout' ? t(unit.kind+'Desc'):'';
    } else if(city) {
      head.append(el('h2',t('cityName',{owner:ownerName(city.owner),n:city.name})));
      if(unit)head.append(button(t('unit'),()=>{selectedKind='unit';aim=null;render();},'',false,'switch-unit'));
      meta.textContent=t('cityStatus',{pop:city.pop,hp:city.hp,max:E.cityMaxHp(city)});
      const y=E.cityYield(state,city);
      const d=E.projectDef(city.project);
      info.textContent=city.owner===0?(city.project?(d?t('projectStatus',{name:t(city.project),value:city.progress[city.project]||0,cost:d.cost}):t(city.project)):t('idle')):ownerName(city.owner);
      if(city.owner===0&&d)info.append(el('span',E.canProject(state,city,city.project)?estimate(d.cost-(city.progress[city.project]||0),y.production):t('projectBlocked'),'inline-estimate'));
      if(city.owner===0) {
        actions.append(button(t('chooseProject'),()=>openDialog('city',city.id),'',!ready,'city-production'));
        if(incoming?.to===selected){
          const {unit,to,kind}=incoming;
          actions.append(button(plus('enter',{item:t(kind)}),()=>commit({type:'move',unit,to}),'',!ready,'enter-city'));
        }else actions.append(button(t('empire'),()=>openDialog('empire'),'',false,'city-empire'));
      }
      if(city.owner===0){
        hint.textContent=t('cityRates',{food:sign(y.surplus),production:y.production,science:y.science});
        if(city.pop<8)hint.append(document.createElement('br'),y.surplus>0?t('growthEta',{turns:Math.ceil((E.growthCost(city)-city.food)/y.surplus)}):t('cityFood',{food:city.food,cost:E.growthCost(city)}));
      }
    } else {
      head.append(el('h2',t(!known?'hidden':tile.ruin?'ruinSite':tile.terrain)));
      if(known) {
        const y=E.tileYield(state,selected);meta.textContent=t('tileDetail',{terrain:t(tile.terrain),owner:ownerName(E.ownerAt(state,selected)),...y});
        info.textContent=tile.ruin?plus('reward'):tile.improvement?t(tile.improvement)+' · '+t(tile.improvement+'Desc'):t('emptyHint');
        hint.textContent=t(E.ownCities(state,0).some(c=>E.cityYield(state,c).worked.includes(selected))?'worked':'unworked');
      } else info.textContent=t('emptyHint');
      actions.append(button(t('nextUnit'),nextUnit,'',!ready));
    }
  }
  function draw() {
    const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;
    const dpr=Math.min(2,window.devicePixelRatio||1),width=rect.width,height=rect.height;
    const detail=detailView[layout()],largeTiles=detail&&compactMap.matches;
    const fit=Math.max(1,Math.min((width-24)/E.W,(height-24)/E.H));
    // Frame the seven rows of the opening island, leaving the outer sea for overview.
    const closeUp=Math.max(1.32,Math.min(1.8,height/7.08/fit));
    const zoom=detail?(largeTiles?1.25:closeUp):1;
    const minCell=largeTiles?Math.max(48,Math.min(70,width/6.25)):0;
    zoomButton.textContent=detail?'−':'＋';
    zoomButton.setAttribute('aria-pressed',detail);
    if(canvas.width!==Math.round(width*dpr)||canvas.height!==Math.round(height*dpr)){canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);}
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const target=aim===null && suggestion?.unit?.tile===selected && ['scout','ruins','build','settle'].includes(suggestion.kind)?suggestion.to:null;
    if(followRoute && detail && target!=null){
      const cell=Math.max(minCell,fit*zoom);
      const focus=(axis,span)=>{
        const a=E.xy(selected)[axis]+.5,b=E.xy(target)[axis]+.5;
        const half=Math.max(0,span/(2*cell)-.6);
        const min=Math.max(a,b)-half,max=Math.min(a,b)+half;
        return min>max?(a+b)/2:Math.min(max,Math.max(min,mapCenter?.[axis]??a));
      };
      mapCenter={x:focus('x',width),y:focus('y',height)};
    }
    followRoute=false;
    geometry=window.PocketCivArt.draw(ctx,{state,selected,selectedKind,cursor,aim,zoom,minCell,center:mapCenter,width,height,trail,
      hover:aim===null?(cursor!==selected?cursor:hoverTile):null,
      target});
    canvas.setAttribute('aria-label',t('mapLabel')+' '+tileLabel(cursor));
  }
  function panMap(dx,dy) {
    const {x,y,cell,width,height}=geometry;
    mapCenter={x:(width/2-x+dx)/cell,y:(height/2-y+dy)/cell};
  }
  function keepTileInView(n) {
    const {x,y,cell,width,height}=geometry,q=E.xy(n);
    const px=x+(q.x+.5)*cell,py=y+(q.y+.5)*cell;
    // Keep an adjacent tile in view when selecting near an edge.
    const marginX=Math.min(width/2,cell*1.5),marginY=Math.min(height/2,cell*1.5);
    panMap(px-Math.min(width-marginX,Math.max(marginX,px)),py-Math.min(height-marginY,Math.max(marginY,py)));
  }
  function openDialog(kind,payload) {
    if(!dialog.open)priorFocus=document.activeElement;
    modal={kind,payload};renderDialog();
    if(!dialog.open)dialog.showModal();
    // On the cover the shared header is visually hidden. Focus the printed title.
    if(kind==='intro')body.querySelector('.book-title').focus({preventScroll:true});
  }
  function newIsland() {let seed=freshSeed();if(seed===state.seed)seed=(seed+1)>>>0;openDialog('intro',{seed});}
  function closeDialog() {if(!active&&modal?.kind==='intro')return;dialog.close();modal=null;if(priorFocus?.isConnected)priorFocus.focus();}
  function goLive(loaded) {
    detailView.wide=!loaded;
    if(loaded)state=E.clone(loaded);
    active=true;history=[];aim=null;trail=null;$('notice').hidden=true;
    resetSelection(!loaded);save();closeDialog();render();
    if(state.result)openDialog('result');
  }
  const projectArt={granary:'farm',library:'academy',workshop:'mine',university:'academy',walls:'capital',wealth:'market',study:'academy'};
  function projectCard(city,id,production) {
    const def=E.projectDef(id),built=city.buildings.includes(id),available=E.canProject(state,city,id);
    const selected=city.project===id,progress=city.progress[id]||0;
    const card=button('',()=>{
      if(commit({type:'queue',city:city.id,project:id}))closeDialog();
    },'option project-card'+(selected?' selected':''),!available||!!state.result,'project-'+id);
    card.setAttribute('aria-pressed',String(selected));
    optionArt(card,projectArt[id]||id,true);
    const copy=el('span',undefined,'project-copy'),description=el('small');
    // Keep short phrases and stats together when CJK text wraps beside a face.
    for(const phrase of t(id+'Desc').match(/[^，；。]+[，；。]*/g))description.append(el('span',phrase));
    copy.append(el('strong',((built||selected)?'✓ ':'')+t(id)),description);
    const terms=el('span',undefined,'project-terms');
    if(def){
      const amount=t('productionCost',{cost:def.cost});
      terms.append(el('span',progress?amount+' · '+progress+'/'+def.cost:amount,'cost'));
      if(available)terms.append(el('span',estimate(def.cost-progress,production),'eta-badge'));
    }
    if(!available&&!built){
      const tech=id==='study'?'writing':def?.tech;
      let reason=t('unitCap');
      if(tech&&!state.players[city.owner].tech.includes(tech))reason=t('needTech',{tech:t(tech)});
      else if(id==='settler')reason=city.pop<2?t('population')+' ≥ 2':t('projectBlocked');
      terms.append(el('span',reason,'project-requirement'));
    }
    if(terms.childElementCount)copy.append(terms);
    card.append(copy);
    return card;
  }
  function drawPlan(u,id) {
    const plan=el('section',undefined,'site-plan'),def=E.IMPROVEMENTS[id];
    const p=state.players[0],tech=def.tech,rate=E.forecast(state,0).science;
    const tabs=el('div',undefined,'button-row');
    for(const key of Object.keys(E.IMPROVEMENTS)){
      const option=button(t(key),()=>{modal.plan=key;renderDialog();$('preview-'+key).focus();},
        key===id?'primary':'',false,'preview-'+key);
      option.setAttribute('aria-pressed',key===id);tabs.append(option);
    }
    plan.append(el('strong',plus('plan')),tabs);
    const known=p.tech.includes(tech);
    if(!known){
      const need=E.TECH[tech].requires.filter(k=>!p.tech.includes(k));
      const caption=need.length?t('needTech',{tech:need.map(k=>t(k)).join(' + ')}):
        t(tech)+' · '+estimate(E.TECH[tech].cost-p.science,rate);
      plan.append(button(t('research')+' → '+caption,()=>openDialog('tech'),'site-research'));
    }
    plan.append(el('small',plus('note')+' · '+t('improvementCost',{cost:def.gold})));
    const sites=E.worksites(state,u,id);
    if(!sites.length) plan.append(el('small',plus('none')));
    for(const site of sites) {
      const {x,y}=E.xy(site.tile), delta=Object.entries(site.change).filter(([,v])=>v)
        .map(([k,v])=>t(k)+' '+sign(v)).join(' · ')||'±0';
      const row=el('div',undefined,'site-row');
      const info=el('div');
      info.append(el('b',(x+1)+','+(y+1)+' · '+t(state.tiles[site.tile].terrain)+' · '+delta),
        el('small',t(site.worked?'worked':'unworked')));
      if(site.reasons.length)info.append(el('small',site.reasons.map(r=>workReason(r,u,id)).join(' · ')));
      const go=button(site.cost?plus('go')+' −'+site.cost:t(id),()=>{
        if(site.cost){
          if(commit({type:'move',unit:u.id,to:site.tile})){mapCenter=null;draw();openDialog('improve',u.id);modal.plan=id;renderDialog();}
        } else if(commit({type:'improve',unit:u.id,improvement:id})){
          closeDialog();toast(t('workDone',{improvement:t(id)}));
        }
      },'primary',!!state.result||(!site.cost&&!!site.reasons.length));
      go.dataset.site=site.tile;row.append(info,go);plan.append(row);
    }
    return plan;
  }
  function productionList(current) {
    const list=el('div',undefined,'production-list');
    for(const city of E.ownCities(state,0)){
      const y=E.cityYield(state,city),id=city.project;
      const item=button('',()=>{
        selected=cursor=city.tile;selectedKind='city';aim=null;mapCenter=null;
        render();openDialog('city',city.id);
      },'',city.id===current);
      const eta=E.projectDef(id)?estimate(E.projectDef(id).cost-(city.progress[id]||0),y.production):'';
      item.append(el('strong',t('cityName',{owner:ownerName(0),n:city.name})+' · '+(id?t(id)+' '+eta:'—')),
        el('small',t('cityRates',{food:sign(y.surplus),production:y.production,science:y.science})));
      list.append(item);
    }
    return list;
  }
  function winGoals(){
    const panel=el('section',undefined,'goals');
    panel.append(el('h3',plus('goals')+' · '+t('turnLabel',{turn:state.turn})));
    for(const [icon,label] of [['beacon',t('goalScience')],['town',t('goalUnion')],['guard',plus('conquer')]]){
      const line=el('div',label);optionArt(line,icon);panel.append(line);
    }
    return panel;
  }
  function fold(text,...content){
    const more=el('details');more.append(el('summary',text),...content);return more;
  }
  function welcome(payload) {
    const form=el('form');form.id='setup';
    const sheet=el('div',undefined,'welcome-copy'),wrap=el('div',undefined,'welcome-scene');
    const art=el('img',undefined,'intro-art');art.src='assets/first-steps.webp';art.alt='';art.width=1536;art.height=1024;
    art.onerror=()=>{art.onerror=null;art.src='cover-featured.webp';};
    wrap.append(art);
    const emblem=document.querySelector('.brand-mark').cloneNode(true);
    const crest=el('div',undefined,'crest');crest.append(emblem);
    const title=el('h2',t('title'),'book-title');title.tabIndex=-1;
    sheet.append(crest,title,el('p',plus('slogan'),'slogan'));
    if(corrupt)sheet.append(paragraph('saveCorrupt',null,'small-note'));
    if(!storageOK)sheet.append(paragraph('saveFailed',null,'small-note'));
    const grid=el('div',undefined,'setup-grid');
    for(const [name,options] of [['scenario',E.SCENARIOS],['difficulty',E.DIFFICULTIES]]) {
      const label=el('label',t(name),'field'),select=el('select');select.name=name;select.id='setup-'+name;
      for(const v of options){const option=el('option',t(v));option.value=v;option.selected=v===state[name];select.append(option);}
      label.append(select);grid.append(label);
    }
    const seedLabel=el('label',t('seed'),'field seed-field'),input=el('input');
    Object.assign(input,{id:'setup-seed',name:'seed',type:'number',min:'0',max:'4294967295',step:'1',required:true,value:payload?.seed??(stored?freshSeed():state.seed),inputMode:'numeric'});
    seedLabel.append(input);grid.append(seedLabel);
    const prefs=fold(plus('custom'),grid,paragraph('seedHelp',null,'small-note'),paragraph('difficultyHelp',null,'small-note'));
    prefs.className='preferences';
    const resume=stored && !active;
    const row=el('div',undefined,'intro-actions');
    const start=button(resume?t('newGame'):plus('start')+'  →',()=>{},resume?'':'primary',false,'start-game');
    start.type='submit';
    if(resume)row.append(button(t('continueGame')+' · '+t('turnLabel',{turn:stored.turn}),()=>goLive(stored),'primary',false,'continue-game'));
    row.append(start);
    const warn=el('div',undefined,'replace-note');warn.hidden=true;
    warn.append(el('p',plus('replace')),button(t('cancel'),()=>{warn.hidden=true;row.hidden=false;start.focus();}));
    sheet.append(row,warn,prefs);form.append(wrap,sheet);
    input.addEventListener('invalid',()=>prefs.open=true);
    form.addEventListener('submit',event=>{
      event.preventDefault();
      if(!form.reportValidity())return;
      const launch=()=>{
        if(!form.reportValidity())return;
        state=E.create({seed:Number(input.value),scenario:form.elements.scenario.value,difficulty:form.elements.difficulty.value});
        corrupt=false;goLive();
      };
      if(stored && !stored.result){
        if(!warn.querySelector('#confirm-new'))warn.append(button(plus('start'),launch,'primary',false,'confirm-new'));
        warn.hidden=false;row.hidden=true;warn.querySelector('button').focus();
      }else launch();
    });
    body.append(form);
  }
  function renderDialog() {
    if(!modal)return;
    const {kind,payload}=modal;
    dialog.dataset.view=kind;body.replaceChildren();body.scrollTop=0;
    body.classList.toggle('intro-body',kind==='intro');
    $('dialog-close').hidden=!active&&kind==='intro';
    const titles={intro:'title',relief:'rotate',help:'help',menu:'menu',tech:'research',city:'chooseProject',improve:'improve',empire:'empire',log:'chronicle',restart:'restart',policy:'policy',agenda:'agenda',result:state.result?.winner===0?'win':state.result?.winner===1?'lose':'draw'};
    $('dialog-title').textContent=t(titles[kind]||'title');
    if(kind==='intro') {
      welcome(payload);
    } else if(kind==='relief'){
      const u=state.units.find(v=>v.id===payload);
      body.append(paragraph('rotateTip'));
      const grid=el('div',undefined,'option-grid');
      for(const {tile,ally,cost,back} of E.relief(state,u)){
        const pick=button('',()=>{
          if(commit({type:'relieve',unit:u.id,to:tile})){
            closeDialog();showTrail([u.tile,tile]);
          }
        },'option',false,'relieve-'+tile);
        pick.append(el('strong',t(u.kind)+' ⇆ '+t(ally.kind)),el('small',tileLabel(tile)),
          el('small',t(u.kind)+' '+u.moves+' → '+(u.moves-cost)+' · '+t(ally.kind)+' '+ally.moves+' → '+(ally.moves-back)));
        optionArt(pick,ally.kind);grid.append(pick);
      }
      body.append(grid);
    } else if(kind==='policy') {
      body.append(paragraph('policyHelp'));const grid=el('div',undefined,'option-grid'),p=state.players[0];
      for(const id of Object.keys(E.POLICIES)) {
        const current=(p.policy||'balanced')===id,b=button('',()=>{if(commit({type:'policy',policy:id}))closeDialog();},'option'+(current?' selected':''),!active||!!state.result||current||p.policyTurn===state.turn,'policy-'+id);
        b.append(el('strong',(current?'✓ ':'')+t(policyKey(id))),el('small',policyEffects(id)));optionArt(b,{balanced:'town',growth:'farm',industry:'mine',scholarship:'academy'}[id]||'city');grid.append(b);
      }
      body.append(grid);if(p.policyTurn===state.turn)body.append(paragraph('policyLocked',null,'small-note'));
    } else if(kind==='agenda') {
      const rows=tasks();
      if(rows.length&&!state.result){const list=el('div',undefined,'agenda-list');for(const row of rows)list.append(button(row.symbol+'  '+row.label+'  ↗',row.action,'',!active||busy));body.append(list);}
      else body.append(paragraph('agendaReady'));
      body.append(productionList());
      const roster=el('div',undefined,'production-list');
      for(const u of E.ownUnits(state,0).sort((a,b)=>b.moves-a.moves)){
        const row=button('',()=>{
          closeDialog();selected=cursor=u.tile;selectedKind='unit';aim=null;mapCenter=null;
          render();canvas.focus({preventScroll:true});announce(tileLabel(cursor));
        });
        row.append(el('strong',(u.moves?'⚑ ':'✓ ')+t(u.kind)+' · '+tileLabel(u.tile)),
          el('small',t('unitStatus',{name:ownerName(0),hp:u.hp,max:E.UNITS[u.kind].hp,moves:u.moves})));
        roster.append(row);
      }
      body.append(roster);
      body.append(el('h3',t('turnReport'),'section-label'));
      const entries=state.log.filter(e=>e.owner===0&&e.turn>=state.turn-1).slice(-5);
      if(entries.length){const list=el('ol',undefined,'chronicle');for(const entry of entries)list.append(el('li',t('logLine',{turn:entry.turn,message:logText(entry)})));body.append(list);}else body.append(paragraph('turnQuiet',null,'small-note'));
      body.append(button(t('endTurn')+' →',()=>{closeDialog();finishTurn();},'primary',!active||busy||!!state.result));
    } else if(kind==='help') {
      body.append(paragraph('mapKeys',null,'result-goals'),winGoals());
      const rules=fold(plus('more'),paragraph('policyHelp',null,'help-text'));body.append(rules);
      for(let i=1;i<=8;i++) {
        const entry=paragraph('help'+i,null,'help-text');
        // Some translations begin with a short title, others only have a number.
        const heading=entry.textContent.match(/^[①-⑧](?:\s+[^\s:：]{1,16}\s*[:：])?/);
        if(heading)entry.replaceChildren(el('strong',heading[0]),entry.textContent.slice(heading[0].length));
        rules.append(entry);
      }
      body.append(button(t('backToMap'),closeDialog,'primary'));
    } else if(kind==='menu') {
      const grid=el('div',undefined,'menu-grid');
      for(const [key,fn] of [['empire',()=>openDialog('empire')],['chronicle',()=>openDialog('log')],['help',()=>openDialog('help')],['newGame',newIsland],['restart',()=>openDialog('restart')],['exportSave',exportSave],['importSave',()=>$('import-file').click()]])grid.append(button(t(key),fn,'',false,'menu-'+key));
      body.append(grid,paragraph('saveHint',null,'small-note'));if(!storageOK)body.append(paragraph('saveFailed',null,'small-note'));
    } else if(kind==='tech') {
      body.append(paragraph('scienceStat',{value:state.players[0].science,rate:E.forecast(state,0).science}),paragraph('goalScience',null,'small-note'));
      const grid=el('div',undefined,'option-grid'),locked=el('div',undefined,'option-grid');
      for(const [id,d] of Object.entries(E.TECH)) {
        const known=state.players[0].tech.includes(id),available=E.canResearch(state,0,id),selectedResearch=state.players[0].research===id;
        const b=button('',()=>{if(commit({type:'research',tech:id}))closeDialog();},'option'+(known?' known':'')+(selectedResearch?' selected':''),!active||!!state.result||known||!available, 'tech-'+id);
        b.append(el('strong',(known?'✓ ':selectedResearch?'→ ':'')+t(id)),el('span',known?t('known'):t('techCost',{cost:d.cost}),'cost'),el('small',t(id+'Desc')));
        if(available&&!known)b.append(el('span',estimate(d.cost-state.players[0].science,E.forecast(state,0).science),'eta-badge'));
        if(d.requires.length)b.append(el('small',t('needTech',{tech:d.requires.map(tid=>t(tid)).join(' + ')})));optionArt(b,{agriculture:'farm',masonry:'hill',writing:'academy',bronze:'guard',currency:'market',engineering:'mine',philosophy:'ruin',astronomy:'beacon'}[id]);(available?grid:locked).append(b);
      }
      body.append(grid);
      if(locked.childElementCount){const list=fold(t('research')+' · '+t('requires')+' / '+t('known'),locked);list.open=!grid.childElementCount;body.append(list);}
    } else if(kind==='city') {
      const c=state.cities.find(v=>v.id===payload&&v.owner===0);if(!c){closeDialog();return;}
      const y=E.cityYield(state,c),summary=el('div',undefined,'production-summary'),stats=el('div');
      stats.append(el('strong',t('cityName',{owner:ownerName(0),n:c.name})),
        paragraph('cityRates',{food:sign(y.surplus),production:y.production,science:y.science}),
        paragraph('cityFood',{food:c.food,cost:E.growthCost(c)},'small-note'),
        el('p',t('buildings')+': '+(c.buildings.length?c.buildings.map(id=>t(id)).join(' · '):t('none')),'small-note'));
      const label=el('label',t('focus'),'field'),select=el('select');select.id='city-focus';
      for(const value of E.FOCUS){const o=el('option',t(value));o.value=value;o.selected=c.focus===value;select.append(o);}select.addEventListener('change',()=>{if(commit({type:'focus',city:c.id,focus:select.value}))renderDialog();});select.disabled=!!state.result;label.append(select);
      summary.append(stats,label);
      const cities=E.ownCities(state,0);
      if(cities.length>1)body.append(fold(t('cities')+' · '+cities.length,productionList(c.id)));
      const compare=el('details'),title=el('summary',t('focus')+' · '+t(c.focus));
      compare.append(title);
      for(const focus of E.FOCUS){
        const rates=E.cityYield(state,{...c,focus});
        compare.append(el('p',t(focus)+' · '+t('cityRates',{food:sign(rates.surplus),production:rates.production,science:rates.science}),'small-note'));
      }
      body.append(fold(t('cityName',{owner:ownerName(0),n:c.name})+' · '+t('focus')+' / '+t(c.focus),summary,compare));
      if(c.project&&E.projectDef(c.project)) {
        const d=E.projectDef(c.project),cost=Math.max(0,d.cost-(c.progress[c.project]||0))*3;
        const current=el('div',undefined,'production-current');
        current.append(paragraph('projectStatus',{name:t(c.project),value:c.progress[c.project]||0,cost:d.cost}),
          button(t('rushCost',{cost}),()=>{if(commit({type:'rush',city:c.id})&&!state.result)renderDialog();},'',cost===0||state.players[0].gold<cost||c.completedTurn===state.turn||!!state.result,'rush-project'));
        body.append(current);
      }
      const available=el('div',undefined,'project-grid'),later=el('div',undefined,'project-grid');
      const ids=[...Object.keys(E.UNITS),...Object.keys(E.BUILDINGS),'wealth','study'];
      for(const id of ids) {
        const card=projectCard(c,id,y.production);
        if(c.buildings.includes(id))continue;
        if(E.canProject(state,c,id)){
          if(id===c.project || id==='beacon')available.prepend(card);else available.append(card);
        }else later.append(card);
      }
      body.append(available);
      if(later.childElementCount)body.append(fold(plus('later')+' · '+later.childElementCount,later,paragraph('settlerHint',null,'small-note'),paragraph('unitCap',null,'small-note')));
    } else if(kind==='improve') {
      const u=state.units.find(v=>v.id===payload);if(!u){closeDialog();return;}
      body.append(paragraph('workHere',{terrain:t(state.tiles[u.tile].terrain),gold:state.players[u.owner].gold,moves:u.moves},'work-location'),paragraph('workGuide',null,'small-note'));
      const site=G.build(state,u);
      if(site?.site.cost && !modal.plan && !state.result) {
        const price=E.IMPROVEMENTS[site.id].gold;
        const quick=button(plus('build',{item:t(site.id),cost:price})+' · '+ref(site.to),()=>{
          if(commit(site.actions)){closeDialog();mapCenter=null;draw();toast(t('workDone',{improvement:t(site.id)}));}
        },'primary',false,'work-quick');
        body.append(quick,el('p',plus(site.site.cost?'travel':'here',{to:ref(site.to)}),'small-note'));
      }
      const picker=button(plus('plan'),()=>{modal.plan=modal.plan?null:'farm';renderDialog();},'',false,'site-picker');
      picker.setAttribute('aria-expanded',String(!!modal.plan));body.append(picker);
      if(modal.plan){body.append(drawPlan(u,modal.plan));return;}
      const hasTech=Object.values(E.IMPROVEMENTS).some(d=>state.players[u.owner].tech.includes(d.tech));
      if(Object.values(E.IMPROVEMENTS).some(d=>!state.players[u.owner].tech.includes(d.tech)))body.append(button(t('workResearch'),()=>openDialog('tech'),hasTech?'':'primary',!active||!!state.result,'work-research'));
      const grid=el('div',undefined,'option-grid'),locked=el('div',undefined,'option-grid');
      for(const [id,d] of Object.entries(E.IMPROVEMENTS)){
        const reasons=E.improvementBlockers(state,u,id);
        const b=button('',()=>{if(commit({type:'improve',unit:u.id,improvement:id})){closeDialog();toast(t('workDone',{improvement:t(id)}));}},'option work-option',reasons.length>0||!!state.result,'improve-'+id);
        b.append(el('strong',t(id)),el('small',t(id+'Desc')),el('span',t('improvementCost',{cost:d.gold}),'cost'));
        if(reasons.length){const list=el('ul',undefined,'work-reasons');for(const reason of reasons)list.append(el('li',workReason(reason,u,id)));b.append(list);}
        else b.append(el('small',t('workReady'),'work-ready'));
        optionArt(b,id);(reasons.length?locked:grid).append(b);
      }
      if(grid.childElementCount)body.append(grid);
      if(locked.childElementCount){
        const more=fold(t('improve')+' · '+plus('later'),locked);
        more.open=!grid.childElementCount && hasTech && !site;body.append(more);
      }
    } else if(kind==='empire') {
      body.append(winGoals());const progress=el('div',undefined,'goal-tracks');renderGoals(progress);body.append(progress);
      for(let p=0;p<2;p++) {
        const e=E.empire(state,p),card=el('section',undefined,'empire-card');card.append(el('h3',ownerName(p)),paragraph('goalProgress',{cities:e.cities,pop:e.pop,streak:state.players[p].union}));
        if(p===0){card.append(paragraph('goldStat',{value:state.players[p].gold,rate:sign(e.gold)}),paragraph('scienceStat',{value:state.players[p].science,rate:e.science}));const list=el('div',undefined,'city-list');for(const c of E.ownCities(state,p))list.append(button(t('cityName',{owner:ownerName(p),n:c.name}),()=>{selected=cursor=c.tile;selectedKind='city';aim=null;mapCenter=null;closeDialog();render();}));card.append(list);}body.append(card);
      }
    } else if(kind==='log') {
      const list=el('ol',undefined,'chronicle');for(const entry of state.log.slice().reverse())list.append(el('li',t('logLine',{turn:entry.turn,message:logText(entry)})));body.append(list);
    } else if(kind==='restart') {
      body.append(paragraph('restartAsk'));const row=el('div',undefined,'button-row');row.append(button(t('cancel'),()=>openDialog('menu')),button(t('confirmRestart'),()=>{state=E.create({seed:state.seed,scenario:state.scenario,difficulty:state.difficulty});goLive();},'primary',false,'confirm-restart'));body.append(row);
    } else if(kind==='result'&&state.result) {
      const r=state.result,e=E.empire(state,0);
      const emblem=el('canvas',undefined,'result-emblem');
      emblem.dataset.art={science:'beacon',expansion:'capital',conquest:'guard',deadline:'scout'}[r.reason];
      emblem.width=240;emblem.height=196;emblem.setAttribute('aria-hidden','true');
      paintIllustration(emblem);body.append(emblem);
      const key=r.winner===-1&&r.reason==='expansion'?'resultTie':{science:'resultScience',expansion:'resultExpansion',conquest:'resultConquest',deadline:'resultDeadline'}[r.reason];
      body.append(paragraph(key,{owner:ownerName(r.winner)}),paragraph('resultStats',{turn:r.turn,cities:e.cities,pop:e.pop,tech:state.players[0].tech.length},'result-goals'));
      const row=el('div',undefined,'button-row');row.append(button(t('restart'),()=>openDialog('restart'),'primary'),button(t('newGame'),newIsland),button(t('resumeMap'),closeDialog));body.append(row);
    }
  }
  function logText(e) {
    const key='log'+e.key[0].toUpperCase()+e.key.slice(1);
    return t(key,{owner:ownerName(e.owner),item:e.item?t(e.item):'',city:e.city||''});
  }
  function exportSave() {
    const blob=new Blob([E.serialize(state)],{type:'application/json'}),url=URL.createObjectURL(blob),link=el('a');link.href=url;link.download='pocket-civilization-'+state.seed+'-t'+state.turn+'.json';link.dataset.noLang='';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  $('import-file').addEventListener('change',async event=>{
    const file=event.target.files[0];event.target.value='';if(!file)return;
    try {const value=file.size<=150000?E.deserialize(await file.text()):null;if(!value)throw new Error();goLive(value);toast(t('imported'));}
    catch {const p=paragraph('saveCorrupt',null,'small-note');if(dialog.open)body.prepend(p);else toast(t('saveCorrupt'));}
  });
  canvas.addEventListener('pointerdown',event=>{
    if(event.isPrimary&&event.button===0&&active&&!busy)gesture={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
  });
  canvas.addEventListener('pointermove',event=>{
    if(!gesture && event.pointerType==='mouse' && selectedKind==='unit'){
      const box=canvas.getBoundingClientRect(),col=Math.floor((event.clientX-box.left-geometry.x)/geometry.cell),row=Math.floor((event.clientY-box.top-geometry.y)/geometry.cell);
      const n=col>=0&&col<E.W&&row>=0&&row<E.H?E.idx(col,row):null;
      if(hoverTile!==n){hoverTile=n;draw();}
      return;
    }
    if(gesture?.id!==event.pointerId)return;
    const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
    if(!gesture.moved) {
      if(Math.hypot(dx,dy)<8)return;
      gesture.moved=true;
      canvas.setPointerCapture(event.pointerId);
    }
    if(detailView[layout()]){panMap(-dx,-dy);draw();}
    gesture.x=event.clientX;gesture.y=event.clientY;
  });
  function clearGesture(event) {if(gesture?.id===event.pointerId)gesture=null;}
  canvas.addEventListener('pointercancel',clearGesture);
  canvas.addEventListener('lostpointercapture',clearGesture);
  canvas.addEventListener('pointerleave',event=>{if(!canvas.hasPointerCapture(event.pointerId))clearGesture(event);if(hoverTile!==null){hoverTile=null;draw();}});
  canvas.addEventListener('pointerup',event=>{
    if(gesture?.id!==event.pointerId)return;
    const tapped=!gesture.moved&&Math.hypot(event.clientX-gesture.x,event.clientY-gesture.y)<8;
    gesture=null;
    if(!tapped||!active||busy)return;
    const rect=canvas.getBoundingClientRect();
    const px=event.clientX-rect.left,py=event.clientY-rect.top;
    if(px<0||px>=rect.width||py<0||py>=rect.height)return;
    const x=Math.floor((px-geometry.x)/geometry.cell),y=Math.floor((py-geometry.y)/geometry.cell);
    if(x<0||x>=E.W||y<0||y>=E.H)return;
    const n=E.idx(x,y);
    if(compactMap.matches&&detailView.compact)keepTileInView(n);
    selectTile(n);
  });
  canvas.addEventListener('keydown',event=>{
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    if(!active||busy)return;
    const {x,y}=E.xy(cursor);let n=cursor;
    if(event.key==='ArrowLeft')n=E.idx(Math.max(0,x-1),y);else if(event.key==='ArrowRight')n=E.idx(Math.min(E.W-1,x+1),y);else if(event.key==='ArrowUp')n=E.idx(x,Math.max(0,y-1));else if(event.key==='ArrowDown')n=E.idx(x,Math.min(E.H-1,y+1));else if(event.key==='Enter'||event.key===' '){event.preventDefault();if(!event.repeat)selectTile(cursor);return;}else return;
    event.preventDefault();cursor=n;
    if(compactMap.matches&&detailView.compact)keepTileInView(n);else mapCenter=null;
    draw();announce(tileLabel(n));
  });
  document.addEventListener('keydown',event=>{
    if(dialog.open||!active||event.repeat||['INPUT','SELECT','TEXTAREA'].includes(event.target.tagName)||event.ctrlKey||event.metaKey||event.altKey)return;
    if(event.key.toLowerCase()==='n'){event.preventDefault();nextUnit();}if(event.key.toLowerCase()==='e'){event.preventDefault();finishTurn();}if(event.key.toLowerCase()==='u'){event.preventDefault();undo();}
  });
  $('research').addEventListener('click',()=>openDialog('tech'));$('empire').addEventListener('click',()=>openDialog('empire'));
  $('policy').addEventListener('click',()=>openDialog('policy'));$('agenda').addEventListener('click',()=>openDialog('agenda'));
  $('help').addEventListener('click',()=>openDialog('help'));$('menu').addEventListener('click',()=>openDialog('menu'));
  $('undo').addEventListener('click',undo);$('next-unit').addEventListener('click',nextUnit);$('end-turn').addEventListener('click',finishTurn);
  zoomButton.addEventListener('click',()=>{const key=layout();detailView[key]=!detailView[key];mapCenter=null;followRoute=true;draw();});
  compactMap.addEventListener('change',()=>{mapCenter=null;draw();});
  largePortrait.addEventListener('change',renderSelection);
  $('dialog-close').addEventListener('click',closeDialog);dialog.addEventListener('cancel',event=>{event.preventDefault();closeDialog();});
  new ResizeObserver(()=>{followRoute=true;draw();}).observe($('map-stage'));
  window.addEventListener('pocketciv:artready',()=>{
    render();
    document.querySelectorAll('canvas[data-art]').forEach(paintIllustration);
  });
  window.addEventListener('boopland:languagechange',()=>{I.apply();$('notice').hidden=true;render();announce(tileLabel(cursor));if(modal)renderDialog();});
  window.addEventListener('pagehide',()=>{if(active)save();});
  window.PocketCivGame=Object.freeze({snapshot:()=>E.clone(state),tilePoint(n){const r=canvas.getBoundingClientRect(),c=E.xy(n);return {x:r.left+geometry.x+(c.x+.5)*geometry.cell,y:r.top+geometry.y+(c.y+.5)*geometry.cell};}});
  I.apply();render();openDialog('intro');
})();
