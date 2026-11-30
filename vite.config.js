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
        sealing: resolve(__dirname, "concrete-sealing/index.html"),
        epoxy: resolve(__dirname, "epoxy-floors/index.html"),
        areas: resolve(__dirname, "service-areas/index.html"),
        about: resolve(__dirname, "about/index.html"),
        contact: resolve(__dirname, "contact/index.html"),
        privacy: resolve(__dirname, "privacy/index.html"),
        notfound: resolve(__dirname, "404.html"),
      },
    },
  },
});
