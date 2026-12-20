# التحقق — v38.3

- `node --check app.js`: ناجح.
- `node --check document-extract.js`: ناجح.
- `node --check sw.js`: ناجح.
- تمت إضافة محرك الاستخراج إلى HTML وService Worker.
- لم يتغير مخطط IndexedDB ولم تُحذف أي بيانات أو وظائف.
- لم يتم اختبار واجهة المستخدم على أجهزة فعلية.
- دعم PDF مشروط بوجود PDF.js محلي، وOCR غير متاح في هذه النسخة.
