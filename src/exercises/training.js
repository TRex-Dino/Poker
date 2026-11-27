import { record, save } from "../course/storage.js";
import { lessonLink } from "../course/catalog.js";
import { felt } from "../table/felt.js";
import { escapeText, nfmt, nfmtOrText } from "../ui/format.js";

const drills=[
 {name:'Кража блайндов',chapter:9,unit:'фишек',field:'Ожидание рейза относительно фолда'},
 {name:'Цена колла с дро',chapter:5,unit:'%',field:'Порог окупаемости колла'},
 {name:'Блеф-кетчер на ривере',chapter:16,unit:'%',field:'Доля блефов в диапазоне ставки'},
 {name:'Цена риска по ICM',chapter:17,unit:'%',field:'Денежный порог для колла'},
 {name:'Чтение соперника по неполным данным',chapter:18,unit:'блефов',field:'Сколько ещё блефов нужно для прибыльного колла'}
];
function prizeShare(stacks,seat,prizes){
 const sum=stacks.reduce((a,b)=>a+b,0),own=stacks[seat];
 if(!own)return 0;
 const first=own/sum;
 let second=0;
 for(const [i,stack] of stacks.entries()){
  if(i!==seat&&stack>0)second+=stack/sum*own/(sum-stack);
 }
 return prizes[0]*first+prizes[1]*second;
}
function drillCase(kind,seed){
 let state=seed>>>0;
 function pick(values){
  state=(Math.imul(state,1664525)+1013904223)>>>0;
  return values[Math.floor(state/4294967296*values.length)];
 }
 const base={hero:'BTN',hand:['J♣','9♣'],pot:0,blind:'100 / 200',stack:'30 ББ до раздачи',actions:{UTG:'сброс',HJ:'сброс',CO:'сброс'}};
 if(kind===0){
  const ante=pick([0,200]),bet=pick([400,450,500,550,600]),fold=pick([28,36,48,52,64,72]);
  const pot=300+ante,value=(fold*pot-(100-fold)*bet)/100;
  const scene={...base,pot,hand:pick([['K♠','8♦'],['A♥','4♣'],['Q♠','8♣']]),street:'Префлоп',blind:'100 / 200 · анте '+ante,actions:{...base.actions,SB:'100',BB:ante?'200 + BBA':'200'},note:'До вас все сбросили. Блайнды вместе сдаются в '+fold+'% случаев. Для упражнения при любом продолжении вы теряете ровно '+bet+' фишек.'};
  return {scene,prompt:'Выберите между фолдом и открытием до '+bet+' в заданной модели.',value,options:['Сброс','Рейз до '+bet],answer:value>0?1:0,explain:fold+'% × '+pot+' − '+(100-fold)+'% × '+bet+' = '+nfmt(value)+' фишек. Сброс даёт ноль. За реальным столом добавьте ценность игры после колла.'};
 }
 if(kind===1){
  const pot=pick([1600,2000,2400,3200]),bet=pick([200,400,600,800,1200]);
  const flush=pick([true,false]),outs=flush?9:8;
  const total=pot+2*bet,value=100*bet/total,equity=100*outs/46;
  const scene={...base,hand:flush?['A♥','5♥']:['8♠','7♠'],boardCards:flush?['K♥','8♥','2♣','J♠']:['6♦','9♣','K♥','2♠'],pot:pot+bet,street:'Тёрн',stack:'вы покрываете ставку',actions:{...base.actions,SB:'сброс',BB:'олл-ин '+bet},note:'До ставки в банке '+nfmt(pot)+'. Соперник поставил последние '+bet+'. В учебной модели каждое из '+outs+' попаданий выигрывает, все остальные риверы проигрывают.'};
  return {scene,prompt:'Стоит ли платить за последнюю карту?',value,options:['Сброс','Колл '+bet],answer:equity>value?1:0,explain:'Цена '+bet+'/'+nfmt(total)+' ≈ '+nfmt(value)+'%. Вероятность победы '+outs+'/46 ≈ '+nfmt(equity)+'%. Ожидание колла '+nfmt(total*outs/46-bet)+' фишек.'};
 }
 if(kind===2){
  const pot=pick([2000,3000,4000]),bet=pick([800,1200,1600,2400]);
  const valueHands=pick([6,8,10,12]),bluffs=pick([2,3,4,5,6]),freq=pick([40,50,65,75,90]);
  const weighted=bluffs*freq/100,value=100*weighted/(weighted+valueHands),price=100*bet/(pot+2*bet);
  const scene={...base,hand:['A♣','J♦'],boardCards:['A♥','10♠','6♣','4♦','2♠'],pot:pot+bet,street:'Ривер',stack:'вы замыкаете торговлю',actions:{...base.actions,SB:'сброс',BB:'ставка '+bet},note:'Банк до ставки '+nfmt(pot)+'. В заданном диапазоне '+valueHands+' сочетаний сильнее и '+bluffs+' промахов слабее. Все сочетания до ставки равновероятны. Сильные ставят всегда, промахи — в '+freq+'% случаев. Ничьих нет.'};
  return {scene,prompt:'Достаточно ли блефов среди ставок для колла?',value,options:['Сброс','Колл '+bet],answer:value>price?1:0,explain:'Вес блефов '+bluffs+' × '+freq+'% = '+weighted.toLocaleString('ru-RU',{maximumFractionDigits:2})+'. Их доля среди ставок '+nfmt(value)+'%, для колла нужно '+nfmt(price)+'%. Считать все промахи блефами означало бы завысить эквити.'};
 }
 if(kind===4){
  const pot=2000,bet=pick([500,1000,1500]),totalHands=11;
  const bluffs=pick([0,1,2,3,4]),hidden=pick([1,2,3,4,5,6]);
  const shownValue=totalHands-bluffs-hidden,finalPot=pot+2*bet;
  const needed=Math.floor(totalHands*bet/finalPot)+1;
  const value=Math.max(0,needed-bluffs);
  const answer=value===0?1:value>hidden?0:2;
  const scene={...base,hero:'BB',hand:['K♥','Q♣'],boardCards:['K♠','10♥','7♣','4♦','2♠'],pot:pot+bet,street:'Ривер',stack:'5 000 перед коллом',actions:{UTG:'сброс',HJ:'сброс',CO:'сброс',BTN:'ставка '+bet,SB:'сброс',BB:'чек'},note:'До ставки в банке 2 000. Вы бьёте только блефы. В журнале 11 похожих ставок BTN против BB этого же размера относительно банка. Показаны '+bluffs+' блефов и '+shownValue+' рук сильнее вашей. В остальных '+hidden+' случаях карты остались закрыты. Для упражнения частоты после заполнения этих 11 записей примем за частоты следующей ставки. Ничьих нет.'};
  return {scene,prompt:'Какое решение выдержит все возможные варианты скрытых карт?',value,options:['Фолд при любом заполнении','Колл при любом заполнении','Решение зависит от скрытых рук'],answer,hint:'Ищите первый целый вес блефов, при котором колл прибыльнее фолда. Введите 0, если уже известных достаточно. Ответ может превысить число скрытых рук.',explain:'Для колла нужно больше '+nfmt(100*bet/finalPot)+'% блефов, то есть хотя бы '+needed+' из 11. Уже известны '+bluffs+', недостаёт '+value+'. Скрытых ставок '+hidden+'. По этому журналу доля может лежать от '+nfmt(100*bluffs/11)+'% до '+nfmt(100*(bluffs+hidden)/11)+'%. В реальной игре эта граница описывает только старые записи: новый соперник или другой размер ставки потребуют отдельного наблюдения.'};
 }
 // Three players, the button covers hero, the uninvolved stack survives either result.
 const h=pick([12,16,20]),v=h+pick([4,8,12]),third=pick([3,7,10,14]),prizes=pick([[70,30],[65,35],[60,40]]);
 const fold=prizeShare([h,v,third],0,prizes),win=prizeShare([2*h,v-h,third],0,prizes);
 const value=100*fold/win,equity=pick([52,55,58,61,64,68,72]);
 const scene={...base,count:3,hero:'BB',hand:['A♠','Q♠'],pot:h+' тыс. эффективно',potLabel:'Ставка к решению',street:'Финал · ICM',blind:'платежи пренебрежимо малы',stack:h+' тыс. до хода',actions:{BTN:'пуш',SB:'сброс'},note:'Стеки до решения: у вас '+h+' тыс., у BTN '+v+' тыс., у SB '+third+' тыс. Выплаты '+prizes.join(' / ')+' / 0. При фолде стеки в модели остаются исходными. Эквити руки против пуша задано: '+equity+'%, делёжек нет.'};
 return {scene,prompt:'Колл или сброс по ожидаемым призовым?',value,options:['Сброс','Колл олл-ина'],answer:equity>value?1:0,hint:'Для расчёта ICM денежная доля после сброса '+fold.toLocaleString('ru-RU',{maximumFractionDigits:4})+', после победы '+win.toLocaleString('ru-RU',{maximumFractionDigits:4})+', после вылета 0.',explain:'Сброс сохраняет '+fold.toLocaleString('ru-RU',{maximumFractionDigits:4})+', после удвоения доля '+win.toLocaleString('ru-RU',{maximumFractionDigits:4})+'. Порог равен доле при фолде / доле при победе ≈ '+value.toLocaleString('ru-RU',{maximumFractionDigits:3})+'%. Сравните с заданными '+equity+'%. При ненулевой доле после проигрыша в обеих частях отношения надо вычесть эту долю.'};
}
function newDrill(kind){
 record.spar??={current:null,history:[]};
 let seed=crypto.getRandomValues(new Uint32Array(1))[0];
 const previous=record.spar.current;
 if(previous?.kind===kind){
  const last=JSON.stringify(drillCase(kind,previous.seed));
  while(JSON.stringify(drillCase(kind,seed))===last)seed=(seed+2654435761)>>>0;
 }
 record.spar.current={kind,seed,number:'',choice:'',reason:'',attempts:[]};
 save();
}
function sameEV(c){
 if(c.scene.street!=='Ривер')return false;
 const potBefore=c.scene.pot-Number(c.options[1].split(' ')[1]),bet=Number(c.options[1].split(' ')[1]);
 return Math.abs(c.value-100*bet/(potBefore+2*bet))<1e-8;
}
function drillDesc(d){
 const c=drillCase(d.kind,d.seed);
 return [drills[d.kind].name,c.scene.hand.join(' '),c.scene.boardCards?.join(' '),c.scene.blind,(c.scene.potLabel||'Банк')+' '+nfmtOrText(c.scene.pot),c.scene.note,c.prompt].filter(Boolean).join(' · ');
}
function trainingReport(){
 if(!record.spar)return [];
 const history=[...record.spar.history,record.spar.current].filter(d=>d&&(d.attempts.length||d.number||d.choice!==''||d.reason));
 if(!history.length)return [];
 const lines=['','Свободная тренировка'];
 history.forEach((d,i)=>{
  const c=drillCase(d.kind,d.seed);
  lines.push((i+1)+'. '+drillDesc(d));
  d.attempts.forEach((a,j)=>lines.push('  Попытка '+(j+1)+': '+a.number+' '+drills[d.kind].unit+', '+c.options[a.choice]+' — '+(a.ok?'верно':'ошибка')+'.'+(a.reason?' Моё объяснение: '+a.reason:'')));
  if(d.attempts.length)lines.push('  Проверочный расчёт: '+c.explain);
  const last=d.attempts.at(-1);
  if(!last||last.number!==d.number||last.choice!==d.choice||last.reason!==d.reason)lines.push('  Черновик: '+(d.number||'…')+' '+drills[d.kind].unit+', '+(c.options[d.choice]||'ход не выбран')+(d.reason?'. '+d.reason:''));
 });
 return lines;
}
function drillProgress(kind){
 const hands=[...record.spar.history,record.spar.current].filter(d=>d&&d.kind===kind&&d.attempts.length);
 if(!hands.length)return '';
 const first=hands.filter(d=>d.attempts[0].ok).length;
 const corrected=hands.filter(d=>!d.attempts[0].ok&&d.attempts.at(-1).ok).length;
 return '<p class="track-check">В этой теме с первой попытки верно <b>'+first+' из '+hands.length+'</b>. Исправлено после ошибки: '+corrected+'.</p>';
}
function training(){
 if(!record.spar?.current)newDrill(0);
 const d=record.spar.current,c=drillCase(d.kind,d.seed),skill=drills[d.kind];
 const last=d.attempts.at(-1),show=last&&last.number===d.number&&last.choice===d.choice;
 return `<header class="chapter"><small>После курса · самостоятельная игра</small><h1>Свободная тренировка</h1><p>Выберите тему, посчитайте ответ и примите решение. В следующей раздаче изменятся числа. Результаты остаются в вашем отчёте.</p></header>
 <label class="control spar-select">Тема <select data-drill-kind>${drills.map((s,i)=>`<option value="${i}" ${d.kind===i?'selected':''}>${s.name}</option>`).join('')}</select></label>
 <div class="station">${felt(c.scene)}<div class="console"><h3>${c.prompt}</h3>${c.hint?'<details><summary>'+(d.kind===3?'Посмотреть доли ICM для расчёта':'Подсказка к расчёту')+'</summary><p>'+c.hint+'</p></details>':''}
 <form data-drill-form><label class="control">${skill.field}, ${skill.unit}<input data-drill-input="number" type="text" inputmode="${d.kind===0?'text':'decimal'}" maxlength="15" value="${escapeText(d.number)}" required></label><p class="note">${d.kind===4?'Ответ — целое число.':'Допустимо округление ответа до целого. Ход выбирайте по точному расчёту.'}</p>
 <fieldset class="drill-moves"><legend>Ваш ход</legend>${c.options.map((o,i)=>`<label class="radio"><input data-drill-input="choice" type="radio" name="drill-choice" value="${i}" ${String(d.choice)===String(i)?'checked':''} required>${o}</label>`).join('')}</fieldset>
 <label class="control">Почему я так решил (по желанию)<textarea data-drill-input="reason" rows="2" maxlength="1600">${escapeText(d.reason)}</textarea></label>
 <button class="btn primary">Проверить решение</button><div data-drill-feedback class="feedback ${show&&!last.ok?'err':''}" role="status">${show?'<b>'+(last.ok?'Верно. ':'Разберём решение. ')+'</b>'+c.explain:''}</div></form></div></div>
 <div class="after"><button class="btn" data-drill-next>Следующая раздача →</button>${lessonLink(skill.chapter,'Вернуться к теории')}<a href="#review">Мой отчёт</a></div>${drillProgress(d.kind)}`;
}
function archiveDrill(){
 const d=record.spar.current;
 if(d&&(d.attempts.length||d.number||d.reason||d.choice!==''))record.spar.history.push(d);
}

function bindTraining(main, render, focusControl){
main.addEventListener('input',e=>{
 const key=e.target.dataset.drillInput;
 if(!key)return;
 const d=record.spar.current;
 d[key]=key==='choice'?Number(e.target.value):e.target.value;
 if(key!=='reason')main.querySelector('[data-drill-feedback]').textContent='';
 save();
});
main.addEventListener('submit',e=>{
 if(!e.target.matches('[data-drill-form]'))return;
 e.preventDefault();
 const d=record.spar.current,c=drillCase(d.kind,d.seed);
 const str=d.number.trim().replace(',','.').replace('−','-');
 if(!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(str)){
  main.querySelector('[data-drill-feedback]').textContent='Введите число, например 25 или −120.';return;
 }
 const rightMove=d.choice===c.answer||sameEV(c);
 const ok=rightMove&&Math.abs(Number(str)-c.value)<=(d.kind===4?0:0.500001);
 d.attempts.push({number:d.number,choice:d.choice,reason:d.reason,ok});save();focusControl('[data-drill-form] button');
});
main.addEventListener('click',e=>{
 if(!e.target.closest('[data-drill-next]'))return;
 const kind=record.spar.current.kind;archiveDrill();newDrill(kind);render(true);
});
main.addEventListener('change',e=>{
 if(!e.target.matches('[data-drill-kind]'))return;
 archiveDrill();newDrill(Number(e.target.value));focusControl('[data-drill-kind]');
});
}

export { training, trainingReport, bindTraining };
