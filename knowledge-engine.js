/* Aql Thani Knowledge Engine v38.0
 * Local-first hybrid retrieval. This module does NOT claim to provide embeddings or an LLM.
 */
(function (global) {
  'use strict';
  const STOP = new Set('من في على الى عن مع هذا هذه ذلك التي الذي هو هي كان تكون يتم تم او و ثم ما ماذا كيف متى اين هل اذا عند بعد قبل بين لي لك ان انا نحن انت هو هي كم اي كل بعض جدا'.split(' '));
  const SYNONYMS = [
    ['مشروع','عمل','منتج','تطبيق','مبادرة'],
    ['مال','اموال','نقود','دخل','ربح','ميزانية','تكلفة'],
    ['عميل','عملاء','زبون','زبائن','مستخدم','مستخدمين'],
    ['تعلم','دراسة','تعليم','دورة','مهارة','معرفة'],
    ['مشكلة','خلل','خطأ','عطل','اصلاح'],
    ['فكرة','افكار','اقتراح','تصور','ابتكار'],
    ['بحث','استكشاف','مراجعة','تحليل'],
    ['تطوير','تحسين','ترقية','تحديث']
  ];
  const synonymMap = new Map();
  SYNONYMS.forEach(group => group.forEach(word => synonymMap.set(word, group)));
  const normalize = value => String(value ?? '').toLocaleLowerCase('ar').normalize('NFKD')
    .replace(/[\u064B-\u065F\u0670]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه').replace(/[ـ]/g, '').replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ').trim();
  const stemLight = word => word.replace(/^(وال|بال|كال|فال|لل|ال|و|ف|ب|ك|ل)(?=.{3,})/, '');
  const tokenize = value => normalize(value).split(' ').map(stemLight).filter(w => w.length > 1 && !STOP.has(w));
  const grams = word => {
    const padded = ` ${word} `, out = new Set();
    for (let i = 0; i < padded.length - 2; i++) out.add(padded.slice(i, i + 3));
    return out;
  };
  const overlap = (a, b) => {
    if (!a.size || !b.size) return 0;
    let common = 0; for (const x of a) if (b.has(x)) common++;
    return common / (a.size + b.size - common);
  };
  const textOf = item => [item.title, item.content, item.extractedText, item.url, item.fileName, item.collection, ...(item.tags || [])].filter(Boolean).join(' ');
  function score(item, query) {
    const q = tokenize(query), title = tokenize(item.title || ''), body = tokenize(textOf(item));
    if (!q.length) return 0;
    const bodySet = new Set(body), titleSet = new Set(title);
    const normalizedQuery = normalize(query), normalizedTitle = normalize(item.title || '');
    let total = 0;
    for (const term of q) {
      let contribution = 0;
      if (titleSet.has(term)) contribution += 5.5;
      else if (title.some(w => w.startsWith(term) || term.startsWith(w))) contribution += 2.1;
      if (bodySet.has(term)) contribution += 2.0;
      else if (body.some(w => w.startsWith(term) || term.startsWith(w))) contribution += 0.75;
      const group = synonymMap.get(term);
      if (group) {
        const hit = body.find(w => group.includes(w));
        if (hit) contribution += titleSet.has(hit) ? 1.2 : 0.65;
      }
      if (contribution === 0) {
        const qg = grams(term);
        const fuzzy = body.reduce((best, word) => Math.max(best, overlap(qg, grams(word))), 0);
        if (fuzzy >= 0.42) contribution += fuzzy * 0.7;
      }
      total += contribution;
    }
    const phraseBoost = normalizedQuery.length > 3 && normalizedTitle.includes(normalizedQuery) ? 3 : 0;
    const recency = item.updatedAt || item.createdAt || 0;
    const recencyBoost = recency ? Math.max(0, 0.12 * (1 - (Date.now() - recency) / (365 * 86400000))) : 0;
    return (total / Math.max(1, q.length)) + phraseBoost + recencyBoost;
  }
  function search(query, items, options = {}) {
    const q = String(query || '').trim();
    if (!q) return [];
    const limit = Math.max(1, Math.min(100, Number(options.limit) || 100));
    return (items || []).filter(item => !item.deletedAt && (!options.type || item.type === options.type))
      .map(item => ({ item, score: score(item, q) }))
      .filter(result => result.score > 0.05)
      .sort((a, b) => b.score - a.score || (b.item.updatedAt || b.item.createdAt || 0) - (a.item.updatedAt || a.item.createdAt || 0))
      .slice(0, limit);
  }
  function buildContext(query, results, options = {}) {
    const maxSources = Math.max(1, Math.min(12, options.maxSources || 6));
    const maxChars = Math.max(1000, Math.min(24000, options.maxChars || 12000));
    let used = 0;
    const sources = [];
    for (const result of (results || []).slice(0, maxSources)) {
      const item = result.item || result;
      const content = String(item.content || item.extractedText || item.url || item.fileName || '').replace(/\s+/g, ' ').trim();
      const excerpt = content.slice(0, Math.min(2400, maxChars - used));
      if (!excerpt && !item.title) continue;
      const source = { id: String(item.id), title: String(item.title || 'بدون عنوان'), type: String(item.type || 'item'), createdAt: item.createdAt || null, excerpt };
      const cost = source.title.length + excerpt.length;
      if (used + cost > maxChars) break;
      used += cost; sources.push(source);
    }
    return { query: String(query || ''), sources };
  }
  global.AqlKnowledgeEngine = Object.freeze({ version: '38.0.0', normalize, tokenize, score, search, buildContext });
})(window);
