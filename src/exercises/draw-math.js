import { universe } from "../table/cards.js";

function odds(d){
 const one=d.outs/47, two=1-(47-d.outs)/47*(46-d.outs)/46;
 return [one,two,d.bet/(d.pot+2*d.bet)].map(x=>x*100);
}

function drawAnswers(d){
 const visible=[...d.hand,...d.flop];
 return universe.filter(c=>!visible.includes(c)&&d.isOut(c));
}

export { odds, drawAnswers };
