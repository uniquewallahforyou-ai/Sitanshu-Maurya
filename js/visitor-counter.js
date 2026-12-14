
(() => {
  const SUPABASE_URL = "https://bbyutzjshczlbroshfrp.supabase.co";
  const SUPABASE_KEY = "sb_publishable_YBSYVmowX68upKApnPJA8g_e4yt8H5a";

  const countElement = document.getElementById("visitorCount");
  const button = document.getElementById("thankYouVisit");
  const message = document.getElementById("visitorMessage");

  if (!countElement || !button || !message) return;

  if (!window.supabase?.createClient) {
    countElement.textContent = "—";
    message.textContent = "Visitor counter is temporarily unavailable.";
    return;
  }

  const db = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
  );

  const STORAGE_KEY = "sitanshu_thanked_visit_v1";

  function formatCount(value) {
    const number = Number(value);
    return Number.isFinite(number) && number >= 0
      ? number.toLocaleString()
      : "—";
  }

  async function loadVisitorCount() {
    try {
      const { data, error } = await db.rpc("get_visitor_count");

      if (error) throw error;

      countElement.textContent = formatCount(data);
    } catch (error) {
      console.error("Visitor count error:", error);
      countElement.textContent = "—";
      message.textContent = "Could not load the visitor count.";
    }
  }

  let alreadyThanked = false;

  try {
    alreadyThanked = localStorage.getItem(STORAGE_KEY) === "yes";
  } catch (error) {
    console.warn("Local storage unavailable:", error);
  }

  if (alreadyThanked) {
    button.disabled = true;
    button.textContent = "✓ Thank you for visiting";
    message.textContent = "You've already left your little light. Thank you!";
  }

  button.addEventListener("click", async () => {
    if (alreadyThanked || button.disabled) return;

    button.disabled = true;
    button.textContent = "Sending your thank you...";
    message.textContent = "Thank you for being here!";

    try {
      const { data, error } = await db.rpc("thank_you_visit");

      if (error) throw error;

      countElement.textContent = formatCount(data);

      try {
        localStorage.setItem(STORAGE_KEY, "yes");
      } catch (storageError) {
        console.warn("Could not save visit state:", storageError);
      }

      alreadyThanked = true;
      button.textContent = "✓ Thank you for visiting";
      message.textContent = "Your little light has been added. Thank you!";

    } catch (error) {
      console.error("Thank-you visit error:", error);

      button.disabled = false;
      button.textContent = "✨ Leave a little thank you";
      message.textContent = "Something went wrong. Please try again.";
    }
  });

  loadVisitorCount();
})();
