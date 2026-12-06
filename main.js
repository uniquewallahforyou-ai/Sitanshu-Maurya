
document.documentElement.classList.add("js");

// ============================================
// SITANSHU MAURYA — WEBSITE
// Shared interactions for all pages
// ============================================

document.addEventListener("DOMContentLoaded", () => {

  // ==========================================
  // MOBILE NAVIGATION
  // ==========================================

  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  if (menuToggle && navLinks) {

    function closeMenu() {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
    }

    function toggleMenu() {
      const isOpen = navLinks.classList.toggle("open");

      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation menu" : "Open navigation menu"
      );
    }

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-controls", "navLinks");

    menuToggle.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleMenu();
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", (event) => {
      if (
        !navLinks.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768) {
        closeMenu();
      }
    });
  }


  // ==========================================
  // CURRENT PAGE NAVIGATION
  // ==========================================

  const currentPath = window.location.pathname
    .replace(/\/+$/, "")
    .split("/")
    .pop()
    .toLowerCase();

  const currentPage = !currentPath || !currentPath.includes(".")
    ? "index.html"
    : currentPath;

  document.querySelectorAll(".nav-link").forEach((link) => {
    const href = link.getAttribute("href");

    if (!href || href.startsWith("#")) return;

    try {
      const linkPath = new URL(href, window.location.href)
        .pathname
        .replace(/\/+$/, "")
        .split("/")
        .pop()
        .toLowerCase();

      if (linkPath === currentPage) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
      } else {
        link.classList.remove("active");
        link.removeAttribute("aria-current");
      }
    } catch (error) {
      console.warn("Navigation link could not be checked:", href);
    }
  });


  // ==========================================
  // DARK / LIGHT THEME
  // Works with #themeToggle or [data-theme-toggle]
  // ==========================================

  const themeToggle =
    document.getElementById("themeToggle") ||
    document.querySelector("[data-theme-toggle]");

  const root = document.documentElement;

  function applyTheme(theme) {
    const selectedTheme = theme === "light" ? "light" : "dark";

    root.setAttribute("data-theme", selectedTheme);
    root.classList.toggle("light-theme", selectedTheme === "light");

    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        selectedTheme === "dark"
          ? "Switch to light theme"
          : "Switch to dark theme"
      );

      themeToggle.setAttribute("aria-pressed", String(selectedTheme === "light"));
    }
  }

  let savedTheme = "dark";

  try {
    savedTheme = localStorage.getItem("sitanshu-theme") || "dark";
  } catch (error) {
    // Continue with the default theme if storage is unavailable.
  }

  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const nextTheme =
        root.getAttribute("data-theme") === "dark" ? "light" : "dark";

      applyTheme(nextTheme);

      try {
        localStorage.setItem("sitanshu-theme", nextTheme);
      } catch (error) {
        console.warn("Theme preference could not be saved.");
      }
    });
  }


  // ==========================================
  // PROJECT CATEGORY FILTERS
  // ==========================================

  const filterButtons = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  if (filterButtons.length && projectCards.length) {
    filterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const selectedFilter = button.dataset.filter || "all";

        filterButtons.forEach((item) => {
          item.classList.remove("active");
          item.setAttribute("aria-pressed", "false");
        });

        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");

        projectCards.forEach((card) => {
          const matches =
            selectedFilter === "all" ||
            card.dataset.category === selectedFilter;

          card.classList.toggle("hidden", !matches);
        });
      });
    });
  }


  // ==========================================
  // THOUGHTS PAGE — DAILY THOUGHT
  // ==========================================

  const dailyThought = document.getElementById("dailyThought");

  if (dailyThought) {
    const thoughts = [
      "Every question is an invitation to see the world a little differently.",
      "Learning begins when we become comfortable with not knowing.",
      "Sometimes the smallest observations lead to the biggest questions.",
      "A different perspective can change the meaning of an entire experience.",
      "The world is full of details we notice only when we slow down.",
      "Understanding something deeply often begins with questioning it.",
      "There is always more to discover beyond what we already know."
    ];

    const dayNumber = Math.floor(Date.now() / 86400000);
    const thoughtIndex = dayNumber % thoughts.length;

    dailyThought.textContent = thoughts[thoughtIndex];
  }


  // ==========================================
  // THOUGHTS PAGE — SEARCH AND FILTERS
  // ==========================================

  const articleSearch = document.getElementById("articleSearch");
  const topicCards = document.querySelectorAll(".thought-topic-card");
  const categoryButtons = document.querySelectorAll(".thought-filter");
  const searchEmpty = document.getElementById("searchEmpty");

  let selectedCategory = "all";

  function filterThoughtTopics() {
    if (!topicCards.length) return;

    const query = articleSearch
      ? articleSearch.value.toLowerCase().trim()
      : "";

    let visibleCount = 0;

    topicCards.forEach((card) => {
      const category = card.dataset.category || "";

      const searchableText = (
        (card.dataset.title || "") + " " + card.textContent
      ).toLowerCase();

      const matchesCategory =
        selectedCategory === "all" ||
        category === selectedCategory;

      const matchesSearch = searchableText.includes(query);
      const isVisible = matchesCategory && matchesSearch;

      card.classList.toggle("hidden", !isVisible);

      if (isVisible) visibleCount++;
    });

    if (searchEmpty) {
      searchEmpty.hidden = visibleCount !== 0;
    }
  }

  if (articleSearch) {
    articleSearch.addEventListener("input", filterThoughtTopics);
  }

  categoryButtons.forEach((button) => {
    button.addEventListener("click", () => {
      selectedCategory = button.dataset.category || "all";

      categoryButtons.forEach((item) => {
        const isActive = item === button;

        item.classList.toggle("active", isActive);
        item.setAttribute("aria-pressed", String(isActive));
      });

      filterThoughtTopics();
    });
  });

  filterThoughtTopics();


  // ==========================================
  // REVEAL ANIMATIONS
  // ==========================================

  const revealElements = document.querySelectorAll(".reveal");
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (
    "IntersectionObserver" in window &&
    !prefersReducedMotion
  ) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealElements.forEach((element) => {
      revealObserver.observe(element);
    });
  } else {
    revealElements.forEach((element) => {
      element.classList.add("visible");
    });
  }


  // ==========================================
  // CURRENT YEAR
  // ==========================================

  const currentYear = document.getElementById("currentYear");

  if (currentYear) {
    currentYear.textContent = new Date().getFullYear();
  }


  // ==========================================
  // CREATIVE PORTFOLIO FILTERS
  // ==========================================

  const portfolioFilters =
    document.querySelectorAll(".portfolio-filter");

  const creativeProjects =
    document.querySelectorAll(".creative-project");

  if (portfolioFilters.length && creativeProjects.length) {
    portfolioFilters.forEach((button) => {
      button.addEventListener("click", () => {
        const selectedCategory = button.dataset.filter || "all";

        portfolioFilters.forEach((filter) => {
          filter.classList.remove("active");
          filter.setAttribute("aria-pressed", "false");
        });

        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");

        creativeProjects.forEach((project) => {
          const matches =
            selectedCategory === "all" ||
            project.dataset.category === selectedCategory;

          project.classList.toggle("hidden", !matches);
        });
      });
    });
  }


  // ==========================================
  // PROJECT DETAILS — ONLY ONE OPEN AT A TIME
  // ==========================================

  document.querySelectorAll(".project-details").forEach((details) => {
    details.addEventListener("toggle", () => {
      if (!details.open) return;

      document.querySelectorAll(".project-details").forEach((other) => {
        if (other !== details) {
          other.open = false;
        }
      });
    });
  });


  // ==========================================
  // CONTACT FORM — EMAIL APP HANDOFF
  // ==========================================

  const contactForm = document.getElementById("contactForm");

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!contactForm.reportValidity()) return;

      const name =
        document.getElementById("senderName")?.value.trim() || "";

      const senderEmail =
        document.getElementById("senderEmail")?.value.trim() || "";

      const subject =
        document.getElementById("messageSubject")?.value || "";

      const message =
        document.getElementById("senderMessage")?.value.trim() || "";

      const status =
        document.getElementById("contactFormStatus");

      const emailSubject = `Website enquiry: ${subject}`;

      const emailBody = [
        "Hello Sitanshu,",
        "",
        message,
        "",
        "--------------------------",
        `Name: ${name}`,
        `Reply email: ${senderEmail}`,
        `Topic: ${subject}`,
        "",
        "Sent through your portfolio website."
      ].join("\n");

      const mailtoLink =
        "mailto:sitanshumaurya463@gmail.com" +
        `?subject=${encodeURIComponent(emailSubject)}` +
        `&body=${encodeURIComponent(emailBody)}`;

      if (status) {
        status.textContent =
          "Opening your email app. Review the message and press Send there.";
      }

      window.location.href = mailtoLink;
    });
  }


  // ==========================================
  // UNIQUE VISITORS COUNTER — SUPABASE
  // ==========================================

  (async function updateVisitorCounter() {

    const SUPABASE_URL =
      "https://bbyutzjshczlbroshfrp.supabase.co";

    const SUPABASE_KEY =
      "sb_publishable_YBSYVmowX68upKApnPJA8g_e4yt8H5a";

    const countElement =
      document.getElementById("uniqueVisitorCount");

    if (!countElement) return;

    countElement.style.cursor = "pointer";
    countElement.setAttribute("role", "button");
    countElement.setAttribute("tabindex", "0");
    countElement.setAttribute("aria-label", "Visitor count");

    let thankYouMessage =
      document.getElementById("visitorThankYou");

    if (!thankYouMessage) {
      thankYouMessage = document.createElement("div");
      thankYouMessage.id = "visitorThankYou";

      thankYouMessage.textContent =
        "✨ You made this little corner of the internet brighter. Thank you for visiting! 💙";

      thankYouMessage.style.cssText = `
        display: none;
        margin-top: 10px;
        padding: 10px 14px;
        border-radius: 12px;
        background: var(--surface-soft);
        color: var(--text);
        font-size: 14px;
        text-align: center;
        animation: fadeIn 0.3s ease;
      `;

      countElement.insertAdjacentElement("afterend", thankYouMessage);
    }

    function toggleThankYou() {
      const isHidden = thankYouMessage.style.display === "none";

      thankYouMessage.style.display = isHidden ? "block" : "none";
    }

    countElement.addEventListener("click", toggleThankYou);

    countElement.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleThankYou();
      }
    });

    function createVisitorUUID() {
      return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx"
        .replace(/[xy]/g, (character) => {
          const random = Math.random() * 16 | 0;

          const value =
            character === "x"
              ? random
              : (random & 3 | 8);

          return value.toString(16);
        });
    }

    try {
      let visitorId = null;

      try {
        visitorId = localStorage.getItem("sitanshu_visitor_uuid");
      } catch (storageError) {
        console.warn("Local storage is unavailable.");
      }

      const uuidPattern =
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

      if (!visitorId || !uuidPattern.test(visitorId)) {
        visitorId = createVisitorUUID();

        try {
          localStorage.setItem("sitanshu_visitor_uuid", visitorId);
        } catch (storageError) {
          console.warn("Visitor ID could not be saved.");
        }
      }

      const headers = {
        "Content-Type": "application/json",
        "apikey": SUPABASE_KEY,
        "Authorization": `Bearer ${SUPABASE_KEY}`
      };

      const registerResponse = await fetch(
        `${SUPABASE_URL}/rest/v1/rpc/register_unique_visitor`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({
            p_visitor_id: visitorId
          })
        }
      );

      if (!registerResponse.ok) {
        throw new Error("Visitor registration failed.");
      }

      const countResponse = await fetch(
        `${SUPABASE_URL}/rest/v1/rpc/get_unique_visitor_count`,
        {
          method: "POST",
          headers,
          body: "{}"
        }
      );

      if (!countResponse.ok) {
        throw new Error("Could not retrieve visitor count.");
      }

      const total = Number(await countResponse.json());

      if (!Number.isFinite(total)) {
        throw new Error("Invalid visitor count.");
      }

      countElement.textContent = total.toLocaleString("en-IN");

    } catch (error) {
      console.error("Visitor Counter Error:", error);
      countElement.textContent = "--";
    }

  })();


  
  // ==========================================
  // INTERACTIVE COSMIC UNIVERSE
  // Particles + Touch Ripples + Magnetic Glow
  // ==========================================

  (function createInteractiveCosmos() {
    if (document.getElementById("cosmicCanvas")) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const canvas = document.createElement("canvas");
    canvas.id = "cosmicCanvas";
    canvas.setAttribute("aria-hidden", "true");

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const glow = document.createElement("div");
    glow.className = "cosmic-magnetic-glow";
    glow.setAttribute("aria-hidden", "true");

    document.body.prepend(glow);
    document.body.prepend(canvas);

    let width = 0;
    let height = 0;
    let particles = [];
    let ripples = [];
    let animationFrame = null;
    let isVisible = !document.hidden;

    const pointer = {
      x: -1000,
      y: -1000,
      active: false,
      isTouch: false
    };

    const isMobile = () =>
      window.matchMedia("(max-width: 768px)").matches;

    const particleCount = () =>
  isMobile() ? 32 : 60;

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);

      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      canvas.style.width = width + "px";
      canvas.style.height = height + "px";

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = particleCount();

      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.25,
        vy: (Math.random() - 0.5) * 0.25,
        radius: Math.random() * 1.3 + 0.6
      }));

      drawFrame(0);
    }

    function addRipple(x, y) {
      if (reducedMotion) return;

      if (ripples.length >= 5) {
        ripples.shift();
      }

      ripples.push({
        x,
        y,
        radius: 3,
        opacity: 0.65
      });
    }

    function drawFrame(delta) {
      ctx.clearRect(0, 0, width, height);

      const step = Math.min(delta / 16.67 || 1, 2);
      const connectionDistance = isMobile() ? 85 : 115;
      const interactionRadius = isMobile() ? 95 : 135;

      // Move and draw particles
      particles.forEach((particle) => {

        if (pointer.active) {
          const dx = particle.x - pointer.x;
          const dy = particle.y - pointer.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < interactionRadius && distance > 0) {
            const force = (interactionRadius - distance) /
              interactionRadius;

            particle.vx += (dx / distance) * force * 0.055;
            particle.vy += (dy / distance) * force * 0.055;
          }
        }

        particle.x += particle.vx * step;
        particle.y += particle.vy * step;

        particle.vx *= 0.992;
        particle.vy *= 0.992;

        if (particle.x < -5) particle.x = width + 5;
        if (particle.x > width + 5) particle.x = -5;
        if (particle.y < -5) particle.y = height + 5;
        if (particle.y > height + 5) particle.y = -5;

        ctx.beginPath();
        ctx.arc(
          particle.x,
          particle.y,
          particle.radius,
          0,
          Math.PI * 2
        );

        ctx.fillStyle = "rgba(145, 175, 255, 0.65)";
        ctx.fill();
      });

      // Connect nearby particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];

          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < connectionDistance) {
            const opacity = (1 - distance / connectionDistance) * 0.16;

            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(112, 139, 255, ${opacity})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      // Draw touch and click ripples
      ripples = ripples.filter((ripple) => ripple.opacity > 0.015);

      ripples.forEach((ripple) => {
        ctx.beginPath();
        ctx.arc(
          ripple.x,
          ripple.y,
          ripple.radius,
          0,
          Math.PI * 2
        );

        ctx.strokeStyle =
          `rgba(126, 155, 255, ${ripple.opacity})`;

        ctx.lineWidth = 1.5;
        ctx.stroke();

        if (!reducedMotion) {
          ripple.radius += 1.6 * step;
          ripple.opacity *= Math.pow(0.965, step);
        }
      });
    }

    let lastFrame = 0;

    function animate(timestamp) {
      if (!isVisible) {
        animationFrame = null;
        return;
      }

      const delta = lastFrame ? timestamp - lastFrame : 16.67;
      lastFrame = timestamp;

      drawFrame(delta);

      animationFrame = requestAnimationFrame(animate);
    }

    function startAnimation() {
      if (reducedMotion || !isVisible || animationFrame !== null) {
        return;
      }

      lastFrame = 0;

  // ==========================================
  // INTERACTIVE COSMIC UNIVERSE
  // Optimized particles + touch ripples + glow
  // ==========================================

  (function createInteractiveCosmos() {
    if (document.getElementById("cosmicCanvas")) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const canvas = document.createElement("canvas");
    canvas.id = "cosmicCanvas";
    canvas.setAttribute("aria-hidden", "true");

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const glow = document.createElement("div");
    glow.className = "cosmic-magnetic-glow";
    glow.setAttribute("aria-hidden", "true");

    document.body.prepend(glow);
    document.body.prepend(canvas);

    let width = 0;
    let height = 0;
    let particles = [];
    let ripples = [];
    let animationFrame = null;
    let visible = !document.hidden;
    let lastFrame = 0;
    let resizeTimer = null;

    const pointer = {
      x: -1000,
      y: -1000,
      active: false
    };

    const mobileQuery = window.matchMedia("(max-width: 768px)");

    function getParticleCount() {
      return mobileQuery.matches ? 22 : 42;
    }

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);

      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      particles = Array.from(
        { length: getParticleCount() },
        () => ({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.22,
          vy: (Math.random() - 0.5) * 0.22,
          radius: Math.random() * 1.2 + 0.6
        })
      );

      drawFrame(16.67);
    }

    function addRipple(x, y) {
      if (reducedMotion) return;

      if (ripples.length >= 4) {
        ripples.shift();
      }

      ripples.push({
        x,
        y,
        radius: 3,
        opacity: 0.65
      });
    }

    function drawFrame(delta) {
      ctx.clearRect(0, 0, width, height);

      const step = Math.min(delta / 16.67, 2);
      const connectionDistance = mobileQuery.matches ? 78 : 105;
      const interactionRadius = mobileQuery.matches ? 85 : 120;

      // Move and draw particles
      for (const particle of particles) {
        if (pointer.active) {
          const dx = particle.x - pointer.x;
          const dy = particle.y - pointer.y;
          const distance = Math.hypot(dx, dy);

          if (distance < interactionRadius && distance > 0) {
            const force =
              (interactionRadius - distance) / interactionRadius;

            particle.vx += (dx / distance) * force * 0.045;
            particle.vy += (dy / distance) * force * 0.045;
          }
        }

        particle.x += particle.vx * step;
        particle.y += particle.vy * step;

        particle.vx *= 0.994;
        particle.vy *= 0.994;

        if (particle.x < -5) particle.x = width + 5;
        if (particle.x > width + 5) particle.x = -5;
        if (particle.y < -5) particle.y = height + 5;
        if (particle.y > height + 5) particle.y = -5;

        ctx.beginPath();
        ctx.arc(
          particle.x,
          particle.y,
          particle.radius,
          0,
          Math.PI * 2
        );

        ctx.fillStyle = "rgba(145, 190, 255, 0.7)";
        ctx.fill();
      }

      // Connect nearby particles
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];

          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distance = Math.hypot(dx, dy);

          if (distance < connectionDistance) {
            const opacity =
              (1 - distance / connectionDistance) * 0.15;

            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle =
              `rgba(112, 139, 255, ${opacity})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

      // Touch and click ripples
      ripples = ripples.filter(
        ripple => ripple.opacity > 0.015
      );

      for (const ripple of ripples) {
        ctx.beginPath();
        ctx.arc(
          ripple.x,
          ripple.y,
          ripple.radius,
          0,
          Math.PI * 2
        );

        ctx.strokeStyle =
          `rgba(126, 180, 255, ${ripple.opacity})`;

        ctx.lineWidth = 1.5;
        ctx.stroke();

        ripple.radius += 1.5 * step;
        ripple.opacity *= Math.pow(0.965, step);
      }
    }

    function animate(timestamp) {
      if (!visible) {
        animationFrame = null;
        return;
      }

      // Limit drawing to around 30 FPS
      if (timestamp - lastFrame < 33) {
        animationFrame = requestAnimationFrame(animate);
        return;
      }

      const delta = lastFrame
        ? timestamp - lastFrame
        : 33;

      lastFrame = timestamp;

      drawFrame(delta);
      animationFrame = requestAnimationFrame(animate);
    }

    function startAnimation() {
      if (
        reducedMotion ||
        !visible ||
        animationFrame !== null
      ) return;

      lastFrame = 0;
      animationFrame = requestAnimationFrame(animate);
    }

    function stopAnimation() {
      if (animationFrame !== null) {
        cancelAnimationFrame(animationFrame);
        animationFrame = null;
      }
    }

    function updatePointer(event) {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;

      glow.style.transform =
        `translate3d(${pointer.x}px, ${pointer.y}px, 0) translate(-50%, -50%)`;

      glow.classList.add("is-active");
    }

    // Pointer movement
    document.addEventListener("pointermove", updatePointer, {
      passive: true
    });

    // Touch and mouse interaction
    document.addEventListener("pointerdown", event => {
      updatePointer(event);
      addRipple(event.clientX, event.clientY);
      startAnimation();
    }, { passive: true });

    document.addEventListener("pointerup", () => {
      pointer.active = false;
      glow.classList.remove("is-active");
    }, { passive: true });

    document.addEventListener("pointercancel", () => {
      pointer.active = false;
      glow.classList.remove("is-active");
    }, { passive: true });

    document.addEventListener("pointerout", event => {
      if (!event.relatedTarget) {
        pointer.active = false;
        glow.classList.remove("is-active");
      }
    }, { passive: true });

    // Pause when the page is hidden
    document.addEventListener("visibilitychange", () => {
      visible = !document.hidden;

      if (visible) {
        if (reducedMotion) {
          drawFrame(16.67);
        } else {
          startAnimation();
        }
      } else {
        stopAnimation();
      }
    });

    // Responsive resizing
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);

      resizeTimer = setTimeout(() => {
        resizeCanvas();

        if (!reducedMotion) startAnimation();
      }, 150);
    }, { passive: true });

    resizeCanvas();

    if (!reducedMotion) {
      startAnimation();
    }

  })();



  // ==========================================
  // PROJECT CAROUSEL NAVIGATION
  // ==========================================

  (function setupProjectCarousel() {

    const carousel = document.querySelector(".project-carousel");
    const previous = document.getElementById("projectPrev");
    const next = document.getElementById("projectNext");
    const counter = document.getElementById("projectCount");

    if (!carousel) return;

    const getVisibleProjects = () =>
      [...carousel.querySelectorAll(".creative-project")]
        .filter((card) => !card.classList.contains("hidden"));

    function getClosestCardIndex() {
      const cards = getVisibleProjects();

      if (!cards.length) return -1;

      const carouselRect = carousel.getBoundingClientRect();
      const carouselCenter = carouselRect.left + carouselRect.width / 2;

      let closestIndex = 0;
      let closestDistance = Infinity;

      cards.forEach((card, index) => {
        const rect = card.getBoundingClientRect();
        const cardCenter = rect.left + rect.width / 2;
        const distance = Math.abs(carouselCenter - cardCenter);

        if (distance < closestDistance) {
          closestDistance = distance;
          closestIndex = index;
        }
      });

      return closestIndex;
    }

    function updateCarousel() {
      const cards = getVisibleProjects();

      if (counter) {
        if (!cards.length) {
          counter.textContent = "00 / 00";
        } else {
          const index = Math.max(0, getClosestCardIndex());

          counter.textContent =
            String(index + 1).padStart(2, "0") +
            " / " +
            String(cards.length).padStart(2, "0");
        }
      }

      const index = getClosestCardIndex();

      if (previous) {
        previous.disabled = index <= 0;
      }

      if (next) {
        next.disabled = index < 0 || index >= getVisibleProjects().length - 1;
      }
    }

    function getScrollAmount() {
      const firstCard = getVisibleProjects()[0];

      if (!firstCard) return 290;

      const styles = window.getComputedStyle(carousel);
      const gap =
        parseFloat(styles.columnGap || styles.gap) || 0;

      return firstCard.getBoundingClientRect().width + gap;
    }

    if (previous) {
      previous.addEventListener("click", () => {
        carousel.scrollBy({
          left: -getScrollAmount(),
          behavior: "smooth"
        });
      });
    }

    if (next) {
      next.addEventListener("click", () => {
        carousel.scrollBy({
          left: getScrollAmount(),
          behavior: "smooth"
        });
      });
    }

    carousel.addEventListener("scroll", updateCarousel, {
      passive: true
    });

    window.addEventListener("resize", updateCarousel);

    document.querySelectorAll(".portfolio-filter").forEach((button) => {
      button.addEventListener("click", () => {
        setTimeout(() => {
          carousel.scrollTo({
            left: 0,
            behavior: prefersReducedMotion ? "auto" : "smooth"
          });

          updateCarousel();
        }, 100);
      });
    });

    updateCarousel();

  })();


  // ==========================================
  // COSMIC PROJECT CAROUSEL — ACTIVE CARD
  // ==========================================

  (function setupActiveProjectCard() {

    const carousel = document.querySelector(".project-carousel");

    if (!carousel) return;

    const getVisibleCards = () =>
      [...carousel.querySelectorAll(".creative-project")]
        .filter((card) => !card.classList.contains("hidden"));

    function updateActiveCard() {
      const visibleCards = getVisibleCards();

      const carouselRect = carousel.getBoundingClientRect();
      const center = carouselRect.left + carouselRect.width / 2;

      let closestCard = null;
      let closestDistance = Infinity;

      visibleCards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const cardCenter = rect.left + rect.width / 2;
        const distance = Math.abs(center - cardCenter);

        if (distance < closestDistance) {
          closestDistance = distance;
          closestCard = card;
        }
      });

      visibleCards.forEach((card) => {
        card.classList.toggle("is-active", card === closestCard);
      });
    }

    let ticking = false;

    carousel.addEventListener("scroll", () => {
      if (ticking) return;

      window.requestAnimationFrame(() => {
        updateActiveCard();
        ticking = false;
      });

      ticking = true;
    }, { passive: true });

    document.querySelectorAll(".portfolio-filter").forEach((button) => {
      button.addEventListener("click", () => {
        setTimeout(updateActiveCard, 150);
      });
    });

    window.addEventListener("resize", updateActiveCard);

    updateActiveCard();

  })();

});
