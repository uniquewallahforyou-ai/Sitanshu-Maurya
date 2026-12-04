
/* Avoid generating a second animated particle scene on pages that already
   provide their own cosmic backdrop (homepage and projects page). */
(function skipDuplicateCosmicScene() {
  const hasDedicatedBackdrop = document.querySelector(".cosmic-backdrop");
  if (hasDedicatedBackdrop) return;

  // Keep the existing scene creation below for pages that need it.
})();
