import { record, answered, describeAnswer, doneCount, hasDrawDraft, isRight } from "./progress.js";
import { diagnostics, draws, lessonLink, lessons, questions, tasks } from "./catalog.js";
import { defaultHand } from "../table/felt.js";
import { previousCourse } from "./legacy-report.js";
import { escapeText, nfmtOrText } from "../ui/format.js";
import { visualReport } from "../ui/visual-story.js";
import { trainingReport } from "../exercises/training.js";

function reportContext(id){
 const { chapter, task } = tasks.get(id) || {};
 if (!task) return '';
 const scene = task.scene;
 if (!scene) return task.reportContext || '';
 if (!chapter.briefReportContext) {
  const pot = nfmtOrText(scene.pot);
  const actions = Object.entries(scene.actions).map(([seat, act]) => seat+' '+act);
  return [scene.street, scene.hero+' · '+scene.hand.join(' '), scene.boardCards.join(' '), scene.blind,
   'стек '+scene.stack, 'банк '+pot, ...actions, scene.note].filter(Boolean).join(' / ');
 }
 return [(scene.hand || defaultHand).join(' '), scene.boardCards?.join(' '), scene.note].filter(Boolean).join('. ');
}

function buildReport(){
 const groups=[{title:'Входная диагностика',keys:diagnostics.map(d=>d[0])},...lessons.map((l,i)=>({title:'Занятие '+(i+1)+'. '+l.title,keys:l.keys}))];
 const topics=[...new Set(Object.values(record.mistakes))].sort((a,b)=>a-b);
 const lines=['Учебный стол — мой отчёт для разбора','Многостоловые турниры по безлимитному холдему с анте.',
  'Освоено занятий: '+doneCount()+' из '+lessons.length+'.',
  'Темы, где были ошибки: '+(topics.map(n=>n+'. '+lessons[n-1].title).join(', ')||'пока не отмечены')+'.'];
 if(record.explored && Object.keys(record.explored).length){
  lines.push('','Что я менял в разборах за столом:');
  for(const [n,values] of Object.entries(record.explored))lines.push('• '+lessons[n-1].title+': '+(record.explorations?.[n]?.length?[...new Set([...Object.values(values),...record.explorations[n]])]:Object.values(values)).join(', ')+'.');
 }
 for(const group of groups){
  const ids=group.keys.filter(id=>record.journal[id]?.length||record.notes[id]||record.mistakes[id]||hasDrawDraft(id));
  lines.push('',group.title+' — сейчас верно '+group.keys.filter(isRight).length+' из '+group.keys.length+'.');
  if(!ids.length){lines.push('Ответов пока нет.');continue;}
  for(const id of ids){
   const history=record.journal[id]||[];
   const d=draws[id];
   lines.push('• '+(questions[id]?.prompt||d.title));
   const context = reportContext(id);
   if(context)lines.push('  Условия: '+context);
   if(d)lines.push('  '+d.hand.join(' ')+' на '+d.flop.join(' ')+'. '+d.horizon);
   let attempt=0,lastNote='';
   for(const entry of history){
    if(entry.reset){
     if(entry.note&&entry.note!==lastNote)lines.push('  Заметка перед повтором: '+entry.note);
     lines.push('  Начал упражнение заново.');lastNote='';continue;
    }
    const verdict=entry.ok?'верно':'ошибка';
    if(entry.legacy){
     lines.push('  До обновления: последняя запись — '+entry.text+' ('+verdict+'). Первая попытка была '+(entry.first?'верной':'с ошибкой')+'. Подробной истории нет.');
    }else{
     attempt++;
     lines.push('  Попытка '+attempt+': '+entry.text+' — '+verdict+'.');
     if(entry.note)lines.push('  Моё объяснение при ответе: '+entry.note);
    }
    lastNote=entry.note||'';
   }
   if(!history.length&&record.mistakes[id])lines.push('  Ошибка отмечена в прежней версии. Выбранный вариант не сохранился.');
   if(record.notes[id]&&record.notes[id]!==lastNote)lines.push('  Заметка: '+record.notes[id]);
   if(!answered(id)){
    lines.push('  В текущей попытке ответ ещё не проверен.');
    if(hasDrawDraft(id))lines.push('  Незавершённый расчёт: '+describeAnswer(id,null)+'.');
   }
  }
 }
 lines.push(...visualReport(),...trainingReport());
 lines.push('','Разбери мои решения. Сначала выбери одну повторяющуюся или важную ошибку, объясни её на моей раздаче и дай похожую задачу с одним изменённым условием.');
 return lines.join('\n');
}
function exportPanel(){
 return `<section class="export-panel"><h2>Отчёт для чата</h2><p>Скопируйте решения и вставьте их в чат для разбора. Отчёт можно взять и после одной главы. В нём сохраняются попытки, расчёты и ваши пояснения.</p><button class="btn primary" type="button" data-copy-report>Скопировать отчёт</button><p class="copy-status" role="status"></p><details data-preview><summary>Посмотреть текст отчёта</summary><textarea class="report-preview" aria-label="Текст отчёта" rows="10" readonly>${escapeText(buildReport())}</textarea></details></section>`;
}
async function copyReport(panel,text=buildReport()){
 const preview=panel.querySelector('.report-preview'),status=panel.querySelector('.copy-status');
 preview.value=text;
 try{
  await navigator.clipboard.writeText(text);
  status.textContent='Отчёт скопирован. Вставьте его в чат.';
 }catch{
  const detail=panel.matches('details')?panel:panel.querySelector('details');detail.open=true;
  preview.focus();preview.select();preview.setSelectionRange(0,text.length);
  let copied=false;
  try{copied=document.execCommand('copy');}catch{}
  status.textContent=copied?'Отчёт скопирован. Вставьте его в чат.':'Текст отчёта выделен. Нажмите ⌘C или Ctrl+C. На телефоне выберите «Скопировать» в меню выделения.';
 }
}

function reviewPage(){
 const topics=[...new Set(Object.values(record.mistakes))].sort((a,b)=>a-b);
 return `<header class="chapter"><small>История решений</small><h1>Мой отчёт</h1><p>Пройдено глав: ${doneCount()} из ${lessons.length}. В отчёте видны первые ходы, исправления, заметки и расчёты.</p></header><section class="book"><h2>Вернуться к раздачам</h2>${topics.length?topics.map(n=>lessonLink(n,lessons[n-1].title)).join(' · '):'Тем для повторения пока нет.'}</section>${exportPanel()}${previousCourse()?'<details class="book"><summary>Мой отчёт из первой версии курса</summary><textarea class="report-preview" aria-label="Архивный отчёт" readonly rows="10">'+escapeText(previousCourse())+'</textarea><button class="ghost" data-copy-old>Скопировать прежний отчёт</button><p class="copy-status" role="status"></p></details>':''}`;
}

function bindReport(main) {
  main.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button?.hasAttribute('data-copy-old')) copyReport(button.closest('details'), previousCourse());
    if (button?.hasAttribute('data-copy-report')) copyReport(button.closest('.export-panel'));
  });
}

export { reportContext, buildReport, exportPanel, reviewPage, bindReport };
