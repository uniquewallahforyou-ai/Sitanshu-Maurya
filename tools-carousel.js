(() => {
  "use strict";
  const init = () => {
    const track = document.getElementById("toolsGrid");
    if (!track) return;
    const controls = document.querySelector(".tools-carousel-controls");
    const status = document.getElementById("toolsCarouselStatus");
    const buttons = controls ? [...controls.querySelectorAll("[data-tool-direction]")] : [];
    const visible = () => [...track.querySelectorAll(".tool-card:not([hidden])")];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const index = () => {
      const cards = visible();
      if (!cards.length) return -1;
      const center = track.getBoundingClientRect().left + track.clientWidth / 2;
      let closest = 0, distance = Infinity;
      cards.forEach((card, i) => {
        const r = card.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - center);
        if (d < distance) { distance = d; closest = i; }
      });
      return closest;
    };
    const update = () => {
      const cards = visible(), active = index();
      cards.forEach((card, i) => card.classList.toggle("is-active", i === active));
      buttons.forEach(button => {
        const dir = Number(button.dataset.toolDirection);
        button.disabled = active < 0 || (dir < 0 ? active === 0 : active === cards.length - 1);
      });
      if (status) status.textContent = cards.length ? `${active + 1} / ${cards.length} tools` : "No tools found";
    };
    buttons.forEach(button => button.addEventListener("click", () => {
      const cards = visible(), target = cards[index() + Number(button.dataset.toolDirection)];
      if (target) target.scrollIntoView({behavior: reduced.matches ? "auto" : "smooth", block:"nearest", inline:"center"});
    }));
    let frame = 0;
    track.addEventListener("scroll", () => {
      if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; update(); });
    }, {passive:true});
    new MutationObserver(update).observe(track, {subtree:true, attributes:true, attributeFilter:["hidden"]});
    window.addEventListener("resize", update, {passive:true});
    update();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, {once:true});
  else init();
})();
