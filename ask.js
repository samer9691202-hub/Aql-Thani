/* إعدادات ومحادثات «اسأل عقلك» (تُحفظ على هذا الجهاز) */
(()=>{
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const prefs=window.askPrefs={limit:5,scope:'',snippets:true,history:true,big:false,...read('askPrefs',{})};
let log=read('askLog',[]);
const box=document.getElementById('chatMessages'),panel=box.closest('.ask-panel'),base=ask;
const save=()=>write('askLog',prefs.history?log:[]);
const look=()=>{panel.classList.toggle('no-snippets',!prefs.snippets);panel.classList.toggle('big',prefs.big)};
const opt=(v,t)=>`<option value="${v}">${t}</option>`;
box.insertAdjacentHTML('beforebegin',`<div class="ask-tools"><button type="button" id="askGear" aria-expanded="false">⚙ الإعدادات</button><button type="button" id="askIndex">فهرسة دلالية للمكتبة</button><button type="button" id="askClear">🗑 حذف المحادثات</button></div>
<div class="ask-settings" hidden>
<label>عدد النتائج<select data-p="limit">${opt(3,3)}${opt(5,5)}${opt(10,10)}</select></label>
<label>البحث في<select data-p="scope">${opt('','الكل')}${opt('note','الملاحظات')}${opt('link','الروابط')}${opt('file','الملفات')}</select></label>
<label>عرض المقتطفات<input type="checkbox" data-p="snippets"></label>
<label>حفظ المحادثات<input type="checkbox" data-p="history"></label>
<label>خط أكبر<input type="checkbox" data-p="big"></label></div>`);
const sheet=panel.querySelector('.ask-settings'),gear=document.getElementById('askGear'),clear=document.getElementById('askClear'),indexBtn=document.getElementById('askIndex');
indexBtn?.addEventListener('click',async()=>{const status=document.getElementById('askEngineStatus');indexBtn.disabled=true;indexBtn.textContent='جارٍ الفحص…';try{const health=await window.AqlAIClient?.health(true);if(!health?.embeddingsConfigured)throw Error('فعّل AI_EMBEDDING_MODEL على الخادم أولًا.');const list=visibleItems();const result=await window.AqlSemanticIndex.index(list,window.AqlAIClient.embeddings,p=>{indexBtn.textContent=`فهرسة ${p.done}/${p.total}`});indexBtn.textContent='إعادة فهرسة المعرفة';if(status)status.innerHTML='<i></i> البحث الدلالي مفعّل';showToast(`اكتملت الفهرسة: ${result.indexed} عنصر · تحديث ${result.updated}`)}catch(err){indexBtn.textContent='فهرسة دلالية للمكتبة';showToast(err.message||'تعذرت الفهرسة')}finally{indexBtn.disabled=false}});
gear.onclick=()=>{sheet.hidden=!sheet.hidden;gear.setAttribute('aria-expanded',!sheet.hidden)};
sheet.querySelectorAll('[data-p]').forEach(el=>{const k=el.dataset.p,c=el.type==='checkbox';c?el.checked=prefs[k]:el.value=prefs[k];el.onchange=()=>{prefs[k]=c?el.checked:k==='limit'?+el.value:el.value;write('askPrefs',prefs);look();save()}});
let armed;
const disarm=()=>{clearTimeout(armed);armed=0;clear.textContent='🗑 حذف المحادثات'};
clear.onclick=()=>{if(!armed){clear.textContent='اضغط مرة ثانية للتأكيد';armed=setTimeout(disarm,3000);return}disarm();log=[];save();box.querySelectorAll('.chat-turn').forEach(t=>t.remove())};
function show(q){
  const n=box.children.length;base(q);
  const turn=document.createElement('div');turn.className='chat-turn';turn.append(...[...box.children].slice(n));
  turn.insertAdjacentHTML('beforeend','<div class="turn-actions"><button type="button" data-a="again">إعادة السؤال</button><button type="button" data-a="copy">نسخ</button><button type="button" data-a="del">حذف</button></div>');
  turn.querySelector('.turn-actions').onclick=async e=>{const a=e.target.dataset.a;
    if(a==='again')window.ask(q);
    if(a==='del'){const i=[...box.querySelectorAll('.chat-turn')].indexOf(turn);log.splice(i,1);save();turn.remove()}
    if(a==='copy'){try{await navigator.clipboard.writeText([q,...[...turn.querySelectorAll('.source-result b')].map(b=>'• '+b.textContent)].join('\n'));showToast('تم النسخ')}catch{showToast('تعذر النسخ')}}};
  box.append(turn);turn.scrollIntoView({block:'nearest'});
}
window.ask=q=>{log.push(q);if(log.length>20){log.shift();box.querySelector('.chat-turn')?.remove()}save();show(q)};
window.addEventListener('aql:clear-history',()=>{log=[];save();box.querySelectorAll('.chat-turn,.user-message,.assistant-message').forEach(el=>el.remove())});
look();
const engineStatus=document.getElementById('askEngineStatus');if(engineStatus&&window.AqlAIClient){window.AqlAIClient.health().then(state=>{engineStatus.innerHTML=state.configured?'<i></i> مساعد AI متصل':'<i></i> بحث محلي ذكي';engineStatus.title=state.configured?'بوابة الذكاء الاصطناعي مهيأة على الخادم':'لم يتم إعداد مزود ذكاء اصطناعي؛ البحث المحلي يعمل'});}
if(prefs.history)setTimeout(()=>{const old=[...log];old.forEach(show)},900);
})();
