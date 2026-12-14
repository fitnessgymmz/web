// Mobilní menu, stín hlavičky, záložky dnů v rozvrhu
(() => {
  // animace při scrollování
  const els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && els.length) {
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    els.forEach(el => io.observe(el));
    setTimeout(() => els.forEach(el => el.classList.add('in')), 4000); // pojistka
  }

  const toggle = document.querySelector('.nav-toggle');
  toggle?.addEventListener('click', () => {
    const open = document.body.classList.toggle('nav-open');
    toggle.setAttribute('aria-expanded', open);
  });
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  document.querySelectorAll('.day-tabs button').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('.day-tabs button').forEach(b => b.setAttribute('aria-selected', b === btn));
    document.querySelectorAll('.week .day').forEach(d => d.classList.toggle('is-active', d.dataset.day === btn.dataset.day));
  }));

  // filtr lekcí v rozvrhu
  const fbtns = document.querySelectorAll('.lesson-filter button');
  fbtns.forEach(b => b.addEventListener('click', () => {
    const f = b.dataset.filter;
    fbtns.forEach(x => x.setAttribute('aria-pressed', x === b));
    document.querySelectorAll('.week .day').forEach(day => {
      let shown = 0;
      day.querySelectorAll('.slot').forEach(sl => { const on = !f || sl.dataset.lesson === f; sl.hidden = !on; shown += on; });
      const em = day.querySelector('.filter-empty');
      if (em) em.hidden = !(f && day.querySelectorAll('.slot').length && !shown);
    });
  }));

  document.querySelectorAll('[data-map-src]').forEach(btn => btn.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = btn.dataset.mapSrc; f.title = 'Mapa'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
    btn.closest('.map-ph').replaceWith(f);
  }));
})();
