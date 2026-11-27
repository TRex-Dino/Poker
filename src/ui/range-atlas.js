import { createLabControls } from "./lab.js";

const { cfg } = createLabControls({ atlasPosition: 'CO', atlasHand: 'AJo' });

/* Учебная таблица первого входа; функция не меняет глобальное состояние. */
function rangeReference(){
 const ranks='AKQJT98765432'.split('');
 const all=[];
 ranks.forEach((a,i)=>ranks.forEach((b,j)=>{if(i===j)all.push(a+b);else if(i<j)all.push(a+b+'s',a+b+'o')}));
 const make=s=>new Set(s.trim().split(/\s+/));
 const utgStrong=make('AA KK QQ JJ TT 99 88 77 AKs AQs AJs ATs KQs KJs QJs AKo AQo AJo KQo');
 const utgEdge=make('66 55 A9s A8s KTs QTs JTs T9s ATo KJo');
 const coExtra=make('44 33 A7s A6s A5s A4s A3s K9s Q9s J9s T8s 98s 87s QJo KTo');
 const coEdge=make('22 A2s K8s K7s Q8s J8s 97s 86s 76s 65s A9o QTo JTo');
 const btnExtra=make('K6s K5s K4s K3s K2s Q7s Q6s J7s T7s 96s 85s 75s 64s 54s A8o A7o A6o A5o K9o Q9o J9o T9o');
 const btnEdge=make('Q5s Q4s Q3s Q2s J6s J5s T6s 95s 84s 74s 63s 53s 43s A4o A3o A2o K8o K7o Q8o J8o T8o 98o');
 const union=(...sets)=>new Set(sets.flatMap(x=>[...x]));
 const strong={UTG:utgStrong,CO:union(utgStrong,utgEdge,coExtra),BTN:union(utgStrong,utgEdge,coExtra,coEdge,btnExtra)};
 const edge={UTG:utgEdge,CO:coEdge,BTN:btnEdge};
 const c=cfg(),pos=['UTG','CO','BTN'].includes(c.atlasPosition)?c.atlasPosition:'CO',hand=all.includes(c.atlasHand)?c.atlasHand:'AJo';
 const atlasSelect=(label,key,items,value)=>`<label class="control">${label}<select data-setting="${key}">${items.map(([v,t])=>`<option value="${v}" ${v===value?'selected':''}>${t}</option>`).join('')}</select></label>`;
 const category=h=>strong[pos].has(h)?'Обычно рейз':edge[pos].has(h)?'Пограничная':'Пропуск';
 const face=x=>x==='T'?'10':x;
 const example=h=>h.length===2?`${face(h[0])}♠ ${face(h[1])}♥`:h.endsWith('s')?`${face(h[0])}♥ ${face(h[1])}♥`:`${face(h[0])}♥ ${face(h[1])}♠`;
 const matrix=ranks.map((a,i)=>`<tr>${ranks.map((b,j)=>{const h=i===j?a+b:i<j?a+b+'s':b+a+'o';const state=category(h),type=state==='Обычно рейз'?'open':state==='Пограничная'?'edge':'fold',symbol=type==='open'?'●':type==='edge'?'▲':'—';return `<td><button type="button" class="range-cell range-${type}" data-atlas-hand="${h}" aria-label="${h}: ${state}" aria-pressed="${h===hand}">${h}<span aria-hidden="true">${symbol}</span></button></td>`}).join('')}</tr>`).join('');
 let why;
 if(category(hand)==='Обычно рейз')why=`${hand} входит в учебную основную группу для ${pos}. Обычно рассмотрите небольшой рейз; после 3-бета решение зависит от размера, оппонента и вашего плана.`;
 else if(category(hand)==='Пограничная')why=`${hand} находится на учебной границе для ${pos}: открывайте охотнее, если игроки позади часто сбрасывают и редко переставляют; против частых 3-бетов или сильных коллов сравните с фолдом. Частый колл слабых рук может, напротив, повысить ценность добора.`;
 else why=`${hand} в этой консервативной модели обычно сбрасывают с ${pos}. На более поздней позиции или против слишком пассивных блайндов решение может измениться; это не запрет на игру в других условиях.`;
 return `<section class="range-atlas"><h2>Атлас первого входа: 169 классов</h2><p>Учебная консервативная отправная точка, не решение солвера: 6 игроков, эффективный стек 40 ББ, анте большого блайнда 1 ББ, все перед вами сбросили, до существенного давления выплат далеко. Открытие — небольшой рейз с планом против 3-бета. Соседи, их диапазоны, размер открытия и выплаты меняют решения.</p><p><b>s</b> — одномастные: A♥ J♥ = AJs. <b>o</b> — разномастные: A♥ J♠ = AJo. Пара 77, например 7♠ 7♥, не имеет суффикса. T означает десятку: T9s, например 10♥ 9♥. 169 классов объединяют конкретные комбинации мастей.</p><div class="range-controls">${atlasSelect('Позиция','atlasPosition',[['UTG','UTG'],['CO','CO'],['BTN','BTN']],pos)}${atlasSelect('Класс руки','atlasHand',all.map(h=>[h,h+' · '+example(h)]),hand)}</div><div class="range-verdict" aria-live="polite"><strong>${hand}: ${category(hand)}</strong><p>Пример: ${example(hand)}. ${why}</p></div><p class="range-legend"><b>● Обычно рейз</b> · <b>▲ Пограничная</b> · <b>— Пропуск</b>. Пары на диагонали, одномастные руки над ней, разномастные под ней. Выберите клетку или используйте список.</p><div class="range-scroll" tabindex="0" aria-label="Матрица рук; можно прокручивать горизонтально"><table class="range-matrix"><caption>Матрица 169 классов рук</caption><tbody>${matrix}</tbody></table></div></section>`;
}


function rangeAtlasClick(event, main){
 const cell=event.target.closest('[data-atlas-hand]');
 if(!cell)return;
 const root=cell.closest('.range-atlas'),field=root?.querySelector('select[data-setting="atlasHand"]');
 if(!field)return;
 const hand=cell.dataset.atlasHand, left=root.querySelector('.range-scroll').scrollLeft;
 field.value=hand;
 field.dispatchEvent(new Event('change',{bubbles:true}));
 const updated=main.querySelector('.range-scroll');
 if(updated){updated.scrollLeft=left;updated.querySelector('[data-atlas-hand="'+hand+'"]').focus({preventScroll:true});}
}

export { rangeReference, rangeAtlasClick };
