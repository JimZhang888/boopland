exec((__import__('pathlib').Path(__file__).parent/'edit.py').read_text(encoding='utf-8').split('# Variable,')[0])
import re
languages=['zh-CN','en','ja','ko','fr','de','es','pt-BR']
notes={
'paper-flight':('game.js','#instructions',[
'2.6 秒内连续击落：5 连击双倍、10 连击三倍；受伤中断。橡皮擦不加连击，靠近道具即可吸附。',
'Chain takedowns within 2.6 s: ×2 at 5, ×3 at 10. Damage breaks the chain. Erasers do not build it; nearby pickups are attracted.',
'2.6秒以内の連続撃墜で5回は2倍、10回は3倍。被弾で解除。消しゴムは連鎖対象外。近くのアイテムを吸収。',
'2.6초 안에 연속 격추하면 5회에 2배, 10회에 3배. 피격 시 초기화됩니다. 지우개는 연속 격추에서 제외되며 가까운 아이템은 끌려옵니다.',
'Enchaînez en 2,6 s : ×2 à 5, ×3 à 10. Un dégât rompt la série. La gomme ne la prolonge pas. Les bonus proches sont attirés.',
'Abschüsse binnen 2,6 s: ×2 ab 5, ×3 ab 10. Schaden beendet die Serie. Radierer zählen nicht. Nahe Extras werden angezogen.',
'Derribos en 2,6 s: ×2 con 5, ×3 con 10. El daño corta la racha. La goma no la aumenta; los objetos cercanos se atraen.',
'Abates em até 2,6 s: ×2 com 5, ×3 com 10. Dano quebra a sequência. A borracha não conta; itens próximos são atraídos.']),
'office-slacker':('game.js','#help-dialog',[
'在接近或回头警告时继续摸鱼至少 0.3 秒，再安全躲过巡视，可获得 26–50 分冒险奖励。',
'Slack for at least 0.3 s during an approach or turn warning, then evade the inspection to earn 26–50 bonus points.',
'接近・振り返りの警告中に0.3秒以上サボり、その後見つからずに巡回を終えると26〜50点のボーナス。',
'접근 또는 뒤돌아보기 경고 중 0.3초 이상 쉬다가 점검을 무사히 피하면 26~50점 보너스를 얻습니다.',
'Flânez au moins 0,3 s pendant un avertissement, puis évitez le contrôle pour gagner 26 à 50 points bonus.',
'Trödle während einer Annäherungs- oder Umkehrwarnung mindestens 0,3 s und entkomme der Kontrolle für 26–50 Bonuspunkte.',
'Descansa al menos 0,3 s durante un aviso y evita la inspección para ganar de 26 a 50 puntos extra.',
'Enrole por pelo menos 0,3 s durante um aviso e escape da inspeção para ganhar de 26 a 50 pontos extras.']),
'parcel-sorter':('app.js','#helpDialog .help-steps',[
'包裹进入传送带最后一段后，正确投递的基础分由 10 提高到 15，仍享受连击倍率；迟到会损失机会。',
'Correct deliveries in the final belt section earn 15 base points instead of 10, multiplied by your combo. Letting them pass still costs a chance.',
'ベルト終盤で正しく仕分けると基本点が10から15へ。コンボ倍率も適用。通過させると失敗です。',
'벨트 마지막 구간에서 정확히 분류하면 기본 점수가 10점에서 15점으로 오르고 연속 배율도 적용됩니다. 놓치면 기회를 잃습니다.',
'Dans la dernière section, une bonne livraison vaut 15 points au lieu de 10, avec le multiplicateur. Un colis manqué coûte une chance.',
'Im letzten Bandabschnitt bringt eine korrekte Lieferung 15 statt 10 Basispunkte, inklusive Serienfaktor. Verpasste Pakete kosten eine Chance.',
'En el tramo final, entregar bien da 15 puntos base en vez de 10, con multiplicador. Dejar pasar el paquete cuesta una oportunidad.',
'No trecho final, a entrega correta vale 15 pontos base em vez de 10, com multiplicador. Deixar passar custa uma chance.']),
'one-cast':('game.js',None,[
'连钓越多，等待越短。钓到 4 条后，完美收杆更容易遇见本次尚未钓到的鱼。',
'Longer streaks shorten the wait. After four catches, perfect reels favour fish not yet caught on this trip.',
'連続で釣るほど待ち時間が短縮。4匹釣った後は、完璧な引き上げで今回まだ釣っていない魚に会いやすくなります。',
'연속으로 낚을수록 대기 시간이 줄어듭니다. 4마리 이후 완벽하게 당기면 이번 여행에서 못 잡은 물고기의 확률이 높아집니다.',
'Les séries raccourcissent l’attente. Après quatre prises, les ferrages parfaits favorisent les poissons encore absents de cette sortie.',
'Längere Serien verkürzen die Wartezeit. Nach vier Fängen begünstigt perfektes Einholen bisher auf dieser Tour ungefangene Fische.',
'Las rachas reducen la espera. Tras cuatro capturas, los tirones perfectos favorecen peces aún no capturados en esta salida.',
'Sequências reduzem a espera. Após quatro capturas, puxadas perfeitas favorecem peixes ainda não pescados nesta viagem.']),
'memory-album':('game.js','#rules',[
'每局可预览一次：全部照片展示 2.2 秒，计入 4 次翻牌。每次重新洗牌都会从完整图集中抽选照片。',
'Preview once per round: reveal every photo for 2.2 s at a cost of four flips. New rounds draw photos from the full collection.',
'各ラウンド1回、4回分のめくりで全写真を2.2秒確認できます。毎回、全コレクションから写真を選びます。',
'매 판 한 번, 뒤집기 4회 비용으로 모든 사진을 2.2초 동안 확인할 수 있습니다. 새 판은 전체 사진에서 선택합니다.',
'Un aperçu par manche révèle les photos pendant 2,2 s et compte quatre retournements. Les photos viennent de toute la collection.',
'Einmal pro Runde alle Fotos 2,2 s ansehen; das zählt als vier Aufdeckungen. Neue Runden nutzen die gesamte Sammlung.',
'Una vista previa por ronda revela todo durante 2,2 s y cuesta cuatro volteos. Se eligen fotos de toda la colección.',
'Uma prévia por rodada revela tudo por 2,2 s e custa quatro viradas. As fotos são escolhidas da coleção completa.'])}
for slug,(main,selector,strings) in notes.items():
    dictionary={lang:{'note':s} for lang,s in zip(languages,strings)}
    script="window.BooplandI18n.register('qualityNotes',"+json.dumps(dictionary,ensure_ascii=False)+");\n"
    if selector:
        script+='''(() => {function mount(){const host=document.querySelector(SELECTOR);if(!host)return;const p=document.createElement('p');p.dataset.i18n='qualityNotes.note';p.textContent=BooplandI18n.t('qualityNotes.note');p.style.cssText='font-size:12px;line-height:1.45';host.append(p);}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();})();\n'''.replace('SELECTOR',json.dumps(selector))
    write(f'games/{slug}/notes.js',script)
    p=f'games/{slug}/index.html';s=read(p);match=re.search(r'<script\b[^>]*\bsrc=[\'"](?:\./)?'+re.escape(main)+r'[\'"][^>]*>',s)
    defer=' defer' if 'defer' in match.group(0) else ''
    write(p,s[:match.start()]+f'<script{defer} src="./notes.js"></script>\n'+s[match.start():])
patch('games/one-cast/game.js',"$('dialog-body').replaceChildren(ol);", "const note=document.createElement('p');note.textContent=BooplandI18n.t('qualityNotes.note');$('dialog-body').replaceChildren(ol,note);")
