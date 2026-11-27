import { record, save } from "./storage.js";
import { draws, lessons, questions } from "./catalog.js";
import { escapeText } from "../ui/format.js";

const isRight=id=>record.answers[id]?.ok===true;
const mastered=n=>lessons[n-1].keys.every(isRight);
const doneCount=()=>lessons.filter((_,i)=>mastered(i+1)).length;
const answered=id=>Object.hasOwn(record.answers,id);
function reasoningField(id){
 const text=record.notes[id]||'';
 return `<details class="reason"><summary>Записать, почему я так решил</summary><label>Мой расчёт или объяснение (по желанию)<textarea data-reason="${id}" rows="2" maxlength="1600" placeholder="Какая цена, какие руки у соперника, что изменит мой ход?">${escapeText(text)}</textarea></label></details>`;
}
function describeAnswer(id,value){
 if(questions[id])return questions[id].options[value];
 const f=record.draws[id];
 if(!f)return 'Расчёт не сохранился';
 return 'карты '+(f.selected.join(' ')||'не отмечены')+
  '; шанс на тёрн '+(f.numbers[0]||'…')+'%, до ривера '+(f.numbers[1]||'…')+'%, цена колла '+(f.numbers[2]||'…')+'%; ход — '+({call:'колл',fold:'сброс'}[f.move]||'ещё не выбран');
}
function initJournal(){
 record.notes??={};
 if(record.journal)return;
 record.journal={};
 for(const [id,a] of Object.entries(record.answers)){
  if(!questions[id]&&!draws[id])continue;
  record.journal[id]=[{legacy:true,first:a.first,ok:a.ok,text:describeAnswer(id,a.value)}];
 }
 save();
}
function hasDrawDraft(id){
 const form=record.draws[id];
 return form && (form.selected.length>0 || form.numbers.some(v=>v.trim()) || Boolean(form.move));
}

function recordAnswer(id,topic,ok,value){
 const history=record.journal[id]??=[];
 history.push({text:describeAnswer(id,value),ok,note:(record.notes[id]||'').trim()});
 const first=record.answers[id]?.first??ok;
 record.answers[id]={ok,first,value};
 if(!ok) record.mistakes[id]=topic;
 save();
}
function clearQuestions(ids){
 for(const id of ids){
  const note=(record.notes[id]||'').trim();
  if(answered(id)||hasDrawDraft(id)||note){
   const history=record.journal[id]??=[];
   history.push({reset:true,note});
  }
  delete record.answers[id];delete record.draws[id];delete record.notes[id];
 }
 save();
}

export { record, initJournal, reasoningField, describeAnswer, isRight, mastered, doneCount, answered, hasDrawDraft, recordAnswer, clearQuestions };
