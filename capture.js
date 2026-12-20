/* مساعدات نافذة الإضافة (محلية) */
(()=>{
const $i=id=>document.getElementById(id),dlg=$i('addDialog'),form=$i('addForm'),title=$i('itemTitle'),body=$i('itemContent'),url=$i('itemUrl'),col=$i('itemCollection'),pri=$i('itemPriority'),org=dlg.querySelector('.capture-organize');
const RE=/^https?:\/\/\S+$/i,fire=el=>el.dispatchEvent(new Event('input',{bubbles:true})),type=t=>dlg.querySelector(`.type-option[data-type=${t}]`).click();
title.closest('.capture-section').insertAdjacentHTML('beforebegin','<div class="smart-bar" aria-live="polite"></div>');
const bar=dlg.querySelector('.smart-bar');
org.classList.add('folded');
const head=org.querySelector('.capture-section-head');
head.innerHTML='<button type="button" class="fold" aria-expanded="false">المجموعة والوسوم والتذكير</button>';
head.firstChild.onclick=e=>e.target.setAttribute('aria-expanded',!org.classList.toggle('folded'));
const words={'العمل':/عمل|مشروع|اجتماع|عميل|تقرير|مهمة/,'التعلم':/تعلم|دورة|درس|كتاب|مذاكرة|اختبار/,'أفكار':/فكرة|أفكار|اقتراح|إلهام/};
const chip=(text,run)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=()=>{run?.();suggest()};bar.append(b)};
function suggest(){
  bar.textContent='';const t=title.value.trim(),text=t+' '+body.value;
  if(!t&&!body.value.trim()&&navigator.clipboard?.readText)chip('📋 لصق من الحافظة',async()=>{try{const v=(await navigator.clipboard.readText()).trim();if(!v)return;if(RE.test(v)){type('link');url.value=v;fire(url)}else{body.value=v.slice(0,5000);fire(body)}suggest()}catch{showToast('تعذر الوصول للحافظة')}});
  const c=Object.keys(words).find(k=>words[k].test(text));
  if(c&&col.value==='بدون مجموعة')chip(`ضعها في «${c}»`,()=>col.value=c);
  if(/عاجل|ضروري|مهم جد/.test(text)&&pri.value==='normal')chip('علّمها مهمة جدًا',()=>pri.value='urgent');
  if(t&&items.some(x=>!x.deletedAt&&x.id!==editingId&&x.title.trim()===t))chip('⚠ عندك عنصر بنفس العنوان');
}
const draft={get:()=>{try{return JSON.parse(localStorage.getItem('captureDraft'))}catch{return null}},set:v=>{try{v?localStorage.setItem('captureDraft',JSON.stringify(v)):localStorage.removeItem('captureDraft')}catch{}}};
form.addEventListener('input',e=>{
  if(e.target===body&&RE.test(body.value.trim())){const v=body.value.trim();body.value='';type('link');url.value=v;showToast('تعرّفت على رابط')}
  if(!editingId)draft.set(title.value||body.value?{t:title.value,b:body.value}:null);
  suggest();
});
/* عنوان تلقائي من أول سطر أو من الرابط أو اسم الملف */
dlg.querySelector('.capture-save').addEventListener('click',()=>{
  if(title.value.trim())return;
  let v=body.value.trim().split('\n')[0];
  if(!v&&url.value){try{v=new URL(url.value).hostname}catch{}}
  v=v||$i('itemFile').files[0]?.name||'';
  if(v){title.value=v.slice(0,60);fire(title)}
});
title.placeholder='العنوان (اتركه فارغًا ليُكتب تلقائيًا)';
form.addEventListener('submit',()=>draft.set(null));
dlg.querySelector('.capture-clear').addEventListener('click',()=>{draft.set(null);setTimeout(suggest)});
new MutationObserver(()=>{if(!dlg.open)return;setTimeout(()=>{const d=draft.get();if(!editingId&&d&&!title.value&&!body.value){title.value=d.t;body.value=d.b;fire(title);fire(body)}org.classList.toggle('folded',!editingId);suggest()})}).observe(dlg,{attributes:true,attributeFilter:['open']});
})();
