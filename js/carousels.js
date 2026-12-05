(() => {
  const track = document.querySelector(".project-grid.project-carousel");
  if (!track) return;
  const cards = () => [...track.querySelectorAll(".project-card:not([hidden])")];
  const update = () => {
    const center = track.scrollLeft + track.clientWidth / 2;
    let nearest = null, distance = Infinity;
    cards().forEach(card => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const delta = Math.abs(cardCenter - center);
      if (delta < distance) { distance = delta; nearest = card; }
    });
    cards().forEach(card => card.classList.toggle("is-active", card === nearest));
  };
  let frame;
  track.addEventListener("scroll", () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(update);
  }, { passive:true });
  window.addEventListener("resize", update);
  update();
})();

(() => {
  document.querySelectorAll(".group .grid").forEach(grid => grid.classList.add("tools-card-carousel"));
  document.querySelectorAll(".group").forEach(group => {
    if (group.querySelector(".tools-carousel-controls")) return;
    const controls = document.createElement("div");
    controls.className = "tools-carousel-controls";
    controls.innerHTML = '<span class="carousel-hint">Swipe or use arrows</span><button type="button" data-direction="-1" aria-label="Previous tools">←</button><button type="button" data-direction="1" aria-label="Next tools">→</button>';
    group.insertBefore(controls, group.querySelector(".grid"));
  });

  const updateTrack = track => {
    const cards = [...track.querySelectorAll(".tool-card:not([hidden])")];
    const center = track.scrollLeft + track.clientWidth / 2;
    let nearest = null, distance = Infinity;
    cards.forEach(card => { const d = Math.abs(card.offsetLeft + card.offsetWidth / 2 - center); if (d < distance) { distance=d; nearest=card; } });
    cards.forEach(card => card.classList.toggle("is-active", card === nearest));
  };

  document.querySelectorAll(".tools-card-carousel").forEach(track => {
    let frame;
    track.addEventListener("scroll", () => { cancelAnimationFrame(frame); frame=requestAnimationFrame(()=>updateTrack(track)); }, { passive:true });
    updateTrack(track);
  });

  document.querySelectorAll(".tools-carousel-controls").forEach(controls => {
    controls.addEventListener("click", event => {
      const button = event.target.closest("button[data-direction]");
      if (!button) return;
      const track = controls.nextElementSibling;
      const card = track?.querySelector(".tool-card");
      const step = card ? card.offsetWidth + 16 : track.clientWidth * .8;
      track.scrollBy({ left:+button.dataset.direction * step, behavior:"smooth" });
    });
  });
})();
