import { lessons, questions, draws, tasks } from "../course/catalog.js";
import { answered, isRight, record } from "../course/progress.js";
import { felt } from "../table/felt.js";
import { nfmt } from "../ui/format.js";
import { draw } from "./draw.js";
import { quiz } from "./quiz.js";
import { exportPanel } from "../course/report.js";

function decisionTable(id){
 const {scene: original, chips, stackChips} = tasks.get(id).task;
 const a=record.answers[id];
 if(!a||!chips)return felt(original);
 const paid=chips[a.value],chosen=questions[id].options[a.value];
 const initial=original.pot??300;
 const action=paid?('+'+nfmt(paid)):chosen.includes('Чек')?'чек':'сброс';
 return felt({...original,pot:initial+paid,potLabel:'После вашего хода',
  stack:stackChips!==undefined?nfmt(stackChips-paid)+' за спиной':original.stack||'30 ББ перед решением',
  actions:{...original.actions,[original.hero||'BTN']:action},
  note:original.note+' До вашего хода в банке '+nfmt(initial)+'. Ваш выбор: '+chosen+'.'});
}

function practiceView(n,step){
 const l=lessons[n-1],id=l.keys[step-1],a=record.answers[id];
 const data=tasks.get(id).task.scene;
 let prompt;
 if(draws[id])prompt=draw(id);
 else if(data)prompt='<div class="station">'+decisionTable(id)+'<div class="console">'+quiz(id)+'</div></div>';
 else prompt='<div class="station">'+(l.practiceContext?.() || "")+'<div class="console">'+quiz(id)+'</div></div>';
 let steps='<nav class="steps" aria-label="Раздачи занятия">'+l.keys.map((key,i)=>{
  const locked=l.sequential&&i>0&&!l.keys.slice(0,i).every(answered);
  const name=(i+1)+(isRight(key)?' ✓':'');
  return locked?'<span title="Откроется после предыдущего решения">'+name+'</span>':`<a ${i+1===step?'aria-current="step"':''} href="#lesson-${n}/practice/${i+1}">${name}</a>`;
 }).join('')+'</nav>';
 return `<div class="section-heading"><div><small>Практика</small><h2>${l.stepLabels?.[step-1]??'Решение '+step+' из '+l.keys.length}</h2></div>${steps}</div>${prompt}
 <div class="after"><span class="goal-check">${l.keys.filter(isRight).length} из ${l.keys.length} верно</span>${a&&step<l.keys.length?`<a class="btn primary" href="#lesson-${n}/practice/${step+1}">Следующее решение →</a>`:step===l.keys.length&&a?`<a class="btn primary" href="${n===lessons.length?'#training':'#lesson-'+(n+1)}">${n===lessons.length?'Свободная тренировка →':'Следующее занятие →'}</a>`:''}<button class="ghost" data-reset="${n}">Повторить практику</button></div>${l.reportAtEnd&&step===l.keys.length?exportPanel():''}`;
}

export { practiceView, decisionTable };
