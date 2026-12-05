
(() => {
  'use strict';

  const grid = document.querySelector('#toolGrid');
  if (!grid) return;

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  let activeFilter = 'all';
  let searchText = '';

  const categories = [
    { id: 'documents', title: 'Documents & PDF' },
    { id: 'image', title: 'Image & Web' },
    { id: 'text', title: 'Text & Knowledge' },
    { id: 'productivity', title: 'Productivity' }
  ];

  const getCards = () =>
    [...grid.querySelectorAll('.tool-card')];

  const visibleCards = () =>
    getCards().filter(card => !card.hidden);

  const scrollBehavior = () =>
    reducedMotion.matches ? 'auto' : 'smooth';

  function getCategory(card) {
    const label = card.querySelector('.card-category');
    if (!label) return '';

    const text = label.textContent.toLowerCase();

    if (text.includes('document')) return 'documents';
    if (text.includes('image')) return 'image';
    if (text.includes('text')) return 'text';
    if (text.includes('productivity')) return 'productivity';

    return '';
  }

  function createCarousel() {
    const cards = getCards();
    if (!cards.length) return;

    // Preserve the existing tool cards and their event handlers.
    const groups = new Map();

    categories.forEach(category => {
      groups.set(category.id, []);
    });

    cards.forEach(card => {
      const category = getCategory(card);
      if (groups.has(category)) {
        groups.get(category).push(card);
      }
    });

    const fragment = document.createDocumentFragment();

    categories.forEach(category => {
      const items = groups.get(category.id);
      if (!items.length) return;

      const section = document.createElement('section');
      section.className = 'tool-carousel-section';
      section.dataset.category = category.id;

      const heading = document.createElement('div');
      heading.className = 'tool-carousel-heading';

      const title = document.createElement('h3');
      title.textContent = category.title;

      const count = document.createElement('span');
      count.className = 'carousel-count';
      count.textContent = `${items.length} tools`;

      heading.append(title, count);

      const controls = document.createElement('div');
      controls.className = 'tools-carousel-controls';

      const previous = document.createElement('button');
      previous.type = 'button';
      previous.className = 'carousel-arrow';
      previous.dataset.direction = '-1';
      previous.setAttribute('aria-label', `Previous ${category.title} tools`);
      previous.textContent = '←';

      const next = document.createElement('button');
      next.type = 'button';
      next.className = 'carousel-arrow';
      next.dataset.direction = '1';
      next.setAttribute('aria-label', `Next ${category.title} tools`);
      next.textContent = '→';

      const track = document.createElement('div');
      track.className = 'tools-card-carousel';
      track.setAttribute('role', 'region');
      track.setAttribute('aria-label', `${category.title} carousel`);

      items.forEach(card => track.append(card));

      const dots = document.createElement('div');
      dots.className = 'carousel-dots';
      dots.setAttribute('aria-label', 'Carousel pages');

      controls.append(previous, next);
      section.append(heading, controls, track, dots);
      fragment.append(section);

      function update() {
        const available = [...track.querySelectorAll(
          '.tool-card:not([hidden])'
        )];

        const center =
          track.getBoundingClientRect().left +
          track.clientWidth / 2;

        let closest = null;
        let distance = Infinity;

        available.forEach(card => {
          const rect = card.getBoundingClientRect();
          const delta = Math.abs(
            rect.left + rect.width / 2 - center
          );

          if (delta < distance) {
            distance = delta;
            closest = card;
          }
        });

        available.forEach(card => {
          card.classList.toggle('is-active', card === closest);
        });

        const index = available.indexOf(closest);

        [...dots.children].forEach((dot, i) => {
          dot.classList.toggle('active', i === index);
          dot.setAttribute('aria-current', String(i === index));
        });

        previous.disabled = index <= 0;
        next.disabled = index < 0 || index >= available.length - 1;
      }

      function makeDots() {
        dots.replaceChildren();

        [...track.querySelectorAll('.tool-card')].forEach((card, i) => {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'carousel-dot';
          dot.setAttribute('aria-label', `Go to tool ${i + 1}`);

          dot.addEventListener('click', () => {
            card.scrollIntoView({
              behavior: scrollBehavior(),
              block: 'nearest',
              inline: 'center'
            });
          });

          dots.append(dot);
        });
      }

      function move(direction) {
        const available = [...track.querySelectorAll(
          '.tool-card:not([hidden])'
        )];

        if (!available.length) return;

        const center =
          track.getBoundingClientRect().left +
          track.clientWidth / 2;

        let closest = available[0];
        let distance = Infinity;

        available.forEach(card => {
          const rect = card.getBoundingClientRect();
          const delta = Math.abs(
            rect.left + rect.width / 2 - center
          );

          if (delta < distance) {
            distance = delta;
            closest = card;
          }
        });

        const index = available.indexOf(closest);
        const target = available[index + direction];

        if (target) {
          target.scrollIntoView({
            behavior: scrollBehavior(),
            block: 'nearest',
            inline: 'center'
          });
        }
      }

      previous.addEventListener('click', () => move(-1));
      next.addEventListener('click', () => move(1));

      let frame = 0;

      track.addEventListener('scroll', () => {
        if (frame) return;

        frame = requestAnimationFrame(() => {
          frame = 0;
          update();
        });
      }, { passive: true });

      makeDots();

      requestAnimationFrame(update);
      window.addEventListener('resize', update, { passive: true });
    });

    grid.replaceChildren(fragment);
  }

  function applyFilters() {
    const sections = [
      ...grid.querySelectorAll('.tool-carousel-section')
    ];

    let total = 0;

    sections.forEach(section => {
      const category = section.dataset.category;
      const categoryMatches =
        activeFilter === 'all' ||
        activeFilter === category;

      let sectionCount = 0;

      section.querySelectorAll('.tool-card').forEach(card => {
        const matchesSearch =
          card.textContent.toLowerCase().includes(searchText);

        const matchesFavorite =
          activeFilter !== 'favorites' ||
          card.querySelector('.card-fav')?.getAttribute('aria-pressed') === 'true';

        const visible =
          (categoryMatches || activeFilter === 'favorites') &&
          matchesSearch &&
          matchesFavorite;

        card.hidden = !visible;

        if (visible) {
          sectionCount++;
          total++;
        }
      });

      section.hidden = sectionCount === 0;

      const count = section.querySelector('.carousel-count');
      if (count) count.textContent = `${sectionCount} tools`;

      const track = section.querySelector('.tools-card-carousel');

      if (track && sectionCount) {
        const first = track.querySelector('.tool-card:not([hidden])');

        if (first) {
          first.scrollIntoView({
            behavior: 'auto',
            block: 'nearest',
            inline: 'center'
          });
        }
      }
    });

    const result = document.querySelector('#resultCount');
    const empty = document.querySelector('#emptyState');

    if (result) {
      result.textContent = `${total} ${total === 1 ? 'tool' : 'tools'}`;
    }

    if (empty) empty.hidden = total !== 0;
  }

  // Convert the existing generated cards into four carousels.
  createCarousel();

  // Search support.
  const search = document.querySelector('#toolSearch');

  if (search) {
    search.addEventListener('input', () => {
      searchText = search.value.trim().toLowerCase();
      applyFilters();
    });
  }

  // Category and favourites filters.
  document.querySelectorAll('.filter').forEach(button => {
    button.addEventListener('click', () => {
      activeFilter = button.dataset.filter || 'all';
      applyFilters();
    });
  });

  // Favourite buttons can update the current view.
  grid.addEventListener('click', event => {
    if (event.target.closest('.card-fav')) {
      requestAnimationFrame(applyFilters);
    }
  });

  // Initial state.
  applyFilters();

})();
