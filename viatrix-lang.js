(function () {
  const L = { en: 'English', es: 'Español', fr: 'Français', pt: 'Português', de: 'Deutsch', it: 'Italiano', nl: 'Nederlands', sw: 'Kiswahili', ar: 'العربية', ja: '日本語', zh: '中文' };
  window.VIATRIX_LANGS = L;
  if (/admin|[?&]edit/.test(location.pathname + location.search)) return;
  let lang = 'en'; try { lang = localStorage.getItem('vx_lang') || 'en'; } catch (e) {}
  const s = document.createElement('select'); s.className = 'vx-ui vx-langpick'; s.ariaLabel = 'Language';
  for (const [v, n] of Object.entries(L)) s.add(new Option(n, v, false, v === lang));
  s.onchange = () => { try { localStorage.setItem('vx_lang', s.value); } catch (e) {} location.reload(); };
  document.body.append(s);
  if (lang === 'en' || !L[lang]) return;
  (async () => {
    const B = 'https://www.gstatic.com/firebasejs/10.12.2/', A = await import(B + 'firebase-app.js'), F = await import(B + 'firebase-firestore.js');
    const db = F.getFirestore(A.getApps().length ? A.getApp() : A.initializeApp(VIATRIX.firebase));
    const d = (await F.getDoc(F.doc(db, 'translations', lang))).data(); if (!d) return;
    const map = new Map(d.t.map(x => [x.s, x.d]));
    document.documentElement.lang = lang; if (lang === 'ar' || lang === 'ur') document.documentElement.dir = 'rtl';
    const run = () => {
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) { const k = n.textContent.trim(), v = map.get(k); if (v && v !== k && !n.parentElement.closest('script,style,.vx-langpick')) n.textContent = n.textContent.replace(k, () => v); }
      document.querySelectorAll('[placeholder]').forEach(e => { const v = map.get(e.placeholder.trim()); if (v) e.placeholder = v; });
    };
    run(); let t; new MutationObserver(() => { clearTimeout(t); t = setTimeout(run, 300); }).observe(document.body, { childList: true, subtree: true });
  })().catch(() => {});
})();
