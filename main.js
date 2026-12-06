
/* =====================================================
   SITANSHU MAURYA — SITEWIDE ENHANCEMENTS
   Performance • Visitor Counter • Mobile Layout
   Carousel Integration
===================================================== */

(() => {
  "use strict";

  function initializeSite() {

    // Prevent duplicate initialization
    if (document.documentElement.dataset.siteInitialized === "true") {
      return;
    }

    document.documentElement.dataset.siteInitialized = "true";

    /* =====================================================
       1. LOAD SHARED STYLESHEETS
    ===================================================== */

    const addStylesheet = (href, selector) => {
      if (document.querySelector(selector)) return;

      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      link.dataset.sharedStyle = "true";

      document.head.appendChild(link);
    };

    addStylesheet(
      "css/style.css?v=cosmic-refinement-5",
      'link[href^="css/style.css"]'
    );

    addStylesheet(
      "css/cosmic-enhancements.css?v=4",
      'link[href^="css/cosmic-enhancements.css"]'
    );

    if (
      document.querySelector(
        ".hero-visual .portrait-card"
      )
    ) {
      addStylesheet(
        "css/profile-aurora.css?v=3",
        'link[href^="css/profile-aurora.css"]'
      );
    }


    /* =====================================================
       2. CAROUSEL ENHANCEMENT
    ===================================================== */

    const hasCarousel = document.querySelector(
      ".project-grid.project-carousel, .group .grid"
    );

    if (
      hasCarousel &&
      !document.querySelector(
        'script[data-carousel-enhancement]'
      )
    ) {
      const script = document.createElement("script");

      script.src = "js/carousels.js";
      script.defer = true;
      script.dataset.carouselEnhancement = "true";

      document.head.appendChild(script);
    }


    /* =====================================================
       3. GLOBAL IMAGE OPTIMIZATION
    ===================================================== */

    document.querySelectorAll("img").forEach((img, index) => {

      img.decoding = "async";

      // Keep the first two images eager.
      // Load remaining images when needed.
      if (
        index > 1 &&
        !img.hasAttribute("loading")
      ) {
        img.loading = "lazy";
      }

    });


    /* =====================================================
       4. PAUSE ANIMATIONS WHEN TAB IS HIDDEN
    ===================================================== */

    const updateVisibility = () => {
      document.documentElement.classList.toggle(
        "page-hidden",
        document.hidden
      );
    };

    document.addEventListener(
      "visibilitychange",
      updateVisibility
    );

    updateVisibility();


    /* =====================================================
       5. RESIZE OPTIMIZATION
    ===================================================== */

    let resizeTimer;

    window.addEventListener(
      "resize",
      () => {

        document.documentElement.classList.add(
          "resizing"
        );

        clearTimeout(resizeTimer);

        resizeTimer = setTimeout(() => {

          document.documentElement.classList.remove(
            "resizing"
          );

        }, 180);

      },
      { passive: true }
    );


    /* =====================================================
       6. PERFORMANCE CSS
    ===================================================== */

    if (!document.getElementById("site-performance-styles")) {

      const performanceStyles = document.createElement("style");

      performanceStyles.id = "site-performance-styles";

      performanceStyles.textContent = `

        /* Pause animations in background tabs */

        .page-hidden *,
        .page-hidden *::before,
        .page-hidden *::after {
          animation-play-state: paused !important;
        }

        /* Avoid transition calculations while resizing */

        .resizing *,
        .resizing *::before,
        .resizing *::after {
          transition: none !important;
        }

        /* Keep decorative effects non-interactive */

        #cosmicCanvas,
        .cosmic-magnetic-glow {
          pointer-events: none !important;
        }

      `;

      document.head.appendChild(performanceStyles);

    }


    /* =====================================================
       7. HOMEPAGE VISITOR COUNTER
    ===================================================== */

    const hero = document.querySelector(".hero#home");

    // Other pages do not need the homepage counter.
    if (!hero) return;

    // Do not inject the counter twice.
    if (hero.querySelector(".hero-visitor-counter")) return;


    /* =====================================================
       8. RESPONSIVE VISITOR COUNTER STYLES
    ===================================================== */

    const mobileStyles = document.createElement("style");

    mobileStyles.id = "visitor-counter-styles";

    mobileStyles.textContent = `

      .hero-visitor-counter {
        position: absolute;
        z-index: 5;
        top: 24px;
        right: max(5%, calc((100% - 1180px) / 2));

        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;

        width: 220px;
        min-height: 56px;
        padding: 6px 18px;

        border: 1px solid rgba(49,217,231,.8);
        border-radius: 999px;

        background: rgba(14,22,47,.82);
        color: #f4f7ff;

        text-align: center;

        box-shadow: 0 0 16px rgba(49,217,231,.08);
      }

      .hero-visitor-counter-label {
        color: #67dce8;
        font: 700 10px Georgia,serif;
        letter-spacing: .12em;
      }

      .hero-visitor-counter-number {
        margin-top: 2px;
        font-size: 17px;
        line-height: 1.1;
        font-variant-numeric: tabular-nums;
      }

      @media(max-width:700px) {

        .hero {
          min-height: 0;
          padding: 0 0 48px !important;
          align-items: flex-start;
        }

        .hero-grid {
          display: flex !important;
          flex-direction: column;
          gap: 0 !important;
        }

        .hero-visitor-counter {
          top: 18px;
          right: 6%;
          width: 220px;
          min-height: 54px;
        }

        .hero-visual {
          order: -1;
          width: 100%;
          min-height: clamp(520px,140vw,700px);
          margin-top: 66px;
        }

        .hero-visual .portrait-card {
          width: min(88%,440px);
          height: clamp(330px,90vw,490px);
          padding: 0;
          border: 0;
          border-radius: 0;
          background: transparent;
          box-shadow: none;
        }

        .hero-visual .portrait-card img {
          object-fit: contain;
          border: 0;
          border-radius: 0;
          background: transparent;
        }

        .hero-visual .portrait-note {
          right: 0;
          bottom: 0;
          left: 0;
          min-width: 0;
          padding: 0;
          border: 0;
          border-radius: 0;
          background: transparent;
          box-shadow: none;
          text-align: center;
          font-size: clamp(16px,4vw,20px);
        }

        .hero-visual .portrait-note span {
          margin-top: 6px;
          font-size: clamp(22px,6vw,30px);
        }

        .hero-copy {
          order: 1;
          width: 100%;
          max-width: none;
          padding-top: 34px;
          text-align: center;
        }

        .hero-copy .eyebrow {
          justify-content: center;
          font-size: clamp(10px,3vw,13px);
        }

        .hero h1 {
          font-size: clamp(52px,13vw,78px);
        }

        .hero-description {
          max-width: 560px;
          margin-inline: auto;
          font-size: clamp(16px,4.2vw,20px);
          line-height: 1.8;
        }

        .hero-actions {
          flex-direction: column;
          gap: 22px;
          margin-top: 30px;
        }

        .hero-actions .pill-btn {
          width: min(82%,360px);
          min-height: 64px;
          background: #fff;
          border-color: #fff;
          color: #091126;
        }

        .hero-actions .pill-btn span {
          display: none;
        }

        .hero-actions .text-link {
          border: 0;
          color: #f4f7ff;
        }

      }

    `;

    document.head.appendChild(mobileStyles);


    /* =====================================================
       9. CREATE VISITOR COUNTER
    ===================================================== */

    const counter = document.createElement("div");

    counter.className = "hero-visitor-counter";

    counter.setAttribute(
      "aria-label",
      "Live unique visitor counter"
    );

    counter.innerHTML = `
      <span class="hero-visitor-counter-label">
        VISITOR COUNTER
      </span>

      <span
        class="hero-visitor-counter-number"
        id="uniqueVisitorCount"
        aria-live="polite"
      >…</span>
    `;

    hero.appendChild(counter);


    /* =====================================================
       10. SUPABASE VISITOR COUNTER
    ===================================================== */

    const updateVisitorCount = async () => {

      const countElement = counter.querySelector(
        "#uniqueVisitorCount"
      );

      const supabaseUrl =
        "https://bbyutzjshczlbroshfrp.supabase.co";

      const supabaseKey =
        "sb_publishable_YBSYVmowX68upKApnPJA8g_e4yt8H5a";

      try {

        let visitorId = localStorage.getItem(
          "sitanshu_visitor_uuid"
        );

        const validId =
          /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

        if (!visitorId || !validId.test(visitorId)) {

          visitorId = crypto.randomUUID();

          localStorage.setItem(
            "sitanshu_visitor_uuid",
            visitorId
          );

        }

        const headers = {
          "Content-Type": "application/json",
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`
        };


        // Register unique visitor

        const registered = await fetch(
          `${supabaseUrl}/rest/v1/rpc/register_unique_visitor`,
          {
            method: "POST",
            headers,
            body: JSON.stringify({
              p_visitor_id: visitorId
            }),
            cache: "no-store"
          }
        );

        if (!registered.ok) {
          throw new Error("Could not register visitor");
        }


        // Fetch total visitor count

        const response = await fetch(
          `${supabaseUrl}/rest/v1/rpc/get_unique_visitor_count`,
          {
            method: "POST",
            headers,
            body: "{}",
            cache: "no-store"
          }
        );

        if (!response.ok) {
          throw new Error("Could not load visitor count");
        }

        const total = Number(await response.json());

        if (!Number.isFinite(total)) {
          throw new Error("Invalid visitor count");
        }

        countElement.textContent = String(total).padStart(6, "0");

      } catch (error) {

        console.error(
          "Visitor counter error:",
          error
        );

        countElement.textContent = "—";

      }

    };

    updateVisitorCount();

  }


  /* =====================================================
     11. SAFE INITIALIZATION
  ===================================================== */

  if (document.readyState === "loading") {

    document.addEventListener(
      "DOMContentLoaded",
      initializeSite,
      { once: true }
    );

  } else {

    initializeSite();

  }

})();
         
/* =====================================
   MAGNETIC GLOW — ALL PAGES
===================================== */
(() => {
  if (window.magneticGlowInitialized) return;
  window.magneticGlowInitialized = true;

  if (window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches) return;

  function initMagneticGlow() {
    if (document.querySelector(".magnetic-glow")) return;

    const glow = document.createElement("div");
    glow.className = "magnetic-glow";
    glow.setAttribute("aria-hidden", "true");
    document.body.appendChild(glow);

    let x = -300, y = -300;
    let targetX = x, targetY = y;
    let frame = null;

    function animate() {
      x += (targetX - x) * 0.16;
      y += (targetY - y) * 0.16;

      glow.style.transform =
        `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;

      if (Math.abs(targetX - x) > 0.5 ||
          Math.abs(targetY - y) > 0.5) {
        frame = requestAnimationFrame(animate);
      } else {
        frame = null;
      }
    }

    function update(px, py) {
      targetX = px;
      targetY = py;
      glow.classList.add("is-visible");

      if (frame === null) {
        frame = requestAnimationFrame(animate);
      }
    }

    window.addEventListener("pointermove", e => {
      if (e.pointerType === "mouse") {
        update(e.clientX, e.clientY);
      }
    }, { passive: true });

    window.addEventListener("touchstart", e => {
      const t = e.touches[0];
      if (t) update(t.clientX, t.clientY);
    }, { passive: true });

    window.addEventListener("touchmove", e => {
      const t = e.touches[0];
      if (t) update(t.clientX, t.clientY);
    }, { passive: true });

    window.addEventListener("touchend", () => {
      glow.classList.remove("is-visible");
    }, { passive: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initMagneticGlow, {
      once: true
    });
  } else {
    initMagneticGlow();
  }
})();
