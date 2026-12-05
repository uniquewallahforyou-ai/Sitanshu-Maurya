(() => {
  const track = document.querySelector(".project-grid.project-carousel");
  if (track) {
    const cards = () => [...track.querySelectorAll(".project-card:not([hidden])")];
    let frame = 0;
    const update = () => {
      frame = 0;
      const visible = cards();
      if (!visible.length) return;
      const center = track.getBoundingClientRect().left + track.clientWidth / 2;
      let closest = null, distance = Infinity;
      visible.forEach(card => {
        const rect = card.getBoundingClientRect();
        const delta = Math.abs(rect.left + rect.width / 2 - center);
        if (delta < distance) { distance = delta; closest = card; }
      });
      visible.forEach(card => card.classList.toggle("is-active", card === closest));
    };
    track.addEventListener("scroll", () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    // Filtering changes visibility and snap alignment; bring the first result
    // back into view without adding a second competing arrow-click handler.
    document.querySelectorAll(".filter-btn").forEach(button => button.addEventListener("click", () => {
      requestAnimationFrame(() => {
        track.scrollTo({ left: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
        update();
      });
    }));
    update();
  }

  document.querySelectorAll(".group .grid").forEach(grid => grid.classList.add("tools-card-carousel"));
  document.querySelectorAll(".group").forEach(group => {
    if (group.querySelector(".tools-carousel-controls")) return;
    const controls = document.createElement("div");
    controls.className = "tools-carousel-controls";
    controls.innerHTML = '<span class="carousel-hint">Swipe or use arrows</span><button type="button" data-direction="-1" aria-label="Previous tools">←</button><button type="button" data-direction="1" aria-label="Next tools">→</button>';
    const grid = group.querySelector(".grid");
    if (grid) group.insertBefore(controls, grid);
  });
  const updateTools = track => {
    const cards = [...track.querySelectorAll(".tool-card:not([hidden])")];
    if (!cards.length) return;
    const center = track.getBoundingClientRect().left + track.clientWidth / 2;
    let closest = null, distance = Infinity;
    cards.forEach(card => { const rect = card.getBoundingClientRect(); const delta = Math.abs(rect.left + rect.width / 2 - center); if (delta < distance) { distance = delta; closest = card; } });
    cards.forEach(card => card.classList.toggle("is-active", card === closest));
  };
  document.querySelectorAll(".tools-card-carousel").forEach(track => {
    let frame = 0;
    track.addEventListener("scroll", () => { if (frame) return; frame = requestAnimationFrame(() => { frame = 0; updateTools(track); }); }, { passive: true });
    updateTools(track);
  });
  document.querySelectorAll(".tools-carousel-controls").forEach(controls => controls.addEventListener("click", event => {
    const button = event.target.closest("button[data-direction]");
    if (!button) return;
    const track = controls.nextElementSibling;
    const card = track?.querySelector(".tool-card:not([hidden])");
    const step = card ? card.getBoundingClientRect().width + 14 : (track?.clientWidth || 0) * .8;
    track?.scrollBy({ left: Number(button.dataset.direction) * step, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }));
})();
