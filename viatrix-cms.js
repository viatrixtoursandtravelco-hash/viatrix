(function () {
  const C = window.VIATRIX, slug = (new URLSearchParams(location.search).get('p') || '').replace(/[^a-z0-9-]/g, '');
  const page = (location.pathname.split('/').pop() || 'index.html') + (slug ? '_' + slug : '');
  const FB = 'https://www.gstatic.com/firebasejs/10.12.2/', $ = (s, r = document) => r.querySelector(s);
  const el = (t, p = {}, ...kids) => { const e = Object.assign(document.createElement(t), p); e.append(...kids); return e; };
  const safe = u => /^(https:|mailto:|tel:|#|[\w-]+\.html)/i.test(u);
  function key(e) { const p = []; while (e && e !== document.body && !e.id) { let n = 1, s = e; while ((s = s.previousElementSibling)) if (s.tagName === e.tagName) n++; p.unshift(e.tagName + n); e = e.parentElement; } return (e && e.id ? '#' + e.id + '/' : '') + p.join('/'); }
  const own = e => [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim());
  const items = new Map();
  document.querySelectorAll('body *:not(script):not(style):not(option)').forEach(e => {
    if (e.closest('#vx-slides,#vx-gallery,dialog,.vx-ui')) return;
    if (/^(IMG|SECTION)$/.test(e.tagName) || own(e).length) items.set(key(e), e);
  });
  let data = { text: {}, img: {}, link: {}, hidden: {}, bg: {}, colors: {}, added: [], moves: [], title: '', hero: null };
  async function db() {
    const A = await import(FB + 'firebase-app.js'), F = await import(FB + 'firebase-firestore.js');
    const app = A.getApps().length ? A.getApp() : A.initializeApp(C.firebase);
    return { F, ref: F.doc(F.getFirestore(app), 'siteSettings', 'page_' + page) };
  }
  function hero() {
    const h = $('#vx-hero'); if (!h || !data.hero) return;
    const video = data.hero.type === 'video';
    const m = video ? el('video', { src: data.hero.url, autoplay: true, muted: true, defaultMuted: true, loop: true, playsInline: true, controls: false, disablePictureInPicture: true, preload: 'auto' }) : el('img', { src: data.hero.url, alt: '' });
    m.className = 'vx-media';
    if (video) {
      if (/res\.cloudinary\.com\/.+\/video\/upload\//.test(data.hero.url)) m.poster = data.hero.url.replace('/video/upload/', '/video/upload/so_0/').replace(/\.\w+$/, '.jpg');
      const play = () => m.play().catch(() => {});
      m.addEventListener('canplay', play);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) play(); });
      ['touchstart', 'click', 'scroll'].forEach(ev => addEventListener(ev, play, { once: true, passive: true }));
    }
    $('.vx-media', h).replaceWith(m);
  }
  function addSection(s, i) {
    const sec = el('section', { className: 'vx-added' }, el('h2', { textContent: s.title }), el('p', { textContent: s.body }));
    if (editing) sec.append(el('button', { textContent: 'Remove section', onclick: () => { data.added[i] = null; sec.remove(); } }));
    document.body.insertBefore(sec, $('footer'));
  }
  function apply() {
    for (const [k, v] of Object.entries(data.text)) if (items.has(k)) { own(items.get(k)).forEach((n, i) => { if (v[i] !== undefined) n.textContent = v[i]; }); items.get(k).removeAttribute('data-lang'); }
    for (const [k, v] of Object.entries(data.img)) if (items.has(k) && safe(v)) items.get(k).src = v;
    for (const [k, v] of Object.entries(data.link)) if (items.has(k) && safe(v)) items.get(k).href = v;
    for (const k in data.hidden) if (items.has(k) && !editing) items.get(k).style.display = 'none';
    for (const [k, v] of Object.entries(data.bg)) if (items.has(k) && safe(v)) items.get(k).style.background = `url("${encodeURI(v)}") center/cover`;
    for (const [n, v] of Object.entries(data.colors)) document.documentElement.style.setProperty(n, v);
    data.moves.forEach(x => move(items.get(x.k), x.d));
    if (data.title) document.title = data.title;
    data.added.forEach((s, i) => s && addSection(s, i)); hero();
  }
  function move(s, d) { if (!s) return; const o = d < 0 ? s.previousElementSibling : s.nextElementSibling; if (o) d < 0 ? o.before(s) : o.after(s); }
  async function upload(file) {
    const d = new FormData(); d.append('file', file); d.append('upload_preset', C.uploadPreset);
    const r = await fetch(`https://api.cloudinary.com/v1_1/${C.cloudName}/auto/upload`, { method: 'POST', body: d });
    if (!r.ok) throw new Error('upload');
    return r.json();
  }
  const editing = new URLSearchParams(location.search).has('edit');
  function editor() {
    const msg = el('span', { textContent: 'Sign in to edit this page.' });
    const em = el('input', { type: 'email', placeholder: 'Admin email' }), pw = el('input', { type: 'password', placeholder: 'Password' });
    const bar = el('div', { className: 'vx-ui vx-bar' }, msg, em, pw);
    const login = el('button', { textContent: 'Sign in', onclick: async () => {
      try { await viatrixSignIn(em.value.trim(), pw.value); start(); } catch (e) { msg.textContent = 'Sign-in failed.'; }
    } });
    bar.append(login); document.body.append(bar);
    (async () => {
      await db();
      const A = await import(FB + 'firebase-app.js'), U = await import(FB + 'firebase-auth.js');
      const off = U.onAuthStateChanged(U.getAuth(A.getApp()), u => { off(); if (u && u.uid === C.adminUid) start(); });
    })();
    function start() {
      let cur = null;
      const file = (accept, done) => el('input', { type: 'file', accept, onchange: async e => { try { msg.textContent = 'Uploading…'; done(await upload(e.target.files[0])); msg.textContent = 'Uploaded. Press Save.'; } catch (x) { msg.textContent = 'Upload failed.'; } e.target.value = ''; } });
      const link = el('input', { placeholder: 'Link of selected item', onchange: () => { if (cur && cur.tagName === 'A' && safe(link.value)) data.link[key(cur)] = cur.href = link.value; } });
      const pick = file('image/*', r => { if (cur && cur.tagName === 'IMG') data.img[key(cur)] = cur.src = r.secure_url; });
      const tabs = ['index', 'services', 'about', 'destination', 'featuredtrips', 'itineraries', 'lodge', 'gallery', 'photos', 'stories', 'testimonial', 'get-started', 'location', 'Payments', 'privacy'].map(n => el('a', { href: n + '.html?edit', textContent: n }));
      bar.replaceChildren(msg, el('label', {}, 'Replace image ', pick), link,
        el('button', { textContent: 'Hide/show selected', onclick: () => { const s = cur; if (!s || !items.has(key(s))) return; const k = key(s); if (data.hidden[k]) delete data.hidden[k]; else data.hidden[k] = 1; s.style.opacity = data.hidden[k] ? .3 : 1; } }),
        el('button', { textContent: 'Add section', onclick: () => { const s = { title: 'New heading', body: 'Your text' }; data.added.push(s); addSection(s, data.added.length - 1); } }));
      if ($('#vx-hero')) bar.append(el('label', {}, 'Hero photo or video ', file('image/*,video/*', r => { data.hero = { type: r.resource_type === 'video' ? 'video' : 'image', url: r.secure_url }; hero(); })));
      bar.append(el('label', {}, 'Section background ', file('image/*', r => { const s = cur && cur.closest('section'); if (s) { data.bg[key(s)] = r.secure_url; s.style.background = `url("${r.secure_url}") center/cover`; } })));
      for (const [n, t] of [['--primary', 'Main colour'], ['--sun', 'Accent'], ['--ochre', 'Stripe']]) bar.append(el('label', {}, t, el('input', { type: 'color', value: getComputedStyle(document.documentElement).getPropertyValue(n).trim(), oninput: e => { data.colors[n] = e.target.value; document.documentElement.style.setProperty(n, e.target.value); } })));
      for (const [t, d] of [['Move section up', -1], ['Move section down', 1]]) bar.append(el('button', { textContent: t, onclick: () => { const s = cur && cur.closest('section'); if (s && items.has(key(s))) { move(s, d); data.moves.push({ k: key(s), d }); } } }));
      bar.append(el('label', {}, 'Browser tab title ', el('input', { value: document.title, oninput: e => { data.title = e.target.value; } })));
      bar.append(el('button', { textContent: 'Save', onclick: async () => {
        document.querySelectorAll('.vx-added').forEach((s, n) => { const live = data.added.filter(Boolean)[n]; if (live) { live.title = $('h2', s).textContent; live.body = $('p', s).textContent; } });
        data.added = data.added.filter(Boolean);
        try { const { F, ref } = await db(); await F.setDoc(ref, data); msg.textContent = 'Saved. Visitors see it now.'; } catch (e) { msg.textContent = 'Save failed.'; }
      } }), ...tabs);
      msg.textContent = 'Click any text or image to change it.';
      document.addEventListener('click', e => {
        if (e.target.closest('.vx-ui')) return;
        e.preventDefault(); e.stopPropagation(); cur = e.target; link.value = cur.getAttribute('href') || '';
        if (cur.closest('.vx-added')) { if (cur.tagName === 'BUTTON') cur.onclick(); else cur.contentEditable = true; return; }
        if (items.get(key(cur)) === cur && !/^(IMG|SECTION)$/.test(cur.tagName)) { cur.contentEditable = true; cur.focus(); cur.oninput = () => { data.text[key(cur)] = own(cur).map(n => n.textContent); }; }
      }, true);
    }
  }
  (async () => {
    try { const { F, ref } = await db(); const s = await F.getDoc(ref); if (s.exists()) data = { ...data, ...s.data() }; } catch (e) {}
    apply();
    try {
      const { F, ref } = await db(), g = (await F.getDoc(F.doc(ref.parent, 'global'))).data();
      if (g) {
        const swap = (sel, href, text) => href && safe(href) && document.querySelectorAll(sel).forEach(a => { a.href = href; if (text && !a.children.length && /^[+\d ]+$|@/.test(a.textContent.trim())) a.textContent = text; });
        swap('a[href="tel:+256754189883"]', g.phone && 'tel:' + g.phone, g.phone);
        swap('a[href*="wa.me/256777271601"]', g.whatsapp && 'https://wa.me/' + g.whatsapp.replace(/\D/g, ''), g.whatsapp && '+' + g.whatsapp.replace(/\D/g, ''));
        swap('a[href^="mailto:viatrix"]', g.email && 'mailto:' + g.email, g.email);
        swap('a[href*="instagram.com"]', g.instagram); swap('a[href*="tiktok.com"]', g.tiktok); swap('a[href*="x.com/"]', g.x);
        if (g.logo) document.querySelectorAll('img[src="viatrix-logo.png"]').forEach(i => i.src = g.logo);
        String(g.menuLinks || '').split(',').forEach(x => { const [t, u] = x.split('|').map(v => v && v.trim()); const nav = $('nav'); if (t && u && safe(u) && nav) nav.append(el('a', { textContent: t, href: u })); });
        if (g.announcement) document.body.prepend(el('div', { className: 'vx-added', textContent: g.announcement }));
      }
    } catch (e) {}
    if (editing) editor();
  })();
})();
