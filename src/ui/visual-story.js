import { record, save } from "../course/storage.js";
import { lessons } from "../course/catalog.js";
import { felt } from "../table/felt.js";
import { nfmtPercent } from "./format.js";
import { markWords } from "./glossary.js";

function chosenFrame(n){return record.visualStory?.[n]?.selected===1?1:0;}
function logFrame(n,index,revealed=false){
 const story=record.visualStory??={};
 const chapter=story[n]??={selected:index,opened:[],viewed:[]};
 chapter.selected=index;
 const list=revealed?chapter.opened:chapter.viewed;
 if(!list.includes(index))list.push(index);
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
function picture(n){
 const g=lessons[n-1].quick,i=chosenFrame(n),f=g.frames[i];
 return `<section class="picture" aria-label="Наглядная раздача"><div class="frame-picker" role="group" aria-label="Сравнить условия">${g.frames.map((v,j)=>`<button type="button" data-frame="${j}" aria-pressed="${j===i}">${v.label}</button>`).join('')}</div><div class="picture-layout">${felt(f.scene)}<div class="prediction"><h2>${f.question}</h2><details class="reveal" data-chapter="${n}" data-index="${i}"><summary>Показать решение</summary><div class="solution"><strong>${f.formula}</strong>${(f.meters||[]).map(([label,val])=>`<div class="chance"><div>${label}<b>${nfmtPercent(val)}%</b></div><meter max="100" value="${val}" aria-label="${label}"></meter></div>`).join('')}<p>${f.result}</p></div></details><button type="button" class="compare" data-frame="${1-i}">Сравнить · ${g.frames[1-i].label} →</button></div></div></section>`;
}

function simpleTheory(n){
 const g=lessons[n-1].quick;
 return picture(n)+`<div class="quick-notes">${g.notes.map(([h,p])=>`<section><h3>${h}</h3><p>${p}</p></section>`).join('')}</div><dl class="hand-terms">${g.terms.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
}

function bindVisualStory(main, route){
main.addEventListener('toggle',e=>{
 const detail=e.target;
 if(detail.matches?.('details.reveal')&&detail.open)logFrame(Number(detail.dataset.chapter),Number(detail.dataset.index),true);
},true);
document.addEventListener("click", e=>{
 const picker=e.target.closest('[data-frame]');
 if(!picker)return;
 const n=route().n;logFrame(n,chosenFrame(n));logFrame(n,Number(picker.dataset.frame));
 const slot=main.querySelector('.picture');slot.outerHTML=picture(n);markWords(main);
 main.querySelector('.frame-picker [aria-pressed=true]').focus({preventScroll:true});
});
}

export { simpleTheory, visualReport, bindVisualStory };
