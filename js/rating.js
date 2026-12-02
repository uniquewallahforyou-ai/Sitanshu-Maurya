
(() => {
  const SUPABASE_URL = "https://bbyutzjshczlbroshfrp.supabase.co";

  // Keep your existing Supabase publishable key here.
  const SUPABASE_KEY = "sb_publishable_YBSYVmowX68upKApnPJA8g_e4yt8H5a";

  const widget = document.querySelector(".rating-widget");
  if (!widget) return;

  const message = widget.querySelector(".rating-message");
  const submit = widget.querySelector(".rating-submit");
  const average = widget.querySelector(".rating-average");
  const count = widget.querySelector(".rating-count");

  const ratings = {
    design: 0,
    content: 0,
    experience: 0
  };

  // Create the stars first, independently of Supabase.
  widget.querySelectorAll(".rating-criterion").forEach(row => {
    const category = row.dataset.criterion;
    const container = row.querySelector(".rating-stars");

    if (!container) return;

    container.innerHTML = "";

    for (let n = 1; n <= 5; n++) {
      const star = document.createElement("button");

      star.type = "button";
      star.className = "rating-star";
      star.textContent = "★";
      star.setAttribute("aria-label", `${n} out of 5`);
      star.setAttribute("aria-pressed", "false");

      star.addEventListener("click", () => {
        ratings[category] = n;

        container.querySelectorAll(".rating-star").forEach((item, index) => {
          const selected = index < n;
          item.classList.toggle("selected", selected);
          item.setAttribute("aria-pressed", String(selected));
        });

        submit.disabled = !Object.values(ratings).every(value => value >= 1);
        message.textContent = "";
      });

      container.appendChild(star);
    }
  });

  // Now check the Supabase connection.
  if (!window.supabase) {
    message.textContent = "Rating stars are ready, but the Supabase library did not load. Please check your internet connection.";
    return;
  }

  const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  async function loadSummary() {
    const { data, error } = await db.rpc("get_website_rating");

    if (error) {
      console.error("Rating summary error:", error);
      message.textContent = "Unable to load the rating summary.";
      return;
    }

    const result = Array.isArray(data) ? data[0] : data;
    if (!result) return;

    const total = Number(result.total_ratings);
    const score = Number(result.overall_average);

    count.textContent = total.toLocaleString();
    average.textContent =
      total > 0 && Number.isFinite(score) ? score.toFixed(1) : "—";
  }

  submit.addEventListener("click", async () => {
    if (!Object.values(ratings).every(value => value >= 1)) return;

    submit.disabled = true;
    message.textContent = "Submitting your feedback...";

    const { error } = await db
      .from("website_ratings")
      .insert({
        design: ratings.design,
        content: ratings.content,
        experience: ratings.experience
      });

    if (error) {
      console.error("Rating submission error:", error);
      message.textContent = "Submission failed. Please try again.";
      submit.disabled = false;
      return;
    }

    message.textContent = "Thank you for sharing your feedback!";

    Object.keys(ratings).forEach(key => ratings[key] = 0);

    widget.querySelectorAll(".rating-star").forEach(star => {
      star.classList.remove("selected");
      star.setAttribute("aria-pressed", "false");
    });

    await loadSummary();
  });

  loadSummary();
})();
