
(() => {
  const SUPABASE_URL =
    "https://bbyutzjshczlbroshfrp.supabase.co";

  const SUPABASE_KEY =
    "sb_publishable_YBSYVmowX68upKApnPJA8g_e4yt8H5a";

  const STORAGE_KEY = "sitanshu_website_voter_id";
  const VOTED_KEY = "sitanshu_website_rating_submitted";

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

  function createVisitorId() {
    if (crypto.randomUUID) return crypto.randomUUID();

    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);

    return Array.from(bytes)
      .map(byte => byte.toString(16).padStart(2, "0"))
      .join("");
  }

  let voterId;

  try {
    voterId = localStorage.getItem(STORAGE_KEY);

    if (!voterId) {
      voterId = createVisitorId();
      localStorage.setItem(STORAGE_KEY, voterId);
    }
  } catch (error) {
    message.textContent =
      "Please enable browser storage to use the rating system.";
    submit.disabled = true;
    return;
  }

  let alreadyVoted =
    localStorage.getItem(VOTED_KEY) === "yes";

  const db = window.supabase?.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  if (!db) {
    message.textContent = "Rating service could not load.";
    submit.disabled = true;
    return;
  }

  function lockRating() {
    alreadyVoted = true;
    submit.disabled = true;

    widget.querySelectorAll(".rating-star").forEach(star => {
      star.disabled = true;
    });

    message.textContent =
      "You have already submitted your rating. Thank you!";
  }

  // Create rating stars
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

      star.addEventListener("click", () => {
        if (alreadyVoted) return;

        ratings[category] = n;

        container.querySelectorAll(".rating-star")
          .forEach((item, index) => {
            item.classList.toggle("selected", index < n);
          });

        submit.disabled =
          !Object.values(ratings).every(value => value >= 1);
      });

      container.appendChild(star);
    }
  });

  async function loadSummary() {
    const { data, error } =
      await db.rpc("get_website_rating");

    if (error) {
      console.error(error);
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

  async function checkPreviousVote() {
    if (alreadyVoted) {
      lockRating();
      return;
    }

    submit.disabled = true;
    await loadSummary();
  }

  submit.addEventListener("click", async () => {
    if (alreadyVoted) return;

    if (!Object.values(ratings).every(value => value >= 1)) {
      return;
    }

    submit.disabled = true;
    message.textContent = "Submitting your rating...";

    const { error } = await db
      .from("website_ratings")
      .insert({
        voter_id: voterId,
        design: ratings.design,
        content: ratings.content,
        experience: ratings.experience
      });

    if (error) {
      console.error("Rating error:", error);

      if (error.code === "23505") {
        localStorage.setItem(VOTED_KEY, "yes");
        lockRating();
        await loadSummary();
        return;
      }

      message.textContent =
        "Could not submit your rating. Please try again.";

      submit.disabled = false;
      return;
    }

    localStorage.setItem(VOTED_KEY, "yes");

    lockRating();
    await loadSummary();
  });

  checkPreviousVote();
})();
