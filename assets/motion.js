// Лёгкая анимация для всех страниц: заголовок первого экрана появляется по шагам, блоки ниже — при прокрутке
(() => {
  const d = document, root = d.documentElement;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  root.classList.add('mo-on');
  const timeline = CSS.supports && CSS.supports('animation-timeline: view()');
  // на страницах с общим site.css блоки .reveal уже оживают через animation-timeline; где его нет (старый Safari), оживляем их здесь
  const own = !(d.querySelector('link[href*="site.css"]') && !timeline);
  const skip = el => !!el.closest('.strip, .promo, nav, .mo, .mo-hero') || (own && !!el.closest('.reveal'));
  const done = el => setTimeout(() => el.classList.remove('mo', 'mo-in', 'mo-hero'), 1400);

  // первый экран: заголовок и соседние блоки появляются друг за другом
  const h1 = d.querySelector('h1') || d.querySelector('main h2, body > div h2, main > *');
  if (h1) {
    let box = h1.parentElement;
    if (box.children.length < 2 && box.parentElement) box = box.parentElement;
    const items = [...box.children].filter(e => !e.matches('script, style, nav, header'));
    const cols = box.parentElement && box.parentElement.matches('.grid2, .hero, .wrap') ? [...box.parentElement.children].filter(e => e !== box && !e.matches('script, style')) : [];
    [...items, ...cols].filter(e => !skip(e)).slice(0, 8).forEach((el, i) => { el.classList.add('mo', 'mo-hero'); el.style.setProperty('--mo-d', i * 90 + 'ms'); });
    requestAnimationFrame(() => requestAnimationFrame(() => d.querySelectorAll('.mo-hero').forEach(el => { el.classList.add('mo-in'); done(el); })));
  }

  // блоки ниже: появляются при прокрутке, соседние — с небольшой задержкой
  const sel = 'section h2, section .kicker, section .lead, section > .wrap > p, .shot, figure, .tabs, .steps > *, .faq > *, .specs > *, .docs > *, .grid > *, .split > *, .dl > *, .sim, .phones, .view, .req, .get, .src, .when, ul.key, .prs > *'
    + (own ? '' : ', .reveal, .head');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('mo-in'); io.unobserve(e.target); done(e.target);
  }), { rootMargin: '0px 0px -4% 0px', threshold: .01 });
  const groups = new Map();
  d.querySelectorAll(sel).forEach(el => {
    if (skip(el)) return;
    const n = groups.get(el.parentElement) || 0; groups.set(el.parentElement, n + 1);
    el.classList.add('mo'); el.style.setProperty('--mo-d', Math.min(n, 5) * 70 + 'ms');
    io.observe(el);
  });

  // тень у шапки, когда страница прокручена
  const hdr = d.querySelector('header.top, body > header, .top');
  if (hdr) {
    hdr.classList.add('mo-hdr');
    const on = () => hdr.classList.toggle('mo-scrolled', scrollY > 8);
    addEventListener('scroll', on, { passive: true }); on();
  }
})();
