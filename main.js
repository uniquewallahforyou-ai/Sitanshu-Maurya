
document.documentElement.classList.add("js");

// --------------------------------
// SITANSHU MAURYA — WEBSITE
// Shared interactions for all pages
// --------------------------------


// --------------------------------
// MOBILE NAVIGATION
// --------------------------------

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
  });

  // Close menu after selecting a navigation link
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
    });
  });

  // Close menu when clicking outside it
  document.addEventListener("click", (event) => {
    const clickedInsideMenu =
      navLinks.contains(event.target) ||
      menuToggle.contains(event.target);

    if (!clickedInsideMenu) {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation menu");
    }
  });
}


// --------------------------------
// CURRENT PAGE NAVIGATION
// --------------------------------

const currentPage =
  window.location.pathname.split("/").pop() || "index.html";

document.querySelectorAll(".nav-link").forEach((link) => {
  const linkPage = link.getAttribute("href");

  if (linkPage === currentPage) {
    link.classList.add("active");
    link.setAttribute("aria-current", "page");
  } else {
    link.classList.remove("active");
    link.removeAttribute("aria-current");
  }
});


// --------------------------------
// DARK / LIGHT THEME
// --------------------------------



// --------------------------------
// PROJECT CATEGORY FILTERS
// --------------------------------

const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

if (filterButtons.length && projectCards.length) {
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedFilter = button.dataset.filter;

      filterButtons.forEach((item) => {
        item.classList.remove("active");
      });

      button.classList.add("active");

      projectCards.forEach((card) => {
        const matches =
          selectedFilter === "all" ||
          card.dataset.category === selectedFilter;

        card.classList.toggle("hidden", !matches);
      });
    });
  });
}


// --------------------------------
// THOUGHTS PAGE INTERACTIONS
// --------------------------------

// Daily changing thought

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


// Topic search and category filters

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

    if (isVisible) {
      visibleCount++;
    }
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


// --------------------------------
// REVEAL ANIMATIONS
// --------------------------------

const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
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


// --------------------------------
// CURRENT YEAR
// --------------------------------

const currentYear = document.getElementById("currentYear");

if (currentYear) {
  currentYear.textContent = new Date().getFullYear();
}


// --------------------------------
// CREATIVE PORTFOLIO FILTERS
// --------------------------------

const portfolioFilters = document.querySelectorAll(".portfolio-filter");
const creativeProjects = document.querySelectorAll(".creative-project");

if (portfolioFilters.length && creativeProjects.length) {
  portfolioFilters.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedCategory = button.dataset.filter;

      portfolioFilters.forEach((filter) => {
        filter.classList.remove("active");
        filter.setAttribute("aria-pressed", "false");
      });

      button.classList.add("active");
      button.setAttribute("aria-pressed", "true");

      creativeProjects.forEach((project) => {
        const category = project.dataset.category;

        const matches =
          selectedCategory === "all" ||
          category === selectedCategory;

        project.classList.toggle("hidden", !matches);
      });
    });
  });
}


// --------------------------------
// PROJECT DETAILS INTERACTION
// --------------------------------

document.querySelectorAll(".project-details").forEach((details) => {
  details.addEventListener("toggle", () => {
    if (details.open) {
      document.querySelectorAll(".project-details").forEach((other) => {
        if (other !== details) {
          other.open = false;
        }
      });
    }
  });
});


// --------------------------------
// CONTACT FORM — EMAIL APP HANDOFF
// --------------------------------

const contactForm = document.getElementById("contactForm");

if (contactForm) {
  contactForm.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!contactForm.reportValidity()) return;

    const name = document.getElementById("senderName").value.trim();
    const senderEmail = document.getElementById("senderEmail").value.trim();
    const subject = document.getElementById("messageSubject").value;
    const message = document.getElementById("senderMessage").value.trim();
    const status = document.getElementById("contactFormStatus");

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



// =====================================
// UNIQUE VISITORS COUNTER — SUPABASE
// =====================================

(async function () {
  const SUPABASE_URL =
    "https://bbyutzjshczlbroshfrp.supabase.co";

  const SUPABASE_KEY =
    "sb_publishable_YBSYVmowX68upKApnPJA8g_e4yt8H5a";

  const countElement =
    document.getElementById("uniqueVisitorCount");

  if (!countElement) return;

  // Clickable visitor number
  countElement.style.cursor = "pointer";
  countElement.setAttribute("role", "button");
  countElement.setAttribute("tabindex", "0");
  countElement.setAttribute("aria-label", "Visitor count");

  // Thank-you message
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

    countElement.insertAdjacentElement(
      "afterend",
      thankYouMessage
    );
  }

  function toggleThankYou() {
    const isHidden =
      thankYouMessage.style.display === "none";

    thankYouMessage.style.display =
      isHidden ? "block" : "none";
  }

  countElement.addEventListener(
    "click",
    toggleThankYou
  );

  countElement.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleThankYou();
    }
  });

  try {
    // Generate a UUID compatible with older browsers
    function createVisitorUUID() {
      return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx"
        .replace(/[xy]/g, function (character) {
          const random = Math.random() * 16 | 0;
          const value =
            character === "x"
              ? random
              : (random & 3 | 8);

          return value.toString(16);
        });
    }

    // Reuse a valid saved visitor ID
    let visitorId = localStorage.getItem(
      "sitanshu_visitor_uuid"
    );

    const uuidPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    if (!visitorId || !uuidPattern.test(visitorId)) {
      visitorId = createVisitorUUID();

      localStorage.setItem(
        "sitanshu_visitor_uuid",
        visitorId
      );
    }

    const headers = {
      "Content-Type": "application/json",
      "apikey": SUPABASE_KEY,
      "Authorization": `Bearer ${SUPABASE_KEY}`
    };

    // Register unique visitor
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
      throw new Error(await registerResponse.text());
    }

    // Fetch total visitor count
    const countResponse = await fetch(
      `${SUPABASE_URL}/rest/v1/rpc/get_unique_visitor_count`,
      {
        method: "POST",
        headers,
        body: "{}"
      }
    );

    if (!countResponse.ok) {
      throw new Error(await countResponse.text());
    }

    const total = Number(await countResponse.json());

    if (!Number.isFinite(total)) {
      throw new Error("Invalid visitor count.");
    }

    countElement.textContent =
      total.toLocaleString("en-IN");

  } catch (error) {
    console.error("Visitor Counter Error:", error);
    countElement.textContent = "--";
  }
})();

/* =====================================
   CREATE THE LIVING COSMOS
===================================== */

(function createCosmicScene() {
  if (document.querySelector(".cosmic-scene")) return;

  const scene = document.createElement("div");
  scene.className = "cosmic-scene";
  scene.setAttribute("aria-hidden", "true");

  // Create stars
  for (let i = 0; i < 85; i++) {
    const star = document.createElement("span");
    star.className = "cosmic-star";

    star.style.setProperty("--x", Math.random() * 100 + "%");
    star.style.setProperty("--y", Math.random() * 100 + "%");
    star.style.setProperty("--star-size", (Math.random() * 2 + 1) + "px");
    star.style.setProperty("--delay", Math.random() * 5 + "s");
    star.style.setProperty("--duration", (2 + Math.random() * 4) + "s");

    scene.appendChild(star);
  }

  // Add moon
  const moon = document.createElement("div");
  moon.className = "cosmic-moon";
  scene.appendChild(moon);

  // Add black hole
  const blackhole = document.createElement("div");
  blackhole.className = "cosmic-blackhole";
  scene.appendChild(blackhole);

  // Add shooting star
  const shootingStar = document.createElement("div");
  shootingStar.className = "cosmic-shooting-star";
  scene.appendChild(shootingStar);

  document.body.prepend(scene);
})();

/* PROJECT CAROUSEL NAVIGATION */

(() => {
  const carousel = document.querySelector(".project-carousel");
  const previous = document.getElementById("projectPrev");
  const next = document.getElementById("projectNext");
  const counter = document.getElementById("projectCount");

  if (!carousel || !previous || !next || !counter) return;

  const getVisibleProjects = () =>
    [...carousel.querySelectorAll(".creative-project")]
      .filter(card => !card.classList.contains("hidden"));

  function updateCounter() {
    const cards = getVisibleProjects();
    if (!cards.length) {
      counter.textContent = "00 / 00";
      return;
    }

    const first = cards[0];
    const index = cards.findIndex(card =>
      card.offsetLeft >= carousel.scrollLeft + carousel.offsetLeft - 5
    );

    const current = Math.max(0, index);
    counter.textContent =
      String(current + 1).padStart(2, "0") +
      " / " +
      String(cards.length).padStart(2, "0");
  }

  previous.addEventListener("click", () => {
    carousel.scrollBy({ left: -290, behavior: "smooth" });
  });

  next.addEventListener("click", () => {
    carousel.scrollBy({ left: 290, behavior: "smooth" });
  });

  carousel.addEventListener("scroll", updateCounter);

  document.querySelectorAll(".portfolio-filter").forEach(button => {
    button.addEventListener("click", () => {
      setTimeout(() => {
        carousel.scrollTo({ left: 0, behavior: "smooth" });
        updateCounter();
      }, 50);
    });
  });

  updateCounter();
})();
/* COSMIC PROJECT CAROUSEL — ACTIVE CARD */
(() => {
  const carousel = document.querySelector(".project-carousel");
  if (!carousel) return;

  const cards = () =>
    [...carousel.querySelectorAll(".creative-project")]
      .filter(card => !card.classList.contains("hidden"));

  function updateActiveCard() {
    const visibleCards = cards();
    const center = carousel.getBoundingClientRect().left +
                   carousel.getBoundingClientRect().width / 2;

    let closestCard = null;
    let closestDistance = Infinity;

    visibleCards.forEach(card => {
      const rect = card.getBoundingClientRect();
      const cardCenter = rect.left + rect.width / 2;
      const distance = Math.abs(center - cardCenter);

      if (distance < closestDistance) {
        closestDistance = distance;
        closestCard = card;
      }
    });

    visibleCards.forEach(card => {
      card.classList.toggle("is-active", card === closestCard);
    });
  }

  let ticking = false;

  carousel.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(() => {
        updateActiveCard();
        ticking = false;
      });
      ticking = true;
    }
  });

  document.querySelectorAll(".portfolio-filter").forEach(button => {
    button.addEventListener("click", () => {
      setTimeout(updateActiveCard, 100);
    });
  });

  window.addEventListener("resize", updateActiveCard);
  updateActiveCard();
})();
