import "./styles.css";

const header = document.querySelector(".site-header");
const toggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".nav");

const onScroll = () => {
  if (!header) return;
  header.classList.toggle("is-scrolled", window.scrollY > 8);
};

onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    nav.classList.toggle("is-open", !open);
  });

  nav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      toggle.setAttribute("aria-expanded", "false");
      nav.classList.remove("is-open");
    });
  });
}

const reveals = document.querySelectorAll(".reveal");
if (reveals.length && "IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
  );
  reveals.forEach((el) => observer.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("is-visible"));
}

const forms = document.querySelectorAll("form[name='contact']");
const FORM_ENDPOINT = "";

forms.forEach((form) => {
  const status = form.querySelector(".form-status");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (status) {
      status.textContent = "Sending...";
      status.className = "form-status";
    }

    const data = new FormData(form);

    if (!FORM_ENDPOINT) {
      const lines = [];
      data.forEach((value, key) => {
        if (key !== "bot-field" && key !== "form-name" && String(value).trim()) {
          lines.push(key + ": " + value);
        }
      });
      window.location.href =
        "mailto:donsoutdoorcleaning2017@gmail.com?subject=" +
        encodeURIComponent("Quote request from Dons Outdoor Cleaning website") +
        "&body=" +
        encodeURIComponent(lines.join("\n"));
      if (status) {
        status.textContent =
          "Your email app should open with the details. If it doesn't, call 0428 652 356 or email donsoutdoorcleaning2017@gmail.com.";
        status.className = "form-status ok";
      }
      return;
    }

    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
      });

      if (!response.ok) throw new Error("Request failed");

      form.reset();
      if (status) {
        status.textContent = "Thanks. I'll ring you back shortly.";
        status.className = "form-status ok";
      }
    } catch {
      if (status) {
        status.textContent =
          "Could not send right now. Call 0428 652 356 or email donsoutdoorcleaning2017@gmail.com.";
        status.className = "form-status err";
      }
    }
  });
});
