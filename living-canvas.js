/* LIVING CANVAS — subtle motion and smooth reveal */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.body.classList.add('page-enter');
  const grain = document.createElement('div'); grain.className = 'canvas-grain'; grain.setAttribute('aria-hidden','true');
  const orbit = document.createElement('div'); orbit.className = 'canvas-orbit'; orbit.setAttribute('aria-hidden','true');
  document.body.prepend(grain, orbit);
  const revealItems = document.querySelectorAll('.reveal, main section, .project-card, .tool-card, .about-card, .contact-card, [data-canvas-reveal]');
  revealItems.forEach((el, i) => { if (!el.classList.contains('reveal')) el.setAttribute('data-canvas-reveal',''); if (i < 3) el.classList.add('is-visible'); });
  if ('IntersectionObserver' in window && !reduceMotion) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } }), { threshold: .12, rootMargin: '0px 0px -35px 0px' });
    document.querySelectorAll('.reveal, [data-canvas-reveal]').forEach(el => observer.observe(el));
  } else document.querySelectorAll('.reveal, [data-canvas-reveal]').forEach(el => el.classList.add('is-visible'));
  document.querySelectorAll('.project-card, .tool-card, .about-card, .contact-card, .creative-card').forEach(el => el.classList.add('canvas-hover'));
})();
