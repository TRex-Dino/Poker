import { diagnostics, lessonLink, lessons } from "../course/catalog.js";
import { record, answered } from "../course/progress.js";
import { quiz } from "./quiz.js";

function diagnosis(){
 const ids=diagnostics.map(d=>d[0]);
 const finished=ids.every(answered);
 const weak=diagnostics.filter(d=>answered(d[0])&&!record.answers[d[0]].first).map(d=>d[1]);
 const start=weak[0]||8;
 const familiar=diagnostics.filter(d=>record.answers[d[0]]?.first).map(d=>d[1]);
 return `<header class="page-head"><p class="kicker">До первого занятия · 5 минут</p><h1>Входная диагностика</h1><p class="lead">Семь коротких решений помогут выбрать старт. Отвечайте без подсказок. Для маршрута учитывается ваша первая попытка.</p></header><div class="prose">${ids.map(quiz).join('')}<div class="panel" id="diagnosis-result" aria-live="polite">${finished?`<h2>Ваш маршрут</h2><p>${weak.length?'Начните с первого пробела. Вернитесь к остальным темам из этого списка.':'Все семь решений верны. Проверьте их вместе в заключительной раздаче.'}</p><div class="route-links">${weak.map(n=>lessonLink(n,'Занятие '+n+'. '+lessons[n-1].title)).join('')}</div><p>${familiar.length?'Можно пропустить знакомые занятия: '+familiar.join(', ')+'.':''} Завершите базовую ступень занятием 8, затем перейдите к углублённому префлопу.</p><a class="btn primary" href="#lesson-${start}">Начать с занятия ${start}</a>`:`<p>Дано ответов: ${ids.filter(answered).length} из 7. После седьмого появится ваш маршрут.</p>`}</div><button class="ghost" data-reset="diagnosis">Пройти диагностику заново</button></div>`;
}

export { diagnosis };
