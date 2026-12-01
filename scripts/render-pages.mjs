import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://ehustle-dev.github.io/dons-outdoor-cleaning";

const gun = readFileSync(join(root, "src/gun.svg"), "utf8")
  .replace(' role="img"', "")
  .replace(/ aria-label="[^"]*"/, "")
  .replace("<svg ", '<svg aria-hidden="true" focusable="false" ');

const phoneIcon = `<svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8.4 3.6h2.1c.4 0 .8.3.9.7l.7 3a1 1 0 0 1-.5 1.1l-1.6.8a11.6 11.6 0 0 0 5.8 5.8l.8-1.6a1 1 0 0 1 1.1-.5l3 .7c.4.1.7.5.7.9v2.1c0 1.2-1 2.1-2.2 2A15.4 15.4 0 0 1 4.4 5.8c-.1-1.2.8-2.2 2-2.2Z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const arrowIcon = `<svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const FORM_ACTION = "#";

const ld = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "Don's Outdoor Cleaning",
  legalName: "DLSL Pty Ltd",
  telephone: "+61428652356",
  email: "donsoutdoorcleaning2017@gmail.com",
  url: `${SITE}/`,
  address: { "@type": "PostalAddress", addressLocality: "Killarney Vale", addressRegion: "NSW", addressCountry: "AU" },
  areaServed: ["Central Coast NSW", "Newcastle", "Northern Sydney"],
  openingHours: "Mo-Su 07:00-17:00",
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Services",
    itemListElement: [
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Pressure cleaning" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Exterior mould removal" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "House soft washing" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Concrete colour and clear sealing" } },
      { "@type": "Offer", itemOffered: { "@type": "Service", name: "Epoxy flooring" } },
    ],
  },
});

const SURFACES = [
  { key: "driveway", name: "Driveways & paths", svc: "Pressure cleaning", line: "Black, slippery or marked with tyres and oil.", href: "pressure-cleaning/", aria: "Driveways & paths: pressure cleaning" },
  { key: "mould", name: "Walls & render", svc: "Mould removal", line: "Green on the shady side, black under the eaves.", href: "mould-removal/", aria: "Walls & render: mould removal" },
  { key: "soft-wash", name: "House exterior", svc: "House soft wash", line: "Grey film, cobwebs and grime from the gutters down.", href: "house-soft-wash/", aria: "House exterior: house soft wash" },
  { key: "sealing", name: "Patios & concrete", svc: "Colour and clear sealing", line: "Faded, dull, the stones gone grey.", href: "concrete-sealing/", aria: "Patios & concrete: colour and clear sealing" },
  { key: "epoxy", name: "Garage floors", svc: "Epoxy flooring", line: "Dusty, cracked or soaking up every drip.", href: "epoxy-floors/", aria: "Garage floors: epoxy flooring" },
];

const NAV_SURFACES = [
  { name: "Driveways & paths", svc: "Pressure cleaning", href: "pressure-cleaning/" },
  { name: "Walls & render", svc: "Mould removal", href: "mould-removal/" },
  { name: "House exterior", svc: "House soft wash", href: "house-soft-wash/" },
  { name: "Patios & concrete", svc: "Colour and clear sealing", href: "concrete-sealing/" },
  { name: "Garage floors", svc: "Epoxy flooring", href: "epoxy-floors/" },
];

const CHIPS = [
  ["Driveway/paths", "driveway"],
  ["Walls/mould", "mould"],
  ["House wash", "soft-wash"],
  ["Sealing", "sealing"],
  ["Epoxy floor", "epoxy"],
  ["Maintenance", "maintenance"],
  ["Not sure", "not-sure"],
];

function srcset(prefix, base, widths) {
  return widths.map((w) => `${prefix}${base}-${w}w.webp ${w}w`).join(", ");
}

function picture({ prefix, base, widths, width, height, alt, eager, mobile, sizes }) {
  const loading = eager ? ' loading="eager" fetchpriority="high"' : ' loading="lazy"';
  const mob = mobile
    ? `<source media="(max-width: 860px)" type="image/webp" srcset="${srcset(prefix, mobile.base, mobile.widths)}" sizes="100vw"><source media="(max-width: 860px)" srcset="${prefix}${mobile.base}.jpg">`
    : "";
  return `<picture>${mob}<source type="image/webp" srcset="${srcset(prefix, base, widths)}" sizes="${sizes || "100vw"}"><img src="${prefix}${base}.jpg" alt="${alt}" width="${width}" height="${height}"${loading} decoding="async"></picture>`;
}

function fieldName() {
  return `<label class="field" data-field="name"><span>Your name <abbr class="req" title="required">*</abbr></span><input type="text" name="name" placeholder="First name is fine" autocomplete="name" required><span class="err" data-for="name"></span></label>`;
}
function fieldPhone() {
  return `<label class="field" data-field="phone"><span>Phone <abbr class="req" title="required">*</abbr></span><input type="tel" name="phone" placeholder="04xx xxx xxx" autocomplete="tel" inputmode="tel" required><span class="hint">So we can ring or text you back</span><span class="err" data-for="phone"></span></label>`;
}
function fieldSuburb() {
  return `<label class="field" data-field="suburb"><span>Suburb <abbr class="req" title="required">*</abbr></span><input type="text" name="suburb" placeholder="e.g. Killarney Vale" autocomplete="address-level2" required><span class="hint">Where the job is</span><span class="err" data-for="suburb"></span></label>`;
}
function fieldEmail() {
  return `<label class="field" data-field="email"><span>Email (optional)</span><input type="email" name="email" placeholder="you@example.com" autocomplete="email"><span class="err" data-for="email"></span></label>`;
}
function fieldMessage() {
  return `<label class="field" data-field="message"><span>Tell us about the job</span><textarea name="message" placeholder="Roughly how big, what's on it, and anything we should know. Steep driveway, dog in the yard, that sort of thing."></textarea></label>`;
}
function fieldPhotos() {
  return `<label class="field" data-field="photos"><span>Add photos (optional)</span><input type="file" name="photos" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" multiple><span class="hint">A wide shot and a close-up work best.</span><span class="err" data-for="photos"></span></label>`;
}
function chips(selected) {
  const boxes = CHIPS.map(([label, value]) => `<label class="chip"><input type="checkbox" name="service" value="${value}"${selected === value ? " checked" : ""}><span>${label}</span></label>`).join("");
  return `<fieldset class="chips"><legend>What needs doing?</legend>${boxes}<span class="hint">Pick as many as you like</span></fieldset>`;
}

function form(opts) {
  const fields = [];
  if (opts.photosFirst) fields.push(fieldPhotos());
  if (opts.suburbFirst) fields.push(fieldSuburb());
  fields.push(fieldName(), fieldPhone());
  if (!opts.suburbFirst) fields.push(fieldSuburb());
  fields.push(chips(opts.selected || ""));
  let extra = "";
  if (opts.full) fields.push(fieldEmail(), fieldMessage(), fieldPhotos());
  if (opts.disclosure) extra = `<details class="more"><summary>More details (email, message, photos)</summary>${fieldEmail()}${fieldMessage()}${fieldPhotos()}</details>`;
  const under = opts.note || (opts.full || opts.disclosure
    ? "Free quote, no pressure. Well, only the good kind. We'll get back to you."
    : "Free, no obligation.");
  return `<form class="quote-form card${opts.hero ? " hero__form" : ""}" id="${opts.id || "hero-form"}" name="contact" method="POST" action="${FORM_ACTION}" novalidate>
    <input type="hidden" name="page" value="${opts.page}">
    <p class="hp"><label>Leave this empty <input name="_honey" tabindex="-1" autocomplete="off"></label></p>
    <div class="form-status" hidden></div>
    <div class="form-body">
      <h2>${opts.heading}</h2>
      ${opts.intro ? `<p class="form-intro">${opts.intro}</p>` : ""}
      ${fields.join("")}
      ${extra}
      <div class="form-actions"><button class="btn btn-red" type="submit">${opts.submit || "Get my free quote"}</button></div>
      <p class="form-note">${under}</p>
    </div>
  </form>`;
}

function surfaceIndex(prefix, omit) {
  const skip = new Set([omit].filter(Boolean));
  const rows = SURFACES.filter((s) => !skip.has(s.key)).map((s) => `<li><a href="${prefix}${s.href}" aria-label="${s.aria}"><span class="surfaces__name">${s.name}</span><span class="surfaces__meta"><span class="surfaces__svc">${s.svc}</span><span class="surfaces__line">${s.line}</span></span><span class="surfaces__arrow" aria-hidden="true">${arrowIcon}</span></a></li>`).join("");
  return `<ul class="surfaces">${rows}</ul>`;
}

function steps(h2, items, opts = {}) {
  const lis = items.map(([title, copy]) => `<li><span class="dot" aria-hidden="true"></span><div><h3>${title}</h3><p>${copy}</p></div></li>`).join("");
  const tone = opts.light ? " section--light" : "";
  const list = opts.long ? "steps steps--long" : "steps";
  return `<section class="section section--steps${tone}"><div class="wrap"><h2>${h2}</h2><ol class="${list}" style="--n:${items.length}">${lis}</ol></div></section>`;
}

function faq(h2, items) {
  const rows = items.map(([q, a]) => `<details><summary>${q}<span class="plus" aria-hidden="true"></span></summary><div class="faq-a">${a}</div></details>`).join("");
  return `<section class="section faq"><div class="wrap"><h2>${h2}</h2><div class="faq-list">${rows}</div></div></section>`;
}

function maintain(line, prefix) {
  return `<aside class="maintain"><div class="wrap"><p>${line}</p><a href="${prefix}contact/?service=maintenance">Ask about maintenance →</a></div></aside>`;
}

function sound(h2, items, light = true) {
  const lis = items.map((item) => `<li><span class="sound__mark" aria-hidden="true"></span><span>${item}</span></li>`).join("");
  return `<section class="section sound${light ? " section--light" : ""}"><div class="wrap"><h2>${h2}</h2><ul class="sound__list">${lis}</ul></div></section>`;
}

function suits(good, care, light = true) {
  const list = (items) => `<ul class="ticks">${items.map((item) => `<li><span>${item}</span></li>`).join("")}</ul>`;
  const tone = light ? " section--light suits-band" : "";
  return `<section class="section${tone}"><div class="wrap"><h2>What it suits</h2><div class="suits"><div><h3>Good for</h3>${list(good)}</div><div><h3>Take care with</h3>${list(care)}</div></div></div></section>`;
}

function others(prefix, omit) {
  return `<section class="section section--light"><div class="wrap"><h2>Other surfaces at your place</h2>${surfaceIndex(prefix, omit)}</div></section>`;
}

function quoteBlock(opts) {
  const note = opts.note === false ? "" : `<p class="note note--on-navy">send a photo, it helps heaps</p>`;
  return `<section class="quote-block quote-navy" id="quote"><div class="wrap"><div class="quote-head"><h2>${opts.h2}</h2><div class="gun-plate"><div class="gun">${gun}</div></div></div><div class="quote-grid"><div class="quote-contact"><a class="big-phone big-phone--on-dark" href="tel:0428652356">0428 652 356</a><p>Call or text, 7 days, 7am to 5pm.</p><a class="mail" href="mailto:donsoutdoorcleaning2017@gmail.com">donsoutdoorcleaning2017@gmail.com</a><p>Based in Killarney Vale. Central Coast first, and up to 100 km away.</p><p>If we're halfway down a driveway we mightn't pick up. Leave your name and suburb and we'll ring you back.</p>${note}</div>${form({ prefix: opts.prefix, page: opts.page, heading: "Send the job through", intro: "Fill in what you can. A photo saves us both a lot of back and forth.", selected: opts.selected, submit: "Send for a free quote", full: true, id: "quote-form", note: "Free quote, no pressure. Well, only the good kind. We'll get back to you." })}</div></div></section>`;
}

function hero(opts) {
  const classes = ["hero", "pass", opts.fade ? "hero--fade" : "", opts.centre ? "hero--centre" : ""].filter(Boolean).join(" ");
  const call = opts.call === false ? "" : `<a class="btn-call" href="tel:0428652356">${phoneIcon}<span>Call 0428 652 356</span></a>`;
  return `<section class="${classes}" style="--pass-angle:${opts.angle}"><div class="hero__grid wrap"><div class="hero__copy"><div class="pass__band" aria-hidden="true"></div><div class="hero__text"><h1>${opts.h1}</h1><p class="lead">${opts.lead}</p>${opts.extra || ""}${call}</div></div>${opts.formHtml || ""}</div></section>`;
}

function crumb(prefix, parts) {
  return parts.map((part, i) => {
    if (i === parts.length - 1) return `<span aria-current="page">${part.label}</span>`;
    if (!part.href) return `<span>${part.label}</span>`;
    const href = part.href === "/" ? prefix : `${prefix}${part.href}`;
    return `<a href="${href}">${part.label}</a>`;
  }).join(' <span aria-hidden="true">/</span> ');
}

function header(prefix, current, quoteHref) {
  const cur = (key) => (current === key ? ' aria-current="page"' : "");
  const rows = NAV_SURFACES.map((s) => `<a href="${prefix}${s.href}"><strong>${s.name}</strong><span class="svc">${s.svc}</span></a>`).join("");
  const mob = NAV_SURFACES.map((s) => `<a class="mob-surface" href="${prefix}${s.href}"><strong>${s.name}</strong><span>${s.svc}</span></a>`).join("");
  return `<a class="skip" href="#main">Skip to main content</a>
<header class="site-header"><div class="header-inner">
<a class="logo" href="${prefix}"><picture><source type="image/webp" srcset="${prefix}images/logo/dons-outdoor-cleaning-logo-transparent-h112.webp 136w, ${prefix}images/logo/dons-outdoor-cleaning-logo-transparent-h136.webp 165w, ${prefix}images/logo/dons-outdoor-cleaning-logo-transparent-h272.webp 331w" sizes="(max-width: 1040px) 44px, 56px"><img src="${prefix}images/logo/dons-outdoor-cleaning-logo-transparent-h136.png" alt="Don's Outdoor Cleaning home" width="165" height="136"></picture></a>
<nav class="desk-nav" aria-label="Primary">
<a class="nav-link" href="${prefix}"${cur("home")}>Home</a>
<div class="nav-drop${current === "services" ? " is-current" : ""}"><button class="nav-link" type="button" aria-expanded="false" aria-controls="surfaces-menu"${current === "services" ? ' aria-current="page"' : ""}>Services</button><div class="nav-panel" id="surfaces-menu">${rows}</div></div>
<a class="nav-link" href="${prefix}our-work/"${cur("work")}>Our work</a>
<a class="nav-link" href="${prefix}service-areas/"${cur("areas")}>Service areas</a>
<a class="nav-link" href="${prefix}about/"${cur("about")}>About</a>
<a class="nav-link" href="${prefix}contact/"${cur("contact")}>Contact Us</a>
<a class="nav-phone" href="tel:0428652356" aria-label="Call Don's Outdoor Cleaning on 0428 652 356">${phoneIcon}0428 652 356</a>
<a class="btn btn-navy" href="${quoteHref}">Free quote</a>
</nav>
<div class="header-tools"><a class="call-sq" href="tel:0428652356" aria-label="Call 0428 652 356">${phoneIcon}</a><button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Open menu"><span></span><span></span><span></span></button></div>
</div>
</header>
<nav class="mob-nav" id="site-nav" aria-label="Mobile">${mob}<a class="mob-plain" href="${prefix}our-work/">Our work</a><a class="mob-plain" href="${prefix}">Home</a><a class="mob-plain" href="${prefix}service-areas/">Service areas</a><a class="mob-plain" href="${prefix}about/">About</a><a class="mob-plain" href="${prefix}contact/">Contact Us</a><a class="mob-phone" href="tel:0428652356">${phoneIcon}<span>Call 0428 652 356</span></a></nav>`;
}

function footer(prefix) {
  return `<footer class="site-footer"><div class="wrap">
<img class="footer-logo" src="${prefix}images/logo/dons-outdoor-cleaning-logo-white-plate-h128.png" srcset="${prefix}images/logo/dons-outdoor-cleaning-logo-white-plate-h128.webp" alt="Don's Outdoor Cleaning" width="148" height="128">
<div class="footer-cols">
<div><p class="col-title">Services</p><ul><li><a href="${prefix}pressure-cleaning/">Driveways & paths</a></li><li><a href="${prefix}mould-removal/">Walls & render</a></li><li><a href="${prefix}house-soft-wash/">House exterior</a></li><li><a href="${prefix}concrete-sealing/">Patios & concrete</a></li><li><a href="${prefix}epoxy-floors/">Garage floors</a></li></ul></div>
<div><p class="col-title">Company</p><ul><li><a href="${prefix}">Home</a></li><li><a href="${prefix}our-work/">Our work</a></li><li><a href="${prefix}service-areas/">Service areas</a></li><li><a href="${prefix}about/">About</a></li><li><a href="${prefix}contact/">Contact Us</a></li><li><a href="${prefix}privacy/">Privacy</a></li></ul></div>
<div><p class="col-title">Contact</p><ul><li><a href="tel:0428652356">0428 652 356</a></li><li><a href="mailto:donsoutdoorcleaning2017@gmail.com">donsoutdoorcleaning2017@gmail.com</a></li><li>Call or text, 7 days, 7am to 5pm</li><li>Killarney Vale, Central Coast NSW</li></ul></div>
<div><p class="col-title">Business</p><ul><li>DLSL Pty Ltd trading as Don's Outdoor Cleaning</li><li>ABN 56 627 128 385</li><li>Public liability insured to $20 million</li><li>Dulux accredited for epoxy flake flooring</li></ul></div>
</div>
<p class="footer-bottom">© 2026 Don's Outdoor Cleaning · Website by FreeWeb</p>
</div></footer>`;
}

function doc(opts) {
  const prefix = opts.prefix;
  const canonical = `${SITE}${opts.path}`;
  const quoteHref = opts.quoteTo || "#hero-form";
  const early = opts.baseScript || "";
  return `<!doctype html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${early}<script>document.documentElement.classList.add("js")</script>
<title>${opts.title}</title>
${opts.description ? `<meta name="description" content="${opts.description}">` : ""}
${opts.noindex ? '<meta name="robots" content="noindex">' : ""}
<link rel="canonical" href="${canonical}">
<meta name="theme-color" content="#012556">
<meta property="og:title" content="${opts.title}">
<meta property="og:description" content="${opts.description || ""}">
<meta property="og:type" content="website">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE}/images/social/${opts.og || "og-image-1200x630.jpg"}">
<meta property="og:image:alt" content="${opts.ogAlt || ogHomeAlt}">
<meta property="og:locale" content="en_AU">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${prefix}favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="${prefix}favicon-32.png">
<link rel="icon" type="image/png" sizes="16x16" href="${prefix}favicon-16.png">
<link rel="apple-touch-icon" href="${prefix}apple-touch-icon.png">
<link rel="manifest" href="${prefix}site.webmanifest">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Recursive:CASL,wght@0..1,400..800&display=swap" rel="stylesheet">
<script type="application/ld+json">${ld}</script>
</head>
<body class="${opts.bodyClass || ""}" data-page="${opts.page}">
${header(prefix, opts.nav, quoteHref)}
<main id="main">
${opts.crumb ? `<div class="crumbs-bar"><nav class="crumbs wrap" aria-label="Breadcrumb">${opts.crumb}</nav></div>` : ""}
${opts.main}
</main>
${footer(prefix)}
${opts.hideDock ? "" : `<div class="dock"><a href="tel:0428652356">Call</a><a href="${quoteHref}">Free quote</a></div>`}
<script type="module" src="${prefix}src/main.js"></script>
</body>
</html>
`;
}

function write(rel, html) {
  const file = join(root, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

const homeDriveAlt = "A sloping exposed aggregate driveway mid-clean, with two dark wet stripes running up to a brick house with two garage doors, a metal handrail on the left and a hose across the lawn.";
const courtyardBeforeAlt = "A sunken concrete courtyard mid-clean: the slab is wet and dark with grime, the block retaining walls are stained dark, and a loop of hose lies on the slab in the foreground. Agaves and palms grow above the walls.";
const courtyardAfterAlt = "The same courtyard after cleaning: a pale, even concrete slab, clean block retaining walls, palms and agaves above, and a brick house with a timber deck behind.";
const wallMidAlt = "A retaining wall of sandstone-coloured blocks below a hedge: the left half is dark grey with grime, the right half is clean and golden, and a pressure cleaner wand and hose lie on the lawn in front.";
const ogHomeAlt = "A sloping exposed aggregate driveway mid-clean, with dark wet stripes running up to a brick house with two garage doors.";
const ogWallAlt = "A retaining wall of sandstone-coloured blocks, grey with grime on the left and clean on the right.";
const ogSealAlt = "A stamped concrete driveway colour sealed in terracotta, curving past the lawn to a garage door.";
const ogEpoxyAlt = "A grey and white flake epoxy garage floor running back to a small set of white steps.";
const ogWorkAlt = "A clean concrete courtyard with block retaining walls, palms and a brick house behind.";
const sealBeforeAlt = "A faded salmon-pink stamped concrete driveway with a curved edge, lawn on both sides, a white gate on the left and a garage door behind.";
const sealAfterAlt = "The same stamped driveway after a colour seal, now an even, deeper terracotta, curving past the lawn to the garage door.";
const paleBeforeAlt = "A long concrete driveway with blotchy pink patches, white pebbles along a cream fence on the left, a green wheelie bin, and two-storey units on the right.";
const paleAfterAlt = "The same driveway finished in an even pale grey coat, with the pebbles, the green bin and the units still in place.";
const epoxyBeforeAlt = "A bare concrete garage floor with dark patches and stains, a paint tin on the floor left of centre, metal shelves of stored gear on the left, and the foot of a white stair at the back right.";
const epoxyBaseAlt = "The same garage floor after a smooth grey base coat, with the shelves still along the left wall and white doors at the back.";
const epoxyFinishedAlt = "The finished garage floor: grey and white flake epoxy running back to a small set of white steps.";
const charcoalPatio16x9Alt = "A long shaded patio with a charcoal herringbone-pattern concrete floor beside a brick house, white posts, garden beds and a green bin on the right, and outdoor chairs in the sun beyond.";
const charcoalPatio4x5Alt = "A covered patio with a charcoal herringbone-pattern concrete floor running beside a brick house, garden beds and a green bin on the right, and outdoor chairs in the sun beyond.";
const tiledWetDetailAlt = "Wet sand-coloured tiles just after cleaning, with white tactile strips, a drain grate, and a pressure cleaner wand resting by grey steps with metal handrails.";

function assetPic(prefix, path, widths, w, h, alt, opts = {}) {
  return picture({ prefix, base: `images/${path}`, widths, width: w, height: h, alt, ...opts });
}

function workFrame(prefix, path, tag, ratio, widths, w, h, alt, eager, frameClass = "") {
  const extra = frameClass ? ` ${frameClass}` : "";
  return `<figure class="shot"><div class="frame frame--${ratio}${extra}">${assetPic(prefix, path, widths, w, h, alt, { eager })}</div>${tag ? `<span class="tag">${tag}</span>` : ""}</figure>`;
}

function baSlider(prefix, beforePath, afterPath, widths, w, h, beforeAlt, afterAlt, opts = {}) {
  const sizes = opts.sizes || "(max-width: 680px) 100vw, 680px";
  const before = assetPic(prefix, beforePath, widths, w, h, beforeAlt, { eager: opts.eager, sizes });
  const after = assetPic(prefix, afterPath, widths, w, h, afterAlt, { eager: opts.eager, sizes });
  return `<div class="ba-slider" data-ba-slider style="--pos:50%">
  <div class="ba-slider__frame frame frame--4x5">
    <div class="ba-slider__layer ba-slider__after">${after}</div>
    <div class="ba-slider__layer ba-slider__before">${before}</div>
    <div class="ba-slider__handle" aria-hidden="true"></div>
    <input class="ba-slider__range" type="range" min="0" max="100" value="50" aria-label="Compare before and after">
  </div>
  <div class="ba-slider__tags"><span class="tag">Before</span><span class="tag">After</span></div>
</div>`;
}

function workPairCard(h3, caption, prefix, before, after, ratio, widths, w, h) {
  return `<article class="work-card"><h3>${h3}</h3><div class="ba-pair">${workFrame(prefix, before.path, before.tag, ratio, widths, w, h, before.alt)}${workFrame(prefix, after.path, after.tag, ratio, widths, w, h, after.alt)}</div><p class="caption">${caption}</p></article>`;
}

function workSliderCard(h3, caption, prefix, beforePath, afterPath, widths, w, h, beforeAlt, afterAlt) {
  return `<article class="work-card"><h3>${h3}</h3>${baSlider(prefix, beforePath, afterPath, widths, w, h, beforeAlt, afterAlt)}<p class="caption">${caption}</p></article>`;
}

function workSingle(h3, caption, prefix, path, ratio, widths, w, h, alt, wide) {
  const cls = wide ? "work-card work-card--wide" : "work-card";
  return `<article class="${cls}"><h3>${h3}</h3><figure class="shot"><div class="frame frame--${ratio}">${assetPic(prefix, path, widths, w, h, alt)}</div></figure><p class="caption">${caption}</p></article>`;
}

function epoxySeq(prefix, eagerFirst = false) {
  return `<div class="epoxy-seq">${workFrame(prefix, "photos/epoxy-sequence-1-slab-before-3x2", "Before", "3x2", [2000, 1600, 1200, 800], 2000, 1333, epoxyBeforeAlt, eagerFirst)}${workFrame(prefix, "photos/epoxy-sequence-2-base-coat-3x2", "Base coat", "3x2", [2000, 1600, 1200, 800], 2000, 1333, epoxyBaseAlt, false)}${workFrame(prefix, "photos/epoxy-sequence-3-flake-finished-3x2", "Finished", "3x2", [1200, 800], 1200, 800, epoxyFinishedAlt, false)}</div>`;
}

function ourWork() {
  const p = "../";
  const patioBeforeAlt = "Grimy grey-brown square tiles covered in fallen leaves, with pale tactile strips, a drain grate, concrete steps with metal handrails, and a hose and surface cleaner sitting on the tiles.";
  const patioAfterAlt = "The same tiled area clean and dry in warm sand tones, with white tactile strips, metal handrails beside grey steps, and garden beds behind.";
  const coveredPatioAlt = "A covered patio with an even speckled grey floor in dappled afternoon light, beside red brick walls, a security screen door and a stone step.";
  const paverDriveAlt = "A wide brick-pattern concrete driveway in orange and red tones, running between a two-storey brick house and a neighbour's timber fence, under a cloudy sky.";
  const progressAlt = "A low block retaining wall beside a footpath mid-clean, the far end already brighter, a hose running along the wall, traffic cones on the wet path and a grey building behind.";
  const gallery = `<section class="section"><div class="wrap work-grid">
${workPairCard("Courtyard slab", "Same place, after one visit. A sunken courtyard, slab and block walls, mid-clean and then finished.", p, { path: "before-after/courtyard-slab-before-4x5", tag: "Before", alt: courtyardBeforeAlt }, { path: "before-after/courtyard-slab-after-4x5", tag: "After", alt: courtyardAfterAlt }, "4x5", [1200, 800], 1200, 1500)}
<article class="work-card"><h3>Tiled entry</h3><div class="ba-pair">${workFrame(p, "before-after/tiled-patio-before-4x5", "Before", "4x5", [1600, 1200, 800], 1600, 2000, patioBeforeAlt)}${workFrame(p, "before-after/tiled-patio-after-4x5", "After", "4x5", [1600, 1200, 800], 1600, 2000, patioAfterAlt)}</div><p class="caption">A tiled entry with steps and handrails. Leaves and grime before, clean and dry after.</p><figure class="shot shot--detail"><div class="frame frame--4x5">${assetPic(p, "photos/our-work/tiled-patio-wet-after-detail-4x5", [1600, 1200, 800], 1600, 2000, tiledWetDetailAlt)}</div><figcaption class="caption">The same entry straight after the clean, still wet.</figcaption></figure></article>
${workSliderCard("Stamped colour seal", "A faded stamped concrete driveway, then the same driveway colour sealed in terracotta.", p, "before-after/stamped-driveway-colour-seal-before-4x5", "before-after/stamped-driveway-colour-seal-after-4x5", [680, 600, 540], 680, 850, sealBeforeAlt, sealAfterAlt)}
${workSliderCard("Pale grey driveway coat", "A long concrete driveway with blotchy pink patches, then an even pale grey coat.", p, "before-after/pale-driveway-coat-before-4x5", "before-after/pale-driveway-coat-after-4x5", [1200, 800], 1200, 1500, paleBeforeAlt, paleAfterAlt)}
<article class="work-card work-card--wide"><h3>Epoxy flake garage</h3>${epoxySeq(p)}<p class="note">wipes clean</p><p class="caption">One garage: the bare slab, the base coat, then the finished flake floor.</p></article>
${workSingle("Retaining wall mid-clean", "Halfway along a block retaining wall. Grey on the left, the block's own colour on the right.", p, "photos/pressure-what-comes-off-wall-mid-clean-3x2", "3x2", [1600, 1200, 800], 1600, 1067, wallMidAlt, false)}
${workSingle("Driveway mid-clean", "Mid-clean on an exposed aggregate driveway. The dark stripes are the fresh passes, still wet.", p, "photos/home-clean-pass-driveway-4x5", "4x5", [1600, 1200, 800], 1600, 2000, homeDriveAlt, false)}
<article class="work-card"><h3>Covered patio finishes</h3><div class="ba-pair">${workFrame(p, "photos/our-work/covered-speckled-patio-3x2", "Finished", "3x2", [1200, 800], 1200, 800, coveredPatioAlt, false)}${workFrame(p, "photos/sealing-charcoal-herringbone-patio-4x5", "Finished", "4x5", [640], 640, 800, charcoalPatio4x5Alt, false, "frame--contained")}</div><p class="caption">A covered patio with a speckled grey floor, finished. A charcoal herringbone-pattern patio under a covered area, finished.</p></article>
${workSingle("Brick-pattern driveway", "A brick-pattern concrete driveway between two houses, finished.", p, "photos/our-work/brick-paver-driveway-finished-4x5", "4x5", [1600, 1200, 800], 1600, 2000, paverDriveAlt, false)}
${workSingle("On the job", "On the job: a block retaining wall and footpath halfway through a clean, cones out.", p, "photos/our-work/street-wall-and-path-mid-clean-3x2", "3x2", [2000, 1600, 1200, 800], 2000, 1333, progressAlt, false)}
</div></section>`;
  const main = `
${hero({
  angle: "0deg",
  h1: "Before and after photos from Don's jobs.",
  lead: "Driveways, courtyards, walls, patios and garage floors we've cleaned, sealed or coated, shown as they looked on the day.",
  formHtml: form({ prefix: p, page: "our-work", heading: "Free quote", hero: true }),
})}
${gallery}
${quoteBlock({ prefix: p, page: "our-work", h2: "Got one like these? Send us a photo" })}`;
  write("our-work/index.html", doc({
    prefix: p,
    path: "/our-work/",
    page: "our-work",
    nav: "work",
    bodyClass: "page-our-work",
    title: "Our Work | Don's Outdoor Cleaning, Central Coast",
    description: "Before and after photos from Don's jobs: driveways, courtyards, walls, a colour sealed driveway and an epoxy flake garage floor. Free quotes.",
    og: "og-our-work-1200x630.jpg",
    ogAlt: ogWorkAlt,
    crumb: crumb(p, [{ href: "/", label: "Home" }, { label: "Our work" }]),
    main,
  }));
}

function home() {
  const p = "./";
  const main = `
${hero({
  angle: "-2deg",
  h1: "Outdoor cleaning, sealing and epoxy floors on the Central Coast.",
  lead: "Driveways, houses, patios and garage floors, from one local Killarney Vale business that does the lot.",
  formHtml: form({ prefix: p, page: "home", heading: "Free quote", hero: true }),
})}
<figure class="subject">
  <div class="frame frame--home frame--4x5">${assetPic(p, "photos/home-clean-pass-driveway-4x5", [1600, 1200, 800], 1600, 2000, homeDriveAlt, { eager: true, sizes: "(max-width: 860px) 100vw, min(42rem, 92vw)" })}</div>
  <figcaption class="caption wrap">Don's job, mid-clean. Each dark stripe is a fresh pass on an exposed aggregate driveway.</figcaption>
</figure>
<section class="section"><div class="wrap"><h2>What needs doing at your place?</h2>${surfaceIndex(p)}<p class="more-link"><a href="${p}contact/?service=not-sure">Not sure? Send a photo →</a></p></div></section>
<section class="section section--light"><div class="wrap wall wall--ba"><div><h2>Same place, after one visit.</h2><div class="prose"><p>A sunken courtyard, slab and retaining walls. On the left it's mid-clean and still wet. On the right it's dry and done, and the concrete is back to its own colour.</p><p class="more-link"><a href="${p}our-work/">See more before and afters →</a></p></div></div><div class="ba-pair">${workFrame(p, "before-after/courtyard-slab-before-4x5", "Before", "4x5", [1200, 800], 1200, 1500, courtyardBeforeAlt)}${workFrame(p, "before-after/courtyard-slab-after-4x5", "After", "4x5", [1200, 800], 1200, 1500, courtyardAfterAlt)}</div><p class="caption wrap">Don's job. Before: mid-clean. After: finished.</p></div></section>
<section class="section"><div class="wrap split split--flip"><div class="prose"><h2>One local business, start to finish</h2><p>Don's Outdoor Cleaning is locally owned and based in Killarney Vale, right in the middle of the Coast. We do the clean and the finish that protects it, so the driveway we pressure clean can be sealed by the same people, with no handing you between trades.</p><p>We move the pot plants, cover what needs covering, and leave your garden the way we found it.</p><p class="signoff">Don</p><p class="more-link"><a href="${p}about/">More about us →</a></p></div><ul class="statements"><li>Locally owned</li><li>Free quotes</li><li>7 days, 7am to 5pm</li><li>Based in Killarney Vale</li><li>$20 million public liability</li><li>Dulux accredited for epoxy flake floors</li></ul></div></section>
<div class="hose-run"><div class="hose-run__body">
${steps("How a job goes", [
  ["Send a photo or call.", "Ring, text or use the form. A couple of photos and your suburb is usually enough to start."],
  ["Free quote.", "You get a price for exactly what's included, clean only or clean and seal, before anything is booked."],
  ["Book a dry day.", "Cleaning, sealing and epoxy all depend on the weather, so we pick a day with a decent forecast."],
  ["The job.", "Plants and furniture get covered or moved, then the clean, then the seal or coat if it's quoted."],
  ["Walk-through.", "We look at it together and tell you how long to keep off it and how to keep it looking good."],
])}
${maintain("The Coast grows mould and black film back, and a regular clean keeps it in check.", p)}
<section class="section"><div class="wrap areas-line"><h2>Where the jobs are</h2><div class="area-grid"><a href="${p}service-areas/#central-coast"><strong>Central Coast</strong></a><a href="${p}service-areas/#newcastle"><strong>Newcastle</strong></a><a href="${p}service-areas/#northern-sydney"><strong>Northern Sydney</strong></a></div><p class="prose">Based in Killarney Vale, travelling up to 100 km. <a href="${p}service-areas/">See every suburb →</a></p></div></section>
${faq("Good questions", [
  ["Do you give free quotes?", "<p>Yes. Send us a few photos and your suburb, or give us a ring, and we'll give you a free quote. No obligation.</p>"],
  ["What areas do you cover?", `<p>The Central Coast first. We're based in Killarney Vale and travel up to 100 km, which takes in Newcastle and Northern Sydney. The full list is on the <a href="${p}service-areas/">service areas page</a>.</p>`],
  ["Will it damage my property?", "<p>Not if the pressure suits the surface. Concrete and brick can take a lot more than render, paint or soft pavers, and we set up for what's there. Plants and furniture get moved or covered first.</p>"],
  ["How do I book?", '<p>Call or text <a href="tel:0428652356">0428 652 356</a>, 7 days, 7am to 5pm, or send the form below with a photo of the job.</p>'],
])}
</div>
${quoteBlock({ prefix: p, page: "home", h2: "Let's take a look at the job" })}
</div>`;
  write("index.html", doc({
    prefix: p,
    path: "/",
    page: "home",
    nav: "home",
    bodyClass: "page-home",
    title: "Pressure Cleaning Central Coast | Don's Outdoor Cleaning",
    description: "Pressure cleaning, house soft washing, mould removal, sealing and epoxy floors from Killarney Vale. Central Coast NSW, 7 days, 7am to 5pm. Free quotes.",
    ogAlt: ogHomeAlt,
    main,
  }));
}

function pressure() {
  const p = "../";
  const main = `
${hero({
  angle: "0deg",
  h1: "Driveway and pressure cleaning on the Central Coast.",
  lead: "We lift tyre marks, black algae and that slippery green film off concrete driveways, paths, pavers and brick.",
  formHtml: form({ prefix: p, page: "pressure-cleaning", heading: "Free quote for your driveway", selected: "driveway", hero: true }),
})}
<section class="section"><div class="wrap comes-grid"><div><h2>What comes off</h2><p>Most of what makes a driveway look old is sitting on top of it. This is what a high pressure clean usually shifts.</p><ul class="comes"><li><h3>Tyre marks.</h3><p>The black arcs where cars turn in mostly lift, though old, baked-in marks can leave a shadow.</p></li><li><h3>Black algae.</h3><p>The dark film that goes slippery in the rain lives in the top of the concrete, and a proper clean brings the grey back.</p></li><li><h3>Moss in the joints.</h3><p>The green between pavers and in control joints comes out, and you can see the lines in your paving again.</p></li><li><h3>Dirt and leaf stains.</h3><p>Mud splash, gum leaf tannin and general grime come off, and the surface dries back to its real colour.</p></li></ul><p class="prose" style="margin-top:16px">Oil is the stubborn one. Some stains come right out, some fade a long way, and we'll tell you which yours is before we quote.</p></div><figure class="shot bleed-r"><div class="frame frame--3x2">${assetPic(p, "photos/pressure-what-comes-off-wall-mid-clean-3x2", [1600, 1200, 800], 1600, 1067, wallMidAlt, { eager: true, sizes: "(max-width: 860px) 100vw, 58vw" })}</div><figcaption class="caption">Don's job, halfway along a block retaining wall. Grey on the left, the block's own colour on the right.</figcaption></figure></div></section>
${sound("Sound like your driveway?", ["Black and slippery after winter", "Tyre marks where the car turns in", "Oil drips under where you park", "Green in the shade by the fence", "Moss and weeds in the joints", "Leaf stain from the tree out front", "Grey and tired, and you're selling soon", "Paths you're nervous walking on in the rain"])}
<div class="hose-run"><div class="hose-run__body">
${steps("How we do it", [
  ["Clear and cover.", "Cars out, bins and pot plants moved, door seals and garden edges protected."],
  ["Pre-treat the worst.", "Oil, algae and heavy black spots get treated first so the clean does more."],
  ["One pass at a time.", "The wand leaves a clean line behind it, so you watch the old colour come back, then everything gets rinsed and the edges tidied."],
])}
${suits(
  ["Concrete driveways", "Front paths and side passages", "Patios and entertaining areas", "Pavers", "Brick paving and steps", "Brickwork"],
  ["Render and painted walls (see <a href=\"" + p + "house-soft-wash/\">House exterior</a> and <a href=\"" + p + "mould-removal/\">Walls & render</a>)", "Soft, old or crumbling pavers", "Sandstone"],
)}
${maintain("A driveway under trees goes green again, and a regular clean is a quicker job than a big one.", p)}
${faq("Driveway questions", [
  ["Will pressure cleaning damage my driveway?", "<p>Plain concrete and brick handle it well. Exposed aggregate, old pavers and anything already crumbling get a lower setting and a closer look first. If a surface is too far gone, we'll say so before we start.</p>"],
  ["Will the oil stains come out?", "<p>Fresh ones often do. Old ones that have soaked in usually fade rather than vanish. Send a photo and we'll give you a straight answer.</p>"],
  ["Can't I just hire a pressure washer?", "<p>You can. The usual trouble is stripes and wand marks from holding it too close, and etching soft surfaces. A commercial machine with a surface cleaner gives an even finish over a big driveway.</p>"],
  ["How long does a driveway take, and when can I drive on it?", "<p>Concrete is usually dry enough to walk on soon after, depending on sun and shade. We'll give you a sense of the job when we see it.</p>"],
  ["Should I seal it afterwards?", `<p>If you want it to stay looking good, it's worth thinking about. Sealing straight after a clean locks the colour in. <a href="${p}concrete-sealing/">More on sealing →</a></p>`],
])}
${others(p, "driveway")}
</div>
${quoteBlock({ prefix: p, page: "pressure-cleaning", h2: "Let's get the black off your driveway", selected: "driveway" })}
</div>`;
  write("pressure-cleaning/index.html", doc({
    prefix: p,
    path: "/pressure-cleaning/",
    page: "pressure-cleaning",
    nav: "services",
    bodyClass: "page-pressure",
    title: "Driveway Pressure Cleaning Central Coast | Don's",
    description: "Driveway and path pressure cleaning on the Central Coast. Tyre marks, black algae and moss off concrete, pavers and brick. Free quotes, 7 days.",
    og: "og-pressure-cleaning-1200x630.jpg",
    ogAlt: ogWallAlt,
    crumb: crumb(p, [{ href: "/", label: "Home" }, { label: "Services" }, { label: "Driveways & paths" }]),
    main,
  }));
}

function mould() {
  const p = "../";
  const main = `
${hero({
  angle: "2deg",
  fade: true,
  h1: "Exterior mould removal on the Central Coast.",
  lead: "We get the black and green off render, painted brick and eaves without taking your paint with it.",
  formHtml: form({ prefix: p, page: "mould-removal", heading: "Send a photo of the wall", selected: "mould", photosFirst: true, hero: true }),
})}
<section class="section"><div class="wrap"><div class="prose"><h2>Why it comes back on the Coast</h2><p>Mould and algae love three things, and the Coast hands out all three. Humid air off the ocean and the lakes. Shade from the house next door, the fence or the tree you'd never cut down. And damp that sits on a south-facing wall for days after rain.</p><p>Salt air doesn't help either. It leaves a film on render and paint that holds moisture, and a wall that stays damp grows something.</p><p>So it comes back. How fast depends on your wall: a sunny, breezy one can stay clean for a long while, a shaded one by the lake much sooner. Cleaning it before it gets a hold is easier on the paint and on your wallet.</p><p>Every wall is different, so the quickest way to a straight answer is a photo. Take one from a few steps back and one up close, and send them through.</p><p class="more-link"><a href="#hero-form">Send a photo of the wall →</a></p></div></div></section>
${sound("Sound like your walls?", ["Black spots spreading on the south side", "Green streaks under the eaves", "The wall behind the hot water system", "Grey film on painted brick", "Mould on the retaining wall by the drive", "It came back after you scrubbed it", "The house is going on the market", "The paint's fine, the wall just looks dirty"])}
<div class="hose-run"><div class="hose-run__body">
${steps("How we do it", [
  ["Check the wall.", "We look at the paint and render first. If it's flaking or chalky, we tell you before we touch it."],
  ["Treat the growth.", "The mould gets treated so it lets go of the surface."],
  ["Clean it off gently.", "Render and paint get a lighter touch than a driveway, then the wall and the garden bed below get rinsed."],
])}
${suits(
  ["Rendered walls", "Painted brick", "Bare brick and block", "Under the eaves", "Retaining and garden walls", "Fences"],
  ["Flaking or chalky paint", "Timber cladding", "Sandstone"],
)}
${maintain("Shaded walls on the Coast grow it back, and a regular treat keeps it in check.", p)}
${faq("Mould questions", [
  ["Will it damage my render or paint?", "<p>Not if it's done gently. High pressure on render can strip paint and leave marks, which is why we check the wall first and keep the pressure down. If the paint is already failing, we'll tell you.</p>"],
  ["How long until the mould comes back?", "<p>It depends on shade and airflow. Sunny walls stay clean much longer than a damp south side.</p>"],
  ["Is it safe for my plants and pets?", "<p>We rinse the garden beds and ask you to keep pets inside while we work.</p>"],
  ["Is this the same as a house wash?", `<p>Not quite. Mould removal goes after the black and green patches on a wall. A house soft wash cleans the whole outside of the house. Plenty of jobs end up being both. <a href="${p}house-soft-wash/">More on house soft washing →</a></p>`],
  ["Can you do two-storey walls?", "<p>Send a photo that shows how high the wall is. We'll tell you if we can reach it safely.</p>"],
  ["Do I need to be home?", "<p>Not always. We'll need access to the walls and an outside tap.</p>"],
])}
${others(p, "mould")}
</div>
${quoteBlock({ prefix: p, page: "mould-removal", h2: "Send us a photo of the wall", selected: "mould", note: false })}
</div>`;
  write("mould-removal/index.html", doc({
    prefix: p,
    path: "/mould-removal/",
    page: "mould-removal",
    nav: "services",
    bodyClass: "page-mould",
    title: "Exterior Mould Removal Central Coast | Don's",
    description: "Exterior mould removal on the Central Coast. Black and green growth off render, painted brick and eaves, without stripping the paint. Free quotes.",
    og: "og-image-1200x630.jpg",
    ogAlt: ogHomeAlt,
    crumb: crumb(p, [{ href: "/", label: "Home" }, { label: "Services" }, { label: "Walls & render" }]),
    main,
  }));
}

function softWash() {
  const p = "../";
  const main = `
${hero({
  angle: "1deg",
  fade: true,
  h1: "House soft washing on the Central Coast.",
  lead: "We wash the outside walls of your house at low pressure, so the grime, cobwebs and grey film come off and the paint stays on.",
  formHtml: form({ prefix: p, page: "house-soft-wash", heading: "Free quote for your house wash", selected: "soft-wash", hero: true }),
})}
<section class="section"><div class="wrap split"><div class="prose"><h2>Soft, not blasted</h2><p>A house isn't a driveway. Paint, render, window seals and flyscreens don't like a high pressure jet, so a soft wash puts the cleaning wash on at low pressure, lets it do the work, then rinses it off gently. The grime comes off and the paint stays on.</p><p>It's for the outside walls of the house: render, brick, painted walls and cladding, the cobwebs under the eaves, and the grey and green film that builds up on the Coast. If one wall is black with mould, we'll treat that patch properly while we're there.</p><p>It is not roof cleaning. We wash the walls, eaves and windows, and we don't do roofs.</p></div><figure class="shot"><div class="frame frame--soft-wash">${assetPic(p, "photos/soft-wash-wall-mid-clean-3x2", [1600, 1200, 800], 1600, 1067, wallMidAlt, { eager: true, sizes: "(max-width: 860px) 100vw, 46vw", mobile: { base: "images/photos/soft-wash-wall-mid-clean-mobile-4x5", widths: [1200, 960, 640] } })}</div><figcaption class="caption">Don's job: a block retaining wall halfway through a clean, grey on the left and clean on the right. It's a garden wall, not a house wash, and it shows the difference one clean makes.</figcaption></figure></div></section>
${sound("Sound like your house?", ["Grey film over the paint", "Cobwebs and spider marks under the eaves", "Green streaks down the shady side", "Dirt splash along the bottom of the walls", "Salt haze on the side facing the water", "Dusty window frames and flyscreens", "Selling soon, or the house is going on the market", "You'd rather wash it than paint it"])}
<div class="hose-run"><div class="hose-run__body">
${steps("How we do it", [
  ["Close up and cover.", "Windows shut, plants rinsed down or covered, and outdoor furniture moved off the walls."],
  ["Wash on, low pressure.", "The cleaning wash goes on from the bottom up and is left to do its work."],
  ["Rinse from the top.", "Everything gets rinsed off from the eaves down at low pressure, then the garden beds and paths get a final rinse."],
])}
${suits(
  ["Rendered and painted homes", "Brick and brick veneer", "Weatherboard and fibre cement cladding", "Eaves and soffits", "Fascias and window frames", "Garage doors and front doors"],
  ["Flaking or chalky paint (we'll tell you before we start)", "Timber with a failing stain or oil finish", "Windows with old or broken seals"],
)}
${maintain("Salt air and shade put the film back on a Coast house, so a wash every so often keeps it from building up.", p)}
${faq("House wash questions", [
  ["What's a soft wash?", "<p>It's washing a house with a cleaning solution at low pressure, then rinsing it off gently, instead of blasting it with a high pressure jet. The wash does the cleaning, so the paint and render aren't put through a beating.</p>"],
  ["Will it damage my paint or render?", "<p>Sound paint and render handle a soft wash well. If the paint is already flaking or chalky, some may come off whatever method is used, so we look first and tell you before we start.</p>"],
  ["Is it safe for my garden and pets?", "<p>We rinse the garden beds before and after, and ask you to keep pets inside while we work.</p>"],
  ["How long does a house take?", "<p>It depends on the size of the house and how dirty it is. Send a photo of each side and we'll give you an idea with the quote.</p>"],
  ["Is a house wash the same as mould removal?", `<p>Not quite. A house wash cleans the whole outside. Mould removal goes after the black and green patches that have set in. Plenty of jobs are both, and we'll quote them together. <a href="${p}mould-removal/">More on mould removal →</a></p>`],
])}
${others(p, "soft-wash")}
</div>
${quoteBlock({ prefix: p, page: "house-soft-wash", h2: "Let's give the house a wash", selected: "soft-wash" })}
</div>`;
  write("house-soft-wash/index.html", doc({
    prefix: p,
    path: "/house-soft-wash/",
    page: "house-soft-wash",
    nav: "services",
    bodyClass: "page-soft-wash",
    title: "House Soft Wash Central Coast | Don's Outdoor Cleaning",
    description: "House soft washing on the Central Coast. Low pressure and the right wash for render, brick and cladding, so the grime goes and the paint stays.",
    og: "og-house-soft-wash-1200x630.jpg",
    ogAlt: ogWallAlt,
    crumb: crumb(p, [{ href: "/", label: "Home" }, { label: "Services" }, { label: "House exterior" }]),
    main,
  }));
}

function sealing() {
  const p = "../";
  const main = `
${hero({
  angle: "-1deg",
  h1: "Clear and colour concrete sealing on the Central Coast.",
  lead: "We clean your driveway, path or patio properly first, then seal it so stains sit on top instead of soaking in.",
  formHtml: form({ prefix: p, page: "concrete-sealing", heading: "Free quote for your patio", selected: "sealing", hero: true }),
})}
<section class="section"><div class="wrap"><div class="ba-slider-wrap">${baSlider(p, "before-after/stamped-driveway-colour-seal-before-4x5", "before-after/stamped-driveway-colour-seal-after-4x5", [680, 600, 540], 680, 850, sealBeforeAlt, sealAfterAlt, { eager: true })}</div><p class="caption">Don's job: a stamped concrete driveway, faded before, then colour sealed in terracotta.</p></div></section>
<section class="section section--light"><div class="wrap"><h2>Clear or colour?</h2><p class="prose">Clear if you like the colour, tinted if it's faded. Here's how to pick.</p><div class="two-col"><div><h3>Clear sealer</h3><ul><li>Keeps the colour you've already got</li><li>Brings up the stones in exposed aggregate</li><li>Best when the concrete's in decent nick and just needs protecting</li></ul></div><div><h3>Colour sealer</h3><ul><li>Brings back faded or patchy coloured concrete</li><li>Evens out the look of an old slab</li><li>A tint where the sun has washed the colour out</li></ul></div></div><p class="prose" style="margin-top:22px">Either way, a seal wears with sun and car traffic, so it needs doing again from time to time, depending on the product and how much sun the concrete gets.</p></div></section>
<figure class="shot shot--contained"><div class="frame frame--16x9">${assetPic(p, "photos/sealing-charcoal-herringbone-patio-16x9", [640], 640, 360, charcoalPatio16x9Alt)}</div><figcaption class="caption">Don's job: a charcoal herringbone-pattern patio under a covered area, finished.</figcaption></figure>
${sound("Sound like your concrete?", ["Colour's faded to a dull grey", "Exposed aggregate has lost its shine", "Patchy where the old sealer's worn off", "Coloured driveway gone pale in the sun", "Stains soak straight in", "Water sits in the surface instead of beading", "You've just had it cleaned and want it to stay that way", "The patio looks tired next to the new outdoor setting"])}
<div class="hose-run"><div class="hose-run__body">
${steps("How we do it", [
  ["Clean it properly.", "A full pressure clean first, because sealing over dirt just locks the dirt in."],
  ["Let it dry.", "Sealer needs a dry slab, so we give it time and watch the forecast."],
  ["Seal it.", "Clear or colour goes on in even coats, then you keep off it until it's cured."],
])}
${suits(
  ["Exposed aggregate driveways and paths", "Plain concrete driveways", "Coloured concrete that's faded", "Patios and alfresco areas"],
  ["New concrete that hasn't finished curing", "Slabs that stay damp", "Concrete sealed before with an unknown product"],
)}
${maintain("A seal doesn't last forever in Coast sun, and a clean and reseal keeps the colour in.", p)}
${faq("Sealing questions", [
  ["Is sealing worth it?", "<p>If you want the clean to last, yes. Sealer helps stains and water sit on top instead of soaking in, and colour seal brings faded concrete back.</p>"],
  ["How long does sealer last?", "<p>It depends on the product, the traffic and the sun.</p>"],
  ["When can I walk and drive on it?", "<p>We'll tell you on the day, and it's worth parking on the street overnight.</p>"],
  ["Will it be slippery?", "<p>Some sealers can be slick when wet.</p>"],
  ["What if it rains?", "<p>Sealer needs a dry slab and a dry forecast, so if rain's coming we move the day.</p>"],
])}
${others(p, "sealing")}
</div>
${quoteBlock({ prefix: p, page: "concrete-sealing", h2: "Let's bring the colour back", selected: "sealing" })}
</div>`;
  write("concrete-sealing/index.html", doc({
    prefix: p,
    path: "/concrete-sealing/",
    page: "concrete-sealing",
    nav: "services",
    bodyClass: "page-sealing",
    title: "Concrete Sealing Central Coast, Clear & Colour | Don's",
    description: "Clear and colour concrete sealing on the Central Coast. We clean first, then seal driveways, paths and exposed aggregate. Free local quotes.",
    og: "og-concrete-sealing-1200x630.jpg",
    ogAlt: ogSealAlt,
    crumb: crumb(p, [{ href: "/", label: "Home" }, { label: "Services" }, { label: "Patios & concrete" }]),
    main,
  }));
}

function epoxy() {
  const p = "../";
  const main = `
${hero({
  angle: "0deg",
  h1: "Epoxy garage floors on the Central Coast.",
  lead: "We're Dulux accredited for epoxy flake floors, and we prep the slab properly so it wipes clean instead of soaking up every oil drip.",
  formHtml: form({ prefix: p, page: "epoxy-floors", heading: "Free quote for your garage", selected: "epoxy", hero: true }),
})}
<section class="section section--snug"><div class="wrap layers-grid">
<figure class="epoxy-layers">
<img class="epoxy-layers__diagram" src="${p}images/generated/epoxy-layer-stack-GENERATED.svg" width="640" height="284" alt="Cut-away diagram of a typical epoxy floor, from the concrete slab up through prep, base coat, flake and top coat." loading="lazy" decoding="async">
<ol class="epoxy-layers__labels">
<li>concrete slab</li>
<li>prep</li>
<li>base coat</li>
<li>flake</li>
<li>top coat</li>
</ol>
<p class="caption">A typical flake system.</p>
</figure>
<div>
<h2>Prep is the job</h2>
<div class="prose"><p>Most epoxy floors that fail, fail because of the prep, not the epoxy. Oil in the concrete, old paint and a smooth, sealed surface all stop it gripping. Getting the slab right is most of the work and most of what changes the price, which is why we like to see the floor before we quote.</p><p>Moisture matters too. Concrete that draws damp up from below can push a coating off. We check the slab before we start, and if it's too damp, we'll tell you rather than coat it anyway.</p><p>Then it needs time. Epoxy cures in stages: light foot traffic first, then the car a while later. Plan on having the garage empty for the whole job.</p><p>Dulux accredited for epoxy flake flooring.</p></div>
</div>
</div></section>
<section class="section section--light section--snug"><div class="wrap">${epoxySeq(p, true)}<p class="note">wipes clean</p><p class="caption">Don's job: one garage, from bare slab to base coat to finished flake floor.</p></div></section>
${sound("Sound like your garage?", ["Grey dust on everything", "Oil stain under the car", "Hairline cracks across the slab", "Old paint peeling off in patches", "Hard to sweep, never looks clean", "You've turned it into a gym or workshop", "Tyre marks where the car sits", "It's the first thing you see from the street"], false)}
<div class="hose-run"><div class="hose-run__body">
${steps("How we do it", [
  ["Prep the slab.", "Oil out, cracks filled, and the surface opened up so the coating can grip."],
  ["Base coat and flake.", "The base coat goes down, then the flake is broadcast over it."],
  ["Top coat and cure.", "A clear top coat seals it in, then it's left alone to cure."],
], { light: true })}
${suits(
  ["Single and double garages"],
  ["Outdoor slabs in full sun", "Slabs with rising damp", "Floors with large cracks or movement", "Floors with an old coating still on"],
  false
)}
${maintain("An epoxy floor needs a sweep and a mop, not a pressure clean, so ask us what keeps it looking new.", p)}
${faq("Epoxy questions", [
  ["How much does an epoxy garage floor cost?", "<p>It depends on the size of the garage, the state of the slab and the finish you pick. Prep makes the biggest difference. Send us a photo and the rough size for a free quote.</p>"],
  ["What finishes can I choose?", "<p>Flake is what we do, and we're Dulux accredited for it. It's the speckled finish in the photos above, and it hides dust and small marks well.</p>"],
  ["How long before I can park on it?", "<p>Foot traffic comes first, the car later.</p>"],
  ["Will it peel?", "<p>Peeling usually comes down to prep or damp in the slab, which is why we spend the time on both.</p>"],
  ["Is epoxy slippery?", "<p>A smooth gloss can be slick when wet. Flake adds some grip.</p>"],
])}
${others(p, "epoxy")}
</div>
${quoteBlock({ prefix: p, page: "epoxy-floors", h2: "Let's have a look at the slab", selected: "epoxy" })}
</div>`;
  write("epoxy-floors/index.html", doc({
    prefix: p,
    path: "/epoxy-floors/",
    page: "epoxy-floors",
    nav: "services",
    bodyClass: "page-epoxy",
    title: "Epoxy Garage Floors Central Coast | Don's Outdoor Cleaning",
    description: "Dulux accredited epoxy flake garage floors on the Central Coast. Proper slab prep and a floor that wipes clean. Send a photo for a free quote.",
    og: "og-epoxy-floors-1200x630.jpg",
    ogAlt: ogEpoxyAlt,
    crumb: crumb(p, [{ href: "/", label: "Home" }, { label: "Services" }, { label: "Garage floors" }]),
    main,
  }));
}

function areas() {
  const p = "../";
  const main = `
${hero({
  angle: "1deg",
  h1: "Pressure cleaning and sealing across the Central Coast, Newcastle and Northern Sydney.",
  lead: "We're based in Killarney Vale and work right across the Central Coast, travelling up to 100 km for driveways, houses, patios and garage floors.",
  formHtml: form({ prefix: p, page: "service-areas", heading: "Is my suburb covered?", suburbFirst: true, hero: true }),
})}
<section class="section"><div class="wrap">
<nav class="coast-line" aria-label="Diagram of the three service regions from north to south: Newcastle, the Central Coast, and Northern Sydney.">
<ol class="coast-line__list">
<li class="coast-line__item"><a class="coast-line__link" href="#newcastle"><span class="coast-line__dot" aria-hidden="true"></span><span class="coast-line__name">Newcastle</span></a></li>
<li class="coast-line__item"><a class="coast-line__link" href="#central-coast"><span class="coast-line__dot coast-line__dot--home" aria-hidden="true"></span><span class="coast-line__name">Central Coast</span></a><p class="note coast-line__note">home base</p></li>
<li class="coast-line__item"><a class="coast-line__link" href="#northern-sydney"><span class="coast-line__dot" aria-hidden="true"></span><span class="coast-line__name">Northern Sydney</span></a></li>
</ol>
</nav>
<article class="region" id="central-coast">
<h2>Central Coast</h2>
<p>Home base is Killarney Vale, and the Coast is where most of our jobs are. Pressure cleaning, house soft washing, mould removal, sealing and epoxy, from the peninsula to the lakes.</p>
<p class="suburbs-heading">Suburbs</p>
<ul class="suburbs"><li>Killarney Vale</li><li>Bateau Bay</li><li>Long Jetty</li><li>The Entrance</li><li>The Entrance North</li><li>Berkeley Vale</li><li>Tumbi Umbi</li><li>Shelly Beach</li><li>Toowoon Bay</li><li>Chittaway</li><li>Tuggerah</li><li>Wyong</li><li>Gorokan</li><li>Toukley</li><li>Lake Haven</li><li>Budgewoi</li><li>Lake Munmorah</li><li>Hamlyn Terrace</li><li>Warnervale</li><li>Ourimbah</li><li>Lisarow</li><li>Niagara Park</li><li>Narara</li><li>Wyoming</li><li>Gosford</li><li>East Gosford</li><li>Springfield</li><li>Erina</li><li>Terrigal</li><li>Wamberal</li><li>Forresters Beach</li><li>Avoca Beach</li><li>Kincumber</li><li>Green Point</li><li>Saratoga</li><li>Umina Beach</li><li>Ettalong</li><li>Woy Woy</li><li>Kariong</li></ul>
<p class="closer">Not listed? If it's within about 100 km of Killarney Vale, call and ask.</p>
</article>
<article class="region" id="newcastle">
<h2>Newcastle</h2>
<p>Up the M1 for driveways, house washes, mouldy walls and garage floors in Newcastle, all inside our 100 km.</p>
<p class="suburbs-heading">Suburbs</p>
<ul class="suburbs"><li>Newcastle</li><li>Hamilton</li><li>Merewether</li><li>Adamstown</li><li>Kotara</li><li>Mayfield</li><li>Wallsend</li></ul>
<p class="closer">Not listed? If it's within about 100 km of Killarney Vale, call and ask.</p>
</article>
<article class="region" id="northern-sydney">
<h2>Northern Sydney</h2>
<p>Down the freeway to Hornsby, the upper North Shore and around, inside our 100 km. The same driveway, house wash, mould, sealing and epoxy work we do on the Coast.</p>
<p class="suburbs-heading">Suburbs</p>
<ul class="suburbs"><li>Hornsby</li><li>Asquith</li><li>Mount Colah</li><li>Berowra</li><li>Wahroonga</li><li>Turramurra</li><li>Pymble</li><li>Gordon</li><li>Lindfield</li><li>Roseville</li><li>Chatswood</li><li>Willoughby</li><li>Lane Cove</li><li>North Ryde</li><li>Epping</li><li>Pennant Hills</li><li>Cherrybrook</li></ul>
<p class="closer">Not listed? If it's within about 100 km of Killarney Vale, call and ask.</p>
</article>
</div></section>
${faq("Getting to you", [
  ["Do you charge for travel?", "<p>Tell us the suburb when you get in touch and we'll say how it works for your place.</p>"],
  ["How far do you go?", "<p>Up to 100 km from Killarney Vale. The Central Coast comes first, and that range takes in Newcastle and Northern Sydney. Further than that, ring us and we'll tell you straight.</p>"],
  ["Do you work weekends?", "<p>Yes. We work 7 days, 7am to 5pm.</p>"],
])}
${quoteBlock({ prefix: p, page: "service-areas", h2: "Tell us where the job is" })}`;
  write("service-areas/index.html", doc({
    prefix: p,
    path: "/service-areas/",
    page: "service-areas",
    nav: "areas",
    bodyClass: "page-areas",
    title: "Central Coast, Newcastle & Northern Sydney | Don's",
    description: "Based in Killarney Vale and travelling up to 100 km: the Central Coast first, plus Newcastle and Northern Sydney. Check your suburb.",
    crumb: crumb(p, [{ href: "/", label: "Home" }, { label: "Service areas" }]),
    main,
  }));
}

function about() {
  const p = "../";
  const main = `
${hero({
  angle: "-1deg",
  h1: "A locally owned outdoor cleaning business on the Central Coast.",
  lead: "Don's Outdoor Cleaning cleans, washes and seals driveways, houses, patios and garage floors around the Coast from a base in Killarney Vale.",
  formHtml: form({ prefix: p, page: "about", heading: "Free quote", hero: true }),
})}
<section class="section section--snug"><div class="wrap about-top"><div class="note-card"><p>Thanks for having a look. We're a local business, so the job you book is the job we turn up to do. Send a photo and we'll tell you honestly what it needs.</p><p class="signoff">Don</p></div><div class="story"><h2>The short story</h2><p>Don's Outdoor Cleaning does five jobs that belong together: pressure cleaning, house soft washing, exterior mould removal, concrete colour and clear sealing, and epoxy flake floors. One call covers the clean and the finish that protects it.</p><p>The business belongs to Don, and it's based in Killarney Vale. We work up and down the Coast first, and travel up to 100 km, so Newcastle and Northern Sydney are in reach too. We carry $20 million public liability cover, and we're Dulux accredited for epoxy flake flooring.</p><p>Most jobs start the same way: someone looks at a black driveway or a green wall and wonders if it'll ever come back. More often than you'd think, it does.</p></div></div></section>
<section class="section section--light section--snug"><div class="wrap"><h2>How we look after your place</h2><ul class="approach"><li><h3>Plants and furniture first.</h3><p>Pot plants get moved, garden beds get covered or rinsed, and outdoor furniture goes somewhere dry.</p></li><li><h3>The right pressure for the surface.</h3><p>Concrete gets the full force, render and paint get a gentle touch, and we set up for what's there.</p></li><li><h3>A clear quote.</h3><p>You know what's included, clean only, clean and seal, or the full floor, before anything is booked.</p></li><li><h3>Clean up after.</h3><p>Paths rinsed, edges tidied, and your place left the way we found it, minus the grime.</p></li></ul></div></section>
<div class="hose-run"><div class="hose-run__body">
${steps("From first call to finished", [
  ["Get in touch.", "Call, text or use the form. Photos and a rough size help."],
  ["Free quote.", "A price with the scope spelled out: clean only, clean and seal, or epoxy, plus any prep."],
  ["Book a dry day.", "Cleaning and sealing depend on the weather, and epoxy needs a dry slab and time to cure."],
  ["On the day.", "Plants, furniture and doors protected, mould or oil pre-treated, then the clean at the right pressure for the surface."],
  ["The finish.", "Colour or clear sealer, or the epoxy system, if it's in the quote."],
  ["Walk-through.", "We look at it together and explain dry or cure times and simple aftercare."],
  ["Keeping it clean.", "A return visit when it's due, if you'd like one."],
], { long: true })}
<section class="section section--light"><div class="wrap"><h2>Business details</h2><dl class="defs"><div><dt>Trading name</dt><dd>Don's Outdoor Cleaning</dd></div><div><dt>Business entity</dt><dd>DLSL Pty Ltd</dd></div><div><dt>ABN</dt><dd>56 627 128 385</dd></div><div><dt>Insurance</dt><dd>Public liability, $20 million</dd></div><div><dt>Accreditation</dt><dd>Dulux accredited, epoxy flake flooring</dd></div><div><dt>Based in</dt><dd>Killarney Vale, Central Coast NSW</dd></div><div><dt>Areas</dt><dd>Central Coast first, up to 100 km (including Newcastle and Northern Sydney)</dd></div><div><dt>Hours</dt><dd>7 days, 7am to 5pm</dd></div><div><dt>Phone</dt><dd><a href="tel:0428652356">0428 652 356</a></dd></div><div><dt>Email</dt><dd><a href="mailto:donsoutdoorcleaning2017@gmail.com">donsoutdoorcleaning2017@gmail.com</a></dd></div></dl></div></section>
<section class="section"><div class="wrap reviews"><p class="more-link"><a href="https://hipages.com.au/connect/donsoutdoorcleaning" target="_blank" rel="noopener noreferrer">Read what customers say about us on hipages →</a></p></div></section>
</div>
${quoteBlock({ prefix: p, page: "about", h2: "Let's take a look at the job" })}
</div>`;
  write("about/index.html", doc({
    prefix: p,
    path: "/about/",
    page: "about",
    nav: "about",
    bodyClass: "page-about",
    title: "About Don's Outdoor Cleaning | Locally Owned, Central Coast",
    description: "Locally owned and based in Killarney Vale. How we look after your place, how a job runs, and our business details, ABN and insurance.",
    crumb: crumb(p, [{ href: "/", label: "Home" }, { label: "About" }]),
    main,
  }));
}

function contact() {
  const p = "../";
  const main = `
${hero({
  angle: "0deg",
  h1: "Get a free quote for your driveway, walls, house, patio or garage floor.",
  lead: "Send a few details and a photo if you can, and we'll come back to you with a price.",
  extra: `<a class="big-phone" href="tel:0428652356">0428 652 356</a>`,
  call: false,
  formHtml: form({
    prefix: p,
    page: "contact",
    heading: "Free quote",
    submit: "Send for a free quote",
    disclosure: true,
    hero: true,
    note: "Free quote, no pressure. Well, only the good kind. We'll get back to you.",
  }),
})}
${steps("What happens next", [
  ["You send it.", "The form, a text or a call. Photos help."],
  ["We quote it, free.", "We come back with a price, or arrange a look if the photos aren't enough."],
  ["We book a dry day.", "Once you're happy, we pick a day with a decent forecast."],
])}
<section class="section section--light"><div class="wrap"><h2>What you can ask about</h2>${surfaceIndex(p)}<div class="area-grid area-grid--contact"><p><strong>Central Coast NSW</strong><span>Home base in Killarney Vale, within about 100 km.</span></p><p><strong>Newcastle</strong><span>Up the M1, when we can get there.</span></p><p><strong>Northern Sydney</strong><span>Down the freeway for the same work.</span></p></div><p class="more-link"><a href="${p}service-areas/">See the service areas →</a></p></div></section>
<section class="quote-navy"><div class="wrap"><h2>Other ways to reach us</h2><div class="reach"><div><a href="tel:0428652356">0428 652 356</a><p>Call or text</p></div><div><a href="mailto:donsoutdoorcleaning2017@gmail.com">donsoutdoorcleaning2017@gmail.com</a><p>Email</p></div><div><p style="font-weight:800;font-size:clamp(1.25rem,1rem + 1vw,1.75rem);letter-spacing:-0.02em;color:var(--white)">7am to 5pm</p><p>7 days</p></div></div><p class="reach-note">If we're halfway down a driveway we mightn't pick up. Leave your name and suburb and we'll ring you back.</p></div></section>
${faq("Before you send it", [
  ["What photos should I send?", "<p>One wide shot so we can see the whole area, and one close-up of the worst bit. Phone photos are fine.</p>"],
  ["Is the quote really free?", "<p>Yes. No obligation, and no pressure.</p>"],
  ["What if the weather turns on the day?", "<p>Cleaning can often go ahead in light weather, but sealing and epoxy need a dry slab and a dry forecast. If it's not right, we move the day.</p>"],
])}`;
  write("contact/index.html", doc({
    prefix: p,
    path: "/contact/",
    page: "contact",
    nav: "contact",
    bodyClass: "page-contact",
    title: "Contact Us for a Free Quote | Don's Outdoor Cleaning",
    description: "Call or text 0428 652 356, 7 days, 7am to 5pm, or send a photo for a free quote on pressure cleaning, soft washing, sealing or epoxy floors.",
    crumb: crumb(p, [{ href: "/", label: "Home" }, { label: "Contact Us" }]),
    hideDock: true,
    main,
  }));
}

function privacy() {
  const p = "../";
  const main = `
<section class="plain-strip"><div class="wrap"><h1>How we handle your details</h1></div></section>
<section class="section"><div class="wrap privacy-body">
<p class="lead">This page explains what Don's Outdoor Cleaning does with the name, phone, email, suburb, message and photos you send through our quote forms.</p>
<h2>What you send</h2>
<p>When you use a quote form, or email or text us, we receive the details you choose to give: your name, phone number, email address, suburb, a message about the job, and any photos you attach.</p>
<h2>Why we ask</h2>
<p>We use those details to reply, price the job, and do the work if you go ahead. We don't sell them, and we don't use them for anything else.</p>
<h2>Who sees them</h2>
<p>When you use a quote form, the details you enter are collected so Don can quote the job. Form delivery is being connected separately; you can always call or email <a href="mailto:donsoutdoorcleaning2017@gmail.com">donsoutdoorcleaning2017@gmail.com</a> directly.</p>
<h2>Photos</h2>
<p>Photos are optional. Send them only if you're happy for us to see the surface. A wide shot and a close-up are enough.</p>
<h2>Asking us to delete them</h2>
<p>Email <a href="mailto:donsoutdoorcleaning2017@gmail.com">donsoutdoorcleaning2017@gmail.com</a> and ask. We'll delete the details and photos we still have from your enquiry.</p>
<p class="privacy-end"><a href="${p}contact/">Get a free quote →</a></p>
</div></section>`;
  write("privacy/index.html", doc({
    prefix: p,
    path: "/privacy/",
    page: "privacy",
    nav: "",
    bodyClass: "page-privacy",
    title: "Privacy | Don's Outdoor Cleaning",
    description: "How Don's Outdoor Cleaning handles the details you send through our quote forms.",
    quoteTo: `${p}contact/`,
    crumb: crumb(p, [{ href: "/", label: "Home" }, { label: "Privacy" }]),
    main,
  }));
}

function missing() {
  const p = "./";
  const main = `
${hero({
  angle: "-2deg",
  centre: true,
  h1: "Missed a spot.",
  lead: "That page isn't here, so pick your surface below or give us a call.",
})}
<section class="section"><div class="wrap"><h2>What needs doing at your place?</h2>${surfaceIndex(p)}<p class="more-link"><a href="${p}">Back to the home page →</a></p></div></section>`;
  write("404.html", doc({
    prefix: p,
    path: "/404.html",
    page: "404",
    nav: "",
    bodyClass: "page-404",
    title: "Page Not Found | Don's Outdoor Cleaning",
    noindex: true,
    quoteTo: `${p}contact/`,
    main,
  }));
}

function thanks() {
  const p = "../";
  const main = `
${hero({
  angle: "0deg",
  centre: true,
  h1: "Thanks, your job's come through.",
  lead: "We'll be in touch, and if it's easier you can ring or text 0428 652 356.",
})}
<section class="section"><div class="wrap thanks-next"><p class="more-link"><a href="${p}">Back to the home page →</a> · <a href="${p}our-work/">See before and after photos →</a></p></div></section>`;
  write("thanks/index.html", doc({
    prefix: p,
    path: "/thanks/",
    page: "thanks",
    nav: "",
    bodyClass: "page-thanks",
    title: "Thanks | Don's Outdoor Cleaning",
    noindex: true,
    quoteTo: `${p}contact/`,
    main,
  }));
}

home();
pressure();
mould();
softWash();
sealing();
epoxy();
ourWork();
areas();
about();
contact();
privacy();
missing();
thanks();
console.log("Rendered Don's Outdoor Cleaning pages.");
