/* فهم أذكى (قواعد محلية، دون نموذج ذكاء اصطناعي) */
(()=>{
const groups=['مشروع تطبيق برنامج','عمل شغل وظيفه مهمه','فكره افكار اقتراح','تعلم دراسه درس دوره مذاكره','صوره صور لقطه screenshot','موعد اجتماع لقاء','مال ميزانيه فلوس سعر'].map(s=>askNorm(s));
const near=(a,b)=>{if(Math.abs(a.length-b.length)>1)return false;let i=0;while(i<a.length&&a[i]===b[i])i++;return a.slice(i+1)===b.slice(i+1)||a.slice(i)===b.slice(i+1)||a.slice(i+1)===b.slice(i)};
window.askHit=(words,t)=>{const alts=groups.find(g=>g.includes(t))||[t];return words.some(w=>alts.some(a=>w.includes(a)||(a.length>3&&near(w,a))))};
const extra=askNorm('كم عدد لخص لخصلي ملخص تلخيص وش ايش شو');extra.forEach(w=>askSkip.add(w));
let last='';
window.askSmart=q=>{
  const w=askNorm(q),any=s=>askNorm(s).some(x=>w.includes(x));
  if(last&&any('والملفات والملاحظات والروابط'))q=last+' '+q;
  const r=askSearch(q),count=any('كم عدد'),sum=any('لخص لخصلي ملخص تلخيص');
  if(!count&&!sum)last=q;
  if(count){const c=t=>r.found.filter(x=>x.item.type===t).length;return `العدد: ${r.found.length} (ملاحظات ${c('note')}، روابط ${c('link')}، ملفات ${c('file')}).`}
  if(sum){const x=r.found[0]?.item;if(!x)return'لم أجد ما ألخصه.';const s=String(x.content||'').split(/[.!؟\n]+/).map(v=>v.trim()).filter(Boolean).slice(0,3);return s.length?`أبرز ما في «${x.title}»: ${s.join('، ')}.`:`«${x.title}» لا يحتوي نصًا يمكن تلخيصه.`}
  return '';
};
document.querySelector('.ask-chips').insertAdjacentHTML('beforeend',['كم ملاحظة عندي','لخص آخر ملاحظة'].map(t=>`<button type="button" onclick="document.getElementById('askInput').value=this.textContent;document.getElementById('askForm').requestSubmit()">${t}</button>`).join(''));
})();
