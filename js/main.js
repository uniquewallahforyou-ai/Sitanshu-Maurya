/* Load the shared visual refinements and lightweight carousel behavior on pages
   that already include this site-wide script. No third-party carousel package. */
(() => {
  const stylesheet = document.createElement("link");
  stylesheet.rel = "stylesheet";
  stylesheet.href = "css/style.css?v=cosmic-refinement-1";
  if (!document.querySelector('link[href^="css/style.css"]')) document.head.append(stylesheet);

  const hasCarousel = document.querySelector(".project-grid.project-carousel, .group .grid");
  if (hasCarousel && !document.querySelector('script[data-carousel-enhancement]')) {
    const carouselScript = document.createElement("script");
    carouselScript.src = "js/carousels.js";
    carouselScript.defer = true;
    carouselScript.dataset.carouselEnhancement = "true";
    document.head.append(carouselScript);
  }
})();
