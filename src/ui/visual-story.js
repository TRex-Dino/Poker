import { record, save } from "../course/storage.js";
import { lessons } from "../course/catalog.js";
import { felt } from "../table/felt.js";
import { nfmt, nfmtPercent } from "./format.js";
import { cards } from "../table/cards.js";

function logFrame(n,index,revealed=false){
 const story=record.visualStory??={};
 const chapter=story[n]??={selected:index,opened:[],viewed:[]};
 const list=revealed?chapter.opened:chapter.viewed;
 if(list.includes(index))return;
 if(revealed)chapter.selected=index;
 list.push(index);
 save();
}

function visualReport(){
 const entries=Object.entries(record.visualStory||{});
 if(!entries.length)return [];
 return ['','Что я смотрел в наглядных примерах',...entries.map(([n,v])=>{
  const frames=lessons[n-1].quick.frames;
  return 'Глава '+n+'. '+[0,1].filter(i=>v.viewed.includes(i)||v.opened.includes(i)).map(i=>frames[i].label+(v.opened.includes(i)?' (открыл разбор)':' (посмотрел стол)')).join(', ');
 })];
}
function scale(label,value){
 return `<div class="chance"><div>${label}<b>${nfmtPercent(value)}%</b></div><meter max="100" value="${value}" aria-label="${label}"></meter></div>`;
}

function tableExample(frame,n,i){
 const cue=frame.cue;
 let illustrated='';
 if(cue?.call!==undefined){
  const pot=frame.scene.pot,call=cue.call;
  illustrated=`<div class="pot-parts"><span>Уже в банке <b>${nfmt(pot)}</b></span><span>Доплата <b>${nfmt(call)}</b></span><div aria-hidden="true"><i style="flex:${pot}"></i><i style="flex:${call}"></i></div></div>`;
 }else if(cue?.cards)illustrated=`<div class="shown-hand">${cue.label} ${cards(cue.cards)}</div>`;
 else if(cue?.units!==undefined){
  const value=cue.unit?cue.units+' '+cue.unit:cue.units+' из '+cue.total;
  illustrated=`<div class="count-cue"><div>${cue.label}<b>${value}</b></div><div class="unit-marks" aria-hidden="true">${Array.from({length:cue.total},(_,j)=>`<i class="${j<cue.units?'on':''}"></i>`).join('')}</div></div>`;
 }else if(cue)illustrated=scale(cue.label,cue.percent);
 return `<section class="example-table" data-story-scene="${i}" data-chapter="${n}" aria-label="${frame.label}">
 <h2>${frame.label}</h2>${felt(frame.scene,{comparison:true})}${illustrated}</section>`;
}

function prediction(frame,n,i,sharedNote){
 return `<section class="prediction"><h3>${frame.label}</h3>
 ${!sharedNote&&frame.scene.note?`<p>${frame.scene.note}</p>`:''}
 <p class="predict-question">${frame.question}</p>
 <details class="reveal" data-chapter="${n}" data-index="${i}"><summary>Показать решение</summary>
 <div class="solution"><strong>${frame.formula}</strong>${(frame.meters||[]).map(([label,val])=>scale(label,val)).join('')}<p>${frame.result}</p></div></details></section>`;
}

function simpleTheory(n){
 const g=lessons[n-1].quick;
 const sharedNote=g.frames[0].scene.note===g.frames[1].scene.note?g.frames[0].scene.note:'';
 return `<section class="picture" aria-label="Сравнение двух раздач">
 <div class="comparison-pair">${g.frames.map((f,i)=>tableExample(f,n,i)).join('')}</div>
 ${sharedNote?`<p class="shared-conditions">${sharedNote}</p>`:''}
 <div class="comparison-answers">${g.frames.map((f,i)=>prediction(f,n,i,sharedNote)).join('')}</div></section>
 <details class="scene-notes"><summary>Пояснения и слова главы</summary><div class="quick-notes">${g.notes.map(([h,p])=>`<section><h3>${h}</h3><p>${p}</p></section>`).join('')}</div><dl class="hand-terms">${g.terms.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></details>`;
}

function bindVisualStory(main){
 main.addEventListener('toggle',event=>{
  const detail=event.target;
  if(detail.matches?.('details.reveal')&&detail.open)logFrame(Number(detail.dataset.chapter),Number(detail.dataset.index),true);
 },true);
 const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting,intersectionRatio} of entries){
   if(isIntersecting&&intersectionRatio>=0.45){
    logFrame(Number(target.dataset.chapter),Number(target.dataset.storyScene));
    observer.unobserve(target);
   }
  }
 },{threshold:0.45});
 return ()=>{
  observer.disconnect();
  main.querySelectorAll('[data-story-scene]').forEach(table=>observer.observe(table));
 };
}

export { simpleTheory, visualReport, bindVisualStory };
