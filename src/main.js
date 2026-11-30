import "./styles.css";

const root = document.documentElement;
root.classList.add("js");

const header = document.querySelector(".site-header");
const toggle = document.querySelector(".nav-toggle");
const mob = document.querySelector(".mob-nav");
const drop = document.querySelector(".nav-drop");

function setMenu(open) {
  if (!header || !toggle) return;
  header.classList.toggle("is-open", open);
  document.body.classList.toggle("nav-open", open);
  toggle.setAttribute("aria-expanded", open ? "true" : "false");
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  const word = header.querySelector(".menu-word");
  if (word) word.textContent = open ? "Close" : "Menu";
}

toggle?.addEventListener("click", () => {
  setMenu(!header.classList.contains("is-open"));
});
header?.querySelector(".menu-word")?.addEventListener("click", () => toggle?.click());

mob?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setMenu(false);
    drop?.classList.remove("is-open");
    drop?.querySelector("button")?.setAttribute("aria-expanded", "false");
  }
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

const onScroll = () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 8);
};
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

const motion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const washers = document.querySelectorAll(".pass, .sound, .comes");
const markWashed = (node) => node.classList.add("is-washed");
if (motion) {
  washers.forEach(markWashed);
  document.querySelectorAll(".reveal").forEach((node) => node.classList.add("is-in"));
} else if ("IntersectionObserver" in window) {
  const washObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.2) {
          markWashed(entry.target);
          washObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: [0.2, 0.5] }
  );
  requestAnimationFrame(() => {
    washers.forEach((node) => {
      const box = node.getBoundingClientRect();
      const visible = box.top < window.innerHeight * 0.85 && box.bottom > 40;
      if (visible) markWashed(node);
      else washObserver.observe(node);
    });
  });

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry, index) => {
        if (!entry.isIntersecting) return;
        entry.target.style.transitionDelay = `${Math.min(index, 4) * 60}ms`;
        entry.target.classList.add("is-in");
        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );
  document.querySelectorAll(".reveal").forEach((node) => revealObserver.observe(node));
} else {
  washers.forEach((node) => node.classList.add("is-washed"));
  document.querySelectorAll(".reveal").forEach((node) => node.classList.add("is-in"));
}

const dock = document.querySelector(".dock");
const forms = document.querySelectorAll("form.quote-form, form.quick-form");
if (dock && forms.length && "IntersectionObserver" in window) {
  const dockObserver = new IntersectionObserver(
    (entries) => {
      const any = entries.some((entry) => entry.isIntersecting);
      document.body.classList.toggle("dock-hide", any);
    },
    { threshold: 0.15 }
  );
  forms.forEach((form) => dockObserver.observe(form));
}

const params = new URLSearchParams(window.location.search);
const service = params.get("service");
if (service) {
  document.querySelectorAll('input[name="service"]').forEach((input) => {
    if (input.value === service) input.checked = true;
  });
  document.querySelectorAll('select[name="service"]').forEach((select) => {
    if ([...select.options].some((option) => option.value === service)) select.value = service;
  });
}

const MESSAGES = {
  name: "Please add your name.",
  phoneMissing: "We'll need a number to ring you back on.",
  phoneShort: "That number looks a digit short. Mind checking it?",
  email: "That email doesn't look quite right.",
  suburb: "Which suburb is the job in?",
  photoBig: "That photo's a bit big. Try a smaller one, or text it to 0428 652 356.",
  photoType: "That file won't open for us. A phone photo (JPG or PNG) works best.",
};

function digits(value) {
  return (value || "").replace(/\D/g, "");
}

function validate(form) {
  let ok = true;
  form.querySelectorAll(".err").forEach((node) => {
    node.textContent = "";
    node.hidden = true;
  });

  const name = form.querySelector('[name="name"]');
  const phone = form.querySelector('[name="phone"]');
  const email = form.querySelector('[name="email"]');
  const suburb = form.querySelector('[name="suburb"]');
  const photos = form.querySelector('[name="photos"]');

  const show = (field, message) => {
    ok = false;
    const err = form.querySelector(`[data-for="${field}"]`);
    if (err) {
      err.textContent = message;
      err.hidden = false;
    }
  };

  if (name && !name.value.trim()) show("name", MESSAGES.name);
  if (phone) {
    if (!phone.value.trim()) show("phone", MESSAGES.phoneMissing);
    else if (digits(phone.value).length < 8) show("phone", MESSAGES.phoneShort);
  }
  if (email && email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    show("email", MESSAGES.email);
  }
  if (suburb && !suburb.value.trim()) show("suburb", MESSAGES.suburb);
  if (photos?.files?.length) {
    for (const file of photos.files) {
      const type = (file.type || "").toLowerCase();
      const allowed = ["image/jpeg", "image/png", "image/webp"];
      if (type && !allowed.includes(type)) {
        show("photos", MESSAGES.photoType);
        break;
      }
      if (file.size > 5 * 1024 * 1024) {
        show("photos", MESSAGES.photoBig);
        break;
      }
    }
  }
  return ok;
}

function fieldValue(data, key) {
  const values = data.getAll(key).filter((value) => typeof value === "string" && value.trim());
  return values.join(", ");
}

function mailtoLink(data) {
  const lines = [
    `Name: ${fieldValue(data, "name")}`,
    `Phone: ${fieldValue(data, "phone")}`,
    `Email: ${fieldValue(data, "email") || "-"}`,
    `Suburb: ${fieldValue(data, "suburb")}`,
    `What needs doing: ${fieldValue(data, "service") || "-"}`,
    `Page: ${fieldValue(data, "page")}`,
    "",
    fieldValue(data, "message"),
  ];
  const subject = encodeURIComponent("Free quote from the website");
  const body = encodeURIComponent(lines.join("\n").slice(0, 1800));
  return `mailto:donsoutdoorcleaning2017@gmail.com?subject=${subject}&body=${body}`;
}

function replaceForm(form, html) {
  const note = document.createElement("div");
  note.className = "form-success";
  note.setAttribute("role", "status");
  note.innerHTML = html;
  form.replaceWith(note);
}

forms.forEach((form) => {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (form.querySelector('[name="bot-field"]')?.value) {
      replaceForm(form, "<h3>Got it, thanks.</h3>");
      return;
    }
    if (!validate(form)) return;
    const button = form.querySelector('[type="submit"]');
    const label = button?.textContent;
    if (button) {
      button.disabled = true;
      button.textContent = "Sending...";
    }
    const data = new FormData(form);
    const body = new URLSearchParams();
    for (const [key, value] of data.entries()) {
      if (value instanceof File) continue;
      body.append(key, value);
    }
    let sent = false;
    try {
      const response = await fetch(form.getAttribute("action") || "/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      });
      const type = response.headers.get("content-type") || "";
      sent = response.ok && !type.includes("text/html");
    } catch {
      sent = false;
    }
    if (sent) {
      replaceForm(
        form,
        "<h3>Got it, thanks.</h3><p>Your job's come through to us. We'll be in touch <span class=\"mark\">[CONFIRM: response time]</span> to talk it over. If it's easier, ring or text <a href=\"tel:+61428652356\">0428 652 356</a>.</p>"
      );
      return;
    }
    const mail = mailtoLink(data);
    const photos = form.querySelector('[name="photos"]');
    const photoNote = photos?.files?.length
      ? " Text any photos to 0428 652 356."
      : "";
    if (button) {
      button.disabled = false;
      button.textContent = label;
    }
    replaceForm(
      form,
      `<p>That didn't send, sorry. Ring or text us on <a href="tel:+61428652356">0428 652 356</a>, or <a href="${mail}">email donsoutdoorcleaning2017@gmail.com</a>.${photoNote}</p>`
    );
  });
});
