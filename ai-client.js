/* Optional secure AI gateway client. Provider credentials stay server-side. */
(function (global) {
  'use strict';
  let healthCache={checkedAt:0,configured:false,embeddingsConfigured:false};
  async function health(force=false){if(!force&&Date.now()-healthCache.checkedAt<30000)return healthCache;try{const r=await fetch('/api/health',{headers:{Accept:'application/json'},cache:'no-store'});if(!r.ok)throw Error();const d=await r.json();healthCache={checkedAt:Date.now(),configured:d.aiConfigured===true,embeddingsConfigured:d.embeddingsConfigured===true,model:d.model||null,embeddingModel:d.embeddingModel||null}}catch{healthCache={checkedAt:Date.now(),configured:false,embeddingsConfigured:false,model:null,embeddingModel:null}}return healthCache}
  async function post(path,payload){const r=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(payload)});const d=await r.json().catch(()=>({}));if(!r.ok)throw Error(d.error||`AI gateway error (${r.status})`);return d}
  async function answer(payload){const s=await health(true);if(!s.configured)return{ok:false,reason:'not_configured'};const d=await post('/api/ai/chat',payload);return{ok:true,answer:String(d.answer||''),sources:Array.isArray(d.sources)?d.sources:[],model:d.model||null}}
  async function embeddings(input){const s=await health();if(!s.embeddingsConfigured)throw Error('لم يتم إعداد نموذج Embeddings على الخادم.');const d=await post('/api/ai/embeddings',{input});return d.embeddings}
  global.AqlAIClient=Object.freeze({health,answer,embeddings});
})(window);
