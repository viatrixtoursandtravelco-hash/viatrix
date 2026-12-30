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
  // Files uploaded in the admin page (Firestore lists "gallery" and "videos").
  const read = async name => {
    try {
      const { projectId, apiKey } = VIATRIX.firebase;
      const r = await (await fetch(`https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/${name}?pageSize=300&key=${apiKey}`)).json();
      return (r.documents || []).map(d => ({
        url: d.fields.url?.stringValue || '',
        title: (d.fields.caption || d.fields.title)?.stringValue || '',
        at: Number(d.fields.createdAt?.integerValue || d.fields.createdAt?.doubleValue || 0)
      })).filter(x => x.url.startsWith('https://')).sort((a, b) => b.at - a.at);
    } catch (e) { return []; }
  };
  const size = (url, w) => url.replace('/image/upload/', `/image/upload/c_limit,w_${w},q_auto,f_auto/`);
  const [photos, videos] = await Promise.all([read('gallery'), read('videos')]);
  const mine = photos.map(p => ({ small: size(p.url, 700), big: size(p.url, 1600), title: p.title }));
  const slides = [...mine, ...videos.map(v => ({ video: v.url, title: v.title }))];
  if (slides.length) slides.push(...list.filter(p => p.big.includes('res.cloudinary.com')));
  else slides.push(...list);
  if (mine.length) list = [...mine, ...list.filter(p => p.big.includes('res.cloudinary.com'))];
  const player = url => el('video', { src: url, controls: true, playsInline: true, preload: 'metadata' });

  const show = document.getElementById('vx-slides');
  if (show) {
    const stage = el('div', { className: 'vx-stage' }), cap = el('p'); let i = 0, timer, paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const next = () => { clearTimeout(timer); if (!paused) timer = setTimeout(() => go(i + 1), 5000); };
    const go = n => {
      clearTimeout(timer);
      i = (n + slides.length) % slides.length;
      const s = slides[i];
      cap.textContent = s.title;
      if (s.video) {
        const v = player(s.video); v.muted = true; v.autoplay = !paused; v.onended = () => go(i + 1); v.onerror = next;
        stage.replaceChildren(v);
      } else { stage.replaceChildren(el('img', { src: s.big, alt: s.title || 'Safari photo' })); next(); }
    };
    const btn = (label, text, cls, fn) => el('button', { type: 'button', ariaLabel: label, textContent: text, className: cls, onclick: fn });
    const pause = btn('Pause or play slideshow', paused ? '▶' : '❚❚', 'vx-pause', () => { paused = !paused; pause.textContent = paused ? '▶' : '❚❚'; go(i); });
    show.append(stage, cap, btn('Previous', '‹', 'vx-prev', () => go(i - 1)), btn('Next', '›', 'vx-next', () => go(i + 1)), pause);
    let x0 = null;
    show.addEventListener('pointerdown', e => { x0 = e.clientX; });
    show.addEventListener('pointerup', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 50) go(i + (e.clientX < x0 ? 1 : -1)); x0 = null; });
    show.tabIndex = 0;
    show.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') go(i - 1); if (e.key === 'ArrowRight') go(i + 1); });
    go(0);
  }
  const grid = document.getElementById('vx-gallery'), box = document.getElementById('vx-box');
  if (grid) list.forEach(p => {
    const b = el('button', { type: 'button', onclick: () => { box.querySelector('img').src = p.big; box.showModal(); } });
    b.append(el('img', { src: p.small, alt: p.title || 'Safari photo', loading: 'lazy' }), el('span', { textContent: p.title }));
    grid.append(b);
  });
  const wall = document.querySelector('.gallery');
  if (wall) [...videos].reverse().forEach(v => {
    const card = el('div', { className: 'video-card' });
    card.append(player(v.url), el('h4', { textContent: v.title, style: 'margin:12px' }));
    wall.prepend(card);
  });
})();
