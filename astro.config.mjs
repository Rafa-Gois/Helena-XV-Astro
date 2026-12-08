import { defineConfig } from "astro/config";

// Site 100% estático, servido como assets do Cloudflare Workers
// (veja wrangler.toml). Sem servidor e sem banco de dados.
export default defineConfig({
  output: "static",
});
