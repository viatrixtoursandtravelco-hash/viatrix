// Floating "go to top" and "go to bottom" buttons, shared by every page.
(function () {
  const css = document.createElement('style');
  css.textContent = `
    .vx-scroll{position:fixed;right:12px;bottom:140px;z-index:9998;display:flex;flex-direction:column;gap:8px}
    .vx-scroll[hidden]{display:none}
    .vx-scroll button{width:44px;height:44px;min-height:0;margin:0;padding:0;border:2px solid #fff;border-radius:50%;background:#276e30;color:#fff;font:700 20px/1 system-ui,sans-serif;cursor:pointer;box-shadow:0 3px 10px rgba(0,0,0,.3)}
    .vx-scroll button:hover{background:#f58515}
    @media(max-width:700px){body:has(.mobile-nav) .vx-scroll{bottom:204px}}
    @media print{.vx-scroll{display:none}}`;
  document.head.append(css);

  const box = document.createElement('div');
  box.className = 'vx-ui vx-scroll';
  const add = (symbol, label, target) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = symbol;
    b.title = label;
    b.setAttribute('aria-label', label);
    b.onclick = () => window.scrollTo({ top: target(), behavior: 'smooth' });
    box.append(b);
  };
  add('↑', 'Go to top', () => 0);
  add('↓', 'Go to bottom', () => document.documentElement.scrollHeight);
  document.body.append(box);

  // Only show the buttons when there is something to scroll.
  const check = () => { box.hidden = document.documentElement.scrollHeight <= window.innerHeight + 100; };
  new ResizeObserver(check).observe(document.body);
  addEventListener('resize', check);
  addEventListener('load', check);
  check();
})();
