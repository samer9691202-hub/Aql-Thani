const fs=require('fs'),vm=require('vm'),assert=require('assert');
const source=fs.readFileSync(require('path').join(__dirname,'../document-extract.js'),'utf8');
const context={window:{},TextDecoder,Uint8Array,DataView,Blob,Response,DecompressionStream:global.DecompressionStream,document:{createElement(){return {getContext(){return {}},toBlob(cb){cb(new Blob())}}}}};
vm.runInNewContext(source,context);
const api=context.window.AqlDocumentExtract;
assert(api && typeof api.extract==='function');
assert.strictEqual(api.LIMITS.archive,25*1024*1024);
assert.strictEqual(api.LIMITS.entries,5000);
(async()=>{
 const image={name:'scan.png',type:'image/png',size:10};
 let result=await api.extract(image);
 assert.match(result.status,/Tesseract.js/);
 context.window.Tesseract={recognize:async()=>({data:{text:'نص تجريبي من صورة'}})};
 result=await api.extract(image);
 assert.strictEqual(result.text,'نص تجريبي من صورة');
 console.log('document-extract tests: OK');
})().catch(e=>{console.error(e);process.exit(1)});
