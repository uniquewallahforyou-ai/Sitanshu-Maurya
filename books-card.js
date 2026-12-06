/* Accessible full-card navigation for the My Books project card. */
(() => {
  const card = document.querySelector('.book-project-card[data-href]');
  if (!card) return;
  card.style.cursor = 'pointer';
  card.addEventListener('click', (event) => {
    if (event.target.closest('a, button, input, select, textarea, summary, details')) return;
    window.location.href = card.dataset.href;
  });
  card.addEventListener('keydown', (event) => {
    if (event.target !== card) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      window.location.href = card.dataset.href;
    }
  });
})();
