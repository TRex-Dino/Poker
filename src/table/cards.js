const suitNames={'♠':'пики','♥':'червы','♦':'бубны','♣':'трефы'};
const ranks=['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
const longRanks={J:'валет',Q:'дама',K:'король',A:'туз'};
const cards = hand=>'<span class="cards">'+hand.map(card=>{
 const suit=card.slice(-1),rank=card.slice(0,-1);
 return `<span class="card ${'♥♦'.includes(suit)?'red':''}" role="img" aria-label="${longRanks[rank]||rank}, ${suitNames[suit]}">${rank}<i aria-hidden="true">${suit}</i></span>`;
}).join('')+'</span>';
const universe=Object.keys(suitNames).flatMap(s=>ranks.map(r=>r+s));

export { suitNames, ranks, cards, universe };
