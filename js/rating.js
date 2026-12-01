(() => {
  const SUPABASE_URL = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJieXV0empzaGN6bGJyb3NoZnJwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYxMzY0MzMsImV4cCI6MjExMTcxMjQzM30.ehZ0IEcblt5iXc9_4EBF2d1I38eDdW_p8G08rzX5M3c";
const SUPABASE_KEY = "YOUR_PUBLISHABLE_KEY";
const SUPABASE_KEY = "sb_publishable_YBSYVmowX68upKApnPJA8g_e4yt8H5a;;

  if (!window.supabase) return;

  const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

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

  widget.querySelectorAll(".rating-criterion").forEach(row => {
    const category = row.dataset.criterion;
    const container = row.querySelector(".rating-stars");

    for (let n = 1; n <= 5; n++) {
      const star = document.createElement("button");

      star.type = "button";
      star.className = "rating-star";
      star.textContent = "★";
      star.setAttribute("aria-label", `${n} out of 5`);
      star.setAttribute("aria-pressed", "false");

      star.addEventListener("click", () => {
        ratings[category] = n;

        container.querySelectorAll("button").forEach((item, index) => {
          const active = index < n;
          item.classList.toggle("selected", active);
          item.setAttribute("aria-pressed", String(active));
        });

        submit.disabled = !Object.values(ratings).every(
          value => value >= 1
        );
      });

      container.appendChild(star);
    }
  });

  async function loadSummary() {
    const { data, error } = await db.rpc(
      "get_website_rating"
    );

    if (error) {
      console.error(error);
      return;
    }

    const result = data?.[0];
    if (!result) return;

    const total = Number(result.total_ratings);
    const score = Number(result.overall_average);

    count.textContent = total.toLocaleString();
    average.textContent =
      total > 0 && Number.isFinite(score)
        ? score.toFixed(1)
        : "—";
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
      console.error(error);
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
