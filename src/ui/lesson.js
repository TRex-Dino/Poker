import { lessons } from "../course/catalog.js";
import { cards } from "../table/cards.js";
import { readLink } from "./format.js";
import { simpleTheory } from "./visual-story.js";
import { chapterWords } from "./glossary.js";
import { practiceView } from "../exercises/practice.js";
import { trackFor } from "../course/tracks.js";
import { renderLab } from "./lab.js";

function studyCase(info){
 const boardText=info.board?.length?'<div><small>Стол</small>'+cards(info.board)+'</div>':'';
 const cardRow=info.hand?'<div class="study-cards"><div><small>Ваша рука</small>'+cards(info.hand)+'</div>'+boardText+'</div>':'';
 return `<section class="study-case"><small>Самопроверка · ${info.street}</small><h2>${info.title}</h2>${cardRow}<p>${info.spot}</p><h3>${info.ask}</h3><details><summary>Сверить своё решение</summary><div class="study-answer"><div class="equations">${info.math.split(' · ').map(line=>'<strong>'+line+'</strong>').join('')}</div><p>${info.answer}</p><p>${info.change}</p></div></details></section>`;
}
function citations(info){
 const bookLinks=info.refs.map(r=>readLink(r,r.title.replace(/(с\. (\d+)–\d+) · с\. \2$/u,'$1'))).join('');
 return `<details class="evidence"><summary>Источники этой главы</summary><div>${bookLinks?'<h3>Книги</h3>'+bookLinks:''}<h3>Интернет-материалы</h3>${info.web.map(r=>readLink(r)).join('')}<p class="note">Книги и статьи указаны для сверки. Раздача для самопроверки и числа в ней составлены для учебника.</p></div></details>`;
}
function theoretical(n){
 const l=lessons[n-1],info=l.worked;
 const sections=l.theory.map(([title,body])=>`<section><h2>${title}</h2><p>${body}</p></section>`);
 if(info.concept)sections.splice(2,0,`<section><h2>${info.concept}</h2><p>${info.book}</p><p>${info.internet}</p></section>`);
 return `<article class="visual-theory">${simpleTheory(n)}<div class="after"><a class="btn primary" href="#lesson-${n}/lab">Дальше · разбор за столом →</a></div>${l.theoryExtra?.() || ''}<details class="deep"><summary>Подробная теория и примеры</summary><div class="textbook">${sections.join('')}${l.theoryAppendix || ''}</div></details><div class="textbook">${studyCase(info)}${citations(info)}</div><div class="after"><a class="btn" href="#lesson-${n}/lab">Перейти к разбору за столом →</a></div></article>`;
}
function lesson(n,mode='theory',step=1){
 const l=lessons[n-1];
 const tabs=[['theory','1. Теория'],['lab','2. Разбор за столом'],['practice','3. Практика']];
 let view;
 if(mode==='theory')view=theoretical(n);
 else if(mode==='practice')view=practiceView(n,step);
 else {
 const live=renderLab(l);
 view=`<div class="section-heading"><h2>${l.lab.title}</h2></div><div class="station">${live}</div><div class="brief"><div><small>За столом</small><h3>${l.theory[0][0]}</h3><p>${l.theory[0][1]}</p></div><div><small>Ориентир для практики</small><p>${l.pass}</p><a href="#lesson-${n}/theory">Вернуться к объяснению</a></div></div><div class="after"><a class="btn primary" href="#lesson-${n}/practice/1">Дальше: практика →</a></div>`;
 }
 return `<header class="chapter"><div><small>${trackFor(n).name} · Глава ${String(n).padStart(2,'0')} / ${lessons.length}</small><h1>${l.title}</h1><p>${l.goal}</p></div></header><nav class="tabs" aria-label="Три шага занятия">${tabs.map(([k,name])=>`<a href="#lesson-${n}/${k}" ${mode===k?'aria-current="page"':''}>${name}</a>`).join('')}</nav><div class="work">${mode==='theory'?'':chapterWords(n)}${view}</div>`;
}

export { lesson };
