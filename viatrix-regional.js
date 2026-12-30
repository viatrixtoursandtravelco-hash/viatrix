// East Africa & Africa safaris and team building, kept apart from the international itineraries.
// Stored in the Firestore "itineraries" collection with scope "regional": anyone can read, only admins can write.
(function () {
  const $ = id => document.getElementById(id);
  const grid = $('regionalGrid');
  if (!grid) return;
  const BASE = 'https://www.gstatic.com/firebasejs/10.12.2/';
  let items = [], filter = 'All', failed = false;

  async function db() {
    const A = await import(BASE + 'firebase-app.js'), F = await import(BASE + 'firebase-firestore.js');
    const app = A.getApps().length ? A.getApp() : A.initializeApp(VIATRIX.firebase);
    return { F, store: F.getFirestore(app) };
  }
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const isAdmin = () => sessionStorage.getItem('viatrix_admin') === '1';

  function card(item) {
    const book = 'https://wa.me/256777271601?text=' + encodeURIComponent(
      `Hello Viatrix, I would like to book *${item.title}* (${item.type}, ${item.region}).\n\nItinerary: ${item.url}`);
    const actions = el('div', { className: 'lib-actions' },
      el('button', { type: 'button', className: 'lib-view', textContent: 'View Online', onclick: () => viewOnline(item.url, item.title, item.filename) }),
      el('a', { className: 'lib-book', href: book, target: '_blank', rel: 'noopener', textContent: 'Book on WhatsApp' }));
    if (isAdmin()) actions.append(el('button', { type: 'button', className: 'lib-remove', textContent: 'Remove', onclick: () => remove(item) }));
    return el('div', { className: 'library-card' },
      el('div', { className: 'lib-info' },
        el('h3', {},
          el('span', { className: 'lib-badge ' + (item.type === 'Team Building' ? 'luxury' : 'mid'), textContent: item.type }),
          item.title),
        el('p', { textContent: item.region + (item.price ? ' · ' + item.price : '') }),
        el('div', { className: 'lib-meta', textContent: 'Uploaded ' + String(item.createdAt).slice(0, 10) })),
      actions);
  }

  function render() {
    const shown = items.filter(i => filter === 'All' || i.type === filter || i.region === filter);
    const message = failed ? 'These itineraries could not be loaded. Please refresh, or ask us on WhatsApp.'
      : 'No itineraries here yet. Message us on WhatsApp for a team building or East African safari plan.';
    grid.replaceChildren(...(shown.length ? shown.map(card) : [el('div', { className: 'lib-empty', textContent: message })]));
  }

  async function load() {
    try {
      const { F, store } = await db();
      const found = await F.getDocs(F.query(F.collection(store, 'itineraries'), F.where('scope', '==', 'regional')));
      items = found.docs.map(d => ({ id: d.id, ...d.data() }))
        .filter(i => /^https:\/\//.test(i.url))
        .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
      failed = false;
    } catch (e) {
      console.warn('Regional itineraries', e);
      failed = true;
    }
    render();
  }

  async function remove(item) {
    if (!confirm(`Remove "${item.title}" for everyone?`)) return;
    try {
      const { F, store } = await db();
      await F.deleteDoc(F.doc(store, 'itineraries', item.id));
      await load();
    } catch (e) {
      alert('Could not remove: ' + e.message);
    }
  }

  async function upload() {
    const status = $('regionalStatus'), button = $('regionalUpload'), input = $('regionalFile');
    const files = [...input.files];
    if (!files.length) { status.textContent = 'Choose at least one file first.'; return; }
    if (files.length > 15) { status.textContent = 'Maximum 15 files at once.'; return; }
    if (files.some(f => !/\.(pdf|docx?)$/i.test(f.name))) { status.textContent = 'Only PDF, DOC or DOCX files are allowed.'; return; }
    button.disabled = true;
    const problems = [];
    for (const [n, file] of files.entries()) {
      status.textContent = `Uploading ${n + 1} of ${files.length}: ${file.name}…`;
      try {
        const data = new FormData();
        data.append('file', file);
        data.append('upload_preset', VIATRIX.uploadPreset);
        const kind = /\.pdf$/i.test(file.name) ? 'image' : 'raw';
        const res = await fetch(`https://api.cloudinary.com/v1_1/${VIATRIX.cloudName}/${kind}/upload`, { method: 'POST', body: data });
        const out = await res.json();
        if (!out.secure_url) throw new Error(out.error?.message || 'upload failed');
        const { F, store } = await db();
        const typed = files.length === 1 && $('regionalTitle').value.trim();
        await F.addDoc(F.collection(store, 'itineraries'), {
          scope: 'regional',
          title: typed || file.name.replace(/\.(pdf|docx?)$/i, '').replace(/[-_]+/g, ' ').trim(),
          type: $('regionalType').value,
          region: $('regionalRegion').value,
          price: $('regionalPrice').value.trim(),
          url: out.secure_url,
          filename: file.name,
          createdAt: new Date().toISOString()
        });
      } catch (e) {
        problems.push(`${file.name}: ${e.message}`);
      }
    }
    button.disabled = false;
    input.value = '';
    $('regionalTitle').value = '';
    status.textContent = problems.length ? 'These did not upload. ' + problems.join('; ') : 'Upload complete. Visitors can see it now.';
    await load();
  }

  // Show the upload form and Remove buttons only while the page's admin panel is unlocked.
  const panel = $('adminUploadPanel'), form = $('regionalAdmin');
  const sync = () => { form.hidden = !isAdmin(); render(); };
  new MutationObserver(sync).observe(panel, { attributes: true, attributeFilter: ['style'] });
  form.hidden = !isAdmin();
  $('regionalUpload').onclick = upload;
  document.querySelectorAll('[data-regional]').forEach(b => b.onclick = () => {
    filter = b.dataset.regional;
    document.querySelectorAll('[data-regional]').forEach(x => x.classList.toggle('active', x === b));
    render();
  });
  load();
})();
