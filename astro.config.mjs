import { defineConfig } from "astro/config";
// ---- START v0 preview fix --------------------------------------------------
const localHosts = /^(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)(:\d+)?$/i;
/** @type {import('vite').Plugin} */
const remotePreviewAccess = {
  name: 'remote-preview-access',
  apply: 'serve',
  configureServer(server) {
    server.httpServer?.prependListener('request', req => {
      if (localHosts.test(req.headers.host ?? '')) return;
      delete req.headers['sec-fetch-site'];
      delete req.headers['sec-fetch-mode'];
    });
  },
};
// ---- END v0 preview fix ----------------------------------------------------
export default defineConfig({
  site: "https://www.joeflowers.com",
  output: "static",
  devToolbar: { enabled: false },

  security: {
    allowedDomains: ['v0.app', '**.v0.app', 'v0.dev', '**.v0.dev', '**.vusercontent.net', '**.vercel.run', '**.vercel.app']
      .map(hostname => ({ hostname, protocol: 'https' })),
  },

  vite: {
    server: { allowedHosts: true },
    plugins: [remotePreviewAccess],
  },
});
