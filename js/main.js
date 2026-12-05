/* Load the shared visual refinements and lightweight carousel behavior on pages
   that already include this site-wide script. No third-party carousel package. */
(() => {
  const stylesheet = document.createElement("link");
  stylesheet.rel = "stylesheet";
  stylesheet.href = "css/style.css?v=cosmic-refinement-2";
  if (!document.querySelector('link[href^="css/style.css"]')) document.head.append(stylesheet);

  const hasCarousel = document.querySelector(".project-grid.project-carousel, .group .grid");
  if (hasCarousel && !document.querySelector('script[data-carousel-enhancement]')) {
    const carouselScript = document.createElement("script");
    carouselScript.src = "js/carousels.js";
    carouselScript.defer = true;
    carouselScript.dataset.carouselEnhancement = "true";
    document.head.append(carouselScript);
  }

  // Homepage-only mobile hero treatment and restored Supabase visitor counter.
  const hero = document.querySelector(".hero#home");
  if (!hero) return;

  const styles = document.createElement("style");
  styles.textContent = `
    .hero-visitor-counter {
      position:absolute; z-index:5; top:24px; right:max(5%, calc((100% - 1180px)/2));
      display:flex; flex-direction:column; align-items:center; justify-content:center;
      width:220px; min-height:56px; padding:6px 18px;
      border:1px solid rgba(49,217,231,.8); border-radius:999px;
      background:rgba(14,22,47,.82); color:#f4f7ff; text-align:center;
      box-shadow:0 0 16px rgba(49,217,231,.08);
    }
    .hero-visitor-counter-label { color:#67dce8; font:700 10px Georgia,serif; letter-spacing:.12em; }
    .hero-visitor-counter-number { margin-top:2px; font-size:17px; line-height:1.1; font-variant-numeric:tabular-nums; }
    @media (max-width:700px) {
      .hero { min-height:0; padding:0 0 48px !important; align-items:flex-start; }
      .hero-grid { display:flex !important; flex-direction:column; gap:0 !important; }
      .hero-visitor-counter { top:18px; right:6%; width:220px; min-height:54px; }
      .hero-visual { order:-1; width:100%; min-height:clamp(520px,140vw,700px); margin-top:66px; }
      .hero-visual .portrait-card { width:min(88%,440px); height:clamp(330px,90vw,490px); padding:0; border:0; border-radius:0; background:transparent; box-shadow:none; }
      .hero-visual .portrait-card img { object-fit:contain; border:0; border-radius:0; background:transparent; }
      .hero-visual .portrait-note { right:0; bottom:0; left:0; min-width:0; padding:0; border:0; border-radius:0; background:transparent; box-shadow:none; text-align:center; font-size:clamp(16px,4vw,21px); letter-spacing:.04em; text-transform:uppercase; }
      .hero-visual .portrait-note span { margin-top:6px; font-size:clamp(22px,6vw,30px); }
      .hero-copy { order:1; width:100%; max-width:none; padding-top:34px; text-align:center; }
      .hero-copy .eyebrow { justify-content:center; font-size:clamp(10px,3vw,13px); }
      .hero h1 { font-size:clamp(52px,13vw,78px); }
      .hero-description { max-width:560px; margin-inline:auto; font-size:clamp(16px,4.2vw,20px); line-height:1.8; }
      .hero-actions { flex-direction:column; gap:22px; margin-top:30px; }
      .hero-actions .pill-btn { width:min(82%,360px); min-height:64px; background:#fff; border-color:#fff; color:#091126; }
      .hero-actions .pill-btn span { display:none; }
      .hero-actions .text-link { border:0; color:#f4f7ff; }
    }
    @media (prefers-reduced-motion:reduce) { .hero-visitor-counter { scroll-behavior:auto; } }
  `;
  document.head.append(styles);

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
      if (!visitorId || !validId.test(visitorId)) {
        visitorId = crypto.randomUUID();
        localStorage.setItem("sitanshu_visitor_uuid", visitorId);
      }
      const headers = { "Content-Type":"application/json", apikey:supabaseKey, Authorization:`Bearer ${supabaseKey}` };
      const registered = await fetch(`${supabaseUrl}/rest/v1/rpc/register_unique_visitor`, {
        method:"POST", headers, body:JSON.stringify({ p_visitor_id:visitorId })
      });
      if (!registered.ok) throw new Error("Could not register visitor");
      const response = await fetch(`${supabaseUrl}/rest/v1/rpc/get_unique_visitor_count`, {
        method:"POST", headers, body:"{}"
      });
      if (!response.ok) throw new Error("Could not load visitor count");
      const total = Number(await response.json());
      if (!Number.isFinite(total)) throw new Error("Invalid visitor count");
      countElement.textContent = total.toLocaleString("en-IN", { minimumIntegerDigits:6, useGrouping:true });
    } catch (error) {
      console.error("Visitor counter error:", error);
      countElement.textContent = "—";
    }
  })();
})();
