
/* =========================================
   MAGNETIC PARTICLES — ALL WEBSITE PAGES
   Touch: attract + repel
   Desktop: mouse interaction
========================================= */

(() => {
  if (window.magneticParticlesInitialized) return;
  window.magneticParticlesInitialized = true;

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (reduceMotion) return;

  const canvas = document.createElement("canvas");
  canvas.id = "magneticParticleCanvas";
  canvas.setAttribute("aria-hidden", "true");

  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  const style = document.createElement("style");
  style.textContent = `
    #magneticParticleCanvas {
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      z-index: -1;
      pointer-events: none;
      display: block;
    }
  `;
  document.head.appendChild(style);
  document.body.prepend(canvas);

  let width = 0;
  let height = 0;
  let dpr = 1;
  let particles = [];
  let active = false;
  let pointer = { x: -1000, y: -1000 };
  let lastTime = 0;

  const mobile = window.matchMedia(
    "(max-width: 768px)"
  ).matches;

  const particleCount = mobile ? 38 : 75;
  const colors = [
    "49,217,231",
    "75,156,255",
    "163,108,255"
  ];

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createParticles();
  }

  function createParticles() {
    particles = [];

    for (let i = 0; i < particleCount; i++) {
      const x = Math.random() * width;
      const y = Math.random() * height;

      particles.push({
        x,
        y,
        homeX: x,
        homeY: y,
        vx: 0,
        vy: 0,
        radius: Math.random() * 1.8 + 0.7,
        color: colors[
          Math.floor(Math.random() * colors.length)
        ],
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function setPointer(x, y) {
    pointer.x = x;
    pointer.y = y;
    active = true;
  }

  window.addEventListener("pointerdown", (e) => {
    setPointer(e.clientX, e.clientY);
  }, { passive: true });

  window.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse" || e.buttons > 0) {
      setPointer(e.clientX, e.clientY);
    }
  }, { passive: true });

  window.addEventListener("pointerup", () => {
    active = false;
  }, { passive: true });

  window.addEventListener("pointercancel", () => {
    active = false;
  }, { passive: true });

  function draw(time) {
    const delta = Math.min((time - lastTime) / 16.67 || 1, 2);
    lastTime = time;

    ctx.clearRect(0, 0, width, height);

    for (const p of particles) {
      const dx = pointer.x - p.x;
      const dy = pointer.y - p.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (active && distance < 190 && distance > 0.1) {
        const nx = dx / distance;
        const ny = dy / distance;

        if (distance < 75) {
          // Close particles repel from the finger
          const force = (75 - distance) * 0.012;
          p.vx -= nx * force * delta;
          p.vy -= ny * force * delta;
        } else {
          // Nearby particles are magnetically attracted
          const force = (190 - distance) * 0.00075;
          p.vx += nx * force * delta;
          p.vy += ny * force * delta;
        }
      }

      // Return particles towards their original positions
      p.vx += (p.homeX - p.x) * 0.002 * delta;
      p.vy += (p.homeY - p.y) * 0.002 * delta;

      // Gentle natural floating motion
      const drift = Math.sin(time * 0.0007 + p.phase);
      p.vx += drift * 0.003 * delta;
      p.vy += Math.cos(time * 0.0006 + p.phase) * 0.003 * delta;

      p.vx *= 0.94;
      p.vy *= 0.94;

      p.x += p.vx * delta;
      p.y += p.vy * delta;

      const glow = active &&
        distance < 190 ? 0.9 : 0.55;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color},${glow})`;
      ctx.shadowBlur = active && distance < 190 ? 12 : 5;
      ctx.shadowColor = `rgb(${p.color})`;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize, {
    passive: true
  });

  resize();
  requestAnimationFrame(draw);
})();
