import { mkdirSync, readFileSync, existsSync, statSync } from "node:fs";
import { join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "node:http";
import { chromium } from "playwright";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const out = join(dirname(fileURLToPath(import.meta.url)), "..", ".qa");
mkdirSync(out, { recursive: true });

const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css",
  ".js": "text/javascript",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webmanifest": "application/manifest+json",
};

const server = createServer((req, res) => {
  let url = decodeURIComponent((req.url || "/").split("?")[0]);
  if (url.endsWith("/")) url += "index.html";
  const file = join(root, url.replace(/^\//, ""));
  if (!file.startsWith(root) || !existsSync(file) || statSync(file).isDirectory()) {
    res.writeHead(404);
    res.end("missing");
    return;
  }
  res.writeHead(200, { "Content-Type": mime[extname(file)] || "application/octet-stream" });
  res.end(readFileSync(file));
});

await new Promise((resolve) => server.listen(4173, "127.0.0.1", resolve));
const browser = await chromium.launch();
const pages = [
  "/",
  "/our-work/",
  "/concrete-sealing/",
  "/house-soft-wash/",
  "/epoxy-floors/",
  "/mould-removal/",
  "/pressure-cleaning/",
];
const widths = [1440, 390];

for (const w of widths) {
  const context = await browser.newContext({
    viewport: { width: w, height: w === 390 ? 844 : 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  for (const path of pages) {
    const broken = [];
    page.on("response", (resp) => {
      if (resp.status() >= 400 && /\.(webp|jpg|jpeg|png|svg)$/i.test(resp.url())) {
        broken.push(`${resp.status()} ${resp.url()}`);
      }
    });
    await page.goto(`http://127.0.0.1:4173${path}`, { waitUntil: "networkidle" });
    await page.evaluate(async () => {
      window.scrollTo(0, document.body.scrollHeight);
      await new Promise((r) => setTimeout(r, 400));
      window.scrollTo(0, 0);
    });
    const name = `${path === "/" ? "home" : path.replace(/\//g, "")}-${w}`;
    await page.screenshot({ path: join(out, `${name}.png`), fullPage: true });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
    );
    console.log(name, { overflow, brokenCount: broken.length, broken: broken.slice(0, 6) });
  }
  await context.close();
}

await browser.close();
server.close();
console.log("QA screenshots written to .qa/");
