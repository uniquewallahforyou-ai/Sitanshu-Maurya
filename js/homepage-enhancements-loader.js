(() => {
  const widget = document.querySelector(".rating-widget");
  if (!widget) return;
  const count = widget.querySelector(".rating-count");
  const average = widget.querySelector(".rating-average");
  const summary = widget.querySelector(".rating-summary") || widget.querySelector(".rating-result");
  if (!count) return;
  const updateVisibility = () => {
    const total = Number(String(count.textContent).replace(/[^0-9]/g, "")) || 0;
    if (summary) summary.hidden = total < 1;
    if (total < 1 && average) average.textContent = "";
  };
  const observer = new MutationObserver(updateVisibility);
  observer.observe(count, { childList: true, characterData: true, subtree: true });
  updateVisibility();
})();

// Load homepage additions on the homepage only; keep content editable in one JS file.
if (document.querySelector(".hero-profile-first")) {
  const additions = document.createElement("script");
  additions.src = "js/homepage-enhancements.js";
  additions.defer = true;
  document.head.append(additions);
}
