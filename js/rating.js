(() => {
  const SUPABASE_URL =
    "https://bbyutzjshczlbroshfrp.supabase.co";

  const SUPABASE_KEY =
    "sb_publishable_YBSYVmowX68upKApnPJA8g_e4yt8H5a";

  const widget = document.querySelector(".rating-widget");
  if (!widget) return;

  if (!window.supabase) {
    console.error("Supabase library not loaded.");
    return;
  }

  const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  const submit = widget.querySelector(".rating-submit");
  const message = widget.querySelector(".rating-message");
  const average = widget.querySelector(".rating-average");
  const count = widget.querySelector(".rating-count");

  const ratings = {
    design: 0,
    content: 0,
    experience: 0
  };

  let submitted = false;

  // CREATE RATING STARS
  widget.querySelectorAll(".rating-criterion").forEach(row => {
    const category = row.dataset.criterion;
    const container = row.querySelector(".rating-stars");

    for (let n = 1; n <= 5; n++) {
      const star = document.createElement("button");

      star.type = "button";
      star.className = "rating-star";
      star.textContent = "★";
      star.setAttribute("aria-label", `${n} out of 5`);

      star.addEventListener("click", () => {
        if (submitted) return;

        ratings[category] = n;

        container.querySelectorAll(".rating-star")
          .forEach((item, index) => {
            item.classList.toggle("selected", index < n);
          });

        submit.disabled =
          !Object.values(ratings).every(value => value >= 1);

        message.textContent = "";
      });

      container.appendChild(star);
    }
  });

  // LOAD PUBLIC SUMMARY
  async function loadSummary() {
    const { data, error } =
      await db.rpc("get_website_rating");

    if (error) {
      console.error("Summary error:", error);
      return;
    }

    const result = Array.isArray(data) ? data[0] : data;

    if (!result) return;

    const total = Number(result.total_ratings);
    const score = Number(result.overall_average);

    count.textContent = total.toLocaleString();

    average.textContent =
      total > 0 && Number.isFinite(score)
        ? score.toFixed(1)
        : "—";
  }

  // SUBMIT RATING THROUGH EDGE FUNCTION
  submit.addEventListener("click", async () => {
    if (submitted) return;

    if (!Object.values(ratings).every(value => value >= 1)) {
      message.textContent = "Please rate all three categories.";
      return;
    }

    submit.disabled = true;
    message.textContent = "Submitting your rating...";

    try {
      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/submit-rating`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "apikey": SUPABASE_KEY
          },
          body: JSON.stringify(ratings)
        }
      );

      const result = await response.json();

      if (response.status === 409) {
        submitted = true;
        message.textContent =
          "This internet connection has already submitted a rating.";
        return;
      }

      if (!response.ok) {
        throw new Error(
          result.error || "Rating submission failed."
        );
      }

      submitted = true;

      message.textContent =
        "Thank you! Your rating has been submitted successfully.";

      await loadSummary();

    } catch (error) {
      console.error("Rating error:", error);

      message.textContent =
        error.message || "Something went wrong. Please try again.";

      submit.disabled = false;
    }
  });

  loadSummary();
})();
