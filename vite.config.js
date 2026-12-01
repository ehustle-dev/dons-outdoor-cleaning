import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  base: "./",
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, "index.html"),
        pressure: resolve(__dirname, "pressure-cleaning/index.html"),
        mould: resolve(__dirname, "mould-removal/index.html"),
        softwash: resolve(__dirname, "house-soft-wash/index.html"),
        sealing: resolve(__dirname, "concrete-sealing/index.html"),
        epoxy: resolve(__dirname, "epoxy-floors/index.html"),
        ourwork: resolve(__dirname, "our-work/index.html"),
        areas: resolve(__dirname, "service-areas/index.html"),
        about: resolve(__dirname, "about/index.html"),
        contact: resolve(__dirname, "contact/index.html"),
        privacy: resolve(__dirname, "privacy/index.html"),
        thanks: resolve(__dirname, "thanks/index.html"),
        notfound: resolve(__dirname, "404.html"),
      },
    },
  },
  plugins: [
    {
      name: "absolute-404",
      apply: "build",
      transformIndexHtml: {
        order: "post",
        handler(html, ctx) {
          const file = String(ctx.filename || ctx.path || "").replace(/\\/g, "/");
          if (!file.endsWith("/404.html") && file !== "404.html") return html;
          return html
            .replaceAll('="./', '="/dons-outdoor-cleaning/')
            .replaceAll(", ./", ", /dons-outdoor-cleaning/")
            .replaceAll('="/dons-outdoor-cleaning/"', '="/dons-outdoor-cleaning/"');
        },
      },
    },
  ],
});
