import { lessons } from "../course/catalog.js";
import { answered, doneCount, mastered } from "../course/progress.js";
import { tracks } from "../course/tracks.js";

function route(){
 const path=location.hash.slice(1)||'lesson-1';
 const match=/^lesson-([1-9]\d*)(?:\/(lab|practice|theory)(?:\/(\d+))?)?$/.exec(path);
 if(match&&Number(match[1])<=lessons.length){
  const n=Number(match[1]),l=lessons[n-1];
  let step=Math.max(1,Math.min(Number(match[3])||1,l.keys.length));
  if(l.sequential){const first=l.keys.findIndex(id=>!answered(id));if(first>=0)step=Math.min(step,first+1);}
  return {page:'lesson',n,mode:match[2]||'theory',step};
 }
 return ['home','library','review','diagnosis','training'].includes(path)?{page:path}:{page:'lesson',n:1,mode:'theory',step:1};
}
function trackLessons(t){return lessons.slice(t.start-1,t.end);}
function chapterRange(t){return 'Главы '+t.start+'–'+t.end;}
function home(){
 const next=lessons.findIndex((_,i)=>!mastered(i+1))+1;
 return `<header class="chapter"><small>План обучения · ${lessons.length} глав</small><h1>От первых рук до сложных решений</h1><p>В каждой главе начните с двух столов в теории. Прикиньте ответ, откройте расчёт и сравните условия. Затем перейдите к разбору за столом и решите задачи сами. Если ответ угадан, запишите причину и повторите задачу с новым условием.</p><div class="after"><a href="${next?'#lesson-'+next:'#training'}" class="btn primary">${next?'К главе '+next:'К свободной тренировке'} →</a><a href="#diagnosis" class="btn">Диагностика основ</a></div></header>
 ${tracks.map((t,s)=>`<section class="track"><small>Ступень ${s+1} · ${chapterRange(t)}</small><h2>${t.name}</h2><p>${t.focus}</p><div class="road">${trackLessons(t).map((l,i)=>{const n=i+t.start;return `<a href="#lesson-${n}"><small>${String(n).padStart(2,'0')}</small><div><strong>${l.title}</strong><p>${l.short}</p></div><b>${mastered(n)?'✓':'↗'}</b></a>`;}).join('')}</div><p class="track-check"><b>Критерий перехода.</b> ${t.finish}</p></section>`).join('')}
 <section class="track"><h2>После выпускной раздачи</h2><p>Продолжайте с новыми числами в тренажёре. Выберите тему, запишите расчёт и сравните ответ. В отчёте для чата можно разобрать первую ошибку и повторные попытки.</p><a class="btn primary" href="#training">Свободная тренировка →</a></section>`;
}
function sidebar(n){
 return `<aside class="side"><a class="side-label" href="#home">План обучения</a><nav aria-label="Главы">${tracks.map(t=>`<details class="side-track" ${n>=t.start&&n<=t.end?'open':''}><summary><small>${t.start}–${t.end}</small>${t.name}</summary>${trackLessons(t).map((l,i)=>{const k=t.start+i;return `<a href="#lesson-${k}" ${n===k?'aria-current="page"':''}><span>${mastered(k)?'✓':String(k).padStart(2,'0')}</span>${l.title}</a>`;}).join('')}</details>`).join('')}</nav><div class="meter"><i style="width:${100*doneCount()/lessons.length}%"></i></div><small>Освоено глав · ${doneCount()} / ${lessons.length}</small><a class="side-link" href="#training">Свободная тренировка</a></aside>`;
}

export { route, home, sidebar };
