const assert=require('node:assert/strict');
global.window=global;
require('../semantic-index.js');
(async()=>{
 const items=[{id:'a',title:'زيادة المبيعات',content:'جذب العملاء وتحسين المشروع'},{id:'b',title:'وصفة طعام',content:'مكونات الطبخ'}];
 const embed=async texts=>texts.map(t=>t.includes('مبيعات')||t.includes('عملاء')?[1,0,0]:t.includes('وصفة')||t.includes('طبخ')?[0,1,0]:[.9,.1,0]);
 const indexed=await AqlSemanticIndex.index(items,embed);
 assert.equal(indexed.indexed,2);assert.equal(indexed.updated,2);
 const ranked=await AqlSemanticIndex.rank('كيف أزيد المبيعات؟',items,embed,()=>0,2);
 assert.equal(ranked[0].item.id,'a');assert.equal(ranked[0].method,'hybrid');
 const same=AqlSemanticIndex.cosine([1,0],[1,0]);assert.equal(same,1);
 console.log('Semantic index tests passed.');
})().catch(e=>{console.error(e);process.exit(1)});
