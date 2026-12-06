/* Edit these arrays to update homepage media without changing markup. */
const homepageVideos = [
  { title: "Psychology & self-improvement — video 1", videoId: "YOUR_VIDEO_ID_1" },
  { title: "Psychology & self-improvement — video 2", videoId: "YOUR_VIDEO_ID_2" },
  { title: "Psychology & self-improvement — video 3", videoId: "YOUR_VIDEO_ID_3" }
];
const homepageProjects = [
  { title: "Featured project 1", outcome: "Add a one-line result here.", image: "assets/images/project-1.webp" },
  { title: "Featured project 2", outcome: "Add a one-line result here.", image: "assets/images/project-2.webp" },
  { title: "Featured project 3", outcome: "Add a one-line result here.", image: "assets/images/project-3.webp" }
];

(() => {
  const main = document.querySelector("main");
  const hero = main?.querySelector(".hero");
  if (!main || !hero) return;

  const addStyle = () => {
    if (document.getElementById("homepage-extras-style")) return;
    const style = document.createElement("style");
    style.id = "homepage-extras-style";
    style.textContent = `
      .home-extra-section{padding:64px 0;position:relative}
      .home-extra-heading{margin:0 0 24px;font-size:clamp(1.8rem,4vw,2.7rem);line-height:1.15;letter-spacing:-.04em}
      .home-extra-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
      .home-extra-card{overflow:hidden;border:1px solid rgba(96,190,255,.28);border-radius:18px;background:linear-gradient(145deg,rgba(10,28,62,.94),rgba(5,12,32,.97));transition:transform .2s ease,border-color .2s ease}
      .home-extra-card:hover{transform:translateY(-3px);border-color:rgba(19,217,232,.7)}
      .home-extra-card img{width:100%;height:180px;object-fit:cover;background:#09152f}
      .home-extra-copy{padding:18px}.home-extra-copy h3{margin:0 0 7px;font-size:1.1rem}.home-extra-copy p{margin:0;color:#aabbd8;font-size:.92rem}
      .home-extra-link{display:inline-flex;margin-top:12px;color:#75eff5;font-weight:700}
      .home-extra-note{color:#aabbd8;font-size:.85rem}
      .skip-link{position:fixed;top:8px;left:8px;z-index:9999;padding:10px 14px;background:#fff;color:#030817;border-radius:8px;transform:translateY(-160%)}
      .skip-link:focus{transform:translateY(0)}
      :focus-visible{outline:3px solid #fff;outline-offset:3px}
      @media(max-width:700px){.home-extra-section{padding:44px 0}.home-extra-grid{grid-template-columns:1fr}.home-extra-card img{height:200px}}
    `;
    document.head.append(style);
  };
  addStyle();

  const channelUrl = "YOUR_CHANNEL_URL";
  const actions = hero.querySelector(".hero-actions");
  if (actions && !actions.querySelector("[data-youtube-cta]")) {
    const link = document.createElement("a");
    link.className = "pill-btn";
    link.dataset.youtubeCta = "true";
    link.href = channelUrl;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Watch on YouTube ↗";
    actions.append(link);
  }

  const description = hero.querySelector(".hero-description");
  if (description) description.textContent = "I'm Sitanshu, a Mechanical Engineering student building useful tools and projects, and creating videos about psychology and self-improvement. This is my corner of the internet to learn, make things and share what I discover.";

  const skip = document.createElement("a");
  skip.className = "skip-link";
  skip.href = "#main-content";
  skip.textContent = "Skip to content";
  document.body.prepend(skip);
  main.id = "main-content";

  function createSection(id, heading, cards) {
    if (document.getElementById(id)) return;
    const section = document.createElement("section");
    section.id = id;
    section.className = "home-extra-section";
    section.innerHTML = `<div class="container"><h2 class="home-extra-heading">${heading}</h2><div class="home-extra-grid"></div></div>`;
    const grid = section.querySelector(".home-extra-grid");
    cards.forEach(item => {
      const card = document.createElement("article");
      card.className = "home-extra-card";
      const image = document.createElement("img");
      image.src = item.image;
      image.alt = item.alt || item.title;
      image.loading = "lazy";
      const copy = document.createElement("div");
      copy.className = "home-extra-copy";
      const title = document.createElement("h3");
      title.textContent = item.title;
      const text = document.createElement("p");
      text.textContent = item.outcome || "Watch the latest video.";
      const link = document.createElement("a");
      link.className = "home-extra-link";
      link.href = item.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = item.linkText || "Watch on YouTube ↗";
      copy.append(title, text, link);
      card.append(image, copy);
      grid.append(card);
    });
    const anchor = main.querySelector("#explore") || hero.nextElementSibling;
    if (anchor) anchor.before(section); else main.append(section);
  }

  createSection("featured-projects", "Featured projects", homepageProjects.map(project => ({
    title: project.title,
    outcome: project.outcome,
    image: project.image,
    alt: project.title,
    href: "projects.html",
    linkText: "Explore project ↗"
  })));
  createSection("latest-videos", "Latest videos", homepageVideos.map(video => ({
    title: video.title,
    outcome: "Psychology, self-improvement and ideas worth exploring.",
    image: `https://img.youtube.com/vi/${encodeURIComponent(video.videoId)}/hqdefault.jpg`,
    alt: `Thumbnail for ${video.title}`,
    href: `https://www.youtube.com/watch?v=${encodeURIComponent(video.videoId)}`
  })));

  const footer = document.querySelector(".footer-links");
  if (footer && !footer.querySelector('[data-social="youtube"]')) {
    const social = document.createElement("a");
    social.href = channelUrl;
    social.target = "_blank";
    social.rel = "noopener noreferrer";
    social.dataset.social = "youtube";
    social.textContent = "YouTube";
    footer.append(social);
  }
})();
