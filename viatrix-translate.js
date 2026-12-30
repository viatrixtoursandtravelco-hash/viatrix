window.viatrixTranslate = async function (codes, pages, extra, F, db, status) {
  const set = new Set(extra.map(x => x.trim()));
  for (const p of pages) {
    const r = await fetch(p + '.html'); if (!r.ok) continue;
    const d = new DOMParser().parseFromString(await r.text(), 'text/html');
    d.querySelectorAll('script,style').forEach(x => x.remove());
    const w = d.createTreeWalker(d.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) set.add(n.textContent.trim());
    d.querySelectorAll('[placeholder]').forEach(e => set.add(e.placeholder.trim()));
  }
  const all = [...set].filter(x => /\p{L}/u.test(x) && x.length < 2000);
  const B = 'https://www.gstatic.com/firebasejs/12.6.0/';
  const A = await import(B + 'firebase-app.js'), K = await import(B + 'firebase-app-check.js'), I = await import(B + 'firebase-ai.js');
  const app = A.initializeApp(VIATRIX.firebase, 'tr' + Date.now());
  K.initializeAppCheck(app, { provider: new K.ReCaptchaEnterpriseProvider(VIATRIX.recaptchaKey) });
  const model = I.getGenerativeModel(I.getAI(app, { backend: new I.GoogleAIBackend() }), { model: VIATRIX.aiModel, generationConfig: { responseMimeType: 'application/json' } });
  for (const c of codes) {
    const ref = F.doc(db, 'translations', c), t = ((await F.getDoc(ref)).data() || { t: [] }).t;
    const done = new Set(t.map(x => x.s)), todo = all.filter(x => !done.has(x));
    for (let i = 0; i < todo.length; i += 50) {
      status(`${VIATRIX_LANGS[c]}: ${i} of ${todo.length}`);
      const part = todo.slice(i, i + 50);
      const out = JSON.parse((await model.generateContent(`Translate each string of this JSON array into ${VIATRIX_LANGS[c]} for a safari company website. Keep names, numbers, prices and emails. Return only a JSON array of the same length.\n${JSON.stringify(part)}`)).response.text());
      if (out.length !== part.length) continue;
      part.forEach((s, j) => t.push({ s, d: String(out[j]) }));
      await F.setDoc(ref, { t });
    }
  }
  status('Translation finished.');
};
