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

  const submit = widget.querySelector(".rating-submit");
  const message = widget.querySelector(".rating-message");
  const average = widget.querySelector(".rating-average");
  const count = widget.querySelector(".rating-count");
  if (!submit || !message || !average || !count) return;

  if (!window.supabase?.createClient) {
    message.textContent = "The rating service could not be initialized. Please refresh and try again.";
    return;
  }

  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const ratings = { design: 0, content: 0, experience: 0 };
  let submitted = false;
  let submitting = false;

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
        if (submitted || submitting) return;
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
      console.error("Rating summary error:", error);
      message.textContent = "The rating summary is temporarily unavailable. You can still submit a rating.";
    }
  }

  async function invokeRatingFunction() {
    // The function was renamed in this project. Try the current name first,
    // then the original name only when Supabase confirms the current one is absent.
    for (const name of ["clever-endpoint", "submit-rating"]) {
      const result = await db.functions.invoke(name, { body: ratings });
      if (!result.error) return result.data;

      const status = result.error.context?.status;
      let detail = "";
      try {
        const response = result.error.context;
        if (response && typeof response.clone === "function") {
          detail = await response.clone().text();
        }
      } catch { /* Use the SDK error message below if the body is unavailable. */ }

      const missingFunction = status === 404 || /function\s+not\s+found|not\s+found/i.test(detail);
      if (name === "clever-endpoint" && missingFunction) continue;

      const error = new Error(detail || result.error.message || "Rating submission failed.");
      error.status = status;
      throw error;
    }
    throw new Error("Rating submission endpoint is not deployed. Deploy the Supabase Edge Function as clever-endpoint or submit-rating.");
  }

  submit.addEventListener("click", async () => {
    if (submitted || submitting) return;
    if (!Object.values(ratings).every(value => value >= 1)) {
      message.textContent = "Please rate all three categories.";
      return;
    }

    submitting = true;
    submit.disabled = true;
    submit.textContent = "Submitting…";
    message.textContent = "Submitting your rating…";

    try {
      const data = await invokeRatingFunction();
      if (data?.status === 409 || data?.code === 409) {
        submitted = true;
        message.textContent = "This internet connection has already submitted a rating.";
        return;
      }
      submitted = true;
      message.textContent = "Thank you! Your rating has been submitted successfully.";
      await loadSummary();
    } catch (error) {
      console.error("Rating submission error:", error);
      const status = error.status || error.context?.status;
      if (status === 409) {
        submitted = true;
        message.textContent = "This internet connection has already submitted a rating.";
      } else if (!navigator.onLine || error instanceof TypeError) {
        message.textContent = "Could not reach the rating service. Check your internet connection and try again.";
      } else {
        message.textContent = error.message || "Rating submission failed. Please try again later.";
      }
    } finally {
      submitting = false;
      submit.textContent = submitted ? "Rating submitted" : "Submit rating";
      submit.disabled = submitted || !Object.values(ratings).every(value => value >= 1);
    }
  });

  loadSummary();
})();
