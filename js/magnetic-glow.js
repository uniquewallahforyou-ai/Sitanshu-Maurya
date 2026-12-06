
/* =====================================
   MAGNETIC GLOW — ALL WEBSITE PAGES
===================================== */

(() => {
  if (window.magneticGlowInitialized) return;
  window.magneticGlowInitialized = true;

  if (window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches) return;

  const glow = document.createElement("div");
  glow.className = "magnetic-glow";
  glow.setAttribute("aria-hidden", "true");
  document.body.appendChild(glow);

  let x = -300;
  let y = -300;
  let targetX = x;
  let targetY = y;
  let animationFrame = null;

  function moveGlow() {
    x += (targetX - x) * 0.16;
    y += (targetY - y) * 0.16;

    glow.style.transform =
      `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;

    if (
      Math.abs(targetX - x) > 0.5 ||
      Math.abs(targetY - y) > 0.5
    ) {
      animationFrame = requestAnimationFrame(moveGlow);
    } else {
      animationFrame = null;
    }
  }

  function updatePosition(clientX, clientY) {
    targetX = clientX;
    targetY = clientY;

    glow.classList.add("is-visible");

    if (animationFrame === null) {
      animationFrame = requestAnimationFrame(moveGlow);
    }
  }

  // Desktop mouse
  window.addEventListener("pointermove", (event) => {
    if (event.pointerType === "mouse") {
      updatePosition(event.clientX, event.clientY);
    }
  }, { passive: true });

  // Mobile touch
  window.addEventListener("touchstart", (event) => {
    const touch = event.touches[0];
    if (touch) updatePosition(touch.clientX, touch.clientY);
  }, { passive: true });

  window.addEventListener("touchmove", (event) => {
    const touch = event.touches[0];
    if (touch) updatePosition(touch.clientX, touch.clientY);
  }, { passive: true });

  window.addEventListener("touchend", () => {
    glow.classList.remove("is-visible");
  }, { passive: true });

  window.addEventListener("blur", () => {
    glow.classList.remove("is-visible");
  });
})();
