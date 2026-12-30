(function () {
  const C = window.VIATRIX, KEY = 'viatrix_chat';
  const el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
  let history = []; try { history = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(history.slice(-20))); } catch (e) {} };
  const q = el('input', { placeholder: 'Search or ask a question' }), out = el('div', { className: 'vx-out' });
  const line = (who, t) => out.append(el('p', { textContent: who + ': ' + t }));
  const pages = () => Promise.all(['index', 'services', 'about', 'destination', 'featuredtrips', 'itineraries', 'lodge', 'privacy'].map(async n => {
    try { const d = new DOMParser().parseFromString(await (await fetch(n + '.html')).text(), 'text/html'); d.querySelectorAll('script,style,dialog').forEach(x => x.remove()); return { url: n + '.html', title: d.title, text: d.body.textContent.replace(/\s+/g, ' ') }; } catch (e) { return null; }
  })).then(a => a.filter(Boolean));
  async function search() {
    const w = q.value.trim(); if (!w) return;
    out.replaceChildren();
    for (const p of await pages()) { const i = p.text.toLowerCase().indexOf(w.toLowerCase()); if (i >= 0) out.append(el('p', {}, el('a', { href: p.url, textContent: p.title }), ' … ' + p.text.slice(Math.max(0, i - 40), i + 80))); }
    if (!out.children.length) line('Search', 'Nothing on this website matches.');
    for (const [n, u] of [['Google', 'https://www.google.com/search?q='], ['YouTube', 'https://www.youtube.com/results?search_query='], ['Tripadvisor', 'https://www.tripadvisor.com/Search?q=']]) out.append(el('a', { href: u + encodeURIComponent(w), target: '_blank', rel: 'noopener', textContent: 'Search ' + n + ' ' }));
  }
  const stop = new Set('a an the is are am do does did can could i you we my your to of for in on at and or how what when where which who will would it me us please there have has be with about any tell need want'.split(' '));
  const words = t => (String(t).toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter(w => !stop.has(w)).map(w => w.length > 4 ? w.replace(/(ing|ies|es|s)$/, '') : w);
  async function ask() {
    const w = q.value.trim(); if (!w) return; q.value = ''; line('You', w);
    const asked = [...new Set(words(w))], list = await viatrixFaqs;
    let t;
    if (/^(hi|hello|hey|good (morning|afternoon|evening))\b/i.test(w) && asked.length < 3) t = 'Hello. How can I help with your trip? You can ask about booking, payments, permits, visas or destinations.';
    else if (/^(thanks|thank you)/i.test(w)) t = 'You’re welcome.';
    else {
      const sets = list.map(f => ({ f, key: new Set(words(f.question + ' ' + (f.keywords || ''))), all: new Set(words(f.answer)) }));
      const weight = x => 1 / (1 + sets.filter(s => s.key.has(x)).length);
      const best = sets.map(s => ({ f: s.f, n: asked.reduce((n, x) => n + weight(x) * (s.key.has(x) ? 3 : s.all.has(x) ? 1 : 0), 0) })).sort((a, b) => b.n - a.n)[0];
      if (best && best.n >= 0.6) t = best.f.answer;
      else t = 'I don’t have a reliable answer to that. Please WhatsApp +256 777 271 601, or press Search to look through the website.';
    }
    history.push({ role: 'user', text: w }, { role: 'model', text: t }); keep(); line('Assistant', t);
  }
  q.onkeydown = e => { if (e.key === 'Enter') ask(); };
  const box = el('dialog', { className: 'vx-ui vx-ai' },
    el('p', { textContent: 'Viatrix help desk. This chat is saved on this device only.' }), out, q,
    el('button', { textContent: 'Ask assistant', onclick: ask }), el('button', { textContent: 'Search', onclick: search }),
    el('button', { textContent: 'Clear history', onclick: () => { history = []; keep(); out.replaceChildren(); } }),
    el('button', { textContent: 'Close', onclick: () => box.close() }));
  history.forEach(h => line(h.role === 'user' ? 'You' : 'Assistant', h.text));
  document.body.append(box, el('button', { className: 'vx-ui vx-open', textContent: 'Search and ask', onclick: () => box.showModal() }));
})();
