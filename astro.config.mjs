// @ts-check
import { defineConfig } from "astro/config";

// On GitHub Pages the deploy workflow passes the real address: the custom
// domain (base "/"), or https://coding-hands.github.io with base
// "/peafowl-site" when no domain is set. Locally it defaults to peafowl.dev.
export default defineConfig({
  site: process.env.SITE_URL || "https://peafowl.dev",
  base: process.env.BASE_PATH || "/",
  // Zero telemetry, to match the app.
  devToolbar: { enabled: false },
});
