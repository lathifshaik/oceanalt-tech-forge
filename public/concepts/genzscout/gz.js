/* GenZscout concept: loader, menu, smooth scroll, nav. Shared by both pages. */
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = document.getElementById('nav');

  // ---------- first-visit loader ----------
  const loader = document.querySelector('.loader');
  if (root.classList.contains('loading') && loader) {
    const t0 = performance.now();
    const finish = () => {
      const wait = Math.max(0, 2050 - (performance.now() - t0));
      setTimeout(() => {
        loader.classList.add('out');
        try { localStorage.setItem('gz-seen', '1'); } catch (e) {}
        setTimeout(() => { root.classList.remove('loading'); if (lenis) lenis.start(); }, 380);
        setTimeout(() => loader.remove(), 1100);
      }, wait);
    };
    if (document.readyState === 'complete') finish(); else addEventListener('load', finish, { once: true });
    setTimeout(() => root.classList.contains('loading') && finish(), 3600); // never hold anyone longer than this
  } else if (loader) loader.remove();

  // ---------- smooth scroll ----------
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.15, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
    if (root.classList.contains('loading')) lenis.stop();
  }
  window.gzLenis = lenis;
  const goTo = (target) => {
    if (lenis) lenis.scrollTo(target, { offset: -84, duration: 1.4 });
    else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    const target = id === '#top' || id === '#' ? document.body : document.querySelector(id);
    if (!target) return;
    e.preventDefault(); closeMenu(); goTo(target);
    history.replaceState(null, '', id === '#top' ? location.pathname : id);
  });

  // ---------- nav: border, hide on the way down, progress, active link ----------
  const bar = document.createElement('div'); bar.className = 'progress'; document.body.appendChild(bar);
  let lastY = scrollY, ticking = false;
  const links = [...document.querySelectorAll('.nav ul a[href^="#"]')];
  const secs = links.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  function onScroll() {
    ticking = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    nav.classList.toggle('scrolled', y > 10);
    if (!nav.classList.contains('menu-open')) nav.classList.toggle('hide', y > 240 && y > lastY + 2 ? true : y < lastY - 2 ? false : nav.classList.contains('hide'));
    lastY = y;
    bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    let cur = null;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) cur = links[i]; });
    links.forEach(a => a.classList.toggle('active', a === cur));
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // ---------- phone menu ----------
  const btn = document.getElementById('menuBtn');
  const sheet = document.createElement('div');
  sheet.className = 'sheet draw'; sheet.id = 'sheet'; sheet.setAttribute('aria-hidden', 'true');
  const items = [...document.querySelectorAll('.nav ul a')].map((a, i) =>
    `<a class="mi" href="${a.getAttribute('href')}" style="--i:${i}"><span class="t">${gzIcon(a.dataset.mi || 'arrow')}</span><span>${a.textContent}</span><span class="go">${gzIcon('arrow')}</span></a>`).join('');
  const cta = document.querySelector('.nav .btn');
  sheet.innerHTML = `<nav aria-label="Menu">${items}</nav><div class="sheet-foot">${cta ? `<a class="btn btn-white" href="${cta.getAttribute('href')}">${cta.textContent}</a>` : ''}<a class="btn btn-line" href="https://wa.me/919620153452">${gzIcon('chat')}WhatsApp us</a><small>Concept redesign by Oceanalt. Not commissioned by GenZscout.</small></div>`;
  document.body.appendChild(sheet);
  sheet.querySelectorAll('a:not([href^="#"])').forEach(a => a.addEventListener('click', () => closeMenu()));
  function openMenu() {
    btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-label', 'Close menu');
    sheet.style.paddingTop = (Math.max(0, nav.getBoundingClientRect().bottom) + 12) + 'px';
    sheet.classList.add('open'); sheet.setAttribute('aria-hidden', 'false'); nav.classList.add('menu-open'); nav.classList.remove('hide');
    sheet.classList.remove('on'); void sheet.offsetWidth; sheet.classList.add('on');
    sheet.querySelectorAll('.mi').forEach((m, i) => m.querySelectorAll('.t .gzi > *').forEach(p => p.style.animationDelay = (.3 + i * .06) + 's'));
    if (lenis) lenis.stop(); else document.body.style.overflow = 'hidden';
    setTimeout(() => sheet.querySelector('a')?.focus({ preventScroll: true }), 400);
  }
  function closeMenu() {
    if (!btn || btn.getAttribute('aria-expanded') !== 'true') return;
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Open menu');
    sheet.classList.remove('open'); sheet.setAttribute('aria-hidden', 'true'); nav.classList.remove('menu-open');
    if (lenis) lenis.start(); else document.body.style.overflow = '';
  }
  if (btn) btn.addEventListener('click', () => btn.getAttribute('aria-expanded') === 'true' ? (closeMenu(), btn.focus()) : openMenu());
  addEventListener('keydown', e => { if (e.key === 'Escape') { closeMenu(); } });
  addEventListener('resize', () => { if (innerWidth > 880) closeMenu(); });

  // ---------- reveals: staggered within each group ----------
  const groups = new Map();
  document.querySelectorAll('.reveal').forEach(el => { const k = el.parentElement; const n = groups.get(k) || 0; el.style.transitionDelay = (n * 90) + 'ms'; groups.set(k, n + 1); });
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }), { threshold: .15, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal, .draw:not(.sheet)').forEach(el => io.observe(el));

  // ---------- magnetic buttons (mouse only) ----------
  if (!reduce && matchMedia('(pointer: fine)').matches) document.querySelectorAll('main .btn, .nav .btn').forEach(b => {
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .16}px, ${(e.clientY - r.top - r.height / 2) * .28}px)`; });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });
})();
