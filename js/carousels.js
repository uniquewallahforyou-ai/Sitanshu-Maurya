(() => {
  const track = document.querySelector(".project-grid.project-carousel");
  if (!track) return;

  const cards = () => [...track.querySelectorAll(".project-card:not([hidden])")];
  const update = () => {
    const visible = cards();
    if (!visible.length) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let nearest = null, distance = Infinity;
    visible.forEach(card => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const delta = Math.abs(cardCenter - center);
      if (delta < distance) { distance = delta; nearest = card; }
    });
    visible.forEach(card => card.classList.toggle("is-active", card === nearest));
  };
  let frame;
  track.addEventListener("scroll", () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  }, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  update();

  document.querySelectorAll(".project-carousel-controls").forEach(controls => {
    controls.addEventListener("click", event => {
      const button = event.target.closest("#projectPrev, #projectNext");
      if (!button) return;
      const card = cards()[0];
      const distance = card ? card.getBoundingClientRect().width + 20 : track.clientWidth * .8;
      track.scrollBy({ left: button.id === "projectPrev" ? -distance : distance, behavior: "smooth" });
    });
  });
})();

(() => {
  document.querySelectorAll(".group .grid").forEach(grid => grid.classList.add("tools-card-carousel"));
  document.querySelectorAll(".group").forEach(group => {
    if (group.querySelector(".tools-carousel-controls")) return;
    const controls = document.createElement("div");
    controls.className = "tools-carousel-controls";
    controls.innerHTML = '<span class="carousel-hint">Swipe or use arrows</span><button type="button" data-direction="-1" aria-label="Previous tools">←</button><button type="button" data-direction="1" aria-label="Next tools">→</button>';
    const grid = group.querySelector(".grid");
    if (grid) group.insertBefore(controls, grid);
  });

  const updateTrack = track => {
    const cards = [...track.querySelectorAll(".tool-card:not([hidden])")];
    if (!cards.length) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let nearest = null, distance = Infinity;
    cards.forEach(card => {
      const delta = Math.abs(card.offsetLeft + card.offsetWidth / 2 - center);
      if (delta < distance) { distance = delta; nearest = card; }
    });
    cards.forEach(card => card.classList.toggle("is-active", card === nearest));
  };

  document.querySelectorAll(".tools-card-carousel").forEach(track => {
    let frame;
    track.addEventListener("scroll", () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => updateTrack(track));
    }, { passive: true });
    updateTrack(track);
  });

  document.querySelectorAll(".tools-carousel-controls").forEach(controls => {
    controls.addEventListener("click", event => {
      const button = event.target.closest("button[data-direction]");
      if (!button) return;
      const track = controls.nextElementSibling;
      const card = track?.querySelector(".tool-card:not([hidden])");
      const step = card ? card.getBoundingClientRect().width + 14 : (track?.clientWidth || 0) * .8;
      track?.scrollBy({ left: Number(button.dataset.direction) * step, behavior: "smooth" });
    });
  });
})();
