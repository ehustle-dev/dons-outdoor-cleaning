import sharp from "sharp";
import { existsSync, mkdirSync, readdirSync, unlinkSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const SRC = "D:/Projects/_briefs/dons-outdoor-cleaning/client-photos-2026-11-30";
const OUT = join(root, "public/images/photos/jobs");
const OG = join(root, "public/images/social");

mkdirSync(OUT, { recursive: true });
mkdirSync(OG, { recursive: true });

const ROTATE_90_CW = new Set([1, 2, 3, 5, 6, 7, 8, 10, 11, 13, 14, 15]);
const written = [];

function nUSM(n) {
  return join(SRC, `nUSMhfqBfrfqlmvvyU2o-${String(n).padStart(2, "0")}.jpeg`);
}

function GFG(n) {
  const base = join(SRC, `GFG7xbz1XriBLA9idaEA-${String(n).padStart(2, "0")}`);
  for (const ext of [".jpeg", ".png", ".jpg"]) {
    if (existsSync(base + ext)) return base + ext;
  }
  throw new Error(`missing GFG-${String(n).padStart(2, "0")}`);
}

/** contrast(1.04) + saturate(0.96); no EXIF auto-rotate. */
function grade(img) {
  return img.modulate({ saturation: 0.96 }).linear(1.04, -(128 * 0.04));
}

function pipeline(path, rotate90cw = false) {
  let img = sharp(path, { failOn: "none" });
  if (rotate90cw) img = img.rotate(90);
  return grade(img);
}

function focalRect(w, h, ratio, position) {
  const [rw, rh] = ratio;
  const target = rw / rh;
  let cropW;
  let cropH;
  if (w / h > target) {
    cropH = h;
    cropW = Math.round(h * target);
  } else {
    cropW = w;
    cropH = Math.round(w / target);
  }
  let fx = 0.5;
  let fy = 0.5;
  if (typeof position === "object" && position !== null) {
    fx = position.left ?? 0.5;
    fy = position.top ?? 0.5;
  } else if (position === "north" || position === "top") {
    fy = 0.2;
  } else if (position === "south") {
    fy = 0.75;
  }
  let left = Math.round(fx * w - cropW / 2);
  let top = Math.round(fy * h - cropH / 2);
  left = Math.max(0, Math.min(w - cropW, left));
  top = Math.max(0, Math.min(h - cropH, top));
  return { left, top, width: cropW, height: cropH };
}

async function coverMaster(img, ratio, position, maxW) {
  const raw = await img.toBuffer();
  const work = sharp(raw);
  const meta = await work.metadata();
  const w = meta.width ?? 0;
  const h = meta.height ?? 0;
  const [rw, rh] = ratio;
  const crop = focalRect(w, h, ratio, position);
  let tw = Math.min(maxW, crop.width);
  let th = Math.round((tw * rh) / rw);
  if (
    typeof position === "string" &&
    position !== "centre" &&
    !["north", "south", "top"].includes(position)
  ) {
    return sharp(raw).resize(tw, th, { fit: "cover", position }).jpeg({
      quality: 86,
      mozjpeg: true,
    });
  }
  return sharp(raw)
    .extract(crop)
    .resize(tw, th, { fit: "fill" })
    .jpeg({ quality: 86, mozjpeg: true });
}

async function emitVariants(base, masterJpeg, widths, ratio) {
  const [rw, rh] = ratio;
  const masterPath = join(OUT, `${base}.jpg`);
  await sharp(masterJpeg).toFile(masterPath);
  written.push(masterPath);

  for (const width of widths) {
    const height = Math.round((width * rh) / rw);
    const resized = await sharp(masterJpeg)
      .resize(width, height, { fit: "cover" })
      .toBuffer();

    const webpPath = join(OUT, `${base}-${width}w.webp`);
    const jpgPath = join(OUT, `${base}-${width}w.jpg`);
    await sharp(resized).webp({ quality: 78 }).toFile(webpPath);
    await sharp(resized).jpeg({ quality: 84, mozjpeg: true }).toFile(jpgPath);
    written.push(webpPath, jpgPath);
  }

  const m = await sharp(masterJpeg).metadata();
  console.log(`  ${base} master ${m.width}x${m.height}`);
}

async function makeCrop(base, path, opts = {}) {
  const {
    rotate = false,
    ratio = [4, 5],
    position = "centre",
    widths = [1600, 1200, 800],
    maxW = 1600,
  } = opts;
  const buf = await (
    await coverMaster(pipeline(path, rotate), ratio, position, maxW)
  ).toBuffer();
  await emitVariants(base, buf, widths, ratio);
}

async function writeOg(name, source, rotate = false, position = "centre") {
  const img =
    typeof source === "string" && source.startsWith(OUT)
      ? grade(sharp(source))
      : typeof source === "string"
        ? pipeline(source, rotate)
        : grade(sharp(source));
  const raw = await img.toBuffer();
  const meta = await sharp(raw).metadata();
  const w = meta.width ?? 0;
  const h = meta.height ?? 0;
  const crop = focalRect(w, h, [1200, 630], position);
  const out = join(OG, name);
  await sharp(raw).extract(crop).resize(1200, 630).jpeg({ quality: 84 }).toFile(out);
  written.push(out);
  console.log(`  og ${name}`);
}

function deleteMatching(dir, pattern) {
  if (!existsSync(dir)) return 0;
  let n = 0;
  for (const ent of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, ent.name);
    if (ent.isDirectory()) {
      if (/logo/i.test(ent.name)) continue;
      n += deleteMatching(p, pattern);
      continue;
    }
    if (pattern.test(ent.name)) {
      unlinkSync(p);
      n += 1;
    }
  }
  return n;
}

const STOCK_RE =
  /^(hero-home|home-subject|mould-split|mould-hero|pressure-hero|pressure-close|sealing-hero|sealing-path|epoxy-hero|epoxy-flake|areas-shot|job-|dons-outdoor-cleaning-driveway-pressure-clean|mould-removal-wall|concrete-sealing|epoxy-garage-floor)/i;

const LEGACY_RE =
  /^(nusm-0[67]-patio|nusm-1[34]-pale|nusm-03-covered|nusm-1[12]-work|gfg-0[12]-seal|gfg-0[579]-epoxy|gfg-07-epoxy[^-]|gfg-10-solid\.)/i;

let removed = deleteMatching(join(root, "public"), STOCK_RE);
removed += deleteMatching(join(root, "public"), LEGACY_RE);
console.log(`Removed ${removed} stock / placeholder / legacy files under public/`);

async function prepGfg07() {
  const img = pipeline(GFG(7), false);
  const meta = await img.metadata();
  const w = meta.width ?? 0;
  const h = meta.height ?? 0;
  const trimTop = Math.round(h * 0.04);
  const trimRight = Math.round(w * 0.14);
  return img.extract({
    left: 0,
    top: trimTop,
    width: w - trimRight,
    height: h - trimTop,
  });
}

async function prepGfg10() {
  const img = pipeline(GFG(10), false);
  const meta = await img.metadata();
  const w = meta.width ?? 0;
  const h = meta.height ?? 0;
  const band = Math.round(h * 0.115);
  return img.extract({
    left: 0,
    top: band,
    width: w,
    height: h - band * 2,
  });
}

const COURTYARD_FOCUS = { left: 0.5, top: 0.52 };
const epoxyPos = { left: 0.5, top: 0.62 };
const patioPos = { left: 0.5, top: 0.52 };
const palePos = { left: 0.5, top: 0.5 };
const sealBeforePos = { left: 0.5, top: 0.42 };

console.log("\n--- Page crops ---");

await makeCrop("nusm-11-home-4x5", nUSM(11), {
  rotate: true,
  ratio: [4, 5],
  position: { left: 0.5, top: 0.58 },
  widths: [1600, 1200, 800],
});

await makeCrop("nusm-09-courtyard-1x1", nUSM(9), {
  rotate: false,
  ratio: [1, 1],
  position: COURTYARD_FOCUS,
  widths: [1200, 800],
  maxW: 1200,
});

await makeCrop("nusm-10-courtyard-1x1", nUSM(10), {
  rotate: true,
  ratio: [1, 1],
  position: COURTYARD_FOCUS,
  widths: [1200, 800],
  maxW: 1200,
});

await makeCrop("nusm-12-wall-16x9", nUSM(12), {
  rotate: false,
  ratio: [16, 9],
  position: { left: 0.5, top: 0.55 },
  widths: [1600, 1200, 800],
});

await makeCrop("nusm-12-wall-3x2", nUSM(12), {
  rotate: false,
  ratio: [3, 2],
  position: { left: 0.5, top: 0.55 },
  widths: [1600, 1200, 800],
});

await makeCrop("nusm-06-patio-before", nUSM(6), {
  rotate: true,
  ratio: [4, 5],
  position: patioPos,
  widths: [1200, 800],
  maxW: 1200,
});
await makeCrop("nusm-07-patio-after", nUSM(7), {
  rotate: true,
  ratio: [4, 5],
  position: patioPos,
  widths: [1200, 800],
  maxW: 1200,
});

await makeCrop("gfg-01-seal-before", GFG(1), {
  ratio: [4, 5],
  position: sealBeforePos,
  widths: [800],
  maxW: 599,
});
await makeCrop("gfg-02-seal-after", GFG(2), {
  ratio: [4, 5],
  position: { left: 0.5, top: 0.38 },
  widths: [800],
  maxW: 599,
});

await makeCrop("gfg-04-patio-16x9", GFG(4), {
  ratio: [16, 9],
  position: { left: 0.45, top: 0.6 },
  widths: [1200, 800],
  maxW: 1200,
});

await makeCrop("nusm-13-pale-before", nUSM(13), {
  rotate: true,
  ratio: [4, 5],
  position: palePos,
  widths: [1200, 800],
  maxW: 1200,
});
await makeCrop("nusm-14-pale-after", nUSM(14), {
  rotate: true,
  ratio: [4, 5],
  position: palePos,
  widths: [1200, 800],
  maxW: 1200,
});

await makeCrop("nusm-03-covered-patio", nUSM(3), {
  rotate: true,
  ratio: [3, 2],
  widths: [1200, 800],
  maxW: 1200,
});

await makeCrop("nusm-02-pavers", nUSM(2), {
  rotate: true,
  ratio: [4, 5],
  widths: [1200, 800],
  maxW: 1200,
});

await makeCrop("gfg-05-epoxy-before", GFG(5), {
  ratio: [3, 2],
  position: epoxyPos,
  widths: [1600, 1200, 800],
});
await makeCrop("gfg-09-epoxy-base", GFG(9), {
  ratio: [3, 2],
  position: epoxyPos,
  widths: [1600, 1200, 800],
});

{
  const buf = await (
    await coverMaster(await prepGfg07(), [3, 2], epoxyPos, 1600)
  ).toBuffer();
  const meta = await sharp(buf).metadata();
  const widths =
    meta.width >= 1600 ? [1600, 1200, 800] : meta.width >= 1200 ? [1200, 800] : [800];
  await emitVariants("gfg-07-epoxy-after", buf, widths, [3, 2]);
}

await makeCrop("gfg-08-progress", GFG(8), {
  ratio: [3, 2],
  position: "centre",
  widths: [1600, 1200, 800],
});

{
  const buf = await (
    await coverMaster(await prepGfg10(), [3, 2], "centre", 1600)
  ).toBuffer();
  await emitVariants("gfg-10-solid-3x2", buf, [1600, 1200, 800], [3, 2]);
}

console.log("\n--- Full masters (max edge 1600), skip GFG-06 ---");

for (let n = 1; n <= 15; n += 1) {
  const buf = await pipeline(nUSM(n), ROTATE_90_CW.has(n))
    .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();
  const name = `nusm-${String(n).padStart(2, "0")}.jpg`;
  const dest = join(OUT, name);
  await sharp(buf).toFile(dest);
  written.push(dest);
}

for (let n = 1; n <= 10; n += 1) {
  if (n === 6) continue;
  let img = pipeline(GFG(n), false);
  if (n === 7) img = await prepGfg07();
  const buf = await img
    .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();
  const name = `gfg-${String(n).padStart(2, "0")}.jpg`;
  const dest = join(OUT, name);
  await sharp(buf).toFile(dest);
  written.push(dest);
}

console.log("\n--- Open Graph ---");

await writeOg("og-image-1200x630.jpg", nUSM(11), true, { left: 0.5, top: 0.58 });
await writeOg("og-pressure-cleaning-1200x630.jpg", nUSM(12), false, {
  left: 0.5,
  top: 0.55,
});
await writeOg("og-house-soft-wash-1200x630.jpg", nUSM(12), false, {
  left: 0.5,
  top: 0.55,
});
await writeOg("og-mould-removal-1200x630.jpg", nUSM(12), false, {
  left: 0.5,
  top: 0.55,
});
await writeOg("og-concrete-sealing-1200x630.jpg", GFG(2), false, { left: 0.5, top: 0.4 });
await writeOg("og-epoxy-floors-1200x630.jpg", join(OUT, "gfg-07-epoxy-after.jpg"), false, "centre");
await writeOg("og-our-work-1200x630.jpg", nUSM(10), true, COURTYARD_FOCUS);

const gfg06Published = existsSync(join(OUT, "gfg-06.jpg"));

console.log("\n=== SUMMARY ===");
console.log(`Files written: ${written.length}`);
console.log(`Stock files removed: ${removed}`);
console.log(`GFG-06 published: ${gfg06Published ? "YES (ERROR)" : "NO (correct)"}`);

const keys = [
  "nusm-11-home-4x5.jpg",
  "nusm-12-wall-16x9.jpg",
  "nusm-12-wall-3x2.jpg",
  "gfg-07-epoxy-after.jpg",
  "gfg-05-epoxy-before.jpg",
  "nusm-06-patio-before.jpg",
  "nusm-07-patio-after.jpg",
  "og-image-1200x630.jpg",
  "og-our-work-1200x630.jpg",
];
console.log("\nKey outputs:");
for (const k of keys) {
  const jobs = join(OUT, k);
  const soc = join(OG, k);
  if (existsSync(jobs)) console.log(`  public/images/photos/jobs/${k}`);
  if (existsSync(soc)) console.log(`  public/images/social/${k}`);
}

console.log("\nCrop notes:");
console.log(
  "  GFG-07: ~4% top + ~14% right trim removes iOS Crop UI; then 3:2 cover at 62% vertical.",
);
console.log(
  "  GFG-10: ~11.5% top/bottom trims letterbox bars; optional gfg-10-solid-3x2 only.",
);