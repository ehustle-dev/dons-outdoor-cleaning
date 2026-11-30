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
const FORM_ACTION = "https://formsubmit.co/donsoutdoorcleaning2017@gmail.com";
const THANKS_URL = "https://ehustle-dev.github.io/dons-outdoor-cleaning/thanks/";

const ld = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "Don's Outdoor Cleaning",
  telephone: "+61428652356",
  email: "donsoutdoorcleaning2017@gmail.com",
  url: `${SITE}/`,
  areaServed: ["Central Coast", "Newcastle", "Northern Sydney"],
});

const SURFACES = [
  { key: "driveway", name: "Driveways & paths", svc: "Pressure cleaning", line: "Black, slippery or marked with tyres and oil.", href: "pressure-cleaning/", aria: "Driveways & paths: pressure cleaning" },
  { key: "mould", name: "Walls & render", svc: "Mould removal", line: "Green on the shady side, black under the eaves.", href: "mould-removal/", aria: "Walls & render: mould removal" },
  { key: "sealing", name: "Patios & concrete", svc: "Colour and clear sealing", line: "Faded, dull, the stones gone grey.", href: "concrete-sealing/", aria: "Patios & concrete: colour and clear sealing" },
  { key: "epoxy", name: "Garage floors", svc: "Epoxy flooring", line: "Dusty, cracked or soaking up every drip.", href: "epoxy-floors/", aria: "Garage floors: epoxy flooring" },
];

const CHIPS = [
  ["Driveway/paths", "driveway"],
  ["Walls/mould", "mould"],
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
  return `<label class="field" data-field="suburb"><span>Suburb <abbr class="req" title="required">*</abbr></span><input type="text" name="suburb" placeholder="e.g. Bateau Bay" autocomplete="address-level2" required><span class="hint">Where the job is</span><span class="err" data-for="suburb"></span></label>`;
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
  return `<form class="quote-form card${opts.hero ? " hero__form" : ""}" id="${opts.id || "hero-form"}" name="contact" method="POST" action="${FORM_ACTION}" enctype="multipart/form-data" novalidate>
    <input type="hidden" name="_subject" value="Free quote request from the website">
    <input type="hidden" name="_captcha" value="false">
    <input type="hidden" name="_next" value="${THANKS_URL}">
    <input type="hidden" name="_template" value="table">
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
  const rows = SURFACES.filter((s) => s.key !== omit).map((s) => `<li><a href="${prefix}${s.href}" aria-label="${s.aria}"><span class="surfaces__name">${s.name}</span><span class="surfaces__meta"><span class="surfaces__svc">${s.svc}</span><span class="surfaces__line">${s.line}</span></span><span class="surfaces__arrow" aria-hidden="true">${arrowIcon}</span></a></li>`).join("");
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
  const list = (items) => `<ul class="ticks">${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;
  const tone = light ? " section--light suits-band" : "";
  return `<section class="section${tone}"><div class="wrap"><h2>What it suits</h2><div class="suits"><div><h3>Good for</h3>${list(good)}</div><div><h3>Take care with</h3>${list(care)}</div></div></div></section>`;
}

function others(prefix, omit) {
  return `<section class="section section--light"><div class="wrap"><h2>Other surfaces at your place</h2>${surfaceIndex(prefix, omit)}</div></section>`;
}

function quoteBlock(opts) {
  const note = opts.note === false ? "" : `<p class="note note--on-navy">send a photo, it helps heaps</p>`;
  return `<section class="quote-block quote-navy" id="quote"><div class="wrap"><div class="quote-head"><h2>${opts.h2}</h2><div class="gun-plate"><div class="gun">${gun}</div></div></div><div class="quote-grid"><div class="quote-contact"><a class="big-phone big-phone--on-dark" href="tel:0428652356">0428 652 356</a><p>Call or text, 7 days.</p><a class="mail" href="mailto:donsoutdoorcleaning2017@gmail.com">donsoutdoorcleaning2017@gmail.com</a><p>Central Coast · Newcastle · Northern Sydney</p><p>If we're halfway down a driveway we mightn't pick up. Leave your name and suburb and we'll ring you back.</p>${note}</div>${form({ prefix: opts.prefix, page: opts.page, heading: "Send the job through", intro: "Fill in what you can. A photo saves us both a lot of back and forth.", selected: opts.selected, submit: "Send for a free quote", full: true, id: "quote-form", note: "Free quote, no pressure. Well, only the good kind. We'll get back to you." })}</div></div></section>`;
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
  const rows = SURFACES.map((s) => `<a href="${prefix}${s.href}"><strong>${s.name}</strong><span class="svc">${s.svc}</span></a>`).join("");
  const mob = SURFACES.map((s) => `<a class="mob-surface" href="${prefix}${s.href}"><strong>${s.name}</strong><span>${s.svc}</span></a>`).join("");
  return `<a class="skip" href="#main">Skip to main content</a>
<header class="site-header"><div class="header-inner">
<a class="logo" href="${prefix}"><picture><source type="image/webp" srcset="${prefix}images/logo/dons-outdoor-cleaning-logo-transparent-h112.webp 136w, ${prefix}images/logo/dons-outdoor-cleaning-logo-transparent-h136.webp 165w, ${prefix}images/logo/dons-outdoor-cleaning-logo-transparent-h272.webp 331w" sizes="(max-width: 1040px) 44px, 56px"><img src="${prefix}images/logo/dons-outdoor-cleaning-logo-transparent-h136.png" alt="Don's Outdoor Cleaning home" width="165" height="136"></picture></a>
<nav class="desk-nav" aria-label="Primary">
<a class="nav-link" href="${prefix}"${cur("home")}>Home</a>
<div class="nav-drop${current === "services" ? " is-current" : ""}"><button class="nav-link" type="button" aria-expanded="false" aria-controls="surfaces-menu"${current === "services" ? ' aria-current="page"' : ""}>Services</button><div class="nav-panel" id="surfaces-menu">${rows}</div></div>
<a class="nav-link" href="${prefix}service-areas/"${cur("areas")}>Service areas</a>
<a class="nav-link" href="${prefix}about/"${cur("about")}>About</a>
<a class="nav-link" href="${prefix}contact/"${cur("contact")}>Contact Us</a>
<a class="nav-phone" href="tel:0428652356" aria-label="Call Don's Outdoor Cleaning on 0428 652 356">${phoneIcon}0428 652 356</a>
<a class="btn btn-navy" href="${quoteHref}">Free quote</a>
</nav>
<div class="header-tools"><a class="call-sq" href="tel:0428652356" aria-label="Call 0428 652 356">${phoneIcon}</a><button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Open menu"><span></span><span></span><span></span></button></div>
</div>
</header>
<nav class="mob-nav" id="site-nav" aria-label="Mobile">${mob}<a class="mob-plain" href="${prefix}">Home</a><a class="mob-plain" href="${prefix}service-areas/">Service areas</a><a class="mob-plain" href="${prefix}about/">About</a><a class="mob-plain" href="${prefix}contact/">Contact Us</a><a class="mob-phone" href="tel:0428652356">${phoneIcon}<span>Call 0428 652 356</span></a></nav>`;
}

function footer(prefix) {
  return `<footer class="site-footer"><div class="wrap">
<img class="footer-logo" src="${prefix}images/logo/dons-outdoor-cleaning-logo-white-plate-h128.png" srcset="${prefix}images/logo/dons-outdoor-cleaning-logo-white-plate-h128.webp" alt="Don's Outdoor Cleaning" width="148" height="128">
<div class="footer-cols">
<div><p class="col-title">Services</p><ul><li><a href="${prefix}pressure-cleaning/">Driveways & paths</a></li><li><a href="${prefix}mould-removal/">Walls & render</a></li><li><a href="${prefix}concrete-sealing/">Patios & concrete</a></li><li><a href="${prefix}epoxy-floors/">Garage floors</a></li></ul></div>
<div><p class="col-title">Company</p><ul><li><a href="${prefix}">Home</a></li><li><a href="${prefix}service-areas/">Service areas</a></li><li><a href="${prefix}about/">About</a></li><li><a href="${prefix}contact/">Contact Us</a></li><li><a href="${prefix}privacy/">Privacy</a></li></ul></div>
<div><p class="col-title">Contact</p><ul><li><a href="tel:0428652356">0428 652 356</a></li><li><a href="mailto:donsoutdoorcleaning2017@gmail.com">donsoutdoorcleaning2017@gmail.com</a></li><li>Call or text, 7 days</li></ul></div>
<div><p class="col-title">Business</p><ul><li>DLSL Pty Ltd trading as Don's Outdoor Cleaning</li></ul></div>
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
<meta property="og:image:alt" content="${opts.ogAlt || "A pressure cleaner wand cutting a clean stripe across a dark concrete driveway."}">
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

const homeAlt = "A pressure cleaner wand cutting a clean stripe across a dark, stained concrete driveway, a brick house and the bay behind.";
const wallAlt = "A rendered wall split down the middle: black and green mould on the left half, clean render on the right half, shrubs below.";
const closeAlt = "Low view of a dark concrete driveway with a bright clean stripe cut through it by a pressure cleaner wand.";
const mouldAlt = "Square close crop of a rendered wall: black mould on the left, clean render on the right, split down the centre.";
const sealAlt = "A freshly sealed exposed aggregate path with a wet-look sheen, a roller resting at the lower right, lawn and plants beside it.";
const epoxyAlt = "A grey flake epoxy garage floor with a glossy reflection, roller door open to the yard.";

function home() {
  const p = "./";
  const main = `
${hero({
  angle: "-2deg",
  h1: "Outdoor cleaning, sealing and epoxy floors on the Central Coast.",
  lead: "Driveways, walls, patios and garage floors, from one local business that does the lot.",
  formHtml: form({ prefix: p, page: "home", heading: "Free quote", hero: true }),
})}
<figure class="subject">
  <div class="frame frame--home">${picture({ prefix: p, base: "images/photos/home-driveway-pressure-clean-21x9", widths: [1600, 1200, 800], width: 1600, height: 685, alt: homeAlt, eager: true, mobile: { base: "images/photos/hero-driveway-pressure-clean-mobile-4x5", widths: [1280, 960, 640] } })}</div>
  <figcaption class="caption wrap">A pressure-cleaner wand cutting one clean stripe through a dark concrete driveway.</figcaption>
</figure>
<section class="section"><div class="wrap"><h2>What needs doing at your place?</h2>${surfaceIndex(p)}<p class="more-link"><a href="${p}contact/?service=not-sure">Not sure? Send a photo →</a></p></div></section>
<section class="section section--light"><div class="wrap wall"><div><h2>Same wall, same visit.</h2><div class="prose"><p>Left is what shade and a wet Coast winter do to a rendered wall. Right is the same wall once the mould comes off. Salt air and humidity grow it fast round here.</p><p class="more-link"><a href="${p}mould-removal/">More on mould removal →</a></p></div></div><figure class="shot"><div class="frame frame--21x9 frame--pano">${picture({ prefix: p, base: "images/photos/mould-wall-split-panorama-21x9", widths: [1600, 1200, 800], width: 1600, height: 685, alt: wallAlt, mobile: { base: "images/photos/mould-wall-split-square-1x1", widths: [1200, 800] } })}</div><figcaption class="caption">The same rendered wall: mould on the left, clean render on the right.</figcaption></figure></div></section>
<section class="section"><div class="wrap split split--flip"><div class="prose"><h2>One local business, start to finish</h2><p>Don's Outdoor Cleaning is locally owned and based on the Central Coast. We do the clean and the finish that protects it, so the driveway we pressure clean can be sealed by the same people, with no handing you between trades.</p><p>We move the pot plants, cover what needs covering, and leave your garden the way we found it.</p><p class="signoff">Don's Outdoor Cleaning</p><p class="more-link"><a href="${p}about/">More about us →</a></p></div><ul class="statements"><li>Locally owned</li><li>Free quotes</li><li>7 days</li></ul></div></section>
<div class="hose-run"><div class="hose-run__body">
${steps("How a job goes", [
  ["Send a photo or call.", "Ring, text or use the form. A couple of photos and your suburb is usually enough to start."],
  ["Free quote.", "You get a price for exactly what's included, clean only or clean and seal, before anything is booked."],
  ["Book a dry day.", "Cleaning, sealing and epoxy all depend on the weather, so we pick a day with a decent forecast."],
  ["The job.", "Plants and furniture get covered or moved, then the clean, then the seal or coat if it's quoted."],
  ["Walk-through.", "We look at it together and tell you how long to keep off it and how to keep it looking good."],
])}
${maintain("The Coast grows mould and black film back, and a regular clean keeps it in check.", p)}
<section class="section section--light"><div class="wrap"><h2>Where the jobs are</h2><div class="area-grid"><a href="${p}service-areas/#central-coast"><strong>Central Coast</strong><span>Home base. Most driveways, walls and garage floors.</span></a><a href="${p}service-areas/#newcastle"><strong>Newcastle</strong><span>Up the M1. Ring first and we'll say if we can get there.</span></a><a href="${p}service-areas/#northern-sydney"><strong>Northern Sydney</strong><span>Down the freeway for the same four jobs.</span></a></div><p class="more-link"><a href="${p}service-areas/">See the suburbs →</a></p></div></section>
${faq("Good questions", [
  ["Do you give free quotes?", "<p>Yes. Send us a few photos and your suburb, or give us a ring, and we'll give you a free quote. No obligation.</p>"],
  ["What areas do you cover?", `<p>The Central Coast, Newcastle and Northern Sydney. If you're not sure we cover your suburb, call and ask. There's more on the <a href="${p}service-areas/">service areas page</a>.</p>`],
  ["Will it damage my property?", "<p>Not if the pressure suits the surface. Concrete and brick can take a lot more than render, paint or soft pavers, and we set up for what's there. Plants and furniture get moved or covered first.</p>"],
  ["How do I book?", '<p>Call or text <a href="tel:0428652356">0428 652 356</a>, 7 days, or send the form below with a photo of the job.</p>'],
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
    description: "Driveway pressure cleaning, mould removal, concrete sealing and epoxy garage floors. Free quotes on the Central Coast, Newcastle and Northern Sydney.",
    ogAlt: "A pressure cleaner wand cutting a clean stripe across a dark concrete driveway.",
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
<section class="section"><div class="wrap comes-grid"><div><h2>What comes off</h2><p>Most of what makes a driveway look old is sitting on top of it. This is what a high pressure clean usually shifts.</p><ul class="comes"><li><h3>Tyre marks.</h3><p>The black arcs where cars turn in mostly lift, though old, baked-in marks can leave a shadow.</p></li><li><h3>Black algae.</h3><p>The dark film that goes slippery in the rain lives in the top of the concrete, and a proper clean brings the grey back.</p></li><li><h3>Moss in the joints.</h3><p>The green between pavers and in control joints comes out, and you can see the lines in your paving again.</p></li><li><h3>Dirt and leaf stains.</h3><p>Mud splash, gum leaf tannin and general grime come off, and the surface dries back to its real colour.</p></li></ul><p class="prose" style="margin-top:16px">Oil is the stubborn one. Some stains come right out, some fade a long way, and we'll tell you which yours is before we quote.</p></div><figure class="shot bleed-r"><div class="frame frame--3x2">${picture({ prefix: p, base: "images/photos/driveway-pressure-clean-closeup-3x2", widths: [1600, 1200, 800], width: 1600, height: 1066, alt: closeAlt, eager: true, sizes: "(max-width: 860px) 100vw, 58vw" })}</div><figcaption class="caption">A bright clean stripe through a dark concrete driveway.</figcaption></figure></div></section>
${sound("Sound like your driveway?", ["Black and slippery after winter", "Tyre marks where the car turns in", "Oil drips under where you park", "Green in the shade by the fence", "Moss and weeds in the joints", "Leaf stain from the tree out front", "Grey and tired, and you're selling soon", "Paths you're nervous walking on in the rain"])}
<div class="hose-run"><div class="hose-run__body">
${steps("How we do it", [
  ["Clear and cover.", "Cars out, bins and pot plants moved, door seals and garden edges protected."],
  ["Pre-treat the worst.", "Oil, algae and heavy black spots get treated first so the clean does more."],
  ["One pass at a time.", "The wand leaves a clean line behind it, so you watch the old colour come back, then everything gets rinsed and the edges tidied."],
])}
${suits(
  ["Concrete driveways", "Front paths and side passages", "Patios and entertaining areas", "Pavers", "Brick paving and steps", "Brickwork"],
  ["Render and painted walls (see <a href=\"" + p + "mould-removal/\">Walls & render</a>)", "Soft, old or crumbling pavers", "Sandstone"],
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
    ogAlt: "Low view of a dark concrete driveway with a clean stripe cut through it by a pressure cleaner wand.",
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
<section class="section"><div class="wrap prep-grid"><figure class="shot"><div class="frame frame--1x1">${picture({ prefix: p, base: "images/photos/heroes/hero-mould-removal-wall-split-1x1", widths: [1200, 800], width: 1200, height: 1200, alt: mouldAlt, eager: true, sizes: "(max-width: 860px) 100vw, 46vw" })}</div><figcaption class="caption">Black mould on the left of the render, clean render on the right.</figcaption></figure><div class="prose"><h2>Why it comes back on the Coast</h2><p>Mould and algae love three things, and the Coast hands out all three. Humid air off the ocean and the lakes. Shade from the house next door, the fence or the tree you'd never cut down. And damp that sits on a south-facing wall for days after rain.</p><p>Salt air doesn't help either. It leaves a film on render and paint that holds moisture, and a wall that stays damp grows something.</p><p>So it comes back. How fast depends on your wall: a sunny, breezy one can stay clean for a long while, a shaded one much sooner. Cleaning it before it gets a hold is easier on the paint and on your wallet.</p></div></div></section>
${sound("Sound like your walls?", ["Black spots spreading on the south side", "Green streaks under the eaves", "The wall behind the hot water system", "Grey film on painted brick", "Mould on the retaining wall by the drive", "It came back after you scrubbed it", "The house is going on the market", "The paint's fine, the wall just looks dirty"])}
<div class="hose-run"><div class="hose-run__body">
${steps("How we do it", [
  ["Check the wall.", "We look at the paint and render first. If it's flaking or chalky, we tell you before we touch it."],
  ["Treat the growth.", "The mould gets treated so it lets go of the surface."],
  ["Clean it off gently.", "Render and paint get a lighter touch than a driveway, then the wall and the garden bed below get rinsed."],
])}
${suits(
  ["Rendered walls", "Painted brick", "Bare brick and block", "Under the eaves", "Retaining and garden walls"],
  ["Flaking or chalky paint", "Timber cladding", "Sandstone"],
)}
${maintain("Shaded walls on the Coast grow it back, and a regular treat keeps it in check.", p)}
${faq("Mould questions", [
  ["Will it damage my render or paint?", "<p>Not if it's done gently. High pressure on render can strip paint and leave marks, which is why we check the wall first and keep the pressure down. If the paint is already failing, we'll tell you.</p>"],
  ["How long until the mould comes back?", "<p>It depends on shade and airflow. Sunny walls stay clean much longer than a damp south side.</p>"],
  ["Is it safe for my plants and pets?", "<p>We rinse the garden beds and ask you to keep pets inside while we work.</p>"],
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
    og: "og-mould-removal-1200x630.jpg",
    ogAlt: "A rendered wall with black mould on the left and clean render on the right.",
    crumb: crumb(p, [{ href: "/", label: "Home" }, { label: "Services" }, { label: "Walls & render" }]),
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
<figure class="full-bleed"><div class="frame frame--16x9">${picture({ prefix: p, base: "images/photos/sealed-exposed-aggregate-path-16x9", widths: [1600, 1200, 800], width: 1600, height: 900, alt: sealAlt, eager: true })}</div><figcaption class="caption wrap">A sealed exposed-aggregate path with a wet-look sheen, roller at the lower right.</figcaption></figure>
<section class="section"><div class="wrap"><h2>Clear or colour?</h2><p class="prose">Clear if you like the colour, tinted if it's faded. Here's how to pick.</p><div class="two-col"><div><h3>Clear sealer</h3><ul><li>Keeps the colour you've already got</li><li>Brings up the stones in exposed aggregate</li><li>Best when the concrete's in decent nick and just needs protecting</li></ul></div><div><h3>Colour sealer</h3><ul><li>Brings back faded or patchy coloured concrete</li><li>Evens out the look of an old slab</li><li>A tint where the sun has washed the colour out</li></ul></div></div><p class="prose" style="margin-top:22px">Either way, a seal wears with sun and car traffic, so it needs doing again from time to time, depending on the product and how much sun the concrete gets.</p></div></section>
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
    ogAlt: "A freshly sealed exposed aggregate path with a wet-look sheen.",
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
  lead: "We prep the slab properly and lay an epoxy floor that wipes clean instead of soaking up every oil drip.",
  formHtml: form({ prefix: p, page: "epoxy-floors", heading: "Free quote for your garage", selected: "epoxy", hero: true }),
})}
<section class="section section--snug"><div class="wrap layers-grid"><figure class="stack" aria-label="Cut-away diagram of a typical epoxy floor, from the concrete slab up through prep, base coat, flake and top coat.">
<div class="layer layer--top"><span>top coat</span></div>
<div class="layer layer--flake"><span>flake</span></div>
<div class="layer layer--base"><span>base coat</span></div>
<div class="layer layer--prep"><span>prep</span></div>
<div class="layer layer--slab"><span>concrete slab</span></div>
</figure><div><p class="caption">A typical system.</p><p class="vh">Cut-away diagram of a typical epoxy floor, from the concrete slab up through prep, base coat, flake and top coat.</p><p class="prose" style="margin-top:16px">Five layers, from the slab up. The names are a typical system, not a promise of one brand or one look.</p></div></div></section>
<section class="section section--light section--snug"><div class="wrap prep-grid"><div class="prose"><h2>Prep is the job</h2><p>Most epoxy floors that fail, fail because of the prep, not the epoxy. Oil in the concrete, old paint and a smooth, sealed surface all stop it gripping. Getting the slab right is most of the work and most of what changes the price, which is why we like to see the floor before we quote.</p><p>Moisture matters too. Concrete that draws damp up from below can push a coating off. We check the slab before we start, and if it's too damp, we'll tell you rather than coat it anyway.</p><p>Then it needs time. Epoxy cures in stages: light foot traffic first, then the car a while later. Plan on having the garage empty for the whole job.</p></div><figure class="shot"><div class="frame frame--3x2">${picture({ prefix: p, base: "images/photos/epoxy-flake-garage-floor-3x2", widths: [1600, 1200, 800], width: 1600, height: 1066, alt: epoxyAlt, eager: true, sizes: "(max-width: 860px) 100vw, 48vw" })}</div><figcaption class="caption">A grey flake garage floor, glossy enough to mirror the open roller door.</figcaption></figure></div></section>
${sound("Sound like your garage?", ["Grey dust on everything", "Oil stain under the car", "Hairline cracks across the slab", "Old paint peeling off in patches", "Hard to sweep, never looks clean", "You've turned it into a gym or workshop", "Tyre marks where the car sits", "It's the first thing you see from the street"], false)}
<div class="hose-run"><div class="hose-run__body">
${steps("How we do it", [
  ["Prep the slab.", "Oil out, cracks filled, and the surface opened up so the coating can grip."],
  ["Base coat and flake.", "The base goes down, then the flake if you've chosen it."],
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
  ["What finishes can I choose?", "<p>The photo here is a flake finish, the speckled one. Tell us the look you're after and we'll say if it's one we lay.</p>"],
  ["How long before I can park on it?", "<p>Foot traffic comes first, the car later. We'll tell you the timing for your floor on the day.</p>"],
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
    description: "Epoxy garage floors on the Central Coast. Proper slab prep, flake finishes and a floor that wipes clean. Send a photo for a free quote.",
    og: "og-epoxy-floors-1200x630.jpg",
    ogAlt: "A grey flake epoxy garage floor with a glossy reflection.",
    crumb: crumb(p, [{ href: "/", label: "Home" }, { label: "Services" }, { label: "Garage floors" }]),
    main,
  }));
}

function areas() {
  const p = "../";
  const subs = (names) => `<ul class="suburbs">${names.map((name) => `<li>${name}</li>`).join("")}</ul>`;
  const coast = ["Killarney Vale", "Bateau Bay", "Long Jetty", "The Entrance", "The Entrance North", "Berkeley Vale", "Tumbi Umbi", "Shelly Beach", "Toowoon Bay", "Chittaway", "Tuggerah", "Wyong", "Gorokan", "Toukley", "Lake Haven", "Budgewoi", "Lake Munmorah", "Hamlyn Terrace", "Warnervale", "Ourimbah", "Lisarow", "Niagara Park", "Narara", "Wyoming", "Gosford", "East Gosford", "Springfield", "Erina", "Terrigal", "Wamberal", "Forresters Beach", "Avoca Beach", "Kincumber", "Green Point", "Saratoga", "Umina Beach", "Ettalong", "Woy Woy", "Kariong"];
  const newcastle = ["Belmont", "Swansea", "Charlestown", "Warners Bay", "Cardiff", "Glendale", "Wallsend", "Newcastle", "Hamilton", "Merewether", "Adamstown", "Kotara", "Mayfield", "Toronto", "Morisset"];
  const north = ["Hornsby", "Asquith", "Mount Colah", "Berowra", "Wahroonga", "Turramurra", "Pymble", "Gordon", "Lindfield", "Roseville", "Chatswood", "Willoughby", "Lane Cove", "North Ryde", "Epping", "Pennant Hills", "Cherrybrook"];
  const main = `
${hero({
  angle: "1deg",
  h1: "Coast, Newcastle, Northern Sydney.",
  lead: "Pressure cleaning, mould removal, sealing and epoxy, from a base on the Central Coast.",
  formHtml: form({ prefix: p, page: "service-areas", heading: "Is my suburb covered?", suburbFirst: true, hero: true }),
})}
<section class="section"><div class="wrap areas-split">
<figure class="coast"><figcaption class="vh">Diagram of the three service regions from north to south: Newcastle, the Central Coast, and Northern Sydney.</figcaption>
<svg class="coast__line" viewBox="0 0 80 640" preserveAspectRatio="none" aria-hidden="true"><path d="M53 28 L53 608" fill="none" stroke="#012556" stroke-width="2" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>
<a class="coast__stop coast__stop--n" href="#newcastle"><span class="coast__dot" aria-hidden="true"></span>Newcastle</a>
<a class="coast__stop coast__stop--c" href="#central-coast"><span class="coast__dot coast__dot--lg" aria-hidden="true"></span>Central Coast</a>
<a class="coast__stop coast__stop--s" href="#northern-sydney"><span class="coast__dot" aria-hidden="true"></span>Northern Sydney</a>
</figure>
<div class="areas-copy">
<article class="region" id="central-coast"><h2>Central Coast</h2><p>Home base, and where most of our driveways, walls and garage floors are.</p>${subs(coast)}</article>
<article class="region" id="newcastle"><h2>Newcastle</h2><p>Up the M1 for driveways, mouldy walls and garage floors. Ring first and we'll tell you straight if we can get there.</p>${subs(newcastle)}</article>
<article class="region" id="northern-sydney"><h2>Northern Sydney</h2><p>Down the freeway for pressure cleaning, sealing, mould removal and epoxy.</p>${subs(north)}</article>
<p class="closer">Not sure we reach you? <a href="tel:0428652356">Call and ask.</a></p>
</div></div>
<figure class="areas-photo"><div class="frame frame--21x9">${picture({ prefix: p, base: "images/photos/driveway-pressure-clean-closeup-3x2", widths: [1600, 1200, 800], width: 1600, height: 1066, alt: closeAlt, sizes: "100vw" })}</div><figcaption class="caption wrap">A driveway clean on the Coast: one bright stripe through the dark concrete.</figcaption></figure>
</section>
${faq("Getting to you", [
  ["How far do you go?", "<p>Most of our jobs are on the Central Coast. We also head up to Newcastle and down to Northern Sydney. If you're further out, ring us and we'll tell you straight if we can get there.</p>"],
  ["Do you work weekends?", "<p>We're available 7 days.</p>"],
  ["What should I send with the suburb?", "<p>A photo of the surface and a rough size is usually enough to start a quote.</p>"],
])}
${quoteBlock({ prefix: p, page: "service-areas", h2: "Tell us where the job is" })}`;
  write("service-areas/index.html", doc({
    prefix: p,
    path: "/service-areas/",
    page: "service-areas",
    nav: "areas",
    bodyClass: "page-areas",
    title: "Central Coast, Newcastle & Northern Sydney | Don's",
    description: "Pressure cleaning, mould removal, sealing and epoxy across the Central Coast, Newcastle and Northern Sydney. Check your suburb.",
    ogAlt: "A pressure cleaner wand cutting a clean stripe across a dark concrete driveway.",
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
  lead: "Don's Outdoor Cleaning does pressure cleaning, mould removal, sealing and epoxy floors from a base on the Central Coast.",
  formHtml: form({ prefix: p, page: "about", heading: "Free quote", hero: true }),
})}
<section class="section section--snug"><div class="wrap about-top"><div class="note-card"><p>Thanks for having a look. We're a local business, so the job you book is the job we turn up to do. Send a photo and we'll tell you honestly what it needs.</p><p class="signoff">Don's Outdoor Cleaning</p></div><div class="story"><h2>The short story</h2><p>Don's Outdoor Cleaning does four trades that belong together: pressure cleaning, exterior mould removal, concrete colour and clear sealing, and epoxy floors.</p><p>It's locally owned, and it's based on the Central Coast. We work up and down the Coast and head to Newcastle and Northern Sydney too.</p><p>Most jobs start the same way: someone looks at a black driveway or a green wall and wonders if it'll ever come back. More often than you'd think, it does.</p></div></div></section>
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
<section class="section section--light"><div class="wrap"><h2>Business details</h2><dl class="defs"><div><dt>Trading name</dt><dd>Don's Outdoor Cleaning</dd></div><div><dt>Business entity</dt><dd>DLSL Pty Ltd</dd></div><div><dt>Areas</dt><dd>Central Coast, Newcastle and Northern Sydney</dd></div><div><dt>Hours</dt><dd>7 days</dd></div><div><dt>Phone</dt><dd><a href="tel:0428652356">0428 652 356</a></dd></div><div><dt>Email</dt><dd><a href="mailto:donsoutdoorcleaning2017@gmail.com">donsoutdoorcleaning2017@gmail.com</a></dd></div></dl></div></section>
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
    description: "Locally owned outdoor cleaning on the Central Coast. How we look after your place, how a job runs, and our business details.",
    crumb: crumb(p, [{ href: "/", label: "Home" }, { label: "About" }]),
    main,
  }));
}

function contact() {
  const p = "../";
  const main = `
${hero({
  angle: "0deg",
  h1: "Get a free quote for your driveway, walls, patio or garage floor.",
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
<section class="section section--light"><div class="wrap"><h2>What you can ask about</h2>${surfaceIndex(p)}<div class="area-grid area-grid--contact"><p><strong>Central Coast</strong><span>Where most jobs are.</span></p><p><strong>Newcastle</strong><span>Up the M1, when we can get there.</span></p><p><strong>Northern Sydney</strong><span>Down the freeway for the same work.</span></p></div><p class="more-link"><a href="${p}service-areas/">Check the suburbs →</a></p></div></section>
<section class="quote-navy"><div class="wrap"><h2>Other ways to reach us</h2><div class="reach"><div><a href="tel:0428652356">0428 652 356</a><p>Call or text</p></div><div><a href="mailto:donsoutdoorcleaning2017@gmail.com">donsoutdoorcleaning2017@gmail.com</a><p>Email</p></div><div><p style="font-weight:800;font-size:clamp(1.25rem,1rem + 1vw,1.75rem);letter-spacing:-0.02em;color:var(--white)">7 days</p><p>Call or text</p></div></div><p class="reach-note">If we're halfway down a driveway we mightn't pick up. Leave your name and suburb and we'll ring you back.</p></div></section>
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
    description: "Call or text 0428 652 356, 7 days, or send a photo of the job for a free quote on pressure cleaning, mould removal, sealing or epoxy floors.",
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
<p>The form sends your name, phone, email, suburb, message and any photos to <a href="mailto:donsoutdoorcleaning2017@gmail.com">donsoutdoorcleaning2017@gmail.com</a> so we can quote the job.</p>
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
  h1: "Got it, thanks.",
  lead: "Your job's come through to us. We'll be in touch to talk it over.",
})}
<section class="section"><div class="wrap thanks-next"><p>If it's easier, ring or text <a href="tel:0428652356">0428 652 356</a>.</p><p class="more-link"><a href="${p}">Back to the home page →</a></p></div></section>`;
  write("thanks/index.html", doc({
    prefix: p,
    path: "/thanks/",
    page: "thanks",
    nav: "",
    bodyClass: "page-thanks",
    title: "Quote sent | Don's Outdoor Cleaning",
    description: "Your quote request has come through to Don's Outdoor Cleaning. We'll be in touch.",
    noindex: true,
    quoteTo: `${p}contact/`,
    main,
  }));
}

home();
pressure();
mould();
sealing();
epoxy();
areas();
about();
contact();
privacy();
missing();
thanks();
console.log("Rendered Don's Outdoor Cleaning pages.");
