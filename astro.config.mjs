import { defineConfig } from "astro/config";
import netlify from "@astrojs/netlify";

// Site estático, com um único endpoint sob demanda (/api/mural).
// imageCDN desligado: as fotos são otimizadas no build pelo astro:assets.
export default defineConfig({
  output: "static",
  session: false,
  adapter: netlify({
    imageCDN: false,
    // O site não define edge functions. A emulação local sobe um Deno
    // que falha nesta versão do CLI e polui o `npm run dev`.
    devFeatures: {
      edgeFunctions: false,
    },
  }),
});
