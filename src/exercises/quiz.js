import { record, reasoningField } from "../course/progress.js";
import { questions } from "../course/catalog.js";

function quiz(id){
 const a=record.answers[id], item=questions[id];
 return `<section class="quiz" id="q-${id}"><h3>${item.prompt}</h3>${reasoningField(id)}<div class="options">${item.options.map((v,i)=>`<button type="button" data-quiz="${id}" data-i="${i}" aria-pressed="${a?.value===i}" class="option ${a?.value===i?'chosen':''}">${v}</button>`).join('')}</div><div class="feedback ${a&&!a.ok?'err':''}" role="status">${a?`<b>${a.ok?'Верно.':'Разберём ход.'}</b> ${item.why[a.value]}`:''}</div></section>`;
}

export { quiz };
