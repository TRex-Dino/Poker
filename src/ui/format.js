const escapeText = value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const nfmt = n=>Number(n).toLocaleString('ru-RU',{maximumFractionDigits:1});
const readLink=(ref,caption)=>location.protocol!=='file:'&&ref.href.startsWith('../')?`<span class="source-local">${caption||ref.title} · локальная книга</span>`:`<a href="${ref.href}" target="_blank" rel="noopener">${caption||ref.title}</a>`;
function nfmtPercent(n){return Number(n).toLocaleString('ru-RU',{maximumFractionDigits:2});}

const nfmtOrText = value => typeof value === 'number' ? nfmt(value) : value;

export { escapeText, nfmt, nfmtOrText, nfmtPercent, readLink };
