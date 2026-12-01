import "./styles.css";

const header = document.querySelector(".site-header");
const toggle = document.querySelector(".nav-toggle");
const drop = document.querySelector(".nav-drop");

function setMenu(open) {
  if (!header || !toggle) return;
  header.classList.toggle("is-open", open);
  document.body.classList.toggle("nav-open", open);
  toggle.setAttribute("aria-expanded", open ? "true" : "false");
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

toggle?.addEventListener("click", () => {
  setMenu(!header.classList.contains("is-open"));
});

header?.querySelectorAll(".mob-nav a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  setMenu(false);
  if (!drop) return;
  drop.classList.remove("is-open");
  drop.querySelector("button")?.setAttribute("aria-expanded", "false");
});

drop?.querySelector("button")?.addEventListener("click", (event) => {
  const open = drop.classList.toggle("is-open");
  event.currentTarget.setAttribute("aria-expanded", open ? "true" : "false");
});

document.addEventListener("click", (event) => {
  if (drop && !drop.contains(event.target)) {
    drop.classList.remove("is-open");
    drop.querySelector("button")?.setAttribute("aria-expanded", "false");
  }
});

const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 8);
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.querySelectorAll(".hero.pass").forEach((el) => {
  if (reduce) {
    el.classList.add("is-washed");
    return;
  }
  requestAnimationFrame(() => {
    requestAnimationFrame(() => el.classList.add("is-washed"));
  });
});

const washTargets = document.querySelectorAll(".sound");
const mark = (node) => node.classList.add("is-washed");

if (reduce) {
  washTargets.forEach(mark);
} else if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
          mark(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: [0.35, 0.6] }
  );
  washTargets.forEach((node) => {
    const box = node.getBoundingClientRect();
    const visible = box.top < window.innerHeight * 0.65 && box.bottom > 0;
    if (visible) mark(node);
    else observer.observe(node);
  });
} else {
  washTargets.forEach(mark);
}

const dockForms = document.querySelectorAll("form");
if (dockForms.length && "IntersectionObserver" in window) {
  const seen = new Set();
  const dockObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) seen.add(entry.target);
        else seen.delete(entry.target);
      });
      document.body.classList.toggle("form-in-view", seen.size > 0);
    },
    { threshold: 0.2 }
  );
  dockForms.forEach((form) => dockObserver.observe(form));
}

const serviceParam = new URLSearchParams(window.location.search).get("service");
if (serviceParam && document.body.dataset.page === "contact") {
  document.querySelectorAll('input[name="service"]').forEach((input) => {
    if (input.value === serviceParam) input.checked = true;
  });
}

const PHONE_PRETTY = "0428 652 356";

function digits(value) {
  return (value || "").replace(/\D/g, "");
}

function validate(form) {
  let ok = true;
  const data = new FormData(form);

  const set = (name, message) => {
    const field = form.querySelector(`[data-field="${name}"]`);
    const err = form.querySelector(`[data-for="${name}"]`);
    if (field) field.classList.toggle("has-err", Boolean(message));
    if (err) err.textContent = message || "";
    const input = form.querySelector(`[name="${name}"]`);
    if (input) input.setAttribute("aria-invalid", message ? "true" : "false");
    if (message) ok = false;
  };

  const name = String(data.get("name") || "").trim();
  set("name", name ? "" : "Please add your name.");

  const phone = String(data.get("phone") || "").trim();
  if (!phone) set("phone", "We'll need a number to ring you back on.");
  else if (digits(phone).length < 8) set("phone", "That number looks a digit short. Mind checking it?");
  else set("phone", "");

  const suburb = String(data.get("suburb") || "").trim();
  set("suburb", suburb ? "" : "Which suburb is the job in?");

  const email = String(data.get("email") || "").trim();
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) set("email", "That email doesn't look quite right.");
  else set("email", "");

  const files = form.querySelector('input[type="file"]')?.files;
  if (files && files.length) {
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    let message = "";
    for (const file of files) {
      if (file.size > 8 * 1024 * 1024) {
        message = `That photo's a bit big. Try a smaller one, or text it to ${PHONE_PRETTY}.`;
        break;
      }
      if (file.type && !allowed.includes(file.type)) {
        message = "That file won't open for us. A phone photo (JPG or PNG) works best.";
        break;
      }
    }
    set("photos", message);
  } else {
    set("photos", "");
  }

  return ok;
}

document.querySelectorAll("[data-ba-slider]").forEach((slider) => {
  const range = slider.querySelector(".ba-slider__range");
  if (!range) return;
  const setPos = (value) => {
    const pos = Math.max(0, Math.min(100, Number(value)));
    slider.style.setProperty("--pos", `${pos}%`);
    range.value = String(pos);
  };
  setPos(range.value || 50);
  range.addEventListener("input", () => setPos(range.value));
});

document.querySelectorAll("form.quote-form").forEach((form) => {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const honey = form.querySelector('[name="_honey"]');
    if (honey?.value) return;
    if (!validate(form)) {
      form.querySelector(".has-err input, .has-err textarea")?.focus();
      return;
    }
    const status = form.querySelector(".form-status");
    if (status) {
      status.hidden = false;
      status.textContent = `Thanks. Form sending is being connected. For now, call or text ${PHONE_PRETTY} and we'll look after the quote.`;
    }
    const button = form.querySelector('[type="submit"]');
    if (button) {
      button.disabled = true;
      button.textContent = "Thanks";
    }
  });
});
