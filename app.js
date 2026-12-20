
const SUPABASE_URL = "https://pwrbdnxvvjgllseolkfq.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_zNolESEc7coybvq9y7xkpg_blktjGmN";
const TURNSTILE_SITE_KEY = "0x4AAAAAAG4mdK9kSYnnwok7";

const form = document.querySelector("#submission-form");
const message = document.querySelector("#form-message");

if (form) {
  // Add the Turnstile verification widget
  const turnstileContainer = document.createElement("div");
  turnstileContainer.id = "turnstile-container";
  form.insertBefore(turnstileContainer, message);

  const script = document.createElement("script");
  script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?onload=onTurnstileLoaded";
  script.async = true;
  script.defer = true;
  document.head.appendChild(script);

  window.onTurnstileLoaded = () => {
    turnstile.render("#turnstile-container", {
      sitekey: TURNSTILE_SITE_KEY,
      callback: (token) => {
        form.dataset.turnstileToken = token;
      },
      "expired-callback": () => {
        form.dataset.turnstileToken = "";
      },
      "error-callback": () => {
        form.dataset.turnstileToken = "";
      }
    });
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const data = new FormData(form);
    const file = data.get("paper");

    if (!file || !file.name) {
      message.textContent = "Please attach your PDF manuscript.";
      return;
    }

    if (!/\.pdf$/i.test(file.name) || file.type !== "application/pdf") {
      message.textContent = "Please choose a valid PDF file.";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      message.textContent = "Your PDF must not exceed 10 MB.";
      return;
    }

    const token = form.dataset.turnstileToken;

    if (!token) {
      message.textContent = "Please complete the verification first.";
      return;
    }

    data.append("turnstile_token", token);

    message.textContent = "Submitting your research... Please wait.";

    const submitButton = form.querySelector('button[type="submit"]');
    submitButton.disabled = true;

    try {
      const response = await fetch(
        `${SUPABASE_URL}/functions/v1/submit-research`,
        {
          method: "POST",
          headers: {
            "apikey": SUPABASE_PUBLISHABLE_KEY
          },
          body: data
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Submission failed.");
      }

      message.textContent =
        `Submission successful! Your reference number is ${result.reference_number}. Please save this number.`;

      form.reset();
      form.dataset.turnstileToken = "";

      if (window.turnstile) {
        turnstile.reset();
      }

    } catch (error) {
      message.textContent = error.message || "Something went wrong. Please try again.";

      if (window.turnstile) {
        turnstile.reset();
      }

      form.dataset.turnstileToken = "";

    } finally {
      submitButton.disabled = false;
    }
  });
}
