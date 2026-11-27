import { cards } from "./cards.js";
import { tableSeats, seatText } from "./positions.js";
import { nfmt } from "../ui/format.js";

const markers=[[50,91],[14,76],[14,24],[50,9],[86,24],[86,76]];
const threePlaces=[[50,91],[15,25],[85,25]];
const defaultHand = ['K♣', '8♦'];
function felt({hero='BTN',hand=defaultHand,pot=300,actions={},boardCards=[],blind='100 / 200',stack='30 ББ',street='Префлоп',count=6,note='',potLabel='В банке'}={}, {comparison=false}={}){
 const all = tableSeats(count);
 const places=count===2?[[50,91],[50,8]]:count===3?threePlaces:count===4?[[50,91],[15,47],[50,8],[85,47]]:markers;
 const index=all.indexOf(comparison?'BTN':hero);
 const spots=all.map((pos,i)=>{
  const [x,y]=places[(i-index+all.length)%all.length];
  const action=actions[pos]||'';
  return `<button type="button" data-definition="${pos}" data-seats="${count}" title="${pos} · ${seatText(pos,count)}" class="player ${pos===hero?'hero-seat':''} ${isFolded(action)?'folded':''}" style="left:${x}%;top:${y}%"><b>${pos==='BTN'?'<i class="seat-dealer" aria-label="Кнопка дилера">D</i>':''}${pos===hero?'Вы · ':''}${count===2&&pos==='BTN'?'BTN/SB':pos}</b>${action?'<small>'+action+'</small>':''}</button>`;
 }).join('');
 const stage=comparison?`<button class="scene-street" type="button" data-definition="${streetNames[streetLengths.indexOf(boardCards.length)]}">${street}</button>`:`<strong>${street}</strong>`;
 return `<figure class="felt"><div class="felt-top">${stage}<span><span class="seat-stat">${tableCount(all,actions,hero)}</span><br>${blind}</span></div>${comparison?'':streetStrip(boardCards)}<div class="surface"><div class="rail"></div>${spots}<div class="center"><span class="pot-label">${potLabel}</span><b class="pot-value"><i class="chip"></i>${typeof pot==='number'?nfmt(pot):pot}</b>${boardCards.length?cards(boardCards):''}</div></div><div class="hole">${cards(hand)}<div><b>${hero} · ${seatText(hero,count)}</b><small>${stack}</small></div></div>${note&&!comparison?'<figcaption>'+note+'</figcaption>':''}${comparison?'':'<div class="table-tools">Нажми на место или этап, чтобы узнать, что он означает.</div>'}</figure>`;
}
function board(hand,community,pot,bet=''){
 return felt({hand,boardCards:community,pot,street:['','','','Флоп','Тёрн','Ривер'][community.length],blind:'задача по банку',stack:'против одного соперника',actions:{BB:bet?'ставит '+bet:'в игре',UTG:'сброс',HJ:'сброс',CO:'сброс',SB:'сброс'},potLabel:'Банк до ставки',note:bet?'Ставка соперника '+bet+' фишек.':''});
}

const streetNames=['Префлоп','Флоп','Тёрн','Ривер'];
const streetLengths=[0,3,4,5];
function streetStrip(board){
 const at=streetLengths.indexOf(board.length);
 return '<div class="streets" aria-label="Этап раздачи">'+streetNames.map((name,i)=>`<button type="button" data-definition="${name}" ${i===at?'aria-current="step"':''}><b>${name}</b><small>${streetLengths[i]} ${i===3||i===0?'карт':'карты'}</small></button>`).join('')+'</div>';
}
const isFolded=action=>/^(сброс|фолд|пас)(?:$|[\s,.])/iu.test(action||'');
function tableCount(seats,actions,hero){
 const known=seats.every(pos=>pos===hero||actions[pos]);
 if(!known)return 'Мест за столом · '+seats.length;
 const active=seats.filter(pos=>!isFolded(actions[pos])).length;
 return 'В раздаче · '+active+' из '+seats.length;
}

export { felt, board, defaultHand };
