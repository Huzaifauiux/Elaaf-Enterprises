import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import react from "@astrojs/react";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const shim = (name) => fileURLToPath(new URL(`./src/shims/${name}`, import.meta.url));
const files = readdirSync(new URL("./public", import.meta.url), { recursive: true }).map((f) => "/" + String(f).replaceAll("\\", "/"));

export default defineConfig({
  site: process.env.SITE_URL || "https://elaafent.com",
  base: process.env.BASE_PATH || "/",
  trailingSlash: "always",
  integrations: [react()],
  vite: {
    // CSS minifiers fold animation-timeline into the shorthand, which breaks the scroll animations.
    plugins: [tailwindcss({ optimize: false })],
    build: { cssMinify: false },
    define: { __PUBLIC_FILES__: JSON.stringify(files) },
    // Lets the components copied from the Next.js site keep their imports.
    resolve: { alias: { "next/link": shim("link.tsx"), "next/image": shim("image.tsx"), "next/navigation": shim("navigation.ts"), "next/dynamic": shim("dynamic.tsx") } },
  },
});
