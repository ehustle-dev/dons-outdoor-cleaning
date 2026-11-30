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

const washTargets = document.querySelectorAll(".quote-strip, .sound");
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

const EMAIL = "donsoutdoorcleaning2017@gmail.com";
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

function selectedServices(form) {
  return [...form.querySelectorAll('input[name="service"]:checked')].map((input) => input.value);
}

function mailto(form) {
  const data = new FormData(form);
  const lines = [
    `Name: ${data.get("name") || ""}`,
    `Phone: ${data.get("phone") || ""}`,
    `Suburb: ${data.get("suburb") || ""}`,
    `Email: ${data.get("email") || ""}`,
    `What needs doing: ${selectedServices(form).join(", ")}`,
    `Page: ${data.get("page") || ""}`,
    "",
    String(data.get("message") || ""),
  ];
  if (form.querySelector('input[type="file"]')) {
    lines.push("", `Photos: please text them to ${PHONE_PRETTY}.`);
  }
  const subject = "Free quote request from the website";
  window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
}

function showStatus(form, kind) {
  const status = form.querySelector(".form-status");
  const body = form.querySelector(".form-body");
  if (body) body.hidden = true;
  if (!status) return;
  status.hidden = false;
  if (kind === "ok") {
    status.innerHTML = `<h2>Got it, thanks.</h2><p>Your job's come through to us. We'll be in touch to talk it over. If it's easier, ring or text <a href="tel:0428652356">${PHONE_PRETTY}</a>.</p>`;
    return;
  }
  if (kind === "mail") {
    status.innerHTML = `<h2>Nearly there.</h2><p>Your email app should open with the quote ready to send. If nothing opens, ring or text <a href="tel:0428652356">${PHONE_PRETTY}</a>, or email <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>`;
    return;
  }
  status.innerHTML = `<p>That didn't send, sorry. Ring or text us on <a href="tel:0428652356">${PHONE_PRETTY}</a>, or email <a href="mailto:${EMAIL}">${EMAIL}</a>.</p>`;
}

async function tryEndpoint(form) {
  const data = new FormData(form);
  const services = selectedServices(form);
  data.delete("service");
  services.forEach((value) => data.append("service", value));
  if ([...data.keys()].some((key) => key === "photos" && data.get("photos") instanceof File && data.get("photos").size === 0)) {
    data.delete("photos");
  }
  const response = await fetch("/", {
    method: "POST",
    body: data,
  });
  const type = response.headers.get("content-type") || "";
  return response.ok && !type.includes("text/html");
}

document.querySelectorAll("form.quote-form").forEach((form) => {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (form.querySelector('[name="bot-field"]')?.value) {
      showStatus(form, "ok");
      return;
    }
    if (!validate(form)) {
      form.querySelector(".has-err input, .has-err textarea")?.focus();
      return;
    }
    const button = form.querySelector('[type="submit"]');
    const label = button?.textContent;
    if (button) {
      button.disabled = true;
      button.textContent = "Sending...";
    }
    try {
      const sent = await tryEndpoint(form);
      if (sent) {
        showStatus(form, "ok");
        return;
      }
      mailto(form);
      showStatus(form, "mail");
    } catch {
      mailto(form);
      showStatus(form, "mail");
    } finally {
      if (button && !form.querySelector(".form-body")?.hidden) {
        button.disabled = false;
        button.textContent = label;
      }
    }
  });
});
