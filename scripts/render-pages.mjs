import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://ehustle-dev.github.io/dons-outdoor-cleaning";
const EMAIL = "donsoutdoorcleaning2017@gmail.com";
const TEL = "+61428652356";

const c = (text) => `<span class="mark">[CONFIRM: ${text}]</span>`;

function rel(depth, path) {
  return `${depth === 0 ? "./" : "../".repeat(depth)}${path}`;
}

function href(depth, id) {
  const map = {
    home: "",
    pressure: "pressure-cleaning/",
    mould: "mould-removal/",
    sealing: "concrete-sealing/",
    epoxy: "epoxy-floors/",
    areas: "service-areas/",
    about: "about/",
    contact: "contact/",
    privacy: "privacy/",
  };
  if (depth === 0) return `./${map[id]}`;
  if (id === "home") return "../";
  return `../${map[id]}`;
}

const ICONS = {
  drive: `<svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3.5 19.5 8 5.5h8l4.5 14Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/><path d="M8.7 19.5 11 9.5h2L15.3 19.5" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/><circle cx="12" cy="8" r="1.5" fill="#D3010A"/></svg>`,
  wall: `<svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 4.5h16V19.5H4Z" stroke="currentColor" stroke-width="1.75"/><path d="M12 7.2v5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/><path d="M10.6 13.4c.4 1.2 1.4 1.6 1.4 2.8a1.4 1.4 0 0 1-2.8 0c0-.8.8-1.2 1.4-2.8Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12" cy="16.4" r="1.5" fill="#D3010A"/></svg>`,
  roller: `<svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4.5" width="13.5" height="6" rx="1" stroke="currentColor" stroke-width="1.75"/><path d="M16.5 7.5H19a1.5 1.5 0 0 1 0 3H14" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/><path d="M14 10.5v7" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/><circle cx="7.2" cy="7.5" r="1.5" fill="#D3010A"/></svg>`,
  garage: `<svg class="icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 20V8.2L12 3.5 20 8.2V20" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/><path d="M7 20v-7h10v7" stroke="currentColor" stroke-width="1.75"/><path d="M7 15.5h10M7 17.6h10" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="19.3" r="1.5" fill="#D3010A"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7.2 3.8h2.1l1.2 4.1-2 1.3a12 12 0 0 0 6.1 6.1l1.3-2 4.1 1.2v2.1A2 2 0 0 1 18 18.8 15.2 15.2 0 0 1 5.2 6a2 2 0 0 1 2-2.2Z" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round"/></svg>`,
};

const TILES = [
  ["pressure", "drive", "Driveways & paths", "Pressure cleaning", "Black, slippery or marked with tyres and oil."],
  ["mould", "wall", "Walls & render", "Mould removal", "Green on the shady side, black under the eaves."],
  ["sealing", "roller", "Patios & concrete", "Colour and clear sealing", "Faded, dull, the stones gone grey."],
  ["epoxy", "garage", "Garage floors", "Epoxy flooring", "Dusty, cracked or soaking up every drip."],
];

const CHIPS = [
  ["Driveway/paths", "driveway"],
  ["Walls/mould", "mould"],
  ["Sealing", "sealing"],
  ["Epoxy floor", "epoxy"],
  ["Maintenance", "maintenance"],
  ["Not sure", "not-sure"],
];

function picture(depth, opt) {
  const webp = (base, widths) => widths.map((w) => `${rel(depth, base)}-${w}w.webp ${w}w`).join(", ");
  let sources = "";
  if (opt.mobile) {
    sources += `<source media="(max-width: ${opt.mobile.max}px)" type="image/webp" srcset="${webp(opt.mobile.base, opt.mobile.widths)}" sizes="${opt.sizes}">`;
    sources += `<source media="(max-width: ${opt.mobile.max}px)" srcset="${rel(depth, opt.mobile.base)}.jpg">`;
  }
  sources += `<source type="image/webp" srcset="${webp(opt.base, opt.widths)}" sizes="${opt.sizes}">`;
  const load = opt.eager ? `loading="eager" fetchpriority="high"` : `loading="lazy"`;
  return `<picture>${sources}<img src="${rel(depth, opt.base)}.jpg" alt="${opt.alt}" width="${opt.width}" height="${opt.height}" ${load} decoding="async"></picture>`;
}

function field(name, label, opt = {}) {
  const req = opt.required ? ` <abbr class="req" title="required">*</abbr>` : "";
  const hint = opt.hint ? `<span class="hint">${opt.hint}</span>` : "";
  const err = `<span class="err" data-for="${name}" hidden></span>`;
  const attrs = `${opt.placeholder ? ` placeholder="${opt.placeholder}"` : ""}${opt.auto ? ` autocomplete="${opt.auto}"` : ""}${opt.required ? " required" : ""}`;
  if (opt.area) {
    return `<label class="field"><span>${label}</span><textarea name="${name}"${attrs}></textarea>${hint}${err}</label>`;
  }
  if (opt.file) {
    return `<label class="field"><span>${label}</span><input type="file" name="photos" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" multiple>${hint}${err}</label>`;
  }
  return `<label class="field"><span>${label}${req}</span><input type="${opt.type || "text"}" name="${name}"${attrs}>${hint}${err}</label>`;
}

function chips(selected) {
  const boxes = CHIPS.map(([label, value]) => `<label class="chip"><input type="checkbox" name="service" value="${value}"${value === selected ? " checked" : ""}><span>${label}</span></label>`).join("");
  return `<fieldset class="chips"><legend>What needs doing?</legend>${boxes}<span class="hint">Pick as many as you like</span></fieldset>`;
}

function hiddenBits(page) {
  return `<input type="hidden" name="form-name" value="contact"><input type="hidden" name="page" value="${page}"><p class="hp"><label>Leave this empty <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>`;
}

function openForm(depth, id, cls) {
  return `<form class="quote-form ${cls}" id="${id}" name="contact" method="POST" action="${href(depth, "contact")}" data-netlify="true" netlify-honeypot="bot-field">`;
}

const phoneHint = "So we can ring or text you back";
const photoHint = `A wide shot and a close-up work best. ${c("form tool supports photo upload")}`;
const reassurance = `Free quote, no pressure. Well, only the good kind. We'll get back to you ${c("response time")}.`;

function quickForm(depth) {
  const options = [["", "Pick a surface"], ["driveway", "Driveways & paths"], ["mould", "Walls & render"], ["sealing", "Patios & concrete"], ["epoxy", "Garage floors"], ["maintenance", "Maintenance clean"], ["not-sure", "Not sure"]]
    .map(([value, label]) => `<option value="${value}">${label}</option>`).join("");
  return `<form class="quick-form quote-form" id="quick-quote" name="contact" method="POST" action="${href(depth, "contact")}" data-netlify="true" netlify-honeypot="bot-field"><h2 class="vh">Quick free quote</h2>${hiddenBits("home")}${field("name", "Your name", { required: true, placeholder: "First name is fine", auto: "name" })}${field("phone", "Phone", { required: true, type: "tel", placeholder: "04xx xxx xxx", auto: "tel", hint: phoneHint })}<label class="field"><span>What needs doing?</span><select name="service">${options}</select></label><button class="btn btn-red" type="submit">Get my free quote</button></form>`;
}

function compactForm(depth, { id, page, title, selected }) {
  return `${openForm(depth, id, "quote-card")}${hiddenBits(page)}<h2 class="card-heading">${title}</h2><div class="form-grid">${field("name", "Your name", { required: true, placeholder: "First name is fine", auto: "name" })}${field("phone", "Phone", { required: true, type: "tel", placeholder: "04xx xxx xxx", auto: "tel", hint: phoneHint })}${field("suburb", "Suburb", { required: true, placeholder: "e.g. Bateau Bay", auto: "address-level2", hint: "Where the job is" })}${chips(selected)}</div><div class="form-actions"><button class="btn btn-red" type="submit">Get my free quote</button></div><p class="form-note caption">Or call <a href="tel:${TEL}">0428 652 356</a> · free, no obligation</p></form>`;
}

function mouldForm(depth) {
  return `${openForm(depth, "hero-quote", "quote-card")}${hiddenBits("mould-removal")}<input type="hidden" name="service" value="mould"><h2 class="card-heading">Send a photo of the wall</h2><div class="form-grid">${field("photos", "Add photos (optional)", { file: true, hint: photoHint })}${field("name", "Your name", { required: true, placeholder: "First name is fine", auto: "name" })}${field("phone", "Phone", { required: true, type: "tel", placeholder: "04xx xxx xxx", auto: "tel", hint: phoneHint })}${field("suburb", "Suburb", { required: true, placeholder: "e.g. Bateau Bay", auto: "address-level2", hint: "Where the job is" })}</div><div class="form-actions"><button class="btn btn-red" type="submit">Get my free quote</button></div><p class="form-note caption">Or call <a href="tel:${TEL}">0428 652 356</a> · free, no obligation</p></form>`;
}

function fullForm(depth, page, selected) {
  return `${openForm(depth, page === "contact" ? "quote" : "quote-form", "")}${hiddenBits(page)}<h2 class="card-heading">Send the job through</h2><p class="form-intro">Fill in what you can. A photo saves us both a lot of back and forth.</p><div class="form-grid">${field("name", "Your name", { required: true, placeholder: "First name is fine", auto: "name" })}${field("phone", "Phone", { required: true, type: "tel", placeholder: "04xx xxx xxx", auto: "tel", hint: phoneHint })}${field("email", "Email (optional)", { type: "email", placeholder: "you@example.com", auto: "email" })}${field("suburb", "Suburb", { required: true, placeholder: "e.g. Bateau Bay", auto: "address-level2", hint: "Where the job is" })}${chips(selected || "")}${field("message", "Tell us about the job", { area: true, placeholder: "Roughly how big, what's on it, and anything we should know. Steep driveway, dog in the yard, that sort of thing." })}${field("photos", "Add photos (optional)", { file: true, hint: photoHint })}</div><div class="form-actions"><button class="btn btn-red" type="submit">Send for a free quote</button></div><p class="form-note caption">${reassurance}</p></form>`;
}

function quoteBlock(depth, page, title, selected) {
  return `<section class="quote-block" id="quote"><div class="pass pass--quote"><div class="pass__band"><div class="wrap band-copy"><h2>${title}</h2></div></div></div><div class="quote-navy on-navy"><div class="wrap quote-grid"><div class="quote-contact"><a class="big-phone" href="tel:${TEL}">0428 652 356</a><p>Call or text, 7 days. ${c("hours")}</p><a class="mail" href="mailto:${EMAIL}">${EMAIL}</a><p>Central Coast · Newcastle · Northern Sydney</p><p>If we're halfway down a driveway we mightn't pick up. Leave your name and suburb and we'll ring you back.</p><p class="hand">A photo of the job helps heaps</p></div><div class="form-card">${fullForm(depth, page, selected)}</div></div></div></section>`;
}

function tileSet(depth, exclude) {
  return TILES.filter(([id]) => id !== exclude).map(([id, , name, service, line]) => `<li><a href="${href(depth, id)}"><strong>${name}</strong><span>${service}. ${line}</span></a></li>`).join("");
}

function otherSurfaces(depth, exclude) {
  return `<section class="section slab"><div class="wrap"><h2>Other surfaces at your place</h2><ul class="surface-list">${tileSet(depth, exclude)}</ul></div></section>`;
}

function faq(title, items) {
  const rows = items.map(([q, a]) => `<details><summary>${q}<span class="plus" aria-hidden="true"></span></summary><div class="faq-a"><p>${a}</p></div></details>`).join("");
  return `<section class="section faq reveal"><div class="wrap"><h2>${title}</h2><div class="faq-list">${rows}</div></div></section>`;
}

function hose(title, steps, slab) {
  const items = steps.map(([t, p]) => `<li><span class="hose-dot" aria-hidden="true"></span><h3>${t}</h3><p>${p}</p></li>`).join("");
  return `<section class="section${slab ? " slab" : ""} reveal"><div class="wrap"><h2>${title}</h2><div class="hose" style="--steps:${steps.length}"><svg class="hose-svg" viewBox="0 0 1000 56" preserveAspectRatio="none" aria-hidden="true"><path d="M8 28 C 80 6, 140 50, 200 28 S 330 6, 400 28 S 530 50, 600 28 S 730 6, 800 28 S 910 48, 992 28" fill="none" stroke="#012556" stroke-width="3" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg><ol>${items}</ol></div></div></section>`;
}

function maintain(depth, line) {
  return `<aside class="maintain"><div class="wrap"><p class="line">${line}</p><a class="text-link" href="${href(depth, "contact")}?service=maintenance">Ask about maintenance →</a></div></aside>`;
}

function sound(title, items) {
  return `<section class="section slab reveal"><div class="wrap"><h2>${title}</h2><ul class="sound">${items.map((item) => `<li><span class="micro" aria-hidden="true"></span><span>${item}</span></li>`).join("")}</ul></div></section>`;
}

function suit(good, care) {
  const list = (arr, cls) => `<ul class="${cls}">${arr.map((item) => `<li>${item}</li>`).join("")}</ul>`;
  return `<section class="section reveal"><div class="wrap"><h2>What it suits</h2><div class="suit"><div><h3>Good for</h3>${list(good, "ticks")}</div><div><h3>Take care with</h3>${list(care, "plain")}</div></div></div></section>`;
}

function crumbs(items) {
  const lis = items.map((item, index) => {
    const last = index === items.length - 1;
    if (last) return `<li aria-current="page">${item.name}</li>`;
    if (!item.href) return `<li>${item.name}</li>`;
    return `<li><a href="${item.href}">${item.name}</a></li>`;
  }).join("");
  return `<nav class="crumbs wrap" aria-label="Breadcrumb"><ol>${lis}</ol></nav>`;
}

function logo(depth) {
  const a = rel(depth, "images/logo/dons-outdoor-cleaning-logo-transparent");
  return `<a class="logo" href="${href(depth, "home")}"><picture><source type="image/webp" srcset="${a}-h112.webp 136w, ${a}-h136.webp 165w, ${a}-h272.webp 331w" sizes="(max-width: 1019px) 44px, 56px"><img src="${a}-h136.png" alt="Don's Outdoor Cleaning home" width="165" height="136"></picture></a>`;
}

function header(opts) {
  const { depth, id } = opts;
  const service = ["pressure", "mould", "sealing", "epoxy"].includes(id);
  const quote = service ? "#hero-quote" : id === "contact" ? "#quote" : href(depth, "contact");
  const current = (key) => (id === key ? ` aria-current="page"` : "");
  const rows = TILES.map(([tid, icon, name, serviceName]) => `<a href="${href(depth, tid)}"${current(tid)}>${ICONS[icon]}<span><strong>${name}</strong><span class="svc">${serviceName}</span></span></a>`).join("");
  const desk = `<nav class="desk-nav" aria-label="Primary"><div class="nav-drop${service ? " is-section" : ""}"><button class="nav-link" type="button" aria-expanded="false" aria-controls="surfaces-menu">Surfaces</button><div class="nav-panel" id="surfaces-menu">${rows}</div></div><a class="nav-link" href="${href(depth, "areas")}"${current("areas")}>Areas</a><a class="nav-link" href="${href(depth, "about")}"${current("about")}>About</a><a class="nav-link" href="${href(depth, "contact")}"${current("contact")}>Contact</a><a class="nav-phone" href="tel:${TEL}" aria-label="Call Don's Outdoor Cleaning on 0428 652 356">${ICONS.phone}0428 652 356</a><a class="btn btn-red btn-header" href="${quote}">Free quote</a></nav>`;
  const mobRows = TILES.map(([tid, icon, name, serviceName]) => `<a class="surface-link" href="${href(depth, tid)}">${ICONS[icon]}<span><strong>${name}</strong><span class="svc">${serviceName}</span></span></a>`).join("");
  const mob = `<nav class="mob-nav" id="site-nav" aria-label="Mobile"><h2>Surfaces</h2>${mobRows}<a class="plain-link" href="${href(depth, "areas")}">Areas</a><a class="plain-link" href="${href(depth, "about")}">About</a><a class="plain-link" href="${href(depth, "contact")}">Contact</a><a class="plain-link" href="tel:${TEL}">0428 652 356</a><a class="btn btn-red" href="${quote}">Free quote</a></nav>`;
  const toggle = `<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Open menu"><span></span><span></span><span></span></button>`;
  const tools = `<div class="header-tools"><a class="call-sq" href="tel:${TEL}" aria-label="Call 0428 652 356">${ICONS.phone}</a></div>`;
  return `<header class="site-header"><div class="header-inner">${logo(depth)}${desk}${toggle}${tools}</div>${mob}</header>`;
}

function footer(depth) {
  const link = (id, label) => `<li><a href="${href(depth, id)}">${label}</a></li>`;
  const plate = rel(depth, "images/logo/dons-outdoor-cleaning-logo-white-plate-h128");
  return `<div class="pass pass--night pass--divider" aria-hidden="true"><div class="pass__band"></div></div><footer class="site-footer"><div class="wrap"><div class="logo-plate"><img src="${plate}.png" srcset="${plate}.webp" alt="Don's Outdoor Cleaning" width="148" height="128"></div><div class="footer-cols"><div><p class="col-title">Surfaces</p><ul>${TILES.map(([id, , name]) => link(id, name)).join("")}</ul></div><div><p class="col-title">Company</p><ul>${link("about", "About")}${link("areas", "Service areas")}${link("contact", "Contact")}${link("privacy", "Privacy")}</ul></div><div><p class="col-title">Contact</p><ul><li><a href="tel:${TEL}">0428 652 356</a></li><li><a href="mailto:${EMAIL}">${EMAIL}</a></li><li>Call or text, 7 days ${c("hours")}</li></ul></div><div><p class="col-title">Business details</p><ul><li>DLSL Pty Ltd trading as Don's Outdoor Cleaning ${c("trading entity")}</li><li>ABN ${c("ABN")}</li><li>${c("licence line")}</li></ul></div></div><p class="footer-bottom">© 2026 Don's Outdoor Cleaning · Website by FreeWeb</p></div></footer>`;
}

function dock(depth, target) {
  return `<div class="dock"><a href="tel:${TEL}">Call</a><a href="${target}">Free quote</a></div>`;
}

function jsonLd(opts) {
  const business = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITE}/#business`,
    name: "Don's Outdoor Cleaning",
    legalName: "DLSL Pty Ltd",
    telephone: TEL,
    email: EMAIL,
    url: `${SITE}/`,
    image: `${SITE}/images/social/og-image-1200x630.jpg`,
    description: opts.description || "Pressure cleaning, exterior mould removal, concrete sealing and epoxy floors on the Central Coast.",
    areaServed: ["Central Coast NSW", "Newcastle", "Northern Sydney"],
    address: { "@type": "PostalAddress", addressRegion: "NSW", addressCountry: "AU" },
  };
  const blocks = [business];
  if (opts.crumbs?.length) {
    blocks.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: opts.crumbs.filter((item) => item.href || item.name).map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        ...(item.abs ? { item: item.abs } : {}),
      })),
    });
  }
  return blocks.map((block) => `<script type="application/ld+json">${JSON.stringify(block)}</script>`).join("");
}

function head(opts) {
  const url = opts.path === "/" ? `${SITE}/` : `${SITE}${opts.path}`;
  const fonts = `https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@112..125,400;112..125,500;112..125,800&family=Kalam:wght@700&display=swap`;
  const baseFix = opts.notfound ? `<script>(function(){var root="/dons-outdoor-cleaning/";var path=location.pathname;var known=/\\/(pressure-cleaning|mould-removal|concrete-sealing|epoxy-floors|service-areas|about|contact|privacy)\\/?$/.test(path)||/404\\.html$/.test(path)||path.replace(/\\/$/,"")==="/dons-outdoor-cleaning";if(path.indexOf(root)===0&&!known){document.write('<base href="'+location.origin+root+'">');}})();</script>` : "";
  return `${baseFix}<script>document.documentElement.classList.add("js")</script><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${opts.title}</title>${opts.description ? `<meta name="description" content="${opts.description}">` : ""}${opts.notfound ? `<meta name="robots" content="noindex">` : `<link rel="canonical" href="${url}">`}<meta name="theme-color" content="#012556"><meta property="og:title" content="${opts.title}"><meta property="og:description" content="${opts.ogDescription || opts.description || ""}"><meta property="og:type" content="website"><meta property="og:url" content="${url}">${opts.og ? `<meta property="og:image" content="${SITE}/${opts.og}"><meta property="og:image:alt" content="${opts.ogAlt}"><meta name="twitter:card" content="summary_large_image">` : ""}<link rel="icon" href="${rel(opts.depth, "favicon.ico")}" sizes="any"><link rel="icon" type="image/png" sizes="32x32" href="${rel(opts.depth, "favicon-32.png")}"><link rel="apple-touch-icon" href="${rel(opts.depth, "apple-touch-icon.png")}"><link rel="manifest" href="${rel(opts.depth, "site.webmanifest")}"><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="${fonts}" rel="stylesheet">${jsonLd(opts)}`;
}

function page(opts) {
  const html = `<!doctype html>
<html lang="en-AU">
<head>
${head(opts)}
</head>
<body class="${opts.bodyClass || ""}">
<a class="skip" href="#main">Skip to main content</a>
${header(opts)}
<main id="main">
${opts.crumbs ? crumbs(opts.crumbs) : ""}
${opts.main}
</main>
${footer(opts.depth)}
${opts.dock === false ? "" : dock(opts.depth, opts.dockHref)}
<script type="module" src="${rel(opts.depth, "src/main.js")}"></script>
</body>
</html>
`;
  if (html.includes("\u2014") || html.includes("\u2013")) throw new Error(`Dash found in ${opts.file}`);
  const count = (html.match(/<h1[\s>]/g) || []).length;
  if (count !== 1) throw new Error(`${opts.file} has ${count} h1 tags`);
  const file = join(root, opts.file);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

const divider = `<div class="pass pass--divider" aria-hidden="true"><div class="pass__band"></div></div>`;

const homeSteps = [
  ["Send a photo or call.", "Ring, text or use the form. A couple of photos and your suburb is usually enough to start."],
  ["Free quote.", `You get a price for exactly what's included, clean only or clean and seal, before anything is booked. ${c("quotes in writing")}`],
  ["Book a dry day.", "Cleaning, sealing and epoxy all depend on the weather, so we pick a day with a decent forecast."],
  ["The job.", "Plants and furniture get covered or moved, then the clean, then the seal or coat if it's quoted."],
  ["Walk-through.", "We look at it together and tell you how long to keep off it and how to keep it looking good."],
];

const jobSteps = [
  ["Get in touch.", `Call, text or use the form. Photos and a rough size help, or we can come and have a look. ${c("site visits")}`],
  ["Free quote.", `A price with the scope spelled out: clean only, clean and seal, or epoxy, plus any prep. ${c("quotes in writing")}`],
  ["Book a dry day.", "Cleaning and sealing depend on the weather, and epoxy needs a dry slab and time to cure."],
  ["On the day.", `Plants, furniture and doors protected, mould or oil pre-treated, then the clean at the right pressure for the surface. ${c("method")}`],
  ["The finish.", "Colour or clear sealer, or the epoxy system, if it's in the quote."],
  ["Walk-through.", "We look at it together and explain dry or cure times and simple aftercare."],
  ["Keeping it clean.", `A return visit when it's due, if you'd like one. ${c("what maintenance includes")}`],
];

function home() {
  const depth = 0;
  const heroPhoto = picture(depth, {
    base: "images/photos/hero-driveway-pressure-clean-4x5",
    widths: [1280, 960, 640],
    width: 1280,
    height: 1600,
    alt: "A pressure cleaner wand cutting a clean stripe across a dark, stained concrete driveway in front of a brick house.",
    sizes: "(max-width: 860px) 100vw, 42vw",
    eager: true,
    mobile: { max: 860, base: "images/photos/hero-driveway-pressure-clean-mobile-4x5", widths: [1280, 960, 640] },
  });
  const proof = picture(depth, {
    base: "images/photos/mould-wall-split-panorama-21x9",
    widths: [1600, 1200, 800],
    width: 1600,
    height: 685,
    alt: "A rendered wall split down the middle: black and green mould on the left half, clean render on the right half, shrubs below.",
    sizes: "(max-width: 600px) 100vw, 62vw",
    mobile: { max: 600, base: "images/photos/mould-wall-split-square-1x1", widths: [1200, 800] },
  });
  const main = `
<section class="hero-home" id="hero-quote">
  <div class="hero-media">${heroPhoto}</div>
  <div class="hero-shade" aria-hidden="true"></div>
  <div class="hero-copy">
    <h1>Pressure cleaning for driveways, walls and floors.</h1>
    <p class="lead">One local business for the clean and the finish after it, across the Central Coast, Newcastle and Northern Sydney.</p>
    <p class="fine"><a class="hero-call" href="tel:${TEL}">Call 0428 652 356</a></p>
  </div>
  ${compactForm(depth, { id: "hero-form", page: "home", title: "Get a free quote", selected: "" })}
  <p class="anno anno-pass">one pass</p>
</section>
<section class="section"><div class="wrap"><h2 class="section-head">What needs doing at your place?</h2><ul class="surface-list">${tileSet(depth)}</ul><p class="more"><a class="text-link" href="${href(depth, "contact")}?service=not-sure">Not sure? Send a photo →</a></p></div></section>
<section class="section slab proof"><div class="wrap proof-grid"><div class="proof-copy"><h2>Same wall, same visit.</h2><p>Left is what shade and a wet Coast winter do to a rendered wall. Right is the same wall once the mould comes off. Salt air and humidity grow it fast round here.</p><p><a class="text-link" href="${href(depth, "mould")}">More on mould removal →</a></p></div><figure class="proof-fig"><div class="proof-bleed">${proof}<span class="sticker sticker-before">before</span><span class="sticker sticker-after">after</span></div><figcaption class="caption">Example photo: mould on shaded render, cleaned on the right. ${c("photos. Swap for one of Don's own jobs when available")}</figcaption></figure></div></section>
<section class="section reveal"><div class="wrap split"><div class="prose"><h2>One local business, start to finish</h2><p>Don's Outdoor Cleaning is locally owned and based on the Central Coast ${c("base suburb")}. We do the clean and the finish that protects it, so a driveway that gets pressure cleaned can be sealed by the same people, and there's no handing you between trades. ${c("same operator does the clean and the finish")}</p><p>We move the pot plants, cover what needs covering, and leave your garden the way we found it. ${c("approach")}</p><p class="hand signoff">Don's Outdoor Cleaning</p><p><a class="text-link" href="${href(depth, "about")}">More about us →</a></p></div><ul class="statements"><li>Locally owned</li><li>Free quotes</li><li>7 days</li><li class="note">${c("licensed and insured wording")}</li><li class="note">${c("years in business")}</li></ul></div></section>
${hose("How a job goes", homeSteps, true)}
${maintain(depth, `The Coast grows mould and black film back. A regular clean keeps it in check. ${c("maintenance details")}`)}
<section class="section reveal"><div class="wrap regions"><div><a class="region" href="${href(depth, "areas")}#central-coast">Central Coast</a><a class="region" href="${href(depth, "areas")}#newcastle">Newcastle</a><a class="region" href="${href(depth, "areas")}#northern-sydney">Northern Sydney</a></div><p class="muted">Based on the Central Coast ${c("base suburb")}. <a href="${href(depth, "areas")}">See where we go →</a></p></div></section>
${faq("Good questions", [
    ["Do you give free quotes?", "Yes. Send us a few photos and your suburb, or give us a ring, and we'll give you a free quote. No obligation."],
    ["What areas do you cover?", `The Central Coast, Newcastle and Northern Sydney. Most of our jobs are on the Coast, from Woy Woy and Gosford through Terrigal and The Entrance to Wyong. ${c("service area")} The full list is on the <a href="${href(depth, "areas")}">service areas page</a>.`],
    ["Will it damage my property?", `Not if the pressure suits the surface. Concrete and brick can take a lot more than render, paint or soft pavers, and we set up for what's there. Plants and furniture get moved or covered first. ${c("method")}`],
    ["How do I book?", `Call or text <a href="tel:${TEL}">0428 652 356</a>, 7 days ${c("hours")}, or send the form below with a photo of the job.`],
  ])}
${quoteBlock(depth, "home", "Let's take a look at the job")}`;
  page({
    file: "index.html", depth, id: "home", path: "/", bodyClass: "page-home",
    title: "Pressure Cleaning Central Coast | Don's Outdoor Cleaning",
    description: "Driveway pressure cleaning, mould removal, concrete sealing and epoxy garage floors. Free quotes on the Central Coast, Newcastle and Northern Sydney.",
    og: "images/social/og-image-1200x630.jpg",
    ogAlt: "A pressure cleaner wand cutting a clean stripe across a dark concrete driveway.",
    dockHref: "#hero-form", main,
  });
}

function pressure() {
  const depth = 1;
  const photo = picture(depth, {
    base: "images/photos/heroes/hero-pressure-cleaning-driveway-21x9",
    widths: [1600, 1200, 800], width: 1600, height: 685, eager: true, sizes: "100vw",
    alt: "Low view of a dark concrete driveway with a bright clean stripe cut through it by a pressure cleaner wand.",
    mobile: { max: 860, base: "images/photos/driveway-pressure-clean-closeup-3x2", widths: [1600, 1200, 800] },
  });
  const main = `
<section class="hero-stripe"><div class="stripe-photo">${photo}</div><div class="stripe-overlap"><div class="pass"><div class="pass__band"><div class="wrap band-copy"><h1>Driveway and pressure cleaning on the Central Coast</h1><p class="lead">Tyre marks, black algae and the slippery green film that turns up every wet winter. A proper high pressure clean lifts it out of the concrete, not just wets it.</p></div></div></div></div>${compactForm(depth, { id: "hero-quote", page: "pressure-cleaning", title: "Quote for a driveway clean", selected: "driveway" }).replace("quote-form quote-card", "quote-form quote-card stripe-card")}</section>
${sound("Sound like your driveway?", ["Black and slippery after winter", "Tyre marks where the car turns in", "Oil drips under where you park", "Green in the shade by the fence", "Moss and weeds in the joints", "Leaf stain from the tree out front", "Grey and tired, and you're selling soon", "Paths you're nervous walking on in the rain"])}
<section class="section reveal"><div class="wrap"><h2>What comes off</h2><p class="lead">Most of what makes a driveway look old is sitting on top of it. Here's what a pressure clean usually shifts.</p><div class="comes"><article><h3>Tyre marks</h3><p>The black arcs where cars turn in mostly lift with heat and pressure, though old, baked-in marks can leave a shadow.</p><span class="mini-pass" aria-hidden="true"></span></article><article><h3>Black algae</h3><p>The dark film that goes slippery in the rain lives in the top of the concrete, and a good clean brings the grey back.</p><span class="mini-pass" aria-hidden="true"></span></article><article><h3>Moss in the joints</h3><p>The green between pavers and in control joints comes out, and you can see the lines in your paving again.</p><span class="mini-pass" aria-hidden="true"></span></article><article><h3>Dirt and leaf stains</h3><p>Mud splash, gum leaf tannin and general grime come off, and the surface dries back to its real colour.</p><span class="mini-pass" aria-hidden="true"></span></article></div><p class="more">Oil is the stubborn one. Some stains come right out, some fade a long way. We'll tell you which yours is before we quote. ${c("oil stain treatment")}</p></div></section>
${hose("How we do it", [
    ["Clear and cover.", "Cars out, bins and pot plants moved, door seals and garden edges protected."],
    ["Pre-treat the worst.", `Oil, algae and heavy black spots get treated first so the clean does more. ${c("pre-treatment products")}`],
    ["One pass at a time.", "The wand leaves a clean line behind it, so you can see the old colour come back, then everything gets rinsed off and the edges tidied."],
  ])}
${suit(
    ["Concrete driveways", "Front paths and side passages", "Patios and entertaining areas", "Pavers", "Brick paving and steps", `Brickwork ${c("surface list")}`],
    [`Render and painted walls (see <a href="${href(depth, "mould")}">Walls &amp; render</a>)`, "Soft, old or crumbling pavers", "Sandstone", `Timber decks ${c("decks")}`, `Roofs ${c("roof cleaning offered or not")}`],
  )}
${maintain(depth, `A driveway under trees goes green again. A regular clean is quicker and cheaper than a big one. ${c("maintenance interval and pricing approach")}`)}
${faq("Driveway questions", [
    ["Will pressure cleaning damage my driveway?", `Plain concrete and brick handle it well. Exposed aggregate, old pavers and anything already crumbling get a lower setting and a closer look first. If a surface is too far gone, we'll say so before we start. ${c("method")}`],
    ["Will the oil stains come out?", `Fresh ones often do. Old ones that have soaked in usually fade rather than vanish. Send a photo and we'll give you a straight answer. ${c("oil stain treatment")}`],
    ["Can't I just hire a pressure washer?", `You can. The usual trouble is stripes and wand marks from holding it too close, and etching soft surfaces. A commercial machine with a surface cleaner gives an even finish over a big driveway. ${c("equipment")}`],
    ["How long does a driveway take, and when can I drive on it?", `${c("typical job time.")} Concrete is usually dry enough to walk on soon after, depending on sun and shade. ${c("dry time")}`],
    ["Should I seal it afterwards?", `If you want it to stay looking good, it's worth thinking about. Sealing straight after a clean locks the colour in. <a href="${href(depth, "sealing")}">See Patios &amp; concrete →</a>`],
  ])}
${otherSurfaces(depth, "pressure")}
${quoteBlock(depth, "pressure-cleaning", "Let's get the black off your driveway", "driveway")}`;
  page({
    file: "pressure-cleaning/index.html", depth, id: "pressure", path: "/pressure-cleaning/",
    title: "Driveway Pressure Cleaning Central Coast | Don's",
    description: "Driveway and path pressure cleaning on the Central Coast. Tyre marks, black algae and moss off concrete, pavers and brick. Free quotes, 7 days.",
    og: "images/social/og-pressure-cleaning-1200x630.jpg",
    ogAlt: "Low view of a dark concrete driveway with a clean stripe cut through it by a pressure cleaner wand.",
    crumbs: [{ name: "Home", href: href(depth, "home"), abs: `${SITE}/` }, { name: "Surfaces" }, { name: "Driveways & paths", abs: `${SITE}/pressure-cleaning/` }],
    dockHref: "#hero-quote", main,
  });
}

function mould() {
  const depth = 1;
  const photo = picture(depth, {
    base: "images/photos/heroes/hero-mould-removal-wall-split-1x1",
    widths: [1200, 800], width: 1200, height: 1200, eager: true, sizes: "(max-width: 860px) 100vw, 50vw",
    alt: "Square close crop of a rendered wall: black mould on the left, clean render on the right, split down the centre.",
  });
  const main = `
<section class="hero-split hero-mould"><div class="pass pass--mould"><div class="pass__band"><div class="band-copy"><h1>Exterior mould removal on the Central Coast</h1><p class="lead">The black on the shady wall, the green under the eaves. We get it off without taking your paint with it. ${c("mould method")}</p></div></div>${mouldForm(depth)}</div><figure class="mould-photo">${photo}<span class="sticker sticker-before">before</span><span class="sticker sticker-after">after</span></figure></section>
${sound("Sound like your walls?", ["Black spots spreading on the south side", "Green streaks under the eaves", "The wall behind the hot water system", "Grey film on painted brick", "Mould on the retaining wall by the drive", "It came back after you scrubbed it", "The house is going on the market", "The paint's good, the wall just looks dirty"])}
<section class="section reveal"><div class="wrap return-grid"><div class="prose"><h2>Why it comes back on the Coast</h2><p>Mould and algae love three things, and the Coast hands out all three. Humid air off the ocean and the lakes. Shade from the house next door, the fence or the tree you'd never cut down. And damp that sits on a south-facing wall for days after rain.</p><p>Salt air doesn't help either. It leaves a film on render and paint that holds moisture, and a wall that stays damp is a wall that grows something.</p><p>So it comes back. How fast depends on your wall: a sunny, breezy one might go years, a shaded one by the lake much sooner. Cleaning it before it gets a hold is easier on the paint and on your wallet. ${c("products and how long results last")}</p></div><aside class="return-panel"><div class="return-bar" aria-hidden="true"></div><p class="hand">month 1 → month 12</p><p class="caption">Illustration only. How fast it returns depends on sun, shade and airflow at your place.</p></aside></div></section>
${hose("How we do it", [
    ["Check the wall.", "We look at the paint and render first. If it's flaking or chalky, we tell you before we touch it."],
    ["Treat the growth.", `The mould gets treated so it lets go of the surface. ${c("products used")}`],
    ["Clean it off gently.", `Render and paint get a lighter touch than a driveway, then the wall and the garden bed below get rinsed. ${c("soft wash or low pressure")}`],
  ], true)}
${suit(
    ["Rendered walls", "Painted brick", "Bare brick and block", "Under the eaves", "Retaining and garden walls", `Fences ${c("surface list")}`],
    ["Flaking or chalky paint", "Timber cladding", `Colorbond ${c("surfaces Don won't clean")}`, `Roofs ${c("roof cleaning offered or not")}`, `Sandstone ${c("surfaces Don won't clean")}`],
  )}
${maintain(depth, `Shaded walls on the Coast grow it back. A yearly treat keeps it in check. ${c("interval")}`)}
${faq("Mould questions", [
    ["Will it damage my render or paint?", `Not if it's done gently. High pressure on render can strip paint and leave marks, which is why we check the wall first and keep the pressure down. If the paint is already failing, we'll tell you. ${c("method")}`],
    ["How long until the mould comes back?", `It depends on shade and airflow. Sunny walls stay clean much longer than a damp south side. ${c("typical result")}`],
    ["Is it safe for my plants and pets?", `We rinse the garden beds and ask you to keep pets inside while we work. ${c("products and their safety notes")}`],
    ["Can you do two-storey walls?", c("height work offered and how")],
    ["Do I need to be home?", `Not always. We'll need access to the walls and an outside tap. ${c("water and access needs")}`],
  ])}
${otherSurfaces(depth, "mould")}
${quoteBlock(depth, "mould-removal", "Send us a photo of the wall", "mould")}`;
  page({
    file: "mould-removal/index.html", depth, id: "mould", path: "/mould-removal/",
    title: "Exterior Mould Removal Central Coast | Don's",
    description: "Exterior mould removal on the Central Coast. Black and green growth off render, painted brick and eaves, without stripping the paint. Free quotes.",
    og: "images/social/og-mould-removal-1200x630.jpg",
    ogAlt: "A rendered wall with black mould on the left and clean render on the right.",
    crumbs: [{ name: "Home", href: href(depth, "home"), abs: `${SITE}/` }, { name: "Surfaces" }, { name: "Walls & render", abs: `${SITE}/mould-removal/` }],
    dockHref: "#hero-quote", main,
  });
}

function sealing() {
  const depth = 1;
  const photo = picture(depth, {
    base: "images/photos/heroes/hero-concrete-sealing-aggregate-4x5",
    widths: [1280, 960, 640], width: 1280, height: 1600, eager: true, sizes: "(max-width: 860px) 100vw, 55vw",
    alt: "A freshly sealed exposed aggregate path with a wet-look sheen, a roller resting at the lower right, lawn and plants beside it.",
  });
  const main = `
<section class="hero-split hero-seal"><figure class="seal-photo">${photo}</figure><div class="pass pass--seal"><div class="pass__band"><div class="band-copy"><h1>Concrete sealing on the Central Coast, clear or colour</h1><p class="lead">Sealing is the bit that keeps it looking good. We clean the concrete properly first, then seal it, so stains sit on top instead of soaking in.</p></div></div>${compactForm(depth, { id: "hero-quote", page: "concrete-sealing", title: "Quote for sealing", selected: "sealing" })}</div></section>
${sound("Sound like your concrete?", ["Colour's faded to a dull grey", "Exposed aggregate has lost its shine", "Patchy where the old sealer's worn off", "Coloured driveway gone pale in the sun", "Stains soak straight in", "Water sits in the surface instead of beading", "You've just had it cleaned and want it to stay that way", "The patio looks tired next to the new outdoor setting"])}
<section class="section reveal"><div class="wrap"><h2>Clear or colour?</h2><p class="lead">Clear if you like the colour, tinted if it's faded. Here's how to pick.</p><div class="finish-grid"><article class="finish"><h3>Clear sealer</h3><ul><li>Keeps the colour you've already got</li><li>Brings up the stones in exposed aggregate</li><li>Best when the concrete's in decent nick and just needs protecting</li></ul></article><article class="finish finish-colour"><div class="tint-band" aria-hidden="true"></div><div class="finish-body"><h3>Colour sealer</h3><ul><li>Brings back faded or patchy coloured concrete</li><li>Evens out the look of an old slab</li><li>Colour range: ${c("colours offered; samples only if Don supplies real ones")}</li></ul></div></article></div><p class="recoat">Either way, a seal wears with sun and car traffic. Expect to reseal every ${c("reseal interval")}, depending on the product and how much sun your concrete gets. ${c("sealer types used")}</p></div></section>
${hose("How we do it", [
    ["Clean it properly.", "A full pressure clean first, because sealing over dirt just locks the dirt in."],
    ["Let it dry.", "Sealer needs a dry slab, so we give it time and watch the forecast."],
    ["Seal it.", `Clear or colour goes on in even coats, then you keep off it until it's cured. ${c("coats and walk-on and drive-on times")}`],
  ], true)}
${suit(
    ["Exposed aggregate driveways and paths", "Plain concrete driveways", "Coloured concrete that's faded", "Patios and alfresco areas", `Pool surrounds ${c("surface list")}`],
    [`New concrete that hasn't finished curing ${c("minimum age")}`, "Slabs that stay damp", "Concrete sealed before with an unknown product", `Pavers ${c("paver sealing offered")}`],
  )}
${maintain(depth, `A seal doesn't last forever in Coast sun. A clean and reseal every ${c("interval")} keeps the colour in.`)}
${faq("Sealing questions", [
    ["Is sealing worth it?", "If you want the clean to last, yes. Sealer helps stains and water sit on top instead of soaking in, and colour seal brings faded concrete back."],
    ["How long does sealer last?", `It depends on the product, the traffic and the sun. ${c("sealers used and typical life")}`],
    ["When can I walk and drive on it?", `${c("walk-on and drive-on times.")} We'll tell you on the day, and it's worth parking on the street overnight.`],
    ["Will it be slippery?", `Some sealers can be slick when wet. ${c("anti-slip additive offered")}`],
    ["What if it rains?", "Sealer needs a dry slab and a dry forecast, so if rain's coming we move the day."],
  ])}
${otherSurfaces(depth, "sealing")}
${quoteBlock(depth, "concrete-sealing", "Let's bring the colour back", "sealing")}`;
  page({
    file: "concrete-sealing/index.html", depth, id: "sealing", path: "/concrete-sealing/",
    title: "Concrete Sealing Central Coast, Clear & Colour | Don's",
    description: "Clear and colour concrete sealing on the Central Coast. We clean first, then seal driveways, paths and exposed aggregate. Free local quotes.",
    og: "images/social/og-concrete-sealing-1200x630.jpg",
    ogAlt: "A freshly sealed exposed aggregate path with a wet-look sheen.",
    crumbs: [{ name: "Home", href: href(depth, "home"), abs: `${SITE}/` }, { name: "Surfaces" }, { name: "Patios & concrete", abs: `${SITE}/concrete-sealing/` }],
    dockHref: "#hero-quote", main,
  });
}

function epoxy() {
  const depth = 1;
  const labels = [
    ["top coat", 54.375, 16.2],
    ["flake", 59.688, 33.1],
    ["base coat", 65, 50],
    ["prep", 70.313, 66.9],
    ["concrete", 75.625, 83.8],
  ].map(([label, x, y]) => `<span class="layer-label" style="left:${x}%;top:${y}%">${label}</span>`).join("");
  const heroPhoto = picture(depth, {
    base: "images/photos/heroes/hero-epoxy-floors-garage-4x5",
    widths: [1280, 960, 640], width: 1280, height: 1600, eager: true,
    sizes: "(max-width: 860px) 100vw, 55vw",
    alt: "A glossy grey flake epoxy garage floor reflecting the trees outside, with the roller door open to a sunny yard.",
  });
  const photo = picture(depth, {
    base: "images/photos/epoxy-flake-garage-floor-3x2",
    widths: [1600, 1200, 800], width: 1600, height: 1066, sizes: "100vw",
    alt: "A grey flake epoxy garage floor with a glossy reflection, roller door open to the yard.",
  });
  const diagram = `<figure class="layers layers-support"><img src="${rel(depth, "images/generated/epoxy-layer-stack-GENERATED.svg")}" alt="Diagram of a typical epoxy floor system, from bare concrete up through prep, base coat, flake and top coat." width="640" height="284">${labels}<figcaption class="caption">A typical system. ${c("Don's system")}</figcaption></figure>`;
  const main = `
<section class="hero-split hero-seal hero-epoxy"><figure class="seal-photo epoxy-hero-photo">${heroPhoto}<figcaption class="caption">Example photo. ${c("photo hero in place of the layer-diagram hero")}</figcaption></figure><div class="pass pass--epoxy"><div class="pass__band"><div class="band-copy"><h1>Epoxy garage floors on the Central Coast</h1><p class="lead">Garage floors that wipe clean, not soak up every oil drip. No more dust, no more stains, and it looks finished every time the roller door goes up.</p></div></div>${compactForm(depth, { id: "hero-quote", page: "epoxy-floors", title: "Quote for an epoxy floor", selected: "epoxy" })}</div></section>
${sound("Sound like your garage?", ["Grey dust on everything", "Oil stain under the car", "Hairline cracks across the slab", "Old paint peeling off in patches", "Hard to sweep, never looks clean", "You've turned it into a gym or workshop", "Tyre marks where the car sits", "It's the first thing buyers see from the street"])}
${hose("How we do it", [
    ["Prep the slab.", `Oil out, cracks filled, and the surface opened up so the coating can grip. ${c("prep method, e.g. grinding")}`],
    ["Base coat and flake.", `The base goes down, then the flake if you've chosen it. ${c("finishes offered")}`],
    ["Top coat and cure.", `A clear top coat seals it in, then it's left alone to cure. ${c("cure times")}`],
  ], true)}
<section class="section"><div class="wrap">${diagram}<figure class="photo-block">${photo}<span class="sticker sticker-wipe">wipes clean</span><figcaption class="caption">Example photo of a flake finish. ${c("photos")}</figcaption></figure><h2 class="more">Prep is the job</h2><div class="prose"><p>Most epoxy floors that fail, fail because of the prep, not the epoxy. Oil in the concrete, old paint and a smooth, sealed surface all stop it gripping. Getting the slab right is most of the work and most of what changes the price. That's why we like to see the floor before we quote.</p><p class="more">Moisture matters too. Concrete that draws damp up from below can push a coating off. We check the slab before we start, and if it's too damp, we'll tell you rather than coat it anyway. ${c("moisture testing")}</p><p class="more">Then it needs time. Epoxy cures in stages: light foot traffic first, then the car a while later. ${c("walk-on and drive-on times")} Plan to have the garage empty for a few days. ${c("typical job length")}</p></div></div></section>
${suit(
    ["Single and double garages", `Workshop and shed floors ${c("surface list")}`, `Under-house storage areas ${c("surface list")}`],
    [`Outdoor slabs in full sun ${c("outdoor epoxy offered")}`, "Slabs with rising damp", "Floors with large cracks or movement", `Floors with an old coating still on ${c("removal offered")}`],
  )}
${maintain(depth, `An epoxy floor needs a sweep and a mop, not a pressure clean. Ask us what keeps it looking new. ${c("aftercare advice")}`)}
${faq("Epoxy questions", [
    ["How much does an epoxy garage floor cost?", `It depends on the size of the garage, the state of the slab and the finish you pick. Prep makes the biggest difference. Send us a photo and the rough size for a free quote. ${c("prices stay off the site")}`],
    ["What finishes can I choose?", `The photo here is a flake finish, the speckled one. ${c("finishes offered, e.g. flake, solid colour, metallic")}`],
    ["How long before I can park on it?", `${c("cure times.")} Foot traffic comes first, the car later.`],
    ["Will it peel?", `Peeling usually comes down to prep or damp in the slab, which is why we spend the time on both. ${c("any workmanship warranty")}`],
    ["Is epoxy slippery?", `A smooth gloss can be slick when wet. Flake adds some grip. ${c("anti-slip options")}`],
  ])}
${otherSurfaces(depth, "epoxy")}
${quoteBlock(depth, "epoxy-floors", "Let's have a look at the slab", "epoxy")}`;
  page({
    file: "epoxy-floors/index.html", depth, id: "epoxy", path: "/epoxy-floors/",
    title: "Epoxy Garage Floors Central Coast | Don's Outdoor Cleaning",
    description: "Epoxy garage floors on the Central Coast. Proper slab prep, flake finishes and a floor that wipes clean. Send a photo for a free quote.",
    og: "images/social/og-epoxy-floors-1200x630.jpg",
    ogAlt: "A grey flake epoxy garage floor with a glossy reflection.",
    crumbs: [{ name: "Home", href: href(depth, "home"), abs: `${SITE}/` }, { name: "Surfaces" }, { name: "Garage floors", abs: `${SITE}/epoxy-floors/` }],
    dockHref: "#hero-quote", main,
  });
}

function suburbs(list) {
  return `<p>${c("service area")}</p><ul class="suburbs">${list.map((item) => `<li>${item}</li>`).join("")}</ul><p>Not listed? <a href="tel:${TEL}">Call and ask</a>.</p>`;
}

function areas() {
  const depth = 1;
  const coast = ["Killarney Vale", "Bateau Bay", "Long Jetty", "The Entrance", "The Entrance North", "Berkeley Vale", "Tumbi Umbi", "Shelly Beach", "Toowoon Bay", "Chittaway", "Tuggerah", "Wyong", "Gorokan", "Toukley", "Lake Haven", "Budgewoi", "Lake Munmorah", "Hamlyn Terrace", "Warnervale", "Ourimbah", "Lisarow", "Niagara Park", "Narara", "Wyoming", "Gosford", "East Gosford", "Springfield", "Erina", "Terrigal", "Wamberal", "Forresters Beach", "Avoca Beach", "Kincumber", "Green Point", "Saratoga", "Umina Beach", "Ettalong", "Woy Woy", "Kariong"];
  const newcastle = ["Belmont", "Swansea", "Charlestown", "Warners Bay", "Cardiff", "Glendale", "Wallsend", "Newcastle", "Hamilton", "Merewether", "Adamstown", "Kotara", "Mayfield", "Toronto", "Morisset"];
  const sydney = ["Hornsby", "Asquith", "Mount Colah", "Berowra", "Wahroonga", "Turramurra", "Pymble", "Gordon", "Lindfield", "Roseville", "Chatswood", "Willoughby", "Lane Cove", "North Ryde", "Epping", "Pennant Hills", "Cherrybrook", c("Castle Hill and the Hills"), c("Northern Beaches")];
  const main = `
<section class="pass areas-hero"><div class="pass__band"><div class="wrap band-copy"><h1>Where we work</h1><p class="lead">Based on the Central Coast ${c("base suburb")}, heading up to Newcastle and down to Northern Sydney. ${c("travel radius")}</p><div class="areas-actions"><a class="btn btn-navy" href="tel:${TEL}">Is my suburb covered? Call 0428 652 356</a><a class="btn btn-red" href="#quote">Get a free quote</a></div></div></div></section>
<section class="section reveal"><div class="wrap"><div class="coast-fig"><svg viewBox="0 0 420 640" role="img" aria-labelledby="coastTitle"><title id="coastTitle">Diagram of the three service regions from north to south: Newcastle and Lake Macquarie, the Central Coast, and Northern Sydney.</title><path d="M60 30 C 84 120, 36 170, 60 250 S 36 400, 60 470 S 84 560, 60 615" fill="none" stroke="#012556" stroke-width="3" stroke-linecap="round"/><a href="#newcastle"><circle cx="60" cy="110" r="10" fill="#012556"/></a><a href="#central-coast"><circle cx="58" cy="330" r="15" fill="#012556"/><circle cx="58" cy="330" r="3" fill="#D3010A"/></a><a href="#northern-sydney"><circle cx="62" cy="545" r="10" fill="#012556"/></a></svg><div class="coast-names"><a href="#newcastle" style="top:17.2%">Newcastle &amp; Lake Macquarie ${c("Lake Macquarie in scope")}</a><a class="home-name" href="#central-coast" style="top:51.6%">Central Coast<span class="hand">home base</span></a><a href="#northern-sydney" style="top:85.2%">Northern Sydney</a></div></div></div></section>
<section class="section region-block reveal" id="central-coast"><div class="wrap"><h2>Central Coast</h2><p class="prose">Home base, and where most of our driveways, walls and garage floors are. Pressure cleaning, mould removal, sealing and epoxy right across the Coast, from the peninsula to the lakes.</p>${suburbs(coast)}</div></section>
${divider}
<section class="section slab region-block reveal" id="newcastle"><div class="wrap"><h2>Newcastle &amp; Lake Macquarie</h2><p class="prose">Up the M1 for driveways, mouldy walls and garage floors in Newcastle and around the lake. Ring first and we'll tell you straight if we can get there. ${c("Newcastle and Lake Macquarie in scope")}</p>${suburbs(newcastle)}</div></section>
${divider}
<section class="section region-block reveal" id="northern-sydney"><div class="wrap"><h2>Northern Sydney</h2><p class="prose">Down the freeway to Hornsby, the upper North Shore and around. Pressure cleaning and sealing for driveways and paths, and the same mould and epoxy work we do on the Coast. ${c("Northern Sydney in scope")}</p>${suburbs(sydney)}</div></section>
${faq("Getting to you", [
    ["Do you charge for travel?", c("travel charges, if any, for jobs further out")],
    ["How far do you go?", `Most of our jobs are on the Central Coast. We also head up to Newcastle and down to Northern Sydney. ${c("travel radius")} If you're further out, ring us and we'll tell you straight if we can get there.`],
    ["Do you work weekends?", `We're available 7 days. ${c("hours and public holidays")}`],
  ])}
${quoteBlock(depth, "service-areas", "Tell us where the job is")}`;
  page({
    file: "service-areas/index.html", depth, id: "areas", path: "/service-areas/",
    title: "Central Coast, Newcastle & Northern Sydney | Don's",
    description: "Pressure cleaning, mould removal, sealing and epoxy across the Central Coast, Newcastle, Lake Macquarie and Northern Sydney. Check your suburb.",
    og: "images/social/og-image-1200x630.jpg",
    ogAlt: "A pressure cleaner wand cutting a clean stripe across a dark concrete driveway.",
    crumbs: [{ name: "Home", href: href(depth, "home"), abs: `${SITE}/` }, { name: "Service areas", abs: `${SITE}/service-areas/` }],
    dockHref: "#quote", main,
  });
}

function about() {
  const depth = 1;
  const main = `
<section class="about-hero"><div class="pass pass--about"><div class="pass__band"><div class="band-copy"><h1>Locally owned, and it shows</h1><p class="lead">Don's Outdoor Cleaning is a Central Coast business. Driveways, walls, patios and garage floors, done properly by people who live round here. ${c("base suburb")}</p></div></div></div><aside class="note-card"><p>Thanks for having a look. We're a local business, so the job you book is the job we turn up to do, and we're happy to talk it through before anything's booked. Send a photo and we'll tell you honestly what it needs.</p><p class="hand">Don's Outdoor Cleaning</p></aside></section>
<section class="section reveal"><div class="wrap story"><h2>The short story</h2><p>Don's Outdoor Cleaning does four trades that belong together: pressure cleaning, exterior mould removal, concrete colour and clear sealing, and epoxy floors. We've been at it for ${c("years in business")}.</p><p>The business belongs to Don ${c("owner surname, or first name only")}, and it's based on the Central Coast ${c("base suburb")}. We work up and down the Coast and head to Newcastle and Northern Sydney too.</p><p>Most jobs start the same way: someone looks at a black driveway or a green wall and wonders if it'll ever come back. More often than you'd think, it does.</p></div></section>
<section class="section slab reveal"><div class="wrap"><h2>How we look after your place</h2><p class="caption">${c("approach")}</p><ul class="care"><li><h3>Plants and furniture first.</h3><p>Pot plants get moved, garden beds get covered or rinsed, and outdoor furniture goes somewhere dry.</p></li><li><h3>The right pressure for the surface.</h3><p>Concrete gets the full force, render and paint get a gentle touch. We set up for what's there.</p></li><li><h3>A clear quote.</h3><p>You know what's included, clean only, clean and seal, or the full floor, before anything is booked. ${c("quotes in writing")}</p></li><li><h3>Clean up after.</h3><p>Paths rinsed, edges tidied, and your place left the way we found it, minus the grime.</p></li></ul></div></section>
${hose("From first call to finished", jobSteps)}
<section class="section reveal"><div class="wrap"><h2>Business details</h2><dl class="details"><div><dt>Trading name</dt><dd>Don's Outdoor Cleaning ${c("business name apostrophe")}</dd></div><div><dt>Business entity</dt><dd>DLSL Pty Ltd ${c("trading entity")}</dd></div><div><dt>ABN</dt><dd>${c("ABN")}</dd></div><div><dt>Licence</dt><dd>${c("licence type and number, or remove this row")}</dd></div><div><dt>Insurance</dt><dd>${c("insurance type and cover, or remove this row")}</dd></div><div><dt>Areas</dt><dd>Central Coast, Newcastle and Northern Sydney</dd></div><div><dt>Hours</dt><dd>7 days ${c("hours")}</dd></div><div><dt>Phone</dt><dd><a href="tel:${TEL}">0428 652 356</a></dd></div><div><dt>Email</dt><dd><a href="mailto:${EMAIL}">${EMAIL}</a></dd></div></dl></div></section>
${quoteBlock(depth, "about", "Let's take a look at the job")}`;
  page({
    file: "about/index.html", depth, id: "about", path: "/about/",
    title: "About Don's Outdoor Cleaning | Locally Owned, Central Coast",
    description: "Locally owned outdoor cleaning on the Central Coast. How we look after your place, how a job runs, and our business details.",
    og: "images/social/og-image-1200x630.jpg",
    ogAlt: "A pressure cleaner wand cutting a clean stripe across a dark concrete driveway.",
    crumbs: [{ name: "Home", href: href(depth, "home"), abs: `${SITE}/` }, { name: "About", abs: `${SITE}/about/` }],
    dockHref: "#quote", main,
  });
}

function contact() {
  const depth = 1;
  const main = `
<section><div class="pass pass--contact"><div class="pass__band"><div class="wrap band-copy"><h1>Let's take a look at the job</h1></div></div></div><div class="quote-navy on-navy"><div class="wrap quote-grid"><div class="quote-contact"><a class="big-phone" href="tel:${TEL}">0428 652 356</a><p>Call or text, 7 days. ${c("hours")}</p><a class="mail" href="mailto:${EMAIL}">${EMAIL}</a><p>Central Coast · Newcastle · Northern Sydney</p><p>If we're halfway down a driveway we mightn't pick up. Leave your name and suburb and we'll ring you back.</p><p class="hand">A photo of the job helps heaps</p></div><div class="form-card">${fullForm(depth, "contact")}</div></div></div></section>
${hose("What happens next", [
    ["You send it.", "The form, a text or a call. Photos help."],
    ["We quote it, free.", `We come back with a price ${c("response time")}, or arrange a look if the photos aren't enough.`],
    ["We book a dry day.", "Once you're happy, we pick a day with a decent forecast."],
  ])}
<section class="section slab reveal"><div class="wrap"><h2>Other ways to reach us</h2><div class="reach" style="margin-top:1.5rem"><p><span>Phone</span><a href="tel:${TEL}">0428 652 356</a></p><p><span>Email</span><a href="mailto:${EMAIL}">${EMAIL}</a></p><p><span>Hours</span><strong>7 days ${c("hours")}</strong></p></div></div></section>
${faq("Before you send it", [
    ["What photos should I send?", "One wide shot so we can see the whole area, and one close-up of the worst bit. Phone photos are fine."],
    ["Is the quote really free?", "Yes. No obligation, and no pressure."],
    ["What if the weather turns on the day?", "Cleaning can often go ahead in light weather, but sealing and epoxy need a dry slab and a dry forecast. If it's not right, we move the day."],
    ["How do I pay?", c("payment methods, deposit on coatings jobs, and when payment is due")],
  ])}`;
  page({
    file: "contact/index.html", depth, id: "contact", path: "/contact/", bodyClass: "page-contact",
    title: "Free Quote | Don's Outdoor Cleaning",
    description: "Call or text 0428 652 356, 7 days, or send a photo of the job for a free quote on pressure cleaning, mould removal, sealing or epoxy floors.",
    og: "images/social/og-image-1200x630.jpg",
    ogAlt: "A pressure cleaner wand cutting a clean stripe across a dark concrete driveway.",
    crumbs: [{ name: "Home", href: href(depth, "home"), abs: `${SITE}/` }, { name: "Contact", abs: `${SITE}/contact/` }],
    dock: false, main,
  });
}

function privacy() {
  const depth = 1;
  const main = `
<section><div class="pass pass--slim"><div class="pass__band"><div class="wrap band-copy"><h1>Privacy</h1></div></div></div></section>
<section class="section"><div class="wrap privacy"><p>This page explains how Don's Outdoor Cleaning handles the details you send through our quote forms: your name, phone, email, suburb, message and any photos.</p><p>${c("privacy text. FreeWeb standard wording, with the business name, contact email donsoutdoorcleaning2017@gmail.com, what is collected (name, phone, email, suburb, message, photos), why (to quote and do the job), where it is stored (form provider), and how to ask for it to be deleted")}</p><p>Until that wording is signed off, here is the working version. We use what you send so we can quote the job and, if you go ahead, do the work. We do not sell those details. The form is handled by the site host. To ask for a copy or for it to be deleted, email <a href="mailto:${EMAIL}">${EMAIL}</a> or ring <a href="tel:${TEL}">0428 652 356</a>.</p><p>Last updated: ${c("date")}</p><p><a class="text-link" href="${href(depth, "contact")}">Get a free quote →</a></p></div></section>`;
  page({
    file: "privacy/index.html", depth, id: "privacy", path: "/privacy/",
    title: "Privacy | Don's Outdoor Cleaning",
    description: "How Don's Outdoor Cleaning handles the details you send through our quote forms.",
    og: "images/social/og-image-1200x630.jpg",
    ogAlt: "A pressure cleaner wand cutting a clean stripe across a dark concrete driveway.",
    crumbs: [{ name: "Home", href: href(depth, "home"), abs: `${SITE}/` }, { name: "Privacy", abs: `${SITE}/privacy/` }],
    dockHref: href(depth, "contact"), main,
  });
}

function missing() {
  const depth = 0;
  const main = `<div class="page-404"><div class="pass pass--miss"><div class="pass__band"><div class="wrap band-copy"><h1>Missed a spot.</h1><p class="lead">That page isn't here. It might have moved, or the link had a typo. Pick your surface below and you're back on track.</p></div></div></div><section class="section"><div class="wrap"><ul class="surface-list">${tileSet(depth)}</ul><p class="phone-line"><a class="btn btn-navy" href="tel:${TEL}">Or call 0428 652 356</a></p><p class="more"><a class="text-link" href="${href(depth, "home")}">Back to the home page →</a></p></div></section></div>`;
  page({
    file: "404.html", depth, id: "missing", path: "/404.html", notfound: true, bodyClass: "page-404",
    title: "Page Not Found | Don's Outdoor Cleaning",
    dockHref: href(depth, "contact"), main,
  });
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
console.log("Rendered 10 pages");
