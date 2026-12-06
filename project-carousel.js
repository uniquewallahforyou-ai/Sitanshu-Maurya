(() => {
  "use strict";
  const init = () => {
    const track = document.getElementById("projectGrid");
    if (!track) return;
    const controls = document.querySelector(".project-carousel-controls");
    const status = document.getElementById("projectCarouselStatus");
    const buttons = controls ? [...controls.querySelectorAll("[data-project-direction]")] : [];
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cards = () => [...track.querySelectorAll(".project-card:not([hidden])")];
    const behavior = () => reducedMotion.matches ? "auto" : "smooth";

    const nearestIndex = () => {
      const visible = cards();
      if (!visible.length) return -1;
      const center = track.getBoundingClientRect().left + track.clientWidth / 2;
      let best = 0, distance = Infinity;
      visible.forEach((card, index) => {
        const rect = card.getBoundingClientRect();
        const d = Math.abs(rect.left + rect.width / 2 - center);
        if (d < distance) { distance = d; best = index; }
      });
      return best;
    };

    const update = () => {
      const visible = cards();
      const index = nearestIndex();
      visible.forEach((card, i) => card.classList.toggle("is-active", i === index));
      buttons.forEach(button => {
        const direction = Number(button.dataset.projectDirection);
        button.disabled = index < 0 || (direction < 0 ? index === 0 : index === visible.length - 1);
      });
      if (status) status.textContent = visible.length
        ? `${index + 1} / ${visible.length} projects`
        : "No projects in this category";
    };

    const move = direction => {
      const visible = cards();
      const index = nearestIndex();
      const target = visible[index + direction];
      if (target) target.scrollIntoView({ behavior: behavior(), block: "nearest", inline: "center" });
    };

    buttons.forEach(button => button.addEventListener("click", () => move(Number(button.dataset.projectDirection))));
    let frame = 0;
    track.addEventListener("scroll", () => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; update(); });
    }, { passive: true });
    window.addEventListener("resize", update, { passive: true });

    // Filtering changes which cards participate in the rail.
    new MutationObserver(update).observe(track, { subtree: true, attributes: true, attributeFilter: ["hidden"] });
    update();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
