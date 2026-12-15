/* Elite Cake Designs (concept): shared behaviour. Header, phone menu, reveals, cake data helper. */
(() => {
  const SRC = document.currentScript && document.currentScript.src;
  const root = document.documentElement;
  const hd = document.querySelector('.hd');
  const burger = document.querySelector('.burger');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // header: solid after scroll, hides on the way down
  let lastY = scrollY, ticking = false;
  const cb = document.querySelector('.concept');
  let cbh = 0;
  const measure = () => { cbh = cb ? cb.offsetHeight : 0; };
  measure(); addEventListener('resize', () => { measure(); onScroll(); });
  function onScroll() {
    ticking = false;
    const y = scrollY;
    root.style.setProperty('--cbv', Math.max(0, cbh - y) + 'px');
    if (hd && !root.classList.contains('menu-open')) {
      hd.classList.toggle('solid', y > 40);
      hd.classList.toggle('hide', y > 400 && y > lastY + 4 ? true : y < lastY - 4 ? false : hd.classList.contains('hide'));
    }
    lastY = y;
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // phone menu
  if (burger) burger.addEventListener('click', () => {
    const open = !root.classList.contains('menu-open');
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  });
  document.querySelectorAll('.sheet a').forEach(a => a.addEventListener('click', () => { root.classList.remove('menu-open'); document.body.style.overflow = ''; }));
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('menu-open')) burger.click(); });

  // reveals (.rv fades up, .mask slides a line up); stagger siblings with data-d
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .08 });
  window.ecdReveal = (scope = document) => scope.querySelectorAll('.rv:not(.in), .mask:not(.in)').forEach(el => {
    if (el.dataset.d) el.style.transitionDelay = el.dataset.d + 'ms';
    if (reduce) el.classList.add('in'); else io.observe(el);
  });
  window.ecdReveal();

  // cake data: ECD.cakes() resolves to the array in cakes.json (cached)
  let cache = null;
  window.ECD = {
    cakes: () => cache || (cache = fetch(new URL('cakes.json', SRC || location.href)).then(r => r.json())),
    cats: {
      wedding: 'Wedding', birthday: 'Birthday', christening: 'Christening', baby: 'Baby shower',
      novelty: 'Novelty', corporate: 'Corporate', seminaked: 'Semi-naked', cupcakes: 'Cupcakes'
    }
  };
})();
