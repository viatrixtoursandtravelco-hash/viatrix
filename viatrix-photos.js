(async function () {
  const u = (id, w) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;
  let list = [['1672932238132-3cf53963c73c','Bwindi Impenetrable Forest'],['1761681362936-180b3f6874af','Murchison Falls'],['1551357141-f73a8402ceb3','Lake Bunyonyi'],['1742328336691-c885d9e46df5','Kibale Forest'],['1516426122078-c23e76319801','On safari'],['1641552350817-bfa1ac822091','Across the savanna'],['1523805009345-7448845a9e53',''],['1489493887464-892be6d1daae',''],['1516026672322-bc52d61a55d5','']]
    .map(([id, t]) => ({ small: u(id, 700), big: u(id, 1600), title: t }));
  const cloud = window.VIATRIX.cloudName;
  if (cloud) try {
    const r = await (await fetch(`https://res.cloudinary.com/${cloud}/image/list/viatrix_photos.json`)).json();
    const src = (p, t) => `https://res.cloudinary.com/${cloud}/image/upload/${t}/v${p.version}/${p.public_id}.${p.format}`;
    if (r.resources.length) list = r.resources.map(p => ({ small: src(p, 'c_limit,w_700,q_auto'), big: src(p, 'c_limit,w_1600,q_auto'), title: '' }));
  } catch (e) {}
  const el = (tag, props) => Object.assign(document.createElement(tag), props);
  const show = document.getElementById('vx-slides');
  if (show) {
    const img = el('img'), cap = el('p'); let i = 0, paused = false;
    const go = n => { i = (n + list.length) % list.length; img.src = list[i].big; img.alt = list[i].title || 'Safari photo'; cap.textContent = list[i].title; };
    const btn = (label, text, cls, fn) => el('button', { type: 'button', ariaLabel: label, textContent: text, className: cls, onclick: fn });
    const pause = btn('Pause slideshow', '❚❚', 'vx-pause', () => { paused = !paused; pause.textContent = paused ? '▶' : '❚❚'; pause.ariaLabel = paused ? 'Play slideshow' : 'Pause slideshow'; });
    paused = matchMedia('(prefers-reduced-motion: reduce)').matches; if (paused) pause.textContent = '▶';
    show.append(img, cap, btn('Previous photo', '‹', 'vx-prev', () => go(i - 1)), btn('Next photo', '›', 'vx-next', () => go(i + 1)), pause);
    go(0); setInterval(() => { if (!paused && !document.hidden) go(i + 1); }, 5000);
  }
  const grid = document.getElementById('vx-gallery'), box = document.getElementById('vx-box');
  if (grid) list.forEach(p => {
    const b = el('button', { type: 'button', onclick: () => { box.querySelector('img').src = p.big; box.showModal(); } });
    b.append(el('img', { src: p.small, alt: p.title || 'Safari photo', loading: 'lazy' }), el('span', { textContent: p.title }));
    grid.append(b);
  });
})();
