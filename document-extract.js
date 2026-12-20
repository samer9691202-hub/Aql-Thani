/* Local document text extraction for Aql Thani v38.3. Original attachments are never modified. */
(function (global) {
 'use strict';
 const decoder=new TextDecoder('utf-8');
 const LIMITS={archive:25*1024*1024,expanded:80*1024*1024,entries:5000,entry:30*1024*1024};
 async function unzipEntries(file){
  if(file.size>LIMITS.archive)throw new Error('حجم الملف المضغوط أكبر من الحد الآمن');
  const bytes=new Uint8Array(await file.arrayBuffer()),view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  let eocd=-1;for(let i=bytes.length-22;i>=Math.max(0,bytes.length-65558);i--){if(view.getUint32(i,true)===0x06054b50){eocd=i;break}}
  if(eocd<0)throw new Error('تعذر قراءة بنية المستند المضغوط');
  const count=view.getUint16(eocd+10,true),offset=view.getUint32(eocd+16,true),out=new Map();let p=offset,total=0;if(count>LIMITS.entries)throw new Error('عدد الملفات داخل المستند يتجاوز الحد الآمن');
  for(let n=0;n<count;n++){
   if(view.getUint32(p,true)!==0x02014b50)throw new Error('بنية ZIP غير متوافقة');
   const method=view.getUint16(p+10,true),compressed=view.getUint32(p+20,true),expanded=view.getUint32(p+24,true),nameLen=view.getUint16(p+28,true),extraLen=view.getUint16(p+30,true),commentLen=view.getUint16(p+32,true),local=view.getUint32(p+42,true);
   const name=decoder.decode(bytes.slice(p+46,p+46+nameLen));if(expanded>LIMITS.entry||(total+=expanded)>LIMITS.expanded)throw new Error('حجم المحتوى بعد فك الضغط يتجاوز الحد الآمن');
   if(view.getUint32(local,true)!==0x04034b50)throw new Error('مدخل ZIP غير صالح');
   const ln=view.getUint16(local+26,true),le=view.getUint16(local+28,true),start=local+30+ln+le,packed=bytes.slice(start,start+compressed);
   let data;if(method===0)data=packed;else if(method===8){if(!global.DecompressionStream)throw new Error('المتصفح لا يدعم فك ضغط المستندات');const stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream('deflate-raw'));data=new Uint8Array(await new Response(stream).arrayBuffer())}else{p+=46+nameLen+extraLen+commentLen;continue}
   if(data.byteLength!==expanded)throw new Error('حجم مدخل المستند غير متطابق');out.set(name,decoder.decode(data));p+=46+nameLen+extraLen+commentLen;
  }
  return out;
 }
 const clean=html=>String(html).replace(/<w:tab\b[^>]*\/>/g,'\t').replace(/<w:br\b[^>]*\/>/g,'\n').replace(/<\/w:p>/g,'\n').replace(/<[^>]+>/g,' ').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/\s+/g,' ').trim();
 async function docx(file){const z=await unzipEntries(file),xml=z.get('word/document.xml');if(!xml)throw new Error('لم يُعثر على نص مستند Word');return clean(xml)}
 async function xlsx(file){const z=await unzipEntries(file),shared=z.get('xl/sharedStrings.xml')||'',strings=[...shared.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)].map(m=>clean(m[1]));const sheets=[...z.entries()].filter(([n])=>/^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort((a,b)=>a[0].localeCompare(b[0],undefined,{numeric:true}));let lines=[];for(const [name,xml] of sheets){const rows=[...xml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)];for(const row of rows){const cells=[...row[1].matchAll(/<c\b([^>]*)>([\s\S]*?)<\/c>/g)].map(c=>{const v=c[2].match(/<v>([\s\S]*?)<\/v>/)?.[1]??clean(c[2]);return /t="s"/.test(c[1])?(strings[Number(v)]||''):clean(v)});if(cells.some(Boolean))lines.push(cells.join(' | '))}}
  if(!lines.length)throw new Error('لم يُعثر على خلايا قابلة للاستخراج في Excel');return lines.join('\n')}
 async function recognizeImage(blob,lang='ara+eng',onProgress=()=>{}){
  if(!global.Tesseract||typeof global.Tesseract.recognize!=='function')throw new Error('محرك OCR غير مثبت محليًا. أضف Tesseract.js وملفات اللغة محليًا لتفعيل التعرف دون إنترنت.');
  const result=await global.Tesseract.recognize(blob,lang,{logger:m=>{if(m.status==='recognizing text')onProgress(Math.round((m.progress||0)*100))}});
  return String(result?.data?.text||'').trim();
 }
 async function pdfText(file,options={}){
  if(!global.pdfjsLib)throw new Error('قارئ PDF.js غير مثبت محليًا');
  const pdf=await global.pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise,pages=[];
  for(let i=1;i<=pdf.numPages;i++){
   const page=await pdf.getPage(i),content=await page.getTextContent(),text=content.items.map(x=>x.str).join(' ').trim();
   if(text.length>20){pages.push(text);continue}
   if(options.ocr&&global.Tesseract){const viewport=page.getViewport({scale:1.5}),canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;pages.push(await recognizeImage(await new Promise(r=>canvas.toBlob(r,'image/png')),options.language,options.onProgress));}
  }
  return pages.join('\n');
 }
 async function extract(file){const ext=(file.name.split('.').pop()||'').toLowerCase();if(file.size>25*1024*1024)return{text:'',status:'تجاوز حجم الملف الحد المدعوم للاستخراج'};
  if(['txt','md','csv','json','xml','log'].includes(ext))return{text:await file.text(),status:'تم استخراج النص محليًا'};
  if(ext==='html'){const t=await file.text();return{text:t.replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim(),status:'تم استخراج النص من HTML'} }
  if(ext==='docx')return{text:await docx(file),status:'تم استخراج نص Word محليًا'};
  if(ext==='xlsx')return{text:await xlsx(file),status:'تم استخراج خلايا Excel محليًا'};
  if(ext==='pdf'&&global.pdfjsLib){const text=await pdfText(file,{ocr:true,language:'ara+eng'});return{text,status:text?'تم استخراج نص PDF'+(global.Tesseract?' مع OCR للصفحات المصورة':''):'لم يُعثر على نص قابل للاستخراج'};}
  if(ext==='pdf')return{text:'',status:'حُفظ PDF الأصلي. أضف PDF.js محليًا لاستخراج النص.'};
  if(/^image\//.test(file.type)||/\.(png|jpe?g|webp|tiff?)$/.test(file.name)){if(global.Tesseract){const text=await recognizeImage(file,'ara+eng');return{text,status:text?'تم التعرف على النص من الصورة محليًا':'لم يُعثر على نص واضح في الصورة'};}return{text:'',status:'حُفظت الصورة الأصلية. أضف Tesseract.js وملفات اللغة محليًا لتفعيل OCR.'};}
  return{text:'',status:'حُفظ الملف الأصلي دون استخراج نص لهذه الصيغة'};
 }
 global.AqlDocumentExtract=Object.freeze({extract,unzipEntries,recognizeImage,pdfText,LIMITS});
})(window);
