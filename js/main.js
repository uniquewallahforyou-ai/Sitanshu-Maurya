
// --------------------------------
// SITANSHU MAURYA — WEBSITE
// Shared interactions for all pages
// --------------------------------

// Mobile navigation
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

  navLinks.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// Highlight the current page in the navigation
const currentPage = window.location.pathname.split("/").pop() || "index.html";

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

// Dark / light theme
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");

function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");

  if (themeIcon) {
    themeIcon.textContent = theme === "dark" ? "☀" : "☾";
  }

  try {
    localStorage.setItem("portfolio-theme", theme);
  } catch (error) {
    // Theme still works for the current page if storage is unavailable.
  }
}

let savedTheme = "light";

try {
  savedTheme = localStorage.getItem("portfolio-theme") || "light";
} catch (error) {
  savedTheme = "light";
}

applyTheme(savedTheme);

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const nextTheme = document.body.classList.contains("dark")
      ? "light"
      : "dark";

    applyTheme(nextTheme);
  });
}

// Project category filters
const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card");

if (filterButtons.length && projectCards.length) {
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedFilter = button.dataset.filter;

      filterButtons.forEach((item) => item.classList.remove("active"));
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

// Article search
const articleSearch = document.getElementById("articleSearch");
const articleCards = document.querySelectorAll(".article-card");
const searchEmpty = document.getElementById("searchEmpty");

if (articleSearch && articleCards.length) {
  articleSearch.addEventListener("input", () => {
    const query = articleSearch.value.toLowerCase().trim();
    let visibleCount = 0;

    articleCards.forEach((card) => {
      const searchableText = (
        (card.dataset.title || "") + " " + card.textContent
      ).toLowerCase();

      const matches = searchableText.includes(query);
      card.classList.toggle("hidden", !matches);

      if (matches) visibleCount++;
    });

    if (searchEmpty) {
      searchEmpty.hidden = visibleCount !== 0;
    }
  });
}

// Reveal animations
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

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("visible"));
}

// Current year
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

// =========================================
// CONTACT FORM — EMAIL APP HANDOFF
// =========================================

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
      `Hello Sitanshu,`,
      ``,
      message,
      ``,
      `--------------------------`,
      `Name: ${name}`,
      `Reply email: ${senderEmail}`,
      `Topic: ${subject}`,
      ``,
      `Sent through your portfolio website.`
    ].join("\n");

    const mailtoLink =
      `mailto:sitanshumaurya463@gmail.com` +
      `?subject=${encodeURIComponent(emailSubject)}` +
      `&body=${encodeURIComponent(emailBody)}`;

    status.textContent =
      "Opening your email app. Review the message and press Send there.";

    window.location.href = mailtoLink;
  });
}
