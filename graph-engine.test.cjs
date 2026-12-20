const assert=require('node:assert/strict');
global.window=global;
require('../graph-engine.js');
const items=[
 {id:'a',title:'مشروع العملاء',content:'تطوير المنتج وزيادة العملاء',tags:['عمل'],relatedIds:['b'],createdAt:4},
 {id:'b',title:'خطة المنتج',content:'تطوير المشروع والعملاء',tags:['عمل'],relatedIds:[],createdAt:3},
 {id:'c',title:'مشروع تطوير المنتج',content:'خطة تطوير المشروع والعملاء',tags:['عمل'],createdAt:2},
 {id:'d',title:'وصفة طعام',content:'مكونات الطبخ',tags:['منزل'],createdAt:1},
 {id:'deleted',title:'عنصر محذوف',content:'مشروع عمل',deletedAt:1}
];
const sim=(a,b)=>{const A=new Set((a.content+' '+a.tags.join(' ')).split(' ')),B=new Set((b.content+' '+b.tags.join(' ')).split(' '));let n=0;for(const x of A)if(B.has(x))n++;return n/(A.size+B.size-n)};
const graph=AqlGraphEngine.build(items,sim);
assert.equal(graph.nodes.length,4,'deleted records are excluded');
assert.ok(graph.edges.some(e=>e.kind==='saved'&&e.source==='a'&&e.target==='b'),'saved relationships are preserved');
assert.ok(graph.edges.some(e=>e.kind==='suggested'),'similar items produce suggestions');
assert.equal(graph.stats.items,4);
assert.equal(graph.stats.saved,1);
assert.ok(graph.nodes.every(n=>Number.isFinite(n.x)&&Number.isFinite(n.y)));
console.log('Knowledge graph tests passed.');
