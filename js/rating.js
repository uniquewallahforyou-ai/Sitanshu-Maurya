(() => {
  // Restore the rating widget on the homepage if its markup is missing.
  if (!document.querySelector(".rating-widget") && document.querySelector("main")) {
    const section = document.createElement("section");
    section.className = "rating-section";
    section.id = "website-rating";
    section.setAttribute("aria-labelledby", "ratingTitle");
    section.innerHTML = `
      <div class="rating-widget">
        <div class="rating-heading"><p class="rating-eyebrow">YOUR FEEDBACK</p><h2 id="ratingTitle">Rate your experience</h2><p>Your feedback helps make this website better.</p></div>
        <div class="rating-criterion" data-criterion="design"><div><h3>Design</h3><p>How does the website look?</p></div><div class="rating-stars" role="group" aria-label="Rate the design"></div></div>
        <div class="rating-criterion" data-criterion="content"><div><h3>Content</h3><p>How useful is the content?</p></div><div class="rating-stars" role="group" aria-label="Rate the content"></div></div>
        <div class="rating-criterion" data-criterion="experience"><div><h3>Experience</h3><p>How smooth is the website to use?</p></div><div class="rating-stars" role="group" aria-label="Rate the experience"></div></div>
        <button class="rating-submit" type="button" disabled>Submit rating</button><p class="rating-message" role="status" aria-live="polite"></p>
        <div class="rating-summary" aria-label="Website rating summary"><div><strong class="rating-average">—</strong><p>Average rating</p></div><div><strong class="rating-count">0</strong><p>Total ratings</p></div></div>
      </div>`;
    document.querySelector("main").append(section);
  }

  const SUPABASE_URL = "https://bbyutzjshczlbroshfrp.supabase.co";
  const SUPABASE_KEY = "sb_publishable_YBSYVmowX68upKApnPJA8g_e4yt8H5a";
  const widget = document.querySelector(".rating-widget");
  if (!widget) return;

  if (!window.supabase) {
    widget.querySelector(".rating-message").textContent = "The rating service is temporarily unavailable.";
    return;
  }

  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const submit = widget.querySelector(".rating-submit");
  const message = widget.querySelector(".rating-message");
  const average = widget.querySelector(".rating-average");
  const count = widget.querySelector(".rating-count");
  if (!submit || !message || !average || !count) return;

  const ratings = { design: 0, content: 0, experience: 0 };
  let submitted = false;

  widget.querySelectorAll(".rating-criterion").forEach(row => {
    const category = row.dataset.criterion;
    const container = row.querySelector(".rating-stars");
    if (!Object.prototype.hasOwnProperty.call(ratings, category) || !container) return;

    for (let n = 1; n <= 5; n++) {
      const star = document.createElement("button");
      star.type = "button";
      star.className = "rating-star";
      star.textContent = "★";
      star.setAttribute("aria-label", `${n} out of 5`);
      star.setAttribute("aria-pressed", "false");
      star.addEventListener("click", () => {
        if (submitted) return;
        ratings[category] = n;
        container.querySelectorAll(".rating-star").forEach((item, index) => {
          item.classList.toggle("selected", index < n);
          item.setAttribute("aria-pressed", String(index === n - 1));
        });
        submit.disabled = !Object.values(ratings).every(value => value >= 1);
        message.textContent = "";
      });
      container.appendChild(star);
    }
  });

  submit.disabled = true;

  async function loadSummary() {
    try {
      const { data, error } = await db.rpc("get_website_rating");
      if (error) throw error;
      const result = Array.isArray(data) ? data[0] : data;
      if (!result) {
        count.textContent = "0";
        average.textContent = "—";
        return;
      }
      const total = Number(result.total_ratings);
      const score = Number(result.overall_average);
      count.textContent = Number.isFinite(total) ? total.toLocaleString() : "0";
      average.textContent = total > 0 && Number.isFinite(score) ? score.toFixed(1) : "—";
    } catch (error) {
      console.error("Summary error:", error);
      message.textContent = "Could not load the rating summary right now.";
    }
  }

  submit.addEventListener("click", async () => {
    if (submitted) return;
    if (!Object.values(ratings).every(value => value >= 1)) {
      message.textContent = "Please rate all three categories.";
      return;
    }

    submit.disabled = true;
    message.textContent = "Submitting your rating…";
    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/clever-endpoint`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
        body: JSON.stringify(ratings)
      });
      const result = await response.json().catch(() => ({}));
      if (response.status === 409) {
        submitted = true;
        message.textContent = "This internet connection has already submitted a rating.";
        return;
      }
      if (!response.ok) throw new Error(result.error || result.message || `Rating submission failed (${response.status}).`);
      submitted = true;
      message.textContent = "Thank you! Your rating has been submitted successfully.";
      await loadSummary();
    } catch (error) {
      console.error("Rating submission error:", error);
      message.textContent = error.message || "Something went wrong. Please try again.";
      submit.disabled = false;
    }
  });

  loadSummary();
})();
