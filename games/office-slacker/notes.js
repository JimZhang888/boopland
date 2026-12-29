// Retain the numeric v1 record for older pages. Everything else is additive.
window.OfficeBook = (() => {
  'use strict';
  const pageStorage = () => window.BooplandFeed?.storage ?? window.BooplandStorage ?? localStorage;
  if (!window.OfficeSlacker) return;
  const legacy='boopland-office-slacker-v1', key='boopland-office-slacker-v2';
  const E=OfficeSlacker;
  let saved=true;
  function read(name) {
    let raw;
    try { raw=pageStorage().getItem(name); } catch { saved=false; }
    try { return JSON.parse(raw); } catch { return null; }
  }
  let book=E.cleanBook(read(key),read(legacy));
  function save(game) {
    const latest=E.cleanBook(read(key),read(legacy));
    if(latest.date===E.dayKey()&&book.date!==latest.date){
      for(const field of ['best','peak','wins'])book[field]=Math.max(book[field],latest[field]);
      book.deskBest=book.deskBest.map((n,i)=>Math.max(n,latest.deskBest[i]));
      for(const field of ['badges','stamps','tasks'])book[field]=[...new Set([...book[field],...latest[field]])];
      book.date=latest.date;
      book.dailyBest=latest.dailyBest;
      book.cleared=latest.cleared;
    }
    const before=book;
    book=E.record(book,game);
    if(before.date===E.dayKey() && before.date!==game.plan.date){
      book.date=before.date;
      book.dailyBest=before.dailyBest;
      book.cleared=before.cleared;
    }
    try {
      pageStorage().setItem(key,JSON.stringify(book));
      pageStorage().setItem(legacy,JSON.stringify(book.best));
      saved=true;
    } catch { saved=false; }
    return { high:book.best>before.best, earned:book.badges.filter(id=>!before.badges.includes(id)) };
  }
  function entry(host,earned,label,detail) {
    const row=document.createElement('div'), title=document.createElement('b');
    if (earned) row.className='earned';
    title.textContent=(earned?'✓ ':'○ ')+label;
    row.append(title,document.createTextNode(detail));
    document.getElementById(host).append(row);
  }
  function render(t) {
    const $=id=>document.getElementById(id);
    $('totals').textContent=t('best')+' '+book.best+' · '+t('wins')+' '+book.wins+' · '+t('runs')+' '+book.peak;
    $('desks').replaceChildren(); $('badges').replaceChildren();
    book.deskBest.forEach((score,i)=>entry('desks',book.stamps.includes(i),t('desk'+i),String(score)));
    const today=E.dayKey();
    $('today').textContent=t('daily')+' · '+today+' · '+(today===book.date?book.dailyBest+(book.cleared?' ✓':''):'—');
    E.badges.forEach((id,i)=>entry('badges',book.badges.includes(id),t('medal'+i),t('earn'+i)+(i===4?' '+book.tasks.length+'/6':i===5?' '+book.stamps.length+'/3':'')));
    $('save-info').textContent=t(saved?'saved':'memoryOnly');
  }
  return {save,render,get best(){return book.best;},get saved(){return saved;},get data(){return book;}};
})();
