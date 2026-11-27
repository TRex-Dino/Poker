import { tableSeats, seatGuide } from "../table/positions.js";
import { lessons } from "../course/catalog.js";

const glossary=[
 ...Object.entries(seatGuide).map(([key,[name,ex]])=>[key+' · '+name,{UTG:'under the gun утг ранняя',HJ:'hijack хайджек средняя хиджек',CO:'cutoff катофф катоф ко',BTN:'button баттон батон дилер д',SB:'small blind сб',BB:'big blind бб большой блайнд'}[key],ex]),
 ['Префлоп','preflop до флопа','Общих карт пока 0. У каждого участника две закрытые карты. Первый круг ставок.'],
 ['Флоп','flop','Первые 3 общие карты открывают сразу. Идёт следующий круг ставок.'],
 ['Тёрн','turn терн','К первым трём добавляют 4-ю общую карту. До конца останется одна карта.'],
 ['Ривер','river ривэр','Открыли 5-ю, последнюю общую карту. Остался последний круг ставок.'],
 ['Фолд / пас','fold сброс фолдить сбрасывать','Сбросить карты и выйти из этой раздачи. Уже вложенные фишки остаются в банке.'],
 ['Чек','check пропуск','Передать ход бесплатно. Так можно сделать, если сейчас нечего доплачивать.'],
 ['Колл','call коллировать уравнять оплатить','Уравнять ставку. Если у тебя уже внесено 200, а соперник повысил до 500, доплата равна 300.'],
 ['Бет / рейз','bet raise бетсайзинг сайзинг повышение','Бет открывает ставки на улице, рейз повышает уже сделанную ставку. «До 600» означает всего 600 от тебя в этом круге.'],
 ['Лимп','limp лимпер лимперы','Войти до флопа за сумму большого блайнда, когда ещё никто не повысил.'],
 ['3-бет / 4-бет','3bet 4bet трибет три-бет ререйз переставить','До флопа блайнд 200 → первый рейз до 500 → 3-бет до 1 500 → 4-бет до 3 500. Цифры в названиях обозначают порядок повышения.'],
 ['Пуш / олл-ин','push shove ва-банк all-in оллин','Поставить все оставшиеся фишки. Рестил — попытка забрать банк повторным повышением против игрока, который мог открыться со слабой рукой.'],
 ['Анте / BBA','big blind ante бба мёртвые фишки','Анте добавляется в начальный банк. При BBA один такой взнос за стол делает большой блайнд. Анте не засчитывают в цену его колла.'],
 ['Стек','stack эффективный глубина','Фишки игрока. Если у тебя 50 ББ, а у одного соперника 20 ББ, между вами можно разыграть по 20 ББ. Это эффективный стек.'],
 ['Диапазон','range спектр рендж','Набор возможных рук игрока. После его действий одни руки становятся вероятнее других.'],
 ['Эквити','equity доля банка','Средняя доля банка при вскрытии против заданных рук. Без дележей 30% эквити означает примерно 30 побед из 100.'],
 ['Шансы банка','pot odds цена колла порог','Нужная для колла доля итогового банка. В центре уже 1 500 со ставкой соперника, доплатить 500: 500 / (1 500 + 500) = 25%.'],
 ['EV','ев матожидание ожидание chipEV чипев','Средний результат одного решения с учётом всех исходов. Получать 200 в половине случаев и терять 100 в остальных означает в среднем +50 фишек.'],
 ['SPR','спр stack to pot ratio','Отношение эффективного остатка к банку. Можно вложить ещё по 30 ББ при банке 10 ББ: SPR = 3.'],
 ['ICM','исм айсиэм баббл выплаты','Модель переводит турнирные стеки в ожидаемые призовые с учётом выплат за места. На границе призов риск потерять все фишки особенно дорог.'],
 ['Аут / дро','out draw гатшот флеш-дро стрит-дро','Дро — пока незавершённая комбинация. Аут — карта, помогающая догнать соперника. Для расчёта победы учитывай, какие улучшения действительно выигрывают.'],
 ['Кикер','kicker','Дополнительная карта, которая может решить спор при одинаковой паре. На столе A-7-4-3-2 пара тузов с королём обыгрывает пару тузов с дамой.'],
 ['Контбет','c-bet cbet ставка продолжения баррель','Ставка на флопе того, кто последним повышал до флопа. Вторая ставка того же игрока на тёрне часто называется вторым баррелем.'],
 ['Блеф-кетчер','bluff catcher блефкетчер блеф-кэтчер','Рука, с которой можно выиграть против блефа, но которая проигрывает ставкам соперника на добор.'],
 ['Блокер','blocker блокеры','Твоя карта исключает сочетания у соперника. Если A♠ у тебя, у соперника не может быть флеша с A♠.'],
 ['Натс','nuts натсы натсовый','Лучшая возможная комбинация на данном столе. На следующей общей карте она может поменяться.'],
 ['Пара / сет','pair set тройка карманная пара','С Q♣ Q♦ у вас пара ещё до флопа. Если выйдет Q♥, получите сет — три дамы, две из которых у вас в руке.'],
 ['Стрит','straight последовательность','Пять карт подряд по рангу. С 8♠ 7♠ на 6♦ 9♣ K♥ любая пятёрка или десятка закроет стрит.'],
 ['Флеш','flush флэш масть','Пять карт одной масти. С A♥ 5♥ на K♥ 8♥ 2♣ у вас четыре червы, до флеша нужна ещё одна.'],
 ['Фулл-хаус','full house фулл','Тройка и пара в лучших пяти картах. Три короля и две двойки побеждают любой флеш.'],
 ['СНГ / MTT','снг sit and go sng мтт многостоловый турнир','СНГ — турнир, который начинается, когда наберутся участники. MTT — многостоловый турнир. Оба термина описывают формат игры.'],
 ['Чек-рейз','check raise чекрейз','Вы пропустили ход, соперник поставил, вы повышаете его ставку в том же круге торговли.'],
 ['Полярный диапазон','полярный поляризация','Очень сильные руки для добора и слабые руки для блефа. С руками средней силы игрок в этом примере чекает.'],
 ['Добор / вэлью','value велью оплата','Ставка, которую готова уравнять более слабая рука. Сравни размер ставки и вероятность получить оплату.'],
 ['Хедз-ап','heads up HU один на один','Два игрока остались в раздаче. Если и сам стол рассчитан на двоих, кнопка ставит малый блайнд и ходит первой до флопа.'],
 ['VPIP / PFR','впип пфр статистика наблюдения','VPIP — доля раздач, где игрок добровольно вложил фишки до флопа. PFR — доля всех раздач, где он повышал до флопа.'],
 ['Обозначения рук','suited offsuit s o K8o AJs T9s','s — одной масти, o — разных мастей. K8o может быть K♣ 8♦. T обозначает десятку, J — валета, Q — даму, K — короля, A — туза.'],
 ['GTO / солвер','гто solver равновесие','Солвер рассчитывает стратегию для заданной модели игры. GTO — стратегия равновесия в такой модели.'],
 ['Мультипот','multiway многосторонний банк','В раздаче трое или больше. Чтобы чистый блеф сразу выиграл банк, сбросить должны все соперники.']
];

const normalizeTerm=s=>String(s).toLowerCase().replaceAll('ё','е').trim();
function bindGlossary(){
const termDialog=document.createElement('dialog');
termDialog.className='terms-dialog';termDialog.setAttribute('aria-labelledby','terms-heading');
termDialog.innerHTML='<form method="dialog"><h2 id="terms-heading">Словарь за столом</h2><button class="ghost" aria-label="Закрыть словарь">Закрыть ×</button></form><label class="lookup">Найти слово или место<input type="search" placeholder="Например, HJ или ривер"></label><div class="term-results"></div>';
document.body.append(termDialog);
termDialog.addEventListener('keydown',event=>{
 if(event.key==='Escape'){event.preventDefault();termDialog.close();}
});
const lookup=termDialog.querySelector('input');
const room=document.createElement('div');
room.className='seat-lookup';
termDialog.querySelector('.lookup').after(room);
let lookupSeats=6;
function seatMap(search){
 const seats = tableSeats(lookupSeats);
 const coords={2:[[50,14],[50,84]],3:[[50,14],[84,75],[16,75]],4:[[18,25],[82,25],[82,75],[18,75]],6:[[15,28],[50,14],[85,28],[85,73],[50,84],[15,73]]}[seats.length];
 room.innerHTML='<small>Места в порядке хода до общих карт</small><div class="mini-felt">'+seats.map((seat,i)=>`<button type="button" data-find-seat="${seat}" aria-pressed="${search.toUpperCase()===seat}" style="left:${coords[i][0]}%;top:${coords[i][1]}%">${i+1} · ${seat==='BTN'&&seats.length===2?'BTN/SB':seat}</button>`).join('')+'</div>';
}
room.addEventListener('click',e=>{const b=e.target.closest('[data-find-seat]');if(!b)return;lookup.value=b.dataset.findSeat;listTerms(lookup.value);room.querySelector('[data-find-seat="'+lookup.value+'"]').focus();});
function listTerms(search){
 const words=normalizeTerm(search).split(/\s+/).filter(Boolean);
 const exact=glossary.find(row=>normalizeTerm(row[0].split(' · ')[0])===normalizeTerm(search));
 const list=exact?[exact]:glossary.filter(row=>words.every(word=>normalizeTerm(row.join(' ')).includes(word)));
 const showMap=!words.length||Object.keys(seatGuide).some(seat=>list.some(row=>row[0].startsWith(seat+' · ')));
 room.hidden=!showMap;if(showMap)seatMap(search);
 const detail=(name,meaning)=>{
  if(lookupSeats===2&&name.startsWith('BTN ·'))return 'При двух игроках здесь одновременно кнопка D и малый блайнд. До флопа ходит первым, после флопа — последним.';
  if(lookupSeats===2&&name.startsWith('BB ·'))return 'Второй из двух игроков. До флопа отвечает после кнопки, после открытия общих карт действует первым.';
  if(lookupSeats===4&&name.startsWith('UTG ·'))return 'При четырёх игроках на этом столе это первое место до флопа, непосредственно перед кнопкой.';
  return meaning;
 };
 termDialog.querySelector('.term-results').innerHTML=list.map(([name,,meaning])=>`<div><h3>${name}</h3><p>${detail(name,meaning)}</p></div>`).join('')||'<p>Такого слова в словаре пока нет. Попробуй ввести его начало.</p>';
}
lookup.addEventListener('input',()=>listTerms(lookup.value));
function openDefinition(word=''){
 lookup.value=word;listTerms(word);
 termDialog.showModal();lookup.focus();termDialog.scrollTop=0;
}
document.addEventListener('click',e=>{
 const def=e.target.closest('[data-definition]');
 if(def){lookupSeats=Number(def.dataset.seats)||6;openDefinition(def.dataset.definition);}
 if(e.target===termDialog){const r=termDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)termDialog.close();}
});
}

const inlineTerm=/(?<![\p{L}\d])(?:UTG|HJ|CO|BTN|SB|BB|BBA|SPR|ICM|EV|VPIP|PFR|GTO|ривер(?:е|а|у|ом)?|т[её]рн(?:е|а|у|ом)?|флоп(?:е|а|у|ом)?|префлоп(?:е|а|у|ом)?)(?![\p{L}\d])/giu;
function markWords(main){
 const candidates=main.querySelectorAll('.chapter>div>p,.deep p,.brief p,.study-case p,.quiz h3,.quiz .feedback,.verdict p,.felt figcaption');
 for(const container of candidates){
  const walker=document.createTreeWalker(container,NodeFilter.SHOW_TEXT),nodes=[];
  while(walker.nextNode())if(!walker.currentNode.parentElement.closest('a,button,summary,textarea'))nodes.push(walker.currentNode);
  for(const node of nodes){
   const str=node.nodeValue,matches=[...str.matchAll(inlineTerm)];if(!matches.length)continue;
   const frag=document.createDocumentFragment();let offset=0;
   for(const m of matches){const name=m[0],btn=document.createElement('button');btn.type='button';btn.className='word-help';btn.dataset.definition=name.replace(/(ривер|т[её]рн|флоп)(е|а|у|ом)$/iu,'$1');btn.textContent=name;frag.append(str.slice(offset,m.index),btn);offset=m.index+name.length;}
   frag.append(str.slice(offset));node.replaceWith(frag);
  }
 }
}
function chapterWords(n){
 return `<details class="local-terms"><summary>Слова этой главы</summary><dl class="hand-terms">${lessons[n-1].quick.terms.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl><button type="button" class="ghost" data-definition="">Найти другое слово</button></details>`;
}

export { bindGlossary, markWords, chapterWords };
