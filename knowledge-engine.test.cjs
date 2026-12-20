const assert = require('node:assert/strict');
global.window = global;
require('../knowledge-engine.js');
const items = [
  { id:'project', type:'note', title:'أفكار لتطوير مشروعي', content:'طرق تحسين المنتج وجذب العملاء وزيادة المبيعات', tags:['عمل'], createdAt:Date.now() },
  { id:'food', type:'note', title:'وصفة طبخ', content:'مكونات الطعام وطريقة التحضير', createdAt:Date.now() },
  { id:'learn', type:'note', title:'تعلم البرمجة', content:'دورة تعليم JavaScript ومهارات التطوير', createdAt:Date.now() },
  { id:'deleted', type:'note', title:'مشروع محذوف', content:'جذب العملاء', deletedAt:Date.now(), createdAt:Date.now() }
];
const result = AqlKnowledgeEngine.search('كيف أحسن العمل وأزيد الزبائن', items);
assert.equal(result[0].item.id, 'project', 'synonym-aware ranking should find the project note first');
assert.ok(!result.some(x => x.item.id === 'deleted'), 'deleted items must not appear');
const context = AqlKnowledgeEngine.buildContext('زيادة العملاء', result, { maxSources:2 });
assert.equal(context.sources.length, 2);
assert.equal(context.sources[0].id, 'project');
assert.ok(context.sources[0].excerpt.includes('جذب العملاء'));
console.log('Knowledge Engine tests passed.');
