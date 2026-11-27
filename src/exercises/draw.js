import { record, reasoningField } from "../course/progress.js";
import { draws } from "../course/catalog.js";
import { escapeText, nfmt } from "../ui/format.js";
import { board } from "../table/felt.js";
import { ranks, suitNames } from "../table/cards.js";
import { odds, drawAnswers } from "./draw-math.js";

function getForm(id){
 if(!record.draws[id]) record.draws[id]={suit:draws[id].suit,selected:[],numbers:['','',''],move:''};
 return record.draws[id];
}

function drawEvaluation(id){
 const d=draws[id],f=getForm(id),wanted=drawAnswers(d),vals=odds(d);
 const missing=wanted.filter(c=>!f.selected.includes(c)),extra=f.selected.filter(c=>!wanted.includes(c));
 const numberOK=vals.map((val,i)=>f.numbers[i].trim()!==''&&Math.abs(Number(f.numbers[i].replace(',','.'))-val)<=0.501);
 const moveOK=f.move===(d.call?'call':'fold');
 return {ok:!missing.length&&!extra.length&&numberOK.every(Boolean)&&moveOK,missing,extra,numberOK,moveOK};
}
function drawFeedback(id){
 const d=draws[id],e=drawEvaluation(id),vals=odds(d),miss=47-d.outs;
 const stake=d.pot+2*d.bet, p=d.call?vals[1]/100:d.outs/46;
 return `<b>${e.ok?'Верно.':'Разберём расчёт.'}</b> ${e.missing.length?'Добавьте '+e.missing.join(' ')+'. ':''}${e.extra.length?'Уберите '+e.extra.join(' ')+'. ':''}<p>${d.outs} карт на ${d.need}. На тёрн: ${d.outs}/47 ≈ ${nfmt(vals[0])}%. До ривера: 1 − (${miss}/47 × ${miss-1}/46) ≈ ${nfmt(vals[1])}%.</p><p>${d.pot} + ${d.bet} + ${d.bet} = ${nfmt(stake)} фишек после колла. Цена: ${d.bet}/${stake} = ${nfmt(vals[2])}%. ${d.call?'Олл-ин на флопе даёт две карты.':'На пустом тёрне осталось восемь карт из 46, около 17,4%.'} Ожидание колла в модели: ${nfmt(p*100)}% × ${nfmt(stake)} − ${d.bet} ≈ ${Math.round(p*stake-d.bet)} фишек. Выбор — ${d.call?'колл':'сброс'}.</p>${!e.numberOK.every(Boolean)?'<p>Исправьте поля: '+['следующая карта','до ривера','цена колла'].filter((_,i)=>!e.numberOK[i]).join(', ')+'.</p>':''}`;
}
function draw(id){
 const d=draws[id],f=getForm(id),a=record.answers[id],s=f.suit,known=[...d.hand,...d.flop];
 return `<section class="draw" id="q-${id}"><h3>${d.title}</h3>${board(d.hand,d.flop,nfmt(d.pot))}<p>Отметьте все невидимые на флопе карты, которые уже на тёрне завершат ваш ${d.need}. Переключайте масти. Перечёркнутые карты уже известны.</p><div class="suit-tabs" aria-label="Выбор масти">${Object.entries(suitNames).map(([sym,name])=>`<button data-suit="${sym}" data-draw="${id}" class="suit-tab ${s===sym?'active':''}" aria-pressed="${s===sym}">${sym} ${name}</button>`).join('')}</div>
 <div class="pick-grid" aria-label="Карты выбранной масти">${ranks.map(r=>{const c=r+s;return `<button data-card="${c}" data-draw="${id}" class="${'♥♦'.includes(s)?'red':''}" aria-pressed="${f.selected.includes(c)}" ${known.includes(c)?'disabled':''}>${c}</button>`;}).join('')}</div><p class="selection" aria-live="polite">Отмечено ${f.selected.length}: ${f.selected.join(' ')||'пока ни одной карты'}.</p>
 <p>${d.horizon} Используйте модель чистых попаданий из урока.</p><div class="inputs">${['Усиление на тёрне, %','Усиление от флопа до ривера, %','Цена колла, %'].map((label,i)=>`<label class="input">${label}<input type="text" inputmode="decimal" autocomplete="off" maxlength="7" data-num="${i}" data-draw="${id}" value="${escapeText(f.numbers[i])}"></label>`).join('')}</div>
 <p class="note">Первые два процента считайте от исходного флопа. Допускается округление до целого.</p><fieldset><legend>Что сделать против указанной ставки?</legend>${[['fold','Сброс'],['call','Колл '+d.bet]].map(([v,label])=>`<label class="radio"><input name="move-${id}" type="radio" data-move="${v}" data-draw="${id}" ${f.move===v?'checked':''}>${label}</label>`).join('')}</fieldset>${reasoningField(id)}<div class="form-actions"><button class="btn primary" data-check="${id}">Проверить расчёт</button><button class="ghost" data-cleardraw="${id}">Сначала</button></div><div class="feedback ${a&&!a.ok?'err':''}" role="status">${a?drawFeedback(id):''}</div></section>`;
}


export { draw, getForm, drawEvaluation };
