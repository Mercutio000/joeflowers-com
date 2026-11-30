import { defineConfig } from "astro/config";

export default defineConfig({
  output: "static",
  devToolbar: { enabled: false },
  server: {
    allowedHosts: ["project-inquiry-4321-d48e3699fff68bcf.v0.build"],
  },
  vite: {
    server: {
      cors: {
        origin: "https://project-inquiry-4321-d48e3699fff68bcf.v0.build",
      },
    },
  },
});
