/* Shared visual and carousel enhancements; functional Supabase and carousel
   behavior remains separate and unchanged. */
(() => {
  const addStylesheet = (href, selector) => {
    if (document.querySelector(selector)) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    link.dataset.sharedStyle = "true";
    document.head.append(link);
  };

  addStylesheet("css/style.css?v=cosmic-refinement-3", 'link[href^="css/style.css"]');
  addStylesheet("css/cosmic-enhancements.css?v=2", 'link[href^="css/cosmic-enhancements.css"]');

  if (document.querySelector(".hero-visual .portrait-card")) {
    addStylesheet("css/profile-aurora.css?v=2", 'link[href^="css/profile-aurora.css"]');
  }

  const hasCarousel = document.querySelector(".project-grid.project-carousel, .group .grid");
  if (hasCarousel && !document.querySelector('script[data-carousel-enhancement]')) {
    const script = document.createElement("script");
    script.src = "js/carousels.js";
    script.defer = true;
    script.dataset.carouselEnhancement = "true";
    document.head.append(script);
  }

  // Add a book feature panel using only the actual ebook URL already present
  // in the writing project card. Existing project-card links remain intact.
  const projectGrid = document.querySelector("#projectGrid");
  const bookLink = projectGrid?.querySelector('a[href*="The_Two_Sides_of_My_Mind"]');
  if (projectGrid && bookLink && !document.querySelector(".books-feature")) {
    const feature = document.createElement("section");
    feature.className = "books-feature container";
    feature.id = "my-books";
    feature.setAttribute("aria-labelledby", "booksTitle");
    feature.innerHTML = `
      <div class="books-art" aria-hidden="true"><span class="books-orbit"></span><span class="books-orbit orbit-two"></span><div class="books-stack"><div class="books-cover"></div></div></div>
      <div class="books-copy">
        <div class="books-topline"><span class="books-kicker">04 / MY BOOK COLLECTION</span><span class="books-badge">▣ &nbsp;Writing &amp; Publishing</span></div>
        <h2 id="booksTitle">My <span>Books.</span></h2><div class="books-divider" aria-hidden="true">✦</div>
        <p class="books-tagline">Ideas turned into words.</p>
        <p class="books-description">A growing collection of my books, writing projects and published works.</p>
        <div class="books-categories"><a class="books-category" href="${bookLink.getAttribute("href")}" target="_blank" rel="noopener noreferrer">▣ &nbsp;Books</a><button class="books-category books-writing" type="button">✎ &nbsp;Writing</button></div>
        <a class="pill-btn books-explore" href="${bookLink.getAttribute("href")}" target="_blank" rel="noopener noreferrer">Explore my books &nbsp;↗</a>
        <p class="books-coming">More books coming soon...</p>
      </div>`;
    const portfolio = document.querySelector("#portfolio");
    if (portfolio) portfolio.before(feature); else projectGrid.before(feature);
    feature.querySelector(".books-writing").addEventListener("click", () => {
      const writingFilter = [...document.querySelectorAll(".filter-btn")].find(button => button.dataset.filter === "writing");
      if (writingFilter) writingFilter.click();
      const writingCard = projectGrid.querySelector('.project-card[data-category="writing"]');
      if (writingCard) writingCard.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
    });
  }

  // Homepage-only visitor counter; preserve its existing Supabase RPCs.
  const hero = document.querySelector(".hero#home");
  if (!hero || hero.querySelector(".hero-visitor-counter")) return;
  const mobileStyles = document.createElement("style");
  mobileStyles.textContent = `
    .hero-visitor-counter{position:absolute;z-index:5;top:24px;right:max(5%,calc((100% - 1180px)/2));display:flex;flex-direction:column;align-items:center;justify-content:center;width:220px;min-height:56px;padding:6px 18px;border:1px solid rgba(49,217,231,.8);border-radius:999px;background:rgba(14,22,47,.82);color:#f4f7ff;text-align:center;box-shadow:0 0 16px rgba(49,217,231,.08)}
    .hero-visitor-counter-label{color:#67dce8;font:700 10px Georgia,serif;letter-spacing:.12em}.hero-visitor-counter-number{margin-top:2px;font-size:17px;line-height:1.1;font-variant-numeric:tabular-nums}
    @media(max-width:700px){.hero{min-height:0;padding:0 0 48px!important;align-items:flex-start}.hero-grid{display:flex!important;flex-direction:column;gap:0!important}.hero-visitor-counter{top:18px;right:6%;width:220px;min-height:54px}.hero-visual{order:-1;width:100%;min-height:clamp(520px,140vw,700px);margin-top:66px}.hero-visual .portrait-card{width:min(88%,440px);height:clamp(330px,90vw,490px);padding:0;border:0;border-radius:0;background:transparent;box-shadow:none}.hero-visual .portrait-card img{object-fit:contain;border:0;border-radius:0;background:transparent}.hero-visual .portrait-note{right:0;bottom:0;left:0;min-width:0;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none;text-align:center;font-size:clamp(16px,4vw,20px)}.hero-visual .portrait-note span{margin-top:6px;font-size:clamp(22px,6vw,30px)}.hero-copy{order:1;width:100%;max-width:none;padding-top:34px;text-align:center}.hero-copy .eyebrow{justify-content:center;font-size:clamp(10px,3vw,13px)}.hero h1{font-size:clamp(52px,13vw,78px)}.hero-description{max-width:560px;margin-inline:auto;font-size:clamp(16px,4.2vw,20px);line-height:1.8}.hero-actions{flex-direction:column;gap:22px;margin-top:30px}.hero-actions .pill-btn{width:min(82%,360px);min-height:64px;background:#fff;border-color:#fff;color:#091126}.hero-actions .pill-btn span{display:none}.hero-actions .text-link{border:0;color:#f4f7ff}}
  `;
  document.head.append(mobileStyles);
  const counter = document.createElement("div");
  counter.className = "hero-visitor-counter";
  counter.setAttribute("aria-label", "Live unique visitor counter");
  counter.innerHTML = '<span class="hero-visitor-counter-label">VISITOR COUNTER</span><span class="hero-visitor-counter-number" id="uniqueVisitorCount" aria-live="polite">…</span>';
  hero.append(counter);
  (async () => {
    const countElement = counter.querySelector("#uniqueVisitorCount");
    const supabaseUrl = "https://bbyutzjshczlbroshfrp.supabase.co";
    const supabaseKey = "sb_publishable_YBSYVmowX68upKApnPJA8g_e4yt8H5a";
    try {
      let visitorId = localStorage.getItem("sitanshu_visitor_uuid");
      const validId = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!visitorId || !validId.test(visitorId)) { visitorId = crypto.randomUUID(); localStorage.setItem("sitanshu_visitor_uuid", visitorId); }
      const headers = { "Content-Type": "application/json", apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` };
      const registered = await fetch(`${supabaseUrl}/rest/v1/rpc/register_unique_visitor`, { method: "POST", headers, body: JSON.stringify({ p_visitor_id: visitorId }) });
      if (!registered.ok) throw new Error("Could not register visitor");
      const response = await fetch(`${supabaseUrl}/rest/v1/rpc/get_unique_visitor_count`, { method: "POST", headers, body: "{}" });
      if (!response.ok) throw new Error("Could not load visitor count");
      const total = Number(await response.json());
      if (!Number.isFinite(total)) throw new Error("Invalid visitor count");
      countElement.textContent = total.toLocaleString("en-IN", { minimumIntegerDigits: 6, useGrouping: true });
    } catch (error) { console.error("Visitor counter error:", error); countElement.textContent = "—"; }
  })();
})();
