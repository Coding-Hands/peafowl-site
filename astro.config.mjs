// @ts-check
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://peafowl.dev",
  // Zero telemetry, to match the app.
  devToolbar: { enabled: false },
});
