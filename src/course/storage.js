const storageKey = 'read-the-hand.studio.v2';
let record = {answers:{},mistakes:{},draws:{}};
try {
 const previous=JSON.parse(localStorage.getItem(storageKey));
 if(previous && previous.answers && previous.mistakes && previous.draws) record=previous;
} catch {}
function save(){
 try {localStorage.setItem(storageKey,JSON.stringify(record));} catch {}
}

export { record, save, storageKey };
