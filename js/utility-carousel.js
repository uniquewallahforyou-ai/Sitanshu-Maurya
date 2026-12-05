(() => {
  'use strict';
  const root = document.getElementById('toolGrid');
  if (!root) return;
  const order = ['documents', 'image', 'text', 'productivity'];
  const labels = {documents:'Documents & PDF', image:'Image & Web', text:'Text & Knowledge', productivity:'Productivity'};
  let rendering = false;

  function categoryFor(card) {
    const value = card.querySelector('.card-category')?.textContent.trim();
    return Object.keys(labels).find(key => labels[key] === value) || 'documents';
  }
  function activeIndex(viewport, cards) {
    const center = viewport.getBoundingClientRect().left + viewport.clientWidth / 2;
    let nearest = 0, distance = Infinity;
    cards.forEach((card, i) => {
      const rect = card.getBoundingClientRect();
      const d = Math.abs(rect.left + rect.width / 2 - center);
      if (d < distance) { distance = d; nearest = i; }
    });
    return nearest;
  }
  function updateActive(section) {
    const viewport = section.querySelector('.carousel-viewport');
    const cards = [...section.querySelectorAll('.carousel-track > .tool-card')];
    if (!viewport || !cards.length) return;
    const nearest = activeIndex(viewport, cards);
    cards.forEach((card, i) => {
      card.classList.toggle('is-active', i === nearest);
      card.classList.toggle('is-near', Math.abs(i - nearest) === 1);
    });
    section.querySelectorAll('.carousel-dot').forEach((dot, i) => {
      dot.setAttribute('aria-current', String(i === nearest));
    });
  }
  function buildCarousel(category, cards) {
    const section = document.createElement('section');
    section.className = 'carousel-category';
    section.dataset.category = category;
    section.setAttribute('aria-label', `${labels[category]} tools carousel`);
    const head = document.createElement('div');
    head.className = 'carousel-head';
    const title = document.createElement('h3');
    title.className = 'carousel-title';
    title.textContent = labels[category];
    const count = document.createElement('span');
    count.className = 'carousel-tools-count';
    count.textContent = `${cards.length} ${cards.length === 1 ? 'tool' : 'tools'}`;
    const controls = document.createElement('div');
    controls.className = 'carousel-controls';
    const prev = document.createElement('button');
    prev.type = 'button'; prev.className = 'carousel-arrow'; prev.textContent = '‹';
    prev.setAttribute('aria-label', `Previous ${labels[category]} tool`);
    const next = document.createElement('button');
    next.type = 'button'; next.className = 'carousel-arrow'; next.textContent = '›';
    next.setAttribute('aria-label', `Next ${labels[category]} tool`);
    prev.disabled = next.disabled = cards.length < 2;
    controls.append(prev, next);
    head.append(title, count, controls);
    const viewport = document.createElement('div');
    viewport.className = 'carousel-viewport';
    viewport.tabIndex = 0;
    viewport.setAttribute('role', 'region');
    viewport.setAttribute('aria-label', `${labels[category]} carousel; swipe or use arrow controls`);
    const track = document.createElement('div');
    track.className = 'carousel-track';
    cards.forEach(card => {
      track.append(card);
      // The base card handler opens the tool for Enter/Space. Do not let key
      // events from the nested favourite button bubble into that handler.
      if (typeof card.onkeydown === 'function') {
        const openCard = card.onkeydown;
        card.onkeydown = event => {
          if (event.target !== card) return;
          openCard.call(card, event);
        };
      }
    });
    viewport.append(track);
    const pagination = document.createElement('div');
    pagination.className = 'carousel-pagination';
    pagination.setAttribute('aria-label', 'Carousel pages');
    cards.forEach((card, i) => {
      const dot = document.createElement('button');
      dot.type = 'button'; dot.className = 'carousel-dot';
      dot.setAttribute('aria-label', `Show ${card.querySelector('h3')?.textContent || 'tool'} (${i + 1} of ${cards.length})`);
      dot.setAttribute('aria-current', String(i === 0));
      dot.addEventListener('click', () => card.scrollIntoView({behavior:'smooth', block:'nearest', inline:'center'}));
      pagination.append(dot);
    });
    function step(direction) {
      const index = activeIndex(viewport, cards);
      const target = cards[Math.max(0, Math.min(cards.length - 1, index + direction))];
      if (target) target.scrollIntoView({behavior:'smooth', block:'nearest', inline:'center'});
    }
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    viewport.addEventListener('scroll', () => {
      if (viewport._carouselFrame) cancelAnimationFrame(viewport._carouselFrame);
      viewport._carouselFrame = requestAnimationFrame(() => updateActive(section));
    }, {passive:true});
    viewport.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
    });
    cards.forEach(card => {
      card.addEventListener('pointermove', event => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches || event.pointerType === 'touch') return;
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        card.style.setProperty('--tilt-x', `${(-y * 2.8).toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${(x * 3.2).toFixed(2)}deg`);
        card.style.transform = `translateZ(28px) scale(1.015) rotateX(var(--tilt-x)) rotateY(var(--tilt-y))`;
      });
      card.addEventListener('pointerleave', () => { card.style.removeProperty('transform'); updateActive(section); });
    });
    section.append(head, viewport, pagination);
    requestAnimationFrame(() => updateActive(section));
    return section;
  }
  function arrange() {
    if (rendering) return;
    const cards = [...root.querySelectorAll(':scope > .tool-card')];
    if (!cards.length) return;
    rendering = true;
    const groups = new Map(order.map(key => [key, []]));
    cards.forEach(card => {
      const category = categoryFor(card);
      if (groups.has(category)) groups.get(category).push(card);
    });
    const sections = order.filter(key => groups.get(key).length).map(key => buildCarousel(key, groups.get(key)));
    root.replaceChildren(...sections);
    rendering = false;
  }
  const observer = new MutationObserver(() => {
    if ([...root.children].some(child => child.classList.contains('tool-card'))) arrange();
  });
  observer.observe(root, {childList:true});
  arrange();
})();
